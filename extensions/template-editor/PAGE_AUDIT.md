# Vorlagenstudio · Resonance /page-audit

## Aktuelle Nachprüfung am integrierten Modul

- Ein Klick auf PDF-Muster in der Vorschau lässt InvoiceShelf aus dem aktuellen Entwurf ein gekennzeichnetes Muster erzeugen. Das erfordert das installierte Modul. Das Offline-Studio bleibt ohne Netzwerkzugriff. Schrift und Seitenzahl können sich unterscheiden.
- Chromium und WebKit bestehen die Fokus- und Breitenprüfungen bei 320, 390 und 1440 Pixeln einschließlich Rückgabe nach Escape. Die vollständige Bedienprüfung lief in Chromium. VoiceOver, echte Geräte und unvorbereitete Testpersonen stehen aus.
- Die Beschriftungen erklären die Grenzen beim Verschieben. Im Muster Klar stehen Fälligkeit und Reverse-Charge-Hinweis in getrennten Zeilen. Der Versionsstand einer echten Rechnung ist weiterhin nicht gebunden.
- Die bisherige technische Einschätzung zum Host ist keine Freigabe. Die Abnahmeliste in FUTURE_IMPROVEMENTS.md hat Vorrang vor den historischen Ausgangsbefunden.

## Frühere Nachprüfung nach Umsetzung

Die darunterstehende Tabelle beschreibt die Ausgangsbefunde. Die aktualisierte Abnahme steht in FUTURE_IMPROVEMENTS.md.

- Bestanden bei 320, 390 und 1440 Pixeln. Kein seitlicher Überlauf in Vorlagen, Import und Prüfung. Die Überschrift erhält Fokus und Escape führt zum Auslöser zurück. Das kleine Detailziel ist vergrößert. Die Erfolgsmeldung wird im Seitenfluss ausgegeben.
- Unter Vorlagen → Designs vergleichen bleiben alle drei Ansichten temporär. Escape erhält den gespeicherten Stand. Der Testfall ohne IBAN erlaubt lokale Versionierung. Browserdruck bleibt gesperrt.
- Speicherort zeigt im eingebundenen Modul den lokalen Status, die zugrunde liegende Unternehmensversion und Abweichungen zur Basis. Eine zwischenzeitlich jüngere Serverversion wird erst über die Liste oder beim Speicherkonflikt erkannt. Die Offline-Datei hat keinen Unternehmensspeicher.
- Getrennte Datenbankprozesse, Paketprüfung, Schutz vor Datenverlust beim Entfernen und native PDF-Probe sind hinzugekommen. Noch keine allgemeine Freigabe. Ziele für echte Testpersonen bleiben offen.

## Ausgangsaudit

**Entscheidung zu 0aa5862** · Für lokale Entwurfsarbeit geeignet. Keine Freigabe für echte Rechnungen. Zuerst muss eine Person jederzeit sehen können, wo ihr Entwurf liegt, wer ihn sehen kann und welche Prüfung noch fehlt. Der größte technische Abstand bleibt die Ausgabe derselben Revision ohne Browser.

## Auftrag und Inventar

Personen aus Buchhaltung und Gestaltung sollen im aktiven Unternehmen eine Vorlage wählen, ihre eigenen Daten auf dem Blatt erkennen, eine Änderung prüfen, sicher ablegen und wiederfinden. Erfolg bedeutet, dass niemand versehentlich einen Firmenstand ersetzt, Musterdaten übernimmt oder die Browseransicht für die endgültige Rechnung hält.

Eine Modulroute und eine Offline-Kopie. Inventar aus resources/workspace.html und resources/init.js vor der Bewertung.

1. Einstieg mit Testprofil, Teilprofil, aktiver Firma, fehlendem Logo oder fehlenden Rechten. Datenhinweis, Details, Feldnamen, sieben Beispielszenarien und Zoom.
2. Vorlagenliste mit drei Designs, lokalen Kopien, Suche ohne Treffer, Neuanlage, Umbenennen und Import/Export.
3. Blatt, Design, Einfügen, Blockeigenschaften, bedingte Felder, Textbibliothek, Verschieben, Rückgängig und Wiederholen.
4. Lokale Ablage, Speicherfehler, konkurrierende Tabs, Vergleich, Ersetzen und Abbrechen.
5. Unternehmensliste, leere Liste, Laden, Fehler, Versionsauswahl, ältere Kopie, Bestätigung und Konflikt.
6. Prüfung, Fehler, Warnung, ausgeblendete Elemente, lokale Version, Vorschau, Mehrseiter und Druck.

## Befunde nach Aufgabe

B = im Browser oder im aktuellen Prüfbild beobachtet. C = im Code nachvollzogen. H = Verständlichkeitshypothese, noch ohne Nutzertest. Je Bereich steht die wichtigste Änderung zuerst. Abnahmekriterien sind Ziele.

| Bereich und Aufgabe | Beleg und Risiko | Entscheidung und zuständige Perspektive | Abnahme |
|---|---|---|---|
| 1 · Herkunft verstehen | C · „Beispieldaten“ steht auch über echten Firmendaten. Der Hinweis darunter differenziert, die Auswahl benennt aber keine Aufgabe. | P1 Text · Auswahl „Testfall“ nennen. Herkunft unmittelbar am Blatt lassen. Bei leerem Profil auf Musterfirma hinweisen. | Ohne Details lassen sich Firma, Empfänger und Beträge korrekt zuordnen. Kein erfundener Bankwert bei unvollständiger Firma. |
| 1 · Details erreichen | B · „Details“ ist bei allen drei Messbreiten in mindestens einer Achse kleiner als 24 CSS-Pixel. Abstand zu Nachbarzielen nicht bewertet. | P2 Design · Trefferfläche vergrößern. | Mindestens 24 × 24 im Messlauf. |
| 2 · Vorlage wählen | C/H · Die Miniaturen verwenden Logo, Titel und Linien. Den Unterschied der Zahlungsverteilung zeigen sie nur schematisch. Auswahl erzeugt direkt eine Kopie. | P2 Design · Vor dem Anlegen die drei tatsächlichen Layouts mit demselben Beispiel vergleichbar machen. Keine weitere Vorlage ergänzen. | Vergleich verändert weder Liste noch aktuelle Arbeit. Erst die Wahl erstellt eine Kopie. |
| 2 · Dialog wechseln | B · Nach Vorlagen → Import und Export liegt der Fokus bei 1440, 390 und 320 auf BODY. Der Dialog ist weiterhin offen. Bei 320 beträgt die Überbreite 41 px. | P1 Zugänglichkeit · Fokus bei Inhaltswechsel auf Überschrift setzen. Dateifeld auf verfügbare Breite beschränken. | Fokus bleibt im Dialog. Escape zurück zum Auslöser. Kein seitlicher Überlauf. Auch Neu, Verlauf und Ersetzen prüfen. |
| 2 · Texte weitergeben | C · Vollständiger Export enthält ausgeblendete Texte. Der Hinweis ist korrekt. Die Größenbegrenzung erfährt man erst beim Importfehler. | P2 Vertrauen · „JSON bis 32 KiB“ vor der Auswahl nennen. Neutralen Export bevorzugt lassen. | Grenzgröße und Datenschutz vor der Aktion bekannt. Fehlimport verändert keinen Entwurf. |
| 3 · Ändern | B/C · Adressklick führt direkt zu Herkunft und Darstellung. „Rechnung“ folgt der Belegart. Betreff unter Einfügen. | Beibehalten · Design. Kein zweiter Modusschalter und keine doppelte Blockliste. P2 Text · Bei nicht verschiebbaren Blöcken Grund zeigen. | Adresse mit einem Klick erreichbar. Betreff ohne Änderung der Belegart. Verschieben und Rücknahme mit Tastatur. |
| 3 · Mobil bearbeiten | B · Width390.png zeigt nach Import die Erfolgsmeldung über Teilen der Kopfleiste. Das untere Panel lässt die Adresse sichtbar. | P1 Design · Meldung aus den Bedienelementen verschieben. Panel behalten. | Nach Import sofort Vorschau und Prüfen sichtbar und bedienbar. Mit Bildschirmtastatur wiederholen. |
| 4 · Änderung zurücknehmen | C · Vergleich erklärt einzelnen Schritt und gesamten Stand. Ersetzen wird bestätigt. Beide Versionsreihen können dieselbe Nummer tragen. | P1 Text · „Lokale Versionen“ und „Unternehmensversionen“ durchgängig benennen. Kein zusätzliches „Zurücksetzen“. | Lokale V2 und Firmen-V2 lassen sich ohne Öffnen des Inhalts zuordnen. Abbrechen verändert nichts. |
| 5 · Im Team speichern | B/C · Speichern steckt unter Prüfen, Öffnen unter Vorlagen. „Lokal gespeichert“ beantwortet die Frage nach dem Teamstand nicht. | P1 Aufgabenweg · Einen sichtbaren Speicherort mit letzter Firmenversion und lokalen Änderungen anbieten. Bestehende Speicheraktion dorthin verschieben. Bestätigung über Sichtbarkeit behalten. | Serverstand in höchstens zwei Aktionen auffindbar. Nach Fehler bleibt der letzte bestätigte Stand sichtbar. |
| 5 · Älteren Stand öffnen | B · Nach zwei gespeicherten Versionen erzeugt Stand 1 eine unabhängige Kopie. Datenbank enthält weiterhin zwei Revisionen. | Beibehalten · Funktion. P1 ergänzen · Bei Rollenentzug oder Firmenwechsel während des Ladens Antwort verwerfen. | Kein fremder Inhalt auch bei verspäteter Antwort. Echter Paralleltest mit zwei Verbindungen. |
| 6 · Prüfstatus verstehen | C · errors() bündelt Profil, Bankrechte, Beispielszenario und Layout. Der Fall „Überweisung ohne IBAN“ sperrt auch die lokale Versionssicherung. Der Firmenentwurf hat andere Sperren. | P1 Funktion · Bearbeitungsfehler, Beispieldaten und Ausgabesperren getrennt erklären. Entwurfsstände sicherbar halten. Harte Sperren für Ausgabe erhalten. | Fehlende Bankrechte geben keine Bankdaten preis. Negative Testfälle erlauben einen Entwurf. Keine Freigabe durch Speichern. |
| 6 · Gültigkeit beurteilen | C · Prüfen benennt den aktuellen Fall. Andere Fälle laufen nicht automatisch mit. Druckansicht führt zu window.print(). | P0 Vertrauen · Vor der Ausgabe Browserdruck kennzeichnen. Unabhängige Servervorschau und Ergebnis je Fall ergänzen. | Nur die geprüfte Revision mit identischen Medien und Renderer freigeben. Ungültige und veraltete Antworten verwerfen. |

## Nachweise und Grenzen

- Resonance Page Interrogation Battery und Forward Backlog Protocol aus dem lokalen Kontor-Projekt. Berücksichtigt wurden Aufgabe, Nutzen, Sprache, Orientierung, Handlung, Gestaltung, Korrektheit, Leistung, Zugänglichkeit und Vertrauen. Kontor design.md dient als Referenz für Dialoge und Fokus. Kein öffentlicher Such- oder Akquisepfad. SEO und Kaufabschluss entfallen.
- Frisch ausgeführt wurden Build, Abgleich mit Studio.html, Chromium tests/browser.mjs einschließlich 900 und 390 px sowie tests/page-audit.mjs bei 1440 × 960, 390 × 740 und 320 × 740. Der zweite Lauf protokolliert Messwerte und hat keine automatischen Erfolgsschwellen. Kein Smartphone, kein VoiceOver, keine WebKit-Abnahme.
- Vorhandene Integrationsnachweise für diesen Code sind je 19 Tests mit 287 Prüfungen auf cc1701f und 3abce8d sowie je 15 PDF-Vergleiche mit vorberechneten Positionen. Keine neue produktive Sitzung. Die frühere Auswertung belegt keine vollständige Layoutgleichheit.
- System Health im Modul · Funktionstests bestanden, Pint für app/runtime/tests und Prettier für JS- und MJS-Quellen bestanden, Build bestanden. Die Formel 40/30/30 ergäbe für diese Auswahl 100 Punkte. Kein Gesamtscore für den Host und keine UX-Note. Die Fokus- und Breitenfehler zeigen die Lücke in der automatischen Abdeckung.
- Risiken · Authentifizierung über Testidentität, keine vollständige CSRF-Sitzung. Abhängigkeit von lokalen Hostständen, Composer und Chromium. Keine gleichzeitigen Datenbankzugriffe geprüft. Lokale und entfernte Versionen können auseinanderlaufen. Prozessspitze 125 von 128 MiB im bisherigen PDF-Test. 246 886 Byte Offline-HTML sind keine Aussage zur Ladezeit im Host.
- Geplanter Verständlichkeitstest · Fünf unvorbereitete Personen bearbeiten ohne Anleitung je eine Vorlage. Herkunft der Daten erklären, Betreff ergänzen, Block verschieben und zurücknehmen, Unternehmensstand sichern, nach Neuladen finden und frühere Kopie öffnen. Je Aufgabe Erfolg, Zeit, Fehlklicks und Hilfen erfassen. Ziel mindestens vier von fünf je Aufgabe ohne Hilfe, null Verwechslungen zwischen Prüfung, Speichern und Veröffentlichung. Noch keine gemessenen Nutzerdaten.
