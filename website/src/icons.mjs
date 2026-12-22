const symbols = {
  github: '<path fill="currentColor" stroke="none" d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.58.11.8-.25.8-.56v-2.19c-3.26.71-3.95-1.38-3.95-1.38-.53-1.36-1.3-1.72-1.3-1.72-1.07-.73.08-.72.08-.72 1.18.09 1.8 1.21 1.8 1.21 1.05 1.8 2.75 1.28 3.42.97.1-.76.41-1.28.74-1.57-2.6-.29-5.34-1.3-5.34-5.79 0-1.28.46-2.32 1.21-3.14-.12-.3-.52-1.49.12-3.1 0 0 .99-.32 3.23 1.2a11.2 11.2 0 0 1 5.89 0c2.24-1.52 3.23-1.2 3.23-1.2.64 1.61.24 2.8.12 3.1.75.82 1.21 1.86 1.21 3.14 0 4.5-2.74 5.49-5.35 5.78.42.37.8 1.08.8 2.18v3.23c0 .31.2.68.8.56A11.7 11.7 0 0 0 12 .6Z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  external: '<path d="M5 19 19 5H6m13 0v13"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  download: '<path d="M12 2.5V16m-5.5-5.5L12 16l5.5-5.5M4 15.5v3.25A1.75 1.75 0 0 0 5.75 20.5h12.5A1.75 1.75 0 0 0 20 18.75V15.5"/>',
  play: '<path stroke="none" fill="currentColor" d="M5 4.1c0-1.6 1.7-2.5 3.1-1.7l13 7.9c1.3.8 1.3 2.6 0 3.4l-13 7.9c-1.4.8-3.1-.1-3.1-1.7Z"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  plus: '<path d="M4 12h16m-8-8v16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  apple: '<path fill="currentColor" stroke="none" d="M17.1.6a5.3 5.3 0 0 1-1.25 3.82c-.94 1.15-2.43 2.02-3.86 1.91a5 5 0 0 1 1.29-3.66C14.16 1.61 15.78.73 17.1.6Zm.54 5.88c.96.06 2.98.39 4.39 2.44-.11.07-2.62 1.53-2.6 4.6.04 3.66 3.21 4.86 3.26 4.9-.04.08-.5 1.72-1.68 3.4-.99 1.42-2.02 2.8-3.62 2.84-1.6.03-2.11-.93-3.94-.93-1.82 0-2.4.9-3.92.96-1.56.07-2.77-1.54-3.77-2.96-2.04-2.92-3.62-8.23-1.49-11.82 1.05-1.8 2.92-2.97 4.96-3 1.53-.03 2.99 1.03 3.94 1.03.95 0 2.72-1.28 4.47-1.46Z" transform="translate(-1) scale(.96)"/>',
  windows: '<path stroke="none" fill="currentColor" d="M2 2h9.3v9.3H2zm10.7 0H22v9.3h-9.3zM2 12.7h9.3V22H2zm10.7 0H22V22h-9.3z"/>',
  phone: '<rect x="5" y="1.5" width="14" height="21" rx="3"/><path d="M10 4h4m-3.5 15.5h3"/>',
  battery: '<rect x="1" y="6.5" width="19" height="11" rx="3" stroke-width="1"/><rect x="2.8" y="8.2" width="15.4" height="7.6" rx="1.8" fill="currentColor" stroke="none"/><path d="M22.2 11v2"/>',
  wifi: '<path stroke-width="3.4" d="M2 8a16 16 0 0 1 20 0M5.7 12.3a10 10 0 0 1 12.6 0M9.5 16.5a4.4 4.4 0 0 1 5 0"/><path fill="currentColor" d="m9.5 16.5 2.5 3 2.5-3Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5" stroke-width="2.6"/><path stroke-width="2.6" d="m16 16 5 5"/>',
  controls: '<rect x="2.5" y="3" width="19" height="7" rx="3.5"/><circle cx="7" cy="6.5" r="1" fill="currentColor"/><rect x="2.5" y="14" width="19" height="7" rx="3.5" fill="currentColor"/><circle cx="17" cy="17.5" r="1.4" fill="#8a8592" stroke="#8a8592"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
  pointer: '<path fill="#111" stroke="white" stroke-width="1.5" d="M3 1.6 20 14l-7 .7 3.6 6.3-3.9 2-3.6-6.7L3 21Z"/>',
  folder: '<path d="M3 7V5q0-1.5 1.5-1.5h5l3 3H20q1.5 0 1.5 1.5v10q0 2-2 2h-15Q3 20 3 18Z"/>',
  photo: '<rect x="2.5" y="3" width="19" height="18" rx="3"/><circle cx="8.5" cy="9" r="2"/><path d="m21 16-5-5-9.5 10"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8m-8 4h.01m4 0h.01m4 0h.01M8 14.5h.01m4 0h.01m4 0V18m-8 0h.01M12 18h.01"/>',
}
export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon ${name}">${symbols[name]}</svg>`
}
export function bars(heights) {
  return `<span class="wave" aria-hidden="true">${heights.map((h, i) =>
    `<i style="--h:${h}%;--i:${i}"></i>`).join('')}</span>`
}
