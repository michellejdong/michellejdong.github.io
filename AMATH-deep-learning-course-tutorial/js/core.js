/* Core: the App namespace, saved progress, the small markup renderer (text + KaTeX), routing, points and badges. */
(() => {
  'use strict';
  const App = window.App = { views: {}, parts: [], units: [], quiz: {}, library: [], glossary: [], sheet: [], demos: {} };
  const KEY = 'dlt-field-guide-v1';
  const blank = () => ({ v: 1, read: {}, missions: {}, solved: {}, quiz: {}, awards: {}, xp: 0, theme: 'auto', look: 'cobalt', side: 'open' });
  let S = blank();
  const load = (extra) => { try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* storage may be unavailable */ } if (extra && extra.S && extra.S.xp > S.xp) S = Object.assign(blank(), extra.S); };
  const save = App.save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* keep going without storage */ } if (App.sideRedraw) App.sideRedraw(); };
  App.S = () => S;
  /* a small event bus: the study pet and the focus room listen to progress, pages and timers */
  const bus = {}; App.on = (name, fn) => { (bus[name] = bus[name] || []).push(fn); }; App.emit = (name, data) => (bus[name] || []).forEach((fn) => { try { fn(data); } catch (e) { if (window.console) console.error(e); } });
  App.reset = () => { const theme = S.theme, look = S.look, side = S.side, pet = S.pet, focus = S.focus; S = blank(); S.theme = theme; S.look = look; S.side = side;
    if (pet) S.pet = { notes: pet.notes || [], events: pet.events || [], msgs: pet.msgs, hide: pet.hide, keys: pet.keys };   /* notes and dates are yours, not progress */
    if (focus) S.focus = focus; save(); App.hud(); App.emit('reset'); };
  App.reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm-motion');
  App.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ---------- DOM helpers ---------- */
  const fill = (el, attrs, kids) => {
    if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v); else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
    const add = (c) => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.append(c.nodeType ? c : document.createTextNode(String(c))); };
    kids.forEach(add); return el; };
  const h = App.h = (tag, attrs, ...kids) => fill(document.createElement(tag), attrs, kids);
  App.s = (tag, attrs, ...kids) => fill(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs, kids);
  const link = App.link = (url, kids, cls) => url[0] === '#' ? h('a', { href: url, class: cls }, kids) : h('a', { href: url, class: cls, rel: 'noopener', target: framed ? null : '_blank' }, kids);
  let uid = 0; App.id = (p) => (p || 'f') + '-' + (++uid);

  /* ---------- markup: paragraphs, lists, $math$, **bold**, *italic*, [links](url), :::thm / :::proof / :::note / :::fig / :::clip blocks, :::table lines ---------- */
  const tex = App.tex = (src, display) => { const el = h(display ? 'div' : 'span');
    try { el.innerHTML = window.katex.renderToString(src, { displayMode: !!display, throwOnError: false, strict: false }); } catch (e) { el.textContent = src; } return el; };
  const INLINE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[\s\S]+?\*\*|\*[^*\n]+?\*|\[[^\]]+?\]\([^)\s]+?\))/g;
  /* punctuation right after a short inline formula stays on its line: Chrome may otherwise break between the two */
  const PUNCT = /^[,.;:!?)\]\u2019\u201d'"]+/, GLUE_MAX = 60;
  const inline = App.inline = (text) => { const out = [], glue = new Set();
    String(text).split(INLINE).forEach((t) => { if (!t) return;
      if (typeof out[out.length - 1] !== 'string' && glue.has(out.length - 1)) { const m = t.match(PUNCT);
        if (m) { out[out.length - 1] = h('span', { class: 'nobr' }, out[out.length - 1], m[0]); t = t.slice(m[0].length); if (!t) return; } }
      if (t.length > 4 && t.slice(0, 2) === '$$' && t.slice(-2) === '$$') out.push(tex(t.slice(2, -2), true));
      else if (t.length > 2 && t[0] === '$' && t.slice(-1) === '$') { if (t.length - 2 <= GLUE_MAX) glue.add(out.length); out.push(tex(t.slice(1, -1), false)); }
      else if (t.length > 4 && t.slice(0, 2) === '**' && t.slice(-2) === '**') out.push(h('strong', null, inline(t.slice(2, -2))));
      else if (t.length > 2 && t[0] === '*' && t.slice(-1) === '*') out.push(h('em', null, inline(t.slice(1, -1))));
      else { const m = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/); out.push(m ? link(m[2], inline(m[1])) : t); } });
    return out; };
  const UPRIGHT = { Definition: 1, Example: 1, Remark: 1, Setting: 1 };
  App.md = (src, ctx) => {
    ctx = ctx || {}; const lines = String(src).replace(/\r/g, '').split('\n'); let i = 0;
    const para = (buf) => { const text = buf.join('\n').trim(); if (!text) return null;
      if (text.length > 4 && text.slice(0, 2) === '$$' && text.indexOf('$$', 2) === text.length - 2) return tex(text.slice(2, -2), true);
      if (text.slice(0, 4) === '### ') return h('h3', null, inline(text.slice(4)));
      if (/^\s*- /.test(buf[0]) && buf.every((l) => /^\s*- /.test(l) || /^\s{2,}\S/.test(l))) { const ul = h('ul'); let cur = null;
        buf.forEach((l) => { if (/^\s*- /.test(l)) { cur = h('li', null, inline(l.replace(/^\s*- /, ''))); ul.append(cur); } else if (cur) cur.append(' ', ...inline(l.trim())); }); return ul; }
      if (buf.every((l) => /^\s*\d+\. /.test(l))) return h('ol', null, buf.map((l) => h('li', null, inline(l.replace(/^\s*\d+\. /, '')))));
      return h('p', null, inline(text)); };
    const env = (kind, title, kids) => {
      if (kind === 'proof') return h('details', { class: 'proof' }, h('summary', null, title || 'Proof idea'), kids, h('div', { class: 'qed', 'aria-hidden': 'true' }, '\u220E'));
      if (kind === 'note') return h('div', { class: 'note' }, title ? h('div', { class: 'head' }, inline(title)) : null, kids);
      if (kind === 'fig') { const id = title.trim(), host = h('div'), live = !!(window.IX && window.IX.defs[id]), draw = (App.sketches || {})[id];
        if (live) { try { window.IX.mount(id, host); } catch (e) { host.textContent = 'This illustration could not start.'; if (window.console) console.error(e); } }
        else if (draw) { try { draw(host); } catch (e) { host.textContent = 'This sketch could not be drawn.'; } }
        const how = live && App.howto ? App.howto('ix', id, host) : null;
        return h('figure', { class: live ? 'sketch ix' : 'sketch', 'data-fig': id }, host, how, h('figcaption', null, kids)); }
      if (kind === 'clip') return window.CL ? window.CL.figure(title.trim(), kids) : h('p', null, 'Clip ' + title);   /* js/clips.js */
      const parts = title.split('|').map((x) => x.trim()), name = parts[0] || 'Theorem'; ctx.k = (ctx.k || 0) + 1;
      const c = ctx.unit && App.conceptForThm ? App.conceptForThm(ctx.unit, parts[1]) : null;   /* its motivation, from data/concepts.js */
      return h('div', { class: UPRIGHT[name] ? 'thm plain' : 'thm', id: c ? 'c-' + c.id : null }, h('div', { class: 'head' }, name + ' ' + (ctx.n ? ctx.n + '.' : '') + ctx.k, parts[1] ? h('span', null, ' (', inline(parts[1]), ').') : '.'), h('div', { class: UPRIGHT[name] ? null : 'stmt' }, kids), c ? App.whyBlock(c) : null); };
    const blocks = (inside) => { const out = []; let buf = []; const flush = () => { const p = para(buf); if (p) out.push(p); buf = []; };
      while (i < lines.length) { const l = lines[i];
        if (inside && l.trim() === ':::') { i++; break; }
        const tb = l.match(/^:::table\s+([a-z0-9-]+)\s*$/);   /* one line: a comparison table from data/tables.js */
        if (tb) { flush(); i++; out.push(App.ctable ? App.ctable(tb[1]) : h('p', null, 'Table ' + tb[1])); continue; }
        const m = l.match(/^:::(thm|proof|note|fig|clip)\s*(.*)$/);
        if (m) { flush(); i++; out.push(env(m[1], m[2], blocks(true))); continue; }
        if (!l.trim()) { flush(); i++; continue; }
        buf.push(l); i++; }
      flush(); return out; };
    const frag = document.createDocumentFragment(); frag.append(...blocks(false)); return frag; };

  /* a key idea, highlighted: under a section's title (data/keys.js) and on the Generations page */
  const BULB = 'M9 21.5h6V20H9zM12 2a7 7 0 0 0-4 12.74V18.5h8v-3.76A7 7 0 0 0 12 2z';
  App.kiTag = (label, tag) => h(tag || 'span', { class: 'ki-tag' }, App.s('svg', { viewBox: '0 0 24 24', width: 17, height: 17, 'aria-hidden': 'true', focusable: 'false' }, App.s('path', { d: BULB, fill: 'currentColor' })), label || 'Key idea');
  App.keyIdea = (text, label) => (text ? h('div', { class: 'keyidea' }, App.kiTag(label), h('p', null, h('mark', { class: 'ki' }, inline(text)))) : null);

  /* ---------- progress ---------- */
  const missionKeys = App.missionKeys = (u) => (u.demos || []).flatMap((d) => (App.demos[d] ? App.demos[d].missions.map((m) => d + ':' + m.id) : []));
  App.unitStats = (u) => { const q = App.quiz[u.id] || { mcq: [], problems: [] }, ms = missionKeys(u);
    const frac = (done, all) => (all ? done / all : null);
    const parts = { learn: frac(Object.keys(S.read[u.id] || {}).length, u.sections.length), play: frac(ms.filter((k) => S.missions[k]).length, ms.length),
      prove: frac(Object.keys(S.solved[u.id] || {}).length, q.problems.length), quiz: frac(Object.values(S.quiz[u.id] || {}).filter((v) => v === 'r').length, q.mcq.length) };
    const vals = Object.values(parts).filter((v) => v != null), mastery = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return { parts, mastery, started: mastery > 0 }; };
  App.level = () => ({ n: Math.floor(S.xp / 150) + 1, p: (S.xp % 150) / 150 * 100, xp: S.xp });
  const BADGES = App.badges = [
    { id: 'first', name: 'First mission', how: 'Complete any mission in a figure.', test: () => Object.keys(S.missions).length >= 1 },
    { id: 'unit', name: 'One unit mastered', how: 'Reach 90% on every stage of one unit.', test: () => App.units.some((u) => App.unitStats(u).mastery >= 0.9) },
    { id: 'found', name: 'Foundations laid', how: 'Reach 80% across Part I.', test: () => partDone('found') },
    { id: 'approx', name: 'Approximator', how: 'Reach 80% across Part II.', test: () => partDone('approx') },
    { id: 'opt', name: 'Descender', how: 'Reach 80% across Part III.', test: () => partDone('opt') },
    { id: 'gen', name: 'Generalizer', how: 'Reach 80% across Part IV.', test: () => partDone('gen') },
    { id: 'missions', name: 'Experimentalist', how: 'Complete 20 missions.', test: () => Object.keys(S.missions).length >= 20 },
    { id: 'prover', name: 'Prover', how: 'Work through 10 problems.', test: () => Object.values(S.solved).reduce((a, o) => a + Object.keys(o).length, 0) >= 10 },
    { id: 'ace', name: 'Clean sheet', how: 'Answer every question of one quiz correctly.', test: () => App.units.some((u) => App.unitStats(u).parts.quiz === 1) },
  ];
  const partDone = (pid) => { const us = App.units.filter((u) => u.part === pid); return us.length > 0 && us.reduce((a, u) => a + App.unitStats(u).mastery, 0) / us.length >= 0.8; };
  App.checkBadges = () => { BADGES.forEach((b) => { if (!S.awards['badge:' + b.id] && b.test()) { S.awards['badge:' + b.id] = Date.now(); save(); App.toast('Badge earned', b.name); App.emit('badge', b); } }); };
  App.award = (key, pts, label) => { if (S.awards[key]) return false; S.awards[key] = 1; S.xp += pts; save(); App.toast('+' + pts + ' points', label); App.hud(); App.emit('award', { key, pts, label }); App.checkBadges(); return true; };
  App.missionDone = (demo, id, text) => { const k = demo + ':' + id; if (S.missions[k]) return false; S.missions[k] = 1; save(); App.award('m:' + k, 15, 'Mission complete: ' + text); return true; };

  /* ---------- toasts, theme, top bar ---------- */
  App.toast = (title, sub) => { const box = document.getElementById('toasts'); if (!box) return; const t = h('div', { class: 'toast' }, h('b', null, title), sub ? ' ' + sub : ''); box.append(t); setTimeout(() => t.remove(), 4200); };
  /* Colors. A look is one of the palettes in css/themes.css; the mode (light or dark) follows the system or the
     viewer unless one is chosen here. Both are kept with the progress. */
  const LOOKS = App.looks = /*looks:start*/[["cobalt", "Cobalt", "Clear blue with a coral spark"], ["atrium", "Atrium", "Pale architecture, four pure hues"], ["campfire", "Campfire", "Deep space, ember orange"], ["stillwater", "Still water", "Lagoon teal and lavender"], ["sunny", "Sunny side", "Orange, butter yellow, sky blue"], ["lamplight", "Lamplight", "Plum dusk, warm lamp"], ["pop", "Pop single", "Hot pink, electric blue, lemon"], ["aurora", "Aurora", "Polar night, green and violet light"]]/*looks:end*/;
  const root = document.documentElement, early = '__dltHostTheme' in window; let hostTheme = early ? window.__dltHostTheme : null, mine = early, lookOpen = false;
  const isDark = () => { const a = root.getAttribute('data-theme'); return a ? a === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; };
  App.isDark = isDark;
  const lookId = () => (LOOKS.some((l) => l[0] === S.look) ? S.look : LOOKS[0][0]);
  const syncPickers = () => { const cur = lookId(), mode = isDark() ? 'dark' : 'light';
    document.querySelectorAll('button[data-look]').forEach((b) => { b.setAttribute('aria-pressed', String(b.getAttribute('data-look') === cur)); b.setAttribute('data-theme', mode); }); };
  const applyTheme = () => { const want = S.theme === 'light' || S.theme === 'dark' ? S.theme : null; root.setAttribute('data-vivid', S.vivid === 'calm' ? 'calm' : 'vivid');
    if (want) { if (!mine) { hostTheme = root.getAttribute('data-theme'); mine = true; } root.setAttribute('data-theme', want); }
    else if (mine) { if (hostTheme) root.setAttribute('data-theme', hostTheme); else root.removeAttribute('data-theme'); mine = false; }
    root.setAttribute('data-look', lookId()); syncPickers(); document.dispatchEvent(new Event('dlt-theme')); };
  App.setLook = (id) => { S.look = id; save(); applyTheme(); };
  App.setTheme = (mode) => { S.theme = mode; save(); applyTheme(); App.hud(); };
  App.setVivid = (v) => { S.vivid = v; save(); applyTheme(); App.hud(); };
  App.lookButton = (l, cls, kids) => h('button', { class: cls, type: 'button', 'data-look': l[0], 'data-theme': isDark() ? 'dark' : 'light', 'aria-pressed': String(l[0] === lookId()),
    'aria-label': cls === 'look' ? null : l[1] + ' colors', title: cls === 'look' ? null : l[1], onclick: () => App.setLook(l[0]) }, kids || null);
  const lookPanel = () => h('div', { class: 'lookpanel', id: 'look-panel', role: 'dialog', 'aria-label': 'Colors' }, h('h2', null, 'Colors'),
    h('p', { class: 'small muted' }, 'Eight palettes. Each has a light and a dark side, and each gives the four parts of the course their own hue.'),
    h('div', { class: 'lookgrid' }, LOOKS.map((l) => App.lookButton(l, 'look', [h('span', { class: 'pv', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')), h('span', { class: 'nm' }, l[1]), h('span', { class: 'nt' }, l[2])]))),
    h('div', { class: 'modes' }, h('span', { id: 'mode-label' }, 'Brightness'), h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'mode-label' },
      [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match the system']].map((m) => h('button', { type: 'button', 'data-mode': m[0], 'aria-pressed': String((S.theme === 'light' || S.theme === 'dark' ? S.theme : 'auto') === m[0]), onclick: () => App.setTheme(m[0]) }, m[1])))),
    h('div', { class: 'modes' }, h('span', { id: 'vivid-label' }, 'Color'), h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'vivid-label' },
      [['vivid', 'Vivid'], ['calm', 'Calm']].map((m) => h('button', { type: 'button', 'data-vivid': m[0], 'aria-pressed': String((S.vivid === 'calm' ? 'calm' : 'vivid') === m[0]), onclick: () => App.setVivid(m[0]) }, m[1])))));
  const closeLooks = (refocus) => { if (!lookOpen) return; lookOpen = false; App.hud(); if (refocus) { const b = document.getElementById('look-toggle'); if (b) b.focus(); } };
  document.addEventListener('click', (e) => { if (lookOpen && !e.target.closest('#look-panel, #look-toggle')) closeLooks(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lookOpen) closeLooks(true); });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { syncPickers(); App.hud(); }); } catch (e) { /* older browsers: the icon updates at the next page change */ }
  /* print in the light colors of the current palette, whatever the screen shows */
  let printed = null;
  window.addEventListener('beforeprint', () => { if (!isDark()) return; printed = { had: root.hasAttribute('data-theme'), v: root.getAttribute('data-theme') }; root.setAttribute('data-theme', 'light'); });
  window.addEventListener('afterprint', () => { if (!printed) return; if (printed.had) root.setAttribute('data-theme', printed.v); else root.removeAttribute('data-theme'); printed = null; });
  const NAV = [['map', 'Map'], ['web', 'Concept web'], ['generations', 'Generations'], ['figures', 'Figures'], ['review', 'Review'], ['library', 'Library'], ['glossary', 'Glossary'], ['sheet', 'Formulas'], ['cheatsheet', 'Cheat sheet'], ['tables', 'Tables'], ['course', 'Course']];   /* Progress opens from the level badge */
  App.hud = () => { const hud = document.getElementById('hud'); if (!hud) return; const L = App.level(), f = document.activeElement;
    const keep = f && hud.contains(f) && f !== searchEl && !(searchEl && searchEl.contains(f)) ? (f.id ? '#' + f.id : f.getAttribute('data-mode') ? '[data-mode="' + f.getAttribute('data-mode') + '"]' : f.getAttribute('data-vivid') ? '.lookpanel [data-vivid="' + f.getAttribute('data-vivid') + '"]' : f.getAttribute('data-look') ? '.look[data-look="' + f.getAttribute('data-look') + '"]' : null) : null;
    const ring = h('span', { class: 'ring', style: { '--p': L.p } }, String(L.n)); ring.style.setProperty('--p', L.p);
    hud.replaceChildren(...[searchEl || (searchEl = searchBox()), h('a', { class: 'lvl', href: '#progress', 'aria-label': 'Level ' + L.n + ', ' + L.xp + ' points. Open progress' }, ring, h('span', { class: 'lvl-t' }, h('b', null, 'Level ' + L.n), L.xp + ' points')),
      ...(App.hudButtons || []).map((f) => f()),
      h('button', { class: 'iconbtn', type: 'button', id: 'look-toggle', title: 'Colors', 'aria-label': 'Choose colors', 'aria-expanded': String(lookOpen), 'aria-controls': 'look-panel',
        onclick: () => { lookOpen = !lookOpen; App.hud(); if (lookOpen) { const b = document.querySelector('#look-panel .look[aria-pressed="true"]'); if (b) b.focus(); } } }, h('span', { class: 'swatch', 'aria-hidden': 'true' })),
      h('button', { class: 'iconbtn', type: 'button', id: 'theme-toggle', title: isDark() ? 'Switch to light' : 'Switch to dark', 'aria-label': isDark() ? 'Switch to the light side' : 'Switch to the dark side',
        onclick: () => App.setTheme(isDark() ? 'light' : 'dark') }, isDark() ? '\u2600' : '\u263E'), lookOpen ? lookPanel() : null].filter(Boolean));
    if (keep) { const g = hud.querySelector(keep); if (g) g.focus(); } };
  let query = '', searchEl = null;
  const searchBox = () => { const res = h('div', { class: 'results', hidden: true }), inp = h('input', { type: 'search', id: 'site-search', placeholder: 'Search', 'aria-label': 'Search units, terms and sources', value: query });
    const run = () => { query = inp.value; const q = query.trim().toLowerCase(); if (q.length < 2) { res.hidden = true; return; } const hits = [];
      App.units.forEach((u) => { if ((u.title + ' ' + u.blurb + ' ' + u.sections.map((s) => s.title).join(' ')).toLowerCase().includes(q)) hits.push(['#u-' + u.id, 'Unit ' + u.n + ': ' + u.title, u.blurb]); });
      App.glossary.forEach((g) => { if ((g.term + ' ' + (g.also || '')).toLowerCase().includes(q)) hits.push(['#glossary', g.term, 'Glossary', g.term]); });
      (App.tables || []).forEach((t) => { if ((t.title + ' ' + t.intro).toLowerCase().includes(q)) hits.push(['#tables@' + t.id, t.title, 'Table']); });
      (App.cheatsheet || []).forEach((g) => g.blocks.forEach((b) => { if (b.title.toLowerCase().includes(q)) hits.push(['#cheatsheet@' + b.id, b.title.replace(/\$[^$]*\$/g, '').trim() || b.title, 'Cheat sheet']); }));
      (App.generations || []).forEach((l) => l.nodes.forEach((n) => { if ((n.name + ' ' + n.by).toLowerCase().includes(q)) hits.push(['#generations@' + l.id + '-' + n.id, n.name.replace(/\$[^$]*\$/g, '').trim() || n.name, 'Generations: ' + l.title]); }));
      Object.entries(App.frontier || {}).forEach(([id, list]) => { const u = App.unit(id); if (u) list.forEach((it) => { if ((it.h + ' ' + it.t).toLowerCase().includes(q)) hits.push(['#u-' + id + '-learn@frontier', it.h, 'At the frontier, Unit ' + u.n]); }); });
      Object.entries(App.lineageFrontier || {}).forEach(([id, list]) => { const l = (App.generations || []).find((x) => x.id === id); if (l) list.forEach((it) => { if ((it.h + ' ' + it.t).toLowerCase().includes(q)) hits.push(['#generations@' + id, it.h, 'Where it is heading: ' + l.title]); }); });
      App.library.forEach((r) => { if ((r.title + ' ' + r.by).toLowerCase().includes(q)) hits.push(['#library', r.title, r.by + ' (library)', r.title]); });
      res.replaceChildren(...(hits.length ? hits.slice(0, 12).map((x) => h('a', { href: x[0], onclick: (e) => { e.preventDefault(); res.hidden = true; App.go(x[0].slice(1), x[3] ? { q: x[3] } : null); } }, x[1], h('small', null, x[2]))) : [h('div', { class: 'muted small', style: { padding: '8px 10px' } }, 'Nothing matches. Try a shorter word.')])); res.hidden = false; };
    inp.addEventListener('input', run); inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') { res.hidden = true; inp.blur(); } if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) a.click(); } });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) res.hidden = true; });
    const box = h('div', { class: 'searchbox' }, inp, res); return box; };

  /* ---------- routing ---------- */
  let leave = []; App.onLeave = (fn) => leave.push(fn);
  /* "#u-gd-learn@pl" opens a unit's notes at a section; "#tables@risks" opens the Tables page at a table, and so on */
  const ANCHOR = { tables: 'tb-', cheatsheet: 'cs-', web: 'wn-', course: 'sec-', generations: 'gn-' };
  App.route = () => { let raw = (location.hash || '#map').slice(1) || 'map'; const at = raw.match(/^([a-z0-9-]+)@([a-z0-9-]+)$/);
    if (at) { raw = at[1]; App.pending = Object.assign({}, App.pending, { scrollTo: (/^u-/.test(raw) ? 'sec-' : ANCHOR[raw] || '') + at[2] }); try { history.replaceState(null, '', '#' + raw); } catch (e) { /* the hash keeps its anchor */ } }
    leave.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); leave = [];
    const main = document.getElementById('main'); let view, name = raw;
    const m = raw.match(/^u-([a-z]+)(?:-(learn|play|prove|quiz|sources))?$/);
    let part = null, unit = null;
    if (m && App.units.some((u) => u.id === m[1])) { const u = App.units.find((x) => x.id === m[1]); unit = u.id; part = u.part; view = App.views.unit(u, m[2] || 'learn'); name = m[2] === 'play' ? 'figures' : 'map'; }
    else if (App.views[raw]) view = App.views[raw](); else { view = App.views.map(); name = 'map'; }
    if (part) document.body.setAttribute('data-part', part); else document.body.removeAttribute('data-part');
    main.replaceChildren(view); syncPickers(); document.querySelectorAll('#nav a').forEach((a) => { if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (App.sideRoute) App.sideRoute(unit, unit ? (m[2] || 'learn') : null);
    const want = App.pending && App.pending.scrollTo, target = want ? document.getElementById(want) : null; if (want) App.pending = null;
    if (target) { target.scrollIntoView({ block: 'start' }); if (App.focusHead) App.focusHead(target); } else window.scrollTo(0, 0);
    App.emit('route', { name: raw, unit, stage: unit ? (m[2] || 'learn') : null }); };
  App.unit = (id) => App.units.find((u) => u.id === id); App.part = (id) => App.parts.find((p) => p.id === id); App.lib = (id) => App.library.find((r) => r.id === id);
  App.go = (hash, pending) => { App.pending = pending || null; if (location.hash === '#' + hash) App.route(); else location.hash = hash; };
  App.start = (data) => { load(data); applyTheme();
    /* a source's units: the units that read or watch it, and those whose "At the frontier" box cites it (data/frontier.js) */
    const front = App.frontier || {}, cites = (list, id) => (list || []).some((it) => it.refs.includes(id));
    App.library.forEach((r) => { r.units = App.units.filter((u) => u.read.concat(u.watch).some((x) => x[0] === r.id) || cites(front[u.id], r.id)).map((u) => u.id);
      r.frontier = Object.values(front).concat(Object.values(App.lineageFrontier || {})).some((list) => cites(list, r.id)); });
    document.getElementById('nav').replaceChildren(...NAV.map((n) => h('a', { href: '#' + n[0] }, n[1]))); App.hud();
    if (App.sideInit) App.sideInit(); if (App.watchTerms) App.watchTerms(); App.emit('start'); window.addEventListener('hashchange', App.route); App.route();
    const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S })); };
})();
