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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
