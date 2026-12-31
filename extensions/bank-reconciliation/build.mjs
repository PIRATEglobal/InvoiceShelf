import { readFile, writeFile } from 'node:fs/promises'
import { compile } from '../template-editor/node_modules/@vue/compiler-dom/index.js'
const read = (file) => readFile('resources/' + file, 'utf8')
const { code } = compile(await read('page.html'), {
  mode: 'function',
  prefixIdentifiers: true,
})
await writeFile(
  'dist/init.js',
  `(() => {
const Vue = window.__invoiceshelf_vue
const css = ${JSON.stringify(await read('page.css'))}
const renderPage = (()=>{ ${code} })()
${await read('page.js')}
})()\n`,
)
