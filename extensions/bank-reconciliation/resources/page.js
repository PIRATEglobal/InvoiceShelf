window.InvoiceShelf.booting((_app, router, api) => {
  const blank = () => ({
    data: null,
    company: null,
    busy: false,
    notice: '',
    error: '',
    filter: 'all',
    showDates: false,
    page: 1,
    account: null,
    name: '',
    adding: false,
    form: null,
    preview: null,
    filename: '',
    from: '',
    to: '',
    selected: null,
    asset: null,
    assetType: '',
    previewError: '',
    reading: false,
    zoom: false,
    aiBusy: false,
    aiError: '',
    autoAi: true,
    ranking: {},
    touched: false,
    invoice: null,
    invoiceQuery: '',
    receipt: null,
    reason: '',
    distinct: false,
    ai: null,
    aiDone: false,
    previewPage: 0,
  })
  const stateLabels = {
    linked: 'Beleg verknüpft',
    booked: 'Zahlung erfasst',
    open: 'Zu prüfen',
    possible: 'Dublette prüfen',
    ignored: 'Ausgeschlossen',
    held: 'Gesperrt',
  }
  const columns = {
    date: 'Buchungsdatum *',
    amount: 'Betrag mit Vorzeichen *',
    payer: 'Zahlungspartner',
    reference: 'Verwendungszweck',
    id: 'Bank-ID',
    currency: 'Währung',
    status: 'Status',
  }
  api.registerPage({
    id: 'bank-reconciliation.index',
    module: 'bank-reconciliation',
    path: '',
    meta: { ability: 'bank-reconciliation:view' },
    component: {
      render: renderPage,
      data: () => ({
        ...blank(),
        epoch: 0,
        stateLabels,
        columns,
        tabs: {
          in: 'Eingänge',
          out: 'Ausgänge',

          booked: 'Zahlung erfasst',
          held: 'Gesperrt',
          ignored: 'Ausgeschlossen',
        },
      }),
      computed: {
        accountName() {
          return this.data?.accounts.find((a) => a.id === this.account)?.name
        },
        pending() {
          return (
            Number(this.data.counts.open || 0) +
            Number(this.data.counts.possible || 0)
          )
        },
        invoiceResults() {
          const term = this.invoiceQuery.trim().toLocaleLowerCase('de')
          const list = this.data.choices
          const matches = []
          const suggested = list.find((c) => c.id === this.selected.suggestion)
          if (suggested && !term) matches.push(suggested)
          for (const c of list) {
            if (!term && c === suggested) continue
            if (
              !term ||
              [c.number, c.customer].some((v) =>
                String(v || '')
                  .toLocaleLowerCase('de')
                  .includes(term),
              )
            )
              matches.push(c)
            if (matches.length > 50) break
          }
          return matches
        },
        position() {
          return this.data.rows.findIndex((r) => r.id === this.selected.id)
        },
        queue() {
          return this.filter === 'receipts'
        },
        reviewDocs() {
          return this.selected.docs.filter(
            (d) => !d.assigned || d.key === this.selected.document,
          )
        },
        supplierMatches() {
          const normalize = (s) =>
            String(s || '')
              .trim()
              .toLocaleLowerCase('de')
              .replace(/\s+/g, ' ')
          return (
            this.doc?.kind === 'bill' &&
            !!this.doc.label &&
            normalize(this.doc.label) === normalize(this.selected.payer)
          )
        },
        dayDifference() {
          return Math.round(
            (Date.parse(this.selected.day) - Date.parse(this.doc.date)) /
              86400000,
          )
        },
        choice() {
          return this.data?.choices.find((c) => c.id === this.invoice)
        },
        doc() {
          return this.selected?.docs.find((d) => d.key === this.receipt)
        },
        canDecide() {
          return (
            this.data.rights.book &&
            ['possible', 'open'].includes(this.selected.state)
          )
        },
        distinctOk() {
          return (
            this.selected.state !== 'possible' ||
            (this.distinct && this.reason.trim().length > 0)
          )
        },
      },
      mounted() {
        const style = document.createElement('style')
        style.textContent = css
        document.head.append(style)
        const reset = () => {
          this.releaseFile()
          this.$refs.drawer?.close()
          this.epoch++
          Object.assign(this, blank())
        }
        const load = (id) => {
          reset()
          if (id) {
            this.company = String(id)
            this.autoAi = localStorage.getItem('br.ai.' + id) !== 'off'
            this.refresh()
          }
        }
        const start = api.on('company:changing', reset)
        const end = api.on('company:changed', ({ companyId }) =>
          load(companyId),
        )
        const storage = (e) => {
          if (
            !e.key ||
            ['selectedCompany', 'auth.token', 'isAdminMode'].includes(e.key)
          )
            reset()
        }
        window.addEventListener('storage', storage)
        this.cleanup = () => {
          start()
          end()
          reset()
          style.remove()
          window.removeEventListener('storage', storage)
        }
        load(localStorage.getItem('selectedCompany'))
      },
      beforeUnmount() {
        this.cleanup?.()
      },
      methods: {
        money(c, currency = 'EUR') {
          return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(c / 100)
        },
        signed(row) {
          return (
            (row.cents > 0 ? '+' : '') + this.money(row.cents, row.currency)
          )
        },
        closeDetails() {
          if (this.busy) return
          if (!this.selected) return
          this.releaseFile()
          this.$refs.drawer?.close()
          const id = this.selected.id
          this.selected = null
          this.$nextTick(() =>
            this.$el.querySelector('[data-entry="' + id + '"]')?.focus(),
          )
        },
        date(d) {
          return d.split('-').reverse().join('.')
        },
        async run(work) {
          if (this.busy || !this.company) return
          const epoch = this.epoch,
            company = this.company
          const ensure = () => {
            if (
              this.epoch !== epoch ||
              localStorage.getItem('selectedCompany') !== company
            )
              throw Error('Unternehmen gewechselt.')
          }
          this.busy = true
          this.notice = this.error = ''
          try {
            const call = async (path, payload, config = {}) => {
              ensure()
              const url = '/api/v1/bank-reconciliation/' + company + path
              const res = payload
                ? await api.client.post(url, payload)
                : await api.client.get(url, config)
              ensure()
              return res.data
            }
            await work(call, ensure)
          } catch (e) {
            if (epoch === this.epoch)
              this.error = this.notice
                ? 'Gespeichert. Die Liste konnte nicht aktualisiert werden.'
                : Object.values(e.response?.data?.errors || {}).flat()[0] ||
                  e.response?.data?.message ||
                  e.message ||
                  'Anfrage fehlgeschlagen.'
          } finally {
            if (epoch === this.epoch) this.busy = false
          }
        },
        async list(call) {
          const data = await call('', null, {
            params: {
              account: this.account || undefined,
              filter: this.filter,
              page: this.page,
            },
          })
          if (String(data.companyId) !== this.company)
            throw Error('Falscher Firmenkontext')
          this.releaseFile()
          this.data = data
          this.page = data.page || this.page
          this.account = data.a
          this.selected = null
          this.preview = null
          this.form = null
          this.prepareNext()
        },
        refresh() {
          return this.run((call) => this.list(call))
        },
        change(filter = 'all', page = 1) {
          this.page = page
          this.filter = filter
          this.selected = this.form = this.preview = null
          this.data = null
          this.refresh()
        },
        add() {
          this.run(async (call) => {
            const data = await call('/accounts', { name: this.name.trim() })
            this.account =
              data.accounts.find((a) => a.name === this.name.trim())?.id ||
              data.a
            this.page = 1
            this.filter = 'all'
            this.name = ''
            this.adding = false
            await this.list(call)
          })
        },
        qonto() {
          this.run(async (call) => {
            this.selected = this.preview = null
            this.filename =
              'Qonto · ' + this.date(this.from) + ' – ' + this.date(this.to)
            this.form = { qonto: { from: this.from, to: this.to } }
            await this.check(call)
          })
        },
        file(e) {
          const file = e.target.files[0]
          e.target.value = ''
          if (!file) return
          this.run(async (call, ensure) => {
            this.selected = this.preview = this.form = null
            if (file.size > 2097152) throw Error('Maximal 2 MB pro Datei.')
            const bytes = new Uint8Array(await file.arrayBuffer())
            ensure()
            let str = ''
            for (let i = 0; i < bytes.length; i += 16384)
              str += String.fromCharCode(...bytes.subarray(i, i + 16384))
            this.filename = file.name
            this.form = /[.]xml$/i.test(file.name)
              ? { camt: btoa(str) }
              : { csv: btoa(str), map: {}, booked_eur: false }
            await this.check(call)
          })
        },
        async check(call) {
          this.preview = null
          this.previewPage = 0
          const p = await call('/' + this.account + '/preview', this.form)
          if (
            this.form.qonto &&
            !p.rows.length &&
            !p.replay &&
            !p.errors.length
          ) {
            this.notice = 'Keine abgeschlossenen Qonto-Umsätze im Zeitraum.'
            this.form = null
            return
          }
          if (p.replay) {
            this.notice = 'Schon importiert · Lauf #' + p.replay
            this.form = null
            return
          }
          this.preview = p
          if (!this.form.csv) return
          this.form.delimiter = p.profile.delimiter
          this.form.map = Object.fromEntries(
            Object.keys(columns).map((k) => [k, p.profile.map[k] ?? null]),
          )
        },
        remap() {
          this.run((call) => this.check(call))
        },
        commit() {
          this.run(async (call) => {
            const r = await call('/' + this.account + '/import', {
              ...this.form,
              review: this.preview.review,
            })
            this.data = this.form = this.preview = null
            this.notice = r.replay
              ? 'Schon vorhanden.'
              : r.added +
                ' Umsätze übernommen · ' +
                r.rows.filter((row) => row.document).length +
                ' Belege verknüpft. Keine Zahlungen gebucht.'
            this.filter = 'all'
            this.page = 1
            await this.list(call)
          })
        },
        startReview(mode = 'receipts') {
          this.showDates = false
          this.run(async (call) => {
            this.filter = mode
            this.page = 1
            await this.list(call)
            if (this.data.rows.length) this.select(this.data.rows[0])
          })
        },
        step(direction) {
          if (this.busy) return
          const next = this.data.rows[this.position + direction]
          if (next) {
            this.select(next)
            return
          }
          const old = this.page
          this.run(async (call) => {
            this.page += direction
            try {
              await this.list(call)
            } catch (e) {
              this.page = old
              throw e
            }
            const row = this.data.rows.at(direction > 0 ? 0 : -1)
            if (row) this.select(row)
          })
        },
        select(row, feedback = '') {
          this.releaseFile()
          this.touched = false
          this.aiBusy = false
          this.aiError = ''
          this.selected = row
          this.reason = ''
          this.error = ''
          this.notice = feedback
          this.distinct = false
          this.ai = null
          this.aiDone = false
          this.invoiceQuery = ''
          this.invoice = row.suggestion ?? null
          const only =
            row.state === 'open' &&
            this.reviewDocs.length === 1 &&
            !this.reviewDocs[0].truncated
          this.receipt =
            row.document ||
            (only && this.canDecide ? this.reviewDocs[0].key : null)
          this.$nextTick(() => {
            const drawer = this.$refs.drawer
            if (!drawer) return
            if (!drawer.open) drawer.showModal()
            this.$refs.detailTitle?.focus()
            this.$refs.detailBody.scrollTop = 0
            this.$refs.fields.scrollTop = 0
          })
          if (this.doc) this.loadFile()
          this.prepareNext()
        },
        endpoint() {
          return '/' + this.account + '/entries/' + this.selected.id
        },
        toggleAi() {
          localStorage.setItem(
            'br.ai.' + this.company,
            this.autoAi ? 'on' : 'off',
          )
          if (this.autoAi) this.prepareNext()
        },
        eligible(row) {
          return (
            row &&
            this.data?.rights.ai &&
            this.data.rights.book &&
            row.state === 'open' &&
            row.cents < 0 &&
            row.docs.length > 1 &&
            row.docs.length <= 20 &&
            !row.docs.some((d) => d.truncated)
          )
        },
        prepareNext() {
          if (!this.autoAi || !this.data) return
          const row =
            this.selected || this.data.rows.find((r) => this.eligible(r))
          if (this.eligible(row)) this.match(row)
          if (this.selected && this.queue) {
            const next = this.data.rows[this.position + 1]
            if (this.eligible(next)) this.match(next)
          }
        },
        async match(row) {
          const epoch = this.epoch,
            company = this.company,
            account = this.account
          const key =
            account + ':' + row.id + ':' + row.docs.map((d) => d.key).join(',')
          if (this.selected?.id === row.id) this.aiBusy = true
          const current = () =>
            epoch === this.epoch &&
            account === this.account &&
            localStorage.getItem('selectedCompany') === company &&
            this.selected?.id === row.id
          try {
            if (!this.ranking[key]) {
              if (Object.keys(this.ranking).length >= 100)
                delete this.ranking[Object.keys(this.ranking)[0]]
              this.ranking[key] = api.client
                .post(
                  '/api/v1/bank-reconciliation/' +
                    company +
                    '/' +
                    account +
                    '/entries/' +
                    row.id +
                    '/ai',
                  {},
                )
                .then((r) => r.data.suggestion)
            }
            const result = await this.ranking[key]
            if (!current() || !this.autoAi) return
            this.aiDone = true
            this.ai = this.reviewDocs.some((d) => d.key === result)
              ? result
              : null
            if (this.ai && !this.touched && this.receipt !== this.ai)
              this.pick(this.ai, false)
          } catch {
            if (epoch === this.epoch) delete this.ranking[key]
            if (current())
              this.aiError =
                'KI nicht verfügbar. Sie können den Beleg selbst auswählen.'
          } finally {
            if (current()) this.aiBusy = false
          }
        },
        pick(key, manual = true) {
          this.touched = manual
          if (this.receipt === key) return
          this.receipt = key
          this.loadFile()
        },
        releaseFile() {
          this.reader?.abort()
          this.reader = null
          if (this.asset) URL.revokeObjectURL(this.asset)
          this.asset = null
          this.assetType = ''
          this.previewError = ''
          this.reading = false
          this.zoom = false
        },
        fileUrl(file) {
          return (
            '/api/v1/bank-reconciliation/' +
            this.company +
            this.endpoint() +
            '/receipts/' +
            encodeURIComponent(file.key)
          )
        },
        async loadFile() {
          this.releaseFile()
          const file = this.doc
          if (!file) return
          const controller = new AbortController()
          this.reader = controller
          const ok = () =>
            !controller.signal.aborted &&
            this.company === localStorage.getItem('selectedCompany') &&
            this.doc?.key === file.key
          this.reading = true
          try {
            if (file.size > 12582912) throw Error()
            const { data } = await api.client.get(this.fileUrl(file), {
              responseType: 'blob',
              signal: controller.signal,
            })
            if (!ok()) return
            if (!(data instanceof Blob) || !data.size || data.size > 12582912)
              throw Error()
            const head = new Uint8Array(await data.slice(0, 12).arrayBuffer())
            if (!ok()) return
            const has = (...bytes) => bytes.every((n, i) => head[i] === n)
            const type = has(37, 80, 68, 70, 45)
              ? 'application/pdf'
              : has(137, 80, 78, 71, 13, 10, 26, 10)
                ? 'image/png'
                : has(255, 216, 255)
                  ? 'image/jpeg'
                  : null
            if (
              !type ||
              [file.mime, data.type].some(
                (t) => t && t !== type && t !== 'application/octet-stream',
              )
            )
              throw Error()
            this.assetType = type
            this.asset = URL.createObjectURL(data.slice(0, data.size, type))
          } catch {
            if (ok())
              this.previewError =
                'Keine Vorschau verfügbar. Öffnen Sie die Originaldatei über den Download.'
          } finally {
            if (ok()) this.reading = false
          }
        },
        decide(action) {
          const payload = {
            action,
            reason: this.reason.trim(),
            distinct: this.distinct,
          }
          if (action === 'book') {
            const c = this.choice
            if (
              !c ||
              !window.confirm(
                this.money(this.selected.cents) +
                  ' auf ' +
                  c.number +
                  ' für ' +
                  c.customer +
                  ' buchen? Rest danach: ' +
                  this.money(c.due - this.selected.cents),
              )
            )
              return
            Object.assign(payload, { invoice: c.id, revision: c.revision })
          }
          if (
            action === 'ignore' &&
            !window.confirm(
              'Diesen Umsatz dauerhaft vom Abgleich ausschließen? Er bleibt unter „Ausgeschlossen“ sichtbar.',
            )
          )
            return
          if (action === 'unlink') payload.document = this.selected.document
          if (action === 'link') payload.document = this.receipt
          this.run(async (call) => {
            const pos = this.position
            const nextId = this.data.rows[pos + 1]?.id
            const follow = this.queue && ['link', 'ignore'].includes(action)
            await call(this.endpoint(), payload)
            this.releaseFile()
            this.$refs.drawer?.close()
            this.data = this.selected = null
            this.notice = {
              book: 'Zahlung erfasst.',
              link: 'Beleg verknüpft.',
              unlink: 'Zuordnung gelöst.',
              ignore: 'Umsatz ausgeschlossen.',
            }[action]
            await this.list(call)
            if (follow) {
              const next =
                this.data.rows.find((r) => r.id === nextId) ||
                this.data.rows[pos] ||
                this.data.rows[0]
              if (next) this.select(next, this.notice)
              else this.notice += ' Keine offenen Ausgänge mehr.'
            }
          })
        },
        async download() {
          this.run(async (_, ensure) => {
            const file = this.doc
            const { data } = await api.client.get(this.fileUrl(file), {
              responseType: 'blob',
            })
            ensure()
            if (
              !(data instanceof Blob) ||
              !data.size ||
              data.type.includes('json')
            )
              throw Error('Datei nicht verfügbar')
            const a = document.createElement('a')
            a.href = URL.createObjectURL(
              new Blob([data], { type: 'application/octet-stream' }),
            )
            a.download = file.file
            a.click()
            setTimeout(() => URL.revokeObjectURL(a.href), 30000)
          })
        },
      },
    },
  })
})
