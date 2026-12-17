import { copyText } from './copyText'

const replies = ['✓ LGTM', '✓ Ship it!', '✓ Yoink!']
const dialog = document.createElement('dialog')
dialog.className = 'code-view content'
document.body.append(dialog)

function iconButton(label: string, path: string) {
  const button = document.createElement('button')
  button.title = label
  button.setAttribute('aria-label', label)
  button.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
  return button
}

for (const pre of document.querySelectorAll<HTMLPreElement>('pre.astro-code')) {
  const block = document.createElement('div')
  block.className = 'code-block'
  const bar = document.createElement('div')
  bar.className = 'code-bar'
  const label = document.createElement('span')
  const filename = pre.dataset.filename
  label.textContent = filename || pre.dataset.language || 'Code'
  if (filename) bar.classList.add('filename')

  const wrap = iconButton('Wrap lines', 'M3 5h18M3 12h14a3.5 3.5 0 0 1 0 7h-5m3-3-3 3 3 3M3 19h4')
  wrap.setAttribute('aria-pressed', 'false')
  wrap.onclick = () => {
    wrap.setAttribute('aria-pressed', String(pre.classList.toggle('wrapped')))
    updateOverflow()
  }

  const expand = iconButton('Expand code', 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')
  const close = iconButton('Close expanded code', 'M5 5l14 14M5 19 19 5')
  close.className = 'close-code'
  expand.className = 'expand-code'
  close.onclick = () => dialog.close()
  expand.onclick = () => {
    const placeholder = document.createElement('div')
    placeholder.style.height = block.offsetHeight + 'px'
    block.replaceWith(placeholder)
    dialog.setAttribute('aria-label', label.textContent!)
    dialog.append(block)
    dialog.onclose = () => {
      placeholder.replaceWith(block)
      expand.focus({ preventScroll: true })
    }
    dialog.showModal()
    close.focus()
  }
  const copy = document.createElement('button')
  copy.textContent = 'Copy'
  copy.setAttribute('aria-live', 'polite')
  copy.onclick = () => {
    const reply = Math.random() < .15 ? replies[Math.floor(Math.random() * replies.length)] : undefined
    copyText(copy, pre.textContent, reply)
  }
  bar.append(label, wrap, expand, close, copy)
  pre.before(block)
  block.append(bar, pre)

  function updateOverflow() {
    block.classList.toggle('more-code', pre.scrollWidth - pre.clientWidth - pre.scrollLeft > 1)
  }
  pre.onscroll = updateOverflow
  new ResizeObserver(updateOverflow).observe(pre)
  document.fonts.ready.then(updateOverflow)
}
