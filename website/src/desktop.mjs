import { icon, bars } from './icons.mjs'

function dock() {
  const petals = ['#ffb300','#ff7200','#ff3250','#bb41be','#376bff','#00c6d5','#4ec34b','#e3d200']
  return `<div class="dock">
    <img class="app" src="./assets/finder.svg" alt="">
    <span class="app safari"><i></i></span>
    <span class="app messages"></span>
    <span class="app mail"><svg viewBox="0 0 50 50">
      <rect fill="white" x="5" y="11" width="40" height="28" rx="4"/>
      <path d="M4 12 25 28 46 12M4 39l15-14m12 0 15 14" stroke="#2993fd" fill="none" stroke-width="1.6"/>
    </svg></span>
    <span class="app photos">${petals.map((color,i)=>`<i style="background:${color};transform:rotate(${45*i}deg)"></i>`).join('')}</span>
    <span class="app calendar"></span>
    <span class="app notes"></span>
    <span class="app music">♫</span>
    <span class="app settings"><i></i></span>
    <span class="app app-bird"><img src="./assets/bird.png" alt=""></span>
    <span class="dock-divider"></span>
    <span class="app trash"></span>
  </div>`
}

function menu(t) {
  return `<div class="menu">
    ${icon('apple')}
    <b>${t('Finder','访达')}</b>
    <span>${t('File','文件')}</span>
    <span>${t('Edit','编辑')}</span>
    <span>${t('View','显示')}</span>
    <span>${t('Go','前往')}</span>
    <span>${t('Window','窗口')}</span>
    <span>${t('Help','帮助')}</span>
    <div class="status">
      <img class="menu-bird" src="./assets/bird.png" alt="">
      ${icon('battery')} ${icon('wifi')} ${icon('search')} ${icon('controls')}
      <span>${t('Mon Jun 9 &nbsp;9:41 AM','6月9日 周一 &nbsp;09:41')}</span>
    </div>
  </div>`
}

function windows(t) {
  const dots = '<div class="traffic"><i></i><i></i><i></i></div>'
  const keys = ['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','=']
  return `<div class="calc-window window">
      ${dots}
      <div class="answer">0</div>
      <div class="keys">${keys.map(k => `<span>${k}</span>`).join('')}</div>
    </div>
    <div class="photo-window window">
      ${dots}
      <strong>${t('Photos','照片')}</strong>
      <img src="./assets/ocean.webp" loading="lazy" alt="">
    </div>`
}

export function desktop(t) {
  const commands = [
    ['folder', t('Find a folder', '选择文件夹'), t('Find the Projects folder', '点击项目文件夹')],
    ['calculator', t('Open Calculator', '打开计算器'), t('Open Calculator', '打开计算器')],
    ['photo', t('Open Photos','打开照片'), t('Open Photos','打开照片')]
  ]
  return `<section class="showcase wrap" aria-label="${t('Command examples','指令演示')}" id="commands">
    <div class="desktop" data-scene="folder">
      <div aria-hidden="true" class="screen">
        <img class="wallpaper" src="./assets/mountains.webp" srcset="./assets/mountains-small.webp 1200w, ./assets/mountains.webp 2560w" sizes="(max-width: 680px) 820px, (min-width: 1360px) 1200px, 92vw" fetchpriority="high" alt="">
        ${menu(t)}
        <div class="files">
          <div class="file projects"><img src="./assets/folder.svg" alt=""><span>${t('Projects','项目文件夹')}</span></div>
          <div class="file shots"><div class="stack"></div><span>${t('Screenshots','截屏')}</span></div>
        </div>
        ${windows(t)}
        ${dock()}
        <span class="cursor">${icon('pointer',34)}</span>
      </div>
      <div class="assistant">
        <div class="assistant-logo"><img src="./assets/bird.png" alt=""></div>
        <div class="voice">
          ${bars([22,43,76,49,100,65,36,61,29])}
          <span class="utterance">${commands[0][2]}</span>
          <button class="playback" data-pause="${t('Pause example','暂停演示')}" data-play="${t('Play example','播放演示')}" aria-label="${t('Pause example','暂停演示')}">
            <span class="stop"></span>${icon('play',16)}
          </button>
        </div>
      </div>
    </div>
    <div class="examples" role="group" aria-label="${t('Try a command','选择一条指令')}">
      ${commands.map(([name, label, sentence],i) => `<button data-demo="${name}" data-text="${sentence}" aria-pressed="${i===0}">${icon(name,18)}<span>${label}</span></button>`).join('')}
    </div>
  </section>`
}
