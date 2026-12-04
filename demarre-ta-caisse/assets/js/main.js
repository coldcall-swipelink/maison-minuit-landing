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
    moteur: '<svg class="service__icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#w-moteur"/></svg>',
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

  /* ---------- Zones : radar + plaques d'immatriculation ---------- */
  // secteurs (relèvement en degrés depuis le nord, sens horaire) : disposition géographique réelle
  var SECTORS = {
    "75": { r: [0, 56] },
    "93": { r: [64, 118], a: [315, 455] }, "94": { r: [64, 118], a: [95, 215] }, "92": { r: [64, 118], a: [215, 315] },
    "95": { r: [126, 188], a: [290, 410] }, "77": { r: [126, 188], a: [50, 165] },
    "91": { r: [126, 188], a: [165, 230] }, "78": { r: [126, 188], a: [230, 290] }
  };
  function pt(r, a) { var t = a * Math.PI / 180; return (r * Math.sin(t)).toFixed(2) + " " + (-r * Math.cos(t)).toFixed(2); }
  function arc(r1, r2, a1, a2) {
    a1 += 1.6; a2 -= 1.6;
    var big = a2 - a1 > 180 ? 1 : 0;
    return "M" + pt(r2, a1) + " A" + r2 + " " + r2 + " 0 " + big + " 1 " + pt(r2, a2) + " L" + pt(r1, a2) + " A" + r1 + " " + r1 + " 0 " + big + " 0 " + pt(r1, a1) + "Z";
  }
  var map = $("#radar-map");
  var zones = Array.isArray(C.zones) ? C.zones : [];
  if (map) {
    var svg = "";
    // grille du radar
    [56, 118, 188].forEach(function (r) { svg += '<circle class="radar__grid" r="' + r + '"/>'; });
    for (var k = 0; k < 12; k++) svg += '<path class="radar__tick" d="M' + pt(192, k * 30) + " L" + pt(198, k * 30) + '"/>';
    svg += '<path class="radar__axis" d="M0 -196V196M-196 0H196"/>';
    zones.forEach(function (z) {
      var S = SECTORS[z.code]; if (!S) return;
      if (!S.a) {
        svg += '<g class="sector sector--paris" data-code="' + esc(z.code) + '"><circle r="' + S.r[1] + '"/>' +
          '<text class="sector__num" y="-4">' + esc(z.code) + '</text><text class="sector__name" y="16">' + esc(z.nom) + "</text></g>";
        return;
      }
      var mid = (S.a[0] + S.a[1]) / 2, rm = (S.r[0] + S.r[1]) / 2;
      var p = pt(rm, mid).split(" ");
      svg += '<g class="sector" data-code="' + esc(z.code) + '"><path d="' + arc(S.r[0], S.r[1], S.a[0], S.a[1]) + '"/>' +
        '<text class="sector__num" x="' + p[0] + '" y="' + (+p[1] + 7).toFixed(1) + '">' + esc(z.code) + "</text></g>";
    });
    // Paris : point qui pulse
    svg += '<circle class="radar__ping" r="7"/><circle class="radar__dot" r="4"/>';
    map.innerHTML = svg;
  }
  var zl = $("#zones-list");
  if (zl) {
    zl.innerHTML = zones.map(function (z, i) {
      var tilt = ((i * 37) % 7 - 3) * 0.45;   // légère inclinaison différente pour chaque plaque
      return '<li class="plate reveal" data-code="' + esc(z.code) + '" tabindex="0" style="--tilt:' + tilt.toFixed(2) + 'deg">' +
        '<span class="plate__eu" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-stars"/></svg>F</span>' +
        '<span class="plate__name">' + esc(z.nom) + "</span>" +
        '<span class="plate__dep"><span class="sr-only">Département </span>' + esc(z.code) + "</span></li>";
    }).join("");
    // survol / toucher d'une plaque ↔ secteur du radar
    var light = function (code, on) {
      $$('[data-code="' + code + '"]').forEach(function (el) { el.classList.toggle("is-lit", on); });
    };
    $$("[data-code]").forEach(function (el) {
      var c = el.getAttribute("data-code");
      el.addEventListener("pointerenter", function () { light(c, true); });
      el.addEventListener("pointerleave", function () { light(c, false); });
      el.addEventListener("focus", function () { light(c, true); });
      el.addEventListener("blur", function () { light(c, false); });
    });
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
  var rootEl = document.documentElement, routeEl = $("#route"), markers = $$(".rstep__marker"), carEl = $(".route__car"), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    nav.classList.toggle("is-scrolled", y > 40);
    if (bar) bar.classList.toggle("is-visible", rootEl.classList.contains("intro-done") && y > hero.offsetHeight * 0.6);
    // niveau de charge : 0 → 100 % au fil de la page
    var max = Math.max(1, rootEl.scrollHeight - vh);
    rootEl.style.setProperty("--charge", Math.min(1, y / max).toFixed(4));
    rootEl.classList.toggle("is-charged", y / max > 0.985);
    // la voiture avance sur la route pendant le défilement et allume les étapes qu'elle dépasse
    if (routeEl) {
      var r = routeEl.getBoundingClientRect();
      var vertical = window.innerWidth < 761, p;
      if (vertical) {
        // la voiture reste à ~60 % de la hauteur de l'écran pendant qu'on descend
        var carL = 96;
        p = (vh * 0.6 - carL / 2 - r.top) / Math.max(1, r.height - carL);
      } else {
        // la route traverse l'écran : départ quand elle entre, arrivée quand elle atteint le haut
        p = (vh * 0.88 - r.top) / (vh * 0.62);
      }
      p = reduce ? 1 : Math.min(1, Math.max(0, p));
      routeEl.style.setProperty("--drive", p.toFixed(4));
      routeEl.style.setProperty("--route-w", r.width + "px");
      routeEl.style.setProperty("--route-h", r.height + "px");
      var c = carEl.getBoundingClientRect();
      var head = vertical ? c.bottom : c.right;
      markers.forEach(function (m) {
        var mr = m.getBoundingClientRect(), mid = vertical ? (mr.top + mr.bottom) / 2 : (mr.left + mr.right) / 2;
        m.parentNode.classList.toggle("is-reached", head >= mid);
      });
      routeEl.classList.toggle("is-arrived", p > 0.985);
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Services en carrousel sur téléphone : points indicateurs ---------- */
  var sList = $("#services-list"), sDots = $("#services-dots");
  if (sList && sDots) {
    var cards = $$(".service", sList);
    sDots.innerHTML = cards.map(function () { return "<span></span>"; }).join("");
    var dots = $$("span", sDots);
    var upd = function () {
      var w = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
      var i = Math.max(0, Math.min(cards.length - 1, Math.round(sList.scrollLeft / w)));
      dots.forEach(function (d, j) { d.classList.toggle("is-active", i === j); });
    };
    sList.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    upd();
  }

  /* ---------- Tableau de bord : test des voyants au contact ---------- */
  var dash = $("#dash");
  if (dash) {
    var lights = $$(".light", dash), played = false;
    var ignition = function () {
      if (played) return; played = true;
      if (reduce) { lights.forEach(function (l) { l.classList.toggle("is-on", l.classList.contains("light--hero")); }); return; }
      lights.forEach(function (l, i) { setTimeout(function () { l.classList.add("is-on"); }, 250 + i * 110); });
      // tout s'éteint sauf le voyant moteur, qui reste allumé
      setTimeout(function () { lights.forEach(function (l) { if (!l.classList.contains("light--hero")) l.classList.remove("is-on"); }); dash.classList.add("is-checked"); }, 2300);
    };
    if ("IntersectionObserver" in window) {
      var dio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { ignition(); dio.disconnect(); } }, { threshold: .45 });
      dio.observe(dash);
    } else ignition();
    lights.forEach(function (l) {
      l.addEventListener("pointerenter", function () { l.classList.add("is-hover"); });
      l.addEventListener("pointerleave", function () { l.classList.remove("is-hover"); });
    });
  }

  /* ---------- Bouton d'appel : étincelle + petite vibration (Android) ---------- */
  $$("[data-call]").forEach(function (a) {
    a.addEventListener("click", function () {
      a.classList.remove("is-zap"); void a.offsetWidth; a.classList.add("is-zap");
      if (navigator.vibrate) { try { navigator.vibrate([14, 40, 22]); } catch (e) {} }
    });
  });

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
