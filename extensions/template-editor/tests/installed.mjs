// The Playwright transport sends local requests through pipes to the disposable Pest kernel.
// No HTTP listener, application credentials or remote requests.
import { chromium } from 'playwright'
import { createInterface } from 'node:readline'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const input = createInterface({ input: process.stdin })[Symbol.asyncIterator]()
const read = async () => JSON.parse((await input.next()).value)
const { company, url } = await read()
const shell = await readFile('dist/probe-shell.js', 'utf8')
const origin = 'https://studio.invalid'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 940 } })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  let queue = Promise.resolve()
  await page.route('**/*', async (route) => {
    const req = route.request(),
      u = new URL(req.url())
    if (u.origin !== origin) {
      errors.push('Unexpected request')
      return route.abort()
    }
    if (u.pathname === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!DOCTYPE html><html lang="de"><meta charset="UTF-8"><style>body{margin:0}</style><main></main>
   <script>
    localStorage.setItem('selectedCompany','${company}')
    async function request(url,options){
      const response=await fetch(url,{headers:{Accept:'application/json','Content-Type':'application/json',company:localStorage.selectedCompany},...options})
      if(!response.ok)throw {response}
      if(options?.responseType==='blob')return {data:await response.blob(),headers:Object.fromEntries(response.headers)}
      return {data:await response.json()}
    }
    window.testProfileApi=(url,options)=>request(url,options)
    window.testDraftPost=(url,body,options)=>request(url,{method:'POST',body:typeof body==='string'?body:JSON.stringify(body),signal:options.signal,responseType:options.responseType})
   </script><script src="/router.js"></script><script type="module" src="${url}"></script><script type="module">await window.openProbe()</script></html>`,
      })
    }
    if (u.pathname === '/router.js')
      return route.fulfill({ contentType: 'application/javascript', body: shell })
    if (u.pathname === '/favicon.ico') return route.fulfill({ status: 204 })
    queue = queue.then(async () => {
      process.stdout.write(
        JSON.stringify({
          method: req.method(),
          path: u.pathname + u.search,
          company: req.headers().company,
          body: req.postData(),
        }) + '\n',
      )
      const response = await read()
      if (response.status >= 400)
        console.error(
          req.method(),
          u.pathname,
          response.status,
          Buffer.from(response.content, 'base64').toString('utf8').slice(0, 320),
        )
      await route.fulfill({
        status: response.status,
        contentType: response.type,
        headers: { 'x-studio-company': response.company || '' },
        body: Buffer.from(response.content, 'base64'),
      })
    })
    return queue
  })
  await page.goto(origin)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const footer = page.locator('article footer').first()
  await footer.waitFor()
  assert.match(await footer.innerText(), /Acme Inc/)
  assert.match(await footer.innerText(), /Market Street/)
  assert.equal(
    await page
      .locator('article img')
      .first()
      .evaluate(async (el) => {
        await el.decode()
        return el.naturalWidth
      }),
    1,
  )
  assert.doesNotMatch(await footer.innerText(), /Nordlicht|DE00/)
  await click('Vorlagen')
  await click('Edition')
  await click('Vorschau')
  await click('PDF-Muster')
  const download = page.getByText('Muster-PDF herunterladen')
  await download.waitFor()
  assert.match(await download.getAttribute('href'), /^blob:/)
  await click('Schließen')
  await click('Bearbeiten')
  async function save() {
    await click('Speicherort')
    await click('Als Unternehmensentwurf speichern …')
    await page.locator('dialog input').check()
    await click('Im Unternehmen speichern')
  }
  await save()
  await page.getByText('Unternehmensentwurf · Version 1 gespeichert').waitFor()
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await click('Vorlagen')
  await click('Unternehmensentwürfe')
  await click('Edition · Version 1')
  await page.locator('article[data-layout=Edition]').first().waitFor()
  await page.getByLabel('Eigene Akzentfarbe').fill('#325432')
  await save()
  await page.getByText('Unternehmensentwurf · Version 2 gespeichert').waitFor()
  await click('Vorlagen')
  await click('Unternehmensentwürfe')
  await click('Frühere Version öffnen')
  await click('Lokale Kopie öffnen')
  await page.locator('.docname').filter({ hasText: 'Stand 1' }).waitFor()
  assert.equal(await page.getByLabel('Eigene Akzentfarbe').inputValue(), '#763649')
  await click('Vorlagen')
  await click('Unternehmensentwürfe')
  await click('Freigabe prüfen')
  const publish = page.getByRole('button', { name: 'Version veröffentlichen', exact: true })
  assert.equal(await publish.isDisabled(), true)
  await page.getByLabel('Ich gebe genau diese Version').check()
  await publish.click()
  await page.locator('dialog').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  process.stdin.destroy()
}
