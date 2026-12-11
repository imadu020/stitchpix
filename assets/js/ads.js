/* StitchPix — ad loader (fleet pattern).
   Adsterra website 6268131 (registered 11 Dec 2026, Approved) — the site's
   own invoke keys are pasted into ADS_CONFIG below exactly like sibling sites.
   page-top = 728x90 banner · in-content = 300x250 banner · page-bottom =
   Native banner. No popunder, no social bar — ever. Empty slots remove
   themselves. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'8597dbf9aae76e4d042185afe1ab8d91','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/8597dbf9aae76e4d042185afe1ab8d91/invoke.js\"></script>",
    "in-content": "<script>atOptions={'key':'a1c5aa57880da83e29723cc8fe76b4dc','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/a1c5aa57880da83e29723cc8fe76b4dc/invoke.js\"></script>",
    "page-bottom": "<script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/6cac9ed314d8ffaf4645277b513ff76e/invoke.js\"></script><div id=\"container-6cac9ed314d8ffaf4645277b513ff76e\"></div>"
  },
  /* Smartlink (placement 32775260) — genuine-download hook ONLY (see
     noteGenuineDownload below); deliberately NOT rendered as a footer
     "Sponsored" link (build.py foot() does not emit one). */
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
(function () {
  var cfg = window.ADS_CONFIG || { slots: {} };
  function fill(slot) {
    var code = cfg.slots[slot.getAttribute("data-slot")];
    if (!code) return false;
    var label = document.createElement("div");
    label.className = "ad-label";
    label.textContent = "Advertisement";
    slot.appendChild(label);
    var box = document.createElement("div");
    box.innerHTML = code;
    slot.appendChild(box);
    box.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) {
        s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      }
      s.textContent = old.textContent;
      old.replaceWith(s);
    });
    slot.classList.add("filled");
    return true;
  }
  function run() {
    var loader = document.getElementById("loader");
    if (loader) loader.remove();
    document.querySelectorAll(".ad-slot[data-slot]").forEach(function (slot) {
      if (!fill(slot)) {
        /* No code configured for this slot: remove it immediately so it
           never leaves an empty reserved gap in the layout. */
        slot.remove();
      } else {
        /* Code configured but nothing rendered (blocked/empty network):
           collapse the slot after a grace period. */
        setTimeout(function () {
          if (!slot.querySelector("iframe, img, a, ins")) slot.remove();
        }, 4500);
      }
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else { run(); }
})();
