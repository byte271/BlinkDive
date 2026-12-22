import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { renderPage } from './src/page.mjs'

// Discard stale pages and assets from previous builds.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
cpSync('assets', 'dist/assets', { recursive: true })

// Use the project's own artwork and recording, without maintaining duplicate binaries.
copyFileSync('../iOS/App/Assets.xcassets/Bird.imageset/Bird.png', 'dist/assets/bird.png')
copyFileSync('../docs/media/icon.png', 'dist/assets/icon.png')
copyFileSync('../docs/media/BlueSquare.mp4', 'dist/assets/demo.mp4')

// Ship the layout and controls with the HTML so they cannot fail to load separately.
const source = file => readFileSync('src/' + file, 'utf8')
const html = renderPage({
  styles: [source('site.css'), source('desktop.css')].join('\n'),
  scripts: [source('desktop.js'), source('site.js')]
})
writeFileSync('dist/index.html', html)
