# Changelog

Alle wichtigen Änderungen an Zeigerwerk stehen hier. Das Format folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), die Versionsnummern folgen [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [1.2.1] - 2026-12-30

### Geändert

- Die Lizenz ist jetzt Apache-2.0 (vorher AGPL-3.0-or-later). Die Beitragsvereinbarung (CLA) entfällt. Frühere Releases bleiben unter ihrer Lizenz.

### Behoben

- Kleine Werte unter 1 behalten vier gültige Stellen. Bisher wurden aus 0,12 mA beim Umrechnen 0,1 mA.
- „Neu“ schaltet die Berechnung aus der Schaltung ab. Bisher kamen die alten Zeiger bei der nächsten Änderung der Schaltung zurück.
- Eine beschädigte Datei verändert das offene Diagramm nicht mehr, und präparierte Dateien können keinen Code mehr ausführen.
- Ist ein Diagramm zu groß für den PNG-Export, erscheint eine Meldung.
- Änderungen kurz vor dem Schließen der Seite werden gespeichert.

## [1.2.0] - 2026-12-07

### Neu

- Gelber Hinweis, wenn eine ältere Datei geöffnet wird als die, die in diesem Browser schon lief.

### Behoben

- „Alle Zeiger im Ursprung beginnen“ wirkt jetzt auch bei eingeschalteter Zeigeraddition.

## [1.1.0] - 2026-12-07

### Neu

- Die Versionsnummer steht unten in der App.
- Schalter „Alle Zeiger im Ursprung beginnen“: Leiterspannungen (und Leiterströme im Dreieck) werden aus der Mitte
  gezeichnet statt an den Spitzen der Strangzeiger.

### Geändert

- Die Lizenzangabe in der App lautet jetzt „AGPL-3.0 oder später“, wie im Quellcode.
- „Oben liegen: Spannungen / Ströme“ steht jetzt direkt im Reiter „Darstellung“ statt in der eingeklappten Gruppe.

## [1.0.0] - 2026-11-28

Erste Version.

### Neu

- Spannungs- und Stromzeiger eingeben, polar oder als a + jb, mit Rückgängig/Wiederholen.
- Zeiger aus Bauteilen berechnen: R–L–C in Reihe und parallel, Drehstrom Stern mit N und Dreieck.
- Drehstrom: Leiter- und Stranggrößen, Neutralleiterstrom, Leistung.
- Spannungsfall auf einer Leitung mit ΔU, δU und Winkel δ.
- Hilfskonstruktionen, Zeitverlauf, maßstabsgetreues Diagramm.
- Export als PNG, SVG und LaTeX (TikZ); Speichern und Öffnen als Datei, automatisches Speichern im Browser.
- Eine einzige HTML-Datei, läuft offline ohne Installation.

[Unreleased]: https://github.com/JamDevLab/zeigerwerk/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/JamDevLab/zeigerwerk/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/JamDevLab/zeigerwerk/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/JamDevLab/zeigerwerk/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/JamDevLab/zeigerwerk/releases/tag/v1.0.0
