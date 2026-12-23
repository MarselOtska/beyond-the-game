const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  p.on('pageerror', console.error)
  await p.goto('http://127.0.0.1:5173')
  await p.evaluate(() => document.fonts.ready)
  const shot = async (n) =>
    p.screenshot({ path: 'evidence/' + (process.argv[2] || 'v1') + '-' + n + '.jpg', quality: 90 })
  await shot('intro')
  await p.waitForTimeout(1200)
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [1024, 768],
    [390, 844],
    [360, 800],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(210)
    await shot(width)
    await p.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }))
    await p.waitForTimeout(220)
    await shot('manifesto' + width)
    if (width === 1440) {
      await p.click('#printToggle')
      await p.waitForTimeout(170)
      await shot('print')
      await p.click('#printToggle')
    }
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  }
  await p.click('.covers button:nth-of-type(3)')
  await p.waitForTimeout(220)
  await shot('third')
  await b.close()
})()
