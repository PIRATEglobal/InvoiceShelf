# Nächste Prüfungen für Banking

| Priorität | Aufgabe und Nutzen | Aufwand geschätzt | Erfolgskriterium |
|---|---|---|---|
| Jetzt, vor Echtdaten | Reale anonymisierte Bankformate und vollständigen Host mit unterschiedlichen Rollen prüfen. Synthetische Antworten decken Besonderheiten der Banken und Berechtigungen nur teilweise ab. | 1–2 Tage | Alle Umsatzsummen pro Richtung und alle erwarteten Konten stimmen, kein Zugriff über Firmengrenzen. |
| Jetzt, vor Freigabe | Mit fünf unvorbereiteten Personen Konto wählen, Dublette beurteilen und Zahlung von Beleg unterscheiden. Screenreader einbeziehen. | 1 Tag | Alle erkennen Zielkonto und Auswirkung vor Bestätigung. |
| Danach | Viele offene Rechnungen und dicht besetzte Beträge unter Parallelzugriff auf Ziel-Datenbanksystemen messen. Bei Bedarf serverseitige Rechnungssuche einführen. | 2–4 Tage | Antwortzeit und Speicher für 10.000 offene Rechnungen belegen, keine Doppelbuchung bei konkurrierenden Requests. |
| Zurückstellen | Unbeaufsichtigte Mahnungen erst nach belegter Abdeckung aller Banktage und Stornos. | Mehrere Tage | Bei jeder Datenlücke bleibt der Versand gesperrt. |
