/* =====================================================================
   OUVERTURE — autoroute de nuit, vue de drone en plongée
   ---------------------------------------------------------------------
   La scène est dessinée vue du dessus dans un canvas (route, voies,
   lampadaires, trafic, notre voiture avec son gyrophare orange), puis ce
   « plan » est incliné en 3D par CSS : la caméra part très haut, inclinée,
   et plonge vers la voiture. À la fin : éclair d'énergie, l'enseigne
   s'allume.
   ===================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var root = document.getElementById("intro");
  if (!root) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finished = false, running = true;

  function finish() {
    if (finished) return;
    finished = true;
    html.classList.add("intro-done");
    document.body.classList.remove("is-locked");
    root.classList.add("is-gone");
    setTimeout(function () { running = false; root.hidden = true; }, 1000);
  }
  if (reduce) { root.hidden = true; html.classList.add("intro-done"); return; }
  document.body.classList.add("is-locked");

  /* ---------------- Réglages ---------------- */
  var T_DIVE = 3300;     // durée de la plongée (ms)
  var T_FLASH = 3650;    // éclair
  var T_END = 4200;      // le site apparaît
  var SPEED = 38;        // vitesse de notre voiture (m/s ≈ 137 km/h)

  var world = root.querySelector(".intro__world");
  var cv = root.querySelector("canvas");
  var ctx = cv.getContext("2d");

  var W, H, M, q, carX, carY, roadL, roadR, medianX, lane, ground, asphalt, rnd = mulberry(7);
  var traffic = [];

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- Mise en place ---------------- */
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight;
    W = Math.round(vw * 2 + 400);      // scène large : ses bords se fondent dans la nuit
    H = Math.round(vh * 3);
    // largeur de route : proportionnée à la largeur ET à la hauteur de l'écran (paysage)
    var roadW = Math.min(Math.max(W * 0.7, 380), 1050, Math.max(vh * 1.6, 380));
    M = roadW / 29;                    // pixels par mètre (route de 29 m)
    lane = 3.5 * M;
    medianX = W / 2;
    roadL = medianX - 14.5 * M;
    roadR = medianX + 14.5 * M;
    carX = medianX + 1.5 * M + 1.5 * lane;   // voie du milieu, sens de circulation montant
    carY = H * 0.58;

    // le plan est placé pour que la voiture soit au centre horizontal de l'écran
    world.style.width = W + "px";
    world.style.height = H + "px";
    world.style.left = (vw / 2 - carX) + "px";
    world.style.top = (vh * 0.62 - carY) + "px";
    world.style.transformOrigin = carX + "px " + carY + "px";

    q = Math.min(1, Math.sqrt(3400000 / (W * H)));    // résolution limitée pour rester fluide
    cv.width = Math.round(W * q); cv.height = Math.round(H * q);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(q, 0, 0, q, 0, 0);

    buildGround();
    buildAsphalt();
    if (!traffic.length) buildTraffic();
  }

  /* Sol de la ville : îlots d'immeubles, rues éclairées, fenêtres — tuile qui défile */
  function buildGround() {
    var th = 1200;
    ground = document.createElement("canvas");
    ground.width = Math.round(W * q); ground.height = Math.round(th * q);
    var g = ground.getContext("2d"); g.setTransform(q, 0, 0, q, 0, 0);
    g.fillStyle = "#050302"; g.fillRect(0, 0, W, th);
    var r = mulberry(21), x, y;
    function side(x0, x1) {
      // colonnes et rangées d'îlots de tailles variées, séparés par des rues
      for (x = x0; x < x1;) {
        var bw = 40 + r() * 70;
        for (y = 0; y < th;) {
          var bh = 40 + r() * 90, street = 7 + r() * 5;
          var v = 12 + r() * 9 | 0;
          g.fillStyle = "rgb(" + v + "," + (v - 3) + "," + (v - 5) + ")";
          g.fillRect(x + street / 2, y + street / 2, bw - street, bh - street);
          // toits : léger relief
          g.fillStyle = "rgba(255,230,200,.025)"; g.fillRect(x + street / 2, y + street / 2, bw - street, 2);
          // fenêtres éclairées (rares, chaudes)
          var n = r() * 4 | 0;
          for (var k = 0; k < n; k++) {
            g.fillStyle = r() < 0.8 ? "rgba(255,200,130," + (0.25 + r() * 0.45) + ")" : "rgba(210,225,255," + (0.2 + r() * 0.3) + ")";
            g.fillRect(x + street + r() * (bw - street * 2), y + street + r() * (bh - street * 2), 1.6, 1.6);
          }
          // lampadaires de rue le long de l'îlot
          if (r() < 0.55) {
            var lx = x + (r() < 0.5 ? 0 : bw), ly = y + r() * bh;
            var gr = g.createRadialGradient(lx, ly, 0, lx, ly, 16);
            gr.addColorStop(0, "rgba(255,170,80,.28)"); gr.addColorStop(1, "rgba(255,170,80,0)");
            g.fillStyle = gr; g.fillRect(lx - 16, ly - 16, 32, 32);
            g.fillStyle = "rgba(255,214,150,.85)"; g.fillRect(lx - .8, ly - .8, 1.6, 1.6);
          }
          y += bh;
        }
        x += bw;
      }
    }
    side(0, roadL - 26);
    side(roadR + 26, W);
    // bas-côtés herbeux sombres le long de l'autoroute
    g.fillStyle = "#0a0806"; g.fillRect(roadL - 26, 0, 26, th); g.fillRect(roadR, 0, 26, th);
    ground.h = th;
  }

  /* Texture d'asphalte */
  function buildAsphalt() {
    var c = document.createElement("canvas"); c.width = c.height = 192;
    var g = c.getContext("2d"), r = mulberry(5);
    g.fillStyle = "#151311"; g.fillRect(0, 0, 192, 192);
    for (var i = 0; i < 2600; i++) {
      var v = 18 + r() * 34 | 0;
      g.fillStyle = "rgba(" + v + "," + (v - 2) + "," + (v - 4) + "," + (0.35 + r() * 0.5) + ")";
      g.fillRect(r() * 192, r() * 192, 1 + r() * 1.5, 1 + r() * 1.5);
    }
    asphalt = ctx.createPattern(c, "repeat");
  }

  var CAR_COLORS = ["#26262a", "#3b3430", "#1d2127", "#4a4038", "#6a645c", "#4d1b18", "#2e3a40", "#8a8478"];
  function buildTraffic() {
    for (var i = 0; i < 9; i++) {           // même sens, plus lents (on les double)
      traffic.push({ dir: 1, lane: rnd() < 0.5 ? 0 : 2, d: -40 + i * 26 + rnd() * 10, v: 22 + rnd() * 9, color: CAR_COLORS[i % CAR_COLORS.length], len: 4.3 + rnd() * 0.8 });
    }
    traffic.push({ dir: 1, lane: 1, d: 95, v: 24, color: "#3b3430", len: 4.6 });
    for (i = 0; i < 10; i++) {              // sens inverse
      traffic.push({ dir: -1, lane: i % 3, d: -30 + i * 30 + rnd() * 14, v: 30 + rnd() * 8, color: CAR_COLORS[(i + 3) % CAR_COLORS.length], len: 4.3 + rnd() * 0.9 });
    }
  }

  /* ---------------- Dessin ---------------- */
  function yOf(d, s) { return carY - (d - s) * M; }   // d : position le long de la route (m)

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function beams(len, wid, k) {
    // faisceaux des phares (vers l'avant = -y), en lumière additive
    var L = len * 7 * M, w0 = wid * 0.32 * M, w1 = wid * 1.5 * M, y0 = -len / 2 * M;
    var g = ctx.createLinearGradient(0, y0, 0, y0 - L);
    g.addColorStop(0, "rgba(255,236,200," + 0.42 * k + ")");
    g.addColorStop(0.35, "rgba(255,226,180," + 0.16 * k + ")");
    g.addColorStop(1, "rgba(255,220,170,0)");
    ctx.fillStyle = g;
    [-1, 1].forEach(function (side) {
      var x0 = side * wid * 0.3 * M;
      ctx.beginPath();
      ctx.moveTo(x0 - w0 / 2, y0); ctx.lineTo(x0 + w0 / 2, y0);
      ctx.lineTo(x0 + side * w1 * 0.35 + w1 / 2, y0 - L); ctx.lineTo(x0 + side * w1 * 0.35 - w1 / 2, y0 - L);
      ctx.closePath(); ctx.fill();
    });
  }

  function glow(x, y, r, color, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace("A", a)); g.addColorStop(1, color.replace("A", 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function car(x, y, dir, len, color, hero, t, beamK) {
    var wid = 1.86, l = len * M, w = wid * M;
    ctx.save();
    ctx.translate(x, y);
    if (dir === -1) ctx.rotate(Math.PI);

    // ombre portée
    ctx.fillStyle = "rgba(0,0,0,.55)";
    rr(-w / 2 - 3, -l / 2 + 2, w + 6, l + 6, w * 0.4); ctx.fill();

    ctx.globalCompositeOperation = "lighter";
    beams(len, wid, beamK);
    // feux arrière
    glow(-w * 0.32, l / 2, w * 0.9, "rgba(255,40,30,A)", hero ? 0.55 : 0.4);
    glow(w * 0.32, l / 2, w * 0.9, "rgba(255,40,30,A)", hero ? 0.55 : 0.4);
    ctx.globalCompositeOperation = "source-over";

    // carrosserie
    var body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    body.addColorStop(0, "#050505"); body.addColorStop(0.18, color); body.addColorStop(0.5, hero ? "#4a4440" : lighten(color));
    body.addColorStop(0.82, color); body.addColorStop(1, "#050505");
    ctx.fillStyle = body; rr(-w / 2, -l / 2, w, l, w * 0.38); ctx.fill();
    // pare-brise, toit, lunette arrière
    ctx.fillStyle = "#0b0d10";
    ctx.beginPath(); ctx.moveTo(-w * 0.4, -l * 0.17); ctx.lineTo(w * 0.4, -l * 0.17); ctx.lineTo(w * 0.33, -l * 0.01); ctx.lineTo(-w * 0.33, -l * 0.01); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hero ? "#1a1715" : shade(color);
    rr(-w * 0.34, -l * 0.01, w * 0.68, l * 0.28, w * 0.1); ctx.fill();
    ctx.fillStyle = "#0b0d10";
    ctx.beginPath(); ctx.moveTo(-w * 0.33, l * 0.27); ctx.lineTo(w * 0.33, l * 0.27); ctx.lineTo(w * 0.38, l * 0.36); ctx.lineTo(-w * 0.38, l * 0.36); ctx.closePath(); ctx.fill();
    // reflet sur le pare-brise
    ctx.fillStyle = "rgba(255,230,190,.12)";
    ctx.beginPath(); ctx.moveTo(-w * 0.2, -l * 0.16); ctx.lineTo(w * 0.05, -l * 0.16); ctx.lineTo(-w * 0.1, -l * 0.03); ctx.lineTo(-w * 0.3, -l * 0.03); ctx.closePath(); ctx.fill();
    // rétroviseurs
    ctx.fillStyle = color; rr(-w / 2 - w * 0.1, -l * 0.15, w * 0.12, l * 0.05, 2); ctx.fill(); rr(w / 2 - w * 0.02, -l * 0.15, w * 0.12, l * 0.05, 2); ctx.fill();
    // phares et feux
    ctx.fillStyle = "#fff6e6"; rr(-w * 0.44, -l / 2 + 1, w * 0.24, l * 0.03, 2); ctx.fill(); rr(w * 0.2, -l / 2 + 1, w * 0.24, l * 0.03, 2); ctx.fill();
    ctx.fillStyle = "#ff3a2a"; rr(-w * 0.44, l / 2 - l * 0.035, w * 0.26, l * 0.03, 2); ctx.fill(); rr(w * 0.18, l / 2 - l * 0.035, w * 0.26, l * 0.03, 2); ctx.fill();

    if (hero) {
      // gyrophare orange de dépanneur sur le toit, qui alterne gauche / droite
      var ph = (t / 260) % 2 < 1, bx = w * 0.2, by = l * 0.06;
      ctx.fillStyle = "#2a1f18"; rr(-w * 0.3, by - l * 0.025, w * 0.6, l * 0.05, 3); ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      glow(ph ? -bx : bx, by, w * 3.2, "rgba(255,150,40,A)", 0.55);
      glow(ph ? -bx : bx, by, w * 0.5, "rgba(255,220,150,A)", 1);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = ph ? "#ffb84d" : "#7a4a1a"; rr(-w * 0.28, by - l * 0.02, w * 0.24, l * 0.04, 2); ctx.fill();
      ctx.fillStyle = ph ? "#7a4a1a" : "#ffb84d"; rr(w * 0.04, by - l * 0.02, w * 0.24, l * 0.04, 2); ctx.fill();
    }
    ctx.restore();
  }
  function lighten(c) { return mix(c, "#ffffff", 0.18); }
  function shade(c) { return mix(c, "#000000", 0.35); }
  function mix(a, b, k) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = (pa >> 16) * (1 - k) + (pb >> 16) * k, g = (pa >> 8 & 255) * (1 - k) + (pb >> 8 & 255) * k, bl = (pa & 255) * (1 - k) + (pb & 255) * k;
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (bl | 0) + ")";
  }

  function draw(t) {
    var s = SPEED * t / 1000;                     // mètres parcourus
    ctx.globalCompositeOperation = "source-over";

    // sol (ville) qui défile
    var off = (s * M) % ground.h;
    for (var gy = off - ground.h; gy < H; gy += ground.h) ctx.drawImage(ground, 0, gy, W, ground.h);

    // chaussée
    ctx.save();
    asphalt.setTransform && asphalt.setTransform(new DOMMatrix().translate(0, (s * M) % 192));
    ctx.fillStyle = asphalt; ctx.fillRect(roadL, 0, roadR - roadL, H);
    ctx.restore();
    // bandes d'arrêt d'urgence plus sombres, terre-plein central
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(roadL, 0, 2.5 * M, H); ctx.fillRect(roadR - 2.5 * M, 0, 2.5 * M, H);
    ctx.fillStyle = "#2a2622"; ctx.fillRect(medianX - 1.5 * M, 0, 3 * M, H);
    ctx.fillStyle = "#4a443e"; ctx.fillRect(medianX - 0.25 * M, 0, 0.5 * M, H);   // glissière en béton
    ctx.fillStyle = "rgba(255,230,200,.18)"; ctx.fillRect(medianX - 0.05 * M, 0, 0.1 * M, H);

    // lignes de rive continues
    ctx.fillStyle = "rgba(240,236,228,.75)";
    [roadL + 2.5 * M, medianX - 1.5 * M - 0.2 * M, medianX + 1.5 * M, roadR - 2.5 * M - 0.2 * M].forEach(function (x) { ctx.fillRect(x, 0, 0.2 * M, H); });

    // lignes de voies pointillées (avec léger flou de vitesse)
    var dTop = s + carY / M + 30, dBot = s - (H - carY) / M - 30;
    var xs = [];
    for (var k = 1; k <= 2; k++) { xs.push(medianX + 1.5 * M + k * lane - 0.075 * M); xs.push(medianX - 1.5 * M - k * lane - 0.075 * M); }
    for (var d = Math.floor(dBot / 24) * 24; d < dTop; d += 24) {
      var y1 = yOf(d + 10, s), y0 = yOf(d, s);
      xs.forEach(function (x) {
        ctx.fillStyle = "rgba(240,236,228,.7)"; ctx.fillRect(x, y1, 0.15 * M, y0 - y1);
        ctx.fillStyle = "rgba(240,236,228,.12)"; ctx.fillRect(x, y0, 0.15 * M, 6 * M);
      });
    }

    // lampadaires du terre-plein : flaques de lumière ambrée
    ctx.globalCompositeOperation = "lighter";
    for (d = Math.floor(dBot / 55) * 55; d < dTop; d += 55) {
      var ly = yOf(d, s);
      glow(medianX - 4 * M, ly, 16 * M, "rgba(255,170,80,A)", 0.16);
      glow(medianX + 4 * M, ly, 16 * M, "rgba(255,170,80,A)", 0.16);
      glow(medianX, ly, 1.4 * M, "rgba(255,226,170,A)", 0.95);
    }
    ctx.globalCompositeOperation = "source-over";

    // trafic
    var bottom = s - (H - carY) / M - 12, top = s + carY / M + 12;
    traffic.forEach(function (c) {
      var pos = c.d + c.dir * c.v * t / 1000;
      if (pos < bottom) { c.d += (top - bottom) + rnd() * 30; pos = c.d + c.dir * c.v * t / 1000; }
      var x = c.dir === 1 ? medianX + 1.5 * M + (c.lane + 0.5) * lane : medianX - 1.5 * M - (c.lane + 0.5) * lane;
      car(x, yOf(pos, s), c.dir === 1 ? 1 : -1, c.len, c.color, false, t, 0.8);
    });

    // notre voiture, qui se décale légèrement en souplesse
    var sway = Math.sin(t / 900) * 0.25 * M;
    var flash = t > T_FLASH - 250 ? Math.min(1, (t - (T_FLASH - 250)) / 250) : 0;
    car(carX + sway, carY, 1, 4.7, "#151312", true, t, 1 + flash * 2.2);
  }

  /* ---------------- Caméra : plongée ---------------- */
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function camera(t) {
    var e = ease(Math.min(1, t / T_DIVE));
    var rx = 66 - 54 * e;          // inclinaison : de très haut, presque à l'horizon, vers une vue plongeante
    var rz = -24 + 21 * e;         // la caméra se redresse en tournant
    var sc = 0.36 + 0.92 * e;      // et descend vers la voiture
    world.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateZ(" + rz.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
  }

  /* ---------------- Boucle ---------------- */
  var t0 = null;
  function frame(now) {
    if (!running) return;
    if (t0 === null) t0 = now;
    var t = now - t0;
    camera(t);
    draw(t);
    if (t >= T_END && !finished) finish();
    requestAnimationFrame(frame);
  }

  /* Les animations de texte, d'éclair et de bandes démarrent avec la scène */
  function run() { root.classList.remove("is-run"); void root.offsetWidth; root.classList.add("is-run"); }
  function startCanvas() {
    layout();
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
    run();
    requestAnimationFrame(frame);
  }

  /* Mode vidéo : plan de drone réel (config.js → introVideo). Repli automatique sur la scène dessinée. */
  var cfg = window.DTC || {}, video = root.querySelector(".intro__video");
  var portrait = window.innerHeight > window.innerWidth;
  if (cfg.introVideo && video) {
    var started = false;
    // Repli (iPhone en mode économie d'énergie, réseau très lent…) : une image fixe du film,
    // poussée lentement en plongée, avec la même séquence de texte et d'éclair.
    var fallback = function () {
      if (started) return;
      started = true;
      video.hidden = true; video.removeAttribute("src");
      var still = typeof cfg.introVideo === "object" ? (portrait ? cfg.introVideo.stillPortrait : cfg.introVideo.stillPaysage) : "";
      if (still) {
        var img = new Image();
        img.className = "intro__still"; img.alt = ""; img.decoding = "async";
        img.onload = function () { run(); setTimeout(finish, 4700); };
        img.onerror = function () { img.remove(); root.classList.remove("is-video"); startCanvas(); };
        img.src = still;
        video.parentNode.insertBefore(img, video);
      } else { root.classList.remove("is-video"); startCanvas(); }
    };
    // version paysage ou verticale selon l'écran
    var v = cfg.introVideo;
    var src = typeof v === "string" ? v : (portrait ? (v.portrait || v.paysage) : (v.paysage || v.portrait));
    var poster = typeof v === "object" ? (portrait ? v.posterPortrait : v.posterPaysage) : "";
    // MP4 (H.264) si le navigateur le lit, sinon la version WebM (VP9) du même film
    if (/\.mp4$/.test(src) && !video.canPlayType('video/mp4; codecs="avc1.640029"') && video.canPlayType('video/webm; codecs="vp9"')) src = src.replace(/\.mp4$/, ".webm");
    root.classList.add("is-video");
    video.hidden = false;
    video.loop = false;
    if (poster) video.poster = poster;
    video.src = src;
    var guard = setTimeout(fallback, 3500);
    video.addEventListener("error", function () { clearTimeout(guard); fallback(); });
    video.addEventListener("playing", function () {
      if (started) return;
      started = true; clearTimeout(guard);
      run();
      setTimeout(finish, 4700);   // au pic de l'éclair
      setTimeout(function () { if (finished) video.pause(); }, 6200);
    });
    var pr = video.play(); if (pr && pr.catch) pr.catch(function () { clearTimeout(guard); fallback(); });
  } else {
    startCanvas();
  }

  /* ---------------- Passer l'intro ---------------- */
  function skip() {
    if (finished) return;
    root.classList.add("is-skipping");
    finish();
  }
  root.addEventListener("click", skip);
  window.addEventListener("keydown", function k(e) { if (e.key !== "Tab") { skip(); window.removeEventListener("keydown", k); } });
  window.addEventListener("wheel", skip, { once: true, passive: true });
  window.addEventListener("touchmove", skip, { once: true, passive: true });
})();
