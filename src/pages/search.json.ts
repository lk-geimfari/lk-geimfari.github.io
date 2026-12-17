import { fromHtml } from 'hast-util-from-html'
import { toString } from 'hast-util-to-string'
import { publishedPosts } from '../blog'

export async function GET() {
  const posts = await publishedPosts()
  return Response.json(Object.fromEntries(posts.map(post => {
    const sections = [{ id: '', title: 'Introduction', text: '' }]
    const tree = fromHtml(post.rendered!.html, { fragment: true })
    for (const node of tree.children) {
      if (node.type !== 'element') continue
      const text = toString(node).replace(/\s+/g, ' ').trim()
      if (/^h[2-6]$/.test(node.tagName) && node.properties.id) {
        sections.push({ id: String(node.properties.id), title: text, text: '' })
      }
      sections.at(-1)!.text += text.toLowerCase() + ' '
    }
    return [post.id, sections]
  })))
}
