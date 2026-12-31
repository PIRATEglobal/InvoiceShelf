# Banking · Resonance Page Audit

Ein interner Arbeitsbereich für Personen, die Bankumsätze einer Firma mit Rechnungen und Belegen abgleichen. Primäres Ziel ist, den nächsten offenen Umsatz zu erkennen und auf dem richtigen Konto genau einmal zu bearbeiten. Öffentliche Auffindbarkeit und Kaufabschluss entfallen.

## Inventar vor der Überarbeitung

Eine Modulroute mit Kontowahl, Erstanlage, Lesemodus, Lade- und Fehlerzustand, Umsatzliste, Filtern, Seitennavigation und Historie. Import über Datei oder Qonto mit Spaltenwahl, Fehlermeldungen, Wiederholung, Vorschau und Bestätigung. Detailzustände für offene Eingänge und Ausgänge, KI-Vorschlag, mögliche Dublette, gesperrte Position, ausgeschlossene Position, Zahlung und verknüpften Beleg.

## Befunde zum Ausgangsstand 5d4d1d0

| Rang und Perspektive | Beobachtung | Änderung und Ziel |
|---|---|---|
| P1 Korrektheit und Vertrauen | Erste passende Datei vorausgewählt, auch bei mehreren Treffern. Ein alter Tab kann eine neuere Verknüpfung lösen. | Vorauswahl entfernen, erwartete Datei prüfen. Null unbestätigte Ersetzungen. |
| P1 Handlung und Orientierung | Bei langen Listen öffnet sich die Entscheidung weit oberhalb des Auslösers. | Fokus zur Entscheidung und mit Escape zurück. Filter und Seite erhalten. |
| P1 Nutzen und Sprache | „Gebucht“ lässt Bankstatus und Zahlungszuordnung offen. Die Vorschau zeigt eine interne Datei-ID. | Zielkonto, Belegnummer und Wirkung vor Bestätigung anzeigen. |
| P1 Leistung | Belegsuche je Zeile, einzelne Inserts und unbeschränkte Alternativlisten. | Abfragen bündeln und 1.000 Ausgänge unter 128 MiB im Testprozess prüfen. |
| P2 Gestaltung und Klarheit | Acht gleichrangige Filter konkurrieren mit dem Datumsformular. Ohne Konto und Importrecht fehlt Orientierung. | Zwei Hauptansichten, ergänzende Filter, Datenstand und nächste Handlung. |

Grundlage sind die Resonance Page Interrogation Battery, der Designer-Skill und das lokale Kontor-Designhandbuch. Vorgeschlagene Modulregeln sind rechtsbündige Beträge mit Vorzeichen, sichtbarer Tastaturfokus und Status in Worten. Die Bewertung basiert auf Code, synthetischen Testdaten und Browserprüfungen. Verständlichkeit für ungeübte Nutzer ist eine zu prüfende Hypothese.

## Nachprüfung

- Chromium und WebKit, simulierte Host-API. Die Auswahl von zwei passenden Dateien startet ohne Vorauswahl. Bei 320, 390 und 1440 Pixeln erreicht der Fokus die Detailüberschrift und kehrt nach Escape zur richtigen Zeile zurück. Eine lange Referenz wurde auch im dunklen Modus auf Seitenüberlauf geprüft.
- Browserfälle umfassen Konto ohne Importrecht, leere Trefferliste, Qonto-Zeitraum, XML und CSV, KI-Vorschlag, erfolgreichen Schreibvorgang mit fehlgeschlagenem Neuladen und Firmenwechsel. Bei 10.000 synthetischen Rechnungen bleiben höchstens 50 Optionen plus Platzhalter sichtbar. Suche findet auch die letzte Nummer.
- Pest in SQLite unter 128 MiB. Vorschau und Import von 1.000 Ausgängen ohne passende Beträge benötigen zusammen 65 Abfragen bei 87 MiB Prozessspitze. Mit zwölf gleich teuren Belegen am selben Tag sind es 89 Abfragen bei 94 MiB Prozessspitze. Elf eindeutige Treffer wurden verknüpft. Der mehrfach beanspruchte Beleg blieb frei. Die Speicherwerte messen den Testprozess einschließlich Framework.
- Keine Hochrechnung auf alle Auszüge. Viele unterschiedliche Beträge mit tatsächlichen Belegtreffern, viele unterschiedliche Tage und spezielle Rechnungsnummern können mehr Abfragen oder Vergleiche erfordern. Der separate Indextest verwendet 10.000 Rechnungen im Speicher und 1.000 Referenzen. Er misst keine Datenbankübertragung.
- Offene Nachweise stehen im [Task Ledger](TASK_LEDGER.md). Eine Freigabe für unbeaufsichtigte Zahlungen oder Mahnungen lässt sich aus dieser Prüfung nicht ableiten.

## Ergänzende Abnahme im lokalen InvoiceShelf-Host

- Der echte Admin-Build mit temporärer SQLite-Datenbank wurde in Chromium und WebKit über die normale Anmeldung geprüft. Konto anlegen, CSV-Vorschau, Import und Wiederöffnen nach Neuladen bestanden. Bei 320, 390 und 1440 Pixeln bestanden Fokus, Escape und Breitenprüfung des Modulbereichs. Der kleinste Kontrast der sechs geprüften Textstile im hellen Standarddesign lag bei 6,06 zu 1. Keine vollständige WCAG-Prüfung.
- Im WebKit-Test wurde nach der Vorschau die Eigentümerrolle der Testidentität entzogen und der Lesezugriff beibehalten. Das Bestätigen scheiterte wie erwartet mit HTTP 403. Nur ein direkt vergebenes Recht zu entfernen reicht bei fortbestehender Berechtigung über die Rolle nicht aus.
- Drei Durchgänge mit je zwei getrennten PHP-Prozessen, Controller, derselben Kontozeile und nativem Zahlungsdienst. Jeweils HTTP-Status 200 und 409, eine neue synthetische Zahlung, Restbetrag null, unabhängig aus einem dritten Prozess gelesen. SQLite belegt den Schreibzugriff vor der ersten Transaktionsabfrage. Ein isolierter Reservierungstest hatte das frühere Sperrproblem nicht erfasst.

## Seitenansicht und Folgeprüfung

Die Aufgabe ist, einen passenden Beleg zu bestätigen oder einen unklaren Fall offen zu lassen. Sol empfahl den direkten Vergleich, die Weiterleitung nach dem Speichern und die isolierte Vorschau der aktiven Datei. Im Prüfmodus öffnet eine Aktion die erste Position. Jede weitere passende Empfehlung benötigt eine Bestätigung. Bei Zweifeln bleibt Überspringen ohne Speicherung möglich.

Chromium und WebKit wurden mit synthetischen Testdaten geprüft. Die lokale Admin-Anwendung liefert den geschützten PDF-Blob für das Vorschaufenster. Die integrierte Probe kontrolliert Dateisignatur, Zielrahmen, Größen und Fokus. Sie bewertet keine einzelnen Pixel des browsereigenen PDF-Betrachters. Die ergänzende Vue-Probe zeigt ein PNG und prüft das Verhalten bei unzulässigem Dateityp, schnellen Wechseln und verspätetem KI-Ergebnis. Der API-Test bestätigt, dass ein Vorschlag allein keine Zuordnung schreibt und nach Bestätigung dieselbe Datei aus den übrigen Kandidaten verschwindet. Ein Testadapter ersetzt das externe KI-Modell. Zeitersparnis und Fehlerrate mit echten Nutzern sind noch nicht gemessen.
