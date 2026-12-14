## Arbeitsweise und Schutz

- Git-Zustand zuerst prüfen. Fremde Änderungen, unversionierte Dateien und Graphartefakte erhalten;
  nur den Auftrag bearbeiten. Keine ungefragten Refactorings, neuen Libraries oder Qualitätsgates.
- Definitionen, betroffene Aufrufer und Tests am aktuellen Code prüfen; vorhandene Bausteine und lokale
  Muster fortführen. Beispiele sind Orientierung, keine Pflicht zur Vereinheitlichung.
  Fachlich folgenreiche Unklarheiten vor der Umsetzung klären.
- Auch bei beauftragtem Refactoring Funktionen, Texte, Layout und Bedienabläufe erhalten,
  soweit deren Änderung nicht ausdrücklich zum Auftrag gehört.
- Fehlerkorrekturen durch passende Regressionstests absichern; relevante Fehler- und Randfälle prüfen.
- Kleine, fokussierte Funktionen und Komponenten bevorzugen; keine generischen Wrapper oder
  zusätzlichen Hilfsschichten ohne konkreten Bedarf.
- Bei geändertem Verhalten oder Arbeitsablauf die betroffene vorhandene Dokumentation gezielt
  aktualisieren; keine zusätzlichen Berichte ohne Bedarf.
- Keine Secrets, `.env`-Dateien, Zugangsdaten oder Benutzerdaten ohne gesonderte Freigabe lesen,
  ausgeben oder kopieren; niemals committen. Nur synthetische Testdaten und isolierte Testziele nutzen.
  Bekannte Sicherheitsdefekte sind keine Vorlage für neue Implementierungen.
- Passende vorhandene Checks ausführen, Nebenwirkungen und Diff prüfen. Beim Abschluss Änderungen,
  tatsächlich ausgeführte Prüfungen und offene Nachweise nennen; übersprungene Tests sind kein Erfolg.
  Git-Veröffentlichung und Deployment benötigen einen eigenen Auftrag.

## Menschliche Lesbarkeit

- Code für lesende Menschen schreiben, nicht auf minimale Zeilenzahl verdichten. Den lesbaren Stil
  des jeweiligen Bestands bei neu geschriebenem und bearbeitetem Code fortführen.
- Methoden, Funktionen und eigenständige Komponenten durch Leerzeilen trennen; innerhalb längerer
  Abläufe fachliche Schritte sinnvoll gliedern.
- Eine Anweisung pro Zeile; keine zusammengedrängten Kontrollblöcke oder komplexen Einzeiler.
  Kurze triviale Ausdrücke bleiben zulässig.
- Umfangreiches JSX mehrzeilig und übersichtlich strukturieren. Verständliche Namen und klar erkennbare
  Verarbeitungsschritte haben Vorrang vor cleverer Verdichtung.
- Formatter und Linter ergänzen die Lesbarkeitsprüfung, ersetzen sie nicht. Das Review prüft diese
  Regeln ausdrücklich. Daraus folgt kein Auftrag zur Umformatierung unberührten Altbestands.

  ## App-Version und Changelog

- App-Version in `package.json` und `package-lock.json`
  (Root und `packages[""].version`) konsistent halten.
- Changelogänderungen desselben Plans unter derselben Zielversion sammeln: englische Einträge im
  bestehenden Format von `CHANGELOG.md`. Keine neue Releasegruppe oder Versionssteigerung pro Ticket
  oder Commit; keine erfundene Releasezuordnung und keine Umsortierung historischer Einträge.