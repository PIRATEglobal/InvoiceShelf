import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

assert.ok(existsSync('probe-temporary-checkout') && existsSync('public/build/manifest.json'))
assert.equal(process.env.DB_DATABASE, resolve('cold.sqlite'))
const probe = createServer().listen(0, '127.0.0.1')
await once(probe, 'listening')
const host = '127.0.0.1:' + probe.address().port
probe.close()
await once(probe, 'close')
const origin = 'http://' + host
const server = spawn(
  'php',
  ['-S', host, resolve('vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')],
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
  browser = await chromium.launch()
  const page = await browser.newPage()
  page.setDefaultTimeout(12000)
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  )
  page.on('pageerror', (err) => console.error(err.message.slice(0, 150)))
  page.on('response', (resp) => {
    if (resp.status() >= 400) console.error(resp.status(), new URL(resp.url()).pathname)
  })
  await page.goto(origin + '/login')
  await page.locator('#loginForm input[type=email]').fill('demo@invoiceshelf.com')
  await page.locator('#loginForm input[type=password]').fill('demo')
  await page.locator('#loginForm [type=submit]').click()
  await page.waitForURL('**/admin/**')
  await page.waitForFunction(() => localStorage.selectedCompany)
  await page.goto(origin + '/admin/modules/template-editor')
  await page.getByRole('button', { name: 'Speicherort', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Speicherort', exact: true }).click()
  await page.getByRole('button', { name: 'Als Unternehmensentwurf speichern …', exact: true }).click()
  await page.locator('dialog input[type=checkbox]').check()
  const pending = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url().includes('/template-editor/drafts/'),
  )
  await page.getByRole('button', { name: 'Im Unternehmen speichern', exact: true }).click()
  const response = await pending
  assert.equal(response.status(), 201)
  const headers = await response.request().allHeaders()
  assert.ok(headers['x-xsrf-token'] || headers['x-csrf-token'])
  // The host accepts same-origin Fetch Metadata. Omit both trusted metadata
  // and the CSRF token while retaining the authenticated browser session.
  const rejected = await page.request.post(response.url(), {
    headers: {
      Accept: 'application/json',
      company: headers.company,
      Referer: origin + '/admin/modules/template-editor',
    },
    data: {},
  })
  assert.equal(rejected.status(), 419)
  console.log('Host login, real admin route, session write and missing-CSRF rejection passed')
} finally {
  await browser?.close()
  server.kill()
}
