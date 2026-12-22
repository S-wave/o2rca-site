/* O²RCA site: minimal, dependency-free interactions. */
(function () {
  "use strict";

  // Scroll-reveal for section content (the hero stays visible from the first paint).
  var targets = [];
  document.querySelectorAll(".section > .wrap").forEach(function (el) { targets.push(el); });
  targets.forEach(function (el) { el.setAttribute("data-reveal", ""); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  // The site used to be one long page: old links such as /#music go to the page that has it now.
  if (document.getElementById("explore")) {
    var moved = { "new": "news.html", home: "phone.html#home", calls: "phone.html#calls", files: "phone.html#files",
      charging: "phone.html#charging", music: "phone.html#music", yandex: "phone.html#music", buds: "phone.html#music",
      tools: "tools.html#tools", flipper: "tools.html#flipper", terminal: "tools.html#terminal", desktop: "desktop.html",
      system: "capabilities.html#system", status: "capabilities.html" };
    var to = moved[location.hash.slice(1)];
    if (to) location.replace(to);
  }

  // Hero phone: cross-fade through real screenshots (skipped for reduced motion).
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-cycle]").forEach(function (box) {
    var imgs = box.querySelectorAll("img");
    if (imgs.length < 2 || reduce) return;
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
    }, 3200);
  });

  // The charging animation plays only while it is on the screen; with reduced motion it stays a picture.
  document.querySelectorAll("video[data-charge]").forEach(function (v) {
    if (reduce) { v.controls = true; return; }
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); };
    if (!("IntersectionObserver" in window)) { play(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) play(); else v.pause(); });
    }, { threshold: 0.25 }).observe(v);
  });

  // Screenshots open large: click or Enter, then arrows, swipe or keys to move between them.
  var frames = Array.prototype.slice.call(document.querySelectorAll(".phone, .monitor, .screen"));
  if (frames.length && window.HTMLDialogElement) {
    var shots = [], at = 0, opener = null, startX = null;
    var icon = function (d) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Screenshot");
    box.innerHTML = '<div class="lb-stage"><img alt="" /></div><p class="lb-text" aria-live="polite"></p>' +
      '<button type="button" class="lb-prev" aria-label="Previous screenshot">' + icon("M13 3L6 10L13 17") + "</button>" +
      '<button type="button" class="lb-next" aria-label="Next screenshot">' + icon("M7 3L14 10L7 17") + "</button>" +
      '<button type="button" class="lb-close" aria-label="Close">' + icon("M4 4L16 16M16 4L4 16") + "</button>";
    document.body.appendChild(box);
    var big = box.querySelector("img"), text = box.querySelector(".lb-text"), stage = box.querySelector(".lb-stage");

    var show = function (n) {
      at = (n + shots.length) % shots.length;
      var s = shots[at];
      big.src = s.src; big.alt = s.alt; big.width = s.w; big.height = s.h;
      text.textContent = "";
      if (s.title) { var b = document.createElement("b"); b.textContent = s.title; text.appendChild(b); }
      text.appendChild(document.createTextNode(s.alt));
    };
    var close = function () { box.close(); };

    frames.forEach(function (frame) {
      var imgs = Array.prototype.slice.call(frame.querySelectorAll("img"));
      if (!imgs.length) return;
      var fig = frame.closest("figure"), cap = fig && fig.querySelector("figcaption b, figcaption .tag");
      imgs.forEach(function (img) {
        var src = img.getAttribute("src"), known = shots.filter(function (s) { return s.src === src; })[0];
        if (!known) shots.push(known = { src: src, alt: img.alt, w: img.getAttribute("width"), h: img.getAttribute("height"), title: "" });
        if (cap && !known.title) known.title = cap.textContent;
      });
      var open = function () {
        var img = frame.querySelector("img.on") || imgs[0], src = img.getAttribute("src");
        opener = frame;
        show(shots.map(function (s) { return s.src; }).indexOf(src));
        document.documentElement.style.overflow = "hidden";
        box.showModal();
        box.querySelector(".lb-close").focus();
      };
      frame.classList.add("zoomable");
      frame.tabIndex = 0;
      frame.setAttribute("role", "button");
      frame.setAttribute("aria-label", "Open large: " + imgs[0].alt);
      frame.addEventListener("click", open);
      frame.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });

    box.querySelector(".lb-prev").addEventListener("click", function () { show(at - 1); });
    box.querySelector(".lb-next").addEventListener("click", function () { show(at + 1); });
    box.querySelector(".lb-close").addEventListener("click", close);
    stage.addEventListener("click", function (e) { if (e.target === stage) close(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(at - 1);
      else if (e.key === "ArrowRight") show(at + 1);
    });
    box.addEventListener("touchstart", function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 60) show(at + (dx < 0 ? 1 : -1));
    });
    box.addEventListener("close", function () {
      document.documentElement.style.overflow = "";
      if (opener) opener.focus({ preventScroll: true });
    });
  }

  // Discord: the server widget hands out a fresh, inviter-less invite (it rotates daily),
  // so swap it into the Discord links. Without it they stay on Discord's widget page.
  var discordLinks = document.querySelectorAll("a[data-discord]");
  if (discordLinks.length && window.fetch) {
    fetch("https://discord.com/api/guilds/1582377158905561100/widget.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.instant_invite) return;
        discordLinks.forEach(function (a) { a.href = d.instant_invite; });
      })
      .catch(function () {});
  }
})();
