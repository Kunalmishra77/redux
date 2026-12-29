import * as React from 'react'
import Link from 'next/link'
import { parseMarkdown, type Inline } from '@/lib/services/markdown'

const inline = (parts: Inline[]) => parts.map((p, i) => {
  if (p.kind === 'bold') return <strong key={i}>{p.text}</strong>
  if (p.kind === 'italic') return <em key={i}>{p.text}</em>
  if (p.kind === 'link') return p.href.startsWith('/')
    ? <Link key={i} href={p.href}>{p.text}</Link>
    : <a key={i} href={p.href} {...(/^https?:/i.test(p.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{p.text}</a>
  return <React.Fragment key={i}>{p.text}</React.Fragment>
})

/** Article text (D37). Elements only, never injected HTML. Shared by the public page and the editor's preview. */
export function Markdown({ source }: { source: string }) {
  return parseMarkdown(source).map((b, i) => {
    switch (b.kind) {
      case 'h2': return <h2 key={i}>{inline(b.content)}</h2>
      case 'h3': return <h3 key={i}>{inline(b.content)}</h3>
      case 'quote': return <blockquote key={i} className="mt-6 rounded-lg bg-surface px-5 py-4 text-ink">{inline(b.content)}</blockquote>
      case 'ul': return <ul key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>
      case 'ol': return <ol key={i} className="mt-4 list-decimal space-y-2 pl-6">{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ol>
      default: return <p key={i}>{inline(b.content)}</p>
    }
  })
}
