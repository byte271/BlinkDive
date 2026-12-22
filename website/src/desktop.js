// Only the illustration is animated. It never records audio or controls the device.
const desktop = document.querySelector('.desktop')
const playback = desktop.querySelector('.playback')
const phrase = desktop.querySelector('.utterance')
const activeApp = desktop.querySelector('.active-app')
const examples = [...document.querySelectorAll('[data-demo]')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

let scene = 0
let paused = reducedMotion.matches
let visible = false
let elapsed = 0
let started
let timer
let progress
let selected = false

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
  activeApp.textContent = result ? app : 'Finder'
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
  timer = setTimeout(update, (elapsed < runAt ? runAt : duration) - elapsed)
}

playback.addEventListener('click', () => {
  paused = !paused
  update()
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
