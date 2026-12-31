import {
  chromium,
  webkit,
} from '../../template-editor/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({
      viewport: { width: 1180, height: 740 },
    })
    page.setDefaultTimeout(4000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/*', (r) =>
      r.fulfill({ contentType: 'text/html', body: '<div id="app"></div>' }),
    )
    await page.goto('https://fixture.test')
    await page.addScriptTag({
      path: '../template-editor/node_modules/vue/dist/vue.global.prod.js',
    })
    await page.evaluate(() => {
      localStorage.setItem('selectedCompany', '1')
      const docs = [
        {
          key: 'expense-1-2',
          number: 'EXP-38',
          file: 'hosting.pdf',
          date: '2026-12-19',
          label: 'Hosting',
        },
      ]
      const rows = [
        [
          'Nordlicht Studio',
          'Projekt Nord · RE-108',
          425000,
          'open',
          'Nummer und Betrag passen',
        ],
        ['Wolke Hosting', 'Server Dezember', -2500, 'open', 'Beleg prüfen'],
        ['Bürobedarf West', 'Material · EXP-37', -8650, 'linked'],
        ['Atelier Mitte', 'RE-107', 142800, 'booked'],
        ['Bahnfahrt', 'Kartenzahlung', -4900, 'held', 'Nicht gebucht'],
      ].map(([payer, reference, cents, state, why], i) => ({
        id: i + 1,
        day: '2026-12-' + (22 - i),
        payer,
        reference,
        cents,
        currency: 'EUR',
        state,
        why,
        docs,
        batch: 1,
        line: i + 2,
      }))
      window.__invoiceshelf_vue = Vue
      window.events = {}
      window.InvoiceShelf = {
        booting: (cb) =>
          cb(null, null, {
            registerPage: (p) => Vue.createApp(p.component).mount('#app'),
            on: (e, f) => {
              events[e] = f
              return () => {}
            },
            client: {
              get: async () => ({
                data: {
                  companyId: 1,
                  a: 1,
                  accounts: [{ id: 1, name: 'Beispielkonto' }],
                  rights: { import: true, book: true, ai: true, qonto: true },
                  choices: [],
                  counts: { open: 2 },
                  rows,
                  history: [],
                  total: 5,
                },
              }),
              post: async (url, payload) => {
                if (url.endsWith('/ai'))
                  return { data: { suggestion: docs[0].key } }
                if (url.endsWith('/preview'))
                  return {
                    data: {
                      profile: {
                        ending: payload.camt ? '9876' : null,
                        delimiter: 'semicolon',
                        map: { date: 0, amount: 1 },
                      },
                      errors: [],
                      added: 1,
                      rows: payload.qonto
                        ? [
                            {
                              line: 1,
                              day: '2026-12-10',
                              cents: 100,
                              currency: 'EUR',
                              why: 'Prüfen',
                            },
                          ]
                        : [],
                    },
                  }
                throw Error('Unexpected request')
              },
            },
          }),
      }
    })
    await page.addScriptTag({ path: 'dist/init.js' })
    await page.getByText('Wolke Hosting').waitFor()
    if (engine === chromium)
      await page.screenshot({
        path: '../../../../outputs/Banking.png',
        fullPage: true,
      })
    await page.locator('input[type=date]').first().fill('2026-12-01')
    await page.locator('input[type=date]').last().fill('2026-12-15')
    await page.getByText('Qonto abrufen').click()
    await page.getByText('Qonto · 01.12.2026 – 15.12.2026').waitFor()
    await page.getByText('Abbrechen').click()
    await page.locator('input[type=file]').setInputFiles({
      name: 'gls.xml',
      mimeType: 'application/xml',
      buffer: Buffer.from('<Document/>'),
    })
    await page.getByText(/IBAN endet auf 9876/).waitFor()
    await page.getByText('Abbrechen').click()
    await page.setViewportSize({ width: 375, height: 812 })
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= 375),
    )
    await page.getByText('Details', { exact: true }).nth(1).click()
    await page.getByText('KI-Vorschlag anfordern').click()
    await page.getByText(/KI-Vorschlag: EXP-38/).waitFor()
    await page.locator('input[type=file]').setInputFiles({
      name: 'demo.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Datum;Betrag\n01.12.2026;12'),
    })
    await page.getByText('Import bestätigen').waitFor()
    await page.evaluate(() => events['company:changing']())
    await page.getByText('demo.csv').waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'OK')
  } finally {
    await browser.close()
  }
}
