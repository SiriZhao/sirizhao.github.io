# Siri Zhao

**Robotics / AI Agents / Software**

[English site](https://sirizhao.github.io/) · [中文主页](https://sirizhao.github.io/zh/) · [GitHub profile](https://github.com/SiriZhao)

[![Siri Zhao and the interactive blue-green signal loop](docs/assets/share.png)](https://sirizhao.github.io/)

Our team built PestMotion on the RoboMaster infantry platform. It patrols soybean fields autonomously and uses a laser to kill insect pests. I’m responsible for the NVIDIA Jetson host and robot simulation. My teammates work on YOLO vision, mechanical design and fabrication, and RoboMaster. I’ll be joining the RoboMaster work next.

The other featured projects are CleanText Studio, Alpha Mosaic, CodeTrail and RecallForge Skill. The site also covers [my work on CC Switch](https://github.com/farion1231/cc-switch/pull/11056). The landing page turns the linked rings from my profile banner into an interactive 3D curve. Drag the shape, rotate it with the arrow keys or switch to a trefoil knot or a toroidal helix. Double-click or press Home to reset the view.

## Structure

- GitHub Pages serves `docs/` from `main`. Each language has an independent HTML page with local resources. The HTML, scripts, fonts and media are served together from GitHub Pages.
- Appearance follows the device setting. The header menu also offers light and dark overrides, stored in `siri.theme`. The system option clears the override and responds to changes on the device.
- Both languages link to the [one-page résumé](docs/assets/xinrui-zhao-resume.pdf). The preview loads on demand. Regenerate it with `pdftoppm -png -scale-to 2036 -singlefile docs/assets/xinrui-zhao-resume.pdf docs/assets/xinrui-zhao-resume`, then check the zoom, PDF links and download on both pages.
- `src/profile.mjs` contains bilingual project descriptions, release references, technical notes and toolkit entries. The interactive table pairs each area with a project. `src/contributions.mjs` links to upstream issues, pull requests and review discussions. The project illustrations in `src/drawings.mjs` are SVG drawings.
- `docs/assets/geometry.js` defines the three paths. The renderer in `docs/assets/signal.js` uses WebGL 2, with a Canvas 2D fallback and a static SVG when JavaScript is off. Animation stops outside the viewport and respects reduced motion on first load.
- `docs/assets/research.js` drives the [forecast slider](https://sirizhao.github.io/#research) and the [track identity diagram](https://sirizhao.github.io/#identity). The diagram keeps the observations fixed while the paths behind a leaf change.
- [Row navigation](https://sirizhao.github.io/#route) is an A* demonstration set in a simulated soybean field. `src/field.mjs` computes the routes on a sample grid at build time. The visitor can block one or three lanes or clear the route.
- The [15-second jump replay](https://sirizhao.github.io/#jump) uses the same MP4 as the [GitHub profile](https://github.com/SiriZhao/SiriZhao/blob/main/assets/profile/pestmotion-workbench.mp4). Studio 1.0.5rc1 runs `FIELD_MULTISCALE` on the original footage. The chart uses the recorded observations and forecasts, with earlier 100 ms predictions marked in the second pass. Use the four frame controls to pause at takeoff, apex, descent and landing. Keep their frame indices in `src/sections.mjs` aligned with the quarter-speed pass. The [Chinese replay](https://sirizhao.github.io/zh/#jump) has its own labels and poster. Keep each language’s MP4, frame 297 poster, profile copy and expected Git blob in `tests/check.mjs` in sync.
- `src/study.json` contains one binary indicator per row from [Alpha Mosaic v0.6.0](https://github.com/SiriZhao/alpha-mosaic/blob/v0.6.0/docs/reference/selection-buffer.csv). It compares turnover, annualized net return and the availability of exit prices in matched historical runs.
- `src/activity.json` is a dated snapshot of the [public contribution calendar](https://github.com/users/SiriZhao/contributions). The site links back to the live profile. To refresh it, save the public calendar HTML and run `node scripts/import-activity.mjs path/to/contributions.html` followed by `npm run build`. The importer verifies the daily sequence and the displayed total.

## Run locally

Use Node.js 20 or later. The build and preview server use the Node.js standard library.

```sh
npm run build
npm run preview
```

Open [the local preview](http://127.0.0.1:4178/). The two generated HTML files can also be opened directly from disk. Commit changes to the source and generated files together.

## Verify

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run motion
```

- `npm run check` checks reproducibility, localized links, technical coverage, geometry, source data and the replay file.
- `npm test` starts a temporary loopback server and tests language, layout, keyboard controls, dialogs, examples, the video, theme switching and fallbacks. Set `BROWSER` to `firefox` or `webkit` to select another engine. For a system installation of Chrome or Edge, set `BROWSER_CHANNEL` to `chrome` or `msedge`.
- Set `AXE=1` to include automated accessibility checks. Use `SITE_URL=https://sirizhao.github.io/` to exercise the published site.
- `npm run motion` samples WebGL draw submissions in Chromium, tests touch input and checks idle rendering. It also checks that rendering resumes after context loss.
- `npm run share` regenerates `share.png` and `share-zh.png` from both local pages in Chromium. Run it after changing the hero or the identity mark.

## Credits

The monogram is a vector rendition of my GitHub avatar. [Manrope](https://github.com/sharanda/manrope) and [IBM Plex Mono](https://github.com/IBM/plex) are self-hosted with their [Manrope](docs/assets/fonts/manrope-LICENSE.txt) and [Plex](docs/assets/fonts/mono-LICENSE.txt) font licenses. The linked projects retain their own licenses.
