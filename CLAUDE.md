# Zeigerwerk

Phasor diagram tool for AC and three-phase circuits (German UI). The whole app is one file, `index.html`,
with no build step, no dependencies and no network access. It must keep working when opened via `file://`.

## Commands

```bash
npm test             # node --test test/*.test.mjs (Node 18+, nothing to install)
npm run social       # regenerate docs/social-preview.png with headless Chrome/Edge (CHROME=<path> if not found)
```

Run `npm test` before reporting anything as done. CI (`.github/workflows/ci.yml`) runs the same.

## Structure of index.html

- `<script id="core">`: pure calculation logic, `const Phasor = (() => { ... })()`. No DOM access here.
  The tests load exactly this block with `node:vm`, so anything testable belongs in it
  (complex math, three-phase relations, circuit calculation, ΔU/δU, `reorder`, `toTikz`, ...).
- Second `<script>`: UI (state, rendering of cards, SVG drawing in `draw()`, time plot, export, undo, storage).
- Phasor records: `{id, kind:'U'|'I', name, format, mag, angle, re, im, auto, isCopy, copyOf, start, pos, inSum, gen?, collapsed?}`.
  Values are strings as typed (decimal comma allowed); parse through the core helpers.
- `snapshot()` / `restore()` serialize state + options. The same JSON is used for file save, localStorage autosave
  and undo history.

## Conventions

- Code, comments and commit messages in English; UI text and README in German.
- No libraries and no CDN. Keep it a single file.
- Pointer events (not HTML5 drag and drop), so mouse, pen and touch all work. When an element is moved in the DOM
  during a drag, listen on `window` instead of using pointer capture (capture is lost on DOM moves).
- Exported SVG/PNG/TikZ must be true to scale (1 grid square = 1 cm). Things only meant for the screen get the class
  `ui-only` and are stripped on export.
- Commit in small steps. No `Co-Authored-By: Claude` lines and no Claude mentions in commits or PR texts.

## Compatibility (do not change casually)

- localStorage keys: `zeigerwerk:v1` (state), `zeigerwerk:tab` and `zeigerwerk:seenVersion` (highest version that ran in
  this browser; an older file shows a warning, see `Phasor.compareVersions`). The old key `zeigerdiagramm-analysator:v1`
  is still read once at start so diagrams saved before the rename are kept.
- Saved files carry `app: 'zeigerdiagramm'`; changing it breaks opening existing `.json` files.
- The release workflow publishes `zeigerwerk.html`; the README download link points to
  `releases/latest/download/zeigerwerk.html` in the repo `JamDevLab/zeigerwerk`.

## Domain rules (electrical engineering)

- All magnitudes are RMS values; angles in degrees; complex power S = U · I*.
- φ = φu − φi; positive φ = inductive.
- Three-phase: line voltage U12 = U1 − U2 (drawn from the tip of U2), star point = centroid,
  delta strand current I12 = (I1 − I2) / 3 (no circulating current), I1 = I12 − I31, IN = I1 + I2 + I3.
- ΔU (longitudinal) and δU (transverse) are the components of the difference between two phasor tips,
  parallel and perpendicular to the reference phasor.
- Formula symbols follow DIN 1338 / DIN 5483 in report style (complex quantities underlined).
- Results are not verified by an expert. When changing formulas, add a test with a hand-checked textbook example
  and state the assumed convention in a comment.

## Checking UI changes

There is no browser test framework. Check changes with headless Chrome (`/usr/bin/google-chrome`) driven over CDP,
as in `tools/make-social.mjs`. For drag tests, dispatch events to `document.elementFromPoint(x, y)` like a real
browser does, not directly to the dragged element. Keep such probe scripts in the git-ignored `.check/`.
Do not use the system temp folder.
