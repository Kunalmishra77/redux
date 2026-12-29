'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth/session'
import type { Result } from '@/lib/result'

// CR-002 phase 1 (D35) — the Super Admin approves an on-site survey or sends it back. The rules are
// in decide_survey() (BR-S12); its messages are written for staff.
const SHOWN = new Set(['P0002', '42501', '23514', '22023'])

export async function decideSurveyAction(surveyId: string, approve: boolean, note?: string): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { error } = await supabase.rpc('decide_survey', { p_survey: surveyId, p_approve: approve, p_note: note?.trim() || undefined })
  if (error) return { ok: false, code: error.code, message: SHOWN.has(error.code) ? error.message.replace(/ \(BR-[A-Z0-9-]+\)/g, '') : 'That didn’t save. Try again.' }
  revalidatePath(`/staff/surveys/${surveyId}`)
  revalidatePath('/staff/surveys')
  revalidatePath('/staff/quotes', 'layout')
  return { ok: true, data: null }
}
