# Banking für InvoiceShelf 3

Eigenständiges Modul im selben Repository. [Entscheidungen und Abnahme](PLAN.md). Entwicklungsstand 0.1. Die Dateien unter app, database, dist sowie composer.json und module.json bilden das Modul BankReconciliation. Die Quellablage unter extensions installiert oder aktiviert es nicht automatisch. Kein zusätzlicher Laufzeitdienst.

## Bedienung

Im jeweiligen Unternehmen die Rechte bank-reconciliation:view, :import, :book und optional :ai passend vergeben. Rechnungen und Zahlungen müssen lesbar sein. Das Erstellen von Zahlungen und das Lesen von Belegen prüfen zusätzlich die Rechte des Hosts.

Pro tatsächlichem Konto einmal einen eindeutigen Kontonamen wählen und für API und CSV dieselbe Konto-ID verwenden. Die Zuordnung zum Konto erfolgt durch Auswahl. Es gibt keinen IBAN-Abgleich. CSV mit Kopfzeile, Buchungsdatum und einem vorzeichenbehafteten Betrag verwenden. Unterstützt werden UTF-8 und Windows-1252, Semikolon, Komma oder Tabulator, maximal 2 MiB und 1.000 Umsätze. Beispiel mit fiktiven Daten

```csv
Buchungstag;Betrag;Währung;Status;Name;Verwendungszweck;Transaktions-ID
31.12.2026;123,45;EUR;gebucht;Beispiel;RE-111;test-1
31.12.2026;-49,95;EUR;gebucht;Beispiel;EXP-251;test-2
```

Spalten, Vorzeichen und Vorschau prüfen. Bei fehlender Währung oder Status nur bestätigen, wenn die fehlende Angabe für alle Zeilen gilt. Das letzte bestätigte Spaltenprofil wird bei identischen Kopfzeilen und Trennzeichen erneut verwendet. Exakte Dateiwiederholungen werden pro Konto erkannt. Gleichartige Buchungen ohne verlässliche ID bleiben prüfbar. Abweichende Texte können die Erkennung beeinträchtigen. Vorgemerkte Umsätze bleiben als gesperrte Historie erhalten, auch wenn später eine gebuchte Zeile hinzukommt.

Für Eingänge Rechnung auswählen und explizit bestätigen. Eine Zahlung je Umsatz auf eine offene Rechnung, Teilzahlung möglich. Keine Sammelbuchungen. Die native Zahlungslogik des Hosts einschließlich etwaiger dort konfigurierter Folgeprozesse bleibt bestehen. Das Modul verändert weder Mahnregeln noch Versand.

Für Ausgänge sucht das Modul die erste vorhandene Datei je Ausgabe oder gebuchter Eingangsrechnung mit identischem EUR-Betrag, 180 Tage vor bis 14 Tage nach Buchung. Maximal 51 Datensätze je Typ werden untersucht. Eine eindeutige Referenz ab vier Zeichen und Buchungsrecht erlauben die Verknüpfung beim Import. Die Datei bleibt am Ursprungsbeleg. Spätere Änderungen oder Löschungen am Original werden nicht synchronisiert.

KI-Vorschläge erfordern zusätzlich das aktive Modul AiAssistant, dessen Konfiguration und das Recht use ai. Erst der Klick übermittelt Datumsabstände, Referenztreffer und Wortstatistiken für 1–20 Kandidaten über den konfigurierten Anbieter. Kosten möglich. Keine OCR, keine automatische KI-Entscheidung. Die Auswahl vor dem Verknüpfen kontrollieren.

## API

Sanctum, Header company passend zur URL, JSON. Basis /api/v1/bank-reconciliation/{companyId}. GET liefert Konten und Umsatzliste mit account, filter und page als optionalen Parametern. POST /accounts mit {"name":"Beispiel"} legt ein Konto an. POST /{account}/preview akzeptiert beispielsweise

```json
{"transactions":[{"date":"2026-12-31","amount":"123.45","currency":"EUR","status":"booked","id":"test-1","reference":"RE-111","payer":"Beispiel"}]}
```

Alternativ csv als Base64 mit optionalem map aus nullbasierten Spaltenindizes, delimiter und booked_eur. Bei replay stoppen. Nur nach fehlerfreier Vorschau dieselben Daten ergänzt um das zurückgegebene Feld review an POST /{account}/import übergeben. Bei 409 Vorschau erneuern. POST /{account}/entries/{entry}/ai liefert einen Vorschlag. POST /{account}/entries/{entry} verarbeitet action book mit invoice und revision aus choices, link mit document, unlink oder ignore mit reason. Dubletten erfordern bei Zuordnung distinct und reason. Keine Zugangsdaten zu Banken erforderlich. Kein Live-Abruf.

## Lokale Prüfung

Im Modulverzeichnis mit installierten Host-Abhängigkeiten und vorhandenen Entwicklungsabhängigkeiten des Template-Editors ausführen.

```sh
node build.mjs
node --check dist/init.js
bash probe.sh HEAD
node tests/browser.mjs
```

Die Probe kopiert den Host in ein temporäres Verzeichnis und prüft Paket, SQLite, simulierten Versand, Neuinstallation, Routencache und konkurrierende Reservierung einer Testzeile. Der Browser prüft die Oberfläche gegen synthetische Antworten. Die Prüfungen ersetzen keinen Live-Test eines KI- oder Bankanbieters.
