import { copyText } from './copyText'
import './codeBlocks'

const article = document.querySelector<HTMLElement>('.reader .content')!
const progress = document.querySelector<HTMLElement>('.reading-progress')!
const contents = document.querySelector<HTMLDetailsElement>('.contents')
const links = [...document.querySelectorAll<HTMLAnchorElement>('.contents a')]
const sections = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))!)
const sheet = document.querySelector<HTMLDialogElement>('.sheet')
const trigger = document.querySelector<HTMLButtonElement>('.toc-trigger')
const wide = matchMedia('(min-width: 62rem)')
if (sheet && trigger) {
  trigger.onclick = () => {
    sheet.showModal()
    updateReading()
    sheet.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
  }
  sheet.onclick = event => {
    const target = event.target as Element
    if (target.closest('a,button') || target === sheet) sheet.close()
  }
}
if (contents) {
  contents.open = wide.matches
  wide.onchange = () => {
    sheet?.close()
    contents.open = wide.matches
    updateReading()
  }
  contents.ontoggle = updateReading
}

function updateReading() {
  const remaining = article.getBoundingClientRect().bottom - innerHeight
  const ratio = remaining <= 0 ? 1 : scrollY / (scrollY + remaining)
  progress.style.transform = `scaleX(${ratio})`
  if (trigger) trigger.hidden = wide.matches || scrollY < 240
  if (!contents?.open && !sheet?.open) return
  const current = remaining <= 0 ? links.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= 60)
  if (sheet?.open) {
    sheet.querySelector('[aria-current]')?.removeAttribute('aria-current')
    sheet.querySelectorAll('nav a')[current]?.setAttribute('aria-current', 'location')
  }
  if (!contents?.open) return
  const active = links[current]
  const previous = contents.querySelector('[aria-current]')
  if (previous !== active) {
    previous?.removeAttribute('aria-current')
    active?.setAttribute('aria-current', 'location')
  }
  contents.style.setProperty('--position', (active?.offsetTop ?? 0) + 'px')
  contents.style.setProperty('--length', (active?.offsetHeight ?? 0) + 'px')
}
window.addEventListener('scroll', updateReading, { passive: true })
window.addEventListener('resize', updateReading)
window.addEventListener('pageshow', updateReading)
new ResizeObserver(updateReading).observe(article)

const quote = document.querySelector<HTMLButtonElement>('.quote-link')!
let quoteUrl = ''
function showQuote() {
  const selection = getSelection()
  if (!selection?.rangeCount || !selection.toString().trim() ||
      !article.contains(selection.getRangeAt(0).commonAncestorContainer)) {
    quote.hidden = true
    return
  }
  const range = selection.getRangeAt(0)
  const rect = range.getBoundingClientRect()
  const section = sections.findLast(heading => heading.getBoundingClientRect().top <= rect.top)
  const parts = selection.toString().trim().split(/\n+/).map(part => encodeURIComponent(part.trim()).replaceAll('-', '%2D'))
  const fragment = parts.length === 1 ? parts[0] : parts[0] + ',' + parts.at(-1)
  const url = new URL(location.href)
  url.hash = (section?.id ?? '') + ':~:text=' + fragment
  quoteUrl = url.href
  quote.hidden = false
  quote.style.left = Math.max(8, Math.min(innerWidth - quote.offsetWidth - 8,
    rect.left + (rect.width - quote.offsetWidth) / 2)) + 'px'
  quote.style.top = scrollY + (rect.top > 52 ? rect.top - quote.offsetHeight - 8 : rect.bottom + 8) + 'px'
}
document.addEventListener('selectionchange', showQuote)
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing ||
      document.querySelector('dialog[open]') ||
      (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches('input, textarea, select')))) return
  if (event.key === 'Escape') {
    quote.hidden = true
    document.body.classList.remove('focus-mode')
  } else if (event.key.toLowerCase() === 'f') {
    document.body.classList.toggle('focus-mode')
  }
})
quote.onmousedown = event => event.preventDefault()
quote.onclick = () => copyText(quote, quoteUrl)
