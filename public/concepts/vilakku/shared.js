/* Vilakku demo: shared data and state. Sample design by Oceanalt. Vilakku is a fictional restaurant.
   All state lives in localStorage under one key (vilakku.v1). Every access is wrapped in try/catch. */
(function (g) {
  'use strict';
  var P = 'vilakku:';
  // field in the in-memory state -> localStorage key (shared contract with the staff page)
  var KEYS = { cart: 'cart', orders: 'orders', bookings: 'bookings', user: 'user', accounts: 'accounts', favs: 'favs', menu: 'menu-overrides', enquiries: 'enquiries', mine: 'mine' };
  var DEF = { cart: [], orders: [], bookings: [], user: null, accounts: {}, favs: [], menu: {}, enquiries: [], mine: { orders: [], bookings: [] } };
  var mem = {}, last = {};
  function rd(k) { try { var v = localStorage.getItem(P + k); if (v != null) return JSON.parse(v); } catch (e) {} return mem[k] !== undefined ? JSON.parse(mem[k]) : undefined; }
  function wr(k, v) {
    var j = JSON.stringify(v); mem[k] = j;
    if (last[k] === j) return false;
    last[k] = j;
    try { localStorage.setItem(P + k, j); } catch (e) {}
    return true;
  }
  function load() {
    var s = {};
    for (var f in KEYS) { var v = rd(KEYS[f]); s[f] = v === undefined || v === null && f !== 'user' ? JSON.parse(JSON.stringify(DEF[f])) : v; last[KEYS[f]] = JSON.stringify(s[f]); }
    if (!Array.isArray(s.orders)) s.orders = []; if (!Array.isArray(s.bookings)) s.bookings = []; if (!Array.isArray(s.cart)) s.cart = [];
    if (!s.menu || typeof s.menu !== 'object') s.menu = {};
    if (!s.mine || !Array.isArray(s.mine.orders)) s.mine = { orders: [], bookings: [] };
    return s;
  }
  function save(s) {
    var changed = false;
    for (var f in KEYS) if (wr(KEYS[f], s[f])) changed = true;
    if (changed) try { window.dispatchEvent(new Event('demo-sync')); } catch (e) {}
  }
  function update(fn) { var s = load(); fn(s); save(s); return s; }
  function onChange(fn) {
    try {
      g.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf(P) === 0) fn(); });
      g.addEventListener('demo-sync', function () { fn(); });
    } catch (e) {}
  }
  function publishMenu() {
    try { localStorage.setItem(P + 'menu', JSON.stringify(MENU.map(function (d) { return { id: d.id, name: d.name, category: catName(d.cat), price: d.price, diet: d.diet, dineIn: !!d.dineIn }; }))); } catch (e) {}
  }
  function catName(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].name; return id; }

  var MENU = [
    // Tiffin
    { id: 't1', cat: 'tiffin', name: 'Masala dosa', desc: 'Rice and lentil crêpe folded over potato and onion masala. Sambar and two chutneys.', price: 19, diet: ['V', 'GF'], spice: 1 },
    { id: 't2', cat: 'tiffin', name: 'Ghee roast dosa', desc: 'Paper thin, roasted in ghee and rolled into a tall cone.', price: 21, diet: ['V', 'GF'], spice: 0 },
    { id: 't3', cat: 'tiffin', name: 'Mysore masala dosa', desc: 'Red chilli and garlic chutney spread inside, then the potato masala.', price: 21, diet: ['V', 'GF'], spice: 2 },
    { id: 't4', cat: 'tiffin', name: 'Idli, three', desc: 'Steamed rice cakes with sambar and coconut chutney.', price: 14, diet: ['VG', 'GF'], spice: 1 },
    { id: 't5', cat: 'tiffin', name: 'Medu vada, two', desc: 'Urad dal fritters, crisp outside and soft in. Dunk them in the sambar.', price: 13, diet: ['VG', 'GF'], spice: 1 },
    { id: 't6', cat: 'tiffin', name: 'Onion and chilli uttapam', desc: 'Thick rice pancake with onion, green chilli and coriander cooked in.', price: 18, diet: ['VG', 'GF'], spice: 2 },
    { id: 't7', cat: 'tiffin', name: 'Appam with vegetable stew', desc: 'Lacy rice hoppers, soft in the middle. Mild coconut milk stew.', price: 22, diet: ['VG', 'GF'], spice: 1 },
    // Banana leaf
    { id: 'b1', cat: 'leaf', name: 'Vegetarian leaf meal', desc: 'Rice, sambar, rasam, two poriyal, kootu, avial, appalam, pickle, curd and payasam.', price: 36, diet: ['V', 'GF'], spice: 1, dineIn: true },
    { id: 'b2', cat: 'leaf', name: 'Leaf meal with chicken and fish', desc: 'The vegetarian meal plus Chettinad chicken and meen kuzhambu.', price: 44, diet: ['GF'], spice: 2, dineIn: true },
    { id: 'b3', cat: 'leaf', name: 'Small leaf, for under 12s', desc: 'Rice, dal, one poriyal, appalam, curd and a little payasam.', price: 18, diet: ['V', 'GF'], spice: 0, dineIn: true },
    { id: 'b4', cat: 'leaf', name: 'Kerala sadya, first Sunday', desc: 'The long Kerala feast. Over twenty dishes on the one leaf. First Sunday of the month.', price: 52, diet: ['V', 'GF'], spice: 1, dineIn: true },
    // Curries
    { id: 'c1', cat: 'curries', name: 'Chettinad chicken', desc: 'Black pepper, kalpasi, fennel and roasted coconut. Properly hot.', price: 29, diet: ['GF'], spice: 3 },
    { id: 'c2', cat: 'curries', name: 'Kerala fish moilee', desc: 'Barramundi in turmeric and coconut milk with curry leaves and green chilli.', price: 32, diet: ['GF'], spice: 1 },
    { id: 'c3', cat: 'curries', name: 'Meen kuzhambu', desc: 'Madurai-style tamarind fish curry, cooked and served in the clay pot.', price: 31, diet: ['GF'], spice: 2 },
    { id: 'c4', cat: 'curries', name: 'Avial', desc: 'Mixed vegetables in yoghurt and coconut, finished with coconut oil.', price: 22, diet: ['V', 'GF'], spice: 1 },
    { id: 'c5', cat: 'curries', name: 'Kootu', desc: 'Moong dal with snake gourd, cumin and a little coconut.', price: 20, diet: ['VG', 'GF'], spice: 0 },
    { id: 'c6', cat: 'curries', name: 'Mutton sukka', desc: 'Goat dry-roasted with Chettinad masala until it clings.', price: 34, diet: ['GF'], spice: 3 },
    // Rice and breads
    { id: 'r1', cat: 'rice', name: 'Lemon rice', desc: 'Curry leaves, mustard seed, turmeric and roasted peanuts.', price: 12, diet: ['VG', 'GF', 'N'], spice: 1 },
    { id: 'r2', cat: 'rice', name: 'Bisi bele bath', desc: 'Karnataka rice and toor dal with vegetables, ghee and cashew.', price: 18, diet: ['V', 'GF', 'N'], spice: 2 },
    { id: 'r3', cat: 'rice', name: 'Malabar parotta, two', desc: 'Layered and flaky. Hand beaten, then crushed so the layers open.', price: 9, diet: ['V'], spice: 0 },
    { id: 'r4', cat: 'rice', name: 'Curd rice', desc: 'Yoghurt rice with ginger, green chilli and pomegranate.', price: 11, diet: ['V', 'GF'], spice: 0 },
    { id: 'r5', cat: 'rice', name: 'Steamed ponni rice', desc: 'Plain short-grain rice from Tamil Nadu.', price: 6, diet: ['VG', 'GF'], spice: 0 },
    // Sweets
    { id: 's1', cat: 'sweets', name: 'Paal payasam', desc: 'Rice slow-cooked in milk with cardamom and fried cashew.', price: 10, diet: ['V', 'GF', 'N'], spice: 0 },
    { id: 's2', cat: 'sweets', name: 'Mysore pak', desc: 'Gram flour and ghee fudge. Three pieces.', price: 9, diet: ['V', 'GF'], spice: 0 },
    { id: 's3', cat: 'sweets', name: 'Rava kesari', desc: 'Semolina with saffron, cashew and raisins.', price: 9, diet: ['V', 'N'], spice: 0 },
    { id: 's4', cat: 'sweets', name: 'Elaneer payasam', desc: 'Tender coconut and coconut milk, served cold.', price: 12, diet: ['V', 'GF'], spice: 0 },
    // Drinks
    { id: 'd1', cat: 'drinks', name: 'Filter coffee', desc: 'Chicory-blend decoction and hot milk, in a brass dabarah and tumbler.', price: 6, diet: ['V', 'GF'], spice: 0 },
    { id: 'd2', cat: 'drinks', name: 'Neer mor', desc: 'Thin spiced buttermilk with ginger, green chilli and curry leaf.', price: 6, diet: ['V', 'GF'], spice: 1 },
    { id: 'd3', cat: 'drinks', name: 'Nannari sherbet', desc: 'Sarsaparilla root syrup with lime and soda.', price: 7, diet: ['VG', 'GF'], spice: 0 },
    { id: 'd4', cat: 'drinks', name: 'Panakam', desc: 'Jaggery water with dry ginger and cardamom.', price: 7, diet: ['VG', 'GF'], spice: 0 },
    { id: 'd5', cat: 'drinks', name: 'Rose milk', desc: 'Cold milk with rose syrup.', price: 7, diet: ['V', 'GF'], spice: 0 }
  ];
  var CATS = [
    { id: 'tiffin', name: 'Tiffin', note: 'From the tawa and the steamer.' },
    { id: 'leaf', name: 'Banana-leaf meals', note: 'Weekend lunch, dine in only.' },
    { id: 'curries', name: 'Curries', note: 'Tamil Nadu, Kerala and Chettinad.' },
    { id: 'rice', name: 'Rice and breads', note: 'Something to carry the curry.' },
    { id: 'sweets', name: 'Sweets', note: 'Small and rich.' },
    { id: 'drinks', name: 'Drinks', note: 'Coffee, buttermilk and coolers.' }
  ];
  var DIET = { V: 'Vegetarian', VG: 'Vegan', GF: 'Gluten free', N: 'Contains nuts' };

  function dish(id, s) {
    var d = null;
    for (var i = 0; i < MENU.length; i++) if (MENU[i].id === id) d = MENU[i];
    if (!d) return null;
    var o = (s || load()).menu[id] || {};
    var c = {}; for (var k in d) c[k] = d[k];
    if (typeof o.price === 'number' && o.price > 0) c.price = o.price;
    c.soldOut = !!o.soldOut;
    return c;
  }

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function sydNow() {
    try {
      var f = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    } catch (e) { return new Date(); }
  }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { var a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'pm' : 'am', h12 = h % 12 || 12;
    return h12 + (m ? '.' + pad(m) : '') + ' ' + ap;
  }
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDay(k) { var d = parseKey(k); return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  function fmtDayLong(k) { var d = parseKey(k); return DOWL[d.getDay()] + ' ' + d.getDate() + ' ' + MONL[d.getMonth()]; }
  function money(n) { return 'A$' + (Math.round(n * 100) / 100).toFixed(2); }
  function price(n) { return 'A$' + (n % 1 ? n.toFixed(2) : String(n)); }
  function hash(str) { var h = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ref(prefix, taken) {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r;
    do { r = prefix + '-'; for (var i = 0; i < 4; i++) r += A[Math.floor(Math.random() * A.length)]; } while (taken && taken.indexOf(r) > -1);
    return r;
  }
  // Slots: lunch Sat/Sun 12 to 2.30, dinner Tue to Sun 5.30 to 9.15 (kitchen closes 10).
  function slotsFor(key, party) {
    var d = parseKey(key), dow = d.getDay(); if (dow === 1) return [];
    var now = sydNow(), out = [];
    function add(svc, a, b) {
      for (var t = a; t <= b; t += 15) {
        var at = new Date(d); at.setHours(Math.floor(t / 60), t % 60, 0, 0);
        var st;
        if (at - now < 60 * 60000) st = 'past';
        else {
          var v = hash(key + 'T' + t) % 100, big = party >= 6 ? 14 : party >= 4 ? 6 : 0;
          st = v < 15 + big ? 'full' : v < 27 + big ? 'last' : 'open';
        }
        out.push({ svc: svc, t: t, label: fmtTime(t), status: st });
      }
    }
    if (dow === 0 || dow === 6) add('lunch', 720, 870);
    add('dinner', 1050, 1275);
    return out;
  }
  function isOpenAt(d) {
    var dow = d.getDay(), t = d.getHours() * 60 + d.getMinutes();
    if (dow === 1) return false;
    if ((dow === 0 || dow === 6) && t >= 720 && t < 900) return true;
    return t >= 1050 && t < 1290; // orders until 9.30 pm
  }
  var ORDER_STEPS = ['new', 'cooking', 'ready', 'out', 'done'];
  function statusLabel(o) {
    var del = o.type === 'delivery';
    return { new: 'Received', cooking: 'Cooking', ready: del ? 'Packed, waiting for the driver' : 'Ready for pick-up', out: 'Out for delivery', done: del ? 'Delivered' : 'Collected', cancelled: 'Cancelled' }[o.status] || o.status;
  }
  var DELIVERY = { '2150': 'Harris Park and Parramatta', '2151': 'North Parramatta', '2142': 'Granville', '2145': 'Westmead', '2116': 'Rydalmere', '2152': 'Northmead', '2117': 'Dundas' };

  g.V = {
    P: P, publishMenu: publishMenu, catName: catName, load: load, save: save, update: update, onChange: onChange,
    MENU: MENU, CATS: CATS, DIET: DIET, dish: dish, DELIVERY: DELIVERY,
    sydNow: sydNow, dayKey: dayKey, parseKey: parseKey, fmtTime: fmtTime, fmtDay: fmtDay, fmtDayLong: fmtDayLong,
    money: money, price: price, hash: hash, esc: esc, ref: ref, slotsFor: slotsFor, isOpenAt: isOpenAt,
    ORDER_STEPS: ORDER_STEPS, statusLabel: statusLabel, pad: pad, DOW: DOW, MON: MON
  };
})(window);
