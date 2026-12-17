import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import type { APIRoute } from 'astro'
import logoSvg from '../../assets/iot.svg?raw'
import { blog, postMeta, publishedPosts } from '../../blog'

interface Card {
  title: string
  footer: string
  topic?: string
}

export async function getStaticPaths() {
  const posts = await publishedPosts()
  return [
    { params: { slug: 'index' }, props: { title: blog.title, footer: blog.description } },
    { params: { slug: 'about' }, props: { title: 'About', footer: blog.author } },
    { params: { slug: 'projects' }, props: { title: 'Projects', footer: 'Open source by ' + blog.author } },
    { params: { slug: '404' }, props: { title: '404', footer: 'Page not found' } },
    ...posts.map(post => {
      const { formatted, minutes } = postMeta(post)
      const { title, topic } = post.data
      return { params: { slug: post.id }, props: { title, topic, footer: `${formatted}   ·   ${minutes} min read` } }
    })
  ]
}

for (const name of ['newsreader', 'dm-sans']) {
  const font = `node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`
  if (!GlobalFonts.registerFromPath(font, name)) throw new Error(`Cannot load ${name}`)
}
const accent = '#ff9566'
const background = '#191a1c'
const logo = loadImage(new TextEncoder().encode(
  logoSvg.replaceAll('currentColor', background).replaceAll('var(--accent, #ff9566)', accent)
))

export const GET: APIRoute<Card> = async ({ props, site }) => {
  const { title, topic, footer } = props
  const canvas = createCanvas(1200, 630)
  const ctx = canvas.getContext('2d')
  const ink = '#f8f6f1'
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 1200, 630)
  ctx.drawImage(await logo, 68, 63, 120, 120 * 64 / 144)
  ctx.fillStyle = ink

  const titleWidth = 1060
  ctx.font = '550 86px newsreader'
  const singleLine = ctx.measureText(title).width <= titleWidth
  let size = 104
  let lines: string[] = []
  do {
    size -= 2
    ctx.font = `550 ${size}px newsreader`
    if (singleLine && ctx.measureText(title).width > titleWidth) continue
    lines = ['']
    for (const word of title.split(/\s+/)) {
      const line = (lines.at(-1) + ' ' + word).trim()
      if (lines.at(-1) && ctx.measureText(line).width > titleWidth) lines.push(word)
      else lines[lines.length - 1] = line
    }
    if (lines.length * size <= (topic ? 248 : 316) && lines.every(l => ctx.measureText(l).width <= titleWidth)) break
  } while (size > 16)

  if (lines.length > 1 && !lines.at(-1)!.includes(' ')) {
    const previous = lines[lines.length - 2].split(' ')
    const last = previous.at(-1) + ' ' + lines.at(-1)
    if (previous.length > 1 && ctx.measureText(last).width <= titleWidth) {
      lines.splice(-2, 2, previous.slice(0, -1).join(' '), last)
    }
  }

  const top = 325 - (lines.length * size) / 2 + (topic ? 26 : 0)
  lines.forEach((line, i) => ctx.fillText(line, 68, top + (i + .8) * size, titleWidth))
  ctx.font = '650 28px "dm-sans"'
  ctx.fillStyle = accent
  if (topic) ctx.fillText(topic, 70, top - 26, 720)

  ctx.fillStyle = '#383a3d'
  ctx.fillRect(70, 511, 1060, 2)
  ctx.font = '500 27px "dm-sans"'
  ctx.fillStyle = '#d0cfcc'
  ctx.fillText(footer, 70, 579, 880)
  ctx.textAlign = 'right'
  ctx.fillStyle = accent
  ctx.fillText(site!.hostname, 1130, 579)
  return new Response(new Uint8Array(canvas.toBuffer('image/png')), { headers: { 'Content-Type': 'image/png' } })
}
