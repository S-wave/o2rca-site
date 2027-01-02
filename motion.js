/* O²RCA site: pages change the way they do on the phone, with the shell's own numbers (metro-motion.h, o2-gles.h).
   The old page swings away around its left edge, the new one swings in, the top row first. Tap a tile and the tiles go, that one last.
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

  /* What is on the screen now, cut into the pieces that turn: a box without a frame is opened, a tile or a picture is one piece. */
  function pieces() {
    var out = [], high = innerHeight;
    (function open(el) {
      for (var i = 0; i < el.children.length; i++) {
        var c = el.children[i], r = c.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom <= 0 || r.top >= high) continue;
        if (r.height > 170 && c.children.length && !c.matches(".tile, .phone, .monitor, .screen, figure, table, p, pre, video, details")) open(c);
        else out.push({ el: c, x: r.left, y: r.top + r.height / 2 });
      }
    })(document.body);
    return out.filter(function (p) { return !p.el.closest(".nav, dialog, script"); });
  }
  function turn(p, out, deg, ms, wait) {
    var flat = "perspective(" + EYE * innerWidth + "px) rotateY(0deg)", away = "perspective(" + EYE * innerWidth + "px) rotateY(" + deg + "deg)";
    p.el.style.transformOrigin = -p.x + "px 50%";
    var a = p.el.animate(out ? [{ transform: flat, opacity: 1 }, { transform: away, opacity: 0 }] : [{ transform: away, opacity: 0 }, { transform: flat, opacity: 1 }],
      { duration: ms, delay: wait, easing: out ? EASE_IN : EASE_OUT, fill: out ? "both" : "backwards" });
    if (!out) a.onfinish = function () { p.el.style.transformOrigin = ""; };
    return a;
  }
  function row(p) { return Math.max(0, Math.min(1, p.y / innerHeight)) * SPREAD; }

  var gone = [];
  function come() {
    var all = pieces(); gone.forEach(function (a) { a.cancel(); }); gone = []; leaving = false;
    all.forEach(function (p) { turn(p, false, dir * 70, IN, row(p)); });
    root.classList.remove("turning");
  }
  function go(to, way, tile) {
    leaving = true;
    var all = pieces(), last = SPREAD + 40, time;
    if (tile) {   /* the tiles swing away, the one that was tapped after all the others */
      all = all.filter(function (p) { return p.el.classList.contains("tile"); });
      all.forEach(function (p) { gone.push(turn(p, true, way * 80, LAUNCH, p.el === tile ? last : row(p))); }); time = last + LAUNCH;
    } else { all.forEach(function (p) { gone.push(turn(p, true, way * 80, OUT, row(p))); }); time = OUT + SPREAD; }
    try { sessionStorage.setItem(KEY, way); } catch (e) {}
    setTimeout(function () { location.href = to; }, time);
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
    if (came(true)) come(); else { gone.forEach(function (a) { a.cancel(); }); gone = []; leaving = false; } });

  function start() { if (root.classList.contains("turning")) requestAnimationFrame(come); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
