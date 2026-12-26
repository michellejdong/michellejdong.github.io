/* Relu, the study pet: a small neuron whose smile is the graph of a ReLU. It sits in the corner, cheers progress,
   recaps the key idea of each section you finish, quizzes you on key ideas and terms (spaced repetition), keeps your
   questions and notes, suggests next steps, tracks progress and reminds you of the term's dates and your own.
   Everything is kept in this browser, in the same saved state as the progress (S.pet). */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, inline = A.inline;
  const DAY = 864e5, INT = [0, 1, 2, 4, 8, 16, 32];   /* days until the next review, by box */
  const P = () => { const S = A.S(); if (!S.pet) S.pet = {}; const p = S.pet;
    p.notes = p.notes || []; p.events = p.events || []; p.cards = p.cards || {}; p.days = p.days || {}; p.seen = p.seen || {};
    if (!p.msgs) p.msgs = 'some'; return p; };
  const save = () => A.save();
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const today = () => P().days[dkey()] || (P().days[dkey()] = { r: 0, c: 0, f: 0, q: 0 });
  const bump = (k, n) => { today()[k] = (today()[k] || 0) + (n == null ? 1 : n); trimDays(); };
  const trimDays = () => { const d = P().days, ks = Object.keys(d).sort(); while (ks.length > 120) delete d[ks.shift()]; };
  A.petBump = bump;   /* the focus room logs minutes here */
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const parseDay = (k) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(k || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const fmtDay = (d, opt) => d.toLocaleDateString(undefined, Object.assign({ weekday: 'short', month: 'short', day: 'numeric' }, opt || {}));
  const daysUntil = (d) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / DAY);
  const inDays = (n) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 1 ? 'in ' + n + ' days' : -n + ' days ago');

  /* ---------- reading order ---------- */
  const ORDER = ['prelim', 'found', 'approx', 'opt', 'gen', 'beyond', 'further', 'advanced', 'algorithmic', 'families'];
  const units = () => A.units.slice().sort((a, b) => ORDER.indexOf(a.part) - ORDER.indexOf(b.part) || A.units.indexOf(a) - A.units.indexOf(b));
  const readOf = (u) => A.S().read[u.id] || {};
  const nextUnread = (u) => u.sections.find((x) => !readOf(u)[x.id]);
  const secIndex = (u, sid) => u.sections.findIndex((x) => x.id === sid);
  const secLabel = (u, sid) => { const i = secIndex(u, sid); return (typeof u.n === 'number' ? u.n : u.n) + '.' + (i + 1); };
  const plain = (t) => String(t).replace(/\$([^$]*)\$/g, '$1').replace(/\*\*?/g, '');

  /* ---------- the term: Winter 2027 (University of Waterloo important dates, checked December 25, 2026) ---------- */
  const TERM = { name: 'Winter 2027', start: '2027-01-11', end: '2027-04-12', reading: ['2027-02-13', '2027-02-21'], exams: ['2027-04-15', '2027-04-30'],
    dates: [['2027-01-11', 'Classes begin'], ['2027-02-05', 'Final examination schedule released'], ['2027-02-13', 'Reading week begins (to February 21)'], ['2027-02-15', 'Family Day, no classes'],
      ['2027-03-26', 'Good Friday, no classes'], ['2027-04-12', 'Classes end (a Friday schedule, the make-up day for Good Friday)'], ['2027-04-13', 'Pre-examination study days (April 13 and 14)'], ['2027-04-15', 'Final examination period begins (to April 30)']],
    pace: [[1, 2, 'found'], [3, 5, 'approx'], [6, 8, 'opt'], [9, 11, 'gen'], [12, 12, 'review']] };
  /* lecture days: Monday and Wednesday, 2:30 to 3:50 pm in Waterloo, from January 11 to April 7, not in reading week */
  const lectureDays = (() => { const out = [], d = parseDay(TERM.start), end = parseDay('2027-04-07'), r0 = parseDay(TERM.reading[0]), r1 = parseDay(TERM.reading[1]);
    for (; d <= end; d.setDate(d.getDate() + 1)) { const w = d.getDay(); if ((w === 1 || w === 3) && !(d >= r0 && d <= r1)) out.push(dkey(d)); } return out; })();
  const lectureAt = (k) => { const d = parseDay(k), edt = d >= parseDay('2027-03-14'); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 14 + (edt ? 4 : 5), 30)); };
  const termWeek = (d) => { d = d || new Date(); const s0 = parseDay(TERM.start), r0 = parseDay(TERM.reading[0]), r1 = parseDay(TERM.reading[1]);
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (day < s0) return { before: daysUntil(s0) };
    if (day > parseDay(TERM.exams[1])) return { after: true };
    if (day > parseDay(TERM.end)) return { exams: true };
    if (day >= r0 && day <= r1) return { reading: true };
    let w = Math.floor(Math.round((day - s0) / DAY) / 7) + 1; if (day > r1) w -= 1; return { week: Math.min(12, w) }; };
  const paceFor = (w) => TERM.pace.find((p) => w >= p[0] && w <= p[1]);

  /* ---------- the drawing ---------- */
  const petSvg = (cls) => s('svg', { class: 'pet-svg ' + (cls || ''), viewBox: '0 0 120 120', 'aria-hidden': 'true', focusable: 'false' },
    s('g', { class: 'pet-phones' }, s('path', { d: 'M20 66 C 20 26, 100 26, 100 66', fill: 'none', 'stroke-width': 6, class: 'pp-band' }),
      s('rect', { x: 10, y: 58, width: 15, height: 24, rx: 7, class: 'pp-cup' }), s('rect', { x: 95, y: 58, width: 15, height: 24, rx: 7, class: 'pp-cup' })),
    s('g', { class: 'pet-bob' },
      s('path', { class: 'pet-stalk', d: 'M60 25 C 58 17, 62 12, 68 9.5', fill: 'none' }), s('path', { class: 'pet-stalk', d: 'M60.5 18 C 56 14, 52 13.5, 49 15', fill: 'none' }),
      s('circle', { class: 'pet-glow', cx: 69, cy: 9, r: 9 }), s('circle', { class: 'pet-node', cx: 69, cy: 9, r: 5.5 }), s('circle', { class: 'pet-node small', cx: 48, cy: 15.5, r: 3 }),
      s('ellipse', { class: 'pet-arm l', cx: 19, cy: 80, rx: 6, ry: 9.5 }), s('ellipse', { class: 'pet-arm r', cx: 101, cy: 80, rx: 6, ry: 9.5 }),
      s('ellipse', { class: 'pet-foot', cx: 45, cy: 108, rx: 10, ry: 5 }), s('ellipse', { class: 'pet-foot', cx: 75, cy: 108, rx: 10, ry: 5 }),
      s('path', { class: 'pet-body', d: 'M60 24 C 86 24, 103 43, 103 70 C 103 95, 84 109, 60 109 C 36 109, 17 95, 17 70 C 17 43, 34 24, 60 24 Z' }),
      s('ellipse', { class: 'pet-belly', cx: 60, cy: 88, rx: 25, ry: 15 }),
      s('g', { class: 'pet-eyes' }, s('g', { class: 'pet-eye-open' }, s('ellipse', { class: 'pet-eye', cx: 46, cy: 62, rx: 5.6, ry: 7.2 }), s('ellipse', { class: 'pet-eye', cx: 74, cy: 62, rx: 5.6, ry: 7.2 }),
        s('circle', { class: 'pet-shine', cx: 48, cy: 59, r: 2.1 }), s('circle', { class: 'pet-shine', cx: 76, cy: 59, r: 2.1 })),
        s('path', { class: 'pet-eye-arc', d: 'M40 64 Q 46 56 52 64 M68 64 Q 74 56 80 64', fill: 'none' }),
        s('path', { class: 'pet-eye-shut', d: 'M40 62 Q 46 67 52 62 M68 62 Q 74 67 80 62', fill: 'none' })),
      s('ellipse', { class: 'pet-cheek', cx: 35, cy: 74, rx: 6.5, ry: 4.2 }), s('ellipse', { class: 'pet-cheek', cx: 85, cy: 74, rx: 6.5, ry: 4.2 }),
      s('polyline', { class: 'pet-mouth', points: '50,78 59,78 69,70', fill: 'none' }),
      s('g', { class: 'pet-zz' }, s('text', { x: 92, y: 30 }, 'z'), s('text', { x: 101, y: 18 }, 'z')),
      s('g', { class: 'pet-q' }, s('text', { x: 90, y: 28 }, '?')),
      s('g', { class: 'pet-spark' }, s('path', { d: 'M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z' }), s('path', { d: 'M104 36 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z' }))));

  /* ---------- the dock, the bubble and the panel ---------- */
  let dock, btn, bubble, panel, tabsEl, bodyEl, tab = 'today', openState = false, lastSay = 0, moodTimer = 0, sticky = '', route = { name: 'map' };
  const setMood = (m, ms) => { if (!btn) return; const svg = btn.querySelector('.pet-svg'); ['m-happy', 'm-sleep', 'm-think', 'm-cheer', 'm-wave'].forEach((c) => svg.classList.remove(c));
    clearTimeout(moodTimer); const base = sticky; if (m) svg.classList.add('m-' + m); if (ms) moodTimer = setTimeout(() => setMood(base), ms); };
  const setSticky = (m) => { sticky = m || ''; setMood(sticky); };
  const music = (on) => { if (btn) btn.querySelector('.pet-svg').classList.toggle('m-phones', !!on); };

  const say = (text, opt) => { opt = opt || {}; const p = P(); if (!bubble || openState) return false;
    const now = Date.now(), gap = p.msgs === 'often' ? 20e3 : 75e3;
    if (!opt.force) { if (p.msgs === 'quiet' || p.hide) return false; if ((opt.pri || 1) < 2 && now - lastSay < gap) return false; }   /* chatter waits its turn; recaps do not */
    lastSay = now; const acts = (opt.acts || []).map((a) => h('button', { type: 'button', class: 'btn sm', onclick: () => { hideBubble(); a[1](); } }, a[0]));
    bubble.replaceChildren(...[h('p', null, typeof text === 'string' ? inline(text) : text), acts.length ? h('div', { class: 'pet-acts' }, acts) : null,
      h('button', { type: 'button', class: 'pet-x', 'aria-label': 'Dismiss', onclick: hideBubble }, '\u00d7')].filter(Boolean));
    bubble.hidden = false; requestAnimationFrame(() => bubble.classList.add('on')); clearTimeout(bubble._t);
    bubble._t = setTimeout(hideBubble, opt.ms || Math.min(16e3, 6e3 + String(text).length * 45)); if (opt.mood) setMood(opt.mood, 5e3); return true; };
  const hideBubble = () => { if (!bubble) return; bubble.classList.remove('on'); clearTimeout(bubble._t); bubble.hidden = true; };

  const buildDock = () => {
    dock = h('div', { class: 'pet-dock', id: 'pet-dock' });
    btn = h('button', { type: 'button', class: 'pet-btn', id: 'pet-btn', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'pet-panel', title: 'Relu, your study pet',
      onclick: () => (openState ? close(true) : open()) }, petSvg(), h('span', { class: 'pet-badge', hidden: true }), h('span', { class: 'vh' }, 'Open Relu, your study pet'));
    bubble = h('div', { class: 'pet-bubble', role: 'status', 'aria-live': 'polite', hidden: true });
    panel = h('section', { class: 'pet-panel', id: 'pet-panel', role: 'dialog', 'aria-label': 'Relu, your study pet', hidden: true });
    dock.append(bubble, btn); document.body.append(dock, panel); paintDock();
    btn.addEventListener('mouseenter', () => setMood('wave', 1600));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openState) { e.preventDefault(); close(true); } });
    document.addEventListener('click', (e) => { if (openState && !e.target.closest('#pet-panel, #pet-dock, [data-pet-open]') && e.target.isConnected) close(false); });
    let idle = 0; const wake = () => { if (idle) { clearTimeout(idle); } if (sticky === 'sleep' && !A.focusOnBreak) setSticky(''); idle = setTimeout(() => { if (!openState) setSticky('sleep'); }, 6 * 6e4); };
    ['pointerdown', 'keydown', 'scroll'].forEach((ev) => window.addEventListener(ev, wake, { passive: true })); wake();
    setInterval(() => { if (Math.random() < 0.5 && !A.reduced()) { const e = btn.querySelector('.pet-eyes'); e.classList.add('blink'); setTimeout(() => e.classList.remove('blink'), 160); } }, 4200); };
  const paintDock = () => { if (!dock) return; const p = P(); dock.classList.toggle('mini', !!p.hide); btn.title = p.hide ? 'Show Relu, your study pet' : 'Relu, your study pet';
    document.body.classList.add('has-pet'); document.body.classList.toggle('pet-mini', !!p.hide);
    const n = dueCount() + soonEvents(2).length; const b = btn.querySelector('.pet-badge'); b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n); };

  const open = (which) => { if (which) tab = which; openState = true; hideBubble(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); dock.classList.add('open'); paint();
    const t = panel.querySelector('[role="tab"][aria-selected="true"]'); if (t) t.focus(); setMood('happy', 1800); };
  const close = (refocus) => { openState = false; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); dock.classList.remove('open'); paintDock(); if (refocus) btn.focus(); };

  /* ---------- the panel ---------- */
  const TABS = [['today', 'Today'], ['review', 'Review'], ['notes', 'Notes'], ['progress', 'Progress'], ['dates', 'Dates']];
  const paint = () => { if (!panel || panel.hidden) return;
    const head = h('div', { class: 'pp-head' }, h('div', { class: 'pp-avatar' }, petSvg('m-happy')), h('div', null, h('h2', null, 'Relu'), h('p', { class: 'small muted' }, 'Your study pet. My smile is a ReLU.')),
      h('button', { type: 'button', class: 'iconbtn pp-close', 'aria-label': 'Close', onclick: () => close(true) }, '\u00d7'));
    tabsEl = h('div', { class: 'pp-tabs', role: 'tablist', 'aria-label': 'What Relu can do' }, TABS.map((t) => h('button', { type: 'button', role: 'tab', id: 'pt-' + t[0], 'aria-selected': String(t[0] === tab), 'aria-controls': 'pp-body', tabindex: t[0] === tab ? '0' : '-1',
      onclick: () => { tab = t[0]; paint(); const b = panel.querySelector('#pt-' + t[0]); if (b) b.focus(); } }, t[1], t[0] === 'review' && dueCount() ? h('span', { class: 'pp-count' }, String(dueCount())) : null, t[0] === 'notes' && openNotes().length ? h('span', { class: 'pp-count' }, String(openNotes().length)) : null)));
    tabsEl.addEventListener('keydown', (e) => { const i = TABS.findIndex((t) => t[0] === tab); let j = i; if (e.key === 'ArrowRight') j = (i + 1) % TABS.length; else if (e.key === 'ArrowLeft') j = (i + TABS.length - 1) % TABS.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = TABS.length - 1; else return;
      e.preventDefault(); tab = TABS[j][0]; paint(); panel.querySelector('#pt-' + tab).focus(); });
    bodyEl = h('div', { class: 'pp-body', id: 'pp-body', role: 'tabpanel', 'aria-labelledby': 'pt-' + tab, tabindex: '-1' });
    ({ today: paintToday, review: paintReview, notes: paintNotes, progress: paintProgress, dates: paintDates })[tab](bodyEl);
    const foot = h('div', { class: 'pp-foot' }, h('label', { class: 'small' }, 'Messages ', h('select', { onchange: (e) => { P().msgs = e.target.value; save(); } },
      [['often', 'often'], ['some', 'now and then'], ['quiet', 'only reminders']].map((o) => h('option', { value: o[0], selected: P().msgs === o[0] }, o[1])))),
      h('button', { type: 'button', class: 'linkbtn small', onclick: () => { P().hide = !P().hide; save(); paintDock(); paint(); } }, P().hide ? 'Show Relu in the corner' : 'Tuck Relu away'));
    panel.replaceChildren(head, tabsEl, bodyEl, foot); };

  const put = (el, ...kids) => el.append(...kids.filter((k) => k != null && k !== false));   /* append() would print null as text */
  const section = (title, ...kids) => h('div', { class: 'pp-sec' }, title ? h('h3', null, title) : null, ...kids);
  const go = (hash) => { close(false); A.go(hash); };

  /* Today: a greeting, next steps, reminders, key ideas on this page, and a switch to highlight them */
  const greeting = () => { const hr = new Date().getHours(); return hr < 5 ? 'Still up? Short sessions stick better than late ones.' : hr < 12 ? 'Good morning!' : hr < 18 ? 'Good afternoon!' : 'Good evening!'; };
  const nextSteps = () => { const out = [], p = P(), S = A.S();
    const last = p.last && A.unit(p.last.unit); let target = last && nextUnread(last) ? last : null;
    if (!target) { const w = termWeek(), pace = w.week ? paceFor(w.week) : null, pool = units().filter((u) => nextUnread(u));
      target = (pace && pace[2] !== 'review' && pool.find((u) => u.part === pace[2])) || (w.before ? pool.find((u) => u.part === 'prelim') : null) || pool[0]; }
    if (target) { const sec = nextUnread(target); out.push({ icon: 'read', t: (last === target ? 'Continue with section ' : 'Read section ') + secLabel(target, sec.id) + ', ' + plain(sec.title), go: 'u-' + target.id + '-learn@' + sec.id }); }
    const due = dueCount(); if (due) out.push({ icon: 'review', t: 'Review ' + due + ' key idea' + (due > 1 ? 's' : '') + ' that ' + (due > 1 ? 'are' : 'is') + ' due', tab: 'review' });
    const qs = openNotes(); if (qs.length) out.push({ icon: 'note', t: qs.length + ' open question' + (qs.length > 1 ? 's' : '') + '. The oldest: \u201c' + qs[qs.length - 1].t.slice(0, 70) + (qs[qs.length - 1].t.length > 70 ? '\u2026' : '') + '\u201d', tab: 'notes' });
    const quizU = units().find((u) => { const q = A.quiz[u.id]; if (!q || !q.mcq.length || nextUnread(u)) return false; const r = S.quiz[u.id] || {}; return Object.keys(r).length < q.mcq.length; });
    if (quizU) out.push({ icon: 'quiz', t: 'You have read all of Unit ' + quizU.n + '. Test yourself with its quiz', go: 'u-' + quizU.id + '-quiz' });
    return out.slice(0, 4); };
  const ICON = { read: 'M3 5.5C5 4.6 8 4.6 12 6.2c4-1.6 7-1.6 9-.7V19c-2-.9-5-.9-9 .7C8 18.1 5 18.1 3 19zM12 6.2v13.5', review: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4', note: 'M5 4h14v12H9l-4 4z', quiz: 'M9 9a3 3 0 1 1 4 2.8c-.8.4-1 .9-1 1.7M12 17h.01', date: 'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5' };
  const icon = (k) => s('svg', { viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': 'true', class: 'pp-ico' }, s('path', { d: ICON[k], fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const stepRow = (x) => h('li', null, h('button', { type: 'button', class: 'pp-step', onclick: () => (x.go ? go(x.go) : (tab = x.tab, paint())) }, icon(x.icon), h('span', null, x.t)));
  const paintToday = (box) => { const p = P(), d = today(), steps = nextSteps(), soon = upcoming(7);
    put(box, h('p', { class: 'pp-hello' }, greeting(), ' ', streak() > 1 ? 'A ' + streak() + '-day streak. ' : '', 'Here is what I would do next.'), h('p', { class: 'pp-term-line small' }, termLine()),
      steps.length ? h('ol', { class: 'pp-steps' }, steps.map(stepRow)) : h('p', null, 'Every section is read and nothing is due. Try the Mixed review page, or a unit beyond the outline.'));
    if (soon.length) put(box, section('Coming up', h('ul', { class: 'pp-dates' }, soon.slice(0, 4).map((e) => h('li', { class: e.mine ? 'mine' : '' }, h('b', null, e.when), ' ', e.t)))));
    const u = route.unit && A.unit(route.unit), keys = u ? (A.keyIdeas || {})[u.id] || {} : {};
    if (u && Object.keys(keys).length) put(box, section('Key ideas of Unit ' + u.n, h('ol', { class: 'pp-keys' }, u.sections.filter((x) => keys[x.id]).map((x) => h('li', null,
      h('a', { href: '#u-' + u.id + '-learn@' + x.id, onclick: (e) => { e.preventDefault(); go('u-' + u.id + '-learn@' + x.id); } }, plain(x.title)), h('p', null, inline(keys[x.id])))))));
    put(box, section('Today', h('div', { class: 'pp-stats' }, stat(d.r || 0, 'sections read'), stat(d.c || 0, 'cards reviewed'), stat(Math.round(d.f || 0), 'focus minutes'))),
      h('label', { class: 'pp-switch' }, h('input', { type: 'checkbox', checked: !!p.keys, onchange: (e) => { p.keys = e.target.checked; save(); applyKeys(); } }), h('span', null, 'Highlight the key ideas on every page')),
      A.focus ? h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'btn sm pri', onclick: () => { A.focus.start('focus'); paint(); } }, A.focus.running() ? 'Timer running: ' + A.focus.left() : 'Start a focus session'),
        h('button', { type: 'button', class: 'btn sm', onclick: () => { A.focus.toggleMusic(); paint(); } }, A.focus.playing() ? 'Pause the lofi beats' : 'Play lofi beats'),
        h('a', { class: 'btn sm', href: '#focus', onclick: (e) => { e.preventDefault(); go('focus'); } }, 'Focus room')) : null); };
  const stat = (n, label) => h('div', { class: 'pp-stat' }, h('b', null, String(n)), h('span', null, label));
  const applyKeys = () => document.documentElement.classList.toggle('keys-on', !!P().keys);

  /* Review: key ideas and terms with spaced repetition (boxes 1 to 6; a card you know waits 1, 2, 4, 8, 16, then 32 days) */
  let deck = 'keys', scope = 'started', queue = null, showBack = false, sessionN = 0, lastRound = 0;
  const keyCards = () => { const out = []; units().forEach((u) => { const k = (A.keyIdeas || {})[u.id] || {}; u.sections.forEach((x, i) => { if (k[x.id]) out.push({ id: 'k:' + u.id + ':' + x.id, u, sec: x, i, front: x.title, back: k[x.id] }); }); }); return out; };
  const termCards = () => (A.glossary || []).filter((g) => g.def).map((g) => ({ id: 't:' + (g.id || g.term), front: g.term, sym: g.sym, back: g.def, u: g.unit ? A.unit(g.unit) : null }));
  const inScope = (c) => { if (!c.u) return scope !== 'started'; if (scope === 'all') return true; if (scope === 'here') return route.unit === c.u.id; return Object.keys(readOf(c.u)).length > 0; };
  const dueCount = () => { const cards = P().cards, now = Date.now(); return Object.keys(cards).filter((k) => cards[k].d <= now).length; };
  const buildQueue = () => { lastRound = 0; const cards = P().cards, now = Date.now(), all = (deck === 'keys' ? keyCards() : termCards()).filter(inScope);
    const due = all.filter((c) => cards[c.id] && cards[c.id].d <= now).sort((a, b) => cards[a.id].d - cards[b.id].d);
    const fresh = all.filter((c) => !cards[c.id]).slice(0, 10); queue = due.concat(fresh); showBack = false; sessionN = 0; };
  const grade = (c, g) => { const cards = P().cards, cur = cards[c.id] || { b: 0, n: 0 };
    if (g === 'again') { cur.b = 1; cur.d = Date.now() + 10 * 6e4; queue.push(c); } else { cur.b = Math.min(6, (cur.b || 0) + (g === 'easy' ? 2 : 1)); cur.d = Date.now() + INT[cur.b] * DAY - 3600e3; }
    cur.n = (cur.n || 0) + 1; cards[c.id] = cur; queue.shift(); showBack = false; sessionN++; bump('c'); save(); paintDock();
    if (!queue.length) { lastRound = sessionN; setMood('cheer', 2500); } paint(); };
  const paintReview = (box) => { if (!queue || (!queue.length && !lastRound)) buildQueue();
    const seg = (opts, cur, set) => h('div', { class: 'seg' }, opts.map((o) => h('button', { type: 'button', 'aria-pressed': String(o[0] === cur), onclick: () => { set(o[0]); buildQueue(); paint(); } }, o[1])));
    put(box, h('div', { class: 'pp-row wrap' }, seg([['keys', 'Key ideas'], ['terms', 'Terms']], deck, (v) => { deck = v; }),
      seg([['started', 'Units I started'], ['here', 'This unit'], ['all', 'Everything']], scope, (v) => { scope = v; })));
    const c = queue[0];
    if (!c) { put(box, h('div', { class: 'pp-empty' }, lastRound ? h('p', { class: 'pp-done' }, 'Round done: ' + lastRound + ' card' + (lastRound > 1 ? 's' : '') + ' reviewed. Well done.') : null, h('p', null, scope === 'started' && !units().some((u) => Object.keys(readOf(u)).length) ? 'Mark a section as read and its key idea joins your cards. Or choose Everything to start now.' : 'Nothing is due here. Cards you know come back after 1, 2, 4, 8, 16 and then 32 days.'),
      h('button', { type: 'button', class: 'btn sm', onclick: () => { buildQueue(); paint(); } }, 'Check again'))); return; }
    const where = c.u ? 'Unit ' + c.u.n + (c.sec ? ', section ' + (c.i + 1) : '') + ': ' + c.u.title : 'Glossary';
    const card = h('div', { class: 'pp-card' + (showBack ? ' back' : '') }, h('p', { class: 'small muted' }, where),
      h('h3', null, inline(c.front), c.sym ? h('span', { class: 'pp-sym' }, ' ', A.tex(c.sym)) : null),
      h('p', { class: 'pp-ask' }, deck === 'keys' ? 'What is the key idea of this section?' : 'What does it mean?'),
      showBack ? h('div', { class: 'pp-ans' }, h('p', null, inline(c.back)), c.sec ? h('a', { href: '#u-' + c.u.id + '-learn@' + c.sec.id, onclick: (e) => { e.preventDefault(); go('u-' + c.u.id + '-learn@' + c.sec.id); } }, 'Open the section') : null) : null);
    put(box, h('p', { class: 'small muted' }, queue.length + ' card' + (queue.length > 1 ? 's' : '') + ' in this round. Say the answer to yourself, then check.'), card,
      showBack ? h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'btn sm', onclick: () => grade(c, 'again') }, 'Not yet'), h('button', { type: 'button', class: 'btn sm pri', onclick: () => grade(c, 'good') }, 'I knew it'), h('button', { type: 'button', class: 'btn sm', onclick: () => grade(c, 'easy') }, 'Easy'))
        : h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'btn sm pri', onclick: () => { showBack = true; paint(); const b = panel.querySelector('.pp-row .btn.pri'); if (b) b.focus(); } }, 'Show the answer'))); };

  /* Notes: questions to ask, things to review, ideas; each remembers where it was written */
  const openNotes = () => P().notes.filter((n) => !n.done);
  const KIND = { q: 'Question', r: 'To review', i: 'Idea' };
  let draft = { t: '', k: 'q', at: null }, showDone = false, editing = null;
  const here = () => { if (!route.unit) return route.name && route.name !== 'map' ? { page: route.name } : null; const u = A.unit(route.unit); let sid = null;
    document.querySelectorAll('#main section.sec').forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.45) sid = el.id.replace(/^sec-/, ''); });
    return { unit: u.id, sec: sid }; };
  const where = (at) => { if (!at) return null; if (at.page) return { label: 'Page: ' + at.page, hash: at.page };
    const u = A.unit(at.unit); if (!u) return null; const i = at.sec ? secIndex(u, at.sec) : -1;
    return { label: 'Unit ' + u.n + (i >= 0 ? ', section ' + (i + 1) + ': ' + plain(u.sections[i].title) : ': ' + u.title), hash: 'u-' + u.id + '-learn' + (i >= 0 ? '@' + at.sec : '') }; };
  const addNote = () => { const t = draft.t.trim(); if (!t) return false; P().notes.unshift({ id: uid(), t, k: draft.k, at: draft.at, c: Date.now(), done: 0 }); draft = { t: '', k: draft.k, at: null }; save(); paintDock();
    A.toast('Note saved', 'Find it under Notes in Relu\'s panel.'); return true; };
  const paintNotes = (box) => { if (!draft.at) draft.at = here(); const p = P();
    const ta = h('textarea', { id: 'pp-note', rows: 3, placeholder: 'What is unclear, or what should you come back to?', 'aria-label': 'New note' }); ta.value = draft.t;
    ta.addEventListener('input', () => { draft.t = ta.value; }); ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (addNote()) paint(); } });
    const loc = where(draft.at);
    put(box, h('div', { class: 'pp-new' }, h('div', { class: 'seg', role: 'group', 'aria-label': 'Kind of note' }, Object.keys(KIND).map((k) => h('button', { type: 'button', 'aria-pressed': String(draft.k === k), onclick: () => { draft.k = k; paint(); } }, KIND[k]))),
      ta, h('div', { class: 'pp-row' }, loc ? h('span', { class: 'small muted pp-at' }, 'About ', loc.label, ' ', h('button', { type: 'button', class: 'linkbtn small', onclick: () => { draft.at = { none: 1 }; paint(); } }, 'remove')) : h('span', { class: 'small muted' }, 'Not tied to a page.'),
        h('button', { type: 'button', class: 'btn sm pri', onclick: () => { if (addNote()) paint(); else ta.focus(); } }, 'Save note'))));
    const list = p.notes.filter((n) => showDone || !n.done);
    if (!p.notes.length) put(box, h('p', { class: 'pp-empty small muted' }, 'Notes you save appear here, with a link back to where you wrote them. Ctrl+Enter saves.'));
    put(box, h('ul', { class: 'pp-notes' }, list.map((n) => { const w = where(n.at);
      if (editing === n.id) { const e2 = h('textarea', { rows: 3, 'aria-label': 'Edit note' }); e2.value = n.t;
        return h('li', null, e2, h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'btn sm pri', onclick: () => { n.t = e2.value.trim() || n.t; editing = null; save(); paint(); } }, 'Save'), h('button', { type: 'button', class: 'btn sm', onclick: () => { editing = null; paint(); } }, 'Cancel'))); }
      return h('li', { class: n.done ? 'done' : '' }, h('div', { class: 'pp-note-top' }, h('span', { class: 'pp-kind k-' + n.k }, KIND[n.k] || 'Note'), h('span', { class: 'small muted' }, new Date(n.c).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))),
        h('p', null, n.t), w ? h('a', { class: 'small', href: '#' + w.hash, onclick: (e) => { e.preventDefault(); go(w.hash); } }, w.label) : null,
        h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'linkbtn small', onclick: () => { n.done = n.done ? 0 : Date.now(); save(); paintDock(); paint(); if (n.done) setMood('happy', 1500); } }, n.done ? 'Reopen' : n.k === 'q' ? 'Answered' : 'Done'),
          h('button', { type: 'button', class: 'linkbtn small', onclick: () => { editing = n.id; paint(); } }, 'Edit'),
          h('button', { type: 'button', class: 'linkbtn small', onclick: () => { const i = p.notes.indexOf(n); p.notes.splice(i, 1); save(); paintDock(); paint();
            A.toast('Note deleted', ''); lastDeleted = [i, n]; } }, 'Delete'))); })),
      h('div', { class: 'pp-row wrap' }, p.notes.some((n) => n.done) ? h('button', { type: 'button', class: 'linkbtn small', onclick: () => { showDone = !showDone; paint(); } }, showDone ? 'Hide finished notes' : 'Show finished notes (' + p.notes.filter((n) => n.done).length + ')') : null,
        lastDeleted ? h('button', { type: 'button', class: 'linkbtn small', onclick: () => { p.notes.splice(lastDeleted[0], 0, lastDeleted[1]); lastDeleted = null; save(); paint(); } }, 'Undo delete') : null,
        p.notes.length ? h('button', { type: 'button', class: 'linkbtn small', onclick: copyNotes }, 'Copy all as Markdown') : null)); };
  let lastDeleted = null;
  const copyNotes = () => { const md = '# My notes on the mathematics of deep learning\n\n' + P().notes.map((n) => { const w = where(n.at); return '- [' + (n.done ? 'x' : ' ') + '] **' + (KIND[n.k] || 'Note') + '.** ' + n.t.replace(/\n/g, ' ') + (w ? ' (' + w.label + ')' : ''); }).join('\n') + '\n';
    const done = () => A.toast('Copied', 'Your notes are on the clipboard as Markdown.');
    const fallback = () => { const t = h('textarea', { style: { position: 'fixed', opacity: '0' } }); t.value = md; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* not allowed */ } t.remove(); if (ok) done(); else A.toast('Copy was blocked', 'Select the notes and copy them by hand.'); };
    try { navigator.clipboard.writeText(md).then(done, fallback); } catch (e) { fallback(); } };

  /* Progress: today, a two-week chart, the streak, and each part */
  const streak = () => { const d = P().days; let n = 0; const t = new Date(); const active = (k) => { const x = d[k]; return x && ((x.r || 0) + (x.c || 0) + (x.q || 0) > 0 || (x.f || 0) >= 10); };
    if (!active(dkey(t))) t.setDate(t.getDate() - 1); while (active(dkey(t))) { n++; t.setDate(t.getDate() - 1); } return n; };
  const bars = (vals, labels, unit) => { const W = 336, H = 92, max = Math.max(1, ...vals), bw = W / vals.length;
    return s('svg', { viewBox: '0 0 ' + W + ' ' + (H + 18), class: 'pp-bars', role: 'img', 'aria-label': unit + ' per day over the last two weeks: ' + vals.join(', ') },
      s('line', { x1: 0, y1: H, x2: W, y2: H, class: 'pp-axis' }),
      ...vals.map((v, i) => { const hh = v ? Math.max(3, v / max * (H - 16)) : 0; return s('g', null, s('title', null, labels[i] + ': ' + v + ' ' + unit), v ? s('rect', { x: i * bw + 3, y: H - hh, width: bw - 6, height: hh, rx: 3, class: 'pp-bar' }) : null,
        v && v === max ? s('text', { x: i * bw + bw / 2, y: H - hh - 4, class: 'pp-bl' }, String(v)) : null); }),
      s('text', { x: 2, y: H + 15, class: 'pp-tl' }, labels[0]), s('text', { x: W - 2, y: H + 15, class: 'pp-tl end' }, 'today')); };
  const paintProgress = (box) => { const S = A.S(), d = P().days, ks = [], labs = []; for (let i = 13; i >= 0; i--) { const t = new Date(); t.setDate(t.getDate() - i); ks.push(dkey(t)); labs.push(t.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })); }
    const total = A.units.reduce((a, u) => a + u.sections.length, 0), read = A.units.reduce((a, u) => a + Object.keys(readOf(u)).length, 0);
    const mcq = A.units.reduce((a, u) => a + ((A.quiz[u.id] || {}).mcq || []).length, 0), right = Object.values(S.quiz).reduce((a, r) => a + Object.values(r).filter((v) => v === 'r').length, 0);
    const known = Object.values(P().cards).filter((c) => c.b >= 3).length;
    put(box, h('div', { class: 'pp-stats' }, stat(read + '/' + total, 'sections read'), stat(right + '/' + mcq, 'quiz, first try'), stat(known, 'cards well known'), stat(streak(), 'day streak')),
      section('Sections read, last two weeks', bars(ks.map((k) => (d[k] || {}).r || 0), labs, 'sections')),
      ks.some((k) => (d[k] || {}).f) ? section('Focus minutes, last two weeks', bars(ks.map((k) => Math.round((d[k] || {}).f || 0)), labs, 'minutes')) : null,
      section('By part', h('ul', { class: 'pp-parts' }, ORDER.map((pid) => { const pt = A.part(pid); if (!pt) return null; const us = A.units.filter((u) => u.part === pid), n = us.reduce((a, u) => a + u.sections.length, 0), r = us.reduce((a, u) => a + Object.keys(readOf(u)).length, 0);
        return h('li', { 'data-part': pid }, h('span', null, 'Part ' + pt.n + '. ' + pt.title), h('span', { class: 'meter' }, h('b', { style: { width: (n ? r / n * 100 : 0) + '%' } })), h('span', { class: 'small muted' }, r + '/' + n)); }))),
      h('p', null, h('a', { href: '#progress', onclick: (e) => { e.preventDefault(); go('progress'); } }, 'Open the full progress page'))); };

  /* Dates: the term, its key dates and lectures, and your own deadlines */
  const myEvents = () => P().events.map((e) => ({ e, d: parseDay(e.d) })).filter((x) => x.d).sort((a, b) => a.d - b.d || (a.e.time || '').localeCompare(b.e.time || ''));
  const soonEvents = (n) => myEvents().filter((x) => { const k = daysUntil(x.d); return k >= 0 && k <= n; });
  const upcoming = (n) => { const out = [], now = new Date();
    myEvents().forEach((x) => { const k = daysUntil(x.d); if (k >= 0 && k <= n) out.push({ k, when: k < 2 ? inDays(k) : fmtDay(x.d), t: x.e.t + (x.e.time ? ', ' + x.e.time : ''), mine: true }); });
    TERM.dates.forEach((x) => { const d = parseDay(x[0]), k = daysUntil(d); if (k >= 0 && k <= n) out.push({ k, when: k < 2 ? inDays(k) : fmtDay(d), t: x[1] }); });
    const lec = lectureDays.map((k) => lectureAt(k)).find((t) => t.getTime() + 80 * 6e4 > now.getTime());
    if (lec) { const k = daysUntil(lec); if (k <= Math.min(n, 2)) out.push({ k, when: (k < 2 ? inDays(k) : fmtDay(lec)) + ' ' + lec.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }), t: 'Lecture (until 3:50 pm Waterloo time)' }); }
    return out.sort((a, b) => a.k - b.k); };
  let evDraft = { t: '', d: '', time: '' };
  const termBar = () => { const s0 = parseDay(TERM.start), e0 = parseDay(TERM.exams[1]), span = e0 - s0, x = (d) => Math.max(0, Math.min(100, (d - s0) / span * 100));
    const r0 = parseDay(TERM.reading[0]), r1 = parseDay(TERM.reading[1]), ex0 = parseDay(TERM.exams[0]), now = new Date();
    return h('div', { class: 'pp-term', 'aria-hidden': 'true' }, h('span', { class: 'seg-cls', style: { left: '0%', width: x(parseDay(TERM.end)) + '%' } }),
      h('span', { class: 'seg-rw', style: { left: x(r0) + '%', width: (x(r1) - x(r0)) + '%' } }), h('span', { class: 'seg-ex', style: { left: x(ex0) + '%', width: (100 - x(ex0)) + '%' } }),
      now >= s0 && now <= e0 ? h('span', { class: 'now', style: { left: x(now) + '%' } }) : null); };
  const termLine = () => { const w = termWeek(), pace = w.week ? paceFor(w.week) : null;
    return w.before ? 'Winter 2027 classes begin on Monday, January 11, in ' + w.before + ' day' + (w.before > 1 ? 's' : '') + '.' : w.reading ? 'Reading week.' : w.exams ? 'Examination period.' : w.after ? 'The term is over.'
      : 'Week ' + w.week + ' of 12: ' + (pace[2] === 'review' ? 'review week' : 'Part ' + A.part(pace[2]).n + ', ' + A.part(pace[2]).title) + '.'; };
  const paintDates = (box) => { const w = termWeek(), pace = w.week ? paceFor(w.week) : null;
    const status = w.before ? 'Classes begin on Monday, January 11, in ' + w.before + ' day' + (w.before > 1 ? 's' : '') + '. The Preliminaries, P1 to P5, are a good warm-up before then.'
      : w.reading ? 'Reading week. A good time to review Parts I and II and to clear your open questions.'
        : w.exams ? 'The examination period. Use Review with Everything selected, and the cheat sheet.' : w.after ? 'The Winter 2027 term is over.'
          : 'Week ' + w.week + ' of 12. Suggested pace: ' + (pace[2] === 'review' ? 'mixed review and the formula sheet' : 'Part ' + A.part(pace[2]).n + ', ' + A.part(pace[2]).title + ' (Units ' + A.units.filter((u) => u.part === pace[2]).map((u) => u.n).join(', ') + ')') + '.';
    put(box, section(TERM.name + ': AMATH 446/646', h('p', null, status), termBar(), h('p', { class: 'pp-legend small muted' }, h('i', { class: 'k-cls' }), 'classes ', h('i', { class: 'k-rw' }), 'reading week ', h('i', { class: 'k-ex' }), 'exams'),
      h('p', { class: 'small' }, 'Lectures on Mondays and Wednesdays, 2:30 to 3:50 pm. The suggested pace is this guide\'s, from the Course page; the course\'s own is not published.')),
      section('Key dates', h('ul', { class: 'pp-dates' }, TERM.dates.map((x) => { const d = parseDay(x[0]), k = daysUntil(d); return h('li', { class: k < 0 ? 'past' : '' }, h('b', null, fmtDay(d)), ' ', x[1]); })),
        h('p', { class: 'small muted' }, 'From the university\'s important dates for Winter 2027, checked on December 25, 2026. Assignment and exam dates for the course are in its outline on LEARN: add them below.')));
    const t = h('input', { type: 'text', placeholder: 'Assignment 1', 'aria-label': 'What is due', value: evDraft.t, oninput: (e) => { evDraft.t = e.target.value; } });
    const d = h('input', { type: 'date', 'aria-label': 'Date', value: evDraft.d, oninput: (e) => { evDraft.d = e.target.value; } });
    const tm = h('input', { type: 'time', 'aria-label': 'Time, optional', value: evDraft.time, oninput: (e) => { evDraft.time = e.target.value; } });
    const add = () => { if (!evDraft.t.trim() || !parseDay(evDraft.d)) { A.toast('Add a title and a date', ''); return; } P().events.push({ id: uid(), t: evDraft.t.trim(), d: evDraft.d, time: evDraft.time }); evDraft = { t: '', d: '', time: '' }; save(); paintDock(); paint(); };
    put(box, section('My dates', h('div', { class: 'pp-evform' }, t, d, tm, h('button', { type: 'button', class: 'btn sm pri', onclick: add }, 'Add')),
      h('ul', { class: 'pp-dates mine' }, myEvents().map((x) => { const k = daysUntil(x.d); return h('li', { class: k < 0 ? 'past' : '' }, h('b', null, fmtDay(x.d)), ' ', x.e.t + (x.e.time ? ', ' + x.e.time : ''), h('span', { class: 'small muted' }, ' (' + inDays(k) + ') '),
        h('button', { type: 'button', class: 'linkbtn small', onclick: () => { P().events.splice(P().events.indexOf(x.e), 1); save(); paintDock(); paint(); } }, 'Remove')); })),
      myEvents().length ? null : h('p', { class: 'small muted' }, 'I remind you of anything due within two days when you open the guide.'))); };

  /* ---------- reactions ---------- */
  const CHEER = ['Nice work.', 'One more down.', 'Good progress.', 'That one is in the bag.', 'Steady wins.', 'Your gradient points the right way.'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const onRead = (x) => { bump('r'); const u = A.unit(x.unit); if (!u) return; const k = ((A.keyIdeas || {})[u.id] || {})[x.sec], left = u.sections.filter((y) => !readOf(u)[y.id]).length;
    if (!left) { say('Unit ' + u.n + ' is read! Want to check yourself with its quiz?', { mood: 'cheer', pri: 2, acts: [['Open the quiz', () => A.go('u-' + u.id + '-quiz')]] }); return; }
    say(pick(CHEER) + (k ? ' Key idea of ' + secLabel(u, x.sec) + ': ' + k : ''), { mood: 'happy', pri: k ? 2 : 1, ms: k ? 15e3 : 6e3 }); };
  A.on('read', onRead);
  A.on('award', (x) => { if (/^q:/.test(x.key)) { bump('q'); if (Math.random() < 0.35) say(pick(['Right on the first try!', 'Correct, and it counts.', 'Exactly.']), { mood: 'happy', ms: 4500 }); } else if (/^m:/.test(x.key)) say('Mission complete. Experiments make theorems stick.', { mood: 'cheer' }); });
  A.on('badge', (b) => say('Badge earned: **' + b.name + '**. ' + b.how, { mood: 'cheer', force: true }));
  A.on('route', (r) => { route = r; if (r.unit) { P().last = { unit: r.unit }; save(); }
    if (openState) paint(); });
  A.on('music', (on) => music(on));
  A.on('timer', (x) => { if (x.phase === 'focus' && x.event === 'start') setSticky(''); if (x.event === 'end') { setMood(x.phase === 'focus' ? 'cheer' : 'wave', 4000); say(x.text, { force: true, ms: 14e3, acts: x.acts }); }
    if (x.phase !== 'focus' && x.event === 'start') setSticky('sleep'); if (x.phase !== 'focus' && x.event === 'end') setSticky(''); paintDock(); if (openState) paint(); });
  A.on('reset', () => { queue = null; paintDock(); });

  A.pet = { open, close, say, mood: setMood, note: (at) => { draft = { t: '', k: 'q', at: at || here() }; tab = 'notes'; open(); setTimeout(() => { const t = document.getElementById('pp-note'); if (t) t.focus(); }, 30); },
    review: () => { tab = 'review'; buildQueue(); open(); }, svg: petSvg, upcoming, termWeek, streak };

  A.on('start', () => { applyKeys(); buildDock();
    /* once a day: hello, with the first next step and anything due soon */
    setTimeout(() => { const p = P(), k = dkey(); const soon = soonEvents(2);
      if (soon.length) { const x = soon[0]; say('Reminder: **' + x.e.t + '** is due ' + inDays(daysUntil(x.d)) + (x.e.time ? ' at ' + x.e.time : '') + '.', { force: true, mood: 'think', acts: [['See my dates', () => open('dates')]] }); p.seen.remind = k; save(); return; }
      if (p.seen.hello === k || p.hide) return; p.seen.hello = k; save(); const st = nextSteps()[0];
      say(greeting() + ' I\'m Relu, your study pet. ' + (st ? 'Next up: ' + st.t + '.' : 'Click me for review cards, notes and dates.'), { mood: 'wave', ms: 12e3, force: p.msgs !== 'quiet',
        acts: st ? [[st.go ? 'Go there' : 'Show me', () => (st.go ? A.go(st.go) : open(st.tab))], ['Open my panel', () => open('today')]] : [['Open my panel', () => open('today')]] }); }, 1400); });
})();
