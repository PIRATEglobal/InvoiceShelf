# E-Invoicing im Fork

## Geprüfter Umfang

Lokale, synthetische Belege auf dem Fork-Stand 7c4dbca mit den Änderungen in CORE_CHANGES.md. Der Test verwendet das offizielle Modul 0.1.1 aus Quellstand bbd2af1958fe7916ed677e61b211c1f7624a3835. Kein Nachweis über die installierte Version auf einem Server.

- 351 Hosttests mit 2.083 Assertions in den vier getrennten Gruppen Modules, Sales, MCP und PDF. Bei fehlender Studio-Vorlage blockieren Download und Vorschau. Die Rechnungsadresse ist Quelle für BT-44. Der Test prüft leere Namen, unterschiedliche Firmierungen, eine getrennte Lieferadresse und einen internen Anzeigenamen.
- Das Feld company_name dient nur der Konflikterkennung. Abweichende Empfänger erfordern Klärung. Die Prüfung kann weder eine Handelsregisterabfrage ersetzen noch einen fehlenden Rechtsformzusatz erkennen, wenn beide Felder denselben Fehler enthalten.
- Das E-Invoicing-Modul prüft Name und Land. Der Host gibt bei unvollständiger Anschrift keine verwendbare XML-Adresse frei. Die Modulmeldung buyer_country kann daher auch auf Straße, Ort oder deutsche Postleitzahl zurückgehen.
- Bei aktivem Modulschalter ist eine gewöhnliche PDF als Ersatz gesperrt. Die lokale Dompdf-Konfiguration erzeugt gültige XML, kann diese aber nicht einbetten. Betreiber müssen vor Aktivierung einen kompatiblen Treiber nachweisen. Der HTML-Entwurf ist keine Hybrid-PDF.
- Gotenberg 8.34, Mustang CLI 2.25.0 und veraPDF 1.30.2 haben die lokale Rechnung mit invoice1 sowie Pur, Klar und Edition aus dem Vorlagenstudio und dem aktualisierten Testpaket als hybride EN-16931-Rechnung und PDF/A-3b geprüft. Der SHA-256-Wert des archivierten Originals blieb nach Änderung der Kundenadresse gleich. Ungeprüft bleiben entfernte Archive, Altbestände ohne Metadaten und Änderungen am Steuerprofil. Die Probe mit aktualisiertem Bankkonto sperrt eine nicht mehr passende Freigabe.
- Der XML-Test meldete zusätzlich PEPPOL-EN16931-R001, R020 und R010 sowie BR-DE-21 und BR-DE-2. Betroffen sind Geschäftsprozess, elektronische Adressen, Profilkennung und Verkäuferkontakt. Keine Freigabe als XRechnung oder für den Peppol-Versand.

- Bei der Sichtkontrolle fiel eine falsche Währung auf. Die native Tabelle verwendete die Kundenwährung. Eine EUR-Rechnung trug so im PDF das Symbol DH. Der Fork verwendet nun die Belegwährung. PDFKit prüft das Eurozeichen, die IBAN und 100 eindeutige Positionen auf sechs Seiten mit deaktiviertem Editor.
- Bei einem gemeinsamen Lauf überschritt Dompdf das Prozesslimit von 128 MiB. Die vier Host-Gruppen und die mehrseitigen PDF-Szenarien laufen getrennt mit unverändertem Limit. Lang laufende Produktionsprozesse benötigen einen eigenen Lastnachweis.

## Abhängigkeiten

Das originale bundle.lock mit SHA-256 18cd9b62e435a86a0a7ff45df910fc420aedbd3131ac645f8efeffb86ec8c48f ergab sieben Composer-Hinweise in vier ausgelieferten Paketen. Ein betroffener Versionsbereich belegt keine tatsächliche Ausnutzbarkeit in diesem Datenfluss.

Der separierte lokale Kandidat hat SHA-256 9fa8ea2609d25188f34d1ff98bbd979ca1be4909305118591ad0c8df9b24a7cd für bundle.lock. Er ist kein signiertes Update. Kein Modulquellcode wurde geändert. Keine fremden Vendor-Dateien im Fork. Das SDK hat diese Änderungen beim Neuauflösen gegen den Fork gewählt.

| Paket | Vorher | Teststand |
|---|---|---|
| setasign/fpdi | 2.6.9 | 2.6.12 |
| smalot/pdfparser | 2.13.1 | 2.15.0 |
| symfony/validator | 8.0.15 | 7.4.28 |
| symfony/yaml | 7.4.21 | 7.4.28 |
| doctrine/instantiator | 2.1.0 | 2.2.0 |
| horstoeko/zugferd | 1.0.133 | 1.0.138 |
| jms/serializer | 3.32.9 | 3.33.0 |
| phpstan/phpdoc-parser | 2.3.6 | 2.6.1 |

Der aktualisierte lokale Build ergab bei Composer null Meldungen für das Bundle (vorher sieben) und null für das gesamte Entwicklungsprojekt (vorher 89). Die 79 Modultests, 13 Schematron-Tests und die SDK-Paketprüfung bestanden. Ein zweiter Build aus den geprüften Eingaben erzeugte bytegleiche Dateien in bundle und dist. Der getrennte [Offline-Audit](../security/README.md) prüft vier Frontend-Lockfiles. Der Build ist ein lokaler Kandidat ohne offizielle Signatur. Er ersetzt kein installiertes Modul.

## Wiederholung bei Updates

1. In einer separaten Kopie des offiziellen Moduls den SDK-Befehl invoiceshelf-module bundle mit --host-lock gegen den Zielstand verwenden. Für den Kandidaten --update separat ausführen. Änderungen an bundle.lock und composer.lock abgleichen und dieselben Paketversionen testen. Keine manuellen Änderungen im Vendor-Verzeichnis.
2. In einem leeren Prüfverzeichnis nur die öffentliche composer.json und bundle.lock als composer.lock prüfen. composer audit --locked --no-dev ausführen. Das vollständige Entwicklungsprojekt zusätzlich getrennt prüfen.
3. Im Modul vendor/bin/phpunit --exclude-group schematron und mit MUSTANG_JAR die Gruppe schematron prüfen. Original und Kandidat bestanden jeweils 79 Tests mit 330 Assertions und 13 Szenarien mit 49 Assertions, einschließlich Reverse Charge und einer bewussten Negativprobe.
4. Den isolierten Test in README.md einschließlich des vorherigen Studio-Pakets und des Hybrid-Renderers starten. Nach Entfernen der Entwicklungsabhängigkeiten muss der Host die identische XML erzeugen. Das prüft auch den Wechsel von hostseitigem YAML zur gebündelten Bibliothek.
5. Alte Freigaben nicht übertragen. Vor Freigabe einer anderen Modulversion zuerst die aktive Einstellung, die tatsächlichen PDF-Bytes, die eingebettete XML, die Empfängeridentität und das Archiv erneut prüfen.
