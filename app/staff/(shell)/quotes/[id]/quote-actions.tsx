'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CopyPlus, Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { issueQuoteAction, newVersionAction, setDiscountAction, setPackageAction } from '@/lib/actions/quotes'
import { applyOfferAction } from '@/lib/actions/outreach'
import { PACKAGE_LABEL, type ServicePackage } from '@/lib/services/installation'
import { formatInr } from '@/lib/services/money'

export function IssueButton({ quoteId }: { quoteId: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <Button disabled={pending} onClick={() => start(async () => {
      const r = await issueQuoteAction(quoteId)
      if (r.ok) { toast.success('Issued — validity and terms frozen, PDF hashed, WhatsApp queued to the customer'); router.refresh() } else toast.error(r.message)
    })}>{pending ? <Loader2 className="animate-spin" /> : <Send aria-hidden />} Issue &amp; send</Button>
  )
}

export function NewVersionButton({ quoteId }: { quoteId: string }) {
  const [pending, start] = useTransition()
  return (
    <Button variant="outline" disabled={pending} onClick={() => start(async () => {
      const r = await newVersionAction(quoteId)
      if (r && !r.ok) toast.error(r.message)
    })}>{pending ? <Loader2 className="animate-spin" /> : <CopyPlus aria-hidden />} New version</Button>
  )
}

// BR-A6: above the threshold a reason is needed and the quote waits for the Super Admin
export function DiscountControl({ quoteId, current, threshold, isAdmin }: { quoteId: string; current: number; threshold: number; isAdmin: boolean }) {
  const router = useRouter()
  const [pct, setPct] = useState(String(current))
  const [reason, setReason] = useState('')
  const [pending, start] = useTransition()
  const n = Number(pct)
  const needsApproval = !isAdmin && n > threshold
  return (
    <div className="rounded-md bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="disc" className="text-sm">Discount</label>
        <span className="flex items-center gap-1">
          <Input id="disc" type="number" min={0} max={100} step={0.5} value={pct} onChange={(e) => setPct(e.target.value)} className="num h-8 w-20 text-right" />
          <span className="text-sm text-muted-ink">%</span>
        </span>
      </div>
      {needsApproval && (
        <>
          <p className="mt-2 text-xs text-warning">Above {threshold}% — this goes to the Super Admin for approval before the quote can be sent.</p>
          <Input className="mt-2 h-8" placeholder="Reason for the approver" value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Discount reason" />
        </>
      )}
      <Button size="xs" variant="secondary" className="mt-2" disabled={pending || n === current || (needsApproval && !reason.trim())}
        onClick={() => start(async () => {
          const r = await setDiscountAction(quoteId, n, reason)
          if (r.ok) { toast.success(r.data.status === 'pending_approval' ? 'Sent for approval' : 'Discount applied'); router.refresh() } else toast.error(r.message)
        })}>Apply</Button>
    </div>
  )
}

// CR-001 phase 9 (BR-R5) — an offer code on a draft; the larger of offer and referral discount wins
export function OfferControl({ quoteId }: { quoteId: string }) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [pending, start] = useTransition()
  return (
    <div className="flex items-center gap-2 pt-1">
      <Input aria-label="Offer code" className="num h-8 uppercase" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Offer code" />
      <Button size="xs" variant="outline" disabled={pending || code.trim().length < 3} onClick={() => start(async () => {
        const r = await applyOfferAction(quoteId, code)
        if (!r.ok) toast.error(r.message)
        else if (!r.data.applied) toast.message(r.data.reason ?? 'Not applied')
        else { toast.success('Offer applied'); setCode(''); router.refresh() }
      })}>{pending && <Loader2 className="animate-spin" />} Apply</Button>
    </div>
  )
}

// CR-002 (BR-F1, BR-F2): the package of a draft, with what each would total. Full service is off, with
// the reason, where the area cannot offer it.
export function PackageControl({ quoteId, current, total, otherTotal, blocked }: { quoteId: string; current: ServicePackage; total: string; otherTotal: string | null; blocked: string | null }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const options: ServicePackage[] = ['basic', 'full']
  return (
    <fieldset disabled={pending}>
      <legend className="sr-only">Service package</legend>
      <div className="space-y-2">
        {options.map((p) => {
          const amount = p === current ? total : otherTotal
          const off = p === 'full' && current !== 'full' && !!blocked
          return (
            <label key={p} className={`flex items-start gap-3 rounded-md border p-3 text-sm ${p === current ? 'border-redux-blue bg-pale' : 'border-line'} ${off ? 'opacity-60' : 'cursor-pointer'}`}>
              <input type="radio" name="package" className="mt-1 accent-redux-blue" checked={p === current} disabled={off} onChange={() => start(async () => {
                const r = await setPackageAction(quoteId, p)
                if (r.ok) { toast.success(`Quotation is now ${PACKAGE_LABEL[p]}`); router.refresh() } else toast.error(r.message)
              })} />
              <span className="flex-1"><span className="font-semibold text-ink">{PACKAGE_LABEL[p]}</span>
                <span className="block text-xs text-muted-ink">{p === 'basic' ? 'Restoration only; the customer removes and refits the fittings.' : 'Restoration, dismantling and installation.'}</span></span>
              {amount !== null && <span className="num font-semibold text-ink">{formatInr(String(amount), 'never')}</span>}
            </label>
          )
        })}
      </div>
      {blocked && <p className={`mt-2 text-xs ${current === 'full' ? 'text-danger' : 'text-muted-ink'}`}>{blocked}</p>}
    </fieldset>
  )
}
