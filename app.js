/* O²RCA site: minimal, dependency-free interactions. */
(function () {
  "use strict";

  // The site used to be one long page: old links such as /#music go to the page that has it now.
  if (document.getElementById("explore")) {
    var moved = { "new": "news", home: "phone#home", calls: "phone#calls", files: "phone#files",
      charging: "phone#charging", music: "phone#music", yandex: "phone#music", buds: "phone#music",
      tools: "tools#tools", flipper: "tools#flipper", terminal: "tools#terminal", desktop: "desktop",
      system: "capabilities#system", status: "capabilities" };
    var to = moved[location.hash.slice(1)];
    if (to) location.replace(to);
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      if (Math.abs(dx) > 60) { show(at + (dx < 0 ? 1 : -1)); if (window.o2feel) o2feel("swipe"); }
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
