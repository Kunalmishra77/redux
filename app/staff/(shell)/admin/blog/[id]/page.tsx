import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/patterns'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { mediaUrl } from '@/lib/data/catalog'
import { ArticleEditor } from './article-editor'

export const metadata: Metadata = { title: 'Article' }

export default async function ArticlePage({ params }: PageProps<'/staff/admin/blog/[id]'>) {
  await requireRole(['super_admin'])
  const { id } = await params
  const back = { href: '/staff/admin/blog', label: 'Blog' }
  if (id === 'new') return <><PageHeader back={back} title="New article" /><ArticleEditor key="new" article={null} /></>
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const { data: p } = await (await createClient()).from('blog_posts')
    .select('id, slug, title, excerpt, body, cover_path, cover_alt, meta_title, meta_description, status, published_at').eq('id', id).maybeSingle()
  if (!p) notFound()
  return (
    <>
      <PageHeader back={back} title={p.title} />
      <ArticleEditor key={p.id} article={{
        id: p.id, slug: p.slug, title: p.title, excerpt: p.excerpt, body: p.body, coverPath: p.cover_path, coverUrl: p.cover_path ? mediaUrl(p.cover_path) : null,
        coverAlt: p.cover_alt ?? '', metaTitle: p.meta_title ?? '', metaDescription: p.meta_description ?? '', live: p.status === 'published', wasPublic: !!p.published_at,
      }} />
    </>
  )
}
