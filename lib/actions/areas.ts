'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth/session'
import { normalisePhone } from '@/lib/services/phone'
import type { Result } from '@/lib/result'

// CR-002 phase 2 (D36) — the cities that offer Full service and the contractors behind it. RLS limits
// every table here to the Super Admin (BR-F5); whether Full service can be sold is decided in the
// database from both (BR-F2).

const failed = (code: string | undefined) => ({ ok: false as const, code: code ?? 'FAILED', message: code === '42501' ? 'Only the Super Admin can do that.' : 'That didn’t work. Try again.' })
const partnerFailed = (e: { code?: string; message: string }) => e.message.includes('(BR-F6)') ? { ok: false as const, code: e.code ?? 'FAILED', message: `${e.message.replace(/\s*\(BR-F6\)/, '')}.` } : failed(e.code)
const refresh = () => revalidatePath('/staff/admin/areas')

export async function setCityFullServiceAction(cityId: string, enabled: boolean): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { data, error } = await supabase.from('cities').update({ full_service_enabled: enabled }).eq('id', cityId).select('id')
  if (error || !data?.length) return failed(error?.code)
  refresh()
  return { ok: true, data: null }
}

export async function setContractorActiveAction(id: string, active: boolean): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { data, error } = await supabase.from('contractors').update({ is_active: active }).eq('id', id).select('id')
  if (error || !data?.length) return failed(error?.code)
  refresh()
  return { ok: true, data: null }
}

/** BR-F6: the contractor needs a signed agreement and a usual payout; the database checks both. */
export async function authorisePartnerAction(id: string, v: { since: string; userId: string }): Promise<Result<null>> {
  await requireRole(['super_admin'])
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.since)) return { ok: false, code: 'DATE', message: 'Choose the day the agreement started.' }
  const supabase = await createClient()
  const { error } = await supabase.rpc('authorise_partner', { p_contractor: id, p_since: v.since, p_user: v.userId || undefined })
  if (error) return partnerFailed(error)
  refresh()
  return { ok: true, data: null }
}

export async function endPartnerAction(id: string): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { error } = await supabase.rpc('end_partner', { p_contractor: id })
  if (error) return partnerFailed(error)
  refresh()
  return { ok: true, data: null }
}

export async function saveContractorAction(form: FormData): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const text = (k: string) => String(form.get(k) ?? '').trim()
  const phone = normalisePhone(text('phone'))
  const payout = text('default_payout')
  const cities = form.getAll('city_ids').map(String).filter(Boolean)
  if (text('name').length < 2) return { ok: false, code: 'NAME', message: 'Enter the contractor’s name.' }
  if (!phone) return { ok: false, code: 'PHONE', message: 'Enter a valid mobile number.' }
  if (!cities.length) return { ok: false, code: 'CITY', message: 'Choose at least one city.' }
  if (payout && !/^\d{1,10}(\.\d{1,2})?$/.test(payout)) return { ok: false, code: 'PAYOUT', message: 'Enter the payout in rupees.' }

  const supabase = await createClient()
  const file = form.get('file')
  let path: string | null = null
  if (file instanceof File && file.size > 0) {
    if (file.type !== 'application/pdf') return { ok: false, code: 'TYPE', message: 'The ID or agreement must be a PDF.' }
    if (file.size > 4 * 1024 * 1024) return { ok: false, code: 'SIZE', message: 'PDFs up to 4 MB.' }
    path = `contractors/${crypto.randomUUID()}.pdf`
    const { error } = await supabase.storage.from('documents').upload(path, file, { contentType: file.type, upsert: false })
    if (error) return { ok: false, code: 'UPLOAD', message: 'The PDF did not upload, so nothing was saved. Try again.' }
  }
  const { error } = await supabase.rpc('save_contractor', { p: {
    id: text('id') || null, name: text('name'), phone, trade: text('trade'), default_payout: payout || null, notes: text('notes'), document_path: path, city_ids: cities,
  } })
  if (error) return error.code === '23505' ? { ok: false, code: error.code, message: 'Another contractor already has this mobile number.' } : failed(error.code)
  refresh()
  return { ok: true, data: null }
}
