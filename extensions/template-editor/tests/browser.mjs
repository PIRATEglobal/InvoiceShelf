import { capture } from './capture.mjs'
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text().slice(0, 100))
  })
  await context.route(/^https?:/, (r) => {
    errors.push(r.request().url())
    return r.abort()
  })
  await page.goto(pathToFileURL(resolve('dist/Studio.html')).href)
  page.setDefaultTimeout(2800)
  const loc = (s) => page.locator(s),
    btn = (name) => page.getByRole('button', { name, exact: true }),
    click = async (n) => btn(n).click()
  const snap = async (n) => page.screenshot({ path: 'dist/' + n + '.png' })
  assert.match(await loc('.notice').innerText(), /Testdaten für Unternehmen/)
  await snap('Studio')
  await click('Vorschau')
  await page.pdf({ path: 'dist/Muster-Druckansicht.pdf', preferCSSPageSize: true, printBackground: true })
  await click('Bearbeiten')
  console.log(
    errors,
    await loc('body')
      .innerText()
      .then((s) => s.slice(0, 180)),
    await loc('svg').count(),
  )
  assert.deepEqual(errors, [])
  assert.equal(await loc('main').getAttribute('data-host'), 'template-editor:view')
  assert.equal(
    await loc('header')
      .getByText(/Einfach|Erweitert|Zurücksetzen/)
      .count(),
    0,
  )
  const block = (k) => loc('[data-block="' + k + '"]').first()
  const order = () => loc('[data-block]').evaluateAll((nodes) => nodes.map((n) => n.dataset.block))
  await loc('.letterhead').first().press('Space')
  assert.match(await loc('.inside').innerText(), /Unternehmensprofil/)
  await loc('footer').first().press('Space')
  assert.match(await loc('.inside').innerText(), /Fußzeile/)
  await block('address').click()
  await snap('Adresse')
  assert.match(await loc('.inside').innerText(), /Kundenprofil/)
  await click('Feldnamen')
  await snap('Feldnamen')
  assert.match(await block('address').innerText(), /Straße/)
  await click('Feldnamen')
  await loc('.letterhead .brand').scrollIntoViewIfNeeded()
  const logo = await loc('.letterhead .brand').boundingBox()
  await page.mouse.move(logo.x + 15, logo.y + 5)
  await page.mouse.down()
  await page.mouse.move(logo.x + 150, logo.y + 5, { steps: 10 })
  await page.mouse.up()
  assert.ok((await loc('.letterhead .brand').boundingBox()).x > logo.x + 100)
  await loc('header button[aria-label^=Rückgängig]').click()
  await block('period').click()
  await block('period').locator('.handle').press('ArrowUp')
  assert.equal((await order())[1], 'period')
  assert.ok(
    await block('period')
      .locator('.handle')
      .evaluate((el) => document.activeElement === el),
  )
  await page.keyboard.press('Control+z')
  assert.equal((await order())[1], 'title')
  await page.keyboard.press('Control+Shift+z')
  assert.equal((await order())[1], 'period')
  await page.keyboard.press('Control+z')

  await block('period').locator('.handle').dragTo(block('title'))
  assert.equal((await order())[1], 'period')
  await loc('header button[aria-label^=Rückgängig]').click()
  assert.equal((await order())[1], 'title')
  await loc('.letterhead .brand').click()
  assert.match(await loc('.inside').innerText(), /Unternehmensprofil/)
  assert.equal(await loc('aside input:not([type])').count(), 0)
  await loc('aside input[type=range]').first().fill('28')
  const logoSize = () => loc('.letterhead .brand').evaluate((el) => getComputedStyle(el).fontSize)
  assert.equal(await logoSize(), '28px')
  await page.reload()
  assert.equal(await logoSize(), '28px')
  await click('Versionen')
  await snap('Versionen')
  await click('Version 1 übernehmen …')
  await click('Abbrechen')
  assert.equal(await logoSize(), '28px')
  await click('Version 1 übernehmen …')
  await click('Entwurf ersetzen')
  assert.equal(await logoSize(), '18px')
  await click('Einfügen')
  await loc('.addcard').filter({ hasText: 'Zahlungshinweis' }).click()
  assert.equal(await loc('[data-block=payment]').count(), 1)
  await page.getByLabel('Wenn-dann-Regel').selectOption('reverse')
  assert.equal(await loc('[data-block=payment]').count(), 0)
  await page.getByLabel('Wenn-dann-Regel').selectOption('always')
  await click('Aus Vorlage entfernen')
  await page.getByLabel('Testfall').selectOption('reverse')
  assert.match(await block('items').innerText(), /Reverse Charge/)
  for (const value of ['single', 'none', 'long', '30', '100']) {
    await page.getByLabel('Testfall').selectOption(value)
    if (value === 'none') assert.equal(await loc('[data-block=period]').count(), 0)
    if (Number(value)) {
      assert.equal(await loc('tbody tr').count(), Number(value))
      assert.deepEqual(
        (await loc('tbody tr td:first-child').allInnerTexts()).map((s) => parseInt(s, 10)),
        Array.from({ length: Number(value) }, (_, i) => i + 1),
      )
      assert.equal(await loc('article:has(table)').last().locator('.totals').count(), 1)
    }
    assert.equal(
      await loc('article').evaluateAll((ns) => ns.every((n) => n.scrollHeight <= n.clientHeight + 1)),
      true,
    )
  }
  await click('Vorschau')
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 100)
  assert.equal(await loc('.totals').count(), 1)
  assert.equal(
    await loc('article').evaluateAll((ns) => ns.every((n) => n.scrollHeight <= n.clientHeight + 1)),
    true,
  )
  assert.equal(await loc('article').last().locator('.totals').count(), 1)
  const pdf = await page.pdf({
    path: 'dist/100-Positionen.pdf',
    preferCSSPageSize: true,
    printBackground: true,
  })
  const printed = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length
  console.log({ printed, pages: await loc('article').count() })
  assert.equal(printed, await loc('article').count())
  console.log(
    '100 lines',
    await loc('article').count(),
    await loc('article').evaluateAll((ns) => ns.map((n) => [n.scrollHeight, n.clientHeight])),
  )
  assert.equal(await loc('tbody tr').count(), 100)
  await click('Bearbeiten')
  await page.getByLabel('Testfall').selectOption('standard')
  await click('Vorschau')
  await click('Bearbeiten')
  await click('Prüfen')
  await snap('Pruefen')
  assert.equal(await btn('Lokale Version sichern').isEnabled(), false)
  await loc('dialog input').check()
  await click('Lokale Version sichern')
  await page.reload()
  await click('Versionen')
  assert.match(await loc('dialog select option').first().textContent(), /Version 2/)
  await click('Schließen')
  await click('Prüfen')
  await loc('dialog input').check()
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }
  })
  await click('Lokale Version sichern')
  await page.getByRole('alert').filter({ hasText: 'Speichern fehlgeschlagen' }).first().waitFor()
  assert.match(await loc('dialog').innerText(), /Version 3 lokal sichern/)
  await page.reload()
  await click('Vorlagen')
  await snap('Vorlagen')
  await click('Neue Vorlage')
  await click('Aktuelle kopieren')
  await click('Design')
  await page.getByLabel('Eigene Akzentfarbe').fill('#eeeeee')
  await click('Prüfen')
  assert.match(await loc('dialog').innerText(), /Geringer Kontrast/)
  await click('Schließen')
  await loc('header button[aria-label^=Rückgängig]').click()
  await block('title').click()
  assert.equal(await loc('aside input:not([type])').count(), 0)
  await click('Einfügen')
  await page.getByLabel('Bestellnummer', { exact: true }).check()
  assert.match(await block('address').innerText(), /PO-42/)
  await loc('.addcard').filter({ hasText: 'Betreff' }).click()
  assert.equal(await loc('[data-block=subject]').count(), 1)
  await page.getByLabel('Testfall').selectOption('missing')
  await click('Vorschau')
  assert.ok(await btn('Browserdruck').isDisabled())
  await click('Bearbeiten')
  await loc('header .primary').click()
  assert.match(await loc('dialog').innerText(), /Testfall ohne IBAN/)
  await loc('dialog input').check()
  await click('Lokale Version sichern')
  await loc('dialog').waitFor({ state: 'hidden' })
  await page.getByLabel('Testfall').selectOption('standard')
  const beforeCompare = await page.evaluate(() => JSON.stringify(localStorage))
  await click('Vorlagen')
  await click('Designs vergleichen')
  for (const layout of ['Klar', 'Edition', 'Pur']) {
    await page.getByLabel('Design vergleichen').selectOption(layout)
    assert.equal(await loc('article').first().getAttribute('data-layout'), layout)
  }
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), beforeCompare)
  for (const name of ['Pur', 'Klar', 'Edition']) {
    await click('Vorlagen')
    assert.equal(await loc('.preset').count(), 3)
    await click(name)
    await click('Vorlagen')
    await click('Import und Export')
    const exported = page.waitForEvent('download')
    await click('Neutral exportieren')
    await (await exported).saveAs('dist/' + name + '.preset.json')
    await click('Schließen')
    assert.match(await block('thanks').innerText(), /Ihr Vertrauen/)
    assert.equal((await loc('.brand').first().textContent()).trim(), 'NORD')
    await click('Vorschau')
    assert.equal(await loc('article').count(), 1)
    assert.match(await loc('footer').innerText(), /IBAN DE00/)
    assert.ok(await btn('Browserdruck').isEnabled())
    await capture(page, name)
    await page.pdf({ path: 'dist/' + name + '.pdf', preferCSSPageSize: true, printBackground: true })
    await click('Bearbeiten')
    for (const scenario of ['long', 'reverse', '30', '100']) {
      await page.getByLabel('Testfall').selectOption(scenario)
      await click('Vorschau')
      const pages = await loc('article').count()
      console.log(name, scenario, pages)
      if (!Number(scenario)) assert.equal(pages, 1)
      else {
        assert.equal(await loc('tbody tr').count(), Number(scenario))
        assert.ok((await loc('article').last().locator('tbody tr').count()) >= 3)
        assert.match(await loc('footer').last().innerText(), /RE-001/)
      }
      assert.equal(await loc('article').last().locator('.totals').count(), 1)
      assert.equal(
        await loc('article')
          .getByText(/14\.01\.2027/)
          .count(),
        1,
      )
      assert.ok(
        await loc('article').evaluateAll((ns) =>
          ns.every((n) => n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1),
        ),
      )
      await capture(page, name + '-' + scenario)
      await page.pdf({
        path: 'dist/' + name + '-' + scenario + '.pdf',
        preferCSSPageSize: true,
        printBackground: true,
      })
      await click('Bearbeiten')
    }
    await page.getByLabel('Testfall').selectOption('standard')
  }
  await page.getByLabel('Testfall').selectOption('reverse')
  assert.equal(await loc('article').count(), 1)
  await click('Vorschau')
  await page.pdf({ path: 'dist/Reverse-Charge.pdf', preferCSSPageSize: true, printBackground: true })
  await click('Bearbeiten')
  assert.match(await loc('article').first().innerText(), /EE XXX/)
  assert.match(await loc('footer').first().innerText(), /DE XXX/)
  assert.doesNotMatch(await block('items').innerText(), /0 %/)
  await page.getByLabel('Testfall').selectOption('standard')
  await click('Vorlagen')
  await click('Import und Export')
  const download = page.waitForEvent('download')
  await click('Neutral exportieren')
  const file = await (await download).path()
  await page
    .getByLabel('Vorlagendatei')
    .setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await page.getByText(/Import abgelehnt/).waitFor()
  await page.getByLabel('Vorlagendatei').setInputFiles(file)
  await page.getByText('Als eigenen Entwurf importiert').waitFor()
  assert.match(await loc('.docname').innerText(), /Edition · Import/)
  for (const width of [900, 390]) {
    await page.setViewportSize({ width, height: 860 })
    await block('address').click()
    await snap('Width' + width)
    console.log(
      'width',
      width,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector('.inside').getBoundingClientRect().y,
      ]),
    )
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const workspaceKey = 'template-editor:local-design-demo:v4'
  await page.setViewportSize({ width: 1440, height: 1000 })
  const peer = await page.context().newPage()
  try {
    await peer.goto(page.url())
    await peer.getByLabel('Eigene Akzentfarbe').fill('#164365')
    await page.getByText('Speicherkonflikt', { exact: true }).waitFor()
    await click('Design')
    await page.getByLabel('Eigene Akzentfarbe').fill('#771122')
    assert.ok((await page.evaluate((key) => localStorage.getItem(key), workspaceKey)).includes('#164365'))
  } finally {
    await peer.close()
  }
  await page.evaluate((key) => localStorage.setItem(key, '{"templates":[]}'), workspaceKey)
  await page.reload()
  await page.getByText('Speicherstand unlesbar', { exact: true }).waitFor()
  await page.getByLabel('Eigene Akzentfarbe').fill('#154365')
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), workspaceKey), '{"templates":[]}')
  await page.addInitScript(() => {
    localStorage.setItem('selectedCompany', '1')
    window.posts = 0
    window.testDraftPost = async (url, body) => {
      const [, draft, expected] = url.match(/drafts\/1\/([a-f0-9-]+)\/(\d+)$/)
      window.posts++
      if (expected !== '0') throw { response: { status: 409 } }
      window.companyDoc = { company: 1, draft, revision: 1, package: JSON.parse(body) }
      return { data: window.companyDoc }
    }
    window.testProfileApi = async (url) => {
      if (url.endsWith('/drafts/1'))
        return {
          data: {
            company: 1,
            drafts: [
              {
                draft_id: window.companyDoc.draft,
                revision: window.newHead || 1,
                name: window.companyDoc.package.design.name,
              },
            ],
          },
        }
      if (url.includes('/drafts/')) return { data: window.companyDoc }

      const id = Number(url.split('/').pop())
      if (id === 6) return { data: { userId: 8, id, name: '   ' } }
      if (id === 7)
        return {
          data: {
            userId: 8,
            id,
            name: 'Musterbüro für nachhaltige Stadtentwicklung und internationale Architekturplanung GmbH & Co. KG',
            street: 'An der ehemaligen Universitätsbibliothek 154 · Gebäude C, 4. Obergeschoss',
            city: '12345 Musterstadt',
            country: 'Deutschland',
            vat: 'DE XXX XXX XXX',
            iban: 'DE36000000000000000000',
          },
        }
      if (id === 8)
        return { data: { userId: 8, id, name: 'Teilprofil GmbH', street: 'Allee 2', accountAccess: false } }
      if (id === 9) throw Error('offline')
      if (id === 3) await new Promise((resolve) => setTimeout(resolve, 150))
      return {
        data: {
          userId: 8,
          draftsAvailable: true,
          canEditDrafts: id === 1,
          id: id === 4 ? 1 : id,
          name: 'Testfirma ' + id,
          street: 'Testweg ' + id,
          city: 'Berlin',
          vat: 'TEST-VAT-' + id,
          iban: id === 1 ? 'DE89370400440532013000' : id === 5 ? 'DE00TEST' : null,
          logo:
            id === 1
              ? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
              : null,
        },
      }
    }
    window.switchTestCompany = (id) => {
      window.testApi.emit('company:changing', { companyId: id })
      localStorage.setItem('selectedCompany', String(id))
      window.testApi.emit('company:changed', { companyId: id })
    }
  })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.reload()
  await loc('.letterhead img')
    .first()
    .evaluate(async (el) => await el.decode())
  assert.match(await loc('footer').first().innerText(), /DE893704/)
  await click('Vorlagen')
  await click('Edition')
  await click('Speicherort')
  await click('Als Unternehmensentwurf speichern …')
  assert.ok(await btn('Im Unternehmen speichern').isDisabled())
  assert.equal(await page.evaluate(() => window.posts), 0)
  await loc('dialog input').check()
  await click('Im Unternehmen speichern')
  await page.getByText('Unternehmensentwurf · Version 1 gespeichert').waitFor()
  assert.equal(await page.evaluate(() => window.posts), 1)
  assert.doesNotMatch(
    await page.evaluate(() => JSON.stringify(window.companyDoc)),
    /Testfirma|DE893704|TEST-VAT|base64/,
  )
  await click('Vorlagen')
  await click('Unternehmensentwürfe')
  await click('Edition · Version 1')
  await click('Speicherort')
  await click('Als Unternehmensentwurf speichern …')
  await loc('dialog input').check()
  await click('Im Unternehmen speichern')
  await page.getByText(/Neuere Version vorhanden/).waitFor()
  await page.evaluate(() => (window.newHead = 2))
  await click('Unternehmensentwürfe')
  await click('Frühere Version öffnen')
  await click('Lokale Kopie öffnen')
  assert.match(await loc('.docname').innerText(), /Stand 1/)
  await click('Speicherort')
  await click('Als Unternehmensentwurf speichern …')
  assert.match(await loc('dialog').innerText(), /neuer Unternehmensentwurf/)
  assert.equal(await page.evaluate(() => window.posts), 2)
  await click('Schließen')
  await page.evaluate(() => {
    window.switchTestCompany(3)
    window.switchTestCompany(2)
  })
  await page.waitForTimeout(240)
  assert.equal((await loc('.letterhead .brand').first().innerText()).trim(), 'Testfirma 2')
  assert.doesNotMatch(await loc('article').first().innerText(), /NORD|DE893704|Nordlicht|Testfirma 1/)
  assert.equal((await loc('.docname').innerText()).trim(), 'Pur')
  await click('Vorschau')
  assert.ok(await btn('Browserdruck').isDisabled())
  await page.evaluate(() => window.switchTestCompany(1))
  await loc('article[data-layout=Edition]').first().waitFor()
  await page.evaluate(() => window.switchTestCompany(5))
  await loc('header .primary').click()
  assert.match(await loc('dialog').innerText(), /Ungültige IBAN/)
  await click('Schließen')
  await page.evaluate(() => window.switchTestCompany(6))
  await page.getByText(/Keine Unternehmensdaten hinterlegt/).waitFor()
  assert.match(await loc('footer').innerText(), /Nordlicht Studio/)
  await snap('Leeres-Profil')
  await page.evaluate(() => window.switchTestCompany(8))
  assert.match(await loc('.notice').innerText(), /unvollständig/)
  assert.match(await loc('footer').innerText(), /Teilprofil GmbH/)
  assert.doesNotMatch(await loc('footer').innerText(), /Nordlicht|DE00|DE893|Musterbank/)
  await page.evaluate(() => window.switchTestCompany(7))
  for (const name of ['Pur', 'Klar', 'Edition']) {
    await click('Vorlagen')
    await loc('dialog').getByRole('button', { name, exact: true }).click()
    await click('Vorschau')
    assert.match(await loc('.notice').innerText(), /Eigenes Unternehmensprofil/)
    assert.equal(await loc('article').count(), 1)
    assert.match(await loc('footer').innerText(), /Universitätsbibliothek/)
    assert.ok(await btn('Browserdruck').isEnabled(), name + ' standard')
    await page.pdf({
      path: 'dist/Firmentest-' + name + '.pdf',
      preferCSSPageSize: true,
      printBackground: true,
    })
    await click('Bearbeiten')
    await page.getByLabel('Testfall').selectOption('100')
    await click('Vorschau')
    assert.equal(await loc('tbody tr').count(), 100)
    assert.ok(await btn('Browserdruck').isEnabled(), name + ' 100')
    assert.ok(
      await loc('article').evaluateAll((ns) =>
        ns.every((n) => n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1),
      ),
    )
    await click('Bearbeiten')
    await page.getByLabel('Testfall').selectOption('standard')
  }
  await page.evaluate(() => window.switchTestCompany(9))
  await page.getByText(/Unternehmensprofil nicht verfügbar/).waitFor()
  assert.equal(await loc('article').count(), 0)
  await page.evaluate(() => window.switchTestCompany(4))
  await page.getByText(/Unternehmensprofil nicht verfügbar/).waitFor()
  assert.equal(await loc('article').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Passed')
} finally {
  await browser.close()
}
