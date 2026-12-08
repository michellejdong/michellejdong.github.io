/* CS 686 Study Desk, pictures: a small SVG toolkit, the chart used by the interactive plots, and the figures drawn for the notes. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', D = window.Demos, h = D.h, P = window.Plot = {}, FIG = {};
  function el(tag, at, text) { var e = document.createElementNS(NS, tag), k; for (k in at) if (at[k] != null) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; }
  function svg(w, hh, label) { return el('svg', { viewBox: '0 0 ' + w + ' ' + hh, role: 'img', 'aria-label': label || 'Diagram' }); }
  function txt(s, x, y, str, cls, style) { var t = el('text', { x: x, y: y, class: cls || 'lbl mid', style: style }, str); s.append(t); return t; }
  function rect(s, x, y, w, hh, label, cls, sub) { var g = el('g', { class: 'node ' + (cls || '') }); g.append(el('rect', { x: x, y: y, width: w, height: hh, rx: 10 })); if (label != null) g.append(el('text', { x: x + w / 2, y: y + hh / 2 + (sub ? -4 : 5), class: 'lbl mid' }, label)); if (sub) g.append(el('text', { x: x + w / 2, y: y + hh / 2 + 14, class: 'sm mid' }, sub)); s.append(g); return g; }
  function oval(s, cx, cy, rx, ry, label, cls, sub) { var g = el('g', { class: 'node ' + (cls || '') }); g.append(el('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry })); if (label != null) g.append(el('text', { x: cx, y: cy + (sub ? -2 : 5), class: 'lbl mid' }, label)); if (sub) g.append(el('text', { x: cx, y: cy + 14, class: 'sm mid' }, sub)); s.append(g); return g; }
  function arrow(s, x1, y1, x2, y2, cls, label, dx, dy) { s.append(el('path', { class: 'arr ' + (cls || ''), d: 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 })); if (label) s.append(el('text', { x: (x1 + x2) / 2 + (dx || 0), y: (y1 + y2) / 2 + (dy == null ? -7 : dy), class: 'sm mid halo' }, label)); }
  function link(s, a, b, r, cls, label, dx, dy, plain) { // from the edge of one round node to the edge of another
    var vx = b[0] - a[0], vy = b[1] - a[1], d = Math.sqrt(vx * vx + vy * vy), ux = vx / d, uy = vy / d, x1 = a[0] + ux * r, y1 = a[1] + uy * r, x2 = b[0] - ux * (r + (plain ? 0 : 3)), y2 = b[1] - uy * (r + (plain ? 0 : 3));
    s.append(el('path', { class: (plain ? 'ln ' : 'arr ') + (cls || ''), d: 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) }));
    if (label) s.append(el('text', { x: (a[0] + b[0]) / 2 + (dx || 0), y: (a[1] + b[1]) / 2 + (dy == null ? -7 : dy), class: 'sm mid halo' }, label));
  }
  function fig(node, cap) { var c = h('figcaption'); c.innerHTML = cap; return h('figure', { class: 'figx', 'data-x': '1' }, node, c); } // captions written for this site
  function col(c) { return /^(#|rgb|var|color)/.test(c || '') ? c : 'var(--' + (c || 'accent') + ')'; }
  function legend(items) { return h('div', { class: 'legend', 'data-x': '1' }, items.map(function (it) { return h('span', null, h('i', { class: 'sw', style: 'background:' + col(it[0]) + (it[2] ? ';height:2px' : '') }), it[1]); })); }
  Object.assign(P, { el: el, svg: svg, txt: txt, rect: rect, oval: oval, arrow: arrow, link: link, fig: fig, col: col, legend: legend });

  function nice(lo, hi, n) { var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step, out = [], v; if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2; for (v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(10)); return out; }
  // axes plus a few ways to draw into them. o: { w, h, x:[lo,hi], y:[lo,hi], xl, yl, xt, yt, xf, yf, label }
  P.chart = function (o) {
    var W = o.w || 560, H = o.h || 300, m = { l: o.ml || 54, r: 16, t: 14, b: o.xl ? 46 : 28 }, s = svg(W, H, o.label || 'Chart'), x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1], g = el('g'), api = { svg: s };
    function X(v) { return m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r); }
    function Y(v) { return H - m.b - (Math.max(y0 - (y1 - y0) * 0.02, Math.min(y1 + (y1 - y0) * 0.04, v)) - y0) / (y1 - y0) * (H - m.t - m.b); }
    (o.yt || nice(y0, y1, 5)).forEach(function (v) { g.append(el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: 'grid' }), el('text', { x: m.l - 7, y: Y(v) + 4, class: 'sm end' }, o.yf ? o.yf(v) : String(v))); });
    (o.xt || nice(x0, x1, 6)).forEach(function (v) { g.append(el('line', { x1: X(v), x2: X(v), y1: H - m.b, y2: H - m.b + 5, class: 'tick' }), el('text', { x: X(v), y: H - m.b + 19, class: 'sm mid' }, o.xf ? o.xf(v) : String(v))); });
    g.append(el('path', { class: 'axis', d: 'M' + m.l + ' ' + m.t + 'V' + (H - m.b) + 'H' + (W - m.r) }));
    if (o.xl) g.append(el('text', { x: (m.l + W - m.r) / 2, y: H - 7, class: 'sm mid' }, o.xl));
    if (o.yl) g.append(el('text', { x: 14, y: (m.t + H - m.b) / 2, class: 'sm mid', transform: 'rotate(-90 14 ' + ((m.t + H - m.b) / 2) + ')' }, o.yl));
    s.append(g); api.X = X; api.Y = Y;
    api.line = function (pts, c, w, dash) { if (pts.length) s.append(el('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''), style: 'fill:none;stroke:' + col(c) + ';stroke-width:' + (w || 2.6) + ';stroke-linejoin:round;stroke-linecap:round' + (dash ? ';stroke-dasharray:' + dash : '') })); return api; };
    api.fn = function (f, c, w, dash, n) { var pts = [], i, x, y; n = n || 140; for (i = 0; i <= n; i++) { x = x0 + (x1 - x0) * i / n; y = f(x); if (isFinite(y)) pts.push([x, y]); } return api.line(pts, c, w, dash); };
    api.dots = function (pts, c, r, hollow) { pts.forEach(function (p) { s.append(el('circle', { cx: X(p[0]).toFixed(1), cy: Y(p[1]).toFixed(1), r: r || 4.5, style: hollow ? 'fill:var(--paper2);stroke:' + col(c) + ';stroke-width:2' : 'fill:' + col(c) + ';stroke:var(--paper2);stroke-width:1.5' })); }); return api; };
    api.area = function (pts, c, op) { if (pts.length) s.append(el('path', { d: 'M' + X(pts[0][0]).toFixed(1) + ' ' + Y(y0) + pts.map(function (p) { return 'L' + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('') + 'L' + X(pts[pts.length - 1][0]).toFixed(1) + ' ' + Y(y0) + 'Z', style: 'fill:' + col(c) + ';opacity:' + (op || 0.16) + ';stroke:none' })); return api; };
    api.bars = function (pts, bw, c) { pts.forEach(function (p) { var top = Y(p[1]), base = Y(Math.max(y0, 0)); s.append(el('rect', { x: (X(p[0] - bw / 2)).toFixed(1), y: Math.min(top, base).toFixed(1), width: Math.max(1, X(p[0] + bw / 2) - X(p[0] - bw / 2)).toFixed(1), height: Math.abs(base - top).toFixed(1), rx: 2, style: 'fill:' + col(p[2] || c) })); }); return api; };
    api.vline = function (x, c, dash, label) { s.append(el('line', { x1: X(x), x2: X(x), y1: m.t, y2: H - m.b, style: 'stroke:' + col(c || 'ink2') + ';stroke-width:1.6;stroke-dasharray:' + (dash || '5 4') })); if (label) s.append(el('text', { x: X(x) + 5, y: m.t + 11, class: 'sm halo', style: 'fill:' + col(c || 'ink2') + ';font-weight:700' }, label)); return api; };
    api.hline = function (y, c, dash, label) { s.append(el('line', { x1: m.l, x2: W - m.r, y1: Y(y), y2: Y(y), style: 'stroke:' + col(c || 'ink2') + ';stroke-width:1.6;stroke-dasharray:' + (dash || '5 4') })); if (label) s.append(el('text', { x: W - m.r - 4, y: Y(y) - 5, class: 'sm end halo', style: 'fill:' + col(c || 'ink2') + ';font-weight:700' }, label)); return api; };
    api.label = function (x, y, str, c, anchor) { s.append(el('text', { x: X(x), y: Y(y), class: 'sm halo ' + (anchor || ''), style: 'fill:' + col(c || 'ink') + ';font-weight:700' }, str)); return api; };
    return api;
  };

  /* ---------- figures drawn for the notes: P.figures(lecture, section) ---------- */
  function add(lid, sec, make) { (FIG[lid + '#' + sec] = FIG[lid + '#' + sec] || []).push(make); }
  P.figures = function (lid, sec) { return (FIG[lid + '#' + sec] || []).map(function (f) { try { return f(); } catch (e) { if (window.console) console.error(e); return null; } }).filter(Boolean); };
  P.count = function () { var n = 0, k; for (k in FIG) n += FIG[k].length; return n; };

  add('l3', 1, function () {
    var s = svg(620, 230, 'Explored nodes, the frontier and unexplored nodes'), st = [70, 115], ex = [[150, 70], [150, 160], [225, 115]], fr = [[315, 55], [340, 115], [315, 175]], un = [[440, 45], [470, 115], [440, 185]];
    s.append(el('ellipse', { cx: 190, cy: 115, rx: 165, ry: 100, class: 'box hi', style: 'opacity:.45;stroke-dasharray:6 5' }));
    txt(s, 150, 34, 'explored', 'sm mid'); txt(s, 330, 22, 'frontier', 'sm mid', 'font-weight:700;fill:var(--ink)'); txt(s, 470, 22, 'not yet explored', 'sm mid');
    ex.forEach(function (p) { link(s, st, p, 14, 'thin'); }); link(s, ex[0], fr[0], 12, 'thin'); link(s, ex[2], fr[1], 12, 'thin'); link(s, ex[1], fr[2], 12, 'thin'); link(s, ex[2], fr[0], 12, 'thin');
    fr.forEach(function (p, i) { link(s, p, un[i], 12, 'thin'); }); link(s, un[1], [560, 115], 14, 'thin');
    oval(s, st[0], st[1], 30, 18, 'start'); ex.forEach(function (p) { oval(s, p[0], p[1], 11, 11); }); fr.forEach(function (p) { oval(s, p[0], p[1], 12, 12, null, 'obs'); });
    un.forEach(function (p) { var o = oval(s, p[0], p[1], 11, 11); o.firstChild.setAttribute('style', 'stroke-dasharray:4 3'); }); oval(s, 572, 115, 28, 18, 'goal', 'on');
    return fig(s, 'Search keeps a <b>frontier</b> between what it has explored and what it has not. Each step takes one path off the frontier and puts that path’s one-arc extensions back. Which path it takes is the whole strategy.');
  });
  add('l3', 2, function () {
    var s = svg(640, 220, 'The worked example graph'), N = { S: [60, 130, 6], A: [200, 130, 5], B: [330, 50, 4], C: [460, 130, 3], G: [590, 130, 0] }, k;
    function pt(n) { return [N[n][0], N[n][1]]; }
    link(s, pt('S'), pt('A'), 24, 'hi', '1'); link(s, pt('A'), pt('B'), 24, 'hi', '2', -12); link(s, pt('B'), pt('C'), 24, 'hi', '1', 12); link(s, pt('A'), pt('C'), 24, '', '5', 0, 18); link(s, pt('C'), pt('G'), 24, 'hi', '3');
    for (k in N) { oval(s, N[k][0], N[k][1], 22, 22, k, k === 'G' ? 'on' : ''); txt(s, N[k][0], N[k][1] + 42, 'h = ' + N[k][2], 'sm mid'); }
    return fig(s, 'The graph of the worked example. Numbers on the arcs are costs and \\(h\\) is the heuristic. Greedy best-first goes from A straight to C, because \\(h(C) < h(B)\\), and pays 9. A* takes the highlighted path through B and pays 7.');
  });
  add('l4', 0, function () {
    var s = svg(620, 330, 'Constraint graph of the scheduling example'), N = { B: [310, 42], D: [120, 226], E: [500, 226], A: [310, 158], C: [310, 300] };
    function e(a, b, label, dx, dy) { link(s, N[a], N[b], 22, '', label, dx, dy, true); }
    e('A', 'B', 'A ≠ B', 30, 0); e('A', 'D', 'A = D', 0, -8); e('A', 'E', 'E < A', 0, -8); e('B', 'D', 'B ≠ D', -24, -4); e('B', 'E', 'E < B', 24, -4); e('D', 'E', 'E < D', 0, 16); e('C', 'D', 'C < D', -18, 12); e('C', 'E', 'E < C', 18, 12);
    s.append(el('path', { class: 'ln', d: 'M332 300 C 640 330, 640 60, 333 42' })); txt(s, 574, 150, 'B ≠ C', 'sm mid halo');
    Object.keys(N).forEach(function (k) { oval(s, N[k][0], N[k][1], 22, 22, k, 'w'); });
    txt(s, 310, 14, 'B ≠ 3', 'sm mid'); txt(s, 262, 318, 'C ≠ 2', 'sm end');
    return fig(s, 'The running example as a <b>constraint graph</b>: a node for each variable and a line for each constraint between two of them. The two constraints on a single variable, \\(B \\ne 3\\) and \\(C \\ne 2\\), simply shrink that variable’s domain before any search starts.');
  });
  add('l4', 2, function () {
    var f = function (x) { return 0.58 * Math.exp(-Math.pow((x - 2) / 0.75, 2)) + Math.exp(-Math.pow((x - 5.6) / 1.1, 2)) + 0.36 * Math.exp(-Math.pow((x - 9) / 0.85, 6)); };
    var c = P.chart({ w: 600, h: 250, x: [0, 10.5], y: [0, 1.2], xt: [], yt: [], xl: 'assignments, with neighbors side by side', yl: 'quality', label: 'A search landscape with a local maximum, a global maximum and a plateau' });
    c.area(Array.from({ length: 141 }, function (_, i) { var x = 10.5 * i / 140; return [x, f(x)]; }), 'w', 0.14).fn(f, 'w', 3);
    c.dots([[2, f(2)]], 'bad', 5).dots([[5.6, f(5.6)]], 'good', 6).label(2, 0.7, 'local maximum', 'ink', 'mid').label(5.6, 1.1, 'global maximum', 'ink', 'mid').label(9, 0.46, 'plateau', 'ink', 'mid');
    return fig(c.svg, 'Hill climbing only ever moves to a better neighbor, so where it stops depends on where it starts: on the small peak, or stuck on the flat stretch where no neighbor is better. Random restarts and random steps are the two ways out.');
  });
  add('l5', 2, function () {
    var s = svg(660, 190, 'Bottom-up proof, round by round');
    rect(s, 10, 14, 150, 162, null, 'dec'); txt(s, 85, 36, 'Knowledge base', 'sm mid', 'font-weight:700;fill:var(--ink)');
    ['a ← b ∧ c', 'b ← d', 'c ← e', 'd', 'e'].forEach(function (t, i) { txt(s, 85, 62 + 24 * i, t, 'lbl mid'); });
    rect(s, 210, 70, 100, 50, '{ d, e }', '', 'the facts'); rect(s, 368, 70, 124, 50, '{ b, c, d, e }', '', 'round 2'); rect(s, 548, 70, 104, 50, '{ a, b, c, d, e }', 'obs', 'nothing new');
    s.lastChild.querySelector('.lbl').setAttribute('style', 'font-size:12px');
    arrow(s, 162, 95, 207, 95); arrow(s, 312, 95, 365, 95, 'hi', 'b ← d, c ← e', 0, -12); arrow(s, 494, 95, 545, 95, 'hi', 'a ← b ∧ c', 0, -12);
    return fig(s, 'Bottom-up proof on five clauses. Each round adds the head of every rule whose whole body is already in the set, and it stops when a round adds nothing. For definite clauses, what is in the set at the end is exactly what the knowledge base entails.');
  });
  add('l6', 3, function () {
    var s = svg(660, 210, 'Forward planning and regression planning');
    txt(s, 12, 24, 'Forward planning: a node is a state', 'sm', 'font-weight:700;fill:var(--ink)'); rect(s, 12, 36, 150, 46, 'start state', 'w'); rect(s, 250, 36, 150, 46, 'next state'); rect(s, 488, 36, 160, 46, 'goal holds here', 'obs');
    arrow(s, 164, 59, 247, 59, 'hi', 'action 1'); arrow(s, 402, 59, 485, 59, 'hi', 'action 2');
    txt(s, 12, 124, 'Regression planning: a node is a subgoal', 'sm', 'font-weight:700;fill:var(--ink)'); rect(s, 12, 136, 160, 46, 'true at the start', 'obs'); rect(s, 250, 136, 150, 46, 'subgoal'); rect(s, 488, 136, 160, 46, 'the goal', 'w');
    arrow(s, 485, 159, 403, 159, 'hi', 'what action 2 needs'); arrow(s, 247, 159, 175, 159, 'hi', 'what action 1 needs');
    txt(s, 330, 204, 'the plan itself still runs left to right', 'sm mid');
    return fig(s, 'Two searches for the same plan. Forward planning starts from the state the world is in and applies actions. Regression planning starts from the goal and asks what would have had to be true just before the last action. The second can ignore everything the goal does not mention.');
  });
  add('l7a', 3, function () {
    var s = svg(660, 320, 'Decision tree for the discussion-board data');
    function q(x, y, t) { return rect(s, x - 52, y - 19, 104, 38, t, 'dec'); }
    function leaf(x, y, t, n, yes) { return rect(s, x - 52, y - 21, 104, 42, t, yes ? 'w' : '', n); }
    arrow(s, 262, 55, 158, 99, '', 'long', -12); arrow(s, 338, 55, 432, 99, '', 'short', 14); arrow(s, 404, 135, 330, 179, '', 'new', -14); arrow(s, 474, 135, 528, 179, '', 'follow-up', 28); arrow(s, 494, 215, 444, 259, '', 'known', -18); arrow(s, 548, 215, 590, 259, '', 'unknown', 26);
    q(300, 36, 'length?'); leaf(150, 120, 'skips', '7 of 7'); q(440, 116, 'thread?'); leaf(320, 200, 'reads', '7 of 7', true); q(530, 196, 'author?'); leaf(436, 280, 'reads', '2 of 2', true); leaf(596, 280, 'skips', '2 of 2');
    return fig(s, 'The tree that information gain builds from the eighteen labeled examples of the discussion-board data. Length is tested first because it removes the most uncertainty: every long article was skipped. Each leaf shows how many of its examples have the predicted label.');
  });
  add('l7a', 4, function () {
    var tr = function (x) { return 0.44 * Math.exp(-0.42 * x) + 0.03; }, te = function (x) { return tr(x) + 0.05 + 0.0105 * Math.pow(x, 1.7); }, best = 0, bx = 0, x;
    for (x = 0; x <= 10; x += 0.05) if (!best || te(x) < best) { best = te(x); bx = x; }
    var c = P.chart({ w: 600, h: 260, x: [0, 10], y: [0, 0.62], xt: [], yt: [], xl: 'model complexity, for example the size of the tree', yl: 'error', label: 'Training error falls while error on new examples falls and then rises' });
    c.vline(bx, 'ink2', '5 4', 'stop here').fn(tr, 'accent', 3).fn(te, 'gold', 3).label(8.2, tr(8.2) + 0.04, 'on the training set', 'accent', 'mid').label(8.0, te(8.0) + 0.05, 'on new examples', 'ink', 'mid');
    return fig(c.svg, 'A schematic of <b>overfitting</b>. Error on the training set keeps falling as the model grows, because a big enough tree can memorize anything. Error on new examples falls, then rises. Held-out validation data is how you find the turning point.');
  });
  add('l8a', 4, function () {
    var s = svg(660, 190, 'Chain, common cause and common effect');
    function trio(x, title, dir, note1, note2) {
      var a = [x + 30, 70], z = [x + 100, 70], b = [x + 170, 70];
      txt(s, x + 100, 24, title, 'sm mid', 'font-weight:700;fill:var(--ink)');
      if (dir[0] > 0) link(s, a, z, 20); else link(s, z, a, 20); if (dir[1] > 0) link(s, z, b, 20); else link(s, b, z, 20);
      oval(s, a[0], a[1], 19, 19, 'X'); oval(s, z[0], z[1], 19, 19, 'Z', 'obs'); oval(s, b[0], b[1], 19, 19, 'Y');
      txt(s, x + 100, 126, note1, 'sm mid'); txt(s, x + 100, 144, note2, 'sm mid');
    }
    trio(10, 'Chain', [1, 1], 'Observing Z', 'blocks the path'); trio(230, 'Common cause', [-1, 1], 'Observing Z', 'blocks the path'); trio(450, 'Common effect', [1, -1], 'Observing Z', 'opens the path');
    return fig(s, 'The three ways two variables can be joined through a third. In the first two, X and Y are dependent until Z is observed. In the third they are independent until Z, or one of its descendants, is observed: learning the effect makes its causes compete to explain it.');
  });
  add('l9a', 2, function () {
    var c = P.chart({ w: 600, h: 270, x: [0, 1], y: [0, 2.6], xl: 'θ, the unknown probability of success', yl: 'density', label: 'Three Beta densities' });
    c.fn(function () { return 1; }, 'ink2', 2.4, '6 5').fn(function (x) { return 6 * x * (1 - x); }, 'accent', 3).fn(function (x) { return 105 * Math.pow(x, 4) * Math.pow(1 - x, 2); }, 'gold', 3);
    return fig(h('div', null, c.svg, legend([['ink2', 'Beta(1, 1)', 1], ['accent', 'Beta(2, 2)'], ['gold', 'Beta(5, 3)']])), 'Beta densities over \\(\\theta\\). The flat \\(\\mathrm{Beta}(1,1)\\) says nothing is known. Each success adds one to the first number and each failure adds one to the second, so three more successes and one more failure turn \\(\\mathrm{Beta}(2,2)\\) into \\(\\mathrm{Beta}(5,3)\\): the curve moves toward the observed frequency and narrows.');
  });
  add('l9b', 2, function () {
    var f = function (x) { return 1 / (1 + Math.exp(-x)); }, c = P.chart({ w: 600, h: 260, x: [-6, 6], y: [0, 1], xl: 'x, the weighted sum of the inputs', label: 'The sigmoid and its slope' });
    c.fn(f, 'accent', 3).fn(function (x) { return f(x) * (1 - f(x)); }, 'gold', 3).dots([[0, 0.5]], 'accent').dots([[0, 0.25]], 'gold');
    return fig(h('div', null, c.svg, legend([['accent', 'f(x) = 1 / (1 + e^(−x))'], ['gold', 'its slope, f(x)(1 − f(x))']])), 'The sigmoid squashes any real number into the interval from 0 to 1, so its output can be read as a probability. Its slope, \\(f(x)\\,(1 - f(x))\\), peaks at \\(\\tfrac14\\) when \\(x = 0\\) and nearly vanishes far from it, which is why a saturated unit learns slowly.');
  });
  add('l9c', 3, function () {
    var s = svg(640, 200, 'The two steps of expectation-maximization');
    rect(s, 40, 62, 220, 76, 'E step', 'w', 'how probable is each hidden value?'); rect(s, 380, 62, 220, 76, 'M step', 'dec', 'refit the parameters');
    s.append(el('path', { class: 'arr hi', d: 'M200 60 C 260 8, 380 8, 440 58' })); txt(s, 320, 16, 'expected counts', 'sm mid');
    s.append(el('path', { class: 'arr hi', d: 'M440 140 C 380 192, 260 192, 200 142' })); txt(s, 320, 194, 'new parameters', 'sm mid');
    return fig(s, 'Expectation-maximization alternates two steps. With the parameters fixed, the E step computes how probable each hidden value is for each example. With those probabilities used as fractional counts, the M step refits the parameters. The likelihood of the observed data never goes down, so the loop converges, though possibly to a local maximum.');
  });
  add('l10b', 3, function () {
    var s = svg(660, 290, 'One Bellman backup'), a1 = [200, 140], a2 = [460, 140], top = [330, 40], leaves = [[110, 240], [270, 240], [390, 240], [550, 240]];
    arrow(s, 312, 56, 222, 120); arrow(s, 348, 56, 438, 120); [[a1, leaves[0], 'P = 0.8', -30], [a1, leaves[1], 'P = 0.2', 30], [a2, leaves[2], 'P = 0.5', -30], [a2, leaves[3], 'P = 0.5', 30]].forEach(function (e) { arrow(s, e[0][0] + (e[3] < 0 ? -14 : 14), e[0][1] + 20, e[1][0] + (e[3] < 0 ? 12 : -12), e[1][1] - 22, 'thin', e[2], e[3], 0); });
    oval(s, top[0], top[1], 34, 20, 's', 'w'); rect(s, a1[0] - 46, a1[1] - 19, 92, 38, 'action a₁', 'dec'); rect(s, a2[0] - 46, a2[1] - 19, 92, 38, 'action a₂', 'dec');
    leaves.forEach(function (p) { oval(s, p[0], p[1], 46, 21, 'r + γ V(s′)'); });
    txt(s, 16, 96, 'take the best', 'sm'); txt(s, 16, 112, 'action', 'sm'); txt(s, 16, 196, 'average over', 'sm'); txt(s, 16, 212, 'next states', 'sm');
    return fig(s, 'One <b>Bellman backup</b>. The value of a state comes from looking one step ahead: for each action, average \\(r + \\gamma V(s\')\\) over where it might lead, then keep the best action. Value iteration does this for every state, again and again, until the values stop changing.');
  });
  add('l10c', 0, function () {
    var s = svg(620, 190, 'The reinforcement learning loop');
    rect(s, 40, 60, 170, 70, 'Agent', 'w', 'chooses actions'); rect(s, 410, 60, 170, 70, 'Environment', '', 'P and R are unknown');
    s.append(el('path', { class: 'arr hi', d: 'M210 78 C 280 30, 340 30, 408 76' })); txt(s, 310, 30, 'action a', 'sm mid');
    s.append(el('path', { class: 'arr hi', d: 'M410 114 C 340 164, 280 164, 212 116' })); txt(s, 310, 172, 'next state s′ and reward r', 'sm mid');
    return fig(s, 'Reinforcement learning. The agent is not told the transition probabilities or the reward function. It sees only what happens when it acts, one experience \\((s, a, r, s\')\\) at a time, and has to learn from that what to do.');
  });
  add('l10c', 1, function () {
    var s = svg(640, 150, 'A temporal-difference update on a number line'), X = function (v) { return 60 + (v - 1.5) / 3.6 * 520; };
    s.append(el('path', { class: 'ln', d: 'M40 86H600' })); [2, 3, 4, 5].forEach(function (v) { s.append(el('path', { class: 'ln', d: 'M' + X(v) + ' 80V92' })); txt(s, X(v), 110, String(v), 'sm mid'); });
    s.append(el('path', { class: 'arr hi', d: 'M' + X(2) + ' 62 C ' + X(2.4) + ' 34, ' + X(2.9) + ' 34, ' + (X(3.3) - 3) + ' 60' }));
    oval(s, X(2), 86, 9, 9, null, ''); oval(s, X(3.3), 86, 9, 9, null, 'on'); oval(s, X(4.6), 86, 9, 9, null, 'obs');
    txt(s, X(2), 138, 'old estimate 2', 'sm mid'); txt(s, X(3.3), 138, 'new estimate 3.3', 'sm mid', 'font-weight:700;fill:var(--ink)'); txt(s, X(4.6), 138, 'new sample 4.6', 'sm mid'); txt(s, X(2.65), 26, 'α = 0.5: move halfway', 'sm mid');
    return fig(s, 'One temporal-difference update. The old estimate is 2 and the new sample is \\(r + \\gamma \\max_{a\'} Q[s\', a\'] = 1 + 0.9 \\times 4 = 4.6\\). With learning rate \\(\\alpha = 0.5\\) the estimate moves halfway toward the sample: \\(2 + 0.5 \\times 2.6 = 3.3\\).');
  });
})();
