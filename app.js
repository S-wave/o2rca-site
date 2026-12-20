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

  // Active nav link on scroll.
  var sections = Array.prototype.map.call(
    document.querySelectorAll("section[id]"),
    function (s) { return s; }
  );
  var links = {};
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  function onScroll() {
    var y = window.scrollY + 120;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    Object.keys(links).forEach(function (id) {
      links[id].classList.toggle("active", id === current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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
