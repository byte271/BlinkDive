import { copyFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { renderPage } from './src/page.mjs'

// Discard stale pages and assets from previous builds.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
cpSync('assets', 'dist/assets', { recursive: true })
for (const file of ['site.css', 'desktop.css', 'site.js', 'desktop.js']) {
  copyFileSync('src/' + file, 'dist/' + file)
}

// Use the project's own artwork and recording, without maintaining duplicate binaries.
copyFileSync('../iOS/App/Assets.xcassets/Bird.imageset/Bird.png', 'dist/assets/bird.png')
copyFileSync('../docs/media/icon.png', 'dist/assets/icon.png')
copyFileSync('../docs/media/BlueSquare.mp4', 'dist/assets/demo.mp4')
writeFileSync('dist/index.html', renderPage())
