/* O²RCA site: colour A on colour B, like the phone. Loaded in <head>, so a chosen pair is there from the first paint. */
(function () {
  "use strict";
  var KEY = "o2rca-colours", root = document.documentElement;
  var PAIRS = [["o2rca", "#ffffff", "#000000"], ["paper", "#000000", "#ffffff"], ["amber", "#ffb000", "#000000"], ["terminal", "#4dff7c", "#000000"],
    ["deep sea", "#bfeaff", "#00182b"], ["cobalt", "#ffffff", "#0a2a8c"], ["crimson", "#ffffff", "#7a0010"], ["dolphin", "#000000", "#ff8200"],
    ["lilac", "#2a0a4a", "#d9c2ff"], ["sand", "#3a2a10", "#f2e3c0"], ["mint", "#06301f", "#b8f5d4"], ["rose", "#ff5fa2", "#14000a"]];
  var now = null;   /* null: the site's own black and white */

  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function light(h) {
    var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /* Too close to read: A moves towards black or white until it can be read, as on the phone. */
  function readable(a, b) {
    var end = contrast("#ffffff", b) > contrast("#000000", b) ? 255 : 0, c = rgb(a);
    for (var i = 0; i <= 20; i++) {
      var h = "#" + c.map(function (v) { return ("0" + Math.round(v + (end - v) * i / 20).toString(16)).slice(-2); }).join("");
      if (contrast(h, b) >= 4.5) return h;
    }
    return end ? "#ffffff" : "#000000";
  }
  function good(h) { return /^#[0-9a-f]{6}$/i.test(h); }

  function apply(pair) {
    now = pair;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!pair) {
      root.removeAttribute("data-colour");
      root.style.removeProperty("--a"); root.style.removeProperty("--b"); root.style.removeProperty("color-scheme");
    } else {
      root.setAttribute("data-colour", "");
      root.style.setProperty("--a", readable(pair[0], pair[1]));
      root.style.setProperty("--b", pair[1]);
      root.style.setProperty("color-scheme", light(pair[1]) > 0.18 ? "light" : "dark");
    }
    if (meta) meta.content = pair ? pair[1] : "#050505";
  }
  function choose(pair) {
    apply(pair);
    try { if (pair) localStorage.setItem(KEY, pair.join(" ")); else localStorage.removeItem(KEY); } catch (e) { /* not kept, still shown */ }
    mark();
  }

  try {
    var kept = (localStorage.getItem(KEY) || "").split(" ");
    if (kept.length === 2 && good(kept[0]) && good(kept[1])) apply(kept);
  } catch (e) { /* no storage */ }

  var tiles = [], inA, inB;
  function mark() {
    var a = now ? now[0] : "#ffffff", b = now ? now[1] : "#000000";
    tiles.forEach(function (t, i) { t.setAttribute("aria-pressed", String(PAIRS[i][1] === a && PAIRS[i][2] === b)); });
    if (inA) { inA.value = a; inB.value = b; }
  }
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.querySelector("[data-pairs]");
    if (!box) return;
    PAIRS.forEach(function (p, i) {
      var t = document.createElement("button");
      t.type = "button"; t.className = "pair"; t.textContent = p[0];
      t.style.color = p[1]; t.style.background = p[2];
      t.addEventListener("click", function () { choose(i ? [p[1], p[2]] : null); });
      box.appendChild(t); tiles.push(t);
    });
    inA = document.getElementById("colour-a"); inB = document.getElementById("colour-b");
    [inA, inB].forEach(function (el) { el.addEventListener("input", function () { choose([inA.value, inB.value]); }); });
    document.getElementById("colour-swap").addEventListener("click", function () { choose([inB.value, inA.value]); });
    document.getElementById("colour-reset").addEventListener("click", function () { choose(null); });
    document.querySelector("[data-colour-box]").hidden = false;
    mark();
  });
})();
