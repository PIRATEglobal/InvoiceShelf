window.InvoiceShelf.booting((_app, router, api) => {
  const blank = () => ({
    data: null,
    company: null,
    busy: false,
    notice: '',
    error: '',
    filter: 'all',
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
    invoice: null,
    receipt: null,
    reason: '',
    distinct: false,
    ai: null,
    aiDone: false,
    previewPage: 0,
  })
  const stateLabels = {
    linked: 'Beleg verknüpft',
    booked: 'Gebucht',
    open: 'Zu prüfen',
    possible: 'Dublette prüfen',
    ignored: 'Ausgenommen',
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
          all: 'Alle',
          in: 'Eingänge',
          out: 'Ausgänge',
          open: 'Zu prüfen',
          linked: 'Mit Beleg',
          booked: 'Gebucht',
          held: 'Gesperrt',
          ignored: 'Ausgenommen',
        },
      }),
      computed: {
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
          this.epoch++
          Object.assign(this, blank())
        }
        const load = (id) => {
          reset()
          if (id) {
            this.company = String(id)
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
              this.error =
                Object.values(e.response?.data?.errors || {}).flat()[0] ||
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
          this.data = data
          this.account = data.a
          this.selected = null
          this.preview = null
          this.form = null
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
            this.notice = r.replay
              ? 'Schon vorhanden.'
              : r.added + ' Umsätze übernommen. Keine Zahlungen gebucht.'
            this.filter = 'all'
            this.page = 1
            await this.list(call)
          })
        },
        select(row) {
          this.selected = row
          this.reason = ''
          this.error = this.notice = ''
          this.distinct = false
          this.ai = null
          this.aiDone = false
          this.invoice = row.suggestion
          this.receipt =
            row.document || row.docs.find((d) => d.exact)?.key || null
        },
        endpoint() {
          return '/' + this.account + '/entries/' + this.selected.id
        },
        match() {
          this.run(async (call) => {
            const r = await call(this.endpoint() + '/ai', {})
            this.ai = r.suggestion
            this.aiDone = true
            if (this.ai) this.receipt = this.ai
          })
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
          if (action === 'link') payload.document = this.receipt
          this.run(async (call) => {
            await call(this.endpoint(), payload)
            this.notice = 'Entscheidung gespeichert.'
            this.page = 1
            await this.list(call)
          })
        },
        async download() {
          this.run(async (_, ensure) => {
            const file = this.doc
            const { data } = await api.client.get(file.url, {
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
