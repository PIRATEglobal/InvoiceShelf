import { chromium, webkit } from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const html = await readFile('dist/mail.html', 'utf8')
const expected = await readFile('dist/mail.html.pdf')
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage()
    await page.route(/^https?:/, (route) =>
      route.request().url() === 'https://fixture.test/'
        ? route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><body></body>',
          })
        : route.abort(),
    )
    await page.goto('https://fixture.test/')
    page.on('pageerror', (e) => console.error(e.message.slice(0, 100)))
    await page.setContent('<iframe style="width:820px;height:500px"></iframe>')
    await page.evaluate(() => {
      window.InvoiceShelf = { booting: (fn) => (window.start = fn) }
    })
    await page.addScriptTag({ path: 'runtime/dist/init.js' })
    await page.evaluate(
      async ({ html, bytes }) => {
        const url = '/api/v1/invoices/1/send'
        let request, response
        window.start(null, null, {
          client: {
            interceptors: {
              request: { use: (fn) => (request = fn) },
              response: { use: (fn) => (response = fn) },
            },
            get: async (target, options) => {
              if (
                !html.includes(options.headers['X-Studio-Preview']) ||
                target !== '/api/v1/template-runtime/attachment/1'
              )
                throw Error('wrong receipt')
              return {
                data: new Blob(
                  [Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0))],
                  { type: 'application/pdf' },
                ),
              }
            },
          },
        })
        const config = request({ method: 'get', url: url + '/preview' })
        const result = await response({ config, data: html })
        document.querySelector('iframe').src = URL.createObjectURL(
          new Blob([result.data], { type: 'text/html' }),
        )
        window.verifyReceipt = () => {
          const headers = request({ method: 'post', url, headers: {} }).headers
          return (
            html.includes(headers['X-Studio-Preview']) &&
            !request({ method: 'post', url, headers: {} }).headers[
              'X-Studio-Preview'
            ]
          )
        }
      },
      { html, bytes: expected.toString('base64') },
    )
    const frame = page.frameLocator('iframe')
    const summary = frame.locator('summary')
    await summary.waitFor({ timeout: 8000 })
    assert.equal(
      await frame
        .locator('p')
        .first()
        .evaluate((p) => getComputedStyle(p).textAlign),
      'left',
    )
    assert((await summary.boundingBox()).y < 490)
    await page
      .locator('iframe')
      .screenshot({ path: 'dist/mail-' + engine.name() + '.png' })
    await summary.click()
    assert(await frame.locator('object').isVisible())
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      frame.locator('a[download]').click(),
    ])
    assert.deepEqual(await readFile(await download.path()), expected)
    await page.locator('iframe').evaluate((el) => (el.style.width = '330px'))
    await summary.click()
    assert(
      await frame
        .locator('body')
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    )
    assert(await page.evaluate(() => window.verifyReceipt()))
    console.log(engine.name(), 'mail layout and exact PDF download passed')
  } finally {
    await browser.close()
  }
}
