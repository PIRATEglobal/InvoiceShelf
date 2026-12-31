# Banking für InvoiceShelf 3

Eigenständiges Modul im selben Repository. [Entscheidungen und Abnahme](PLAN.md). Entwicklungsstand 0.1. Die Dateien unter app, database, dist sowie composer.json und module.json bilden das Modul BankReconciliation. Der Fork liefert den Code über einen relativen Link in Modules aus. [Einmalige Einrichtung und Updates](../BUNDLED.md). Die Aktivierung bleibt explizit. Kein zusätzlicher Laufzeitdienst.

## Bedienung

Im jeweiligen Unternehmen die Rechte bank-reconciliation:view, :import, :book und optional :ai passend vergeben. Rechnungen und Zahlungen müssen lesbar sein. Das Erstellen von Zahlungen und das Lesen von Belegen prüfen zusätzlich die Rechte des Hosts.

Pro tatsächlichem Konto einmal einen eindeutigen Kontonamen wählen und für API und CSV dieselbe Konto-ID verwenden. Die Zuordnung zum Konto erfolgt durch Auswahl. CSV enthält keine verlässliche Kontobindung. CSV mit Kopfzeile, Buchungsdatum und einem vorzeichenbehafteten Betrag verwenden. Unterstützt werden UTF-8 und Windows-1252, Semikolon, Komma oder Tabulator, maximal 2 MiB und 1.000 Umsätze. Beispiel mit fiktiven Daten

```csv
Buchungstag;Betrag;Währung;Status;Name;Verwendungszweck;Transaktions-ID
31.12.2026;123,45;EUR;gebucht;Beispiel;RE-111;test-1
31.12.2026;-49,95;EUR;gebucht;Beispiel;EXP-251;test-2
```

Spalten, Vorzeichen und Vorschau prüfen. Bei fehlender Währung oder Status nur bestätigen, wenn die fehlende Angabe für alle Zeilen gilt. Das letzte bestätigte Spaltenprofil wird bei identischen Kopfzeilen und Trennzeichen erneut verwendet. Exakte Dateiwiederholungen werden pro Konto erkannt. Gleichartige Buchungen ohne verlässliche ID bleiben prüfbar. Abweichende Texte können die Erkennung beeinträchtigen. Vorgemerkte Umsätze bleiben als gesperrte Historie erhalten, auch wenn später eine gebuchte Zeile hinzukommt.

Für Eingänge Rechnung auswählen und explizit bestätigen. Eine Zahlung je Umsatz auf eine offene Rechnung, Teilzahlung möglich. Keine Sammelbuchungen. Die native Zahlungslogik des Hosts einschließlich etwaiger dort konfigurierter Folgeprozesse bleibt bestehen. Das Modul verändert weder Mahnregeln noch Versand.

Für Ausgänge sucht das Modul die erste vorhandene Datei je Ausgabe oder gebuchter Eingangsrechnung mit identischem EUR-Betrag, 180 Tage vor bis 14 Tage nach Buchung. Maximal 51 Datensätze je Typ werden untersucht. Eine eindeutige Referenz ab vier Zeichen und Buchungsrecht erlauben die Verknüpfung beim Import. Die Datei bleibt am Ursprungsbeleg. Spätere Änderungen oder Löschungen am Original werden nicht synchronisiert.

KI-Vorschläge erfordern zusätzlich das aktive Modul AiAssistant, dessen Konfiguration und das Recht use ai. Bei aktiver Textgenerierung und vorhandenen Berechtigungen ist die Vorbereitung standardmäßig eingeschaltet. Ab dem Öffnen der Liste können Kosten beim konfigurierten Anbieter entstehen. Übermittelt werden nur Datumsabstände, Referenztreffer und Wortstatistiken für 2–20 Kandidaten. Der Schalter in der Umsatzansicht gilt lokal je Browser und Unternehmen. Keine OCR, keine automatische KI-Entscheidung. Die Auswahl vor dem Verknüpfen kontrollieren.

## Belege prüfen

„Belege prüfen“ öffnet den ersten offenen Ausgang im Seitenbereich. Die Zahl umfasst auch Ausgänge ohne passende Datei. Der normale Import verknüpft unverändert nur sichere Referenztreffer. Bereits verknüpfte Belege lassen sich über „Verknüpfte Belege“ durchsehen.

- Die Liste lädt den KI-Vorschlag für den ersten geeigneten Fall. Beim Durchgehen der offenen Ausgänge werden der aktuelle und der direkt folgende Fall vorbereitet. Die Vorschläge werden während der Sitzung im Speicher wiederverwendet. Ohne passende Konfiguration, bei sehr vielen Treffern, Dubletten oder Ausfall bleibt die manuelle Wahl verfügbar.
- Ein einziger verfügbarer Treffer zum selben Betrag wird bei einem offenen Ausgang direkt angezeigt. Mehrere Kandidaten benötigen eine Auswahl oder einen KI-Vorschlag. Die menschliche Wahl behält Vorrang. „Verknüpfen und weiter“ speichert nur die Beziehung zur Datei und öffnet den nächsten offenen Ausgang. „Überspringen“ lässt den Umsatz offen.
- Betrag, Datum, Nummer, Lieferant oder Notiz kommen aus den vorhandenen InvoiceShelf-Datensätzen. Die Vorschau zeigt die erste Datei des gewählten Datensatzes. PDF, JPEG und PNG bis 12 MiB werden nach Typ- und Signaturprüfung angezeigt. Die PDF-Darstellung hängt vom Browser ab. Für andere Formate bleibt der Download. Die Datei wird nur für die aktive Auswahl abgerufen.
- GET /{account}/entries/{entry}/receipts/{document} prüft Unternehmenszugriff, Umsatz und Belegzugehörigkeit erneut. GET mit filter=receipts liefert die offenen Ausgänge. filter=linked zeigt vorhandene Zuordnungen. Die KI entscheidet weder über Buchungen noch über Mahnungen.

## API

Eingeschränkte Sanctum-Tokens benötigen zusätzlich zu den Unternehmensrechten bank-reconciliation:view und die jeweilige weitere Berechtigung. Die signierte Vorschau gilt nur für dieselbe Person, Firma, Kontoauswahl und unveränderte Importdaten.

Sanctum, Header company passend zur URL, JSON. Basis /api/v1/bank-reconciliation/{companyId}. GET liefert Konten und Umsatzliste mit account, filter und page als optionalen Parametern. POST /accounts mit {"name":"Beispiel"} legt ein Konto an. POST /{account}/preview akzeptiert beispielsweise

```json
{"transactions":[{"date":"2026-12-31","amount":"123.45","currency":"EUR","status":"booked","id":"test-1","reference":"RE-111","payer":"Beispiel"}]}
```

Alternativ csv als Base64 mit optionalem map aus nullbasierten Spaltenindizes, delimiter und booked_eur. Bei replay stoppen. Nur nach fehlerfreier Vorschau dieselben Daten ergänzt um das zurückgegebene Feld review an POST /{account}/import übergeben. Bei 409 Vorschau erneuern. POST /{account}/entries/{entry}/ai liefert einen Vorschlag. POST /{account}/entries/{entry} verarbeitet action book mit invoice und revision aus choices, link mit document, unlink oder ignore mit reason. Dubletten erfordern bei Zuordnung distinct und reason. Für CSV und die normalisierte Eingangs-API werden keine Bankzugangsdaten benötigt.

## Lokale Prüfung

Im Modulverzeichnis mit installierten Host-Abhängigkeiten und vorhandenen Entwicklungsabhängigkeiten des Template-Editors ausführen.

```sh
node build.mjs
node --check dist/init.js
bash probe.sh HEAD
node tests/browser.mjs
```

Die Probe kopiert den Host in ein temporäres Verzeichnis und prüft Paket, SQLite, simulierten Versand, Neuinstallation, Routencache und konkurrierende Reservierung einer Testzeile. Der Browser prüft die Oberfläche gegen synthetische Antworten. Die Prüfungen ersetzen keinen Live-Test eines KI- oder Bankanbieters.

## Bankquellen

**Qonto.** Die optionale Anbindung verwendet ausschließlich GET auf [List transactions v2](https://docs.qonto.com/api-reference/business-api/transactions-statements/transactions/list-transactions). Je Firma und lokalem Konto werden zwei Prozessvariablen gelesen. Beispiel für Firma 3 und Konto 7

- BANK_QONTO_3_7_ACCOUNT_ID enthält die Qonto-Bankkonto-ID.
- BANK_QONTO_3_7_AUTHORIZATION enthält den Authorization-Wert im Format login:secret_key oder Bearer mit gültigem Zugriffstoken. Beim Bearer-Verfahren ist die Erneuerung extern erforderlich. Möglichst nur Leserechte vergeben. Keine Geheimnisse im Repository, Browser oder Importpayload hinterlegen. Bei Laravel-Konfigurationscache müssen die Werte im Prozess verfügbar sein.

Nach Konfiguration erscheint die Datumsauswahl im Banking. Alternativ an preview und import den Schlüssel qonto mit from und to im Format YYYY-MM-DD senden. Zeitfenster inklusive beider Tage in Europe/Berlin, maximal 31 Tage und 1.000 abgeschlossene Umsätze. Der Abruf verwendet das Kontowährungsfeld amount_cents, die Richtung side und die UUID id. Bei der Bestätigung ruft das Modul erneut ab. Änderungen erfordern eine neue Vorschau. Die direkte Schnittstelle übernimmt keine Qonto-Dateianhänge.

**GLS.** Neben dem [CSV-Export](https://www.gls.de/gls-bank/service/fragen-antworten/onlinebanking/welche-umsaetze-kann-ich-abrufen/) werden [CAMT-Kontoauszüge](https://www.gls.de/iso20022/) als XML mit Standard-Namensraum camt.053.001.08 oder .02 unterstützt. UTF-8, maximal 2 MiB, ein Konto pro Datei. Für die API das XML als Base64 im Feld camt senden. Es werden nur einzelne gebuchte EUR-Umsätze zur Entscheidung freigegeben. Sammelposten, Stornos und vorgemerkte Vorgänge bleiben gesperrt. Kein direkter FinTS- oder EBICS-Dialog. Die XML-Dateien müssen bereits vorliegen.

Beim ersten bestätigten CAMT- oder Qonto-Import wird das lokale Konto an diese Quelle gebunden. Eine Quelle kann je Unternehmen nur einem Konto gehören. Vor einem Upgrade bestehender Testinstallationen doppelte Quellzuordnungen prüfen, da der eindeutige Index sonst die Migration verhindert. Vor der ersten Bestätigung die ausgewählte Firma und das Konto sorgfältig prüfen. Bei CAMT sind die letzten vier IBAN-Stellen sichtbar. Die Kontobindung nutzt einen vom Anwendungsschlüssel abhängigen Prüfwert. Bei Schlüsselwechsel ist eine kontrollierte Migration erforderlich. CSV und die generische API bleiben nutzbar. Quellenwechsel mit abweichenden IDs oder Referenzen kann zusätzliche Prüfungen erfordern.

## Wiederholbarer Abruf

tools/sync.py ist ein optionaler separater Python-Client ab 3.9 mit Zeitzonendaten. Er benötigt BR_HOST (nur DNS-Name des eigenen InvoiceShelf), BR_COMPANY und BR_ACCOUNT als lokale numerische IDs und BR_TOKEN für Sanctum. Für unbeaufsichtigte Importe eine eigene Identität mit Lese- und Importrechten ohne Buchungsrecht verwenden. Zuerst ein Konto interaktiv prüfen und binden. Keine Geheimnisse als Kommandozeilenargumente übergeben.

```sh
python3 tools/sync.py --qonto-days 7
python3 tools/sync.py --camt auszug.xml
python3 -B -m unittest discover -s tests -p sync_test.py
```

Standardmäßig nur Vorschau. Mit zusätzlichem --commit werden fehlerfreie Vorschauen einzeln importiert. Bei mehreren Dateien bleiben vorherige erfolgreiche Importe bestehen. Wiederholungen mit überlappenden Zeitfenstern sind vorgesehen. Der Client startet keinen Zeitplan und löscht keine Dateien. Ein erfolgreicher Lauf ist kein Nachweis lückenloser Kontodaten. Keine automatische Mahnfreigabe daraus ableiten.

## Prüfstand und API-Änderung

[Task Ledger](TASK_LEDGER.md) · [Page Audit](PAGE_AUDIT.md) · [Weitere Prüfungen](FUTURE_IMPROVEMENTS.md)

Beim Lösen einer Belegverknüpfung muss der Client zusätzlich zu action unlink das Feld document mit dem angezeigten Belegschlüssel senden. Eine zwischenzeitlich geänderte Zuordnung führt zu HTTP 409. Das Feld alternatives ist auf zehn Hinweise begrenzt. Die vollständige Rechnungsauswahl bleibt unter choices verfügbar. Die neue Indexmigration betrifft ausschließlich br_entries.

Für die optionale Hostprobe BR_HOST_BUILD auf den absoluten Pfad zum lokal erzeugten public/build desselben Hoststands setzen und bash probe.sh HEAD starten. Dieser Lauf nutzt eine temporäre lokale Kopie, Testdaten und die installierten Playwright-Browser. Er benötigt den lokalen Loopback-Zugriff. Ohne diese Variable prüft das Skript zusätzlich dreimal konkurrierende Buchungsversuche über den Controller. Beide Varianten separat ausführen.

### Optionaler KI-Assistent

Banking 0.1.1 meldet im Abschnitt „Belegabgleich ohne KI“ die Ursache, sofern der Benutzer Buchungs- und Banking-KI-Rechte hat. Regelbasierte und manuelle Prüfungen bleiben verfügbar. Der [offizielle AI Assistant](https://github.com/InvoiceShelf/module-ai-assistant#readme) bleibt ein eigenständiges, optionales Modul. Die Schnittstelle wurde gegen den Quellstand e39436c der Version 1.0.1 geprüft. Installation und Freigabe über den offiziellen Marketplace separat entscheiden. Vor einer Aktivierung die Einstellungen für Textgenerierung, Modell, Anbieter, Datenschutz und Kosten je Firma prüfen. Bei bestehender Banking-Freigabe kann die Aktivierung die automatische Vorbereitung von KI-Vorschlägen auslösen. Keine produktiven Daten für die Erstprüfung verwenden.
