import { chromium, webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const engine = process.argv[2] || 'chromium'
assert.ok(['chromium', 'webkit'].includes(engine))
const browser = await (engine === 'webkit' ? webkit : chromium).launch()
try {
  for (const width of [1440, 390, 320]) {
    const p = await browser.newPage({ viewport: { width, height: width === 1440 ? 960 : 740 } })
    p.setDefaultTimeout(1300)
    await p.route(/^https?:/, (r) => r.abort())
    await p.goto(pathToFileURL('dist/Studio.html').href)
    await p.locator('.notice').waitFor()
    const inspect = async (name) => {
      const result = await p.evaluate(() => {
        const a = document.activeElement,
          d = document.querySelector('dialog[open]') || document.body
        return [
          a.tagName,
          a.getAttribute('aria-label'),
          !!a.closest('dialog'),
          d.scrollWidth - d.clientWidth,
          [...d.querySelectorAll('button')]
            .filter((e) => e.offsetWidth && Math.min(e.offsetHeight, e.offsetWidth) < 24)
            .map((x) => x.title || x.innerText)
            .slice(0, 4),
          [...d.querySelectorAll('header button')]
            .filter((e) => e.offsetWidth && e.getBoundingClientRect().right > innerWidth)
            .map((e) => e.innerText),
        ]
      })
      assert.deepEqual(result.slice(3), [0, [], []], width + ' ' + name)
      if (!['start', 'escape'].includes(name)) assert.deepEqual([result[0], result[2]], ['H2', true])
      if (name === 'escape')
        assert.ok(await p.locator('header .home').evaluate((el) => el === document.activeElement))
      console.log(width, name, 'OK')
    }
    await inspect('start')
    for (const name of ['Vorlagen', 'Import und Export']) {
      await p.getByRole('button', { name, exact: true }).click()
      await inspect(name)
    }
    await p.keyboard.press('Escape')
    await inspect('escape')
    await p.locator('header .primary').click()
    await inspect('review')
    await p.close()
  }
} finally {
  await browser.close()
}
