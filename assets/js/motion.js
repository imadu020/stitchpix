/* StitchPix motion — one reveal system. Elements with [data-reveal] start
   visible (no-JS safe); this script marks them .pre, then an
   IntersectionObserver adds .in as they enter the viewport. Transform and
   opacity only. prefers-reduced-motion disables it entirely (see style.css). */
(function () {
  "use strict";
  var els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  els.forEach(function (el) { el.classList.add("pre"); });
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.remove("pre"); el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(function (el) { io.observe(el); });
})();
