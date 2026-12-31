// The host opens one send dialog per tab. Keep the receipt and blob in memory only.
window.InvoiceShelf.booting((_app, _router, { client }) => {
  const path = /^\/api\/v1\/invoices\/(\d+)\/send(\/preview)?$/
  let pending
  let receipt
  function clear() {
    if (receipt?.blob) URL.revokeObjectURL(receipt.blob)
    clearTimeout(receipt?.timer)
    receipt = pending = undefined
  }
  window.addEventListener('pagehide', clear)
  client.interceptors.request.use(config => {
    const match = path.exec(config.url)
    if (!match) return config
    if (match[2] && config.method === 'get') {
      clear()
      pending = config.studioRequest = Symbol()
    } else if (!match[2] && config.method === 'post') {
      if (receipt?.url === config.url + '/preview') {
        config.headers['X-Studio-Preview'] = receipt.token
      }
      clear()
    }
    return config
  })
  client.interceptors.response.use(async response => {
    const { config, data } = response
    if (!pending || config.studioRequest !== pending || typeof data !== 'string') return response
    const token = /data-studio-receipt="([a-f0-9]{64})"/.exec(data)?.[1]
    if (!token) return response
    let blob
    if (data.includes('data="#studio-attachment"')) {
      const id = path.exec(config.url)[1]
      const pdf = await client.get('/api/v1/template-runtime/attachment/' + id, {
        headers: { 'X-Studio-Preview': token },
        responseType: 'blob',
      })
      if (pending !== config.studioRequest || pdf.data.type !== 'application/pdf' || (await pdf.data.slice(0,5).text()) !== '%PDF-') {
        throw Error('PDF-Vorschau nicht verfügbar')
      }
      if (pending !== config.studioRequest) throw Error('Vorschau nicht mehr aktuell')
      blob = URL.createObjectURL(pdf.data)
      response.data = data.replaceAll('="#studio-attachment"', '="' + blob + '"')
    }
    receipt = { url: config.url, token, blob, timer: setTimeout(clear, 600000) }
    pending = undefined
    return response
  })
})
