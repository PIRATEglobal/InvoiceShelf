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
php artisan install:module BankReconciliation 0.1.0
```

Anschließend Routencache bei Bedarf erneuern und Rechte je Firma vergeben. Ein deaktiviertes Modul bleibt bei Codeupdates deaktiviert. Bei Updates keine Neuinstallation durchführen. Version, Kompatibilität, Migrationsbedarf und Aktivierungsstatus gesondert prüfen. Den Code ausschließlich im Fork aktualisieren. Vor dem Entfernen eines Katalogeintrags die Deaktivierung und den Abbau persistenter Links planen.

## Weitere Module

1. Vollständiges SDK-Paket einschließlich gebauter Assets in einem stabilen direkten Unterordner von extensions ablegen. Keine lokalen Daten oder Zugangsdaten einchecken.
2. Modulname und Ordner in bundled.json eintragen. Im Repository-Stamm `php extensions/link-module.php Name` ausführen und nur den erzeugten Link mit `git add -f Modules/Name` aufnehmen.
3. `python3 extensions/test-bundled.py` und die SDK-Paketprüfung ausführen. In einem isolierten Checkout die fehlende Aktivierung vor Installation und danach die echte Integration testen. Für Banking übernimmt das `bash extensions/bank-reconciliation/probe.sh HEAD`.
4. Pro bestehendem Modules-Volume einmal den Link prüfen und bei Bedarf anlegen. Die Installation bleibt eine bewusste Entscheidung pro Modul.
