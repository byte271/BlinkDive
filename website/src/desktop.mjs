import { icon, bars } from './icons.mjs'
import { glyph } from './mac-icons.mjs'

const commands = [
  { id: 'folder', app: 'Finder', label: 'Find a folder', short: 'Find', text: 'Find the Projects folder' },
  { id: 'calculator', app: 'Calculator', label: 'Open Calculator', short: 'Calculator', text: 'Open Calculator' },
  { id: 'note', app: 'Notes', label: 'Dictate text', short: 'Dictate', text: 'Type “Pack the camera”' },
  { id: 'photo', app: 'Photos', label: 'Open Photos', short: 'Photos', text: 'Open Photos' }
]
const lights = '<div class="traffic"><i></i><i></i><i></i></div>'
const folder = '<img class="mac-folder" src="./assets/folder.svg" alt="">'

function dock() {
  const apps = ['finder', 'apps', 'safari', 'messages', 'mail', 'maps', 'photos', 'facetime',
    'calendar', 'contacts', 'reminders', 'notes', 'tv', 'music', 'app-store', 'system-settings',
    'terminal', 'calculator', 'downloads', 'bin']
  return `<div class="dock">
    ${apps.map(name => {
      const command = commands.find(c => c.app.toLowerCase() === name)
      let graphic
      if (name === 'calendar') graphic = '<span class="date-icon"><b>Mon</b><span>9</span></span>'
      else if (name === 'downloads') graphic = folder + glyph('download')
      else if (name === 'bin') graphic = '<i></i>'
      else graphic = `<img src="./assets/dock/${name}.png" alt="">`
      const divider = name === 'terminal' || name === 'downloads' ? '<span class="dock-divider"></span>' : ''
      return divider + (command
        ? `<button class="app ${name}" data-launch="${command.id}" aria-label="Play example: ${command.label}">${graphic}<span class="app-tip" aria-hidden="true">${command.app}</span></button>`
        : `<span class="app ${name}" aria-hidden="true">${graphic}</span>`)
    }).join('')}
  </div>`
}

function menu() {
  return `<div class="menu">
    ${icon('apple')}<b class="active-app">Finder</b>
    <div class="app-menus"></div>
    <div class="status">
      <img class="menu-bird" src="./assets/bird.png" alt="">
      ${icon('battery')} ${icon('wifi')} ${glyph('search')} ${icon('controls')}
      <time><span class="mac-day">Mon Jun 9</span> <span class="mac-time">9:41 AM</span></time>
    </div>
  </div>`
}

function finder() {
  const locations = [
    ['recent', 'Recents'], ['apps', 'Applications'], ['desktop', 'Desktop'],
    ['document', 'Documents'], ['download', 'Downloads']
  ]
  const documents = [
    ['Archive', folder], ['Design', folder], ['Projects', folder], ['Travel', folder],
    ['Brief.pdf', '<i class="page-print"></i>'],
    ['Coast.jpg', '<img class="print" src="./assets/ocean.webp" alt="">'],
    ['Italy.jpg', '<img class="print" src="./assets/lake.webp" alt="">'],
    ['Plan.txt', '<i class="page-text"></i>']
  ]
  return `<div class="window finder-window">
    <div class="finder-sidebar">
      <div class="traffic"><i></i><i></i><i></i>${glyph('sidebar')}</div>
      <span class="side-title">Favorites</span>
      ${locations.map(([symbol, label]) => `<div class="location ${label === 'Documents' ? 'current' : ''}">${glyph(symbol)}${label}</div>`).join('')}
      <span class="side-title">iCloud</span>
      <div class="location">${glyph('cloud')}iCloud Drive</div>
    </div>
    <div class="finder-content">
      <div class="toolbar">
        <div class="toolbar-group">${glyph('back')}${glyph('next')}</div>
        <strong>Documents</strong>
        <div class="toolbar-group view-tools">${glyph('grid')}${glyph('down')}${glyph('group')}</div>
        <div class="toolbar-group">${glyph('share')}${glyph('more')}</div>
        <div class="toolbar-group">${glyph('search')}</div>
      </div>
      <div class="documents">
        ${documents.map(([name, preview]) => `<div class="doc ${name === 'Projects' ? 'projects' : ''}">
          <div class="thumbnail">${preview}</div><span>${name}</span>
        </div>`).join('')}
      </div>
    </div>
  </div>`
}

function calculator() {
  const keys = [glyph('erase'),'AC','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','⁺⁄₋','0','.','=']
  return `<div class="window calc-window">
    <div class="calc-top">${lights}${glyph('sidebar')}${glyph('calculator')}</div>
    <div class="answer">0</div>
    <div class="keys">${keys.map(k => `<span>${k}</span>`).join('')}</div>
  </div>`
}

function notes() {
  return `<div class="window note-window">
    <div class="toolbar">
      ${lights}${glyph('sidebar')}${glyph('trash')}${glyph('compose')}
      <div class="toolbar-group"><b>Aa</b>${glyph('list')}${glyph('link')}</div>
      ${glyph('share')}${glyph('more')}
    </div>
    <div class="note-body">
      <time></time>
      <strong>Before the trip</strong>
      <div class="checked">${glyph('check')}Check in for the flight</div>
      <div class="checked">${glyph('check')}Download the map</div>
      <div><span class="dictated">Pack the camera</span></div>
    </div>
  </div>`
}

function photos() {
  return `<div class="window photo-window">
    <div class="toolbar">
      ${lights}${glyph('back')}<span class="zoom"></span>
      <div class="image-title">Lago di Braies<small>June 6, 2025 at 11:26 AM</small></div>
      ${glyph('info')}${glyph('share')}${glyph('heart')}<b>Edit</b>
    </div>
    <img class="landscape" src="./assets/lake.webp" alt="">
    <div class="filmstrip">${['hills','valley','cabin','lake','falls','ocean','mountains-small'].map(name => `<img src="./assets/${name}.webp" alt="">`).join('')}</div>
  </div>`
}

export function desktop() {
  return `<section class="showcase wrap" aria-label="Command examples" id="commands">
    <div class="desktop" data-scene="folder">
      <div aria-hidden="true" class="screen">
        <img class="wallpaper" src="./assets/mountains.webp" srcset="./assets/mountains-small.webp 1200w, ./assets/mountains.webp 2560w" sizes="(max-width: 680px) 820px, (min-width: 1360px) 1200px, 92vw" fetchpriority="high" alt="">
        ${menu()}
        <div class="files">
          <div class="file">${folder}<span>Work</span></div>
          <div class="file shots"><div class="stack"></div><span>Screenshots</span></div>
        </div>
        ${finder()}
        ${calculator()}
        ${notes()}
        ${photos()}
        <span class="cursor">${icon('pointer',24)}</span>
      </div>
      ${dock()}
      <div class="assistant">
        <div class="assistant-logo"><img src="./assets/bird.png" alt=""></div>
        <div class="voice">
          ${bars([36,78,100,55])}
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
