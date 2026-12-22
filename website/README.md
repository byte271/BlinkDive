# BlinkDive website

The site builds one English page with no package dependencies. It uses the bird from the iPhone target, the app icon and the macOS recording from `docs/media`. The interactive desktop is a browser simulation. It makes no microphone or desktop permission requests.

## Build and preview

Use Node.js 18 or later from this directory in the BlinkDive checkout. The preview command also uses Python 3.

```sh
npm run build
npm run preview
```

Visit `http://localhost:3000/`. Run the build again after editing the source and refresh the page. The site always uses English, independently of browser preferences.

## Publish

Upload the **contents** of `dist/` to a static web host. For Cloudflare Pages Direct Upload, put `index.html` and `assets/` at the root of the ZIP. The build embeds the styles and scripts in the HTML. Images, video, captions and the font stay in `assets/`. Root and subdirectory hosting both work over HTTP or HTTPS.

The download dialog in `src/page.mjs` pins the GitHub release version. When updating it, verify both desktop ZIP filenames, the two iPhone packages, platform requirements and signing information against the [release notes](https://github.com/byte271/BlinkDive/releases).

## Assets

- Inter is self-hosted under the [SIL Open Font License](assets/inter-LICENSE.txt).
- The [mountains](https://images.unsplash.com/photo-1506905925346-21bda4d32df4), [hills](https://images.unsplash.com/photo-1501854140801-50d01698950b), and [ocean](https://images.unsplash.com/photo-1518837695005-2083093ee35b) photographs are from Unsplash and used under the [Unsplash License](https://unsplash.com/license).
- The desktop and application illustrations are drawn with SVG and CSS. Platform marks identify supported products and belong to their respective owners.
