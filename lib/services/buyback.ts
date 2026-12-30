import { toPaise } from './money'

// CR-002 phase 5 (D38, BR-BB1) — buying the old fittings a customer is replacing. A separate purchase:
// it never changes a quotation or an invoice, and no tax is worked out here.

export type BuybackStatus = 'offered' | 'accepted' | 'declined' | 'collected' | 'settled' | 'cancelled'
export type BuybackItem = { line_id: string; unit_label: string | null; description: string; qty: number; unit_value: string; collected_qty: number | null }
export type Buyback = {
  id: string; status: BuybackStatus; note: string | null; answered_at: string | null; answer_source: 'portal' | 'staff' | null; answer_note: string | null
  collected_on: string | null; settled_on: string | null; settlement_reference: string | null; cancel_reason: string | null; created_at: string; items: BuybackItem[]
}

/** The old fitting is "Health faucet", not the quotation's "Health faucet — Replace with Eurobrass". */
export const oldFittingName = (description: string): string => description.split(' — ')[0]!.trim() || description

/** What REDUX pays: the collected quantity once there is one, otherwise the quantity offered. Mirrors buyback_total(). */
export function buybackTotal(items: Pick<BuybackItem, 'qty' | 'unit_value' | 'collected_qty'>[]): string {
  let paise = 0n
  for (const i of items) paise += (toPaise(i.unit_value) * BigInt(Math.round((i.collected_qty ?? i.qty) * 100)) + 50n) / 100n
  return `${paise / 100n}.${(paise % 100n).toString().padStart(2, '0')}`
}

/** The offer that counts: the live one, otherwise the latest. */
export const currentBuyback = (all: Buyback[]): Buyback | null =>
  all.find((b) => b.status !== 'declined' && b.status !== 'cancelled') ?? all[0] ?? null
