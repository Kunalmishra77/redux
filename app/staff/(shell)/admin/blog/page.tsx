import type { Metadata } from 'next'
import Link from 'next/link'
import { ExternalLink, Newspaper, Plus } from 'lucide-react'
import { EmptyState, formatWhen, PageHeader, Panel, StatusPill } from '@/components/patterns'
import { Button } from '@/components/ui/button'
import { requireRole } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Blog' }

// CR-002 phase 4 (D37) — articles on the website
export default async function BlogAdmin() {
  await requireRole(['super_admin'])
  const { data } = await (await createClient()).from('blog_posts').select('id, slug, title, status, published_at, updated_at').order('updated_at', { ascending: false })
  const posts = data ?? []
  const write = <Button asChild><Link href="/staff/admin/blog/new"><Plus aria-hidden /> Write an article</Link></Button>
  return (
    <>
      <PageHeader back={{ href: '/staff/admin', label: 'Admin' }} title="Blog" description="Articles on the website. A draft is seen only here until you publish it." actions={write} />
      {posts.length === 0 ? <EmptyState icon={Newspaper} title="No articles yet" body="Write the first one. It stays a draft until you publish it." action={write} /> : (
        <Panel title="Articles" bodyClassName="p-0">
          <ul>
            {posts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 text-sm last:border-0">
                <div className="min-w-0">
                  <Link href={`/staff/admin/blog/${p.id}`} className="font-semibold text-ink hover:text-redux-blue">{p.title}</Link>
                  <p className="mt-0.5 text-xs text-muted-ink">/blog/{p.slug} · changed {formatWhen(p.updated_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {p.status === 'published' && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-redux-blue hover:underline">View <ExternalLink className="size-3.5" aria-hidden /></a>}
                  <StatusPill tone={p.status === 'published' ? 'positive' : 'neutral'}>{p.status === 'published' ? `Published ${formatWhen(p.published_at!, false)}` : p.published_at ? 'Taken off the website' : 'Draft'}</StatusPill>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  )
}
