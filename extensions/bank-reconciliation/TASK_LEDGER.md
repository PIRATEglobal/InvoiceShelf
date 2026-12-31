# Banking · Arbeitsstand

Jeder Punkt bleibt bis zum verlinkten Nachweis offen. Änderungen am Core, Versand und produktiver Betrieb gehören nicht zu diesem Auftrag.

| ID | Status | Aufgabe | Nachweis oder nächste Prüfung |
|---|---|---|---|
| B01 | Erledigt | Resonance-Inventar, unabhängige Design- und Codeprüfung, Prioritäten | [Audit](PAGE_AUDIT.md) |
| B02 | Erledigt | Keine automatische Auswahl bei mehreren Belegen, veraltetes Lösen ablehnen | tests/browser.mjs und tests/BankTest.php |
| B03 | Erledigt | Konflikte derselben Bank-ID ohne Serverfehler abweisen | Pest |
| B04 | Erledigt | Belegsuche und Inserts bündeln, Listenindizes, Größenlimit und Last prüfen | 1.000 Umsätze, 87 bzw. 94 MiB, 64 bzw. 88 Queries |
| B05 | Erledigt | Aktives Konto, Importstand, aussagekräftige Filter und Leerzustände | Browser |
| B06 | Erledigt | Detailfokus, Escape, Seitenkontext, Fehler nach erfolgreicher Speicherung | Browser |
| B07 | Erledigt | Importfolgen, Dateiangabe, Dubletten und Ausnahmen erklären | tests/browser.mjs und tests/BankTest.php |
| B08 | Erledigt | Mobil, Desktop, Tastatur, lange Inhalte und dunkle Ansicht | Chromium und WebKit |
| B09 | Erledigt | Paket, Datenbank, Routen, API, Sync, sauberer Branch | 17 Pest-Tests, 214 Assertions, 5 Sync-Tests, Paket, Routencache und SQLite-Reservierung bestanden |
| B10 | Ausstehend | Echte Bankformate, Qonto-Testzugang, KI-Anbieter und integrierte Rollen | [Abnahme](FUTURE_IMPROVEMENTS.md) |
| B11 | Ausstehend | Echte Nutzer, Screenreader, Parallelbetrieb und viele offene Rechnungen | [Abnahme](FUTURE_IMPROVEMENTS.md) |
| B12 | Zurückgestellt | Kontist-Livezugang, GLS-Direktabruf, Stornosynchronisierung und Mahnfreigaben | [Plan](PLAN.md) und [Abnahme](FUTURE_IMPROVEMENTS.md) |


B13 · Erledigt · Rechnungssuche und Referenzindex mit 10.000 synthetischen Rechnungen geprüft. Die Oberfläche zeigt bis zu 50 Treffer auf einmal. Die API liefert die Rechnungsauswahl weiterhin vollständig. Die Messung unter paralleler Last auf dem Zielsystem bleibt bei B11.

B14 · Ausstehend · Kontrast und Tastaturnavigation im vollständigen Host einschließlich seiner Theme-Überschreibungen prüfen. Die lokale Browserprobe umfasst die Modulansicht mit simuliertem Host. Kein WCAG-Zertifikat.

[Prüfergebnisse](PAGE_AUDIT.md) · [Plan](PLAN.md) · [Betriebsgrenzen](README.md)
