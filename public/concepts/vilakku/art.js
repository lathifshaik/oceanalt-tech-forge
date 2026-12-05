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
    [540, 588, 1012, 1060].forEach(function (x) { b += '<rect x="' + (x - 7) + '" y="610" width="14" height="286" fill="#5f574e"/><rect x="' + (x + 4) + '" y="610" width="3" height="286" fill="#2b2622"/><rect x="' + (x - 11) + '" y="604" width="22" height="10" fill="#6e655b"/>'; });
    [564, 1036].forEach(function (x) {
      b += '<rect x="' + (x - 14) + '" y="676" width="28" height="150" fill="#1b1714"/><path d="M' + (x - 18) + ' 676 Q' + x + ' 640 ' + (x + 18) + ' 676Z" fill="#5f574e"/><rect x="' + (x - 18) + '" y="826" width="36" height="8" fill="#5f574e"/>';
    });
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
        } else {
          t += '<rect x="' + f1(bx + bw * 0.28) + '" y="' + f1(wallTop + 4) + '" width="' + f1(bw * 0.5) + '" height="' + f1(wh - 8) + '" fill="' + lite + '" opacity=".55"/><rect x="' + f1(bx + bw * 0.78 - 2) + '" y="' + f1(wallTop + 4) + '" width="2" height="' + f1(wh - 8) + '" fill="' + shade + '"/>';
        }
      }
      t += '<rect x="' + x0 + '" y="' + f1(yb - 5) + '" width="' + w + '" height="5" fill="' + shade + '"/><rect x="' + x0 + '" y="' + f1(yb - 7) + '" width="' + w + '" height="2" fill="' + lite + '"/><rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="url(#p-granite)" opacity=".55"/>';
      t += '<rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="url(#g-side)"/><rect x="' + x0 + '" y="' + f1(wallTop) + '" width="' + w + '" height="' + f1(yb - wallTop) + '" fill="#ffb35a" opacity="' + Math.max(0, 0.14 - k * 0.022).toFixed(3) + '"/>';
      // cornice (kapota) with kudu arches
      var cy = wallTop - 9;
      t += '<rect x="' + (x0 - 10) + '" y="' + f1(cy) + '" width="' + (w + 20) + '" height="9" fill="' + lite + '"/><rect x="' + (x0 - 6) + '" y="' + f1(cy + 9) + '" width="' + (w + 12) + '" height="4" fill="' + deep + '" opacity=".45"/>';
      for (var kx = x0 + 6; kx < x0 + w - 6; kx += 22) t += '<path d="M' + f1(kx) + ' ' + f1(cy + 8) + 'a5 5 0 1 1 10 0" fill="none" stroke="' + shade + '" stroke-width="1.4"/>';
      // parapet (hara) of miniature pavilions
      var py = cy, ph = h * 0.26, pw = w - 8, px = x0 + 4;
      var units = Math.max(5, Math.round(pw / 40)); if (units % 2 === 0) units++;
      var uw = pw / units;
      for (var u2 = 0; u2 < units; u2++) {
        var ux = px + u2 * uw, end = u2 === 0 || u2 === units - 1;
        if (end) { // kuta: square pavilion with domed cap
          t += '<rect x="' + f1(ux + 2) + '" y="' + f1(py - ph * 0.62) + '" width="' + f1(uw * 0.7) + '" height="' + f1(ph * 0.62) + '" fill="' + face + '"/><path d="M' + f1(ux) + ' ' + f1(py - ph * 0.6) + 'Q' + f1(ux + 2 + uw * 0.35) + ' ' + f1(py - ph * 1.35) + ' ' + f1(ux + 4 + uw * 0.7) + ' ' + f1(py - ph * 0.6) + 'Z" fill="' + lite + '"/><rect x="' + f1(ux + uw * 0.35) + '" y="' + f1(py - ph * 1.45) + '" width="3" height="' + f1(ph * 0.22) + '" fill="' + shade + '"/>';
        } else if (u2 % 2 === 0) { // shala: oblong with barrel roof
          t += '<rect x="' + f1(ux + 3) + '" y="' + f1(py - ph * 0.6) + '" width="' + f1(uw - 6) + '" height="' + f1(ph * 0.6) + '" fill="' + face + '"/><path d="M' + f1(ux + 1) + ' ' + f1(py - ph * 0.58) + 'C' + f1(ux + 1) + ' ' + f1(py - ph * 1.2) + ' ' + f1(ux + uw - 1) + ' ' + f1(py - ph * 1.2) + ' ' + f1(ux + uw - 1) + ' ' + f1(py - ph * 0.58) + 'Z" fill="' + lite + '"/><path d="M' + f1(ux + uw / 2 - 4) + ' ' + f1(py - ph * 0.62) + 'a4 4 0 1 1 8 0" fill="' + shade + '"/>';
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
    c += '<path d="M' + (cx - cw) + ' ' + vb + 'C' + (cx - cw) + ' ' + (vb - 54) + ' ' + (cx - cw + 34) + ' ' + (vb - 62) + ' ' + (cx - 70) + ' ' + (vb - 62) + 'H' + (cx + 70) + 'C' + (cx + cw - 34) + ' ' + (vb - 62) + ' ' + (cx + cw) + ' ' + (vb - 54) + ' ' + (cx + cw) + ' ' + vb + 'Z" fill="#b3aa9b"/>';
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
    o.push('<g class="door-lamp" transform="translate(566 790) scale(.62)">' + lampMarkup() + '</g>');
    o.push('<g class="door-lamp" transform="translate(960 790) scale(.62)">' + lampMarkup() + '</g>');
    return '<svg class="gopuram" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A drawn temple gateway tower: seven carved tiers narrowing to a vaulted crown with brass finials, red and white striped walls either side, and an open doorway lit from inside by brass lamps.">' + o.join('') + '</svg>';
  }

  /* ---------- Pillars (data URIs used as CSS backgrounds) ---------- */
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function pillarParts() {
    var face = '#5a5249', hi = '#7a7067', lo = '#2a2521', mid = '#463f38';
    // shaft unit: cube block with lotus medallion, then octagonal band with bead row
    var petals = '';
    for (var i = 0; i < 8; i++) petals += '<ellipse cx="60" cy="38" rx="6" ry="15" transform="rotate(' + (i * 45) + ' 60 55)" fill="' + hi + '" stroke="' + lo + '" stroke-width="1"/>';
    var shaft = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="240" viewBox="0 0 120 240">' +
      '<rect width="120" height="240" fill="' + face + '"/>' +
      '<rect x="6" y="8" width="108" height="94" fill="' + mid + '"/><rect x="10" y="12" width="100" height="86" fill="' + face + '"/>' + petals + '<circle cx="60" cy="55" r="9" fill="' + mid + '" stroke="' + lo + '"/>' +
      '<rect y="104" width="120" height="6" fill="' + lo + '"/>' +
      '<path d="M0 110H120V214H0Z" fill="' + mid + '"/><path d="M0 110L22 116V208L0 214Z" fill="' + lo + '" opacity=".8"/><path d="M120 110L98 116V208L120 214Z" fill="#1c1916" opacity=".9"/><rect x="22" y="116" width="76" height="92" fill="' + face + '"/>' +
      '<rect x="22" y="150" width="76" height="3" fill="' + lo + '"/><rect x="22" y="171" width="76" height="3" fill="' + lo + '"/>' +
      [30, 42, 54, 66, 78, 90].map(function (x) { return '<circle cx="' + x + '" cy="162" r="3.2" fill="' + hi + '"/>'; }).join('') +
      '<rect y="214" width="120" height="6" fill="' + lo + '"/><rect y="220" width="120" height="20" fill="' + face + '"/>' +
      '<rect x="0" y="0" width="8" height="240" fill="#fff3d6" opacity=".08"/><rect x="112" y="0" width="8" height="240" fill="#000" opacity=".3"/>' +
      '</svg>';
    // capital: abacus + bracket arms with hanging lotus-bud pendants (pumunai)
    var cap = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150">' +
      '<rect x="0" y="0" width="300" height="22" fill="' + mid + '"/><rect x="0" y="22" width="300" height="6" fill="' + lo + '"/>' +
      '<path d="M90 28H210V70H90Z" fill="' + face + '"/>' +
      '<path d="M18 28H90V56C70 56 52 58 40 66C30 72 24 70 18 62Z" fill="' + face + '"/><path d="M282 28H210V56C230 56 248 58 260 66C270 72 276 70 282 62Z" fill="' + face + '"/>' +
      '<path d="M18 28H90V36H18Z M210 28H282V36H210Z" fill="' + hi + '"/>' +
      '<path d="M30 62C30 74 22 80 22 90C22 100 30 106 30 106C30 106 38 100 38 90C38 80 30 74 30 62Z" fill="' + hi + '" stroke="' + lo + '" stroke-width="1.5"/>' +
      '<path d="M270 62C270 74 262 80 262 90C262 100 270 106 270 106C270 106 278 100 278 90C278 80 270 74 270 62Z" fill="' + hi + '" stroke="' + lo + '" stroke-width="1.5"/>' +
      '<path d="M90 70H210L200 90H100Z" fill="' + mid + '"/><rect x="90" y="90" width="120" height="60" fill="' + face + '"/><rect x="90" y="104" width="120" height="4" fill="' + lo + '"/>' +
      '<rect x="90" y="28" width="10" height="122" fill="#fff3d6" opacity=".07"/><rect x="200" y="28" width="10" height="122" fill="#000" opacity=".3"/>' +
      '</svg>';
    var base = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90">' +
      '<rect x="20" y="0" width="120" height="30" fill="' + face + '"/><rect x="14" y="30" width="132" height="8" fill="' + hi + '"/><rect x="10" y="38" width="140" height="18" fill="' + mid + '"/><path d="M10 56H150L156 70H4Z" fill="' + face + '"/><rect x="0" y="70" width="160" height="20" fill="' + mid + '"/><rect x="140" y="0" width="20" height="90" fill="#000" opacity=".18"/>' +
      '</svg>';
    var beam = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">' +
      '<rect width="120" height="44" fill="' + mid + '"/><rect width="120" height="7" fill="' + hi + '"/><rect y="7" width="120" height="3" fill="' + lo + '"/>' +
      '<circle cx="30" cy="22" r="7" fill="' + face + '" stroke="' + lo + '"/><circle cx="90" cy="22" r="7" fill="' + face + '" stroke="' + lo + '"/><circle cx="30" cy="22" r="2.5" fill="' + lo + '"/><circle cx="90" cy="22" r="2.5" fill="' + lo + '"/>' +
      '<rect x="56" y="14" width="8" height="16" fill="' + face + '"/>' +
      '<rect y="33" width="120" height="3" fill="' + lo + '"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (i * 12 + 2) + '" y="36" width="8" height="8" fill="' + face + '"/>'; }).join('') +
      '</svg>';
    // a far colonnade, for the corridor background
    var far = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="600" viewBox="0 0 240 600">' +
      '<rect x="96" y="40" width="48" height="560" fill="#2c2723" opacity=".55"/><rect x="78" y="40" width="84" height="16" fill="#2c2723" opacity=".55"/><rect x="88" y="120" width="64" height="40" fill="#2c2723" opacity=".5"/><rect x="88" y="360" width="64" height="40" fill="#2c2723" opacity=".5"/>' +
      '</svg>';
    return { shaft: uri(shaft), cap: uri(cap), base: uri(base), beam: uri(beam), far: uri(far) };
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

  g.Art = { rng: rng, kolam: kolam, kolamSVG: kolamSVG, primeKolam: primeKolam, drawKolam: drawKolam, defs: defs, lampSVG: lampSVG, lampMarkup: lampMarkup, gopuramScene: gopuramScene, pillarParts: pillarParts, garland: garland, garlandRow: garlandRow, tank: tank, plate: plate, RM: RM };
})(window);
