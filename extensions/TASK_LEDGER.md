# Projektledger · InvoiceShelf-Fork

Dies ist der Einstieg für den gesamten Fork. Die Detailentscheidungen haben jeweils eine führende Liste. Eine zusammengeführte Änderung belegt den Codezustand im Fork, keine Installation und keine fachliche Abnahme. Kundendaten, Mailadressen, Kontoauszüge und produktive Einzelbelege bleiben außerhalb des öffentlichen Repositorys.

[P0, P1 und produktive Erstabnahme aller vier Module](security/TASK_LEDGER.md)

## Frühere Entscheidungen und aktueller Umfang

| ID | Stand | Ergebnis und verbleibende Grenze |
|---|---|---|
| G01 | Verbindlich | Ein öffentlicher Fork. Keine GitHub Actions. Lokale Tests. Änderungen am Host nur nach Abstimmung und mit [Core-Register](../CORE_CHANGES.md). Keine Veröffentlichung oder Infrastrukturänderung durch eine Prüfung. |
| G02 | Teilweise | [Upgrade-Prüfung](../KONTOR.md). Frühere Anweisungen zu geplanten Actions entfernt. Kein automatischer Update-Job nachgewiesen. Vor einem Update Kompatibilität zum gewünschten Hoststand neu prüfen. |
| G03 | Integriert | [Vorlagenstudio PR 4](https://github.com/PIRATEglobal/InvoiceShelf/pull/4) in kontor, 7be343c. Alle 33 Entscheidungen und die gesonderten Abnahmen bleiben im [Studio-Ledger](template-editor/FUTURE_IMPROVEMENTS.md). Freie Bereiche, PDF-Aktualisierung, kombinierte Regeln, Bestandsmigration, zentrales Designprofil, Medien, KI-Änderungen und Übersetzungsprüfung gehören zum weiteren Ausbau. |
| G04 | Integriert | [Persönliche Rechnungs-E-Mail PR 5](https://github.com/PIRATEglobal/InvoiceShelf/pull/5) in kontor, aebe83c. Firmenspezifische und einmalige Bearbeitung, Anhang und Vorschau. [Browserprobe](template-editor/tests/mail-browser.mjs). Kein Testversand. |
| G05 | Teilweise | [E-Invoicing](template-editor/E_INVOICING.md) einschließlich expliziter Rechnungsfirmierung und Hybrid-PDF. [EI-05](security/EI-05.md) technisch geprüft. Positive Betreiberempfehlung liegt vor. Nachweisprüfung A11 offen. Der offizielle GitHub-Quellstand bbd2af1 ist unverändert. Kein neuer GitHub-Release im Abgleich. Der [Paketbau](BUNDLED.md) wurde mit allen vier Modulen lokal geprüft. Der Kandidat hat keine offizielle Signatur. |
| G06 | Lokal geprüft | [Sicherheits- und Lastnachweise](security/README.md) für Frontend, E-Invoicing-Kandidat und wiederholte Vorschauen unter 128 MiB. Zeitgebundene Befunde. Vor Veröffentlichung aktuelle Abhängigkeiten erneut prüfen. |
| G07 | Feature-Branch | [Banking-Ledger](bank-reconciliation/TASK_LEDGER.md) mit CSV, strukturierter API, Qonto, CAMT, Rechnungsabgleich, Belegverknüpfung, KI, UX und Leistung. Keine automatische Zahlungsbuchung. |
| G08 | Offen | Testdaten mit anonymisierten Originalformaten vergleichen. Bankzugang, KI-Anbieter und vollständige Synchronisation getrennt nach Anbieter nachweisen. Automatische Mahnungen bleiben aus. |
| G09 | Betriebsgrenze | Firmenadressen, Chronologie, Entwürfe, Serien, Empfänger, Grußformel, Anhänge, Absender und deaktivierte Erinnerungen sind eigenständige Kontoeinstellungen. Ein Codecheck bestätigt diese Werte nicht. Keine Live-Änderung oder Nachricht im Rahmen dieses Ledgers. |

## Arbeitsregel

Vor und nach Änderungen den betroffenen Eintrag samt Nachweis aktualisieren. Bei ersetzter Anforderung die Folgeentscheidung benennen. Offene Abnahmen bleiben sichtbar. Kein Aufsummieren überlappender Kriterien zu einer Fortschrittsquote.

Mit `python3 extensions/check-ledger.py` die Vollständigkeit kontrollieren. Der Zusatz `--acceptance` gibt bei ausstehenden Entscheidungen einen Fehlerstatus zurück. Die Prüfung kontrolliert die Listenstruktur und ersetzt weder die Tests noch eine unabhängige Freigabe.
