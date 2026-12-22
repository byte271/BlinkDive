// Only the illustration is animated. It never records audio or controls the device.
const desktop = document.querySelector('.desktop')
const playback = desktop.querySelector('.playback')
const phrase = desktop.querySelector('.utterance')
const examples = [...document.querySelectorAll('[data-demo]')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

let scene = 0
let paused = reducedMotion.matches
let visible = false
let elapsed = 0
let started
let timer

// Manual selection skips most of the listening interval.
const listeningTime = i => i === 0 ? 4500 : 2200
const resultTime = 3800

function display(result) {
  const { demo, text } = examples[scene].dataset
  if (phrase.textContent !== text) {
    const previous = phrase.offsetWidth
    phrase.textContent = text
    if (!reducedMotion.matches) {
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
  playback.setAttribute('aria-label', paused ? playback.dataset.play : playback.dataset.pause)
  if (paused || idle) return

  const runAt = listeningTime(scene)
  const duration = runAt + resultTime
  if (elapsed >= duration) {
    elapsed = 0
    scene = (scene + 1) % examples.length
    update()
    return
  }
  display(elapsed >= runAt)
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
    scene = i
    started = null
    paused = reducedMotion.matches
    elapsed = paused ? 0 : listeningTime(scene) - 800
    display(paused)
    update()
  })
})
reducedMotion.addEventListener('change', () => {
  paused = reducedMotion.matches
  update()
})
document.addEventListener('visibilitychange', update)
document.addEventListener('dialogchange', update)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  update()
}, { threshold: .12 }).observe(desktop)
