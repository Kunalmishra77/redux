'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import type { Result } from '@/lib/result'

// CR-002 phase 4 (D37) — the blog editor. The rules (BR-W1, W2) are in save_blog_post().

const fail = (e: { code?: string; message: string }): { ok: false; code: string; message: string } => ({
  ok: false, code: e.code ?? 'FAILED',
  message: /\(BR-W/.test(e.message) ? e.message.replace(/\s*\(BR-[A-Z0-9-]+\)/g, '')
    : e.code === '23514' ? 'Something is too long. Check the lengths and try again.' : 'That didn’t save. Try again.',
})

function refresh() {
  revalidatePath('/staff/admin/blog')
  // By address, without a type: with 'layout' it would have to name the route group, /(marketing)/blog
  revalidatePath('/blog')
}

export type ArticleInput = {
  id: string | null; slug: string; title: string; excerpt: string; body: string; coverPath: string | null; coverAlt: string
  metaTitle: string; metaDescription: string; publish: boolean; claimsOk: boolean
}

export async function saveArticleAction(a: ArticleInput): Promise<Result<{ id: string }>> {
  await requireRole(['super_admin'])
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('save_blog_post', { p: {
    id: a.id, slug: a.slug, title: a.title, excerpt: a.excerpt, body: a.body, cover_path: a.coverPath, cover_alt: a.coverAlt,
    meta_title: a.metaTitle, meta_description: a.metaDescription, publish: a.publish, claims_ok: a.claimsOk,
  } })
  if (error) return fail(error)
  refresh()
  return { ok: true, data: { id: data as string } }
}

export async function deleteArticleAction(id: string): Promise<Result<null>> {
  await requireRole(['super_admin'])
  const { error } = await (await createClient()).rpc('delete_blog_post', { p_id: id })
  if (error) return fail(error)
  refresh()
  return { ok: true, data: null }
}

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

/** Stores a cover picture and returns its path; it belongs to an article once that is saved. */
export async function uploadCoverAction(form: FormData): Promise<Result<{ path: string }>> {
  await requireRole(['super_admin'])
  const file = form.get('file')
  if (!(file instanceof File) || !TYPES[file.type]) return { ok: false, code: 'TYPE', message: 'Choose a JPEG, PNG or WebP picture.' }
  if (file.size > 4 * 1024 * 1024) return { ok: false, code: 'SIZE', message: 'Pictures up to 4 MB.' }
  const path = `blog/${randomUUID()}.${TYPES[file.type]}`
  const { error } = await (await createClient()).storage.from('brand').upload(path, file, { contentType: file.type, upsert: false })
  if (error) return { ok: false, code: 'UPLOAD', message: 'The upload did not finish. Try again.' }
  return { ok: true, data: { path } }
}
