import { icon, bars } from './icons.mjs'
import { desktop } from './desktop.mjs'
import { features, faq } from './sections.mjs'

const repo = 'https://github.com/byte271/BlinkDive'
const release = '0.2.1'
const packages = `${repo}/releases/download/v${release}/BlinkDive`

function dialogs(t) {
  const close = `<form method="dialog"><button class="round close-dialog" aria-label="${t('Close', '关闭')}">${icon('close', 17)}</button></form>`
  return `
    <dialog id="download" aria-labelledby="download-title">
      ${close}
      <img src="./assets/icon.png" alt="" width="72" height="72">
      <h2 id="download-title">${t('Get BlinkDive', '下载 BlinkDive')}</h2>
      <p>${t('Free and open source', '免费开源')} · <a href="${repo}/releases/tag/v${release}">v${release} Beta ${icon('external',13)}</a></p>
      <div class="platforms">
        <a class="platform" href="${packages}-${release}-macOS-arm64.zip">
          ${icon('apple', 26)}
          <span>macOS<small>${t('macOS 14+ · Apple silicon · Not notarized', 'macOS 14 及以上 · Apple 芯片 · 未公证')}</small></span>
          ${icon('download')}
        </a>
        <a class="platform" href="${packages}-${release}-Windows-x64.zip">
          ${icon('windows', 24)}
          <span>Windows<small>${t('Windows 10 (2004+) or 11 · x64 · Unsigned', 'Windows 10（2004+）或 11 · x64 · 未签名')}</small></span>
          ${icon('download')}
        </a>
        <details>
          <summary class="platform">
            ${icon('phone', 25)}
            <span>iPhone<small>${t('iOS 17+ · Requires your own signing certificate', 'iOS 17 及以上 · 需要自行签名')}</small></span>
            ${icon('down')}
          </summary>
          <div class="ios">
            <p>${t('Sign both packages with the same Apple development team, then install them together.', '用同一个 Apple 开发团队的证书签名两个安装包，再一起安装。')}</p>
            <a href="${packages}.ipa">BlinkDive.ipa ${icon('download',15)}</a>
            <a href="${packages}-Runner.ipa">BlinkDive-Runner.ipa ${icon('download',15)}</a>
            <a href="${repo}/blob/main/iOS/README.md#install">${t('iPhone setup guide','iPhone 安装指南')} ${icon('external',14)}</a>
          </div>
        </details>
      </div>
      <a class="text-link" href="${repo}#install">${t('Installation guide', '安装指南')} ${icon('external', 15)}</a>
    </dialog>
    <dialog id="watch" aria-label="${t('BlinkDive on macOS', 'BlinkDive 在 macOS 上的实机演示')}">
      ${close}
      <video controls playsinline preload="none" width="1280" height="800" src="./assets/demo.mp4">
        <track kind="captions" src="./assets/en.vtt" srclang="en" label="English" ${t('default','')}>
        <track kind="subtitles" src="./assets/zh.vtt" srclang="zh" label="简体中文" ${t('','default')}>
      </video>
    </dialog>`
}

export function renderPage(locale) {
  const t = (en, zh) => locale === 'en' ? en : zh
  const title = t('BlinkDive — Control your desktop with your voice', 'BlinkDive — 用声音控制你的桌面')
  const intro = t('BlinkDive opens apps, clicks buttons, and types for you.', '打开应用、点击按钮、输入文字，交给 BlinkDive。')
  const offline = t('Works offline in English and Chinese.', '支持中英文，离线也能用。')
  const brand = `<a class="brand" href="#top"><img class="bird" src="./assets/bird.png" width="36" height="36" alt="">BlinkDive</a>`
  const nav = `<a href="#features">${t('Features','功能')}</a>
          <a href="#commands">${t('Commands','指令演示')}</a>
          <a href="#faq">${t('FAQ','常见问题')}</a>`
  const github = `<a href="${repo}" class="github" aria-label="GitHub">${icon('github',22)}</a>`
  const get = `<a class="button primary" data-dialog="download" href="${repo}/releases/latest">${icon('download',20)} ${t('Download for free', '免费下载')}</a>`
  const finder = '<img class="word-icon finder" src="./assets/finder.svg" width="68" height="68" alt="">'
  const waveform = `<span class="word-icon speech">${bars([26,60,100,48,76,40,20])}</span>`

  return `<!doctype html>
<html lang="${t('en','zh-CN')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${intro} ${offline}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${intro} ${offline}">
  <meta property="og:type" content="website">
  <link rel="alternate" hreflang="en" href="./">
  <link rel="alternate" hreflang="zh-Hans" href="./zh.html">
  <link rel="icon" type="image/png" href="./assets/icon.png">
  <link rel="preload" href="./assets/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <script>
    // Keep the Chinese page directly linkable, even on English devices.
    try {
      if (document.documentElement.lang === 'en' && !location.search.includes('lang=en') &&
        (localStorage.getItem('blinkdive-lang') || navigator.language).startsWith('zh')) {
        location.replace('./zh.html' + location.search + location.hash)
      }
    } catch {}
  </script>
  <link rel="stylesheet" href="./site.css">
  <link rel="stylesheet" href="./desktop.css">
  <script type="module" src="./site.js"></script>
</head>
<body id="top">
  <a class="skip" href="#main">${t('Skip to content','跳到正文')}</a>
  <header>
    <div class="wrap navbar">
      ${brand}
      <nav aria-label="${t('Main','主导航')}">${nav}</nav>
      <div class="actions">
        ${github}
        <div class="languages">
          <button class="language" aria-label="${t('Change language','切换语言')}" aria-expanded="false" aria-controls="languages">${icon('globe',20)} ${icon('down',13)}</button>
          <div class="popover" id="languages" hidden>
            <a href="./" hreflang="en" lang="en" data-lang="en">English ${t(icon('check',16),'')}</a>
            <a href="./zh.html" hreflang="zh-Hans" lang="zh-CN" data-lang="zh">简体中文 ${t('',icon('check',16))}</a>
          </div>
        </div>
        <span class="divider"></span>
        <a class="button primary small" href="${repo}/releases/latest" data-dialog="download">${t('Download', '下载')}</a>
        <button class="mobile-toggle" aria-expanded="false" aria-controls="mobile" aria-label="${t('Menu','菜单')}">${icon('menu',24)}${icon('close',22)}</button>
      </div>
      <nav id="mobile" aria-label="${t('Mobile','移动端导航')}" hidden>
        ${nav}
        <a href="${repo}">GitHub ${icon('external',17)}</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <section class="hero wrap">
      <h1>${t(`Control your ${finder} desktop<br>with your ${waveform} voice.`, `用你的 ${waveform} 声音<br>控制整个 ${finder} 桌面<span class="period">。</span>`)}</h1>
      <p>${intro}<br>${offline}</p>
      <div class="hero-actions">
        ${get}
        <a class="button secondary" data-dialog="watch" href="./assets/demo.mp4">${icon('play', 17)} ${t('Watch demo', '观看演示')}</a>
      </div>
    </section>

    ${desktop(t)}
    ${features(t, repo)}
    ${faq(t, repo)}

    <section class="closing wrap">
      <img src="./assets/icon.png" width="104" height="104" alt="" loading="lazy">
      <h2>${t('Give your mouse a break.', '让鼠标歇一会儿。')}</h2>
      <p>${t('Free and open source for macOS, Windows, and iPhone.', '免费开源，支持 macOS、Windows 和 iPhone。')}</p>
      ${get}
    </section>
  </main>
  <footer class="wrap">
    ${brand}
    <nav aria-label="${t('Footer','页脚')}">
      <a href="${repo}#readme">${t('Documentation','使用文档')}</a>
      <a href="${repo}/releases">${t('Releases','版本记录')}</a>
      <a href="${repo}/blob/main/LICENSE">Apache 2.0</a>
      ${github}
    </nav>
  </footer>
  ${dialogs(t)}
</body>
</html>`
}
