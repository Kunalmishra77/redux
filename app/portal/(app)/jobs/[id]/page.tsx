import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { formatWhen, JOB_STAGES, Money, StageTracker } from '@/components/patterns'
import { RoomBoard } from '@/components/features/jobs/room-board'
import { createClient } from '@/lib/supabase/server'
import { requirePortalUser } from '@/lib/data/portal'
import { loadBuybacks } from '@/lib/data/buyback'
import { loadJob, unitNoun } from '@/lib/data/jobs'
import { buybackTotal, currentBuyback } from '@/lib/services/buyback'
import { BuybackButtons } from './buyback-offer'

export const metadata: Metadata = { title: 'Job progress' }

const EXPLAIN: Record<string, string> = {
  dates_confirmed: 'Your team removes the fittings on the agreed date, and we collect them.',
  removal_pickup: 'Dismantled by your team and on their way to the Eurobrass factory.',
  at_eurobrass: 'At the Eurobrass factory — stripping, re-plating and new cartridges.',
  quality_check: 'Every fitting is checked for finish and flow before it comes back.',
  refit_test: 'Restored, pressure-tested and back with you, ready for your team to refit.',
  handover: 'Signed off with you. Room back in service.',
  warranty_active: 'Done — your warranty cards are active.',
}

// Full service: REDUX's contractor removes and installs (CR-002 §4.5)
const EXPLAIN_FULL: Record<string, string> = {
  ...EXPLAIN,
  dates_confirmed: 'Our team removes the fittings on the agreed date.',
  removal_pickup: 'Dismantled by our team and on their way to the Eurobrass factory.',
  refit_test: 'Restored, pressure-tested and back with you. Our team installs them next.',
}

// D3s — the same seven stages and the same room board the REDUX team sees.
export default async function PortalJob({ params }: PageProps<'/portal/jobs/[id]'>) {
  await requirePortalUser()
  const { id } = await params
  const loaded = await loadJob(id)
  if (!loaded) notFound()
  const { job, batches, rooms } = loaded
  const noun = unitNoun(job.customer?.type)
  const supabase = await createClient()
  const { data: events } = await supabase.from('job_stage_events').select('id, to_stage, job_unit_id, occurred_at, is_backward').eq('job_id', id).order('occurred_at', { ascending: false }).limit(12)
  const buyback = currentBuyback((await loadBuybacks(id)).filter((b) => b.status !== 'cancelled'))
  const at = JOB_STAGES.findIndex((s) => s.key === job.current_stage)
  return (
    <div className="space-y-6">
      <Link href="/portal" className="inline-flex items-center gap-1 text-sm font-medium text-redux-blue hover:underline"><ArrowLeft className="size-4" aria-hidden /> Home</Link>
      <div>
        <p className="eyebrow text-redux-blue">Job {job.job_no}</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{job.property?.name}</h1>
      </div>
      <section className="rounded-xl border border-line bg-white p-5 shadow-card">
        <StageTracker current={job.current_stage} />
        <p className="mt-5 text-base font-semibold text-ink">Step {at + 1} of 7 · {JOB_STAGES[at]?.label}</p>
        <p className="text-sm text-muted-ink">{(job.quote?.service_package === 'full' ? EXPLAIN_FULL : EXPLAIN)[job.current_stage]}</p>
      </section>
      {buyback && (
        <section className="rounded-xl border border-line bg-white p-5 shadow-card">
          <h2 className="font-semibold text-ink">{buyback.status === 'offered' ? 'We can buy your old fittings' : 'Your old fittings'}</h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {buyback.items.map((i) => (
              <li key={i.line_id} className="flex justify-between gap-3"><span className="text-ink">{i.unit_label ? `${noun} ${i.unit_label} · ` : ''}{i.description}</span><span className="num whitespace-nowrap text-muted-ink">{i.collected_qty ?? i.qty} × <Money value={i.unit_value} /></span></li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-ink"><span>{buyback.settled_on ? 'We paid you' : 'We pay you'}</span><Money value={buybackTotal(buyback.items)} /></p>
          {buyback.note && <p className="mt-2 text-sm text-muted-ink">{buyback.note}</p>}
          <p className="mt-2 text-xs text-muted-ink">For the fittings we are replacing. This is separate from your quotation and invoice.</p>
          {buyback.status === 'offered' ? <BuybackButtons jobId={id} id={buyback.id} total={buybackTotal(buyback.items)} /> : (
            <p className="mt-3 text-sm font-medium text-redux-blue">{buyback.status === 'declined' ? 'You are keeping the old fittings.'
              : buyback.status === 'accepted' ? 'You accepted. REDUX will collect them once they are removed.'
              : buyback.status === 'collected' ? `Collected on ${formatWhen(buyback.collected_on!, false)}. Payment follows.`
              : `Paid on ${formatWhen(buyback.settled_on!, false)} · ${buyback.settlement_reference}`}</p>
          )}
        </section>
      )}
      {batches.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2">
          {batches.map((b) => (
            <div key={b.id} className="rounded-xl border border-line bg-white p-4 shadow-card">
              <p className="font-semibold text-ink">{b.name}</p>
              <p className="text-sm text-muted-ink">{b.planned_from ? `${formatWhen(b.planned_from, false)} – ${b.planned_to ? formatWhen(b.planned_to, false) : '…'}` : 'Dates to confirm'}</p>
            </div>
          ))}
        </section>
      )}
      <section>
        <h2 className="mb-3 font-semibold text-ink">{noun}s</h2>
        <RoomBoard units={rooms} noun={noun} />
        <p className="mt-3 text-xs text-muted-ink">A {noun.toLowerCase()} marked “blocked” is waiting on work outside REDUX’s scope; that time isn’t counted against the schedule.</p>
      </section>
      {(events?.length ?? 0) > 0 && (
        <section className="rounded-xl border border-line bg-white p-5 shadow-card">
          <h2 className="mb-3 font-semibold text-ink">Latest updates</h2>
          <ul className="space-y-2 text-sm">
            {events!.map((e) => (
              <li key={e.id} className="flex justify-between gap-3">
                <span className="text-ink">{e.job_unit_id ? `${noun} ${rooms.find((r) => r.id === e.job_unit_id)?.label}: ` : ''}{JOB_STAGES.find((s) => s.key === e.to_stage)?.label}</span>
                <span className="text-xs whitespace-nowrap text-muted-ink">{formatWhen(e.occurred_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
