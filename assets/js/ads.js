/* StitchPix — ad loader (fleet pattern, fixed 16 Dec 2026).
   Existing Adsterra units only: page-top = 728x90 leader (below hero /
   mid-page, desktop only), in-content = Native banner (directly below
   the tool / result), page-bottom = 300x250 banner (page end).
   One Native per page. No popunder, no social bar.
   Smartlink: genuine-download hook only. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'8597dbf9aae76e4d042185afe1ab8d91','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/8597dbf9aae76e4d042185afe1ab8d91/invoke.js\"></script>",
    "in-content": "<script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/6cac9ed314d8ffaf4645277b513ff76e/invoke.js\"></script><div id=\"container-6cac9ed314d8ffaf4645277b513ff76e\"></div>",
    "page-bottom": "<script>atOptions={'key':'a1c5aa57880da83e29723cc8fe76b4dc','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/a1c5aa57880da83e29723cc8fe76b4dc/invoke.js\"></script>",
  },
  smartlink: "https://araplhn.org/4/d1fd3f9c4fd08f584495c7f3d602cc24"
};

/* Genuine-download Smartlink hook (fleet pattern): when a visitor clicks a
   REAL download on this site — the chart PNG or pattern JSON export — the
   Smartlink opens ONCE per session in a new tab. The download itself is
   never blocked, delayed, replaced or faked, and this function never
   throws. It was INERT while ADS_CONFIG.smartlink above was empty; the
   site's real Smartlink URL was pasted into that constant on 11 Dec 2026,
   which activated it (see ADS_WIRE_11DEC.md). */
window.noteGenuineDownload = function () {
  try {
    var url = (window.ADS_CONFIG || {}).smartlink;
    if (!url) return false;
    if (window.sessionStorage.getItem("sp-smartlink-shown")) return false;
    window.sessionStorage.setItem("sp-smartlink-shown", "1");
    window.open(url, "_blank", "noopener");
    return true;
  } catch (e) { return false; }
};

/* Loader (16 Dec 2026 fix, fleet pattern from image-tools):
   - Slots load ONE AT A TIME. Banner units share the global `atOptions`;
     injecting them together let a later unit's config overwrite an earlier
     one before its script ran, so at most one banner could show.
   - The "Advertisement" label appears only when an ad actually fills
     (CSS hides .ad-label until the slot gains .filled).
   - A slot whose ad never fills removes itself after 20s (the old 4.5s
     window deleted slow-filling ads on mobile connections).
   - A slot hidden at this viewport (728px leader on phones, side rail
     below its breakpoint) is not loaded at all — no invisible impressions.
   - One Native container per page: a duplicate container id is skipped. */
(function () {
  var cfg = window.ADS_CONFIG;
  if (!cfg || !cfg.slots) return;
  function run() {
    var queue = Array.prototype.slice.call(
      document.querySelectorAll(".ad-slot[data-slot], .ad-slot[data-ad-slot]"));
    var seenContainers = {};
    function slotName(el) {
      return el.getAttribute("data-slot") || el.getAttribute("data-ad-slot");
    }
    function filled(el) {
      var ok = false;
      el.querySelectorAll("iframe").forEach(function (f) {
        if (f.offsetHeight > 0) ok = true;
      });
      if (ok) return true;
      el.querySelectorAll("[id^='container-']").forEach(function (c) {
        if (c.childElementCount > 0 && c.offsetHeight > 0) ok = true;
      });
      if (ok) return true;
      return el.querySelectorAll("*").length > (el._adBaseline || 0) + 2;
    }
    function watch(el) {
      var tries = 0;
      var t = setInterval(function () {
        tries++;
        if (filled(el)) {
          el.classList.add("filled");
          clearInterval(t);
        } else if (tries >= 40) { /* 20s */
          clearInterval(t);
          el.remove();
        }
      }, 500);
    }
    function loadNext() {
      var el = queue.shift();
      if (!el) return;
      var code = cfg.slots[slotName(el)];
      if (!code) {
        var rail = el.closest ? el.closest(".ad-rail") : null;
        if (rail) rail.remove(); else el.remove();
        loadNext();
        return;
      }
      if (getComputedStyle(el).display === "none" || el.getClientRects().length === 0) {
        loadNext();
        return;
      }
      var cid = code.match(/container-([0-9a-f]{32})/);
      if (cid && seenContainers[cid[1]]) { el.remove(); loadNext(); return; }
      if (cid) seenContainers[cid[1]] = true;
      var label = document.createElement("div");
      label.className = "ad-label";
      label.textContent = "Advertisement";
      var body = document.createElement("div");
      body.className = "ad-body";
      body.innerHTML = code;
      el.appendChild(label);
      el.appendChild(body);
      el._adBaseline = el.querySelectorAll("*").length;
      watch(el);
      var scripts = Array.prototype.slice.call(body.querySelectorAll("script"));
      (function runScript() {
        var old = scripts.shift();
        if (!old) { loadNext(); return; }
        var s = document.createElement("script");
        for (var i = 0; i < old.attributes.length; i++) {
          s.setAttribute(old.attributes[i].name, old.attributes[i].value);
        }
        if (old.textContent) s.textContent = old.textContent;
        var advanced = false;
        function advance() { if (!advanced) { advanced = true; runScript(); } }
        if (s.src) {
          s.onload = advance;
          s.onerror = advance;
          setTimeout(advance, 4000);
        }
        old.replaceWith(s);
        if (!s.src) advance();
      })();
    }
    loadNext();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else { run(); }
})();
