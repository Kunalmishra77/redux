// CR-002 (D34) — what a lead in "Decision pending" is actually waiting on, from its quotations.
// The lead becomes `quoted` when a quote is sent and stays there until won or lost, so the quote may
// since have expired or be under revision. Worked out here, never stored.

export type DecisionQuote = { status: string; issued_at: string | null; valid_until: string | null; created_at: string }
export type DecisionState = { kind: 'live'; daysSinceSent: number; daysLeft: number } | { kind: 'expired' } | { kind: 'revising' } | null

const DAY = 86_400_000
/** Calendar day in India, YYYY-MM-DD. */
export const istDate = (at: string | number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(at))
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

/** `today` is the IST date (BR-Q1 validity is counted in IST days and includes the last one). */
export function decisionState(quotes: DecisionQuote[], today: string): DecisionState {
  const latest = quotes.reduce<DecisionQuote | null>((a, q) => (!a || Date.parse(q.created_at) > Date.parse(a.created_at) ? q : a), null)
  if (!latest) return null
  if (latest.status === 'draft' || latest.status === 'pending_approval') return { kind: 'revising' }
  if (latest.status === 'expired') return { kind: 'expired' }
  if (latest.status !== 'sent' || !latest.issued_at || !latest.valid_until) return null
  const daysLeft = daysBetween(today, latest.valid_until)
  // the nightly sweep may not have marked it yet
  return daysLeft < 0 ? { kind: 'expired' } : { kind: 'live', daysSinceSent: Math.max(0, daysBetween(istDate(latest.issued_at), today)), daysLeft }
}
