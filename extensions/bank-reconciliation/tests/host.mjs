import {
  chromium,
  webkit,
} from '../../template-editor/node_modules/playwright/index.mjs'
import { execFileSync, spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

assert.ok(
  existsSync('probe-temporary-checkout') &&
    existsSync('public/build/manifest.json'),
)
assert.equal(process.env.DB_DATABASE, resolve('cold.sqlite'))
const probe = createServer().listen(0, '127.0.0.1')
await once(probe, 'listening')
const host = '127.0.0.1:' + probe.address().port
probe.close()
await once(probe, 'close')
const origin = 'http://' + host
const server = spawn(
  'php',
  [
    '-S',
    host,
    resolve(
      'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php',
    ),
  ],
  {
    cwd: resolve('public'),
    env: {
      ...process.env,
      APP_ENV: 'local',
      APP_DEBUG: 'false',
      APP_KEY: 'base64:' + randomBytes(32).toString('base64'),
      APP_URL: origin,
      SANCTUM_STATEFUL_DOMAINS: host,
      SESSION_DRIVER: 'file',
      SESSION_SECURE_COOKIE: 'false',
      MAIL_MAILER: 'array',
      QUEUE_CONNECTION: 'null',
    },
    stdio: ['ignore', 'ignore', 'inherit'],
  },
)
let browser
try {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error('Local server exited')
    if (
      await fetch(origin + '/login', { redirect: 'manual' }).then(
        () => true,
        () => false,
      )
    )
      break
    await wait(100)
  }
  for (const engine of [chromium, webkit]) {
    browser = await engine.launch()
    const page = await browser.newPage()
    page.setDefaultTimeout(12000)
    await page.route(/^https?:/, (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    )
    page.on('pageerror', (err) => console.error(err.message.slice(0, 150)))
    page.on('response', (resp) => {
      if (resp.status() >= 400)
        console.error(resp.status(), new URL(resp.url()).pathname)
    })
    await page.goto(origin + '/login')
    await page
      .locator('#loginForm input[type=email]')
      .fill('demo@invoiceshelf.com')
    await page.locator('#loginForm input[type=password]').fill('demo')
    await page.locator('#loginForm [type=submit]').click()
    await page.waitForURL('**/admin/**')
    await page.waitForFunction(() => localStorage.selectedCompany)
    await page.goto(origin + '/admin/modules/bank-reconciliation')
    const root = page.locator('main.br')
    await page.locator('main.br[aria-busy=false] fieldset').waitFor()
    console.log(
      engine.name(),
      await root.innerText().then((s) => s.slice(0, 180)),
    )
    const name = engine.name() + ' Test'
    if (await root.getByText('+ Konto').count())
      await root.getByText('+ Konto').click()
    await root.getByLabel('Kontoname').fill(name)
    await root.getByText('Konto anlegen').click()
    await root
      .getByLabel('Bankkonto', { exact: true })
      .locator('option:checked')
      .filter({ hasText: name })
      .waitFor({ state: 'attached' })
    await page.locator('main.br[aria-busy=false] fieldset').waitFor()
    await root.locator('input[type=file]').setInputFiles({
      name: 'demo.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        'Datum;Betrag;Währung;Status;Name;ID;Verwendungszweck\n01.12.2026;-12,34;EUR;gebucht;Demo Shop;id1;Test 123',
      ),
    })
    await root
      .getByText('Import bestätigen')
      .click({ timeout: 5000 })
      .catch(async (e) => {
        console.error(await root.innerText())
        throw e
      })
    await root.locator('[data-entry]').first().waitFor()
    await page.reload()
    await root.getByLabel('Bankkonto', { exact: true }).waitFor()
    await root
      .getByLabel('Bankkonto', { exact: true })
      .selectOption({ label: name })
    await root.locator('[data-entry]').first().waitFor()
    await page.locator('main.br[aria-busy=false] fieldset').waitFor()
    const contrasts = await root.evaluate((e) => {
      function lum(rgb) {
        return rgb
          .match(/[0-9.]+/g)
          .slice(0, 3)
          .map(Number)
          .map((n) => n / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
      }
      return [
        'button.primary',
        'td strong',
        'td small',
        'td .open',
        'th',
        'nav button[aria-pressed=true]',
      ].map((sel) => {
        let node = e.querySelector(sel)
        const fg = lum(getComputedStyle(node).color)
        while (
          node &&
          getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)'
        )
          node = node.parentElement
        const bg = lum(
          node ? getComputedStyle(node).backgroundColor : 'rgb(255,255,255)',
        )
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
      })
    })
    console.log(engine.name(), 'contrast', Math.min(...contrasts))
    assert(Math.min(...contrasts) >= 4.5)
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await root.locator('[data-entry]').first().click()
      await root.locator('.decision h2').waitFor()
      await root.locator('iframe[title="Originalbeleg"]').waitFor()
      assert(
        await root
          .locator('dialog')
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      )
      assert(
        await root
          .locator('iframe')
          .evaluate(async (el) =>
            (await (await fetch(el.src)).text()).startsWith('%PDF-'),
          ),
      )
      assert(
        await page.evaluate(
          () =>
            document.activeElement === document.querySelector('.decision h2'),
        ),
      )
      assert(await root.evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
      await page.keyboard.press('Escape')
      await root.locator('dialog').waitFor({ state: 'detached' })
      await page.waitForFunction(() => !!document.activeElement.dataset.entry)
      assert.equal(
        await root.locator('[data-entry]').first().getAttribute('data-entry'),
        await page.evaluate(() => document.activeElement.dataset.entry),
      )
    }
    console.log(
      engine.name(),
      'host session, CSV, reload, keyboard and widths passed',
    )
    if (engine === webkit) {
      await root.locator('input[type=file]').setInputFiles({
        name: 'second.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(
          'Datum;Betrag;Währung;Status;ID\n02.12.2026;9,99;EUR;gebucht;id2',
        ),
      })
      await root.getByText('Import bestätigen').waitFor()
      execFileSync('php', [
        new URL('roles.php', import.meta.url).pathname,
        'revoke',
      ])
      const pending = page.waitForResponse((r) => r.url().endsWith('/import'))
      await root.getByText('Import bestätigen').click()
      assert.equal((await pending).status(), 403)
      console.log('Revoked import denied after preview')
    }
    await browser.close()
  }
} finally {
  await browser?.close()
  server.kill()
}
