'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { requestOtherPackageAction } from '@/lib/actions/portal'
import { PACKAGE_LABEL, type ServicePackage } from '@/lib/services/installation'
import { formatInr } from '@/lib/services/money'

// CR-002 (BR-F1): what this quotation includes and what the other package would cost. Asking for the
// other one tells the team; it never changes a quotation that was already sent.
export function PackagePanel({ quoteId, current, total, otherTotal, requested }: { quoteId: string; current: ServicePackage; total: string; otherTotal: string | null; requested: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const other: ServicePackage = current === 'full' ? 'basic' : 'full'
  const about: Record<ServicePackage, string> = {
    basic: 'Restoration only. You arrange removing the fittings and installing them back.',
    full: 'We remove the fittings, restore them and install them back.',
  }
  return (
    <section className="rounded-xl border border-line bg-white p-5 shadow-card">
      <h2 className="text-lg font-semibold text-ink">What’s included</h2>
      <div className={`mt-3 grid gap-3 ${otherTotal === null ? '' : 'sm:grid-cols-2'}`}>
        <div className="rounded-lg border-2 border-redux-blue bg-pale p-4">
          <p className="flex items-center justify-between gap-2 font-semibold text-redux-blue"><span className="flex items-center gap-1.5"><Check className="size-4" aria-hidden /> {PACKAGE_LABEL[current]}</span><span className="num">{formatInr(String(total), 'never')}</span></p>
          <p className="mt-1 text-sm text-ink">{about[current]}</p>
          <p className="mt-2 text-xs text-muted-ink">This quotation</p>
        </div>
        {otherTotal !== null && (
          <div className="rounded-lg border border-line p-4">
            <p className="flex items-center justify-between gap-2 font-semibold text-ink"><span>{PACKAGE_LABEL[other]}</span><span className="num">{formatInr(String(otherTotal), 'never')}</span></p>
            <p className="mt-1 text-sm text-muted-ink">{about[other]}</p>
            {requested ? <p className="mt-3 text-sm font-medium text-redux-blue">You’ve asked for this. REDUX will send you a new quotation.</p> : (
              <Button className="mt-3" size="sm" variant="outline" disabled={pending} onClick={() => start(async () => {
                const r = await requestOtherPackageAction(quoteId)
                if (r.ok) { toast.success('Sent. REDUX will send you a new quotation.'); router.refresh() } else toast.error(r.message)
              })}>{pending && <Loader2 className="animate-spin" />} Ask for {PACKAGE_LABEL[other]}</Button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
