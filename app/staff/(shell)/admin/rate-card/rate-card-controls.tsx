'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CheckCircle2, CopyPlus, Loader2, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { activateRateCardAction, newRateCardVersionAction, setInstallationPriceAction, setRatePriceAction } from '@/lib/actions/admin'
import { formatInr } from '@/lib/services/money'

export function NewVersionButton({ fromId }: { fromId: string }) {
  const [pending, start] = useTransition()
  return (
    <Button disabled={pending} onClick={() => start(async () => {
      const r = await newRateCardVersionAction(fromId)
      if (r && !r.ok) toast.error(r.message)
    })}>{pending ? <Loader2 className="animate-spin" /> : <CopyPlus aria-hidden />} New version from this</Button>
  )
}

export function ActivateButton({ id, version }: { id: string; version: number }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <Button size="sm" disabled={pending} onClick={() => start(async () => {
      const r = await activateRateCardAction(id)
      if (r.ok) { toast.success(`v${version} is active — new quotes use it`); router.refresh() } else toast.error(r.message)
    })}>{pending ? <Loader2 className="animate-spin" /> : <CheckCircle2 aria-hidden />} Activate v{version}</Button>
  )
}

// A price: plain text when frozen; an inline input on a draft, saved on blur.
export function PriceCell({ id, price, kind, frozen }: { id: string; price: number; kind: 'rate' | 'market'; frozen: boolean }) {
  const router = useRouter()
  const [value, setValue] = useState(String(price))
  const [pending, start] = useTransition()
  if (frozen) return <span className="num">{formatInr(String(price), 'never')}</span>
  const save = () => {
    const n = Number(value)
    if (n === price) return
    start(async () => {
      const r = await setRatePriceAction(id, n, kind)
      if (r.ok) { toast.success('Price saved to the draft'); router.refresh() } else { toast.error(r.message); setValue(String(price)) }
    })
  }
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-muted-ink">₹</span>
      <input type="number" min={0} value={value} onChange={(e) => setValue(e.target.value)} onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        aria-label="Price" disabled={pending}
        className="num h-8 w-24 rounded-md border border-line bg-white px-2 text-right text-sm outline-none focus:border-redux-blue focus:ring-2 focus:ring-redux-blue/20" />
    </span>
  )
}

// CR-002 (BR-F3): the installation price of one fitting type. Blank until somebody sets it — a fitting
// without one keeps a quotation on Basic.
export function InstallationCell({ rateCardId, fittingTypeId, name, price, frozen }: { rateCardId: string; fittingTypeId: string; name: string; price: number | null; frozen: boolean }) {
  const router = useRouter()
  const initial = price === null ? '' : String(price)
  const [value, setValue] = useState(initial)
  const [pending, start] = useTransition()
  if (frozen) return price === null ? <span className="text-faint">—</span> : <span className="num">{formatInr(String(price), 'never')}</span>
  const save = () => {
    if (value.trim() === initial) return
    if (!value.trim()) { setValue(initial); return }
    start(async () => {
      const r = await setInstallationPriceAction({ rateCardId, fittingTypeId, price: Number(value) })
      if (r.ok) { toast.success('Price saved to the draft'); router.refresh() } else { toast.error(r.message); setValue(initial) }
    })
  }
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-muted-ink">₹</span>
      <input type="number" min={0} value={value} placeholder="—" onChange={(e) => setValue(e.target.value)} onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        aria-label={`Installation price, ${name}`} disabled={pending}
        className="num h-8 w-24 rounded-md border border-line bg-white px-2 text-right text-sm outline-none focus:border-redux-blue focus:ring-2 focus:ring-redux-blue/20" />
    </span>
  )
}

export function InstallationForAll({ rateCardId, gst, sac }: { rateCardId: string; gst: string; sac: string }) {
  const router = useRouter()
  const [f, setF] = useState({ price: '', gst, sac })
  const [pending, start] = useTransition()
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }))
  return (
    <form className="mb-5 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-white p-4 shadow-card" onSubmit={(e) => {
      e.preventDefault()
      start(async () => {
        const r = await setInstallationPriceAction({ rateCardId, price: Number(f.price), gstRate: Number(f.gst), hsnSac: f.sac })
        if (r.ok) { toast.success(`Installation price set for ${r.data.count} fitting types`); router.refresh() } else toast.error(r.message)
      })
    }}>
      <p className="mr-auto flex max-w-md items-start gap-2 text-sm text-muted-ink"><Wrench className="mt-0.5 size-4 shrink-0 text-redux-blue" aria-hidden />
        <span><strong className="text-ink">Dismantling &amp; installation.</strong> Added per fitting, before GST, when a quotation is Full service. Setting it here replaces the price of every fitting; change single ones in the table.</span></p>
      <div className="space-y-1"><Label htmlFor="ins-price">Price for every fitting (₹)</Label><Input id="ins-price" type="number" min={0} required value={f.price} onChange={set('price')} className="num h-9 w-40 text-right" /></div>
      <div className="space-y-1"><Label htmlFor="ins-gst">GST %</Label><Input id="ins-gst" type="number" min={0} max={28} step={0.5} required value={f.gst} onChange={set('gst')} className="num h-9 w-20 text-right" /></div>
      <div className="space-y-1"><Label htmlFor="ins-sac">SAC</Label><Input id="ins-sac" value={f.sac} onChange={set('sac')} className="num h-9 w-28" /></div>
      <Button type="submit" size="sm" variant="secondary" disabled={pending || !f.price}>{pending && <Loader2 className="animate-spin" />} Set for every fitting</Button>
    </form>
  )
}
