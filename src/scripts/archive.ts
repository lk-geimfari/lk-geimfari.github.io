import { archivePath, pageCount, pageSize } from '../pagination'

const search = document.querySelector<HTMLInputElement>('.search')!
const list = document.querySelector<HTMLElement>('.posts')!
const originalTitle = document.title
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!
const page = Number(list.dataset.page)
const pager = document.querySelector<HTMLElement>('.pagination')!
const others = document.querySelector<HTMLTemplateElement>('#other-posts')!
const articles = [...others.content.querySelectorAll<HTMLElement>('.post')]
articles.splice((page - 1) * pageSize, 0, ...list.querySelectorAll<HTMLElement>('.post'))
const empty = document.querySelector<HTMLElement>('.empty')!
const messages = [
  'I probably planned to write about this.',
  'Coming soon. Relatively speaking.',
  'Even I couldn’t find it.',
  'Nothing found. Have you tried lowering your expectations?'
]
const params = new URLSearchParams(location.search)
let topic = params.get('topic') ?? ''
search.value = params.get('q') ?? ''
let current = page

type Section = { id: string, title: string, text: string }
let index: Record<string, Section[]> = {}
let loading: Promise<void> | undefined
async function loadIndex() {
  try {
    const response = await fetch('/search.json')
    if (!response.ok) throw new Error('Search index unavailable')
    index = await response.json()
  } catch {
    loading = undefined
  }
  filter()
}
search.onfocus = () => { loading ??= loadIndex() }
const cards = articles.map(article => ({
  article,
  path: article.querySelector('h2 a')!.getAttribute('href')!,
  topicButton: article.querySelector<HTMLButtonElement>('.topic'),
  summary: article.textContent.toLowerCase(),
  results: article.querySelector<HTMLElement>('.matches')!
}))

const dice = document.querySelector<HTMLButtonElement>('.dice')!
let matching = cards
dice.onclick = () => {
  const card = matching[Math.floor(Math.random() * matching.length)]
  if (card) location.assign(card.path)
}

function pageUrl(number: number) {
  const url = new URL(location.href)
  url.pathname = archivePath(number)
  if (topic) url.searchParams.set('topic', topic)
  else url.searchParams.delete('topic')
  if (search.value) url.searchParams.set('q', search.value)
  else url.searchParams.delete('q')
  return url
}

function filter() {
  const term = search.value.trim().toLowerCase()
  matching = cards.filter(({ topicButton, path, summary, results }) => {
    const selected = topicButton?.textContent === topic
    topicButton?.setAttribute('aria-pressed', String(selected))
    const matches = !topic || selected
    const sections = index[path.slice(1)] ?? []
    const inSummary = summary.includes(term)
    results.replaceChildren()
    if (matches && term) {
      for (const section of sections) {
        const text = inSummary ? section.title.toLowerCase() : section.text
        if (!text.includes(term) || (inSummary && term.length < 2)) continue
        const link = document.createElement('a')
        link.href = path + (section.id ? '#' + section.id : '')
        link.textContent = '↳ ' + section.title
        results.append(link)
      }
    }
    return matches && (inSummary || results.childElementCount > 0)
  })
  const total = pageCount(matching.length)
  const active = Math.max(1, Math.min(current, total))
  const offset = (active - 1) * pageSize
  const rows = matching.slice(offset, offset + pageSize).map(card => card.article)
  if (rows.length !== list.childElementCount || rows.some((row, i) => row !== list.children[i])) {
    list.replaceChildren(...rows)
  }
  pager.hidden = total <= 1
  pager.querySelector('span')!.textContent = `Page ${active} of ${total}`
  for (const link of pager.querySelectorAll('a')) {
    const target = active + (link.rel === 'prev' ? -1 : 1)
    link.hidden = target < 1 || target > total
    if (!link.hidden) link.href = pageUrl(target).href
  }
  const found = matching.length > 0
  dice.hidden = !found
  if (!found && empty.hidden) {
    empty.querySelector('span')!.textContent = messages[Math.floor(Math.random() * messages.length)]
  }
  empty.hidden = found
}

function changeFilters() {
  current = topic || search.value ? 1 : page
  const url = pageUrl(current)
  history.replaceState(history.state, '', url)
  document.title = current === 1 ? list.dataset.title! : originalTitle
  canonical.href = new URL(url.pathname, canonical.href).href
  filter()
}

for (const { topicButton: button } of cards) {
  if (!button) continue
  button.onclick = () => {
    topic = topic === button.textContent ? '' : button.textContent
    changeFilters()
    if (topic) {
      document.querySelector<HTMLButtonElement>('.post .topic')?.focus({ preventScroll: true })
      search.scrollIntoView({ block: 'center' })
    }
  }
}
search.oninput = () => {
  loading ??= loadIndex()
  changeFilters()
}
window.addEventListener('pageshow', () => {
  if (search.value) loading ??= loadIndex()
  filter()
})

function clearSearch() {
  topic = ''
  search.value = ''
  changeFilters()
  search.focus()
}
empty.querySelector('button')!.onclick = clearSearch
document.addEventListener('keydown', async event => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
  const key = event.key
  if (key === '/' && event.target !== search) {
    event.preventDefault()
    search.focus()
  } else if (key === 'Escape' && (search.value || topic || event.target === search)) {
    event.preventDefault()
    clearSearch()
  } else if (['ArrowDown', 'ArrowUp', 'Enter'].includes(key)) {
    if (event.target === search) {
      event.preventDefault()
      await loading
      if (document.activeElement !== search) return
    }
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.post :is(h2, .matches) a')]
    const index = links.findIndex(link => link === event.target)
    if (!links.length || (index < 0 && event.target !== search)) return
    if (key === 'Enter') {
      if (event.target === search) {
        const first = links[0].closest('.post')!
        const section = first.querySelector<HTMLAnchorElement>('.matches a')
        const term = search.value.trim().toLowerCase()
        if (section && !links[0].textContent.toLowerCase().includes(term)) section.click()
        else links[0].click()
      }
      return
    }
    event.preventDefault()
    const next = index + (key === 'ArrowDown' ? 1 : -1)
    if (index === -1 && key === 'ArrowUp') links.at(-1)!.focus()
    else (links[next] ?? search).focus()
  }
})
