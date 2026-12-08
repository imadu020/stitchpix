#!/usr/bin/env python3
"""StitchPix — photo -> cross-stitch pattern maker.
Static build, fleet pattern. Colour #64DD17 (hard lime) on white.
Everything runs in the visitor's browser on canvas; the photo never
leaves the device. The DMC palette shipped is a curated subset of the
real DMC stranded-cotton range (count computed from assets/js/dmc.js at
build time and stated honestly on the site)."""
import json, os, re

BASE = "https://stitchpix.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "8 December 2026"
INDEXNOW_KEY = "71c1698d49ce2c590cc8d7afe25e3517"

# count palette entries: entries look like ["code","name","#hex"]
with open(os.path.join(ROOT, "assets", "js", "dmc.js"), encoding="utf-8") as _f:
    PALETTE_COUNT = len(re.findall(r'\["[^"]+","[^"]+","#[0-9A-Fa-f]{6}"\]', _f.read()))

NAV = [("Pattern Maker", "/"), ("How It Works", "/how-it-works/"),
       ("Fabric Counts", "/fabric-counts/"), ("FAQ", "/faq/"), ("About", "/about/")]

DISCLAIMER = ("StitchPix is a free pattern maker. Floss numbers and colour names are from the real "
              "DMC stranded-cotton range, but the hex values shown are screen approximations — check "
              "against a physical DMC shade card before buying floss. Skein counts are estimates, "
              "not guarantees.")


def head(title, desc, path, ld_extra="", noindex=False):
    url = BASE + path
    ld = ('{"@context":"https://schema.org","@type":"WebSite","name":"StitchPix","url":"' + BASE + '/"}')
    robots = '<meta name="robots" content="noindex, follow">' if noindex else ''
    canon = '' if noindex else f'<link rel="canonical" href="{url}">'
    # GA property is created in the launch chain; the gtag block is added then (fleet pattern).
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="StitchPix">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}/assets/og.png">
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">{ld}</script>
{ld_extra}
</head>
<body>
<div id="loader" role="status">Loading StitchPix…</div>
<header class="site-head">
  <div class="head-in">
    <a class="brand" href="/"><span class="logo-mark"><img src="/assets/img/logo.svg" alt="" width="34" height="34"></span>Stitch<span>Pix</span></a>
    <nav>{''.join(f'<a href="{h}">{t}</a>' for t, h in NAV)}</nav>
  </div>
</header>
<main>
<div class="ad-slot leader-slot" data-slot="page-top"></div>
"""


SISTERS = [
    ("Crochet Library", "C", "#880E4F", "https://crochet-library.pages.dev", "44 crochet stitches illustrated + free patterns"),
    ("PhotoMint", "P", "#0277BD", "https://photomint.pages.dev", "Photo editor & ID photos in your browser"),
    ("Figurinhas BR", "F", "#D500F9", "https://figurinhas-2yt.pages.dev", "Sticker maker — create and share sticker packs"),
    ("WebMint Hub", "W", "#33691E", "https://webmintpk.pages.dev", "All our free sites in one hub"),
]


def sisters():
    cards = "".join(
        f'<a class="sister-card" style="--sc:{c}" href="{u}">'
        f'<span class="sister-mark">{m}</span><span class="sister-body"><strong>{n}</strong>'
        f'<span>{d}</span></span><span class="sister-go">Open →</span></a>'
        for n, m, c, u, d in SISTERS)
    return f"""<section class="sisters">
  <h2>Related sites</h2>
  <div class="sister-grid">{cards}</div>
</section>
"""


DIRECTORY = [('Craft & Making',
  [('StitchPix', 'https://stitchpix.pages.dev', 'Photo to cross-stitch pattern maker'),
   ('Crochet Library', 'https://crochet-library.pages.dev', 'Crochet stitches & patterns'),
   ('Mehndi Studio', 'https://mehndi-studio-bh9.pages.dev', 'Mehndi designs for every occasion')]),
 ('Creator Tools',
  [('PhotoMint', 'https://photomint.pages.dev', 'Photo editor & ID photos'),
   ('Figurinhas BR', 'https://figurinhas-2yt.pages.dev', 'Sticker maker & packs'),
   ('CutMint', 'https://cutmint.pages.dev', 'Auto video editor in your browser'),
   ('ClipMint', 'https://clipmint-580.pages.dev', 'Shorts clipping & captions')]),
 ('Fun & Entertainment',
  [('Playpocket', 'https://playpocket.pages.dev', '200 free browser games'),
   ('Dreamland', 'https://dreamlandhd.pages.dev', 'Free legal movies & anime'),
   ('Party Questions Hub', 'https://party-questions.pages.dev', '700 question cards for parties')]),
 ('Study & Tools',
  [('ScholarPath', 'https://web.scholarpath.workers.dev', 'Scholarships for Pakistani students'),
   ('Word Solver', 'https://word-solver-94j.pages.dev', 'Unscrambler, anagram solver & Wordle helper'),
   ('Test Arena', 'https://test-arena-1nz.pages.dev', 'Every type of test, every level — timed mocks')]),
 ('Hub', [('WebMint', 'https://webmintpk.pages.dev', 'All our sites in one hub')])]


def directory():
    def esc(s):
        return s.replace("&", "&amp;")
    groups = ""
    for gname, entries in DIRECTORY:
        links = "".join(
            f'<li><a href="{u}"><strong>{esc(n)}</strong> — {esc(l)}</a></li>'
            for n, u, l in entries)
        groups += f'<div class="fleet-group"><h3>{esc(gname)}</h3><ul>{links}</ul></div>'
    return ('<section class="fleet-dir" id="all-our-websites">\n'
            '  <h2>All our websites</h2>\n'
            '  <p class="small">Every free tool and guide in the WebMint fleet — one family, no sign-ups.</p>\n'
            f'  <div class="fleet-grid">{groups}</div>\n'
            '</section>\n')


def foot(scripts=("ads",)):
    # Smartlink: read the value from assets/js/ads.js (like the palette count);
    # emit the labelled footer "Sponsored" link ONLY when it is non-empty.
    with open(os.path.join(ROOT, "assets", "js", "ads.js"), encoding="utf-8") as _f:
        _ads_src = re.sub(r"/\*.*?\*/", "", _f.read(), flags=re.S)  # ignore commented examples
        _m = re.search(r'smartlink:\s*"([^"]*)"', _ads_src)
    smartlink = _m.group(1) if _m else ""
    sponsored = (f'  <p class="small"><a href="{smartlink}" rel="sponsored noopener" target="_blank">Sponsored</a></p>\n'
                 if smartlink else "")
    js = '<script src="/assets/js/ads.js" defer></script>\n<script src="/assets/js/motion.js" defer></script>'
    if "app" in scripts:
        js += ('\n<script src="/assets/js/dmc.js" defer></script>'
               '\n<script src="/assets/js/engine.js" defer></script>'
               '\n<script src="/assets/js/app.js" defer></script>')
    return f"""<div class="ad-slot" data-slot="page-bottom"></div>
</main>
{sisters()}
<footer class="site-foot">
  <div class="site-foot-in">
  <p><strong>StitchPix</strong> — turn any photo into a stitchable cross-stitch chart, free, in your browser. Palette checked {CHECKED}.</p>
  <p class="foot-note">{DISCLAIMER}</p>
{sponsored}  <p class="small"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/faq/">FAQ</a> · <a href="/#all-our-websites">All our websites</a></p>
  </div>
</footer>
{js}
</body>
</html>
"""


def breadcrumb_ld(title, path):
    label = title.split(" — ")[0].split(" | ")[0]
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "StitchPix", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": label, "item": BASE + path}]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def page(title, desc, path, body, ld_extra="", scripts=("ads",)):
    if path != "/":
        ld_extra = ld_extra + breadcrumb_ld(title, path)
    return head(title, desc, path, ld_extra) + body + (directory() if path == "/" else "") + foot(scripts)


def faq_ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def faq_html(faqs):
    return "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)


def app_ld(name, path):
    data = {"@context": "https://schema.org", "@type": "WebApplication",
            "name": name, "url": BASE + path, "applicationCategory": "DesignApplication",
            "operatingSystem": "Any (browser)", "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


FAQS = [
    ("Is StitchPix really free? Do I need an account?",
     "Yes — completely free, no account, no sign-up. The whole maker runs in your browser, so "
     "there is nothing to pay for and nothing to unlock. The maker's real limits are stated "
     "plainly: charts up to 150 stitches wide and up to 40 colours per chart."),
    ("Does my photo get uploaded anywhere?",
     "No. Your photo is drawn onto a canvas on your own device and converted there. It is never "
     "sent to a server — there is no server side to this tool at all."),
    (f"How many DMC colours does StitchPix use?",
     f"The palette shipped with this site holds {PALETTE_COUNT} real DMC stranded-cotton colours — "
     "floss number, official colour name and a screen approximation of the shade. It is a curated "
     "subset covering the full hue range, not the complete DMC range, and the maker only ever picks "
     "from these colours. Hex values are screen approximations: check against a physical DMC shade "
     "card before you buy."),
    ("How many colours should I choose for my photo?",
     "Start with 12–20 for most photos. Fewer colours (4–10) gives a bold, poster-like chart that is "
     "fast to stitch and easy on the floss budget; more colours (25–40) keeps gradients and shading, "
     "especially in portraits. If the chart looks muddy, raise the colour count before you raise "
     "the stitch width."),
    ("What stitch width should I pick?",
     "Width is the number of stitches across. 40–60 stitches suits small motifs and logos; 80–120 "
     "keeps real detail in a photo. Bigger grids look better but take much longer to stitch — the "
     "finished-size line under the maker tells you exactly how large the piece will be on your fabric."),
    ("How is the skein estimate worked out?",
     "One DMC skein holds 8.7 m of six-strand floss. Stitching with two strands, a common planning "
     "figure is roughly 1,500 full cross stitches per skein. StitchPix divides each colour's stitch "
     "count by that figure and rounds up. Tension, fabric count and strand count all change the real "
     "number, so treat it as an estimate and buy a little extra."),
    ("Can I edit the chart before printing?",
     "Yes. Every colour in the legend has a Paint button: select it, then click or drag on the "
     "chart to repaint cells, use Fill to flood a whole area with that colour, or Erase to turn "
     "cells back into plain fabric (no stitch). Undo (button or Ctrl/Cmd+Z) steps back, and you "
     "can click a different floss colour in the palette strip to swap a legend colour entirely. "
     "Stitch counts and skein estimates update as you edit."),
    ("Can I save my patterns?",
     "Yes — patterns save into your browser's local storage (this device only, nothing uploaded), "
     "and you can export any pattern as a PNG chart, a multi-page PDF, or a JSON file you can "
     "re-import later."),
    ("Can I download a printable PDF?",
     "Yes — the Download PDF button builds a multi-page A4 PDF on your device: page 1 is the "
     "whole chart with grid numbers and the full legend, and the following pages are large "
     "readable tiles of the chart labelled by row and column range."),
    ("What does dithering do?",
     "Dithering (Floyd–Steinberg) spreads the rounding error between neighbouring stitches, "
     "which can make smooth gradients and skin tones look softer at low colour counts. It is "
     "off by default because it leaves a speckled texture some stitchers dislike — try both "
     "and compare the preview; the colour limit is respected either way."),
    ("What does 'Clean up stray single stitches' do?",
     "Cross-stitchers call isolated single stitches of a colour 'confetti'. When this option is "
     "on (it is by default), a stitch is only changed when it is completely surrounded by one "
     "other colour — at least 6 of its 8 neighbours — so real detail, thin lines and "
     "checkerboard patterns are never touched."),
]

MAKER = f"""
<div id="dropzone" class="dropzone no-print" role="button" tabindex="0" aria-label="Upload a photo">
  <strong>Drop a photo here, or click to choose one</strong>
  <p class="small">JPG, PNG, WebP — any image your browser can open. Your photo never leaves this device — the conversion happens on this page.</p>
  <input type="file" id="file-input" accept="image/*" hidden>
</div>
<p id="status" class="no-print" role="status" aria-live="polite"></p>
<p id="pattern-note" class="no-print" hidden>This pattern came from a file / your saved patterns — pick a photo to start a new chart.</p>
<p class="no-print"><button type="button" class="btn ghost" id="sample-btn">↻ Reload the sample picture</button>
<span class="small">The sample above is already converted — change any control and watch the chart rebuild.</span></p>
<div class="src-row">
  <img id="src-preview" alt="Your photo, shown only on this device">
  <div class="controls no-print">
    <label class="fld">Stitch width: <span id="ctl-width-out">80</span> stitches
      <input type="range" id="ctl-width" min="20" max="150" step="1" value="80"></label>
    <label class="fld">Colours: <span id="ctl-colours-out">16</span>
      <input type="range" id="ctl-colours" min="2" max="40" step="1" value="16"></label>
    <label class="fld">Fabric count
      <select id="ctl-fabric">
        <option value="11">11-count Aida</option>
        <option value="14" selected>14-count Aida</option>
        <option value="16">16-count Aida</option>
        <option value="18">18-count Aida</option>
        <option value="20">20-count Aida</option>
        <option value="22">22-count Aida</option>
        <option value="25">25-count Aida</option>
        <option value="28">28-count Aida</option>
      </select></label>
    <label class="fld">Zoom (cell size)
      <input type="range" id="ctl-zoom" min="6" max="30" step="1" value="14"></label>
    <label class="fld check"><input type="checkbox" id="ctl-cleanup" checked> Clean up stray single stitches</label>
    <label class="fld check"><input type="checkbox" id="ctl-dither"> Dithering (Floyd–Steinberg)</label>
  </div>
</div>
<p class="small no-print">Real limits, stated plainly: charts up to 150 stitches wide, up to 40 colours.</p>
<p id="meta" role="status"></p>
<p class="small"><strong>Honest limitation:</strong> this is a screen approximation of floss colours —
portraits and skin tones need more colours and a bigger grid. Floss shades are approximations too:
check against a physical DMC shade card before buying.</p>
<div class="toolbar no-print" role="group" aria-label="Editing tools">
  <span class="group-label">Tools</span>
  <button type="button" class="btn active" data-tool="paint">Paint</button>
  <button type="button" class="btn ghost" data-tool="fill">Fill</button>
  <button type="button" class="btn ghost" data-tool="erase">Erase</button>
  <button type="button" class="btn ghost" id="undo-btn">Undo</button>
</div>
<div class="toolbar no-print" role="group" aria-label="Chart view">
  <span class="group-label">View</span>
  <button type="button" class="btn active" data-view="colour">Colour blocks</button>
  <button type="button" class="btn ghost" data-view="both">Colour + symbols</button>
  <button type="button" class="btn ghost" data-view="symbol">Symbol chart</button>
  <span class="spacer"></span>
  <button type="button" class="btn ghost" id="export-png">Download PNG</button>
  <button type="button" class="btn ghost" id="export-pdf">Download PDF</button>
  <button type="button" class="btn ghost" id="export-json">Download JSON</button>
  <button type="button" class="btn ghost" id="print-btn">Print chart</button>
  <label class="btn ghost">Import JSON <input type="file" id="import-json" accept="application/json" hidden></label>
</div>
<div class="chart-wrap"><canvas id="chart" aria-label="Your cross-stitch chart"></canvas></div>
<h2 class="print-only">StitchPix pattern — legend</h2>
<div class="table-scroll"><div id="legend"></div></div>
<div class="ad-slot" data-slot="in-content"></div>
<section class="no-print" data-reveal>
  <h2>Floss palette — the {PALETTE_COUNT} DMC colours shipped with StitchPix</h2>
  <p id="paint-note" class="small">This is the complete palette this maker can pick from — a curated subset of the
  DMC range with broad hue coverage, not the full DMC catalogue. Click a legend colour's Paint button,
  then click a swatch here to swap that colour for a different floss.</p>
  <div id="palette" class="palette"></div>
</section>
<section class="no-print" data-reveal>
  <h2>Save this pattern</h2>
  <p class="small">Saved patterns live only in this browser (localStorage) — nothing is uploaded.</p>
  <label class="fld">Pattern name <input type="text" id="save-name" maxlength="60" placeholder="e.g. Grandma's garden"></label>
  <p><button type="button" class="btn" id="save-btn">Save pattern</button></p>
  <ul id="saved-list"></ul>
</section>
"""

PAGES = {}

PAGES["index.html"] = page(
    "StitchPix — Photo to Cross-Stitch Pattern Maker (Free, No Sign-Up)",
    f"Turn any photo into a stitchable cross-stitch chart in seconds: real colour quantization, matched to {PALETTE_COUNT} real DMC floss colours, with a symbol chart, stitch counts, skein estimates and a printable chart. Free, on-device, no sign-up.",
    "/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Your photo never leaves your device</p>
  <h1>Your photo, as a <span>cross-stitch chart</span></h1>
  <p class="lede">Drop in a photo and StitchPix reduces it to real DMC floss colours — a colour-block
  chart, a symbol chart, per-colour stitch counts and skein estimates, ready to print. The sample
  picture below is already converted: move a slider and watch it rebuild.</p>
</section>
{MAKER}
<section data-reveal>
  <h2>How it works, in four steps</h2>
  <div class="steps">
    <div class="step"><strong>1 · Add a photo</strong>Upload or drag one in — or start from the sample. Nothing is uploaded; the file is read by your own browser.</div>
    <div class="step"><strong>2 · Pick size &amp; colours</strong>Set the stitch width (up to 150 stitches) and how many floss colours to allow (up to 40). The finished size on 11 to 28-count fabric is worked out live.</div>
    <div class="step"><strong>3 · Edit the chart</strong>Paint, fill or erase cells, undo mistakes, swap any floss colour from the palette, and check the chart as colour blocks or symbols.</div>
    <div class="step"><strong>4 · Print, save, stitch</strong>Print the chart and legend, download a PNG, a multi-page PDF or JSON, or save the pattern in your browser for later.</div>
  </div>
  <p><a href="/how-it-works/">Read how the conversion engine works →</a></p>
</section>
<section>
  <h2>Questions, answered honestly</h2>
  {faq_html(FAQS[:4])}
  <p><a href="/faq/">All questions →</a></p>
</section>""", faq_ld(FAQS[:4]) + app_ld("StitchPix Pattern Maker", "/"), scripts=("ads", "app"))

PAGES["how-it-works/index.html"] = page(
    "How Photo to Cross-Stitch Conversion Works | StitchPix",
    "Median-cut colour quantization, CIE Lab matching to real DMC floss, and how to choose colour counts and stitch widths for a chart that actually stitches well.",
    "/how-it-works/", f"""
<section class="hero">
  <p class="kicker">Under the hood</p>
  <h1>How a photo becomes a <span>stitchable chart</span></h1>
  <p class="lede">No fake posterize filter: StitchPix runs a real colour-quantization engine in your
  browser, then matches every colour it finds to the nearest real DMC floss.</p>
</section>
<section>
  <h2>Step 1 — Shrink to the grid</h2>
  <p>Your photo is first drawn at its natural size (capped at 2,000 px on the long side), then
  every stitch cell is computed as the true area average of the photo pixels it covers — say
  80 stitches wide, with the height following the photo's aspect ratio. Each averaged cell becomes
  one cross stitch, and thin lines and small details survive the shrink instead of vanishing.
  The maker's limits are plain: charts up to 150 stitches wide, up to 40 colours.</p>
  <h2>Step 2 — Median-cut quantization</h2>
  <p>A photo holds thousands of colours; a chart needs a handful. StitchPix collects every colour
  in the shrunken image, then repeatedly splits the colour box with the widest channel range at
  its weighted median — the classic median-cut algorithm — until only your chosen number of
  colours remains. Each surviving colour is a real colour from your photo (the pixel nearest its
  box's weighted average — a medoid, not a blend), so big areas of sky or skin keep their true shade.</p>
  <h2>Step 3 — Matching to real DMC floss</h2>
  <p>Every quantized colour is converted to the CIE Lab colour space and matched to the nearest of
  the {PALETTE_COUNT} DMC stranded-cotton colours in the shipped palette, using perceptual (Lab)
  distance — the same way a human eye judges "closest". Then every stitch is re-checked against
  the chosen floss set and assigned to whichever chosen floss is perceptually closest to it, and
  the set itself is refined while a swap measurably improves the match. Colours that land on the
  same floss are merged, so the final chart often uses slightly fewer colours than you allowed.
  Optional Floyd–Steinberg dithering and stray-single-stitch cleanup are in the maker. The hex
  values shown are screen approximations of the floss shades — check against a physical DMC shade card.</p>
  <h2>Choosing a colour count</h2>
  <p><strong>2–8 colours:</strong> logos, pixel-art looks, bold simple shapes. <strong>10–20:</strong>
  most photos — pets, houses, landscapes. <strong>25–40:</strong> portraits and anything with soft
  gradients. More colours always means more skeins to buy and more thread changes while stitching,
  so use the smallest count that still reads clearly.</p>
  <h2>Choosing a stitch width</h2>
  <p>Detail lives in the grid size. Under 40 stitches wide, faces dissolve; 80–120 stitches keeps
  real photographic detail. Remember the trade-off: doubling the width quadruples the stitches —
  and roughly quadruples your stitching time.</p>
  <p><a class="btn" href="/">Open the maker</a></p>
</section>""")

PAGES["fabric-counts/index.html"] = page(
    "Fabric Counts Explained — 11 to 28 Count Aida | StitchPix",
    "What fabric count means, the real maths behind finished size (stitches ÷ count = inches), and how to pick between 11, 14, 16, 18, 20, 22, 25 and 28-count Aida for your pattern.",
    "/fabric-counts/", """
<section class="hero">
  <p class="kicker">Fabric Counts</p>
  <h1>11 to 28 count — <span>what it means</span></h1>
  <p class="lede">The count is simply how many stitches fit in one inch of fabric. That one number
  decides how big your finished piece will be.</p>
</section>
<section>
  <h2>The maths (it really is this simple)</h2>
  <p><strong>Finished width in inches = stitches across ÷ fabric count.</strong> A 100-stitch-wide
  pattern on 14-count fabric finishes at 100 ÷ 14 = <strong>7.14 inches</strong> wide (18.14 cm).
  The same pattern on 18-count finishes at 5.56 inches — same stitches, smaller piece, finer look.</p>
  <table class="data"><thead><tr><th>Fabric</th><th>Stitches per inch</th><th>100 × 80 pattern finishes at</th><th>Best for</th></tr></thead>
  <tbody>
    <tr><td>11-count Aida</td><td>11</td><td>9.09 × 7.27 in (23.09 × 18.47 cm)</td><td>Big, bold stitches; children and beginners</td></tr>
    <tr><td>14-count Aida</td><td>14</td><td>7.14 × 5.71 in (18.14 × 14.51 cm)</td><td>Beginners, larger stitches, most photos</td></tr>
    <tr><td>16-count Aida</td><td>16</td><td>6.25 × 5.00 in (15.88 × 12.70 cm)</td><td>A finer finish without tiny stitches</td></tr>
    <tr><td>18-count Aida</td><td>18</td><td>5.56 × 4.44 in (14.11 × 11.29 cm)</td><td>Detailed pieces, experienced stitchers</td></tr>
    <tr><td>20-count Aida</td><td>20</td><td>5.00 × 4.00 in (12.70 × 10.16 cm)</td><td>Small, crisp finished pieces</td></tr>
    <tr><td>22-count Aida</td><td>22</td><td>4.55 × 3.64 in (11.55 × 9.24 cm)</td><td>Fine detail, small pieces</td></tr>
    <tr><td>25-count Aida</td><td>25</td><td>4.00 × 3.20 in (10.16 × 8.13 cm)</td><td>Very fine work, often stitched over one thread</td></tr>
    <tr><td>28-count Aida</td><td>28</td><td>3.57 × 2.86 in (9.07 × 7.26 cm)</td><td>The finest common count; miniatures</td></tr>
  </tbody></table>
  <p>The maker on the home page offers all eight counts — 11, 14, 16, 18, 20, 22, 25 and 28 — and
  shows the finished size live for whichever you pick.</p>
  <h2>How much fabric to cut</h2>
  <p>Cut your fabric at least 3 inches (about 7.5 cm) larger than the finished size on every side —
  you need room for framing or hemming, and for the hoop while you work. The maker on the home page
  shows the finished size live for the count you select.</p>
  <h2>Which count should you choose?</h2>
  <p>New to cross stitch, or stitching a big bold design? Stay on 14-count. Want the same pattern to
  finish smaller and crisper, and your eyes are happy with smaller stitches? Go 16 or 18. The
  pattern itself — stitch counts, colours, skeins — does not change with the count; only the
  finished size does.</p>
  <p><a class="btn" href="/">Open the maker</a></p>
</section>""")

PAGES["faq/index.html"] = page(
    "StitchPix FAQ — Colours, Skeins, Saving & Privacy",
    "Every common question about StitchPix: DMC palette size, colour counts, skein estimates, editing, saving patterns, printing and privacy.",
    "/faq/", f"""
<section class="hero">
  <p class="kicker">FAQ</p>
  <h1>Questions, <span>answered honestly</span></h1>
</section>
<section>{faq_html(FAQS)}</section>""", faq_ld(FAQS))

PAGES["about/index.html"] = page(
    "About StitchPix — A Free On-Device Pattern Maker",
    "Why StitchPix exists: a free, no-signup photo-to-cross-stitch maker that runs entirely on your device, with a real quantization engine and a real DMC palette.",
    "/about/", f"""
<section class="hero"><h1>About <span>StitchPix</span></h1></section>
<section>
<p>Most photo-to-pattern converters gate the useful output behind a sign-up, a chart cap or a
per-pattern fee. StitchPix is the opposite: a free maker that runs entirely in your browser —
your photo is never uploaded, there is no account, and the printable chart is yours the moment
it renders.</p>
<h2>What is real here</h2>
<ul>
<li><strong>A real engine.</strong> Median-cut colour quantization (not a posterize filter), then perceptual CIE Lab matching to real DMC floss.</li>
<li><strong>A real palette.</strong> {PALETTE_COUNT} DMC stranded-cotton colours with their real floss numbers and official names. Hex shades are labelled screen approximations.</li>
<li><strong>Honest numbers.</strong> Stitch counts are counted cell by cell; skein figures are labelled estimates with their basis stated; the palette is described as the subset it is, never as the full DMC range.</li>
</ul>
<h2>What StitchPix is not</h2>
<p>{DISCLAIMER}</p>
<p class="small">Facts checked {CHECKED}.</p>
</section>""")

PAGES["privacy/index.html"] = page(
    "Privacy — StitchPix",
    "Your photo never leaves your device. Patterns are stored only in your browser's local storage. No account, no uploads.",
    "/privacy/", """
<section class="hero"><h1>Privacy</h1></section>
<section>
<p>StitchPix runs entirely in your browser. The photo you choose is read by your own device and
converted on a local canvas — it is never uploaded, logged or shared, because there is no server
side to this tool. Patterns you save live in localStorage on this device only and are deleted
if you clear this site's data; exported PNG, PDF and JSON files are generated on your device.
There is no account and we ask for no personal details.</p>
<p>Advertising: this site's advertising slots are provided by Adsterra. When ads are active on
the site, Adsterra and its partners may use cookies to show and measure ads. Separately,
downloading a pattern may open a sponsored page in a new tab — at most once per session, only
after your download has started, and it never blocks, delays or replaces the download.</p>
</section>""")

PAGES["404.html"] = head("Page not found — StitchPix", "That page is not here.", "/404.html", noindex=True) + """
<section class="hero"><h1>404 — <span>dropped a stitch</span></h1>
<p class="lede">That page does not exist. The maker does:</p>
<p><a class="btn" href="/">Open StitchPix</a></p></section>""" + foot()


def build():
    for rel, html in PAGES.items():
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
    urls = [BASE + ("/" if rel == "index.html" else "/" + rel.replace("index.html", "")) for rel in PAGES if rel != "404.html"]
    import datetime
    lastmod = datetime.date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{u}</loc><lastmod>{lastmod}</lastmod></url>" for u in sorted(urls)]
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    with open(os.path.join(ROOT, INDEXNOW_KEY + ".txt"), "w", encoding="utf-8") as f:
        f.write(INDEXNOW_KEY + "\n")
    print(f"StitchPix built: {len(PAGES)} pages (incl. 404), DMC palette {PALETTE_COUNT} colours, IndexNow key file {INDEXNOW_KEY}.txt")


if __name__ == "__main__":
    build()
