import { describe, expect, it } from 'vitest'
import { parseInline, parseMarkdown, readingMinutes, safeHref, slugify } from '@/lib/services/markdown'

describe('blog text (D37)', () => {
  it('reads headings, paragraphs, lists and quotes', () => {
    expect(parseMarkdown('# Title\nOne\ntwo\n\n### Sub\n- a\n- b\n1. c\n> said\n> so').map((b) => b.kind)).toEqual(['h2', 'p', 'h3', 'ul', 'ol', 'quote'])
    expect(parseMarkdown('One\ntwo')).toEqual([{ kind: 'p', content: [{ kind: 'text', text: 'One two' }] }])
    expect(parseMarkdown('')).toEqual([])
  })

  it('reads bold, italic and links', () => {
    expect(parseInline('a **b** *c* [d](/hotels) e')).toEqual([
      { kind: 'text', text: 'a ' }, { kind: 'bold', text: 'b' }, { kind: 'text', text: ' ' }, { kind: 'italic', text: 'c' },
      { kind: 'text', text: ' ' }, { kind: 'link', text: 'd', href: '/hotels' }, { kind: 'text', text: ' e' },
    ])
    expect(parseInline('3 * 4 * 5')).toEqual([{ kind: 'text', text: '3 * 4 * 5' }])
  })

  it('leaves HTML and unsafe links as text', () => {
    const text = '<script>alert(1)</script> [x](javascript:alert(1)) [y](//evil.example)'
    const blocks = parseMarkdown(text)
    expect(blocks).toHaveLength(1)
    expect(JSON.stringify(blocks)).not.toContain('"link"')
    for (const bad of ['javascript:alert(1)', 'JavaScript:x', 'data:text/html,x', '//evil.example', '/\\evil.example', 'vbscript:x']) expect(safeHref(bad)).toBe(false)
    for (const ok of ['https://a.in', '/hotels', '#top', 'mailto:a@b.in', 'tel:+911141612972']) expect(safeHref(ok)).toBe(true)
  })

  it('makes an address from a title', () => {
    expect(slugify('Why a hotel’s taps drip?')).toBe('why-a-hotels-taps-drip')
    expect(slugify('  —  ')).toBe('')
    expect(slugify('a '.repeat(80))).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('estimates the reading time', () => {
    expect(readingMinutes('one two')).toBe(1)
    expect(readingMinutes('w '.repeat(620))).toBe(3)
  })
})
