# Modulprüfung

| ID | Stand | Priorität und Aufgabe |
|---|---|---|
| A01 | Erledigt | P0 Lokaler Test aller vier Module mit Produktionsabhängigkeiten und Hybrid-PDF |
| A02 | Ausstehend | P0 Produktive Abnahme durch Betreiber, alle vier Module |
| A03 | Erledigt | P0 Sicherheits- und Kompatibilitätsprüfung für jeden Merge |
| A04 | Erledigt | P1 Tägliche Release- und Sicherheitsüberwachung |
| A05 | Erledigt | P1 Versionsregister |
| A06 | Erledigt | P1 Rückkehrpfad zu offiziellen Modulen |

[Prüfablauf und Rückkehr zum Herstellerpaket](MODULES.md) · [Versionsregister](versions.json)

A01 wurde lokal mit Gotenberg 8.34 geprüft. Pur, Klar und Edition bestanden Mustang und veraPDF. XML und Archiv blieben nach Wiederholung gültig. A03 ist ein lokaler Prozess ohne GitHub Actions. A02 und EI-05 bleiben getrennte Betreiberfreigaben.

A04 ist als lokale Codex-Automation täglich um 08:00 Uhr eingerichtet. Das Gerät muss für die Prüfung verfügbar sein. Keine GitHub Actions, keine automatische Aktualisierung. Bei einem Gerätewechsel die Planung neu prüfen.

Erster vollständiger Durchlauf am 31.12.2026 auf 23ccff6 gegen 60fc637. Sieben Prüfungen der Versionsüberwachung, fünf Synchronisationstests und 20 Banking-Tests mit 261 Assertions bestanden. Die drei PHP-Audits und 916 npm-Einträge aus vier Lockdateien ergaben keine Treffer. Diese Ergebnisse sind zeitgebunden. Vor dem Merge den jeweils letzten Commit prüfen.
