import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import slug from 'rehype-slug'
import links from 'rehype-autolink-headings'

export default defineConfig({
  site: 'https://isaak.dev',
  integrations: [mdx()],
  build: { format: 'preserve' },
  redirects: {
    '/2020/07/the-beginning-of-the-way': '/the-beginning-of-the-way',
    '/2020/07/note-about-comments-and-dead-code': '/note-about-comments-and-dead-code',
    '/2020/07/a-few-thoughts-about-naming': '/a-few-thoughts-about-naming',
    '/2020/08/python-libraries-to-make-your-code-readable-and-maintainable': '/python-libraries-to-make-your-code-readable-and-maintainable',
    '/2022/10/generating-secrets-in-clojure': '/generating-secrets-in-clojure'
  },
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
      transformers: [{
        pre(node) {
          const meta = this.options.meta?.__raw ?? ''
          const filename = meta.match(/file="([^"]+)"/)?.[1]
          if (filename) node.properties.dataFilename = filename
          if (/\bnumbered\b/.test(meta)) node.properties.dataNumbered = 'true'
        },
        line(node, number) {
          const lines = this.options.meta?.__raw?.match(/\{([\d,]+)\}/)?.[1]
          if (lines?.split(',').includes(String(number))) this.addClassToHast(node, 'highlighted')
        }
      }]
    },
    processor: unified({
      rehypePlugins: [slug, [links, { behavior: 'wrap', properties: { className: ['anchor'] } }]]
    })
  }
})
