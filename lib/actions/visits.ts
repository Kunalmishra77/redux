'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Result } from '@/lib/result'

// CR-002 phase 3 (D36) — contractor visits on a Full service job. The rules are in the database
// functions: BR-F4 (dismantled before collection, installed before handover) and BR-F5 (payouts are the
// Super Admin's).

const fail = (e: { code?: string; message: string }): { ok: false; code: string; message: string } => ({
  ok: false, code: e.code ?? 'FAILED',
  // our own raise messages carry a rule tag and are written for people
  message: /\((BR|D11)-/.test(e.message) || /^Blocked:/.test(e.message) ? e.message.replace(/\s*\((BR|D11)-[A-Z0-9-]+\)/g, '')
    : e.code === '42501' ? 'You can’t change this visit.' : 'That didn’t work. Try again.',
})
const done = (jobId: string): Result<null> => {
  revalidatePath(`/staff/jobs/${jobId}`, 'layout'); revalidatePath('/staff/admin/areas')
  return { ok: true, data: null }
}
const MONEY = /^\d{1,10}(\.\d{1,2})?$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

export async function saveVisitAction(jobId: string, v: { id?: string; kind: 'dismantle' | 'install'; contractorId: string; plannedDate: string; unitIds: string[]; payout: string; note?: string }): Promise<Result<null>> {
  if (!v.id && !v.contractorId) return { ok: false, code: 'CONTRACTOR', message: 'Choose a contractor.' }
  if (!v.unitIds.length) return { ok: false, code: 'UNITS', message: 'Choose at least one room.' }
  if (!DATE.test(v.plannedDate)) return { ok: false, code: 'DATE', message: 'Choose the planned date.' }
  if (!MONEY.test(v.payout.trim())) return { ok: false, code: 'PAYOUT', message: 'Enter the agreed payout in rupees.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('save_assignment', { p: {
    id: v.id ?? null, job_id: jobId, kind: v.kind, contractor_id: v.contractorId || null, planned_date: v.plannedDate, unit_ids: v.unitIds, agreed_payout: v.payout.trim(), note: v.note ?? '',
  } })
  return error ? fail(error) : done(jobId)
}

/** `at` is a datetime-local value, read as Indian time. Empty means now. */
export async function completeVisitAction(jobId: string, id: string, at: string): Promise<Result<null>> {
  if (at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at)) return { ok: false, code: 'TIME', message: 'Choose when the work was done.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('complete_assignment', at ? { p_id: id, p_at: `${at}:00+05:30` } : { p_id: id })
  return error ? fail(error) : done(jobId)
}

export async function cancelVisitAction(jobId: string, id: string, reason: string): Promise<Result<null>> {
  if (!reason.trim()) return { ok: false, code: 'REASON', message: 'Give the reason.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('cancel_assignment', { p_id: id, p_reason: reason })
  return error ? fail(error) : done(jobId)
}

export async function savePayoutAction(jobId: string, id: string, v: { agreed: string; paidOn: string; reference: string }): Promise<Result<null>> {
  if (!MONEY.test(v.agreed.trim())) return { ok: false, code: 'PAYOUT', message: 'Enter the agreed payout in rupees.' }
  if (v.paidOn && !DATE.test(v.paidOn)) return { ok: false, code: 'DATE', message: 'Choose the payment date.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('save_payout', { p_id: id, p_agreed: Number(v.agreed), p_paid_on: v.paidOn || undefined, p_reference: v.reference || undefined })
  return error ? fail(error) : done(jobId)
}
