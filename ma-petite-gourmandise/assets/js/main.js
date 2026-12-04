(function () {
  "use strict";
  var C = window.MPG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================================================================ OUVERTURE */
  var intro = $("#intro");
  if (intro && root.classList.contains("intro-on")) {
    var started = false, closed = false, timers = [];
    var events = ["click", "keydown", "wheel", "touchstart"], onInput;
    var close = function () {
      if (closed) return; closed = true;
      timers.forEach(clearTimeout);
      events.forEach(function (ev) { window.removeEventListener(ev, onInput, true); });
      if (intro.parentNode) intro.remove();
      root.classList.remove("intro-on", "intro-reveal");
    };
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    intro.classList.add("is-live");

    // cœurs et étincelles
    var burst = $("#intro-burst"), colors = ["#e46f97", "#f39bb9", "#b8305f", "#fff", "#fbc6d6", "#c77dff"], html = "";
    for (var k = 0; k < 46; k++) {
      var ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * Math.max(innerWidth, innerHeight) * .45;
      html += '<i class="' + (k % 3 ? "h" : "s") + '" style="--s:' + (14 + Math.random() * 22).toFixed(0) + "px;--c:" + colors[k % colors.length] +
        ";--x:" + (Math.cos(ang) * dist).toFixed(0) + "px;--y:" + (Math.sin(ang) * dist).toFixed(0) + "px;--r:" + ((Math.random() - .5) * 240).toFixed(0) +
        "deg;--t:" + (1.1 + Math.random() * .9).toFixed(2) + "s;--d:" + (.25 + Math.random() * .35).toFixed(2) + 's"></i>';
    }
    burst.innerHTML = html;

    var open = function (fast) {
      if (started) return; started = true;
      timers.forEach(clearTimeout); timers = [];
      events.forEach(function (ev) { window.removeEventListener(ev, onInput, true); });
      intro.classList.add("s1", "s2");                         // dénouage
      at(fast ? 380 : 520, function () { intro.classList.add("s3"); });          // ruban vertical
      at(fast ? 760 : 900, function () {                                        // ouverture
        intro.classList.add("s4"); root.classList.add("intro-reveal");
      });
      at(fast ? 1700 : 1850, function () { intro.classList.add("s5"); });
      at(fast ? 2400 : 2550, close);
    };
    onInput = function (e) { if (e.type === "keydown" && e.key === "Tab") return; open(true); };
    events.forEach(function (ev) { window.addEventListener(ev, onInput, { capture: true, passive: true }); });

    requestAnimationFrame(function () { requestAnimationFrame(function () { intro.classList.add("s1"); }); });
    at(2700, function () { open(false); });                    // s'ouvre tout seul si on ne touche à rien
    setTimeout(close, 8000);                                   // sécurité : jamais bloqué derrière le paquet
    window.addEventListener("pageshow", function (e) { if (e.persisted) close(); });
  } else if (intro) {
    intro.remove();
  }

  /* ================================================================ NAV */
  var nav = $("#nav");
  var onScroll = function () {
    var y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 20);
  };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var burger = $(".nav__burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = !nav.classList.contains("is-menu");
      nav.classList.toggle("is-menu", open);
      burger.setAttribute("aria-expanded", open);
    });
    $$(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("is-menu"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  // lien actif selon la section visible
  if ("IntersectionObserver" in window) {
    var links = $$(".nav__links a");
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["carte", "borne", "maison", "ouverture"].forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ================================================================ BANDEAU */
  var mq = $("#marquee");
  if (mq && C.bandeau && C.bandeau.length) {
    var heart = '<svg viewBox="0 0 24 24"><use href="#heart"/></svg>';
    var one = C.bandeau.map(function (t) { return "<span>" + esc(t) + heart + "</span>"; }).join("");
    mq.innerHTML = one + one + one + one;
  }

  /* ================================================================ CARTE */
  var CATS = { sucre: "Douceur", sale: "Salé", boisson: "Boisson" };
  var menu = $("#menu");
  if (menu && C.produits) {
    menu.innerHTML = C.produits.map(function (p) {
      var art = p.image
        ? '<img src="' + esc(p.image) + '" srcset="' + esc(p.image.replace(".webp", "-480.webp")) + ' 480w, ' + esc(p.image) + ' 800w" sizes="(max-width: 640px) 78vw, (max-width: 1100px) 45vw, 25vw" alt="' + esc(p.nom) + '" width="800" height="600" loading="lazy" decoding="async">'
        : window.MPG_ICON(p.icone);
      return '<li class="dish dish--' + esc(p.categorie) + '" data-cat="' + esc(p.categorie) + '">' +
        '<div class="dish__art">' + (p.badge ? '<span class="dish__badge">' + esc(p.badge) + "</span>" : "") + art + "</div>" +
        '<div class="dish__body"><div class="dish__top"><h3>' + esc(p.nom) + "</h3>" +
        (p.prix ? '<span class="dish__price">' + esc(p.prix) + "</span>" : "") + "</div>" +
        "<p>" + esc(p.texte) + "</p>" +
        '<span class="dish__cat"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#heart"/></svg>' + esc(CATS[p.categorie] || "") + "</span></div></li>";
    }).join("");

    var tabs = $$(".tabs [data-filter]");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var f = t.getAttribute("data-filter");
        tabs.forEach(function (o) { o.setAttribute("aria-selected", o === t); });
        var i = 0;
        $$(".dish", menu).forEach(function (d) {
          var show = f === "tout" || d.getAttribute("data-cat") === f;
          d.classList.toggle("is-hidden", !show);
          if (show) {
            d.classList.remove("is-in"); d.style.setProperty("--d", (i++ * .06) + "s");
            void d.offsetWidth; d.classList.add("is-in");
          }
        });
      });
    });
  }

  /* ================================================================ APPARITIONS */
  var revealables = $$(".reveal, .dish");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.classList.contains("dish")) {
          var sibs = $$(".dish:not(.is-hidden)", menu);
          el.style.setProperty("--d", ((sibs.indexOf(el) % 3) * .09) + "s");
        }
        el.classList.add("is-in"); io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ================================================================ HORAIRES */
  var DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  var ORDER = [1, 2, 3, 4, 5, 6, 0];
  var H = C.horaires || {};
  var slots = function (d) { return (H[d] || []).filter(function (s) { return s && s[0] && s[1]; }); };
  var toMin = function (t) { var p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
  var fmt = function (t) { return t === "24:00" ? "minuit" : t.replace(":", "h").replace(/h00$/, "h"); };
  var allDay = function (d) { var s = slots(d); return s.length === 1 && toMin(s[0][0]) === 0 && toMin(s[0][1]) >= 1440; };
  var always = ORDER.every(allDay);
  var everyDay = ORDER.every(function (d) { return slots(d).length > 0; });

  // heure de Paris, quel que soit le fuseau du visiteur
  function parisNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), min: (+o.hour) * 60 + (+o.minute) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }

  function status() {
    if (always) return { open: true, text: "Ouvert maintenant · 24h/24" };
    var now = parisNow();
    var today = slots(now.day);
    for (var i = 0; i < today.length; i++) {
      var a = toMin(today[i][0]), b = toMin(today[i][1]);
      if (now.min >= a && now.min < b) return { open: true, text: "Ouvert · jusqu’à " + fmt(today[i][1]) };
    }
    for (var k = 0; k < 8; k++) {
      var d = (now.day + k) % 7, s = slots(d);
      for (var j = 0; j < s.length; j++) {
        if (k === 0 && toMin(s[j][0]) <= now.min) continue;
        var when = k === 0 ? "aujourd’hui" : k === 1 ? "demain" : DAYS[d].toLowerCase();
        return { open: false, text: "Fermé · ouvre " + when + " à " + fmt(s[j][0]) };
      }
    }
    return { open: false, text: "Fermé pour le moment" };
  }

  function paintStatus() {
    var st = status();
    $$("[data-status]").forEach(function (el) {
      el.classList.toggle("is-open", st.open); el.classList.toggle("is-closed", !st.open);
      $("[data-status-text]", el).textContent = st.text;
    });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  var hoursShort = always ? "Ouvert 24h/24 · 7j/7" : everyDay ? "Ouvert 7j/7" : "Horaires ci-dessous";
  $$("[data-hours-short]").forEach(function (el) { el.textContent = hoursShort; });
  if (always) $$("[data-hours-feature]").forEach(function (el) { el.textContent = "Ouverte 24h/24, même quand tout est fermé"; });

  var hl = $("#hours");
  if (hl) {
    if (always) {
      hl.outerHTML = '<div class="hours__big"><strong>24h/24</strong><span>7 jours sur 7</span></div>';
    } else {
      var todayIdx = parisNow().day;
      hl.innerHTML = ORDER.map(function (d) {
        var s = slots(d), cls = d === todayIdx ? ' class="is-today"' : "";
        var txt = !s.length ? "Fermé" : allDay(d) ? "24h/24" : s.map(function (x) { return fmt(x[0]) + " – " + fmt(x[1]); }).join(" · ");
        return "<dt" + cls + ">" + DAYS[d] + "</dt><dd" + cls + ">" + esc(txt) + "</dd>";
      }).join("");
    }
  }
  // pastilles L M M J V S D (aujourd'hui en framboise, jours fermés grisés)
  var hoursCard = $(".hours");
  if (hoursCard) {
    var t = parisNow().day, letters = ["D", "L", "M", "M", "J", "V", "S"];
    var chips = ORDER.map(function (d) {
      var cls = !slots(d).length ? "is-off" : d === t ? "is-today" : "";
      return '<li class="' + cls + '" title="' + DAYS[d] + '">' + letters[d] + "</li>";
    }).join("");
    var note = $("#reassort");
    note.insertAdjacentHTML("beforebegin", '<ul class="days" aria-label="Jours d’ouverture">' + chips + "</ul>");
  }
  var rs = $("#reassort"); if (rs) rs.textContent = C.reassort || "";
  var pay = $("[data-paiement]"); if (pay && C.paiement) pay.textContent = C.paiement + ".";

  /* ================================================================ ADRESSE & CARTE */
  var A = C.adresse || {};
  var full = [A.rue, A.ville].filter(Boolean).join(", ") || "Boulogne-Billancourt";
  var mapsQuery = encodeURIComponent((A.rue ? full : "Boulogne-Billancourt 92100") + ", France");
  var addr = $("#address");
  if (addr) addr.innerHTML = A.rue ? esc(A.rue) + "<br>" + esc(A.ville) : esc(A.ville || "Boulogne-Billancourt");
  var hint = $("#address-hint"); if (hint) hint.textContent = A.precision || (A.rue ? "" : "Adresse exacte bientôt en ligne.");

  var mapBtn = $("#map-load"), map = $("#map");
  if (mapBtn && map) {
    mapBtn.addEventListener("click", function () {
      mapBtn.textContent = "Chargement…";
      map.hidden = false;
      map.addEventListener("load", function () { map.parentNode.classList.add("is-loaded"); });
      map.src = "https://www.google.com/maps?q=" + mapsQuery + "&z=" + (A.rue ? 16 : 13) + "&output=embed";
    });
  }

  /* ================================================================ CONTACTS */
  var tel = (C.telephone || "").replace(/[^\d+]/g, "");
  var items = [];
  if (C.instagram) items.push({ i: "i-insta", t: "@" + C.instagram, h: "https://instagram.com/" + encodeURIComponent(C.instagram), ext: 1, label: "Instagram" });
  if (C.whatsapp) items.push({ i: "i-wa", t: "WhatsApp", h: "https://wa.me/" + C.whatsapp, ext: 1, label: "WhatsApp" });
  if (tel) items.push({ i: "i-phone", t: C.telephone, h: "tel:" + tel, label: "Téléphone" });
  if (C.email) items.push({ i: "i-mail", t: C.email, h: "mailto:" + C.email, label: "E-mail" });
  if (C.snapchat) items.push({ i: "i-snap", t: "Snapchat", h: "https://snapchat.com/add/" + encodeURIComponent(C.snapchat), ext: 1, label: "Snapchat" });
  if (C.tiktok) items.push({ i: "i-tiktok", t: "TikTok", h: "https://tiktok.com/@" + encodeURIComponent(C.tiktok), ext: 1, label: "TikTok" });
  var cl = $("#contacts-list");
  if (items.length && cl) {
    $("#contacts").hidden = false;
    cl.innerHTML = items.map(function (c) {
      return '<li><a class="chip" href="' + esc(c.h) + '"' + (c.ext ? ' target="_blank" rel="noopener"' : "") + '><svg aria-hidden="true"><use href="#' + c.i + '"/></svg>' + esc(c.t) + "</a></li>";
    }).join("");
  }
  var fs = $("#footer-social");
  if (fs) fs.innerHTML = items.map(function (c) {
    return '<li><a href="' + esc(c.h) + '" aria-label="' + esc(c.label) + '"' + (c.ext ? ' target="_blank" rel="noopener"' : "") + '><svg aria-hidden="true"><use href="#' + c.i + '"/></svg></a></li>';
  }).join("");

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ================================================================ TÉLÉPHONE */
  var phone = window.matchMedia("(max-width: 640px)");
  // vibration : seulement sur téléphone et après un vrai toucher (sinon le navigateur la bloque)
  var touched = false;
  window.addEventListener("pointerdown", function () { touched = true; }, { capture: true, passive: true });
  var buzz = function (ms) { if (!touched || !phone.matches || !navigator.vibrate) return; try { navigator.vibrate(ms || 8); } catch (e) {} };

  // --- barre d'onglets : pastille qui suit la section visible
  var tabbar = $("#tabbar");
  if (tabbar) {
    var tabLinks = $$("a", tabbar);
    var setTab = function (id) {
      var idx = -1;
      tabLinks.forEach(function (a, i) { var on = a.getAttribute("data-tab") === id; a.classList.toggle("is-active", on); if (on) idx = i; });
      tabbar.style.setProperty("--i", Math.max(idx, 0));
      tabbar.style.setProperty("--on", idx < 0 ? 0 : 1);
    };
    tabLinks.forEach(function (a) { a.addEventListener("click", function () { buzz(6); setTab(a.getAttribute("data-tab")); }); });
    // se cache en descendant, réapparaît en remontant, en haut et en bas de page
    var lastY = window.scrollY, travel = 0, barTick = null, lockUntil = 0;
    var tuck = function (on) { tabbar.classList.toggle("is-tucked", on); };
    var onBar = function () {
      barTick = null;
      var y = Math.max(0, window.scrollY), dy = y - lastY; lastY = y;
      var nearEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 80;
      if (!phone.matches || y < 120 || nearEnd || Date.now() < lockUntil) { travel = 0; tuck(false); return; }
      travel = (dy > 0) === (travel > 0) ? travel + dy : dy;
      if (travel > 60) tuck(true); else if (travel < -40) tuck(false);
    };
    window.addEventListener("scroll", function () { if (!barTick) barTick = requestAnimationFrame(onBar); }, { passive: true });
    tabLinks.forEach(function (a) { a.addEventListener("click", function () { lockUntil = Date.now() + 1200; tuck(false); }); });
    if ("IntersectionObserver" in window) {
      var tabSpy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setTab(en.target.id); });
      }, { rootMargin: "-40% 0px -55% 0px" });
      ["top", "carte", "borne", "maison", "ouverture"].forEach(function (id) { var el = document.getElementById(id); if (el) tabSpy.observe(el); });
    }
  }

  // --- carte en carrousel : carte centrée mise en avant, points, compteur
  var menuNav = $("#menu-nav");
  if (menu && menuNav) {
    var dotsEl = $("#menu-dots"), countI = $("#menu-i"), countN = $("#menu-n");
    var visible = function () { return $$(".dish:not(.is-hidden)", menu); };
    var current = 0;
    var paintDots = function () {
      var v = visible();
      countN.textContent = v.length;
      dotsEl.innerHTML = v.map(function (_, i) { return '<i class="' + (i === current ? "is-on" : "") + '"></i>'; }).join("");
      countI.textContent = Math.min(current + 1, v.length);
    };
    var centerTick = null;
    var findCenter = function () {
      centerTick = null;
      var v = visible(); if (!v.length) return;
      var mid = menu.getBoundingClientRect().left + menu.clientWidth / 2, best = 0, bestD = 1e9;
      v.forEach(function (d, i) { var r = d.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bestD) { bestD = dd; best = i; } });
      if (best !== current) { current = best; buzz(4); }
      $$(".dish", menu).forEach(function (d) { d.classList.toggle("is-center", d === v[current]); });
      $$("i", dotsEl).forEach(function (dot, i) { dot.classList.toggle("is-on", i === current); });
      countI.textContent = current + 1;
    };
    menu.addEventListener("scroll", function () {
      if (menu.scrollLeft > 10) menuNav.classList.add("is-used");
      if (!centerTick) centerTick = requestAnimationFrame(findCenter);
    }, { passive: true });
    $$(".tabs [data-filter]").forEach(function (t) {
      t.addEventListener("click", function () {
        buzz(6); current = 0; menu.scrollTo({ left: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
        menu.scrollLeft = 0; paintDots(); requestAnimationFrame(findCenter);
      });
    });
    paintDots(); findCenter();
    window.addEventListener("resize", function () { requestAnimationFrame(findCenter); });
  }

  // --- léger relief au défilement : la borne remonte un peu moins vite que la page
  var heroImg = $(".hero__visual img"), heroSec = $(".hero");
  if (heroImg && heroSec && !reduce) {
    var parTick = null;
    var parallax = function () {
      parTick = null;
      var y = window.scrollY, h = heroSec.offsetHeight;
      if (y > h) return;
      heroImg.style.transform = "translate3d(0," + (y * (phone.matches ? -.07 : .06)).toFixed(1) + "px,0) scale(" + (1 + Math.min(y / h, 1) * .04).toFixed(3) + ")";
    };
    window.addEventListener("scroll", function () { if (!parTick) parTick = requestAnimationFrame(parallax); }, { passive: true });
  }

  // --- vibration légère quand on dénoue le nœud
  if (intro) intro.addEventListener("pointerdown", function () { buzz(14); }, { once: true });
})();
