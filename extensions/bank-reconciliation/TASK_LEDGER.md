# Banking · Arbeitsstand

[Gesamtledger des Forks](../TASK_LEDGER.md)

Jeder Punkt bleibt bis zum verlinkten Nachweis offen. Änderungen am Core, Versand und produktiver Betrieb gehören nicht zu diesem Auftrag.

| ID | Status | Aufgabe | Nachweis oder nächste Prüfung |
|---|---|---|---|
| B01 | Erledigt | Resonance-Inventar, unabhängige Design- und Codeprüfung, Prioritäten | [Audit](PAGE_AUDIT.md) |
| B02 | Erledigt | Keine automatische Auswahl bei mehreren Belegen, veraltetes Lösen ablehnen | tests/browser.mjs und tests/BankTest.php |
| B03 | Erledigt | Konflikte derselben Bank-ID ohne Serverfehler abweisen | Pest |
| B04 | Erledigt | Belegsuche und Inserts bündeln, Listenindizes, Größenlimit und Last prüfen | 1.000 Umsätze, 87 bzw. 94 MiB, 73 bzw. 97 Abfragen |
| B05 | Erledigt | Aktives Konto, Importstand, aussagekräftige Filter und Leerzustände | Browser |
| B06 | Erledigt | Detailfokus, Escape, Seitenkontext, Fehler nach erfolgreicher Speicherung | Browser |
| B07 | Erledigt | Importfolgen, Dateiangabe, Dubletten und Ausnahmen erklären | tests/browser.mjs und tests/BankTest.php |
| B08 | Erledigt | Mobil, Desktop, Tastatur, lange Inhalte und dunkle Ansicht | Chromium und WebKit |
| B09 | Erledigt | Paket, Datenbank, Routen, API, Sync, sauberer Branch | 21 Pest-Tests, 271 Assertions, 5 Sync-Tests, Paket, Routencache und drei konkurrierende SQLite-Buchungstests bestanden |
| B10 | Ausstehend | Echte Bankformate, Qonto-Testzugang und KI-Anbieter | [Abnahme](FUTURE_IMPROVEMENTS.md) |
| B11 | Ausstehend | Echte Nutzer, Screenreader und Parallelbetrieb mit vielen offenen Rechnungen auf weiteren Datenbanken | [Abnahme](FUTURE_IMPROVEMENTS.md) |
| B12 | Zurückgestellt | Kontist-Livezugang, GLS-Direktabruf, Stornosynchronisierung und Mahnfreigaben | [Plan](PLAN.md) und [Abnahme](FUTURE_IMPROVEMENTS.md) |
| B13 | Erledigt | 10.000 synthetische Rechnungen im Index und in der Suche, 50 sichtbare Treffer | tests/BankTest.php und tests/browser.mjs. Die API liefert die Auswahl weiterhin vollständig. |
| B14 | Erledigt | Lokaler Host, Anmeldung, CSV, Neuladen, Rechtewechsel nach Vorschau, Tastatur und Kontraststichprobe | tests/host.mjs und tests/roles.php. Vollständige Barrierefreiheitsprüfung unter B11 offen. |
| B15 | Erledigt | Seitenansicht mit Original, Betrags- und Datumsvergleich sowie separater Nachprüfung bestehender Zuordnungen | tests/host.mjs, tests/browser.mjs und [Audit](PAGE_AUDIT.md) |
| B16 | Erledigt | Automatische KI-Vorbereitung und Vorrang manueller Auswahl bei späten Antworten | tests/BankTest.php mit Testadapter, tests/browser.mjs mit verzögerten Antworten. Externe Modellgüte bleibt B10. |
| B17 | Erledigt | Verknüpfen und weiter, Überspringen, Ausblenden belegter Dateien, Rückfall bei nicht darstellbaren Formaten | Browser- und API-Prüfung mit synthetischen Belegen |
| B18 | Erledigt | Tokenrechte, signierte Importvorschau, eindeutige Kontoquelle je Unternehmen und Teilzahlungen | BankTest.php prüft eingeschränkte Tokens, Quellkonflikt, abweichenden Zahler und Restbetrag nach Wiederholung. |
| B19 | Erledigt | Fehlendes oder inaktives AiAssistant-Modul, fehlende Rechte und Konfiguration in der Banking-Oberfläche unterscheiden | BankTest.php prüft fehlendes Modul und Tokenrechte. browser.mjs prüft den Hinweis in Chromium und WebKit. Betreiberprüfung A12 offen. |

[Prüfergebnisse](PAGE_AUDIT.md) · [Plan](PLAN.md) · [Betriebsgrenzen](README.md)
