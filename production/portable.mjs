import { build } from 'esbuild'
import { readFileSync as file, writeFileSync as save, readdirSync } from 'node:fs'
const assets = {}
for (const path of [...readdirSync('site/assets').map((s) => 'assets/' + s), 'icon.svg']) {
  const type = {
    svg: 'image/svg+xml',
    woff2: 'font/woff2',
    webp: 'image/webp',
    glb: 'model/gltf-binary',
  }[path.split('.').pop()]
  if (type) assets[path] = 'data:' + type + ';base64,' + file('site/' + path).toString('base64')
}
const bundle = await build({
  entryPoints: ['site/main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  minify: true,
  plugins: [
    {
      name: 'inline-studio',
      setup(build) {
        build.onResolve({ filter: /assets\/viewer\.js$/ }, () => ({
          path: process.cwd() + '/production/viewer.js',
        }))
      },
    },
  ],
})
let html = file('site/index.html', 'utf8')
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace(
    /<link rel="stylesheet" href="style.css"\s*\/?>/,
    '<style>' + file('site/style.css', 'utf8') + '</style>',
  )
  .replace(/<script type="module" src="main.js"><\/script>/, '')
for (const [path, data] of Object.entries(assets))
  if (html.includes(path)) html = html.replaceAll(path, data)
const license = ['three', 'anton', 'archivo', 'mono']
  .map((n) => file('site/assets/' + n + '-license.txt', 'utf8'))
  .join('\n')
const js =
  'window.BTG=' +
  JSON.stringify(assets) +
  ';' +
  bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
html = html.replace(
  '</body>',
  () => '<script>' + js + '</script><!--' + license.replaceAll('--', '—') + '--></body>',
)
save('Beyond-the-Game.html', html)
