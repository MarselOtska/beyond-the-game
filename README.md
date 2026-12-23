# Beyond the Game

Cristiano Ronaldo is one of my biggest inspirations. I built this tribute to share the moments in his career that inspire me.

**Developed by [Marsel Otska](https://github.com/MarselOtska).**

An independent bilingual photographic tribute to Cristiano Ronaldo. Open **Beyond-the-Game.html** directly in Chrome for the portable edition. It contains the fonts, photography and model. The studio works offline. Historical citations link to external publications.

## Web deployment

Upload the contents of **site/** or extract **Beyond-the-Game-deploy.zip** into the root of a static HTTPS host. Serve index.html by default. Keep the assets folder and JS modules together. Use text/javascript for JS, text/css for CSS, image/webp for photographs, model/gltf-binary for GLB and font/woff2 for fonts. Use Brotli or gzip for scripts. No keys, analytics, backend or public CDN dependencies. Never deploy the research captures.

## Local development

Use Node 24, npm and Chrome. The public directory includes the compiled viewer. Run the following in the project root.

```sh
npm ci
npm run build
npm run portable
npm start
```

Open http://127.0.0.1:5173/. In a second terminal run **npm test**. For additional measurements run **node studio/performance.cjs**. Record the interactive object with **node studio/motion.cjs** after installing Playwright’s FFmpeg helper if needed. The test scripts use port 5173. For the low tier, open /?static#studio.

## Editing and rebuilding

- CAREER_DATA.json is the source of the seven bilingual chapters, gallery records, license links and Madrid ledger. Build synchronizes site/content.js and checks the total. Site labels and the manifesto are in site/index.html. site/main.js handles the native track, gallery, pitch, localization and sound. site/kick.js draws a schematic free kick.
- The HTML and CSS are served directly. production/viewer.js contains the GLSL material, camera and GLB controls. CAMERA_PLAN.json contains the object path. Build bundles the renderer into site/assets/viewer.js and runs the validator. Rebuild the portable edition and repeat tests after changes.
- Original photographs and the editable Blender file are in art. Use Python 3.12 with production/requirements.txt, then run studio/photos.py and studio/press.py from the project root. studio/plates.py stores the hand-traced silhouettes in source coordinates. Re-run studio/manifest.py after changing images. Use Blender 5.3 with production/studio.py to regenerate the ball. Convert frames/artifact.png to site/assets/ball.webp at quality 91 with Pillow.
- The private research workspace includes the earlier reference study and motion analysis. The source package omits third-party screen recordings. See REFERENCE_ANALYSIS.md, CREATIVE_DIRECTION.md, STORYBOARD.md, CAMERA_PLAN.json, SHADER_PLAN.md, PERFORMANCE_BUDGET.md, ACCESSIBILITY_PLAN.md and QA_REPORT.md.

## Publication notes

Photography is licensed as recorded in ASSET_MANIFEST.csv and in Sources & credits. Preserve attribution, notices and share-alike terms on the adapted images. The pictured player, clubs and organizations have no implied affiliation with this tribute. Photo licenses do not provide endorsement, likeness or trademark clearance. Review the intended use before commercial publication. No public deployment has been made.
