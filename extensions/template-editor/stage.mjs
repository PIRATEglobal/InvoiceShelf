// Assemble both host modules into a new directory only. Never copy demo or test assets.
import { mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
const source = fileURLToPath(new URL('.', import.meta.url))
if (!process.argv[2]) throw Error('Provide a fresh output directory')
const target = resolve(process.argv[2])
await mkdir(target)
const entries = {
  TemplateRuntime: ['dist/init.js', 'module.json', 'app', 'resources/guard', 'resources/views'],
  TemplateEditor: [
    'module.json',
    'invoice-v1.schema.json',
    'app/Providers',
    'app/Mcp',
    'app/CompanyProfile.php',
    'app/DesignPackage.php',
    'app/DraftController.php',
    'app/ReleaseController.php',
    'app/PreviewController.php',
    'app/StudioCheck.php',
    'database/migrations',
    'resources/guard',
    'resources/preview.blade.php',
    'resources/english.json',
    'dist/init.js',
  ],
}
const sums = []
async function verify(folder) {
  for (const child of (await readdir(join(target, folder), { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const path = join(folder, child.name)
    if (child.isDirectory()) await verify(path)
    else {
      if (!child.isFile() || !/(\.php|\.json|\/dist\/init\.js)$/.test(path))
        throw Error('Unexpected module file ' + path)
      const data = await readFile(join(target, path))
      if (!data.length) throw Error('Empty file ' + path)
      sums.push(createHash('sha256').update(data).digest('hex') + '  ' + path)
    }
  }
}
for (const [name, files] of Object.entries(entries)) {
  const base = name === 'TemplateEditor' ? source : join(source, 'runtime')
  const manifest = JSON.parse(await readFile(join(base, 'module.json')))
  if (manifest.name !== name || !manifest.compatibility?.module_api) throw Error('Invalid manifest')
  for (const file of files)
    await cp(join(base, file), join(target, 'Modules', name, file), { recursive: true })
}
await cp(
  join(source, 'resources/english.json'),
  join(target, 'Modules/TemplateRuntime/resources/views/english.json'),
)
await verify('Modules')
await writeFile(join(target, 'SHA256SUMS'), sums.join('\n') + '\n')
