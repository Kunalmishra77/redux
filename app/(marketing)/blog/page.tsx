import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Newspaper } from 'lucide-react'
import { EmptyState, formatWhen } from '@/components/patterns'
import { CtaBand, PageHero, Section } from '@/components/marketing/sections'
import { pageMetadata } from '@/lib/constants/site'
import { getBlogPosts } from '@/lib/data/blog'

export const metadata: Metadata = pageMetadata({
  title: 'Blog',
  description: 'Notes from REDUX on looking after bathroom fittings: what fails, what can be restored, and how to plan the work.',
  path: '/blog',
})
// Publishing refreshes this page at once (lib/actions/blog.ts); this only heals a read that failed
export const revalidate = 300

// CR-002 phase 4 (D37)
export default async function BlogPage() {
  const posts = await getBlogPosts()
  return (
    <>
      <PageHero image="/site/hero/hero-process.jpg" breadcrumbs={[{ name: 'Blog', href: '/blog' }]} eyebrow="Blog"
        title="Looking after bathroom fittings." intro="What fails, what can be restored, and how to plan the work." actions={false} />
      <Section labelledBy="articles">
        <h2 id="articles" className="sr-only">Articles</h2>
        {posts.length === 0 ? <EmptyState icon={Newspaper} title="The first articles are on their way" body="Until then, see how the restoration works, step by step." action={<Link href="/process" className="font-semibold text-redux-blue hover:underline">Our process</Link>} /> : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card transition-colors hover:border-redux-blue">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.cover ? <img src={p.cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                    : <span className="flex aspect-[16/9] items-center justify-center bg-surface text-faint"><Newspaper className="size-10" aria-hidden /></span>}
                  <span className="flex flex-1 flex-col p-6">
                    <time dateTime={p.publishedAt} className="num text-xs text-muted-ink">{formatWhen(p.publishedAt, false)}</time>
                    <span className="mt-2 text-lg leading-snug font-semibold text-ink">{p.title}</span>
                    <span className="mt-2 text-[15px] text-muted-ink">{p.excerpt}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-redux-blue">Read <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <CtaBand />
    </>
  )
}
