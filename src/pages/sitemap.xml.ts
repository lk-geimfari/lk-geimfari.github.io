import { publishedPosts } from '../blog'
import { archivePath, extraPages } from '../pagination'

export async function GET() {
  const posts = await publishedPosts()
  const pages = extraPages(posts.length).map(archivePath)
  const paths = ['/', ...pages, '/about/', '/projects/', ...posts.map(post => '/' + post.id)]
  const urls = paths.map(path => `<url><loc>${new URL(path, import.meta.env.SITE)}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } })
}
