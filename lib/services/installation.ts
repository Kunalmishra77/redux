import { toPaise } from './money'

// CR-002 (D36) — Basic is restoration only; Full service adds dismantling and installation, priced per
// fitting being worked on from the same rate card version (BR-F1, BR-F3). On the server
// sync_installation_lines() decides; the surveyor app uses this for its on-site estimate.

export type ServicePackage = 'basic' | 'full'
export const PACKAGE_LABEL: Record<ServicePackage, string> = { basic: 'Basic', full: 'Full service' }

/** Why Full service cannot be chosen — quote_full_service_gap() in words (BR-F2, BR-F3). */
export const FULL_SERVICE_GAP: Record<string, string> = {
  no_city: 'Full service needs a city on the property.',
  city_closed: 'Full service is not offered in this city yet.',
  no_contractor: 'No active contractor covers this city yet.',
  no_price: 'This quotation’s rate card has no installation price for some of its fittings.',
}

/**
 * Installation for a set of fittings, before GST, as a decimal string. A fitting that needs no work
 * adds nothing. Null when there is nothing to install, or a fitting's type has no price: an estimate
 * that quietly left one out would be too low (BR-F3).
 */
export function installationTotal(fittings: { fittingTypeId: string; recommended: string }[], prices: ReadonlyMap<string, string>): string | null {
  const worked = fittings.filter((f) => f.recommended !== 'no_action')
  if (!worked.length) return null
  let paise = 0n
  for (const f of worked) {
    const price = prices.get(f.fittingTypeId)
    if (price === undefined) return null
    paise += toPaise(price)
  }
  return `${paise / 100n}.${(paise % 100n).toString().padStart(2, '0')}`
}

// CR-002 phase 3 — contractor visits (BR-F4)
export type VisitKind = 'dismantle' | 'install'
export const VISIT_KIND: Record<VisitKind, string> = { dismantle: 'Dismantling', install: 'Installation' }

/** A contractor's usual payout is per fitting, per visit. Null when none is on record: nothing is guessed. */
export function suggestedPayout(perFitting: string | null, fittings: number): string | null {
  if (perFitting === null || fittings <= 0) return null
  const paise = toPaise(perFitting) * BigInt(fittings)
  return `${paise / 100n}.${(paise % 100n).toString().padStart(2, '0')}`
}

// CR-002 phase 6 (D39) — the area's dealer as REDUX's Authorised Service Partner (BR-F6)
/** An area with enough won customers and no partner is worth one: REDUX's own people need not travel for every visit. */
export const suggestPartner = (wonCustomers: number, partners: number, after: number): boolean => after > 0 && partners === 0 && wonCustomers >= after

/** Who to offer first for a survey: the partner of that city, then the city's own surveyors, then the rest. */
export function rankSurveyors<T extends { partner: boolean; sameCity: boolean }>(list: T[]): T[] {
  const rank = (s: T) => (s.sameCity ? (s.partner ? 0 : 1) : 2)
  return [...list].sort((a, b) => rank(a) - rank(b))
}
