'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { requirePortalUser } from '@/lib/data/portal'
import type { Result } from '@/lib/result'

// CR-002 phase 5 (D38) — the rules are in the database functions (BR-BB1).

const fail = (e: { code?: string; message: string }): { ok: false; code: string; message: string } => ({
  ok: false, code: e.code ?? 'FAILED',
  message: /\(BR-/.test(e.message) ? e.message.replace(/\s*\(BR-[A-Z0-9-]+\)/g, '') : e.code === '42501' ? 'You can’t change this buyback.' : 'That didn’t work. Try again.',
})
const done = (jobId: string): Result<null> => {
  revalidatePath(`/staff/jobs/${jobId}`, 'layout'); revalidatePath(`/portal/jobs/${jobId}`)
  return { ok: true, data: null }
}
const MONEY = /^\d{1,10}(\.\d{1,2})?$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

export async function saveBuybackAction(jobId: string, v: { id?: string; note: string; items: { lineId: string; qty: number; value: string }[] }): Promise<Result<null>> {
  await requireRole(['super_admin'])
  if (!v.items.length) return { ok: false, code: 'ITEMS', message: 'Choose at least one fitting.' }
  if (v.items.some((i) => !MONEY.test(i.value.trim()))) return { ok: false, code: 'VALUE', message: 'Enter the value of each fitting in rupees.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('save_buyback', { p: { id: v.id ?? null, job_id: jobId, note: v.note, items: v.items.map((i) => ({ line_id: i.lineId, qty: i.qty, unit_value: i.value.trim() })) } })
  return error ? fail(error) : done(jobId)
}

/** The customer's answer given by phone, recorded by the Super Admin with who and how. */
export async function recordBuybackAnswerAction(jobId: string, id: string, v: { accept: boolean; total: string; note: string }): Promise<Result<null>> {
  await requireRole(['super_admin'])
  if (!v.note.trim()) return { ok: false, code: 'NOTE', message: 'Say who answered and how.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('answer_buyback', { p_id: id, p_accept: v.accept, p_expected_total: Number(v.total), p_note: v.note })
  return error ? fail(error) : done(jobId)
}

export async function answerBuybackAction(jobId: string, id: string, v: { accept: boolean; total: string }): Promise<Result<null>> {
  await requirePortalUser()
  const supabase = await createClient()
  const { error } = await supabase.rpc('answer_buyback', { p_id: id, p_accept: v.accept, p_expected_total: Number(v.total) })
  if (error) { revalidatePath(`/portal/jobs/${jobId}`); return fail(error) }
  return done(jobId)
}

export async function collectBuybackAction(jobId: string, id: string, v: { on: string; items: { lineId: string; qty: number }[]; stockItemId: string }): Promise<Result<null>> {
  await requireRole(['super_admin'])
  if (!DATE.test(v.on)) return { ok: false, code: 'DATE', message: 'Choose the day they were collected.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('collect_buyback', { p_id: id, p_items: v.items.map((i) => ({ line_id: i.lineId, qty: i.qty })), p_on: v.on, p_stock_item: v.stockItemId || undefined })
  if (!error) revalidatePath('/staff/admin/stock')
  return error ? fail(error) : done(jobId)
}

export async function settleBuybackAction(jobId: string, id: string, v: { on: string; reference: string }): Promise<Result<null>> {
  await requireRole(['super_admin'])
  if (!DATE.test(v.on)) return { ok: false, code: 'DATE', message: 'Choose the payment date.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('settle_buyback', { p_id: id, p_on: v.on, p_reference: v.reference })
  return error ? fail(error) : done(jobId)
}

export async function cancelBuybackAction(jobId: string, id: string, reason: string): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { error } = await supabase.rpc('cancel_buyback', { p_id: id, p_reason: reason })
  return error ? fail(error) : done(jobId)
}
