# StitchPix — Enhancement + SEO/Query Pass (11 Dec 2026)

Site: https://stitchpix.pages.dev · Brand #64DD17 on white · Ads: Adsterra
website 6268131, **ads.js byte-untouched** (verified `git diff` = 0 lines);
new pages use the same settled slots (728 top / 300 in-content / Native
bottom, Smartlink on genuine download only, no Popunder/Social Bar).
Halal screen: clean (no gambling/alcohol/astrology/dating/adult content;
grep scan zero real hits). All completions agent-claimed, awaiting Imad's
rendered-eye verdict.

**Live GSC/Bing query data: PARKED** (websites-account login unavailable).
This pass used keyword/competitor research instead — stated honestly, no
query volumes invented, zeros as zeros, #1 is the aim, never promised.

## Queries targeted (search intent evidence)
Competitors ranking for the head queries (checked 11 Dec): cross-stitch.com,
patternstitcher.com, crossstitchdesk.com, stitchowl.com, makebead.com for
"photo to cross stitch pattern maker free online"; artpatt.com,
stitchtext.com, cozymakery.com for "cross stitch text generator / letter
generator"; patternhoop.com for "cross stitch calculator" + "DMC color
chart". Their common gaps vs StitchPix: text/alphabet maker, calculator,
searchable DMC chart + closest-colour finder, stitched preview, flip/rotate,
SVG export, larger grids (300 wide / 60+ colours / ~489 DMC shades).

Targeted now:
- Head: "photo to cross stitch pattern maker free online" (home title/H1/meta)
- "text to cross stitch pattern maker / cross stitch letter generator" → /text-to-cross-stitch/
- "cross stitch calculator / how much fabric / how many skeins" → /cross-stitch-calculator/
- "DMC colour chart / closest DMC colour" → /dmc-colour-chart/
- Existing: fabric counts, how conversion works, FAQ long-tails.

## Built / enhanced (real working features, no doorway pages)
1. **/text-to-cross-stitch/** — counted 5×7 hand-drawn alphabet (A–Z, 0–9,
   punctuation, ♥), up to 4 lines, any of the 278 shipped DMC colours,
   11–28-count fabric, standard/double letter size, spacing, single/double
   border, live stitch count + finished size + fabric-to-cut + skein
   estimate, PNG chart download (genuine-download Smartlink hook), print.
2. **/cross-stitch-calculator/** — stitches W×H + count + margin + strands →
   finished in/cm, fabric to cut, total stitches, skeins for one colour,
   same-design table across all 8 counts. Maths stated on page.
3. **/dmc-colour-chart/** — searchable/filterable 278-colour chart (number,
   name, hex; colour families), click-to-copy hex, closest-DMC finder ranked
   by CIE Lab ΔE (top 5). Subset + screen-approximation limits stated.
4. **Maker upgrades** — stitched preview view (real X crosses on fabric),
   Flip ↔ and Rotate 90° (undoable; undo snapshots now carry dimensions),
   SVG chart export with legend, stitch-width limit raised 150 → 200
   (engine verified 200×150 @ 40 colours, counts exact), copy updated
   everywhere the old limit was stated.
5. **SEO fixes** — query-led home title (61 ch) / meta (157 ch) / H1; all
   9 pages: unique titles ≤61 ch, meta 118–158 ch, one H1, canonical, OG +
   Twitter + og:image dimensions/alt, theme-color, WebSite + WebApplication
   + FAQ + Breadcrumb JSON-LD (all parse), internal linking (nav, home tool
   cards, cross-links between tools), in-content 300 slot added to long
   content pages, sitemap exact (9 URLs), robots unchanged.
6. **Tests** — new tests/tools.test.mjs (29 checks: calculator maths, text
   grid dims/counts/borders/scale, colour families, flip/rotate identity,
   SVG rect-per-stitch, 200-wide build). Engine suite still 48/48.

## Own-result verification (Node; no headless browser on this VM)
- Synthetic 400×300 "user photo" → sampled 120×90 → 20-colour chart,
  10,800/10,800 stitches counted; JSON export→import grid byte-identical;
  SVG rects = stitches + legend swatches + background exactly.
- Text default "HOME SWEET / HOME ♥" → 65×22, 409 stitches, 4.64×1.57 in
  on 14-count. Calculator 140×100 @14ct → 10×7.14 in, cut 16×13.14 in.
  Nearest-DMC finder: #BA2740 → DMC 321 exactly.
- PNG/PDF downloads share the preview renderer (drawChart) by construction;
  stitched view maps to colour blocks in PDF, renders crosses in PNG.
- NOT verified here: rendered PC/mobile stranger test in a real browser
  (no Chromium on VM) — owed to owner-Chrome / Imad's rendered-eye check.

## Deferrals (honest gaps vs competitors)
- Full ~489-shade DMC palette (ours: honest 278 subset), Anchor threads,
  300-wide grids / 60+ colours (symbol set caps colours at 40), backstitch
  outlines, crop-before-convert, blank-canvas designer, OXS export,
  progress tracker. Each is real work, not a copy change — parked, not faked.

## Top how-to queries for the tutorial-video lane
1. how to turn a photo into a cross stitch pattern free
2. how to make a cross stitch pattern from text / a name
3. how much fabric do I need for cross stitch (calculator)
4. how many skeins of floss do I need for a cross stitch pattern
5. how to find the closest DMC colour to a colour in my photo

## Ship record
- Commit: this commit (see `git log -1`), branch main, pushed + ls-remote verified.
- Live URLs verified 200 with new content after push (see run report).
- IndexNow: submitted all 9 sitemap URLs (result in run report).
