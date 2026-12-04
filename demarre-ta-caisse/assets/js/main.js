/* Démarre Ta Caisse — contenu (config.js) et interactions. */
(function () {
  "use strict";
  var C = window.DTC || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Téléphone : tous les boutons « Appeler » ---------- */
  var tel = (C.telephone || "").trim();
  if (tel) {
    var href = "tel:" + tel.replace(/[^\d+]/g, "");
    $$("[data-call]").forEach(function (a) { a.href = href; });
    $$("[data-call-label]").forEach(function (s) { s.textContent = "Appeler · " + tel; });
    $$("[data-call-short]").forEach(function (s) { s.textContent = tel; });
    var big = $("#contact-number"); if (big) { big.textContent = tel; big.hidden = false; }
  } else {
    var miss = $("#contact-missing"); if (miss) miss.hidden = false;
  }
  if (C.horaires) { var h = $("[data-horaires]"); h.textContent = C.horaires; h.hidden = false; }
  if (C.tarifPhare && C.tarifPhare.prix) {
    var hp = $("#hero-price");
    $("strong", hp).textContent = C.tarifPhare.prix;
    $("span", hp).textContent = C.tarifPhare.libelle || "";
    hp.hidden = false;
  }

  /* ---------- Services ---------- */
  var ICONS = {
    eclair: '<svg class="service__icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-bolt"/></svg>',
    batterie: '<svg class="service__icon service__icon--battery" viewBox="0 0 240 160" aria-hidden="true"><use href="#battery"/></svg>',
    jauge: '<svg class="service__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-6"/><circle cx="12" cy="17" r="1.6" fill="currentColor"/><path d="M6.5 11.5 5 10.5M12 9V7.5M17.5 11.5l1.5-1"/></svg>',
    lieu: '<svg class="service__icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pin"/></svg>'
  };
  var sl = $("#services-list");
  if (sl && Array.isArray(C.services)) {
    sl.innerHTML = C.services.map(function (s, i) {
      return '<li class="service reveal"><span class="service__n" aria-hidden="true">0' + (i + 1) + "</span>" + (ICONS[s.icone] || ICONS.eclair) +
        "<h3>" + esc(s.titre) + "</h3><p>" + esc(s.texte) + "</p>" +
        (s.prix ? '<span class="service__price">' + esc(s.prix) + "</span>" : "") + "</li>";
    }).join("");
  }

  /* ---------- Zones ---------- */
  var zl = $("#zones-list");
  if (zl && Array.isArray(C.zones)) {
    // plaques d'immatriculation : bandeau européen « F » à gauche, numéro du département à droite
    zl.innerHTML = C.zones.map(function (z) {
      return '<li class="plate reveal"><span class="plate__eu" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-stars"/></svg>F</span>' +
        '<span class="plate__name">' + esc(z.nom) + '</span><span class="plate__dep"><span class="sr-only">Département </span>' + esc(z.code) + "</span></li>";
    }).join("");
  }

  /* ---------- Bandes de chantier défilantes ---------- */
  var phrases = (C.bande && C.bande.length) ? C.bande : ["Dépannage batterie", "Région parisienne"];
  ["#tape-1", "#tape-2"].forEach(function (id) {
    var t = $(id); if (!t) return;
    var one = phrases.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join("");
    t.innerHTML = one + one + one + one;   // contenu doublé pour une boucle sans à-coup
  });

  /* ---------- Autres moyens de contact ---------- */
  var alt = $("#contact-alt"), rows = [];
  if (C.whatsapp) rows.push('<a href="https://wa.me/' + esc(C.whatsapp.replace(/\D/g, "")) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-whatsapp"/></svg>WhatsApp</a>');
  if (C.email) rows.push('<a href="mailto:' + esc(C.email) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-mail"/></svg>' + esc(C.email) + "</a>");
  if (alt) alt.innerHTML = rows.map(function (r) { return "<li>" + r + "</li>"; }).join("");

  /* ---------- Bandeau + barre d'appel mobile ---------- */
  var nav = $("#nav"), bar = $(".callbar"), hero = $(".hero");
  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    if (bar) bar.classList.toggle("is-visible", document.documentElement.classList.contains("intro-done") && window.scrollY > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Défilement fluide vers les ancres ---------- */
  function easeIO(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  var anim = null;
  function scrollTo(y) {
    if (anim) cancelAnimationFrame(anim);
    var start = window.scrollY, dist = y - start;
    if (reduce || Math.abs(dist) < 2) { window.scrollTo(0, y); return; }
    var dur = Math.min(1500, Math.max(700, Math.abs(dist) * .45)), t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, start + dist * easeIO(p));
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  ["wheel", "touchstart"].forEach(function (ev) { window.addEventListener(ev, function () { if (anim) cancelAnimationFrame(anim); }, { passive: true }); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href"), target = id === "#top" ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    scrollTo(id === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY - 10);
  });

  /* ---------- Apparitions ---------- */
  $$("[data-stagger]").forEach(function (g) { $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--d", (i * .12).toFixed(2) + "s"); }); });
  var items = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .06 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("is-in"); });

  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
