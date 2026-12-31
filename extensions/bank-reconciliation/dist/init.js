(() => {
const Vue = window.__invoiceshelf_vue
const css = ".br {\n  --line: #dce3ed;\n  --muted: #52647a;\n  --card: white;\n  --accent: #1854bd;\n  --tint: #edf5ff;\n  --green: #107655;\n  color: #17283f;\n  margin: auto;\n  max-width: 1220px;\n  padding: clamp(12px, 3vw, 40px);\n  font: 14px/1.55 system-ui;\n  overflow-wrap: anywhere;\n}\n.dark .br {\n  --line: #394960;\n  --muted: #bdcadd;\n  --card: #172233;\n  --accent: #9dc6ff;\n  --tint: #233857;\n  --green: #61d6ac;\n  color: #eef3ff;\n}\n.br * {\n  box-sizing: border-box;\n}\n.br fieldset {\n  margin: 0;\n  padding: 0;\n  min-width: 0;\n  border: none;\n}\n.br :is(header, .bar, nav) {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n.br header {\n  justify-content: space-between;\n  margin-bottom: 18px;\n}\n.br :is(p, h1, h2) {\n  margin: 0;\n}\n.br h1 {\n  font-size: 29px;\n  font-weight: 650;\n  letter-spacing: -0.7px;\n}\n.br h2 {\n  font-size: 18px;\n  font-weight: 600;\n}\n.br :is(small, p) {\n  color: var(--muted);\n  display: block;\n}\n.br small {\n  font-size: 13px;\n  margin-top: 3px;\n}\n.br :is(button, input:not([type='checkbox']), select) {\n  max-width: 100%;\n  font: inherit;\n  background: var(--card);\n  border: 1px solid var(--line);\n  border-radius: 8px;\n  color: inherit;\n  padding: 8px 12px;\n}\n.br :is(summary, button) {\n  font-weight: 550;\n  cursor: pointer;\n}\n.br :is(button:hover, a, summary) {\n  color: var(--accent);\n}\n.br button.primary {\n  background: #1854bd;\n  border-color: transparent;\n  color: white;\n}\n.br :disabled:not(fieldset) {\n  opacity: 0.52;\n  cursor: default;\n}\n.br nav {\n  gap: 4px;\n  margin: 12px 0;\n}\n.br nav button {\n  border: 0;\n  background: transparent;\n  color: var(--muted);\n}\n.br nav [aria-pressed='true'],\n.br tr.active {\n  background: var(--tint);\n  color: var(--accent);\n}\n.br .panel {\n  border: 1px solid var(--line);\n  background: var(--card);\n  border-radius: 12px;\n  margin: 16px 0;\n  padding: 20px;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: 14px;\n}\n.br .scroll {\n  overflow: auto;\n}\n.br .scroll.panel {\n  display: block;\n  padding: 0;\n}\n.br .scroll > p {\n  padding: 24px;\n}\n.br table {\n  width: 100%;\n  border-collapse: collapse;\n  text-align: left;\n  font: inherit;\n  font-variant-numeric: tabular-nums;\n}\n.br :is(td, th) {\n  padding: 15px 16px;\n  vertical-align: middle;\n  white-space: nowrap;\n}\n.br td {\n  border-top: 1px solid var(--line);\n}\n.br :is(td, th):nth-child(2) {\n  min-width: 195px;\n  white-space: normal;\n}\n.br td:nth-child(4) {\n  min-width: 155px;\n  white-space: normal;\n}\n.br td:nth-child(3) {\n  font-weight: 600;\n  text-align: right;\n}\n.br th {\n  font-weight: 550;\n  color: var(--muted);\n  font-size: 13px;\n}\n.br th:nth-child(3) {\n  text-align: right;\n}\n.br :is(.credit, .linked, .booked, .good) {\n  color: var(--green);\n}\n.br :is(.possible, .warn) {\n  color: #ae520c;\n}\n.dark .br :is(.possible, .warn) {\n  color: #ffbf78;\n}\n.br :is(.warn, .good) {\n  padding: 12px;\n  background: var(--tint);\n  border-radius: 8px;\n  margin-bottom: 8px;\n}\n.br .mapping {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(205px, 100%), 1fr));\n  gap: 14px;\n}\n.br label select {\n  display: block;\n  margin-top: 5px;\n  width: 100%;\n}\n@media (max-width: 680px) {\n  .br .panel.scroll table,\n  .br .panel.scroll tbody {\n    display: block;\n  }\n  .br .panel.scroll thead {\n    position: absolute;\n    clip-path: inset(100%);\n  }\n  .br .panel.scroll tr {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n    padding: 14px;\n    gap: 7px;\n    border-top: 1px solid var(--line);\n  }\n  .br .panel.scroll td {\n    border: 0;\n    min-width: 0;\n    padding: 0;\n    white-space: normal;\n  }\n  .br .panel.scroll td:nth-child(2) {\n    grid-column: 1/-1;\n  }\n  .br .panel.scroll td:nth-child(3) {\n    grid-area: 1/2;\n  }\n}\n"
const renderPage = (()=>{ const { createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, vModelSelect: _vModelSelect, withDirectives: _withDirectives, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, vModelText: _vModelText, withModifiers: _withModifiers, vModelCheckbox: _vModelCheckbox, normalizeClass: _normalizeClass } = Vue

return function render(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("main", {
    class: "br",
    "aria-busy": _ctx.busy
  }, [
    _createElementVNode("header", null, [
      _createElementVNode("div", null, [
        _createElementVNode("h1", null, "Banking"),
        _createElementVNode("p", null, "Umsätze und Belege abgleichen")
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
                  disabled: _ctx.busy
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
            (_ctx.data.rights.import && _ctx.account)
              ? (_openBlock(), _createElementBlock("button", {
                  key: 1,
                  onClick: $event => (_ctx.adding=!_ctx.adding),
                  disabled: _ctx.busy
                }, "+ Konto", 8 /* PROPS */, ["onClick", "disabled"]))
              : _createCommentVNode("v-if", true),
            (_ctx.data.rights.import && _ctx.account)
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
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
                  }, "CSV / CAMT importieren", 8 /* PROPS */, ["disabled", "onClick"])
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
          (_ctx.data.rights.qonto && !_ctx.form)
            ? (_openBlock(), _createElementBlock("form", {
                key: 1,
                class: "bar",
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
                _createElementVNode("button", null, "Qonto abrufen"),
                _createElementVNode("small", null, "Abgeschlossene Umsätze · maximal 31 Tage")
              ], 40 /* PROPS, NEED_HYDRATION */, ["onSubmit"]))
            : _createCommentVNode("v-if", true),
          (_ctx.form)
            ? (_openBlock(), _createElementBlock("section", {
                key: 2,
                class: "panel"
              }, [
                _createElementVNode("header", null, [
                  _createElementVNode("h2", null, _toDisplayString(_ctx.filename), 1 /* TEXT */),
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
                        _createElementVNode("strong", null, _toDisplayString(_ctx.preview.added) + " neu · " + _toDisplayString(_ctx.preview.rows.filter(r=>r.skip).length) + " übersprungen", 1 /* TEXT */),
                        _createElementVNode("button", {
                          class: "primary",
                          disabled: !!_ctx.preview.errors.length||!_ctx.preview.added,
                          onClick: _ctx.commit
                        }, "Import bestätigen", 8 /* PROPS */, ["disabled", "onClick"])
                      ]),
                      _createElementVNode("p", null, "Keine Zahlungsbuchung. Eindeutige Belege werden wie angezeigt verknüpft. Prüfe Vorzeichen und Bankkonto."),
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
                                _createElementVNode("td", null, _toDisplayString(_ctx.money(r.cents,r.currency)), 1 /* TEXT */),
                                _createElementVNode("td", null, _toDisplayString(r.skip||(r.possible?'Dublette prüfen':r.document?'Beleg wird verknüpft · '+r.document:r.why)), 1 /* TEXT */)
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
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                  _createElementVNode("nav", null, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.tabs, (label, key) => {
                      return (_openBlock(), _createElementBlock("button", {
                        "aria-pressed": _ctx.filter===key,
                        onClick: $event => (_ctx.change(key))
                      }, _toDisplayString(label) + " " + _toDisplayString(key==='open'?Number(_ctx.data.counts.open||0)+Number(_ctx.data.counts.possible||0):''), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
                    }), 256 /* UNKEYED_FRAGMENT */))
                  ]),
                  (_ctx.selected)
                    ? (_openBlock(), _createElementBlock("section", {
                        key: 0,
                        class: "panel"
                      }, [
                        _createElementVNode("header", null, [
                          _createElementVNode("h2", null, _toDisplayString(_ctx.selected.payer||'Umsatz') + " · " + _toDisplayString(_ctx.money(_ctx.selected.cents,_ctx.selected.currency)), 1 /* TEXT */),
                          _createElementVNode("button", {
                            onClick: $event => (_ctx.selected=null)
                          }, "Schließen", 8 /* PROPS */, ["onClick"])
                        ]),
                        _createElementVNode("p", null, _toDisplayString(_ctx.date(_ctx.selected.day)) + " · " + _toDisplayString(_ctx.selected.reference) + " · " + _toDisplayString(_ctx.selected.status) + " · Import #" + _toDisplayString(_ctx.selected.batch) + " · Zeile " + _toDisplayString(_ctx.selected.line), 1 /* TEXT */),
                        (_ctx.selected.reason)
                          ? (_openBlock(), _createElementBlock("p", { key: 0 }, _toDisplayString(_ctx.selected.reason), 1 /* TEXT */))
                          : _createCommentVNode("v-if", true),
                        (_ctx.selected.state==='possible')
                          ? (_openBlock(), _createElementBlock("p", {
                              key: 1,
                              class: "warn"
                            }, "Mögliche Doppelung. Vergleiche Datum, Betrag und Verwendungszweck mit bestehenden Umsätzen."))
                          : _createCommentVNode("v-if", true),
                        (_ctx.selected.state==='possible')
                          ? (_openBlock(), _createElementBlock("label", { key: 2 }, [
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
                          ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                              _createElementVNode("p", null, _toDisplayString(_ctx.selected.why), 1 /* TEXT */),
                              _createElementVNode("label", null, [
                                _createTextVNode("Rechnung"),
                                _withDirectives(_createElementVNode("select", {
                                  "onUpdate:modelValue": $event => ((_ctx.invoice) = $event)
                                }, [
                                  _createElementVNode("option", { value: null }, "Rechnung wählen"),
                                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.data.choices, (c) => {
                                    return (_openBlock(), _createElementBlock("option", {
                                      disabled: c.due<_ctx.selected.cents,
                                      value: c.id
                                    }, _toDisplayString(c.number) + " · " + _toDisplayString(c.customer) + " · " + _toDisplayString(_ctx.money(c.due)) + " offen", 9 /* TEXT, PROPS */, ["disabled", "value"]))
                                  }), 256 /* UNKEYED_FRAGMENT */))
                                ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                  [_vModelSelect, _ctx.invoice]
                                ])
                              ]),
                              (_ctx.choice)
                                ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Offen nach Zuordnung: " + _toDisplayString(_ctx.money(_ctx.choice.due-_ctx.selected.cents)), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true)
                            ], 64 /* STABLE_FRAGMENT */))
                          : _createCommentVNode("v-if", true),
                        (_ctx.selected.cents<0 && (_ctx.canDecide || _ctx.selected.document))
                          ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
                              _createElementVNode("label", null, [
                                _createTextVNode("Passende Belege · gleicher Betrag"),
                                _withDirectives(_createElementVNode("select", {
                                  "onUpdate:modelValue": $event => ((_ctx.receipt) = $event),
                                  disabled: !_ctx.canDecide
                                }, [
                                  _createElementVNode("option", { value: null }, "Beleg wählen"),
                                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.selected.docs, (d) => {
                                    return (_openBlock(), _createElementBlock("option", {
                                      value: d.key
                                    }, _toDisplayString(_ctx.date(d.date)) + " · " + _toDisplayString(d.number) + " · " + _toDisplayString(d.label) + " · " + _toDisplayString(d.file), 9 /* TEXT, PROPS */, ["value"]))
                                  }), 256 /* UNKEYED_FRAGMENT */))
                                ], 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
                                  [_vModelSelect, _ctx.receipt]
                                ])
                              ]),
                              (_ctx.selected.docs.some(d=>d.truncated))
                                ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Trefferliste gekürzt. Bitte Beleg vor Zuordnung prüfen."))
                                : _createCommentVNode("v-if", true),
                              (!_ctx.selected.docs.length)
                                ? (_openBlock(), _createElementBlock("p", { key: 1 }, "Kein passender Beleg mit Datei gefunden."))
                                : _createCommentVNode("v-if", true),
                              _createElementVNode("div", { class: "bar" }, [
                                (_ctx.doc)
                                  ? (_openBlock(), _createElementBlock("button", {
                                      key: 0,
                                      onClick: _ctx.download
                                    }, "Beleg herunterladen", 8 /* PROPS */, ["onClick"]))
                                  : _createCommentVNode("v-if", true),
                                (_ctx.selected.document && _ctx.data.rights.book)
                                  ? (_openBlock(), _createElementBlock("button", {
                                      key: 1,
                                      onClick: $event => (_ctx.decide('unlink'))
                                    }, "Zuordnung lösen", 8 /* PROPS */, ["onClick"]))
                                  : _createCommentVNode("v-if", true),
                                (_ctx.selected.state==='open' && _ctx.data.rights.ai && _ctx.selected.docs.length)
                                  ? (_openBlock(), _createElementBlock("button", {
                                      key: 2,
                                      onClick: _ctx.match
                                    }, "KI-Vorschlag anfordern", 8 /* PROPS */, ["onClick"]))
                                  : _createCommentVNode("v-if", true)
                              ]),
                              (_ctx.data.rights.ai && _ctx.selected.state==='open')
                                ? (_openBlock(), _createElementBlock("small", { key: 2 }, "Die KI erhält nur Vergleichswerte. Je nach KI-Tarif können Kosten entstehen."))
                                : _createCommentVNode("v-if", true),
                              (_ctx.aiDone)
                                ? (_openBlock(), _createElementBlock("p", { key: 3 }, _toDisplayString(_ctx.ai?'KI-Vorschlag: '+_ctx.selected.docs.find(d=>d.key===_ctx.ai)?.number+' · Bitte prüfen.':'Kein eindeutiger KI-Vorschlag.'), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true)
                            ], 64 /* STABLE_FRAGMENT */))
                          : _createCommentVNode("v-if", true),
                        (_ctx.canDecide)
                          ? (_openBlock(), _createElementBlock("div", {
                              key: 5,
                              class: "bar"
                            }, [
                              _withDirectives(_createElementVNode("input", {
                                "onUpdate:modelValue": $event => ((_ctx.reason) = $event),
                                placeholder: "Begründung bei Ausnahme",
                                "aria-label": "Begründung",
                                maxlength: "240"
                              }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                [_vModelText, _ctx.reason]
                              ]),
                              _createElementVNode("button", {
                                disabled: !_ctx.reason.trim(),
                                onClick: $event => (_ctx.decide('ignore'))
                              }, "Ausnehmen", 8 /* PROPS */, ["disabled", "onClick"]),
                              (_ctx.selected.cents>0)
                                ? (_openBlock(), _createElementBlock("button", {
                                    key: 0,
                                    class: "primary",
                                    disabled: !_ctx.choice||!_ctx.distinctOk,
                                    onClick: $event => (_ctx.decide('book'))
                                  }, "Zahlung buchen", 8 /* PROPS */, ["disabled", "onClick"]))
                                : (_openBlock(), _createElementBlock("button", {
                                    key: 1,
                                    class: "primary",
                                    disabled: !_ctx.doc||!_ctx.distinctOk,
                                    onClick: $event => (_ctx.decide('link'))
                                  }, "Beleg verknüpfen", 8 /* PROPS */, ["disabled", "onClick"]))
                            ]))
                          : _createCommentVNode("v-if", true),
                        (_ctx.selected.invoice_id)
                          ? (_openBlock(), _createElementBlock("a", {
                              key: 6,
                              href: '/admin/invoices/'+_ctx.selected.invoice_id+'/view'
                            }, "Rechnung ansehen · Zahlung #" + _toDisplayString(_ctx.selected.payment_id), 9 /* TEXT, PROPS */, ["href"]))
                          : _createCommentVNode("v-if", true)
                      ]))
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
                            }, _toDisplayString(_ctx.money(r.cents,r.currency)), 3 /* TEXT, CLASS */),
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
                                onClick: $event => (_ctx.select(r))
                              }, "Details", 8 /* PROPS */, ["onClick"])
                            ])
                          ], 2 /* CLASS */))
                        }), 128 /* KEYED_FRAGMENT */))
                      ])
                    ]),
                    (!_ctx.data.rows.length)
                      ? (_openBlock(), _createElementBlock("p", { key: 0 }, "Keine Umsätze in dieser Ansicht."))
                      : _createCommentVNode("v-if", true)
                  ]),
                  _createElementVNode("header", null, [
                    _createElementVNode("small", null, _toDisplayString(_ctx.data.total) + " Umsätze · " + _toDisplayString(_ctx.data.rights.qonto?"Qonto auf Abruf":"Importdaten"), 1 /* TEXT */),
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
                  (_ctx.data.history.length)
                    ? (_openBlock(), _createElementBlock("details", { key: 1 }, [
                        _createElementVNode("summary", null, "Letzte Importe"),
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.data.history, (run) => {
                          return (_openBlock(), _createElementBlock("p", null, "#" + _toDisplayString(run.id) + " · " + _toDisplayString(run.created_at) + " · " + _toDisplayString(run.source.toUpperCase()) + " · " + _toDisplayString(run.added) + " neu · " + _toDisplayString(run.skipped) + " übersprungen", 1 /* TEXT */))
                        }), 256 /* UNKEYED_FRAGMENT */))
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

})()
