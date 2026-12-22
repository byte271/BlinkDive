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

- The sponsor and community links follow the project README. The [InstaBox](https://instabox.sh) and [LINUX DO](https://linux.do/) icons come from their respective sites and are served locally.
- Inter is self-hosted under the [SIL Open Font License](assets/inter-LICENSE.txt).
- The [mountains](https://images.unsplash.com/photo-1506905925346-21bda4d32df4), [hills](https://images.unsplash.com/photo-1501854140801-50d01698950b), and [ocean](https://images.unsplash.com/photo-1518837695005-2083093ee35b) photographs are from Unsplash and used under the [Unsplash License](https://unsplash.com/license).
- The desktop and application illustrations are drawn with SVG and CSS. Platform marks identify supported products and belong to their respective owners.
- The Dock depicts the corresponding apps using Apple's icons from the [Mac User Guide](https://support.apple.com/guide/mac-help/apps-on-your-mac-mchl110b00b7/mac) and [Finder](https://ipcdn-web.apple.com/assets/v2/web/b3e06086-b7ed-4f56-8ba2-64cdf7b70604). These icons belong to Apple.
- The Photos demo uses additional Unsplash images of a [lake](https://images.unsplash.com/photo-1501785888041-af3ef285b470), [valley](https://images.unsplash.com/photo-1506744038136-46273834b3fb), [waterfall](https://images.unsplash.com/photo-1476610182048-b716b8518aae) and [cabin](https://images.unsplash.com/photo-1470770841072-f978cf4d019e) under the same Unsplash License.
