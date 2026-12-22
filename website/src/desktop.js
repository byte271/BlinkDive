// Only the illustration is animated. It never records audio or controls the device.
const desktop = document.querySelector('.desktop')
const playback = desktop.querySelector('.playback')
const phrase = desktop.querySelector('.utterance')
const activeApp = desktop.querySelector('.active-app')
const examples = [...document.querySelectorAll('[data-demo]')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const dockApps = [...desktop.querySelectorAll('[data-launch]')]
const menu = desktop.querySelector('.app-menus')
const menus = {
  Finder: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'],
  Calculator: ['Edit', 'View', 'Window', 'Help'],
  Notes: ['File', 'Edit', 'Format', 'View', 'Window', 'Help'],
  Photos: ['File', 'Edit', 'Image', 'View', 'Window', 'Help']
}

function showApplication(app) {
  if (app === activeApp.textContent && menu.childElementCount) return
  activeApp.textContent = app
  menu.replaceChildren(...menus[app].map(name => {
    const item = document.createElement('span')
    item.textContent = name
    return item
  }))
  dockApps.forEach(button => {
    button.classList.toggle('running', app !== 'Finder' && button.classList.contains(app.toLowerCase()))
  })
}

function syncClock() {
  const now = new Date()
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' })
  const day = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  desktop.querySelector('.mac-day').textContent = weekday + ' ' + day
  desktop.querySelector('.mac-time').textContent = time
  desktop.querySelector('.date-icon b').textContent = weekday
  desktop.querySelector('.date-icon span').textContent = now.getDate()
  desktop.querySelector('.note-body time').textContent = now.toLocaleDateString('en-US', { dateStyle: 'long' }) + ' at ' + time
  setTimeout(syncClock, 60000 - Date.now() % 60000)
}

// Measure the actual Finder tile, including the compact layout without a sidebar.
const projectIcon = desktop.querySelector('.projects .mac-folder')
function positionTarget() {
  const bounds = desktop.getBoundingClientRect()
  const tile = projectIcon.getBoundingClientRect()
  desktop.style.setProperty('--folder-x', tile.left - bounds.left + tile.width * .6 + 'px')
  desktop.style.setProperty('--folder-y', tile.top - bounds.top + tile.height * .55 + 'px')
}
const targetObserver = new ResizeObserver(positionTarget)
targetObserver.observe(desktop)
targetObserver.observe(projectIcon)
syncClock()
showApplication('Finder')

let scene = 0
let paused = reducedMotion.matches
let visible = false
let elapsed = 0
let started
let timer
let progress
let selected = false
const dictated = desktop.querySelector('.dictated')
const sentence = dictated.textContent
const typingDelay = 100
const characterTime = 84

// Manual selection skips most of the listening interval.
const listeningTime = () => selected ? 800 : scene === 0 ? 4500 : 2200
const resultTime = 3800

function switchScene(index, manual) {
  progress?.cancel()
  progress = null
  scene = index
  selected = manual
  started = null
  elapsed = paused ? listeningTime() : 0
  desktop.classList.toggle('instant', paused)
  display(paused)
  update()
}

function display(result) {
  const { demo, text, app } = examples[scene].dataset
  showApplication(result || demo === 'note' ? app : 'Finder')
  if (demo === 'note') {
    const count = Math.max(0, Math.floor((elapsed - listeningTime() - typingDelay) / characterTime))
    dictated.textContent = result && (reducedMotion.matches || desktop.classList.contains('instant'))
      ? sentence
      : sentence.slice(0, count)
  }
  if (phrase.textContent !== text) {
    const previous = phrase.offsetWidth
    phrase.textContent = text
    if (!paused && !reducedMotion.matches) {
      phrase.animate([
        { width: previous + 'px', opacity: 0 },
        { width: phrase.offsetWidth + 'px', opacity: 1 }
      ], { duration: 300, easing: 'ease-out' })
    }
  }
  desktop.dataset.scene = demo
  if (result && demo === 'folder' && !desktop.classList.contains('target')) positionTarget()
  desktop.classList.toggle('target', result && demo === 'folder')
  desktop.classList.toggle('result', result && demo !== 'folder')
  examples.forEach((button, i) => button.setAttribute('aria-pressed', i === scene))
}

function update() {
  clearTimeout(timer)
  if (started != null) {
    elapsed += performance.now() - started
    started = null
  }
  const idle = !visible || document.hidden || Boolean(document.querySelector('dialog[open]'))
  desktop.classList.toggle('idle', idle)
  desktop.classList.toggle('paused', paused)
  playback.setAttribute('aria-label', paused ? 'Play example' : 'Pause example')
  if (paused || idle) {
    progress?.pause()
    return
  }

  const runAt = listeningTime()
  const duration = runAt + resultTime
  if (elapsed >= duration) {
    switchScene((scene + 1) % examples.length, false)
    return
  }
  display(elapsed >= runAt)
  if (!reducedMotion.matches) {
    progress ??= examples[scene].querySelector('.track span').animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration, fill: 'forwards' }
    )
    progress.currentTime = elapsed
    progress.play()
  }
  started = performance.now()
  let next = elapsed < runAt ? runAt : duration
  if (desktop.dataset.scene === 'note' && elapsed >= runAt && dictated.textContent !== sentence) {
    next = runAt + typingDelay + (dictated.textContent.length + 1) * characterTime
  }
  timer = setTimeout(update, Math.ceil(next - elapsed))
}

playback.addEventListener('click', () => {
  paused = !paused
  update()
})
dockApps.forEach(button => {
  button.addEventListener('click', () => {
    const index = examples.findIndex(example => example.dataset.demo === button.dataset.launch)
    switchScene(index, true)
  })
})
examples.forEach((button, i) => {
  button.addEventListener('click', () => {
    // A selection made near the top of the viewport still needs the whole example in view.
    desktop.scrollIntoView({ block: 'nearest' })
    switchScene(i, true)
  })
})
reducedMotion.addEventListener('change', () => {
  progress?.cancel()
  progress = null
  paused = reducedMotion.matches
  update()
})
document.addEventListener('visibilitychange', update)
document.addEventListener('dialogchange', update)
// Apply reduced motion even before the browser reports the desktop's visibility.
update()
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  update()
}, { threshold: .12 }).observe(desktop)
