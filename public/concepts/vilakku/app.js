/* Vilakku customer app. Sample design by Oceanalt. Demo only: no real booking, order or payment is made. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = V.esc, RM = Art.RM;
  var MOBILE = /^(?:\+?61|0)4\d{8}$/, EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var DEMO = 'Demo only: no real booking, order or payment was made.';
  function cleanMobile(v) { return String(v || '').replace(/[\s()-]/g, ''); }
  function nowISO() { return new Date().toISOString(); }
  function sydClock(ms) { try { return new Date(ms).toLocaleTimeString('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit' }).replace(':', '.').replace(/\s?([ap])\.?m\.?/i, ' $1m'); } catch (e) { return ''; } }
  function uid() { return Math.random().toString(36).slice(2, 7); }
  function acct(s) { s = s || V.load(); return s.user && s.accounts[s.user] ? s.accounts[s.user] : null; }
  function download(name, text, type) {
    try {
      var b = new Blob([text], { type: type }), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) {}
  }
  V.publishMenu();

  /* ============ ART ============ */
  document.body.insertAdjacentHTML('afterbegin', Art.defs());
  $('#gopuram-slot').outerHTML = Art.gopuramScene();
  $('#brand-lamp').outerHTML = Art.lampSVG('', '');
  $('#garland-1').outerHTML = Art.garlandRow(3, 5);
  $('#garland-2').outerHTML = Art.garlandRow(3, 41);
  $('#tank-slot').outerHTML = Art.tank();
  $('#foot-kolam').outerHTML = Art.kolamSVG(17, 3, 77, 'foot-kolam', { s: 28 });
  $('#foot-lamp').outerHTML = Art.lampSVG('', '');
  $('#divider-1').innerHTML = Art.kolamSVG(13, 1, 9, 'divider', { s: 30 });
  var lr = ''; for (var i = 0; i < 9; i++) lr += Art.lampSVG('hall-lamp', ''); $('#lamp-row').innerHTML = lr;
  var rs = document.documentElement.style;
  // gold line-art pillars with chain lamps on the lime plaster hall; a cropped capital and lamp on smaller screens
  var gp = Art.goldPillar(true);
  $('#fn-pillars').innerHTML = '<div class="gp gp-l">' + gp + '</div><div class="gp gp-r">' + gp + '</div><div class="gp-orn">' + gp.replace(/viewBox="[^"]+"/, 'viewBox="-52 -6 330 470"') + '</div>';

  // threshold kolam draws on load; others when they come into view
  var floorK = $('.kolam-floor');
  Art.primeKolam(floorK); setTimeout(function () { Art.drawKolam(floorK, 3800, 0); }, 500);
  $$('.foot-kolam, .divider').forEach(function (k) { Art.primeKolam(k); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (e.target.id === 'coffee-art') e.target.classList.add('go'); else Art.drawKolam(e.target, 3000, 0);
      });
    }, { threshold: 0.3 });
    $$('.foot-kolam, .divider, #coffee-art').forEach(function (k) { io.observe(k); });
  } else { $$('.foot-kolam, .divider').forEach(function (k) { Art.drawKolam(k); }); }

  /* ============ GATEWAY WALK-THROUGH ============ */
  var gate = $('#top'), stage = $('#gate-stage'), gop = $('.gopuram'), gtext = $('#gate-text'), gfade = $('#gate-fade'), ghint = $('#gate-hint');
  var origin = { x: 0, y: 0 }, smax = 6, ticking = false;
  function layoutGate() {
    gop.style.transform = ''; gtext.style.transform = '';
    var sr0 = stage.getBoundingClientRect(), A = sr0.width / Math.max(1, sr0.height), VH = 975, VW = VH * A;
    if (VW < 470) { VW = 470; VH = VW / A; }
    gop.setAttribute('viewBox', (800 - VW / 2).toFixed(1) + ' ' + (1005 - VH).toFixed(1) + ' ' + VW.toFixed(1) + ' ' + VH.toFixed(1));
    var sr = stage.getBoundingClientRect(), dr = $('#door').getBoundingClientRect();
    gtext.style.setProperty('--dw', dr.width + 'px');
    origin.x = dr.left - sr.left + dr.width / 2; origin.y = dr.top - sr.top + dr.height * 0.55;
    gop.style.transformOrigin = origin.x + 'px ' + origin.y + 'px';
    smax = Math.max(sr.width / dr.width, sr.height / dr.height) * 1.5;
    gtext.style.left = (dr.left - sr.left) + 'px'; gtext.style.top = (dr.top - sr.top) + 'px';
    gtext.style.width = dr.width + 'px'; gtext.style.height = dr.height + 'px';
    gtext.style.transformOrigin = (dr.width / 2) + 'px ' + (dr.height * 0.55) + 'px';
    walk();
  }
  function walk() {
    ticking = false;
    if (RM) return;
    var total = gate.offsetHeight - stage.offsetHeight;
    var p = Math.min(1, Math.max(0, -gate.getBoundingClientRect().top / (total || 1)));
    var e = p * p * (3 - 2 * p), s = 1 + (smax - 1) * Math.pow(e, 2.1);
    gop.style.transform = 'scale(' + s.toFixed(4) + ')';
    gtext.style.transform = 'scale(' + s.toFixed(4) + ')';
    gtext.style.opacity = Math.max(0, 1 - p * 3.2).toFixed(3);
    gtext.style.visibility = p > 0.33 ? 'hidden' : '';
    gfade.style.opacity = Math.min(1, Math.max(0, (p - 0.55) / 0.4)).toFixed(3);
    ghint.style.opacity = Math.max(0, 1 - p * 6).toFixed(3);
    // corridor parallax: far pillars drift slower than the page
    var cr = $('#aisle').getBoundingClientRect();
    rs.setProperty('--par', (cr.top * 0.06).toFixed(1) + 'px');
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(walk); } }, { passive: true });
  window.addEventListener('resize', function () { layoutGate(); });
  layoutGate();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutGate);

  /* phone menu */
  var mt = $('#menu-toggle'), pn = $('#phone-nav');
  function closeNav() { pn.hidden = true; mt.setAttribute('aria-expanded', 'false'); }
  mt.addEventListener('click', function () { var o = pn.hidden; pn.hidden = !o; mt.setAttribute('aria-expanded', String(o)); if (o) $('a', pn).focus(); });
  pn.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pn.hidden) { closeNav(); mt.focus(); } });

  /* ============ MENU CORRIDOR ============ */
  var filt = { cat: 'all', diet: [], q: '', fav: false };
  var TONES = { tiffin: '#7c5220', leaf: '#2f5b37', curries: '#7a2418', rice: '#6b4a1e', sweets: '#8a4a12', drinks: '#3a2f27' };
  var plateCache = {};
  function plateFor(d) { return plateCache[d.id] || (plateCache[d.id] = Art.plate(V.hash(d.id) % 9973, TONES[d.cat])); }
  var heartSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  $('#cat-chips').innerHTML = '<button class="fchip" data-cat="all" aria-pressed="true">All</button>' + V.CATS.map(function (c) { return '<button class="fchip" data-cat="' + c.id + '" aria-pressed="false">' + c.name + '</button>'; }).join('');
  $('#diet-chips').innerHTML = [['V', 'Vegetarian'], ['VG', 'Vegan'], ['GF', 'Gluten free'], ['NF', 'Nut free'], ['FAV', 'Favourites']].map(function (d) { return '<button class="fchip" data-diet="' + d[0] + '" aria-pressed="false">' + d[1] + '</button>'; }).join('');
  function cartQty(id, s) { var l = (s || V.load()).cart.filter(function (x) { return x.id === id; })[0]; return l ? l.qty : 0; }
  function match(d, s) {
    if (filt.q) { var q = filt.q.toLowerCase(); if ((d.name + ' ' + d.desc).toLowerCase().indexOf(q) < 0) return false; }
    for (var i = 0; i < filt.diet.length; i++) {
      var f = filt.diet[i];
      if (f === 'NF') { if (d.diet.indexOf('N') > -1) return false; }
      else if (f === 'FAV') { if (s.favs.indexOf(d.id) < 0) return false; }
      else if (f === 'V') { if (d.diet.indexOf('V') < 0 && d.diet.indexOf('VG') < 0) return false; }
      else if (d.diet.indexOf(f) < 0) return false;
    }
    return true;
  }
  function act(d, qty) {
    if (d.dineIn) return '<span class="tag">Dine in, weekend lunch</span>';
    if (d.soldOut) return '<span class="tag sold">Sold out today</span>';
    if (qty) return '<span class="stepper"><button type="button" data-dec="' + d.id + '" aria-label="Remove one ' + esc(d.name) + '">&minus;</button><output aria-live="polite" aria-label="' + esc(d.name) + ' in your order">' + qty + '</output><button type="button" data-inc="' + d.id + '" aria-label="Add one more ' + esc(d.name) + '">+</button></span>';
    return '<button class="btn btn-brass btn-sm" type="button" data-add="' + d.id + '">Add<span class="sr"> ' + esc(d.name) + '</span></button>';
  }
  function card(d, s) {
    var marks = d.diet.map(function (m) { return '<abbr title="' + V.DIET[m] + '">' + m + '</abbr>'; }).join('');
    var sp = d.spice ? '<span class="spice" role="img" aria-label="Spice ' + d.spice + ' of 3">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= d.spice ? 'on' : '') + '"></i>'; }).join('') + '</span>' : '';
    var fav = s.favs.indexOf(d.id) > -1;
    return '<article class="tab' + (d.soldOut ? ' is-sold' : '') + '" data-id="' + d.id + '">' + plateFor(d) +
      '<div><h4>' + esc(d.name) + '</h4><p class="desc">' + esc(d.desc) + '</p><p class="meta">' + marks + sp + '</p></div>' +
      '<div class="tab-foot"><span class="price">' + V.price(d.price) + '</span><span class="act">' + act(d, cartQty(d.id, s)) + '</span></div>' +
      '<button class="heart" type="button" data-fav="' + d.id + '" aria-pressed="' + fav + '" aria-label="Save ' + esc(d.name) + ' to favourites">' + heartSVG + '</button></article>';
  }
  function feature(cat) {
    if (cat === 'tiffin') return '<div class="bay-feature"><figure class="niche-photo"><img src="dosa.webp" alt="A crisp masala dosa on a steel plate, with sambar and chutneys." width="1280" height="720" loading="lazy"><figcaption>Masala dosa, off the tawa.</figcaption></figure><div><p>The batter is rice and urad dal, soaked, ground and left to ferment overnight. That gives the dosa its sour edge and the crisp, lacy shell.</p><p>Tiffin is served all night, not just in the morning.</p></div></div>';
    if (cat === 'leaf') return '<div class="bay-feature"><figure class="niche-photo"><img src="leaf.webp" alt="A banana-leaf lunch from above: rice in the centre with small heaps of curries, poriyal, pickle and appalam around it." width="1280" height="720" loading="lazy"><figcaption>Weekend banana-leaf lunch.</figcaption></figure><div><p>Saturday and Sunday, 12 to 3. One set meal served on a banana leaf, with refills of rice, sambar and rasam. Eat with your right hand if you like. Cutlery is always on the table.</p><p><button class="btn btn-red btn-sm" type="button" data-leaf>Book weekend lunch</button></p></div></div>';
    return '';
  }
  function renderBays() {
    var s = V.load(), html = '', any = false;
    V.CATS.forEach(function (c) {
      if (filt.cat !== 'all' && filt.cat !== c.id) return;
      var items = V.MENU.map(function (d) { return V.dish(d.id, s); }).filter(function (d) { return d.cat === c.id && match(d, s); });
      if (!items.length) return; any = true;
      html += '<section class="bay" id="bay-' + c.id + '" aria-labelledby="bh-' + c.id + '"><div class="bay-body"><div class="bay-title"><h3 id="bh-' + c.id + '">' + c.name + '</h3><p>' + c.note + '</p></div>' + (filt.q || filt.diet.length ? '' : feature(c.id)) +
        '<div class="dishes">' + items.map(function (d) { return card(d, s); }).join('') + '</div></div></section>';
    });
    $('#bays').innerHTML = html; $('#menu-empty').hidden = any;
    layColonnade();
  }
  // photoreal pillars down both sides of the corridor: near ones lit, far ones smaller and darker
  var colH = 0;
  function layColonnade() {
    var aisle = $('#aisle'); if (!aisle) return;
    var H = aisle.offsetHeight, pw = parseFloat(getComputedStyle(aisle).getPropertyValue('--pw')) || 150;
    if (Math.abs(H - colH) < 4 && aisle.dataset.pw === String(pw)) return;
    colH = H; aisle.dataset.pw = pw;
    var ph = pw * 1400 / 602, step = ph + pw * 0.9, n = Math.max(1, Math.ceil(H / step)), h = '';
    for (var i = 0; i < n; i++) {
      var top = 30 + i * step;
      h += '<div class="pil far" style="top:' + Math.round(top + step / 2 - ph * 0.3) + 'px"><img src="pillar.webp" alt="" loading="lazy" decoding="async"></div>';
      if (top + ph * 0.6 < H) h += '<div class="pil near" style="top:' + Math.round(top) + 'px"><img src="pillar.webp" alt="" loading="lazy" decoding="async"></div>';
    }
    $$('.colonnade', aisle).forEach(function (c) { c.innerHTML = h; });
  }
  window.addEventListener('resize', function () { layColonnade(); });
  function refreshCard(id) {
    var el = $('.tab[data-id="' + id + '"]'); if (!el) return;
    var d = V.dish(id), s = V.load();
    $('.act', el).innerHTML = act(d, cartQty(id, s));
  }
  $('#cat-chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    filt.cat = b.dataset.cat; $$('[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    renderBays(); var m = $('#bays'); if (m.getBoundingClientRect().top < 0) m.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  $('#diet-chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-diet]'); if (!b) return;
    var k = b.dataset.diet, i = filt.diet.indexOf(k);
    if (i > -1) filt.diet.splice(i, 1); else filt.diet.push(k);
    b.setAttribute('aria-pressed', String(i < 0)); renderBays();
  });
  var qt; $('#q').addEventListener('input', function (e) { clearTimeout(qt); qt = setTimeout(function () { filt.q = e.target.value.trim(); renderBays(); }, 150); });
  $('#bays').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.add) { setQty(t.dataset.add, 1); var inc = $('.tab[data-id="' + t.dataset.add + '"] [data-inc]'); if (inc) inc.focus(); }
    else if (t.dataset.inc) setQty(t.dataset.inc, cartQty(t.dataset.inc) + 1);
    else if (t.dataset.dec) { var id = t.dataset.dec, q = cartQty(id) - 1; setQty(id, q); if (q <= 0) { var add = $('.tab[data-id="' + id + '"] [data-add]'); if (add) add.focus(); } }
    else if (t.dataset.fav) {
      var on;
      V.update(function (s) { var i = s.favs.indexOf(t.dataset.fav); if (i > -1) s.favs.splice(i, 1); else s.favs.push(t.dataset.fav); on = i < 0; });
      t.setAttribute('aria-pressed', String(on));
    } else if (t.hasAttribute('data-leaf')) bookLeaf();
  });

  /* ============ CART ============ */
  function setQty(id, q) {
    var d = V.dish(id); if (!d || d.dineIn || (d.soldOut && q > cartQty(id))) return;
    V.update(function (s) {
      var l = s.cart.filter(function (x) { return x.id === id; })[0];
      if (q <= 0) s.cart = s.cart.filter(function (x) { return x.id !== id; });
      else if (l) l.qty = Math.min(20, q); else s.cart.push({ id: id, qty: q, notes: '' });
    });
    refreshCard(id); afterCart();
  }
  function cartLines(s) {
    return s.cart.map(function (l) { var d = V.dish(l.id, s); return d ? { id: l.id, d: d, qty: l.qty, notes: l.notes || '' } : null; }).filter(Boolean);
  }
  function afterCart() {
    var s = V.load(), n = s.cart.reduce(function (a, l) { return a + l.qty; }, 0);
    $('#cart-n').textContent = n;
    $('#cart-btn').setAttribute('aria-label', 'Your order, ' + n + ' item' + (n === 1 ? '' : 's'));
    var lamps = $$('#lamp-row .lamp-svg'), visible = lamps.filter(function (l) { return l.offsetParent !== null; }).length || lamps.length;
    lamps.forEach(function (l, i) { l.classList.toggle('lit', i < n); });
    $('#order').style.setProperty('--heat', Math.min(1, n / visible).toFixed(2));
    if (ov === 'cart') renderOrder();
  }

  /* ============ ORDER PANEL (the niche) ============ */
  var ov = 'cart', od = { type: 'pickup', street: '', suburb: '', postcode: '', when: 'asap', at: '', name: '', mobile: '', email: '', promo: '', promoOk: false, promoMsg: '', tip: 0, errors: {} }, lastOrder = null;
  var panel = $('#order-panel');
  function fees(s) {
    var lines = cartLines(s), sub = lines.reduce(function (a, l) { return a + l.d.price * l.qty; }, 0);
    var disc = od.promoOk ? Math.round(sub * 10) / 100 : 0, fee = od.type === 'delivery' ? 7.5 : 0, tip = od.type === 'delivery' ? od.tip : 0;
    var total = Math.round((sub - disc + fee + tip) * 100) / 100;
    return { lines: lines, sub: sub, disc: disc, fee: fee, tip: tip, total: total, gst: Math.round(total / 11 * 100) / 100 };
  }
  function totalsHTML(f) {
    return '<div class="totals"><div><span>Subtotal</span><span>' + V.money(f.sub) + '</span></div>' +
      (f.disc ? '<div><span>FIRSTLAMP, 10% off</span><span>&minus;' + V.money(f.disc) + '</span></div>' : '') +
      (od.type === 'delivery' ? '<div><span>Delivery</span><span>' + V.money(f.fee) + '</span></div>' : '') +
      (f.tip ? '<div><span>Tip for the driver</span><span>' + V.money(f.tip) + '</span></div>' : '') +
      '<div class="grand"><span>Total</span><span>' + V.money(f.total) + '</span></div><div class="gst"><span>Includes GST of</span><span>' + V.money(f.gst) + '</span></div></div>';
  }
  function orderTimes() {
    var now = V.sydNow(), out = [], t = new Date(now.getTime() + 30 * 60000);
    t.setMinutes(Math.ceil(t.getMinutes() / 15) * 15, 0, 0);
    for (var i = 0; i < 4 * 24 * 4 && out.length < 14; i++) {
      if (V.isOpenAt(t)) {
        var k = V.dayKey(t), today = k === V.dayKey(now);
        out.push({ v: k + 'T' + V.pad(t.getHours()) + ':' + V.pad(t.getMinutes()), l: (today ? 'Today' : V.fmtDay(k)) + ', ' + V.fmtTime(t.getHours() * 60 + t.getMinutes()) });
      }
      t = new Date(t.getTime() + 15 * 60000);
    }
    return out;
  }
  function prefillContact() {
    var s = V.load(), a = acct(s);
    if (a) { if (!od.name) od.name = a.name || ''; if (!od.mobile) od.mobile = a.mobile || ''; if (!od.email) od.email = s.user; }
  }
  function fieldHTML(id, label, val, opts) {
    opts = opts || {};
    var err = od.errors[id] || '';
    return '<div class="field"><label for="co-' + id + '">' + label + '</label><input id="co-' + id + '" name="' + id + '" type="' + (opts.type || 'text') + '" value="' + esc(val) + '"' + (opts.ac ? ' autocomplete="' + opts.ac + '"' : '') + (opts.im ? ' inputmode="' + opts.im + '"' : '') + ' aria-describedby="co-' + id + '-e' + (opts.hint ? ' co-' + id + '-h' : '') + '"' + (err ? ' aria-invalid="true"' : '') + '>' + (opts.hint ? '<span class="hint" id="co-' + id + '-h">' + opts.hint + '</span>' : '') + '<span class="err" id="co-' + id + '-e">' + esc(err) + '</span></div>';
  }
  function renderOrder(focus) {
    var s = V.load(), f = fees(s), h = '';
    if (ov === 'cart') {
      if (!f.lines.length) {
        h = '<h3>Your order</h3><p>Nothing here yet. Add dishes from the menu and each one lights a lamp.</p><div class="actions"><a class="btn btn-ink" href="#menu">Go to the menu</a>' + (s.mine.orders.length ? '<a class="btn btn-ghost" href="#/orders">Past orders</a>' : '') + '</div>';
      } else {
        var sold = f.lines.filter(function (l) { return l.d.soldOut; });
        h = '<div class="panel-head"><h3 style="margin:0">Your order</h3><span class="note">' + f.lines.reduce(function (a, l) { return a + l.qty; }, 0) + ' items</span></div><ul class="lines">' +
          f.lines.map(function (l) {
            return '<li class="line"><div><div class="nm">' + esc(l.d.name) + '</div><div class="sub">' + V.money(l.d.price) + ' each, ' + V.money(l.d.price * l.qty) + (l.d.soldOut ? ' <b style="color:var(--err)">Sold out. Remove it to check out.</b>' : '') + '</div></div>' +
              '<span class="stepper"><button type="button" data-cdec="' + l.id + '" aria-label="Remove one ' + esc(l.d.name) + '">&minus;</button><output>' + l.qty + '</output><button type="button" data-cinc="' + l.id + '" aria-label="Add one more ' + esc(l.d.name) + '"' + (l.d.soldOut ? ' disabled' : '') + '>+</button></span>' +
              '<details' + (l.notes ? ' open' : '') + '><summary>' + (l.notes ? 'Note for the kitchen' : 'Add a note') + '</summary><label class="sr" for="note-' + l.id + '">Note for ' + esc(l.d.name) + '</label><textarea id="note-' + l.id + '" data-note="' + l.id + '" maxlength="140" placeholder="For example: less chilli, no onion">' + esc(l.notes) + '</textarea></details></li>';
          }).join('') + '</ul>' + totalsHTML(f) +
          '<div class="actions"><button class="btn btn-red" type="button" data-go="details"' + (sold.length ? ' disabled' : '') + '>Checkout</button><button class="linkbtn" type="button" data-clear>Clear order</button></div>';
      }
    } else if (ov === 'details') {
      prefillContact();
      var open = V.isOpenAt(V.sydNow()), times = orderTimes(), a = acct(s);
      if (!open && od.when === 'asap') od.when = 'later';
      if (od.when === 'later' && !od.at && times[0]) od.at = times[0].v;
      h = '<div class="panel-head"><h3 style="margin:0" tabindex="-1" id="co-h">Pick-up or delivery</h3><button class="linkbtn" type="button" data-go="cart">Back to order</button></div><form id="co-form" novalidate>' +
        '<fieldset><legend class="legend-l">How would you like it?</legend><div class="choices">' +
        '<label class="choice"><input type="radio" name="type" value="pickup"' + (od.type === 'pickup' ? ' checked' : '') + '><span>Pick-up<small>From the counter, 9 Marigold Lane</small></span></label>' +
        '<label class="choice"><input type="radio" name="type" value="delivery"' + (od.type === 'delivery' ? ' checked' : '') + '><span>Delivery<small>A$7.50, minimum A$35, nearby suburbs</small></span></label></div></fieldset>';
      if (od.type === 'delivery') {
        if (a && a.addresses && a.addresses.length) h += '<div class="field"><label for="co-saved">Saved addresses</label><select id="co-saved"><option value="">Choose a saved address</option>' + a.addresses.map(function (x, i) { return '<option value="' + i + '">' + esc(x.street + ', ' + x.suburb + ' ' + x.postcode) + '</option>'; }).join('') + '</select></div>';
        h += fieldHTML('street', 'Street address', od.street, { ac: 'street-address' }) + '<div class="row2">' + fieldHTML('suburb', 'Suburb', od.suburb, { ac: 'address-level2' }) + fieldHTML('postcode', 'Postcode', od.postcode, { ac: 'postal-code', im: 'numeric', hint: 'We deliver to ' + Object.keys(V.DELIVERY).join(', ') + '.' }) + '</div>';
      }
      h += '<fieldset><legend class="legend-l">When</legend><div class="choices">' +
        '<label class="choice"><input type="radio" name="when" value="asap"' + (od.when === 'asap' ? ' checked' : '') + (open ? '' : ' disabled') + '><span>As soon as possible<small>' + (open ? (od.type === 'delivery' ? 'About 45 minutes' : 'About 25 minutes') : 'We are closed right now') + '</small></span></label>' +
        '<label class="choice"><input type="radio" name="when" value="later"' + (od.when === 'later' ? ' checked' : '') + '><span>Choose a time<small>' + (open ? 'Later today or another day' : 'From when we next open') + '</small></span></label></div></fieldset>';
      if (od.when === 'later') h += '<div class="field"><label for="co-at">Time</label><select id="co-at" name="at">' + times.map(function (t) { return '<option value="' + t.v + '"' + (t.v === od.at ? ' selected' : '') + '>' + t.l + '</option>'; }).join('') + '</select></div>';
      h += '<h4 style="font-size:1.2rem;margin:6px 0 10px">Your details</h4>' + fieldHTML('name', 'Name', od.name, { ac: 'name' }) + '<div class="row2">' + fieldHTML('mobile', 'Mobile', od.mobile, { type: 'tel', ac: 'tel', im: 'tel', hint: 'We text you when it is ready.' }) + fieldHTML('email', 'Email', od.email, { type: 'email', ac: 'email', hint: 'For the receipt.' }) + '</div>';
      if (od.type === 'delivery') h += '<fieldset><legend class="legend-l">Tip for the driver</legend><div class="choices">' + [0, 3, 5, 8].map(function (t) { return '<label class="choice"><input type="radio" name="tip" value="' + t + '"' + (od.tip === t ? ' checked' : '') + '><span>' + (t ? 'A$' + t : 'No tip') + '</span></label>'; }).join('') + '</div></fieldset>';
      h += '<div class="field"><label for="co-promo">Promo code</label><div style="display:flex;gap:8px"><input id="co-promo" name="promo" type="text" value="' + esc(od.promo) + '" autocapitalize="characters" aria-describedby="co-promo-m"><button class="btn btn-ghost" type="button" data-promo>Apply</button></div><span id="co-promo-m" class="' + (od.promoOk ? 'hint' : 'err') + '" role="status">' + esc(od.promoMsg) + '</span></div>';
      h += totalsHTML(f) + '<div class="alert err" id="co-alert"' + (od.errors._ ? '' : ' hidden') + '>' + esc(od.errors._ || '') + '</div><div class="actions"><button class="btn btn-red" type="submit">Continue to payment</button><button class="linkbtn" type="button" data-go="cart">Back</button></div></form>';
    } else if (ov === 'pay') {
      h = '<div class="panel-head"><h3 style="margin:0" tabindex="-1" id="co-h">Payment</h3><button class="linkbtn" type="button" data-go="details">Back to details</button></div>' +
        '<p class="note">' + (od.type === 'delivery' ? 'Delivery to ' + esc(od.street + ', ' + od.suburb + ' ' + od.postcode) : 'Pick-up from 9 Marigold Lane') + ', ' + (od.when === 'asap' ? 'as soon as possible' : esc((orderTimes().filter(function (t) { return t.v === od.at; })[0] || {}).l || od.at)) + '.</p>' + totalsHTML(f) + '<div id="order-pay"></div>';
    } else if (ov === 'done') {
      var o = s.orders.filter(function (x) { return x.id === lastOrder; })[0];
      if (!o) { ov = 'cart'; return renderOrder(); }
      h = '<h3 tabindex="-1" id="co-h">Thanks, ' + esc(o.customer.name.split(' ')[0]) + '. Your order is in.</h3><p>Order number</p><p class="ref">' + o.id + '</p>' + trackerHTML(o) +
        '<div class="actions"><a class="btn btn-red" href="#/order/' + o.id + '">Track your order</a><button class="btn btn-ghost" type="button" data-receipt="' + o.id + '">Download receipt</button><button class="linkbtn" type="button" data-go="cart">Start a new order</button></div><p class="demo-note">' + DEMO + '</p>';
    }
    panel.innerHTML = h;
    if (ov === 'pay') payment($('#order-pay'), f.total, 'Pay ' + V.money(f.total), placeOrder);
    if (focus) { var fh = $('#co-h', panel) || panel; fh.focus({ preventScroll: false }); }
  }
  function readCo() {
    var fm = $('#co-form'); if (!fm) return;
    var g = function (n) { var el = fm.elements[n]; return el ? el.value : undefined; };
    ['street', 'suburb', 'postcode', 'name', 'mobile', 'email', 'promo', 'at'].forEach(function (k) { var v = g(k); if (v !== undefined) od[k] = v.trim ? v.trim() : v; });
    var t = fm.querySelector('[name=type]:checked'); if (t) od.type = t.value;
    var w = fm.querySelector('[name=when]:checked'); if (w) od.when = w.value;
    var tp = fm.querySelector('[name=tip]:checked'); if (tp) od.tip = +tp.value;
  }
  function checkPromo() {
    var code = (od.promo || '').toUpperCase().replace(/\s/g, '');
    od.promo = code; od.promoOk = false;
    if (!code) { od.promoMsg = 'Enter a code first.'; return; }
    if (code !== 'FIRSTLAMP') { od.promoMsg = 'That code is not valid. Check the spelling.'; return; }
    var s = V.load(), em = (od.email || s.user || '').toLowerCase();
    var used = s.orders.some(function (o) { return o.status !== 'cancelled' && ((em && o.customer && o.customer.email && o.customer.email.toLowerCase() === em) || s.mine.orders.indexOf(o.id) > -1); });
    if (used) { od.promoMsg = 'FIRSTLAMP is for a first order, and you have ordered with us before.'; return; }
    od.promoOk = true; od.promoMsg = 'FIRSTLAMP applied: 10% off this order.';
  }
  function validateCo() {
    var e = {}, s = V.load(), f = fees(s);
    if (od.type === 'delivery') {
      if (!od.street) e.street = 'Enter the street address.';
      if (!od.suburb) e.suburb = 'Enter the suburb.';
      if (!/^\d{4}$/.test(od.postcode)) e.postcode = 'Enter a four-digit postcode.';
      else if (!V.DELIVERY[od.postcode]) e.postcode = 'We do not deliver to ' + od.postcode + ' yet. Pick-up works from anywhere.';
      if (f.sub < 35) e._ = 'Delivery starts at A$35. Add ' + V.money(35 - f.sub) + ' more, or switch to pick-up.';
    }
    if (!od.name) e.name = 'Enter your name.';
    if (!MOBILE.test(cleanMobile(od.mobile))) e.mobile = 'Enter an Australian mobile, like 0412 345 678.';
    if (!EMAIL.test(od.email)) e.email = 'Enter an email address, like you@example.com.';
    if (od.when === 'later' && !od.at) e._ = 'Choose a time.';
    if (od.promoOk) { checkPromo(); if (!od.promoOk) e._ = od.promoMsg; }
    od.errors = e; return !Object.keys(e).length;
  }
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.go) { if (ov === 'details') readCo(); ov = t.dataset.go; od.errors = {}; renderOrder(true); }
    else if (t.dataset.cinc) setQty(t.dataset.cinc, cartQty(t.dataset.cinc) + 1);
    else if (t.dataset.cdec) setQty(t.dataset.cdec, cartQty(t.dataset.cdec) - 1);
    else if (t.hasAttribute('data-clear')) { V.update(function (s) { s.cart = []; }); renderBays(); afterCart(); }
    else if (t.hasAttribute('data-promo')) { readCo(); checkPromo(); renderOrder(); $('#co-promo').focus(); }
    else if (t.dataset.receipt) receipt(t.dataset.receipt);
  });
  panel.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.note) { V.update(function (s) { s.cart.forEach(function (l) { if (l.id === t.dataset.note) l.notes = t.value.slice(0, 140); }); }); return; }
    if (t.id === 'co-saved' && t.value !== '') {
      readCo(); var a = acct().addresses[+t.value]; od.street = a.street; od.suburb = a.suburb; od.postcode = a.postcode; renderOrder(); $('#co-street').focus(); return;
    }
    if (t.name === 'type' || t.name === 'when' || t.name === 'tip') { readCo(); renderOrder(); var el = $('#co-form [name=' + t.name + '][value="' + t.value + '"]'); if (el) el.focus(); }
  });
  panel.addEventListener('input', function (e) {
    var t = e.target; if (!t.closest('#co-form')) return;
    if (t.getAttribute('aria-invalid') === 'true') { t.removeAttribute('aria-invalid'); var er = document.getElementById(t.id + '-e'); if (er) er.textContent = ''; }
  });
  panel.addEventListener('focusout', function (e) {
    var t = e.target; if (!t.closest || !t.closest('#co-form') || !t.name) return;
    var v = t.value.trim(), msg = '';
    if (t.name === 'mobile' && v && !MOBILE.test(cleanMobile(v))) msg = 'Enter an Australian mobile, like 0412 345 678.';
    if (t.name === 'email' && v && !EMAIL.test(v)) msg = 'Enter an email address, like you@example.com.';
    if (t.name === 'postcode' && v && !V.DELIVERY[v]) msg = /^\d{4}$/.test(v) ? 'We do not deliver to ' + v + ' yet. Pick-up works from anywhere.' : 'Enter a four-digit postcode.';
    if (msg) { t.setAttribute('aria-invalid', 'true'); var er = document.getElementById(t.id + '-e'); if (er) er.textContent = msg; }
  });
  panel.addEventListener('submit', function (e) {
    if (e.target.id !== 'co-form') return; e.preventDefault(); readCo();
    if (!validateCo()) { renderOrder(); var bad = $('#co-form [aria-invalid="true"]') || $('#co-alert'); if (bad) { if (bad.id === 'co-alert') bad.tabIndex = -1; bad.focus(); } return; }
    ov = 'pay'; renderOrder(true);
  });
  function placeOrder(paid) {
    var s = V.load(), f = fees(s), id = V.ref('VLK', s.orders.map(function (o) { return o.id; }));
    var a = acct(s), now = nowISO();
    var o = {
      id: id, createdAt: now, updatedAt: now, type: od.type,
      items: f.lines.map(function (l) { return { id: l.id, name: l.d.name, qty: l.qty, price: l.d.price, notes: l.notes }; }),
      subtotal: f.sub, deliveryFee: f.fee, tip: f.tip, discount: f.disc, total: f.total, gst: f.gst, promo: od.promoOk ? 'FIRSTLAMP' : '',
      customer: { name: od.name, mobile: cleanMobile(od.mobile), email: od.email },
      address: od.type === 'delivery' ? od.street + ', ' + od.suburb + ' ' + od.postcode : undefined,
      time: od.when === 'asap' ? 'ASAP' : new Date(od.at).toISOString(), timeLabel: od.when === 'asap' ? 'As soon as possible' : ((orderTimes().filter(function (t) { return t.v === od.at; })[0] || {}).l || od.at),
      status: 'new', paid: paid, log: { new: now }
    };
    V.update(function (st) { st.orders.push(o); st.mine.orders.push(id); st.cart = []; });
    if (a && od.type === 'delivery' && !a.addresses.some(function (x) { return x.street === od.street; })) V.update(function (st) { st.accounts[st.user].addresses.push({ street: od.street, suburb: od.suburb, postcode: od.postcode }); });
    lastOrder = id; ov = 'done'; od.promo = ''; od.promoOk = false; od.promoMsg = ''; od.tip = 0;
    renderBays(); afterCart(); renderOrder(true); renderChips(); renderRecent();
  }
  function trackerHTML(o) {
    var steps = o.type === 'delivery' ? ['new', 'cooking', 'ready', 'out', 'done'] : ['new', 'cooking', 'ready', 'done'];
    var labels = { new: 'Received', cooking: 'Cooking', ready: o.type === 'delivery' ? 'Packed' : 'Ready for pick-up', out: 'Out for delivery', done: o.type === 'delivery' ? 'Delivered' : 'Collected' };
    var cur = steps.indexOf(o.status);
    if (o.status === 'cancelled') return '<p class="alert err">This order was cancelled by the restaurant. In a real order you would be refunded in full.</p>';
    var eta = '';
    if (o.status === 'new') eta = 'Waiting for the kitchen to accept it.';
    else if (o.status === 'cooking') { eta = (o.type === 'delivery' ? 'At your door around ' : 'Ready around ') + sydClock(Date.parse(o.updatedAt) + ((o.prepMins || 15) + (o.type === 'delivery' ? 20 : 0)) * 60000) + '.'; }
    else if (o.status === 'ready') eta = o.type === 'delivery' ? 'Packed and waiting for the driver.' : 'Ready at the counter. Give your name or order number.';
    else if (o.status === 'out') eta = 'On its way. Usually 15 to 20 minutes from here.';
    else eta = 'Enjoy it.';
    return '<p class="eta" aria-live="polite"><b>' + V.statusLabel(o) + '.</b> ' + eta + '</p><ol class="track">' + steps.map(function (st, i) {
      var cls = i < cur || o.status === 'done' ? 'done' : i === cur ? 'now' : '';
      var ts = o.log && o.log[st] ? sydClock(Date.parse(o.log[st])) : '';
      return '<li class="' + cls + '"' + (i === cur ? ' aria-current="step"' : '') + '><span class="bead"></span><div><b>' + labels[st] + '</b><small>' + (ts ? (i === cur && o.status !== 'done' ? 'Since ' + ts : ts) : '') + '</small></div></li>';
    }).join('') + '</ol>';
  }
  function receipt(id) {
    var o = V.load().orders.filter(function (x) { return x.id === id; })[0]; if (!o) return;
    var rows = o.items.map(function (i) { return '<tr><td>' + i.qty + ' x ' + esc(i.name) + (i.notes ? '<br><small>' + esc(i.notes) + '</small>' : '') + '</td><td style="text-align:right">' + V.money(i.qty * i.price) + '</td></tr>'; }).join('');
    var pm = o.paid ? (o.paid.method === 'card' ? 'Card ending ' + o.paid.last4 : o.paid.method === 'apple' ? 'Apple Pay' : 'Google Pay') : '';
    var html = '<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>Vilakku receipt ' + o.id + '</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:520px;margin:40px auto;padding:0 16px;color:#1e1c1a}h1{font-family:Georgia,serif;font-weight:400}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #ddd;vertical-align:top}.t td{border:0}.note{color:#666;font-size:13px;border-left:3px solid #e2a630;padding-left:8px}</style></head><body>' +
      '<h1>Vilakku</h1><p>9 Marigold Lane, Harris Park NSW 2150<br>Tax invoice (sample). ABN 00 000 000 000</p><p><b>Order ' + o.id + '</b><br>' + new Date(o.createdAt).toLocaleString('en-AU', { timeZone: 'Australia/Sydney' }) + '<br>' + (o.type === 'delivery' ? 'Delivery to ' + esc(o.address) : 'Pick-up') + ', ' + esc(o.timeLabel || o.time) + '<br>' + esc(o.customer.name) + '</p><table>' + rows +
      '<tr class="t"><td>Subtotal</td><td style="text-align:right">' + V.money(o.subtotal) + '</td></tr>' + (o.discount ? '<tr class="t"><td>FIRSTLAMP 10% off</td><td style="text-align:right">-' + V.money(o.discount) + '</td></tr>' : '') + (o.deliveryFee ? '<tr class="t"><td>Delivery</td><td style="text-align:right">' + V.money(o.deliveryFee) + '</td></tr>' : '') + (o.tip ? '<tr class="t"><td>Tip</td><td style="text-align:right">' + V.money(o.tip) + '</td></tr>' : '') +
      '<tr class="t"><td><b>Total</b></td><td style="text-align:right"><b>' + V.money(o.total) + '</b></td></tr><tr class="t"><td>Includes GST</td><td style="text-align:right">' + V.money(o.total / 11) + '</td></tr></table><p>Paid with ' + pm + ' (test mode).</p><p class="note">Sample design by Oceanalt. Vilakku is a fictional restaurant. ' + DEMO + '</p></body></html>';
    download('vilakku-receipt-' + o.id + '.html', html, 'text/html');
  }

  /* ============ PAYMENT (test mode) ============ */
  var payN = 0;
  function luhn(n) { var s = 0, alt = false; for (var i = n.length - 1; i >= 0; i--) { var d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }
  function brandOf(n) { if (/^3[47]/.test(n)) return 'Amex'; if (/^4/.test(n)) return 'Visa'; if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)) return 'Mastercard'; return ''; }
  function payment(el, amount, cta, onPaid) {
    var k = 'p' + (++payN);
    el.innerHTML = '<div class="pay"><p class="testmode">Test mode. No card is charged and no money moves.</p>' +
      '<div class="wallets" data-w><button type="button" class="wallet apple" data-wallet="apple">Apple Pay</button><button type="button" class="wallet google" data-wallet="google">Google Pay</button></div><div data-sheet hidden></div>' +
      '<div class="or">or pay by card</div><form data-card novalidate>' +
      '<div class="field"><label for="' + k + '-n">Card number</label><div class="cardnum"><input id="' + k + '-n" inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234" aria-describedby="' + k + '-nh ' + k + '-ne"><span class="brand-b" hidden></span></div><span class="hint" id="' + k + '-nh">Test card 4242 4242 4242 4242. Use 4000 0000 0000 0002 to see a decline.</span><span class="err" id="' + k + '-ne"></span></div>' +
      '<div class="row2"><div class="field"><label for="' + k + '-x">Expiry</label><input id="' + k + '-x" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" aria-describedby="' + k + '-xe"><span class="err" id="' + k + '-xe"></span></div>' +
      '<div class="field"><label for="' + k + '-c">Security code</label><input id="' + k + '-c" inputmode="numeric" autocomplete="cc-csc" placeholder="3 digits" aria-describedby="' + k + '-ce"><span class="err" id="' + k + '-ce"></span></div></div>' +
      '<div class="field"><label for="' + k + '-m">Name on card</label><input id="' + k + '-m" autocomplete="cc-name" aria-describedby="' + k + '-me"><span class="err" id="' + k + '-me"></span></div>' +
      '<div class="alert err" data-decline tabindex="-1" hidden></div><button class="btn btn-red" type="submit" style="width:100%">' + esc(cta) + '</button></form></div>';
    var num = $('#' + k + '-n'), exp = $('#' + k + '-x'), cvc = $('#' + k + '-c'), nm = $('#' + k + '-m'), bb = $('.brand-b', el), form = $('[data-card]', el), dec = $('[data-decline]', el);
    function digits(v) { return v.replace(/\D/g, ''); }
    num.addEventListener('input', function () {
      var d = digits(num.value), br = brandOf(d), max = br === 'Amex' ? 15 : 16; d = d.slice(0, max);
      var out = br === 'Amex' ? [d.slice(0, 4), d.slice(4, 10), d.slice(10)] : d.match(/.{1,4}/g) || [];
      num.value = out.filter(Boolean).join(' ');
      bb.hidden = !br; bb.textContent = br; cvc.placeholder = br === 'Amex' ? '4 digits' : '3 digits';
    });
    exp.addEventListener('input', function (e) {
      var d = digits(exp.value).slice(0, 4);
      if (d.length === 1 && +d > 1) d = '0' + d;
      exp.value = d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : (d.length === 2 && e.inputType !== 'deleteContentBackward' ? d + ' / ' : d);
    });
    cvc.addEventListener('input', function () { cvc.value = digits(cvc.value).slice(0, 4); });
    function setErr(inp, msg) { var er = document.getElementById(inp.id + 'e'); if (er) er.textContent = msg || ''; if (msg) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); return !msg; }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); dec.hidden = true;
      var d = digits(num.value), br = brandOf(d), ok = true;
      ok = setErr(num, !d ? 'Enter your card number.' : (d.length !== (br === 'Amex' ? 15 : 16) || !luhn(d)) ? 'That card number is not valid. Check it and try again.' : '') && ok;
      var m = digits(exp.value), mm = +m.slice(0, 2), yy = +m.slice(2), now = new Date(), cy = now.getFullYear() % 100, cm = now.getMonth() + 1;
      ok = setErr(exp, m.length !== 4 || mm < 1 || mm > 12 ? 'Enter the expiry as MM / YY.' : (yy < cy || (yy === cy && mm < cm)) ? 'This card has expired.' : yy > cy + 20 ? 'Check the expiry year.' : '') && ok;
      ok = setErr(cvc, cvc.value.length !== (br === 'Amex' ? 4 : 3) ? 'Enter the ' + (br === 'Amex' ? '4' : '3') + '-digit code from your card.' : '') && ok;
      ok = setErr(nm, nm.value.trim().length < 2 ? 'Enter the name on the card.' : '') && ok;
      if (!ok) { var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
      var btn = $('button[type=submit]', form); btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Processing payment';
      $$('input', form).forEach(function (i) { i.readOnly = true; });
      setTimeout(function () {
        $$('input', form).forEach(function (i) { i.readOnly = false; });
        btn.disabled = false; btn.textContent = cta;
        if (d === '4000000000000002') {
          dec.hidden = false; dec.innerHTML = '<b>Your card was declined.</b> No payment was taken. Try another card, or Apple Pay or Google Pay. In test mode, 4000 0000 0000 0002 always declines.';
          dec.focus(); setErr(num, 'Declined. Try another card.');
          return;
        }
        onPaid({ method: 'card', brand: br, last4: d.slice(-4) });
      }, RM ? 400 : 1500);
    });
    var w = $('[data-w]', el), sh = $('[data-sheet]', el);
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wallet]'); if (!b) return;
      var name = b.dataset.wallet === 'apple' ? 'Apple Pay' : 'Google Pay';
      w.hidden = true; sh.hidden = false;
      sh.innerHTML = '<div class="sheet" role="group" aria-label="' + name + ', test mode"><p style="margin:0"><b>' + name + '</b>, test mode</p><p class="amt">' + V.money(amount) + '</p><p class="note">Pay Vilakku. Nothing is charged.</p><div class="actions" style="justify-content:center"><button class="btn btn-ink" type="button" data-ok>Confirm with ' + name + '</button><button class="linkbtn" type="button" data-no>Cancel</button></div></div>';
      $('[data-ok]', sh).focus();
      $('[data-no]', sh).onclick = function () { sh.hidden = true; w.hidden = false; b.focus(); };
      $('[data-ok]', sh).onclick = function () {
        sh.innerHTML = '<div class="sheet" role="status"><svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" opacity=".12"/><circle class="arc" cx="32" cy="32" r="28" transform="rotate(-90 32 32)"/><path class="tick" d="M20 33l8 8 16-17"/></svg><p><b>Paid with ' + name + '</b></p></div>';
        setTimeout(function () { onPaid({ method: b.dataset.wallet }); }, RM ? 300 : 1500);
      };
    });
  }

  /* ============ BOOKING at the tank ============ */
  var today = V.sydNow(); today.setHours(0, 0, 0, 0);
  var lastDay = new Date(today); lastDay.setDate(lastDay.getDate() + 59);
  var bk = { step: 1, date: null, party: 2, t: null, seating: 'any', name: '', mobile: '', email: '', occasion: '', notes: '', sms: true, errors: {}, month: 0, done: null };
  var SEATS = { any: 'No preference', hall: 'In the hall, between the pillars', window: 'By the front windows', counter: 'At the dosa counter' };
  var bc = $('#book-card'), tankEl = $('.tank');
  function dayOK(k, party) { var d = V.parseKey(k); if (d < today || d > lastDay || d.getDay() === 1) return false; return V.slotsFor(k, party).some(function (s) { return s.status === 'open' || s.status === 'last'; }); }
  function tToHHMM(t) { return V.pad(Math.floor(t / 60)) + ':' + V.pad(t % 60); }
  function hhmmToT(h) { var a = h.split(':'); return +a[0] * 60 + +a[1]; }
  function calHTML() {
    var base = new Date(today.getFullYear(), today.getMonth() + bk.month, 1);
    var maxM = (lastDay.getFullYear() - today.getFullYear()) * 12 + lastDay.getMonth() - today.getMonth();
    var start = (base.getDay() + 6) % 7, dim = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(), h = '';
    h += '<div class="cal-head"><button class="cal-nav" type="button" data-mon="-1" aria-label="Previous month"' + (bk.month <= 0 ? ' disabled' : '') + '>&lsaquo;</button><b id="cal-lbl" aria-live="polite">' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][base.getMonth()] + ' ' + base.getFullYear() + '</b><button class="cal-nav" type="button" data-mon="1" aria-label="Next month"' + (bk.month >= maxM ? ' disabled' : '') + '>&rsaquo;</button></div>';
    h += '<div class="cal" role="group" aria-labelledby="cal-lbl">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return '<span class="dow" aria-hidden="true">' + d + '</span>'; }).join('');
    for (var i = 0; i < start; i++) h += '<span></span>';
    for (var d = 1; d <= dim; d++) {
      var dt = new Date(base.getFullYear(), base.getMonth(), d), k = V.dayKey(dt), ok = dayOK(k, bk.party), dow = dt.getDay();
      var why = dow === 1 ? ', closed Mondays' : !ok ? ', not available' : (dow === 0 || dow === 6) ? ', lunch and dinner' : '';
      h += '<button type="button" data-day="' + k + '"' + (ok ? '' : ' disabled') + ' class="' + ((dow === 0 || dow === 6) ? 'wk' : '') + '" aria-pressed="' + (bk.date === k) + '" aria-label="' + V.fmtDayLong(k) + why + '">' + d + '</button>';
    }
    return h + '</div><p class="note" style="margin-top:4px">Green-edged days have banana-leaf lunch as well as dinner.</p>';
  }
  function bField(id, label, type, ac, hint) {
    var err = bk.errors[id] || '';
    return '<div class="field"><label for="b-' + id + '">' + label + '</label><input id="b-' + id + '" name="' + id + '" type="' + type + '" value="' + esc(bk[id]) + '" autocomplete="' + ac + '" aria-describedby="b-' + id + '-e' + (hint ? ' b-' + id + '-h' : '') + '"' + (err ? ' aria-invalid="true"' : '') + '>' + (hint ? '<span class="hint" id="b-' + id + '-h">' + hint + '</span>' : '') + '<span class="err" id="b-' + id + '-e">' + esc(err) + '</span></div>';
  }
  function slotLabel() { return bk.t != null ? V.fmtTime(bk.t) : ''; }
  function renderBook(focus) {
    var h = '';
    tankEl.setAttribute('data-step', bk.step);
    $$('#tank-steps li').forEach(function (li, i) { li.classList.toggle('done', i + 1 < bk.step); if (i + 1 === bk.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    if (bk.step === 1) {
      h = '<h3 tabindex="-1" id="bk-h">Choose a date and party size</h3>' +
        '<fieldset><legend class="legend-l">How many people?</legend><div class="party choices">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<label class="choice"><input type="radio" name="party" value="' + n + '"' + (bk.party === n ? ' checked' : '') + '><span>' + n + '</span></label>'; }).join('') + '</div><p class="note" style="margin-top:8px">11 or more? <a href="#functions">Ask about functions</a>. Groups of 6 to 10 pay a A$20 a head deposit.</p></fieldset>' +
        '<fieldset><legend class="legend-l">Date</legend><div id="cal-wrap">' + calHTML() + '</div><span class="err" id="bk-date-e">' + esc(bk.errors.date || '') + '</span></fieldset>' +
        '<div class="actions"><button class="btn btn-red" type="button" data-bnext>Choose a time</button></div>';
    } else if (bk.step === 2) {
      var sl = V.slotsFor(bk.date, bk.party).filter(function (s) { return s.status !== 'past'; });
      var group = function (svc, title) {
        var xs = sl.filter(function (s) { return s.svc === svc; }); if (!xs.length) return '';
        return '<fieldset><legend class="legend-l">' + title + '</legend><div class="slots">' + xs.map(function (s) {
          return '<label class="choice' + (s.status === 'last' ? ' last' : '') + '"><input type="radio" name="slot" value="' + s.t + '"' + (bk.t === s.t ? ' checked' : '') + (s.status === 'full' ? ' disabled' : '') + '><span>' + s.label + (s.status === 'last' ? '<small>Last table</small>' : s.status === 'full' ? '<small>Full</small>' : '') + '</span></label>';
        }).join('') + '</div></fieldset>';
      };
      h = '<h3 tabindex="-1" id="bk-h">Choose a time</h3><p class="note">' + V.fmtDayLong(bk.date) + ', ' + bk.party + (bk.party === 1 ? ' person' : ' people') + '. <button class="linkbtn" type="button" data-goto="1">Change</button></p>' +
        group('lunch', 'Banana-leaf lunch') + group('dinner', 'Dinner') + '<span class="err" id="bk-t-e">' + esc(bk.errors.t || '') + '</span>' +
        '<fieldset><legend class="legend-l">Where would you like to sit?</legend><div class="choices">' + Object.keys(SEATS).map(function (k) { var dis = k === 'counter' && bk.party > 2; return '<label class="choice"><input type="radio" name="seat" value="' + k + '"' + (bk.seating === k ? ' checked' : '') + (dis ? ' disabled' : '') + '><span>' + SEATS[k] + (k === 'counter' ? '<small>Up to 2 people</small>' : '') + '</span></label>'; }).join('') + '</div><p class="note" style="margin-top:6px">We do our best with seating requests. They are not guaranteed.</p></fieldset>' +
        '<div class="actions"><button class="btn btn-red" type="button" data-bnext>Your details</button><button class="linkbtn" type="button" data-goto="1">Back</button></div>';
    } else if (bk.step === 3) {
      var a = acct();
      if (a) { if (!bk.name) bk.name = a.name || ''; if (!bk.mobile) bk.mobile = a.mobile || ''; if (!bk.email) bk.email = V.load().user; }
      h = '<h3 tabindex="-1" id="bk-h">Your details</h3><form id="bk-form" novalidate>' + bField('name', 'Name', 'text', 'name') + '<div class="row2">' + bField('mobile', 'Mobile', 'tel', 'tel', 'We text a reminder the day before.') + bField('email', 'Email', 'email', 'email', 'Your confirmation goes here.') + '</div>' +
        '<div class="field"><label for="b-occasion">Occasion</label><select id="b-occasion" name="occasion">' + ['', 'Birthday', 'Anniversary', 'Family get-together', 'Business', 'First visit'].map(function (o) { return '<option value="' + o + '"' + (bk.occasion === o ? ' selected' : '') + '>' + (o || 'None') + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="b-notes">Dietary needs or anything else</label><textarea id="b-notes" name="notes" maxlength="300" placeholder="For example: one vegan, a high chair, coeliac">' + esc(bk.notes) + '</textarea></div>' +
        '<label class="check"><input type="checkbox" name="sms"' + (bk.sms ? ' checked' : '') + '> Text me a reminder the day before</label>' +
        '<div class="actions"><button class="btn btn-red" type="submit">Review booking</button><button class="linkbtn" type="button" data-goto="2">Back</button></div></form>';
    } else if (bk.step === 4) {
      var dep = bk.party >= 6 ? bk.party * 20 : 0;
      h = '<h3 tabindex="-1" id="bk-h">Check your booking</h3><ul class="review">' +
        '<li><span>Date</span><b>' + V.fmtDayLong(bk.date) + '</b><button class="linkbtn" type="button" data-goto="1">Edit<span class="sr"> date</span></button></li>' +
        '<li><span>People</span><b>' + bk.party + '</b><button class="linkbtn" type="button" data-goto="1">Edit<span class="sr"> party size</span></button></li>' +
        '<li><span>Time</span><b>' + slotLabel() + (bk.t < 900 ? ', banana-leaf lunch' : ', dinner') + '</b><button class="linkbtn" type="button" data-goto="2">Edit<span class="sr"> time</span></button></li>' +
        '<li><span>Seating</span><b>' + SEATS[bk.seating] + '</b><button class="linkbtn" type="button" data-goto="2">Edit<span class="sr"> seating</span></button></li>' +
        '<li><span>Name</span><b>' + esc(bk.name) + '<br><span class="note">' + esc(bk.mobile) + ', ' + esc(bk.email) + '</span></b><button class="linkbtn" type="button" data-goto="3">Edit<span class="sr"> details</span></button></li>' +
        (bk.occasion || bk.notes ? '<li><span>Notes</span><b>' + esc([bk.occasion, bk.notes].filter(Boolean).join('. ')) + '</b><button class="linkbtn" type="button" data-goto="3">Edit<span class="sr"> notes</span></button></li>' : '') +
        '</ul><p class="note">Cancel or change up to 24 hours before at no cost. If you can\'t make it, a quick call helps us give the table to someone else.</p>';
      if (dep) h += '<h4 style="font-size:1.2rem;margin:16px 0 6px">Deposit: ' + V.money(dep) + '</h4><p class="note">A$20 a head for groups of 6 or more. It comes off your bill on the night, and is refunded in full if you cancel with 24 hours\' notice.</p><div id="bk-pay"></div><div class="actions"><button class="linkbtn" type="button" data-goto="3">Back</button></div>';
      else h += '<div class="actions"><button class="btn btn-red" type="button" data-confirm>Confirm booking</button><button class="linkbtn" type="button" data-goto="3">Back</button></div>';
    } else if (bk.step === 5) {
      var b = V.load().bookings.filter(function (x) { return x.id === bk.done; })[0];
      h = '<h3 tabindex="-1" id="bk-h">Your table is booked</h3><p>Booking reference</p><p class="ref">' + b.id + '</p>' + bookingDL(b) +
        (b.deposit ? '<p class="note">Deposit of ' + V.money(b.deposit.amount) + ' paid (test mode). It comes off your bill on the night.</p>' : '') +
        '<p class="note">Cancel or change up to 24 hours before at no cost' + (b.deposit ? ', and your deposit is refunded in full' : '') + '. Within 24 hours, please call us on (02) 5550 4127.</p>' +
        '<div class="actions"><button class="btn btn-ink" type="button" data-ics="' + b.id + '">Add to calendar</button><a class="btn btn-ghost" href="#/booking/' + b.id + '">Change or cancel</a><button class="linkbtn" type="button" data-again>Make another booking</button></div><p class="demo-note">' + DEMO + '</p>';
    }
    bc.innerHTML = h;
    if (bk.step === 4 && bk.party >= 6) payment($('#bk-pay'), bk.party * 20, 'Pay ' + V.money(bk.party * 20) + ' deposit and book', function (p) { confirmBooking(p); });
    if (focus) { var hd = $('#bk-h'); if (hd) hd.focus(); }
  }
  function bookingDL(b) {
    return '<dl class="summary"><dt>When</dt><dd>' + V.fmtDayLong(b.date) + ', ' + V.fmtTime(hhmmToT(b.time)) + '</dd><dt>People</dt><dd>' + b.party + '</dd><dt>Seating</dt><dd>' + (SEATS[b.seating] || b.seating) + '</dd><dt>Name</dt><dd>' + esc(b.name) + '</dd>' + (b.table ? '<dt>Table</dt><dd>' + esc(b.table) + '</dd>' : '') + '</dl>';
  }
  function readBk() {
    var f = $('#bk-form'); if (!f) return;
    ['name', 'mobile', 'email', 'occasion', 'notes'].forEach(function (k) { bk[k] = f.elements[k].value.trim(); });
    bk.sms = f.elements.sms.checked;
  }
  function bookNext() {
    bk.errors = {};
    if (bk.step === 1) { if (!bk.date || !dayOK(bk.date, bk.party)) { bk.errors.date = 'Choose a date.'; renderBook(); $('#bk-date-e').scrollIntoView({ block: 'center' }); var fb = $('.cal button:not(:disabled)'); if (fb) fb.focus(); return; } }
    if (bk.step === 2) {
      var ok = V.slotsFor(bk.date, bk.party).some(function (s) { return s.t === bk.t && (s.status === 'open' || s.status === 'last'); });
      if (!ok) { bk.errors.t = 'Choose a time.'; renderBook(); var r = $('input[name=slot]:not(:disabled)'); if (r) r.focus(); return; }
    }
    if (bk.step === 3) {
      readBk();
      if (!bk.name) bk.errors.name = 'Enter your name.';
      if (!MOBILE.test(cleanMobile(bk.mobile))) bk.errors.mobile = 'Enter an Australian mobile, like 0412 345 678.';
      if (!EMAIL.test(bk.email)) bk.errors.email = 'Enter an email address, like you@example.com.';
      if (Object.keys(bk.errors).length) { renderBook(); $('#bk-form [aria-invalid="true"]').focus(); return; }
    }
    bk.step++; renderBook(true);
  }
  function confirmBooking(paid) {
    var s = V.load(), id = V.ref('VLB', s.bookings.map(function (b) { return b.id; }));
    var b = { id: id, createdAt: nowISO(), date: bk.date, time: tToHHMM(bk.t), party: bk.party, seating: bk.seating, name: bk.name, mobile: cleanMobile(bk.mobile), email: bk.email, occasion: bk.occasion, notes: bk.notes, sms: bk.sms, status: 'booked' };
    if (bk.party >= 6) b.deposit = { amount: bk.party * 20, paid: true, method: paid ? paid.method : 'card' };
    V.update(function (st) { st.bookings.push(b); st.mine.bookings.push(id); });
    bk.done = id; bk.step = 5; renderBook(true); renderChips();
  }
  function ics(id) {
    var b = V.load().bookings.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    var d = b.date.replace(/-/g, ''), t = hhmmToT(b.time), end = t + 120;
    var st = d + 'T' + V.pad(Math.floor(t / 60)) + V.pad(t % 60) + '00', en = d + 'T' + V.pad(Math.floor(end / 60)) + V.pad(end % 60) + '00';
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vilakku sample//Bookings//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:' + b.id + '@vilakku.example', 'DTSTAMP:' + stamp, 'DTSTART:' + st, 'DTEND:' + en,
      'SUMMARY:Vilakku\\, table for ' + b.party, 'LOCATION:9 Marigold Lane\\, Harris Park NSW 2150', 'DESCRIPTION:Booking ' + b.id + '. Sample booking from a demo site. No real booking was made.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
    download('vilakku-' + b.id + '.ics', txt, 'text/calendar');
  }
  bc.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.day) { bk.date = t.dataset.day; bk.errors = {}; $$('.cal button', bc).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); }); var er = $('#bk-date-e'); if (er) er.textContent = ''; }
    else if (t.dataset.mon) { bk.month += +t.dataset.mon; $('#cal-wrap').innerHTML = calHTML(); var nb = $('#cal-wrap [data-mon="' + t.dataset.mon + '"]'); (nb && !nb.disabled ? nb : $('#cal-wrap .cal button:not(:disabled)')).focus(); }
    else if (t.hasAttribute('data-bnext')) bookNext();
    else if (t.dataset.goto) { if (bk.step === 3) readBk(); bk.step = +t.dataset.goto; bk.errors = {}; renderBook(true); }
    else if (t.hasAttribute('data-confirm')) confirmBooking(null);
    else if (t.dataset.ics) ics(t.dataset.ics);
    else if (t.hasAttribute('data-again')) { bk.step = 1; bk.t = null; bk.date = null; renderBook(true); }
  });
  bc.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'party') { bk.party = +t.value; if (bk.party > 2 && bk.seating === 'counter') bk.seating = 'any'; if (bk.date && !dayOK(bk.date, bk.party)) bk.date = null; $('#cal-wrap').innerHTML = calHTML(); }
    if (t.name === 'slot') { bk.t = +t.value; var er = $('#bk-t-e'); if (er) er.textContent = ''; }
    if (t.name === 'seat') bk.seating = t.value;
  });
  bc.addEventListener('submit', function (e) { if (e.target.id !== 'bk-form') return; e.preventDefault(); bookNext(); });
  bc.addEventListener('keydown', function (e) {
    var t = e.target; if (!t.dataset || !t.dataset.day) return;
    var map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }; if (!(e.key in map)) return;
    e.preventDefault();
    var all = $$('.cal button', bc), i = all.indexOf(t), step = map[e.key];
    for (var j = i + step; j >= 0 && j < all.length; j += step) if (!all[j].disabled) { all[j].focus(); return; }
  });
  function bookLeaf() {
    var d = new Date(today);
    for (var i = 0; i < 60; i++) { if ((d.getDay() === 6 || d.getDay() === 0) && dayOK(V.dayKey(d), bk.party) && V.slotsFor(V.dayKey(d), bk.party).some(function (s) { return s.svc === 'lunch' && s.status !== 'past' && s.status !== 'full'; })) break; d.setDate(d.getDate() + 1); }
    bk.date = V.dayKey(d); bk.t = null; bk.step = 2; bk.month = (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth();
    renderBook(); $('#book').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); setTimeout(function () { $('#bk-h').focus({ preventScroll: true }); }, RM ? 0 : 600);
  }

  /* ============ FUNCTIONS enquiry ============ */
  var fnF = $('#fn-form');
  function renderFn() {
    fnF.innerHTML = '<div class="row2"><div class="field"><label for="fn-name">Name</label><input id="fn-name" name="name" autocomplete="name" aria-describedby="fn-name-e"><span class="err" id="fn-name-e"></span></div><div class="field"><label for="fn-mobile">Mobile</label><input id="fn-mobile" name="mobile" type="tel" autocomplete="tel" aria-describedby="fn-mobile-e"><span class="err" id="fn-mobile-e"></span></div></div>' +
      '<div class="field"><label for="fn-email">Email</label><input id="fn-email" name="email" type="email" autocomplete="email" aria-describedby="fn-email-e"><span class="err" id="fn-email-e"></span></div>' +
      '<div class="row2"><div class="field"><label for="fn-date">Date</label><input id="fn-date" name="date" type="text" placeholder="For example: Sat 13 March" aria-describedby="fn-date-e"><span class="err" id="fn-date-e"></span></div><div class="field"><label for="fn-guests">Guests</label><input id="fn-guests" name="guests" type="number" min="11" max="60" inputmode="numeric" aria-describedby="fn-guests-h fn-guests-e"><span class="hint" id="fn-guests-h">11 to 60</span><span class="err" id="fn-guests-e"></span></div></div>' +
      '<div class="field"><label for="fn-msg">Tell us about it</label><textarea id="fn-msg" name="msg" placeholder="The occasion, lunch or dinner, and any dietary needs"></textarea></div><button class="btn btn-ink" type="submit">Send enquiry</button>';
  }
  renderFn();
  fnF.addEventListener('submit', function (e) {
    e.preventDefault(); var f = fnF.elements, bad = null;
    function chk(n, ok, msg) { var el = f[n], er = $('#fn-' + n + '-e'); if (!ok) { el.setAttribute('aria-invalid', 'true'); er.textContent = msg; bad = bad || el; } else { el.removeAttribute('aria-invalid'); er.textContent = ''; } }
    chk('name', f.name.value.trim(), 'Enter your name.');
    chk('mobile', MOBILE.test(cleanMobile(f.mobile.value)), 'Enter an Australian mobile, like 0412 345 678.');
    chk('email', EMAIL.test(f.email.value.trim()), 'Enter an email address.');
    chk('date', f.date.value.trim(), 'Tell us the date, even a rough one.');
    var g = +f.guests.value; chk('guests', g >= 11 && g <= 60, g && g < 11 ? 'For 10 or fewer, book a table above.' : 'Enter a number from 11 to 60.');
    if (bad) { bad.focus(); return; }
    var nm = f.name.value.trim();
    V.update(function (s) { s.enquiries.push({ id: uid(), createdAt: nowISO(), name: nm, mobile: cleanMobile(f.mobile.value), email: f.email.value.trim(), date: f.date.value.trim(), guests: g, msg: f.msg.value.trim() }); });
    fnF.innerHTML = '<div class="alert ok" tabindex="-1" id="fn-ok"><b>Thanks, ' + esc(nm.split(' ')[0]) + '.</b> We have your enquiry for ' + g + ' guests. We reply within a day with a menu and a price.</div><p class="demo-note">' + DEMO + '</p><button class="linkbtn" type="button" id="fn-again">Send another enquiry</button>';
    $('#fn-ok').focus(); $('#fn-again').onclick = function () { renderFn(); $('#fn-name').focus(); };
  });

  /* ============ CHIPS and RECENT ============ */
  function myOrders(s) { s = s || V.load(); var em = s.user; return s.orders.filter(function (o) { return s.mine.orders.indexOf(o.id) > -1 || (em && o.customer && o.customer.email === em); }).sort(function (a, b) { return b.createdAt < a.createdAt ? -1 : 1; }); }
  function myBookings(s) { s = s || V.load(); var em = s.user; return s.bookings.filter(function (b) { return s.mine.bookings.indexOf(b.id) > -1 || (em && b.email === em); }).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; }); }
  function upcoming(b) { return b.status === 'booked' && b.date >= V.dayKey(today); }
  function renderChips() {
    var s = V.load(), h = '';
    var o = myOrders(s).filter(function (x) { return x.status !== 'done' && x.status !== 'cancelled'; })[0];
    var narrow = window.innerWidth < 700;
    if (o) h += '<div class="chip order"><span class="dot"></span><span>Order ' + o.id + ': ' + esc(V.statusLabel(o)) + '</span><a href="#/order/' + o.id + '">Track</a></div>';
    var b = myBookings(s).filter(upcoming)[0];
    if (b && !(narrow && o)) h += '<div class="chip"><span class="dot"></span><span>Table for ' + b.party + ', ' + V.fmtDay(b.date) + ' at ' + V.fmtTime(hhmmToT(b.time)) + '</span><a href="#/booking/' + b.id + '">Manage</a></div>';
    $('#chips').innerHTML = h;
    var a = acct(s), lbl = a ? (a.name ? a.name.split(' ')[0] : 'Account') : 'Sign in';
    $('#acct-link').textContent = lbl; $('#acct-link-m').textContent = a ? 'Your account' : 'Sign in';
  }
  function renderRecent() {
    var s = V.load(), el = $('#recent'), a = acct(s);
    var os = myOrders(s).slice(0, 4);
    if (!a || !os.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<h3>Welcome back' + (a.name ? ', ' + esc(a.name.split(' ')[0]) : '') + '. Your recent orders</h3><div class="recent-list">' + os.map(function (o) {
      return '<div class="recent-card"><b>' + o.id + '</b> <span class="status ' + o.status + '">' + esc(V.statusLabel(o)) + '</span><div>' + esc(o.items.map(function (i) { return i.qty + ' x ' + i.name; }).join(', ')) + '</div><div class="row"><button class="btn btn-brass btn-sm" type="button" data-reorder="' + o.id + '">Reorder</button><a class="btn btn-line btn-sm" href="#/order/' + o.id + '">View</a></div></div>';
    }).join('') + '</div>';
  }
  $('#recent').addEventListener('click', function (e) { var t = e.target.closest('[data-reorder]'); if (t) reorder(t.dataset.reorder); });
  function reorder(id) {
    var s = V.load(), o = s.orders.filter(function (x) { return x.id === id; })[0]; if (!o) return '';
    var skipped = [];
    V.update(function (st) {
      o.items.forEach(function (it) {
        var d = V.dish(it.id, st); if (!d || d.soldOut || d.dineIn) { skipped.push(it.name); return; }
        var l = st.cart.filter(function (x) { return x.id === it.id; })[0];
        if (l) l.qty = Math.min(20, l.qty + it.qty); else st.cart.push({ id: it.id, qty: it.qty, notes: it.notes || '' });
      });
    });
    ov = 'cart'; renderBays(); afterCart(); closeApp(); renderOrder();
    if (skipped.length) panel.insertAdjacentHTML('afterbegin', '<p class="alert err">Sold out today, so not added: ' + esc(skipped.join(', ')) + '.</p>');
    $('#order').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); panel.focus({ preventScroll: true });
  }

  /* ============ APP VIEWS (hash routes) ============ */
  var app = $('#app'), savedY = 0, appOpen = false, signin = { step: 'email', email: '', code: '' }, verified = {}, mg = { mode: '', msg: '', err: '' };
  function closeApp() {
    if (!appOpen) return;
    appOpen = false; app.hidden = true; document.body.style.overflow = '';
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    window.scrollTo(0, savedY); layoutGate();
  }
  function route() {
    var h = location.hash;
    if (h.indexOf('#/') !== 0) { if (appOpen) { appOpen = false; app.hidden = true; document.body.style.overflow = ''; } return; }
    if (!appOpen) { savedY = window.scrollY; }
    appOpen = true; app.hidden = false; document.body.style.overflow = 'hidden'; closeNav();
    renderApp(true);
  }
  function appShell(cur, body) {
    var tabs = [['#/account', 'Account'], ['#/orders', 'Orders'], ['#/bookings', 'Bookings']];
    return '<div class="app-bar"><a class="brand" href="#top" data-close>Vilakku</a><span style="margin-left:auto"></span><button class="btn btn-line btn-sm" type="button" data-close>Back to the restaurant</button></div>' +
      '<div class="app-main"><nav class="app-tabs" aria-label="Your account">' + tabs.map(function (t) { return '<a href="' + t[0] + '"' + (cur === t[0] ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>' + body +
      '<p class="demo-note" style="margin-top:30px">Sample design by Oceanalt. Vilakku is a fictional restaurant. Demo only: no real booking, order or payment is made.</p></div>';
  }
  function renderApp(focus) {
    var h = location.hash, s = V.load(), a = acct(s), body = '', cur = '';
    var m;
    if (h === '#/account') {
      cur = '#/account';
      if (!a) {
        if (signin.step === 'email') body = '<h1 id="app-h" tabindex="-1">Sign in</h1><p>No password. We would email you a six-digit code. In this demo the code shows on screen instead.</p><form id="si-form" novalidate><div class="field"><label for="si-email">Email</label><input id="si-email" type="email" autocomplete="email" value="' + esc(signin.email) + '" aria-describedby="si-e"><span class="err" id="si-e"></span></div><button class="btn btn-red" type="submit">Send me a code</button></form>';
        else body = '<h1 id="app-h" tabindex="-1">Enter your code</h1><p>We would have emailed a code to <b>' + esc(signin.email) + '</b>. For the demo, here it is:</p><p class="code-box" aria-label="Demo code ' + signin.code.split('').join(' ') + '">' + signin.code + '</p><form id="code-form" novalidate><div class="field"><label for="si-code">Six-digit code</label><input id="si-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="code-e"><span class="err" id="code-e"></span></div><div class="actions"><button class="btn btn-red" type="submit">Sign in</button><button class="linkbtn" type="button" data-si-back>Use a different email</button></div></form>';
      } else {
        var favs = s.favs.map(function (id) { return V.dish(id, s); }).filter(Boolean);
        body = '<h1 id="app-h" tabindex="-1">Your account</h1><p>Signed in as <b>' + esc(s.user) + '</b>.</p>' + (mg.msg ? '<p class="alert ok" role="status">' + esc(mg.msg) + '</p>' : '') +
          '<div class="card"><h3>Profile</h3><form id="pf-form" novalidate><div class="field"><label for="pf-name">Name</label><input id="pf-name" name="name" autocomplete="name" value="' + esc(a.name || '') + '"></div><div class="field"><label for="pf-mobile">Mobile</label><input id="pf-mobile" name="mobile" type="tel" autocomplete="tel" value="' + esc(a.mobile || '') + '" aria-describedby="pf-mobile-e"><span class="err" id="pf-mobile-e"></span></div>' +
          '<fieldset><legend class="legend-l">Dietary preferences</legend><div class="choices">' + [['V', 'Vegetarian'], ['VG', 'Vegan'], ['GF', 'Gluten free'], ['NF', 'No nuts']].map(function (d) { return '<label class="check" style="margin:0 14px 6px 0"><input type="checkbox" name="diet" value="' + d[0] + '"' + ((a.diet || []).indexOf(d[0]) > -1 ? ' checked' : '') + '> ' + d[1] + '</label>'; }).join('') + '</div><p class="note">We use these to filter the menu when you sign in.</p></fieldset><button class="btn btn-ink" type="submit">Save profile</button></form></div>' +
          '<div class="card"><h3>Saved addresses</h3>' + (a.addresses.length ? '<ul class="addr-list">' + a.addresses.map(function (x, i) { return '<li><span>' + esc(x.street + ', ' + x.suburb + ' ' + x.postcode) + '</span><button class="linkbtn" type="button" data-addr-del="' + i + '">Remove</button></li>'; }).join('') + '</ul>' : '<p class="note">None yet. Addresses you deliver to are saved here.</p>') +
          '<form id="ad-form" novalidate><div class="row3"><div class="field"><label for="ad-street">Street</label><input id="ad-street" name="street" autocomplete="street-address"></div><div class="field"><label for="ad-suburb">Suburb</label><input id="ad-suburb" name="suburb" autocomplete="address-level2"></div><div class="field"><label for="ad-pc">Postcode</label><input id="ad-pc" name="pc" inputmode="numeric" autocomplete="postal-code"></div></div><span class="err" id="ad-e" role="alert"></span><button class="btn btn-ghost" type="submit">Add address</button></form></div>' +
          '<div class="card"><h3>Favourites</h3>' + (favs.length ? '<ul class="addr-list">' + favs.map(function (d) { return '<li><span>' + esc(d.name) + ' <span class="note">' + V.price(d.price) + (d.soldOut ? ', sold out today' : '') + '</span></span>' + (d.dineIn || d.soldOut ? '' : '<button class="linkbtn" type="button" data-fav-add="' + d.id + '">Add to order</button>') + '</li>'; }).join('') + '</ul>' : '<p class="note">Tap the heart on any dish to save it here.</p>') + '</div>' +
          '<div class="actions"><a class="btn btn-ghost" href="#/orders">Order history</a><a class="btn btn-ghost" href="#/bookings">My bookings</a><button class="btn btn-ink" type="button" data-signout>Sign out</button></div>';
      }
    } else if (h === '#/orders') {
      cur = '#/orders';
      var os = myOrders(s);
      body = '<h1 id="app-h" tabindex="-1">Your orders</h1>' + (a ? '' : '<p class="note">Showing orders placed on this device. <a href="#/account">Sign in</a> to see them anywhere.</p>') +
        (os.length ? os.map(function (o) {
          return '<div class="card"><div class="panel-head" style="margin-bottom:6px"><h3 style="margin:0">' + o.id + '</h3><span class="status ' + o.status + '">' + esc(V.statusLabel(o)) + '</span></div><p class="note" style="margin:0 0 6px">' + new Date(o.createdAt).toLocaleString('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ', ' + (o.type === 'delivery' ? 'delivery' : 'pick-up') + ', ' + V.money(o.total) + '</p><p style="margin:0 0 10px">' + esc(o.items.map(function (i) { return i.qty + ' x ' + i.name; }).join(', ')) + '</p><div class="actions"><button class="btn btn-red btn-sm" type="button" data-reorder="' + o.id + '">Reorder</button><a class="btn btn-ghost btn-sm" href="#/order/' + o.id + '">' + (o.status === 'done' || o.status === 'cancelled' ? 'Details' : 'Track') + '</a><button class="linkbtn" type="button" data-receipt="' + o.id + '">Receipt</button></div></div>';
        }).join('') : '<p>No orders yet.</p><a class="btn btn-ink" href="#menu" data-close>Go to the menu</a>');
    } else if ((m = h.match(/^#\/order\/([A-Z0-9-]+)$/))) {
      cur = '#/orders';
      var o = s.orders.filter(function (x) { return x.id === m[1]; })[0];
      body = !o ? '<h1 id="app-h" tabindex="-1">Order not found</h1><p>We could not find order ' + esc(m[1]) + ' on this device.</p>' :
        '<h1 id="app-h" tabindex="-1">Order ' + o.id + '</h1><p class="note">' + (o.type === 'delivery' ? 'Delivery to ' + esc(o.address) : 'Pick-up from 9 Marigold Lane') + '. ' + esc(o.timeLabel || '') + '.</p><div id="trk">' + trackerHTML(o) + '</div>' +
        '<div class="card"><h3>What you ordered</h3><ul class="lines">' + o.items.map(function (i) { return '<li class="line"><div><div class="nm">' + i.qty + ' x ' + esc(i.name) + '</div>' + (i.notes ? '<div class="sub">' + esc(i.notes) + '</div>' : '') + '</div><span>' + V.money(i.qty * i.price) + '</span></li>'; }).join('') + '</ul><div class="totals"><div class="grand"><span>Total paid</span><span>' + V.money(o.total) + '</span></div><div class="gst"><span>Includes GST of</span><span>' + V.money(o.total / 11) + '</span></div></div><div class="actions"><button class="btn btn-ghost btn-sm" type="button" data-receipt="' + o.id + '">Download receipt</button><button class="btn btn-red btn-sm" type="button" data-reorder="' + o.id + '">Reorder</button></div></div>' +
        '<p class="note">The status here comes from the kitchen screen (the staff view). If no kitchen screen is open, it moves along on its own so you can see the whole journey.</p>';
    } else if (h === '#/bookings') {
      cur = '#/bookings';
      var bs = myBookings(s), up = bs.filter(upcoming), past = bs.filter(function (b) { return !upcoming(b); });
      var bcard = function (b) { return '<div class="card"><div class="panel-head" style="margin-bottom:6px"><h3 style="margin:0">' + V.fmtDay(b.date) + ', ' + V.fmtTime(hhmmToT(b.time)) + '</h3><span class="status ' + (b.status === 'booked' ? 'ready' : b.status === 'cancelled' ? 'cancelled' : 'done') + '">' + { booked: 'Booked', seated: 'Seated', noshow: 'No-show', cancelled: 'Cancelled' }[b.status] + '</span></div><p class="note" style="margin:0 0 10px">' + b.id + ', ' + b.party + ' people, ' + esc(SEATS[b.seating] || b.seating) + (b.deposit ? ', deposit ' + V.money(b.deposit.amount) : '') + '</p>' + (upcoming(b) ? '<div class="actions"><a class="btn btn-ink btn-sm" href="#/booking/' + b.id + '">Change or cancel</a><button class="linkbtn" type="button" data-ics="' + b.id + '">Add to calendar</button></div>' : '') + '</div>'; };
      body = '<h1 id="app-h" tabindex="-1">Your bookings</h1>' + (a ? '' : '<p class="note">Showing bookings made on this device. Have a reference? <a href="#/manage">Find a booking</a>.</p>') +
        '<h3 style="margin:18px 0 10px">Upcoming</h3>' + (up.length ? up.map(bcard).join('') : '<p>No upcoming bookings. <a href="#book" data-close>Book a table</a>.</p>') +
        (past.length ? '<h3 style="margin:22px 0 10px">Past and cancelled</h3>' + past.map(bcard).join('') : '');
    } else if (h === '#/manage') {
      cur = '#/bookings';
      body = '<h1 id="app-h" tabindex="-1">Find your booking</h1><p>Enter the reference from your confirmation and the mobile you booked with.</p><form id="mg-form" novalidate><div class="alert err" id="mg-err"' + (mg.err ? '' : ' hidden') + '>' + esc(mg.err) + '</div><div class="row2"><div class="field"><label for="mg-ref">Booking reference</label><input id="mg-ref" name="ref" placeholder="VLB-4H2Q" autocapitalize="characters" value="' + esc(mg.ref || '') + '"></div><div class="field"><label for="mg-mob">Mobile</label><input id="mg-mob" name="mob" type="tel" autocomplete="tel"></div></div><button class="btn btn-red" type="submit">Find booking</button></form>' +
        (s.mine.bookings.length ? '<p class="note" style="margin-top:18px">Made a booking on this device? <a href="#/bookings">See your bookings</a>.</p>' : '');
    } else if ((m = h.match(/^#\/booking\/([A-Z0-9-]+)$/))) {
      cur = '#/bookings';
      var b = s.bookings.filter(function (x) { return x.id === m[1]; })[0];
      var mineB = b && (s.mine.bookings.indexOf(b.id) > -1 || (s.user && b.email === s.user) || verified[b.id]);
      if (!b || !mineB) { mg.ref = m[1]; location.replace('#/manage'); return; }
      body = '<h1 id="app-h" tabindex="-1">Booking ' + b.id + '</h1>' + (mg.msg ? '<p class="alert ok" role="status" tabindex="-1" id="mg-msg">' + esc(mg.msg) + '</p>' : '') + bookingDL(b) + (b.deposit ? '<p class="note">Deposit ' + V.money(b.deposit.amount) + (b.status === 'cancelled' ? (b.deposit.refunded ? ', refunded (test mode).' : ', kept: cancelled within 24 hours.') : ', paid (test mode).') + '</p>' : '');
      if (b.status !== 'booked') body += '<p><span class="status ' + (b.status === 'cancelled' ? 'cancelled' : 'done') + '">' + { seated: 'Seated', noshow: 'No-show', cancelled: 'Cancelled' }[b.status] + '</span></p><div class="actions"><a class="btn btn-ink" href="#book" data-close>Book again</a></div>';
      else if (mg.mode === 'change') body += changeHTML(b);
      else if (mg.mode === 'cancel') {
        var hrs = (new Date(V.parseKey(b.date).getTime() + hhmmToT(b.time) * 60000) - V.sydNow()) / 3600000;
        body += '<div class="card"><h3>Cancel this booking?</h3><p>' + (b.deposit ? (hrs >= 24 ? 'You are more than 24 hours out, so your ' + V.money(b.deposit.amount) + ' deposit is refunded in full.' : 'This is within 24 hours, so the deposit is kept, as per our policy.') : 'There is no charge to cancel.') + '</p><div class="actions"><button class="btn btn-red" type="button" data-cancel-yes="' + b.id + '">Cancel booking</button><button class="linkbtn" type="button" data-mg="">Keep my booking</button></div></div>';
      } else body += '<div class="actions"><button class="btn btn-ink" type="button" data-mg="change">Change time or party size</button><button class="btn btn-ghost" type="button" data-mg="cancel">Cancel booking</button><button class="linkbtn" type="button" data-ics="' + b.id + '">Add to calendar</button></div>';
    } else { location.replace('#/account'); return; }
    app.innerHTML = appShell(cur, body);
    if (mg.mode === 'change' && $('#ch-form')) changeWire(s.bookings.filter(function (x) { return location.hash === '#/booking/' + x.id; })[0]);
    if (focus) { var hd = $('#mg-msg') || $('#app-h'); if (hd) hd.focus(); app.scrollTop = 0; }
  }
  function changeHTML(b) {
    var days = []; for (var i = 0; i < 60; i++) { var d = new Date(today); d.setDate(d.getDate() + i); var k = V.dayKey(d); if (d.getDay() !== 1) days.push(k); }
    return '<div class="card"><h3>Change your booking</h3><form id="ch-form" novalidate><div class="row3"><div class="field"><label for="ch-date">Date</label><select id="ch-date" name="date">' + days.map(function (k) { return '<option value="' + k + '"' + (k === b.date ? ' selected' : '') + '>' + V.fmtDay(k) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="ch-party">People</label><select id="ch-party" name="party">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option' + (n === b.party ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="ch-time">Time</label><select id="ch-time" name="time"></select></div></div><p class="note" id="ch-note"></p><div id="ch-pay"></div><div class="actions" id="ch-acts"><button class="btn btn-red" type="submit">Save changes</button><button class="linkbtn" type="button" data-mg="">Never mind</button></div></form></div>';
  }
  function changeWire(b) {
    var f = $('#ch-form'), ts = f.elements.time;
    function fill() {
      var k = f.elements.date.value, p = +f.elements.party.value, cur = ts.value || (k === b.date ? b.time : '');
      var sl = V.slotsFor(k, p).filter(function (x) { return (x.status === 'open' || x.status === 'last') || (k === b.date && tToHHMM(x.t) === b.time); });
      ts.innerHTML = sl.length ? sl.map(function (x) { var v = tToHHMM(x.t); return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + x.label + (x.status === 'last' ? ', last table' : '') + '</option>'; }).join('') : '<option value="">No tables that day</option>';
      var need = p >= 6 ? p * 20 : 0, have = b.deposit ? b.deposit.amount : 0, note = '';
      if (need > have) note = 'Groups of 6 or more pay A$20 a head. You will pay the difference, ' + V.money(need - have) + ', when you save.';
      else if (have > need) note = need ? 'We will refund ' + V.money(have - need) + ' of your deposit.' : 'We will refund your ' + V.money(have) + ' deposit.';
      $('#ch-note').textContent = note;
    }
    f.elements.date.onchange = function () { ts.value = ''; fill(); }; f.elements.party.onchange = fill; fill();
    f.onsubmit = function (e) {
      e.preventDefault();
      var k = f.elements.date.value, p = +f.elements.party.value, t = ts.value;
      if (!t) { $('#ch-note').textContent = 'Choose a day with a free table.'; ts.focus(); return; }
      var need = p >= 6 ? p * 20 : 0, have = b.deposit ? b.deposit.amount : 0;
      function save(extra) {
        V.update(function (s) { s.bookings.forEach(function (x) { if (x.id === b.id) { x.date = k; x.time = t; x.party = p; x.updatedAt = nowISO(); if (need) x.deposit = { amount: need, paid: true, method: extra ? extra.method : (x.deposit && x.deposit.method) || 'card' }; else delete x.deposit; } }); });
        mg.mode = ''; mg.msg = 'Booking updated: ' + V.fmtDayLong(k) + ', ' + V.fmtTime(hhmmToT(t)) + ', ' + p + ' people.' + (have > need ? ' ' + V.money(have - need) + ' refunded (test mode).' : '');
        renderApp(true); renderChips(); mg.msg = '';
      }
      if (need > have) { $('#ch-acts').hidden = true; payment($('#ch-pay'), need - have, 'Pay ' + V.money(need - have) + ' and save', save); $('#ch-pay input').focus(); }
      else save(null);
    };
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('a,button'); if (!t) return;
    if (t.hasAttribute('data-close')) { var href = t.getAttribute('href'); e.preventDefault(); closeApp(); if (href && href !== '#top') { var tg = $(href); if (tg) tg.scrollIntoView(); } else if (href === '#top') window.scrollTo(0, 0); return; }
    if (t.hasAttribute('data-si-back')) { signin.step = 'email'; renderApp(true); }
    else if (t.hasAttribute('data-signout')) { V.update(function (s) { s.user = null; }); signin = { step: 'email', email: '', code: '' }; renderApp(true); renderChips(); renderRecent(); }
    else if (t.dataset.addrDel) { V.update(function (s) { s.accounts[s.user].addresses.splice(+t.dataset.addrDel, 1); }); renderApp(); }
    else if (t.dataset.favAdd) { setQty(t.dataset.favAdd, cartQty(t.dataset.favAdd) + 1); t.textContent = 'Added'; }
    else if (t.dataset.reorder) reorder(t.dataset.reorder);
    else if (t.dataset.receipt) receipt(t.dataset.receipt);
    else if (t.dataset.ics) ics(t.dataset.ics);
    else if (t.hasAttribute('data-mg')) { mg.mode = t.dataset.mg; renderApp(); var fx = $('#ch-date') || $('[data-cancel-yes]') || $('#app-h'); if (fx) fx.focus(); }
    else if (t.dataset.cancelYes) {
      var id = t.dataset.cancelYes, refunded = false;
      V.update(function (s) { s.bookings.forEach(function (x) { if (x.id === id) { var hrs = (new Date(V.parseKey(x.date).getTime() + hhmmToT(x.time) * 60000) - V.sydNow()) / 3600000; x.status = 'cancelled'; x.updatedAt = nowISO(); if (x.deposit) { x.deposit.refunded = hrs >= 24; refunded = x.deposit.refunded; } } }); });
      mg.mode = ''; mg.msg = 'Booking cancelled.' + (refunded ? ' Your deposit is refunded (test mode).' : ''); renderApp(true); renderChips(); mg.msg = '';
    }
  });
  app.addEventListener('submit', function (e) {
    var f = e.target; if (f.hasAttribute('data-card')) return; e.preventDefault();
    if (f.id === 'si-form') {
      var em = $('#si-email').value.trim();
      if (!EMAIL.test(em)) { $('#si-email').setAttribute('aria-invalid', 'true'); $('#si-e').textContent = 'Enter an email address, like you@example.com.'; $('#si-email').focus(); return; }
      signin = { step: 'code', email: em.toLowerCase(), code: String(100000 + Math.floor(Math.random() * 900000)) }; renderApp(true); $('#si-code').focus();
    } else if (f.id === 'code-form') {
      var c = $('#si-code').value.replace(/\D/g, '');
      if (c !== signin.code) { $('#si-code').setAttribute('aria-invalid', 'true'); $('#code-e').textContent = c.length !== 6 ? 'Enter all six digits.' : 'That code does not match. Check it and try again.'; $('#si-code').focus(); return; }
      V.update(function (s) { if (!s.accounts[signin.email]) s.accounts[signin.email] = { name: '', mobile: '', addresses: [], diet: [], createdAt: nowISO() }; s.user = signin.email; });
      mg.msg = 'You are signed in.'; renderApp(true); mg.msg = ''; renderChips(); renderRecent(); applyDiet();
    } else if (f.id === 'pf-form') {
      var mob = f.elements.mobile.value.trim();
      if (mob && !MOBILE.test(cleanMobile(mob))) { f.elements.mobile.setAttribute('aria-invalid', 'true'); $('#pf-mobile-e').textContent = 'Enter an Australian mobile, like 0412 345 678.'; f.elements.mobile.focus(); return; }
      var diet = $$('[name=diet]:checked', f).map(function (x) { return x.value; });
      V.update(function (s) { var a = s.accounts[s.user]; a.name = f.elements.name.value.trim(); a.mobile = cleanMobile(mob); a.diet = diet; });
      mg.msg = 'Profile saved.'; renderApp(true); mg.msg = ''; renderChips(); renderRecent(); applyDiet();
    } else if (f.id === 'ad-form') {
      var st = f.elements.street.value.trim(), sb = f.elements.suburb.value.trim(), pc = f.elements.pc.value.trim();
      if (!st || !sb || !/^\d{4}$/.test(pc)) { $('#ad-e').textContent = 'Enter a street, suburb and four-digit postcode.'; f.elements.street.focus(); return; }
      V.update(function (s) { s.accounts[s.user].addresses.push({ street: st, suburb: sb, postcode: pc }); });
      mg.msg = V.DELIVERY[pc] ? 'Address saved.' : 'Address saved. We do not deliver to ' + pc + ' yet, but pick-up works.'; renderApp(true); mg.msg = '';
    } else if (f.id === 'mg-form') {
      var r = f.elements.ref.value.trim().toUpperCase(), mb = cleanMobile(f.elements.mob.value), s2 = V.load();
      mg.ref = r;
      var b = s2.bookings.filter(function (x) { return x.id === r && cleanMobile(x.mobile).slice(-9) === mb.slice(-9) && mb.length >= 9; })[0];
      if (!b) { mg.err = 'We could not find a booking with that reference and mobile. Check both and try again.'; renderApp(); $('#mg-err').tabIndex = -1; $('#mg-err').focus(); mg.err = ''; return; }
      verified[b.id] = true; mg.mode = ''; location.hash = '#/booking/' + b.id;
    }
  });
  app.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeApp(); });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-route]'); if (t) location.hash = t.dataset.route; });
  window.addEventListener('hashchange', route);

  function applyDiet() {
    var a = acct(); if (!a || !a.diet || !a.diet.length) return;
    filt.diet = a.diet.slice();
    $$('[data-diet]').forEach(function (b) { b.setAttribute('aria-pressed', String(filt.diet.indexOf(b.dataset.diet) > -1)); });
    renderBays();
  }

  /* ============ LIVE SYNC with the staff view, plus a fallback timer ============ */
  window.addEventListener('storage', function (e) {
    if (e.key && e.key.indexOf(V.P) !== 0) return;
    renderBays(); afterCart(); renderChips(); renderRecent();
    if (ov === 'done' || ov === 'cart') renderOrder();
    if (appOpen && /^#\/(order\/|orders|bookings)/.test(location.hash)) renderApp();
  });
  var FLOW = { pickup: ['new', 'cooking', 'ready', 'done'], delivery: ['new', 'cooking', 'ready', 'out', 'done'] };
  var WAIT = { new: 45, cooking: 40, ready: 30, out: 35 };
  function autoTick() {
    var changed = false;
    V.update(function (s) {
      s.orders.forEach(function (o) {
        if (s.mine.orders.indexOf(o.id) < 0 || o.status === 'done' || o.status === 'cancelled') return;
        var untouched = o.updatedAt === o.createdAt || o.updatedAt === o.autoAt;
        if (!untouched) return;
        if ((Date.now() - Date.parse(o.updatedAt)) / 1000 < WAIT[o.status]) return;
        var fl = FLOW[o.type] || FLOW.pickup, nx = fl[fl.indexOf(o.status) + 1]; if (!nx) return;
        var now = nowISO(); o.status = nx; o.updatedAt = o.autoAt = now; if (nx === 'cooking') o.prepMins = 15; o.log = o.log || {}; o.log[nx] = now; changed = true;
      });
      // keep a log of kitchen-made changes too, for the timeline
      s.orders.forEach(function (o) { if (s.mine.orders.indexOf(o.id) > -1) { o.log = o.log || {}; if (!o.log[o.status]) { o.log[o.status] = o.updatedAt; changed = true; } } });
    });
    if (changed) { renderChips(); renderRecent(); if (ov === 'done') renderOrder(); if (appOpen && /^#\/order/.test(location.hash)) renderApp(); }
  }
  setInterval(autoTick, 3000);

  /* ============ START ============ */
  renderBays(); afterCart(); renderOrder(); renderBook(); renderChips(); renderRecent(); applyDiet(); route();
})();
