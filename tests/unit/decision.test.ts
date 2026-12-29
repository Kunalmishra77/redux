import { describe, expect, it } from 'vitest'
import { decisionState, istDate, type DecisionQuote } from '@/lib/services/decision'

const quote = (o: Partial<DecisionQuote>): DecisionQuote => ({ status: 'sent', issued_at: '2026-12-20T06:00:00Z', valid_until: '2027-01-04', created_at: '2026-12-20T05:00:00Z', ...o })

describe('CR-002 D34: decision pending', () => {
  it('counts days since sending and days of validity left', () => {
    expect(decisionState([quote({})], '2026-12-29')).toEqual({ kind: 'live', daysSinceSent: 9, daysLeft: 6 })
  })
  it('counts days in India, not UTC: 19:00 UTC is already the next day', () => {
    expect(istDate('2026-12-20T19:00:00Z')).toBe('2026-12-21')
    expect(decisionState([quote({ issued_at: '2026-12-20T19:00:00Z' })], '2026-12-21')).toMatchObject({ daysSinceSent: 0 })
  })
  it('is still live on the last valid day (BR-Q1)', () => {
    expect(decisionState([quote({})], '2027-01-04')).toEqual({ kind: 'live', daysSinceSent: 15, daysLeft: 0 })
  })
  it('is expired the day after, even before the nightly sweep marks it', () => {
    expect(decisionState([quote({})], '2027-01-05')).toEqual({ kind: 'expired' })
    expect(decisionState([quote({ status: 'expired' })], '2026-12-29')).toEqual({ kind: 'expired' })
  })
  it('is being revised when the newest version is a draft, whatever the order', () => {
    const v1 = quote({ status: 'superseded' })
    for (const status of ['draft', 'pending_approval']) {
      const v2 = quote({ status, issued_at: null, valid_until: null, created_at: '2026-12-25T05:00:00Z' })
      expect(decisionState([v1, v2], '2026-12-29')).toEqual({ kind: 'revising' })
      expect(decisionState([v2, v1], '2026-12-29')).toEqual({ kind: 'revising' })
    }
  })
  it('says nothing without a quotation', () => { expect(decisionState([], '2026-12-29')).toBeNull() })
})
