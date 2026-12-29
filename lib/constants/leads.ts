// What a lead has asked for, from interest(leads) (BR-L9). Plain module: server and client components.
export type Interest = 'restoration' | 'new_installation' | 'both'

export const INTEREST: Record<Interest, string> = {
  restoration: 'Restoration',
  new_installation: 'New installation',
  both: 'Restoration, and also new installation',
}

/** The lead list filter: a lead that asked for both is found under either. */
export const INTEREST_FILTER: Record<string, { label: string; values: Interest[] }> = {
  restoration: { label: 'Restoration', values: ['restoration', 'both'] },
  new_installation: { label: 'New installation', values: ['new_installation', 'both'] },
}

/** Who is asking: Hotel, Home, Dealer, or the business segment. */
export function whoAsks(l: { customer_type: string | null; segment: { name: string } | null }): string | null {
  if (l.customer_type === 'hotel') return 'Hotel'
  if (l.customer_type === 'home') return 'Home'
  if (l.customer_type === 'dealer') return 'Dealer'
  return l.segment?.name ?? null
}
