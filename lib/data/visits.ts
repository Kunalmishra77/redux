import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { VisitKind } from '@/lib/services/installation'

export type Visit = { id: string; kind: VisitKind; contractor: string; phone: string; planned_date: string; status: 'assigned' | 'done' | 'cancelled'; note: string | null; cancel_reason: string | null; done_at: string | null; unit_ids: string[] }
export type VisitNeed = { job_unit_id: string; plan_dismantle: boolean; plan_install: boolean; waiting_for: VisitKind | null }
type Payout = { agreed: string; paid_on: string | null; reference: string | null }

/** What each room of a Full service job still needs from a contractor. Empty for Basic and demo jobs. */
export async function loadVisitNeeds(jobId: string): Promise<Map<string, VisitNeed>> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('job_visit_needs', { p_job: jobId })
  if (error) throw error
  return new Map(((data ?? []) as unknown as VisitNeed[]).map((n) => [n.job_unit_id, n]))
}

/** The visits of a Full service job. Payouts, margin and the contractor list are read for the Super Admin only (BR-F5). */
export async function loadVisits(job: { id: string; quotation_id: string | null }, cityId: string | null, isAdmin: boolean) {
  const supabase = await createClient()
  const [needs, { data: rows, error }, { data: lines }] = await Promise.all([
    loadVisitNeeds(job.id),
    supabase.rpc('job_contractor_visits', { p_job: job.id }),
    supabase.from('quotation_lines').select('unit_label, qty').eq('quotation_id', job.quotation_id!).eq('kind', 'installation'),
  ])
  if (error) throw error
  const visits = (rows ?? []) as unknown as Visit[]
  const fittings = new Map<string, number>()
  for (const l of lines ?? []) fittings.set(l.unit_label ?? '', (fittings.get(l.unit_label ?? '') ?? 0) + Number(l.qty))
  return { visits, needs, fittings, money: isAdmin ? await loadMoney(job.id, cityId, visits.map((v) => v.id)) : null }
}
export type JobVisits = Awaited<ReturnType<typeof loadVisits>>

async function loadMoney(jobId: string, cityId: string | null, ids: string[]) {
  const supabase = await createClient()
  const [{ data: payouts }, { data: margin, error }, { data: people }] = await Promise.all([
    supabase.from('contractor_payouts').select('assignment_id, agreed, paid_on, reference').in('assignment_id', ids),
    supabase.rpc('job_installation_margin', { p_job: jobId }),
    cityId ? supabase.from('contractors').select('id, name, default_payout, partner_since, cities:contractor_cities!inner(city_id)').eq('is_active', true).eq('cities.city_id', cityId).order('name') : Promise.resolve({ data: [] }),
  ])
  if (error) throw error
  const m = (margin as unknown as { charged: string; agreed: string; paid: string; margin: string }[])[0]!
  return {
    payouts: new Map<string, Payout>((payouts ?? []).map((p) => [p.assignment_id, { agreed: String(p.agreed), paid_on: p.paid_on, reference: p.reference }])),
    margin: { charged: String(m.charged), agreed: String(m.agreed), paid: String(m.paid), margin: String(m.margin) },
    // the area's Authorised Service Partner first (BR-F6)
    contractors: (people ?? []).sort((a, b) => Number(!a.partner_since) - Number(!b.partner_since)).map((c) => ({ id: c.id, name: c.partner_since ? `${c.name} · Authorised partner` : c.name, defaultPayout: c.default_payout === null ? null : String(c.default_payout) })),
  }
}
