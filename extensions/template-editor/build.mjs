import { compile } from '@vue/compiler-dom'
import { build } from 'esbuild'
import { writeFile, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const options = {
  bundle: true,
  minify: true,
  loader: { '.css': 'text' },
  nodePaths: [resolve('node_modules')],
  define: {
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
}
await build({
  ...options,
  plugins: [
    {
      name: 'template',
      setup(b) {
        b.onLoad({ filter: /workspace\.html$/ }, async (a) => ({
          contents: compile(await readFile(a.path, 'utf8'), { mode: 'module', prefixIdentifiers: true }).code,
          loader: 'js',
        }))
      },
    },
  ],
  entryPoints: ['resources/init.js'],
  outfile: 'dist/init.js',
})
// Exercise the real page registration and router in a standalone shell.
// Host network, notification and translation services are deliberately absent.
const shell = await build({
  ...options,
  write: false,
  stdin: {
    contents: `
import {createApp,h} from 'vue'
import {createRouter,createMemoryHistory,RouterView} from 'vue-router'
import {createExtensionApi} from '../../resources/scripts/extensions/runtime.ts'
const router=createRouter({history:createMemoryHistory(),routes:[{name:'admin',path:'/admin',component:RouterView}]})
const api=createExtensionApi(router)
const app=createApp({render:()=>h(RouterView)})
window.InvoiceShelf={booting:fn=>fn(app,router,api)}
window.openProbe=async()=>{
  await router.push('/admin/modules/template-editor')
  const {meta}=router.currentRoute.value
  if (!meta.requiresAuth || meta.extensionModule!=='template-editor') throw Error('Route metadata missing')
  document.querySelector('main').dataset.host=meta.ability
  if(!window.testProfileApi) app.provide('studioCompany',window.studioFixture||{demo:true})
  else {api.client.get=window.testProfileApi;api.client.post=window.testDraftPost;window.testApi=api}
  app.use(router).mount('main')
}
`,
    resolveDir: process.cwd(),
  },
  plugins: [
    {
      name: 'offline',
      setup(b) {
        b.onResolve({ filter: /^@\/scripts\// }, (a) => ({ path: a.path, namespace: 'offline' }))
        b.onLoad({ filter: /.*/, namespace: 'offline' }, () => ({
          contents:
            'export const client={}, useNotificationStore=()=>({}), registerAdditionalMessages=()=>{}',
        }))
      },
    },
  ],
})
const js = [shell.outputFiles[0].text, await readFile('dist/init.js', 'utf8'), 'window.openProbe()']
  .join(';\n')
  .replaceAll('</script', '<\\/script')
await writeFile(
  'dist/Studio.html',
  '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vorlagenstudio · Lokaler Prototyp</title><style>body{margin:0}</style><main></main><script>' +
    js +
    '</script></html>',
)
// Test harness only. The installed frontend is loaded from the Laravel asset route.
await writeFile('dist/probe-shell.js', shell.outputFiles[0].text)
