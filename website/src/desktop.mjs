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

function menu() {
  return `<div class="menu">
    ${icon('apple')}
    <b class="active-app">Finder</b>
    <span>File</span>
    <span>Edit</span>
    <span>View</span>
    <span>Go</span>
    <span>Window</span>
    <span>Help</span>
    <div class="status">
      <img class="menu-bird" src="./assets/bird.png" alt="">
      ${icon('battery')} ${icon('wifi')} ${icon('search')} ${icon('controls')}
      <span>Mon Jun 9 &nbsp;9:41 AM</span>
    </div>
  </div>`
}

function windows() {
  const dots = '<div class="traffic"><i></i><i></i><i></i></div>'
  const keys = ['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','=']
  return `<div class="calc-window window">
      ${dots}
      <div class="answer">0</div>
      <div class="keys">${keys.map(k => `<span>${k}</span>`).join('')}</div>
    </div>
    <div class="note-window window">
      ${dots}
      <div class="note-body">
        <strong>Before the trip</strong>
        <div>Check in for the flight</div>
        <div>Download the map</div>
        <div><span class="dictated">Pack the camera</span></div>
      </div>
    </div>
    <div class="photo-window window">
      ${dots}
      <strong>Photos</strong>
      <img src="./assets/ocean.webp" loading="lazy" alt="">
    </div>`
}

export function desktop() {
  const commands = [
    { id: 'folder', app: 'Finder', label: 'Find a folder', short: 'Find', text: 'Find the Projects folder' },
    { id: 'calculator', app: 'Calculator', label: 'Open Calculator', short: 'Calculator', text: 'Open Calculator' },
    { id: 'note', app: 'Notes', label: 'Dictate text', short: 'Dictate', text: 'Type Pack the camera' },
    { id: 'photo', app: 'Photos', label: 'Open Photos', short: 'Photos', text: 'Open Photos' }
  ]
  return `<section class="showcase wrap" aria-label="Command examples" id="commands">
    <div class="desktop" data-scene="folder">
      <div aria-hidden="true" class="screen">
        <img class="wallpaper" src="./assets/mountains.webp" srcset="./assets/mountains-small.webp 1200w, ./assets/mountains.webp 2560w" sizes="(max-width: 680px) 820px, (min-width: 1360px) 1200px, 92vw" fetchpriority="high" alt="">
        ${menu()}
        <div class="files">
          <div class="file projects"><img src="./assets/folder.svg" alt=""><span>Projects</span></div>
          <div class="file shots"><div class="stack"></div><span>Screenshots</span></div>
        </div>
        ${windows()}
        ${dock()}
        <span class="cursor">${icon('pointer',34)}</span>
      </div>
      <div class="assistant">
        <div class="assistant-logo"><img src="./assets/bird.png" alt=""></div>
        <div class="voice">
          ${bars([22,43,76,49,100,65,36,61,29])}
          <span class="utterance">${commands[0].text}</span>
          <button class="playback" aria-label="Pause example">
            <span class="pause"></span>${icon('play',16)}
          </button>
        </div>
      </div>
    </div>
    <div class="examples" role="group" aria-label="Try a command">
      ${commands.map(({id, label, short, app, text},i) => `
        <button data-demo="${id}" data-text="${text}" data-app="${app}" aria-pressed="${i===0}">
          <span class="long-name">${label}</span><span class="short-name">${short}</span>
          <span class="track"><span></span></span>
        </button>`).join('')}
    </div>
  </section>`
}
