// CR-002 phase 4 (D37) — the small part of Markdown a blog article needs: headings, paragraphs, lists,
// quotes, bold, italic, links. It returns data, not HTML, and <Markdown> turns that into React
// elements, so anything else in the text (a script tag, raw HTML) shows as plain text.

export type Inline = { kind: 'text' | 'bold' | 'italic'; text: string } | { kind: 'link'; text: string; href: string }
export type Block =
  | { kind: 'h2' | 'h3' | 'p' | 'quote'; content: Inline[] }
  | { kind: 'ul' | 'ol'; items: Inline[][] }

/** Web, mail and phone links, and addresses on this site. Never javascript:, data: or //host. */
export const safeHref = (href: string) => /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#)[^\s]*$/i.test(href)

const INLINE = /\*\*([^*\n]+)\*\*|\*([^*\s][^*\n]*)\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g

export function parseInline(text: string): Inline[] {
  const out: Inline[] = []
  let at = 0
  const plain = (t: string) => { if (t) out.push({ kind: 'text', text: t }) }
  for (const m of text.matchAll(INLINE)) {
    if (m[3] !== undefined && !safeHref(m[4]!)) continue // left as typed
    plain(text.slice(at, m.index))
    if (m[1] !== undefined) out.push({ kind: 'bold', text: m[1] })
    else if (m[2] !== undefined) out.push({ kind: 'italic', text: m[2] })
    else out.push({ kind: 'link', text: m[3]!, href: m[4]! })
    at = m.index + m[0].length
  }
  plain(text.slice(at))
  return out
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  let para: string[] = []
  let quote: string[] = []
  let list = null as { kind: 'ul' | 'ol'; items: string[] } | null
  const flush = () => {
    if (para.length) blocks.push({ kind: 'p', content: parseInline(para.join(' ')) })
    if (quote.length) blocks.push({ kind: 'quote', content: parseInline(quote.join(' ')) })
    if (list) blocks.push({ kind: list.kind, items: list.items.map(parseInline) })
    para = []; quote = []; list = null
  }
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim()
    const heading = /^(#{1,6})\s+(.+)$/.exec(line)
    const bullet = /^[-*]\s+(.+)$/.exec(line)
    const number = /^\d{1,3}[.)]\s+(.+)$/.exec(line)
    const quoted = /^>\s?(.*)$/.exec(line)
    if (!line) flush()
    // the article's title is the page's h1, so the text starts at h2
    else if (heading) { flush(); blocks.push({ kind: heading[1]!.length <= 2 ? 'h2' : 'h3', content: parseInline(heading[2]!) }) }
    else if (bullet || number) {
      const kind = bullet ? 'ul' : 'ol'
      if (list?.kind !== kind) { flush(); list = { kind, items: [] } }
      list!.items.push((bullet ?? number)![1]!)
    }
    else if (quoted) { if (para.length || list) flush(); quote.push(quoted[1]!) }
    else if (list) list.items[list.items.length - 1] += ` ${line}`
    else { if (quote.length) flush(); para.push(line) }
  }
  flush()
  return blocks
}

/** "Why taps drip?" → "why-taps-drip" */
export const slugify = (title: string) =>
  title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 90).replace(/^-+|-+$/g, '')

/** Whole minutes at 200 words a minute, never less than one. */
export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200))
