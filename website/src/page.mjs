import { icon, bars } from './icons.mjs'
import { desktop } from './desktop.mjs'
import { features, faq } from './sections.mjs'

const repo = 'https://github.com/byte271/BlinkDive'
const release = '0.2.1'
const packages = `${repo}/releases/download/v${release}/BlinkDive`

function dialogs() {
  const close = `<form method="dialog"><button class="round close-dialog" aria-label="Close">${icon('close', 17)}</button></form>`
  return `
    <dialog id="download" aria-labelledby="download-title">
      ${close}
      <img src="./assets/icon.png" alt="" width="72" height="72">
      <h2 id="download-title">Get BlinkDive</h2>
      <p>Free and open source · <a href="${repo}/releases/tag/v${release}">v${release} Beta ${icon('external',13)}</a></p>
      <div class="platforms">
        <a class="platform" href="${packages}-${release}-macOS-arm64.zip">
          ${icon('apple', 26)}
          <span>macOS<small>macOS 14+ · Apple silicon · Not notarized</small></span>
          ${icon('download')}
        </a>
        <a class="platform" href="${packages}-${release}-Windows-x64.zip">
          ${icon('windows', 24)}
          <span>Windows<small>Windows 10 (2004+) or 11 · x64 · Unsigned</small></span>
          ${icon('download')}
        </a>
        <details>
          <summary class="platform">
            ${icon('phone', 25)}
            <span>iPhone<small>iOS 17+ · Requires your own signing certificate</small></span>
            ${icon('down')}
          </summary>
          <div class="ios">
            <p>Sign both packages with the same Apple development team, then install them together.</p>
            <a href="${packages}.ipa">BlinkDive.ipa ${icon('download',15)}</a>
            <a href="${packages}-Runner.ipa">BlinkDive-Runner.ipa ${icon('download',15)}</a>
            <a href="${repo}/blob/main/iOS/README.md#install">iPhone setup guide ${icon('external',14)}</a>
          </div>
        </details>
      </div>
      <a class="text-link" href="${repo}#install">Installation guide ${icon('external', 15)}</a>
    </dialog>
    <dialog id="watch" aria-label="BlinkDive on macOS">
      ${close}
      <video controls playsinline preload="none" width="1280" height="800" src="./assets/demo.mp4">
        <track kind="captions" src="./assets/en.vtt" srclang="en" label="English" default>
      </video>
    </dialog>`
}

export function renderPage({ styles, scripts }) {
  const title = 'BlinkDive — Control your desktop with your voice'
  const intro = 'BlinkDive opens apps, clicks buttons, and types for you.'
  const offline = 'It works offline without an account.'
  const brand = `<a class="brand" href="#top"><img class="bird" src="./assets/bird.png" width="36" height="36" alt="">BlinkDive</a>`
  const nav = `<a href="#commands">Commands</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>`
  const github = `<a href="${repo}" class="github" aria-label="GitHub">${icon('github',21)}<span>GitHub</span></a>`
  const get = `<a class="button primary" data-dialog="download" href="${repo}/releases/latest">${icon('download',20)} Download for free</a>`
  const finder = '<img class="word-icon finder" src="./assets/finder.svg" width="68" height="68" alt="">'
  const waveform = `<span class="word-icon speech">${bars([26,60,100,48,76,40,20])}</span>`

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${intro} ${offline}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${intro} ${offline}">
  <meta property="og:type" content="website">
  <link rel="icon" type="image/png" href="./assets/icon.png">
  <link rel="preload" href="./assets/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>
${styles}
  </style>
</head>
<body id="top">
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <div class="wrap navbar">
      ${brand}
      <nav aria-label="Main">${nav}</nav>
      <div class="actions">
        ${github}
        <span class="divider"></span>
        <a class="button primary small" href="${repo}/releases/latest" data-dialog="download">Download</a>
        <button class="mobile-toggle" aria-expanded="false" aria-controls="mobile" aria-label="Menu">${icon('menu',24)}${icon('close',22)}</button>
      </div>
      <nav id="mobile" aria-label="Mobile" hidden>
        ${nav}
        <a href="${repo}">GitHub ${icon('external',17)}</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <section class="hero wrap">
      <h1>Control your<br class="narrow"> ${finder} desktop<br class="wide"> with<br class="narrow"> your ${waveform} voice.</h1>
      <p>${intro}<br>${offline}</p>
      <div class="hero-actions">
        ${get}
        <a class="button secondary" data-dialog="watch" href="./assets/demo.mp4">${icon('play', 17)} Watch demo <span class="runtime">0:21</span></a>
      </div>
      <div class="availability">Available for macOS, Windows, and iPhone.</div>
    </section>

    ${desktop()}

    <section class="credits wrap" id="sponsors" aria-label="Sponsor and community">
      <a href="https://instabox.sh" rel="sponsored">
        Compute sponsored by
        <strong><img src="./assets/instabox.svg" width="34" height="34" alt="">InstaBox</strong>
      </a>
      <a href="https://linux.do/">
        Community on
        <strong class="linux-do"><img src="./assets/linux-do.png" width="40" height="40" alt="">LINUX DO</strong>
      </a>
    </section>

    ${features(repo)}
    ${faq(repo)}

    <section class="closing wrap">
      <img src="./assets/icon.png" width="104" height="104" alt="" loading="lazy">
      <h2>Give your mouse a break.</h2>
      <p>Free and open source for macOS, Windows, and iPhone.</p>
      ${get}
    </section>
  </main>
  <footer class="wrap">
    ${brand}
    <nav aria-label="Footer">
      <a href="${repo}#readme">Documentation</a>
      <a href="${repo}/releases">Releases</a>
      <a href="${repo}/blob/main/LICENSE">Apache 2.0</a>
      ${github}
    </nav>
  </footer>
  ${dialogs()}
  ${scripts.map(script => `<script type="module">\n${script}\n</script>`).join('\n  ')}
</body>
</html>`
}
