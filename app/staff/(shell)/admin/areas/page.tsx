import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeCheck, FileText, HardHat } from 'lucide-react'
import { EmptyState, formatWhen, Money, PageHeader, Panel, StatusPill } from '@/components/patterns'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { PayoutDialog } from '@/components/features/jobs/visit-controls'
import { nowMs } from '@/lib/services/clock'
import { suggestPartner, VISIT_KIND, type VisitKind } from '@/lib/services/installation'
import { CityFullService, ContractorActive, ContractorDialog, PartnerDialog } from './area-controls'

export const metadata: Metadata = { title: 'Service areas & partners' }

type Due = { agreed: string | number; visit: { id: string; kind: VisitKind; done_at: string; contractor: { name: string }; job: { id: string; job_no: string } } }
type PartnerStat = { contractor_id: string; surveys_done: number; visits_done: number; fittings_done: string | number; earned: string | number; due: string | number }

// CR-002 phase 2 (D36). Full service can be sold in a city only when it is switched on here AND an
// active contractor covers it (BR-F2). Contractor payouts are the Super Admin's alone (BR-F5).
export default async function AreasPage() {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const [{ data: overview, error }, { data: people }, { data: unpaid }, { data: stats, error: statsError }, { data: setting }, { data: roles }, { data: staff }] = await Promise.all([
    supabase.rpc('area_service_overview'),
    supabase.from('contractors').select('id, name, phone, trade, is_active, default_payout, document_path, notes, partner_since, partner_user_id, cities:contractor_cities(city_id)').order('name'),
    supabase.from('contractor_payouts').select('agreed, visit:contractor_assignments!inner(id, kind, status, done_at, contractor:contractors(name), job:jobs(id, job_no))').is('paid_on', null).eq('visit.status', 'done'),
    supabase.rpc('partner_overview'),
    supabase.from('settings').select('value').eq('key', 'partner_suggest_after').maybeSingle(),
    supabase.from('user_roles').select('user_id').eq('role', 'surveyor'),
    supabase.from('profiles').select('id, full_name').eq('is_active', true).order('full_name'),
  ])
  if (error) throw error
  if (statsError) throw statsError
  const areas = (overview ?? []) as { city_id: string; name: string; full_service_enabled: boolean; active_contractors: number; won_customers: number }[]
  const due = ((unpaid ?? []) as unknown as Due[]).sort((a, b) => a.visit.done_at.localeCompare(b.visit.done_at))
  const today = new Date(nowMs()).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const cities = areas.map((a) => ({ id: a.city_id, name: a.name }))
  const cityName = new Map(cities.map((c) => [c.id, c.name]))
  const contractors = (people ?? []).map(({ cities: links, ...p }) => ({ ...p, cityIds: links.map((l) => l.city_id) }))
  // D39: the area's dealer as Authorised Service Partner (BR-F6)
  const partners = contractors.filter((c) => c.partner_since)
  const partnersIn = (cityId: string) => partners.filter((c) => c.is_active && c.cityIds.includes(cityId))
  const statOf = new Map(((stats ?? []) as unknown as PartnerStat[]).map((s) => [s.contractor_id, s]))
  const suggestAfter = Number(setting?.value ?? 0)
  // user_roles and profiles both key on auth.users, so they are joined here rather than embedded
  const surveyorIds = new Set((roles ?? []).map((r) => r.user_id))
  const logins = (staff ?? []).filter((p) => surveyorIds.has(p.id)).map((p) => ({ id: p.id, name: p.full_name }))
  const loginName = new Map(logins.map((l) => [l.id, l.name]))
  const paths = contractors.map((c) => c.document_path).filter((p): p is string => !!p)
  const { data: signed } = paths.length ? await supabase.storage.from('documents').createSignedUrls(paths, 3600) : { data: [] }
  const urlOf = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]))

  return (
    <>
      <PageHeader back={{ href: '/staff/admin', label: 'Admin' }} title="Service areas & partners"
        description="Basic is restoration only. Full service adds dismantling and installation by a local contractor, in the cities you open here. A trusted dealer or contractor can become REDUX’s Authorised Service Partner for their area."
        actions={<ContractorDialog cities={cities} />} />
      <div className="space-y-6">
        <Panel title="Cities" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-line bg-surface text-left">
                <th className="eyebrow px-4 py-3 text-muted-ink">City</th>
                <th className="eyebrow px-4 py-3 text-right text-muted-ink">Customers won</th>
                <th className="eyebrow px-4 py-3 text-right text-muted-ink">Active contractors</th>
                <th className="eyebrow px-4 py-3 text-muted-ink">Authorised partner</th>
                <th className="eyebrow px-4 py-3 text-muted-ink">On quotations</th>
                <th className="eyebrow px-4 py-3 text-right text-muted-ink">Full service</th>
              </tr></thead>
              <tbody>
                {areas.map((a) => (
                  <tr key={a.city_id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium text-ink">{a.name}</td>
                    <td className="num px-4 py-3 text-right">{a.won_customers}</td>
                    <td className="num px-4 py-3 text-right">{a.active_contractors}</td>
                    <td className="px-4 py-3">{partnersIn(a.city_id).length > 0 ? <span className="inline-flex items-center gap-1 font-medium text-ink"><BadgeCheck className="size-4 text-redux-blue" aria-hidden /> {partnersIn(a.city_id).map((c) => c.name).join(', ')}</span>
                      : suggestPartner(a.won_customers, 0, suggestAfter) ? <StatusPill tone="waiting">Time to appoint a partner</StatusPill> : <span className="text-faint">—</span>}</td>
                    <td className="px-4 py-3">{a.full_service_enabled && a.active_contractors > 0 ? <StatusPill tone="positive">Basic or Full service</StatusPill>
                      : a.full_service_enabled ? <StatusPill tone="waiting">Basic only — add a contractor</StatusPill> : <StatusPill tone="neutral">Basic only</StatusPill>}</td>
                    <td className="px-4 py-3 text-right"><CityFullService cityId={a.city_id} name={a.name} enabled={a.full_service_enabled} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Authorised Service Partners" bodyClassName="p-0">
          {partners.length === 0 ? <EmptyState icon={BadgeCheck} title="No authorised partner yet" body="Where REDUX already has many customers, authorise a local dealer. They remove and refit in that area, so nobody travels for every visit. Add them as a contractor below, then choose Authorise." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-line bg-surface text-left">
                  {['Partner', 'Area'].map((h) => <th key={h} className="eyebrow px-4 py-3 text-muted-ink">{h}</th>)}
                  {['Surveys', 'Visits', 'Fittings', 'Earned', 'To pay'].map((h) => <th key={h} className="eyebrow px-4 py-3 text-right text-muted-ink">{h}</th>)}
                  <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr></thead>
                <tbody>
                  {partners.map((c) => {
                    const st = statOf.get(c.id)
                    return (
                      <tr key={c.id} className="border-b border-line last:border-0">
                        <td className="px-4 py-3"><p className="flex items-center gap-1 font-medium text-ink"><BadgeCheck className="size-4 text-redux-blue" aria-hidden /> {c.name}</p>
                          <p className="text-xs text-muted-ink">Since {formatWhen(c.partner_since!, false)} · {c.partner_user_id ? `surveys as ${loginName.get(c.partner_user_id) ?? 'an inactive login'}` : 'removes and refits only'}{c.is_active ? '' : ' · inactive'}</p></td>
                        <td className="px-4 py-3 text-muted-ink">{c.cityIds.map((id) => cityName.get(id) ?? 'Inactive city').sort().join(', ')}</td>
                        <td className="num px-4 py-3 text-right">{st?.surveys_done ?? 0}</td>
                        <td className="num px-4 py-3 text-right">{st?.visits_done ?? 0}</td>
                        <td className="num px-4 py-3 text-right">{Number(st?.fittings_done ?? 0)}</td>
                        <td className="px-4 py-3 text-right"><Money value={st?.earned ?? 0} /></td>
                        <td className="px-4 py-3 text-right font-semibold text-ink"><Money value={st?.due ?? 0} /></td>
                        <td className="px-4 py-3 text-right"><PartnerDialog contractor={c} logins={logins} today={today} /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Contractors" bodyClassName="p-0">
          {contractors.length === 0 ? <EmptyState icon={HardHat} title="No contractors yet" body="Add the plumber or installer who works in a city. Full service opens there once the city is switched on." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-line bg-surface text-left">
                  {['Contractor', 'Cities', 'Usual payout per fitting, per visit', 'ID / agreement', 'Active', ''].map((h) => <th key={h} className="eyebrow px-4 py-3 text-muted-ink">{h}</th>)}
                </tr></thead>
                <tbody>
                  {contractors.map((c) => {
                    const url = c.document_path ? urlOf.get(c.document_path) : undefined
                    return (
                      <tr key={c.id} className={`border-b border-line last:border-0 ${c.is_active ? '' : 'opacity-60'}`}>
                        <td className="px-4 py-3"><p className="font-medium text-ink">{c.name}</p><p className="num text-xs text-muted-ink">{c.trade} · {c.phone}</p>{c.notes && <p className="mt-1 max-w-xs text-xs text-muted-ink">{c.notes}</p>}</td>
                        <td className="px-4 py-3 text-muted-ink">{c.cityIds.map((id) => cityName.get(id) ?? 'Inactive city').sort().join(', ')}</td>
                        <td className="px-4 py-3">{c.default_payout === null ? <span className="text-faint">—</span> : <Money value={c.default_payout} />}</td>
                        <td className="px-4 py-3">{url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-redux-blue hover:underline"><FileText className="size-4" aria-hidden /> Open PDF</a> : <span className="text-faint">—</span>}</td>
                        <td className="px-4 py-3"><ContractorActive id={c.id} name={c.name} active={c.is_active} /></td>
                        <td className="px-4 py-3"><div className="flex justify-end gap-2">{!c.partner_since && <PartnerDialog contractor={c} logins={logins} today={today} />}<ContractorDialog cities={cities} contractor={c} /></div></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Payouts due" bodyClassName="p-0">
          {due.length === 0 ? <p className="px-5 py-4 text-sm text-muted-ink">Nothing is owed. A visit appears here once it is recorded as done and has not been paid.</p> : (
            <ul>
              {due.map((d) => (
                <li key={d.visit.id} className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 text-sm last:border-0">
                  <div className="mr-auto"><p className="font-medium text-ink">{d.visit.contractor.name} · {VISIT_KIND[d.visit.kind]}</p>
                    <p className="text-xs text-muted-ink"><Link href={`/staff/jobs/${d.visit.job.id}`} className="num font-medium text-redux-blue hover:underline">{d.visit.job.job_no}</Link> · done {formatWhen(d.visit.done_at, false)}</p></div>
                  <Money value={d.agreed} className="font-semibold text-ink" />
                  <PayoutDialog jobId={d.visit.job.id} id={d.visit.id} contractor={d.visit.contractor.name} agreed={String(d.agreed)} paidOn={null} reference={null} today={today} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  )
}
