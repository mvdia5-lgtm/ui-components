const test = require('node:test')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

async function open(browser, file, width) {
  const page = await browser.newPage({
    viewport: { width, height: 800 }
  })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(pathToFileURL(file).href)
  assert.deepEqual(errors, [])
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  return page
}

test('Disclosure works with keyboard and pointer', { timeout: 30000 }, async t => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())

  for (const width of [320, 1280]) {
    const page = await open(browser, 'disclosure.html', width)
    const answer = page.locator('details p')
    assert.ok(await answer.isHidden())
    await page.keyboard.press('Tab')
    assert.ok(await page.locator('summary:focus-visible').isVisible())
    await page.keyboard.press('Enter')
    assert.ok(await answer.isVisible())
    await page.keyboard.press('Space')
    assert.ok(await answer.isHidden())
    await page.locator('summary').click()
    assert.ok(await answer.isVisible())
    await page.close()
  }
})
