/* Alder House Medical: shared demo core for the patient site and the reception board.
   Sample design by Oceanalt. Fictional clinic. Everything lives in this browser's localStorage under "alder:". */
(function (w) {
  'use strict';
  var A = {};

  /* ---------- data ---------- */
  A.CLINIC = { name: 'Alder House Medical', address: '27 Fenwick Lane, Paddington NSW 2021', phone: '(02) 5550 4120', abn: 'Sample only' };
  var GPS = ['okafor', 'lindqvist', 'tan', 'mehta', 'haddad'];
  A.PRACS = [
    { id: 'okafor', name: 'Dr Amara Okafor', short: 'Dr Okafor', role: 'General practitioner', init: 'AO', tone: 't-forest', room: 1, langs: 'English, Igbo', interests: "Women's health, skin checks and long-term conditions", days: { 1: [480, 960], 2: [480, 960], 4: [480, 960], 5: [480, 960] } },
    { id: 'lindqvist', name: 'Dr Hugo Lindqvist', short: 'Dr Lindqvist', role: 'General practitioner', init: 'HL', tone: 't-oak', room: 2, langs: 'English, Swedish', interests: "Travel medicine, men's health and sport", days: { 1: [600, 1080], 3: [600, 1080], 4: [600, 1080], 6: [540, 780] } },
    { id: 'tan', name: 'Dr Mei Lin Tan', short: 'Dr Tan', role: 'General practitioner', init: 'MT', tone: 't-heather', room: 3, langs: 'English, Mandarin, Cantonese', interests: "Children's health, families and mental health", days: { 2: [480, 1020], 3: [480, 1020], 5: [480, 1020], 6: [540, 780] } },
    { id: 'mehta', name: 'Dr Rohan Mehta', short: 'Dr Mehta', role: 'General practitioner', init: 'RM', tone: 't-moss', room: 4, langs: 'English, Hindi, Gujarati', interests: "Skin checks, men's health and travel", days: { 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 5: [540, 1080] } },
    { id: 'haddad', name: 'Dr Nadia Haddad', short: 'Dr Haddad', role: 'General practitioner', init: 'NH', tone: 't-clay', room: 5, langs: 'English, Arabic, French', interests: "Women's health, pregnancy and mental health", days: { 2: [510, 930], 4: [510, 930], 5: [510, 930] } },
    { id: 'marchetti', name: 'Sofia Marchetti', short: 'Sofia', role: 'Physiotherapist', init: 'SM', tone: 't-sage', room: 6, langs: 'English, Italian', interests: 'Back and neck pain, running injuries and recovery after surgery', days: { 1: [480, 1080], 3: [480, 1080], 4: [480, 1080], 6: [540, 780] } }
  ];
  A.SERVICES = [
    { id: 'gp-standard', name: 'Standard GP consultation', dur: 15, fee: 95, tele: true, group: 'gp', desc: 'For one straightforward concern, a script review or a follow-up.', pracs: GPS },
    { id: 'gp-long', name: 'Long GP consultation', dur: 30, fee: 165, tele: true, group: 'gp', desc: 'For more than one concern, something new that needs time, or a full check-up.', pracs: GPS },
    { id: 'skin', name: 'Skin check', dur: 30, fee: 150, tele: false, group: 'gp', desc: 'A head-to-toe look at your skin with a dermatoscope, and a plan for anything to watch.', pracs: ['okafor', 'mehta'] },
    { id: 'women', name: "Women's health", dur: 30, fee: 165, tele: true, group: 'gp', desc: 'Cervical screening, contraception, pregnancy planning, menopause and anything else on your mind.', pracs: ['okafor', 'haddad'] },
    { id: 'men', name: "Men's health", dur: 30, fee: 165, tele: true, group: 'gp', desc: 'Heart, prostate and general health checks, with time to ask questions.', pracs: ['lindqvist', 'mehta'] },
    { id: 'children', name: "Children's health", dur: 15, fee: 95, tele: true, group: 'gp', desc: 'For babies, children and teenagers, from immunisations to the odd rash. Under 16s are bulk billed.', pracs: ['tan', 'lindqvist'] },
    { id: 'travel', name: 'Travel and vaccinations', dur: 30, fee: 150, tele: false, group: 'more', desc: 'Advice before you go and the vaccines you need. Vaccines are charged separately.', pracs: ['lindqvist', 'mehta'] },
    { id: 'physio', name: 'Physiotherapy', dur: 45, fee: 135, tele: false, group: 'more', desc: 'An assessment and treatment plan for back, neck, joint and sports injuries.', pracs: ['marchetti'] },
    { id: 'mhcp', name: 'Mental health care plan', dur: 45, fee: 220, tele: true, group: 'more', desc: "A longer visit to talk about how you're going and, if it helps, set up a plan and referral to a psychologist.", pracs: ['tan', 'haddad'] }
  ];
  A.PRAC = {}; A.SVC = {};
  A.PRACS.forEach(function (p) { A.PRAC[p.id] = p; });
  A.SERVICES.forEach(function (s) { A.SVC[s.id] = s; });
  A.MAX_DAYS = 41; A.MAX_WEEK = 5; A.HOLD_MIN = 10;
  A.STATUS = { booked: 'Booked', 'checked-in': 'Checked in', 'with': 'With practitioner', done: 'Done', 'no-show': 'No-show', cancelled: 'Cancelled' };

  /* ---------- clock (patient page can shift it for the check-in demo) ---------- */
  A.offset = 0;
  A.now = function () { return Date.now() + A.offset; };

  /* ---------- dates ---------- */
  var DN = A.DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MN = A.MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  A.pad = pad;
  A.midnight = function (d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  A.today = function () { return A.midnight(new Date(A.now())); };
  A.addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  A.keyOf = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  A.parseKey = function (k) { var a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
  A.dateAt = function (k, m) { var d = A.parseKey(k); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; };
  A.dayDiff = function (d) { return Math.round((A.midnight(d) - A.today()) / 864e5); };
  A.fmtTime = function (m) { var h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + ':' + pad(mm) + ' ' + (h < 12 ? 'am' : 'pm'); };
  A.fmtShort = function (k) { var d = A.parseKey(k); return DN[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MN[d.getMonth()].slice(0, 3); };
  A.fmtLong = function (k) { var d = A.parseKey(k); return DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()]; };
  A.fmtRel = function (k) { var n = A.dayDiff(A.parseKey(k)); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : A.fmtLong(k); };
  A.money = function (n) { return '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); };
  A.monday = function (d) { var x = A.midnight(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  A.minutesNow = function () { var d = new Date(A.now()); return d.getHours() * 60 + d.getMinutes(); };
  A.parseDob = function (s) {
    var m = String(s || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return null;
    var d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getFullYear() !== +m[3] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[1]) return null;
    return d;
  };
  A.age = function (dob) { var d = typeof dob === 'string' ? A.parseDob(dob) : dob; if (!d) return null; var t = new Date(A.now()); var a = t.getFullYear() - d.getFullYear(); if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--; return a; };

  /* ---------- storage: every access wrapped ---------- */
  var P = 'alder:', mem = {};
  A.storageOk = true;
  A.get = function (k, def) {
    try { var r = w.localStorage.getItem(P + k); if (r == null) return (k in mem) ? mem[k] : def; return JSON.parse(r); }
    catch (e) { A.storageOk = false; return (k in mem) ? mem[k] : def; }
  };
  A.set = function (k, v) {
    mem[k] = v;
    var ok = true;
    try { w.localStorage.setItem(P + k, JSON.stringify(v)); A.storageOk = true; }
    catch (e) { A.storageOk = false; ok = false; }
    try { w.dispatchEvent(new Event('demo-sync')); } catch (e) { }
    return ok;
  };
  A.del = function (k) { delete mem[k]; try { w.localStorage.removeItem(P + k); } catch (e) { } };
  A.isOurKey = function (k) { return !k || k.indexOf(P) === 0; };
  A.list = function (k) { var v = A.get(k, []); return Array.isArray(v) ? v : []; };

  /* appointments are stored in the shared contract shape (scratchpad contract/DATA.md),
     with extra fields this page needs kept alongside. Internally: ref, pid, time in minutes, modality. */
  function hm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function mins(t) { if (typeof t === 'number') return t; var x = String(t || '0:0').split(':'); return (+x[0]) * 60 + (+x[1] || 0); }
  A.hm = hm; A.mins = mins;
  function splitName(n) { var p = String(n || '').trim().split(/\s+/); return { first: p[0] || '', last: p.slice(1).join(' ') }; }
  function fromStore(r) {
    var o = {}; for (var k in r) o[k] = r[k];
    o.ref = r.id || r.ref; o.pid = r.practitionerId || r.pid; o.time = mins(r.time);
    o.modality = r.mode || r.modality || 'in-person';
    o.status = r.status === 'noshow' ? 'no-show' : (r.status || 'booked');
    var pt = r.patient || {};
    if (pt.name && (r.first == null || (r.first + ' ' + r.last).trim() !== pt.name)) { var nm = splitName(pt.name); o.first = nm.first; o.last = nm.last; }
    if (pt.dob) o.dob = pt.dob; if (pt.mobile) o.mobile = A.normMobile(pt.mobile); if (pt.email) o.email = pt.email;
    if (!o.type) o.type = pt.isNew ? 'new' : 'returning';
    if (!o.created) o.created = Date.parse(r.createdAt) || Date.now();
    if (!o.accountMobile) o.accountMobile = o.mobile;
    if (!A.SVC[o.serviceId]) o.serviceId = 'gp-standard';
    if (!A.PRAC[o.pid]) o.pid = A.SVC[o.serviceId].pracs[0];
    return o;
  }
  function toStore(o) {
    var r = {}; for (var k in o) r[k] = o[k];
    var s = A.SVC[o.serviceId], p = A.PRAC[o.pid];
    r.id = o.ref; r.createdAt = new Date(o.created || Date.now()).toISOString();
    r.serviceName = s.name; r.practitionerId = o.pid; r.practitionerName = p.name;
    r.time = hm(o.time); r.mins = s.dur; r.mode = o.modality;
    r.status = o.status === 'no-show' ? 'noshow' : o.status;
    r.patient = { name: (o.first + ' ' + o.last).trim(), dob: o.dob || '', mobile: o.mobile, email: o.email || '', isNew: o.type === 'new' };
    if (o.paid) r.paid = { amount: o.paid.amount, method: o.paid.method, last4: o.paid.last4, id: o.paid.id, at: o.paid.at };
    delete r.ref; delete r.pid; delete r.modality;
    return r;
  }
  A.appts = function () { return A.list('appointments').filter(function (r) { return r && (r.id || r.ref); }).map(fromStore); };
  A.saveAppts = function (a) { return A.set('appointments', a.map(toStore)); };
  A.publishReference = function () {
    A.set('services', A.SERVICES.map(function (s) { return { id: s.id, name: s.name, mins: s.dur, fee: s.fee, modes: s.tele ? ['in-person', 'telehealth'] : ['in-person'] }; }));
    A.set('practitioners', A.PRACS.map(function (p) {
      var ds = Object.keys(p.days).map(Number).sort(), wk = ds.filter(function (d) { return d !== 6; })[0] || ds[0];
      return { id: p.id, name: p.name, role: p.role, days: ds, start: hm(p.days[wk][0]), end: hm(p.days[wk][1]), hours: ds.reduce(function (m, d) { m[d] = [hm(p.days[d][0]), hm(p.days[d][1])]; return m; }, {}) };
    }));
  };
  A.findRef = function (r) {
    r = String(r || '').toUpperCase().replace(/\s/g, '');
    if (/^\d{5}$/.test(r)) r = 'AH-' + r; if (/^AH\d{5}$/.test(r)) r = 'AH-' + r.slice(2);
    return A.appts().filter(function (a) { return a.ref === r; })[0] || null;
  };
  A.updateAppt = function (ref, fn) {
    var all = A.appts(), a = all.filter(function (x) { return x.ref === ref; })[0];
    if (!a) return null; fn(a); a.updated = Date.now(); A.saveAppts(all); return a;
  };
  A.addAppt = function (a) { var all = A.appts(); all.push(a); A.saveAppts(all); return a; };
  A.occupies = function (a) { return a.status !== 'cancelled'; };
  A.newRef = function () { var r; do { r = 'AH-' + (10000 + Math.floor(Math.random() * 90000)); } while (A.findRef(r)); return r; };
  A.uid = function (p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  A.startOf = function (a) { return A.dateAt(a.date, a.time).getTime(); };
  A.endOf = function (a) { return A.startOf(a) + A.SVC[a.serviceId].dur * 60000; };

  /* ---------- availability: deterministic simulation + real bookings + block-outs ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  A.hash = hash;
  A.simBusy = function (pid, k, m) {
    // based on the real calendar day, so both pages agree
    var n = Math.round((A.midnight(A.parseKey(k)) - A.midnight(new Date())) / 864e5);
    var pct = n <= 1 ? 60 : n <= 7 ? 46 : 32;
    return hash(pid + '|' + k + '|' + m) % 100 < pct;
  };
  A.isLunch = function (wd, t, dur) { return wd !== 6 && t < 810 && t + dur > 750; };
  A.TAKEN = {};
  A.blocksFor = function (pid, k) {
    return A.list('blocks').filter(function (b) { return b && (b.practitionerId || b.pid) === pid && b.date === k; }).map(function (b) {
      var st = b.start != null ? mins(b.start) : mins(b.time);
      var en = b.end != null ? mins(b.end) : st + (b.mins || 15);
      return { start: st, end: en };
    });
  };
  A.isPast = function (k, m) { return A.dateAt(k, m).getTime() < A.now() + 30 * 60000; };
  A.slotsFor = function (svc, pid, k, excl) {
    var p = A.PRAC[pid], d = A.parseKey(k), wd = d.getDay(), hrs = p.days[wd], out = [];
    if (!hrs || wd === 0) return out;
    var n = A.dayDiff(d); if (n < 0 || n > A.MAX_DAYS) return out;
    var step = svc.dur === 15 ? 15 : 30;
    var booked = A.appts().filter(function (a) { return A.occupies(a) && a.pid === pid && a.date === k && a.ref !== excl; });
    var blocks = A.blocksFor(pid, k);
    for (var t = hrs[0]; t + svc.dur <= hrs[1]; t += step) {
      if (A.isLunch(wd, t, svc.dur)) continue;
      if (A.isPast(k, t)) continue;
      var ok = true;
      for (var b = t; b < t + svc.dur; b += 15) { if (A.simBusy(pid, k, b)) { ok = false; break; } }
      if (!ok) continue;
      if (booked.some(function (a) { return t < a.time + A.SVC[a.serviceId].dur && a.time < t + svc.dur; })) continue;
      if (blocks.some(function (x) { return t < x.end && x.start < t + svc.dur; })) continue;
      if (A.TAKEN[pid + '|' + k + '|' + t]) continue;
      out.push(t);
    }
    return out;
  };
  A.daySlots = function (svc, sel, k, excl) {
    if (sel !== 'any') return A.slotsFor(svc, sel, k, excl).map(function (t) { return { t: t, pid: sel }; });
    var ps = svc.pracs.slice(), r = hash(k) % ps.length; ps = ps.slice(r).concat(ps.slice(0, r));
    var map = {};
    ps.forEach(function (pid) { A.slotsFor(svc, pid, k, excl).forEach(function (t) { if (!(t in map)) map[t] = pid; }); });
    return Object.keys(map).map(Number).sort(function (a, b) { return a - b; }).map(function (t) { return { t: t, pid: map[t] }; });
  };
  A.nextAvail = function (svc, sel, excl) {
    for (var i = 0; i <= A.MAX_DAYS; i++) { var k = A.keyOf(A.addDays(A.today(), i)); var s = A.daySlots(svc, sel, k, excl); if (s.length) return { date: k, t: s[0].t, pid: s[0].pid }; }
    return null;
  };
  // merged runs of simulated bookings, for the reception board
  A.simRuns = function (pid, k) {
    var p = A.PRAC[pid], wd = A.parseKey(k).getDay(), hrs = p.days[wd], runs = [], cur = null;
    if (!hrs) return runs;
    for (var t = hrs[0]; t < hrs[1]; t += 15) {
      var busy = A.simBusy(pid, k, t) && !A.isLunch(wd, t, 15);
      if (busy) { if (cur && cur.end === t) cur.end = t + 15; else { cur = { start: t, end: t + 15 }; runs.push(cur); } }
    }
    return runs;
  };

  /* ---------- billing ---------- */
  A.isBulk = function (serviceId, dob, concession) {
    if (serviceId === 'physio') return false;
    var age = A.age(dob);
    return !!concession || (age !== null && age < 16);
  };
  A.amountDue = function (a) { return a.bulk ? 0 : A.SVC[a.serviceId].fee; };
  A.billingNote = function (s) { return s.id === 'physio' ? 'Physio is billed privately. Private health extras can be claimed on the spot.' : 'Medicare rebates apply to eligible services. Children under 16 and concession card holders are bulk billed.'; };
  A.payState = function (a) {
    if (a.bulk) return 'bulk';
    if (a.paid) return 'paid';
    return 'due';
  };

  /* ---------- payments (test mode only) ---------- */
  A.digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  A.luhn = function (num) {
    var s = A.digits(num), sum = 0, dbl = false;
    if (s.length < 12) return false;
    for (var i = s.length - 1; i >= 0; i--) { var d = +s[i]; if (dbl) { d *= 2; if (d > 9) d -= 9; } sum += d; dbl = !dbl; }
    return sum % 10 === 0;
  };
  A.brand = function (num) {
    var s = A.digits(num);
    if (/^4/.test(s)) return 'Visa';
    if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(s)) return 'Mastercard';
    if (/^3[47]/.test(s)) return 'American Express';
    return '';
  };
  A.formatCard = function (num) {
    var s = A.digits(num).slice(0, 19);
    if (/^3[47]/.test(s)) return [s.slice(0, 4), s.slice(4, 10), s.slice(10, 15)].filter(Boolean).join(' ');
    return s.replace(/(\d{4})(?=\d)/g, '$1 ');
  };
  A.TEST_OK = '4242424242424242';
  A.TEST_DECLINE = '4000000000000002';
  A.checkCard = function (c) {
    var errs = [], n = A.digits(c.number), br = A.brand(n);
    if (!String(c.name || '').trim()) errs.push(['name', 'Enter the name on the card']);
    if (!n) errs.push(['number', 'Enter a card number']);
    else if (!br) errs.push(['number', 'We take Visa, Mastercard and American Express']);
    else if ((br === 'American Express' ? n.length !== 15 : n.length !== 16) || !A.luhn(n)) errs.push(['number', 'Check the card number. In test mode, use 4242 4242 4242 4242']);
    var m = String(c.exp || '').replace(/\s/g, '').match(/^(\d{2})\/?(\d{2})$/);
    if (!c.exp) errs.push(['exp', 'Enter the expiry date']);
    else if (!m || +m[1] < 1 || +m[1] > 12) errs.push(['exp', 'Expiry must look like MM/YY']);
    else { var now = new Date(A.now()); var ey = 2000 + +m[2], em = +m[1]; if (ey < now.getFullYear() || (ey === now.getFullYear() && em < now.getMonth() + 1)) errs.push(['exp', 'This card has expired']); }
    var cv = A.digits(c.cvc), need = br === 'American Express' ? 4 : 3;
    if (!c.cvc) errs.push(['cvc', 'Enter the security code']);
    else if (cv.length !== need) errs.push(['cvc', 'Security code must be ' + need + ' digits']);
    return errs;
  };
  A.payments = function () { return A.list('payments'); };
  A.recordPayment = function (a, method, detail) {
    var pay = { id: 'RC-' + (100000 + Math.floor(Math.random() * 900000)), ref: a.ref, amount: A.amountDue(a), method: method, detail: detail || '', at: A.now(), name: a.first + ' ' + a.last, mobile: a.accountMobile || a.mobile, serviceId: a.serviceId, pid: a.pid, date: a.date, time: a.time, test: true };
    var all = A.payments(); all.push(pay); A.set('payments', all);
    A.updateAppt(a.ref, function (x) { x.paid = { id: pay.id, at: pay.at, amount: pay.amount, method: method, last4: (String(detail || '').match(/\d{4}$/) || [])[0] }; });
    return pay;
  };
  A.receiptHTML = function (pay) {
    var s = A.SVC[pay.serviceId], p = A.PRAC[pay.pid], e = esc, when = new Date(pay.at);
    return '<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Receipt ' + e(pay.id) + '</title>' +
      '<style>body{font-family:system-ui,sans-serif;background:#F0F1EC;color:#16241D;margin:0;padding:32px 16px}main{max-width:560px;margin:auto;background:#fff;border:1px solid #d5dbd2;border-radius:16px;padding:28px}h1{font-family:Georgia,serif;font-weight:400;color:#1F3D31;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:18px 0}td{padding:8px 0;border-bottom:1px solid #e3e7df}td:last-child{text-align:right}.test{display:inline-block;background:#E7DEE4;padding:3px 10px;border-radius:99px;font-size:13px}.small{font-size:13px;color:#55625A}</style></head><body><main>' +
      '<p class="test">Test mode: no money moved</p><h1>Alder House Medical</h1><p class="small">' + e(A.CLINIC.address) + '<br>' + e(A.CLINIC.phone) + '</p>' +
      '<h2 style="font-size:18px;margin:22px 0 0">Receipt ' + e(pay.id) + '</h2><p class="small">Paid ' + when.getDate() + ' ' + MN[when.getMonth()] + ' ' + when.getFullYear() + ' at ' + A.fmtTime(when.getHours() * 60 + when.getMinutes()) + '</p>' +
      '<table><tr><td>Patient</td><td>' + e(pay.name) + '</td></tr><tr><td>Appointment</td><td>' + e(s.name) + '</td></tr><tr><td>Practitioner</td><td>' + e(p.name) + '</td></tr><tr><td>Date</td><td>' + e(A.fmtLong(pay.date)) + ', ' + A.fmtTime(pay.time) + '</td></tr><tr><td>Booking reference</td><td>' + e(pay.ref) + '</td></tr><tr><td>Paid with</td><td>' + e(pay.method + (pay.detail ? ' ' + pay.detail : '')) + '</td></tr><tr><td><strong>Total</strong></td><td><strong>' + A.money(pay.amount) + '</strong></td></tr></table>' +
      '<p class="small">' + e(A.billingNote(s)) + '</p><p class="small">Sample design by Oceanalt. Alder House Medical is a fictional clinic. Demo only: no real appointment, data or payment is used.</p></main></body></html>';
  };
  A.download = function (name, text, type) {
    var blob = new Blob([text], { type: type }), url = URL.createObjectURL(blob), l = document.createElement('a');
    l.href = url; l.download = name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  };

  /* ---------- calendar file ---------- */
  A.ics = function (a) {
    var s = A.SVC[a.serviceId], p = A.PRAC[a.pid], st = A.dateAt(a.date, a.time), en = new Date(st.getTime() + s.dur * 60000);
    var z = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var e = function (t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
    var fold = function (l) { var out = []; while (l.length > 74) { out.push(l.slice(0, 74)); l = ' ' + l.slice(74); } out.push(l); return out.join('\r\n'); };
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Alder House Medical//Sample booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + a.ref + '-' + (a.updated || a.created) + '@alderhouse.example', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(st), 'DTEND:' + z(en),
      'SUMMARY:' + e(s.name + ' with ' + p.name),
      'LOCATION:' + e(a.modality === 'telehealth' ? 'Telehealth video call (link sent by SMS)' : A.CLINIC.name + ', ' + A.CLINIC.address),
      'DESCRIPTION:' + e('Reference ' + a.ref + '. To change or cancel, please give 24 hours notice: ' + A.CLINIC.phone + '. Sample design by Oceanalt: no real appointment was made.'),
      'STATUS:CONFIRMED', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e('Appointment at Alder House'), 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    return lines.map(fold).join('\r\n') + '\r\n';
  };
  A.downloadIcs = function (a) { A.download('alder-house-' + a.ref + '.ics', A.ics(a), 'text/calendar;charset=utf-8'); };

  /* ---------- people ---------- */
  A.normMobile = function (v) { var d = String(v || '').replace(/[\s\-().]/g, ''); if (/^\+61/.test(d)) d = '0' + d.slice(3); else if (/^61\d{9}$/.test(d)) d = '0' + d.slice(2); return d; };
  A.validMobile = function (v) { return /^04\d{8}$/.test(A.normMobile(v)); };
  A.validPhone = function (v) { return /^0[2-478]\d{8}$/.test(A.normMobile(v)); };
  A.prettyMobile = function (d) { d = A.normMobile(d); return d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7); };
  A.validEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); };
  A.accounts = function () { var v = A.get('accounts', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  A.account = function (mobile) { return A.accounts()[A.normMobile(mobile)] || null; };
  A.saveAccount = function (acc) { var all = A.accounts(); all[acc.mobile] = acc; A.set('accounts', all); return acc; };
  A.session = function () { var s = A.get('session', null); return s && s.mobile ? s : null; };
  A.myMobiles = function () { var s = A.session(), list = A.list('my-mobiles'); if (s && list.indexOf(s.mobile) < 0) list.push(s.mobile); return list; };
  A.rememberMobile = function (m) { m = A.normMobile(m); var l = A.list('my-mobiles'); if (l.indexOf(m) < 0) { l.push(m); A.set('my-mobiles', l); } };
  A.mine = function (a) { var ms = A.myMobiles(); return ms.indexOf(a.accountMobile) >= 0 || ms.indexOf(a.mobile) >= 0; };

  /* ---------- waitlist ---------- */
  function wFrom(r) {
    var o = {}; for (var k in r) o[k] = r[k]; var nm = splitName(r.name);
    o.pid = r.practitionerId || 'any'; o.first = r.first || nm.first; o.last = r.last != null ? r.last : nm.last;
    if (r.first && r.name && (r.first + ' ' + r.last).trim() !== r.name) { o.first = nm.first; o.last = nm.last; }
    o.mobile = A.normMobile(r.mobile); o.created = Date.parse(r.createdAt) || r.created || Date.now();
    o.offer = r.offered ? { pid: r.offered.practitionerId, t: mins(r.offered.time), date: r.offered.date || r.date } : null;
    o.status = r.offered ? 'offered' : 'waiting';
    return o;
  }
  function wTo(o) {
    var r = { id: o.id, createdAt: new Date(o.created || Date.now()).toISOString(), serviceId: o.serviceId, practitionerId: o.pid === 'any' ? null : o.pid, date: o.date, name: (o.first + ' ' + o.last).trim(), mobile: o.mobile, first: o.first, last: o.last };
    if (o.offer) r.offered = { date: o.offer.date || o.date, time: hm(o.offer.t), practitionerId: o.offer.pid };
    return r;
  }
  A.waitlist = function () { return A.list('waitlist').filter(function (r) { return r && r.id; }).map(wFrom); };
  A.saveWait = function (all) { return A.set('waitlist', all.map(wTo)); };
  A.addWait = function (e) { var all = A.waitlist(); all.push(e); A.saveWait(all); };
  A.removeWait = function (id) { A.saveWait(A.waitlist().filter(function (e) { return e.id !== id; })); };
  A.offerWait = function (id, slot) { var all = A.waitlist(); all.forEach(function (e) { if (e.id === id) e.offer = { pid: slot.pid, t: slot.t, date: e.date }; }); A.saveWait(all); };
  A.offerFor = function (e) { var svc = A.SVC[e.serviceId]; var s = A.daySlots(svc, e.pid, e.date, null); return s[0] || null; };

  /* ---------- activity log (what reception sees happen) ---------- */
  A.log = function (text, kind) { var l = A.list('activity'); l.push({ at: Date.now(), text: text, kind: kind || 'info' }); if (l.length > 60) l = l.slice(-60); A.set('activity', l); };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  A.esc = esc;

  w.Alder = A;
})(window);
