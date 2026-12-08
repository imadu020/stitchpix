# Launch chain owed — StitchPix (built 8 Dec 2026, LIVE 8 Dec 2026)

Live URL confirmed: https://stitchpix.pages.dev (BASE in build.py, no
change needed). Remaining steps need the owner's signed-in Chrome / fleet
accounts, per the standard fleet chain. The site is complete and verified
locally (engine tests 28/28, including quantization, DMC matching,
finished-size maths and JSON round-trip) and live-verified after deploy.

1. **GitHub repo** `imadu020/stitchpix` — DONE 8 Dec 2026: repo created,
   local repo pushed (branch `main`, initial push commit ec27104;
   ls-remote verified remote main == local HEAD).
2. **Cloudflare Pages** project `stitchpix` — DONE 8 Dec 2026: live at
   https://stitchpix.pages.dev (production branch `main`, framework None,
   output `/`). Homepage, /how-it-works/ and sitemap.xml all verified
   HTTP 200 with real content after deployment.
3. **IndexNow** — DONE 8 Dec 2026: POST to api.indexnow.org/indexnow with
   homepage + all 5 sitemap URLs returned HTTP 202 Accepted (key
   `71c1698d49ce2c590cc8d7afe25e3517`, key file at repo root, verified
   live at https://stitchpix.pages.dev/71c1698d49ce2c590cc8d7afe25e3517.txt).
4. **GSC** — create property, verify, submit sitemap. (No verification
   meta is in the heads yet — add the account token when the property is
   created, or verify via DNS/file.)
5. **Bing** — add + verify, submit sitemap.
6. **GA4** — create a property in account "Imad's Websites" (417567704),
   then add the gtag block to `head()` in build.py (marked in code), rebuild, push.
7. **Adsterra** — register the site under its real live domain (step 2's
   confirmed URL; adult OFF; NO popunder/social bar) and collect:
   - 728×90 banner invoke key → `page-top` slot
   - 300×250 banner invoke key → `in-content` slot
   - Native banner invoke key + container id → `page-bottom` slot
   - Smartlink (direct link) URL → paste into the ONE constant
     `ADS_CONFIG.smartlink` in `assets/js/ads.js`, and add the labelled
     footer "Sponsored" link in build.py `foot()` with the same URL.
   Paste the invoke snippets into the matching commented placeholders in
   `assets/js/ads.js` `ADS_CONFIG.slots`, rebuild, push. NEVER invent keys.
   The download pattern needs NO further code: the PNG and JSON exports
   already call `window.noteGenuineDownload()` (assets/js/ads.js), which
   is inert while `ADS_CONFIG.smartlink` is empty and — once the real URL
   is pasted into that one constant — opens the Smartlink once per session
   in a new tab on a genuine export click, never blocking the download.
8. **WebMint hub card** — add StitchPix to webmintpk.pages.dev (colour
   #64DD17) and bump the hub service worker version.
9. **Sibling directories** — sibling sites add StitchPix to their fleet
   directories on their next rebuild (its own directory already lists
   Crochet Library, PhotoMint, Figurinhas BR and the rest of the fleet).
10. **Directory entries** — submit StitchPix to the craft/tool directories
    used by the fleet growth programme (Product Hunt launch pack is in
    ~/workspace/product-hunt-launch/; StitchPix is concept #4 of the five
    new winner-shaped sites, 7 Dec 2026).
