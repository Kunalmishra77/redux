import { formatWhen, Money, Panel, StatusPill } from '@/components/patterns'
import type { ReplacedLine } from '@/lib/data/buyback'
import { buybackTotal, currentBuyback, type Buyback, type BuybackStatus } from '@/lib/services/buyback'
import { BuybackAnswer, BuybackCancel, BuybackCollect, BuybackOffer, BuybackSettle } from './buyback-controls'

const PILL: Record<BuybackStatus, { label: string; tone: 'waiting' | 'progress' | 'positive' | 'neutral' }> = {
  offered: { label: 'Waiting for the customer', tone: 'waiting' }, accepted: { label: 'Accepted — to collect', tone: 'progress' },
  collected: { label: 'Collected — to pay', tone: 'waiting' }, settled: { label: 'Paid', tone: 'positive' },
  declined: { label: 'Declined', tone: 'neutral' }, cancelled: { label: 'Cancelled', tone: 'neutral' },
}

// CR-002 phase 5 (D38) — REDUX buys the old fittings the customer is replacing (BR-BB1). Shown only on
// a job that replaces something.
export function BuybackPanel({ jobId, noun, lines, offers, salvage, today, isAdmin }: { jobId: string; noun: string; lines: ReplacedLine[]; offers: Buyback[]; salvage: { id: string; name: string }[]; today: string; isAdmin: boolean }) {
  const b = currentBuyback(offers)
  const open = b && b.status !== 'declined' && b.status !== 'cancelled'
  const total = b ? buybackTotal(b.items) : '0.00'
  return (
    <Panel title="Buyback of old fittings" action={isAdmin && !open ? <BuybackOffer jobId={jobId} noun={noun} lines={lines} /> : b && <StatusPill tone={PILL[b.status].tone}>{PILL[b.status].label}</StatusPill>}>
      {!b ? <p className="text-sm text-muted-ink">No offer made. The customer keeps the old fittings.</p> : (
        <div className="space-y-4 text-sm">
          {!open && <p className="text-muted-ink">The last offer was {b.status}{b.cancel_reason ? `: ${b.cancel_reason}` : ''}. The customer keeps the old fittings.</p>}
          <ul className="divide-y divide-line rounded-md border border-line">
            {b.items.map((i) => (
              <li key={i.line_id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                <span className="mr-auto text-ink">{i.unit_label ? `${noun} ${i.unit_label} · ` : ''}{i.description}</span>
                <span className="num text-muted-ink">{i.collected_qty !== null && i.collected_qty !== i.qty ? `${i.collected_qty} of ${i.qty}` : i.qty} × <Money value={i.unit_value} /></span>
              </li>
            ))}
            <li className="flex justify-between bg-surface px-4 py-2.5 font-semibold text-ink"><span>{b.settled_on ? 'Paid to the customer' : b.collected_on ? 'To pay the customer' : 'Value offered'}</span><Money value={total} /></li>
          </ul>
          <div className="space-y-1 text-xs text-muted-ink">
            {b.answered_at && <p>{b.status === 'declined' ? 'Declined' : 'Accepted'} {formatWhen(b.answered_at)} · {b.answer_source === 'portal' ? 'by the customer in the portal' : 'recorded by REDUX'}{b.answer_note ? ` — ${b.answer_note}` : ''}</p>}
            {b.collected_on && <p>Collected {formatWhen(b.collected_on, false)}</p>}
            {b.settled_on && <p>Paid {formatWhen(b.settled_on, false)} · {b.settlement_reference}</p>}
            <p>Separate from the quotation and invoice. Tax treatment to be confirmed by the CA.</p>
          </div>
          {isAdmin && open && b.status !== 'settled' && (
            <div className="flex flex-wrap gap-2">
              {b.status === 'offered' && <><BuybackAnswer jobId={jobId} id={b.id} total={total} /><BuybackOffer jobId={jobId} noun={noun} lines={lines} offer={b} /></>}
              {b.status === 'accepted' && <BuybackCollect jobId={jobId} id={b.id} noun={noun} items={b.items} salvage={salvage} today={today} />}
              {b.status === 'collected' && <BuybackSettle jobId={jobId} id={b.id} total={total} today={today} from={b.collected_on!} />}
              {(b.status === 'offered' || b.status === 'accepted') && <BuybackCancel jobId={jobId} id={b.id} />}
            </div>
          )}
        </div>
      )}
    </Panel>
  )
}

/** For the surveyor on the job: the fittings to bring back, without amounts. */
export function BuybackToCollect({ noun, items }: { noun: string; items: { unit_label: string | null; description: string; qty: number }[] }) {
  if (!items.length) return null
  return (
    <Panel title="Old fittings to collect">
      <p className="mb-2 text-sm text-muted-ink">The customer agreed that REDUX takes these.</p>
      <ul className="space-y-1 text-sm text-ink">{items.map((i, n) => <li key={n}>{i.unit_label ? `${noun} ${i.unit_label} · ` : ''}{i.description} <span className="num text-muted-ink">× {Number(i.qty)}</span></li>)}</ul>
    </Panel>
  )
}
