import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { schema, unpack, pack } from '../resources/packages.mjs'
assert.deepEqual(schema, JSON.parse(readFileSync('invoice-v1.schema.json')))
const style = { size: 12, gap: 5, align: 'left', show: 'always' }
const defaults = { thanks: 'Standard', payment: 'Standard', note: 'Standard' }
const doc = {
  name: 'private-name',
  note: 'private-text',
  payment: 'private-payment',
  thanks: 'private-thanks',
  layout: 'Pur',
  title: 'Rechnung',
  color: '#101010',
  font: 'Georgia, serif',
  logoX: 0,
  fields: {},
  order: ['address', 'title', 'items'],
  format: Object.fromEntries(
    Object.keys(schema.properties.design.properties.format.properties).map((k) => [k, style]),
  ),
}
const full = pack(doc, defaults, 'full')
assert.deepEqual(unpack(full), doc)
if (process.argv[2]) writeFileSync(process.argv[2], full)
const neutral = pack({ ...doc, company: 'private-company', logo: 'private-logo' }, defaults, 'neutral')
assert.ok(!neutral.includes('private-'))
assert.equal(unpack(neutral).thanks, 'Standard')
for (const mutate of [
  (p) => (p.schema = 2),
  (p) => (p.renderer = 2),
  (p) => (p.document = 'estimate'),
  (p) => (p.published = true),
  (p) => (p.design.iban = 'test'),
  (p) => p.design.order.pop(),
  (p) => p.design.order.push('items'),
  (p) => (p.design.format.items.show = 'normal'),
  (p) => (p.design.color = 'url(example)'),
  (p) => (p.design.font = 'url(example)'),
  (p) => (p.design.format.items.size = 900),
  (p) => (p.design.fields.bic = 1),
  (p) => (p.design.fields.constructor = {}),
  (p) => (p.design.note = 'x'.repeat(301)),
]) {
  const pkg = JSON.parse(full)
  mutate(pkg)
  assert.throws(() => unpack(JSON.stringify(pkg)))
}
assert.throws(() => unpack(' '.repeat(33000) + full))
assert.throws(() => unpack('{'))
console.log('Package schema, round trip, redaction and 16 rejected inputs passed')

import { validAccount } from '../resources/account.mjs'
import { readWorkspace } from '../resources/packages.mjs'
assert.ok(validAccount('de89 3704 0044 0532 0130 00'))
assert.ok(!validAccount('DE88370400440532013000'))
assert.ok(!validAccount('  '))
assert.ok(!validAccount('DE00TEST'))
const state = {
  templates: [
    {
      draft: doc,
      versions: [
        { n: 2, doc },
        { n: 1, doc },
      ],
    },
  ],
  index: 0,
}
assert.equal(readWorkspace(JSON.stringify(state), doc).templates[0].versions.length, 2)
assert.throws(() => readWorkspace('{"templates":[]}', doc))
assert.throws(() => readWorkspace('null', doc))
state.templates[0].versions.reverse()
assert.throws(() => readWorkspace(JSON.stringify(state), doc))
console.log('Account and local history checks passed')

import { drafts } from '../resources/shared.mjs'
globalThis.localStorage = { getItem: () => '42' }
let saved,
  requests = 0
const company = { id: 42, canEditDrafts: true }
const client = {
  async post(path, body) {
    requests++
    saved = { company: 42, draft: path.split('/').at(-2), revision: 1, package: JSON.parse(body) }
    throw Error('Lost acknowledgement')
  },
  async get() {
    return { data: saved }
  },
}
const remote = drafts(client, company)
assert.equal((await remote.append(null, doc, defaults)).id, saved.draft)
assert.equal(requests, 1)
const first = saved.draft
client.get = async () => ({ data: { ...saved, package: {} } })
await assert.rejects(remote.append(null, doc, defaults))
assert.equal(first, saved.draft)
client.get = async () => {
  globalThis.localStorage.getItem = () => '43'
  return { data: saved }
}
await assert.rejects(remote.append(null, doc, defaults), /Company changed/)
console.log('Lost write acknowledgement, mismatched data and stale tenant checks passed')

globalThis.localStorage.getItem = () => '42'
const sample = new Blob(['%PDF-1.7'], { type: 'application/pdf' })
const response = { data: sample, headers: { 'x-studio-company': '42' } }
client.post = async () => response
assert.equal(await remote.preview(doc, defaults, 'standard'), sample)
for (const result of [
  { ...response, headers: { 'x-studio-company': '43' } },
  { ...response, data: new Blob(['%PDF-1.7'], { type: 'text/html' }) },
  { ...response, data: new Blob(['other'], { type: 'application/pdf' }) },
]) {
  client.post = async () => result
  await assert.rejects(remote.preview(doc, defaults, 'standard'), /Invalid preview/)
}
client.post = async () => {
  globalThis.localStorage.getItem = () => '43'
  return response
}
await assert.rejects(remote.preview(doc, defaults, 'standard'), /Company changed/)
console.log('PDF response type, signature, tenant and stale response checks passed')
