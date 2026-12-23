const { chromium } = require('playwright'),
  fs = require('fs'),
  assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const root = 'http://127.0.0.1:5173/'
const results = {}
async function audit(p, key) {
  if (!(await p.evaluate(() => !!window.axe)))
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const v = await p.evaluate(async () =>
    (
      await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
    ).violations.map((v) => [v.id, v.nodes.slice(0, 5).map((n) => n.target)]),
  )
  results[key] = v
  console.log(key, JSON.stringify(v))
}
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [360, 800],
      [1024, 768],
      [1920, 1080],
      [320, 640],
      [768, 1024],
      [844, 390],
    ]) {
      const mobile = width <= 390
      const p = await b.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })
      p.setDefaultTimeout(4900)
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (e) => {
        if (e.type() === 'error') errors.push(e.text().slice(0, 180))
      })
      await p.addInitScript(() => {
        window.longTasks = []
        window.timings = []
        new PerformanceObserver((l) =>
          longTasks.push(...l.getEntries().map((e) => Math.round(e.duration))),
        ).observe({ type: 'longtask', buffered: true })
        new PerformanceObserver((l) =>
          timings.push(
            ...l
              .getEntries()
              .filter((e) => e.interactionId)
              .map((e) => e.duration),
          ),
        ).observe({ type: 'event', buffered: true, durationThreshold: 16 })
      })
      const shot = async (n) => {
        await p.waitForTimeout(180)
        await p.screenshot({ path: 'evidence/' + n + '-' + width + '.jpg', quality: 90 })
      }
      const jump = async (id) => {
        await p.evaluate(
          (id) =>
            scrollTo({
              top: document.querySelector(id).getBoundingClientRect().top + scrollY,
              behavior: 'instant',
            }),
          id,
        )
        await p.waitForTimeout(180)
      }
      await p.goto(root)
      if (width === 1440) {
        await p.click('#skipIntro')
        assert(!(await p.isVisible('#tunnel')))
      } else await p.waitForSelector('#tunnel', { state: 'hidden' })
      await p.evaluate(() => document.fonts.ready)
      await shot('home')
      const meta = await p.evaluate(() => ({
        transfer: performance
          .getEntriesByType('resource')
          .reduce(
            (n, r) => n + r.transferSize,
            performance.getEntriesByType('navigation')[0].transferSize,
          ),
        viewport: document.body.scrollWidth,
        heroLoaded: document.querySelector('#cover img').naturalWidth > 0,
      }))
      console.log(width, meta)
      results[width] = { ...meta, errors }
      assert.equal(meta.viewport, width)
      assert(meta.heroLoaded)
      if (width === 1440 || width === 390) {
        await audit(p, 'cover' + width)
        await p.click('#sound')
        assert(await p.isVisible('#volume'))
        await p.locator('#volume input').press('ArrowRight')
        await p.click('#sound')
        for (let i of [1, 2, 0]) {
          await p.locator('.covers button').nth(i).click()
          await p.locator('#cover img').evaluate((i) => i.decode())
          assert.equal(await p.innerText('.count strong'), '0' + (i + 1))
          if (i === 2) await shot('sochi')
        }
        await jump('#manifesto')
        await p.click('#printToggle')
        await shot('print')
        await p.click('#printToggle')
        await jump('#career')
        await shot('first')
        if (!mobile) {
          for (const i of [1, 2, 3, 4, 5, 6, 0]) {
            const a = await p.locator('#steps a').nth(i)
            await a.click()
            await p.waitForFunction(
              (i) => document.querySelectorAll('#steps a')[i].hasAttribute('aria-current'),
              i,
            )
            await p.waitForTimeout(430)
            const article = p.locator('.era').nth(i)
            await article.locator('img').evaluate((i) => i.decode())
            await shot('era' + i)
            await article.locator('button').click()
            assert(await p.isVisible('dialog'))
            await p.keyboard.press('Escape')
          }
          await p.goBack()
          await p.waitForTimeout(550)
          console.log('Back', await p.getAttribute('#steps [aria-current]', 'href'))
        } else {
          await p.tap('#menu')
          await p.tap('.menuLink[href="#milestones"]')
          await p.waitForTimeout(1200)
        }
        await jump('#milestones')
        for (let i = 0; i < 7; i++) {
          await p.locator('#points button').nth(i).click()
          assert.equal(await p.innerText('#which'), '0' + (i + 1) + ' / 07')
        }
        await p.click('#list')
        assert(await p.isVisible('#matchList'))
        await p.locator('#matchList button').nth(5).click()
        await p.click('#list')
        await shot('pitch')
        await p.click('#selected [data-detail]')
        await p.click('[data-phase="2"]')
        await p.waitForTimeout(750)
        await shot('free-kick')
        await p.keyboard.press('Escape')
        await audit(p, 'pitch' + width)
        await jump('#studio')
        await p.waitForSelector('canvas')
        await shot('lens')
        await p.locator('canvas').press('ArrowRight')
        await p.click('[data-mode="model"]')
        await p.waitForSelector('#controls:not([hidden])')
        const canvas = p.locator('canvas'),
          box = await canvas.boundingBox(),
          x = box.x + box.width * 0.5,
          y = box.y + box.height * 0.5
        const a = await canvas.screenshot()
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x + 92, y, { steps: 10 })
        await p.mouse.up()
        assert(!a.equals(await canvas.screenshot()))
        await p.click('#reset')
        await shot('object')
        await p.click('[data-mode="photo"]')
        assert(await p.isVisible('#model img'))
        await jump('#archive')
        for (const name of ['national', 'club', 'first', 'middle', 'now', 'all']) {
          await p.click('[data-filter="' + name + '"]')
          assert((await p.locator('.photo').count()) > 0)
        }
        await p.locator('.photo').first().click()
        await p.keyboard.press('ArrowRight')
        await p
          .locator('figure img')
          .last()
          .evaluate((i) => i.decode())
        await shot('photo')
        await audit(p, 'photo' + width)
        await p.keyboard.press('Escape')
        assert(
          await p
            .locator('.photo')
            .first()
            .evaluate((el) => el === document.activeElement),
        )
        await p.click('#credit')
        await p.keyboard.press('Escape')
        await p.click('#lang')
        await p.click('[data-locale="pt"]')
        await jump('#home')
        await shot('pt')
        assert.equal(await p.getAttribute('html', 'lang'), 'pt')
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width)
        await p.goto(root + '?static#studio')
        await p.waitForTimeout(350)
        assert(!(await p.isVisible('canvas')))
        assert(await p.isVisible('#model img'))
        await p.emulateMedia({ reducedMotion: 'reduce' })
        await p.goto(root + '#madrid')
        await p.waitForTimeout(350)
        assert.equal(await p.locator('#track').evaluate((t) => getComputedStyle(t).display), 'block')
        console.log('passed', width, errors)
      }
      await p.close()
    }
    const p = await b.newPage()
    p.setDefaultTimeout(6000)
    await p.context().setOffline(true)
    p.on('pageerror', (e) => console.log(e.message.slice(0, 180)))
    await p.goto(pathToFileURL(process.cwd() + '/Beyond-the-Game.html').href + '#studio')
    await p.waitForSelector('canvas')
    await p.click('[data-mode="model"]')
    await p.waitForSelector('#controls:not([hidden])')
    await p.click('[data-filter="middle"]')
    await p.locator('.photo').first().click()
    await p.locator('#inside img').evaluate((e) => e.decode())
    await p.keyboard.press('Escape')
    await p.evaluate(() =>
      Promise.all(
        [...document.querySelectorAll('#gallery img')].map((img) => {
          img.loading = 'eager'
          return img.decode()
        }),
      ),
    )
    results.offline = 'Passed, including loaded GLB and decoded filtered photos'
    console.log(results.offline)
  } finally {
    fs.writeFileSync('evidence/results.json', JSON.stringify(results, null, 2))
    await b.close()
  }
})()
