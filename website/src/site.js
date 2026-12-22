import './desktop.js'

const header = document.querySelector('header')
const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 3)
syncHeader()
window.addEventListener('scroll', syncHeader, { passive: true })

const toggle = header.querySelector('.mobile-toggle')
const menu = document.getElementById('mobile')
function setMenu(open) {
  menu.hidden = !open
  toggle.setAttribute('aria-expanded', open)
}

toggle.addEventListener('click', () => setMenu(menu.hidden))
document.addEventListener('click', event => {
  if (!menu.hidden && !toggle.contains(event.target)) setMenu(false)
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false)
    toggle.focus()
  }
})
window.matchMedia('(max-width: 800px)').addEventListener('change', () => setMenu(false))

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
