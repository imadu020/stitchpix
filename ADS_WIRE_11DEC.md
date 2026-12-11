# Adsterra wiring — 11 Dec 2026

Adsterra website **6268131** (stitchpix.pages.dev, Approved). Keys wired
into `assets/js/ads.js` `ADS_CONFIG`, filling the site's existing slot
design (page-top / in-content / page-bottom, per the ads.js header):

- `page-top` → Banner 728×90, placement 32792695, bauval.org
- `in-content` → Banner 300×250, placement 32775273, bauval.org
- `page-bottom` → Native Banner, placement 32775252, bauval.org
- Smartlink, placement 32775260 → `ADS_CONFIG.smartlink`, genuine-download
  hook ONLY: `noteGenuineDownload()` is called by the real download path in
  `assets/js/app.js` (`download()`, used by chart PNG and pattern JSON
  export) after the download click, opens once per session in a new tab,
  and never blocks or delays the download. Deliberately NO footer
  "Sponsored" link: build.py `foot()` previously auto-emitted one whenever
  `ADS_CONFIG.smartlink` was non-empty, so that emission was removed in
  this wiring (verified: no "Sponsored" link in any built page).

NO Popunder, NO Social Bar (fleet rule). Site rebuilt with
`python3 build.py`; the only page change is the build's sitemap lastmod
date stamp (2026-12-08 → 2026-12-11).

Tests: `node tests/engine.test.mjs` — 48 passed, 0 failed.
