import { createRequire } from "module";
const require = createRequire(import.meta.url);
const tools = require("../assets/js/tools.js");
const eng = require("../assets/js/engine.js");
const dmc = require("../assets/js/dmc.js");

let pass = 0, fail = 0;
function ok(name, cond, extra = "") {
  if (cond) { pass++; console.log("  ✓ " + name); }
  else { fail++; console.log("  ✗ " + name + " " + extra); }
}
console.log("StitchPix tools tests");

// Calculator: 140x100 on 14-count = 10 x 7.14 in; +3in margin => 16 x 13.14 cut
const c = tools.calcProject(140, 100, 14, 3, 2, 3000);
ok("calc finished 10 x 7.14 in", c.finishedIn[0] === 10 && c.finishedIn[1] === 7.14, JSON.stringify(c.finishedIn));
ok("calc finished cm", c.finishedCm[0] === 25.4 && c.finishedCm[1] === 18.14, JSON.stringify(c.finishedCm));
ok("calc cut adds margin both sides", c.cutIn[0] === 16 && c.cutIn[1] === 13.14, JSON.stringify(c.cutIn));
ok("calc total stitches", c.totalStitches === 14000);
ok("calc skeins 3000 sts @2 strands = 2", c.skeinsToBuy === 2 && c.skeinsExact === 2);
ok("calc strands scale: 4 strands halves stitches/skein",
   tools.calcProject(10, 10, 14, 3, 4, 0).stitchesPerSkein === 750);
ok("calc 18-count same design is smaller",
   tools.calcProject(140, 100, 18, 3, 2, 0).finishedIn[0] === 7.78);
ok("calc guards zero/garbage input", tools.calcProject(0, 0, 0, -1, 0, -5).width === 1);

// Text grid: "HI" = 5+1+5 wide, 7 tall; stitch count = H(17) + I(11)
const hi = tools.textToGrid("HI", {});
ok("text HI dims 11x7", hi.width === 11 && hi.height === 7, hi.width + "x" + hi.height);
ok("text HI stitch count exact", hi.stitches === 28, String(hi.stitches));
const home = tools.textToGrid("HOME SWEET\nHOME ♥", { border: 1 });
ok("text two lines + border dims", home.width === 10 * 5 + 9 + 6 && home.height === 7 + 2 + 7 + 6,
   home.width + "x" + home.height);
ok("text lowercase is charted as capitals",
   tools.textToGrid("hi", {}).stitches === hi.stitches);
ok("text unknown char becomes space, not a wrong letter",
   tools.textToGrid("H~I", {}).width === 17);
ok("text double scale quadruples stitches",
   tools.textToGrid("HI", { scale: 2 }).stitches === hi.stitches * 4);
ok("text double border bigger than single",
   tools.textToGrid("HI", { border: 2 }).width === tools.textToGrid("HI", { border: 1 }).width + 4);
ok("every glyph is 5x7", Object.values(tools.FONT5X7).every(g =>
   g.length === 7 && g.every(r => /^[01]{5}$/.test(r))));
ok("alphabet covers A-Z 0-9",
   "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("").every(ch => tools.FONT5X7[ch]));

// Colour families
ok("family: pure red is Reds & pinks", tools.colourFamily([186, 39, 64]) === "Reds & pinks");
ok("family: black", tools.colourFamily([0, 0, 0]) === "Black & grey");
ok("family: white", tools.colourFamily([255, 255, 255]) === "White & cream");
ok("family: brand lime is Greens", tools.colourFamily([100, 221, 23]) === "Greens");
ok("every palette colour gets a family",
   dmc.DMC.every(d => typeof tools.colourFamily(d.rgb) === "string" && tools.colourFamily(d.rgb).length > 0));

// Flip / rotate / SVG on a real built pattern (own-result round-trips)
const px = [];
const cols = [[200,30,30],[30,200,30],[30,30,200],[240,220,40]];
for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
  const col = cols[(x + y) % 4]; px.push(col[0], col[1], col[2], 255);
}
const pat = eng.buildPattern(px, 8, 6, 4);
const gridBefore = pat.grid.slice();
eng.flipPattern(pat); eng.flipPattern(pat);
ok("flip twice = identity", JSON.stringify(pat.grid) === JSON.stringify(gridBefore));
eng.rotatePattern(pat);
ok("rotate swaps dims", pat.width === 6 && pat.height === 8);
eng.rotatePattern(pat); eng.rotatePattern(pat); eng.rotatePattern(pat);
ok("rotate x4 = identity", pat.width === 8 && pat.height === 6 &&
   JSON.stringify(pat.grid) === JSON.stringify(gridBefore));
const svg = eng.patternToSVG(pat, "both");
const filled = pat.grid.filter(v => v >= 0).length;
ok("SVG has one rect per stitch + legend swatches",
   (svg.match(/<rect/g) || []).length === filled + pat.colours.length + 1,
   String((svg.match(/<rect/g) || []).length) + " vs " + filled);
ok("SVG legend names every floss", pat.colours.every(c => svg.includes("DMC " + c.code)));
ok("SVG is well-formed-ish (opens/closes)", svg.startsWith("<svg") && svg.trimEnd().endsWith("</svg>"));

// 200-stitch width (new maker limit) builds correctly and fast enough
const W = 200, H = 150, big = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4;
  big[i] = x * 255 / W; big[i+1] = y * 255 / H; big[i+2] = 128; big[i+3] = 255;
}
const t0 = Date.now();
const bigPat = eng.buildPattern(big, W, H, 40, {});
ok("200x150 @40 colours builds, counts exact",
   bigPat.grid.length === 30000 &&
   bigPat.colours.reduce((s, c) => s + c.count, 0) === 30000 &&
   bigPat.colours.length <= 40, (Date.now() - t0) + "ms");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
