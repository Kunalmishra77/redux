import { formatWhen, Money, Panel, StatusPill } from '@/components/patterns'
import type { JobUnit } from '@/lib/data/jobs'
import type { JobVisits } from '@/lib/data/visits'
import { VISIT_KIND } from '@/lib/services/installation'
import { PayoutDialog, VisitCancel, VisitDialog, VisitDone } from './visit-controls'

// CR-002 phase 3 (D36) — who dismantles and installs, and when (BR-F4). Amounts are loaded for the
// Super Admin only (BR-F5): for everybody else `money` is null and nothing about them is rendered.
export function ContractorVisits({ jobId, noun, rooms, data, today, canRecord }: { jobId: string; noun: string; rooms: JobUnit[]; data: JobVisits; today: string; canRecord: boolean }) {
  const { visits, needs, money, fittings } = data
  const label = (id: string) => rooms.find((r) => r.id === id)?.label ?? '—'
  const labels = (ids: string[]) => ids.map(label).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).join(', ')
  const planRooms = rooms.map((r) => ({ id: r.id, label: r.label, fittings: fittings.get(r.label) ?? 0,
    planDismantle: !!needs.get(r.id)?.plan_dismantle, planInstall: !!needs.get(r.id)?.plan_install }))
  const toPlan = (k: 'planDismantle' | 'planInstall') => labels(planRooms.filter((r) => r[k]).map((r) => r.id))
  const dismantle = toPlan('planDismantle'), install = toPlan('planInstall')
  const planned = visits.filter((v) => v.status !== 'cancelled')

  return (
    <Panel title="Contractor visits" bodyClassName="p-0"
      action={money && (dismantle || install) ? <VisitDialog jobId={jobId} noun={noun} rooms={planRooms} contractors={money.contractors} today={today} /> : undefined}>
      {(dismantle || install) && (
        <div className="border-b border-line bg-warning-bg px-5 py-3 text-sm text-warning">
          {dismantle && <p><strong>Dismantling to plan:</strong> {noun.toLowerCase()} {dismantle}</p>}
          {install && <p><strong>Installation to plan:</strong> {noun.toLowerCase()} {install}</p>}
        </div>
      )}
      {visits.length === 0 ? <p className="px-5 py-4 text-sm text-muted-ink">No visit recorded. {noun}s are collected only after the contractor has dismantled the fittings.</p> : (
        <ul>
          {visits.map((v) => {
            const pay = money?.payouts.get(v.id)
            const late = v.status === 'assigned' && v.planned_date < today
            return (
              <li key={v.id} className={`border-b border-line px-5 py-4 text-sm last:border-0 ${v.status === 'cancelled' ? 'opacity-60' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{VISIT_KIND[v.kind]} · {v.contractor} <span className="num font-normal text-muted-ink">{v.phone}</span></p>
                    <p className="mt-0.5 text-muted-ink">{noun} {labels(v.unit_ids)} · {v.done_at ? `done ${formatWhen(v.done_at)}` : `planned ${formatWhen(v.planned_date, false)}`}</p>
                    {v.note && <p className="mt-1 text-xs text-muted-ink">{v.note}</p>}
                    {v.cancel_reason && <p className="mt-1 text-xs text-muted-ink">Cancelled: {v.cancel_reason}</p>}
                  </div>
                  <StatusPill tone={v.status === 'done' ? 'positive' : v.status === 'cancelled' ? 'neutral' : late ? 'failed' : 'progress'}>{v.status === 'done' ? 'Done' : v.status === 'cancelled' ? 'Cancelled' : late ? 'Date passed' : 'Planned'}</StatusPill>
                </div>
                {v.status !== 'cancelled' && (pay || (canRecord && v.status === 'assigned')) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {pay && <span className="mr-auto text-xs text-muted-ink">Payout <Money value={pay.agreed} className="font-semibold text-ink" />{pay.paid_on ? ` · paid ${formatWhen(pay.paid_on, false)}${pay.reference ? ` · ${pay.reference}` : ''}` : v.status === 'done' ? ' · not paid yet' : ''}</span>}
                    {canRecord && v.status === 'assigned' && <VisitDone jobId={jobId} id={v.id} kind={v.kind} />}
                    {pay && v.status === 'assigned' && <VisitDialog jobId={jobId} noun={noun} rooms={planRooms} contractors={[]} today={today}
                      visit={{ id: v.id, kind: v.kind, contractor: v.contractor, plannedDate: v.planned_date, unitIds: v.unit_ids, note: v.note, agreed: pay.agreed }} />}
                    {pay && v.status === 'done' && <PayoutDialog jobId={jobId} id={v.id} contractor={v.contractor} agreed={pay.agreed} paidOn={pay.paid_on} reference={pay.reference} today={today} />}
                    {pay && !pay.paid_on && (v.status === 'assigned' || v.unit_ids.every((u) => rooms.find((r) => r.id === u)?.current_stage === (v.kind === 'dismantle' ? 'dates_confirmed' : 'refit_test')))
                      && <VisitCancel jobId={jobId} id={v.id} wasDone={v.status === 'done'} />}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {money && planned.length > 0 && (
        <dl className="grid grid-cols-2 gap-4 border-t border-line bg-surface px-5 py-4 text-sm sm:grid-cols-4">
          {([['Installation charged', money.margin.charged], ['Agreed payouts', money.margin.agreed], ['Paid so far', money.margin.paid], ['Margin before GST', money.margin.margin]] as const).map(([k, v]) => (
            <div key={k}><dt className="eyebrow text-muted-ink">{k}</dt><dd className="mt-0.5 font-semibold text-ink"><Money value={v} /></dd></div>
          ))}
        </dl>
      )}
    </Panel>
  )
}
