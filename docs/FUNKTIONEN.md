# Zeigerwerk: Funktionen im Detail

Kurzfassung und Download: [README](../README.md).

## Speichern
- Jede Änderung wird automatisch im Browser gespeichert (localStorage) und beim nächsten Start wiederhergestellt.
  Das klappt auch, wenn die Datei direkt vom Rechner geöffnet wird (Chrome, Edge, Firefox).
- **💾 Speichern / 📂 Öffnen** sichern das ganze Diagramm (Zeiger, Konstruktionen, Positionen, Optionen)
  als `.json`-Datei.
- **↶ / ↷** oder **Strg+Z / Strg+Y** (Strg+Umschalt+Z) machen jede Änderung rückgängig bzw. wiederholen sie.
  In einem Textfeld gilt das normale Rückgängig des Browsers für dieses Feld.
- **Warnung bei alter Datei:** Der Browser merkt sich die höchste Version, die bei ihm schon lief. Öffnest du danach
  eine ältere Datei (alter Tab, alter Download), erscheint oben ein gelber Hinweis mit Link zur neuesten Version.
  Ohne Internet: Es wird nichts nachgeladen oder abgefragt.

## Zeiger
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

## Schaltung aus Bauteilen
R (Ω), L (mH), C (µF), Quellenspannung und Frequenz eingeben; die Zeiger werden live berechnet:

| Schaltung | Berechnete Zeiger |
|---|---|
| Reihenschaltung R–L–C | U_R, U_L, U_C und I (U_ges = Quellenspannung bei 0°) |
| Parallelschaltung R ‖ L ‖ C | U und die Zweigströme I_R, I_L, I_C |
| Drehstrom Stern mit N | U1…U3 (= U/√3), I_k = U_k / Z_k, dazu automatisch U12…U31 und I_N |
| Drehstrom Dreieck | U12…U31, I12 = U12 / Z_1 …, dazu automatisch die Leiterströme I1…I3 |

Drehstromlasten sind symmetrisch (ein Z für alle Stränge) oder pro Strang einstellbar (R, L, C in Reihe).
Alle Werte sind Effektivwerte. Beim Einschalten werden die bisherigen Zeiger ersetzt (Rückgängig holt sie zurück).

## Drehstrom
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

## Diagramm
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
- Wählbar, ob Spannungen oder Ströme oben liegen (Reiter „Darstellung“). Mit „Ströme“ überdecken die Stromzeiger
  die Spannungszeiger, z. B. wenn Strom und Spannung in Phase sind.
- **Alle Zeiger im Ursprung beginnen:** Leiterspannungen und Leiterströme im Dreieck werden dann nicht an die Spitzen
  der Strangzeiger gehängt, sondern wie ein Stern aus der Mitte gezeichnet. Das gilt auch bei eingeschalteter
  Zeigeraddition: U_ges und I_ges werden weiter berechnet und gezeichnet, die Einzelzeiger aber nicht aneinandergehängt.
  Nur Zeiger, die du selbst verschoben hast, bleiben an ihrem Platz.
- Beschriftungen und Maßstabslegende („1 cm ≙ 50 V“) sind verschiebbar.
- Alle Spannungen oder alle Ströme mit einem Klick ein- und ausblenden.
- Farbschemas: Klassisch Hell, Dunkles Labor, Oszilloskop Grün, Technische Blaupause.
  Hintergrund: Farbschema, weiß oder transparent.
- **Berichtsstil** (Serifenschrift, kursive Formelzeichen, komplexe Größen unterstrichen nach DIN 1338 / DIN 5483),
  Schwarz-Weiß-Modus (Ströme gestrichelt), Ergebniszeilen im Bild ein- und ausschaltbar.

## Hilfskonstruktionen
- **Winkel** zwischen zwei Zeigern (z. B. Lastwinkel δ zwischen U2 und U1), als Bogen mit Beschriftung.
- **ΔU / δU:** der Unterschied zwischen den Spitzen zweier Zeiger, zerlegt in einen Anteil längs zum Bezugszeiger
  (Längsspannungsfall ΔU) und einen quer dazu (Querspannungsfall δU), gezeichnet als grünes rechtwinkliges Dreieck.
  Bei eingeschalteter Addition kann auch U_ges / I_ges gewählt werden.
- Beschriftungen sind frei wählbar (`ΔU_L` ergibt einen Index) und verschiebbar; die Werte erscheinen
  in den Ergebnissen und im Bild.

## Zeitverlauf
Unter dem Diagramm werden die Augenblickswerte x(t) = √2 · X · sin(ωt + φ) über eine Periode gezeichnet,
Spannungen an der linken, Ströme an der rechten Achse. „automatisch“ zeigt U_ges/I_ges bei eingeschalteter Addition,
sonst die eingegebenen Zeiger; „alle Zeiger“ zeigt auch die berechneten. Eigener PNG/SVG-Export.

## Export
- **SVG** mit Größe in cm und **PNG** mit etwa 305 dpi (Auflösung in der Datei hinterlegt).
  Ein Gitterkästchen ist genau 1 cm, eingefügt bei 100 % wird beides maßstabsgetreu gedruckt.
- **LaTeX:** TikZ-Code (`.tex`) mit derselben Geometrie in cm, Farben, Formelzeichen
  (`\underline{U}_{12}` im Berichtsstil) und Ergebniszeilen. In der Präambel `\usepackage{tikz}` und
  `\usetikzlibrary{arrows.meta}` ergänzen, dann mit `\input{zeigerdiagramm.tex}` einbinden.

## Aufbau der Seite
- Oben: Speichern, Öffnen, Neu, Rückgängig/Wiederholen, die Beispielliste und rechts der Link zu GitHub
  (Quellcode, neueste Version, Fehler melden).
- Links drei Reiter: Zeiger (mit Hilfskonstruktionen), Schaltung, Darstellung. Der zuletzt gewählte Reiter bleibt erhalten.
- Rechts: Diagramm, Export-Menü, Ergebnis und Zeitverlauf.
- Auf schmalen Bildschirmen (Tablet hochkant) steht das Diagramm oben und bleibt beim Scrollen sichtbar.
