import type { Metadata } from 'next'
import { PageHeader } from '@/components/patterns'
import { PipelineBoard, type BoardCard } from '@/components/features/leads/board'
import { nowMs } from '@/lib/services/clock'
import { decisionState, istDate, type DecisionQuote } from '@/lib/services/decision'
import { whoAsks } from '@/lib/constants/leads'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { LEAD_COLUMNS, loadPickLists, type LeadRow } from '@/lib/data/leads'

export const metadata: Metadata = { title: 'Pipeline' }

export default async function BoardPage() {
  const user = await requireRole(['super_admin', 'cc_exec'])
  const supabase = await createClient()
  let q = supabase.from('leads').select(LEAD_COLUMNS).order('created_at', { ascending: false })
  if (user.role === 'cc_exec') q = q.eq('assigned_to', user.id)
  const [{ data }, lists] = await Promise.all([q, loadPickLists()])
  const leads = (data ?? []) as unknown as LeadRow[]
  // D34: what each "Decision pending" lead is waiting on
  const pendingIds = leads.filter((l) => l.status === 'quoted').map((l) => l.id)
  const { data: quotes } = pendingIds.length
    ? await supabase.from('quotations').select('lead_id, status, issued_at, valid_until, created_at').in('lead_id', pendingIds)
    : { data: [] }
  const byLead = Map.groupBy((quotes ?? []) as (DecisionQuote & { lead_id: string })[], (q) => q.lead_id)
  const today = istDate(nowMs())
  const cards: BoardCard[] = leads.filter((l) => l.status !== 'lost').map((l) => ({
    id: l.id, status: l.status, interest: l.interest, source: l.source?.code ?? '', decision: decisionState(byLead.get(l.id) ?? [], today),
    title: l.property_name ?? l.name ?? l.phone,
    line: [l.customer_type === 'hotel' ? `${l.unit_count ?? '?'} rooms` : whoAsks(l), l.city?.name, l.owner?.full_name].filter(Boolean).join(' · '),
  }))
  return (
    <>
      <PageHeader title="Pipeline" description="New → Won. Drag a card, or use its Move menu. Later stages follow the work itself." />
      <PipelineBoard cards={cards} lostCount={leads.filter((l) => l.status === 'lost').length}
        reasons={lists.lostReasons.map((r) => ({ code: r.code, name: r.name, requiresNote: !!r.requiresNote }))} />
    </>
  )
}
