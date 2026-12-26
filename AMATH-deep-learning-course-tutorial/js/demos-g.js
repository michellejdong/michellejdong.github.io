/* Figures for Part VIII (units 27 to 29), in the format of js/demos-a.js. Numerics are in window.Num8 (js/num8.js). */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, T = String.raw, tn = P.tn;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fmt = (v) => (isFinite(v) ? P.fmt(v) : '\u2013'), N8 = window.Num8;

  /* ---------- 27. Shattering points with one parameter ---------- */
  D.add('shatter', {
    title: 'Shattering points with one parameter',
    caption: 'The points $x_i=10^{-i}$, $i=1,\\dots,n$, drawn at $u=-\\log_{10}x_i=i$, with labels you choose. A class of classifiers either realizes the labels, and the plot shows a member of the class that does, or it cannot. The sine unit $\\mathrm{sign}\\,\\sin(\\theta x)$ always can, with $\\theta=\\pi\\bigl(1+\\sum_ic_i10^i\\bigr)$ and $c_i=\\frac{1-y_i}2$; the other classes are semialgebraic and run out of sign changes.',
    missions: [
      { id: 'alt', text: 'With the sine unit, realize alternating labels $+,-,+,\\dots$ on 7 points.' },
      { id: 'relu', text: 'Find a labeling of 4 points that two ReLU units cannot realize.' },
      { id: 'cubic', text: 'Find a labeling of 5 points that no cubic polynomial realizes.' }],
    build(api) {
      const st = { cls: 'sine', n: 5, y: [1, -1, 1, 1, -1, 1, -1] }, c1 = h('div');
      const CAP = { sine: 'any labeling', neuron: '1 sign change', interval: 'one run of +', relu2: '2 sign changes', cubic: '3 sign changes' };
      const FX = { sine: T`$\sin(\theta x)$, $\theta=\pi(1+\sum_ic_i10^i)$`, neuron: T`$wx+b$: one threshold`, interval: T`$\pm1$: $+1$ on one interval`, relu2: T`$c\,\bigl(\mathrm{ReLU}(u-m)+\mathrm{ReLU}(m-u)-h\bigr)$: a V with one kink`, cubic: T`$\prod_j(z_j-u)$, a root between each pair of points whose labels differ` };
      const stats = U.stats([['ch', 'Sign changes in the labels'], ['cap', 'The class allows'], ['ok', 'Realized?'], ['th', 'θ, for the sine unit']]); let ch;
      const boxes = M.range(7, (i) => U.check('shatter', { id: 'y' + (i + 1), label: 'point ' + (i + 1) + ' labeled +', value: st.y[i] > 0 }, (v) => { st.y[i] = v ? 1 : -1; draw(); }));
      const sync = () => boxes.forEach((b, i) => { b.set(st.y[i] > 0); b.hidden = i >= st.n; });
      const draw = () => { const n = st.n, y = st.y.slice(0, n), C = N8.CLASSES[st.cls], ok = C.ok(y), us = lin(0.5, n + 0.5, st.cls === 'sine' ? 4001 : 601);
        const ser = [];
        if (ok) { const g = N8.member(st.cls, y), gv = us.map(g), nm = Math.max(1e-12, ...gv.map(Math.abs)), at = M.range(n, (i) => g(i + 1) / nm);
          ser.push({ name: 'a member of the class', color: 1, width: st.cls === 'sine' ? 1 : 2.4, pts: us.map((u, i) => [u, gv[i] / nm]), fn: FX[st.cls] + ', scaled to a largest value of 1' },
            { name: 'its value at the points', color: 1, mode: 'points', r: 4.5, pts: at.map((v, i) => [i + 1, v]), fn: 'positive where the label is +, negative where it is −' }); }
        ser.push({ name: 'labeled +', color: 2, mode: 'points', r: 7, pts: M.range(n, (i) => i).filter((i) => y[i] > 0).map((i) => [i + 1, 1.22]), fn: T`$y_i=+1$` },
          { name: 'labeled −', color: 3, mode: 'points', r: 7, pts: M.range(n, (i) => i).filter((i) => y[i] < 0).map((i) => [i + 1, -1.22]), fn: T`$y_i=-1$` });
        const o = { title: ok ? 'The ' + C.name + ' realizes these labels' : 'No ' + C.name + ' realizes these labels', x: { label: 'u = -log10 x: the point x_i sits at u = i', min: 0.5, max: n + 0.5 }, y: { label: 'value', min: -1.4, max: 1.4 }, series: ser, hlines: [{ y: 0, color: 'muted' }], hover: false };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        const chg = N8.changes(y), alt = y.every((v, i) => i === 0 || v !== y[i - 1]);
        stats.set({ ch: String(chg), cap: CAP[st.cls], ok: ok ? 'yes' : 'no', th: st.cls === 'sine' ? P.fmt(N8.theta(y)) : '\u2013' });
        api.check('alt', st.cls === 'sine' && n === 7 && alt); api.check('relu', st.cls === 'relu2' && n === 4 && !ok); api.check('cubic', st.cls === 'cubic' && n === 5 && !ok); };
      api.el.append(U.groups(U.select('shatter', { id: 'cls', label: 'Class of classifiers', value: st.cls, options: [['sine', 'sine unit, 1 parameter'], ['neuron', 'single neuron, 2 parameters'], ['interval', 'an interval, 2 parameters'], ['relu2', 'two ReLU units, 7 parameters'], ['cubic', 'cubic polynomial, 4 parameters']] }, (v) => { st.cls = v; draw(); }),
        U.slider('shatter', { id: 'n', sym: 'n', label: 'points', min: 2, max: 7, step: 1, int: true, value: st.n }, (v) => { st.n = v; sync(); draw(); }), boxes,
        U.button('Flip all labels', () => { st.y = st.y.map((v) => -v); sync(); draw(); }),
        U.button('Next labeling', () => { const n = st.n; let m = st.y.slice(0, n).reduce((t, v, i) => t + (v > 0 ? 1 << i : 0), 0); m = (m + 1) % (1 << n); for (let i = 0; i < n; i++) st.y[i] = (m >> i) & 1 ? 1 : -1; sync(); draw(); })), c1, stats);
      sync(); draw(); } });

  /* ---------- 28. Build a sorting network ---------- */
  const bubble = (n) => { const c = []; for (let p = n - 1; p > 0; p--) for (let i = 0; i < p; i++) c.push([i, i + 1]); return c; };
  const oddEven = (n) => { const c = []; for (let r = 0; r < n; r++) for (let i = r % 2; i + 1 < n; i += 2) c.push([i, i + 1]); return c; };
  D.add('sortnet', {
    title: 'Build a sorting network',
    caption: 'Wires run from left to right, wire 1 at the top. A comparator on wires $i<j$ puts $\\min(a_i,a_j)$ on wire $i$ and $\\max(a_i,a_j)$ on wire $j$; as a ReLU network it is $a_i-\\mathrm{ReLU}(a_i-a_j)$ and $a_j+\\mathrm{ReLU}(a_i-a_j)$. Comparators that touch different wires act in the same round, so the depth is the number of rounds. By the 0-1 principle the network sorts every input if and only if it sorts all $2^n$ inputs of zeros and ones, which are checked as you build.',
    missions: [
      { id: 'four', text: 'Sort 4 numbers with at most 5 comparators.' },
      { id: 'shallow', text: 'Sort 4 numbers in depth 3.' },
      { id: 'five', text: 'Sort 5 numbers with at most 9 comparators.' }],
    build(api) {
      const st = { n: 4, comps: bubble(4), pair: '0-1', seed: 1 }, c1 = h('div');
      const stats = U.stats([['c', 'Comparators'], ['d', 'Depth'], ['s', '0-1 inputs sorted'], ['u', 'ReLU units'], ['f', 'First unsorted 0-1 input']]); let ch;
      const pairs = (n) => { const o = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i + '-' + j, 'wires ' + (i + 1) + ' and ' + (j + 1)]); return o; };
      const pairEl = U.select('sortnet', { id: 'pair', label: 'Next comparator', value: st.pair, options: pairs(6) }, (v) => { st.pair = v; draw(); });
      const setPairs = () => { const s = pairEl.querySelector('select'); s.replaceChildren(...pairs(st.n).map((p) => h('option', { value: p[0] }, p[1]))); if (!pairs(st.n).some((p) => p[0] === st.pair)) st.pair = '0-1'; s.value = st.pair; };
      const draw = () => { const n = st.n, L = N8.layout(st.comps, n), Ch = N8.check01(st.comps, n), sorts = Ch.ok === Ch.total, X1 = L.depth + 1, top = (w) => n - w;
        const [pi, pj] = st.pair.split('-').map(Number), last = new Array(n).fill(-1); st.comps.forEach(([i, j], q) => { last[i] = last[j] = Math.max(last[i], L.lay[q]); });
        const px = Math.max(last[pi], last[pj]) + 2, r = M.rng(st.seed), inp = M.range(n, () => Math.round(1 + 98 * r())), outp = N8.run(st.comps, inp);
        const ser = M.range(n, (w) => ({ color: 'muted', width: 1.6, pts: [[0, top(w)], [Math.max(X1, px), top(w)]] }));
        Object.assign(ser[0], { name: 'wires', fn: 'one value per wire, carried by two ReLU units per round' });
        st.comps.forEach(([i, j], q) => ser.push({ color: 1, width: 3, mode: 'both', r: 4.5, pts: [[L.lay[q] + 1, top(i)], [L.lay[q] + 1, top(j)]] }));
        if (st.comps.length) Object.assign(ser[n], { name: 'comparators', fn: T`$(a_i,a_j)\mapsto(\min,\max)$, placed in the earliest round its wires allow` });
        ser.push({ name: 'next comparator', color: 'accent', width: 2.2, dash: true, mode: 'both', r: 3.5, pts: [[px, top(pi)], [px, top(pj)]], fn: T`wires ${pi + 1} and ${pj + 1}, where "Add comparator" would put it` });
        const marks = inp.map((v, w) => ({ x: -0.15, y: top(w), color: 2, label: String(v) })).concat(outp.map((v, w) => ({ x: Math.max(X1, px) + 0.15, y: top(w), color: sorts ? 3 : 2, label: String(v) })));
        Object.assign(marks[0], { name: 'input', fn: 'a random input, on the left' }); Object.assign(marks[n], { name: 'output', fn: sorts ? 'its output, sorted from top to bottom' : 'its output, on the right' });
        const o = { title: n + ' wires, ' + st.comps.length + ' comparators, depth ' + L.depth, x: { label: 'round', min: -0.9, max: Math.max(X1, px) + 1.2 }, y: { label: 'wire (1 at the top)', min: 0.4, max: n + 0.6, fmt: (v) => (Number.isInteger(v) && v >= 1 && v <= n ? String(n + 1 - v) : '') }, series: ser, marks, hover: false };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        const f = Ch.fail ? Ch.fail.x.join('') + ' → ' + Ch.fail.y.join('') : 'none';
        stats.set({ c: String(st.comps.length), d: String(L.depth), s: Ch.ok + ' of ' + Ch.total, u: String(L.depth * 2 * n + st.comps.length), f });
        api.check('four', n === 4 && sorts && st.comps.length <= 5); api.check('shallow', n === 4 && sorts && L.depth <= 3); api.check('five', n === 5 && sorts && st.comps.length <= 9); };
      api.el.append(U.groups(U.slider('sortnet', { id: 'n', sym: 'n', label: 'wires', min: 3, max: 6, step: 1, int: true, value: st.n }, (v) => { st.n = v; st.comps = bubble(v); setPairs(); draw(); }), pairEl,
        U.button('Add comparator', () => { const [i, j] = st.pair.split('-').map(Number); if (j < st.n) st.comps.push([i, j]); draw(); }),
        U.button('Undo', () => { st.comps.pop(); draw(); }), U.button('Clear', () => { st.comps = []; draw(); }),
        U.button('Load odd-even transposition sort', () => { st.comps = oddEven(st.n); draw(); }), U.button('New input', () => { st.seed += 1; draw(); })), c1, stats);
      setPairs(); draw(); } });

  /* ---------- 29. A square root against a Brownian path ---------- */
  D.add('roughpath', {
    title: 'A square root against a Brownian path',
    caption: 'Two targets on $[0,1]$ that are Hölder continuous of every order below $\\frac12$ and of none above: $\\sqrt x$, and a Brownian path sampled at $2^{14}$ points. Each is interpolated linearly on $n$ pieces: equal pieces, graded pieces with knots $(i/n)^p$, or adaptive pieces, made by repeatedly splitting the piece with the largest error where that error occurs. The second plot gives the largest error against $n$ for the three rules.',
    missions: [
      { id: 'sqrt', text: 'Approximate $\\sqrt x$ to within 0.001 with at most 32 pieces.' },
      { id: 'rate', text: 'On $\\sqrt x$, find a grading $p$ whose error falls like $n^{-1.8}$ or faster.' },
      { id: 'path', text: 'On the Brownian path, use adaptive pieces with at least 128 pieces, and compare their error with that of equal pieces.' }],
    build(api) {
      const st = { f: 'sqrt', rule: 'graded', p: 2, n: 16, seed: 1 }, c1 = h('div'), c2 = h('div'), NS = [4, 8, 16, 32, 64, 128, 256], cache = {}, paths = {};
      const stats = U.stats([['e', 'Largest error'], ['eq', 'With equal pieces'], ['g', 'Gain over equal pieces'], ['sl', 'Measured slope, log-log']]); let ch1, ch2;
      const path = () => paths[st.seed] || (paths[st.seed] = N8.brown(st.seed, 14));
      /* knots for a rule: values in [0, 1] for the square root, grid indices for the path */
      const knots = (f, rule, n) => { if (f === 'sqrt') return rule === 'adaptive' ? N8.greedyPow(0.5, n) : N8.graded(n, rule === 'graded' ? st.p : 1);
        const B = path(), N = B.length - 1; return rule === 'adaptive' ? N8.gridGreedy(B, n) : N8.gridGraded(N, n, rule === 'graded' ? st.p : 1); };
      const err = (f, kn) => (f === 'sqrt' ? N8.powErr(0.5, kn) : N8.gridErr(path(), kn));
      const curve = (f, rule) => { const key = [f, rule, rule === 'graded' ? st.p : 0, f === 'bm' ? st.seed : 0].join(':'); return cache[key] || (cache[key] = NS.map((n) => err(f, knots(f, rule, n)))); };
      const draw = () => { const f = st.f, n = st.n, kn = knots(f, st.rule, n), e = err(f, kn), eq = err(f, knots(f, 'uniform', n)), B = f === 'bm' ? path() : null, N = B ? B.length - 1 : 0;
        pS.hidden = st.rule !== 'graded'; nb.hidden = f !== 'bm';
        const tgt = f === 'sqrt' ? lin(0, 1, 801).map((x) => [x, Math.sqrt(x)]) : M.range(2049, (i) => [i / 2048, B[i * 8]]), kx = f === 'sqrt' ? kn : kn.map((i) => i / N), ky = f === 'sqrt' ? kn.map(Math.sqrt) : kn.map((i) => B[i]);
        const lo = f === 'sqrt' ? 0 : Math.min(...tgt.map((q) => q[1])) - 0.1, hi = f === 'sqrt' ? 1.05 : Math.max(...tgt.map((q) => q[1])) + 0.1, RN = { uniform: 'equal pieces', graded: 'graded pieces', adaptive: 'adaptive pieces' };
        const o1 = { title: (f === 'sqrt' ? 'The square root' : 'A Brownian path') + ' and its interpolant, n = ' + n, x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: lo, max: hi },
          series: [{ name: 'target', color: 'ink', width: 1.2, pts: tgt, fn: f === 'sqrt' ? T`$\sqrt x$` : T`a Brownian path $B$ on $2^{14}$ steps, drawn at every eighth` },
            { name: 'interpolant', color: 1, width: 2.2, mode: n <= 64 ? 'both' : null, r: 3, pts: kx.map((x, i) => [x, ky[i]]), fn: T`linear between ${n + 1} knots, ${RN[st.rule]}${st.rule === 'graded' ? T` $(i/n)^{${tn(st.p)}}$` : ''}` }] };
        const cu = curve(f, 'uniform'), cg = curve(f, 'graded'), ca = curve(f, 'adaptive');
        const o2 = { title: 'Largest error against the number of pieces', x: { label: 'pieces n (log scale)', log: true, min: 4, max: 256 }, y: { label: 'largest error (log scale)', log: true, min: 1e-6, max: 1 },
          series: [{ name: 'equal pieces', color: 2, width: 2.2, mode: 'both', r: 3, pts: NS.map((m, i) => [m, cu[i]]), fn: T`knots $i/n$` },
            { name: 'graded pieces', color: 1, width: 2.2, mode: 'both', r: 3, pts: NS.map((m, i) => [m, cg[i]]), fn: T`knots $(i/n)^{${tn(st.p)}}$` },
            { name: 'adaptive pieces', color: 3, width: 2.2, mode: 'both', r: 3, pts: NS.map((m, i) => [m, ca[i]]), fn: 'split the worst piece at its worst point, n - 1 times' },
            { name: 'slope -1/2', color: 'muted', width: 1.3, dash: true, pts: [[4, 0.5], [256, 0.0625]], fn: T`$n^{-1/2}$` }, { name: 'slope -2', color: 'muted', width: 1.3, dash: true, pts: [[4, 0.02], [256, 0.02 / 4096]], fn: T`$n^{-2}$` }],
          marks: [{ x: n, y: e, color: 'accent', fn: T`your rule at $n=${n}$` }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        const sl = N8.slope(NS.slice(2), curve(f, st.rule).slice(2));
        stats.set({ e: fmt(e), eq: fmt(eq), g: (eq / e).toFixed(1) + '\u00d7', sl: sl.toFixed(2).replace('-', '\u2212') });
        api.check('sqrt', f === 'sqrt' && n <= 32 && e <= 0.001); api.check('rate', f === 'sqrt' && st.rule === 'graded' && sl <= -1.8); api.check('path', f === 'bm' && st.rule === 'adaptive' && n >= 128); };
      const pS = U.slider('roughpath', { id: 'p', sym: 'p', label: 'grading', min: 1, max: 8, step: 0.5, value: st.p }, (v) => { st.p = v; draw(); }), nb = U.button('New path', () => { st.seed += 1; draw(); });
      api.el.append(U.groups(U.select('roughpath', { id: 'f', label: 'Target', value: st.f, options: [['sqrt', 'square root'], ['bm', 'Brownian path']] }, (v) => { st.f = v; draw(); }),
        U.select('roughpath', { id: 'rule', label: 'Knots', value: st.rule, options: [['uniform', 'equal pieces'], ['graded', 'graded pieces'], ['adaptive', 'adaptive pieces']] }, (v) => { st.rule = v; draw(); }),
        pS, U.slider('roughpath', { id: 'n', sym: 'n', label: 'pieces', min: 4, max: 256, log: true, int: true, value: st.n }, (v) => { st.n = v; draw(); }), nb), c1, c2, stats);
      draw(); } });
})();
