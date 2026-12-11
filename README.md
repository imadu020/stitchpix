# StitchPix — photo → cross-stitch pattern maker

Free, no-sign-up maker tool: upload a photo and get a stitchable
cross-stitch chart in your browser. Everything runs on-device in canvas —
the photo never leaves the visitor's device.

- **Engine** (`assets/js/engine.js`): real median-cut colour quantization,
  CIE Lab matching to DMC floss, finished-size maths, stitch counts and
  labelled skein estimates.
- **Palette** (`assets/js/dmc.js`): 278 real DMC stranded-cotton colours
  (floss number + official name + screen-approximation hex). A curated
  subset, stated honestly on the site — not the full DMC range.
- **Features**: upload + drag-drop, built-in sample picture, stitch width
  20–200, colour count 2–40, fabric count 11–28 with live finished size,
  colour / colour+symbol / symbol chart views with zoom, click-to-repaint
  editing and palette swaps, per-colour legend with stitch counts and
  skein estimates, stitched preview, flip/rotate, print view, localStorage saves, PNG/PDF/SVG/JSON export + JSON import.
- **Tools** (`assets/js/tools.js`): text-to-cross-stitch maker (counted 5x7
  alphabet), cross-stitch calculator (finished size / fabric to cut / skeins),
  searchable DMC colour chart + closest-floss finder.
- **Build**: `python3 build.py` (static generation, vanilla JS).
- **Tests**: `node tests/engine.test.mjs` (48 checks) + `node tests/tools.test.mjs` (29 checks), all green.
- **Launch chain**: see `CHAIN_OWED.md`. BASE = https://stitchpix.pages.dev,
  hard colour #64DD17 on white.
