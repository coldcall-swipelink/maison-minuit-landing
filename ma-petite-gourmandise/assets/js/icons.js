/* Illustrations des produits (SVG dessinés à la main, aux couleurs de la marque).
   Une vraie photo renseignée dans config.js (champ « image ») les remplace. */
(function () {
  var S = 'stroke="#7d2848" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var s2 = 'stroke="#7d2848" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  var shadow = function (rx) { return '<ellipse cx="100" cy="180" rx="' + (rx || 56) + '" ry="7" fill="#b8305f" opacity=".12"/>'; };
  var sparkle = function (x, y, r, c) {
    return '<path d="M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) +
      'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="' + (c || "#e46f97") + '"/>';
  };
  var heart = function (x, y, k, c) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 8C-9 1-7-8 0-4C7-8 9 1 0 8Z" fill="' + (c || "#e46f97") + '" ' + s2 + '/>';
  };

  function bagel(fill) {
    return shadow(62) +
      '<path d="M38 132Q38 162 100 164Q162 162 162 132Z" fill="#d99a5b" ' + S + '/>' +
      fill +
      '<path d="M38 106Q38 56 100 54Q162 56 162 106Q100 116 38 106Z" fill="#e6ac6a" ' + S + '/>' +
      '<path d="M58 78Q70 64 92 62" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/>' +
      [[76, 72, 20], [98, 66, -10], [120, 72, 30], [138, 84, -20], [86, 88, 40], [112, 88, -30], [62, 92, 10]].map(function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="3.4" ry="1.8" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="#fff7ea"/>';
      }).join("");
  }

  var I = {
    tiramisu:
      shadow(50) +
      '<polygon points="66.5,150 133.5,150 131.9,172 68.1,172" fill="#fff3e4"/>' +
      '<polygon points="64.9,128 135.1,128 133.5,150 66.5,150" fill="#a8674a"/>' +
      '<polygon points="63.3,106 136.7,106 135.1,128 64.9,128" fill="#fff3e4"/>' +
      '<polygon points="62.2,90 137.8,90 136.7,106 63.3,106" fill="#a8674a"/>' +
      '<polygon points="61.3,78 138.7,78 137.8,90 62.2,90" fill="#fff3e4"/>' +
      '<path d="M60.9 72Q80 66 100 72Q120 78 139.1 72L138.7 80L61.3 80Z" fill="#6a3626"/>' +
      '<path d="M58 62L142 62L132 172Q131 178 124 178L76 178Q69 178 68 172Z" fill="#fff" fill-opacity=".18" ' + S + '/>' +
      '<path d="M70 86L75 160" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M118 70L130 40" ' + s2 + ' fill="none"/>' + heart(131, 34, 1.15) +
      sparkle(50, 48, 7) + sparkle(156, 92, 5, "#f6a9c1"),

    cookie:
      shadow(58) +
      '<mask id="mpg-bite"><rect width="200" height="200" fill="#fff"/><circle cx="160" cy="62" r="17" fill="#000"/><circle cx="168" cy="86" r="13" fill="#000"/><circle cx="146" cy="44" r="12" fill="#000"/></mask>' +
      '<g mask="url(#mpg-bite)"><circle cx="100" cy="108" r="64" fill="#e8b57a" ' + S + '/>' +
      '<circle cx="100" cy="108" r="54" fill="none" stroke="#d49a5c" stroke-width="3" stroke-dasharray="2 9" opacity=".8"/></g>' +
      [[76, 86, 8, 6, 20], [112, 96, 7, 5, -15], [84, 128, 9, 6, 35], [126, 128, 7, 6, 10], [60, 112, 6, 5, -30], [102, 150, 7, 5, 0], [140, 106, 6, 5, 25], [96, 68, 6, 4, -10]].map(function (c) {
        return '<rect x="' + (c[0] - c[2] / 2) + '" y="' + (c[1] - c[3] / 2) + '" width="' + c[2] + '" height="' + c[3] + '" rx="2" transform="rotate(' + c[4] + ' ' + c[0] + ' ' + c[1] + ')" fill="#5b2c1e"/>';
      }).join("") +
      '<path d="M62 80Q72 64 90 58" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/>' +
      sparkle(168, 130, 6) + sparkle(36, 60, 7, "#f6a9c1"),

    cheesecake:
      shadow(70) +
      '<path d="M36 112L170 96L170 152L36 166Z" fill="#fff3e4" ' + S + '/>' +
      '<path d="M36 150L170 138L170 152L36 166Z" fill="#c98a55" ' + S + '/>' +
      '<path d="M36 112L128 74L170 96Z" fill="#fff8ee" ' + S + '/>' +
      '<path d="M46 110L127 79L161 97L161 104Q157 113 153 105L121 108Q117 121 113 109L82 112Q78 125 74 114L48 117Z" fill="#c2185b" opacity=".92"/>' +
      '<circle cx="100" cy="90" r="7" fill="#d81b60" ' + s2 + '/><circle cx="119" cy="86" r="6" fill="#e84a6f" ' + s2 + '/>' +
      '<circle cx="110" cy="97" r="5" fill="#5b4b8a" ' + s2 + '/>' +
      '<path d="M112 80Q116 72 124 72Q120 80 112 80Z" fill="#8cc084" ' + s2 + '/>' +
      sparkle(160, 60, 7) + sparkle(46, 76, 5, "#f6a9c1"),

    sushi:
      shadow(70) +
      '<rect x="28" y="140" width="144" height="20" rx="7" fill="#e8c39e" ' + S + '/>' +
      '<path d="M40 154L160 154" stroke="#d1a57b" stroke-width="2" stroke-linecap="round"/>' +
      [62, 100, 138].map(function (x, i) {
        return '<g transform="translate(' + x + ' 116)"><circle r="24" fill="#b5704f" ' + S + '/>' +
          '<circle r="17" fill="#fff3e4"/>' +
          '<path d="M0 -2a4 4 0 1 1 -4 4a8 8 0 0 1 8 -8a12 12 0 0 1 -12 12" fill="none" stroke="#e46f97" stroke-width="3" stroke-linecap="round"/>' +
          '<circle r="5" fill="' + ["#e84a6f", "#f6a9c1", "#c2185b"][i] + '"/></g>';
      }).join("") +
      '<path d="M40 74L168 46" stroke="#7d2848" stroke-width="9" stroke-linecap="round"/><path d="M40 74L168 46" stroke="#e0a96d" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M44 84L170 60" stroke="#7d2848" stroke-width="9" stroke-linecap="round"/><path d="M44 84L170 60" stroke="#e0a96d" stroke-width="4.5" stroke-linecap="round"/>' +
      sparkle(36, 120, 6) + sparkle(170, 100, 6, "#f6a9c1"),

    trompe:
      shadow(52) +
      '<ellipse cx="100" cy="164" rx="48" ry="11" fill="#e8b57a" ' + S + '/>' +
      '<path d="M100 66C60 52 34 88 42 122C50 156 80 168 100 160C120 168 150 156 158 122C166 88 140 52 100 66Z" fill="#ff9db6" ' + S + '/>' +
      '<path d="M100 70C96 96 96 130 100 158" stroke="#f17aa0" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="70" cy="98" rx="9" ry="16" transform="rotate(24 70 98)" fill="#fff" opacity=".7"/>' +
      '<path d="M100 68Q102 52 108 42" stroke="#6a3626" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M106 54Q126 34 148 44Q128 64 106 54Z" fill="#8cc084" ' + S + '/><path d="M110 52Q128 46 142 46" stroke="#6ea866" stroke-width="2" fill="none"/>' +
      sparkle(160, 74, 9) + sparkle(42, 58, 7, "#f6a9c1") + sparkle(168, 140, 5),

    "bagel-saumon": bagel(
      '<path d="M34 130Q44 120 54 130Q64 120 74 130Q84 120 94 130Q104 120 114 130Q124 120 134 130Q144 120 154 130Q164 120 166 134L34 134Z" fill="#8cc084" ' + s2 + '/>' +
      '<path d="M36 124Q60 106 100 114Q140 106 164 124Q140 132 100 128Q60 132 36 124Z" fill="#f7956c" ' + s2 + '/>' +
      '<path d="M54 120Q66 114 76 118M92 118Q104 112 116 116M128 118Q140 113 150 120" stroke="#ffd3c0" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 110Q100 98 160 110L160 116Q100 106 40 116Z" fill="#fffdf8" ' + s2 + '/>' +
      '<path d="M150 122l8 -6M156 124l8 -2M146 126l6 2" stroke="#4f8a4a" stroke-width="2" stroke-linecap="round"/>') +
      sparkle(170, 52, 7) + sparkle(30, 70, 5, "#f6a9c1"),

    "bagel-poulet": bagel(
      '<path d="M34 130Q44 120 54 130Q64 120 74 130Q84 120 94 130Q104 120 114 130Q124 120 134 130Q144 120 154 130Q164 120 166 134L34 134Z" fill="#8cc084" ' + s2 + '/>' +
      '<path d="M42 126Q100 116 158 126L156 130Q100 122 44 130Z" fill="#e84a5f" ' + s2 + '/>' +
      '<path d="M38 116Q60 104 100 110Q140 104 162 116Q140 126 100 122Q60 126 38 116Z" fill="#f1d3a0" ' + s2 + '/>' +
      '<path d="M66 110l-6 8M90 108l-6 10M116 108l-6 10M140 110l-6 8" stroke="#c99a5c" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M40 106Q100 98 160 106L158 110Q100 104 42 110Z" fill="#fff6d6"/>') +
      sparkle(170, 52, 7) + sparkle(30, 70, 5, "#f6a9c1"),

    salade:
      shadow(66) +
      '<path d="M42 104Q50 72 78 76Q100 58 124 74Q154 70 158 104Z" fill="#f3c66b" ' + S + '/>' +
      '<path d="M60 92q6 -8 12 0q6 8 12 0M96 82q6 -8 12 0q6 8 12 0M118 96q6 -8 12 0q6 8 12 0M70 102q5 -6 10 0M100 98q5 -6 10 0" stroke="#c9932f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="72" cy="80" r="9" fill="#e84a5f" ' + s2 + '/><circle cx="134" cy="82" r="8" fill="#e84a5f" ' + s2 + '/>' +
      '<path d="M69 76q3 -2 5 1" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>' +
      '<path d="M96 70Q104 56 116 62Q108 74 96 70Z" fill="#6fb36a" ' + s2 + '/><path d="M146 96Q160 86 166 98Q154 104 146 96Z" fill="#6fb36a" ' + s2 + '/>' +
      '<circle cx="54" cy="98" r="5" fill="#2f2a2a"/>' +
      '<path d="M28 104L172 104Q168 162 100 168Q32 162 28 104Z" fill="#fff" ' + S + '/>' +
      '<path d="M36 126Q100 140 164 126" stroke="#f6a9c1" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      heart(100, 150, .9) + sparkle(172, 60, 7) + sparkle(30, 64, 5, "#f6a9c1"),

    boisson:
      shadow(44) +
      '<path d="M66 72L134 72L125 172Q124 178 117 178L83 178Q76 178 75 172Z" fill="#ffd6e2" ' + S + '/>' +
      '<path d="M68 96Q84 90 100 96Q116 102 132 96L125 172Q124 176 117 176L83 176Q76 176 75 172Z" fill="#f58fb0"/>' +
      '<circle cx="88" cy="140" r="4" fill="#fff" opacity=".7"/><circle cx="108" cy="156" r="3" fill="#fff" opacity=".7"/><circle cx="112" cy="120" r="3.5" fill="#fff" opacity=".7"/>' +
      '<path d="M66 72L134 72L125 172Q124 178 117 178L83 178Q76 178 75 172Z" fill="none" ' + S + '/>' +
      '<path d="M112 62L124 24L144 24" stroke="#7d2848" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M112 62L124 24L144 24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M58 60Q100 44 142 60L142 66Q142 74 134 74L66 74Q58 74 58 66Z" fill="#fff" ' + S + '/>' +
      '<path d="M80 92L84 160" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>' +
      heart(102, 120, 1.3, "#fff") + sparkle(158, 110, 7) + sparkle(44, 46, 6, "#f6a9c1"),
  };

  window.MPG_ICON = function (name) {
    var body = I[name] || I.tiramisu;
    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + body + "</svg>";
  };
})();
