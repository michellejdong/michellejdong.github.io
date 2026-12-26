/* The Generations page (#generations). For each lineage of data/generations.js and data/generations2.js:
   - a map with the generations as columns and the branches as rows, one box per method and an arrow from each method
     to the methods that build on it (dashed when the idea is borrowed from another branch);
   - selecting a method highlights its ancestors and descendants, numbers its own arrows, and fills a panel with what it
     kept, changed, gained and paid at each step (under the same numbers), and a comparison with any other method;
   - one card per generation (the problem, the idea, the price) and a table of all methods side by side.
   "#generations@optimizers" opens a lineage and "#generations@optimizers-adam" a method. A.genBox(unit) lists, at the
   end of a unit's notes, the methods of the unit that appear here. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, inline = A.inline;
  const plain = (t) => String(t || '').replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}^_*\\]/g, '').replace(/\s+/g, ' ').trim();
  /* the map's world units: box width and height, column width, width of the branch labels, header height, gaps */
  const NW = 162, NH = 56, CW = 188, LW = 116, HH = 62, GAP = 12, PAD = 12, NAME = 14, SUB = 11.5;
  const all = () => A.generations || [];
  const lineage = (id) => all().find((l) => l.id === id);
  let cur = null; const chosen = {};   /* the lineage shown and the method selected in each, kept between visits */

  /* ---------- text measuring, for wrapping names in the boxes ---------- */
  const measure = (() => { let ctx = null, fam = null; return (t, px, w) => { if (!ctx) { ctx = document.createElement('canvas').getContext('2d'); fam = getComputedStyle(document.body).fontFamily || 'sans-serif'; }
    ctx.font = (w || 400) + ' ' + px + 'px ' + fam; return ctx.measureText(t).width; }; })();
  const lines = (t, px, w, max, n) => { const words = String(t).split(' ').flatMap((x) => (measure(x, px, w) > max && x.includes('-') ? x.split('-').map((y, i, a) => (i < a.length - 1 ? y + '-' : y)) : [x])), out = []; let line = '';
    words.forEach((x) => { const tryL = line ? line + (line.endsWith('-') ? '' : ' ') + x : x; if (!line || measure(tryL, px, w) <= max) line = tryL; else { out.push(line); line = x; } }); if (line) out.push(line);
    if (out.length > n) { const keep = out.slice(0, n); keep[n - 1] = keep[n - 1] + ' ' + out.slice(n).join(' '); return keep; } return out; };
  const shortBy = (n) => { const yr = String(n.year) + ' \u00b7 ', room = NW - 20 - measure(yr, SUB, 400);
    const cands = [n.who, n.by, n.by.split(';')[0].trim(), n.by.split(/[;,]| and /)[0].trim() + ' et al.'].filter(Boolean);
    return yr + (cands.find((c) => measure(c, SUB, 400) <= room) || cands[cands.length - 1]); };

  /* ---------- the graph and its layout, computed once per lineage ---------- */
  const prep = (lin) => { if (lin._g) return lin._g;
    const by = {}; lin.nodes.forEach((n, i) => { by[n.id] = n; n.inn = []; n.out = []; n.i = i; });
    lin.edges.forEach((e) => { e.a = by[e.f]; e.b = by[e.t]; e.a.out.push(e); e.b.inn.push(e); });
    const cell = {}; lin.nodes.forEach((n) => { const k = n.gen + ':' + n.lane; (cell[k] = cell[k] || []).push(n); });
    Object.values(cell).forEach((c) => c.sort((a, b) => a.year - b.year || a.i - b.i));
    const rows = lin.lanes.map((_, l) => Math.max(1, ...lin.gens.map((_, g) => (cell[g + ':' + l] || []).length)));
    const top = []; let y = HH; rows.forEach((r, l) => { top[l] = y; y += r * (NH + GAP) - GAP + 2 * PAD; });
    const H = y + 4;
    /* A cell with fewer methods than its row has slots sits where its arrows run most level (in half-slot steps, centered
       when it makes no difference), so that fewer arrows need to turn. */
    const cells = Object.entries(cell).map(([k, c]) => { const [g, l] = k.split(':').map(Number); return { g, l, c, max: rows[l] - c.length, o: (rows[l] - c.length) / 2 }; });
    const place = (C) => C.c.forEach((n, j) => { n.x = LW + C.g * CW + (CW - NW) / 2; n.y = top[C.l] + PAD + (C.o + j) * (NH + GAP); n.slot = j; n.cellN = C.c.length; });
    cells.forEach(place);
    for (let it = 0; it < 4; it++) (it % 2 ? cells.slice().reverse() : cells.slice().sort((p, q) => p.g - q.g || p.l - q.l)).forEach((C) => { if (C.max <= 0) return; let best = null;
      for (let o = 0; o <= C.max + 1e-9; o += 0.5) { C.o = o; place(C); let cost = 0.15 * Math.abs(o - C.max / 2) * (NH + GAP);
        C.c.forEach((n) => n.inn.concat(n.out).forEach((e) => { const m = e.a === n ? e.b : e.a; if (m.gen !== n.gen) cost += Math.abs(m.y - n.y); }));
        if (!best || cost < best[0] - 0.01) best = [cost, o]; }
      C.o = best[1]; place(C); });
    const reach = (n, up) => { const seen = new Set(), st = [n]; while (st.length) { const m = st.pop(); (up ? m.inn.map((e) => e.a) : m.out.map((e) => e.b)).forEach((x) => { if (!seen.has(x)) { seen.add(x); st.push(x); } }); } return seen; };
    lin.nodes.forEach((n) => { n.anc = reach(n, true); n.desc = reach(n, false); });
    const order = lin.nodes.slice().sort((a, b) => a.gen - b.gen || a.lane - b.lane || a.slot - b.slot);
    const G = { by, rows, top, H, order }; layoutArrows(lin, G); return (lin._g = G); };

  /* ---------- arrows ----------
     Arrows are drawn with straight segments and rounded corners, and never pass behind a box. Between neighboring
     generations an arrow turns once, in the corridor between the two columns. An arrow that skips generations runs
     along a free horizontal channel (a row boundary, or a height with no box in the columns it crosses) and turns in
     the corridors next to its ends; the channel is chosen for few bends and few crossings. Inside one generation: straight
     down between neighbors in a cell, otherwise a bracket in the corridor to the right of the column. The vertical runs
     in a corridor get tracks of their own, ordered to cross as few other arrows as possible, and a corridor widens with
     its number of tracks. Several arrows at one side of a box leave or enter at different heights. */
  const SP = 6, MARGIN = 11, MINC = CW - NW;
  /* a horizontal at height y meets a vertical run spanning lo..hi, or touches its corner */
  const inside = (y, lo, hi) => y > lo - 2 && y < hi + 2;
  const span = (r) => [Math.min(r.yin, r.yout), Math.max(r.yin, r.yout)];
  /* A vertical run enters its corridor from the left at height yin and leaves at yout, to the right (an arrow going on)
     or back to the left (a bracket). The crossings between two runs of one corridor depend only on which is left of the other. */
  const pairCost = (A, B) => { const [alo, ahi] = span(A), [blo, bhi] = span(B);
    return (A.right && inside(A.yout, blo, bhi) ? 1 : 0) + (inside(B.yin, alo, ahi) ? 1 : 0) + (!B.right && inside(B.yout, alo, ahi) ? 1 : 0); };
  const passCost = (ys, rs) => { let n = 0; ys.forEach((y) => rs.forEach((r) => { if (r) { const [lo, hi] = span(r); if (inside(y, lo, hi)) n++; } })); return n; };
  /* the order of the runs in a corridor with the fewest crossings (exhaustive up to 8 runs, else a local search) */
  const orderRuns = (rs) => { const n = rs.length; if (n < 2) return rs.slice();
    const C = rs.map((P) => rs.map((Q) => (P === Q ? 0 : pairCost(P, Q))));
    const start = rs.map((_, i) => i).sort((i, j) => (rs[i].yin + rs[i].yout) - (rs[j].yin + rs[j].yout) || i - j);
    let best = start, bestC = Infinity;
    if (n <= 8) { const used = new Array(n).fill(false), cur = [];
      const rec = (c) => { if (c >= bestC) return; if (cur.length === n) { bestC = c; best = cur.slice(); return; }
        start.forEach((i) => { if (used[i]) return; let add = 0; cur.forEach((j) => { add += C[j][i]; }); used[i] = true; cur.push(i); rec(c + add); cur.pop(); used[i] = false; }); };
      rec(0); }
    else { const tot = (p) => { let c = 0; for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) c += C[p[x]][p[y]]; return c; };
      bestC = tot(best); let better = true;
      while (better) { better = false; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { if (x === y) continue; const p = best.slice(), [v] = p.splice(x, 1); p.splice(y, 0, v); const c = tot(p); if (c < bestC) { best = p; bestC = c; better = true; } } } }
    return best.map((i) => rs[i]); };

  const layoutArrows = (lin, G) => { const ng = lin.gens.length;
    lin.edges.forEach((e) => { const a = e.a, b = e.b, d = b.gen - a.gen;
      e.type = d >= 2 ? 'long' : d === 1 ? 'adj' : a.lane === b.lane && Math.abs(a.slot - b.slot) === 1 ? 'short' : 'loop'; });
    /* ports: the right side of a box holds the arrows that go on and both ends of brackets, the left side the arrows that
       arrive; they are ordered by where each arrow heads, its channel once it has one */
    const keyOut = (e) => (e.type === 'long' && e.yc != null ? e.yc : e.b.y + NH / 2 + (e.b.gen - e.a.gen) * 0.01);
    const keyIn = (e) => (e.type === 'long' && e.yc != null ? e.yc : e.a.y + NH / 2 - (e.b.gen - e.a.gen) * 0.01);
    const setPorts = () => lin.nodes.forEach((n) => {
      const right = n.out.filter((e) => e.b.gen > n.gen || e.type === 'loop').map((e) => [e, 'y0', keyOut(e)]).concat(n.inn.filter((e) => e.type === 'loop').map((e) => [e, 'y3', keyIn(e)]));
      right.sort((p, q) => p[2] - q[2]).forEach(([e, k], i) => { e[k] = n.y + NH * (i + 1) / (right.length + 1); });
      const left = n.inn.filter((e) => e.a.gen < n.gen).sort((p, q) => keyIn(p) - keyIn(q));
      left.forEach((e, i) => { e.y3 = n.y + NH * (i + 1) / (left.length + 1); }); });
    /* fixed elements: runs of neighboring-generation arrows and brackets, level arrows, arrows between stacked boxes */
    let runs, pass, shorts;
    const fixedParts = () => { runs = [...Array(ng)].map(() => []); pass = [...Array(ng)].map(() => []); shorts = [...Array(ng)].map(() => []);
      lin.edges.forEach((e) => { e.rm = null;
        if (e.type === 'adj') { if (Math.abs(e.y0 - e.y3) < 0.5) pass[e.a.gen].push(e.y0); else runs[e.a.gen].push(e.rm = { e, yin: e.y0, yout: e.y3, right: true, k: e.a.gen }); }
        else if (e.type === 'loop') runs[e.a.gen].push(e.rm = { e, yin: e.y0, yout: e.y3, right: false, k: e.a.gen });
        else if (e.type === 'short') shorts[e.a.gen].push([Math.min(e.a.y, e.b.y) + NH, Math.max(e.a.y, e.b.y)]); }); };
    lin.edges.forEach((e) => { e.yc = null; e.E = null; });
    setPorts(); fixedParts();
    /* channels for the arrows that skip generations */
    const cand = new Set([HH + 4, G.H - 6]); G.top.forEach((t, l) => { if (l > 0) cand.add(t); });
    lin.nodes.forEach((n) => { cand.add(n.y + NH / 2); if (n.slot < n.cellN - 1) cand.add(n.y + NH + GAP / 2); });
    const blocked = (y, g0, g1) => lin.nodes.filter((n) => n.gen > g0 && n.gen < g1 && y > n.y - 8 && y < n.y + NH + 8).length;
    const elems = (e, y) => { const r1 = Math.abs(y - e.y0) > 0.5 ? { e, yin: e.y0, yout: y, right: true, k: e.a.gen } : null,
      r2 = Math.abs(y - e.y3) > 0.5 ? { e, yin: y, yout: e.y3, right: true, k: e.b.gen - 1 } : null, pk = [];
      for (let k = e.a.gen; k <= e.b.gen - 1; k++) if (!((k === e.a.gen && r1) || (k === e.b.gen - 1 && r2))) pk.push(k);
      return { r1, r2, pk, y }; };
    const crossings = (e, E, others) => { let n = 0, share = 0;
      E.pk.forEach((k) => { n += passCost([E.y], runs[k]); others.forEach((o) => { n += passCost([E.y], [o.E.r1 && o.E.r1.k === k ? o.E.r1 : null, o.E.r2 && o.E.r2.k === k ? o.E.r2 : null]); }); });
      for (let g = e.a.gen + 1; g < e.b.gen; g++) shorts[g].forEach(([lo, hi]) => { if (inside(E.y, lo, hi)) n++; });
      let nr = 0;
      [E.r1, E.r2].forEach((r) => { if (!r) return; n += passCost(pass[r.k], [r]);
        others.forEach((o) => { if (o.E.pk.includes(r.k)) n += passCost([o.E.y], [r]); });
        runs[r.k].concat(...others.map((o) => [o.E.r1, o.E.r2].filter((x) => x && x.k === r.k))).forEach((x) => { nr += Math.min(pairCost(r, x), pairCost(x, r)); }); });
      others.forEach((o) => { if (Math.abs(o.E.y - E.y) < 6 && o.a.gen < e.b.gen && e.a.gen < o.b.gen) share++; });
      /* a channel level with, or just beside, another horizontal in a corridor it uses would seem to join it */
      let near = 0; for (let k = e.a.gen; k <= e.b.gen - 1; k++) { const hs = pass[k].slice(); runs[k].forEach((r) => hs.push(r.yin, r.yout));
        others.forEach((o) => { [o.E.r1, o.E.r2].forEach((r) => { if (r && r.k === k) hs.push(r.yin, r.yout); }); if (o.E.pk.includes(k)) hs.push(o.E.y); });
        hs.forEach((y) => { if (Math.abs(y - E.y) < 7) near++; }); }
      return 60 * n + 100 * nr + 20 * share + 25 * near; };
    const longs = lin.edges.filter((e) => e.type === 'long').sort((p, q) => (p.b.gen - p.a.gen) - (q.b.gen - q.a.gen) || p.a.x - q.a.x || p.y0 - q.y0);
    const choose = (e, others) => { let best = null;
      new Set([...cand, e.y0, e.y3]).forEach((y) => { const E = elems(e, y);
        const c = 1000 * blocked(y, e.a.gen, e.b.gen) + Math.abs(y - e.y0) + Math.abs(y - e.y3) + (E.r1 ? 3 : 0) + (E.r2 ? 3 : 0) + crossings(e, E, others);
        if (!best || c < best[0] - 0.01) best = [c, y]; });
      e.yc = best ? best[1] : (e.y0 + e.y3) / 2; e.E = elems(e, e.yc); };
    longs.forEach((e) => choose(e, longs.filter((f) => f !== e && f.E)));
    longs.forEach((e) => choose(e, longs.filter((f) => f !== e)));
    setPorts(); fixedParts(); longs.forEach((e) => { e.E = elems(e, e.yc); });
    longs.forEach((e) => choose(e, longs.filter((f) => f !== e)));
    setPorts(); fixedParts(); longs.forEach((e) => { e.E = elems(e, e.yc); });
    /* channels closer than 6 units that overlap are spread 5 units apart; one that runs level with its own port stays put */
    const byY = longs.slice().sort((p, q) => p.yc - q.yc), used = new Set();
    byY.forEach((e) => { if (used.has(e)) return; const cl = [e]; used.add(e);
      byY.forEach((f) => { if (used.has(f)) return; if (cl.some((g) => Math.abs(g.yc - f.yc) < 6 && g.a.gen < f.b.gen && f.a.gen < g.b.gen)) { cl.push(f); used.add(f); } });
      if (cl.length < 2) return; const m = cl.reduce((t, g) => t + g.yc, 0) / cl.length; cl.sort((p, q) => p.y0 + p.y3 - q.y0 - q.y3 || p.a.x - q.a.x);
      const at = cl.map((g, i) => m + (i - (cl.length - 1) / 2) * 5), j = cl.findIndex((g) => !g.E.r1 || !g.E.r2), sh = j >= 0 ? cl[j].yc - at[j] : 0;
      cl.forEach((g, i) => { g.yc = at[i] + sh; g.E = elems(g, g.yc); }); });
    /* tracks */
    longs.forEach((e) => { [e.E.r1, e.E.r2].forEach((r) => { if (r) runs[r.k].push(r); }); });
    G.T = runs.map((rs) => { const ord = orderRuns(rs);
      ord.forEach((r, i) => { const [lo, hi] = span(r); let t = 0;
        ord.slice(0, i).forEach((q) => { const [qlo, qhi] = span(q); if (lo < qhi + 8 && qlo < hi + 8) t = Math.max(t, q.t + 1); }); r.t = t; });
      return ord.length ? Math.max(...ord.map((r) => r.t)) + 1 : 0; });
    G.cw = G.T.map((t, k) => (t ? Math.max(MINC, 2 * MARGIN + SP * (t - 1)) : k === ng - 1 ? MINC / 2 : MINC));
    /* columns */
    const colX = []; let x = LW + MINC / 2; for (let g = 0; g < ng; g++) { colX[g] = x; x += NW + G.cw[g]; }
    lin.nodes.forEach((n) => { n.x = colX[n.gen]; });
    G.bands = lin.gens.map((_, g) => { const x0 = g === 0 ? LW : colX[g] - G.cw[g - 1] / 2, x1 = colX[g] + NW + (g === ng - 1 ? G.cw[g] : G.cw[g] / 2); return [x0, x1 - x0]; });
    G.W = G.bands[ng - 1][0] + G.bands[ng - 1][1] + 10;
    runs.forEach((rs, k) => rs.forEach((r) => { r.x = colX[k] + NW + G.cw[k] / 2 + (r.t - (G.T[k] - 1) / 2) * SP; })); };

  /* a polyline with rounded corners */
  const rounded = (pts, r) => { const P = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const q = pts[i], p = P[P.length - 1]; if (Math.abs(q[0] - p[0]) < 0.01 && Math.abs(q[1] - p[1]) < 0.01) continue;
      if (P.length >= 2) { const o = P[P.length - 2]; if ((Math.abs(o[0] - p[0]) < 0.01 && Math.abs(p[0] - q[0]) < 0.01) || (Math.abs(o[1] - p[1]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01)) { P[P.length - 1] = q; continue; } }
      P.push(q); }
    const f = (v) => +v.toFixed(1); let d = 'M' + f(P[0][0]) + ' ' + f(P[0][1]);
    for (let i = 1; i < P.length - 1; i++) { const [px, py] = P[i - 1], [cx, cy] = P[i], [nx, ny] = P[i + 1], l1 = Math.hypot(cx - px, cy - py), l2 = Math.hypot(nx - cx, ny - cy), k = Math.min(r, l1 / 2, l2 / 2);
      d += 'L' + f(cx - (cx - px) / l1 * k) + ' ' + f(cy - (cy - py) / l1 * k) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(cx + (nx - cx) / l2 * k) + ' ' + f(cy + (ny - cy) / l2 * k); }
    const L = P[P.length - 1]; return d + 'L' + f(L[0]) + ' ' + f(L[1]); };
  const geom = (e) => { const a = e.a, b = e.b, x0 = a.x + NW;
    if (e.type === 'long') { const E = e.E, x3 = b.x, pts = [[x0, e.y0]];
      if (E.r1) pts.push([E.r1.x, e.y0], [E.r1.x, e.yc]); if (E.r2) pts.push([E.r2.x, e.yc], [E.r2.x, e.y3]); pts.push([x3, e.y3]);
      return { d: rounded(pts, 9), pts, mx: ((E.r1 ? E.r1.x : x0) + (E.r2 ? E.r2.x : x3)) / 2, my: e.yc }; }
    if (e.type === 'adj') { const x3 = b.x;
      const pts = e.rm ? [[x0, e.y0], [e.rm.x, e.y0], [e.rm.x, e.y3], [x3, e.y3]] : [[x0, e.y0], [x3, e.y3]];
      return { d: rounded(pts, 9), pts, mx: e.rm ? e.rm.x : (x0 + x3) / 2, my: (e.y0 + e.y3) / 2 }; }
    if (e.type === 'short') { const down = b.y > a.y, y1 = down ? a.y + NH : a.y, y2 = down ? b.y : b.y + NH, x = a.x + NW / 2;
      return { d: 'M' + x + ' ' + y1 + 'L' + x + ' ' + y2, pts: [[x, y1], [x, y2]], mx: x, my: (y1 + y2) / 2, short: true }; }
    const pts = [[x0, e.y0], [e.rm.x, e.y0], [e.rm.x, e.y3], [x0, e.y3]];
    return { d: rounded(pts, 9), pts, mx: e.rm.x, my: (e.y0 + e.y3) / 2 }; };


  /* ---------- the map ---------- */
  const mapSvg = (lin, pick) => { const G = prep(lin);
    const marker = (id) => s('marker', { id, viewBox: '0 0 10 10', refX: 9.2, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' }, s('path', { d: 'M0 1L10 5L0 9z' }));
    const svg = s('svg', { class: 'gen-svg', viewBox: '0 0 ' + G.W + ' ' + G.H, role: 'group', 'aria-label': 'Map of the generations of ' + lin.noun + ': ' + lin.nodes.length + ' methods in ' + lin.gens.length + ' generations, each a button. Use Tab or the arrow keys to move between them and Enter to select one.' },
      s('defs', null, marker('gm'), marker('gm-on')));
    svg.style.setProperty('--gw', String(G.W));
    const bg = s('g', { class: 'gbg', 'aria-hidden': 'true' }), gE = s('g', { class: 'gedges' }), gN = s('g', { class: 'gnodes' }), gL = s('g', { class: 'glabels', 'aria-hidden': 'true' });
    svg.append(bg, gE, gN, gL);
    lin.gens.forEach((gn, g) => { const [x, bw] = G.bands[g];
      bg.append(s('rect', { class: 'gband' + (g % 2 ? ' alt' : ''), x, y: 0, width: bw, height: G.H }));
      const name = lines((g + 1) + '. ' + plain(gn.name), 13, 700, bw - 14, 2), cx = x + bw / 2;
      name.forEach((t, i) => bg.append(s('text', { class: 'gh', x: cx, y: (name.length > 1 ? 17 : 23) + i * 15, 'text-anchor': 'middle' }, t)));
      bg.append(s('text', { class: 'gy', x: cx, y: name.length > 1 ? 50 : 42, 'text-anchor': 'middle' }, gn.years)); });
    lin.lanes.forEach((ln, l) => { const y0 = G.top[l], hgt = G.rows[l] * (NH + GAP) - GAP + 2 * PAD;
      if (l > 0) bg.append(s('line', { class: 'gsep', x1: 6, x2: G.W - 4, y1: y0, y2: y0 }));
      const ls = lines(ln, 12.5, 650, LW - 18, 4); ls.forEach((t, i) => bg.append(s('text', { class: 'glane', x: 10, y: y0 + hgt / 2 - (ls.length - 1) * 7.5 + 4 + i * 15 }, t))); });
    bg.append(s('line', { class: 'gsep head', x1: 6, x2: G.W - 4, y1: HH - 0.5, y2: HH - 0.5 }));
    lin.edges.forEach((e) => { const p = geom(e); e.mid = p;
      e.el = s('path', { class: 'ge' + (e.kind === 'borrow' ? ' borrow' : '') + (p.short ? ' short' : ''), d: p.d, 'marker-end': 'url(#gm)' },
        s('title', null, plain(e.a.name) + ' \u2192 ' + plain(e.b.name) + ': ' + plain(e.what) + (e.kind === 'borrow' ? ' (an idea borrowed from another branch)' : '')));
      gE.append(e.el); });
    G.order.forEach((n) => { const u = (n.units || []).length ? A.unit(n.units[0][0]) : null, tag = u ? String(u.n) : null, tagW = tag ? measure(tag, 10, 700) + 10 : 0;
      const nm = lines(plain(n.name), NAME, 700, NW - 20 - (tag ? tagW + 4 : 0), 2), y0 = nm.length > 1 ? 19 : 25;
      n.el = s('g', { class: 'gn', id: 'gn-' + lin.id + '-' + n.id, tabindex: 0, role: 'button', 'aria-pressed': 'false', transform: 'translate(' + n.x + ' ' + n.y + ')',
        'aria-label': plain(n.name) + ', ' + n.year + ', ' + plain(n.by) + '. Generation ' + (n.gen + 1) + ', ' + plain(lin.gens[n.gen].name) + '; ' + lin.lanes[n.lane] + '.' + (u ? ' Taught in unit ' + u.n + '.' : '') },
        s('rect', { class: 'gnr', width: NW, height: NH, rx: 10 }),
        nm.map((t, i) => s('text', { class: 'gnn', x: 10, y: y0 + i * 15 }, t)),
        s('text', { class: 'gns', x: 10, y: NH - 9 }, shortBy(n)),
        tag ? s('g', { class: 'gtag', 'data-part': u.part }, s('rect', { x: NW - tagW - 6, y: 6, width: tagW, height: 16, rx: 8 }), s('text', { x: NW - 6 - tagW / 2, y: 18, 'text-anchor': 'middle' }, tag)) : null);
      n.el.addEventListener('click', () => pick(n === pick.sel ? null : n, { from: 'map' }));
      n.el.addEventListener('keydown', (ev) => { const k = ev.key;
        if (k === 'Enter' || k === ' ') { ev.preventDefault(); pick(n === pick.sel ? null : n, { from: 'map' }); }
        else if (k === 'Escape') { if (pick.sel) { ev.preventDefault(); pick(null, { from: 'map' }); } }
        else if (/^Arrow/.test(k)) { const m = step(G, n, k); if (m) { ev.preventDefault(); m.el.focus(); pick(m, { from: 'keys' }); } } });
      gN.append(n.el); });

    /* numbered badges on the selected method's own arrows; the panel lists what changed under the same numbers */
    const drawBadges = (sel) => { gL.replaceChildren(); if (!sel) return; const placed = [];
      own(sel).forEach((e, i) => { let x = e.mid.mx, y = e.mid.my;
        placed.forEach((P) => { if (Math.abs(P[0] - x) < 20 && Math.abs(P[1] - y) < 20) y = P[1] + 20; }); placed.push([x, y]);
        gL.append(s('g', { class: 'gbadge' + (e.kind === 'borrow' ? ' borrow' : ''), transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' },
          s('circle', { r: 9.5 }), s('text', { y: 4, 'text-anchor': 'middle' }, String(i + 1)))); }); };
    const paint = (sel) => { svg.classList.toggle('focus', !!sel); const S = sel ? new Set([sel, ...sel.anc, ...sel.desc]) : null;
      lin.nodes.forEach((n) => { n.el.classList.toggle('sel', n === sel); n.el.classList.toggle('kin', !!sel && n !== sel && S.has(n)); n.el.setAttribute('aria-pressed', String(n === sel)); });
      lin.edges.forEach((e) => { const on = !!sel && S.has(e.a) && S.has(e.b) && !(sel.desc.has(e.a) && sel.anc.has(e.b)) && !(e.a !== sel && e.b !== sel && sel.anc.has(e.a) && sel.desc.has(e.b));
        e.el.classList.toggle('on', on); e.el.classList.toggle('own', !!sel && (e.a === sel || e.b === sel)); e.el.setAttribute('marker-end', on ? 'url(#gm-on)' : 'url(#gm)'); });
      drawBadges(sel); };
    return { svg, paint }; };

  /* arrow keys: right to the first method that builds on it, left to the first it builds on, up and down within the column */
  const step = (G, n, k) => {
    if (k === 'ArrowRight') { const o = n.out.slice().sort((p, q) => (p.kind === 'borrow') - (q.kind === 'borrow') || p.b.gen - q.b.gen || p.b.y - q.b.y); if (o.length) return o[0].b;
      return G.order.filter((m) => m.gen > n.gen).sort((p, q) => p.gen - q.gen || Math.abs(p.y - n.y) - Math.abs(q.y - n.y))[0] || null; }
    if (k === 'ArrowLeft') { const o = n.inn.slice().sort((p, q) => (p.kind === 'borrow') - (q.kind === 'borrow') || q.a.gen - p.a.gen || p.a.y - q.a.y); if (o.length) return o[0].a;
      return G.order.filter((m) => m.gen < n.gen).sort((p, q) => q.gen - p.gen || Math.abs(p.y - n.y) - Math.abs(q.y - n.y))[0] || null; }
    const col = G.order.filter((m) => m.gen === n.gen).sort((p, q) => p.y - q.y), i = col.indexOf(n);
    return k === 'ArrowDown' ? col[i + 1] || null : k === 'ArrowUp' ? col[i - 1] || null : null; };

  /* a method's own arrows in a fixed order, numbered the same on the map and in the panel: where it came from
     (direct predecessors before borrowed ideas), then what came next (by generation, then top to bottom) */
  const own = (n) => n.inn.slice().sort((p, q) => (p.kind === 'borrow') - (q.kind === 'borrow') || p.a.gen - q.a.gen || p.a.y - q.a.y)
    .concat(n.out.slice().sort((p, q) => p.b.gen - q.b.gen || p.b.y - q.b.y));

  /* ---------- relations between two methods, for the comparison ---------- */
  const path = (a, b, any) => { const prev = new Map([[a, null]]), q = [a];
    while (q.length) { const x = q.shift(); if (x === b) break; x.out.forEach((e) => { if ((any || e.kind !== 'borrow') && !prev.has(e.b)) { prev.set(e.b, e); q.push(e.b); } }); }
    if (!prev.has(b)) return null; const st = []; for (let x = b; prev.get(x); x = prev.get(x).a) st.unshift(prev.get(x)); return st; };
  const route = (a, b) => path(a, b, false) || path(a, b, true);
  const roots = (n) => { const r = [...n.anc, n].filter((x) => !x.inn.length); return r.length ? r : [n]; };

  /* ---------- small builders ---------- */
  const yr = (n) => ' (' + n.year + ')';
  const secLinks = (n) => (n.units || []).map(([u, sec]) => { const r = A.secRef(u, sec); return r ? h('a', { href: '#u-' + u + '-learn@' + sec, class: 'secref', title: r.n + ' ' + plain(r.s.title), 'aria-label': 'Section ' + r.n + ', ' + plain(r.s.title) }, r.n) : null; }).filter(Boolean);
  const join = (els, sep) => els.reduce((acc, el, i) => (i ? acc.concat([typeof sep === 'function' ? sep() : sep, el]) : [el]), []);
  const source = (n) => { const r = n.lib ? A.lib(n.lib) : null, out = [];
    if (n.cite) out.push(inline(n.cite)); if (r) out.push(n.cite ? ' In the library: ' : '', A.link(r.url, r.title), n.cite ? '' : ' (' + r.by + (r.year ? ', ' + r.year : '') + ')', '.'); return out; };
  const nodeBtn = (n, pick) => h('button', { type: 'button', class: 'wlink', onclick: () => pick(n, { from: 'list' }) }, inline(n.name));

  /* ---------- the panel ---------- */
  const panelFor = (lin, pick) => { const panel = h('section', { class: 'gen-panel', 'aria-label': 'The selected method' }), live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
    const empty = () => h('p', { class: 'gen-empty' }, 'Select a method on the map, in the cards or in the table, to see what it kept from its predecessors, what it changed, what it gained and what it cost, and to compare it with any other method of this lineage.');
    let other = null;
    const compare = (n, m) => { const box = h('div', { class: 'gp-cmp' }); if (!m) return box;
      let rel;
      if (n.desc.has(m) || m.desc.has(n)) { const [a, b] = n.desc.has(m) ? [n, m] : [m, n], st = route(a, b);
        rel = [h('p', null, h('strong', null, inline(b.name)), ' descends from ', h('strong', null, inline(a.name)), ' in ' + st.length + (st.length === 1 ? ' step:' : ' steps:')),
          h('ol', { class: 'gp-chain' }, st.map((e) => h('li', null, inline(e.a.name), ' \u2192 ', inline(e.b.name), ': ', inline(e.what), e.kind === 'borrow' ? h('span', { class: 'muted' }, ' (borrowed)') : null)))]; }
      else { const common = [...n.anc].filter((x) => m.anc.has(x));
        if (common.length) { const c = common.map((x) => ({ x, d: route(x, n).length + route(x, m).length })).sort((p, q) => p.d - q.d)[0].x;
          rel = [h('p', null, 'Neither descends from the other. Both descend from ', h('strong', null, inline(c.name)), yr(c) + ':'),
            h('ul', { class: 'gp-chain' }, [n, m].map((t) => h('li', null, h('strong', null, inline(t.name)), ': ', join(route(c, t).map((e) => inline(e.what)), '; then ')))) ]; }
        else { const rn = roots(n), rm = roots(m);
          rel = [h('p', null, 'They come from different roots on this map: ', inline(n.name), ' from ', join(rn.map((x) => inline(x.name)), ' and '), ', ', inline(m.name), ' from ', join(rm.map((x) => inline(x.name)), ' and '), '. They are alternatives for the same task, not steps of one line.')]; } }
      const rows = [['When', n.year + ', ' + n.by, m.year + ', ' + m.by], ['Generation', (n.gen + 1) + '. ' + lin.gens[n.gen].name, (m.gen + 1) + '. ' + lin.gens[m.gen].name], ['Branch', lin.lanes[n.lane], lin.lanes[m.lane]]]
        .concat(lin.attrs.map(([k, name]) => [name, n.a[k] || '\u2014', m.a[k] || '\u2014']));
      const tbl = h('table', { class: 'ct gp-ctab' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, ''), h('th', { scope: 'col' }, inline(n.name)), h('th', { scope: 'col' }, inline(m.name)))),
        h('tbody', null, rows.map((r) => h('tr', { class: r[1] === r[2] ? 'same' : null }, h('th', { scope: 'row' }, inline(r[0])), h('td', null, inline(r[1])), h('td', null, inline(r[2]))))));
      box.append(h('h4', null, 'How they relate'), ...rel, h('h4', null, 'Side by side'), h('div', { class: 'ctwrap', role: 'region', tabindex: '0', 'aria-label': 'Comparison of ' + plain(n.name) + ' and ' + plain(m.name) }, tbl));
      return box; };
    const show = (n) => { if (!n) { panel.replaceChildren(empty(), live); live.textContent = ''; return; }
      const head = h('div', { class: 'wp-top' }, h('h3', { tabindex: -1 }, inline(n.name)), h('button', { type: 'button', class: 'wp-x', 'aria-label': 'Clear the selection', onclick: () => pick(null, { from: 'panel' }) }, '\u00d7'));
      const meta = h('p', { class: 'gp-meta' }, n.year + ' \u00b7 ' + n.by + ' \u00b7 Generation ' + (n.gen + 1) + ', ', inline(lin.gens[n.gen].name), ' \u00b7 ' + lin.lanes[n.lane]);
      const from = h('div', { class: 'gp-from' }, h('h4', null, 'How it came about'));
      if (!n.inn.length) from.append(h('p', { class: 'muted' }, 'A starting point of this lineage.'));
      const no = new Map(own(n).map((e, i) => [e, i + 1])), badge = (e) => h('span', { class: 'gp-no' + (e.kind === 'borrow' ? ' borrow' : ''), 'aria-label': 'Arrow ' + no.get(e) + ' on the map' }, String(no.get(e)));
      own(n).filter((e) => e.b === n).forEach((e) => from.append(h('div', { class: 'gp-step' + (e.kind === 'borrow' ? ' borrow' : '') },
        h('p', { class: 'gp-what' }, badge(e), e.kind === 'borrow' ? 'Borrows from ' : 'From ', nodeBtn(e.a, pick), yr(e.a) + ': ', h('strong', null, inline(e.what))),
        h('dl', null, h('dt', null, 'Kept'), h('dd', null, inline(e.same)), h('dt', null, 'Better'), h('dd', null, inline(e.better)), h('dt', null, 'Price'), h('dd', null, inline(e.price))))));
      const next = h('div', { class: 'gp-next' }, h('h4', null, 'What came next'));
      if (!n.out.length) next.append(h('p', { class: 'muted' }, 'Nothing later on this map builds on it.'));
      else next.append(h('ul', { class: 'gp-nexts' }, own(n).filter((e) => e.a === n).map((e) => h('li', null, badge(e), nodeBtn(e.b, pick), yr(e.b) + ': ', inline(e.what), e.kind === 'borrow' ? h('span', { class: 'muted' }, ' (borrowed)') : null))));
      const attrs = h('dl', { class: 'gp-attrs' }, lin.attrs.map(([k, name]) => [h('dt', null, inline(name)), h('dd', null, inline(n.a[k] || '\u2014'))]));
      const where = secLinks(n), src = source(n);
      if (other === n.id || (other && !prep(lin).by[other])) other = null;
      const opts = [h('option', { value: '' }, 'Choose a method')].concat(lin.gens.map((gn, g) => h('optgroup', { label: 'Generation ' + (g + 1) + ': ' + plain(gn.name) },
        prep(lin).order.filter((m) => m.gen === g && m !== n).map((m) => h('option', { value: m.id, selected: other === m.id ? true : null }, plain(m.name) + ' (' + m.year + ')')))));
      const sel = h('select', { id: 'gen-cmp', onchange: (ev) => { other = ev.target.value || null; const c = compare(n, other ? prep(lin).by[other] : null); cmpBox.replaceWith(c); cmpBox = c; } }, opts);
      let cmpBox = compare(n, other ? prep(lin).by[other] : null);
      panel.replaceChildren(head, meta, h('p', { class: 'gp-idea' }, h('mark', { class: 'ki' }, inline(n.idea))), h('div', { class: 'gp-cols' }, from, next),
        h('h4', null, 'At a glance'), attrs,
        h('p', { class: 'gp-where' }, where.length ? ['In this guide: ', ...join(where, ', '), '. '] : ['Not taught in the units of this guide. '], src.length ? ['Source: ', ...src] : null),
        h('div', { class: 'gp-compare' }, h('label', { for: 'gen-cmp' }, 'Compare with '), sel), cmpBox, live);
      live.textContent = plain(n.name) + ' selected: ' + n.inn.length + ' predecessor' + (n.inn.length === 1 ? '' : 's') + ', ' + n.out.length + ' successor' + (n.out.length === 1 ? '' : 's') + '.'; };
    show(null); return { panel, show }; };

  /* ---------- the generation cards and the table ---------- */
  const cards = (lin, pick) => h('div', { class: 'gen-cards' }, lin.gens.map((gn, g) => h('article', { class: 'gen-card' },
    h('h4', null, h('span', { class: 'gen-no' }, 'Generation ' + (g + 1)), h('span', { class: 'gen-nm' }, inline(gn.name)), h('span', { class: 'gen-yrs' }, gn.years)),
    h('dl', null, h('dt', null, 'The problem'), h('dd', null, inline(gn.problem)), h('dt', null, 'The idea'), h('dd', null, h('mark', { class: 'ki' }, inline(gn.idea))), h('dt', null, 'The price'), h('dd', null, inline(gn.price))),
    h('p', { class: 'gen-members' }, h('span', { class: 'muted' }, 'Methods: '), join(prep(lin).order.filter((n) => n.gen === g).map((n) => nodeBtn(n, pick)), ', ')))));
  const table = (lin, pick) => { const G = prep(lin), cols = ['Method', 'Generation'].concat(lin.attrs.map((x) => x[1]), ['Builds on', 'In this guide']);
    const hint = h('p', { class: 'ct-hint' }, 'Scroll the table sideways to see all ' + cols.length + ' columns.');
    const tbl = h('table', { class: 'ct' }, h('thead', null, h('tr', null, cols.map((c) => h('th', { scope: 'col' }, inline(c))))),
      h('tbody', null, G.order.map((n) => h('tr', { 'data-node': n.id }, h('th', { scope: 'row' }, nodeBtn(n, pick), h('span', { class: 'gt-yr' }, ' ' + n.year)),
        h('td', null, (n.gen + 1) + '. ', inline(lin.gens[n.gen].name)), lin.attrs.map(([k]) => h('td', null, inline(n.a[k] || '\u2014'))),
        h('td', null, n.inn.length ? join(n.inn.map((e) => h('span', null, inline(e.a.name), ': ', inline(e.what), e.kind === 'borrow' ? ' (borrowed)' : '')), () => h('br')) : h('span', { class: 'muted' }, 'A starting point')),
        h('td', { class: 'where' }, secLinks(n).length ? join(secLinks(n), ', ') : '\u2014')))));
    const wrap = h('div', { class: 'ctwrap', role: 'region', tabindex: '0', 'aria-label': 'The ' + lin.noun + ' side by side, a table' }, tbl);
    const check = () => { hint.hidden = wrap.scrollWidth <= wrap.clientWidth + 2; }; requestAnimationFrame(check);
    if (window.ResizeObserver) { const ro = new ResizeObserver(check); ro.observe(wrap); A.onLeave(() => ro.disconnect()); }
    return h('figure', { class: 'ctable gen-table', id: 'gt-' + lin.id }, h('figcaption', null, h('span', { class: 'ct-top' }, h('span', { class: 'ct-kind' }, 'Side by side')),
      h('b', { class: 'ct-t' }, 'The ' + lin.noun + ' on the same questions'), h('span', { class: 'ct-intro' }, 'One row per method, in the order of the map. Select a name to show it on the map.')), hint, wrap); };

  /* ---------- the key and the reading notes under the map ---------- */
  const key = () => { const box = (cls) => s('svg', { class: 'gkey', viewBox: '0 0 34 18', 'aria-hidden': 'true' }, s('rect', { class: cls, x: 1, y: 2, width: 32, height: 14, rx: 4 }));
    const line = (cls) => s('svg', { class: 'gkey line', viewBox: '0 0 46 12', 'aria-hidden': 'true' }, s('path', { class: 'ge ' + cls, d: 'M2 6H37' }), s('path', { class: 'gtip ' + cls, d: 'M36 2L45 6L36 10z' }));
    return h('div', { class: 'gen-key' }, h('span', { class: 'gk-h' }, 'Drawn'), h('ul', null,
      h('li', null, box('gnr'), 'a method, with its year and authors'),
      h('li', null, line(''), 'builds on: the next method of the same line'),
      h('li', null, line('borrow'), 'borrows an idea from another branch'),
      h('li', null, box('gnr sel'), 'the selected method'),
      h('li', null, box('gnr kin'), 'what it descends from and what descends from it'),
      h('li', null, s('svg', { class: 'gkey', viewBox: '0 0 34 18', 'aria-hidden': 'true' }, s('g', { class: 'gbadge', transform: 'translate(17 9)' }, s('circle', { r: 8.5 }), s('text', { y: 3.6, 'text-anchor': 'middle' }, '1'))), 'one of its own arrows, numbered as in the panel'),
      h('li', null, s('svg', { class: 'gkey', viewBox: '0 0 34 18', 'aria-hidden': 'true' }, s('g', { class: 'gtag' }, s('rect', { x: 4, y: 1, width: 26, height: 16, rx: 8 }), s('text', { x: 17, y: 13, 'text-anchor': 'middle' }, '25'))), 'the unit of this guide that teaches it, in its part\u2019s color'))); };
  const howto = (lin) => h('details', { class: 'howto', open: true }, h('summary', null, 'How to read this map'), h('dl', { class: 'ht' },
    h('dt', null, 'The picture'), h('dd', null, 'Columns are the generations of the lineage, oldest at the left, with their years at the top; rows are its branches, named at the left. Each box is one method, with the year it was published and its authors.'),
    h('dt', null, 'The arrows'), h('dd', null, 'An arrow goes from a method to a method that builds on it. Solid arrows continue a line; dashed arrows mark an idea borrowed from another branch. Point at an arrow to read what changed along it.'),
    h('dt', null, 'What you see'), h('dd', null, 'Select a method: everything it descends from and everything that descends from it stays lit, and the rest fades. Its own arrows get numbered badges, and the panel below the map says, under the same numbers, what changed at each step, what was kept, what got better and what it cost. The colored tag in a corner of a box is the unit of this guide that teaches the method.'),
    h('dt', null, 'What it shows'), h('dd', null, inline(lin.shows))));

  /* ---------- the page ---------- */
  /* the lineage's key ideas (data/keys.js) beside its clip (js/clips-g.js) */
  const lead = (lin) => { const keys = (A.lineageKeys || {})[lin.id] || [], clip = window.CL && window.CL.defs['gen-' + lin.id];
    if (!keys.length && !clip) return null;
    return h('div', { class: 'gen-lead' }, keys.length ? h('div', { class: 'gen-keys' }, A.kiTag ? A.kiTag('Key ideas', 'p') : null, h('ol', null, keys.map((k) => h('li', null, inline(k))))) : null,
      clip ? window.CL.figure('gen-' + lin.id, 'The main steps of this lineage, animated.') : null); };

  /* a live comparison for the lineage, when js/ix-g.js has one */
  const live = (lin) => { const L = (A.genLive || {})[lin.id]; if (!L || !window.IX || !window.IX.defs[L.id]) return null; const host = h('div');
    try { window.IX.mount(L.id, host); } catch (e) { host.textContent = 'This comparison could not start.'; if (window.console) console.error(e); }
    return h('figure', { class: 'sketch ix gen-live', 'data-fig': L.id }, host, A.howto ? A.howto('ix', L.id, host) : null, h('figcaption', null, inline(L.caption))); };

  const section = (lin) => { const G = prep(lin);
    const ui = { sel: null }, pick = (n, o) => { ui.sel = n; pick.sel = n; chosen[lin.id] = n ? n.id : null; map.paint(n); pane.show(n);
      document.querySelectorAll('.gen-table tr[data-node]').forEach((tr) => tr.classList.toggle('sel', !!n && tr.dataset.node === n.id));
      if (n && o && o.from === 'list') { fig.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' }); n.el.focus({ preventScroll: true }); }
      if (n && o && o.from !== 'map') reveal(n);
      if (!n && o && o.from === 'panel' && ui.last) ui.last.focus({ preventScroll: true }); if (n) ui.last = n.el; };
    const map = mapSvg(lin, pick), pane = panelFor(lin, pick);
    const hint = h('p', { class: 'ct-hint gen-hint', hidden: true }, 'The map is wider than the screen: scroll it sideways, or use the table at the end of the page.');
    const box = h('div', { class: 'gen-box', role: 'region', tabindex: '0', 'aria-label': 'Map of the generations of ' + lin.noun + ', scrollable' }, map.svg);
    const check = () => { hint.hidden = box.scrollWidth <= box.clientWidth + 2; }; requestAnimationFrame(check);
    /* on a narrow screen the map scrolls sideways: bring a method selected elsewhere into view */
    function reveal(n) { const sc = box.clientWidth ? map.svg.getBoundingClientRect().width / G.W : 0; if (!sc || box.scrollWidth <= box.clientWidth + 2) return;
      const x0 = n.x * sc, x1 = (n.x + NW) * sc;
      if (x0 < box.scrollLeft + 8 || x1 > box.scrollLeft + box.clientWidth - 8) box.scrollTo({ left: Math.max(0, (x0 + x1 - box.clientWidth) / 2), behavior: A.reduced() ? 'auto' : 'smooth' }); }
    if (window.ResizeObserver) { const ro = new ResizeObserver(check); ro.observe(box); A.onLeave(() => ro.disconnect()); }
    const fig = h('figure', { class: 'gen-fig', id: 'gnf-' + lin.id }, h('p', { class: 'ptitle gen-ftitle' }, 'Map of the generations of ' + lin.noun), hint, box, key(), howto(lin));
    const lv = live(lin);
    const units = [...new Set(lin.nodes.flatMap((n) => (n.units || []).map((x) => x[0])))].map((id) => A.unit(id)).filter(Boolean).sort((a, b) => A.units.indexOf(a) - A.units.indexOf(b));
    const sec = h('section', { class: 'gen-lin', id: 'gn-' + lin.id, 'aria-labelledby': 'gnh-' + lin.id },
      h('div', { class: 'col' }, h('h2', { id: 'gnh-' + lin.id }, lin.title), h('p', { class: 'gen-q' }, inline(lin.q)), h('p', null, inline(lin.intro)),
        units.length ? h('p', { class: 'small muted' }, 'Taught in this guide: ', join(units.map((u) => h('a', { href: '#u-' + u.id, title: u.title }, (/^P/.test(String(u.n)) ? '' : 'Unit ') + u.n)), ', '), '.') : null),
      lead(lin), fig, pane.panel, lv ? h('h3', { class: 'gen-sub' }, 'Try it') : null, lv, h('h3', { class: 'gen-sub' }, 'Generation by generation'), cards(lin, pick),
      A.lineageFrontierBox ? A.lineageFrontierBox(lin) : null, table(lin, pick));
    const start = chosen[lin.id] && G.by[chosen[lin.id]]; if (start) { pick(start, { from: 'map' }); requestAnimationFrame(() => { if (box.isConnected) reveal(start); }); }
    return sec; };

  A.views.generations = () => {
    const list = all(); if (!list.length) return h('div', { class: 'page' }, h('p', null, 'The lineages are missing.'));
    const want = A.pending && A.pending.scrollTo, m = want && want.match(/^gn-([a-z0-9]+)(?:-([a-z0-9]+))?$/);
    if (m && lineage(m[1])) { cur = m[1]; if (m[2] && prep(lineage(m[1])).by[m[2]]) { chosen[m[1]] = m[2]; A.pending.scrollTo = 'gnf-' + m[1]; } }
    if (!cur || !lineage(cur)) cur = list[0].id;
    const nMethods = list.reduce((a, l) => a + l.nodes.length, 0);
    const holder = h('div'), tabs = h('div', { class: 'filters gen-tabs', role: 'group', 'aria-label': 'Lineages' });
    const draw = (focusTab) => { tabs.replaceChildren(...list.map((l) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(l.id === cur), 'data-lin': l.id, onclick: () => { if (l.id === cur) return; cur = l.id; draw(true); } }, l.title)));
      holder.replaceChildren(section(lineage(cur))); if (focusTab) { const b = tabs.querySelector('[aria-pressed="true"]'); if (b) b.focus(); } };
    draw(false);
    return h('div', { class: 'page gen-page' }, h('div', { class: 'col' }, h('h1', null, 'Generations'),
      h('p', { class: 'lead' }, 'How the main ideas of the course grew, one generation after another: what each new method kept from its predecessors, what it changed, what it gained and what it cost.'),
      h('p', { class: 'small muted' }, list.length + ' lineages and ' + nMethods + ' methods. Years are years of publication; generations are approximate and overlap, and arrows follow ideas rather than dates.')),
      tabs, holder); };

  /* at the end of a unit's notes: its methods on this page */
  A.genBox = (u) => { const hits = []; all().forEach((lin) => lin.nodes.forEach((n) => { if ((n.units || []).some((x) => x[0] === u.id)) hits.push([lin, n]); }));
    if (!hits.length) return null;
    return h('div', { class: 'goals gen-inunit' }, h('h3', null, 'Where these methods sit among their generations'),
      h('ul', null, hits.map(([lin, n]) => { const g = lin.gens[n.gen].name; return h('li', null, h('a', { href: '#generations@' + lin.id + '-' + n.id }, inline(n.name)), ' (' + n.year + '): ' + lin.title.toLowerCase() + ', generation ' + (n.gen + 1) + ' (', inline(g.charAt(0).toLowerCase() + g.slice(1)), ').'); }))); };
})();
