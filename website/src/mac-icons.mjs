// Small toolbar and sidebar symbols in the desktop demo.
const shapes = {
  back: '<path d="m15.5 4.5-8 7.5 8 7.5"/>',
  next: '<path d="m8.5 4.5 8 7.5-8 7.5"/>',
  sidebar: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M9 4v16M5 8h1M5 11h1M5 14h1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  share: '<path d="M8 9H6q-2 0-2 2v9q0 2 2 2h12q2 0 2-2v-9q0-2-2-2h-2m-4 6V2m-4 4 4-4 4 4"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5" stroke-width="2.3"/>',
  more: '<circle cx="12" cy="12" r="9.5"/><path d="M8 12h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/>',
  group: '<path d="M2.5 5h19m-19 9h19"/><path stroke-width="4" stroke-linecap="butt" d="M2.5 9.5h5m2 0h5m2 0h5m-19 9h5m2 0h5m2 0h5"/>',
  down: '<path d="m6 9.5 6 6 6-6" stroke-width="2.2"/>',
  recent: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5v6l4 2"/>',
  apps: '<path d="m11 3 2 3m1.5 3L21 20M14 3 6 16m-2 3-.6 1M2 16h12m4 0h4" stroke-width="2.4"/>',
  desktop: '<rect x="1.5" y="4" width="21" height="16" rx="2"/><path d="M16 7h3m-3 3h3"/>',
  document: '<path d="M7 2h7l5.5 5.5V20c0 1.1-.9 2-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM14 2v5.5h5.5"/>',
  download: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v11m-4.5-4.5L12 17l4.5-4.5"/>',
  cloud: '<path d="M6 19a4.5 4.5 0 0 1-1.6-8.7A7.4 7.4 0 0 1 18.8 9 5.1 5.1 0 0 1 18 19Z"/>',
  trash: '<path d="M3 6h18M6 6l1 14q0 1 2 1h6q2 0 2-1l1-14M9 5V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-5 5 .33 7M14 10l-.33 7"/>',
  compose: '<path d="M12 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6m-9 0 9.5-9.5 2 2L12 14l-3 1z"/>',
  list: '<circle cx="5.5" cy="7" r="3.5"/><circle cx="5.5" cy="17" r="3.5"/><path d="m4 7 1 1 2-2m5 1h10M12 17h10"/>',
  link: '<path d="m18 12-7 7a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9c-2 2-5-1-3-3l8-8"/>',
  erase: '<path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9L1 12ZM11 9l6 6m-6 0 6-6"/>',
  calculator: '<rect x="5.5" y="2" width="13" height="20" rx="2.5"/><path d="M9 6h6m-6 4h.1m2.9 0h.1m2.9 0h.1m-6.1 4h.1m2.9 0h.1m2.9 0h.1m-6.1 4h.1m2.9 0h.1m2.9 0h.1"/>',
  heart: '<path d="M12 21C10 19 2 13 2 8.5 2 2 9 1 12 6 15 1 22 2 22 8.5c0 4.5-8 10.5-10 12.5Z"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M11 11h1v6m-1 0h2M12 7v.25" stroke-width="2"/>',
  check: '<path d="m4.5 12.5 5 5 10-11" stroke-width="3"/>'
}

export function glyph(name) {
  return `<svg class="mac-symbol" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">${shapes[name]}</svg>`
}
