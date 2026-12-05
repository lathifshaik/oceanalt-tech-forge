/* Vilakku: architecture drawn in code. Temple architecture and craft only: no figures, deities or symbols. */
(function (g) {
  'use strict';
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  function mix(a, b, t) {
    var pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
    var pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
    return '#' + pa.map(function (v, i) { var x = Math.round(v + (pb[i] - v) * t); return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  }

  /* ---------- Kolam: mirror-curve tracing around a dot grid ---------- */
  function kolamLoops(w, h, seed, pCross) {
    var r = rng(seed), W = 2 * w, H = 2 * h, canon = {};
    pCross = pCross == null ? 0.55 : pCross;
    function typeAt(x, y) {
      if (y === 0 || y === H) return 2;
      if (x === 0 || x === W) return 1;
      var k = Math.min(x, W - x) + ',' + Math.min(y, H - y);
      if (!(k in canon)) { var v = r(); canon[k] = v < pCross ? 0 : v < pCross + (1 - pCross) / 2 ? 1 : 2; }
      return canon[k];
    }
    var segs = {}, loops = [], D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    function key(a, b) { return (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])) ? a + '|' + b : b + '|' + a; }
    for (var y = 0; y <= H; y++) for (var x = 0; x <= W; x++) {
      if ((x + y) % 2 !== 1) continue;
      for (var j = 0; j < 4; j++) {
        var d = D[j], q = [x + d[0], y + d[1]];
        if (q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) continue;
        if (segs[key([x, y], q)]) continue;
        var pts = [[x, y]], p = [x, y], dd = [d[0], d[1]], guard = 0;
        do {
          var n = [p[0] + dd[0], p[1] + dd[1]];
          segs[key(p, n)] = 1; pts.push(n);
          var t = typeAt(n[0], n[1]);
          if (t === 1) dd = [-dd[0], dd[1]]; else if (t === 2) dd = [dd[0], -dd[1]];
          p = n;
        } while (!(p[0] === x && p[1] === y && dd[0] === d[0] && dd[1] === d[1]) && ++guard < 20000);
        loops.push(pts);
      }
    }
    return loops;
  }
  function loopPath(pts, u, o) {
    var n = pts.length - 1;
    function P(a) { return f1(a[0] * u + o) + ' ' + f1(a[1] * u + o); }
    function M(a, b) { return f1((a[0] + b[0]) / 2 * u + o) + ' ' + f1((a[1] + b[1]) / 2 * u + o); }
    var d = 'M' + M(pts[0], pts[1]);
    for (var i = 1; i <= n; i++) d += 'Q' + P(pts[i]) + ' ' + M(pts[i], pts[i === n ? 1 : i + 1]);
    return d + 'Z';
  }
  /* returns inner markup + size, so callers can place it */
  function kolam(w, h, seed, opts) {
    opts = opts || {};
    var s = opts.s || 24, u = s / 2, o = opts.pad == null ? s / 2 : opts.pad;
    var loops = kolamLoops(w, h, seed, opts.pCross);
    var dots = '';
    for (var i = 0; i < w; i++) for (var j = 0; j < h; j++) dots += '<circle cx="' + f1((2 * i + 1) * u + o) + '" cy="' + f1((2 * j + 1) * u + o) + '" r="' + (opts.dot || s * 0.07) + '"/>';
    var lines = loops.map(function (l) { return '<path d="' + loopPath(l, u, o) + '"/>'; }).join('');
    return { w: 2 * w * u + 2 * o, h: 2 * h * u + 2 * o, dots: '<g class="k-dots">' + dots + '</g>', lines: '<g class="k-lines">' + lines + '</g>' };
  }
  function kolamSVG(w, h, seed, cls, opts) {
    var k = kolam(w, h, seed, opts);
    return '<svg class="kolam ' + (cls || '') + '" viewBox="0 0 ' + f1(k.w) + ' ' + f1(k.h) + '" aria-hidden="true" focusable="false">' + k.dots + k.lines + '</svg>';
  }
  var RM = false; try { RM = g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function primeKolam(svg) {
    if (RM || !svg) return;
    Array.prototype.forEach.call(svg.querySelectorAll('.k-lines path'), function (p) {
      var L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L; p.dataset.len = L;
    });
    svg.classList.add('primed');
  }
  function drawKolam(svg, dur, delay) {
    if (RM || !svg) return;
    if (!svg.classList.contains('primed')) primeKolam(svg);
    var paths = svg.querySelectorAll('.k-lines path');
    Array.prototype.forEach.call(paths, function (p, i) {
      p.getBoundingClientRect();
      p.style.transition = 'stroke-dashoffset ' + (dur || 2600) + 'ms cubic-bezier(.5,.05,.3,1) ' + ((delay || 0) + i * 40) + 'ms';
      requestAnimationFrame(function () { p.style.strokeDashoffset = '0'; });
    });
    svg.classList.add('drawn');
  }

  /* ---------- Shared defs (gradients, patterns) ---------- */
  function defs() {
    // granite speckle pattern built from seeded flecks
    var r = rng(7), fl = '';
    for (var i = 0; i < 70; i++) {
      var c = r() < 0.5 ? 'rgba(255,248,235,' + (0.05 + r() * 0.12).toFixed(2) + ')' : 'rgba(0,0,0,' + (0.15 + r() * 0.2).toFixed(2) + ')';
      fl += '<rect x="' + f1(r() * 64) + '" y="' + f1(r() * 64) + '" width="' + f1(0.8 + r() * 1.6) + '" height="' + f1(0.8 + r() * 1.4) + '" fill="' + c + '"/>';
    }
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="g-brass" x1="0" x2="1"><stop offset="0" stop-color="#5c3912"/><stop offset=".28" stop-color="#b9813a"/><stop offset=".48" stop-color="#f4d58f"/><stop offset=".62" stop-color="#c38b42"/><stop offset="1" stop-color="#4e300f"/></linearGradient>' +
      '<linearGradient id="g-brass-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1cf86"/><stop offset=".5" stop-color="#b37a35"/><stop offset="1" stop-color="#5a3812"/></linearGradient>' +
      '<radialGradient id="g-flame" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffd36b"/><stop offset=".75" stop-color="#f08a22"/><stop offset="1" stop-color="#c2410f" stop-opacity=".0"/></radialGradient>' +
      '<radialGradient id="g-glow"><stop offset="0" stop-color="#ffc867" stop-opacity=".55"/><stop offset=".4" stop-color="#f08a22" stop-opacity=".18"/><stop offset="1" stop-color="#f08a22" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="g-warm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb35a" stop-opacity=".28"/><stop offset=".5" stop-color="#ffb35a" stop-opacity=".06"/><stop offset="1" stop-color="#8aa0c8" stop-opacity=".12"/></linearGradient>' +
      '<radialGradient id="g-door" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".35" stop-color="#f3a640"/><stop offset=".75" stop-color="#8f3b12"/><stop offset="1" stop-color="#2a120a"/></radialGradient>' +
      '<linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1320"/><stop offset=".55" stop-color="#1c1a26"/><stop offset=".85" stop-color="#3a2621"/><stop offset="1" stop-color="#4a2a1c"/></linearGradient>' +
      '<linearGradient id="g-pill-l" x1="0" x2="1"><stop offset="0" stop-color="#120c08" stop-opacity=".35"/><stop offset=".7" stop-color="#ffb35a" stop-opacity="0"/><stop offset="1" stop-color="#ffb35a" stop-opacity=".18"/></linearGradient><linearGradient id="g-pill-r" x1="1" x2="0"><stop offset="0" stop-color="#120c08" stop-opacity=".35"/><stop offset=".7" stop-color="#ffb35a" stop-opacity="0"/><stop offset="1" stop-color="#ffb35a" stop-opacity=".18"/></linearGradient>' +
      '<linearGradient id="g-side" x1="0" x2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity=".18"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="g-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f4a4a"/><stop offset=".5" stop-color="#16393d"/><stop offset="1" stop-color="#0d2629"/></linearGradient>' +
      '<pattern id="p-granite" width="64" height="64" patternUnits="userSpaceOnUse">' + fl + '</pattern>' +
      '<pattern id="p-studs" width="12" height="14" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="1.6" fill="#d9a85a"/></pattern>' +
      '</defs></svg>';
  }

  /* ---------- Brass kuthu vilakku (standing oil lamp) ---------- */
  function flame(x, y, s, i) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="flame f' + (i % 3) + '"><path class="fl-o" d="M0 0C-7-6-7-17 0-31C7-17 7-6 0 0Z" fill="url(#g-flame)"/><path d="M0-2C-2.5-5-2.5-10 0-15C2.5-10 2.5-5 0-2Z" fill="#fffef3" opacity=".9"/></g></g>';
  }
  function lampMarkup() {
    // drawn in a 120 x 260 box, flames around y 92
    return '<g class="lamp">' +
      '<circle class="lamp-glow" cx="60" cy="78" r="78" fill="url(#g-glow)"/>' +
      // base: three stepped tiers
      '<rect x="14" y="238" width="92" height="14" rx="3" fill="url(#g-brass)"/><rect x="22" y="228" width="76" height="11" rx="2" fill="url(#g-brass)"/><rect x="31" y="219" width="58" height="10" rx="2" fill="url(#g-brass)"/>' +
      '<path d="M40 219C46 206 52 200 52 190H68C68 200 74 206 80 219Z" fill="url(#g-brass)"/>' +
      // stem with knops
      '<rect x="55" y="112" width="10" height="80" fill="url(#g-brass)"/>' +
      '<ellipse cx="60" cy="186" rx="13" ry="5" fill="url(#g-brass)"/><circle cx="60" cy="168" r="9" fill="url(#g-brass)"/><ellipse cx="60" cy="150" rx="11" ry="4.5" fill="url(#g-brass)"/><ellipse cx="60" cy="128" rx="8" ry="4" fill="url(#g-brass)"/>' +
      // bowl with five spouts (three seen)
      '<path d="M8 94C12 116 108 116 112 94Z" fill="url(#g-brass)"/>' +
      '<ellipse cx="60" cy="94" rx="53" ry="7" fill="#e9c27a"/><ellipse cx="60" cy="94" rx="47" ry="4.6" fill="#7a4b18"/>' +
      '<path d="M6 92l-4-3 9 1zM114 92l4-3-9 1z" fill="#d8aa5f"/>' +
      // central rod and finial
      '<rect x="57.5" y="52" width="5" height="40" fill="url(#g-brass)"/><circle cx="60" cy="70" r="5" fill="url(#g-brass)"/><path d="M53 54C53 44 67 44 67 54Z" fill="url(#g-brass)"/><path d="M57 46L60 30L63 46Z" fill="#e2b86d"/>' +
      flame(10, 91, 0.9, 0) + flame(110, 91, 0.9, 1) + flame(60, 99, 1, 2) +
      '</g>';
  }
  function lampSVG(cls, label) {
    return '<svg class="lamp-svg ' + (cls || '') + '" viewBox="0 -10 120 270" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true" focusable="false"') + '>' + lampMarkup() + '</svg>';
  }

  /* ---------- The gopuram gateway scene (viewBox 1600 x 1000) ---------- */
  function gopuramScene() {
    var cx = 800, G = 940, o = [];
    o.push('<rect x="-2000" y="-400" width="5600" height="1400" fill="url(#g-sky)"/>');
    // a few faint stars, fixed
    var r = rng(11), st = '';
    for (var i = 0; i < 90; i++) st += '<circle cx="' + f1(r() * 4000 - 1200) + '" cy="' + f1(r() * 420) + '" r="' + f1(0.5 + r()) + '" fill="#f3ead6" opacity="' + (0.15 + r() * 0.35).toFixed(2) + '"/>';
    o.push('<g class="stars">' + st + '</g>');
    // horizon glow behind tower
    o.push('<ellipse cx="800" cy="940" rx="760" ry="300" fill="url(#g-glow)" opacity=".55"/>');

    // compound walls with kavi stripes
    function wall(x0, x1) {
      var s = '<rect x="' + x0 + '" y="770" width="' + (x1 - x0) + '" height="170" fill="#efe6d4"/>';
      for (var x = x0 + 8; x < x1 - 8; x += 44) s += '<rect x="' + x + '" y="782" width="22" height="146" fill="#a8281d"/>';
      s += '<rect x="' + x0 + '" y="756" width="' + (x1 - x0) + '" height="16" fill="#3d3833"/><rect x="' + x0 + '" y="752" width="' + (x1 - x0) + '" height="6" fill="#6b635a"/>';
      s += '<rect x="' + x0 + '" y="926" width="' + (x1 - x0) + '" height="14" fill="#2e2a26"/>';
      s += '<rect x="' + x0 + '" y="756" width="' + (x1 - x0) + '" height="184" fill="url(#p-granite)" opacity=".7"/>';
      return s;
    }
    o.push('<g class="walls">' + wall(-2000, 520) + wall(1080, 3600) + '<rect x="-2000" y="752" width="5600" height="188" fill="#0d0c12" opacity=".38"/></g>');

    // ---- base storey (granite) ----
    var b = '';
    b += '<rect x="520" y="596" width="560" height="344" fill="#4a433c"/>';
    b += '<rect x="520" y="596" width="560" height="344" fill="url(#p-granite)"/>';
    // plinth mouldings
    [[900, 40, 0], [912, 10, -6], [924, 8, -12], [930, 10, -16]].forEach(function (m) { b += '<rect x="' + (520 + m[2]) + '" y="' + m[0] + '" width="' + (560 - 2 * m[2]) + '" height="' + m[1] + '" fill="#5a524a"/>'; });
    b += '<rect x="512" y="896" width="576" height="8" fill="#6d645a"/><rect x="508" y="930" width="584" height="10" fill="#2d2925"/>';
    // pilasters and niches on the base, either side of the door
    // recessed wall panels behind the pillars, with a carved band
    [548, 1052].forEach(function (x) { b += '<rect x="' + (x - 26) + '" y="616" width="52" height="280" fill="#3a342e"/><rect x="' + (x - 22) + '" y="620" width="44" height="272" fill="url(#p-granite)"/>'; });
    for (var bx = 524; bx < 1078; bx += 14) b += '<rect x="' + bx + '" y="606" width="8" height="6" fill="#2c2723"/>';
    // the gopuram base storey shading
    b += '<rect x="520" y="596" width="560" height="344" fill="url(#g-side)"/>';
    // top cornice of base
    b += '<rect x="506" y="586" width="588" height="12" fill="#6a6158"/><rect x="510" y="598" width="580" height="6" fill="#1d1916"/>';
    o.push('<g class="base">' + b + '</g>');

    // ---- door ----
    var d = '';
    d += '<rect x="648" y="606" width="304" height="334" fill="#5b534a"/><rect x="648" y="606" width="304" height="334" fill="url(#p-granite)"/>';
    for (var y = 620; y < 930; y += 22) d += '<rect x="652" y="' + y + '" width="22" height="2" fill="#2f2a25"/><rect x="926" y="' + y + '" width="22" height="2" fill="#2f2a25"/>';
    d += '<rect x="672" y="626" width="256" height="314" fill="#6a6158"/>';
    for (var x2 = 676; x2 < 924; x2 += 16) d += '<rect x="' + x2 + '" y="630" width="10" height="8" fill="#3a342e"/>';
    d += '<rect id="door" x="690" y="646" width="220" height="294" fill="url(#g-door)"/>';
    // a glimpse of the pillared hall through the door
    var vp = 800, dp = '';
    [[704, 36, 0.55], [738, 26, 0.45], [762, 18, 0.35]].forEach(function (p) {
      var x = p[0], w = p[1], top = 700 + (p[0] - 704) * 0.5;
      dp += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (940 - top) + '" fill="#2a120a" opacity="' + p[2] + '"/>';
      var mx = 2 * vp - x - w;
      dp += '<rect x="' + mx + '" y="' + top + '" width="' + w + '" height="' + (940 - top) + '" fill="#2a120a" opacity="' + p[2] + '"/>';
    });
    d += '<g class="door-depth">' + dp + '<rect x="690" y="646" width="220" height="40" fill="#2a120a" opacity=".45"/></g>';
    // open door leaves with brass studs
    d += '<path d="M690 646L728 662V922L690 940Z" fill="#3a2111"/><path d="M690 646L728 662V922L690 940Z" fill="url(#p-studs)" opacity=".7"/>';
    d += '<path d="M910 646L872 662V922L910 940Z" fill="#2c180c"/><path d="M910 646L872 662V922L910 940Z" fill="url(#p-studs)" opacity=".55"/>';
    o.push('<g class="doorway">' + d + '</g>');
    o.push('<ellipse cx="578" cy="938" rx="86" ry="10" fill="#000" opacity=".55"/><ellipse cx="1022" cy="938" rx="86" ry="10" fill="#000" opacity=".55"/>');
    o.push('<image href="pillar.webp" x="506" y="606" width="143" height="333" preserveAspectRatio="xMidYMax meet"/>');
    o.push('<g transform="translate(1600 0) scale(-1 1)"><image href="pillar.webp" x="506" y="606" width="143" height="333" preserveAspectRatio="xMidYMax meet"/></g>');
    o.push('<rect x="506" y="606" width="143" height="333" fill="url(#g-pill-l)"/><rect x="951" y="606" width="143" height="333" fill="url(#g-pill-r)"/>');

    // ---- tiers ----
    var t = '', yb = 586, n = 7;
    for (var k = 0; k < n; k++) {
      var h = 72 - k * 4, w = Math.round(544 - 250 * Math.pow(k / (n - 1), 1.2)), x0 = cx - w / 2;
      var tt = k / (n - 1);
      var face = mix('#e9d4ad', '#a29d94', tt), shade = mix('#ad9370', '#6c6760', tt), deep = mix('#5a4630', '#38373a', tt), lite = mix('#f8e9c9', '#c4c0b7', tt);
      var wallTop = yb - h * 0.64;
      t += '<rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="' + face + '"/>';
      // bays: pilasters with alternating niches and forward panels
      var bays = Math.max(5, Math.round(w / 46)); if (bays % 2 === 0) bays++;
      var bw = w / bays;
      for (var q = 0; q < bays; q++) {
        var bx = x0 + q * bw, mid = q === (bays - 1) / 2, wh = yb - wallTop;
        t += '<rect x="' + f1(bx + 1) + '" y="' + f1(wallTop + 2) + '" width="4" height="' + f1(wh - 4) + '" fill="' + lite + '"/><rect x="' + f1(bx + 5) + '" y="' + f1(wallTop + 2) + '" width="2" height="' + f1(wh - 4) + '" fill="' + shade + '"/>';
        if (mid) {
          var ow = Math.min(bw * 0.6, 34), ox = bx + (bw - ow) / 2;
          t += '<rect x="' + f1(ox) + '" y="' + f1(wallTop + wh * 0.25) + '" width="' + f1(ow) + '" height="' + f1(wh * 0.72) + '" fill="' + deep + '"/><path d="M' + f1(ox - 3) + ' ' + f1(wallTop + wh * 0.27) + 'Q' + f1(ox + ow / 2) + ' ' + f1(wallTop - 4) + ' ' + f1(ox + ow + 3) + ' ' + f1(wallTop + wh * 0.27) + '" fill="none" stroke="' + lite + '" stroke-width="3"/>';
          t += '<rect x="' + f1(ox) + '" y="' + f1(wallTop + wh * 0.25) + '" width="' + f1(ow) + '" height="' + f1(wh * 0.72) + '" fill="#ffb85a" opacity="' + Math.max(0.04, 0.16 - k * 0.025).toFixed(2) + '" class="win"/>';
        } else if (q % 2 === 1) {
          var nw = bw * 0.46, nx = bx + (bw - nw) / 2 + 3;
          t += '<rect x="' + f1(nx) + '" y="' + f1(wallTop + wh * 0.22) + '" width="' + f1(nw) + '" height="' + f1(wh * 0.66) + '" fill="' + shade + '"/><rect x="' + f1(nx + 2) + '" y="' + f1(wallTop + wh * 0.3) + '" width="' + f1(nw - 4) + '" height="' + f1(wh * 0.55) + '" fill="' + deep + '" opacity=".75"/>';
          t += '<path d="M' + f1(nx - 2) + ' ' + f1(wallTop + wh * 0.24) + 'Q' + f1(nx + nw / 2) + ' ' + f1(wallTop + wh * 0.02) + ' ' + f1(nx + nw + 2) + ' ' + f1(wallTop + wh * 0.24) + '" fill="' + face + '" stroke="' + shade + '" stroke-width="1.2"/>';
          t += '<rect x="' + f1(nx - 3) + '" y="' + f1(wallTop + wh * 0.24) + '" width="2.4" height="' + f1(wh * 0.64) + '" fill="' + lite + '"/><rect x="' + f1(nx + nw + 0.6) + '" y="' + f1(wallTop + wh * 0.24) + '" width="2.4" height="' + f1(wh * 0.64) + '" fill="' + shade + '"/>';
          t += '<circle cx="' + f1(nx + nw / 2) + '" cy="' + f1(wallTop + wh * 0.06) + '" r="1.6" fill="' + lite + '"/><rect x="' + f1(nx - 4) + '" y="' + f1(wallTop + wh * 0.86) + '" width="' + f1(nw + 8) + '" height="2.5" fill="' + lite + '"/>';
        } else {
          t += '<rect x="' + f1(bx + bw * 0.28) + '" y="' + f1(wallTop + 4) + '" width="' + f1(bw * 0.5) + '" height="' + f1(wh - 8) + '" fill="' + lite + '" opacity=".55"/><rect x="' + f1(bx + bw * 0.78 - 2) + '" y="' + f1(wallTop + 4) + '" width="2" height="' + f1(wh - 8) + '" fill="' + shade + '"/>';
        }
      }
      t += '<rect x="' + x0 + '" y="' + f1(yb - 5) + '" width="' + w + '" height="5" fill="' + shade + '"/><rect x="' + x0 + '" y="' + f1(yb - 7) + '" width="' + w + '" height="2" fill="' + lite + '"/><rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="url(#p-granite)" opacity=".55"/>';
      t += '<rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="url(#g-side)"/><rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="#ffb35a" opacity="' + Math.max(0, 0.14 - k * 0.022).toFixed(3) + '"/>';
      // the central projecting bay that runs up through every tier
      t += '<rect x="' + (cx - 40) + '" y="' + f1(wallTop) + '" width="80" height="' + f1(yb - wallTop) + '" fill="' + lite + '" opacity=".28"/><rect x="' + (cx + 38) + '" y="' + f1(wallTop) + '" width="3" height="' + f1(yb - wallTop) + '" fill="' + shade + '"/><rect x="' + (cx - 41) + '" y="' + f1(wallTop) + '" width="2" height="' + f1(yb - wallTop) + '" fill="#fff4da" opacity=".6"/>';
      // cornice (kapota) with kudu arches
      var cy = wallTop - 9;
      t += '<rect x="' + (x0 - 10) + '" y="' + f1(cy) + '" width="' + (w + 20) + '" height="9" fill="' + lite + '"/><rect x="' + (x0 - 6) + '" y="' + f1(cy + 9) + '" width="' + (w + 12) + '" height="4" fill="' + deep + '" opacity=".45"/>';
      for (var kx = x0 + 6; kx < x0 + w - 6; kx += 22) t += '<path d="M' + f1(kx) + ' ' + f1(cy + 8) + 'a5 5 0 1 1 10 0" fill="none" stroke="' + shade + '" stroke-width="1.4"/><circle cx="' + f1(kx + 5) + '" cy="' + f1(cy + 1.6) + '" r="1.3" fill="' + shade + '"/>';
      for (var bd = x0 - 4; bd < x0 + w + 4; bd += 6) t += '<circle cx="' + f1(bd) + '" cy="' + f1(cy + 15.5) + '" r="1.5" fill="' + lite + '"/><circle cx="' + f1(bd + .5) + '" cy="' + f1(cy + 16.2) + '" r=".8" fill="' + shade + '"/>';
      t += '<rect x="' + (x0 - 10) + '" y="' + f1(cy) + '" width="' + (w + 20) + '" height="2" fill="#fff5dc" opacity=".55"/>';
      // parapet (hara) of miniature pavilions
      var py = cy, ph = h * 0.26, pw = w - 8, px = x0 + 4;
      t += '<rect x="' + f1(px) + '" y="' + f1(py - ph * 0.64) + '" width="' + f1(pw) + '" height="' + f1(ph * 0.64) + '" fill="' + shade + '"/><rect x="' + f1(px) + '" y="' + f1(py - ph * 0.64) + '" width="' + f1(pw) + '" height="' + f1(ph * 0.64) + '" fill="url(#g-side)"/>';
      var units = Math.max(5, Math.round(pw / 40)); if (units % 2 === 0) units++;
      var uw = pw / units;
      for (var u2 = 0; u2 < units; u2++) {
        var ux = px + u2 * uw, end = u2 === 0 || u2 === units - 1;
        if (end) { // kuta: square pavilion with domed cap
          t += '<rect x="' + f1(ux + 2) + '" y="' + f1(py - ph * 0.62) + '" width="' + f1(uw * 0.7) + '" height="' + f1(ph * 0.62) + '" fill="' + face + '"/><path d="M' + f1(ux) + ' ' + f1(py - ph * 0.6) + 'Q' + f1(ux + 2 + uw * 0.35) + ' ' + f1(py - ph * 1.35) + ' ' + f1(ux + 4 + uw * 0.7) + ' ' + f1(py - ph * 0.6) + 'Z" fill="' + lite + '"/><circle cx="' + f1(ux + 2 + uw * 0.35) + '" cy="' + f1(py - ph * 1.38) + '" r="1.9" fill="#c9a259"/><path d="M' + f1(ux + 1 + uw * 0.35) + ' ' + f1(py - ph * 1.4) + 'L' + f1(ux + 2 + uw * 0.35) + ' ' + f1(py - ph * 1.4 - 6) + 'L' + f1(ux + 3 + uw * 0.35) + ' ' + f1(py - ph * 1.4) + 'Z" fill="#c9a259"/>';
        } else if (u2 % 2 === 0) { // shala: oblong with barrel roof
          t += '<rect x="' + f1(ux + 3) + '" y="' + f1(py - ph * 0.6) + '" width="' + f1(uw - 6) + '" height="' + f1(ph * 0.6) + '" fill="' + face + '"/><rect x="' + f1(ux + uw - 5) + '" y="' + f1(py - ph * 0.6) + '" width="2" height="' + f1(ph * 0.6) + '" fill="' + shade + '"/><path d="M' + f1(ux + 1) + ' ' + f1(py - ph * 0.58) + 'C' + f1(ux + 1) + ' ' + f1(py - ph * 1.2) + ' ' + f1(ux + uw - 1) + ' ' + f1(py - ph * 1.2) + ' ' + f1(ux + uw - 1) + ' ' + f1(py - ph * 0.58) + 'Z" fill="' + lite + '"/><path d="M' + f1(ux + uw / 2 - 4) + ' ' + f1(py - ph * 0.62) + 'a4 4 0 1 1 8 0" fill="' + shade + '"/>';
          [0.3, 0.7].forEach(function (q) { var fx2 = ux + uw * q, fy2 = py - ph * 1.08; t += '<circle cx="' + f1(fx2) + '" cy="' + f1(fy2) + '" r="1.7" fill="#c9a259"/><path d="M' + f1(fx2 - 1) + ' ' + f1(fy2 - 1) + 'L' + f1(fx2) + ' ' + f1(fy2 - 6) + 'L' + f1(fx2 + 1) + ' ' + f1(fy2 - 1) + 'Z" fill="#c9a259"/>'; });
        } else { // gap with a small cage window
          t += '<rect x="' + f1(ux + uw * 0.36) + '" y="' + f1(py - ph * 0.4) + '" width="' + f1(uw * 0.28) + '" height="' + f1(ph * 0.4) + '" fill="' + shade + '" opacity=".7"/>';
        }
      }
      yb = py - ph * 0.62; // next tier sits behind the parapet
      yb = Math.round(yb);
    }
    o.push('<g class="tiers">' + t + '</g>');

    // ---- crown: barrel vault (shala sikhara) with finials ----
    var c = '', top = yb, cw = 150;
    c += '<rect x="' + (cx - cw - 6) + '" y="' + (top - 20) + '" width="' + (2 * cw + 12) + '" height="22" fill="#b7b2a8"/><rect x="' + (cx - cw - 12) + '" y="' + (top - 24) + '" width="' + (2 * cw + 24) + '" height="6" fill="#cfcac0"/>';
    var vb = top - 24;
    c += '<path d="M' + (cx - cw) + ' ' + vb + 'C' + (cx - cw) + ' ' + (vb - 54) + ' ' + (cx - cw + 34) + ' ' + (vb - 62) + ' ' + (cx - 70) + ' ' + (vb - 62) + 'H' + (cx + 70) + 'C' + (cx + cw - 34) + ' ' + (vb - 62) + ' ' + (cx + cw) + ' ' + (vb - 54) + ' ' + (cx + cw) + ' ' + vb + 'Z" fill="#b9ad98"/>';
    c += '<path d="M' + (cx - cw) + ' ' + vb + 'C' + (cx - cw) + ' ' + (vb - 54) + ' ' + (cx - cw + 34) + ' ' + (vb - 62) + ' ' + (cx - 70) + ' ' + (vb - 62) + 'H' + (cx + 70) + 'C' + (cx + cw - 34) + ' ' + (vb - 62) + ' ' + (cx + cw) + ' ' + (vb - 54) + ' ' + (cx + cw) + ' ' + vb + 'Z" fill="url(#g-side)"/>';
    c += '<path d="M' + (cx - cw + 6) + ' ' + (vb - 30) + 'C' + (cx - cw + 14) + ' ' + (vb - 48) + ' ' + (cx - 100) + ' ' + (vb - 50) + ' ' + (cx - 60) + ' ' + (vb - 50) + 'H' + (cx + 60) + 'C' + (cx + 100) + ' ' + (vb - 50) + ' ' + (cx + cw - 14) + ' ' + (vb - 48) + ' ' + (cx + cw - 6) + ' ' + (vb - 30) + '" fill="none" stroke="#d8d0c2" stroke-width="2.5"/>';
    for (var ax = cx - cw + 12; ax < cx + cw - 12; ax += 18) c += '<path d="M' + ax + ' ' + (vb - 2) + 'a6 7 0 1 1 12 0" fill="#6e675d" opacity=".55"/>';
    // ribs along the vault
    for (var rx = cx - cw + 24; rx < cx + cw - 10; rx += 26) c += '<path d="M' + rx + ' ' + vb + 'V' + (vb - 50) + '" stroke="#8b867d" stroke-width="2"/>';
    // central horseshoe window (nasi)
    c += '<path d="M' + (cx - 30) + ' ' + vb + 'V' + (vb - 22) + 'A30 30 0 1 1 ' + (cx + 30) + ' ' + (vb - 22) + 'V' + vb + 'Z" fill="#cfc9be"/><path d="M' + (cx - 20) + ' ' + vb + 'V' + (vb - 20) + 'A20 20 0 1 1 ' + (cx + 20) + ' ' + (vb - 20) + 'V' + vb + 'Z" fill="#2a2620"/><path d="M' + (cx - 20) + ' ' + vb + 'V' + (vb - 20) + 'A20 20 0 1 1 ' + (cx + 20) + ' ' + (vb - 20) + 'V' + vb + 'Z" fill="#ffb85a" opacity=".12" class="win"/>';
    // gable-end arches
    [cx - cw, cx + cw].forEach(function (ex, i) { var s = i ? -1 : 1; c += '<path d="M' + ex + ' ' + vb + 'q' + (s * -14) + ' -34 ' + (s * 6) + ' -50" fill="none" stroke="#cfcac0" stroke-width="4"/>'; });
    // finials (kalasam) on the ridge
    for (var fx = cx - 108; fx <= cx + 108; fx += 36) {
      var fy = vb - 62;
      c += '<g class="finial"><rect x="' + (fx - 7) + '" y="' + (fy - 6) + '" width="14" height="6" fill="url(#g-brass)"/><circle cx="' + fx + '" cy="' + (fy - 13) + '" r="7.5" fill="url(#g-brass)"/><rect x="' + (fx - 3) + '" y="' + (fy - 24) + '" width="6" height="5" fill="url(#g-brass)"/><path d="M' + (fx - 4) + ' ' + (fy - 23) + 'L' + fx + ' ' + (fy - 42) + 'L' + (fx + 4) + ' ' + (fy - 23) + 'Z" fill="url(#g-brass)"/></g>';
    }
    o.push('<g class="crown">' + c + '</g>');

    // warm lamp light washing up the tower
    o.push('<ellipse cx="800" cy="900" rx="420" ry="420" fill="url(#g-glow)" class="wash"/>');

    // ---- ground, threshold, kolam ----
    o.push('<rect x="-2000" y="940" width="5600" height="200" fill="#1f1c19"/><rect x="-2000" y="940" width="5600" height="200" fill="url(#p-granite)"/>');
    o.push('<rect x="636" y="936" width="328" height="12" fill="#857b6f"/><rect x="636" y="946" width="328" height="4" fill="#2a2622"/>');
    var kk = kolam(11, 3, 4127, { s: 26, pCross: 0.5 });
    o.push('<g class="threshold-kolam" transform="translate(' + f1(800 - kk.w * 0.5) + ' 952) scale(1 .17)"><svg class="kolam kolam-floor" width="' + f1(kk.w) + '" height="' + f1(kk.h) + '" viewBox="0 0 ' + f1(kk.w) + ' ' + f1(kk.h) + '">' + kk.dots + kk.lines + '</svg></g>');

    // ---- lamps either side of the door ----
    o.push('<g class="door-lamp" transform="translate(541 800) scale(.62)">' + lampMarkup() + '</g>');
    o.push('<g class="door-lamp" transform="translate(985 800) scale(.62)">' + lampMarkup() + '</g>');
    return '<svg class="gopuram" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A drawn temple gateway tower: seven carved tiers narrowing to a vaulted crown with brass finials, red and white striped walls either side, and an open doorway lit from inside by brass lamps.">' + o.join('') + '</svg>';
  }

  /* ---------- Gold line-art pillar with a hanging chain lamp (for lime plaster walls) ----------
     Structure, bottom to top: stepped plinth, upturned lotus petals, bead and rope mouldings,
     square block with a floral roundel, faceted band with scroll panels, petal frieze,
     square block with a vine scroll, flutes, necking with bead garlands, flared capital,
     drooping lotus-bud bracket, abacus with a fret frieze. Floral and geometric only. */
  function goldPillar(withLamp) {
    var L = [], T = [], F = [], c = 100, y = 900;
    function R(x0, x1, y0, y1, thin) { (thin ? T : L).push('M' + f1(x0) + ' ' + f1(y0) + 'H' + f1(x1) + 'V' + f1(y1) + 'H' + f1(x0) + 'Z'); }
    function tint(x0, x1, y0, y1) { F.push('M' + x0 + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z'); }
    function circ(cx, cy, r, arr) { (arr || T).push('M' + f1(cx - r) + ' ' + f1(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + f1(2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + f1(-2 * r) + ' 0'); }
    function beads(x0, x1, yc, r) { R(x0, x1, yc - r - 2, yc + r + 2, true); for (var x = x0 + r + 2; x <= x1 - r - 1; x += 2 * r + 1.6) circ(x, yc, r); }
    function rope(x0, x1, y0, y1) { R(x0, x1, y0, y1, true); for (var x = x0 + 2; x < x1 - 4; x += 6) T.push('M' + x + ' ' + y1 + 'L' + (x + 5) + ' ' + y0); }
    function spiral(cx, cy, r0, turns, dir, a0) {
      var d = '', n = Math.round(turns * 22);
      for (var i = 0; i <= n; i++) { var t = i / n, a = a0 + dir * t * turns * 2 * Math.PI, r = r0 * (1 - t * 0.85); d += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); }
      return d;
    }
    function petalUp(x0, x1, yb, h) { var xc = (x0 + x1) / 2, w = x1 - x0; return 'M' + x0 + ' ' + yb + 'C' + x0 + ' ' + (yb - h * 0.6) + ' ' + (xc - w * 0.12) + ' ' + (yb - h * 0.9) + ' ' + xc + ' ' + (yb - h) + 'C' + (xc + w * 0.12) + ' ' + (yb - h * 0.9) + ' ' + x1 + ' ' + (yb - h * 0.6) + ' ' + x1 + ' ' + yb; }
    function petalDown(x0, x1, yt, h) { var xc = (x0 + x1) / 2, w = x1 - x0; return 'M' + x0 + ' ' + yt + 'C' + x0 + ' ' + (yt + h * 0.6) + ' ' + (xc - w * 0.12) + ' ' + (yt + h * 0.9) + ' ' + xc + ' ' + (yt + h) + 'C' + (xc + w * 0.12) + ' ' + (yt + h * 0.9) + ' ' + x1 + ' ' + (yt + h * 0.6) + ' ' + x1 + ' ' + yt; }
    function rosette(cx, cy, r, n) {
      circ(cx, cy, r, L); circ(cx, cy, r - 5);
      for (var k = 0; k < n; k++) {
        var a = k / n * 2 * Math.PI, b1 = a - Math.PI / n * 0.9, b2 = a + Math.PI / n * 0.9, ri = r * 0.28, ro = r - 8;
        T.push('M' + f1(cx + ri * Math.cos(b1)) + ' ' + f1(cy + ri * Math.sin(b1)) + 'Q' + f1(cx + ro * 0.95 * Math.cos(b1 + 0.05)) + ' ' + f1(cy + ro * 0.95 * Math.sin(b1 + 0.05)) + ' ' + f1(cx + ro * Math.cos(a)) + ' ' + f1(cy + ro * Math.sin(a)) + 'Q' + f1(cx + ro * 0.95 * Math.cos(b2 - 0.05)) + ' ' + f1(cy + ro * 0.95 * Math.sin(b2 - 0.05)) + ' ' + f1(cx + ri * Math.cos(b2)) + ' ' + f1(cy + ri * Math.sin(b2)));
        T.push('M' + f1(cx + ri * 1.4 * Math.cos(a)) + ' ' + f1(cy + ri * 1.4 * Math.sin(a)) + 'L' + f1(cx + ro * 0.7 * Math.cos(a)) + ' ' + f1(cy + ro * 0.7 * Math.sin(a)));
      }
      circ(cx, cy, r * 0.22, L); for (var j = 0; j < 10; j++) { var aa = j / 10 * 2 * Math.PI; circ(cx + r * 0.36 * Math.cos(aa), cy + r * 0.36 * Math.sin(aa), 1.6); }
    }
    function cornerCurls(x0, x1, y0, y1) {
      [[x0 + 12, y0 + 12, 1, 0], [x1 - 12, y0 + 12, -1, Math.PI], [x0 + 12, y1 - 12, -1, 0], [x1 - 12, y1 - 12, 1, Math.PI]].forEach(function (q) { T.push(spiral(q[0], q[1], 8, 1.4, q[2], q[3])); });
    }
    function vine(cx, yb, yt) {
      var d = '', n = 60, amp = 13, waves = 2.5;
      for (var i = 0; i <= n; i++) { var t = i / n, yy = yb - (yb - yt) * t; d += (i ? 'L' : 'M') + f1(cx + amp * Math.sin(t * waves * 2 * Math.PI)) + ' ' + f1(yy); }
      L.push(d);
      for (var k = 0; k < 5; k++) {
        var t2 = (k + 0.5) / 5, yy2 = yb - (yb - yt) * t2, side = k % 2 ? -1 : 1, x = cx + side * amp * 0.9;
        T.push(spiral(x + side * 18, yy2 - 4, 15, 1.6, side, side > 0 ? Math.PI : 0));
        T.push('M' + f1(x) + ' ' + f1(yy2) + 'C' + f1(x + side * 10) + ' ' + f1(yy2 + 12) + ' ' + f1(x + side * 26) + ' ' + f1(yy2 + 14) + ' ' + f1(x + side * 36) + ' ' + f1(yy2 + 6));
        T.push('M' + f1(x - side * 2) + ' ' + f1(yy2 - 2) + 'q' + (-side * 14) + ' -10 ' + (-side * 22) + ' -2q' + (side * 8) + ' 8 ' + (side * 22) + ' 2');
      }
      rosette(cx, yt + 6, 11, 8);
    }
    function scrollPanel(x0, x1, y0, y1) {
      R(x0, x1, y0, y1, true); tint(x0, x1, y0, y1);
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      T.push(spiral(cx - 17, cy, 15, 1.5, 1, Math.PI * 1.5)); T.push(spiral(cx + 17, cy, 15, 1.5, -1, Math.PI * 1.5));
      T.push('M' + (cx - 17) + ' ' + (cy - 15) + 'Q' + cx + ' ' + (cy - 26) + ' ' + (cx + 17) + ' ' + (cy - 15));
      T.push('M' + cx + ' ' + (y1 - 4) + 'V' + (cy + 4)); T.push(petalUp(cx - 6, cx + 6, cy + 2, 14));
    }
    // 1 stepped plinth
    R(6, 194, y - 14, y); y -= 14; R(14, 186, y - 13, y); for (var fx = 20; fx < 180; fx += 10) R(fx, fx + 5, y - 9, y - 4, true); y -= 13; R(22, 178, y - 13, y); y -= 13;
    // 2 upturned lotus petals
    R(26, 174, y - 10, y); y -= 10;
    for (var i = 0; i < 6; i++) T.push(petalUp(36 + i * 22, 58 + i * 22, y, 30));
    for (var i2 = 0; i2 < 7; i2++) { var x0 = 28 + i2 * 20.6; L.push(petalUp(x0, x0 + 20.6, y, 40)); T.push('M' + f1(x0 + 10.3) + ' ' + (y - 4) + 'V' + (y - 30)); }
    y -= 42; R(30, 170, y - 6, y); y -= 6;
    // 3 beads and rope
    beads(34, 166, y - 6, 4); y -= 12; rope(34, 166, y - 10, y); y -= 10;
    // 4 square block with floral roundel
    R(36, 164, y - 130, y); R(44, 156, y - 122, y - 8, true); tint(44, 156, y - 122, y - 8); rosette(c, y - 65, 46, 12); cornerCurls(44, 156, y - 122, y - 8); y -= 130;
    beads(36, 164, y - 6, 4); y -= 12; rope(36, 164, y - 10, y); y -= 10;
    // 5 faceted band with scroll panels
    R(40, 160, y - 170, y); L.push('M56 ' + y + 'V' + (y - 170) + 'M144 ' + y + 'V' + (y - 170));
    for (var zy = y - 6; zy > y - 166; zy -= 14) { T.push('M42 ' + zy + 'L54 ' + (zy - 7) + 'L42 ' + (zy - 14)); T.push('M158 ' + zy + 'L146 ' + (zy - 7) + 'L158 ' + (zy - 14)); }
    scrollPanel(62, 138, y - 82, y - 8); scrollPanel(62, 138, y - 162, y - 88); y -= 170;
    // 6 petal frieze
    R(38, 162, y - 22, y); for (var px = 40; px < 158; px += 12) T.push(petalDown(px, px + 12, y - 20, 14)); y -= 22;
    // 7 square block with vine scroll
    R(36, 164, y - 150, y); R(44, 156, y - 142, y - 8, true); tint(44, 156, y - 142, y - 8); vine(c, y - 12, y - 136); y -= 150;
    beads(36, 164, y - 6, 4); y -= 12; rope(36, 164, y - 10, y); y -= 10;
    // 8 flutes with a lozenge band
    R(46, 154, y - 80, y); for (var fl = 54; fl < 150; fl += 9) T.push('M' + fl + ' ' + (y - 4) + 'V' + (y - 30) + 'M' + fl + ' ' + (y - 50) + 'V' + (y - 76));
    R(46, 154, y - 50, y - 30, true); for (var lz = 48; lz < 150; lz += 12) T.push('M' + lz + ' ' + (y - 40) + 'L' + (lz + 6) + ' ' + (y - 48) + 'L' + (lz + 12) + ' ' + (y - 40) + 'L' + (lz + 6) + ' ' + (y - 32) + 'Z');
    y -= 80;
    // 9 necking with hanging bead garlands
    R(50, 150, y - 6, y); y -= 6;
    R(56, 144, y - 46, y);
    var gy = y - 40, pts = [56, 85, 115, 144];
    for (var gi = 0; gi < 3; gi++) {
      var a0 = pts[gi], a1 = pts[gi + 1];
      for (var t = 0.08; t < 0.95; t += 0.12) { var bx = a0 + (a1 - a0) * t, by = gy + 22 * 4 * t * (1 - t); circ(bx, by, 1.8); }
    }
    [85, 115].forEach(function (px2) { T.push('M' + px2 + ' ' + gy + 'v10'); T.push('M' + (px2 - 3) + ' ' + (gy + 12) + 'q3 12 6 0z'); });
    y -= 46;
    // 10 flared capital with drooping petals
    L.push('M54 ' + y + 'C50 ' + (y - 14) + ' 32 ' + (y - 24) + ' 26 ' + (y - 40) + 'H174C168 ' + (y - 24) + ' 150 ' + (y - 14) + ' 146 ' + y + 'Z');
    for (var dp = 30; dp < 168; dp += 14) T.push(petalDown(dp, dp + 14, y - 38, 18));
    y -= 40;
    // 11 bracket (pushpa potika) with drooping lotus buds
    R(64, 136, y - 44, y);
    L.push('M64 ' + (y - 6) + 'C40 ' + (y - 8) + ' 6 ' + (y - 22) + ' -26 ' + (y - 30) + 'V' + (y - 44) + 'H64');
    L.push('M136 ' + (y - 6) + 'C160 ' + (y - 8) + ' 194 ' + (y - 22) + ' 226 ' + (y - 30) + 'V' + (y - 44) + 'H136');
    T.push(spiral(18, y - 32, 8, 1.5, 1, 0)); T.push(spiral(182, y - 32, 8, 1.5, -1, Math.PI));
    rosette(c, y - 22, 14, 8);
    [-18, 218].forEach(function (bxx) {
      var yy = y - 30;
      L.push('M' + (bxx - 8) + ' ' + yy + 'C' + (bxx - 11) + ' ' + (yy + 16) + ' ' + (bxx - 4) + ' ' + (yy + 28) + ' ' + bxx + ' ' + (yy + 36) + 'C' + (bxx + 4) + ' ' + (yy + 28) + ' ' + (bxx + 11) + ' ' + (yy + 16) + ' ' + (bxx + 8) + ' ' + yy + 'Z');
      T.push('M' + bxx + ' ' + yy + 'V' + (yy + 32) + 'M' + (bxx - 6) + ' ' + (yy + 4) + 'Q' + (bxx - 4) + ' ' + (yy + 20) + ' ' + bxx + ' ' + (yy + 32) + 'M' + (bxx + 6) + ' ' + (yy + 4) + 'Q' + (bxx + 4) + ' ' + (yy + 20) + ' ' + bxx + ' ' + (yy + 32));
    });
    y -= 44;
    // 12 abacus slab with fret frieze and cornice
    R(-38, 238, y - 32, y); R(-32, 232, y - 27, y - 5, true);
    var fd = 'M-28 ' + (y - 9);
    for (var mx = -28; mx < 226; mx += 16) fd += 'V' + (y - 23) + 'H' + (mx + 11) + 'V' + (y - 13) + 'H' + (mx + 5) + 'V' + (y - 18) + 'M' + (mx + 16) + ' ' + (y - 9) + 'H' + mx + 'M' + (mx + 16) + ' ' + (y - 9);
    T.push(fd);
    y -= 32;
    for (var dx = -40; dx < 240; dx += 10) R(dx, dx + 6, y - 6, y, true);
    y -= 6; R(-46, 246, y - 12, y); y -= 12;
    var top = y;
    var lamp = '';
    if (withLamp) {
      // chain from the bracket tip to a three-chain cradle and a five-flame diya
      var lx = 218, ly = top + 94, ch = '';
      for (var k = 0; k < 16; k++) { var cyy = ly + 6 + k * 12; ch += k % 2 ? 'M' + (lx - 3) + ' ' + cyy + 'a3 6 0 1 0 6 0a3 6 0 1 0 -6 0' : 'M' + (lx - 2) + ' ' + (cyy - 1) + 'h4v2h-4z'; }
      var ry = ly + 6 + 16 * 12;
      ch += 'M' + (lx - 5) + ' ' + ry + 'a5 5 0 1 0 10 0a5 5 0 1 0 -10 0';
      ch += 'M' + lx + ' ' + (ry + 5) + 'L' + (lx - 36) + ' ' + (ry + 66) + 'M' + lx + ' ' + (ry + 5) + 'L' + (lx + 36) + ' ' + (ry + 66) + 'M' + lx + ' ' + (ry + 5) + 'V' + (ry + 62);
      var by2 = ry + 66;
      var bowl = 'M' + (lx - 44) + ' ' + by2 + 'H' + (lx + 44) + 'C' + (lx + 40) + ' ' + (by2 + 20) + ' ' + (lx + 18) + ' ' + (by2 + 28) + ' ' + lx + ' ' + (by2 + 28) + 'C' + (lx - 18) + ' ' + (by2 + 28) + ' ' + (lx - 40) + ' ' + (by2 + 20) + ' ' + (lx - 44) + ' ' + by2 + 'Z';
      var bowlT = '';
      for (var pk = -36; pk <= 36; pk += 12) bowlT += petalDown(lx + pk - 6, lx + pk + 6, by2 + 3, 12);
      bowlT += 'M' + (lx - 4) + ' ' + (by2 + 28) + 'q4 18 8 0M' + lx + ' ' + (by2 + 44) + 'a3 3 0 1 0 0.1 0';
      var flames = '';
      [-36, -18, 0, 18, 36].forEach(function (fxx, i) { flames += '<g transform="translate(' + (lx + fxx) + ' ' + (by2 - 1) + ') scale(.62)"><g class="flame f' + (i % 3) + '"><path d="M0 0C-7-6-7-17 0-31C7-17 7-6 0 0Z" fill="url(#g-flame)"/><path d="M0-2C-2.5-5-2.5-10 0-15C2.5-10 2.5-5 0-2Z" fill="#fffef3" opacity=".9"/></g></g>'; });
      lamp = '<circle cx="' + lx + '" cy="' + (by2 - 10) + '" r="70" fill="url(#g-glow)" class="lamp-glow"/>' +
        '<path d="' + ch + '" fill="none" stroke="#b48a3c" stroke-width="1.6"/><path d="' + bowl + '" fill="url(#g-brass)" stroke="#8a5f1f" stroke-width="1"/><path d="' + bowlT + '" fill="none" stroke="#6b4512" stroke-width="1"/>' + flames;
    }
    var vbX = -52, vbW = withLamp ? 330 : 304;
    return '<svg class="gold-pillar" viewBox="' + vbX + ' ' + (top - 4) + ' ' + vbW + ' ' + (904 - top) + '" aria-hidden="true" focusable="false">' +
      '<path d="' + F.join('') + '" fill="#b48a3c" opacity=".07"/>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + L.join('') + '" stroke="#a87b2e" stroke-width="2.2"/><path d="' + T.join('') + '" stroke="#b48a3c" stroke-width="1.25"/>' +
      '<path d="' + L.join('') + '" stroke="#f0d28a" stroke-width=".7" opacity=".55" transform="translate(-.7 -.7)"/></g>' + lamp + '</svg>';
  }

  /* ---------- Garland swag: marigold with jasmine ---------- */
  function garland(seed, w) {
    w = w || 400;
    var r = rng(seed), out = '', N = 400;
    var x0 = 8, x1 = w - 8, y0 = 8, sag = 86;
    function pt(t) { var x = x0 + (x1 - x0) * t; var y = y0 + sag * 4 * t * (1 - t) * (1 - 0.12 * Math.sin(t * Math.PI)); return [x, y]; }
    var prev = pt(0), acc = 0, step = 11.5, idx = 0;
    out += '<path d="M' + x0 + ' ' + y0 + ' Q' + w / 2 + ' ' + (y0 + sag * 2) + ' ' + x1 + ' ' + y0 + '" fill="none" stroke="#7a5a2a" stroke-width="1"/>';
    for (var i = 1; i <= N; i++) {
      var p = pt(i / N); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
      if (acc >= step) {
        acc = 0; idx++;
        if (idx % 6 === 0) {
          out += '<g class="jas"><circle cx="' + f1(p[0] - 3) + '" cy="' + f1(p[1]) + '" r="3.4" fill="#fbf8ef"/><circle cx="' + f1(p[0] + 3) + '" cy="' + f1(p[1] + 1) + '" r="3.4" fill="#f4efe0"/><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1] - 3) + '" r="3" fill="#fffdf6"/></g>';
        } else {
          var c = r() < 0.5 ? '#ef8a1f' : '#f4a627';
          out += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="7" fill="' + c + '"/><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="7" fill="none" stroke="#c45c0e" stroke-width="1.4" stroke-dasharray="1.6 2"/><circle cx="' + f1(p[0] - 1) + '" cy="' + f1(p[1] - 1.5) + '" r="2.2" fill="#ffd27a" opacity=".8"/>';
          if (idx % 9 === 4) out += '<ellipse cx="' + f1(p[0] + 7) + '" cy="' + f1(p[1] + 6) + '" rx="3" ry="7" transform="rotate(-30 ' + f1(p[0] + 7) + ' ' + f1(p[1] + 6) + ')" fill="#3f6b3a"/>';
        }
      }
    }
    // hanging tassels at the ends
    [x0, x1].forEach(function (x) {
      for (var j = 0; j < 4; j++) out += '<circle cx="' + x + '" cy="' + (y0 + 8 + j * 11) + '" r="' + (6 - j * 0.6) + '" fill="' + (j % 2 ? '#f4a627' : '#ef8a1f') + '"/>';
      out += '<circle cx="' + x + '" cy="' + (y0 + 52) + '" r="3" fill="#fbf8ef"/>';
    });
    return '<svg class="garland" viewBox="0 0 ' + w + ' 120" aria-hidden="true" focusable="false"><g class="sway">' + out + '</g></svg>';
  }
  function garlandRow(n, seed) {
    var s = '';
    for (var i = 0; i < n; i++) s += garland(seed + i * 17);
    return '<div class="garlands" aria-hidden="true">' + s + '</div>';
  }

  /* ---------- Temple tank, from above ---------- */
  function tank() {
    var S = 400, N = 9, step = 17, o = '';
    o += '<rect width="400" height="400" fill="#4b443c"/><rect width="400" height="400" fill="url(#p-granite)"/>';
    for (var i = 0; i < N; i++) {
      var a = i * step, b = S - a, a2 = a + step, b2 = S - a2;
      var grp = Math.floor(i / 2) + 1; // rings belong to booking steps 1 to 4 (ring 8 the last)
      var lit = 'r' + Math.min(grp, 4);
      // treads seen from above: four trapezoids, lit from the top left
      o += '<g class="ring ' + lit + '">' +
        '<path d="M' + a + ' ' + a + 'H' + b + 'L' + b2 + ' ' + a2 + 'H' + a2 + 'Z" fill="' + mix('#b9ab95', '#6f665b', i / N) + '"/>' +
        '<path d="M' + a + ' ' + a + 'V' + b + 'L' + a2 + ' ' + b2 + 'V' + a2 + 'Z" fill="' + mix('#a99a84', '#635a50', i / N) + '"/>' +
        '<path d="M' + b + ' ' + a + 'V' + b + 'L' + b2 + ' ' + b2 + 'V' + a2 + 'Z" fill="' + mix('#7d7163', '#463f37', i / N) + '"/>' +
        '<path d="M' + a + ' ' + b + 'H' + b + 'L' + b2 + ' ' + b2 + 'H' + a2 + 'Z" fill="' + mix('#6e6356', '#3c362f', i / N) + '"/>' +
        '<path d="M' + a2 + ' ' + a2 + 'H' + b2 + 'V' + b2 + 'H' + a2 + 'Z" fill="none" stroke="#2a241e" stroke-opacity=".55" stroke-width="1.2"/><path d="M' + (a + 1) + ' ' + (b - 1) + 'V' + (a + 1) + 'H' + (b - 1) + '" fill="none" stroke="#f3e6cc" stroke-opacity=".35" stroke-width="1.2"/>' +
        '<path class="glowring" d="M' + a + ' ' + a + 'H' + b + 'V' + b + 'H' + a + 'Z M' + a2 + ' ' + a2 + 'V' + b2 + 'H' + b2 + 'V' + a2 + 'Z" fill-rule="evenodd" fill="#ffb347"/>' +
        '</g>';
    }
    var w0 = N * step, w1 = S - w0;
    o += '<rect class="water" x="' + w0 + '" y="' + w0 + '" width="' + (w1 - w0) + '" height="' + (w1 - w0) + '" fill="url(#g-water)"/>';
    var rip = '';
    for (var j = 0; j < 7; j++) rip += '<path d="M' + (w0 + 10) + ' ' + (w0 + 18 + j * 34) + ' q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke="#9fd0c8" stroke-width="1.4" opacity=".28"/>';
    o += '<clipPath id="tank-water"><rect x="' + w0 + '" y="' + w0 + '" width="' + (w1 - w0) + '" height="' + (w1 - w0) + '"/></clipPath><g clip-path="url(#tank-water)"><g class="ripples">' + rip + '</g><rect class="water-glow" x="' + w0 + '" y="' + w0 + '" width="' + (w1 - w0) + '" height="' + (w1 - w0) + '" fill="#ffb347"/></g>';
    // four lamps on the corners: one per booking step
    var lamps = [[26, 26], [374, 26], [374, 374], [26, 374]];
    lamps.forEach(function (p, i) {
      o += '<g class="tank-lamp l' + (i + 1) + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="34" fill="url(#g-glow)" class="tl-glow"/><circle r="9" fill="url(#g-brass)"/><circle r="5.5" fill="#6b4316"/><circle r="3.5" class="tl-flame" fill="#ffd36b"/></g>';
    });
    return '<svg class="tank" viewBox="0 0 400 400" role="img" aria-label="A stepped temple tank seen from above: nine granite steps down to green water, with a brass lamp at each corner.">' + o + '</svg>';
  }

  /* ---------- Brass plate tile for a dish ---------- */
  function plate(seed, tone) {
    var k = kolam(3, 3, seed, { s: 22, pCross: 0.4 + (seed % 4) * 0.1 });
    var sc = 74 / k.w;
    return '<svg class="plate" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<circle cx="60" cy="60" r="56" fill="url(#g-brass)"/><circle cx="60" cy="60" r="49" fill="' + (tone || '#7c5220') + '"/><circle cx="60" cy="60" r="47" fill="url(#g-brass-v)" opacity=".55"/>' +
      '<g transform="translate(' + f1(60 - 37) + ' ' + f1(60 - 37) + ') scale(' + f1(sc * 100) / 100 + ')" class="plate-kolam">' + k.dots + k.lines + '</g>' +
      '<path d="M22 40A44 44 0 0 1 60 16" stroke="#fff4d0" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>' +
      '</svg>';
  }

  g.Art = { rng: rng, kolam: kolam, kolamSVG: kolamSVG, primeKolam: primeKolam, drawKolam: drawKolam, defs: defs, lampSVG: lampSVG, lampMarkup: lampMarkup, gopuramScene: gopuramScene, goldPillar: goldPillar, garland: garland, garlandRow: garlandRow, tank: tank, plate: plate, RM: RM };
})(window);
