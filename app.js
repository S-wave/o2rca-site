/* O²RCA site — minimal, dependency-free interactions. */
(function () {
  "use strict";

  // Scroll-reveal for sections and hero children.
  var targets = [];
  document.querySelectorAll(".band").forEach(function (el) { targets.push(el); });
  document.querySelectorAll(".hero-grid > *").forEach(function (el) { targets.push(el); });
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
      links[id].style.color = (id === current) ? "var(--ink)" : "";
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
