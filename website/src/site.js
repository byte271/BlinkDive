import './desktop.js'

const header = document.querySelector('header')
const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 3)
syncHeader()
window.addEventListener('scroll', syncHeader, { passive: true })

const toggles = [...header.querySelectorAll('[aria-controls]')]
function setMenu(toggle, open) {
  const menu = document.getElementById(toggle.getAttribute('aria-controls'))
  menu.hidden = !open
  toggle.setAttribute('aria-expanded', open)
}

for (const toggle of toggles) {
  toggle.addEventListener('click', () => setMenu(toggle, toggle.getAttribute('aria-expanded') !== 'true'))
}
document.addEventListener('click', event => {
  for (const toggle of toggles) {
    if (!toggle.contains(event.target)) setMenu(toggle, false)
  }
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  for (const toggle of toggles) {
    if (toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(toggle, false)
      toggle.focus()
    }
  }
})
document.querySelectorAll('[data-lang]').forEach(link => {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem('blinkdive-lang', link.dataset.lang)
    } catch {
      if (link.dataset.lang === 'en') link.search = '?lang=en'
    }
    link.hash = location.hash
  })
})

const video = document.querySelector('video')
document.querySelectorAll('[data-dialog]').forEach(trigger => {
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    const dialog = document.getElementById(trigger.dataset.dialog)
    if (!dialog?.showModal) return
    event.preventDefault()
    dialog.showModal()
    document.dispatchEvent(new Event('dialogchange'))
    if (dialog.contains(video)) video.play().catch(() => { /* Native controls remain available. */ })
  })
})

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    document.dispatchEvent(new Event('dialogchange'))
    if (dialog.contains(video)) {
      video.pause()
      video.currentTime = 0
    }
  })
})

const controls = [...document.querySelectorAll('.feature-button')]
const visuals = [...document.querySelectorAll('.visual')]
controls.forEach(control => {
  control.addEventListener('click', () => {
    controls.forEach((button, index) => {
      const active = control === button
      button.setAttribute('aria-expanded', active)
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active
      visuals[index].hidden = !active
    })
  })
})
