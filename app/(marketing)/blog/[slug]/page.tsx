import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { formatWhen } from '@/components/patterns'
import { Markdown } from '@/components/marketing/markdown'
import { Breadcrumbs, Container, CtaBand, JsonLd, Prose } from '@/components/marketing/sections'
import { pageMetadata, SITE } from '@/lib/constants/site'
import { getBlogPost } from '@/lib/data/blog'
import { readingMinutes } from '@/lib/services/markdown'

const absolute = (url: string) => (url.startsWith('/') ? `${SITE.url}${url}` : url)

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const p = await getBlogPost((await params).slug)
  if (!p) return {}
  const base = pageMetadata({ title: p.metaTitle ?? p.title, description: p.metaDescription ?? p.excerpt, path: `/blog/${p.slug}` })
  return { ...base, openGraph: { ...base.openGraph, type: 'article', publishedTime: p.publishedAt, modifiedTime: p.updatedAt, ...(p.cover ? { images: [{ url: p.cover, alt: p.coverAlt }] } : {}) } }
}

// CR-002 phase 4 (D37)
export default async function ArticlePage({ params }: PageProps<'/blog/[slug]'>) {
  const p = await getBlogPost((await params).slug)
  if (!p) notFound()
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.metaDescription ?? p.excerpt,
        datePublished: p.publishedAt, dateModified: p.updatedAt, mainEntityOfPage: `${SITE.url}/blog/${p.slug}`, inLanguage: 'en-IN',
        ...(p.cover ? { image: absolute(p.cover) } : {}),
        author: { '@type': 'Organization', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
      }} />
      <article>
        <Container className="py-10 sm:py-14">
          <div className="mx-auto max-w-3xl">
            <Breadcrumbs items={[{ name: 'Blog', href: '/blog' }, { name: p.title, href: `/blog/${p.slug}` }]} tone="white" />
            <h1 className="mt-6 text-[32px] leading-[1.15] font-semibold tracking-tight text-balance text-ink sm:text-5xl">{p.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-ink">{p.excerpt}</p>
            <p className="num mt-4 text-sm text-muted-ink"><time dateTime={p.publishedAt}>{formatWhen(p.publishedAt, false)}</time> · {readingMinutes(p.body)} min read</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.cover && <img src={p.cover} alt={p.coverAlt} className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />}
            <Prose className="mt-10"><Markdown source={p.body} /></Prose>
          </div>
        </Container>
      </article>
      <CtaBand />
    </>
  )
}
