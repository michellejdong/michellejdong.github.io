/* Figures for the Preliminaries (units P1 to P5), in the format of js/demos-a.js. Numerics shared with the
   illustrations are in window.NumP (js/ix-0.js). */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, T = String.raw, tn = P.tn;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fmt = (v) => (isFinite(v) ? P.fmt(v) : '\u2013');

  /* ---------- P1. Averages settle, and how fast ---------- */
  D.add('averages', {
    title: 'Averages settle, and how fast',
    caption: 'Two hundred sequences of independent coin flips with bias $p$; twenty of them are drawn as running averages $\\bar X_k=\\frac1k\\sum_{i\\le k}X_i$ for $k=1,\\dots,n$, on a logarithmic axis. The band is $p\\pm t$. The numbers compare the fraction of the 200 sequences whose average ends outside the band with Chebyshev\'s bound $p(1-p)/(nt^2)$, Hoeffding\'s bound $2e^{-2nt^2}$, and the union bound $N\\cdot2e^{-2nt^2}$ for $N$ averages that must all be within $t$ at once.',
    missions: [
      { id: 'one', text: 'Guarantee with Hoeffding\'s inequality that one average is within $t=0.05$ of $p$ with probability at least 95%.' },
      { id: 'loose', text: 'Find a setting where Chebyshev\'s bound is more than ten times Hoeffding\'s, while Hoeffding\'s is below 0.1.' },
      { id: 'many', text: 'Guarantee that $N=1{,}000$ averages are all within $t=0.05$ at once, with probability at least 95%.' }],
    build(api) {
      const st = { n: 100, t: 0.1, p: 0.5, N: 1, seed: 3 }, c1 = h('div'), stats = U.stats([['out', 'Fraction of the 200 outside the band'], ['cheb', 'Chebyshev\'s bound'], ['hoef', 'Hoeffding\'s bound'], ['uni', 'Union bound for N averages']]); let ch;
      const draw = () => { const r = M.rng(st.seed * 101 + 7), ks = [...new Set(lin(0, Math.log10(st.n), 90).map((v) => Math.round(10 ** v)))], paths = [];
        let outside = 0;
        for (let q = 0; q < 200; q++) { let sum = 0, j = 0; const path = [];
          for (let i = 1; i <= st.n; i++) { sum += r() < st.p ? 1 : 0; if (q < 20 && i === ks[j]) { path.push([i, sum / i]); j++; } }
          if (Math.abs(sum / st.n - st.p) >= st.t) outside++; if (q < 20) paths.push(path); }
        const cheb = st.p * (1 - st.p) / (st.n * st.t * st.t), hoef = 2 * Math.exp(-2 * st.n * st.t * st.t), uni = st.N * hoef;
        const series = paths.map((pt, q) => ({ name: q ? null : 'running averages', color: 1, width: 1.1, pts: pt, fn: q ? null : T`$\bar X_k$ for 20 of the 200 sequences, $p=${tn(st.p)}$` }));
        const o = { title: 'Running averages of coin flips', x: { label: 'number of flips k', log: true, min: 1, max: st.n }, y: { label: 'running average', min: 0, max: 1 }, series,
          hlines: [{ y: st.p, color: 'ink', fn: T`the bias $p=${tn(st.p)}$` }, { y: Math.min(1, st.p + st.t), color: 2, fn: T`the band $p\pm t$, $t=${tn(st.t)}$` }, { y: Math.max(0, st.p - st.t), color: 2 }] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ out: (outside / 200).toFixed(3), cheb: fmt(Math.min(1, cheb)), hoef: fmt(Math.min(1, hoef)), uni: fmt(Math.min(1, uni)) });
        api.check('one', st.t <= 0.0501 && hoef <= 0.05); api.check('loose', hoef < 0.1 && cheb > 10 * hoef); api.check('many', st.N >= 1000 && st.t <= 0.0501 && uni <= 0.05); };
      api.el.append(U.groups(U.slider('averages', { id: 'n', sym: 'n', label: 'number of flips', min: 10, max: 10000, log: true, int: true, value: st.n }, (v) => { st.n = v; draw(); }),
        U.slider('averages', { id: 't', sym: 't', label: 'deviation', min: 0.01, max: 0.3, step: 0.005, value: st.t }, (v) => { st.t = v; draw(); }),
        U.slider('averages', { id: 'p', sym: 'p', label: 'bias of the coin', min: 0.05, max: 0.95, step: 0.01, value: st.p }, (v) => { st.p = v; draw(); }),
        U.slider('averages', { id: 'N', sym: 'N', label: 'averages at once', min: 1, max: 10000, log: true, int: true, value: st.N }, (v) => { st.N = v; draw(); }),
        U.button('New flips', () => { st.seed += 1; draw(); })), c1, stats); draw(); } });

  /* ---------- P2. Logistic regression by gradient descent ---------- */
  D.add('logistic', {
    title: 'Logistic regression by gradient descent',
    caption: 'Sixty points in the plane, half from each of two Gaussian clouds whose centers are a gap $g$ apart. Logistic regression $\\mathbb P(y=1\\mid x)=\\sigma(w\\cdot x+b)$ is trained by gradient descent from zero on the average logistic loss plus $\\frac\\lambda2\\|w\\|^2$. The line is the decision boundary $w\\cdot x+b=0$; the second plot is the loss along the way.',
    missions: [
      { id: 'fit', text: 'With overlapping classes (gap at most 2), bring the average training loss below 0.45: it cannot go to zero.' },
      { id: 'grow', text: 'Classify every point correctly with $\\lambda=0$ and watch the weights run away: a norm above 20.' },
      { id: 'reg', text: 'Classify every point correctly with weights of norm below 2.' }],
    build(api) {
      const st = { g: 2, eta: 0.1, T: 10, lam: 0, seed: 11 }, c1 = h('div'), c2 = h('div'), stats = U.stats([['loss', 'Average training loss'], ['acc', 'Training accuracy'], ['norm', 'Norm of the weights'], ['sep', 'Classes separable by a line?']]); let ch1, ch2;
      const data = () => { const r = M.rng(st.seed * 29 + 1); return M.range(60, (i) => { const c = i % 2 ? 1 : -1; return [c * st.g / 2 + M.gauss(r), M.gauss(r), c]; }); };
      const draw = () => { const Pt = data(), n = Pt.length; let w1 = 0, w2 = 0, b = 0; const curve = [], every = Math.max(1, Math.floor(st.T / 120));
        const loss = () => Pt.reduce((t, p) => { const m = p[2] * (w1 * p[0] + w2 * p[1] + b); return t + (m > 30 ? Math.exp(-m) : Math.log1p(Math.exp(-m))); }, 0) / n;
        for (let t = 0; t <= st.T; t++) { if (t % every === 0 || t === st.T) curve.push([Math.max(1, t), Math.max(1e-12, loss())]); if (t === st.T) break;
          let g1 = 0, g2 = 0, gb = 0; for (const p of Pt) { const m = p[2] * (w1 * p[0] + w2 * p[1] + b), q = -p[2] / (1 + Math.exp(m)); g1 += q * p[0]; g2 += q * p[1]; gb += q; }
          w1 -= st.eta * (g1 / n + st.lam * w1); w2 -= st.eta * (g2 / n + st.lam * w2); b -= st.eta * gb / n; }
        const L = loss(), acc = Pt.filter((p) => p[2] * (w1 * p[0] + w2 * p[1] + b) > 0).length / n, nrm = Math.hypot(w1, w2);
        /* separable? a long run of the perceptron on this sample decides it in practice */
        let a1 = 0, a2 = 0, ab = 0, sep = false; for (let ep = 0; ep < 400 && !sep; ep++) { sep = true; for (const p of Pt) if (p[2] * (a1 * p[0] + a2 * p[1] + ab) <= 0) { a1 += p[2] * p[0]; a2 += p[2] * p[1]; ab += p[2]; sep = false; } }
        const B = 5, line = []; if (Math.abs(w2) > 1e-9) { [-B, B].forEach((x) => line.push([x, -(w1 * x + b) / w2])); } else if (Math.abs(w1) > 1e-9) { const x = -b / w1; line.push([x, -B], [x, B]); }
        const o1 = { title: 'The data and the decision boundary', x: { label: 'first coordinate', min: -B, max: B }, y: { label: 'second coordinate', min: -B, max: B },
          series: [{ name: 'class 0', color: 1, mode: 'points', r: 4, pts: Pt.filter((p) => p[2] < 0).map((p) => [p[0], p[1]]), fn: T`centered at $(-g/2,0)$, $g=${tn(st.g)}$` },
            { name: 'class 1', color: 3, mode: 'points', r: 4, pts: Pt.filter((p) => p[2] > 0).map((p) => [p[0], p[1]]), fn: T`centered at $(g/2,0)$` }]
            .concat(line.length ? [{ name: 'boundary', color: 2, width: 2.5, pts: line, fn: T`$w\cdot x+b=0$ after ${st.T} steps, $\eta=${tn(st.eta)}$, $\lambda=${tn(st.lam)}$` }] : []) };
        const o2 = { title: 'Average training loss during training', x: { label: 'step', log: true, min: 1, max: Math.max(10, st.T) }, y: { label: 'loss', log: true, min: 1e-8, max: 2 },
          series: [{ name: 'loss', color: 2, width: 2.5, pts: curve, fn: T`$\frac1{60}\sum_i\log\bigl(1+e^{-y_i(w\cdot x_i+b)}\bigr)$, labels $y_i=\pm1$` }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ loss: fmt(L), acc: (acc * 100).toFixed(1) + '%', norm: fmt(nrm), sep: sep ? 'yes' : 'no' });
        api.check('fit', st.g <= 2.0001 && L < 0.45); api.check('grow', st.lam === 0 && acc === 1 && nrm > 20); api.check('reg', acc === 1 && nrm < 2); };
      api.el.append(U.groups(U.slider('logistic', { id: 'g', label: 'Gap between the classes', min: 0, max: 8, step: 0.1, value: st.g }, (v) => { st.g = v; draw(); }),
        U.slider('logistic', { id: 'eta', sym: T`\eta`, label: 'step size', min: 0.01, max: 30, log: true, value: st.eta }, (v) => { st.eta = v; draw(); }),
        U.slider('logistic', { id: 'T', sym: 'T', label: 'steps', min: 10, max: 10000, log: true, int: true, value: st.T }, (v) => { st.T = v; draw(); }),
        U.slider('logistic', { id: 'lam', sym: T`\lambda`, label: 'penalty on the weights', min: 0, max: 0.2, step: 0.005, value: st.lam }, (v) => { st.lam = v; draw(); }),
        U.button('New data', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- P3. Degree, penalty and the two errors ---------- */
  D.add('biasvar', {
    title: 'Degree, penalty and the two errors',
    caption: 'Polynomial regression of degree $p$ on $n$ noisy points $y_i=\\sin(2\\pi x_i)+\\sigma\\varepsilon_i$, by least squares or, with the penalty on, by ridge regression with penalty $\\lambda$ on the coefficients of a Legendre basis. The test error is exact: $\\sigma^2$ plus the mean squared distance from the fit to $\\sin(2\\pi x)$ over $[0,1]$. The second plot shows both errors for every degree without a penalty.',
    missions: [
      { id: 'sweet', text: 'Without a penalty, find a degree whose test error is within 10% of the best degree\'s.' },
      { id: 'overfit', text: 'Overfit: make the training error less than a tenth of the test error.' },
      { id: 'tame', text: 'With degree 15, use the penalty to bring the test error within 30% of the best unpenalized degree\'s.' }],
    build(api) {
      const NP = window.NumP, st = { p: 1, n: 20, sg: 0.3, pen: false, lam: 0.1, seed: 1 }, c1 = h('div'), c2 = h('div'), stats = U.stats([['tr', 'Training error'], ['te', 'Test error'], ['best', 'Best degree without a penalty'], ['bte', 'Its test error']]); let ch1, ch2;
      const f = (x) => Math.sin(2 * Math.PI * x), grid = lin(0, 1, 201);
      const draw = () => { const r = M.rng(st.seed * 13 + 7), xs = M.range(st.n, (i) => (i + 0.2 + 0.6 * r()) / st.n), ys = xs.map((x) => f(x) + st.sg * M.gauss(r));
        const ev = (p, lam) => { const c = NP.polyfit(xs, ys, p, lam); return { c, tr: NP.mean(xs.map((x, i) => (NP.polyval(c, x) - ys[i]) ** 2)), te: st.sg ** 2 + NP.mean(grid.map((x) => (NP.polyval(c, x) - f(x)) ** 2)) }; };
        const all = M.range(16, (p) => ev(p, 1e-10)), bestP = all.reduce((b, e, p) => (e.te < all[b].te ? p : b), 0), cur = st.pen ? ev(st.p, st.lam) : all[st.p];
        const o1 = { title: 'The data and the fitted polynomial', x: { label: 'x', min: 0, max: 1 }, y: { label: 'y', min: -2.5, max: 2.5 },
          series: [{ name: 'data', color: 'ink', mode: 'points', r: 4, pts: xs.map((x, i) => [x, ys[i]]), fn: T`$n=${st.n}$ points, noise $\sigma=${tn(st.sg)}$` },
            { name: 'truth', color: 2, width: 2, dash: true, pts: grid.map((x) => [x, f(x)]), fn: T`$\sin(2\pi x)$` },
            { name: 'fit', color: 1, width: 2.5, pts: grid.map((x) => [x, Math.max(-2.5, Math.min(2.5, NP.polyval(cur.c, x)))]), fn: st.pen ? T`degree ${st.p}, ridge with $\lambda=${tn(st.lam)}$` : T`degree ${st.p}, least squares` }] };
        const o2 = { title: 'Training and test error for every degree, no penalty', x: { label: 'degree p', min: 0, max: 15 }, y: { label: 'mean squared error', log: true, min: 1e-3, max: 1e3 },
          series: [{ name: 'training error', color: 1, width: 2, mode: 'both', r: 3, pts: all.map((e, p) => [p, Math.max(1e-3, e.tr)]), fn: T`$\frac1n\sum_i(\hat f(x_i)-y_i)^2$` },
            { name: 'test error', color: 2, width: 2.5, mode: 'both', r: 3, pts: all.map((e, p) => [p, Math.min(1e3, e.te)]), fn: T`$\sigma^2+\int_0^1(\hat f-f)^2$` }],
          vlines: [{ x: st.p, color: 'muted' }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ tr: fmt(cur.tr), te: fmt(cur.te), best: String(bestP), bte: fmt(all[bestP].te) });
        lamS.hidden = !st.pen;
        api.check('sweet', !st.pen && cur.te <= 1.1 * all[bestP].te); api.check('overfit', cur.tr < cur.te / 10); api.check('tame', st.pen && st.p === 15 && cur.te <= 1.3 * all[bestP].te); };
      const lamS = U.slider('biasvar', { id: 'lam', sym: T`\lambda`, label: 'penalty', min: 1e-6, max: 10, log: true, value: st.lam }, (v) => { st.lam = v; draw(); });
      api.el.append(U.groups(U.slider('biasvar', { id: 'p', sym: 'p', label: 'degree', min: 0, max: 15, step: 1, int: true, value: st.p }, (v) => { st.p = v; draw(); }),
        U.check('biasvar', { id: 'pen', sym: T`\lambda`, label: 'penalty on (ridge)', value: st.pen }, (v) => { st.pen = v; draw(); }), lamS,
        U.slider('biasvar', { id: 'n', sym: 'n', label: 'number of points', min: 10, max: 60, step: 1, int: true, value: st.n }, (v) => { st.n = v; draw(); }),
        U.slider('biasvar', { id: 'sg', sym: T`\sigma`, label: 'noise level', min: 0.05, max: 1, step: 0.01, value: st.sg }, (v) => { st.sg = v; draw(); }),
        U.button('New data', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- P4. Neighbors, trees and forests ---------- */
  D.add('classify', {
    title: 'Neighbors, trees and forests on two moons',
    caption: 'Two interleaved half-moons with Gaussian noise, 200 training points. The $k$-nearest-neighbor rule votes among the closest points; a tree is grown greedily by Gini impurity to a maximum depth; a forest averages the votes of trees grown on bootstrap samples, each split trying one random coordinate. Colors show the decision everywhere in the plane; errors are measured on 2,000 new points.',
    missions: [
      { id: 'memorize', text: 'Memorize the training set: zero training error, with a test error at least five points higher.' },
      { id: 'forest', text: 'Make a forest beat a single tree of the same depth by at least three points of test error.' },
      { id: 'good', text: 'Bring the test error below 10%.' }],
    build(api) {
      const NP = window.NumP, IX = window.IX, st = { m: 'tree', k: 5, d: 2, B: 25, sg: 0.3, seed: 5 }, box = NP.moonsBox;
      const cv = h('canvas', { width: 340, height: 340, class: 'ix-canvas', role: 'img', 'aria-label': 'Decisions in the plane' }), title = h('p', { class: 'ptitle' }, 'Decisions in the plane');
      const stats = U.stats([['tr', 'Training error'], ['te', 'Test error'], ['one', 'One tree of the same depth'], ['size', 'Size']]);
      const keyEl = h('div', { class: 'plotted' });
      const kit = { colors: (names) => IX.colors(api.el, names) }; let D = null, Te = null, key0 = '';
      const draw = () => { const key1 = [st.sg, st.seed].join(); if (!D || key0 !== key1) { D = NP.moons(200, st.sg, st.seed); Te = NP.moons(2000, st.sg, 999); key0 = key1; }
        let f, one = null, size;
        if (st.m === 'knn') { f = NP.knn(D, st.k); size = st.k + ' neighbors'; }
        else if (st.m === 'tree') { const t = NP.tree(D, st.d, 2, M.rng(1)); f = (x, y) => NP.treeP(t, x, y); size = NP.leaves(t) + ' leaves'; }
        else { const F = NP.forest(D, st.B, st.d, st.seed * 7 + 1), t = NP.tree(D, st.d, 2, M.rng(1)); f = (x, y) => NP.forestP(F, x, y); one = NP.err((x, y) => NP.treeP(t, x, y), Te); size = st.B + ' trees of depth at most ' + st.d; }
        const res = IX.heat(kit, cv, 340, (x, y) => 2 * f(x, y) - 1, { box, res: 6 }), { ctx, W, C, dpr } = res, sx = (x) => (x - box[0]) / (box[1] - box[0]) * W, sy = (y) => (box[3] - y) / (box[3] - box[2]) * W;
        D.forEach((q) => { ctx.beginPath(); ctx.arc(sx(q[0]), sy(q[1]), 3.4 * dpr, 0, 2 * Math.PI); ctx.fillStyle = IX.css(q[2] ? C.s2 : C.s1); ctx.fill(); ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = IX.css(C.paper); ctx.stroke(); });
        const tr = NP.err(f, D), te = NP.err(f, Te); title.textContent = st.m === 'knn' ? 'Decisions of the ' + st.k + '-nearest-neighbor rule' : st.m === 'tree' ? 'Decisions of a tree of depth at most ' + st.d : 'Decisions of a forest of ' + st.B + ' trees';
        cv.setAttribute('aria-label', title.textContent);
        P.key(keyEl, [{ kind: 'area', color: 'var(--s1)', name: 'shading', fn: T`the decision at each point: class 0 where the rule votes for it, class 1 elsewhere, paler near a tie` },
          { kind: 'dot', color: 'var(--s1)', name: 'class 0', fn: T`training points of the first moon, noise $\sigma=${tn(st.sg)}$` }, { kind: 'dot', color: 'var(--s2)', name: 'class 1', fn: 'training points of the second moon' }]);
        stats.set({ tr: (100 * tr).toFixed(1) + '%', te: (100 * te).toFixed(1) + '%', one: one == null ? '\u2013' : (100 * one).toFixed(1) + '%', size });
        kS.hidden = st.m !== 'knn'; dS.hidden = st.m === 'knn'; bS.hidden = st.m !== 'forest';
        api.check('memorize', tr === 0 && te >= 0.05); api.check('forest', st.m === 'forest' && one != null && te <= one - 0.03); api.check('good', te < 0.1); };
      const kS = U.slider('classify', { id: 'k', sym: 'k', label: 'neighbors', min: 1, max: 61, step: 2, int: true, value: st.k }, (v) => { st.k = v; draw(); }),
        dS = U.slider('classify', { id: 'd', sym: 'D', label: 'maximum depth', min: 1, max: 12, step: 1, int: true, value: st.d }, (v) => { st.d = v; draw(); }),
        bS = U.slider('classify', { id: 'B', sym: 'B', label: 'trees in the forest', min: 1, max: 100, log: true, int: true, value: st.B }, (v) => { st.B = v; draw(); });
      const pick = U.select('classify', { id: 'm', label: 'Method', value: st.m, options: [['knn', 'k nearest neighbors'], ['tree', 'one tree'], ['forest', 'random forest']] }, (v) => { st.m = v; draw(); });
      const re = () => draw(); document.addEventListener('dlt-theme', re); A.onLeave(() => document.removeEventListener('dlt-theme', re));
      api.el.append(U.groups(pick, kS, dS, bS, U.slider('classify', { id: 'sg', label: 'Noise', min: 0.05, max: 0.5, step: 0.01, value: st.sg }, (v) => { st.sg = v; draw(); }),
        U.button('New data', () => { st.seed += 1; draw(); })), title, cv, keyEl, stats); draw(); } });
  /* ---------- P5. k-means and Gaussian mixtures ---------- */
  D.add('clusters', {
    title: 'k-means and Gaussian mixtures',
    caption: 'Three hundred points in the plane from three groups: round groups of unequal size (half the points in one, a quarter in each of the others), or three long parallel groups. k-means runs Lloyd\'s algorithm until the assignment stops changing. The Gaussian mixture is fitted by EM with full covariances until the average log-likelihood rises by less than $10^{-7}$, and its ellipses are the points at Mahalanobis distance 2 from each mean. Both start from $k$ data points, drawn uniformly or by k-means++. Colors show the clusters. The best of 20 other starts runs the same method from 20 fixed starts of the same kind.',
    missions: [
      { id: 'local', text: 'Make k-means stop at a poor local minimum: an objective at least 20% above the best of 20 other starts.' },
      { id: 'cut', text: 'On the long groups with $k=3$, reach k-means\' best objective (within 1%) and see that it agrees with the true groups on fewer than 70% of the points.' },
      { id: 'em', text: 'Recover the long groups with a Gaussian mixture: $k=3$ and at least 95% agreement with the true groups.' }],
    build(api) {
      const NP = window.NumP, st = { sh: 'round', m: 'kmeans', k: 3, how: 'rand', init: 1, seed: 1 }, c1 = h('div');
      const stats = U.stats([['obj', 'Objective at the end'], ['best', 'Best of 20 other starts'], ['pur', 'Agreement with the true groups'], ['it', 'Steps until it stopped']]);
      const SH = { round: { C: [[-3, -0.3], [2.4, 1.3], [2.4, -1.3]], S: [[0.7, 0.7], [0.5, 0.5], [0.5, 0.5]], w: [0.5, 0.25, 0.25] }, long: { C: [[0, -1.6], [0, 0], [0, 1.6]], S: [[2.2, 0.3], [2.2, 0.3], [2.2, 0.3]], w: [1 / 3, 1 / 3, 1 / 3] } };
      const CL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--accent)', 'var(--ink3)'], MAXK = 200, MAXE = 150;
      let ch, X = null, key0 = '', bestKey = '', best = 0;
      const start = (k, seed) => (st.how === 'pp' ? NP.initPP(X, k, seed) : NP.initRand(X, k, seed)), fit = (i0) => (st.m === 'kmeans' ? NP.kmeansFit(X, i0, MAXK) : NP.emFit(X, i0, MAXE));
      const show = (v) => (st.m === 'kmeans' ? 'W = ' + P.fmt(v) : 'log-likelihood ' + v.toFixed(3));
      const draw = () => { const key1 = [st.sh, st.seed].join(); if (!X || key0 !== key1) { const c = SH[st.sh]; X = NP.blobs(300, c.C, c.S, st.seed, c.w); key0 = key1; }
        const bk = [key1, st.m, st.k, st.how].join(); if (bk !== bestKey) { const runs = M.range(20, (q) => fit(start(st.k, 1000 + q))); best = st.m === 'kmeans' ? Math.min(...runs.map((u) => u.W)) : Math.max(...runs.map((u) => u.ll)); bestKey = bk; }
        const f = fit(start(st.k, st.init)), obj = st.m === 'kmeans' ? f.W : f.ll, pur = NP.purity(f.lab, X, st.k), em = st.m === 'em';
        const series = M.range(st.k, (j) => ({ name: 'cluster ' + (j + 1), color: CL[j], mode: 'points', r: 3, pts: X.filter((x, i) => f.lab[i] === j).map((x) => [x[0], x[1]]),
          fn: j ? null : em ? 'each point colored by its most likely component' : 'each point colored by its nearest center' }));
        if (em) f.mu.forEach((m, j) => series.push({ color: CL[j], width: 2, pts: NP.ellipse(m, f.S[j]) }));
        series.push({ name: em ? 'means' : 'centers', color: 'ink', mode: 'points', r: 7, pts: f.mu, fn: T`$\mu_1,\dots,\mu_{${st.k}}$` + (em ? ', the means of the components' : ', the centers') });
        const o = { title: (em ? 'Gaussian mixture fitted by EM' : 'k-means') + ', k = ' + st.k, x: { label: 'first coordinate', min: -7, max: 7 }, y: { label: 'second coordinate', min: -3, max: 3 }, series, hover: false,
          key: em ? [{ color: 'muted', kind: 'line', name: 'ellipses', fn: T`$(x-\mu_j)^\top\Sigma_j^{-1}(x-\mu_j)=4$, one per component` }] : [] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ obj: show(obj), best: show(best), pur: Math.round(100 * pur) + '%', it: String(f.it) + (f.it >= (em ? MAXE : MAXK) ? ' (the cap)' : '') });
        api.check('local', !em && f.W >= 1.2 * best); api.check('cut', st.sh === 'long' && !em && st.k === 3 && f.W <= 1.01 * best && pur < 0.7); api.check('em', st.sh === 'long' && em && st.k === 3 && pur >= 0.95); };
      api.el.append(U.groups(U.select('clusters', { id: 'sh', label: 'Data', value: st.sh, options: [['round', 'round groups of unequal size'], ['long', 'long parallel groups']] }, (v) => { st.sh = v; draw(); }),
        U.select('clusters', { id: 'm', label: 'Method', value: st.m, options: [['kmeans', 'k-means'], ['em', 'Gaussian mixture by EM']] }, (v) => { st.m = v; draw(); }),
        U.slider('clusters', { id: 'k', sym: 'k', label: 'number of clusters', min: 2, max: 5, step: 1, int: true, value: st.k }, (v) => { st.k = v; draw(); }),
        U.select('clusters', { id: 'how', label: 'Start', value: st.how, options: [['rand', 'k random data points'], ['pp', 'k-means++']] }, (v) => { st.how = v; draw(); }),
        U.button('New start', () => { st.init += 1; draw(); }), U.button('New data', () => { st.seed += 1; draw(); })), c1, stats); draw(); } });
})();
