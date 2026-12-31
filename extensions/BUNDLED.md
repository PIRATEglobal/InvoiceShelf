# Mitgelieferte Module

Der Fork liefert den Code im Image unter `extensions/<ordner>` aus. Ein relativer Link unter `Modules/<Name>` zeigt immer auf den Stand desselben Images. InvoiceShelf verwaltet Installation, Aktivierung und Berechtigungen. Der Link greift weder in die Datenbank noch in die Aktivierung ein.

## Einmalige Einrichtung

Im Anwendungsverzeichnis mit dem Anwendungsbenutzer ausführen.

```sh
php extensions/link-module.php BankReconciliation
```

Ein vorhandenes Volume auf Modules kann den Link im Image verdecken. Der Befehl legt dann nur den fehlenden Link an. Bei einer gleichnamigen Kopie, einem fremden Link oder fehlenden Assets abbrechen und die Ursache prüfen. Keine Dateien überschreiben. Alle Instanzen benötigen denselben relativen Pfad und Zugriff auf den Link. Ein flüchtiges leeres Mount ist ungeeignet.

Nur bei Erstinstallation nach Prüfung der Datenbanksicherung und der Kompatibilität ausführen.

```sh
php artisan install:module BankReconciliation 0.1.1
```

Anschließend Routencache bei Bedarf erneuern und Rechte je Firma vergeben. Ein deaktiviertes Modul bleibt bei Codeupdates deaktiviert. Bei Updates keine Neuinstallation durchführen. Version, Kompatibilität, Migrationsbedarf und Aktivierungsstatus gesondert prüfen. Den Code ausschließlich im Fork aktualisieren. Vor dem Entfernen eines Katalogeintrags die Deaktivierung und den Abbau persistenter Links planen.

## Weitere Module

1. Vollständiges SDK-Paket einschließlich gebauter Assets in einem stabilen direkten Unterordner von extensions ablegen. Keine lokalen Daten oder Zugangsdaten einchecken.
2. Modulname und Ordner in bundled.json eintragen. Im Repository-Stamm `php extensions/link-module.php Name` ausführen und nur den erzeugten Link mit `git add -f Modules/Name` aufnehmen.
3. `python3 extensions/test-bundled.py` und die SDK-Paketprüfung ausführen. In einem isolierten Checkout die fehlende Aktivierung vor Installation und danach die echte Integration testen. Für Banking übernimmt das `bash extensions/bank-reconciliation/probe.sh HEAD`.
4. Pro bestehendem Modules-Volume einmal den Link prüfen und bei Bedarf anlegen. Die Installation bleibt eine bewusste Entscheidung pro Modul.

## Studio und E-Rechnung

Der Composer-Schritt `extensions/build-packages.php` läuft vor Laravel Package Discovery. Ein Build mit abgeschalteten Composer-Skripten ist unvollständig. Das SDK braucht Zugriff auf die festgeschriebenen Composer-Pakete oder einen gefüllten Cache. Änderungen an Studio-Quellen mit `node build.mjs` im Studio-Verzeichnis bauen und die versionierte dist/init.js mitprüfen. Die gemeinsame Dateiliste package-files.json schließt Testdaten aus. Abgeleitete Verzeichnisse studio-runtime und studio-editor enthalten ausschließlich Buildausgaben.

Bei bestehenden Volumes zuerst die vorhandenen Namen und die Datenbankregistrierung abgleichen. Je fehlendem Link einmal `php extensions/link-module.php NAME` verwenden. Bei Konflikten mit Marketplace-Paketen oder manuellen Kopien stoppen. Kein automatischer Austausch. Bereits aktivierte Module können beim nächsten Start den mitgelieferten Stand laden, sobald der Link sichtbar wird.

| Name | Version | Abnahme |
|---|---|---|
| TemplateRuntime | 0.0.4 | Zuerst einrichten. Rendert veröffentlichte Vorlagen und stellt die Mail-Anpassungen bereit. |
| TemplateEditor | 0.0.3 | Danach einrichten. Mit php artisan studio:check und einer PDF-Vorschau prüfen. |
| EInvoicing | 0.1.1 | Eigener Build mit aktualisierten Abhängigkeiten. Keine offizielle Signatur. Vor Aktivierung oder einem Wechsel von einer vorhandenen Installation EI-05 und die Hybrid-PDF-Prüfung abschließen. |

Für Neuinstallationen gilt weiterhin der offizielle Befehl install:module mit Name und Version. Weder Links noch Composer aktivieren Module oder ändern Unternehmensschalter. Die Marketplace-Aktualisierung darf die Fork-Pakete nicht ersetzen.

### Lokale Reproduktion

Mit installiertem Host, gefülltem Composer-Cache und gebauten Studio-Assets im Repository-Stamm ausführen.

```sh
STUDIO_COLD_ONLY=1 STUDIO_PACKAGED=1 STUDIO_COMPOSER=/absolute/path/composer.phar bash extensions/template-editor/probe.sh HEAD
```

Der Test erstellt eine isolierte SQLite-Datenbank, prüft die inaktive Ausgangslage und installiert alle vier Module. Er vergleicht beide Studio-Pakete mit der unabhängigen Node-Ausgabe und prüft nach einer zweiten Installation die Revisionen. Nach dem Wechsel auf Produktionsabhängigkeiten prüft er XML, Routencache und alle sieben Banking-Routen. Die Einbettung in ein PDF erfordert zusätzlich einen geeigneten PDF-Treiber.

## Verdeckte Module bei der Abnahme

`php extensions/audit-modules.php` liest den Katalog und die Pfade ohne Laravel-Boot. Es verändert keine Dateien. Nur bei korrekten Links und vollständigen Basisdateien endet es erfolgreich. Der Test ersetzt weder die Prüfung der Aktivierung pro Unternehmen noch die Herstellerfreigabe.

- `fork-link` bestätigt den erwarteten relativen Link. `expected` und `visible` stammen aus den Manifesten auf dem Datenträger. Die Datenbank kann noch einen älteren Installationsstand melden.
- `shadowed-directory` kennzeichnet eine separate Kopie. Auch bei gleicher Versionsnummer kommen Codeupdates dort nicht automatisch an. `fork_bundle_sha256` beschreibt ausschließlich das mitgelieferte Paket. Bei verdecktem Pfad ist es kein Beleg für den aktiven Code.
- Bei `missing`, `unexpected-link`, `blocked`, `stale-build`, `incomplete-build` oder `bundle-mismatch` die Ursache vor einer Freigabe klären. `optional_ai_manifest` sagt nur aus, ob ein Manifest sichtbar ist.

Der Betreiber muss vor einer Umstellung bestehende Dateien auf lokale Anpassungen vergleichen, den bisherigen Zustand außerhalb des Modul-Suchpfads sicherbar und wiederherstellbar halten und alle Instanzen berücksichtigen. Keine parallelen Kopien desselben Moduls im Suchpfad. Nur freigegebene Pfade einzeln umstellen, dann mit link-module.php und audit-modules.php prüfen. Keine Neuinstallation oder Deinstallation bei einer bisher aktiven Kopie. Bei Abweichungen zur geprüften Version zurückkehren. Die aktuelle E-Rechnungsfreigabe gilt ausschließlich für das bereits getestete Paket. Vor einem Wechsel die Herkunftsprüfung EI-05 und die vollständige Validierung mit dem neuen Paket isoliert wiederholen.
