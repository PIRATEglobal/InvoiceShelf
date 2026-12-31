# Vorlagenstudio – Stand der 33 Entscheidungen

## Taskledger zur Integration

- [x] PDF-01 Im Fork fehlende Studio-Rechnungsvorlage mit HTTP 409 sperren. Vorschau und Download lokal geprüft. Unverändertes Upstream-Verhalten separat behandeln.
- [x] EI-01 E-Invoicing 0.1.1 aus Quellstand bbd2af1 lokal prüfen. 79 Modultests und 13 Mustang-Szenarien bestanden.
- [x] EI-02 Im Fork den expliziten Namen der Rechnungsadresse für BT-44, Adressblock und Rechnungsnotiz nutzen. Fehlende und widersprüchliche Daten sperren. Tests mit separater Lieferadresse und Anzeigename bestanden.
- [x] EI-03 Hybrid-PDF mit invoice1 lokal erzeugt. Mustang und veraPDF bestanden. Gespeicherte Datei nach Adressänderung bytegleich. Dompdf darf bei aktivierter Hybrid-Ausgabe keine Ersatz-PDF liefern.
- [x] EI-04 Offizielles Bundle und aktualisierten lokalen Kandidaten separat geprüft. Details in [E_INVOICING.md](E_INVOICING.md).
- [ ] EI-05 [Technische Paketprüfung](../security/EI-05.md) abgeschlossen. A15 freigegeben. Betreiber meldet Erfolg. Für A11 fehlen im Auszug die Paketidentität und Einzelbefunde.
- [x] EI-06 Pur, Klar und Edition als echte Hybrid-PDFs mit Mustang und veraPDF geprüft. Zusätzlich Edition archiviert und nach geänderten Kundendaten bytegleich gelesen.
- [x] UP-01 Studio 0.0.1 auf 0.0.3 mit bestehender Revision aktualisiert. Registry, Routen, Modulabgleich und erneute XML-Erzeugung ohne Entwicklungsabhängigkeiten geprüft. Hostbasis des Forks 7c4dbca. Kein Nachweis für künftige Hostversionen.

## Entscheidung zur Einsatzreife

**Lokaler Integrationsstand ohne Produktionsfreigabe.** Die echte Ausgabe funktioniert im isolierten Fork. Die Sicherheitsfreigabe des E-Invoicing-Pakets, die operative Lastprüfung und Abnahmen mit realen Nutzern bleiben offen.

## Reihenfolge der nächsten Arbeiten

| Priorität | Arbeit und konkrete Abnahme |
|---|---|
| P0.1 | **Belegdaten und Layout verbinden.** Mit derselben unveränderlichen Revision eine synthetische InvoiceShelf-Rechnung direkt aus dem Datenmodell rendern. Firmenlogo, vollständiger Rechnungsadressat, Belegnummer, Zeitraum, Zahlungsart, Rundung, Steuerfall und Summen stammen aus dem Host. Änderungen an der Vorschau dürfen nie Belege ändern. Test mit Auslandsadresse, Rabatt, Teilzahlung, Steuerbefreiung und mehreren Steuersätzen. |
| P0.2 | **PDF ohne Browser erzeugen.** Der Treiber berechnet Umbrüche selbst. Auch bei 100 Positionen müssen alle Zeilen genau einmal erscheinen. Gesamtbetrag und Fälligkeit bleiben lesbar. Keine verdeckten Blöcke. Vorschau und Ausgabe müssen dieselbe Version verwenden. Veraltete Vorschauantworten verwerfen. Peak unter realistischer Last mit Reserve zum tatsächlichen Prozesslimit nachweisen. |
| P0.3 | **Ausfall und Archiv prüfen.** Original-PDF, eingebettetes XML und Prüfsumme nach Änderung von Logo, Template oder Steuerprofil erneut abrufen. Unabhängige Tests mit Editor aus, Schutzmodul aus und beiden entfernt. Eine fehlende veröffentlichte Vorlage darf nie still durch invoice1 ersetzt werden. Core-Änderungen vorab abstimmen. |
| P0.4 | **Explizite Freigabe und Rechte.** Revision, Renderer, Medien, Identität, Unternehmen, Aktion, Zeitfenster und Inhaltsstand gemeinsam binden. Nach jeder Änderung erlischt die Freigabe. Wiederholung, falsche Firma und falsche Aktion müssen scheitern. Standardwechsel separat bestätigen. Erst danach MCP-Schreibfunktionen und Serienbindung freischalten. |
| P1.1 | **Mehrbenutzerbetrieb.** Zwei echte DB-Verbindungen zeitgleich auf dieselbe Revision schreiben lassen. Genau ein Erfolg, eine Konfliktantwort, kein verlorener Stand. Wiederholung nach Verbindungsabbruch idempotent machen. Unternehmenswechsel, Entzug von Rollen, Aufbewahrung, Löschung und Wiederherstellung testen. |
| P1.2 | **Native Integration.** Vollständiger lokaler Admin-Build, Anmeldung, CSRF, Modulwechsel und Neustart mit produktiven Abhängigkeiten geprüft. |
| P1.3 | **Qualität und Bedienung.** Vergleiche zusätzlich mit echten Bildmarken und langen Übersetzungen. Tastatur, VoiceOver und Tablet mit repräsentativen Aufgaben prüfen. Ein unvorbereiteter Nutzer soll Adresse, Vorlagentext und Beispieldaten unterscheiden, ein Feld verschieben und die Änderung zurücknehmen können. |
| P2 | **Ausbau.** Mehrsprachige Bausteine, globale Designprofile, lokale Medien, Vorschläge über MCP und kontrollierte Sammeländerungen. Weitere Dokumentarten erst nach bestandener Rechnungsabnahme. |

## Einzelprüfung

„Lokal“ bezeichnet getestete Funktionen im Arbeitsverzeichnis. „Teilweise“ weist auf fehlende Funktionen hin. „Nachweis“ bezeichnet einen isolierten Versuch ohne vollständigen Produktpfad. „Offen“ bezeichnet Arbeit ohne belastbaren End-to-End-Nachweis.

| Nr. | Bereich | Stand | Fehlende Abnahme oder Grenze |
|---|---|---|---|
| 1 | Core | Eingehalten | Freigegebene Änderungen am Host sind in CORE_CHANGES.md dokumentiert. |
| 2 | Architektur | Teilweise | Editor und Laufzeitteil im selben Repository. Lokales Modulpaar mit geprüften Dateisummen. Signierte Veröffentlichung und Upgrade fehlen. |
| 3 | Versionierung | Lokal | Unveränderliche Veröffentlichungen mit Revision, Profil, Logo, Rendererstand und Inhaltsprüfsumme. |
| 4 | Anordnung | Teilweise | Flussblöcke, Griffe, Pfeiltasten und Logoposition. Freie Bereiche und Kollisionsregeln fehlen. |
| 5 | Vorschau | Nachweis | Server-PDF auf Abruf für drei Designs mit Testdaten. Automatische Aktualisierung und Gleichheit mit endgültigen Belegen fehlen. |
| 6 | Bedingungen | Teilweise | Anzeige abhängig von Zeitraum und Steuerfall. Mehrere kombinierbare Bedingungen und Konflikthinweise fehlen. |
| 7 | MCP | Lokal | OAuth-Lesezugriff auf Entwürfe und vollständige Bearbeitung per neuer Revision. Veröffentlichung und Zuordnung bleiben der menschlichen Freigabe vorbehalten. |
| 8 | Betrieb | Teilweise | 100 Positionen ohne Editor in sechs PDF-Seiten geprüft. Die Wiederholung in langlebigen Prozessen braucht einen weiteren Lasttest. |
| 9 | Unternehmensebene | Teilweise | Pur, Klar und Edition als Ausgangswerte, eigene Kopien, Datenbankrevisionen pro Unternehmen. Echte Mehrbenutzersitzungen fehlen. |
| 10 | Dokumentarten | Teilweise | Belegtyp Rechnung mit Serien- und Klonzuordnung. Weitere Dokumentarten noch offen. |
| 11 | Bestand | Teilweise | Bestehende Templates bleiben bestehen. Keine automatische Blade-Ausführung. Übernahmeassistent und Freigabe je Vorlage fehlen. |
| 12 | Firmenprofil | Teilweise | Unternehmensprofil und Bilddaten werden bei Veröffentlichung festgeschrieben. Ein zentraler Designstand für mehrere Vorlagen fehlt. |
| 13 | Serien | Lokal | Erzeugte Serienentwürfe und Klone übernehmen die aktuelle veröffentlichte Version. Bestandsentwürfe behalten ihre Zuordnung bis zum bestätigten Wechsel. |
| 14 | Öffentliches Projekt | Erfüllt | Öffentlicher Fork, Studio über [PR 4](https://github.com/PIRATEglobal/InvoiceShelf/pull/4) in kontor integriert. Eine signierte Modulausgabe bleibt unter Punkt 2 separat offen. |
| 15 | Prüfung | Lokal | Fehler blockieren. Kontrastwarnungen stehen im geprüften Stand und müssen beim Veröffentlichen bestätigt werden. |
| 16 | Ausfall | Lokal | Eigenständige Ausgabe mit deaktiviertem Editor. Bei fehlender Vorlage und fehlendem Archiv sperrt der Fork die Ausgabe. |
| 17 | Rechte | Lokal | Getrennte Rechte für Lesen, Bearbeiten, Veröffentlichen und Zuordnen. Bankzugriff, Belegrechte und OAuth-Schreibzugriff werden zusätzlich geprüft. |
| 18 | Pakete | Lokal | Neutraler und vollständiger JSON-Export, isolierter Import, Größen- und Versionsprüfung. Kein Medientransport. Freitext kann private Angaben enthalten. |
| 19 | Archiv | Teilweise | Lokales Original mit Prüfsumme über Vorschau, Belegausgabe und wiederholte Archivierung verifiziert. Fremde Speichertreiber und Altarchive bleiben offen. |
| 20 | Prüfsystem | Teilweise | Lokale Browser-, API- und PDF-Tests. Artisan studio:check vorhanden. Flächiger Bildvergleich und Diagnose in der UI fehlen. |
| 21 | Vue | Lokal | Vue-Modul, Host-Build, Anmeldung, Dienstaufrufe und Sitzungsprüfung über die echte Admin-Seite mit synthetischen Daten geprüft. |
| 22 | Bedienung | Teilweise | Direktes Bearbeiten statt Modusschalter entsprechend späterer Entscheidung. Dialogtests in Chromium und WebKit bei drei Fensterbreiten. Kein echter Gerätetest. |
| 23 | Speichern | Teilweise | Lokale Speicherung mit Fehleranzeige, Tab-Konflikte, getrennte Serverversionen und ältere Kopien. Keine automatische Serverübertragung. KI-Vorschläge fehlen. |
| 24 | Phasen | Teilweise | Acht Phasen dokumentiert. Technische Nachweise ersetzen keine Produktabnahme. |
| 25 | Core-Register | Eingehalten | Vorlagenauflösung, Empfänger und Hybrid-Ausgabe samt Rückbau dokumentiert. |
| 26 | Schema | Teilweise | Schema und Renderer separat versioniert. Version 1 wird geprüft. Migrationspfad und öffentliche Dokumentation weiterer Versionen fehlen. |
| 27 | Medien | Teilweise | Logo aus lokalem Profil als Bilddaten. Lizenzverwaltung, versionierte Bibliothek und sichere Ersetzung fehlen. |
| 28 | Freigabe | Lokal | Zehn Minuten gültige, benutzergebundene Freigabe für eine konkrete Revision einschließlich Medien. Wiederholung, veralteter Stand, verändertes Profil und abgelaufene Freigabe geprüft. |
| 29 | Kompatibilität | Teilweise | Getestet gegen lokale Stände cc1701f, 3abce8d und Fork 7c4dbca mit lokalen Änderungen. Kein Nachweis für künftige Releases. |
| 30 | Gestaltung | Teilweise | Prototyp und überarbeitete Galerie lokal. Keine Produktionsfreigabe. |
| 31 | Einstieg | Lokal | Eigene Modulseite und Menüeintrag. Kontextlinks nur über geeignete Host-Schnittstellen. |
| 32 | Übersetzung | Teilweise | Deutsch, Englisch und Auswahl nach Unternehmenssprache. Individuelle Texte bleiben unverändert. Separate Vorschau für Übersetzungsvorschläge fehlt. |
| 33 | Bibliothek | Teilweise | Textkopien. Verknüpfungen, Vorschau betroffener Vorlagen und Freigabe für Gruppenänderungen fehlen. |

## Abhakbare Abnahme

Ein Haken gilt für den beschriebenen Umfang am geprüften Stand. Für eine spätere Abnahme bitte Commit, Prüfszenario und Ergebnis ergänzen. Die nachfolgenden Teilnachweise, Arbeitspakete und Entscheidungen nicht zu einer Prozentzahl addieren.

### Lokale Teilnachweise

- [x] Editor und Schutzmodul überstehen den Modulabgleich auf beiden geprüften Ständen.
- [x] Eingebundenes Skript stimmt mit der gebauten Datei überein.
- [x] Testfirma, Anschrift und PNG aus dem aktiven Profil im Browser geladen.
- [x] Fehlende Bankrechte und fremde Firma im API-Test abgewehrt.
- [x] Zwei Unternehmensversionen gespeichert und ältere Version als Kopie geöffnet.
- [x] Serverstand nach Löschen des lokalen Testspeichers erneut geöffnet.
- [x] Lokale Historie, Fehlerfälle und Tab-Konflikte im Browser geprüft.
- [x] Neutralen Export und Rückimport sowie 16 ungültige Pakete geprüft.
- [x] Pur, Klar und Edition in je fünf PDF-Fällen auf zwei Hostständen verglichen.
- [x] Dialogfokus und Breiten gemessen. Die dabei gefundenen Fehler bleiben offen.

- [x] Auswahl von Pur, Klar und Edition ohne Änderung des lokalen Speichers geprüft.
- [x] Ohne IBAN lokal versionieren, Browserdruck weiterhin sperren.
- [x] Firmenversion nach verlorener Antwort lesen und Inhalt abgleichen. Abweichenden Mandanten verwerfen.
- [x] Modulpaar zusammenstellen und Dateisummen vor der temporären Installation prüfen.
- [x] Zwei PHP-Prozesse auf derselben SQLite-Datei, ein Erfolg und ein Konflikt. Dritter Prozess liest beide Revisionen.
- [x] Löschenden Rollback verhindern und Inhalt nach Entfernen des Editorcodes prüfen.
- [x] 100 eindeutige Zeilen, Firmierung und Fälligkeit im browserlos erzeugten PDF kontrollieren.
- [ ] Offene Grenze · Wiederholung über Sitzungsgrenzen, Rollenentzug während laufender Anfragen und weitere Datenbanktreiber prüfen.
- [x] Je zwölf 100-Positionen-Muster in einem Prozess bei 128 MiB geprüft. Maximal 102,5 MiB mit expliziter Speicherbereinigung zwischen den Abrufen.
- [x] Dreizehnte Vorschau abgelehnt. Allgemeiner Profilzugriff blieb möglich.
- [x] Drei im Browser exportierte Vorlagen mit je drei Szenarien direkt im Server-Renderer beider lokaler Hosts geprüft.
- [x] PHP- und Modulabhängigkeiten geprüft, esbuild aktualisiert und Paketunterschriften geprüft.
- [x] Browserantworten mit abweichender Firma, unpassendem Typ oder falschem PDF-Anfang verworfen.
- [x] Entzug von Lese- und Bearbeitungsrechten bei Folgeanfragen geprüft.
- [x] Systemdiagnose mit neu aufgebauter Artisan-Anwendung in beiden Installationsproben ausgeführt.
- [x] Dialogfokus und Rückgabe per Escape in Chromium und WebKit geprüft.
- [x] Vollständiger lokaler Host-Build mit Node 26 und pnpm 11.6, echte Anmeldung und CSRF-Test. Der [lokale OSV-Abgleich](../security/README.md) umfasst Web, Mobile, Studio und E-Invoicing.
- [x] 360 synthetische Studio- und Mailvorschauen in einem PHP-Prozess bei 128 MiB geprüft. Spitze 119,8 MiB.
- [ ] Produktionsähnliche Renderlast mit Medien und echten Belegpfaden prüfen. Reserve beim Geometrievergleich verbessern.
- [x] Anfang und Ende der sichtbaren Reihenfolge bei gesperrtem Verschieben erklären.
- [ ] VoiceOver mit den neuen Dialogen prüfen.

### Reihenfolge und Aufwand

Schätzungen für eine Person, ohne Freigabezeiten. Die ausführlichen Kriterien stehen oben und in PAGE_AUDIT.md.

- [x] Jetzt · P1 · Dialogfokus, Dateifeld und mobile Meldung korrigieren. 1–2 Tage. Kein Fokusverlust und 0 px Überlauf bei allen Messbreiten.
- [x] Jetzt · P1 · Speicherort und Firmenstand sichtbar machen, Prüffehler nach Ursache trennen. 2–4 Tage. Testfälle verhindern keinen sicheren Zwischenstand. Keine unabsichtliche Veröffentlichung.
- [x] P0.1 und P0.2 · Belegdaten mit nativer Positions- und Summenausgabe in der unabhängigen Laufzeit verbunden. 100 Positionen per PDFKit geprüft.
- [x] P0.3 · Lokales Original vor stiller Neuerzeugung schützen, beschädigte PDF sperren, fehlende Vorlage ohne Original blockieren.
- [x] P0.4 · Versionsgebundene Freigabe mit getrennter Belegzuordnung und Schutz vor erneuter Verwendung.
- [x] P1.1 und P1.2 · Lokale Parallelzugriffe, Installation, Upgrade, Neustart und echte Admin-Sitzung geprüft. Weitere Datenbanktreiber separat offen.
- [ ] Danach · P1.3 · Aufgabentest, VoiceOver und reale Geräte. 2–4 Tage plus Rekrutierung. Zielwerte im Audit.
- [x] Danach · P2 · Herkunft, Dateigröße, Trefferflächen und Designvergleich verbessern. 2–4 Tage. Keine Kopie beim bloßen Vergleich.
- [ ] Später · P2 · Sprachen, Medien, Bibliothek und MCP ausbauen. Mehrere Wochen. Änderungen nur nach prüfbarer Vorschau und richtiger Berechtigung.

### Alle 33 Entscheidungen

Die Nummern verweisen auf die Nachweise und offenen Kriterien in der Tabelle. Die zwei laufenden Leitplanken sind für diesen Stand erfüllt und bei jedem Eingriff erneut zu prüfen.

- [x] 1 · Core · Eingehalten
- [ ] 2 · Architektur · Teilweise
- [x] 3 · Versionierung · Lokal
- [ ] 4 · Anordnung · Teilweise
- [ ] 5 · Vorschau · Nachweis
- [ ] 6 · Bedingungen · Teilweise
- [x] 7 · MCP · Lokal
- [ ] 8 · Betrieb · Teilweise
- [ ] 9 · Unternehmensebene · Teilweise
- [ ] 10 · Dokumentarten · Teilweise
- [ ] 11 · Bestand · Teilweise
- [ ] 12 · Firmenprofil · Teilweise
- [x] 13 · Serien · Lokal
- [x] 14 · Öffentliches Projekt · Öffentlicher Fork und Merge geprüft
- [x] 15 · Prüfung · Lokal
- [x] 16 · Ausfall · Lokal
- [x] 17 · Rechte · Lokal
- [ ] 18 · Pakete · Lokal
- [ ] 19 · Archiv · Teilweise
- [ ] 20 · Prüfsystem · Teilweise
- [x] 21 · Vue · Lokal
- [ ] 22 · Bedienung · Teilweise
- [ ] 23 · Speichern · Teilweise
- [ ] 24 · Phasen · Teilweise
- [x] 25 · Core-Register · Eingehalten
- [ ] 26 · Schema · Teilweise
- [ ] 27 · Medien · Teilweise
- [x] 28 · Freigabe · Lokal
- [ ] 29 · Kompatibilität · Teilweise
- [ ] 30 · Gestaltung · Teilweise
- [ ] 31 · Einstieg · Lokal
- [ ] 32 · Übersetzung · Teilweise
- [ ] 33 · Bibliothek · Teilweise
