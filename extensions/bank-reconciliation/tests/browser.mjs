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
      r.fulfill({
        contentType: 'text/html',
        body: '<style>body{font-family:system-ui;margin:0}</style><div id="app"></div>',
      }),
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
          exact: true,
        },
      ]
      docs.push({ ...docs[0], key: 'bill-3-4', number: 'EXP-39' })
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
            registerPage: (p) =>
              (window.vm = Vue.createApp(p.component).mount('#app')),
            on: (e, f) => {
              events[e] = f
              return () => {}
            },
            client: {
              get: async () =>
                window.offline
                  ? Promise.reject(Error('offline'))
                  : {
                      data: {
                        companyId: 1,
                        a: 1,
                        accounts: [{ id: 1, name: 'Beispielkonto' }],
                        rights: {
                          import: true,
                          book: true,
                          ai: true,
                          qonto: true,
                        },
                        choices: Array.from({ length: 10000 }, (_, i) => ({
                          id: i + 1,
                          number: 'RE-' + (i + 1),
                          customer: 'Demo',
                          due: 425000,
                        })),
                        counts: { open: 2 },
                        rows,
                        history: [
                          {
                            source: 'csv',
                            created_at: '2026-12-22 12:00:00',
                            added: 5,
                            skipped: 0,
                            id: 1,
                          },
                        ],
                        total: 5,
                      },
                    },
              post: async (url, payload) => {
                if (url.endsWith('/entries/2') && payload.action === 'link') {
                  window.offline = true
                  return { data: { linked: true } }
                }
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
    await page.locator('[data-entry="1"]').click()
    assert.equal(await page.locator('.decision select option').count(), 51)
    await page.getByRole('searchbox').fill('RE-10000')
    assert.equal(await page.locator('.decision select option').count(), 2)
    await page.getByText('Schließen', { exact: true }).click()
    await page.getByText('Qonto abrufen').click()
    await page.locator('input[type=date]').first().fill('2026-12-01')
    await page.locator('input[type=date]').last().fill('2026-12-15')
    await page.getByText('Vorschau laden').click()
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
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 760 })
      await page.setViewportSize({ width: 320, height: 780 })
      await page.evaluate(() => {
        document.documentElement.classList.add('dark')
        vm.data.rows[1].reference = 'Abc'.repeat(300)
      })
      await page.locator('[data-entry="2"]').click()
      assert(
        await page.evaluate(
          () =>
            document.activeElement === document.querySelector('.decision h2'),
        ),
      )
      assert.equal(
        await page
          .locator('.decision select')
          .evaluate((el) => el.selectedIndex),
        0,
      )
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      await page.keyboard.press('Escape')
      assert.equal(
        await page.evaluate(() => document.activeElement.dataset.entry),
        '2',
      )
    }
    await page.locator('[data-entry="2"]').click()
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await page.getByText('KI-Vorschlag anfordern').click()
    await page.getByText(/KI-Vorschlag: EXP-38/).waitFor()
    await page.getByText('Beleg verknüpfen', { exact: true }).click()
    await page
      .getByRole('alert')
      .getByText(/Liste konnte/)
      .or(page.getByRole('alert').filter({ hasText: 'Liste konnte' }))
      .first()
      .waitFor()
    assert.equal(await page.locator('.decision').count(), 0)
    await page.evaluate(() => {
      window.offline = false
      document.documentElement.classList.remove('dark')
    })
    await page.getByText('Neu laden').click()
    await page.getByText('Wolke Hosting').waitFor()
    await page.evaluate(() => {
      vm.data.rows = []
      vm.filter = 'open'
    })
    await page.getByText('Alle anzeigen').click()
    await page.getByText('Wolke Hosting').waitFor()
    await page.evaluate(() => {
      vm.account = null
      vm.data.accounts = []
      vm.data.rights.import = false
    })
    await page.getByText(/Es ist kein Konto/).waitFor()
    await page.evaluate(() => vm.refresh())
    await page.locator('input[type=file]').setInputFiles({
      name: 'demo.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Datum;Betrag\n01.12.2026;12'),
    })
    await page.getByText('Import bestätigen').waitFor()
    await page.evaluate(() => events['company:changing']())
    await page.getByText(/demo.csv/).waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'OK')
  } finally {
    await browser.close()
  }
}
