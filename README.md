# Zeigerwerk

Interaktive Zeigerdiagramme für Wechselstrom und Drehstrom: Spannungs- und Stromzeiger eingeben oder aus
Bauteilen berechnen lassen, Leiter- und Stranggrößen, Neutralleiterstrom und Leistung ermitteln und das
Diagramm maßstabsgetreu für Laborberichte exportieren. Eine einzige HTML-Datei, ohne Installation, funktioniert offline.

![Screenshot: Spannungsfall auf einer Leitung mit ΔU, δU und Winkel δ](docs/screenshot.png)

## ⬇️ Herunterladen und starten

**[zeigerwerk.html herunterladen](https://github.com/JamDevLab/zeigerwerk/releases/latest/download/zeigerwerk.html)**

1. Auf den Link oben klicken. Die Datei `zeigerwerk.html` landet in deinem Download-Ordner.
2. Die Datei doppelt anklicken. Sie öffnet sich in deinem Browser (Chrome, Edge, Firefox oder Safari).
3. Fertig. Du brauchst kein Konto, keine Installation und kein Internet.

> Tipp: Deine Eingaben werden automatisch im Browser gespeichert. Wichtige Diagramme sicherst du zusätzlich
> über **💾 Speichern** als Datei, denn beim Löschen der Browserdaten gehen sie sonst verloren.

> **Ohne Gewähr:** Zeigerwerk ist ein Lernwerkzeug. Die berechneten Werte und Diagramme können Fehler enthalten.
> Für Prüfungen, Abgaben und erst recht für echte elektrische Anlagen bitte selbst nachrechnen.
> Fehler gerne als [Issue](https://github.com/JamDevLab/zeigerwerk/issues) melden.

## Bedienung in Kürze

- **Reiter „Zeiger“:** Spannungen und Ströme eingeben, als Betrag und Winkel oder als a + jb.
- **Reiter „Schaltung“:** R, L, C, Spannung und Frequenz eingeben; die Zeiger werden berechnet.
- **Reiter „Darstellung“:** Achsen, Gitter, Maßstab, Farben und Berichtsstil.
- **Im Diagramm:** Zeiger und Beschriftungen mit Maus oder Finger verschieben. Der **?**-Button zeigt die Bedienhilfe.
- **Exportieren ▾:** PNG, SVG oder LaTeX (TikZ).
- **Beispiel laden** (oben): RL-Reihenschaltung, Drehstrom Stern und Dreieck, Spannungsfall auf einer Leitung.

## Funktionen

### Speichern
- Jede Änderung wird automatisch im Browser gespeichert (localStorage) und beim nächsten Start wiederhergestellt.
  Das klappt auch, wenn die Datei direkt vom Rechner geöffnet wird (Chrome, Edge, Firefox).
- **💾 Speichern / 📂 Öffnen** sichern das ganze Diagramm (Zeiger, Konstruktionen, Positionen, Optionen)
  als `.json`-Datei.
- **↶ / ↷** oder **Strg+Z / Strg+Y** (Strg+Umschalt+Z) machen jede Änderung rückgängig bzw. wiederholen sie.
  In einem Textfeld gilt das normale Rückgängig des Browsers für dieses Feld.

### Zeiger
- Beliebig viele Spannungs- (U) und Stromzeiger (I), jeder einzeln löschbar.
- Eingabe pro Zeiger polar (Betrag und Winkel in Grad) oder kartesisch (a + jb). Beim Umschalten wird der Wert umgerechnet.
  Dezimalpunkt oder -komma; der ±-Button setzt das Vorzeichen, weil Tablet-Zifferntastaturen oft kein Minus haben.
- Namen aus einer Liste (U1, U2, U3, UN, U12, U23, U31, UR, UL, UC, Uges, I1 … Iges) oder frei.
  `U_R1` wird als U mit Index R1 angezeigt.
- Häkchen **„in Summe“** pro Zeiger bestimmt, was in U_ges / I_ges eingeht.
  Bei Kopien, berechneten Drehstromgrößen und Zeigern namens …ges ist es anfangs aus.
- Karten lassen sich mit ▸ auf eine Zeile einklappen; ⇕ klappt alle Spannungen oder alle Ströme ein und aus.
- **Reihenfolge ändern:** Karte am Griff ⠿ nach oben oder unten ziehen (Maus oder Finger) oder den Griff
  anklicken und die Pfeiltasten ↑ ↓ benutzen. Bei der Zeigeraddition bestimmt die Reihenfolge, wie die Kette
  aneinandergehängt wird.
- **Kopien:** gestrichelter Hilfszeiger, der immer den aktuellen Wert seines Originals hat und am Ursprung oder
  an der Spitze eines anderen Zeigers beginnt (z. B. für Parallelogramm-Konstruktionen).

### Schaltung aus Bauteilen
R (Ω), L (mH), C (µF), Quellenspannung und Frequenz eingeben; die Zeiger werden live berechnet:

| Schaltung | Berechnete Zeiger |
|---|---|
| Reihenschaltung R–L–C | U_R, U_L, U_C und I (U_ges = Quellenspannung bei 0°) |
| Parallelschaltung R ‖ L ‖ C | U und die Zweigströme I_R, I_L, I_C |
| Drehstrom Stern mit N | U1…U3 (= U/√3), I_k = U_k / Z_k, dazu automatisch U12…U31 und I_N |
| Drehstrom Dreieck | U12…U31, I12 = U12 / Z_1 …, dazu automatisch die Leiterströme I1…I3 |

Drehstromlasten sind symmetrisch (ein Z für alle Stränge) oder pro Strang einstellbar (R, L, C in Reihe).
Alle Werte sind Effektivwerte. Beim Einschalten werden die bisherigen Zeiger ersetzt (Rückgängig holt sie zurück).

### Drehstrom
| Größe | Berechnet aus | Gezeichnet ab |
|---|---|---|
| Leiterspannung U12 | U1 − U2 | Spitze von U2 (Spannungsdreieck schließt sich) |
| Strangspannung U1 | (U12 − U31) / 3, Sternpunkt = Schwerpunkt | Ursprung |
| Strangstrom im Dreieck I12 | (I1 − I2) / 3, kein Kreisstrom | Ursprung |
| Leiterstrom I1 | I12 − I31 | Spitze von I31 (Stromdreieck schließt sich) |
| Neutralleiterstrom IN | I1 + I2 + I3 | Ursprung |

U23, U31, U2, U3, I23, I31, I2, I3 folgen zyklisch. Jeder dieser Zeiger hat einen Schalter
„automatisch berechnen“, so kann jede Seite die gegebene sein.
Es gibt Warnungen, wenn U12 + U23 + U31 ≠ 0 ist oder im Dreieck I1 + I2 + I3 ≠ 0.

Leistung pro Strang (P, Q, S, φ, cos φ) und gesamt: Stern S_k = U_k · I_k*,
Dreieck S_12 = U12 · I12* (sobald ein Strangstrom im Dreieck bekannt ist).

### Diagramm
- Spannungen immer blau, Ströme immer rot (Summen dunkler).
- Optionale Zeigeraddition (Spitze an Fuß) mit U_ges und I_ges, φ = φu − φi, cos φ, Z = U/I, S/P/Q.
- Achsen: 3-Achsen-Stern L1/L2/L3 (120° versetzt, L1 entlang U1), Achsenkreuz Re/Im mit Skala oder keine
  (das Bild wird dann auf die Zeiger zugeschnitten). Gitter: aus, kartesisch 1 cm oder polar.
- Getrennte Maßstäbe in V/cm und A/cm, von Hand oder automatisch.
- **Verschieben per Drag & Drop** (Maus und Touch), z. B. für Spannungsfall-Ketten.
  Ein Zeiger rastet am Ursprung oder an der Spitze eines anderen Zeigers gleicher Art ein und hängt dann daran,
  er folgt also bei Wertänderungen. Woanders abgelegt behält er einen freien Startpunkt.
  „↺ Position“ in der Karte oder „Zeigerpositionen zurücksetzen“ macht das rückgängig.
- **Mehrfachauswahl:** Shift-/Strg-Klick auf Zeiger oder „Mehrfachauswahl“ einschalten und antippen (Tablet).
  Zieht man einen markierten Zeiger, bewegt sich die ganze Gruppe mit und behält ihre Form.
  Esc, „Auswahl aufheben“ oder ein Tipp ins Leere heben die Auswahl auf. Die Markierung wird nicht exportiert.
- Wählbar, ob Spannungen oder Ströme oben liegen.
- Beschriftungen und Maßstabslegende („1 cm ≙ 50 V“) sind verschiebbar.
- Alle Spannungen oder alle Ströme mit einem Klick ein- und ausblenden.
- Farbschemas: Klassisch Hell, Dunkles Labor, Oszilloskop Grün, Technische Blaupause.
  Hintergrund: Farbschema, weiß oder transparent.
- **Berichtsstil** (Serifenschrift, kursive Formelzeichen, komplexe Größen unterstrichen nach DIN 1338 / DIN 5483),
  Schwarz-Weiß-Modus (Ströme gestrichelt), Ergebniszeilen im Bild ein- und ausschaltbar.

### Hilfskonstruktionen
- **Winkel** zwischen zwei Zeigern (z. B. Lastwinkel δ zwischen U2 und U1), als Bogen mit Beschriftung.
- **ΔU / δU:** der Unterschied zwischen den Spitzen zweier Zeiger, zerlegt in einen Anteil längs zum Bezugszeiger
  (Längsspannungsfall ΔU) und einen quer dazu (Querspannungsfall δU), gezeichnet als grünes rechtwinkliges Dreieck.
  Bei eingeschalteter Addition kann auch U_ges / I_ges gewählt werden.
- Beschriftungen sind frei wählbar (`ΔU_L` ergibt einen Index) und verschiebbar; die Werte erscheinen
  in den Ergebnissen und im Bild.

### Zeitverlauf
Unter dem Diagramm werden die Augenblickswerte x(t) = √2 · X · sin(ωt + φ) über eine Periode gezeichnet,
Spannungen an der linken, Ströme an der rechten Achse. „automatisch“ zeigt U_ges/I_ges bei eingeschalteter Addition,
sonst die eingegebenen Zeiger; „alle Zeiger“ zeigt auch die berechneten. Eigener PNG/SVG-Export.

### Export
- **SVG** mit Größe in cm und **PNG** mit etwa 305 dpi (Auflösung in der Datei hinterlegt).
  Ein Gitterkästchen ist genau 1 cm, eingefügt bei 100 % wird beides maßstabsgetreu gedruckt.
- **LaTeX:** TikZ-Code (`.tex`) mit derselben Geometrie in cm, Farben, Formelzeichen
  (`\underline{U}_{12}` im Berichtsstil) und Ergebniszeilen. In der Präambel `\usepackage{tikz}` und
  `\usetikzlibrary{arrows.meta}` ergänzen, dann mit `\input{zeigerdiagramm.tex}` einbinden.

### Aufbau der Seite
- Oben: Speichern, Öffnen, Neu, Rückgängig/Wiederholen, die Beispielliste und rechts der Link zu GitHub
  (Quellcode, neueste Version, Fehler melden).
- Links drei Reiter: Zeiger (mit Hilfskonstruktionen), Schaltung, Darstellung. Der zuletzt gewählte Reiter bleibt erhalten.
- Rechts: Diagramm, Export-Menü, Ergebnis und Zeitverlauf.
- Auf schmalen Bildschirmen (Tablet hochkant) steht das Diagramm oben und bleibt beim Scrollen sichtbar.

## Entwicklung

Der gesamte Code steht in `index.html`. Die Rechenlogik liegt ohne DOM-Zugriff im Block `<script id="core">`;
die Tests laden diesen Block mit dem `vm`-Modul von Node.

```bash
npm test
```

Für die Tests reicht Node 18 oder neuer, installiert werden muss nichts.

Das Vorschaubild für Links (`docs/social-preview.png`, 1280 × 640) erzeugt `npm run social` mit Chrome oder Edge
aus dem echten Diagramm. Hochladen: auf GitHub unter Settings → General → Social preview.
GitHub Actions führt die Tests bei jedem Push und Pull Request aus.

### Neue Version veröffentlichen

Der Download-Link oben zeigt immer auf die neueste Version. Eine neue Version entsteht durch ein Git-Tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions testet dann und legt ein Release mit der Datei `zeigerwerk.html` an.

## Haftungsausschluss

Die Software wird ohne jede Gewährleistung bereitgestellt (siehe Abschnitte 15 und 16 der [Lizenz](LICENSE)).
Für die Richtigkeit der Ergebnisse wird keine Haftung übernommen.

## Lizenz

[AGPL-3.0-or-later](LICENSE)

## Hinweis

Bei der Entwicklung dieses Werkzeugs wurde KI-Unterstützung genutzt.
