/* O²RCA site: pages change the way they do on the phone, with the shell's own numbers (metro-motion.h, o2-gles.h).
   The old page swings away around its left edge, the new one swings in, the top row first. Tap a tile and it goes last.
   Only from one of our pages to another: whoever opens the site finds it lying still, and nothing on a page moves by itself.
   The bar stays where it is. Loaded in <head>, so a page that is about to swing in is not seen lying there first. */
(function () {
  "use strict";
  var OUT = 160, IN = 280, SPREAD = 120, LAUNCH = 200, EYE = 1.6;   /* ms; the eye's distance in screen widths */
  var EASE_IN = "cubic-bezier(.32, 0, .67, 0)", EASE_OUT = "cubic-bezier(.33, 1, .68, 1)";   /* a cubed, and its mirror */
  var root = document.documentElement, KEY = "o2rca-turn", dir = 1, leaving = false;
  if (!root.animate || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* Did we come from another of our pages? By a link: go() left the direction. By the browser's back: the last page of ours was another one. */
  function came(back) {
    var way = 0, last = null;
    try { way = Number(sessionStorage.getItem(KEY)); last = sessionStorage.getItem(KEY + "-at"); sessionStorage.removeItem(KEY); sessionStorage.setItem(KEY + "-at", location.pathname); } catch (e) {}
    dir = back ? -1 : way; return back ? last !== null && last !== location.pathname : way !== 0;
  }
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (came(!!nav && nav.type === "back_forward")) root.classList.add("turning");

  /* The phone's screen is the column here: on a monitor the pages hang on the column's left edge, not on the far edge of the monitor. */
  function column() {
    var w = document.querySelector("main .wrap"), left = 0, wide = innerWidth;
    if (w) { var s = getComputedStyle(w), r = w.getBoundingClientRect(), a = r.left + parseFloat(s.paddingLeft); wide = (r.right - parseFloat(s.paddingRight) - a) / .9375; left = Math.max(0, a - wide / 32); }
    return { left: left, eye: EYE * wide, door: innerWidth >= 860 };   /* a phone's rows are looked at one by one; side by side they would run into each other, so there the page is one door */
  }
  function seen(colour) { return !/^(transparent|rgba\(.*, 0\))$/.test(colour); }
  /* What is on the screen now, cut into the pieces that turn. A box one can see (a frame, a ground, a picture) goes as a whole; a tall one without is opened.
     Bands across the whole page stay where they are: only their ground fades. */
  function pieces() {
    var out = [], high = innerHeight, wide = root.clientWidth;
    (function open(el) {
      for (var i = 0; i < el.children.length; i++) {
        var c = el.children[i], r = c.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom <= 0 || r.top >= high || c.matches(".nav, dialog, script")) continue;
        var s = getComputedStyle(c), box = seen(s.backgroundColor) || s.backgroundImage !== "none" || parseFloat(s.borderTopWidth) > 0, band = r.width >= wide - 2;
        if (r.height > 170 && c.children.length && (band || !box) && !c.matches(".tile, .phone, .monitor, .screen, figure, table, p, pre, video")) { if (band && box) out.push({ el: c, band: true, y: 0 }); open(c); }
        else out.push({ el: c, x: r.left, top: r.top, y: r.top + r.height / 2 });
      }
    })(document.body);
    return out;
  }
  function turn(p, at, out, deg, ms, wait) {
    var away = { opacity: 0 }, flat = { opacity: 1 }, a;
    if (p.band) { away = { backgroundColor: "transparent", borderColor: "transparent" }; flat = {}; }
    else { away.transform = "perspective(" + at.eye + "px) rotateY(" + deg + "deg)"; flat.transform = "perspective(" + at.eye + "px) rotateY(0deg)"; p.el.style.transformOrigin = at.left - p.x + "px " + (at.door ? innerHeight / 2 - p.top + "px" : "50%"); }
    a = p.el.animate(out ? [flat, away] : [away, flat], { duration: ms, delay: wait, easing: out ? EASE_IN : EASE_OUT, fill: out ? "both" : "backwards" });
    if (!out) a.onfinish = function () { p.el.style.transformOrigin = ""; };
    return a;
  }
  function row(p) { return Math.max(0, Math.min(1, p.y / innerHeight)) * SPREAD; }

  var gone = [];
  function back() { gone.forEach(function (a) { a.cancel(); }); gone = []; leaving = false; }   /* before anything is measured: a page out of the browser's memory still lies as it left */
  function come() {
    back(); var at = column();
    pieces().forEach(function (p) { turn(p, at, false, dir * 70, IN, row(p)); });
    root.classList.remove("turning");
  }
  function go(to, way, tile) {   /* a tapped tile goes after everything else, and a little slower, as the phone starts an app */
    leaving = true;
    var at = column(), ms = tile ? LAUNCH : OUT, last = SPREAD + 40;
    pieces().forEach(function (p) { gone.push(turn(p, at, true, way * 80, ms, p.el === tile ? last : row(p))); });
    try { sessionStorage.setItem(KEY, way); } catch (e) {}
    setTimeout(function () { location.href = to; }, ms + (tile ? last : SPREAD));
  }

  function plain(path) { return path.replace(/(index)?(\.html)?$/, "").replace(/\/$/, ""); }
  function ours(a) { return a && a.href && a.origin === location.origin && !a.target && !a.hasAttribute("download") && plain(a.pathname) !== plain(location.pathname) && !/\.\w+$/.test(a.pathname.replace(/\.html$/, "")); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !ours(a)) return;
    e.preventDefault(); if (leaving) return;
    go(a.href, plain(a.pathname) === plain(new URL("./", location.href).pathname) ? -1 : 1, a.classList.contains("tile") ? a : null);
  });
  /* fetched as soon as somebody aims at it, so that the new page is there when the old one has swung away */
  var asked = {};
  document.addEventListener("pointerover", function (e) {
    var a = e.target.closest && e.target.closest("a"); if (!ours(a) || asked[a.pathname]) return; asked[a.pathname] = 1;
    var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.href; document.head.appendChild(l);
  });
  addEventListener("pageshow", function (e) { if (!e.persisted) return;
    if (came(true)) come(); else back(); });

  /* the letters first (200 ms at most), or the page would turn in one face and land in another */
  function start() {
    if (!root.classList.contains("turning")) return;
    var once = false, now = function () { if (!once) { once = true; requestAnimationFrame(come); } };
    setTimeout(now, 200); if (document.fonts && document.fonts.ready) document.fonts.ready.then(now); else now();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
