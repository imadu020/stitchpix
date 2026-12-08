import { createRequire } from "module";
const require = createRequire(import.meta.url);
const dmc = require("../assets/js/dmc.js");
const eng = require("../assets/js/engine.js");

let pass = 0, fail = 0;
function ok(name, cond, extra="") {
  if (cond) { pass++; console.log("  ✓ " + name); }
  else { fail++; console.log("  ✗ " + name + " " + extra); }
}
function eq(a, b) { return Math.abs(a - b) < 1e-9; }

console.log("StitchPix engine tests");

// 1. Palette: at least 100 real DMC colours, staples present
ok("palette has >= 100 colours", dmc.DMC.length >= 100, "got " + dmc.DMC.length);
for (const code of ["310","Blanc","321","700","796","783","950","951","754"]) {
  ok("palette includes DMC " + code, dmc.DMC.some(d => d.code === code));
}
ok("every palette entry has code, name, hex",
   dmc.DMC.every(d => d.code && d.name && /^#[0-9A-Fa-f]{6}$/.test(d.hex)));

// 2. DMC matching: pure black -> 310, pure white -> Blanc
ok("pure black matches DMC 310", dmc.nearestDMC(0,0,0).code === "310", dmc.nearestDMC(0,0,0).code);
ok("pure white matches Blanc", dmc.nearestDMC(255,255,255).code === "Blanc", dmc.nearestDMC(255,255,255).code);

// 3. Quantization: synthetic 4-colour image -> exactly those <=4 clusters
const cols = [[200,30,30],[30,200,30],[30,30,200],[240,220,40]];
const px = [];
for (let i = 0; i < 64; i++) { const c = cols[i % 4]; px.push(c[0], c[1], c[2], 255); }
const reps = eng.quantize(px, 64, 4);
ok("4-colour fixture quantizes to exactly 4 clusters", reps.length === 4, "got " + reps.length);
const repSet = new Set(reps.map(r => [r.r, r.g, r.b].join(",")));
ok("clusters are exactly the 4 source colours",
   cols.every(c => repSet.has(c.join(","))), [...repSet].join(" | "));
const reps2 = eng.quantize(px, 64, 2);
ok("quantize to 2 gives exactly 2 clusters", reps2.length === 2, "got " + reps2.length);

// 4. Pattern build: stitch-count totals equal grid cell count
const pat = eng.buildPattern(px, 8, 8, 4);
ok("pattern grid is 8x8 = 64 cells", pat.grid.length === 64);
const total = pat.colours.reduce((s, c) => s + c.count, 0);
ok("stitch counts sum to grid cell count", total === 64, "got " + total);
ok("pattern uses <= 4 DMC colours", pat.colours.length <= 4, "got " + pat.colours.length);
ok("every colour has a distinct symbol",
   new Set(pat.colours.map(c => c.symbol)).size === pat.colours.length);
ok("every colour has a skein estimate >= 1", pat.colours.every(c => c.skeins >= 1));

// 5. Finished-size maths: 100 stitches on 14-count = 7.14 in / 18.14 cm
const s = eng.finishedSize(100, 14);
ok("100 st on 14-count = 7.14 in", eq(s.inches, 7.14), "got " + s.inches);
ok("100 st on 14-count = 18.14 cm", eq(s.cm, 18.14), "got " + s.cm);
const s2 = eng.finishedSize(90, 18);
ok("90 st on 18-count = 5 in", eq(s2.inches, 5), "got " + s2.inches);

// 6. Export JSON round-trip
const json = eng.patternToJSON(pat);
const back = eng.patternFromJSON(json);
ok("JSON round-trip keeps dimensions", back.width === pat.width && back.height === pat.height);
ok("JSON round-trip keeps grid", JSON.stringify(back.grid) === JSON.stringify(pat.grid));
ok("JSON round-trip keeps colour codes",
   JSON.stringify(back.colours.map(c => c.code)) === JSON.stringify(pat.colours.map(c => c.code)));
let threw = false;
try { eng.patternFromJSON('{"app":"Other","grid":[]}'); } catch (e) { threw = true; }
ok("foreign JSON is rejected", threw);

// 7. RB-3: palette self-match — every entry's nearest DMC is itself (278/278)
{
  const bad = dmc.DMC.filter(d => dmc.nearestDMC(d.rgb[0], d.rgb[1], d.rgb[2]).code !== d.code);
  ok("palette self-match 278/278 (no duplicate hexes shadowing entries)",
     bad.length === 0 && dmc.DMC.length === 278, "bad: " + bad.map(d => d.code).join(","));
  ok("DMC 554 hex differs from 210", dmc.DMC.find(d => d.code === "554").hex !== dmc.DMC.find(d => d.code === "210").hex);
  ok("DMC 3033 hex differs from 842", dmc.DMC.find(d => d.code === "3033").hex !== dmc.DMC.find(d => d.code === "842").hex);
}

// 8. RB-2: sampleToGrid preserves 1px and 2px lines at 200x200 -> 20x20
{
  const iw = 200, ih = 200, px = new Uint8ClampedArray(iw * ih * 4).fill(255);
  for (let y = 0; y < 200; y++) { const i = (y * 200 + 100) * 4; px[i] = px[i + 1] = px[i + 2] = 0; }        // 1px vertical
  for (let x = 0; x < 200; x++) { const i = (100 * 200 + x) * 4; px[i] = px[i + 1] = px[i + 2] = 0; }        // 1px horizontal
  for (let y = 0; y < 200; y++) for (let d = 0; d < 2; d++) { const i = (y * 200 + 50 + d) * 4; px[i] = px[i + 1] = px[i + 2] = 0; } // 2px vertical
  const g = eng.sampleToGrid(px, 200, 200, 20, 20);
  let colMin = 255, rowMin = 255, col2Min = 255;
  for (let k = 0; k < 20; k++) {
    colMin = Math.min(colMin, g[(k * 20 + 10) * 4]);
    rowMin = Math.min(rowMin, g[(10 * 20 + k) * 4]);
    col2Min = Math.min(col2Min, g[(k * 20 + 5) * 4]);
  }
  ok("sampleToGrid keeps 1px vertical line trace (<250 grey)", colMin < 250, "got " + colMin);
  ok("sampleToGrid keeps 1px horizontal line trace (<250 grey)", rowMin < 250, "got " + rowMin);
  ok("sampleToGrid keeps 2px line trace (<250 grey)", col2Min < 250, "got " + col2Min);
}

// 9. RB-1: assignment quality on a smooth 2D ramp.
// Ramp definition (documented approximation of the Phase-1 harness): an
// 80x60 bilinear RGB ramp between four photo-like corner colours
// (sky blue -> warm cream across the top, sage green -> terracotta down the
// sides), i.e. x sweeps hue, y sweeps lightness, like a landscape gradient.
// Gate: <3% of cells may be >5 ΔE (CIE76 Lab) worse than the best match the
// full 278-colour palette contains for that cell. Old engine scored 13.2%
// on this same ramp; Phase 1 measured 18.1% on their ramp variant.
{
  const W = 80, H = 60, rp = new Uint8ClampedArray(W * H * 4);
  const lerp = (a, b, t) => Math.round(a + (b - a) * t);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / (W - 1), v = y / (H - 1);
    const top = [lerp(86, 247, u), lerp(132, 231, u), lerp(178, 188, u)];
    const bot = [lerp(122, 176, u), lerp(158, 96, u), lerp(94, 64, u)];
    const i = (y * W + x) * 4;
    rp[i] = lerp(top[0], bot[0], v); rp[i + 1] = lerp(top[1], bot[1], v); rp[i + 2] = lerp(top[2], bot[2], v); rp[i + 3] = 255;
  }
  const rpat = eng.buildPattern(rp, W, H, 16);
  const dE = (l1, l2) => Math.sqrt((l1[0] - l2[0]) ** 2 + (l1[1] - l2[1]) ** 2 + (l1[2] - l2[2]) ** 2);
  let excess = 0;
  for (let i = 0; i < W * H; i++) {
    const r = rp[i * 4], g2 = rp[i * 4 + 1], b = rp[i * 4 + 2];
    const lab = dmc.rgbToLab(r, g2, b);
    const bestD = dE(lab, dmc.nearestDMC(r, g2, b).lab);
    const aHex = rpat.colours[rpat.grid[i]].hex;
    const aD = dE(lab, dmc.rgbToLab(...dmc.hexToRgb(aHex)));
    if (aD - bestD > 5) excess++;
  }
  ok("ramp assignment: <3% of cells >5 ΔE worse than palette best (limit 16)",
     excess / (W * H) < 0.03, "got " + (100 * excess / (W * H)).toFixed(2) + "%");
  ok("ramp assignment: colour limit respected", rpat.colours.length <= 16, "got " + rpat.colours.length);
  // Phase-1 worst case: rgb(101,116,75) olive must land on DMC 469 (ΔE 2.4), not 840 brown
  const olive = new Uint8ClampedArray(16 * 4);
  for (let i = 0; i < 16; i++) { olive[i * 4] = 101; olive[i * 4 + 1] = 116; olive[i * 4 + 2] = 75; olive[i * 4 + 3] = 255; }
  const opat = eng.buildPattern(olive, 4, 4, 16);
  ok("olive rgb(101,116,75) lands on DMC 469 Avocado Green", opat.colours[opat.grid[0]].code === "469",
     "got " + opat.colours[opat.grid[0]].code);
}

// 10. Confetti cleanup: singles removed; checkerboard and 1px line untouched
{
  function mkPat(grid, w, h, codes) {
    const p = { width: w, height: h, grid: grid.slice(), colours: codes.map((c, i) => {
      const d = dmc.DMC.find(x => x.code === c);
      return { code: d.code, name: d.name, hex: d.hex, count: 0, symbol: eng.SYMBOLS[i], skeins: 1, skeinsExact: 0 };
    }) };
    return eng.recountPattern(p);
  }
  const stray = new Array(81).fill(0); stray[40] = 1;
  const ps = mkPat(stray, 9, 9, ["Blanc", "310"]);
  eng.cleanConfetti(ps);
  ok("confetti: isolated single stitch is cleaned", ps.grid[40] === 0 && ps.colours.length === 1);
  const cb = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) cb.push((x + y) % 2);
  const pcb = mkPat(cb, 8, 8, ["310", "Blanc"]); const cbBefore = pcb.grid.join(",");
  eng.cleanConfetti(pcb);
  ok("confetti: 2-colour checkerboard untouched", pcb.grid.join(",") === cbBefore);
  const line = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) line.push(x === 4 ? 1 : 0);
  const pl = mkPat(line, 9, 9, ["Blanc", "310"]); const lineBefore = pl.grid.join(",");
  eng.cleanConfetti(pl);
  ok("confetti: 1px line untouched", pl.grid.join(",") === lineBefore);
}

// 11. Dithering: limit respected + interleaved pattern in transition zones
{
  const gw = 40, gh = 10, gp = new Uint8ClampedArray(gw * gh * 4);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const v = Math.round(x / (gw - 1) * 255), i = (y * gw + x) * 4;
    gp[i] = gp[i + 1] = gp[i + 2] = v; gp[i + 3] = 255;
  }
  const off = eng.buildPattern(gp, gw, gh, 4);
  const on = eng.buildPattern(gp, gw, gh, 4, { dither: true });
  ok("dither OFF respects limit 4", off.colours.length <= 4, "got " + off.colours.length);
  ok("dither ON respects limit 4", on.colours.length <= 4, "got " + on.colours.length);
  // Interleaving: in the middle rows of a dithered ramp, adjacent cells in a
  // row alternate colours far more often than in the flat-banded version.
  function alternations(p) {
    let n = 0;
    for (let y = 0; y < p.height; y++) for (let x = 1; x < p.width; x++)
      if (p.grid[y * p.width + x] !== p.grid[y * p.width + x - 1]) n++;
    return n;
  }
  ok("dither ON interleaves colours in transitions (more alternations than OFF)",
     alternations(on) > alternations(off), "on=" + alternations(on) + " off=" + alternations(off));
}

// 12. patternFromJSON recounts (stored counts are not trusted) + validation
{
  const p = eng.buildPattern(new Uint8ClampedArray([255,0,0,255, 0,0,255,255, 255,0,0,255, 0,0,255,255]), 2, 2, 4);
  const o = JSON.parse(eng.patternToJSON(p));
  o.colours.forEach(c => { c.count = 9999; c.skeins = 99; c.skeinsExact = 99; });
  const back2 = eng.patternFromJSON(JSON.stringify(o));
  const tot = back2.colours.reduce((s, c) => s + c.count, 0);
  ok("patternFromJSON recounts counts from the grid", tot === 4 && back2.colours.every(c => c.count === 2),
     "total " + tot);
  ok("patternFromJSON recomputes skeins/skeinsExact",
     back2.colours.every(c => c.skeins === 1 && Math.abs(c.skeinsExact - Math.round((2 / 1500) * 100) / 100) < 1e-9));
  let threw2 = false;
  const oBad = JSON.parse(eng.patternToJSON(p)); oBad.grid[0] = 42;
  try { eng.patternFromJSON(JSON.stringify(oBad)); } catch (e) { threw2 = true; }
  ok("patternFromJSON rejects out-of-range grid indices", threw2);
  // -1 (erased / no stitch) round-trips and is excluded from counts
  const p2 = JSON.parse(eng.patternToJSON(p)); p2.grid[0] = -1;
  const back3 = eng.patternFromJSON(JSON.stringify(p2));
  ok("patternFromJSON keeps -1 cells and excludes them from counts",
     back3.grid[0] === -1 && back3.colours.reduce((s, c) => s + c.count, 0) === 3);
  const withSkeins = JSON.parse(eng.patternToJSON(p));
  ok("patternToJSON includes skeins fields",
     withSkeins.colours.every(c => typeof c.skeins === "number" && typeof c.skeinsExact === "number"));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
