import { pack, unpack } from './packages.mjs'

const validId = (id) => typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
export function drafts(client, company, signal) {
  const ids = new WeakMap()
  const root = '/api/v1/template-editor/drafts/' + company.id
  const check = () => {
    if (signal?.aborted || String(company.id) !== localStorage.getItem('selectedCompany'))
      throw Error('Company changed')
  }
  async function request(method, path, body, base = root) {
    check()
    const { data } = await (method === 'get'
      ? client.get(base + path, { signal, timeout: 15000 })
      : client.post(base + path, body, {
          signal,
          timeout: 15000,
          headers: { 'Content-Type': 'application/json' },
        }))
    check()
    if (data.company !== company.id) throw Error('Wrong company')
    return data
  }
  return {
    async release(action, item, grant, target) {
      if (!validId(item.draft_id) || !Number.isSafeInteger(item.revision)) throw Error()
      const base = '/api/v1/template-editor/releases/' + company.id
      const version = '/' + item.draft_id + '/' + item.revision
      if (action === 'targets') return request('get', '/' + item.draft_id + '/targets', null, base)
      if (action === 'review') return request('post', version + '/review', {}, base)
      if (action === 'publish' && grant?.ticket)
        return request(
          'post',
          version + '/publish',
          { ticket: grant.ticket, confirm: true, acknowledged: grant.snapshot.warnings },
          base,
        )
      if (
        action === 'bind' &&
        Number.isSafeInteger(grant?.release) &&
        ['invoice', 'series'].includes(target?.kind) &&
        Number.isSafeInteger(target.id)
      )
        return request(
          'post',
          '/' + grant.release + '/bind/' + target.kind + '/' + target.id,
          { previous: target.previous, confirm: true },
          base,
        )
      throw Error()
    },
    async preview(doc, defaults, scenario) {
      check()
      const response = await client.post(
        '/api/v1/template-editor/preview/' + company.id + '/' + encodeURIComponent(scenario),
        pack(doc, defaults, 'full'),
        {
          signal,
          timeout: 30000,
          responseType: 'blob',
          headers: { 'Content-Type': 'application/json', Accept: 'application/pdf, application/json' },
        },
      )
      const blob = response.data
      if (
        response.headers['x-studio-company'] !== String(company.id) ||
        !(blob instanceof Blob) ||
        blob.type !== 'application/pdf' ||
        (await blob.slice(0, 5).text()) !== '%PDF-'
      )
        throw Error('Invalid preview')
      check()
      return blob
    },
    async list() {
      const { drafts } = await request('get', '')
      if (
        !Array.isArray(drafts) ||
        drafts.some((t) => !validId(t.draft_id) || !Number.isSafeInteger(t.revision) || t.revision < 1)
      )
        throw Error('Invalid list')
      return drafts
    },
    async load(id, revision) {
      if (!validId(id) || !Number.isSafeInteger(revision) || revision < 1) throw Error()
      const data = await request('get', '/' + id + '/' + revision)
      if (data.draft !== id || data.revision !== revision) throw Error()
      return unpack(JSON.stringify(data.package))
    },
    async append(link, doc, defaults) {
      if (!link && !ids.has(doc)) ids.set(doc, crypto.randomUUID())
      const { id, revision } = link || { id: ids.get(doc), revision: 0 }
      if (!company.canEditDrafts || !validId(id) || !Number.isSafeInteger(revision) || revision < 0)
        throw Error()
      const body = pack(doc, defaults, 'full')
      let data
      try {
        data = await request('post', '/' + id + '/' + revision, body)
      } catch (error) {
        // A dropped response may hide a successful write. Confirm the exact immutable
        // revision before reporting success. Never repeat the write automatically.
        if (error.response && error.response.status < 500) throw error
        data = await request('get', '/' + id + '/' + (revision + 1))
        if (JSON.stringify(data.package) !== JSON.stringify(JSON.parse(body))) throw error
      }
      if (data.draft !== id || data.revision !== revision + 1) throw Error()
      return { id, revision: data.revision }
    },
  }
}
