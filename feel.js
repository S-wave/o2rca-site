/* O²RCA site: on a phone whose browser may move the motor (Chrome, Samsung Internet and others on Android), a tap feels as it does in the shell.
   The lines are the shell's own (feel-lines.h). A website can only switch the motor on and off, so strength becomes time here:
   a weak knock is a shorter one, and a swell is a row of knocks that grow. Elsewhere nothing happens. */
(function () {
  "use strict";
  if (!navigator.vibrate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;

  /* hit AT STRENGTH SWINGS [HZ]   glide AT LENGTH FROM TO      ms and percent */
  var lines = {
    select: "hit 0 85 3",
    detent: "hit 0 50 2",
    confirm: "hit 0 100 14",
    open: "glide 0 90 4 80; hit 94 100 7",
    back: "hit 0 100 7; glide 26 110 60 3",
    home: "glide 0 190 95 4",
    swipe: "glide 0 50 4 60; glide 50 70 60 4",
    on: "hit 0 50 2; hit 100 100 12",
    off: "hit 0 100 10; hit 145 60 3"
  };
  var SLOT = 18, START = 4;   /* ms: one knock of a swell with its pause; what a motor needs to get going */
  function pattern(line) {
    var knocks = [], out = [], end = 0;
    line.split("; ").forEach(function (part) {
      var w = part.split(" "), at = +w[1], t;
      if (w[0] === "hit") knocks.push([at, START + w[3] * 500 / (w[4] || 160) * w[2] / 100]);
      else for (t = 0; t + SLOT <= +w[2]; t += SLOT) knocks.push([at + t, (SLOT - 4) * (+w[3] + (w[4] - w[3]) * t / (w[2] - SLOT)) / 100]);
    });
    knocks.forEach(function (k) {
      var on = Math.round(k[1]), at; if (on < 2) return;
      if (!out.length) end = k[0]; at = out.length ? Math.max(k[0], end + 2) : end;   /* the first knock comes at once */
      if (out.length) out.push(at - end);
      out.push(on); end = at + on;
    });
    return out;
  }
  var ready = {}, name;
  for (name in lines) ready[name] = pattern(lines[name]);
  function feel(n) { try { navigator.vibrate(ready[n]); } catch (e) {} }
  window.o2feel = feel;

  function plain(path) { return path.replace(/(index)?(\.html)?$/, "").replace(/\/$/, ""); }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a, button, summary, .zoomable"); if (!el || el.disabled) return;
    if (el.matches("summary")) return feel(el.parentNode.open ? "off" : "on");
    if (el.matches(".lb-close")) return;                                       /* the picture says it itself, below */
    if (el.matches(".lb-prev, .lb-next")) return feel("swipe");
    if (el.matches(".zoomable")) return feel("open");
    if (el.id === "colour-swap") return feel("on");
    if (el.id === "colour-reset") return feel("off");
    if (el.matches("a")) {
      if (/\.(zip|gz|oap|ttf|woff2)$/.test(el.pathname)) return feel("confirm");   /* a download begins */
      if (el.origin === location.origin && !el.target && plain(el.pathname) !== plain(location.pathname))
        return feel(plain(el.pathname) === plain(new URL("./", location.href).pathname) ? "home" : "open");
    }
    feel("select");
  }, true);
  document.addEventListener("close", function () { feel("back"); }, true);      /* a large picture was closed, by whatever way */
  document.addEventListener("input", function (e) { if (e.target.type === "color") feel("detent"); }, true);
})();
