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

test('Disclosure group works with keyboard and pointer', { timeout: 30000 }, async t => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())

  for (const width of [320, 1280]) {
    const page = await open(browser, 'disclosure.html', width)
    const questions = page.locator('summary')
    const answers = page.locator('details p')
    assert.ok(await answers.nth(0).isHidden())
    assert.ok(await answers.nth(1).isHidden())
    await page.keyboard.press('Tab')
    assert.ok(await questions.nth(0).evaluate(element => element.matches(':focus-visible')))
    await page.keyboard.press('Enter')
    assert.ok(await answers.nth(0).isVisible())
    await page.keyboard.press('Space')
    assert.ok(await answers.nth(0).isHidden())
    await questions.nth(0).click()
    assert.ok(await answers.nth(0).isVisible())
    await questions.nth(1).click()
    assert.ok(await answers.nth(0).isHidden())
    assert.ok(await answers.nth(1).isVisible())
    await page.close()
  }
})
