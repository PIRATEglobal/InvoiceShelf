# Prüfung der vier Kontor-Module

[Versionsregister](versions.json) · [Ledger](TASK_LEDGER.md) · [Paketbau](../BUNDLED.md)

## Tägliche Überwachung

Im Checkout des geprüften Stands `python3 extensions/security/assurance.py` ausführen. Erforderlich sind Python 3, PHP, Composer (alternativ absoluter Pfad in COMPOSER_BINARY), Host-Vendor, Node mit npm und curl. Das Programm liest offizielle GitHub- und Marketplace-Metadaten, prüft Host, Entwicklungs- und Laufzeitabhängigkeiten der E-Rechnung mit Composer und vergleicht die vier JS-Lockdateien mit einem frisch geladenen npm-OSV-Archiv. Banking teilt sich die Werkzeuge des Studios und die Vue-Laufzeit des Hosts. Für interne Module gelten die im Fork freigegebenen Manifeste. Es gibt keine getrennten externen Releasequellen für diese drei Module.

Bei REVIEW oder Abbruch zuerst zwischen Änderungen, Sicherheitsmeldungen und fehlenden Daten unterscheiden. Keine automatische Aktualisierung. Bei einem neuen Stand Änderungsprotokoll, SDK, API, PHP, Migrationen und Rückweg prüfen. Einen separaten Branch erstellen und die betroffenen Module mit dem Zielstand neu bauen. Quellstand und Prüfsummen erst nach Prüfung im Register nachziehen. Ausgefallene Abfragen wiederholen. Ein unvollständiger Lauf ist keine Freigabe. --local prüft nur das Register. --archive reproduziert einen npm-Abgleich mit einem vorhandenen Archiv. Beide Optionen sind für die Merge-Prüfung gesperrt, da diese das Programm ohne Optionen aufruft.

## Verbindlicher lokaler Test vor jedem Merge nach kontor

1. Prüfkandidat auf aktuellen fork/kontor aufsetzen. In einem sauberen Checkout Host und Studio mit ihren Lockdateien installieren. Composer-Cache für den Offline-Test vorwärmen. Keine Kundendaten verwenden.
2. STUDIO_COMPOSER, CONFORMANCE_MUSTANG_JAR, CONFORMANCE_VERAPDF_BIN als absolute Pfade und CONFORMANCE_GOTENBERG_HOST als isolierten lokalen Testdienst auf http://127.0.0.1 mit Port setzen. Java im PATH bereitstellen. Teststand Gotenberg 8.34, Java 21, Mustang CLI 2.25.0, veraPDF 1.30.2. gh benötigt Leserechte für den Fork und den Actions-Status. Auf macOS ist die Freigabe zum Start der Playwright-Browser erforderlich.
3. `bash extensions/security/before-merge.sh` ausführen. Bei Fehler oder fehlender PASS-Zeile abbrechen. Die Prüfungen umfassen Paketvalidierung, Playwright, Banking-Rennen, Studio-Revisionen, XML, alle drei Hybrid-Layouts, Originalerhalt und erneutes Laden ohne Entwicklungsabhängigkeiten. Die allgemeine Ledger-Prüfung garantiert Abdeckung, keine Erledigung fremder Aufgaben.
4. Vor dem Merge den gemeldeten Head und die Basis mit dem PR vergleichen, Actions-Status erneut prüfen und den Merge an den geprüften Head binden. Bei Änderungen wiederholen. Die Prüfung gilt für diesen Prüflauf und dieses Commit-Paar. Sie setzt keine serverseitige Branch-Regel. Bei Änderungen mit Auswirkungen auf die produktive E-Rechnung gilt zusätzlich EI-05.

## Produktive Abnahme durch den Betreiber

Nach einem freigegebenen Update den tatsächlich laufenden Commit und die vier Modulversionen protokollieren. Pro Modul die Zuordnung mit php extensions/link-module.php NAME --check, Aktivierung, Berechtigungen und Fehlermeldungen prüfen. Bestehende fremde Verzeichnisse unverändert lassen. Keine echten Geschäftsvorgänge auslösen.

- Banking 0.1.1, sieben Routen, synthetische CSV-Vorschau ohne Import und ohne Bankabruf.
- TemplateRuntime 0.0.4, Originaldatei einer Testrechnung unverändert, Logo, Firmierung und Seitenumbrüche im PDF prüfen.
- TemplateEditor 0.0.3, php artisan studio:check und Vorschau eines bestehenden Testentwurfs ohne Speichern oder Veröffentlichung.
- EInvoicing 0.1.1, Herkunft des Builds dokumentieren. Mit isolierten Testdaten und dem tatsächlichen PDF-Treiber XML-Einbettung, BT-44, Beträge, Umsatzsteuer und Reverse Charge abgleichen. Mustang und veraPDF müssen bestehen. Bei fehlender Eignung keine Aktivierung und keine stillschweigende einfache PDF. Keine Freigabe für XRechnung oder Peppol ableiten.

Nur anonymisierte Ergebnisse mit Zeitpunkt, Commit, Modul, Version, Test und Befund ablegen. Keine Rechnungen oder Zugangsdaten ins Repo übernehmen. A02 bleibt bis zum Nachweis offen.

Siehe [EI-05](EI-05.md) für die genaue Paketidentität und die verbleibenden Freigabeschritte.

## Rückkehr zum signierten E-Invoicing

1. Bei neuem Herstellerpaket oder geändertem Hash zuerst Rückrufstatus, Kompatibilität, Versionsfolge und Sicherheitsmeldungen prüfen. Ein Marketplace-Hash oder die gleiche Versionsnummer ersetzt die Signaturprüfung nicht.
2. Auf einer isolierten Kopie über den offiziellen Marketplace-Installer Signatur mit den eingebauten Schlüsseln, Paketgröße und Hash prüfen. Keine neuen Vertrauensschlüssel und kein Überschreiben des Fork-Links. Datenmigration und Rückweg mit einem getrennten Testbestand prüfen.
3. Offizielles Paket und Fork an denselben synthetischen Rechnungen vergleichen. XML-Felder, Steuern, Reverse Charge, Anhänge, PDF/A-3 und unveränderte Archive prüfen. Vorhandene Unternehmensschalter und Zugriffe müssen erhalten bleiben.
4. Nach isolierter Prüfung des signierten Ersatzes mit einem eigenen PR den lokalen E-Invoicing-Build, Link und Katalogeintrag herausnehmen, Bezugsquelle im Register und Prüfpfad umstellen. Den Betreiberwechsel von persistentem Link zum geprüften Original separat koordinieren. Keine Deinstallation mit Datenbereinigung. Bei inkompatiblen Migrationen vor dem Wechsel stoppen.
5. Bei Rückfall das zuletzt geprüfte Paket nur mit kompatiblem Schema verwenden. Bei Zweifeln Ausgabe sperren und Betreiber entscheiden lassen. Banking, Editor und Runtime bleiben unabhängige Fork-Pakete. Bei einem künftigen offiziellen Ersatz gilt derselbe Prüfpfad pro Modul einschließlich eigener Daten und Rechte.
