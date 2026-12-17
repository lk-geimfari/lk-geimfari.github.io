export async function copyText(button: HTMLButtonElement, text: string, confirmation = '✓ Copied') {
  const label = button.textContent
  if (button.disabled) return
  button.disabled = true
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = confirmation
    button.classList.add('copied')
  } catch {
    button.textContent = 'Copy failed'
  }
  setTimeout(() => {
    button.disabled = false
    button.classList.remove('copied')
    button.textContent = label
  }, 1500)
}
