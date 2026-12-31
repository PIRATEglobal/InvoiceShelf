# Modulprüfung

| ID | Stand | Priorität und Aufgabe |
|---|---|---|
| A01 | Erledigt | P0 Lokaler Test aller vier Module mit Produktionsabhängigkeiten und Hybrid-PDF |
| A02 | Teilweise | P0 Drei Modulpfade und Seitenumbruch laut Folgeabnahme bestätigt. E-Invoicing technisch vom Betreiber empfohlen. Produktivumstellung noch unbestätigt. |
| A03 | Erledigt | P0 Sicherheits- und Kompatibilitätsprüfung für jeden Merge |
| A04 | Erledigt | P1 Tägliche Release- und Sicherheitsüberwachung |
| A05 | Erledigt | P1 Versionsregister |
| A06 | Erledigt | P1 Rückkehrpfad zu offiziellen Modulen |
| A07 | Erledigt | P0 Fußzeile bei zwei Positionen für Pur, Klar und Edition auf Seite eins halten. Gotenberg 8.34 und echte PDF-Textextraktion in tests/einvoice.php. |
| A08 | Erledigt | P0 Mehrseitige Tabelle mit 85 zusätzlichen Zeilen ohne verlorene oder doppelte Zeilen und genau einer IBAN je Seite geprüft. |
| A09 | Erledigt | P0 Der Betreiber bestätigt den korrigierten Rechnungsumbruch. Die Gotenberg-Regressionen bleiben verpflichtend. |
| A10 | Erledigt | P0 Schreibfreie Prüfung aller Modulpfade einschließlich Versionsgleichstand, veralteter Pakete und Fingerabdruck des E-Invoicing-Bundles. |
| A11 | Teilweise | P0 Banking, Editor und Runtime werden laut Betreiber über den Fork aktualisiert. Technische Abnahme laut Betreiber bestanden. [Paketidentität und Einzelbefunde](EI-05.md) im vorliegenden Auszug nicht prüfbar. |
| A12 | Betriebsgrenze | P1 AiAssistant bewusst ausgeschlossen. Kein Anbieter und keine Textgenerierung erforderlich. Regelbasierter Abgleich bleibt verfügbar. |
| A13 | Erledigt | EI-05 Herkunft, doppelte Reproduktion, SDK, Composer, OSV und Schematron. [Prüfnachweis](EI-05.md) |
| A14 | Erledigt | EI-05 Paketvergleich in Build, Verknüpfung und Dateiaudit. Negative Tests gegen falsche Pfade, geänderte und zusätzliche Dateien. |
| A15 | Erledigt | EI-05 Zustimmung zur isolierten Betreiberabnahme für den [geprüften Fingerabdruck](EI-05.md) erteilt. A11 und Produktionsfreigabe bleiben offen. |

## Erste Betreiberabnahme

- Banking 0.1.0 aktiv. Navigation, Berechtigungen, sieben Routen und CSV-Vorschau bestanden. Kein Import. Die persistente Kopie verhindert Updates. KI fehlt.
- TemplateRuntime 0.0.3 aktiv. Daten und Archivierung korrekt. Kurze Rechnungen erzeugten in allen drei Designs eine zusätzliche Seite ausschließlich mit der Fußzeile. Lokal reproduziert.
- TemplateEditor 0.0.3 aktiv. Bearbeitung, studio:check und alle drei Vorschauen bestanden. Die Vorschau allein belegt die finale Seiteneinteilung nicht.
- EInvoicing 0.1.1 aktiv. Zwölf Prüfungen laut Betreiber bestanden mit der vorhandenen Kopie. Kein Nachweis für das gleich versionierte Fork-Paket. Bei späterer Prüfung Pfad, Commit und Bundle-Prüfsumme dokumentieren.

[Prüfablauf und Rückkehr zum Herstellerpaket](MODULES.md) · [Versionsregister](versions.json)

A01 wurde lokal mit Gotenberg 8.34 geprüft. Pur, Klar und Edition bestanden Mustang und veraPDF. XML und Archiv blieben nach Wiederholung gültig. A03 ist ein lokaler Prozess ohne GitHub Actions. A02 und EI-05 bleiben getrennte Betreiberfreigaben.

A04 ist als lokale Codex-Automation täglich um 08:00 Uhr eingerichtet. Das Gerät muss für die Prüfung verfügbar sein. Keine GitHub Actions, keine automatische Aktualisierung. Bei einem Gerätewechsel die Planung neu prüfen.

Erster vollständiger Durchlauf am 31.12.2026 auf 23ccff6 gegen 60fc637. Sieben Prüfungen der Versionsüberwachung, fünf Synchronisationstests und 20 Banking-Tests mit 261 Assertions bestanden. Die drei PHP-Audits und 916 npm-Einträge aus vier Lockdateien ergaben keine Treffer. Diese Ergebnisse sind zeitgebunden. Vor dem Merge den jeweils letzten Commit prüfen.
