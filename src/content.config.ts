import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    topic: z.string().optional(),
    draft: z.boolean().default(false),
    published: z.boolean().default(true),
    starred: z.boolean().default(false),
  })
})

export const collections = { posts }
