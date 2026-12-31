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
    await page.route(/^https?:/, (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<style>body{font-family:system-ui;margin:0}</style><div id="app"></div>',
      }),
    )
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 120))
    })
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
          file: 'Hosting-Dezember.png',
          mime: 'image/png',
          kind: 'bill',
          cents: 2500,
          currency: 'EUR',
          date: '2026-12-19',
          label: 'Wolke Hosting',
          exact: false,
        },
      ]
      docs.push({
        ...docs[0],
        key: 'bill-3-4',
        number: 'EXP-39',
        label: 'Büro Mitte',
        file: 'Office.png',
      })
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
      const queue = [
        rows[1],
        { ...rows[1], id: 7, payer: 'Büro Mitte', docs: [docs[1]] },
      ]
      const image = async () => {
        if (window.delayImage)
          await new Promise((resolve) => (window.releaseImage = resolve))
        const canvas = document.createElement('canvas')
        canvas.width = 900
        canvas.height = 1120
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = 'white'
        ctx.fillRect(0, 0, 900, 1120)
        ctx.fillStyle = '#19283f'
        ctx.font = 'bold 34px system-ui'
        ctx.fillText('Wolke Hosting', 66, 90)
        ctx.font = '20px system-ui'
        ctx.fillText('MUSTER', 715, 90)
        ctx.font = 'bold 46px system-ui'
        ctx.fillText('Rechnung', 66, 235)
        ctx.font = '24px system-ui'
        ctx.fillText('EXP-38', 66, 289)
        ctx.fillText('19.12.2026', 680, 289)
        ctx.fillStyle = '#eef2fa'
        ctx.fillRect(66, 380, 768, 60)
        ctx.fillStyle = '#19283f'
        ctx.fillText('Leistung', 84, 420)
        ctx.fillText('Betrag', 710, 420)
        ctx.fillText('Server · Dezember 2026', 84, 506)
        ctx.fillText('21,01 €', 710, 506)
        ctx.fillText('Umsatzsteuer 19 %', 84, 574)
        ctx.fillText('3,99 €', 720, 574)
        ctx.fillRect(66, 618, 768, 2)
        ctx.font = 'bold 27px system-ui'
        ctx.fillText('Gesamt', 84, 682)
        ctx.fillText('25,00 €', 697, 682)
        return { data: await new Promise((resolve) => canvas.toBlob(resolve)) }
      }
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
              get: async (url, cfg) =>
                url.includes('/receipts/')
                  ? url.endsWith('bill-3-4')
                    ? { data: new Blob(['<html>'], { type: 'text/html' }) }
                    : image()
                  : window.offline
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
                          reviewCount: queue.length,
                          rows: cfg.params.filter === 'receipts' ? queue : rows,
                          history: [
                            {
                              source: 'csv',
                              created_at: '2026-12-22 12:00:00',
                              added: 5,
                              skipped: 0,
                              id: 1,
                            },
                          ],
                          total:
                            cfg.params.filter === 'receipts' ? queue.length : 5,
                        },
                      },
              post: async (url, payload) => {
                if (url.endsWith('/entries/2') && payload.action === 'link') {
                  if (window.vm.queue) queue.shift()
                  else window.offline = true
                  return { data: { linked: true } }
                }
                if (url.endsWith('/ai') && window.delayAI)
                  await new Promise((resolve) => (window.releaseAI = resolve))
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
    await page.evaluate(() => {
      vm.data.rights.ai = false
      vm.data.aiStatus = 'missing'
    })
    await page.getByText('Belegabgleich ohne KI').click()
    await page.getByText(/fehlt das optionale Modul AiAssistant/).waitFor()
    assert.equal(await page.locator('.ai-setting').count(), 0)
    await page.evaluate(() => {
      vm.data.aiStatus = 'ready'
      vm.data.rights.ai = true
    })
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
    await page.setViewportSize({ width: 1440, height: 940 })
    await page.getByText('Belege prüfen (2)').click()
    await page.locator('.paper img').waitFor()
    await page.locator('.paper img').evaluate((img) => img.decode())
    assert.equal(
      await page.locator('.candidates [aria-pressed=true]').count(),
      1,
    )
    if (engine === chromium)
      await page.screenshot({ path: '../../../../outputs/Belegpruefung.png' })
    await page.getByText('Verknüpfen und weiter').click()
    await page.locator('dialog h2').filter({ hasText: 'Büro Mitte' }).waitFor()
    await page.getByText(/Keine Vorschau verfügbar/).waitFor()
    assert.equal(await page.locator('.paper img').count(), 0)
    await page.keyboard.press('Escape')
    await page.getByText('Alle Umsätze', { exact: true }).click()
    await page.locator('[data-entry="2"]').waitFor()
    await page.evaluate(() => {
      vm.autoAi = false
      document.documentElement.classList.add('dark')
      vm.data.rows[1].reference = 'Abc'.repeat(300)
    })
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 760 })
      await page.locator('[data-entry="2"]').click()
      assert(
        await page.evaluate(
          () =>
            document.activeElement === document.querySelector('.decision h2'),
        ),
      )
      assert.equal(
        await page.locator('.candidates [aria-pressed=true]').count(),
        0,
      )
      await page.locator('.candidates button').first().click()
      await page.locator('.paper img').waitFor()
      assert(
        await page
          .locator('dialog')
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      )
      await page.keyboard.press('Escape')
      assert.equal(
        await page.evaluate(() => document.activeElement.dataset.entry),
        '2',
      )
    }
    await page.evaluate(() => {
      vm.autoAi = true
      vm.ranking = {}
      window.delayAI = true
      window.delayImage = true
    })
    await page.locator('[data-entry="2"]').click()
    await page.waitForFunction(() => window.releaseAI)
    await page.locator('.candidates button').first().click()
    await page.waitForFunction(() => window.releaseImage)
    await page.locator('.candidates button').last().click()
    await page.getByText(/Keine Vorschau verfügbar/).waitFor()
    await page.evaluate(() => {
      window.delayAI = window.delayImage = false
      window.releaseAI()
      window.releaseImage()
    })
    await page.locator('.recommend').waitFor()
    assert.equal(await page.evaluate(() => vm.receipt), 'bill-3-4')
    assert.equal(await page.locator('.paper img').count(), 0)
    await page.keyboard.press('Escape')
    await page.evaluate(() => (vm.autoAi = true))
    await page.locator('[data-entry="2"]').click()
    await page.locator('.recommend').waitFor()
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
