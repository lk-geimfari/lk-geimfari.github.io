import { Feed } from 'feed'
import { blog, publishedPosts } from '../blog'

export async function GET() {
  const site = import.meta.env.SITE
  const id = blog.feedUrl
  const feed = new Feed({
    id, title: blog.title, description: blog.description,
    author: { name: blog.author }, link: site, feedLinks: { atom: id }
  })

  for (const post of await publishedPosts()) {
    const { title, date, description } = post.data
    const link = new URL(post.id, site).href
    feed.addItem({ title, link, id: link, date, published: date, description, content: post.rendered?.html })
  }

  return new Response(feed.atom1(), { headers: { 'Content-Type': 'application/atom+xml' } })
}
