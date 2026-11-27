(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  var EMAIL = "navaneethbethini004@gmail.com";
  var WHATSAPP = "917207047257";

  // Pre-filled "free preview" email
  var subject = "Website for my business — free preview";
  var body = [
    "Hi Navaneeth,",
    "",
    "Business name:",
    "What we do:",
    "City / country:",
    "Current website or social page (if any):",
    "",
    "Thanks!"
  ].join("\n");
  var mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  document.querySelectorAll(".js-preview-mail").forEach(function (a) { a.href = mailto; });

  // Pre-filled WhatsApp message
  var waText = "Hi Navaneeth, I'd like a free website preview for my business.";
  document.querySelectorAll(".js-wa").forEach(function (a) {
    a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(waText);
  });

  // Year
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile menu
  var menu = document.querySelector(".menu");
  var nav = document.getElementById("nav");
  if (menu && nav) {
    var setOpen = function (open) {
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    };
    menu.addEventListener("click", function () { setOpen(menu.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Header border + floating WhatsApp after the hero
  var header = document.querySelector(".header");
  var wa = document.querySelector(".wa-float");
  var contact = document.getElementById("contact");
  var onScroll = function () {
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (wa) {
      var nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6;
      wa.classList.toggle("is-visible", y > window.innerHeight * 0.6 && !nearContact);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
