# [Isaak’s Obvious Thoughts](https://isaak.dev)

A static Astro blog written in TypeScript and Markdown, hosted on GitHub Pages.

## Run locally

Use Node.js 24 and npm. If you use nvm, run the following from the repository root.
With Node.js 24 already installed, skip the first two commands.

```sh
nvm install
nvm use
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321) or the address printed by Astro.
The site reloads when you edit a page, article, or component. If Astro starts in
the background, use `npm run dev -- status` and `npm run dev -- stop`.

## Check the production build

```sh
npm run qa
npm run preview
```

`npm run qa` runs Astro's type checks, builds the site, then runs the Playwright
tests against that build. The tests use Google Chrome and start a temporary
preview server on port 4681. To rerun them against an existing build, use
`npm test`. To build without browser tests, use `npm run build`.

Open the URL printed by the preview server. The build writes static files to
`dist/`, including the full-text Atom feed at `/feed.xml` and the sitemap at
`/sitemap.xml`. Keep generated files out of version control.

## Write a post

Create a Markdown file in `src/content/posts/`. Its filename determines its URL.
For example, `my-first-post.md` appears at `/my-first-post`.

```markdown
---
title: "My first post"
date: 2026-01-15
description: "A short summary for the home page and feed."
topic: Python
starred: false
published: false
---

Write the article here.
```

Only `title`, `date`, and `description` are required. Posts are public by default.
Either `published: false` or `draft: true` excludes a post from the site,
search, social previews, feed, and sitemap. Remove both flags to publish.
Draft files in a public repository are still readable on GitHub.
Use `starred: true` to mark a post on the home page.

The optional `topic` appears in the article metadata and search results.
Use level-two headings for the automatic table of contents and fenced code
blocks with a language name for syntax highlighting. Optionally add
`file="example.py" numbered {2,4}` after the language to display a filename,
number the lines, and highlight lines 2 and 4. Each option works independently.

## Social previews

Astro generates 1200 × 630 PNG cards for published posts and standalone pages
during `npm run build`. GitHub Pages deploys them with the rest of `dist/`.
No separate upload is needed.

With `npm run dev` running, open `/og/index.png` or `/og/my-first-post.png` on
the local server. Edit `src/pages/og/[slug].png.ts` to change the design or
register a new standalone page. Article cards use the post title, topic,
date, and reading time.

## Customize the site

- Edit the author, contact details, project links, and blog
  description in `src/blog.ts`. Set the domain in `astro.config.mjs`.
  The About (MDX) and Projects (Astro) pages read these values at
  build time, for example `<a href={blog.projects.mimesis}>Mimesis</a>`.
- Edit standalone pages in `src/pages/` and shared markup in `src/layouts/`.
- Archive markup lives in `src/components/Archive.astro`. The archive and
  article scripts live in `src/scripts/`. Set the page size in `src/pagination.ts`.
- Change the palettes in `public/assets/css/theme.css` and the toggle in
  `src/components/ThemePicker.astro`. The initial theme follows the system color scheme
  until the reader selects Dark or Paper.
- Keep old article URLs in the redirects in `astro.config.mjs`. Legacy paths ending
  in a slash use an `index.astro` redirect under `src/pages/` to preserve the directory URL.

## Seasonal themes

Edit `src/seasons.ts` to schedule recurring events. Birthday runs on May 13,
Halloween on October 25–31 and New Year on December 1–January 7. The browser checks the reader's local date
on page load. Both dates are inclusive. If events overlap, the first match wins.

Add an entry to `seasons` with a unique ID and zero-padded `MM-DD` dates.
Each palette inherits any omitted colors from Dark or Paper.

```ts
{
  id: 'spring',
  from: '03-01',
  to: '03-07',
  dark: { accent: '#a4e6b3' },
  paper: { accent: '#256740' },
},
```

Optional fields include `decoration` (an image above the logo),
`logoClip` (a CSS clip path for the header logo), `snow: true`
and `music: { title, src }`. Put assets in `public/` and use root-relative URLs.
Music loads only when the reader presses play.

With `npm run dev`, append `?season=birthday`, `?season=halloween`, `?season=new-year` or
`?season=none` to a page URL to preview it. Production ignores this parameter.

## GitHub Pages

In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
Keep **Custom domain** set to `isaak.dev`. The build also copies `public/CNAME`
to the output directory.

[The Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`.
It installs dependencies from the npm lockfile, runs `npm run qa` on Node.js 24, and
deploys the generated site through the `github-pages` environment. To redeploy,
open **Actions → Deploy Astro to GitHub Pages → Run workflow** and select `main`.
The workflow uses GitHub’s built-in credentials.

## License

My original code and posts are available under the [WTFPL v2](LICENSE).
You can even publish more often than I do. Once should cover it.

Third-party material remains under its own licenses.
