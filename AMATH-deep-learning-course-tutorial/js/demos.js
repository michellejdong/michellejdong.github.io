/* Demos: controls, the mission list, small numerics shared by the figures, and the registry.
   A demo is { title, caption, missions: [{ id, text, ask? }], build(api) }. In build, call api.check(id, condition)
   whenever the state changes; the first time the condition holds the mission is ticked and points are awarded. */
(() => {
  'use strict';
  const A = window.App, h = A.h, fmt = window.Plot.fmt;
  const UI = window.UI = {};
  /* A control is a "formal variable" when it sets a symbol that appears in the formula being plotted: it is given
     with o.sym (its TeX symbol, shown before the label) or o.formal. Everything else (sample, range, resolution,
     what to show) is an "other setting". UI.groups lays a list of controls out in those two groups. */
  const symOf = (o) => (o.sym ? [h('span', { class: 'sym' }, A.tex(o.sym)), ' '] : null);
  UI.mark = (el, o) => { if (o && (o.sym || o.formal)) { el.formal = true; el.setAttribute('data-formal', ''); } return el; };
  UI.slider = (demo, o, on) => { const id = 'c-' + demo + '-' + o.id, out = h('output', { for: id }), lg = !!o.log;
    const inp = h('input', { type: 'range', id, min: lg ? Math.log10(o.min) : o.min, max: lg ? Math.log10(o.max) : o.max, step: o.step || (lg ? 0.01 : 'any'), value: lg ? Math.log10(o.value) : o.value });
    const val = () => { const v = lg ? Math.pow(10, +inp.value) : +inp.value; return o.int ? Math.round(v) : v; }, show = () => { out.textContent = (o.fmt || (o.int ? UI.count : fmt))(val()); };
    inp.addEventListener('input', () => { show(); if (on) on(val()); }); show();
    const el = h('label', { class: 'slider' }, h('span', null, h('span', { class: 'nm' }, symOf(o), o.label), out), inp); el.val = val; el.set = (v) => { inp.value = lg ? Math.log10(v) : v; show(); }; el.input = inp; return UI.mark(el, o); };
  UI.select = (demo, o, on) => { const id = 'c-' + demo + '-' + o.id, sel = h('select', { id }, o.options.map((p) => h('option', { value: p[0], selected: p[0] === o.value }, p[1])));
    sel.addEventListener('change', () => on && on(sel.value)); const el = h('label', { class: 'pick', for: id }, h('span', { class: 'nm' }, symOf(o), o.label), sel); el.val = () => sel.value; return UI.mark(el, o); };
  UI.check = (demo, o, on) => { const id = 'c-' + demo + '-' + o.id, box = h('input', { type: 'checkbox', id, checked: !!o.value });
    box.addEventListener('change', () => on && on(box.checked)); const el = h('label', { class: 'check', for: id }, box, h('span', null, symOf(o), o.label)); el.val = () => box.checked; el.set = (v) => { box.checked = !!v; }; return UI.mark(el, o); };
  UI.groups = (...els) => { const list = els.flat(Infinity).filter(Boolean), f = list.filter((e) => e.formal), o = list.filter((e) => !e.formal);
    const g = (cls, t, note, items) => (items.length ? h('div', { class: 'cgrp ' + cls, role: 'group', 'aria-label': t + ': ' + note }, h('p', { class: 'cgrp-h' }, h('b', null, t), h('span', null, note)), h('div', { class: 'ctl' }, items)) : null);
    return h('div', { class: 'cpanel' }, g('formal', 'Formal variables', 'symbols that appear in the formula', f), g('other', 'Other settings', 'not part of the formula', o)); };
  UI.count = (v) => (isFinite(v) && Math.abs(v) < 1e9 ? Math.round(v).toLocaleString('en-US') : fmt(v));   // whole numbers with thousands separators
  UI.button = (text, on, cls) => h('button', { type: 'button', class: 'btn sm ' + (cls || ''), onclick: on }, text);
  UI.seg = (options, value, on) => { const el = h('div', { class: 'seg', role: 'group' }); const paint = (v) => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    options.forEach((p) => { const b = h('button', { type: 'button', 'data-v': p[0], onclick: () => { paint(p[0]); on(p[0]); } }, p[1]); el.append(b); }); paint(value); return el; };
  UI.stats = (names) => { const cells = {}, el = h('div', { class: 'stats' }, names.map((n) => { const b = h('b', null, '\u2013'); cells[n[0]] = b; return h('div', { class: 'stat' }, h('span', null, n[1]), b); }));
    el.set = (o) => { for (const k in o) if (cells[k]) cells[k].textContent = typeof o[k] === 'number' ? fmt(o[k]) : o[k]; }; return el; };

  /* numerics */
  const M = window.MathX = {};
  M.rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  M.gauss = (r) => Math.sqrt(-2 * Math.log(1 - r() + 1e-300)) * Math.cos(2 * Math.PI * r());
  M.solve = (Ain, b) => { const n = b.length, G = Ain.map((r, i) => r.concat([b[i]]));   // Gaussian elimination with partial pivoting
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(G[r][c]) > Math.abs(G[p][c])) p = r; const tmp = G[c]; G[c] = G[p]; G[p] = tmp; const d = G[c][c] || 1e-300;
      for (let r = c + 1; r < n; r++) { const f = G[r][c] / d; if (f) for (let k = c; k <= n; k++) G[r][k] -= f * G[c][k]; } }
    const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let v = G[r][n]; for (let k = r + 1; k < n; k++) v -= G[r][k] * x[k]; x[r] = v / (G[r][r] || 1e-300); } return x; };
  M.range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  M.linspace = (a, b, n) => M.range(n, (i) => a + (b - a) * i / (n - 1));

  /* registry and mounting */
  const Demos = window.Demos = { add: (id, d) => { d.id = id; A.demos[id] = d; } };
  Demos.mount = (id, label, onProgress) => { const d = A.demos[id]; if (!d) return h('p', { class: 'muted' }, 'This figure is missing.');
    const S = A.S(), body = h('div'), rows = {};
    const list = h('div', { class: 'missions' }, h('h4', null, 'Missions'), d.missions.map((m) => { const done = !!S.missions[id + ':' + m.id];
      const row = h('div', { class: 'mission' + (done ? ' done' : '') }, h('span', { class: 'box', 'aria-hidden': 'true' }, '\u2713'), h('div', null, A.inline(m.text), m.ask ? ask(m) : null, h('span', { class: 'small insight', hidden: !done }, A.inline((A.insights || {})[id + ':' + m.id] || 'Done.')))); rows[m.id] = row; return row; }));
    function ask(m) { const inp = h('input', { type: 'text', inputmode: 'decimal', id: 'a-' + id + '-' + m.id, 'aria-label': 'Your answer', placeholder: m.ask.hint || 'answer' }), msg = h('span', { class: 'small muted' });
      const read = (t) => { t = String(t).trim().replace(/,/g, '').replace(/\u2212/g, '-').replace(/\s+/g, ''); const pw = t.match(/^(\d+(?:\.\d+)?)\^(-?\d+(?:\.\d+)?)$/); if (pw) return Math.pow(+pw[1], +pw[2]); return parseFloat(t.replace(/[x\u00d7*]10\^?/i, 'e')); };
      const go = () => { const v = read(inp.value); if (!isFinite(v)) { msg.textContent = 'Type a number.'; return; } if (m.ask.ok(v)) { msg.textContent = ''; api.done(m.id); } else msg.textContent = m.ask.miss || 'Not yet. Look at the figure again.'; };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); return h('div', null, h('div', { class: 'ans' }, inp, UI.button('Check', go)), msg); }
    const api = { el: body, id, isDone: (mid) => !!A.S().missions[id + ':' + mid],
      done: (mid) => { const m = d.missions.find((x) => x.id === mid); if (!m) return; if (A.missionDone(id, mid, m.text.replace(/[$*]/g, ''))) { rows[mid].classList.add('done'); rows[mid].querySelector('.insight').hidden = false; if (onProgress) onProgress(); } },
      check: (mid, cond) => { if (cond && !api.isDone(mid)) api.done(mid); } };
    const fig = h('section', { class: 'fig', id: 'fig-' + id }, h('h3', null, label + '. ' + d.title), h('div', { class: 'fig-grid' }, body, list), h('p', { class: 'cap' }, A.inline(d.caption)));
    try { d.build(api); } catch (e) { body.append(h('p', { class: 'muted' }, 'This figure could not start: ' + e.message)); if (window.console) console.error(e); }
    if (A.numberPlots) A.numberPlots(body); const how = A.howto ? A.howto('play', id, body) : null; if (how) fig.insertBefore(how, fig.querySelector('p.cap'));
    return fig; };
})();
