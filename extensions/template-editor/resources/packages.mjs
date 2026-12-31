// The same closed schema drives validation and the published JSON contract.
const enumeration = (...values) => ({ enum: values })
const integer = (minimum, maximum) => ({ type: 'integer', minimum, maximum })
const string = (maxLength) => ({ type: 'string', maxLength })
const object = (properties, required = Object.keys(properties)) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})
const blocks = ['address', 'title', 'items', 'period', 'subject', 'thanks', 'payment', 'note']
const mandatory = ['address', 'title', 'items']
const fields = ['customer', 'project', 'reference', 'bank', 'bic', 'tax', 'register', 'contact']
const style = (id) =>
  object({
    size: integer(10, { logo: 36, title: 44, items: 15 }[id] || 19),
    gap: integer(0, 60),
    align: enumeration('left', 'right', 'center'),
    show:
      mandatory.includes(id) || ['footer', 'logo'].includes(id)
        ? enumeration('always')
        : enumeration('always', 'normal', 'reverse'),
  })
const design = object({
  name: { ...string(36), pattern: '\\S' },
  title: enumeration('Rechnung'),
  layout: enumeration('Pur', 'Klar', 'Edition', 'Kontur', 'Nordlicht'),
  color: { ...string(7), pattern: '^#[0-9a-fA-F]{6}$' },
  font: enumeration('Inter, Arial, sans-serif', 'Georgia, serif', 'Verdana, sans-serif'),
  logoX: integer(0, 100),
  note: string(300),
  payment: string(300),
  thanks: string(300),
  fields: object(Object.fromEntries(fields.map((k) => [k, { type: 'boolean' }])), []),
  order: {
    type: 'array',
    items: enumeration(...blocks),
    uniqueItems: true,
    maxItems: blocks.length,
    allOf: mandatory.map((id) => ({ contains: { const: id } })),
  },
  format: object(Object.fromEntries([...blocks, 'logo', 'footer'].map((k) => [k, style(k)]))),
})
// Optional additive property. Existing packages keep German typography and texts.
design.properties.language = enumeration('de', 'en', 'company')
export const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  ...object({
    schema: { const: 1 },
    renderer: { const: 1 },
    document: { const: 'invoice' },
    mode: enumeration('neutral', 'full'),
    design,
  }),
}
function check(rule, x) {
  if (rule.enum) return rule.enum.includes(x)
  if ('const' in rule) return x === rule.const
  switch (rule.type) {
    case 'string':
      return (
        typeof x === 'string' &&
        [...x].length <= rule.maxLength &&
        (!rule.pattern || new RegExp(rule.pattern).test(x))
      )
    case 'integer':
      return Number.isInteger(x) && x >= rule.minimum && x <= rule.maximum
    case 'boolean':
      return typeof x === 'boolean'
    case 'object':
      return (
        x !== null &&
        typeof x === 'object' &&
        !Array.isArray(x) &&
        rule.required.every((k) => Object.hasOwn(x, k)) &&
        Object.keys(x).every((k) => Object.hasOwn(rule.properties, k) && check(rule.properties[k], x[k]))
      )
    case 'array':
      return (
        Array.isArray(x) &&
        x.length <= rule.maxItems &&
        new Set(x).size === x.length &&
        x.every((k) => check(rule.items, k)) &&
        rule.allOf.every((r) => x.includes(r.contains.const))
      )
    default:
      return false
  }
}
export function unpack(raw) {
  if (typeof raw !== 'string' || new TextEncoder().encode(raw).length > 32768) throw Error('Size')
  const pkg = JSON.parse(raw)
  if (!check(schema, pkg)) throw Error('Invalid template')
  return pkg.design
}
export function pack(doc, defaults, mode) {
  const design = Object.fromEntries(Object.keys(schema.properties.design.properties).map((k) => [k, doc[k]]))
  if (mode === 'neutral') {
    for (const key of ['note', 'thanks', 'payment']) design[key] = defaults[key]
    design.name = design.layout
  }
  const raw = JSON.stringify({ schema: 1, renderer: 1, document: 'invoice', mode, design }, null, 2)
  unpack(raw)
  return raw
}

// A local draft may have a temporarily blank name, unlike a portable package.
export function readWorkspace(raw, defaults) {
  const state = JSON.parse(raw)
  if (!Array.isArray(state?.templates) || !Number.isInteger(state.index) || !state.templates[state.index])
    throw Error('Workspace')
  for (const t of state.templates) {
    if (!Array.isArray(t.versions) || !t.versions.length) throw Error('History')
    let previous = Infinity
    for (const v of t.versions) {
      if (!Number.isSafeInteger(v.n) || v.n < 1 || v.n >= previous) throw Error('Revision')
      previous = v.n
    }
    for (const doc of [t.draft, ...t.versions.map((v) => v.doc)]) {
      doc.fields ??= { ...defaults.fields }
      doc.layout ??= 'Nordlicht'
      doc.format.subject ??= { ...defaults.format.subject }
      if (typeof doc.title !== 'string' || typeof doc.name !== 'string') throw Error('Document')
      if (doc.title !== 'Rechnung') {
        doc.legacyTitle = doc.title
        doc.title = 'Rechnung'
      }
      const probe = { ...doc, name: 'Entwurf' }
      for (const k of ['symbol', 'logo', 'legacyTitle']) delete probe[k]
      if (!check(design, probe)) throw Error('Design')
    }
  }
  return state
}
