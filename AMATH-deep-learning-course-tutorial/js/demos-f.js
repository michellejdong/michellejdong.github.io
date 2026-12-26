/* Figures for Part VII (units 23 to 26), in the format of js/demos-a.js. Numerics are in window.Num7 (js/num7.js). */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, T = String.raw, tn = P.tn;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const logs = (a, b, n) => lin(Math.log10(a), Math.log10(b), n).map((v) => Math.pow(10, v));
  const fmt = (v) => (isFinite(v) ? P.fmt(v) : '\u2013'), N7 = window.Num7;

  /* ---------- 23. Units as particles: NTK and mean-field scalings ---------- */
  D.add('particles', {
    title: 'Units as particles: lazy or moving',
    caption: 'A two-layer ReLU network $f(x)=m^{-\\alpha}\\sum_ja_j\\,\\mathrm{ReLU}(w_jx+b_j)$ on 20 points of a kinked target, trained by gradient descent with step $\\eta\\,m^{2\\alpha-1}$ in the NTK scaling ($\\alpha=\\frac12$) and the mean-field scaling ($\\alpha=1$), from the same symmetric initialization. Each unit is drawn at the position of its kink, $-b_j/w_j$, and the height of its output weight $a_j$, before training (gray) and after.',
    missions: [
      { id: 'lazy', text: 'Make the NTK scaling lazy: fit the data to a loss below 0.002 while its units move less than 0.05 on average.' },
      { id: 'ratio', text: 'At the same width and step size, make the mean-field units move at least 20 times farther than the NTK units.' },
      { id: 'small', text: 'Laziness needs width: find a width of at most 8 at which the NTK units move more than 0.5 on average.' }],
    build(api) {
      const st = { m: 64, eta: 0.5, T: 300, seed: 3, show: 'mf' }, c1 = h('div'), c2 = h('div');
      const stats = U.stats([['dn', 'NTK: distance moved'], ['dm', 'Mean-field: distance moved'], ['ln', 'NTK: training loss'], ['lm', 'Mean-field: training loss']]); let ch1, ch2;
      const draw = () => { const m = st.m - (st.m % 2), ntk = N7.train1(m, 0.5, st.eta, st.T, st.seed), mf = N7.train1(m, 1, st.eta, st.T, st.seed), R = st.show === 'mf' ? mf : ntk;
        const unit = (p, j) => { const w = p.w[j], kink = Math.abs(w) < 1e-9 ? 9 : -p.b[j] / w; return [Math.max(-2, Math.min(2, kink)), Math.max(-4, Math.min(4, p.a[j]))]; };
        const o1 = { title: 'The units, ' + (st.show === 'mf' ? 'mean-field scaling' : 'NTK scaling'), x: { label: 'position of the kink, -b/w', min: -2, max: 2 }, y: { label: 'output weight a', min: -4, max: 4 }, hover: false,
          series: [{ name: 'before training', color: 'muted', mode: 'points', r: 2.6, pts: M.range(m, (j) => unit(R.P0, j)), fn: T`$m=${m}$ units drawn from $a,w\sim\mathcal N(0,1)$, $b\sim\mathcal N(0,\frac14)$, in pairs with opposite $a$` },
            { name: 'after training', color: st.show === 'mf' ? 2 : 1, mode: 'points', r: 3.2, pts: M.range(m, (j) => unit(R.P, j)), fn: T`after $T=${st.T}$ steps; kinks outside $[-2,2]$ are drawn at the edge` }] };
        const xs = lin(-1, 1, 161);
        const o2 = { title: 'The data and the two fits', x: { label: 'x', min: -1, max: 1 }, y: { label: 'f(x)', min: -0.8, max: 0.9 },
          series: [{ name: 'data', color: 'ink', mode: 'points', r: 4, pts: ntk.X.map((x, i) => [x, ntk.Y[i]]), fn: T`20 points of $|x|-0.4+0.3\sin3x$` },
            { name: 'NTK scaling', color: 1, width: 2.2, pts: xs.map((x) => [x, Math.max(-0.8, Math.min(0.9, ntk.f(x)))]), fn: T`$\frac1{\sqrt m}\sum_ja_j\mathrm{ReLU}(w_jx+b_j)$ after training` },
            { name: 'mean-field scaling', color: 2, width: 2.2, dash: true, pts: xs.map((x) => [x, Math.max(-0.8, Math.min(0.9, mf.f(x)))]), fn: T`$\frac1m\sum_ja_j\mathrm{ReLU}(w_jx+b_j)$ after training` }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ dn: fmt(ntk.disp), dm: fmt(mf.disp), ln: fmt(ntk.loss), lm: fmt(mf.loss) });
        api.check('lazy', ntk.loss < 0.002 && ntk.disp < 0.05); api.check('ratio', mf.disp >= 20 * ntk.disp); api.check('small', m <= 8 && ntk.disp > 0.5); };
      api.el.append(U.groups(U.slider('particles', { id: 'm', sym: 'm', label: 'width', min: 4, max: 1024, log: true, int: true, value: st.m }, (v) => { st.m = Math.max(4, v); draw(); }),
        U.slider('particles', { id: 'eta', sym: T`\eta`, label: 'base step size', min: 0.1, max: 4, log: true, value: st.eta }, (v) => { st.eta = v; draw(); }),
        U.slider('particles', { id: 'T', sym: 'T', label: 'steps', min: 20, max: 1000, log: true, int: true, value: st.T }, (v) => { st.T = v; draw(); }),
        U.select('particles', { id: 'show', label: 'Units drawn', value: st.show, options: [['mf', 'mean-field scaling'], ['ntk', 'NTK scaling']] }, (v) => { st.show = v; draw(); }),
        U.button('New initialization', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- 24. A spike in the spectrum ---------- */
  D.add('spike', {
    title: 'Can PCA see the spike?',
    caption: 'Gaussian data in dimension $d$ with covariance $I+\\beta e_1e_1^\\top$ and $n=d/\\gamma$ samples. The histogram shows the eigenvalues of the sample covariance, the curve the Marchenko–Pastur density, and the lines the edge of the bulk and where the BBP theorem puts the top eigenvalue. The second plot gives the predicted share $\\langle\\hat v,e_1\\rangle^2$ of the spike captured by the top eigenvector, and the share in this sample.',
    missions: [
      { id: 'see', text: 'Make the spike stand out: a top eigenvalue at least 20% above the edge of the bulk.' },
      { id: 'blind', text: 'With $\\beta=1$, choose $d/n\\ge1$, where the theorem says the spike is invisible, and check that the top eigenvalue stays within 5% of the edge of the bulk.' },
      { id: 'recover', text: 'With $\\beta=2$, recover the direction: a share above 0.8.' }],
    build(api) {
      const st = { d: 100, g: 0.5, b: 0.5, seed: 1 }, c1 = h('div'), c2 = h('div');
      const stats = U.stats([['top', 'Top eigenvalue'], ['edge', 'Edge of the bulk'], ['ov', 'Share captured'], ['pov', 'Predicted share']]); let ch1, ch2;
      const draw = () => { const d = st.d, n = Math.max(2, Math.round(d / st.g)), g = d / n, E = N7.eigSym(N7.sampleCov(d, n, st.b, st.seed * 13 + d));
        let bi = 0; E.vals.forEach((v, i) => { if (v > E.vals[bi]) bi = i; }); const top = E.vals[bi], ov = E.vec(bi)[0] ** 2, [lo, hi] = N7.mpEdges(g), pred = N7.bbpTop(g, st.b);
        const nz = E.vals.filter((v) => v > 1e-8), xmax = Math.max(hi, top, pred) * 1.12, nb = 45, bw = xmax / nb, cnt = new Array(nb).fill(0); nz.forEach((v) => { cnt[Math.min(nb - 1, Math.floor(v / bw))]++; });
        const hist = []; cnt.forEach((c, b) => { const v = c / (d * bw); hist.push([b * bw, v], [(b + 1) * bw, v]); });
        const o1 = { title: 'Eigenvalues of the sample covariance', x: { label: 'eigenvalue', min: 0, max: xmax }, y: { label: 'density', min: 0 },
          series: [{ name: 'eigenvalues', color: 'muted', width: 1.4, pts: hist, fn: T`$d=${d}$, $n=${n}$, $\gamma=${tn(g)}$, spike $\beta=${tn(st.b)}$` },
            { name: 'Marchenko–Pastur', color: 1, width: 2.2, pts: [[lo, 0]].concat(lin(Math.max(1e-4, lo), hi, 200).map((x) => [x, N7.mpDensity(x, g)]), [[hi, 0]]), fn: T`$p_\gamma$, the bulk without a spike` }],
          vlines: [{ x: hi, color: 2, fn: T`edge of the bulk $(1+\sqrt\gamma)^2=${tn(hi)}$` }, { x: pred, color: 3, fn: st.b > Math.sqrt(g) ? T`BBP prediction $(1+\beta)(1+\gamma/\beta)=${tn(pred)}$` : T`BBP prediction: at the edge, since $\beta\le\sqrt\gamma=${tn(Math.sqrt(g))}$` }],
          marks: [{ x: top, y: 0, color: 'accent', fn: T`the top eigenvalue, ${tn(top)}` }] };
        const bs = lin(0, 5, 201);
        const o2 = { title: 'Share of the spike in the top eigenvector', x: { label: 'spike strength β', min: 0, max: 5 }, y: { label: 'share', min: 0, max: 1 },
          series: [{ name: 'prediction', color: 1, width: 2.5, pts: bs.map((b) => [b, N7.bbpOverlap(g, b)]), fn: T`$\frac{1-\gamma/\beta^2}{1+\gamma/\beta}$ above $\beta=\sqrt\gamma$, 0 below, for $\gamma=${tn(g)}$` }],
          vlines: [{ x: Math.sqrt(g), color: 'muted', fn: T`the threshold $\sqrt\gamma=${tn(Math.sqrt(g))}$` }], marks: [{ x: st.b, y: ov, color: 'accent', fn: T`this sample: $\langle\hat v,e_1\rangle^2=${tn(ov)}$` }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ top: fmt(top), edge: fmt(hi), ov: fmt(ov), pov: fmt(N7.bbpOverlap(g, st.b)) });
        api.check('see', top >= 1.2 * hi); api.check('blind', Math.abs(st.b - 1) < 0.051 && g >= 0.999 && top <= 1.05 * hi); api.check('recover', Math.abs(st.b - 2) < 0.051 && ov > 0.8); };
      api.el.append(U.groups(U.slider('spike', { id: 'b', sym: T`\beta`, label: 'spike strength', min: 0, max: 5, step: 0.1, value: st.b }, (v) => { st.b = v; draw(); }),
        U.slider('spike', { id: 'g', sym: T`\gamma`, label: 'd/n', min: 0.1, max: 3, log: true, value: st.g }, (v) => { st.g = v; draw(); }),
        U.slider('spike', { id: 'd', sym: 'd', label: 'dimension', min: 40, max: 150, step: 10, int: true, value: st.d }, (v) => { st.d = v; draw(); }),
        U.button('New sample', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- 25. The noisy quadratic model ---------- */
  D.add('nqm', {
    title: 'Schedules and batch sizes on a noisy quadratic',
    caption: 'The loss $\\frac12\\sum_ih_ix_i^2$ with $h_i=1/i$ for $i=1,\\dots,100$, starting from $\\mathbb Ex_i^2=1$, with stochastic gradients whose noise in direction $i$ has variance $h_i/B$. The curves are exact expected losses, computed from the recursion for $\\mathbb Ex_i^2$; there is no sampling. The second plot gives, for each batch size, the fewest steps that any constant step size needs to bring the expected loss to 0.05.',
    missions: [
      { id: 'floor', text: 'Beat every constant step: with a schedule, end below the best final loss that any constant step size reaches with the same optimizer and batch size.' },
      { id: 'batch', text: 'With plain SGD, bring the expected loss to 0.05 within 50 steps.' },
      { id: 'pre', text: 'With the preconditioned optimizer, bring it to 0.05 within 20 steps.' }],
    build(api) {
      const st = { opt: 'sgd', lr: 0.1, B: 1, sched: 'const', T: 1000 }, c1 = h('div'), c2 = h('div'), LRS = M.range(30, (q) => Math.pow(10, -3 + 3.5 * q / 29)), BS = [1, 4, 16, 64, 256, 1024, 4096], NM = { sgd: 'SGD', mom: 'SGD with momentum 0.9', pre: 'preconditioned by H^(-1/2)' };
      const stats = U.stats([['fin', 'Final expected loss'], ['bc', 'Best constant step: final loss'], ['st', 'Steps to reach 0.05'], ['fl', 'Floor of this constant step']]); let ch1, ch2, front = null;
      const draw = () => { const run = N7.nqm(st.opt, st.lr, st.B, st.T, st.sched, 1), fin = run[run.length - 1][1], hit = run.find((p) => p[1] <= 0.05), steps = hit ? hit[0] : Infinity;
        let bestL = Infinity, bestLr = LRS[0]; LRS.forEach((lr) => { const o = N7.nqm(st.opt, lr, st.B, st.T, 'const'); const f = o[o.length - 1][1]; if (f < bestL) { bestL = f; bestLr = lr; } });
        const ref = N7.nqm(st.opt, bestLr, st.B, st.T, 'const'), thin = (pts) => pts.filter((p, i) => i % Math.max(1, Math.floor(pts.length / 300)) === 0 || i === pts.length - 1);
        const p = st.opt === 'pre' ? 0.5 : 0, hs = M.range(N7.NQ, (i) => 1 / (i + 1)), floor = st.opt === 'mom' ? NaN : 0.5 * hs.reduce((s, hi) => { const a = st.lr * Math.pow(hi, -p), q = a * hi; return q >= 2 ? Infinity : s + hi * (a * a * hi / st.B) / (1 - (1 - q) ** 2); }, 0);
        const o1 = { title: 'Expected loss during training', x: { label: 'step (log scale)', log: true, min: 1, max: st.T }, y: { label: 'expected loss (log scale)', log: true, min: 1e-5, max: 10 },
          series: [{ name: 'your run', color: 1, width: 2.5, pts: thin(run.filter((q) => q[0] >= 1).map((q) => [q[0], Math.max(1e-5, Math.min(10, q[1]))])), fn: T`${NM[st.opt]}, $\eta=${tn(st.lr, 4)}$, $B=${st.B}$, schedule: ${st.sched === 'const' ? 'constant' : st.sched === 'cos' ? 'cosine' : st.sched === 'step' ? 'step decay' : 'warmup then cosine'}` },
            { name: 'best constant step', color: 2, width: 2, dash: true, pts: thin(ref.filter((q) => q[0] >= 1).map((q) => [q[0], Math.max(1e-5, Math.min(10, q[1]))])), fn: T`the same optimizer and batch at the constant step $\eta=${tn(bestLr, 4)}$ that ends lowest` }],
          hlines: [{ y: 0.05, color: 'muted', fn: 'the target 0.05' }] };
        if (!front) front = ['sgd', 'pre'].map((o) => BS.map((B) => Math.min(...LRS.map((lr) => N7.nqmSteps(o, lr, B, 0.05, 3000)))));
        const o2 = { title: 'Fewest steps to reach 0.05, against batch size', x: { label: 'batch size B (log scale)', log: true, min: 1, max: 4096 }, y: { label: 'steps (log scale)', log: true, min: 1, max: 3000 },
          series: [{ name: 'SGD', color: 1, width: 2.2, mode: 'both', r: 3.5, pts: BS.map((B, i) => [B, Math.min(3000, front[0][i])]), fn: 'the best constant step size at each batch size; 3000 means never within 3000 steps' },
            { name: 'preconditioned', color: 3, width: 2.2, mode: 'both', r: 3.5, pts: BS.map((B, i) => [B, Math.min(3000, front[1][i])]), fn: T`steps scaled by $h_i^{-1/2}$ in each direction` }],
          marks: isFinite(steps) ? [{ x: st.B, y: Math.max(1, steps), color: 'accent', fn: 'your run' }] : [] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ fin: fmt(fin), bc: fmt(bestL), st: isFinite(steps) ? String(steps) : 'not within ' + st.T, fl: st.sched === 'const' && isFinite(floor) ? fmt(floor) : '\u2013' });
        api.check('floor', st.sched !== 'const' && fin < bestL * 0.999); api.check('batch', st.opt === 'sgd' && steps <= 50); api.check('pre', st.opt === 'pre' && steps <= 20); };
      api.el.append(U.groups(U.slider('nqm', { id: 'lr', sym: T`\eta`, label: 'step size', min: 1e-3, max: 3, log: true, value: st.lr }, (v) => { st.lr = v; draw(); }),
        U.slider('nqm', { id: 'B', sym: 'B', label: 'batch size', min: 1, max: 4096, log: true, int: true, value: st.B }, (v) => { st.B = v; draw(); }),
        U.slider('nqm', { id: 'T', sym: 'T', label: 'steps', min: 100, max: 3000, log: true, int: true, value: st.T }, (v) => { st.T = v; draw(); }),
        U.select('nqm', { id: 'opt', label: 'Optimizer', value: st.opt, options: [['sgd', 'SGD'], ['mom', 'SGD with momentum 0.9'], ['pre', 'preconditioned']] }, (v) => { st.opt = v; draw(); }),
        U.select('nqm', { id: 'sched', label: 'Schedule', value: st.sched, options: [['const', 'constant'], ['cos', 'cosine decay'], ['step', 'step decay'], ['warm', 'warmup, then cosine']] }, (v) => { st.sched = v; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- 26. Spending a budget on features and samples ---------- */
  D.add('budget', {
    title: 'Features, samples and a budget',
    caption: 'Least squares on the first $N$ of a sequence of independent Gaussian features, with $n$ samples and noise variance $\\sigma^2$, for a target that puts signal power $k^{-(1+a)}$ on feature $k$. The excess loss is the exact formula of the proposition: the features left out plus the estimation error. Compute is counted as $N\\cdot n$.',
    missions: [
      { id: 'wall', text: 'Add features until they hurt: with more features than the best number for your samples, reach a loss at least twice the best.' },
      { id: 'optimal', text: 'Spend a budget well: get within 5% of the best loss that your compute $N\\cdot n$ allows.' },
      { id: 'slow', text: 'Find an exponent $a$ for which ten times more samples, each at its best number of features, lower the loss by less than a third.' }],
    build(api) {
      const st = { N: 5, n: 1000, a: 1, s2: 0.1 }, c1 = h('div'), c2 = h('div');
      const stats = U.stats([['L', 'Excess loss'], ['bn', 'Best over N at this n'], ['C', 'Compute N·n'], ['bc', 'Best at this compute']]); let ch1, ch2;
      const Ls = (N, n) => N7.truncLoss(N, n, st.a, 1, st.s2);
      const bestN = (n) => { let b = Infinity, bn = 1; for (let N = 1; N < n - 2; N = Math.max(N + 1, Math.round(N * 1.04))) { const L = Ls(N, n); if (L < b) { b = L; bn = N; } } return { L: b, N: bn }; };
      const bestC = (C) => { let b = Infinity, bn = 1; for (let N = 1; N < 2e5; N = Math.max(N + 1, Math.round(N * 1.03))) { const n = Math.round(C / N); if (n < N + 3) break; const L = Ls(N, n); if (L < b) { b = L; bn = N; } } return { L: b, N: bn }; };
      const draw = () => { const N = st.N, n = st.n, L = Ls(N, n), bn = bestN(n), C = N * n, bc = bestC(C), Ns = logs(1, 3000, 140);
        const curve = (nn) => Ns.filter((x) => x < nn - 2).map((x) => [x, Math.min(10, Ls(Math.round(x), nn))]);
        const o1 = { title: 'Excess loss against the number of features', x: { label: 'features N (log scale)', log: true, min: 1, max: 3000 }, y: { label: 'excess loss (log scale)', log: true, min: 1e-4, max: 10 },
          series: [{ name: 'n/10 samples', color: 'muted', width: 1.6, pts: curve(Math.max(5, Math.round(n / 10))), fn: T`$n=${Math.max(5, Math.round(n / 10))}$` },
            { name: 'your samples', color: 1, width: 2.6, pts: curve(n), fn: T`$\tau(N)+(\sigma^2+\tau(N))\frac N{n-N-1}$ with $n=${n}$, $a=${tn(st.a)}$, $\sigma^2=${tn(st.s2)}$` },
            { name: '10n samples', color: 2, width: 1.6, pts: curve(n * 10), fn: T`$n=${n * 10}$` }],
          marks: [{ x: N, y: Math.max(1e-4, Math.min(10, L)), color: 'accent', fn: T`your model, $N=${N}$` }] };
        const Cs = logs(100, 1e8, 60), fr = Cs.map((c) => [c, Math.max(1e-4, bestC(c).L)]);
        const o2 = { title: 'Best loss at each compute, and your model', x: { label: 'compute N·n (log scale)', log: true, min: 100, max: 1e8 }, y: { label: 'excess loss (log scale)', log: true, min: 1e-4, max: 10 },
          series: [{ name: 'compute-optimal', color: 3, width: 2.5, pts: fr, fn: T`$\min_N L(N,C/N)$` }], marks: [{ x: C, y: Math.max(1e-4, Math.min(10, L)), color: 'accent', fn: 'your choice' }] };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ L: isFinite(L) ? fmt(L) : 'needs n > N + 1', bn: fmt(bn.L) + ' at N = ' + bn.N, C: U.count(C), bc: fmt(bc.L) + ' at N = ' + bc.N });
        const slow = bestN(n * 10).L / bn.L;
        api.check('wall', N > bn.N && L >= 2 * bn.L); api.check('optimal', isFinite(L) && L <= 1.05 * bc.L); api.check('slow', slow > 2 / 3); };
      api.el.append(U.groups(U.slider('budget', { id: 'N', sym: 'N', label: 'features', min: 1, max: 3000, log: true, int: true, value: st.N }, (v) => { st.N = v; draw(); }),
        U.slider('budget', { id: 'n', sym: 'n', label: 'samples', min: 10, max: 100000, log: true, int: true, value: st.n }, (v) => { st.n = v; draw(); }),
        U.slider('budget', { id: 'a', sym: 'a', label: 'exponent of the spectrum', min: 0.05, max: 2, step: 0.05, value: st.a }, (v) => { st.a = v; draw(); }),
        U.slider('budget', { id: 's2', sym: T`\sigma^2`, label: 'noise variance', min: 0.01, max: 1, log: true, value: st.s2 }, (v) => { st.s2 = v; draw(); })), c1, c2, stats); draw(); } });
})();
