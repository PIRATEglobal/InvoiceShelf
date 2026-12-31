import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  await p.goto(pathToFileURL(resolve(process.argv[2] || 'dist/Studio-v1.html')).href)
  const fields = () => p.locator('aside:last-child label').allInnerTexts()
  console.log('Initial', await fields())
  await p.locator('[data-block=address]').click()
  console.log('Adresse', await fields(), await p.locator('[draggable=true]').count())
  await p.getByText('Erweitert', { exact: true }).click()
  console.log('Erweitert', await fields(), await p.locator('[draggable=true]').count())
  await p.getByLabel('Titel der Rechnung').fill('Honorar')
  await p.getByText('Zurücksetzen', { exact: true }).click()
  console.log('Reset', await p.getByLabel('Titel der Rechnung').inputValue())
  for (const width of [1440, 900, 390]) {
    await p.setViewportSize({ width, height: 860 })
    console.log(
      width,
      await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector('.te-props').getBoundingClientRect().y,
      ]),
    )
  }
} finally {
  await browser.close()
}
