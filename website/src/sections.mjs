import { icon, bars } from './icons.mjs'

export function features(t, repo) {
  const examples = [
    [
      t('Say it or type it','说话、打字都行'),
      t('Press ⌘D on Mac or Ctrl+D on Windows and say “Open Safari” or “Open Chrome.” In a meeting? Type the same words instead.', 'Mac 上按 ⌘D，Windows 上按 Ctrl+D，说「打开浏览器」。不方便开口时，直接在指令栏里打字。'),
      `<div class="input-sample">
        <div class="input-live">${bars([30,80,52,100,64,30])} ${t('Listening…','聆听中…')}</div>
        <div class="input-field"><img width="38" height="38" src="./assets/icon.png" alt="">
        <span>${t('Open Safari','打开 Safari')}</span>${icon('mic',21)}</div>
      </div>`
    ],
    [
      t('Find a button before you click','先找到，再点击'),
      t('Say “Find Export” to see exactly which button BlinkDive found. Say “Click Export” when you’re ready. Guide mode only highlights the target.', '想先看清按钮在哪儿？打开引导模式，说「点击导出」。BlinkDive 只会圈出目标。关掉引导模式后，再说一次就能点击。'),
      `<div class="guide-sample">
        <div class="sample-toolbar"><span>${t('Cancel','取消')}</span><strong>${t('Export','导出')}${icon('pointer',36)}</strong></div>
        <div class="input-live">${bars([30,80,52,100,64,30])} ${t('Find Export','点击导出')}</div>
      </div>`
    ],
    [
      t('Stop with two taps','随时可以停下'),
      t('Sending, deleting, and paying always wait for your review. To stop a task at any point, press Esc twice.', '发送、删除、付款前，都需要你确认。任务执行中，随时连按两次 Esc 键就能停下。'),
      '<div class="escape-sample"><kbd>esc</kbd><kbd>esc</kbd></div>'
    ]
  ]
  return `<section class="feature wrap" id="features">
    <div class="feature-text">
      <h2>${t('A command bar<br>you can talk to.', '能听懂你说话的<br>指令栏。')}</h2>
      <div class="choices">
        ${examples.map(([name, copy], i) => `<div class="choice">
          <h3><button class="feature-button" aria-controls="copy-${i}" aria-expanded="${i===0}">${name}${icon('arrow')}</button></h3>
          <p id="copy-${i}" ${i === 0 ? '' : 'hidden'}>${copy}</p>
        </div>`).join('')}
      </div>
      <a class="text-link" href="${repo}#commands">${t('See all commands','查看所有指令')} ${icon('external',16)}</a>
    </div>
    <div class="visuals" aria-hidden="true">
      ${examples.map(([,,visual],i) => `<div class="visual v${i}" ${i === 0 ? '' : 'hidden'}>${visual}</div>`).join('')}
    </div>
  </section>`
}

export function faq(t, repo) {
  const questions = [
    [
      t('Is BlinkDive free?', 'BlinkDive 免费吗？'),
      t('Yes. BlinkDive is open source under the Apache 2.0 license. Direct commands work without an account or a subscription. Optional cloud models and rented GPUs can incur separate charges.', '免费。BlinkDive 采用 Apache 2.0 开源协议，直接指令不需要账号或订阅。选用云端模型或租用 GPU 时，服务商可能另外收费。')
    ],
    [
      t('Can I use it offline?', '不联网也能用吗？'),
      t('Yes. Your desktop can recognize speech, read text on screen, and carry out direct commands locally. If you connect a remote speech service or model, it receives the audio or task context it needs.', '可以。电脑能在本地识别语音、读取屏幕文字并执行直接指令。如果你主动连接远程语音服务或模型，服务商会收到处理任务所需的音频或上下文。')
    ],
    [
      t('Which devices are supported?', '支持哪些设备？'),
      t('Download BlinkDive for Apple silicon Macs with macOS 14 or later, or for x64 PCs with Windows 10 (version 2004+) or 11. The iPhone beta requires iOS 17 or later and your own Apple development signature.', '桌面版支持搭载 Apple 芯片、运行 macOS 14 及以上版本的 Mac，以及运行 Windows 10（2004 及以上版本）或 Windows 11 的 x64 电脑。iPhone 测试版需要 iOS 17 及以上版本，并且需要自行签名。')
    ],
    [
      t('What permissions does it need?', '需要哪些权限？'),
      t('On macOS, Accessibility lets BlinkDive point, click, and type. Screen Recording lets it read text that apps don’t label. On Windows, it uses UI Automation and local text recognition. Allow microphone access if you want to speak commands.', '在 Mac 上，「辅助功能」权限用于移动光标、点击和输入，「屏幕录制」权限用于识别没有标签的文字。Windows 版使用 UI 自动化和本地文字识别。使用语音指令时，还需要允许访问麦克风。')
    ],
    [
      t('How do I give my first command?', '怎样试用第一条指令？'),
      t('Open a window with a Settings button. Press Control + Option + Space on Mac or Ctrl + Alt + Space on Windows. Type “Find Settings” and press Return. BlinkDive will mark the button without clicking it.', '打开一个有「设置」按钮的窗口。Mac 上按 Control + Option + 空格，Windows 上按 Ctrl + Alt + 空格。输入「设置」两个字并回车，BlinkDive 会标出按钮的位置，不会点击。')
    ]
  ]
  return `<section class="faq wrap" id="faq">
    <div>
      <h2>${t('Questions?', '常见问题')}</h2>
      <a class="text-link" href="${repo}/issues">${t('Ask on GitHub', '在 GitHub 上提问')} ${icon('external',16)}</a>
    </div>
    <div class="questions">
      ${questions.map(([q, a])=>`<details>
        <summary>${q} ${icon('plus',21)}</summary>
        <p>${a}</p>
      </details>`).join('')}
    </div>
  </section>`
}
