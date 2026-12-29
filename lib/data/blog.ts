import 'server-only'

import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'
import { mediaUrl } from '@/lib/data/catalog'

// CR-002 phase 4 (D37) — public reads for the blog. Like lib/data/website.ts: no session, so the service
// role, published rows and named columns only.
const deadline = () => AbortSignal.timeout(4000)

export type BlogCard = { slug: string; title: string; excerpt: string; cover: string | null; coverAlt: string; publishedAt: string; updatedAt: string }
export type BlogArticle = BlogCard & { body: string; metaTitle: string | null; metaDescription: string | null }

const CARD = 'slug, title, excerpt, cover_path, cover_alt, published_at, updated_at'
type Row = { slug: string; title: string; excerpt: string; cover_path: string | null; cover_alt: string | null; published_at: string | null; updated_at: string }
const card = (r: Row): BlogCard => ({
  slug: r.slug, title: r.title, excerpt: r.excerpt, cover: r.cover_path ? mediaUrl(r.cover_path) : null,
  coverAlt: r.cover_alt ?? '', publishedAt: r.published_at!, updatedAt: r.updated_at,
})

export const getBlogPosts = cache(async (): Promise<BlogCard[]> => {
  try {
    const { data } = await createAdminClient().from('blog_posts').select(CARD).eq('status', 'published')
      .order('published_at', { ascending: false }).limit(200).abortSignal(deadline())
    return (data ?? []).map(card)
  } catch {
    return []
  }
})

/** null: no such published article. A failed read throws instead, so an outage is never served as "not found". */
export const getBlogPost = cache(async (slug: string): Promise<BlogArticle | null> => {
  const { data, error } = await createAdminClient().from('blog_posts').select(`${CARD}, body, meta_title, meta_description`)
    .eq('slug', slug).eq('status', 'published').abortSignal(deadline()).maybeSingle()
  if (error) throw new Error('The article could not be read')
  return data ? { ...card(data), body: data.body, metaTitle: data.meta_title, metaDescription: data.meta_description } : null
})
