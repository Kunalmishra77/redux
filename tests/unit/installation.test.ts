import { describe, expect, it } from 'vitest'
import { FULL_SERVICE_GAP, installationTotal, suggestedPayout } from '@/lib/services/installation'

const prices = new Map([['mixer', '2000.00'], ['shower', '2500.50']])
const f = (fittingTypeId: string, recommended = 'restore_finish') => ({ fittingTypeId, recommended })

describe('BR-F3: installation total', () => {
  it('adds the price of every fitting being worked on', () => {
    expect(installationTotal([f('mixer'), f('mixer', 'repair_function'), f('shower', 'replace_eurobrass')], prices)).toBe('6500.50')
  })
  it('leaves out a fitting that needs no work, even one with no price', () => {
    expect(installationTotal([f('mixer'), f('jet', 'no_action')], prices)).toBe('2000.00')
  })
  it('is null, never a lower total, when a fitting has no price', () => {
    expect(installationTotal([f('mixer'), f('jet')], prices)).toBeNull()
  })
  it('is null when there is nothing to install', () => {
    expect(installationTotal([], prices)).toBeNull()
    expect(installationTotal([f('mixer', 'no_action')], prices)).toBeNull()
  })
  it('counts a price of zero as a price', () => {
    expect(installationTotal([f('mixer')], new Map([['mixer', '0.00']]))).toBe('0.00')
  })
})

it('BR-F2: every reason the database gives has words for the team', () => {
  for (const gap of ['no_city', 'city_closed', 'no_contractor', 'no_price']) expect(FULL_SERVICE_GAP[gap]).toBeTruthy()
})

describe('BR-F4: the payout suggested for a visit', () => {
  it('is the usual payout for every fitting in the chosen rooms, to the paisa', () => {
    expect(suggestedPayout('600.50', 3)).toBe('1801.50')
  })
  it('is empty when nothing is on record or no room is chosen, never zero', () => {
    expect(suggestedPayout(null, 3)).toBeNull()
    expect(suggestedPayout('600', 0)).toBeNull()
  })
})
