'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check, Loader2, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { decideSurveyAction } from '@/lib/actions/surveys'

// CR-002 (D35, BR-S12) — approve the survey, or send it back to its surveyor with what to change.
export function ApprovalControls({ surveyId, canSendBack }: { surveyId: string; canSendBack: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [pending, start] = useTransition()
  const decide = (approve: boolean) => start(async () => {
    const r = await decideSurveyAction(surveyId, approve, approve ? undefined : note)
    if (r.ok) { toast.success(approve ? 'Survey approved — its quotation can be issued' : 'Sent back to the surveyor'); setOpen(false); setNote(''); router.refresh() } else toast.error(r.message)
  })
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => decide(true)}>{pending && !open ? <Loader2 className="animate-spin" /> : <Check aria-hidden />} Approve survey</Button>
      {canSendBack && <Button size="sm" variant="outline" disabled={pending} onClick={() => setOpen(true)}><Undo2 aria-hidden /> Send back</Button>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Send back to the surveyor</DialogTitle><DialogDescription>Reopens the survey in their app with your note. They submit it again when it is done.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="back-note">What needs to change?</Label><Textarea id="back-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Room 204: the shower mixer is missing from the survey" /></div>
          <DialogFooter><Button disabled={pending || !note.trim()} onClick={() => decide(false)}>{pending && <Loader2 className="animate-spin" />} Send back</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
