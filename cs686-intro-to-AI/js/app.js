/* CS 686 Study Desk, core: state and saving, the timer, points and levels, shared pieces, routing. Views register on window.App. */
(function () {
  'use strict';
  var C = window.C, D = window.Demos, h = D.h, btn = D.btn;
  var A = window.App = { C: C, D: D, h: h, btn: btn, views: {}, cleanups: [], focus: null };
  var main = document.getElementById('main');
  var LEC = A.LEC = {}, TOTAL = 0, EST = 2.5; // EST: hours of study per hour of video, used until there is a real pace to go on
  C.lectures.forEach(function (l, i) { l.idx = i; l.secs = l.vids.reduce(function (a, v) { return a + v[2]; }, 0); TOTAL += l.secs; LEC[l.id] = l; });
  A.TOTAL = TOTAL; A.EST = EST;
  C.course.code = 'CS 686';
  A.FILES = { l1a: 'Lecture 01a - Introduction', l1b: 'Lecture 01b - What is AI', l2: 'Lecture 02 - Agents and Abstraction', l3: 'Lecture 03 - States and Searching', l4: 'Lecture 04 - Features and Constraints', l5: 'Lecture 05 - Propositions and Inference', l6: 'Lecture 06 - Planning under Certainty', l7a: 'Lecture 07a - Supervised Learning I', l8a: 'Lecture 08a - Reasoning under Uncertainty I', l8b: 'Lecture 08b - Reasoning under Uncertainty II', l9a: 'Lecture 09a - Bayesian Learning', l9b: 'Lecture 09b - Supervised Learning under Uncertainty', l9c: 'Lecture 09c - Unsupervised Learning', l10a: 'Lecture 10a - Planning under Uncertainty I', l10b: 'Lecture 10b - Planning under Uncertainty II', l10c: 'Lecture 10c - Planning under Uncertainty III' };
  A.KIND = { video: 'Video', notes: 'Notes', post: 'Article', tool: 'Tool', book: 'Book', course: 'Course' };
  // where the page is running: hosted by Claude (no outside frames), on an ordinary web server such as the copy on your own computer, or opened as a file
  var ENV = A.ENV = { hosted: !!(window.claude && typeof window.claude.use === 'function'), http: /^https?:$/.test(location.protocol), file: location.protocol === 'file:' };
  ENV.local = ENV.http && !ENV.hosted;

  /* ---------- small helpers ---------- */
  var DAY = 864e5, WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function validDay(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && !isNaN(parseDay(s).getTime()) ? String(s) : ''; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function monday(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function fmtDate(d) { d = new Date(d); return WD[d.getDay()] + ', ' + MO[d.getMonth()] + ' ' + d.getDate(); }
  function fmtShort(d) { d = new Date(d); return MO[d.getMonth()] + ' ' + d.getDate(); }
  function fmtVid(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + pad(sec % 60); }
  function fmtHM(min) { min = Math.round(min); if (min < 60) return min + ' min'; return Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + pad(min % 60) + ' min' : ''); }
  function clock(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function ext(href, text, cls) { return h('a', { href: href, target: '_blank', rel: 'noopener noreferrer', class: cls || null }, text); }
  function stable(x) { return JSON.stringify(x, function (k, v) { if (isObj(v)) { var o = {}; Object.keys(v).sort().forEach(function (q) { o[q] = v[q]; }); return o; } return v; }); }
  function secInfo(sec) { var p = String(sec).split('.'), ch = +p[0], s = +p[1], b = C.book2, row = b.ch[ch] || [], name = p.length === 3 && b.sub[sec] ? b.sub[sec] : (row[s] || ''); return { label: sec + '  ' + name, name: name, url: b.pre + ch + (s ? '.S' + s : '') + '.html', inside: p.length === 3 ? 'part of section ' + ch + '.' + s : '' }; }
  function lecName(l) { return 'Lecture ' + l.n + ': ' + l.title; }
  function vidName(l, v) { return v[1] === 'Lecture' ? 'Lecture ' + l.n + ' recording' : 'Lecture ' + l.n + ', ' + v[1].charAt(0).toLowerCase() + v[1].slice(1); }
  function section(id, title, small, icon) { return h('section', { class: 'sec', id: 's-' + id }, h('h2', null, icon ? ic(icon) : null, title, small ? h('small', null, small) : null)); }
  function partOf(l) { return C.parts.filter(function (p) { return p.id === l.part; })[0]; }
  Object.assign(A, { DAY: DAY, WD: WD, MO: MO, pad: pad, dayKey: dayKey, parseDay: parseDay, validDay: validDay, addDays: addDays, monday: monday, fmtDate: fmtDate, fmtShort: fmtShort, fmtVid: fmtVid, fmtHM: fmtHM, clamp: clamp, isObj: isObj, ext: ext, secInfo: secInfo, lecName: lecName, vidName: vidName, section: section, partOf: partOf });

  /* ---------- icons ---------- */
  var ICON = { home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', play: 'M7 4l13 8-13 8z', slides: 'M3 5h18v11H3zM8 20h8M12 16v4', book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11', pencil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', flask: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9', cards: 'M4 7h12v13H4zM8 7V4h12v13h-4', target: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z', calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', flame: 'M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', bolt: 'M13 2L5 14h6l-1 8 8-12h-6z', check: 'M5 12l5 5 9-10', map: 'M6 7a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM8 21a2 2 0 100-4 2 2 0 000 4zM18 21a2 2 0 100-4 2 2 0 000 4zM8 5.4l8 1.2M6.4 7l1.2 10M10 19h6M18 9v8', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', sigma: 'M17 5H7l6 7-6 7h10', steps: 'M4 20h5v-5h5v-5h6V5', sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', moon: 'M20 14A8 8 0 0110 4a8 8 0 1010 10z', menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', upload: 'M12 16V4M7 9l5-5 5 5M4 20h16', marker: 'M4 20h6M14 4l6 6-9 9H5v-6z', trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4a4 4 0 004 4M16 6h4a4 4 0 01-4 4M12 13v4M8 21h8', shelf: 'M5 4v16M9 4v16M13 6l5 14M4 20h16', chart: 'M4 20V6M4 20h16M8 16v-5M12 16V8M16 16v-3', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z', quiz: 'M9 9a3 3 0 115 2.2c-.9.7-2 1.3-2 2.8M12 18h.01M12 22a10 10 0 100-20 10 10 0 000 20z', more: 'M5 12h.01M12 12h.01M19 12h.01' };
  function ic(name, cls) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[name] || ICON.more); s.appendChild(p); return s; }
  A.ic = ic;

  /* ---------- state ---------- */
  var LSK = 'cs486-desk-v1', S;
  function blank() { return { v: 1, prog: {}, sessions: [], gone: {}, timer: { on: 0, l: '', t: 0 }, set: { goal: 5, start: '2026-12-07', end: '2027-01-10', mid: '', fin: '', midTo: 'l7a', t: 0 }, cards: {}, quiz: {}, qq: {}, seen: {} }; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* nothing to remove */ } }
  A.lsGet = lsGet; A.lsSet = lsSet; A.lsDel = lsDel;
  function merge(a, b) { // union of two copies of the state; newer entries win, deleted sessions stay deleted
    var o = JSON.parse(JSON.stringify(a)), k, e;
    ['qq', 'seen', 'cards', 'quiz', 'prog', 'gone'].forEach(function (g) { if (!isObj(o[g])) o[g] = {}; });
    if (!isObj(b)) return o;
    if (isObj(b.prog)) for (k in b.prog) { e = b.prog[k]; if (Array.isArray(e) && typeof e[1] === 'number' && (!o.prog[k] || e[1] > o.prog[k][1])) o.prog[k] = [e[0] ? 1 : 0, e[1]]; }
    if (isObj(b.gone)) for (k in b.gone) if (typeof b.gone[k] === 'number') o.gone[k] = Math.max(o.gone[k] || 0, b.gone[k]);
    if (isObj(b.seen)) for (k in b.seen) if (typeof b.seen[k] === 'number') o.seen[k] = Math.max(o.seen[k] || 0, b.seen[k]);
    var byId = {}; o.sessions.forEach(function (s) { byId[s.id] = s; });
    if (Array.isArray(b.sessions)) b.sessions.forEach(function (s) { if (isObj(s) && typeof s.id === 'string' && typeof s.s === 'number' && typeof s.m === 'number' && s.m > 0 && !byId[s.id]) byId[s.id] = { id: s.id, s: s.s, m: Math.min(s.m, 1440), l: LEC[s.l] ? s.l : '', n: typeof s.n === 'string' ? s.n.slice(0, 200) : '' }; });
    o.sessions = Object.keys(byId).filter(function (id) { return !o.gone[id]; }).map(function (id) { return byId[id]; }).sort(function (x, y) { return x.s - y.s; });
    if (isObj(b.timer) && (+b.timer.t || 0) > (o.timer.t || 0)) o.timer = { on: +b.timer.on || 0, l: LEC[b.timer.l] ? b.timer.l : '', t: +b.timer.t };
    if (isObj(b.set) && (+b.set.t || 0) > (o.set.t || 0)) o.set = { goal: clamp(+b.set.goal || 5, 0.5, 80), start: validDay(b.set.start) || o.set.start, end: validDay(b.set.end) || o.set.end, mid: validDay(b.set.mid), fin: validDay(b.set.fin), midTo: LEC[b.set.midTo] ? b.set.midTo : (o.set.midTo || 'l7a'), t: +b.set.t };
    ['cards', 'quiz', 'qq'].forEach(function (g) { if (isObj(b[g])) for (k in b[g]) { e = b[g][k]; if (Array.isArray(e) && typeof e[1] === 'number' && (!o[g][k] || e[1] > o[g][k][1])) o[g][k] = [+e[0] || 0, e[1]]; } });
    if (!o.set.midTo) o.set.midTo = 'l7a';
    return o;
  }
  function loadLocal() { S = blank(); var raw = lsGet(LSK); if (raw) { try { S = merge(S, JSON.parse(raw)); } catch (e) { S = blank(); } } }
  function save() { lsSet(LSK, JSON.stringify(S)); Remote.queue('state'); }
  A.state = function () { return S; }; A.save = save; A.merge = merge; A.blank = blank;
  A.setState = function (x) { S = x; };

  /* ---------- saving to the account (falls back to this browser) ---------- */
  var openDocs = [];
  var Remote = A.Remote = {
    col: null, mode: ENV.hosted ? 'wait' : 'device', busy: {}, dirty: {}, timers: {}, bodies: { state: function () { return JSON.parse(JSON.stringify(S)); } }, pending: 0, lastPull: 0,
    init: function () {
      var self = this; paintSync(); if (self.mode === 'device') return;
      Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) { if (!r[0] || !r[1]) throw { code: 'absent' }; self.db = r[0]; return r[1].id(); })
        .then(function (uid) { if (!uid) throw { code: 'absent' }; self.col = self.db.collection('data/users/' + uid); return self.pull(); })
        .then(function () { openDocs.forEach(function (f) { f(); }); })
        .catch(function () { self.col = null; self.mode = 'device'; paintSync(); });
    },
    pull: function () {
      var self = this; self.lastPull = Date.now();
      return self.col.doc('state').get().then(function (snap) {
        var before = stable(S), remote = snap.exists ? snap.data() : null;
        if (remote) S = merge(S, remote);
        var after = stable(S);
        self.mode = 'ok';
        if (after !== before) { lsSet(LSK, JSON.stringify(S)); checkBadges(true); renderAll(); }
        if (after !== stable(blank()) && (!remote || stable(merge(blank(), remote)) !== after)) self.flush('state');
        paintSync();
      }).catch(function (e) { self.fail(e); });
    },
    queue: function (id) { var self = this; if (!self.col) return; clearTimeout(self.timers[id]); if (!self.dirty[id] && !self.timers[id]) self.pending++; self.timers[id] = setTimeout(function () { self.timers[id] = 0; self.pending = Math.max(0, self.pending - 1); self.flush(id); }, 1500); paintSync(); },
    flush: function (id) {
      var self = this; if (!self.col || !self.bodies[id]) return;
      if (self.busy[id]) { self.dirty[id] = true; return; }
      self.busy[id] = true; self.dirty[id] = false; paintSync();
      var body = self.bodies[id](), ref = self.col.doc(id);
      (body === null ? ref.delete() : ref.set(body)).then(function () { self.mode = 'ok'; }, function (e) { self.fail(e, id); })
        .then(function () { self.busy[id] = false; if (self.dirty[id] && self.col) self.flush(id); paintSync(); });
    },
    fail: function (e, id) {
      var self = this, code = e && e.code;
      if (code === 'invalid_argument' || code === 'quota_exceeded') { self.mode = 'error'; }
      else if (code === 'unavailable' || code === 'resource_exhausted') { self.mode = 'error'; setTimeout(function () { if (self.col && id) self.flush(id); }, 30000); }
      else { self.col = null; self.mode = 'device'; }
      paintSync();
    }
  };
  function paintSync() {
    var el = document.getElementById('sync'), busy = Remote.pending > 0 || Object.keys(Remote.busy).some(function (k) { return Remote.busy[k]; });
    var text = Remote.mode === 'ok' ? (busy ? 'Saving' : 'Saved to your Claude account') : Remote.mode === 'error' ? 'Saved in this browser. Account sync is paused.' : 'Saved in this browser';
    el.className = 'sync ' + (Remote.mode === 'ok' ? (busy ? 'busy' : 'ok') : Remote.mode === 'error' ? 'err' : '');
    el.title = text; el.setAttribute('aria-label', text); A.syncText = text;
  }
  // A longer piece (your notes for a lecture, a transcript, your highlights) lives in its own document.
  function textDoc(id, onLoad) {
    var lk = 'cs486-doc-' + id, cur = null;
    function local() { try { return JSON.parse(lsGet(lk) || 'null'); } catch (e) { return null; } }
    function remote() { if (!Remote.col) return; Remote.col.doc(id).get().then(function (snap) { var r = snap.exists ? snap.data() : null; if (isObj(r) && typeof r.t === 'number' && (!cur || r.t > (cur.t || 0))) { cur = r; lsSet(lk, JSON.stringify(r)); onLoad(cur, true); } }).catch(function () { /* keep the local copy */ }); }
    cur = local(); onLoad(cur, false); remote(); openDocs.push(remote);
    return { get: function () { return cur; }, set: function (body) { if (body) { body.t = Date.now(); lsSet(lk, JSON.stringify(body)); } else lsDel(lk); cur = body; Remote.bodies[id] = function () { return cur; }; Remote.queue(id); } };
  }
  A.textDoc = textDoc;
  // Where you stopped in a video or a slide deck: kept in this browser only, so it never competes with real progress for saving.
  var POS = {}; try { POS = JSON.parse(lsGet('cs486-pos') || '{}') || {}; } catch (e) { POS = {}; }
  A.pos = function (k, v) { if (v === undefined) return POS[k]; POS[k] = v; lsSet('cs486-pos', JSON.stringify(POS)); };

  /* ---------- progress and time ---------- */
  function rk(l, r) { return l.id + '_r_' + String(r).replace(/\./g, '-'); }
  function done(k) { return !!(S.prog[k] && S.prog[k][0]); }
  function quizBest(l) { return S.quiz[l.id] ? S.quiz[l.id][0] : null; }
  function lecParts(l) {
    var vs = 0, vn = 0; l.vids.forEach(function (v) { if (done(l.id + '_v_' + v[0])) { vs += v[2]; vn++; } });
    var rd = l.read.filter(function (r) { return done(rk(l, r)); }).length, qb = quizBest(l);
    return { vs: vs, vn: vn, rd: rd, slides: done(l.id + '_slides'), notes: done(l.id + '_notes'), quiz: qb != null && qb >= 80 };
  }
  function lecProg(l) { var p = lecParts(l); return 0.5 * p.vs / l.secs + 0.1 * (p.slides ? 1 : 0) + 0.2 * p.rd / l.read.length + 0.1 * (p.notes ? 1 : 0) + 0.1 * (p.quiz ? 1 : 0); }
  function stars(l) { var p = lecParts(l); return (p.vn === l.vids.length ? 1 : 0) + (p.slides && p.notes && p.rd === l.read.length ? 1 : 0) + (p.quiz ? 1 : 0); }
  function overall() { return C.lectures.reduce(function (a, l) { return a + l.secs * lecProg(l); }, 0) / TOTAL; }
  function nextLecture() { for (var i = 0; i < C.lectures.length; i++) if (lecProg(C.lectures[i]) < 0.995) return C.lectures[i]; return null; }
  function nextItem() {
    var l = nextLecture(); if (!l) return null;
    var p = lecParts(l), v = l.vids.filter(function (x) { return !done(l.id + '_v_' + x[0]); })[0];
    if (v) return { l: l, sec: 'watch', text: 'Watch ' + (v[1] === 'Lecture' ? 'the recording' : v[1].charAt(0).toLowerCase() + v[1].slice(1) + ' of the recording') + ' (' + fmtVid(v[2]) + ')' };
    if (!p.slides) return { l: l, sec: 'slides', text: 'Read through the slides' };
    if (p.rd < l.read.length) { var r = l.read.filter(function (x) { return !done(rk(l, x)); })[0]; return { l: l, sec: 'read', text: 'Read section ' + secInfo(r).label.replace('  ', ', ') }; }
    if (!p.notes) return { l: l, sec: 'notes', text: 'Study the notes' };
    return { l: l, sec: 'quiz', text: 'Pass a round of practice questions (80% or better)' };
  }
  function totalMin() { return S.sessions.reduce(function (a, s) { return a + s.m; }, 0); }
  function minIn(from, to) { return S.sessions.reduce(function (a, s) { return a + (s.s >= from && s.s < to ? s.m : 0); }, 0); }
  function weekMin(d) { var m = monday(d || new Date()).getTime(); return minIn(m, m + 7 * DAY); }
  function byDay() { var o = {}; S.sessions.forEach(function (s) { var k = dayKey(s.s); o[k] = (o[k] || 0) + s.m; }); return o; }
  function activeDays() { // days on which anything was studied, logged or ticked
    var o = byDay(), k; function add(t) { if (t) { var d = dayKey(t); if (!o[d]) o[d] = 0.001; } }
    for (k in S.prog) if (S.prog[k][0]) add(S.prog[k][1]);
    for (k in S.cards) add(S.cards[k][1]); for (k in S.qq) add(S.qq[k][1]);
    return o;
  }
  function streak() { var o = activeDays(), d = new Date(), n = 0; if (!o[dayKey(d)]) d = addDays(d, -1); while (o[dayKey(d)]) { n++; d = addDays(d, -1); } return n; }
  function hoursLeft() { var p = overall(), tm = totalMin() / 60, est = TOTAL / 3600 * EST; if (p >= 0.999) return 0; return (tm >= 2 && p >= 0.08) ? tm / p * (1 - p) : est * (1 - p); }
  function addSession(startMs, minutes, lid, note) { S.sessions.push({ id: 's' + startMs.toString(36) + Math.random().toString(36).slice(2, 6), s: startMs, m: Math.round(minutes), l: lid || '', n: note || '' }); S.sessions.sort(function (a, b) { return a.s - b.s; }); }
  Object.assign(A, { rk: rk, done: done, quizBest: quizBest, lecParts: lecParts, lecProg: lecProg, stars: stars, overall: overall, nextLecture: nextLecture, nextItem: nextItem, totalMin: totalMin, minIn: minIn, weekMin: weekMin, byDay: byDay, activeDays: activeDays, streak: streak, hoursLeft: hoursLeft, addSession: addSession });

  /* ---------- points, levels, badges ---------- */
  var LEVELS = [[0, 'Reflex agent'], [150, 'Explorer'], [400, 'Pathfinder'], [800, 'Constraint solver'], [1300, 'Logician'], [1900, 'Planner'], [2600, 'Learner'], [3400, 'Bayesian'], [4300, 'Decision maker'], [5300, 'Reinforcement learner'], [6400, 'Rational agent']];
  function points() {
    var p = 0, k;
    C.lectures.forEach(function (l) {
      l.vids.forEach(function (v) { if (done(l.id + '_v_' + v[0])) p += Math.round(v[2] / 30); });
      if (done(l.id + '_slides')) p += 20; l.read.forEach(function (r) { if (done(rk(l, r))) p += 15; }); if (done(l.id + '_notes')) p += 30;
      var qb = quizBest(l); if (qb != null) p += Math.round(qb / 2) + (qb >= 80 ? 20 : 0);
    });
    for (k in S.cards) p += 2 * Math.min(3, S.cards[k][0] || 0);
    for (k in S.qq) if (S.qq[k][0]) p += 3;
    for (k in S.prog) { if (!S.prog[k][0]) continue; if (k.indexOf('demo_') === 0) p += 5; else if (k.indexOf('dv_') === 0) p += 15; else if (k.indexOf('tk_') === 0) p += 10; else if (k.indexOf('rv_') === 0 || k.indexOf('pj_') === 0) p += 5; }
    return p + Math.floor(Math.min(totalMin(), 12000) / 2);
  }
  function level(p) { if (p == null) p = points(); var i = 0; while (i + 1 < LEVELS.length && p >= LEVELS[i + 1][0]) i++; var lo = LEVELS[i][0], hi = i + 1 < LEVELS.length ? LEVELS[i + 1][0] : null; return { n: i + 1, name: LEVELS[i][1], pts: p, lo: lo, hi: hi, frac: hi == null ? 1 : (p - lo) / (hi - lo), next: hi == null ? null : LEVELS[i + 1][1] }; }
  function countProg(prefix) { var n = 0, k; for (k in S.prog) if (S.prog[k][0] && k.indexOf(prefix) === 0) n++; return n; }
  var BADGES = [
    ['first', 'First step', 'check', function () { return C.lectures.some(function (l) { var p = lecParts(l); return p.vn || p.rd || p.slides || p.notes; }); }, 'Tick off your first item'],
    ['h1', 'One hour in', 'clock', function () { return totalMin() >= 60; }, 'Log one hour of study'],
    ['h10', 'Ten hours in', 'clock', function () { return totalMin() >= 600; }, 'Log ten hours of study'],
    ['s3', 'Three days running', 'flame', function () { return streak() >= 3; }, 'Study three days in a row'],
    ['s7', 'A full week', 'flame', function () { return streak() >= 7; }, 'Study seven days in a row'],
    ['quiz100', 'Perfect round', 'target', function () { return C.lectures.some(function (l) { return quizBest(l) === 100; }); }, 'Score 100% on a practice round'],
    ['quiz8', 'Eight rounds passed', 'quiz', function () { return C.lectures.filter(function (l) { return quizBest(l) >= 80; }).length >= 8; }, 'Pass the practice round of eight lectures'],
    ['cards50', 'Fifty terms known', 'cards', function () { var n = 0, k; for (k in S.cards) if (S.cards[k][0] >= 3) n++; return n >= 50; }, 'Get fifty flashcards right three times running'],
    ['lab10', 'Ten experiments', 'flask', function () { return countProg('demo_') >= 10; }, 'Try ten interactive demos'],
    ['dv5', 'Five derivations', 'steps', function () { return countProg('dv_') >= 5; }, 'Step through five derivations to the end']
  ];
  C.parts.forEach(function (p) { BADGES.push(['w_' + p.id, p.title, 'trophy', function () { return C.lectures.filter(function (l) { return l.part === p.id; }).every(function (l) { return lecProg(l) >= 0.995; }); }, 'Finish every lecture in this part']); });
  BADGES.push(['all', 'Course complete', 'trophy', function () { return overall() >= 0.995; }, 'Finish all sixteen lectures']);
  function earned() { return BADGES.filter(function (b) { try { return b[3](); } catch (e) { return false; } }); }
  function checkBadges(silent) { var fresh = earned().filter(function (b) { return !S.seen[b[0]]; }); if (!fresh.length) return; var now = Date.now(); fresh.forEach(function (b) { S.seen[b[0]] = now; }); save(); if (!silent) cheer('Badge earned: ' + fresh[0][1], 'trophy'); }
  // run a change to the state, then show what it earned
  function award(change) {
    var p0 = points(), l0 = level(p0).n; change(); save();
    var p1 = points(), l1 = level(p1);
    if (p1 > p0) toast('+' + (p1 - p0) + ' points', 'bolt');
    if (l1.n > l0) cheer('Level ' + l1.n + ': ' + l1.name, 'star');
    checkBadges(false); refresh();
  }
  function setDone(k, v) { award(function () { S.prog[k] = [v ? 1 : 0, Date.now()]; }); }
  function quests() { // three small goals for today, computed from what has been logged
    var today = dayKey(new Date()), m = byDay()[today] || 0, k, items = 0, drill = 0;
    if (S.timer.on && dayKey(S.timer.on) === today) m += (Date.now() - S.timer.on) / 60000;
    for (k in S.prog) if (S.prog[k][0] && dayKey(S.prog[k][1]) === today && /_v_|_slides$|_r_|_notes$/.test(k)) items++;
    for (k in S.cards) if (dayKey(S.cards[k][1]) === today) drill++;
    for (k in S.qq) if (dayKey(S.qq[k][1]) === today) drill++;
    return [{ icon: 'clock', t: 'Study for 25 minutes', v: Math.min(m, 25), of: 25, unit: 'min' }, { icon: 'check', t: 'Finish one item on a lecture', v: Math.min(items, 1), of: 1, unit: '' }, { icon: 'cards', t: 'Answer 8 flashcards or practice questions', v: Math.min(drill, 8), of: 8, unit: '' }];
  }
  Object.assign(A, { LEVELS: LEVELS, BADGES: BADGES, points: points, level: level, earned: earned, award: award, setDone: setDone, quests: quests, countProg: countProg, checkBadges: checkBadges });

  /* ---------- toasts and a little confetti ---------- */
  function toast(text, icon) { var t = h('div', { class: 'toast' }, icon ? ic(icon) : null, text), box = document.getElementById('toasts'); box.append(t); setTimeout(function () { t.remove(); }, 2600); }
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var old = document.getElementById('confetti'); if (old) old.remove();
    var cv = h('canvas', { id: 'confetti' }), g = cv.getContext('2d'), W = cv.width = window.innerWidth, H = cv.height = window.innerHeight, cols = ['#5746e8', '#f2a900', '#109e55', '#e0409a', '#2f7bf6', '#f0603c'], ps = [], i, t0 = performance.now();
    for (i = 0; i < 90; i++) ps.push({ x: W / 2 + (Math.random() - 0.5) * 160, y: H * 0.72, vx: (Math.random() - 0.5) * 13, vy: -8 - Math.random() * 11, s: 5 + Math.random() * 6, c: cols[i % cols.length], r: Math.random() * 6 });
    document.body.append(cv);
    (function step(t) { var dt = t - t0; g.clearRect(0, 0, W, H); ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.42; p.r += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - dt / 1700); g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); g.restore(); }); if (dt < 1700) requestAnimationFrame(step); else cv.remove(); })(t0);
  }
  function cheer(text, icon) { toast(text, icon || 'star'); confetti(); }
  A.toast = toast; A.cheer = cheer;

  /* ---------- timer ---------- */
  var tClock = document.getElementById('clock'), tBtn = document.getElementById('timerBtn'), tSel = document.getElementById('timerLec'), tBox = document.getElementById('timer'), tExtra = document.getElementById('timerExtra');
  tSel.append(h('option', { value: '' }, 'General study')); C.lectures.forEach(function (l) { tSel.append(h('option', { value: l.id }, 'Lecture ' + l.n + ': ' + l.title)); });
  function timerStart(lid) { if (S.timer.on) return; S.timer = { on: Date.now(), l: lid != null ? lid : tSel.value, t: Date.now() }; save(); paintTimer(); refresh(); }
  function timerStop(minutes) { // minutes: undefined = use the elapsed time, 0 = discard
    var t = S.timer; if (!t.on) return;
    var m = minutes === undefined ? Math.round((Date.now() - t.on) / 60000) : minutes;
    award(function () { if (m >= 1) addSession(t.on, m, t.l, ''); S.timer = { on: 0, l: t.l, t: Date.now() }; });
    paintTimer();
  }
  function paintTimer() {
    var on = S.timer.on, el = on ? Date.now() - on : 0, stale = on && el > 4 * 3600000;
    tBox.classList.toggle('on', !!on); tClock.textContent = clock(el);
    tSel.disabled = !!on; if (on) tSel.value = S.timer.l || '';
    tBtn.textContent = on ? 'Stop and log' : 'Start studying'; tBtn.hidden = !!stale;
    if (stale && !tExtra.firstChild) {
      var inp = h('input', { type: 'number', id: 'staleMin', min: 0, max: 600, value: 60, style: 'width:5rem' });
      tExtra.append(h('span', { class: 'hint' }, 'The timer has been running since ' + fmtDate(on) + '. How many minutes did you study? '), h('label', { class: 'vh', for: 'staleMin' }, 'Minutes studied'), inp, ' ',
        btn('Log it', function () { timerStop(clamp(+inp.value || 0, 0, 600)); }, 'sm pri'), ' ', btn('Discard', function () { timerStop(0); }, 'sm'));
    } else if (!stale && tExtra.firstChild) tExtra.replaceChildren();
  }
  tBtn.addEventListener('click', function () { if (S.timer.on) timerStop(); else timerStart(); });
  setInterval(function () { if (S.timer.on) paintTimer(); }, 1000);
  A.timerStart = timerStart; A.timerStop = timerStop;

  /* ---------- sidebar and top bar ---------- */
  var CUR = { view: 'home', arg: null };
  var NAV = [['Learn', [['home', 'Home', 'home']]], ['Understand', [['concepts', 'Concept map', 'map'], ['glossary', 'Glossary', 'list'], ['formulas', 'Formula sheet', 'sigma'], ['derivations', 'Derivations', 'steps'], ['lab', 'Interactive lab', 'flask']]], ['Practice', [['cards', 'Flashcards', 'cards'], ['review', 'Exam review', 'target']]], ['Track', [['plan', 'Study plan', 'calendar'], ['log', 'Hours log', 'chart'], ['library', 'Library', 'shelf']]]];
  var NAVOF = { demo: 'lab', concept: 'glossary', derivation: 'derivations' };
  function ring(p, next) { return h('span', { class: 'ring' + (next ? ' next' : ''), style: '--p:' + Math.round(p * 100), role: 'img', 'aria-label': Math.round(p * 100) + ' percent done' }); }
  function starRow(n) { return h('span', { class: 'stars', role: 'img', 'aria-label': n + ' of 3 stars' }, [0, 1, 2].map(function (i) { return ic('star', i < n ? 'on' : ''); })); }
  A.ring = ring; A.starRow = starRow;
  function renderSide() {
    var nav = document.getElementById('nav'), lecs = document.getElementById('lecs'), nx = nextLecture(), kids = [], cur = NAVOF[CUR.view] || CUR.view;
    NAV.forEach(function (g) { kids.push(h('h2', null, g[0])); g[1].forEach(function (n) { kids.push(h('a', { href: '#' + n[0], 'aria-current': cur === n[0] ? 'page' : null }, ic(n[2]), n[1])); }); });
    nav.replaceChildren.apply(nav, kids);
    kids = [h('h2', null, 'Lectures')];
    C.parts.forEach(function (p) {
      kids.push(h('div', { class: 'wh w-' + p.id }, h('i'), p.title));
      C.lectures.filter(function (l) { return l.part === p.id; }).forEach(function (l) { kids.push(h('a', { class: 'w-' + p.id, href: '#lec-' + l.id, 'aria-current': CUR.view === 'lec' && CUR.arg === l.id ? 'page' : null }, h('span', { class: 'n' }, l.n), h('span', { class: 't' }, l.title), ring(lecProg(l), nx === l))); });
    });
    lecs.replaceChildren.apply(lecs, kids);
    var lv = level(), box = document.getElementById('lvl');
    box.replaceChildren(h('span', { class: 't' }, h('b', null, 'Level ' + lv.n + ': ' + lv.name), h('span', null, lv.hi == null ? lv.pts + ' points' : lv.pts + ' / ' + lv.hi)), h('span', { class: 'xpbar' }, h('i', { style: 'width:' + Math.round(lv.frac * 100) + '%' })));
    document.getElementById('xp').replaceChildren(ic('bolt', 'fill'), lv.pts + ' points');
    var st = streak(), sp = document.getElementById('streak'); sp.replaceChildren(ic('flame'), st + (st === 1 ? ' day' : ' days')); sp.classList.toggle('on', st > 0);
  }
  var side = document.getElementById('side'), menuBtn = document.getElementById('menuBtn');
  menuBtn.append(ic('menu'));
  menuBtn.addEventListener('click', function () { var o = side.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) { side.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });
  main.addEventListener('click', function () { if (side.classList.contains('open')) { side.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });
  // light and dark
  var themeBtn = document.getElementById('themeBtn');
  function isDark() { var a = document.documentElement.getAttribute('data-theme'); return a ? a === 'dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function paintTheme() { themeBtn.replaceChildren(ic(isDark() ? 'sun' : 'moon')); themeBtn.title = isDark() ? 'Switch to light' : 'Switch to dark'; }
  themeBtn.addEventListener('click', function () { var to = isDark() ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', to); lsSet('cs486-theme', to); paintTheme(); route(true); });
  try { new MutationObserver(function () { var want = lsGet('cs486-theme'); if ((want === 'light' || want === 'dark') && document.documentElement.getAttribute('data-theme') !== want) document.documentElement.setAttribute('data-theme', want); paintTheme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* no observer: the button still works */ }
  A.isDark = isDark;

  /* ---------- typesetting and text ---------- */
  function typeset(el) {
    el.querySelectorAll('svg path.arr').forEach(function (p) { var parts = (p.getAttribute('d') || '').split(/(?=M)/).filter(function (x) { return x.trim(); }); if (parts.length < 2) return; parts.forEach(function (d) { var q = p.cloneNode(false); q.setAttribute('d', d.trim()); p.parentNode.insertBefore(q, p); }); p.remove(); });
    if (window.renderMathInElement) { try { window.renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, ignoredClasses: ['notex'] }); } catch (e) { /* leave the TeX source visible */ } }
  }
  function mathInto(parent, tex, display) { var sp = h(display ? 'div' : 'span'); try { window.katex.render(tex, sp, { throwOnError: false, displayMode: !!display }); } catch (e) { sp.textContent = tex; } parent.append(sp); return sp; }
  function tex(t, display) { var sp = h(display ? 'div' : 'span'); if (window.katex) { try { window.katex.render(t, sp, { throwOnError: false, displayMode: !!display }); } catch (e) { sp.textContent = t; } } else { sp.textContent = (display ? '\\[' : '\\(') + t + (display ? '\\]' : '\\)'); } return sp; }
  function html(tag, cls, s) { var e = h(tag, { class: cls || null }); e.innerHTML = s; return e; } // only ever given text written for this site
  // Text typed by you or returned by the tutor: paragraphs, lists, headings, **bold**, *italic*, `code`, and LaTeX in $...$, $$...$$, \(...\) or \[...\]. Built node by node, never as markup.
  var INL = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/;
  function inline(parent, s) {
    String(s).split(INL).forEach(function (part) {
      if (!part) return;
      if (/^\$\$[\s\S]+\$\$$/.test(part) || /^\\\[/.test(part)) mathInto(parent, part.slice(2, -2), true);
      else if (/^\$[^$]+\$$/.test(part)) mathInto(parent, part.slice(1, -1), false);
      else if (/^\\\(/.test(part)) mathInto(parent, part.slice(2, -2), false);
      else if (/^\*\*[^*]+\*\*$/.test(part)) parent.append(h('b', null, part.slice(2, -2)));
      else if (/^\*[^*]+\*$/.test(part)) parent.append(h('i', null, part.slice(1, -1)));
      else if (/^`[^`]+`$/.test(part)) parent.append(h('code', null, part.slice(1, -1)));
      else parent.append(part);
    });
  }
  function md(el, text) {
    el.replaceChildren();
    String(text || '').replace(/\r/g, '').split(/\n{2,}/).forEach(function (blk) {
      if (!blk.trim()) return;
      var m = /^\s*(?:\$\$|\\\[)([\s\S]+?)(?:\$\$|\\\])\s*$/.exec(blk), lines = blk.split('\n').filter(function (x) { return x.trim(); });
      if (m) { mathInto(el, m[1], true); return; }
      if (lines.length === 1 && (m = /^(#{1,3})\s+(.*)$/.exec(lines[0]))) { var hd = h('h' + (m[1].length + 1)); inline(hd, m[2]); el.append(hd); return; }
      if (lines.every(function (x) { return /^\s*([-*•]|\d+[.)])\s+/.test(x); })) { var ul = h(/^\s*\d/.test(lines[0]) ? 'ol' : 'ul'); lines.forEach(function (x) { var li = h('li'); inline(li, x.replace(/^\s*([-*•]|\d+[.)])\s+/, '')); ul.append(li); }); el.append(ul); return; }
      if (lines.every(function (x) { return /^\s*>/.test(x); })) { var bq = h('blockquote'); inline(bq, lines.map(function (x) { return x.replace(/^\s*>\s?/, ''); }).join(' ')); el.append(bq); return; }
      var p = h('p'); lines.forEach(function (x, i) { if (i) p.append(h('br')); inline(p, x.replace(/^#+\s*/, '')); }); el.append(p);
    });
  }
  // Spell out an abbreviation the first two times it appears in a block of content, and explain it on hover after that.
  var ACR = C.acr || {}, ACRE = new RegExp('\\b(' + Object.keys(ACR).sort(function (a, b) { return b.length - a.length; }).join('|') + ')\\b', 'g');
  var ACR_NAME = { SARSA: 1, GSAT: 1 }, ACR_THE = { KB: 1 }; // names that read badly spelled out; and one that needs "the" in front
  function abbrEl(a, full) { return h('abbr', { title: full }, a); }
  function textBefore(node, max) { var t = '', p = node.previousSibling; while (p && t.length < max) { t = (p.textContent || '') + t; p = p.previousSibling; } return t.slice(-max); }
  function expandAcr(root, counts, limit) {
    counts = counts || {}; limit = limit || 2;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { ACRE.lastIndex = 0; if (!ACRE.test(n.nodeValue)) continue; var p = n.parentNode, skip = false; while (p && p !== root.parentNode) { var t = p.nodeName, c = p.classList; if (t === 'PRE' || t === 'CODE' || t === 'ABBR' || t === 'BUTTON' || t === 'SELECT' || t === 'TEXTAREA' || t === 'OPTION' || t === 'svg' || t === 'SVG' || (c && (c.contains('katex') || c.contains('noacr') || c.contains('algo')))) { skip = true; break; } p = p.parentNode; } if (!skip) list.push(n); }
    list.forEach(function (node) {
      var s = node.nodeValue, frag = document.createDocumentFragment(), buf = '', last = 0, changed = false, lead = null, m; ACRE.lastIndex = 0;
      while ((m = ACRE.exec(s))) {
        var a = m[1], base = a.replace(/s$/, ''), full = ACR[a], end = m.index + a.length, pre = s.slice(last, m.index), wrapped = s.charAt(m.index - 1) === '(' && s.charAt(end) === ')';
        if (/^-[A-Z]/.test(s.slice(end, end + 2)) || s.charAt(m.index - 1) === '-') continue; // part of a name such as TD-Gammon
        if (ACR[base] === undefined) base = a;
        counts[base] = (counts[base] || 0) + 1;
        if (lead === null) lead = textBefore(node, 90);
        var near = (lead + s.slice(0, m.index)).slice(-90).toLowerCase().indexOf(full.toLowerCase().slice(0, 14)) >= 0;
        if (near) buf += pre + a; // the text itself has just spelled it out
        else if (counts[base] <= limit && !ACR_NAME[base]) {
          var art = /(^|\s)(an?)\s$/i.exec(pre), an = /^[aeiou]/i.test(full) ? 'n' : '', prev = node.previousSibling || (/^(B|I|EM|STRONG|A|SPAN)$/.test(node.parentNode.nodeName) ? node.parentNode.previousSibling : null), cap;
          if (art) pre = pre.slice(0, pre.length - art[2].length - 1) + art[2].charAt(0) + an + ' ';
          else if (!pre.trim() && !last && prev && prev.nodeType === 3 && /(^|\s)(an?)\s$/i.test(prev.nodeValue)) prev.nodeValue = prev.nodeValue.replace(/(^|\s)(a)n?(\s)$/i, '$1$2' + an + '$3');
          else if (ACR_THE[base] && !wrapped && !/\b(the|a|an|this|that|each|every|its|our|your|any|no|one|whose)\s$/i.test(pre)) full = 'the ' + full;
          cap = /[.!?:]\s+$/.test(pre) || (m.index === 0 && !node.previousSibling && /^(P|LI|DIV|TD|TH|DD|DT|H[1-6]|SUMMARY|FIGCAPTION|BLOCKQUOTE)$/.test(node.parentNode.nodeName));
          buf += pre + (wrapped ? full + ', ' + a : (cap ? full.charAt(0).toUpperCase() + full.slice(1) : full) + ' (' + a + ')'); changed = true;
        } else { frag.append(buf + pre, abbrEl(a, ACR[a])); buf = ''; changed = true; }
        last = end;
      }
      if (!changed) return;
      frag.append(buf + s.slice(last)); node.parentNode.replaceChild(frag, node);
    });
    return counts;
  }
  // typeset the mathematics in a piece of the page, then spell out abbreviations
  function polish(el, limit, counts) { typeset(el); expandAcr(el, counts || {}, limit); return el; }
  Object.assign(A, { typeset: typeset, tex: tex, html: html, md: md, rich: md, mathInto: mathInto, expandAcr: expandAcr, polish: polish });

  /* ---------- small shared pieces ---------- */
  function checkRow(key, content, meta, extra) {
    var id = 'c-' + key.replace(/[^a-z0-9]/gi, '-'), cb = h('input', { type: 'checkbox', id: id, checked: done(key) });
    var row = h('div', { class: 'row' + (done(key) ? ' done' : '') }, cb, h('label', { class: 'vh', for: id }, 'Done'), h('div', { class: 'grow' }, content), meta ? h('span', { class: 'meta' }, meta) : null, extra || null);
    cb.addEventListener('change', function () { row.classList.toggle('done', cb.checked); setDone(key, cb.checked); });
    row.setChecked = function (v) { cb.checked = v; row.classList.toggle('done', v); };
    return row;
  }
  function tabs(items, cur, onPick, cls) { // items: [[id, label, count]]
    var bar = h('div', { class: cls || 'seg', role: 'tablist' });
    function paint(id) { Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute('aria-selected', b.dataset.id === id ? 'true' : 'false'); }); }
    items.forEach(function (it) { var b = h('button', { type: 'button', role: 'tab', 'data-id': it[0], onclick: function () { paint(it[0]); onPick(it[0]); } }, it[3] ? ic(it[3]) : null, it[1], it[2] != null ? h('small', null, String(it[2])) : null); bar.append(b); });
    paint(cur); bar.pick = function (id) { paint(id); onPick(id); };
    return bar;
  }
  function overlay(node, onClose) { // a modal layer: click outside or press Escape to close
    var root = document.getElementById('overlays'), scrim = h('div', { class: 'scrim' }, node), prev = document.activeElement;
    function close() { document.removeEventListener('keydown', key, true); scrim.remove(); if (onClose) onClose(); if (prev && prev.focus) { try { prev.focus(); } catch (e) { /* gone */ } } }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    scrim.addEventListener('mousedown', function (e) { if (e.target === scrim) close(); });
    document.addEventListener('keydown', key, true); root.append(scrim);
    return close;
  }
  Object.assign(A, { checkRow: checkRow, tabs: tabs, overlay: overlay });

  /* ---------- routing ---------- */
  function parse() {
    var hsh = (location.hash || '').replace(/^#/, ''), m;
    if (hsh.indexOf('lec-') === 0 && LEC[hsh.slice(4)]) return { view: 'lec', arg: hsh.slice(4) };
    if (hsh.indexOf('lab-') === 0 && D.byId[hsh.slice(4)]) return { view: 'demo', arg: hsh.slice(4) };
    if ((m = /^c-(l\d+[abc]?)-t(\d+)$/.exec(hsh)) && LEC[m[1]] && C.notes[m[1]].terms[+m[2]]) return { view: 'concept', arg: m[1] + '_t' + m[2] };
    if (hsh.indexOf('d-') === 0 && (C.derive || []).some(function (d) { return d.id === hsh.slice(2); })) return { view: 'derivation', arg: hsh.slice(2) };
    if (A.views[hsh] && ['lec', 'demo', 'concept', 'derivation'].indexOf(hsh) < 0) return { view: hsh, arg: null };
    return { view: 'home', arg: null };
  }
  function route(keepScroll) {
    A.cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { /* already stopped */ } });
    openDocs = []; A.onRefresh = null;
    var r = parse(), same = CUR.view === r.view && CUR.arg === r.arg; CUR = r; A.cur = CUR;
    if (!S.timer.on && r.view === 'lec') tSel.value = r.arg;
    var y = window.scrollY, node;
    try { node = A.views[r.view](r.arg); } catch (e) { node = h('div', { class: 'panel' }, h('h2', null, 'This page could not be drawn'), h('p', { class: 'hint' }, String(e && e.message || e))); if (window.console) console.error(e); }
    main.replaceChildren(node); polish(main); renderSide(); paintTimer();
    if (keepScroll && same) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (A.afterRoute) { var f = A.afterRoute; A.afterRoute = null; try { f(); } catch (e) { /* target missing */ } }
  }
  function refresh() { renderSide(); if (A.onRefresh) { try { A.onRefresh(); } catch (e) { /* view gone */ } } }
  var touched = false;
  ['input', 'click', 'keydown'].forEach(function (ev) { main.addEventListener(ev, function () { touched = true; }, true); });
  function renderAll() { if (touched && CUR.view !== 'home') { refresh(); paintTimer(); } else route(true); }
  function go(hash, after) { A.afterRoute = after || null; if (location.hash === '#' + hash) route(false); else location.hash = hash; }
  window.addEventListener('hashchange', function () { touched = false; route(false); main.focus({ preventScroll: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Remote.col && Date.now() - Remote.lastPull > 60000) Remote.pull(); });
  Object.assign(A, { route: route, refresh: refresh, go: go, cHash: function (key) { return 'c-' + key.replace('_t', '-t'); } });

  A.start = function () { loadLocal(); checkBadges(true); paintTheme(); route(false); Remote.init(); };
})();
