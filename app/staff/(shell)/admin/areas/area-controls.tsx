'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { BadgeCheck, HardHat, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { authorisePartnerAction, endPartnerAction, saveContractorAction, setCityFullServiceAction, setContractorActiveAction } from '@/lib/actions/areas'

type City = { id: string; name: string }
type Contractor = { id: string; name: string; phone: string; trade: string; is_active: boolean; default_payout: number | null; document_path: string | null; notes: string | null; cityIds: string[]; partner_since: string | null; partner_user_id: string | null }

export function CityFullService({ cityId, name, enabled }: { cityId: string; name: string; enabled: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return <Switch checked={enabled} disabled={pending} aria-label={`Full service in ${name}`} onCheckedChange={(v) => start(async () => {
    const r = await setCityFullServiceAction(cityId, v)
    if (r.ok) { toast.success(v ? `Full service switched on in ${name}` : `${name} is Basic only — quotations already sent don’t change`); router.refresh() } else toast.error(r.message)
  })} />
}

export function ContractorActive({ id, name, active }: { id: string; name: string; active: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return <Switch checked={active} disabled={pending} aria-label={`${name} active`} onCheckedChange={(v) => start(async () => {
    const r = await setContractorActiveAction(id, v)
    if (r.ok) { toast.success(v ? `${name} is active` : `${name} deactivated — the record stays`); router.refresh() } else toast.error(r.message)
  })} />
}

/** D39: make the area's dealer or contractor REDUX's Authorised Service Partner, or change their login (BR-F6). */
export function PartnerDialog({ contractor: c, logins, today }: { contractor: Contractor; logins: { id: string; name: string }[]; today: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [v, setV] = useState({ since: c.partner_since ?? today, userId: c.partner_user_id ?? '' })
  const [pending, start] = useTransition()
  const missing = [!c.is_active && 'activate the contractor', !c.document_path && 'upload the signed agreement', c.default_payout === null && 'set the usual payout'].filter(Boolean)
  const run = (fn: () => ReturnType<typeof endPartnerAction>, ok: string) => start(async () => {
    const r = await fn()
    if (r.ok) { toast.success(ok); setOpen(false); router.refresh() } else toast.error(r.message)
  })
  return (
    <>
      <Button size="sm" variant={c.partner_since ? 'outline' : 'default'} aria-label={c.partner_since ? `Partner details of ${c.name}` : `Authorise ${c.name}`} onClick={() => { setV({ since: c.partner_since ?? today, userId: c.partner_user_id ?? '' }); setOpen(true) }}>
        {c.partner_since ? 'Partner details' : <><BadgeCheck aria-hidden /> Authorise</>}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{c.partner_since ? c.name : `Authorise ${c.name}`}</DialogTitle>
            <DialogDescription>An Authorised Service Partner removes and refits fittings in their area for REDUX. With a login they also survey, and are offered first for bookings in their city.</DialogDescription></DialogHeader>
          {missing.length > 0 && !c.partner_since ? <p className="rounded-md bg-warning-bg px-3 py-2 text-sm text-warning">First {missing.join(', ')}. Use Edit on this contractor.</p> : (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => authorisePartnerAction(c.id, v), c.partner_since ? 'Partner updated' : `${c.name} is now an Authorised Service Partner`) }}>
              <div className="space-y-1.5"><Label htmlFor="pt-since">Agreement started on</Label><Input id="pt-since" type="date" required max={today} value={v.since} onChange={(e) => setV((s) => ({ ...s, since: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label htmlFor="pt-user">Surveyor login (optional)</Label>
                <select id="pt-user" className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-redux-blue focus:ring-2 focus:ring-redux-blue/20" value={v.userId} onChange={(e) => setV((s) => ({ ...s, userId: e.target.value }))}>
                  <option value="">No login — removes and refits only</option>
                  {logins.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                <p className="text-xs text-muted-ink">Create the login under Admin → Users with the Surveyor role. REDUX still approves every survey before a quotation goes out.</p></div>
              <DialogFooter>
                {c.partner_since && <Button type="button" variant="ghost" disabled={pending} onClick={() => run(() => endPartnerAction(c.id), `${c.name} is no longer a partner. They stay a contractor.`)}>End partnership</Button>}
                <Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} {c.partner_since ? 'Save' : 'Authorise partner'}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function ContractorDialog({ cities, contractor: c }: { cities: City[]; contractor?: Contractor }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, start] = useTransition()
  return (
    <>
      {c ? <Button size="sm" variant="outline" onClick={() => setOpen(true)} aria-label={`Edit ${c.name}`}>Edit</Button>
        : <Button onClick={() => setOpen(true)}><HardHat aria-hidden /> Add a contractor</Button>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{c ? `Edit ${c.name}` : 'Add a contractor'}</DialogTitle><DialogDescription>Only the Super Admin sees contractors and what they are paid.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            start(async () => {
              const r = await saveContractorAction(data)
              if (r.ok) { toast.success(c ? 'Contractor updated' : 'Contractor added'); setOpen(false); router.refresh() } else toast.error(r.message)
            })
          }}>
            {c && <input type="hidden" name="id" value={c.id} />}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="k-name">Name</Label><Input id="k-name" name="name" required minLength={2} defaultValue={c?.name} /></div>
              <div className="space-y-1.5"><Label htmlFor="k-phone">Mobile</Label><Input id="k-phone" name="phone" inputMode="tel" required defaultValue={c?.phone ?? '+91'} /></div>
              <div className="space-y-1.5"><Label htmlFor="k-trade">Trade</Label><Input id="k-trade" name="trade" defaultValue={c?.trade ?? 'Plumber'} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="k-payout">Usual payout per fitting, per visit (₹, optional)</Label><Input id="k-payout" name="default_payout" type="number" min={0} step="0.01" className="num" defaultValue={c?.default_payout ?? ''} /></div>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Cities they cover</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {cities.map((city) => (
                  <label key={city.id} className="flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" name="city_ids" value={city.id} defaultChecked={c?.cityIds.includes(city.id)} className="size-4 accent-redux-blue" />{city.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="space-y-1.5"><Label htmlFor="k-file">ID or agreement (PDF, up to 4 MB{c?.document_path ? '; replaces the one on file' : ', optional'})</Label><Input id="k-file" name="file" type="file" accept="application/pdf" /></div>
            <div className="space-y-1.5"><Label htmlFor="k-notes">Notes</Label><Textarea id="k-notes" name="notes" rows={2} defaultValue={c?.notes ?? ''} /></div>
            <DialogFooter><Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
