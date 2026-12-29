'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CalendarPlus, Check, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cancelVisitAction, completeVisitAction, savePayoutAction, saveVisitAction } from '@/lib/actions/visits'
import type { Result } from '@/lib/result'
import { suggestedPayout, VISIT_KIND, type VisitKind } from '@/lib/services/installation'

export type VisitRoom = { id: string; label: string; fittings: number; planDismantle: boolean; planInstall: boolean }
export type VisitContractor = { id: string; name: string; defaultPayout: string | null }
export type EditableVisit = { id: string; kind: VisitKind; contractor: string; plannedDate: string; unitIds: string[]; note: string | null; agreed: string }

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

/** Plan a visit, or change the date, rooms or payout of one that has not happened yet. */
export function VisitDialog({ jobId, noun, rooms, contractors, today, visit }: { jobId: string; noun: string; rooms: VisitRoom[]; contractors: VisitContractor[]; today: string; visit?: EditableVisit }) {
  const [open, setOpen] = useState(false)
  const firstKind: VisitKind = visit?.kind ?? (rooms.some((r) => r.planDismantle) ? 'dismantle' : 'install')
  const can = (r: VisitRoom, k: VisitKind) => (k === 'dismantle' ? r.planDismantle : r.planInstall) || !!visit?.unitIds.includes(r.id)
  const allFor = (k: VisitKind) => rooms.filter((r) => can(r, k)).map((r) => r.id)
  const [kind, setKind] = useState<VisitKind>(firstKind)
  const [units, setUnits] = useState<string[]>(visit?.unitIds ?? allFor(firstKind))
  const [who, setWho] = useState('')
  const [date, setDate] = useState(visit?.plannedDate ?? '')
  const [payout, setPayout] = useState<string | null>(visit?.agreed ?? null)      // null: follow the usual payout
  const [note, setNote] = useState(visit?.note ?? '')
  const { pending, run } = useSubmit(() => setOpen(false))
  const fittings = rooms.filter((r) => units.includes(r.id)).reduce((n, r) => n + r.fittings, 0)
  const suggested = suggestedPayout(contractors.find((c) => c.id === who)?.defaultPayout ?? null, fittings)
  const amount = payout ?? suggested ?? ''
  const reset = () => {
    setKind(firstKind); setUnits(visit?.unitIds ?? allFor(firstKind)); setWho(''); setDate(visit?.plannedDate ?? ''); setPayout(visit?.agreed ?? null); setNote(visit?.note ?? '')
  }
  const choices = rooms.filter((r) => can(r, kind))

  return (
    <>
      <Button size={visit ? 'xs' : 'sm'} variant={visit ? 'outline' : 'default'} onClick={() => { reset(); setOpen(true) }}>
        {visit ? 'Change' : <><CalendarPlus aria-hidden /> Plan a visit</>}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{visit ? `${VISIT_KIND[visit.kind]} by ${visit.contractor}` : 'Plan a contractor visit'}</DialogTitle>
            <DialogDescription>{visit ? 'To send somebody else, cancel this visit and plan another.' : 'Dismantling comes before collection, installation after the fittings are back.'}</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault()
            run(() => saveVisitAction(jobId, { id: visit?.id, kind, contractorId: who, plannedDate: date, unitIds: units, payout: amount, note }), visit ? 'Visit updated' : `${VISIT_KIND[kind]} planned`)
          }}>
            {!visit && (
              <fieldset className="grid grid-cols-2 gap-2">
                <legend className="mb-2 text-sm font-medium">Work</legend>
                {(['dismantle', 'install'] as const).map((k) => (
                  <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm ${kind === k ? 'border-redux-blue bg-pale' : 'border-line'} ${allFor(k).length ? '' : 'cursor-not-allowed opacity-50'}`}>
                    <input type="radio" name="visit-kind" className="accent-redux-blue" checked={kind === k} disabled={!allFor(k).length} onChange={() => { setKind(k); setUnits(allFor(k)) }} /> {VISIT_KIND[k]}
                  </label>
                ))}
              </fieldset>
            )}
            <fieldset>
              <legend className="mb-2 text-sm font-medium">{noun}s</legend>
              <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                {choices.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" className="size-4 accent-redux-blue" checked={units.includes(r.id)} onChange={(e) => setUnits((u) => (e.target.checked ? [...u, r.id] : u.filter((x) => x !== r.id)))} />
                    {noun} {r.label} <span className="num text-xs text-muted-ink">({r.fittings})</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              {!visit && (
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="v-who">Contractor</Label>
                  <select id="v-who" className={field} required value={who} onChange={(e) => setWho(e.target.value)}>
                    <option value="">Choose…</option>
                    {contractors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {contractors.length === 0 && <p className="text-xs text-danger">No active contractor covers this city. Add one under Admin → Full service &amp; contractors.</p>}
                </div>
              )}
              <div className="space-y-1.5"><Label htmlFor="v-date">Planned date</Label><Input id="v-date" type="date" required min={visit ? undefined : today} value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="v-pay">Agreed payout (₹)</Label><Input id="v-pay" type="number" min={0} step="0.01" required className="num" value={amount} onChange={(e) => setPayout(e.target.value)} />
                {payout === null && suggested !== null && <p className="text-xs text-muted-ink">Usual payout × {fittings} fitting{fittings === 1 ? '' : 's'}</p>}</div>
            </div>
            <div className="space-y-1.5"><Label htmlFor="v-note">Note for the team (optional)</Label><Textarea id="v-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Service lift only before 11 am" /></div>
            <DialogFooter><Button type="submit" disabled={pending || !units.length}>{pending && <Loader2 className="animate-spin" />} {visit ? 'Save' : 'Plan visit'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function VisitDone({ jobId, id, kind }: { jobId: string; id: string; kind: VisitKind }) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState('')
  const { pending, run } = useSubmit(() => setOpen(false))
  return (
    <>
      <Button size="xs" onClick={() => { setAt(''); setOpen(true) }}><Check aria-hidden /> Mark done</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{VISIT_KIND[kind]} is done</DialogTitle>
            <DialogDescription>{kind === 'dismantle' ? 'The downtime clock starts at the time you give here.' : 'After this the handover checks can be recorded.'} If some rooms were not finished, take them off the visit first.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="d-at">Finished at (leave empty for now)</Label><Input id="d-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} /></div>
          <DialogFooter><Button disabled={pending} onClick={() => run(() => completeVisitAction(jobId, id, at), `${VISIT_KIND[kind]} recorded`)}>{pending && <Loader2 className="animate-spin" />} Record as done</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function VisitCancel({ jobId, id, wasDone }: { jobId: string; id: string; wasDone: boolean }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const { pending, run } = useSubmit(() => setOpen(false))
  return (
    <>
      <Button size="xs" variant="ghost" onClick={() => { setReason(''); setOpen(true) }}>{wasDone ? 'Not done' : 'Cancel visit'}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{wasDone ? 'This visit was not done' : 'Cancel this visit'}</DialogTitle>
            <DialogDescription>The visit stays in the history as cancelled and nothing is owed for it. Then plan another one.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="c-why">Reason</Label><Input id="c-why" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Contractor not available" /></div>
          <DialogFooter><Button variant="destructive" disabled={pending || !reason.trim()} onClick={() => run(() => cancelVisitAction(jobId, id, reason), 'Visit cancelled')}>{pending && <Loader2 className="animate-spin" />} Cancel visit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** BR-F5: Super Admin only. Clearing the date marks it unpaid again. */
export function PayoutDialog({ jobId, id, contractor, agreed, paidOn, reference, today }: { jobId: string; id: string; contractor: string; agreed: string; paidOn: string | null; reference: string | null; today: string }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState({ agreed, paidOn: paidOn ?? today, reference: reference ?? '' })
  const { pending, run } = useSubmit(() => setOpen(false))
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((s) => ({ ...s, [k]: e.target.value }))
  return (
    <>
      <Button size="xs" variant="outline" onClick={() => { setV({ agreed, paidOn: paidOn ?? today, reference: reference ?? '' }); setOpen(true) }}>{paidOn ? 'Payment' : 'Record payment'}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Payout to {contractor}</DialogTitle><DialogDescription>Record what was paid outside the platform. No tax is worked out here. Leave the date empty if it is not paid yet.</DialogDescription></DialogHeader>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => savePayoutAction(jobId, id, v), v.paidOn ? 'Payment recorded' : 'Payout saved') }}>
            <div className="space-y-1.5"><Label htmlFor="p-amt">Amount (₹)</Label><Input id="p-amt" type="number" min={0} step="0.01" required className="num" value={v.agreed} onChange={set('agreed')} /></div>
            <div className="space-y-1.5"><Label htmlFor="p-on">Paid on</Label><Input id="p-on" type="date" max={today} value={v.paidOn} onChange={set('paidOn')} /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="p-ref">Reference (optional)</Label><Input id="p-ref" value={v.reference} onChange={set('reference')} placeholder="UPI or bank reference" /></div>
            <DialogFooter className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
