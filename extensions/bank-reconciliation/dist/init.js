(() => {
const Vue = window.__invoiceshelf_vue
const css = ".br {\n  --line: #dce3ed;\n  --muted: #52647a;\n  --card: white;\n  --accent: #1854bd;\n  --tint: #edf5ff;\n  --green: #107655;\n  color: #17283f;\n  margin: auto;\n  max-width: 1220px;\n  padding: clamp(12px, 3vw, 40px);\n  font: 14px/1.55 system-ui;\n  overflow-wrap: anywhere;\n}\n.dark .br {\n  --line: #394960;\n  --muted: #bdcadd;\n  --card: #172233;\n  --accent: #9dc6ff;\n  --tint: #233857;\n  --green: #61d6ac;\n  color: #eef3ff;\n}\n.br * {\n  box-sizing: border-box;\n}\n.br fieldset {\n  margin: 0;\n  padding: 0;\n  min-width: 0;\n  border: none;\n}\n.br :is(header, .bar, nav) {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n.br header {\n  justify-content: space-between;\n  margin-bottom: 18px;\n}\n.br :is(p, h1, h2) {\n  margin: 0;\n}\n.br h1 {\n  font-size: 29px;\n  font-weight: 650;\n  letter-spacing: -0.7px;\n}\n.br h2 {\n  font-size: 18px;\n  font-weight: 600;\n}\n.br :is(small, p) {\n  color: var(--muted);\n  display: block;\n}\n.br small {\n  font-size: 13px;\n  margin-top: 3px;\n}\n.br :is(button, input:not([type='checkbox']), select) {\n  max-width: 100%;\n  font: inherit;\n  background: var(--card);\n  border: 1px solid var(--line);\n  border-radius: 8px;\n  color: inherit;\n  padding: 8px 12px;\n}\n.br :is(summary, button) {\n  font-weight: 550;\n  cursor: pointer;\n}\n.br :is(button:hover, a, summary) {\n  color: var(--accent);\n}\n.br button.primary {\n  background: #1854bd;\n  border-color: transparent;\n  color: white;\n}\n.br :disabled:not(fieldset) {\n  opacity: 0.52;\n  cursor: default;\n}\n.br nav {\n  gap: 4px;\n  margin: 12px 0;\n}\n.br nav button {\n  border: 0;\n  background: transparent;\n  color: var(--muted);\n}\n.br nav [aria-pressed='true'],\n.br tr.active {\n  background: var(--tint);\n  color: var(--accent);\n}\n.br .panel {\n  border: 1px solid var(--line);\n  background: var(--card);\n  border-radius: 12px;\n  margin: 16px 0;\n  padding: 20px;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: 14px;\n}\n.br .scroll {\n  overflow: auto;\n}\n.br .scroll.panel {\n  display: block;\n  padding: 0;\n}\n.br .scroll > p {\n  padding: 24px;\n}\n.br table {\n  width: 100%;\n  border-collapse: collapse;\n  text-align: left;\n  font: inherit;\n  font-variant-numeric: tabular-nums;\n}\n.br :is(td, th) {\n  padding: 15px 16px;\n  vertical-align: middle;\n  white-space: nowrap;\n}\n.br td {\n  border-top: 1px solid var(--line);\n}\n.br :is(td, th):nth-child(2) {\n  min-width: 195px;\n  white-space: normal;\n}\n.br td:nth-child(4) {\n  min-width: 155px;\n  white-space: normal;\n}\n.br td:nth-child(3) {\n  font-weight: 600;\n  text-align: right;\n}\n.br th {\n  font-weight: 550;\n  color: var(--muted);\n  font-size: 13px;\n}\n.br th:nth-child(3) {\n  text-align: right;\n}\n.br :is(.credit, .linked, .booked, .good) {\n  color: var(--green);\n}\n.br :is(.possible, .warn) {\n  color: #984406;\n}\n.dark .br :is(.possible, .warn) {\n  color: #ffbf78;\n}\n.br :is(.warn, .good) {\n  padding: 12px;\n  background: var(--tint);\n  border-radius: 8px;\n  margin-bottom: 8px;\n}\n.br .mapping {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(205px, 100%), 1fr));\n  gap: 14px;\n}\n.br label select {\n  display: block;\n  margin-top: 5px;\n  width: 100%;\n}\n@media (max-width: 680px) {\n  .br .panel.scroll table,\n  .br .panel.scroll tbody {\n    display: block;\n  }\n  .br .panel.scroll thead {\n    position: absolute;\n    clip-path: inset(100%);\n  }\n  .br .panel.scroll tr {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n    padding: 14px;\n    gap: 7px;\n    border-top: 1px solid var(--line);\n  }\n  .br .panel.scroll td {\n    border: 0;\n    min-width: 0;\n    padding: 0;\n    white-space: normal;\n  }\n  .br .panel.scroll td:nth-child(2) {\n    grid-column: 1/-1;\n  }\n  .br .panel.scroll td:nth-child(3) {\n    grid-area: 1/2;\n  }\n}\n.br {\n  font-family: inherit;\n  --accent: var(--kontor-accent, #5042ce);\n  --tint: #f0efff;\n}\n.br :is(button, input:not([type='checkbox']), select) {\n  min-height: 44px;\n}\n.br :is(button, select, input, summary, h2):focus-visible {\n  outline: 3px solid var(--kontor-focus, var(--accent));\n  outline-offset: 3px;\n}\n.br h2 {\n  scroll-margin: 100px;\n}\n.br .decision {\n  border-left: 4px solid var(--accent);\n}\n.br .decision header {\n  margin: 0;\n}\n.br .stamp {\n  margin-left: auto;\n}\n.br nav {\n  gap: 8px;\n  margin: 26px 0 12px;\n}\n.br nav button {\n  border-color: transparent;\n  background: transparent;\n}\n.br nav button[aria-pressed='true'] {\n  color: var(--accent);\n  background: var(--tint);\n  font-weight: 650;\n}\n.br button.primary {\n  background: var(--kontor-accent, #5042ce);\n}\n.br button:not(:disabled):hover {\n  box-shadow: inset 0 0 0 1px var(--accent);\n}\n.br button.primary:hover {\n  background: #4033b0;\n  color: white;\n}\n.br td span {\n  font-weight: 600;\n}\n.br td .open {\n  color: var(--accent);\n}\n.br td .held,\n.br td .ignored {\n  color: var(--muted);\n}\n.br .scroll.panel td:nth-child(4) {\n  max-width: 250px;\n}\n.br .scroll.panel td:nth-child(2) {\n  max-width: 400px;\n}\n.br td:last-child {\n  text-align: right;\n}\n.br :is(input, select, button, .bar, header > *) {\n  min-width: 0;\n  max-width: 100%;\n}\n.br .scroll:not(.panel) td:nth-child(3) {\n  white-space: normal;\n  min-width: 170px;\n  text-align: left;\n  overflow-wrap: anywhere;\n}\n.br .scroll:not(.panel) td:nth-child(5) {\n  white-space: normal;\n  min-width: 160px;\n  text-align: left;\n}\n.br .scroll:not(.panel) td:nth-child(2) {\n  min-width: 105px;\n}\n@media (max-width: 680px) {\n  .br .stamp {\n    margin: 0;\n    width: 100%;\n  }\n  .br nav {\n    gap: 3px;\n  }\n  .br nav button {\n    padding-inline: 7px;\n  }\n  .br .scroll.panel td:nth-child(3) {\n    max-width: 155px;\n  }\n  .br .scroll.panel td:nth-child(2) {\n    max-width: 100%;\n  }\n  .br header .bar {\n    width: 100%;\n  }\n  .br header select {\n    width: 100%;\n  }\n  .br .decision {\n    padding: 14px;\n  }\n}\n.br dialog.decision {\n  position: fixed;\n  inset: 0 0 0 auto;\n  margin: 0;\n  padding: 0;\n  width: min(510px, 100vw);\n  height: 100dvh;\n  max-height: 100dvh;\n  max-width: 100vw;\n  background: var(--card);\n  color: inherit;\n  border: 0;\n  box-shadow: -12px 0 48px #07162a21;\n  overflow: hidden;\n}\n.br dialog.decision[open] {\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr) auto;\n}\n.br dialog.decision::backdrop {\n  background: #10203947;\n}\n.br dialog.wide {\n  width: min(1060px, 94vw);\n}\n.br .drawer-head,\n.br .actions {\n  padding: 16px 22px;\n  gap: 10px;\n  border-bottom: 1px solid var(--line);\n  margin: 0;\n}\n.br .drawer-head div {\n  flex: 1;\n  min-width: 0;\n}\n.br .drawer-head h2 {\n  font-size: 20px;\n  line-height: 1.32;\n}\n.br .actions {\n  border-top: 1px solid var(--line);\n  border-bottom: 0;\n}\n.br .actions .primary {\n  margin-left: auto;\n}\n.br .review-body {\n  overflow: auto;\n  overscroll-behavior: contain;\n}\n.br .review-fields {\n  padding: 20px;\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n.br .review-fields > * {\n  margin: 0 0 12px;\n  display: block;\n}\n.br .review-fields > small {\n  margin-bottom: 3px;\n}\n.br .review-fields > p {\n  color: inherit;\n}\n.br .wide .review-body {\n  display: grid;\n  grid-template-columns: minmax(320px, 36%) minmax(0, 1fr);\n  grid-template-rows: minmax(0, 1fr);\n}\n.br .wide .review-fields {\n  overflow: auto;\n}\n.br .original {\n  display: flex;\n  flex-direction: column;\n  background: var(--tint);\n  padding: 14px;\n  min-width: 0;\n}\n.br .original .bar {\n  margin-bottom: 12px;\n}\n.br .original strong {\n  flex: 1;\n  min-width: 70px;\n}\n.br .paper {\n  display: block;\n  min-height: 0;\n  flex: 1;\n  overflow: auto;\n  align-items: start;\n}\n.br .paper iframe {\n  border: 0;\n  width: 100%;\n  height: 100%;\n  min-height: 300px;\n  background: white;\n}\n.br .paper img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  object-position: top;\n}\n.br .paper.zoom img {\n  height: auto;\n  width: 175%;\n  max-width: none;\n  max-height: none;\n}\n.br .comparison {\n  padding: 0;\n}\n.br .comparison div {\n  display: grid;\n  grid-template-columns: 37% 1fr;\n  padding: 10px 0;\n  border-bottom: 1px solid var(--line);\n  gap: 10px;\n}\n.br .comparison dt {\n  color: var(--muted);\n}\n.br .comparison dd {\n  margin: 0;\n  font-weight: 550;\n}\n.br .rank {\n  font-weight: 600;\n  color: var(--accent);\n  padding-top: 8px;\n}\n.br .candidates {\n  max-height: 220px;\n  overflow: auto;\n  padding: 5px;\n}\n.br .candidates button {\n  width: 100%;\n  text-align: left;\n  margin-bottom: 6px;\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.br .candidates button[aria-pressed='true'] {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.br .recommend {\n  display: inline-block;\n  color: var(--green);\n  font-size: 13px;\n  margin-left: 6px;\n}\n.br .ai-setting {\n  display: block;\n  margin: 20px 0;\n}\n.br .meta {\n  margin-top: 20px;\n}\n.br .meta > * {\n  margin: 10px 0;\n  display: block;\n}\n.br .meta summary {\n  display: list-item;\n}\n.br .actions button,\n.br .drawer-head button {\n  min-height: 42px;\n}\n.br nav button.primary {\n  color: white;\n  background: #5042ce;\n}\n@media (max-width: 820px) {\n  .br dialog.wide {\n    width: 100vw;\n  }\n  .br .wide .review-body {\n    display: block;\n  }\n  .br .wide .review-fields {\n    overflow: visible;\n  }\n  .br .original {\n    height: 74dvh;\n    min-height: 420px;\n  }\n  .br .actions,\n  .br .drawer-head {\n    padding: 10px;\n    gap: 6px;\n  }\n  .br .actions button {\n    padding: 8px;\n  }\n  .br .actions .primary {\n    flex-grow: 1;\n  }\n  .br .drawer-head h2 {\n    font-size: 16px;\n  }\n}\n"
const renderPage = (()=>{ const { createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, vModelSelect: _vModelSelect, withDirectives: _withDirectives, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, vModelText: _vModelText, withModifiers: _withModifiers, vModelCheckbox: _vModelCheckbox, normalizeClass: _normalizeClass, withKeys: _withKeys } = Vue

return function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("main", {
    class: "br",
    "aria-busy": _ctx.busy
  }, [
    _createElementVNode("header", null, [
      _createElementVNode("div", null, [
        _createElementVNode("h1", null, "Banking"),
        _createElementVNode("p", null, "Eingänge Rechnungen zuordnen und Ausgänge mit Belegen verknüpfen.")
      ]),
      (_ctx.data)
        ? (_openBlock(), _createElementBlock("div", {
            key: 0,
            class: "bar"
          }, [
            (_ctx.data.accounts.length)
              ? _withDirectives((_openBlock(), _createElementBlock("select", {
                  key: 0,
                  "aria-label": "Bankkonto",
                  "onUpdate:modelValue": $event => ((_ctx.account) = $event),
                  onChange: $event => (_ctx.change()),
                  disabled: _ctx.busy||!!_ctx.form
                }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.data.accounts, (a) => {
                    return (_openBlock(), _createElementBlock("option", {
                      value: a.id
                    }, _toDisplayString(a.name), 9 /* TEXT, PROPS */, ["value"]))
                  }), 256 /* UNKEYED_FRAGMENT */))
                ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange", "disabled"])), [
                  [_vModelSelect, _ctx.account]
                ])
              : _createCommentVNode("v-if", true),
            (_ctx.data.rights.import && _ctx.account && !_ctx.form)
              ? (_openBlock(), _createElementBlock("button", {
                  key: 1,
                  onClick: $event => (_ctx.adding=!_ctx.adding),
                  disabled: _ctx.busy
                }, _toDisplayString(_ctx.adding?'Abbrechen':'+ Konto'), 9 /* TEXT, PROPS */, ["onClick", "disabled"]))
              : _createCommentVNode("v-if", true),
            (_ctx.data.rights.import && _ctx.account && !_ctx.form)
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                  (_ctx.data.rights.qonto)
                    ? (_openBlock(), _createElementBlock("button", {
                        key: 0,
                        "aria-expanded": _ctx.showDates,
                        disabled: _ctx.busy,
                        onClick: $event => (_ctx.showDates=!_ctx.showDates)
                      }, _toDisplayString(_ctx.showDates?'Zeitraum schließen':'Qonto abrufen'), 9 /* TEXT, PROPS */, ["aria-expanded", "disabled", "onClick"]))
                    : _createCommentVNode("v-if", true),
                  _createElementVNode("input", {
                    type: "file",
                    ref: "picker",
                    hidden: "",
                    accept: ".csv,.xml,text/csv,application/xml",
                    onChange: _ctx.file
                  }, null, 40 /* PROPS, NEED_HYDRATION */, ["onChange"]),
                  _createElementVNode("button", {
                    class: "primary",
                    disabled: _ctx.busy,
                    onClick: $event => (_ctx.$refs.picker.click())
                  }, "Datei importieren", 8 /* PROPS */, ["disabled", "onClick"])
                ], 64 /* STABLE_FRAGMENT */))
              : _createCommentVNode("v-if", true)
          ]))
        : _createCommentVNode("v-if", true)
    ]),
    (_ctx.error)
      ? (_openBlock(), _createElementBlock("p", {
          key: 0,
          role: "alert",
          class: "warn"
        }, [
          _createTextVNode(_toDisplayString(_ctx.error) + " ", 1 /* TEXT */),
          _createElementVNode("button", {
            disabled: _ctx.busy,
            onClick: _ctx.refresh
          }, "Neu laden", 8 /* PROPS */, ["disabled", "onClick"])
        ]))
      : _createCommentVNode("v-if", true),
    (_ctx.notice)
      ? (_openBlock(), _createElementBlock("p", {
          key: 1,
          role: "status",
          class: "good"
        }, _toDisplayString(_ctx.notice), 1 /* TEXT */))
      : _createCommentVNode("v-if", true),
    (_ctx.busy)
      ? (_openBlock(), _createElementBlock("p", {
          key: 2,
          role: "status"
        }, "Daten werden geprüft …"))
      : _createCommentVNode("v-if", true),
    (_ctx.data)
      ? (_openBlock(), _createElementBlock("fieldset", {
          key: 3,
          disabled: _ctx.busy
        }, [
          ((!_ctx.account || _ctx.adding) && _ctx.data.rights.import)
            ? (_openBlock(), _createElementBlock("form", {
                key: 0,
                onSubmit: _withModifiers(_ctx.add, ["prevent"]),
                class: "panel"
              }, [
                _createElementVNode("h2", null, "Bankkonto hinzufügen"),
                _createElementVNode("p", null, "Für jedes Konto einmal anlegen. CSV und API müssen dasselbe Konto verwenden."),
                _createElementVNode("div", { class: "bar" }, [
                  _withDirectives(_createElementVNode("input", {
                    "aria-label": "Kontoname",
                    maxlength: "64",
                    required: "",
                    "onUpdate:modelValue": $event => ((_ctx.name) = $event),
                    placeholder: "z. B. Kontist Hauptkonto"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.name]
                  ]),
                  _createElementVNode("button", {
                    class: "primary",
                    disabled: !_ctx.name.trim()
                  }, "Konto anlegen", 8 /* PROPS */, ["disabled"])
                ])
              ], 40 /* PROPS, NEED_HYDRATION */, ["onSubmit"]))
            : _createCommentVNode("v-if", true),
          (!_ctx.account&&!_ctx.data.rights.import)
            ? (_openBlock(), _createElementBlock("p", { key: 1 }, "Es ist kein Konto eingerichtet. Personen mit Importrecht können ein Konto anlegen."))
            : _createCommentVNode("v-if", true),
          (_ctx.data.rights.qonto && _ctx.showDates && !_ctx.form)
            ? (_openBlock(), _createElementBlock("form", {
                key: 2,
                class: "bar panel",
                onSubmit: _withModifiers(_ctx.qonto, ["prevent"])
              }, [
                _createElementVNode("label", null, [
                  _createTextVNode("Von "),
                  _withDirectives(_createElementVNode("input", {
                    required: "",
                    type: "date",
                    "onUpdate:modelValue": $event => ((_ctx.from) = $event)
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.from]
                  ])
                ]),
                _createElementVNode("label", null, [
                  _createTextVNode("Bis "),
                  _withDirectives(_createElementVNode("input", {
                    required: "",
                    type: "date",
                    min: _ctx.from,
                    "onUpdate:modelValue": $event => ((_ctx.to) = $event)
                  }, null, 8 /* PROPS */, ["min", "onUpdate:modelValue"]), [
                    [_vModelText, _ctx.to]
                  ])
                ]),
                _createElementVNode("button", { class: "primary" }, "Vorschau laden"),
                _createElementVNode("small", null, "Abgeschlossene Umsätze · maximal 31 Tage")
              ], 40 /* PROPS, NEED_HYDRATION */, ["onSubmit"]))
            : _createCommentVNode("v-if", true),
          (_ctx.form)
            ? (_openBlock(), _createElementBlock("section", {
                key: 3,
                class: "panel"
              }, [
                _createElementVNode("header", null, [
                  _createElementVNode("h2", null, [
                    _createTextVNode("Import für " + _toDisplayString(_ctx.accountName), 1 /* TEXT */),
                    _createElementVNode("small", null, _toDisplayString(_ctx.filename), 1 /* TEXT */)
                  ]),
                  _createElementVNode("button", {
                    onClick: $event => (_ctx.form=_ctx.preview=null)
                  }, "Abbrechen", 8 /* PROPS */, ["onClick"])
                ]),
                (_ctx.form.csv)
                  ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                      _createElementVNode("div", { class: "mapping" }, [
                        _createElementVNode("label", null, [
                          _createTextVNode("Trennzeichen"),
                          _withDirectives(_createElementVNode("select", {
                            "onUpdate:modelValue": $event => ((_ctx.form.delimiter) = $event),
                            onChange: $event => {_ctx.form.map={};_ctx.remap()}
                          }, [
                            _createElementVNode("option", { value: "comma" }, "Komma"),
                            _createElementVNode("option", { value: "semicolon" }, "Semikolon"),
                            _createElementVNode("option", { value: "tab" }, "Tabulator")
                          ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                            [_vModelSelect, _ctx.form.delimiter]
                          ])
                        ]),
                        (_ctx.preview)
                          ? (_openBlock(true), _createElementBlock(_Fragment, { key: 0 }, _renderList(_ctx.columns, (label, key) => {
                              return (_openBlock(), _createElementBlock("label", null, [
                                _createTextVNode(_toDisplayString(label), 1 /* TEXT */),
                                _withDirectives(_createElementVNode("select", {
                                  "onUpdate:modelValue": $event => ((_ctx.form.map[key]) = $event),
                                  onChange: $event => (_ctx.remap())
                                }, [
                                  _createElementVNode("option", { value: null }, "Nicht zugeordnet"),
                                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.preview.profile.headers, (h, i) => {
                                    return (_openBlock(), _createElementBlock("option", { value: i }, _toDisplayString(i+1) + " · " + _toDisplayString(h), 9 /* TEXT, PROPS */, ["value"]))
                                  }), 256 /* UNKEYED_FRAGMENT */))
                                ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                                  [_vModelSelect, _ctx.form.map[key]]
                                ])
                              ]))
                            }), 256 /* UNKEYED_FRAGMENT */))
                          : _createCommentVNode("v-if", true)
                      ]),
                      (_ctx.form.map.currency==null||_ctx.form.map.status==null)
                        ? (_openBlock(), _createElementBlock("label", { key: 0 }, [
                            _withDirectives(_createElementVNode("input", {
                              type: "checkbox",
                              "onUpdate:modelValue": $event => ((_ctx.form.booked_eur) = $event),
                              onChange: $event => (_ctx.remap())
                            }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                              [_vModelCheckbox, _ctx.form.booked_eur]
                            ]),
                            _createTextVNode(" Für fehlende Angaben bestätige ich gebuchte Umsätze in EUR.")
                          ]))
                        : _createCommentVNode("v-if", true)
                    ], 64 /* STABLE_FRAGMENT */))
                  : _createCommentVNode("v-if", true),
                (_ctx.preview?.profile.ending)
                  ? (_openBlock(), _createElementBlock("p", { key: 1 }, "CAMT.053 · IBAN endet auf " + _toDisplayString(_ctx.preview.profile.ending) + " · Bitte mit dem ausgewählten Konto vergleichen.", 1 /* TEXT */))
                  : _createCommentVNode("v-if", true),
                (_ctx.preview)
                  ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.preview.errors.slice(0,10), (msg) => {
                        return (_openBlock(), _createElementBlock("p", { class: "warn" }, _toDisplayString(msg), 1 /* TEXT */))
                      }), 256 /* UNKEYED_FRAGMENT */)),
                      (_ctx.preview.errors.length>10)
                        ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Weitere Fehler: " + _toDisplayString(_ctx.preview.errors.length-10), 1 /* TEXT */))
                        : _createCommentVNode("v-if", true),
                      _createElementVNode("header", null, [
                        _createElementVNode("strong", null, _toDisplayString(_ctx.preview.added) + " neu · " + _toDisplayString(_ctx.preview.rows.filter(r=>r.skip).length) + " übersprungen · " + _toDisplayString(_ctx.preview.rows.filter(r=>r.possible).length) + " mögliche Dubletten · " + _toDisplayString(_ctx.preview.rows.filter(r=>r.document).length) + " Belege", 1 /* TEXT */),
                        _createElementVNode("button", {
                          class: "primary",
                          disabled: !!_ctx.preview.errors.length||!_ctx.preview.added,
                          onClick: _ctx.commit
                        }, "Import bestätigen", 8 /* PROPS */, ["disabled", "onClick"])
                      ]),
                      _createElementVNode("p", null, "Beim Import werden die angezeigten Belege verknüpft. Zahlungen müssen Sie separat bestätigen. Prüfen Sie Konto und Vorzeichen."),
                      _createElementVNode("div", { class: "scroll" }, [
                        _createElementVNode("table", null, [
                          _createElementVNode("thead", null, [
                            _createElementVNode("tr", null, [
                              _createElementVNode("th", null, "Zeile"),
                              _createElementVNode("th", null, "Datum"),
                              _createElementVNode("th", null, "Partner und Zweck"),
                              _createElementVNode("th", null, "Betrag"),
                              _createElementVNode("th", null, "Vorschau")
                            ])
                          ]),
                          _createElementVNode("tbody", null, [
                            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.preview.rows.slice(_ctx.previewPage*25,_ctx.previewPage*25+25), (r) => {
                              return (_openBlock(), _createElementBlock("tr", null, [
                                _createElementVNode("td", null, _toDisplayString(r.line), 1 /* TEXT */),
                                _createElementVNode("td", null, _toDisplayString(_ctx.date(r.day)), 1 /* TEXT */),
                                _createElementVNode("td", null, [
                                  _createTextVNode(_toDisplayString(r.payer), 1 /* TEXT */),
                                  _createElementVNode("small", null, _toDisplayString(r.reference), 1 /* TEXT */)
                                ]),
                                _createElementVNode("td", null, _toDisplayString(_ctx.signed(r)), 1 /* TEXT */),
                                _createElementVNode("td", null, _toDisplayString(r.skip||(r.possible?'Dublette prüfen':r.document?'Beleg wird verknüpft · '+r.documentLabel:r.why)), 1 /* TEXT */)
                              ]))
                            }), 256 /* UNKEYED_FRAGMENT */))
                          ])
                        ])
                      ]),
                      (_ctx.preview.rows.length>25)
                        ? (_openBlock(), _createElementBlock("div", {
                            key: 1,
                            class: "bar"
                          }, [
                            _createElementVNode("button", {
                              disabled: !_ctx.previewPage,
                              onClick: $event => (_ctx.previewPage--)
                            }, "Zurück", 8 /* PROPS */, ["disabled", "onClick"]),
                            _createTextVNode(_toDisplayString(_ctx.previewPage+1) + " / " + _toDisplayString(Math.ceil(_ctx.preview.rows.length/25)), 1 /* TEXT */),
                            _createElementVNode("button", {
                              disabled: (_ctx.previewPage+1)*25>=_ctx.preview.rows.length,
                              onClick: $event => (_ctx.previewPage++)
                            }, "Weiter", 8 /* PROPS */, ["disabled", "onClick"])
                          ]))
                        : _createCommentVNode("v-if", true)
                    ], 64 /* STABLE_FRAGMENT */))
                  : _createCommentVNode("v-if", true)
              ]))
            : (_ctx.account)
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
                  _createElementVNode("nav", { "aria-label": "Umsatzansicht" }, [
                    (_ctx.data.reviewCount && _ctx.data.rights.book)
                      ? (_openBlock(), _createElementBlock("button", {
                          key: 0,
                          class: "primary",
                          onClick: $event => (_ctx.startReview())
                        }, "Belege prüfen (" + _toDisplayString(_ctx.data.reviewCount) + ")", 9 /* TEXT, PROPS */, ["onClick"]))
                      : _createCommentVNode("v-if", true),
                    (_ctx.data.counts.linked)
                      ? (_openBlock(), _createElementBlock("button", {
                          key: 1,
                          "aria-pressed": _ctx.filter==='linked',
                          onClick: $event => (_ctx.startReview('linked'))
                        }, "Verknüpfte Belege (" + _toDisplayString(_ctx.data.counts.linked) + ")", 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
                      : _createCommentVNode("v-if", true),
                    _createElementVNode("button", {
                      "aria-pressed": _ctx.filter==='all',
                      onClick: $event => (_ctx.change())
                    }, "Alle Umsätze", 8 /* PROPS */, ["aria-pressed", "onClick"]),
                    _createElementVNode("button", {
                      "aria-pressed": _ctx.filter==='open',
                      onClick: $event => (_ctx.change('open'))
                    }, "Zu prüfen (" + _toDisplayString(_ctx.pending) + ")", 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]),
                    _createElementVNode("select", {
                      "aria-label": "Weitere Filter",
                      value: _ctx.tabs[_ctx.filter]?_ctx.filter:'',
                      onChange: $event => (_ctx.change($event.target.value||'all'))
                    }, [
                      _createElementVNode("option", { value: "" }, "Weitere Filter"),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.tabs, (label, key) => {
                        return (_openBlock(), _createElementBlock("option", { value: key }, _toDisplayString(label), 9 /* TEXT, PROPS */, ["value"]))
                      }), 256 /* UNKEYED_FRAGMENT */))
                    ], 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"]),
                    (_ctx.data.history.length)
                      ? (_openBlock(), _createElementBlock("small", {
                          key: 2,
                          class: "stamp"
                        }, "Letzter Import · " + _toDisplayString(_ctx.data.history[0].source.toUpperCase()) + " · " + _toDisplayString(_ctx.date(_ctx.data.history[0].created_at.slice(0,10))), 1 /* TEXT */))
                      : _createCommentVNode("v-if", true)
                  ]),
                  (_ctx.selected)
                    ? (_openBlock(), _createElementBlock("dialog", {
                        key: 0,
                        ref: "drawer",
                        "aria-labelledby": "review-title",
                        class: _normalizeClass(["decision", {wide:_ctx.doc}]),
                        onCancel: _withModifiers(_ctx.closeDetails, ["prevent"]),
                        onKeydown: _withKeys(_withModifiers(_ctx.closeDetails, ["stop","prevent"]), ["esc"])
                      }, [
                        _createElementVNode("header", { class: "drawer-head" }, [
                          _createElementVNode("div", null, [
                            _createElementVNode("small", null, _toDisplayString(_ctx.accountName) + " · " + _toDisplayString(_ctx.date(_ctx.selected.day)) + " · " + _toDisplayString(_ctx.stateLabels[_ctx.selected.state]), 1 /* TEXT */),
                            _createElementVNode("h2", {
                              id: "review-title",
                              ref: "detailTitle",
                              tabindex: "-1"
                            }, _toDisplayString(_ctx.selected.payer||'Umsatz') + " · " + _toDisplayString(_ctx.signed(_ctx.selected)), 513 /* TEXT, NEED_PATCH */)
                          ]),
                          _createElementVNode("button", { onClick: _ctx.closeDetails }, "Schließen", 8 /* PROPS */, ["onClick"])
                        ]),
                        _createElementVNode("div", {
                          class: "review-body",
                          ref: "detailBody"
                        }, [
                          _createElementVNode("div", {
                            class: "review-fields",
                            ref: "fields"
                          }, [
                            (_ctx.error)
                              ? (_openBlock(), _createElementBlock("p", {
                                  key: 0,
                                  role: "alert",
                                  class: "warn"
                                }, _toDisplayString(_ctx.error), 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                            (_ctx.notice)
                              ? (_openBlock(), _createElementBlock("p", {
                                  key: 1,
                                  role: "status",
                                  class: "good"
                                }, _toDisplayString(_ctx.notice), 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("small", null, "Verwendungszweck"),
                            _createElementVNode("p", null, _toDisplayString(_ctx.selected.reference||'Kein Verwendungszweck'), 1 /* TEXT */),
                            (_ctx.selected.state==='held')
                              ? (_openBlock(), _createElementBlock("p", {
                                  key: 2,
                                  class: "warn"
                                }, _toDisplayString(_ctx.selected.why) + " · Für diesen Umsatz ist kein Abgleich möglich. Prüfen Sie den Originalauszug.", 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                            (!_ctx.data.rights.book && ['possible','open'].includes(_ctx.selected.state))
                              ? (_openBlock(), _createElementBlock("p", { key: 3 }, "Für die Zuordnung benötigen Sie das Buchungsrecht."))
                              : _createCommentVNode("v-if", true),
                            (_ctx.selected.reason)
                              ? (_openBlock(), _createElementBlock("p", { key: 4 }, _toDisplayString(_ctx.selected.reason), 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                            (_ctx.selected.state==='possible')
                              ? (_openBlock(), _createElementBlock("p", {
                                  key: 5,
                                  class: "warn"
                                }, "Mögliche Doppelung. Vergleichen Sie Datum, Betrag und Verwendungszweck mit bestehenden Umsätzen."))
                              : _createCommentVNode("v-if", true),
                            (_ctx.canDecide && _ctx.selected.state==='possible')
                              ? (_openBlock(), _createElementBlock("label", { key: 6 }, [
                                  _withDirectives(_createElementVNode("input", {
                                    type: "checkbox",
                                    "onUpdate:modelValue": $event => ((_ctx.distinct) = $event)
                                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                    [_vModelCheckbox, _ctx.distinct]
                                  ]),
                                  _createTextVNode(" Getrennte Bankbuchung geprüft")
                                ]))
                              : _createCommentVNode("v-if", true),
                            (_ctx.canDecide && _ctx.selected.cents>0)
                              ? (_openBlock(), _createElementBlock(_Fragment, { key: 7 }, [
                                  _createElementVNode("p", null, _toDisplayString(_ctx.selected.why), 1 /* TEXT */),
                                  (_ctx.data.choices.length>15)
                                    ? (_openBlock(), _createElementBlock("label", { key: 0 }, [
                                        _createTextVNode("Rechnung suchen "),
                                        _withDirectives(_createElementVNode("input", {
                                          type: "search",
                                          "onUpdate:modelValue": $event => ((_ctx.invoiceQuery) = $event),
                                          onInput: $event => (_ctx.invoice=null),
                                          placeholder: "Nummer oder Kundenname"
                                        }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                          [_vModelText, _ctx.invoiceQuery]
                                        ])
                                      ]))
                                    : _createCommentVNode("v-if", true),
                                  (!_ctx.invoiceResults.length)
                                    ? (_openBlock(), _createElementBlock("p", { key: 1 }, _toDisplayString(_ctx.invoiceQuery?'Keine Treffer. Prüfen Sie Nummer oder Kundenname.':'Keine offenen, versandten Rechnungen in EUR verfügbar.'), 1 /* TEXT */))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.invoiceResults.length>50)
                                    ? (_openBlock(), _createElementBlock("small", { key: 2 }, "Die ersten 50 Treffer werden angezeigt. Mit der Suche können Sie die Auswahl eingrenzen."))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.invoiceResults.length)
                                    ? (_openBlock(), _createElementBlock("label", { key: 3 }, [
                                        _createTextVNode("Rechnung"),
                                        _withDirectives(_createElementVNode("select", {
                                          "onUpdate:modelValue": $event => ((_ctx.invoice) = $event)
                                        }, [
                                          _createElementVNode("option", { value: null }, "Rechnung wählen"),
                                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.invoiceResults.slice(0,50), (c) => {
                                            return (_openBlock(), _createElementBlock("option", {
                                              disabled: c.due<_ctx.selected.cents,
                                              value: c.id
                                            }, _toDisplayString(c.number) + " · " + _toDisplayString(c.customer) + " · " + _toDisplayString(_ctx.money(c.due)) + " offen", 9 /* TEXT, PROPS */, ["disabled", "value"]))
                                          }), 256 /* UNKEYED_FRAGMENT */))
                                        ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                          [_vModelSelect, _ctx.invoice]
                                        ])
                                      ]))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.choice)
                                    ? (_openBlock(), _createElementBlock("p", { key: 4 }, "Offen nach Zuordnung: " + _toDisplayString(_ctx.money(_ctx.choice.due-_ctx.selected.cents)), 1 /* TEXT */))
                                    : _createCommentVNode("v-if", true)
                                ], 64 /* STABLE_FRAGMENT */))
                              : _createCommentVNode("v-if", true),
                            (_ctx.selected.cents<0 && (_ctx.canDecide || _ctx.selected.document))
                              ? (_openBlock(), _createElementBlock(_Fragment, { key: 8 }, [
                                  _createElementVNode("div", {
                                    class: "rank",
                                    "aria-live": "polite"
                                  }, [
                                    (_ctx.aiBusy && !_ctx.touched)
                                      ? (_openBlock(), _createElementBlock("span", { key: 0 }, "KI vergleicht Belege …"))
                                      : (_ctx.aiError)
                                        ? (_openBlock(), _createElementBlock("span", { key: 1 }, _toDisplayString(_ctx.aiError), 1 /* TEXT */))
                                        : (_ctx.aiDone && !_ctx.ai)
                                          ? (_openBlock(), _createElementBlock("span", { key: 2 }, "Keine eindeutige KI-Empfehlung."))
                                          : (_ctx.selected.document)
                                            ? (_openBlock(), _createElementBlock("span", { key: 3 }, _toDisplayString(_ctx.doc?'Bereits verknüpft':'Datei nicht verfügbar oder kein Zugriff.'), 1 /* TEXT */))
                                            : (_ctx.reviewDocs.length===1 && _ctx.doc)
                                              ? (_openBlock(), _createElementBlock("span", { key: 4 }, "Ein Beleg mit gleichem Betrag"))
                                              : (_ctx.reviewDocs.length)
                                                ? (_openBlock(), _createElementBlock("span", { key: 5 }, _toDisplayString(_ctx.ai===_ctx.receipt && _ctx.ai?'KI-Vorschlag prüfen':'Beleg auswählen') + " · " + _toDisplayString(_ctx.reviewDocs.length) + " Treffer", 1 /* TEXT */))
                                                : (_openBlock(), _createElementBlock("span", { key: 6 }, "Kein verfügbarer Beleg mit diesem Betrag. Prüfen Sie die Ausgaben oder gehen Sie weiter."))
                                  ]),
                                  (_ctx.selected.docs.some(d=>d.truncated))
                                    ? (_openBlock(), _createElementBlock("small", { key: 0 }, "Trefferliste gekürzt. Bitte Auswahl prüfen."))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.canDecide && (_ctx.reviewDocs.length>1 || !_ctx.doc))
                                    ? (_openBlock(), _createElementBlock("div", {
                                        key: 1,
                                        class: "candidates"
                                      }, [
                                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.reviewDocs, (d) => {
                                          return (_openBlock(), _createElementBlock("button", {
                                            key: d.key,
                                            "aria-pressed": _ctx.receipt===d.key,
                                            onClick: $event => (_ctx.pick(d.key))
                                          }, [
                                            _createElementVNode("strong", null, _toDisplayString(d.number||d.file), 1 /* TEXT */),
                                            _createTextVNode(" · " + _toDisplayString(_ctx.date(d.date)), 1 /* TEXT */),
                                            (_ctx.ai===d.key)
                                              ? (_openBlock(), _createElementBlock("span", {
                                                  key: 0,
                                                  class: "recommend"
                                                }, "KI-Vorschlag"))
                                              : _createCommentVNode("v-if", true),
                                            _createElementVNode("small", null, _toDisplayString(d.label||d.file), 1 /* TEXT */)
                                          ], 8 /* PROPS */, ["aria-pressed", "onClick"]))
                                        }), 128 /* KEYED_FRAGMENT */))
                                      ]))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.doc)
                                    ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                                        _createElementVNode("dl", { class: "comparison" }, [
                                          _createElementVNode("div", null, [
                                            _createElementVNode("dt", null, "Beleg"),
                                            _createElementVNode("dd", null, _toDisplayString(_ctx.doc.number||_ctx.doc.file), 1 /* TEXT */)
                                          ]),
                                          _createElementVNode("div", null, [
                                            _createElementVNode("dt", null, "Belegbetrag"),
                                            _createElementVNode("dd", null, [
                                              _createTextVNode(_toDisplayString(_ctx.money(_ctx.doc.cents,_ctx.doc.currency)) + " ", 1 /* TEXT */),
                                              (_ctx.doc.cents===-_ctx.selected.cents)
                                                ? (_openBlock(), _createElementBlock("span", {
                                                    key: 0,
                                                    class: "credit"
                                                  }, "✓ identisch"))
                                                : _createCommentVNode("v-if", true)
                                            ])
                                          ]),
                                          _createElementVNode("div", null, [
                                            _createElementVNode("dt", null, "Belegdatum"),
                                            _createElementVNode("dd", null, [
                                              _createTextVNode(_toDisplayString(_ctx.date(_ctx.doc.date)), 1 /* TEXT */),
                                              _createElementVNode("small", null, _toDisplayString(_ctx.dayDifference===0?'Gleicher Tag':Math.abs(_ctx.dayDifference)+' '+(Math.abs(_ctx.dayDifference)===1?'Tag':'Tage')+(_ctx.dayDifference>0?' vor Buchung':' nach Buchung')), 1 /* TEXT */)
                                            ])
                                          ]),
                                          (_ctx.doc.label)
                                            ? (_openBlock(), _createElementBlock("div", { key: 0 }, [
                                                _createElementVNode("dt", null, _toDisplayString(_ctx.doc.kind==='bill'?'Lieferant':'Notiz'), 1 /* TEXT */),
                                                _createElementVNode("dd", null, [
                                                  _createTextVNode(_toDisplayString(_ctx.doc.label), 1 /* TEXT */),
                                                  (_ctx.supplierMatches)
                                                    ? (_openBlock(), _createElementBlock("small", {
                                                        key: 0,
                                                        class: "credit"
                                                      }, "✓ Wie im Umsatz"))
                                                    : _createCommentVNode("v-if", true)
                                                ])
                                              ]))
                                            : _createCommentVNode("v-if", true),
                                          _createElementVNode("div", null, [
                                            _createElementVNode("dt", null, "Referenz"),
                                            _createElementVNode("dd", null, _toDisplayString(_ctx.doc.exact?'Im Verwendungszweck gefunden':'Nicht im Verwendungszweck'), 1 /* TEXT */)
                                          ])
                                        ]),
                                        _createElementVNode("small", null, "Angaben aus " + _toDisplayString(_ctx.doc.kind==='bill'?'der Eingangsrechnung':'der Ausgabe') + " in InvoiceShelf.", 1 /* TEXT */)
                                      ], 64 /* STABLE_FRAGMENT */))
                                    : _createCommentVNode("v-if", true),
                                  (_ctx.selected.document && _ctx.data.rights.book && _ctx.doc)
                                    ? (_openBlock(), _createElementBlock("button", {
                                        key: 3,
                                        onClick: $event => (_ctx.decide('unlink'))
                                      }, "Zuordnung lösen", 8 /* PROPS */, ["onClick"]))
                                    : _createCommentVNode("v-if", true)
                                ], 64 /* STABLE_FRAGMENT */))
                              : _createCommentVNode("v-if", true),
                            (_ctx.selected.invoice_id)
                              ? (_openBlock(), _createElementBlock("a", {
                                  key: 9,
                                  href: '/admin/invoices/'+_ctx.selected.invoice_id+'/view'
                                }, "Rechnung ansehen · Zahlung #" + _toDisplayString(_ctx.selected.payment_id), 9 /* TEXT, PROPS */, ["href"]))
                              : _createCommentVNode("v-if", true),
                            (_ctx.canDecide && _ctx.selected.state==='possible')
                              ? (_openBlock(), _createElementBlock("label", { key: 10 }, [
                                  _createTextVNode("Begründung "),
                                  _withDirectives(_createElementVNode("input", {
                                    "onUpdate:modelValue": $event => ((_ctx.reason) = $event),
                                    maxlength: "240",
                                    required: ""
                                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                    [_vModelText, _ctx.reason]
                                  ])
                                ]))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("details", { class: "meta" }, [
                              _createElementVNode("summary", null, "Weitere Angaben" + _toDisplayString(_ctx.canDecide?' und Ausschluss':''), 1 /* TEXT */),
                              _createElementVNode("p", null, "Import #" + _toDisplayString(_ctx.selected.batch) + " · Zeile " + _toDisplayString(_ctx.selected.line), 1 /* TEXT */),
                              (_ctx.selected.bank_id)
                                ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Bank-ID " + _toDisplayString(_ctx.selected.bank_id), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true),
                              (_ctx.canDecide)
                                ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                                    (_ctx.selected.state!=='possible')
                                      ? (_openBlock(), _createElementBlock("label", { key: 0 }, [
                                          _createTextVNode("Grund für Ausschluss "),
                                          _withDirectives(_createElementVNode("input", {
                                            "onUpdate:modelValue": $event => ((_ctx.reason) = $event),
                                            maxlength: "240"
                                          }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                            [_vModelText, _ctx.reason]
                                          ])
                                        ]))
                                      : _createCommentVNode("v-if", true),
                                    _createElementVNode("button", {
                                      disabled: !_ctx.reason.trim(),
                                      onClick: $event => (_ctx.decide('ignore'))
                                    }, "Vom Abgleich ausschließen", 8 /* PROPS */, ["disabled", "onClick"])
                                  ], 64 /* STABLE_FRAGMENT */))
                                : _createCommentVNode("v-if", true)
                            ])
                          ], 512 /* NEED_PATCH */),
                          (_ctx.doc)
                            ? (_openBlock(), _createElementBlock("section", {
                                key: 0,
                                class: "original"
                              }, [
                                _createElementVNode("div", { class: "bar" }, [
                                  _createElementVNode("strong", null, _toDisplayString(_ctx.doc.file), 1 /* TEXT */),
                                  (_ctx.asset && _ctx.assetType!=='application/pdf')
                                    ? (_openBlock(), _createElementBlock("button", {
                                        key: 0,
                                        onClick: $event => (_ctx.zoom=!_ctx.zoom)
                                      }, _toDisplayString(_ctx.zoom?'Einpassen':'Vergrößern'), 9 /* TEXT, PROPS */, ["onClick"]))
                                    : _createCommentVNode("v-if", true),
                                  _createElementVNode("button", { onClick: _ctx.download }, "Download", 8 /* PROPS */, ["onClick"])
                                ]),
                                _createElementVNode("div", {
                                  class: _normalizeClass(["paper", {zoom: _ctx.zoom}])
                                }, [
                                  (_ctx.reading)
                                    ? (_openBlock(), _createElementBlock("p", {
                                        key: 0,
                                        role: "status"
                                      }, "Original wird geladen …"))
                                    : (_ctx.previewError)
                                      ? (_openBlock(), _createElementBlock("p", {
                                          key: 1,
                                          role: "alert"
                                        }, _toDisplayString(_ctx.previewError), 1 /* TEXT */))
                                      : (_ctx.asset && _ctx.assetType==='application/pdf')
                                        ? (_openBlock(), _createElementBlock("iframe", {
                                            key: _ctx.asset,
                                            title: "Originalbeleg",
                                            referrerpolicy: "no-referrer",
                                            src: _ctx.asset+'#view=FitH'
                                          }, null, 8 /* PROPS */, ["src"]))
                                        : (_ctx.asset)
                                          ? (_openBlock(), _createElementBlock("img", {
                                              key: _ctx.asset,
                                              src: _ctx.asset,
                                              alt: 'Originalbeleg '+_ctx.doc.file,
                                              onError: $event => (_ctx.previewError='Bild nicht lesbar. Bitte herunterladen.')
                                            }, null, 40 /* PROPS, NEED_HYDRATION */, ["src", "alt", "onError"]))
                                          : _createCommentVNode("v-if", true)
                                ], 2 /* CLASS */)
                              ]))
                            : _createCommentVNode("v-if", true)
                        ], 512 /* NEED_PATCH */),
                        _createElementVNode("footer", { class: "bar actions" }, [
                          _createElementVNode("small", null, _toDisplayString((_ctx.page-1)*50+_ctx.position+1) + " / " + _toDisplayString(_ctx.data.total), 1 /* TEXT */),
                          (_ctx.position>0 || _ctx.page>1)
                            ? (_openBlock(), _createElementBlock("button", {
                                key: 0,
                                onClick: $event => (_ctx.step(-1))
                              }, "Zurück", 8 /* PROPS */, ["onClick"]))
                            : _createCommentVNode("v-if", true),
                          ((_ctx.page-1)*50+_ctx.position+1<_ctx.data.total)
                            ? (_openBlock(), _createElementBlock("button", {
                                key: 1,
                                onClick: $event => (_ctx.step(1))
                              }, _toDisplayString(_ctx.queue?'Überspringen':'Weiter'), 9 /* TEXT, PROPS */, ["onClick"]))
                            : _createCommentVNode("v-if", true),
                          (_ctx.canDecide)
                            ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                                (_ctx.selected.cents>0)
                                  ? (_openBlock(), _createElementBlock("button", {
                                      key: 0,
                                      class: "primary",
                                      disabled: !_ctx.choice||!_ctx.distinctOk,
                                      onClick: $event => (_ctx.decide('book'))
                                    }, "Zahlung buchen", 8 /* PROPS */, ["disabled", "onClick"]))
                                  : (_ctx.reviewDocs.length)
                                    ? (_openBlock(), _createElementBlock("button", {
                                        key: 1,
                                        class: "primary",
                                        disabled: !_ctx.doc||!_ctx.distinctOk,
                                        onClick: $event => (_ctx.decide('link'))
                                      }, _toDisplayString(_ctx.queue && _ctx.data.total>1?'Verknüpfen und weiter':'Beleg verknüpfen'), 9 /* TEXT, PROPS */, ["disabled", "onClick"]))
                                    : _createCommentVNode("v-if", true)
                              ], 64 /* STABLE_FRAGMENT */))
                            : _createCommentVNode("v-if", true)
                        ])
                      ], 42 /* CLASS, PROPS, NEED_HYDRATION */, ["onCancel", "onKeydown"]))
                    : _createCommentVNode("v-if", true),
                  _createElementVNode("div", { class: "scroll panel" }, [
                    _createElementVNode("table", null, [
                      _createElementVNode("thead", null, [
                        _createElementVNode("tr", null, [
                          _createElementVNode("th", null, "Datum"),
                          _createElementVNode("th", null, "Partner und Verwendungszweck"),
                          _createElementVNode("th", null, "Betrag"),
                          _createElementVNode("th", null, "Zuordnung"),
                          _createElementVNode("th")
                        ])
                      ]),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.data.rows, (r) => {
                          return (_openBlock(), _createElementBlock("tr", {
                            key: r.id,
                            class: _normalizeClass({active:_ctx.selected?.id===r.id})
                          }, [
                            _createElementVNode("td", null, _toDisplayString(_ctx.date(r.day)), 1 /* TEXT */),
                            _createElementVNode("td", null, [
                              _createElementVNode("strong", null, _toDisplayString(r.payer||'–'), 1 /* TEXT */),
                              _createElementVNode("small", null, _toDisplayString(r.reference), 1 /* TEXT */)
                            ]),
                            _createElementVNode("td", {
                              class: _normalizeClass({credit:r.cents>0})
                            }, _toDisplayString(_ctx.signed(r)), 3 /* TEXT, CLASS */),
                            _createElementVNode("td", null, [
                              _createElementVNode("span", {
                                class: _normalizeClass(r.state)
                              }, _toDisplayString(_ctx.stateLabels[r.state]), 3 /* TEXT, CLASS */),
                              (['held','open'].includes(r.state))
                                ? (_openBlock(), _createElementBlock("small", { key: 0 }, _toDisplayString(r.why), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true)
                            ]),
                            _createElementVNode("td", null, [
                              _createElementVNode("button", {
                                "data-entry": r.id,
                                "aria-label": (_ctx.data.rights.book && ['possible','open'].includes(r.state)?'Prüfen':'Details')+' · '+(r.payer||_ctx.date(r.day))+' · '+_ctx.signed(r),
                                onClick: $event => (_ctx.select(r))
                              }, _toDisplayString(_ctx.data.rights.book && ['possible','open'].includes(r.state)?'Prüfen':'Details'), 9 /* TEXT, PROPS */, ["data-entry", "aria-label", "onClick"])
                            ])
                          ], 2 /* CLASS */))
                        }), 128 /* KEYED_FRAGMENT */))
                      ])
                    ]),
                    (!_ctx.data.rows.length)
                      ? (_openBlock(), _createElementBlock("p", { key: 0 }, [
                          (_ctx.filter!=='all')
                            ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                                _createTextVNode(_toDisplayString(_ctx.filter==='open'?'Alle Umsätze sind geprüft oder gesperrt.':'Keine Umsätze für diesen Filter.') + " ", 1 /* TEXT */),
                                _createElementVNode("button", {
                                  onClick: $event => (_ctx.change())
                                }, "Alle anzeigen", 8 /* PROPS */, ["onClick"])
                              ], 64 /* STABLE_FRAGMENT */))
                            : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                                _createTextVNode("Noch keine Umsätze für " + _toDisplayString(_ctx.accountName) + ". " + _toDisplayString(_ctx.data.rights.import?'Importieren Sie eine CSV-Datei oder einen CAMT.053-Kontoauszug (.xml).':'Die Liste wird nach dem ersten Import gefüllt.'), 1 /* TEXT */)
                              ], 64 /* STABLE_FRAGMENT */))
                        ]))
                      : _createCommentVNode("v-if", true)
                  ]),
                  _createElementVNode("header", null, [
                    _createElementVNode("small", null, _toDisplayString(_ctx.data.total) + " Umsätze · Seite " + _toDisplayString(_ctx.page) + " von " + _toDisplayString(Math.max(1,Math.ceil(_ctx.data.total/50))), 1 /* TEXT */),
                    (_ctx.data.total>50)
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 0,
                          class: "bar"
                        }, [
                          _createElementVNode("button", {
                            disabled: _ctx.page===1,
                            onClick: $event => (_ctx.change(_ctx.filter,_ctx.page-1))
                          }, "Zurück", 8 /* PROPS */, ["disabled", "onClick"]),
                          _createTextVNode(_toDisplayString(_ctx.page), 1 /* TEXT */),
                          _createElementVNode("button", {
                            disabled: _ctx.page*50>=_ctx.data.total,
                            onClick: $event => (_ctx.change(_ctx.filter,_ctx.page+1))
                          }, "Weiter", 8 /* PROPS */, ["disabled", "onClick"])
                        ]))
                      : _createCommentVNode("v-if", true)
                  ]),
                  (_ctx.queue)
                    ? (_openBlock(), _createElementBlock("p", { key: 1 }, [
                        _createElementVNode("strong", null, "Offene Ausgänge"),
                        _createTextVNode(" · Überspringen lässt den Umsatz offen.")
                      ]))
                    : _createCommentVNode("v-if", true),
                  (_ctx.data.history.length)
                    ? (_openBlock(), _createElementBlock("details", { key: 2 }, [
                        _createElementVNode("summary", null, "Importverlauf"),
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.data.history, (run) => {
                          return (_openBlock(), _createElementBlock("p", null, "#" + _toDisplayString(run.id) + " · " + _toDisplayString(run.created_at) + " · " + _toDisplayString(run.source.toUpperCase()) + " · " + _toDisplayString(run.added) + " neu · " + _toDisplayString(run.skipped) + " übersprungen", 1 /* TEXT */))
                        }), 256 /* UNKEYED_FRAGMENT */))
                      ]))
                    : _createCommentVNode("v-if", true),
                  (_ctx.data.rights.ai && _ctx.data.rights.book)
                    ? (_openBlock(), _createElementBlock("label", {
                        key: 3,
                        class: "ai-setting"
                      }, [
                        _withDirectives(_createElementVNode("input", {
                          type: "checkbox",
                          "onUpdate:modelValue": $event => ((_ctx.autoAi) = $event),
                          onChange: _ctx.toggleAi
                        }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                          [_vModelCheckbox, _ctx.autoAi]
                        ]),
                        _createTextVNode(" KI-Vorschläge automatisch vorbereiten "),
                        _createElementVNode("small", null, "Nur Vergleichswerte, keine Dateien. Es können Anbieterkosten entstehen.")
                      ]))
                    : _createCommentVNode("v-if", true),
                  (_ctx.data.aiStatus && !_ctx.data.rights.ai && _ctx.data.rights.book)
                    ? (_openBlock(), _createElementBlock("details", { key: 4 }, [
                        _createElementVNode("summary", null, "Belegabgleich ohne KI"),
                        (_ctx.data.aiStatus==='missing')
                          ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Für KI-Vorschläge fehlt das optionale Modul AiAssistant."))
                          : (_ctx.data.aiStatus==='disabled')
                            ? (_openBlock(), _createElementBlock("p", { key: 1 }, "Das Modul AiAssistant ist deaktiviert."))
                            : (_ctx.data.aiStatus==='restricted')
                              ? (_openBlock(), _createElementBlock("p", { key: 2 }, "Für KI-Vorschläge fehlt die Berechtigung „use ai“."))
                              : (_ctx.data.aiStatus==='unconfigured')
                                ? (_openBlock(), _createElementBlock("p", { key: 3 }, "Für dieses Unternehmen fehlen die Textgenerierung oder die Modellauswahl im AiAssistant."))
                                : (_openBlock(), _createElementBlock("p", { key: 4 }, "Der KI-Assistent ist derzeit nicht verfügbar.")),
                        _createElementVNode("p", null, "Der automatische Abgleich nach Regeln und die manuelle Belegprüfung bleiben verfügbar.")
                      ]))
                    : _createCommentVNode("v-if", true)
                ], 64 /* STABLE_FRAGMENT */))
              : _createCommentVNode("v-if", true)
        ], 8 /* PROPS */, ["disabled"]))
      : _createCommentVNode("v-if", true)
  ], 8 /* PROPS */, ["aria-busy"]))
} })()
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

})()
