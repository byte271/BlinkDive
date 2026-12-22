import { icon, bars } from './icons.mjs'

export function features(repo) {
  const examples = [
    [
      'Say it or type it',
      'Press <kbd>⌘D</kbd> on Mac or <kbd>Ctrl+D</kbd> on Windows and say “Open Chrome.” In a meeting? Type the same words instead.',
      `<div class="input-sample">
        <div class="input-live">${bars([30,80,52,100,64,30])} Listening…</div>
        <div class="input-field"><img width="38" height="38" src="./assets/icon.png" alt="">
        <span>Open Chrome</span>${icon('mic',21)}</div>
      </div>`
    ],
    [
      'Find a button before you click',
      'Say “Find Export” to point to the button, then “Click Export” to press it. In Guide mode, BlinkDive only points.',
      `<div class="guide-sample">
        <div class="sample-toolbar"><span>Cancel</span><strong>Export${icon('pointer',36)}</strong></div>
        <div class="input-live">${bars([30,80,52,100,64,30])} Find Export</div>
      </div>`
    ],
    [
      'Stop a running task',
      'Press <kbd>Esc</kbd> twice to stop a task. BlinkDive asks before it sends a message, deletes a file, or makes a payment.',
      '<div class="escape-sample"><kbd>esc</kbd><kbd>esc</kbd></div>'
    ]
  ]
  return `<section class="feature wrap" id="features">
    <div class="feature-text">
      <h2>A command bar<br>you can talk to.</h2>
      <div class="choices">
        ${examples.map(([name, copy], i) => `<div class="choice">
          <h3><button class="feature-button" aria-controls="copy-${i}" aria-expanded="${i===0}">${name}${icon('arrow')}</button></h3>
          <p id="copy-${i}" ${i === 0 ? '' : 'hidden'}>${copy}</p>
        </div>`).join('')}
      </div>
      <a class="text-link" href="${repo}#commands">See all commands ${icon('external',16)}</a>
    </div>
    <div class="visuals" aria-hidden="true">
      ${examples.map(([,,visual],i) => `<div class="visual v${i}" ${i === 0 ? '' : 'hidden'}>${visual}</div>`).join('')}
    </div>
  </section>`
}

export function faq(repo) {
  const questions = [
    [
      'Is BlinkDive free?',
      'Yes. BlinkDive is open source under the Apache 2.0 license. Direct commands work without an account or a subscription. Optional cloud models and rented GPUs can incur separate charges.'
    ],
    [
      'Can I use it offline?',
      'Yes. BlinkDive understands spoken and typed commands in English and Chinese. Your desktop can recognize speech, read text on screen, and carry out direct commands locally. If you connect a remote service, it receives the audio or task context it needs.'
    ],
    [
      'Which devices are supported?',
      'Download BlinkDive for Apple silicon Macs with macOS 14 or later, or for x64 PCs with Windows 10 (version 2004+) or 11. The iPhone beta requires iOS 17 or later and your own Apple development signature.'
    ],
    [
      'What permissions does it need?',
      'On macOS, Accessibility lets BlinkDive point, click, and type. Screen Recording lets it read text that apps don’t label. On Windows, it uses UI Automation and local text recognition. Allow microphone access if you want to speak commands.'
    ],
    [
      'How do I give my first command?',
      'Open a window with a Settings button. Press Control + Option + Space on Mac or Ctrl + Alt + Space on Windows. Type “Find Settings” and press Return. BlinkDive will mark the button without clicking it.'
    ]
  ]
  return `<section class="faq wrap" id="faq">
    <div>
      <h2>Questions?</h2>
      <a class="text-link" href="${repo}/issues">Ask on GitHub ${icon('external',16)}</a>
    </div>
    <div class="questions">
      ${questions.map(([q, a])=>`<details>
        <summary>${q} ${icon('plus',21)}</summary>
        <p>${a}</p>
      </details>`).join('')}
    </div>
  </section>`
}
