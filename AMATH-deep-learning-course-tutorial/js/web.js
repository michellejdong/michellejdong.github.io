/* The concept web (#web). Every definition, result, method and idea of data/concepts.js is a node, and every link
   between two of them an arrow. A small force simulation lays the nodes out once per visit. It is seeded, so the
   picture is the same every time: each part pulls its concepts toward its own corner, with Foundations in the middle.
   Drag to move, Ctrl or Cmd with the wheel (or a pinch) to zoom; click or press Enter on a concept to see what it says,
   why it matters and what it connects to. A list view gives the same content without the picture. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, inline = A.inline;
  const KIND = { def: 'Definition', result: 'Result', method: 'Method', idea: 'Idea' };
  const KINDS = [['def', 'Definitions'], ['result', 'Results'], ['method', 'Methods'], ['idea', 'Ideas']];
  /* relation: heading for links going out, heading for links coming in, the verb when a link has no label */
  const REL = { uses: ['Builds on', 'Used by', 'uses'], implies: ['Implies', 'Follows from', 'implies'], bounds: ['Bounds', 'Bounded by', 'bounds'],
    compares: ['Compared with', 'Compared with', 'is compared with'], example: ['Is a case of', 'Its cases', 'is a case of'], motivates: ['Leads to', 'Motivated by', 'motivates'] };
  const RELS = ['uses', 'implies', 'bounds', 'compares', 'example', 'motivates'];
  const LBL = 12, R = 7, HUB = 6;   /* label size and node radius in world units; a node with this many links keeps its label when zoomed out */
  const plain = (t) => String(t || '').replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}^_*\\]/g, '').replace(/\s+/g, ' ').trim();
  const rad = (n) => (n.c.kind === 'method' ? R + 2 : n.c.kind === 'result' ? R + 1.5 : R);

  /* ---------- the layout ---------- */
  let G = null;
  const measure = (() => { let ctx = null; return (t) => { if (!ctx) { ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '600 ' + LBL + 'px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif'); } return ctx.measureText(t).width; }; })();
  /* push apart any two nodes whose boxes (shape plus the label under it) overlap; returns whether any did */
  const collide = (nodes, k) => { let any = false;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const p = nodes[i], q = nodes[j];
      const ox = p.hw + q.hw + 6 - Math.abs(p.x - q.x); if (ox <= 0) continue;
      const up = p.y <= q.y, oy = (up ? p.bot + q.top : q.bot + p.top) + 5 - Math.abs(p.y - q.y); if (oy <= 0) continue; any = true;
      if (ox < oy) { const d = (p.x < q.x ? -1 : 1) * ox * 0.5 * k; p.x += d; q.x -= d; } else { const d = (up ? -1 : 1) * oy * 0.5 * k; p.y += d; q.y -= d; } }
    return any; };
  const place = (nodes, links) => {
    let seed = 20261220; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const DX = 400, DY = 265, ANCH = { found: [0, 0], approx: [-DX, -DY], opt: [-DX, DY], gen: [DX, -DY], further: [0, -DY * 1.5], prelim: [0, DY * 1.55], advanced: [-DX * 1.95, 0], algorithmic: [DX * 1.95, 0], families: [DX * 2.1, DY * 1.8] }, OTHER = [DX + 40, DY * 1.38], uA = {};   /* Part V sits lower right, clear of Part IV; Part VI above the middle, the Preliminaries below it; Part VII far left, by optimization; Part VIII far right, by generalization; Part IX lower far right, next to Part V, whose architectures it extends */
    A.parts.forEach((p) => { const pa = ANCH[p.id] || OTHER, us = A.units.filter((u) => u.part === p.id), k = us.length;
      const face = p.id === 'found' ? -Math.PI / 2 : Math.atan2(-pa[1], -pa[0]);   /* the first unit of a part faces the middle */
      us.forEach((u, j) => { const a = face + (2 * Math.PI * j) / Math.max(1, k), rr = k > 1 ? 118 : 0; uA[u.id] = [pa[0] + rr * Math.cos(a), pa[1] + rr * 0.85 * Math.sin(a)]; }); });
    nodes.forEach((n) => { const a = uA[n.unit.id]; n.ax = a[0]; n.ay = a[1]; n.x = a[0] + (rnd() - 0.5) * 140; n.y = a[1] + (rnd() - 0.5) * 100;
      n.lw = measure(n.c.short); n.hw = Math.max(R + 3, n.lw / 2 + 3); n.top = R + 3; n.bot = R + 5 + LBL; });
    const N = nodes.length, IT = 520;
    for (let it = 0; it < IT; it++) { const step = 2 + 30 * (1 - it / IT);
      nodes.forEach((p) => { p.fx = 0; p.fy = 0; });
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const p = nodes[i], q = nodes[j]; let dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
        if (d2 > 62500) continue; if (d2 < 1) { dx = rnd() - 0.5; dy = rnd() - 0.5; d2 = 1; } const d = Math.sqrt(d2), f = 2600 / d2;
        p.fx += (f * dx) / d; p.fy += (f * dy) / d; q.fx -= (f * dx) / d; q.fy -= (f * dy) / d; }
      links.forEach((e) => { const p = e.a, q = e.b, dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const L = p.unit === q.unit ? 72 : p.part === q.part ? 135 : 250, f = 0.04 * (d - L);
        p.fx += (f * dx) / d; p.fy += (f * dy) / d; q.fx -= (f * dx) / d; q.fy -= (f * dy) / d; });
      nodes.forEach((p) => { p.fx += 0.09 * (p.ax - p.x); p.fy += 0.09 * (p.ay - p.y);
        const m = Math.hypot(p.fx, p.fy); if (m > step) { p.fx *= step / m; p.fy *= step / m; } p.x += p.fx; p.y += p.fy; });
      if (it > IT * 0.4) collide(nodes, 0.5); }
    for (let k = 0; k < 800; k++) if (!collide(nodes, 1)) break;
    nodes.forEach((n) => { n.x = Math.round(n.x * 10) / 10; n.y = Math.round(n.y * 10) / 10; }); };
  const graph = () => { if (G) return G;
    const nodes = A.concepts.map((c, i) => { const u = A.unit(c.unit); return { c, id: c.id, i, part: u.part, unit: u, out: [], inn: [], deg: 0,
      text: [c.name, c.short, plain(c.what), (c.gloss || []).join(' ')].join(' ').toLowerCase() }; });
    const by = {}; nodes.forEach((n) => { by[n.id] = n; });
    const links = A.conceptLinks.map((l, i) => { const e = { a: by[l[0]], type: l[1], b: by[l[2]], label: l[3] || null, i }; e.a.out.push(e); e.b.inn.push(e); e.a.deg++; e.b.deg++; return e; });
    place(nodes, links); G = { nodes, links, by }; return G; };
  A.webGraph = graph;   /* for the tests */

  /* ---------- the text about one concept: shared by the side panel and the list view ---------- */
  const sentence = (e, me, other, dir, pick) => { const verb = e.label ? inline(e.label) : REL[e.type][2];
    const btn = h('button', { type: 'button', class: 'wlink', 'data-to': other.id, onclick: () => pick(other) }, inline(other.c.name)), self = h('b', null, inline(me.c.short));
    return dir === 'out' ? [self, ' ', verb, ' ', btn] : [btn, ' ', verb, ' ', self]; };
  const gid = (name) => { if (A.term) A.term(''); const g = A.glossary.find((x) => x.term === name); return g ? g.id : null; };   /* A.term builds the ids */
  const glossLink = (name) => { const id = gid(name); return id ? h('a', { href: '#glossary', onclick: (e) => { e.preventDefault(); A.go('glossary', { scrollTo: 'g-' + id, q: '' }); } }, name) : null; };
  const detail = (n, pick, inList) => { const c = n.c, u = n.unit, p = A.part(n.part), self = (c.gloss || []).map(gid).filter(Boolean).join(' ');
    const groups = [];
    RELS.forEach((t) => { const out = n.out.filter((e) => e.type === t).map((e) => [e, e.b, 'out']), inn = n.inn.filter((e) => e.type === t).map((e) => [e, e.a, 'in']);
      if (t === 'compares') { if (out.length + inn.length) groups.push([REL[t][0], out.concat(inn)]); }
      else { if (out.length) groups.push([REL[t][0], out]); if (inn.length) groups.push([REL[t][1], inn]); } });
    const r = A.secRef(c.unit, c.sec), refs = r ? h('p', { class: 'wd-where' }, 'In the notes: ', h('a', { href: '#u-' + c.unit + '-learn@' + c.sec }, r.n + ' ', inline(r.s.title)), '.') : null;
    const gl = (c.gloss || []).map(glossLink).filter(Boolean);
    const box = h('div', { class: 'wd', 'data-part': n.part, 'data-term-self': self || null },
      inList ? null : h('p', { class: 'wd-kind', 'data-noterms': '' }, h('span', { class: 'wd-pill', 'data-k': c.kind }, KIND[c.kind]), ' Part ' + p.n + ', unit ' + u.n + ': ' + u.title),
      h('p', { class: 'wd-what' }, inline(c.what)),
      h('div', { class: 'why' }, h('span', { class: 'why-h' }, 'Why it matters. '), inline(c.why)),
      refs, gl.length ? h('p', { class: 'wd-where' }, 'In the glossary: ', gl.map((a, i) => [i ? ', ' : '', a]), '.') : null,
      c.sheet && c.sheet.length ? h('p', { class: 'wd-where' }, h('a', { href: '#sheet' }, 'On the formula sheet'), '.') : null,
      groups.length ? h('div', { class: 'wd-conns' }, h('h3', null, 'Connections (' + (n.out.length + n.inn.length) + ')'),
        groups.map(([title, items]) => h('div', { class: 'wd-g' }, h('h4', null, title), h('ul', null, items.map(([e, other, dir]) => h('li', null, sentence(e, n, other, dir, pick))))))) : null);
    return box; };

  /* ---------- the page ---------- */
  A.views.web = () => {
    const g = graph(), want = A.pending && A.pending.scrollTo; let first = null;
    if (want && /^wn-/.test(want)) { first = g.by[want.slice(3)] || null; A.pending = null; }
    const st = { parts: new Set(A.parts.map((p) => p.id)), kinds: new Set(Object.keys(KIND)), q: '', sel: null, hover: null, list: false, legend: false, fitted: true };
    const view = { k: 1, x: 0, y: 0 };   /* screen = world * k + (x, y) */

    /* the picture */
    const arrow = (id) => s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' }, s('path', { d: 'M0 1.2L10 5L0 8.8z' }));
    const world = s('g', { class: 'ww' }), gE = s('g', { class: 'wedges' }), gN = s('g', { class: 'wnodes' }), gP = s('g', { class: 'wparts', 'aria-hidden': 'true' });
    const svg = s('svg', { class: 'web-svg', role: 'group', 'aria-label': 'Concept web: ' + g.nodes.length + ' concepts, each a button. Use Tab or the arrow keys to move between them and Enter to open one.' },
      s('defs', null, arrow('web-arrow'), arrow('web-arrow-hl')), world);
    world.append(gP, gE, gN);
    g.links.forEach((e) => { e.el = s('path', { class: 'we', 'data-t': e.type, 'marker-end': e.type === 'compares' ? null : 'url(#web-arrow)' },
      s('title', null, plain(e.a.c.short) + ' ' + plain(e.label || REL[e.type][2]) + ' ' + plain(e.b.c.short))); gE.append(e.el); });
    g.nodes.forEach((n) => { const k = n.c.kind;
      const sh = k === 'def' ? s('circle', { class: 'sh', r: R }) : k === 'result' ? s('rect', { class: 'sh', x: -R, y: -R, width: 2 * R, height: 2 * R, rx: 2.5 })
        : k === 'method' ? s('path', { class: 'sh', d: 'M0 ' + -(R + 2) + 'L' + (R + 2) + ' 0L0 ' + (R + 2) + 'L' + -(R + 2) + ' 0Z' }) : s('circle', { class: 'sh ring', r: R - 1 });
      n.el = s('g', { class: 'wn' + (n.deg >= HUB ? ' hub' : ''), id: 'wn-' + n.id, 'data-part': n.part, 'data-k': k, tabindex: 0, role: 'button', 'aria-pressed': 'false',
        'aria-label': plain(n.c.name) + '. ' + KIND[k] + ', unit ' + n.unit.n + ', ' + n.deg + (n.deg === 1 ? ' connection' : ' connections'), transform: 'translate(' + n.x + ' ' + n.y + ')' },
        s('circle', { class: 'halo', r: R + 6 }), sh, s('text', { class: 'wl', y: R + 3 + LBL * 0.85, 'text-anchor': 'middle' }, n.c.short));
      gN.append(n.el); });
    const parts = A.parts.map((p) => { const t = s('text', { class: 'wpart', 'data-part': p.id, 'text-anchor': 'middle' }, p.n + '. ' + p.title); gP.append(t); return { p, t }; });
    const path = (e) => { const p = e.a, q = e.b, dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, bend = Math.min(36, d * 0.12);
      const mx = (p.x + q.x) / 2 - (dy / d) * bend, my = (p.y + q.y) / 2 + (dx / d) * bend;
      const t1x = mx - p.x, t1y = my - p.y, l1 = Math.hypot(t1x, t1y) || 1, t2x = q.x - mx, t2y = q.y - my, l2 = Math.hypot(t2x, t2y) || 1;
      const a = rad(p) + 2, b = rad(q) + (e.type === 'compares' ? 2 : 3), f = (v) => v.toFixed(1);
      return 'M' + f(p.x + (t1x / l1) * a) + ' ' + f(p.y + (t1y / l1) * a) + 'Q' + f(mx) + ' ' + f(my) + ' ' + f(q.x - (t2x / l2) * b) + ' ' + f(q.y - (t2y / l2) * b); };
    g.links.forEach((e) => e.el.setAttribute('d', path(e)));
    parts.forEach(({ p, t }) => { const mine = g.nodes.filter((n) => n.part === p.id); if (!mine.length) { t.remove(); return; }
      const x0 = Math.min(...mine.map((n) => n.x - n.hw)), x1 = Math.max(...mine.map((n) => n.x + n.hw)), y0 = Math.min(...mine.map((n) => n.y - n.top));
      t.setAttribute('x', ((x0 + x1) / 2).toFixed(1)); t.setAttribute('y', (y0 - 16).toFixed(1)); });

    /* the panel, the legend and the controls */
    const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
    const panel = h('aside', { class: 'web-panel', 'aria-label': 'Selected concept', hidden: true });
    const shapeKey = (k) => s('svg', { class: 'wkey', viewBox: '-11 -11 22 22', 'aria-hidden': 'true' }, k === 'def' ? s('circle', { r: R }) : k === 'result' ? s('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, rx: 2.5 })
      : k === 'method' ? s('path', { d: 'M0 -9L9 0L0 9L-9 0Z' }) : s('circle', { class: 'ring', r: R - 1 }));
    const lineKey = (t) => s('svg', { class: 'wkey line', viewBox: '0 0 46 10', 'aria-hidden': 'true' }, s('path', { class: 'we', 'data-t': t, d: 'M2 5H' + (t === 'compares' ? 44 : 37) }),
      t === 'compares' ? null : s('path', { class: 'wtip', d: 'M36 1.6L45 5L36 8.4z' }));
    const mkLegend = () => h('div', { class: 'web-legend' },
      h('div', null, h('h3', null, 'Shapes'), h('ul', null, KINDS.map(([k, name]) => h('li', null, shapeKey(k), name)))),
      h('div', null, h('h3', null, 'Lines, read from tail to arrow'), h('ul', null, RELS.map((t) => h('li', null, lineKey(t), { uses: 'uses or builds on', implies: 'implies', bounds: 'bounds', compares: 'is compared with (no direction)', example: 'is a case of', motivates: 'motivates or leads to' }[t])))),
      h('div', null, h('h3', null, 'Colors'), h('ul', null, A.parts.map((p) => h('li', { 'data-part': p.id }, h('i', { class: 'key', 'aria-hidden': 'true' }), 'Part ' + p.n + '. ' + p.title)))));
    const legendBox = h('details', { class: 'web-legendbox' }, h('summary', null, 'How to read the web'), mkLegend());
    const close = h('button', { type: 'button', class: 'wp-x', 'aria-label': 'Close the details', onclick: () => select(null, { focus: true }) }, '\u00d7');
    const box = h('div', { class: 'web-box' }, svg);

    /* zoom and pan */
    const size = () => { const r = svg.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, t: r.top }; };
    const floating = () => panel.classList.contains('float') && !panel.hidden;
    const room = () => { const z = size(), sheet = panel.classList.contains('sheet') && !panel.hidden ? panel.getBoundingClientRect().top - z.t : z.h;
      return { w: Math.max(120, z.w - (floating() ? panel.offsetWidth + 24 : 0)), h: Math.max(120, Math.min(z.h, sheet)) }; };
    let fitK = 0.5; const clampK = (k) => Math.max(fitK * 0.6, Math.min(3.2, k));
    const apply = () => { world.setAttribute('transform', 'translate(' + view.x.toFixed(1) + ' ' + view.y.toFixed(1) + ') scale(' + view.k.toFixed(4) + ')');
      const fs = Math.max(21, 13 / view.k).toFixed(1); parts.forEach(({ t }) => t.setAttribute('font-size', fs));   /* part names stay readable when zoomed out */
      svg.classList.toggle('far', LBL * view.k < 8); svg.classList.toggle('very-far', LBL * view.k < 5); };
    const shown = () => g.nodes.filter((n) => st.parts.has(n.part) && st.kinds.has(n.c.kind));
    const fit = () => { const z = room(), ns = shown(); if (!ns.length || z.h < 40) return; const pad = 24;
      const x0 = Math.min(...ns.map((n) => n.x - n.hw)), x1 = Math.max(...ns.map((n) => n.x + n.hw)), y0 = Math.min(...ns.map((n) => n.y - n.top)) - 40, y1 = Math.max(...ns.map((n) => n.y + n.bot));
      const k = Math.min((z.w - 2 * pad) / (x1 - x0), (z.h - 2 * pad) / (y1 - y0)); fitK = Math.min(k, 1.4); view.k = fitK;
      view.x = (z.w - (x1 - x0) * view.k) / 2 - x0 * view.k; view.y = (z.h - (y1 - y0) * view.k) / 2 - y0 * view.k; st.fitted = true; apply(); };
    const zoomAt = (sx, sy, f) => { const k = clampK(view.k * f), wx = (sx - view.x) / view.k, wy = (sy - view.y) / view.k; view.k = k; view.x = sx - wx * k; view.y = sy - wy * k; st.fitted = false; apply(); };
    let anim = 0;
    const center = (n) => { const z = room(), k = Math.max(view.k, Math.min(1.15, Math.max(fitK, 0.95))), to = { k, x: z.w / 2 - n.x * k, y: z.h / 2 - n.y * k }, from = { k: view.k, x: view.x, y: view.y };
      st.fitted = false; cancelAnimationFrame(anim); if (A.reduced()) { Object.assign(view, to); apply(); return; } const t0 = performance.now();
      const tick = (t) => { const u = Math.min(1, (t - t0) / 280), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        view.k = from.k + (to.k - from.k) * e; view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e; apply(); if (u < 1) anim = requestAnimationFrame(tick); };
      anim = requestAnimationFrame(tick); };

    /* highlighting, filters and search */
    const count = h('p', { class: 'small muted web-count' });
    const paint = () => { const act = st.hover || st.sel, q = st.q.trim().toLowerCase(), vis = (n) => st.parts.has(n.part) && st.kinds.has(n.c.kind);
      const near = new Set(); if (act) { near.add(act); act.out.forEach((e) => near.add(e.b)); act.inn.forEach((e) => near.add(e.a)); }
      let hits = 0, nv = 0;
      g.nodes.forEach((n) => { const v = vis(n), m = !!q && v && n.text.includes(q); if (m) hits++; if (v) nv++;
        n.el.style.display = v ? '' : 'none'; n.el.classList.toggle('hl', near.has(n)); n.el.classList.toggle('sel', n === st.sel); n.el.classList.toggle('match', m);
        n.el.setAttribute('aria-pressed', String(n === st.sel)); });
      g.links.forEach((e) => { const v = vis(e.a) && vis(e.b), on = !!act && (e.a === act || e.b === act); e.el.style.display = v ? '' : 'none'; e.el.classList.toggle('hl', on);
        if (e.type !== 'compares') e.el.setAttribute('marker-end', on ? 'url(#web-arrow-hl)' : 'url(#web-arrow)'); });
      svg.classList.toggle('dim', !!act || !!q);
      count.textContent = q ? (hits ? hits + (hits === 1 ? ' concept matches.' : ' concepts match.') + ' Press Enter to open the first.' : 'No concept matches. Try a shorter word.')
        : 'Showing ' + nv + ' of ' + g.nodes.length + ' concepts and ' + g.links.filter((e) => vis(e.a) && vis(e.b)).length + ' links.'; };
    const listBox = h('div', { class: 'web-list', hidden: true });
    const select = (n, o) => { o = o || {}; st.sel = n; paint();
      if (!n) { panel.hidden = !st.legend; if (st.legend) panel.replaceChildren(h('div', { class: 'wp-top' }, h('h2', null, 'How to read the web'), close), mkLegend()); live.textContent = ''; if (o.focus && st.last) st.last.focus({ preventScroll: true }); return; }
      st.last = n.el; panel.hidden = false;
      panel.replaceChildren(h('div', { class: 'wp-top' }, h('h2', { tabindex: -1 }, inline(n.c.name)), close), detail(n, (m) => { if (!st.parts.has(m.part) || !st.kinds.has(m.c.kind)) { st.parts.add(m.part); st.kinds.add(m.c.kind); syncChips(); } select(m, { center: true }); }));
      panel.scrollTop = 0; live.textContent = plain(n.c.name) + ': ' + (n.out.length + n.inn.length) + ' connections.';
      if (o.center) center(n); else if (floating()) { const z = room(), sx = n.x * view.k + view.x, sy = n.y * view.k + view.y; if (sx > z.w - 20 || sx < 20 || sy < 20 || sy > z.h - 20) center(n); } };
    const chip = (label, on, fn, key) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on), onclick: fn }, key, label);
    const partChips = h('div', { class: 'filters', role: 'group', 'aria-label': 'Parts shown' }), kindChips = h('div', { class: 'filters', role: 'group', 'aria-label': 'Kinds shown' });
    const syncChips = () => { partChips.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(st.parts.has(b.dataset.v)))); kindChips.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(st.kinds.has(b.dataset.v)))); paint(); renderList(); };
    const toggle = (set, v) => () => { if (set.has(v) && set.size === 1) { A.parts.forEach((p) => st.parts.add(p.id)); Object.keys(KIND).forEach((k) => st.kinds.add(k)); } else if (set.has(v)) set.delete(v); else set.add(v);
      if (st.sel && !(st.parts.has(st.sel.part) && st.kinds.has(st.sel.c.kind))) select(null); syncChips(); if (st.fitted) fit(); };
    A.parts.forEach((p) => { const b = chip('Part ' + p.n + '. ' + p.title, true, toggle(st.parts, p.id), h('i', { class: 'key', 'aria-hidden': 'true' })); b.dataset.v = p.id; b.setAttribute('data-part', p.id); partChips.append(b); });
    KINDS.forEach(([k, name]) => { const b = chip(name, true, toggle(st.kinds, k), shapeKey(k)); b.dataset.v = k; kindChips.append(b); });
    const search = h('input', { type: 'search', id: 'web-q', placeholder: 'for example: VC, saddle, Barron', autocomplete: 'off',
      oninput: (e) => { st.q = e.target.value; paint(); renderList(); },
      onkeydown: (e) => { if (e.key === 'Enter') { const q = st.q.trim().toLowerCase(), n = q && shown().find((x) => x.text.includes(q)); if (n) { if (st.list) openInList(n); else { select(n, { center: true }); n.el.focus({ preventScroll: true }); } } }
        if (e.key === 'Escape') { st.q = ''; e.target.value = ''; paint(); renderList(); } } });

    /* the list view: the same content, grouped by part and unit */
    const openInList = (n) => { const d = listBox.querySelector('#wl-' + n.id); if (!d) return; d.open = true; d.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' }); const sm = d.querySelector('summary'); if (sm) sm.focus({ preventScroll: true }); };
    const renderList = () => { if (!st.list) return; const q = st.q.trim().toLowerCase(); listBox.replaceChildren();
      A.parts.forEach((p) => { if (!st.parts.has(p.id)) return; const sec = h('section', { 'data-part': p.id }, h('h2', null, h('i', { class: 'key', 'aria-hidden': 'true' }), 'Part ' + p.n + '. ' + p.title)); let any = false;
        A.units.filter((u) => u.part === p.id).forEach((u) => { const mine = g.nodes.filter((n) => n.unit === u && st.kinds.has(n.c.kind) && (!q || n.text.includes(q))); if (!mine.length) return; any = true;
          sec.append(h('h3', null, 'Unit ' + u.n + '. ' + u.title), h('ul', null, mine.map((n) => { const d = h('details', { id: 'wl-' + n.id, 'data-part': n.part },
            h('summary', null, h('span', { class: 'wd-pill', 'data-k': n.c.kind }, KIND[n.c.kind]), ' ', h('span', { class: 'wl-name' }, inline(n.c.name)), h('span', { class: 'small muted' }, ' ' + (n.out.length + n.inn.length) + ' links')));
            d.addEventListener('toggle', () => { if (d.open && !d.dataset.done) { d.dataset.done = '1'; d.append(detail(n, (m) => { if (!st.parts.has(m.part) || !st.kinds.has(m.c.kind)) { st.parts.add(m.part); st.kinds.add(m.c.kind); syncChips(); } if (q && !m.text.includes(q)) { st.q = ''; search.value = ''; paint(); renderList(); } openInList(m); }, true)); } });
            return h('li', null, d); }))); });
        if (any) listBox.append(sec); });
      if (!listBox.children.length) listBox.append(h('p', null, 'No concept matches. Clear the search box or turn a part back on.')); };
    const modeBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => { st.list = !st.list; modeBtn.setAttribute('aria-pressed', String(st.list)); modeBtn.textContent = st.list ? 'Show the web' : 'List view';
      box.hidden = st.list; listBox.hidden = !st.list; hint.hidden = st.list; if (st.list) renderList(); else requestAnimationFrame(() => { if (st.fitted) fit(); }); } }, 'List view');
    const legendBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => { st.legend = !st.legend; legendBtn.setAttribute('aria-pressed', String(st.legend)); if (!st.sel) select(null); } }, 'Legend');
    const zbtn = (label, aria, fn) => h('button', { type: 'button', class: 'btn icon', 'aria-label': aria, title: aria, onclick: fn }, label);
    const tools = h('div', { class: 'web-tools' }, zbtn('\u2212', 'Zoom out', () => { const z = room(); zoomAt(z.w / 2, z.h / 2, 1 / 1.3); }), zbtn('+', 'Zoom in', () => { const z = room(); zoomAt(z.w / 2, z.h / 2, 1.3); }),
      h('button', { type: 'button', class: 'btn', onclick: () => fit() }, 'Fit'), legendBtn);
    box.append(tools, panel);
    const hint = h('p', { class: 'small muted web-hint', id: 'web-hint' }, 'Drag to move. Zoom with + and \u2212, a pinch, or Ctrl (Cmd on a Mac) and the scroll wheel. Click a concept, or Tab to it and press Enter, to see its links; the arrow keys move to the nearest concept in that direction.');

    /* pointer: drag to pan, two fingers to zoom, click to select */
    const ptrs = new Map(); let pan = null, pinch = null, swallow = false;
    svg.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; swallow = false; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) pan = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: view.x, y: view.y, on: false };
      else if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; pinch = { d: Math.hypot(p.x - q.x, p.y - q.y) || 1, k: view.k, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2, x: view.x, y: view.y }; pan = null;
        ptrs.forEach((v, id) => { try { svg.setPointerCapture(id); } catch (err) { /* already released */ } }); } });
    svg.addEventListener('pointermove', (e) => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); const z = size();
      if (pinch && ptrs.size >= 2) { const [p, q] = [...ptrs.values()], k = clampK((pinch.k * Math.hypot(p.x - q.x, p.y - q.y)) / pinch.d), wx = (pinch.mx - z.l - pinch.x) / pinch.k, wy = (pinch.my - z.t - pinch.y) / pinch.k;
        view.k = k; view.x = (p.x + q.x) / 2 - z.l - wx * k; view.y = (p.y + q.y) / 2 - z.t - wy * k; st.fitted = false; swallow = true; apply(); return; }
      if (pan && e.pointerId === pan.id) { const dx = e.clientX - pan.sx, dy = e.clientY - pan.sy;
        if (!pan.on && Math.hypot(dx, dy) > 4) { pan.on = true; try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } svg.classList.add('panning'); }
        if (pan.on) { view.x = pan.x + dx; view.y = pan.y + dy; st.fitted = false; apply(); } } });
    const end = (e) => { ptrs.delete(e.pointerId); if (pan && pan.id === e.pointerId) { if (pan.on) swallow = true; pan = null; svg.classList.remove('panning'); } if (ptrs.size < 2) pinch = null; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', (e) => { if (swallow) { swallow = false; e.preventDefault(); return; } const el = e.target.closest && e.target.closest('.wn');
      if (el) { const n = g.by[el.id.slice(3)]; if (n) select(n); } else if (e.target === svg || e.target.closest('.wparts')) select(null); });
    svg.addEventListener('wheel', (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const z = size(); zoomAt(e.clientX - z.l, e.clientY - z.t, Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006)); }, { passive: false });
    svg.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || pan) return; const el = e.target.closest && e.target.closest('.wn'), n = el ? g.by[el.id.slice(3)] : null; if (n !== st.hover) { st.hover = n; paint(); } });
    svg.addEventListener('pointerleave', () => { if (st.hover) { st.hover = null; paint(); } });
    svg.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('.wn'); if (!el) return; const n = g.by[el.id.slice(3)]; st.hover = n; paint();
      const z = room(), sx = n.x * view.k + view.x, sy = n.y * view.k + view.y; if (sx < 10 || sx > z.w - 10 || sy < 10 || sy > z.h - 10) center(n); });
    svg.addEventListener('focusout', () => { st.hover = null; paint(); });
    svg.addEventListener('keydown', (e) => { const el = e.target.closest && e.target.closest('.wn'); if (!el) return; const n = g.by[el.id.slice(3)];
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n); if (!floating() && !panel.hidden) panel.scrollIntoView({ block: 'nearest' }); return; }
      if (e.key === 'Escape') { select(null); return; }
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!dir) return; e.preventDefault();
      let best = null, bs = Infinity; shown().forEach((m) => { if (m === n) return; const dx = m.x - n.x, dy = m.y - n.y, along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1] - dy * dir[0]);
        if (along <= 4) return; const sc = along + 2.5 * across; if (sc < bs) { bs = sc; best = m; } });
      if (best) best.el.focus(); });

    /* the panel floats over the picture when there is room, and is a sheet at the bottom of the screen when not */
    const layoutPanel = () => { const w = box.getBoundingClientRect().width; panel.classList.toggle('float', w >= 760); panel.classList.toggle('sheet', w < 760); };
    const ro = window.ResizeObserver ? new ResizeObserver(() => { const before = floating(); layoutPanel(); if (st.fitted || before !== floating()) fit(); else apply(); }) : null;
    if (ro) ro.observe(box); A.onLeave(() => { if (ro) ro.disconnect(); cancelAnimationFrame(anim); });
    requestAnimationFrame(() => { layoutPanel(); fit(); paint(); if (first) { select(first, { center: true }); first.el.focus({ preventScroll: true }); } });
    paint();

    return h('div', { class: 'page web-page' }, h('div', { class: 'col' }, h('h1', null, 'Concept web'),
      h('p', { class: 'lead', 'data-noterms': '' }, 'How the ' + g.nodes.length + ' definitions, results, methods and ideas of the course connect, through ' + g.links.length + ' links that say which one uses, implies, bounds, motivates or is compared with which. Click a concept to see what it says, why it matters and everything it connects to, with links to the notes.'),
      h('div', { class: 'filters' }, h('label', { class: 'pick', for: 'web-q' }, 'Search', search), modeBtn), partChips, kindChips, count),
      box, listBox, h('div', { class: 'col' }, hint, legendBox), live); };
})();
