const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        isMobile: width < 500,
        hasTouch: width < 500,
      })
      p.setDefaultTimeout(3300)
      p.on('pageerror', (e) => console.log(e.message))
      p.on('console', (e) => {
        if (e.type() === 'error') console.log(e.text().slice(0, 200))
      })
      await p.goto('http://127.0.0.1:5173/#home')
      await p.evaluate(() => document.fonts.ready)
      const shot = async (n) => {
        await p.waitForTimeout(330)
        await p.screenshot({
          path: 'evidence/' + (process.argv[2] || 'full') + '-' + width + '-' + n + '.jpg',
          quality: 90,
        })
      }
      for (const id of ['career', 'manchester', 'madrid', 'milestones', 'studio', 'archive']) {
        await p.evaluate((id) => {
          const el = document.getElementById(id)
          scrollTo({
            top:
              el.classList.contains('era') && innerWidth > 980
                ? document.querySelector('#career').offsetTop + el.offsetLeft
                : el.getBoundingClientRect().top + scrollY - (el.classList.contains('era') ? 72 : 0),
            behavior: 'instant',
          })
        }, id)
        await shot(id)
        if (id === 'milestones') {
          await p.click('#points button:nth-child(4)')
          await p.click('#selected [data-detail]')
          await shot('record')
          await p.keyboard.press('Escape')
        }
      }
      console.log(
        width,
        await p.evaluate(() => [
          document.documentElement.scrollWidth,
          document.querySelector('#track').scrollWidth,
          document.querySelector('#career').offsetHeight,
          document.querySelectorAll('canvas').length,
        ]),
      )
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
