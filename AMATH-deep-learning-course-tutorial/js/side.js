/* The chapters sidebar.
   Wide windows (1100 px and up): docked at the left, either expanded or collapsed to a rail of unit numbers; the choice
   is saved with the progress. Narrow windows: a drawer that slides in over the page and closes after a choice.
   Each part folds; each unit expands to its sections (which scroll to the section) and its other four stages. On a
   Learn page, the section in view is marked as you scroll. Progress rings follow the same numbers as the map. */
(function () {
  'use strict';
  const A = window.App, h = A.h, s = A.s;
  const WIDE = window.matchMedia('(min-width: 1100px)');
  const STAGES = [['play', 'Play'], ['prove', 'Prove'], ['quiz', 'Quiz'], ['sources', 'Sources']];
  let side, scrim, toggle, drawer = false, here = { unit: null, stage: null }, queued = false, spy = 0, current = null;
  const opened = new Set(), folded = new Set();
  const wide = () => WIDE.matches;
  const rail = () => wide() && A.S().side === 'rail';
  const pct = (v) => Math.round((v || 0) * 100);

  const glyph = () => s('svg', { viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    s('rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 3 }), s('path', { d: 'M9.5 4.5v15M5.8 8.5h1.4M5.8 11.5h1.4M5.8 14.5h1.4' }));
  const chev = () => s('svg', { class: 'chev', viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d: 'M6 3.5 10.5 8 6 12.5' }));
  const ring = (u, st, cls) => h('span', { class: 'mring' + (cls ? ' ' + cls : ''), style: { '--p': pct(st.mastery) }, 'aria-hidden': 'true' }, String(u.n));

  /* ---------- opening and closing ---------- */
  const label = () => (wide() ? (rail() ? 'Expand the chapters' : 'Collapse the chapters') : (drawer ? 'Close the chapters' : 'Open the chapters'));
  const paintToggle = () => { if (!toggle) return; const l = label(); toggle.setAttribute('aria-label', l); toggle.title = l; toggle.setAttribute('aria-expanded', String(wide() ? !rail() : drawer)); };
  const setDrawer = (on, refocus) => { drawer = on && !wide(); document.body.classList.toggle('drawer', drawer); scrim.hidden = !drawer;
    ['main', 'top'].forEach((k) => { const x = k === 'main' ? document.getElementById('main') : document.querySelector('.top'); if (x) { if (drawer) x.setAttribute('inert', ''); else x.removeAttribute('inert'); } });
    paintToggle(); if (drawer) { draw(); const f = side.querySelector('[aria-current="page"], .side-u, button'); if (f) f.focus({ preventScroll: true }); reveal(); }
    else if (refocus && toggle) toggle.focus(); };
  const setRail = (on) => { const S = A.S(); S.side = on ? 'rail' : 'open'; A.save(); document.body.setAttribute('data-side', S.side); paintToggle(); draw(); };
  const flip = () => { if (wide()) setRail(!rail()); else setDrawer(!drawer, false); };

  /* ---------- drawing ---------- */
  const goSection = (u, sec) => (e) => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault();
    if (drawer) setDrawer(false, false);
    if (here.unit === u.id && here.stage === 'learn') { const el = document.getElementById('sec-' + sec.id); if (el) { const far = Math.abs(el.getBoundingClientRect().top) > 1.5 * window.innerHeight; el.scrollIntoView({ block: 'start', behavior: A.reduced() || far ? 'auto' : 'smooth' }); focusHead(el); } }
    else A.go('u-' + u.id, { scrollTo: 'sec-' + sec.id }); };
  const focusHead = (el) => { const hd = el.querySelector('h2'); if (hd) { hd.setAttribute('tabindex', '-1'); hd.focus({ preventScroll: true }); } };
  A.focusHead = focusHead;
  const closeOnPick = () => { if (drawer) setDrawer(false, false); };

  const unitRow = (u) => {
    const S = A.S(), st = A.unitStats(u), isHere = here.unit === u.id, isOpen = opened.has(u.id), read = S.read[u.id] || {}, sub = 'su-' + u.id;
    const row = h('div', { class: 'side-row' },
      h('a', { class: 'side-u', href: '#u-' + u.id, 'data-k': 'u:' + u.id, 'aria-current': isHere && here.stage === 'learn' ? 'page' : null, onclick: closeOnPick },
        ring(u, st, isHere ? 'here' : ''), h('span', { class: 't' }, u.title), h('span', { class: 'sr' }, ', ' + pct(st.mastery) + '% done')),
      h('button', { class: 'side-x', type: 'button', 'data-k': 'x:' + u.id, 'aria-expanded': String(isOpen), 'aria-controls': sub, 'aria-label': (isOpen ? 'Hide' : 'Show') + ' the sections of Unit ' + u.n,
        onclick: () => { if (opened.has(u.id)) opened.delete(u.id); else opened.add(u.id); draw(); } }, chev()));
    const secs = h('ol', { class: 'side-secs' }, u.sections.map((sec, i) => h('li', null,
      h('a', { href: '#u-' + u.id, 'data-k': 's:' + u.id + ':' + sec.id, 'data-sec': 'sec-' + sec.id, class: read[sec.id] ? 'read' : null, onclick: goSection(u, sec) },
        h('span', { class: 'no' }, u.n + '.' + (i + 1)), h('span', { class: 't' }, A.inline(sec.title)), read[sec.id] ? h('span', { class: 'tick', title: 'Read' }, '\u2713') : null))));
    const stages = h('div', { class: 'side-stages' }, STAGES.map((sg) => { const v = st.parts[sg[0]];
      return h('a', { href: '#u-' + u.id + '-' + sg[0], 'data-k': 'g:' + u.id + ':' + sg[0], 'aria-current': isHere && here.stage === sg[0] ? 'page' : null, onclick: closeOnPick },
        sg[1], v != null && v > 0 ? h('span', { class: 'gpct' }, pct(v) + '%') : null); }));
    return h('li', { class: 'side-unit' + (isHere ? ' here' : '') }, row, h('div', { class: 'side-sub', id: sub, hidden: !isOpen }, secs, stages)); };

  const full = () => {
    const done = A.units.reduce((a, u) => a + A.unitStats(u).mastery, 0) / A.units.length;
    const head = h('div', { class: 'side-head' }, h('h2', { id: 'side-title' }, 'Chapters'), h('span', { class: 'side-total' }, pct(done) + '% done'),
      wide() ? h('button', { class: 'iconbtn sm', type: 'button', 'data-k': 'collapse', 'aria-label': 'Collapse the chapters', title: 'Collapse', onclick: () => setRail(true) }, '\u00AB')
        : h('button', { class: 'iconbtn sm', type: 'button', 'data-k': 'close', 'aria-label': 'Close the chapters', title: 'Close', onclick: () => setDrawer(false, true) }, '\u00D7'));
    const parts = A.parts.map((p) => { const isFolded = folded.has(p.id), id = 'sp-' + p.id, us = A.units.filter((u) => u.part === p.id);
      return h('section', { class: 'side-part', 'data-part': p.id },
        h('button', { class: 'side-ph', type: 'button', 'data-k': 'p:' + p.id, 'aria-expanded': String(!isFolded), 'aria-controls': id, onclick: () => { if (folded.has(p.id)) folded.delete(p.id); else folded.add(p.id); draw(); } },
          h('i', { class: 'key', 'aria-hidden': 'true' }), h('span', null, 'Part ' + p.n + '. ' + p.title), chev()),
        h('ol', { class: 'side-units', id, hidden: isFolded }, us.map(unitRow))); });
    return [head, h('a', { class: 'side-map', href: '#map', 'data-k': 'map', onclick: closeOnPick }, 'The route and contents'), parts]; };

  const railView = () => [h('button', { class: 'iconbtn sm side-expand', type: 'button', 'data-k': 'expand', 'aria-label': 'Expand the chapters', title: 'Expand', onclick: () => setRail(false) }, '\u00BB'),
    A.parts.map((p) => h('div', { class: 'rail-part', 'data-part': p.id, role: 'group', 'aria-label': 'Part ' + p.n + '. ' + p.title },
      A.units.filter((u) => u.part === p.id).map((u) => { const st = A.unitStats(u), isHere = here.unit === u.id;
        return h('a', { class: 'rail-u', href: '#u-' + u.id, 'data-k': 'u:' + u.id, title: 'Unit ' + u.n + ': ' + u.title + ' (' + pct(st.mastery) + '% done)',
          'aria-label': 'Unit ' + u.n + ': ' + u.title + ', ' + pct(st.mastery) + '% done', 'aria-current': isHere ? 'page' : null }, ring(u, st, isHere ? 'here' : '')); })))];

  const draw = () => { if (!side) return; queued = false;
    const f = document.activeElement, key = f && side.contains(f) ? f.getAttribute('data-k') : null, top = side.scrollTop;
    side.classList.toggle('is-rail', rail()); side.replaceChildren(...(rail() ? railView() : full()).flat(Infinity));
    side.scrollTop = top; current = null; markSection();
    if (key) { const alias = { collapse: 'expand', expand: 'collapse' }, g = side.querySelector('[data-k="' + key + '"]') || (alias[key] && side.querySelector('[data-k="' + alias[key] + '"]')); if (g) g.focus({ preventScroll: true }); } };
  A.sideRedraw = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  /* keep the item for the current place in view inside the sidebar, without moving the page */
  const reveal = () => { const a = side.querySelector('[data-sec][aria-current]') || side.querySelector('.here .side-u, .rail-u[aria-current]');
    if (!a) return; const r = a.getBoundingClientRect(), b = side.getBoundingClientRect();
    if (r.top < b.top + 60 || r.bottom > b.bottom - 24) side.scrollTop += r.top - b.top - b.height / 3; };

  /* ---------- the section in view, on a Learn page ---------- */
  const markSection = () => { spy = 0; if (here.stage !== 'learn' || rail()) return;
    const secs = document.querySelectorAll('#main .sec'); if (!secs.length) return;
    const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 0) + 90;
    let at = secs[0].id; for (const el of secs) { if (el.getBoundingClientRect().top <= line) at = el.id; else break; }
    if (at === current) return; current = at;
    side.querySelectorAll('[data-sec]').forEach((a) => { if (a.getAttribute('data-sec') === at) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    if (wide()) reveal(); };
  window.addEventListener('scroll', () => { if (!spy) spy = requestAnimationFrame(markSection); }, { passive: true });

  /* ---------- wiring ---------- */
  A.sideRoute = (unit, stage) => { here = { unit, stage }; if (unit) opened.add(unit); if (drawer) setDrawer(false, false); current = null; draw(); if (wide()) reveal(); };
  A.sideInit = () => {
    const top = document.querySelector('.top'); side = document.getElementById('side'); scrim = document.getElementById('scrim');
    toggle = h('button', { class: 'iconbtn sidetoggle', id: 'side-toggle', type: 'button', 'aria-controls': 'side', onclick: flip }, glyph());
    top.prepend(toggle); document.body.setAttribute('data-side', A.S().side === 'rail' ? 'rail' : 'open');
    scrim.addEventListener('click', () => setDrawer(false, true));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer) { e.preventDefault(); setDrawer(false, true); } });
    const onWidth = () => { if (wide() && drawer) setDrawer(false, false); paintToggle(); draw(); };
    if (WIDE.addEventListener) WIDE.addEventListener('change', onWidth); else WIDE.addListener(onWidth);
    /* the height of the top bar, for the sticky sidebar and for scrolling to a section */
    const measure = () => { const r = top.getBoundingClientRect(), stuck = getComputedStyle(top).position === 'sticky';
      document.documentElement.style.setProperty('--top-h', (stuck ? Math.round(r.height) : 0) + 'px'); };
    measure(); if (window.ResizeObserver) new ResizeObserver(measure).observe(top); window.addEventListener('resize', measure);
    paintToggle(); };
})();
