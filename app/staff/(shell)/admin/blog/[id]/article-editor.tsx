'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ImagePlus, Loader2 } from 'lucide-react'
import { Panel, StatusPill } from '@/components/patterns'
import { Markdown } from '@/components/marketing/markdown'
import { Prose } from '@/components/marketing/sections'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { deleteArticleAction, saveArticleAction, uploadCoverAction } from '@/lib/actions/blog'
import { slugify } from '@/lib/services/markdown'
import { shrinkImage } from '@/lib/shrink-image'

type Article = {
  id: string; slug: string; title: string; excerpt: string; body: string; coverPath: string | null; coverUrl: string | null; coverAlt: string
  metaTitle: string; metaDescription: string; live: boolean; wasPublic: boolean
}
const EMPTY = { slug: '', title: '', excerpt: '', body: '', coverPath: null as string | null, coverAlt: '', metaTitle: '', metaDescription: '' }

export function ArticleEditor({ article }: { article: Article | null }) {
  const router = useRouter()
  const [v, setV] = useState(article ? { ...EMPTY, ...article } : EMPTY)
  const [cover, setCover] = useState(article?.coverUrl ?? null)
  const [ownSlug, setOwnSlug] = useState(!!article)          // until the address is typed, it follows the title
  const [claims, setClaims] = useState(false)
  const [preview, setPreview] = useState(false)
  const [pending, start] = useTransition()
  const live = !!article?.live
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }))
  const slug = ownSlug ? v.slug : slugify(v.title)

  const save = (publish: boolean, done: string) => start(async () => {
    const r = await saveArticleAction({ id: article?.id ?? null, slug, title: v.title, excerpt: v.excerpt, body: v.body, coverPath: v.coverPath, coverAlt: v.coverAlt, metaTitle: v.metaTitle, metaDescription: v.metaDescription, publish, claimsOk: claims })
    if (!r.ok) { toast.error(r.message); return }
    toast.success(done); setClaims(false)
    if (article) router.refresh(); else router.replace(`/staff/admin/blog/${r.data.id}`)
  })
  const upload = (file: File | undefined) => {
    if (!file) return
    start(async () => {
      const { blob } = await shrinkImage(file).catch(() => ({ blob: file as Blob }))
      const fd = new FormData(); fd.set('file', new File([blob], 'cover', { type: blob.type || file.type }))
      const r = await uploadCoverAction(fd)
      if (!r.ok) { toast.error(r.message); return }
      setV((s) => ({ ...s, coverPath: r.data.path })); setCover(URL.createObjectURL(blob))
      toast.success('Picture uploaded. Save the article to keep it.')
    })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Panel title="Article" action={<Button size="xs" variant="outline" onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</Button>}>
        {preview ? (
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-ink">{v.title || 'No title yet'}</h2>
            <p className="mt-3 text-lg text-muted-ink">{v.excerpt}</p>
            <Prose className="mt-8"><Markdown source={v.body} /></Prose>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="b-title">Title</Label><Input id="b-title" value={v.title} maxLength={120} onChange={set('title')} /></div>
            <div className="space-y-1.5"><Label htmlFor="b-excerpt">Summary <span className="num font-normal text-muted-ink">{v.excerpt.length}/300</span></Label>
              <Textarea id="b-excerpt" rows={2} maxLength={300} value={v.excerpt} onChange={set('excerpt')} placeholder="One or two sentences, shown in the list and under the title" /></div>
            <div className="space-y-1.5"><Label htmlFor="b-body">Text</Label>
              <Textarea id="b-body" rows={22} maxLength={60000} value={v.body} onChange={set('body')} className="min-h-96 leading-relaxed" />
              <p className="text-xs text-muted-ink">Leave an empty line between paragraphs. <code>## Heading</code> · <code>- list item</code> · <code>1. numbered</code> · <code>**bold**</code> · <code>*italic*</code> · <code>&gt; quote</code> · <code>[link text](https://…)</code></p></div>
          </div>
        )}
      </Panel>

      <div className="space-y-6">
        <Panel title="Publish" action={<StatusPill tone={live ? 'positive' : 'neutral'}>{live ? 'On the website' : article?.wasPublic ? 'Taken off the website' : 'Draft'}</StatusPill>}>
          <label className="flex items-start gap-2.5 text-sm text-ink">
            <input id="b-claims" type="checkbox" className="mt-0.5 size-4 accent-redux-blue" checked={claims} onChange={(e) => setClaims(e.target.checked)} />
            <span>Every figure and claim here has a source, and any client named or pictured has agreed in writing.</span>
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={pending || !claims} onClick={() => save(true, live ? 'Changes are on the website' : 'Published')}>{pending && <Loader2 className="animate-spin" />} {live ? 'Save changes' : 'Publish'}</Button>
            {!live && <Button variant="outline" disabled={pending} onClick={() => save(false, 'Draft saved')}>Save draft</Button>}
            {live && <Button variant="outline" disabled={pending} onClick={() => save(false, 'Taken off the website')}>Take off the website</Button>}
          </div>
          {article && !article.wasPublic && (
            <Button size="xs" variant="ghost" className="mt-3 text-danger" disabled={pending} onClick={() => {
              if (!window.confirm('Delete this draft? It cannot be brought back.')) return
              start(async () => {
                const r = await deleteArticleAction(article.id)
                if (r.ok) { toast.success('Draft deleted'); router.replace('/staff/admin/blog') } else toast.error(r.message)
              })
            }}>Delete draft</Button>
          )}
        </Panel>
        <Panel title="Cover picture">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover && <img src={cover} alt={v.coverAlt} className="mb-3 aspect-[16/9] w-full rounded-lg object-cover" />}
          <input id="b-cover" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline"><label htmlFor="b-cover" className="cursor-pointer"><ImagePlus aria-hidden /> {cover ? 'Change' : 'Choose a picture'}</label></Button>
            {cover && <Button size="sm" variant="ghost" onClick={() => { setCover(null); setV((s) => ({ ...s, coverPath: null, coverAlt: '' })) }}>Remove</Button>}
          </div>
          {v.coverPath && <div className="mt-3 space-y-1.5"><Label htmlFor="b-alt">What the picture shows</Label><Input id="b-alt" maxLength={200} value={v.coverAlt} onChange={set('coverAlt')} placeholder="Read aloud to people who cannot see it" /></div>}
        </Panel>
        <Panel title="Address and search results">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="b-slug">Page address: /blog/…</Label>
              <Input id="b-slug" maxLength={90} value={slug} disabled={article?.wasPublic} onChange={(e) => { setOwnSlug(true); set('slug')(e) }} />
              {article?.wasPublic && <p className="text-xs text-muted-ink">Fixed after the first publication, so links keep working.</p>}</div>
            <div className="space-y-1.5"><Label htmlFor="b-mt">Search title <span className="num font-normal text-muted-ink">{v.metaTitle.length}/70</span></Label><Input id="b-mt" maxLength={70} value={v.metaTitle} onChange={set('metaTitle')} placeholder="Empty: the article’s title" /></div>
            <div className="space-y-1.5"><Label htmlFor="b-md">Search description <span className="num font-normal text-muted-ink">{v.metaDescription.length}/170</span></Label><Textarea id="b-md" rows={3} maxLength={170} value={v.metaDescription} onChange={set('metaDescription')} placeholder="Empty: the summary" /></div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
