/* Plot: small SVG charts for the figures. Lines and points on linear or log axes with a legend, a hover readout
   and a table view, plus contour maps with trajectories. Colors come from the theme tokens (--s1, --s2, --s3). */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s;
  const COLORS = { 1: 'var(--s1)', 2: 'var(--s2)', 3: 'var(--s3)', ink: 'var(--ink)', muted: 'var(--ink3)', accent: 'var(--accent)' };
  const col = (c) => COLORS[c] || c || COLORS[1];
  const fmt = (v) => { if (v == null || !isFinite(v)) return '\u2013'; const a = Math.abs(v); if (a === 0) return '0';
    if (a >= 1e4 || a < 1e-3) { const e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e); return (Math.abs(m - Math.round(m)) < 0.05 ? Math.round(m) : m.toFixed(1)) + 'e' + e; }
    return String(+v.toPrecision(3)); };
  const niceTicks = (lo, hi, n) => { const span = hi - lo || 1, step0 = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step0;
    const step = step0 * (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1), out = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(12)); return out; };
  const logTicks = (lo, hi) => { const a = Math.ceil(Math.log10(lo) - 1e-9), b = Math.floor(Math.log10(hi) + 1e-9), every = Math.max(1, Math.ceil((b - a + 1) / 7)), out = []; for (let e = a; e <= b; e += every) out.push(Math.pow(10, e)); return out; };

  /* numbers written into TeX: tn trims trailing zeros (0.30 -> 0.3) and writes large or tiny values as m\times10^{e};
     ts gives a signed term for sums (+0.3, -0.3); tc a leading coefficient (1 -> nothing, -1 -> minus sign) */
  const tn = (v, d) => { if (v == null || isNaN(v)) return '?'; if (!isFinite(v)) return v > 0 ? '\\infty' : '-\\infty'; const a = Math.abs(v); if (a === 0) return '0';
    if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a) + 1e-12), m = +(v / Math.pow(10, e)).toFixed(1); return (m === 1 ? '' : m === -1 ? '-' : m + '\\times') + '10^{' + e + '}'; }
    return String(+v.toFixed(d == null ? 2 : d)); };
  const ts = (v, d) => (v < 0 ? '-' : '+') + tn(Math.abs(v), d), tc = (v, d) => (Math.abs(v - 1) < 1e-12 ? '' : Math.abs(v + 1) < 1e-12 ? '-' : tn(v, d));

  /* The "Plotted" key: one row per curve, line, point or layer, with its swatch, its name and the formula it shows
     (markup with $..$, values filled in). Rows: { color, kind: line | dash | dot | area | ring | edge, bg?, name, fn }. */
  const swatch = (r) => { const c = col(r.color), k = r.kind || 'line', st = { display: 'inline-block', flex: 'none' };
    if (k === 'dot') Object.assign(st, { width: '9px', height: '9px', borderRadius: '50%', background: c, margin: '0 6px' });
    else if (k === 'ring') Object.assign(st, { width: '10px', height: '10px', borderRadius: '50%', border: '2px solid ' + c, background: r.bg || 'transparent', margin: '0 5px' });
    else if (k === 'none') Object.assign(st, { width: '21px', height: '3px' });
    else if (k === 'area') Object.assign(st, { width: '15px', height: '15px', borderRadius: '4px', background: r.bg || c, boxShadow: 'inset 0 0 0 1px var(--rule2)', margin: '0 3px' });
    else if (k === 'dash') Object.assign(st, { width: '21px', height: '3px', background: 'repeating-linear-gradient(90deg, ' + c + ' 0 5px, transparent 5px 8px)' });
    else Object.assign(st, { width: '21px', height: k === 'edge' ? '2px' : '3px', borderRadius: '2px', background: c });
    return h('span', { class: 'swb', 'aria-hidden': 'true' }, h('i', { class: 'sw', style: st })); };
  const drawKey = (el, rows, title) => { rows = (rows || []).filter((r) => r && (r.name || r.fn)); const sig = JSON.stringify([title, rows.map((r) => [r.color, r.kind, r.bg, r.name, r.fn])]);
    if (el._sig === sig) return el; el._sig = sig; el.hidden = !rows.length;
    el.replaceChildren(...(rows.length ? [h('p', { class: 'pk-h' }, title || 'Plotted'), h('ul', null, rows.map((r) => h('li', null, swatch(r), r.name ? h('span', { class: 'pk-nm' }, r.name) : null, r.fn ? h('span', { class: 'pk-fx' }, A.inline(r.fn)) : null)))] : []));
    return el; };
  const rowsOf = (o) => (o.keyTop || []).concat(o.series.filter((q) => q.name || q.fn)).map((q) => ({ color: q.color, kind: q.kind || (q.mode === 'points' ? 'dot' : q.dash ? 'dash' : 'line'), name: q.name, fn: q.fn }))
    .concat((o.hlines || []).concat(o.vlines || []).filter((l) => l.fn).map((l) => ({ color: l.color || 'muted', kind: 'dash', name: l.name || l.label, fn: l.fn })),
      (o.marks || []).filter((m) => m.fn).map((m) => ({ color: m.color || 'accent', kind: 'dot', name: m.name || m.label, fn: m.fn })), o.key || []);

  function chart(host, o0) {
    const W = o0.w || 640, H = o0.h || 300, M = { l: 58, r: 18, t: 14, b: 42 };
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img' }), tip = h('div', { class: 'tip', hidden: true }), legend = h('div', { class: 'legend' }), table = h('details', { class: 'datatable' });
    const clipId = A.id('clip'), defs = s('defs', null, s('clipPath', { id: clipId }, s('rect', { x: M.l - 1, y: M.t - 8, width: W - M.l - M.r + 9, height: H - M.t - M.b + 9 })));
    const head = h('p', { class: 'ptitle', hidden: true }), wrap = h('div', { class: 'chart' }, svg, tip); host.append(head, wrap, legend, table);
    let cur = null, sx, sy;
    const draw = (o) => { cur = o; svg.setAttribute('aria-label', o.title || 'Chart'); head.textContent = o.title || ''; head.hidden = !o.title;
      const all = o.series.flatMap((q) => q.pts), X = o.x || {}, Y = o.y || {};
      const ext = (i, ax) => { let lo = Infinity, hi = -Infinity; all.forEach((p) => { const v = p[i]; if (!isFinite(v) || (ax.log && v <= 0)) return; if (v < lo) lo = v; if (v > hi) hi = v; });
        (i === 1 ? (o.hlines || []).map((l) => l.y) : (o.vlines || []).map((l) => l.x)).forEach((v) => { if (ax.log && v <= 0) return; if (v < lo) lo = v; if (v > hi) hi = v; });
        if (!isFinite(lo)) { lo = ax.log ? 0.1 : 0; hi = 1; } if (lo === hi) { hi = lo + (ax.log ? lo : 1); }
        if (ax.min != null) lo = ax.min; if (ax.max != null) hi = ax.max;
        if (ax.log) { lo = Math.max(lo, ax.floor || 1e-16); if (ax.min == null) lo = Math.pow(10, Math.floor(Math.log10(lo) + 1e-9)); if (ax.max == null) hi = Math.pow(10, Math.ceil(Math.log10(hi) - 1e-9)); if (hi <= lo) hi = lo * 10; }
        else if (i === 1 && ax.min == null && ax.max == null) { const pad = (hi - lo) * 0.06; lo -= pad; hi += pad; }
        return [lo, hi]; };
      const dx = ext(0, X), dy = ext(1, Y), tr = (ax, d, a, b) => ax.log ? (v) => a + (Math.log10(Math.max(v, d[0] * 1e-3)) - Math.log10(d[0])) / (Math.log10(d[1]) - Math.log10(d[0])) * (b - a) : (v) => a + (v - d[0]) / (d[1] - d[0]) * (b - a);
      sx = tr(X, dx, M.l, W - M.r); sy = tr(Y, dy, H - M.b, M.t); svg.dataset.xlog = X.log ? '1' : ''; svg.dataset.ylog = Y.log ? '1' : '';
      const clampY = (v) => A.clamp(sy(v), M.t - 2, H - M.b + 2), farY = (v) => A.clamp(sy(v), -4000, 4000), kids = [defs], inside = [];
      (Y.log ? logTicks(dy[0], dy[1]) : niceTicks(dy[0], dy[1], 5)).forEach((v) => { const y = sy(v); kids.push(s('line', { class: 'gridl', x1: M.l, x2: W - M.r, y1: y, y2: y }), s('text', { x: M.l - 8, y: y + 4, 'text-anchor': 'end' }, (Y.fmt || fmt)(v))); });
      (X.log ? logTicks(dx[0], dx[1]) : niceTicks(dx[0], dx[1], 6)).forEach((v) => { const x = sx(v); kids.push(s('line', { class: 'axisl', x1: x, x2: x, y1: H - M.b, y2: H - M.b + 5 }), s('text', { x, y: H - M.b + 19, 'text-anchor': 'middle' }, (X.fmt || fmt)(v))); });
      kids.push(s('line', { class: 'axisl', x1: M.l, x2: W - M.r, y1: H - M.b, y2: H - M.b }));
      if (X.label) kids.push(s('text', { class: 'ttl', x: (M.l + W - M.r) / 2, y: H - 6, 'text-anchor': 'middle' }, X.label));
      if (Y.label) kids.push(s('text', { class: 'ttl', x: 14, y: (M.t + H - M.b) / 2, 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + (M.t + H - M.b) / 2 + ')' }, Y.label));
      (o.hlines || []).forEach((l) => { if (Y.log && l.y <= 0) return; const y = clampY(l.y); kids.push(s('line', { x1: M.l, x2: W - M.r, y1: y, y2: y, stroke: col(l.color || 'muted'), 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }), l.label ? s('text', { class: 'lbl', x: l.left ? M.l + 6 : W - M.r - 4, y: y - 5, 'text-anchor': l.left ? 'start' : 'end' }, l.label) : null); });
      (o.vlines || []).forEach((l) => { const x = sx(l.x); kids.push(s('line', { x1: x, x2: x, y1: M.t, y2: H - M.b, stroke: col(l.color || 'muted'), 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }), l.label ? s('text', { class: 'lbl', x: x + 5, y: M.t + 11 + (l.row || 0) * 15 }, l.label) : null); });
      o.series.forEach((q) => { const c = col(q.color), ok = q.pts.filter((p) => isFinite(p[0]) && isFinite(p[1]) && (!Y.log || p[1] > 0) && (!X.log || p[0] > 0));
        if (q.mode !== 'points' && ok.length) inside.push(s('path', { d: ok.map((p, i) => (i ? 'L' : 'M') + sx(p[0]).toFixed(1) + ' ' + farY(p[1]).toFixed(1)).join(''), fill: 'none', stroke: c, 'stroke-width': q.width || 2, 'stroke-linejoin': 'round', 'stroke-dasharray': q.dash ? '5 4' : null }));
        if (q.mode === 'points' || q.mode === 'both') ok.forEach((p) => inside.push(s('circle', { cx: sx(p[0]), cy: farY(p[1]), r: q.r || 4, fill: c, stroke: 'var(--paper)', 'stroke-width': 1.5 }))); });
      kids.push(s('g', { 'clip-path': 'url(#' + clipId + ')' }, inside));
      (o.marks || []).forEach((m) => kids.push(s('circle', { cx: sx(m.x), cy: clampY(m.y), r: 6.5, fill: col(m.color || 'accent'), stroke: 'var(--paper)', 'stroke-width': 2 }), m.label ? s('text', { class: 'lbl', x: sx(m.x) + 10, y: clampY(m.y) - 8 }, m.label) : null));
      const cross = s('line', { class: 'cross', y1: M.t, y2: H - M.b, visibility: 'hidden' }); kids.push(cross); svg.replaceChildren(...kids); svg._cross = cross;
      const named = o.series.filter((q) => q.name), rows = rowsOf(o);
      if (rows.some((r) => r.fn)) { legend.className = 'plotted'; drawKey(legend, rows, o.keyTitle); }
      else { legend.className = 'legend'; legend._sig = null; legend.hidden = false; legend.replaceChildren(...(named.length > 1 || o.legend ? named.map((q) => h('span', null, h('i', { style: { background: q.dash ? 'repeating-linear-gradient(90deg, ' + col(q.color) + ' 0 5px, transparent 5px 8px)' : col(q.color), height: q.mode === 'points' ? '8px' : '3px', width: q.mode === 'points' ? '8px' : '21px', borderRadius: q.mode === 'points' ? '50%' : '2px' } }), q.name)) : [])); }
      if (o.table !== false && named.length) { const base = named.reduce((a, b) => (b.pts.length > a.pts.length ? b : a)), n = base.pts.length, idx = n <= 12 ? base.pts.map((_, i) => i) : Array.from({ length: 12 }, (_, i) => Math.round(i * (n - 1) / 11));
        const near = (q, x) => q.pts.reduce((a, p) => (Math.abs(p[0] - x) < Math.abs(a[0] - x) ? p : a), q.pts[0] || [NaN, NaN]);
        table.replaceChildren(h('summary', null, 'Show the plotted values'), h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, h('th', null, X.label || 'x'), named.map((q) => h('th', null, q.name)))),
          h('tbody', null, idx.map((i) => { const x = base.pts[i][0]; return h('tr', null, h('td', { class: 'num' }, fmt(x)), named.map((q) => h('td', { class: 'num' }, q.pts.length ? fmt(near(q, x)[1]) : ''))); }))))); table.hidden = false; } else { table.replaceChildren(); table.hidden = true; } };
    const move = (ev) => { if (!cur || cur.hover === false) return; const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W; let best = null;
      cur.series.forEach((q) => q.pts.forEach((p) => { if (!isFinite(p[1])) return; const d = Math.abs(sx(p[0]) - px); if (!best || d < best.d) best = { d, x: p[0] }; }));
      if (!best || px < M.l - 10 || px > W - M.r + 10) return hide();
      const X = cur.x || {}, rows = cur.series.filter((q) => q.name && q.pts.length).map((q) => { const p = q.pts.reduce((a, b) => (Math.abs(b[0] - best.x) < Math.abs(a[0] - best.x) ? b : a)); return q.name + ': ' + ((cur.y || {}).fmt || fmt)(p[1]); });
      svg._cross.setAttribute('x1', sx(best.x)); svg._cross.setAttribute('x2', sx(best.x)); svg._cross.setAttribute('visibility', 'visible');
      tip.replaceChildren(h('b', null, (X.label ? X.label + ' ' : '') + (X.fmt || fmt)(best.x)), ...rows.map((t) => h('div', null, t))); tip.hidden = false;
      const left = sx(best.x) / W * r.width; tip.style.left = Math.min(left + 12, r.width - tip.offsetWidth - 4) + 'px'; tip.style.top = '8px'; };
    const hide = () => { tip.hidden = true; if (svg._cross) svg._cross.setAttribute('visibility', 'hidden'); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerleave', hide);
    draw(o0); return { set: draw, svg };
  }

  /* contour segments of a grid z[r][c] at one level (marching squares) */
  function contour(z, lv) { const out = [], ny = z.length, nx = z[0].length, t = (a, b) => (lv - a) / (b - a || 1e-12);
    for (let r = 0; r < ny - 1; r++) for (let c = 0; c < nx - 1; c++) { const a = z[r][c], b = z[r][c + 1], d = z[r + 1][c + 1], e = z[r + 1][c], k = (a > lv) | ((b > lv) << 1) | ((d > lv) << 2) | ((e > lv) << 3); if (k === 0 || k === 15) continue;
      const T = [c + t(a, b), r], R = [c + 1, r + t(b, d)], B = [c + t(e, d), r + 1], L = [c, r + t(a, e)], seg = (p, q) => out.push([p[0], p[1], q[0], q[1]]);
      switch (k) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break; case 3: case 12: seg(L, R); break; case 4: case 11: seg(R, B); break; case 6: case 9: seg(T, B); break; case 7: case 8: seg(L, B); break; case 5: seg(L, T); seg(R, B); break; case 10: seg(T, R); seg(L, B); break; } }
    return out; }

  function field(host, o0) {
    const W = o0.w || 640, H = o0.h || 400, svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', style: 'cursor:crosshair', 'data-field': '1' }), pk = h('div', { class: 'plotted', hidden: true }), head = h('p', { class: 'ptitle', hidden: true }); host.append(head, h('div', { class: 'chart' }, svg), pk);
    const gC = s('g'), gP = s('g'); svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: 'var(--field)', rx: 8 }), gC, gP); let cur = null, key = null;
    const X = (x) => (x - cur.xmin) / (cur.xmax - cur.xmin) * W, Y = (y) => H - (y - cur.ymin) / (cur.ymax - cur.ymin) * H;
    const draw = (o) => { cur = o; svg.setAttribute('aria-label', o.title || 'Contour map'); head.textContent = o.title || ''; head.hidden = !o.title;
      if (o.key !== key) { key = o.key; const nx = 72, ny = 54, z = []; for (let r = 0; r < ny; r++) { const row = []; for (let c = 0; c < nx; c++) row.push(o.f(o.xmin + c / (nx - 1) * (o.xmax - o.xmin), o.ymax - r / (ny - 1) * (o.ymax - o.ymin))); z.push(row); }
        gC.replaceChildren(...o.levels.map((lv, i) => s('path', { d: contour(z, lv).map((q) => 'M' + (q[0] / (nx - 1) * W).toFixed(1) + ' ' + (q[1] / (ny - 1) * H).toFixed(1) + 'L' + (q[2] / (nx - 1) * W).toFixed(1) + ' ' + (q[3] / (ny - 1) * H).toFixed(1)).join(''), fill: 'none', stroke: 'var(--axis)', 'stroke-width': 1, opacity: 0.55 + 0.45 * (1 - i / o.levels.length) }))); }
      const kids = []; (o.paths || []).forEach((p) => { const pts = p.pts.filter((q) => isFinite(q[0]) && isFinite(q[1])).map((q) => [A.clamp(X(q[0]), -20, W + 20), A.clamp(Y(q[1]), -20, H + 20)]);
        if (pts.length) kids.push(s('path', { d: pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(''), fill: 'none', stroke: col(p.color), 'stroke-width': 2, 'stroke-linejoin': 'round' }));
        if (p.dots !== false) pts.slice(0, 60).forEach((q) => kids.push(s('circle', { cx: q[0], cy: q[1], r: 3.2, fill: col(p.color) }))); });
      (o.marks || []).forEach((m) => kids.push(s('circle', { cx: X(m.x), cy: Y(m.y), r: 7, fill: col(m.color || 'ink'), stroke: 'var(--paper)', 'stroke-width': 2 }), m.label ? s('text', { class: 'lbl', x: A.clamp(X(m.x) + 11, 4, W - 70), y: A.clamp(Y(m.y) - 9, 12, H - 4) }, m.label) : null));
      gP.replaceChildren(...kids);
      drawKey(pk, (o.fn ? [{ color: 'var(--axis)', kind: 'edge', name: o.fnName || 'contour lines', fn: o.fn }] : []).concat((o.paths || []).filter((p) => p.fn).map((p) => ({ color: p.color, kind: 'line', name: p.name, fn: p.fn })),
        (o.marks || []).filter((m) => m.fn).map((m) => ({ color: m.color || 'ink', kind: 'dot', name: m.name || m.label, fn: m.fn })), o.key || []), o.keyTitle); };
    svg.addEventListener('pointerdown', (ev) => { if (!cur || !cur.onpick) return; const r = svg.getBoundingClientRect(); cur.onpick(cur.xmin + (ev.clientX - r.left) / r.width * (cur.xmax - cur.xmin), cur.ymax - (ev.clientY - r.top) / r.height * (cur.ymax - cur.ymin)); });
    draw(o0); return { set: draw, svg };
  }
  window.Plot = { chart, field, contour, fmt, col, key: drawKey, tn, ts, tc };
})();
