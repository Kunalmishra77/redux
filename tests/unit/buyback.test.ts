import { describe, expect, it } from 'vitest'
import { buybackTotal, currentBuyback, oldFittingName, type Buyback } from '@/lib/services/buyback'
import { rankSurveyors, suggestPartner } from '@/lib/services/installation'

const item = (qty: number, unit_value: string, collected_qty: number | null = null) => ({ qty, unit_value, collected_qty })
const offer = (id: string, status: Buyback['status']) => ({ id, status }) as Buyback

describe('BR-BB1: buyback total', () => {
  it('adds quantity times value', () => expect(buybackTotal([item(2, '350.50'), item(1, '99')])).toBe('800.00'))
  it('pays for what was collected, not what was offered', () => expect(buybackTotal([item(3, '200', 2), item(1, '500', 0)])).toBe('400.00'))
  it('is zero for no items', () => expect(buybackTotal([])).toBe('0.00'))
})

describe('old fitting name', () => {
  it('drops the work type', () => expect(oldFittingName('Health faucet — Replace with Eurobrass')).toBe('Health faucet'))
  it('keeps a plain name', () => expect(oldFittingName('Basin mixer')).toBe('Basin mixer'))
})

describe('BR-BB1: the offer that counts', () => {
  it('is the live one, even when a newer one was cancelled', () => expect(currentBuyback([offer('b', 'cancelled'), offer('a', 'accepted')])?.id).toBe('a'))
  it('is otherwise the latest', () => expect(currentBuyback([offer('b', 'declined'), offer('a', 'cancelled')])?.id).toBe('b'))
  it('is null when none was made', () => expect(currentBuyback([])).toBeNull())
})

describe('BR-F6: authorised service partner', () => {
  it('is suggested once a city has enough won customers and no partner', () => {
    expect(suggestPartner(5, 0, 5)).toBe(true)
    expect(suggestPartner(4, 0, 5)).toBe(false)
    expect(suggestPartner(9, 1, 5)).toBe(false)
  })
  it('is never suggested when the setting is 0', () => expect(suggestPartner(9, 0, 0)).toBe(false))
  it('comes first in their own city only; the rest keep their order', () => {
    const s = (id: string, partner: boolean, sameCity: boolean) => ({ id, partner, sameCity })
    expect(rankSurveyors([s('far partner', true, false), s('local', false, true), s('far', false, false), s('partner', true, true)]).map((x) => x.id))
      .toEqual(['partner', 'local', 'far partner', 'far'])
  })
})
