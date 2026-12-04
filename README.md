<div align="center">

<img src="docs/icon.svg" width="96" alt="">

# Zeigerwerk

### Zeigerdiagramme für Wechsel- und Drehstrom

[![Release](https://img.shields.io/github/v/release/JamDevLab/zeigerwerk)](https://github.com/JamDevLab/zeigerwerk/releases/latest)
[![Lizenz: AGPL-3.0-or-later](https://img.shields.io/badge/Lizenz-AGPL--3.0--or--later-blue)](LICENSE)
[![CI](https://github.com/JamDevLab/zeigerwerk/actions/workflows/ci.yml/badge.svg)](https://github.com/JamDevLab/zeigerwerk/actions/workflows/ci.yml)

</div>

Interaktive Zeigerdiagramme für Wechselstrom und Drehstrom: Spannungs- und Stromzeiger eingeben oder aus
Bauteilen berechnen lassen, Leiter- und Stranggrößen, Neutralleiterstrom und Leistung ermitteln und das
Diagramm maßstabsgetreu für Laborberichte exportieren. Eine einzige HTML-Datei, ohne Installation, funktioniert offline.

![Screenshot: Spannungsfall auf einer Leitung mit ΔU, δU und Winkel δ](docs/screenshot.png)

> **Ohne Gewähr:** Zeigerwerk ist ein Lernwerkzeug. Die berechneten Werte und Diagramme können Fehler enthalten.
> Für Prüfungen, Abgaben und erst recht für echte elektrische Anlagen bitte selbst nachrechnen.
> Fehler gerne als [Issue](https://github.com/JamDevLab/zeigerwerk/issues) melden.

## Funktionen

- **Reiter „Zeiger“:** Spannungen und Ströme eingeben, als Betrag und Winkel oder als a + jb.
- **Reiter „Schaltung“:** R, L, C, Spannung und Frequenz eingeben; die Zeiger werden berechnet.
- **Reiter „Darstellung“:** Achsen, Gitter, Maßstab, Farben und Berichtsstil.
- **Im Diagramm:** Zeiger und Beschriftungen mit Maus oder Finger verschieben. Der **?**-Button zeigt die Bedienhilfe.
- **Exportieren ▾:** PNG, SVG oder LaTeX (TikZ).
- **Beispiel laden** (oben): RL-Reihenschaltung, Drehstrom Stern und Dreieck, Spannungsfall auf einer Leitung.

Alle Funktionen im Detail: [docs/FUNKTIONEN.md](docs/FUNKTIONEN.md).

## Datenschutz

- Kein Server, kein Konto, keine Analyse, keine Werbung. Die Datei lädt nichts aus dem Internet nach.
- Deine Diagramme bleiben in deinem Browser (localStorage) und in den Dateien, die du selbst speicherst.

## Herunterladen und starten

**[zeigerwerk.html herunterladen](https://github.com/JamDevLab/zeigerwerk/releases/latest/download/zeigerwerk.html)**

1. Auf den Link oben klicken. Die Datei `zeigerwerk.html` landet in deinem Download-Ordner.
2. Die Datei doppelt anklicken. Sie öffnet sich in deinem Browser (Chrome, Edge, Firefox oder Safari).
3. Fertig. Du brauchst kein Konto, keine Installation und kein Internet.

> Tipp: Deine Eingaben werden automatisch im Browser gespeichert. Wichtige Diagramme sicherst du zusätzlich
> über **💾 Speichern** als Datei, denn beim Löschen der Browserdaten gehen sie sonst verloren.

## Entwicklung

Der gesamte Code steht in `index.html`. Die Rechenlogik liegt ohne DOM-Zugriff im Block `<script id="core">`;
die Tests laden diesen Block mit dem `vm`-Modul von Node.

```bash
npm test
```

Für die Tests reicht Node 18 oder neuer, installiert werden muss nichts. GitHub Actions führt sie bei jedem Push und Pull Request aus.

Das Vorschaubild für Links (`docs/social-preview.png`, 1280 × 640) erzeugt `npm run social` mit Chrome oder Edge
aus dem echten Diagramm. Hochladen: auf GitHub unter Settings → General → Social preview.

### Neue Version veröffentlichen

1. Versionsnummer in `package.json` und `Phasor.VERSION` in `index.html` erhöhen (ein Test prüft, dass beide gleich sind).
2. In `CHANGELOG.md` den Abschnitt `[Unreleased]` in `[X.Y.Z] - JJJJ-MM-TT` umbenennen und einen neuen leeren `[Unreleased]` anlegen.
3. Committen, dann taggen und pushen:

```bash
git tag vX.Y.Z
git push origin main vX.Y.Z
```

GitHub Actions testet, prüft Tag und Version und legt ein Release mit `zeigerwerk.html`, `SHA256SUMS.txt` und den Notizen aus dem CHANGELOG an.
Der Download-Link oben zeigt danach automatisch auf die neue Version.

## Mitwirken

Fehlermeldungen, Ideen und Pull Requests sind willkommen, siehe [CONTRIBUTING.md](CONTRIBUTING.md) und den [Verhaltenskodex](CODE_OF_CONDUCT.md).
Sicherheitslücken bitte privat melden, siehe [SECURITY.md](SECURITY.md).

## KI-Unterstützung

Dieses Projekt wurde mit Hilfe von KI-Werkzeugen (Claude von Anthropic) entwickelt. Anforderungen, Designentscheidungen sowie Prüfung und Test der Ergebnisse liegen beim Maintainer.
Die Rechenlogik ist durch automatische Tests abgedeckt (`npm test`), aber nicht unabhängig fachlich geprüft. Rechne Ergebnisse für Prüfungen, Abgaben und echte Anlagen selbst nach. Fehler bitte als [Issue](https://github.com/JamDevLab/zeigerwerk/issues), Sicherheitslücken privat melden (siehe [SECURITY.md](SECURITY.md)).

## Lizenz

Zeigerwerk steht unter der [GNU Affero General Public License v3.0 oder später](LICENSE) (AGPL-3.0-or-later). Copyright (C) 2026 JamDevLab.

### Haftungsausschluss

Die Software wird ohne jede Gewährleistung bereitgestellt (siehe Abschnitte 15 und 16 der [Lizenz](LICENSE)).
Für die Richtigkeit der Ergebnisse wird keine Haftung übernommen.
