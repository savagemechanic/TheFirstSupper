import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('document metadata', () => {
  it('uses A Break From Reality as the browser and link-preview title', () => {
    const html = readFileSync('index.html', 'utf8')

    expect(html).toContain('<title>A Break From Reality</title>')
    expect(html).toContain('<meta property="og:title" content="A Break From Reality" />')
    expect(html).toContain('<meta name="twitter:title" content="A Break From Reality" />')
  })
})
