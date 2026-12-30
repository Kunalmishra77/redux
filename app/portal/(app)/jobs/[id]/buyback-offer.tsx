'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { answerBuybackAction } from '@/lib/actions/buyback'

// CR-002 phase 5 (D38): the amount on the screen travels with the answer, so an offer that changed
// meanwhile is not accepted by accident (BR-BB1).
export function BuybackButtons({ jobId, id, total }: { jobId: string; id: string; total: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const answer = (accept: boolean) => start(async () => {
    const r = await answerBuybackAction(jobId, id, { accept, total })
    if (r.ok) toast.success(accept ? 'Accepted. REDUX will collect the old fittings.' : 'Noted. You keep the old fittings.')
    else toast.error(r.message)
    router.refresh()
  })
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Button disabled={pending} onClick={() => answer(true)}>{pending && <Loader2 className="animate-spin" />} Accept offer</Button>
      <Button variant="outline" disabled={pending} onClick={() => answer(false)}>Keep my fittings</Button>
    </div>
  )
}
