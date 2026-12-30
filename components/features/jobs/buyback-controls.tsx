'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, Recycle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cancelBuybackAction, collectBuybackAction, recordBuybackAnswerAction, saveBuybackAction, settleBuybackAction } from '@/lib/actions/buyback'
import type { Buyback, BuybackItem } from '@/lib/services/buyback'
import { formatInr } from '@/lib/services/money'
import type { Result } from '@/lib/result'

type Line = { id: string; unit_label: string | null; description: string; qty: number }
const field = 'h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-redux-blue focus:ring-2 focus:ring-redux-blue/20'

function useSubmit(close: () => void) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const run = (fn: () => Promise<Result<null>>, ok: string) => start(async () => {
    const r = await fn()
    if (r.ok) { toast.success(ok); close(); router.refresh() } else toast.error(r.message)
  })
  return { pending, run }
}

/** Make an offer, or change one the customer has not answered. */
export function BuybackOffer({ jobId, noun, lines, offer }: { jobId: string; noun: string; lines: Line[]; offer?: Buyback }) {
  const initial = () => Object.fromEntries(lines.map((l) => {
    const old = offer?.items.find((i) => i.line_id === l.id)
    return [l.id, { on: offer ? !!old : true, qty: String(old?.qty ?? l.qty), value: old?.unit_value ?? '' }]
  }))
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState(initial)
  const [note, setNote] = useState(offer?.note ?? '')
  const { pending, run } = useSubmit(() => setOpen(false))
  const set = (id: string, v: Partial<{ on: boolean; qty: string; value: string }>) => setRows((r) => ({ ...r, [id]: { ...r[id]!, ...v } }))
  const chosen = lines.filter((l) => rows[l.id]?.on)
  return (
    <>
      <Button size="sm" variant={offer ? 'outline' : 'default'} onClick={() => { setRows(initial()); setNote(offer?.note ?? ''); setOpen(true) }}>{offer ? 'Change offer' : <><Recycle aria-hidden /> Make an offer</>}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{offer ? 'Change the buyback offer' : 'Offer to buy the old fittings'}</DialogTitle>
            <DialogDescription>Only fittings being replaced. The quotation and invoice do not change. The customer sees this offer in their portal.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault()
            run(() => saveBuybackAction(jobId, { id: offer?.id, note, items: chosen.map((l) => ({ lineId: l.id, qty: Number(rows[l.id]!.qty), value: rows[l.id]!.value })) }), offer ? 'Offer changed' : 'Offer sent to the customer’s portal')
          }}>
            {lines.map((l) => {
              const r = rows[l.id]!
              return (
                <fieldset key={l.id} className="rounded-md border border-line p-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-ink"><input type="checkbox" className="size-4 accent-redux-blue" checked={r.on} onChange={(e) => set(l.id, { on: e.target.checked })} />{l.unit_label ? `${noun} ${l.unit_label} · ` : ''}{l.description}</label>
                  {r.on && <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="space-y-1.5"><Label htmlFor={`bq-${l.id}`}>Quantity (up to {l.qty})</Label><Input id={`bq-${l.id}`} type="number" min={1} max={l.qty} step={1} required className="num" value={r.qty} onChange={(e) => set(l.id, { qty: e.target.value })} /></div>
                    <div className="space-y-1.5"><Label htmlFor={`bv-${l.id}`}>Value each (₹)</Label><Input id={`bv-${l.id}`} type="number" min={0} step="0.01" required className="num" value={r.value} onChange={(e) => set(l.id, { value: e.target.value })} /></div>
                  </div>}
                </fieldset>
              )
            })}
            <div className="space-y-1.5"><Label htmlFor="bb-note">Note for the customer (optional)</Label><Textarea id="bb-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <DialogFooter><Button type="submit" disabled={pending || !chosen.length}>{pending && <Loader2 className="animate-spin" />} {offer ? 'Save' : 'Send offer'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function BuybackAnswer({ jobId, id, total }: { jobId: string; id: string; total: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const { pending, run } = useSubmit(() => setOpen(false))
  const answer = (accept: boolean) => run(() => recordBuybackAnswerAction(jobId, id, { accept, total, note }), 'Answer recorded')
  return (
    <>
      <Button size="sm" onClick={() => { setNote(''); setOpen(true) }}>Record an answer</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>The customer answered by phone</DialogTitle><DialogDescription>Offer: {formatInr(total)}. They can also answer in the portal themselves.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="ba-note">Who answered, and how</Label><Input id="ba-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Chief engineer, by phone" /></div>
          <DialogFooter>
            <Button variant="outline" disabled={pending || !note.trim()} onClick={() => answer(false)}>They keep the fittings</Button>
            <Button disabled={pending || !note.trim()} onClick={() => answer(true)}>{pending && <Loader2 className="animate-spin" />} They accept</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function BuybackCollect({ jobId, id, noun, items, salvage, today }: { jobId: string; id: string; noun: string; items: BuybackItem[]; salvage: { id: string; name: string }[]; today: string }) {
  const [open, setOpen] = useState(false)
  const [on, setOn] = useState(today)
  const [stock, setStock] = useState('')
  const [qty, setQty] = useState<Record<string, string>>({})
  const { pending, run } = useSubmit(() => setOpen(false))
  return (
    <>
      <Button size="sm" onClick={() => { setOn(today); setQty(Object.fromEntries(items.map((i) => [i.line_id, String(i.qty)]))); setOpen(true) }}>Record collection</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Old fittings collected</DialogTitle><DialogDescription>Enter what was really handed over. The amount to pay follows it.</DialogDescription></DialogHeader>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => collectBuybackAction(jobId, id, { on, stockItemId: stock, items: items.map((i) => ({ lineId: i.line_id, qty: Number(qty[i.line_id]) })) }), 'Collection recorded') }}>
            {items.map((i) => (
              <div key={i.line_id} className="flex items-center gap-3"><Label htmlFor={`cq-${i.line_id}`} className="mr-auto">{i.unit_label ? `${noun} ${i.unit_label} · ` : ''}{i.description}</Label>
                <Input id={`cq-${i.line_id}`} type="number" min={0} max={i.qty} step={1} required className="num w-24" value={qty[i.line_id] ?? ''} onChange={(e) => setQty((q) => ({ ...q, [i.line_id]: e.target.value }))} /></div>
            ))}
            <div className="space-y-1.5"><Label htmlFor="co-on">Collected on</Label><Input id="co-on" type="date" max={today} required value={on} onChange={(e) => setOn(e.target.value)} /></div>
            {salvage.length > 0 && <div className="space-y-1.5"><Label htmlFor="co-st">Receive into stock (optional)</Label>
              <select id="co-st" className={field} value={stock} onChange={(e) => setStock(e.target.value)}><option value="">Don’t add to stock</option>{salvage.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>}
            <DialogFooter><Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function BuybackSettle({ jobId, id, total, today, from }: { jobId: string; id: string; total: string; today: string; from: string }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState({ on: today, reference: '' })
  const { pending, run } = useSubmit(() => setOpen(false))
  return (
    <>
      <Button size="sm" onClick={() => { setV({ on: today, reference: '' }); setOpen(true) }}>Record payment</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{formatInr(total)} paid to the customer</DialogTitle><DialogDescription>Record what was paid outside the platform. No tax is worked out here.</DialogDescription></DialogHeader>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => settleBuybackAction(jobId, id, v), 'Payment recorded') }}>
            <div className="space-y-1.5"><Label htmlFor="se-on">Paid on</Label><Input id="se-on" type="date" min={from} max={today} required value={v.on} onChange={(e) => setV((s) => ({ ...s, on: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label htmlFor="se-ref">Reference</Label><Input id="se-ref" required value={v.reference} onChange={(e) => setV((s) => ({ ...s, reference: e.target.value }))} placeholder="UPI or bank reference" /></div>
            <DialogFooter className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function BuybackCancel({ jobId, id }: { jobId: string; id: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const { pending, run } = useSubmit(() => setOpen(false))
  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => { setReason(''); setOpen(true) }}>Cancel buyback</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Cancel this buyback</DialogTitle><DialogDescription>It stays in the history. A new offer can be made after.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="bc-why">Reason</Label><Input id="bc-why" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <DialogFooter><Button variant="destructive" disabled={pending || !reason.trim()} onClick={() => run(() => cancelBuybackAction(jobId, id, reason), 'Buyback cancelled')}>{pending && <Loader2 className="animate-spin" />} Cancel buyback</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
