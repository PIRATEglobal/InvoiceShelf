import { drafts } from './shared.mjs'
import { validAccount } from './account.mjs'
import { pack, unpack, readWorkspace } from './packages.mjs'
import { createApp, h } from 'vue'
import css from './studio.css'
import { render } from './workspace.html'
const paths = {
  back: 'M19 12H5m7-7-7 7 7 7',
  undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2',
  redo: 'M15 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v2',
  up: 'm5 14 7-7 7 7',
  down: 'm5 10 7 7 7-7',
  close: 'M6 6l12 12M6 18 18 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
  file: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
  check: 'm4 12 5 5L20 6',
  edit: 'M4 16 16 4l4 4-12 12H4zM13 7l4 4',
  data: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  layers: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  left: 'M4 5h16M4 10h11M4 15h16M4 20h8',
  center: 'M4 5h16M7 10h10M4 15h16M8 20h8',
  right: 'M4 5h16M9 10h11M4 15h16M12 20h8',
  image: 'M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 6M8 8h1',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7v.5',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
}
const Icon = {
  props: ['name'],
  render() {
    return h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
      },
      [h('path', { d: paths[this.name] })],
    )
  },
}
import english from './english.json'
const labels = {
  logo: 'Logo',
  address: 'Adresse und Belegdaten',
  title: 'Dokumentart',
  subject: 'Betreff',
  period: 'Leistungszeitraum',
  items: 'Positionen und Summen',
  thanks: 'Schlusstext',
  payment: 'Zahlungshinweis',
  note: 'Textfeld',
  footer: 'Fußzeile',
}
const optional = {
  customer: 'Kundennummer',
  reference: 'Bestellnummer',
  project: 'Projekt',
  bank: 'Bankname',
  bic: 'BIC',
  tax: 'Steuernummer',
  register: 'Handelsregister',
  contact: 'E-Mail',
}
const sources = {
  logo: 'Firmenlogo aus dem aktiven Unternehmensprofil',
  title: 'Rechnung · fest durch die Belegart vorgegeben',
  subject: 'Betreff aus dem jeweiligen Beleg',
  address: 'Firma und Rechnungsanschrift aus dem Kundenprofil',
  period: 'Beginn und Ende der Leistung aus der Rechnung',
  items: 'Positionen, Preise und Steuern aus der Rechnung',
  footer: 'Firma, Anschrift, Steuerdaten und Bankkonto aus dem Unternehmensprofil',
}
const scenarios = {
  standard: 'Standardrechnung',
  missing: 'Überweisung ohne IBAN',
  single: 'Eine Position',
  long: 'Lange Firmenadresse',
  reverse: 'Reverse Charge',
  none: 'Ohne Leistungszeitraum',
  30: '30 Positionen',
  100: '100 Positionen',
}
const colors = ['#175b54', '#244387', '#5e49a9', '#963f36', '#29313e']
const base = () => ({
  color: '#171717',
  font: 'Inter, Arial, sans-serif',
  title: 'Rechnung',
  layout: 'Pur',
  fields: { bank: false, contact: true },
  name: 'Pur',
  thanks: 'Vielen Dank für Ihr Vertrauen und die gute Zusammenarbeit.',
  payment: 'Bitte geben Sie bei der Überweisung die Rechnungsnummer an.',
  note: 'Ihr Text',

  logoX: 0,
  order: ['address', 'title', 'period', 'items', 'thanks'],
  format: Object.fromEntries(
    Object.keys(labels).map((k) => [
      k,
      {
        size: { logo: 18, title: 27, footer: 11, items: 12 }[k] || 13,
        align: k === 'logo' ? 'right' : 'left',
        gap: { title: 24, items: 20, thanks: 24 }[k] ?? 8,
        show: 'always',
      },
    ]),
  ),
})
const copy = (v) => JSON.parse(JSON.stringify(v))

const initial = () => ({ draft: base(), versions: [{ n: 1, doc: base() }] })
const key = 'template-editor:local-design-demo:v4'
const offline = location.protocol === 'file:'
const sampleCompany = {
  demo: true,
  name: 'Nordlicht Studio GmbH',
  street: 'Musterstraße 8',
  city: '10115 Berlin',
  vat: 'DE XXX XXX XXX',
  tax: 'XX/XXX/XXXXX',
  iban: 'DE00 0000 0000 0000 0000 00',
  bic: 'XXXXDEXX',
  bank: 'Musterbank',
  contact: 'hallo@nordlicht.example',
  register: 'AG Charlottenburg · HRB XXXXX',
}
function previewCompany(data) {
  if (data.demo) return sampleCompany
  const profile = { ...data }
  for (const field of [
    'name',
    'street',
    'city',
    'country',
    'vat',
    'tax',
    'iban',
    'bic',
    'bank',
    'contact',
    'register',
  ]) {
    profile[field] = profile[field]?.trim() || ''
  }
  if (
    !['name', 'street', 'city', 'vat', 'tax', 'logo', 'iban', 'contact', 'register'].some(
      (field) => profile[field],
    ) &&
    !data.logoUnavailable
  ) {
    return {
      ...sampleCompany,
      emptyProfile: true,
      id: data.id,
      userId: data.userId,
      canEditDrafts: data.canEditDrafts,
    }
  }
  return profile
}
const page = {
  render,
  components: { Icon },
  props: { remote: Object, company: { type: Object, required: true } },
  data() {
    return {
      storageKey:
        offline && this.company.demo && !this.company.id
          ? key
          : this.company.userId && this.company.id
            ? 'template-editor:v1:' + this.company.userId + ':' + this.company.id
            : null,
      scale: 1,
      overflow: false,
      extraHeight: 0,
      compactItems: 0,
      conflict: false,
      storageDamaged: false,
      storageError: '',
      logoFailed: false,
      stored: null,
      dragLogo: null,
      packageError: '',
      pdfUrl: '',
      pdfGeneration: 0,
      remoteList: [],
      grant: null,
      target: null,
      remoteVersion: 1,
      remoteItem: null,
      remoteError: '',
      pending: false,
      css,
      labels,
      colors,
      sources,
      optional,
      styles: [
        { layout: 'Pur', color: '#171717', logoX: 0 },
        { layout: 'Klar', color: '#214689', logoX: 0 },
        { layout: 'Edition', font: 'Georgia, serif', color: '#763649', logoX: 0 },
      ],
      scenarios,
      templates: [initial()],
      index: 0,
      scenario: 'standard',
      fieldView: false,
      selected: '',
      panel: 'design',
      dialog: '',
      zoom: 100,
      preview: false,
      drag: '',
      drop: '',
      past: [],
      future: [],
      status: 'Nur in diesem Tab',
      toast: '',
      query: '',
      version: 0,
      nextName: '',
      historyKey: '',
      comparison: null,
      approved: false,
      drawer: false,
    }
  },
  watch: {
    dialog(id) {
      if (!id) return
      this.$nextTick(() => {
        const modal = this.$refs.modal
        if (!modal?.open) return
        modal.querySelector('h2')?.focus({ preventScroll: true })
        modal.scrollTop = 0
      })
    },
  },
  computed: {
    companyDifference() {
      if (!this.current.companyBase) return 'Änderungsstand unbekannt.'
      return JSON.stringify(this.d) === JSON.stringify(this.current.companyBase)
        ? 'Keine Änderungen gegenüber dieser Version.'
        : 'Änderungen noch nicht im Unternehmen gespeichert.'
    },
    current() {
      return this.templates[this.index]
    },
    d() {
      return this.comparison || this.current.draft
    },
    versions() {
      return this.current.versions
    },
    v() {
      return this.versions[this.version] || this.versions[0]
    },
    fmt() {
      return this.d.format[this.selected]
    },
    visibleOrder() {
      return this.d.order.filter((k) => this.visible(k))
    },
    undoName() {
      return this.past.at(-1)?.name
    },
    redoName() {
      return this.future.at(-1)?.name
    },
    demo() {
      if (this.reverse) return 'Näidis OÜ'
      return this.scenario === 'long'
        ? 'Musterwerk für digitale Kommunikation und Stadtentwicklung GmbH'
        : 'Musterwerk GmbH'
    },
    rows() {
      const count =
        (this.fieldView && !this.preview) || this.scenario === 'single' ? 1 : Number(this.scenario) || 2
      return Array.from({ length: count }, (_, i) => ({
        label:
          (count > 2 ? i + 1 + '. ' : '') +
          ['Strategieberatung', 'Konzeptentwicklung', 'Projektbegleitung'][i % 3],
        qty: i % 2 ? 1 : 2,
        price: i % 2 ? 600 : 900,
      }))
    },
    total() {
      return this.rows.reduce((n, r) => n + r.qty * r.price, 0)
    },
    reverse() {
      return this.scenario === 'reverse'
    },
    sourceNotice() {
      if (this.company.emptyProfile)
        return 'Keine Unternehmensdaten hinterlegt. Die Vorschau zeigt nur Testdaten.'
      if (this.company.demo) return 'Testdaten für Unternehmen, Empfänger und Rechnung.'
      if (
        !this.company.name ||
        !this.company.street ||
        !this.company.city ||
        !(this.company.vat || this.company.tax) ||
        !this.company.iban ||
        this.company.accountAccess === false
      )
        return 'Unternehmensdaten unvollständig · Empfänger und Rechnung sind Testdaten.'
      return 'Eigenes Unternehmensprofil · Empfänger und Rechnung sind Testdaten.'
    },
    pages() {
      // Reserve the footer and enough space for totals before splitting the table.
      const blocks = [[]]
      const height = Math.max(530, 644 - this.extraHeight),
        item = this.d.format.items
      const row = Math.ceil(1.48 * item.size) + (this.d.layout === 'Edition' ? 30 : 26)
      let remaining = height
      const next = () => {
        blocks.push([])
        remaining = height
      }
      for (const k of this.visibleOrder) {
        const f = this.d.format[k]
        if (k === 'items') {
          let offset = 0
          while (offset < this.rows.length) {
            const header = item.gap + Math.ceil(1.5 * item.size) + 20
            const totals =
              this.rows.length <= 2 && this.compactItems
                ? Math.max(0, this.compactItems + item.gap - header - row * this.rows.length)
                : 142 + (this.reverse ? 24 : 0)
            // Keep a short closing paragraph with the last rows and totals.
            const closing = this.d.format.thanks
            const reserve =
              this.visibleOrder[this.visibleOrder.indexOf(k) + 1] === 'thanks'
                ? Math.min(
                    100,
                    closing.gap +
                      Math.ceil(
                        closing.size *
                          1.55 *
                          Math.max(1, Math.ceil((this.d.thanks.length * closing.size) / 820)),
                      ),
                  )
                : 0
            const left = this.rows.length - offset
            const capacity = Math.floor((remaining - header) / row)
            if (
              blocks.at(-1).length &&
              (capacity < 1 || (left <= 3 && remaining < header + row * left + totals + reserve))
            ) {
              next()
              continue
            }
            const finalCapacity = Math.floor((height - header - totals - reserve) / row)
            // Share the remaining space between the last two pages, including the total and close.
            const finalRows = Math.min(
              finalCapacity,
              Math.max(Math.min(4, left - 2), Math.floor((left - (totals + reserve) / row) / 2)),
            )
            const take =
              (left <= 3 && !blocks.at(-1).length) || remaining >= header + left * row + totals + reserve
                ? left
                : Math.min(capacity, left - finalRows)
            const rows = this.rows.slice(offset, offset + take)
            offset += take
            blocks.at(-1).push({ k, rows, last: offset === this.rows.length })
            remaining -= header + take * row + (offset === this.rows.length ? totals : 0)
            if (offset < this.rows.length) next()
          }
        } else {
          const estimate =
            f.gap +
            Math.ceil(
              f.size *
                (k === 'address'
                  ? this.scenario === 'long'
                    ? 11
                    : 7
                  : k === 'title'
                    ? 1.3
                    : ['period', 'subject'].includes(k)
                      ? 1.6
                      : 1.55 * Math.max(1, Math.ceil((this.d[k].length * f.size) / 820))),
            )
          if (remaining < estimate && blocks.at(-1).length) next()
          blocks.at(-1).push({ k })
          remaining -= estimate
        }
      }
      return blocks
    },
    errors() {
      return [...this.draftErrors, ...this.outputErrors]
    },
    draftErrors() {
      let out = []

      if (this.storageDamaged)
        out.push('Vorheriger Stand nicht lesbar. Die gespeicherten Daten bleiben unverändert.')
      if (this.conflict)
        out.push('Andere Änderungen gefunden. Dieser Tab überschreibt den neueren Stand nicht.')
      if (!this.d.name.trim()) out.push('Der Name der Vorlage fehlt.')
      if (this.d.order.includes('note') && !this.d.note.trim()) out.push('Das Textfeld ist leer.')
      return out
    },
    outputErrors() {
      const out = []
      if (this.company.emptyProfile) out.push('Vor dem Einsatz bitte das Unternehmensprofil ausfüllen.')
      if (!this.company.name) out.push('Firmenname fehlt im Unternehmensprofil.')
      if (!this.company.street?.trim() || !this.company.city?.trim())
        out.push('Unternehmensanschrift unvollständig.')
      if (!this.company.vat?.trim() && (this.reverse || !this.company.tax?.trim()))
        out.push(this.reverse ? 'USt-IdNr. fehlt für Reverse Charge.' : 'Steuernummer oder USt-IdNr. fehlt.')
      if (this.company.logoUnavailable || this.logoFailed)
        out.push('Firmenlogo nicht lesbar. Bitte im Unternehmensprofil prüfen.')
      if (this.scenario === 'missing')
        out.push('Testfall ohne IBAN. Für den Browserdruck einen anderen Testfall wählen.')
      else if (this.company.accountAccess === false)
        out.push('Keine Berechtigung für die E-Invoicing-Bankdaten.')
      else if (!this.company.iban) out.push('IBAN fehlt. Bitte die Bankdaten in E-Invoicing prüfen.')
      else if (!this.company.demo && !validAccount(this.company.iban))
        out.push('Ungültige IBAN. Bitte die Bankdaten in E-Invoicing korrigieren.')
      if (this.overflow)
        out.push('Inhalt ragt über die Seite hinaus. Verringere Abstände oder Schriftgrößen.')
      return out
    },
    differences() {
      const before = this.v.doc,
        now = this.d,
        result = []
      const describe = (title, x, y) => {
        if (x !== y) result.push({ title, x, y })
      }
      const names = {
        name: 'Vorlagenname',
        font: 'Schriftart',
        color: 'Akzentfarbe',
        symbol: 'Bildmarke',
        logoX: 'Logoposition',
      }
      for (const key of Object.keys(now)) {
        if (key === 'fields') {
          for (const [id, label] of Object.entries(optional))
            describe(label, before.fields[id] ? 'An' : 'Aus', now.fields[id] ? 'An' : 'Aus')
        } else if (key === 'format') {
          const fields = { show: 'Sichtbarkeit', gap: 'Abstand', size: 'Größe', align: 'Ausrichtung' }
          const terms = {
            always: 'Immer',
            normal: 'Regulär',
            reverse: 'Reverse Charge',
            left: 'Links',
            center: 'Mittig',
            right: 'Rechts',
          }
          for (const id of Object.keys(now.format))
            for (const k of Object.keys(fields)) {
              const val = (doc) => {
                let v = doc.format[id][k]
                return terms[v] ?? v + ' px'
              }
              describe(labels[id] + ' · ' + fields[k], val(before), val(now))
            }
        } else {
          const val = (doc) =>
            key === 'order'
              ? doc.order.map((id) => labels[id]).join(' → ')
              : key === 'symbol'
                ? doc[key] + 1
                : key === 'logoX'
                  ? doc[key] + ' %'
                  : doc[key]
          describe(labels[key] || names[key], val(before), val(now))
        }
      }
      return result
    },
    lowContrast() {
      const rgb = this.d.color
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 1.05 / (0.05 + 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) < 4.5
    },
    extras() {
      return ['subject', 'period', 'thanks', 'payment', 'note'].filter((k) => !this.d.order.includes(k))
    },
    hidden() {
      return this.d.order.filter((k) => !this.visible(k))
    },
    match() {
      return this.templates
        .map((t, i) => ({ i, ...t }))
        .filter((t) => t.draft.name.toLowerCase().includes(this.query.toLowerCase()))
    },
  },
  mounted() {
    try {
      if (!this.storageKey) throw Error()
      this.stored = localStorage.getItem(this.storageKey)
      if (this.stored !== null) {
        const state = readWorkspace(this.stored, base())
        this.templates = state.templates
        this.index = state.index
        this.status = 'Lokal gespeichert'
      } else this.save()
    } catch {
      this.storageDamaged = this.stored !== null
      this.status = this.storageDamaged ? 'Speicherstand unlesbar' : 'Nur in diesem Tab'
    }
    this.onStorage = (e) => {
      if (this.storageKey && (e.key === this.storageKey || e.key === null) && e.newValue !== this.stored) {
        this.conflict = true
        this.approved = false
        this.status = 'Speicherkonflikt'
      }
    }
    window.addEventListener('storage', this.onStorage)
    this.keys = (e) => {
      if (this.dialog) return
      if (this.preview) {
        if (e.key === 'Escape') this.previewMode()
        return
      }
      if (e.key === 'Escape') {
        this.clear()
        return
      }
      if (e.target.matches('input,textarea,select')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        this.undo(e.shiftKey)
      }
    }
    window.addEventListener('keydown', this.keys)
    this.resize = new ResizeObserver(() => this.fit())
    this.resize.observe(this.$refs.stage)
    this.fit()
  },
  beforeUnmount() {
    this.clearPdf()
    window.removeEventListener('storage', this.onStorage)
    window.removeEventListener('keydown', this.keys)
    this.resize?.disconnect()
    clearTimeout(this.timer)
  },
  methods: {
    freshDoc: base,
    logoStart(e) {
      if (this.preview || e.button !== 0) return
      this.choose('logo')
      this.historyKey = ''
      e.currentTarget.setPointerCapture(e.pointerId)
      this.dragLogo = { x: e.clientX, origin: this.d.logoX }
    },
    logoMove(e) {
      if (!this.dragLogo || !e.buttons) return
      const track =
        e.currentTarget.getBoundingClientRect().width -
        e.currentTarget.firstElementChild.getBoundingClientRect().width
      if (track < 1) return
      this.set(
        'logoX',
        Math.min(
          100,
          Math.max(0, Math.round(this.dragLogo.origin + ((e.clientX - this.dragLogo.x) / track) * 100)),
        ),
        true,
      )
    },

    useText(text) {
      this.update('Text übernehmen', (d) => {
        d.note = text
        if (!d.order.includes('note')) d.order.push('note')
      })
      this.close()
      this.choose('note')
    },
    fit() {
      if (!this.$refs.stage) return
      this.scale =
        (Math.min(1.08, Math.max(0.32, (this.$refs.stage.clientWidth - 48) / 620)) * this.zoom) / 100
      this.$nextTick(() => {
        if (!this.$refs.stage) return
        const first = this.$refs.stage.querySelector('article')
        if (first) {
          const measured =
            first.querySelector('.letterhead').offsetHeight + first.querySelector('footer').offsetHeight
          const extra = Math.max(0, measured - 109)
          const compact =
            this.rows.length <= 2
              ? this.$refs.stage.querySelector('[data-block="items"]')?.offsetHeight || 0
              : 0
          if (extra !== this.extraHeight || this.compactItems !== compact) {
            this.compactItems = compact
            this.extraHeight = extra
            this.$nextTick(() => this.fit())
            return
          }
        }
        this.overflow = [...this.$refs.stage.querySelectorAll('article')].some(
          (x) => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1,
        )
      })
    },
    save() {
      this.storageError = ''
      if (this.storageDamaged || this.conflict) {
        this.fit()
        return false
      }
      try {
        if (!this.storageKey) throw Error()
        if (localStorage.getItem(this.storageKey) !== this.stored) {
          this.conflict = true
          this.status = 'Speicherkonflikt'
          this.fit()
          return false
        }
        const json = JSON.stringify({ templates: this.templates, index: this.index })
        localStorage.setItem(this.storageKey, json)
        this.stored = json
        this.status = 'Lokal gespeichert'
      } catch {
        this.status = 'Nur in diesem Tab'
        this.storageError =
          'Speichern fehlgeschlagen. Den Entwurf vor dem Schließen über „Vorlagen“ exportieren.'
        this.fit()
        return false
      }
      this.fit()
      return true
    },
    message(msg) {
      this.toast = msg
      clearTimeout(this.timer)
      this.timer = setTimeout(() => (this.toast = ''), 3400)
    },
    update(name, fn, group = '') {
      const old = copy(this.d)
      fn(this.d)
      if (JSON.stringify(old) === JSON.stringify(this.d)) return
      if (!group || group !== this.historyKey) this.past = [...this.past.slice(-79), { name, doc: old }]
      this.historyKey = group
      this.future = []
      this.save()
    },
    printed(value) {
      const language = this.d.language === 'company' ? this.company.language : this.d.language
      return language === 'en' && Object.hasOwn(english, value) ? english[value] : value
    },
    set(k, value, group = false) {
      this.update(
        (labels[k] || { language: 'Dokumentsprache', color: 'Akzentfarbe', font: 'Schriftart', name: 'Name', symbol: 'Bildmarke' }[k]) +
          ' ändern',
        (d) => (d[k] = value),
        group ? k : '',
      )
    },
    format(k, value, group = false) {
      const id = this.selected
      this.update(labels[id] + ' formatieren', (d) => (d.format[id][k] = value), group ? id + k : '')
    },
    undo(redo = false) {
      const from = redo ? this.future : this.past,
        to = redo ? this.past : this.future,
        step = from.pop()
      if (!step) return
      to.push({ name: step.name, doc: copy(this.d) })
      this.current.draft = step.doc
      this.historyKey = ''
      if (!this.d.order.includes(this.selected)) this.clear()
      this.save()
      this.message((redo ? 'Wiederholt · ' : 'Rückgängig · ') + step.name)
    },
    visible(k) {
      let show = this.d.format[k].show
      return (
        (k !== 'period' || this.scenario !== 'none') &&
        (show === 'always' || (show === 'reverse') === this.reverse)
      )
    },
    choose(k) {
      if (this.preview) return
      this.selected = k
      this.panel = 'block'
      this.drawer = true
      this.historyKey = ''
      this.$nextTick(() => {
        const el = this.$el.querySelector('.inside')
        if (el) el.scrollTop = 0
      })
    },
    clear() {
      this.selected = ''
      this.panel = 'design'
      this.drawer = false
      this.historyKey = ''
    },
    go(p) {
      this.clear()
      this.panel = p
      this.drawer = true
    },
    move(id, delta, keyboard = false) {
      const order = this.visibleOrder,
        n = order.indexOf(id)
      if (n < 0 || !order[n + delta]) return
      this.reorder(id, order[n + delta])
      if (keyboard)
        this.$nextTick(() => {
          this.$refs.stage.querySelector('[data-block="' + id + '"] .handle')?.focus()
          this.message(labels[id] + ' · Position ' + (n + delta + 1) + ' von ' + order.length)
        })
    },
    reorder(id, target) {
      this.drag = this.drop = ''
      if (id === target || !this.d.order.includes(id) || !this.d.order.includes(target)) return
      this.update(labels[id] + ' verschieben', (d) => {
        const dest = d.order.indexOf(target)
        d.order.splice(d.order.indexOf(id), 1)
        d.order.splice(dest, 0, id)
      })
      this.choose(id)
      this.message(labels[id] + ' verschoben')
    },
    add(k) {
      this.update(labels[k] + ' einfügen', (d) =>
        k === 'subject' ? d.order.splice(d.order.indexOf('title') + 1, 0, k) : d.order.push(k),
      )
      this.choose(k)
      this.$nextTick(() =>
        this.$refs.stage.querySelector('[data-block="' + k + '"]')?.scrollIntoView({ block: 'nearest' }),
      )
    },
    remove() {
      let id = this.selected
      this.update(labels[id] + ' entfernen', (d) => (d.order = d.order.filter((k) => k !== id)))
      this.clear()
    },
    style(k) {
      const f = this.d.format[k]
      return { fontSize: f.size + 'px', textAlign: f.align, marginTop: f.gap + 'px' }
    },
    money(v) {
      return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(v)
    },
    downloadDesign(mode) {
      this.packageError = ''
      try {
        const raw = pack(this.d, base(), mode)
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
        link.download = 'InvoiceShelf-' + this.d.layout + '-' + mode + '.json'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      } catch {
        this.packageError = 'Vorlage nicht kompatibel. Bitte Namen und Einstellungen prüfen.'
      }
    },
    async importDesign(event) {
      const input = event.target,
        file = input.files[0]
      if (!file) return
      input.value = ''
      try {
        if (file.size > 32768) throw Error()
        const raw = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
        const design = unpack(raw)
        if (this.dialog !== 'transfer' || !this.$el?.isConnected) return
        this.nextName = design.name.slice(0, 25) + ' · Import'
        let i = 2
        while (this.templates.some((t) => t.draft.name === this.nextName))
          this.nextName = design.name.slice(0, 22) + ' · Import ' + i++
        this.create(design)
        this.message('Als eigenen Entwurf importiert')
      } catch {
        this.packageError = 'Import abgelehnt. Bitte eine gültige Vorlage der Version 1 bis 32 KB wählen.'
      }
    },
    async publishAction(action, item = this.remoteItem) {
      if (this.pending || !this.remote) return
      const confirm = action === 'publish' || action === 'bind'
      if (confirm && (!this.approved || this.dialog !== (action === 'publish' ? 'review' : 'targets'))) return
      this.pending = true
      this.remoteError = ''
      try {
        const data = await this.remote.release(action, item, this.grant, this.target)
        if (!this.$el?.isConnected) return
        if (!confirm) {
          this.remoteItem = item
          this.grant = data
          this.target = null
          this.open(action)
        } else {
          this.close()
          this.message(action === 'bind' ? 'Vorlage zugeordnet' : 'Version ' + data.revision + ' veröffentlicht')
        }
      } catch (error) {
        this.approved = false
        const status = error.response?.status
        this.remoteError = status === 404 ? 'Noch keine veröffentlichte Version vorhanden.'
          : status === 422 ? 'Bitte Firmierung, Anschrift, Steuerangaben, Logo und IBAN prüfen.'
          : status === 403 ? 'Bitte Berechtigung und Freigabe prüfen. Eine Bestätigung gilt zehn Minuten.'
          : 'Stand nicht bestätigt. Bitte die Unternehmensentwürfe neu öffnen.'
      } finally {
        this.pending = false
      }
    },
    async companyDrafts(action = 'list', item) {
      if (this.pending || !this.remote) return
      this.pending = true
      this.remoteError = ''
      try {
        if (action === 'list') {
          this.open('shared')
          this.remoteList = []
          this.remoteList = await this.remote.list()
        } else if (action === 'history') {
          this.remoteItem = item
          this.remoteVersion = item.revision - 1
          this.open('history')
        } else if (action === 'recover') {
          if (
            !Number.isInteger(this.remoteVersion) ||
            this.remoteVersion < 1 ||
            this.remoteVersion >= item.revision
          )
            throw Error()
          const design = await this.remote.load(item.draft_id, this.remoteVersion)
          if (!this.$el?.isConnected) return
          this.nextName = design.name.slice(0, 20) + ' · Stand ' + this.remoteVersion
          this.create(design)
          this.message('Frühere Version als unabhängige Kopie geöffnet')
        } else if (action === 'load') {
          const design = await this.remote.load(item.draft_id, item.revision)
          if (!this.$el?.isConnected) return
          this.nextName = design.name
          this.create(design, { id: item.draft_id, revision: item.revision })
          this.message('Unternehmensstand als lokale Arbeitskopie geöffnet')
        } else if (
          action === 'save' &&
          this.approved &&
          this.dialog === 'share' &&
          !this.conflict &&
          !this.storageDamaged
        ) {
          const link = await this.remote.append(this.current.link, this.d, base())
          if (!this.$el?.isConnected) return
          this.current.link = link
          this.current.companyBase = copy(this.d)
          const saved = this.save()
          this.close()
          this.message(
            'Unternehmensentwurf · Version ' +
              link.revision +
              (saved ? ' gespeichert' : ' gespeichert. Lokale Kopie nicht gesichert.'),
          )
        }
      } catch (error) {
        this.approved = false
        this.remoteError =
          error.response?.status === 409
            ? 'Neuere Version vorhanden. Deine lokale Fassung bleibt erhalten. Öffne den aktuellen Unternehmensstand als weitere Kopie.'
            : error.response?.status === 403
              ? 'Die Berechtigung für diesen Entwurf fehlt.'
              : 'Unternehmensstand nicht bestätigt. Bitte vor einem erneuten Versuch die Liste prüfen.'
      } finally {
        this.pending = false
      }
    },
    clearPdf() {
      this.pdfGeneration++
      if (this.pdfUrl) URL.revokeObjectURL(this.pdfUrl)
      this.pdfUrl = ''
    },
    async serverPreview() {
      this.clearPdf()
      const generation = this.pdfGeneration
      this.open('pdf')
      try {
        const blob = await this.remote.preview(this.d, base(), this.scenario)
        if (this.pdfGeneration === generation && this.dialog === 'pdf' && this.$el?.isConnected)
          this.pdfUrl = URL.createObjectURL(blob)
      } catch (error) {
        if (this.pdfGeneration === generation)
          this.remoteError =
            error.response?.status === 429
              ? 'Zu viele Vorschauen. Bitte in einer Minute erneut versuchen.'
              : 'PDF nicht verfügbar. Bitte Vorlage und Zugriffsrechte prüfen.'
      }
    },
    rememberInvoker(event) {
      if (!this.dialog) this.invoker = event.target.closest('button')
    },
    open(id) {
      this.remoteError = ''
      this.packageError = ''
      this.dialog = id
      this.approved = false
      this.query = ''
      this.version = 0
      this.nextName = this.d.name.slice(0, 28) + ' · Kopie'
      this.historyKey = ''
      this.$nextTick(() => {
        if (!this.$refs.modal.open) this.$refs.modal.showModal()
        this.$refs.modal.scrollTop = 0
      })
    },
    close() {
      this.grant = null
      this.target = null
      this.clearPdf()
      this.dialog = ''
      this.$refs.modal.close()
      const origin = this.invoker
      this.invoker = null
      this.$nextTick(() => {
        if (!this.dialog && origin?.isConnected) origin.focus({ preventScroll: true })
      })
    },
    switchDoc(i) {
      this.preview = false
      this.index = i
      this.past = []
      this.future = []
      this.clear()
      this.close()
      this.save()
      this.$refs.stage.scrollTop = 0
    },
    designFor(style) {
      const doc = Object.assign(base(), style)
      doc.order.splice(2, 0, 'subject')
      doc.fields.customer = doc.fields.bank = style.layout !== 'Pur'
      if (style.layout === 'Klar') {
        doc.format.logo.size = 21
        doc.format.title.size = 31
        doc.format.title.gap = 28
      }
      if (style.layout === 'Edition') {
        doc.format.title.size = 34
        doc.format.title.gap = 34
        doc.format.subject.gap = 5
        doc.format.items.gap = 26
        doc.format.logo.size = 21
      }
      doc.name = style.layout
      return doc
    },
    compare(style) {
      this.comparison = this.designFor(style)
      this.preview = true
      this.clear()
      this.close()
      this.$nextTick(() => {
        this.fit()
        this.$refs.stage.scrollTop = 0
        this.$refs.compareSelect?.focus()
      })
    },
    preset(style) {
      const doc = this.designFor(style)
      this.comparison = null
      this.nextName = style.layout
      let i = 2
      while (this.templates.some((t) => t.draft.name === this.nextName))
        this.nextName = style.layout + ' ' + i++
      this.create(doc)
    },
    toggle(id) {
      this.update(optional[id] + ' ändern', (d) => (d.fields[id] = !d.fields[id]))
    },
    create(source, link = null) {
      const doc = copy(source)
      doc.name = this.nextName.trim().slice(0, 36) || 'Neue Vorlage'
      this.templates.push({
        draft: doc,
        link,
        companyBase: link ? copy(doc) : null,
        versions: [{ n: 1, doc: copy(doc) }],
      })
      this.switchDoc(this.templates.length - 1)
    },
    restore() {
      const v = this.v
      this.update('Version ' + v.n + ' übernehmen', (d) => Object.assign(d, copy(v.doc)))
      this.clear()
      this.close()
      this.message('Version ' + v.n + ' als Entwurf übernommen')
    },
    release() {
      if (!this.approved || this.draftErrors.length || this.conflict) return
      this.versions.unshift({ n: this.versions[0].n + 1, doc: copy(this.d) })
      if (!this.save()) {
        this.versions.shift()
        this.approved = false
        return
      }
      this.close()
      this.message('Lokale Version ' + this.versions[0].n + ' gespeichert')
    },
    previewMode() {
      if (this.comparison) {
        this.comparison = null
        this.$nextTick(() => this.$refs.home?.focus())
      }
      this.preview = !this.preview
      this.clear()
      this.$nextTick(() => {
        this.fit()
        this.$refs.stage.scrollTop = 0
      })
    },
    print() {
      if (this.preview && !this.errors.length) window.print()
    },
  },
}
// InvoiceShelf owns the route. Keep compiler, reactivity and DOM refs in the module's Vue instance.
const hostPage = (api) => ({
  inject: { studioCompany: { default: null } },
  mounted() {
    const el = this.$el
    let generation = 0,
      app,
      request
    const reset = () => {
      generation++
      request?.abort()
      app?.unmount()
      app = null
      el.textContent = 'Unternehmensprofil wird geladen …'
    }
    const show = (company) => {
      el.textContent = ''
      app = createApp(page, {
        company: previewCompany(company),
        remote: company.draftsAvailable ? drafts(api.client, company, request?.signal) : null,
      })
      app.mount(el)
    }
    if (offline && this.studioCompany) {
      show(this.studioCompany)
      el.disposeStudio = reset
      return
    }
    const load = async (id) => {
      reset()
      const current = generation
      if (!id) {
        el.textContent = 'Bitte ein Unternehmen auswählen.'
        return
      }
      try {
        request = new AbortController()
        const { data } = await api.client.get('/api/v1/template-editor/profile/' + encodeURIComponent(id), {
          signal: request.signal,
        })
        if (current !== generation) return
        if (
          !data.id ||
          !data.userId ||
          (data.name != null && typeof data.name !== 'string') ||
          String(data.id) !== String(id) ||
          localStorage.getItem('selectedCompany') !== String(id)
        )
          throw Error()
        show(data)
      } catch {
        if (current === generation)
          el.textContent =
            'Unternehmensprofil nicht verfügbar. Bitte Auswahl und Berechtigung prüfen und die Seite neu laden.'
      }
    }
    const changing = api.on('company:changing', reset)
    const changed = api.on('company:changed', ({ companyId }) => load(companyId))
    const storage = (e) => {
      if (!e.key || ['selectedCompany', 'auth.token', 'isAdminMode'].includes(e.key)) {
        reset()
        el.textContent = 'Die Sitzung wurde in einem anderen Tab geändert. Bitte neu laden.'
      }
    }
    window.addEventListener('storage', storage)
    el.disposeStudio = () => {
      changing()
      changed()
      window.removeEventListener('storage', storage)
      reset()
    }
    load(localStorage.getItem('selectedCompany'))
  },
  beforeUnmount() {
    this.$el.disposeStudio?.()
  },
  render() {
    return h('div', { class: 'studio-host' })
  },
})
window.InvoiceShelf.booting((_app, _router, api) =>
  api.registerPage({
    id: 'template-editor.index',
    module: 'template-editor',
    path: '',
    meta: { ability: 'template-editor:view' },
    component: hostPage(api),
  }),
)
