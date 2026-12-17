import { getCollection, type CollectionEntry } from 'astro:content'

const github = 'https://github.com/lk-geimfari'
const repository = `${github}/lk-geimfari.github.io`

export const blog = {
  title: "Isaak's Obvious Thoughts",
  description: 'Everything about software development is obvious.',
  author: 'Isaak Uchakaev',
  username: 'likid_geimfari',
  email: 'hey@isaak.dev',
  editUrl: `${repository}/edit/main/src/content/posts`,
  feedUrl: new URL('/feed.xml', import.meta.env.SITE).href,
  projects: {
    mimesis: `${github}/mimesis`,
    cryptography: 'https://github.com/sobolevn/awesome-cryptography',
    awesomo: `${github}/awesomo`,
    secrets: `${github}/secrets.clj`
  }
}

export async function publishedPosts() {
  const posts = await getCollection('posts', ({ data }) => data.published && !data.draft)
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

export function postMeta(post: CollectionEntry<'posts'>) {
  const words = post.body?.trim().split(/\s+/).length ?? 0
  const minutes = Math.max(1, Math.ceil(words / 200))
  const formatted = post.data.date.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  })
  return { formatted, minutes }
}
