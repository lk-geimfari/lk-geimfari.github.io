import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { parse } from 'yaml'

const directory = 'src/content/posts'
const posts = readdirSync(directory).filter(name => name.endsWith('.md')).map(name => {
  const markdown = readFileSync(`${directory}/${name}`, 'utf8')
  const metadata = parse(markdown.split(/^---\s*$/m)[1])
  return { slug: name.slice(0, -3), visible: !metadata.draft && metadata.published !== false }
})

test('publication flags agree with the pages, social previews, search, Atom and sitemap', async ({ page }) => {
  await page.goto('/')
  const { entries, paths, index } = await page.evaluate(async () => {
    async function pathsFrom(file: string, selector: string) {
      const xml = await (await fetch(file)).text()
      const doc = new DOMParser().parseFromString(xml, 'application/xml')
      if (doc.querySelector('parsererror')) throw new Error(`Invalid XML in ${file}`)
      return [...doc.querySelectorAll(selector)].map(node => new URL(node.textContent!).pathname)
    }
    return {
      entries: await pathsFrom('/feed.xml', 'entry > id'),
      paths: await pathsFrom('/sitemap.xml', 'loc'),
      index: Object.keys(await (await fetch('/search.json')).json()),
    }
  })
  const published = posts.filter(post => post.visible).map(post => post.slug)
  expect(index.sort()).toEqual(published.sort())
  expect(entries.sort()).toEqual(published.map(slug => '/' + slug))
  for (const { slug, visible } of posts) {
    expect(paths.includes('/' + slug), slug).toBe(visible)
    expect(existsSync(`dist/${slug}.html`), slug).toBe(visible)
    expect(existsSync(`dist/og/${slug}.png`), slug).toBe(visible)
  }
})

test('public pages load their assets, resolve section links and fit the viewport', async ({ page }) => {
  const issues: string[] = []
  page.on('pageerror', error => issues.push(`${page.url()} ${error.message}`))
  page.on('response', response => {
    if (response.status() >= 400) issues.push(`${response.status()} ${response.url()}`)
  })

  await page.goto('/sitemap.xml')
  const paths = await page.locator('loc').evaluateAll(nodes => nodes.map(node => new URL(node.textContent!).pathname))
  expect(paths).toContain('/')
  for (const path of paths) {
    await page.goto(path)
    await expect(page.locator('h1'), path).toHaveCount(1)
    const missing = await page.locator('a[href^="#"]').evaluateAll(links =>
      links.map(link => decodeURIComponent((link as HTMLAnchorElement).hash.slice(1)))
        .filter(id => id && !document.getElementById(id))
    )
    expect(missing, path).toEqual([])
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0)
    }
  }
  expect(issues).toEqual([])
})
