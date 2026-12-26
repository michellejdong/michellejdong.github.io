/* Figures for Parts I and II: fitting and the three errors, building with ReLUs, density, rates, depth, dimension.
   Each figure lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, fmt = P.fmt, T = String.raw, tn = P.tn;
  const pow10 = (e) => '10^' + (Math.round(e * 10) / 10);

  /* ---------- 1. The three errors ---------- */
  D.add('fit', {
    title: 'Fitting polynomials: the three errors at work',
    caption: 'The target is $\\sin(2\\pi\\omega x)$ on the unit interval ($\\omega=1$ at the start), observed with noise. The model class is polynomials of a chosen degree, fitted by least squares. The test error is measured on fresh noisy data.',
    missions: [
      { id: 'best', text: 'With 15 samples, set the degree that gives the lowest test error.' },
      { id: 'overfit', text: 'Overfit: make the training error smaller than 0.001 while the test error is larger than 1.' },
      { id: 'data', text: 'Keep degree 12 and bring the estimation error below 0.01 by adding samples.' }],
    build(api) {
      const st = { n: 15, deg: 3, sigma: 0.2, seed: 1, om: 1 }, truth = (x) => Math.sin(2 * Math.PI * st.om * x);
      const leg = (t, p) => { const o = [1]; if (p >= 1) o.push(t); for (let k = 2; k <= p; k++) o.push(((2 * k - 1) * t * o[k - 1] - (k - 1) * o[k - 2]) / k); return o; };
      const fit = (xs, ys, p) => { const F = xs.map((x) => leg(2 * x - 1, p)), m = p + 1, G = M.range(m, (a) => M.range(m, (b) => { let v = a === b ? 1e-9 : 0; for (let i = 0; i < xs.length; i++) v += F[i][a] * F[i][b]; return v; }));
        return M.solve(G, M.range(m, (a) => { let v = 0; for (let i = 0; i < xs.length; i++) v += F[i][a] * ys[i]; return v; })); };
      const val = (c, x) => { const v = leg(2 * x - 1, c.length - 1); let o = 0; for (let k = 0; k < c.length; k++) o += c[k] * v[k]; return o; };
      const grid = M.linspace(0, 1, 201), dense = M.linspace(0, 1, 801), mse = (c, xs, f) => xs.reduce((a, x) => a + Math.pow(val(c, x) - f(x), 2), 0) / xs.length;
      let approx = null, approxOm = null;
      const stats = U.stats([['train', 'Training error'], ['test', 'Test error'], ['approx', 'Approximation error'], ['est', 'Estimation error']]);
      const c1 = h('div'), c2 = h('div'); let ch1, ch2;
      const draw = () => { if (approxOm !== st.om) { approx = M.range(16, (p) => mse(fit(dense, dense.map(truth), p), dense, truth)); approxOm = st.om; }
        const r = M.rng(st.seed * 977 + 3), xs = [], zs = []; for (let i = 0; i < st.n; i++) { xs.push(r()); zs.push(M.gauss(r)); } const ys = xs.map((x, i) => truth(x) + st.sigma * zs[i]);
        const tr = [], te = []; let cur; for (let p = 0; p <= 15; p++) { const c = fit(xs, ys, p); if (p === st.deg) cur = c; tr.push(xs.reduce((a, x, i) => a + Math.pow(val(c, x) - ys[i], 2), 0) / st.n); te.push(mse(c, grid, truth) + st.sigma * st.sigma); }
        const o1 = { title: 'Data, target and fitted polynomial', x: { label: 'x', min: 0, max: 1 }, y: { min: -2, max: 2 }, h: 260,
          series: [{ name: 'target', color: 'muted', dash: true, pts: grid.map((x) => [x, truth(x)]), fn: T`$f(x)=\sin(2\pi\omega x)$, $\omega=${tn(st.om, 1)}$` },
            { name: 'fit', color: 1, pts: grid.map((x) => [x, val(cur, x)]), fn: T`$\hat f$, the polynomial of degree $p=${st.deg}$ with the least squared error on the sample` },
            { name: 'samples', color: 'ink', mode: 'points', pts: xs.map((x, i) => [x, ys[i]]), fn: T`$(x_i,y_i)$, $y_i=f(x_i)+\sigma\varepsilon_i$, $x_i\sim U[0,1]$, $\varepsilon_i\sim N(0,1)$; $n=${st.n}$, $\sigma=${tn(st.sigma)}$` }] };
        const o2 = { title: 'Training and test error against degree', x: { label: 'degree', min: 0, max: 15 }, y: { label: 'mean squared error', log: true, min: 1e-5, max: 100 }, h: 230, vlines: [{ x: st.deg, label: 'now', name: 'your degree', fn: T`$p=${st.deg}$` }],
          series: [{ name: 'test error', color: 1, mode: 'both', pts: te.map((v, p) => [p, Math.min(v, 100)]), fn: T`$\mathbb E\bigl(\hat f(X)-Y\bigr)^2=\|\hat f-f\|^2+\sigma^2$ for the fit of each degree` },
            { name: 'training error', color: 2, mode: 'both', pts: tr.map((v, p) => [p, Math.max(v, 1e-5)]), fn: T`$\frac1n\sum_{i=1}^n\bigl(\hat f(x_i)-y_i\bigr)^2$` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        const est = Math.max(te[st.deg] - st.sigma * st.sigma - approx[st.deg], 0); stats.set({ train: tr[st.deg], test: te[st.deg], approx: approx[st.deg], est });
        api.check('best', st.n === 15 && st.deg === te.indexOf(Math.min(...te))); api.check('overfit', tr[st.deg] < 1e-3 && te[st.deg] > 1); api.check('data', st.deg === 12 && est < 0.01); };
      api.el.append(U.groups(U.slider('fit', { id: 'deg', sym: 'p', label: 'degree', min: 0, max: 15, step: 1, value: st.deg }, (v) => { st.deg = v; draw(); }), U.slider('fit', { id: 'n', sym: 'n', label: 'samples', min: 5, max: 200, step: 1, value: st.n }, (v) => { st.n = v; draw(); }),
        U.slider('fit', { id: 'sig', sym: T`\sigma`, label: 'noise level', min: 0, max: 0.6, step: 0.02, value: st.sigma }, (v) => { st.sigma = v; draw(); }), U.slider('fit', { id: 'om', sym: T`\omega`, label: 'frequency of the target', min: 0.5, max: 3, step: 0.1, value: st.om }, (v) => { st.om = v; draw(); }),
        U.button('Draw a new sample', () => { st.seed++; draw(); })), c1, stats, c2); draw(); } });

  /* ---------- 2. Build with ReLUs ---------- */
  D.add('relu', {
    title: 'Three ReLU units, by hand',
    caption: 'The network is $f(x)=c+\\sum_i a_i\\,\\mathrm{ReLU}(\\pm(x-t_i))$. Each unit adds one kink at $t_i$; its weight $a_i$ sets the change of slope there.',
    missions: [
      { id: 'abs', text: 'Choose the target $|x|$ and match it (error below 0.03).' },
      { id: 'ramp', text: 'Match the ramp. Two units are enough.' },
      { id: 'hat', text: 'Match the hat. It needs all three units.' }],
    build(api) {
      const st = { target: 'abs', c: 0, each: false, u: [{ a: 1, t: 0, left: false }, { a: 0, t: -0.5, left: false }, { a: 0, t: 0.5, left: false }] };
      const TG = { abs: [(x) => Math.abs(x), T`$|x|$`], ramp: [(x) => A.clamp(x + 0.5, 0, 1), T`$\min\bigl(\max(x+\tfrac12,0),1\bigr)$, the ramp`], hat: [(x) => Math.max(0, 1 - 2 * Math.abs(x)), T`$\max(0,1-2|x|)$, the hat`] }, grid = M.linspace(-1, 1, 401);
      const unit = (q) => (x) => q.a * Math.max(0, (q.left ? -1 : 1) * (x - q.t)), net = (x) => st.c + st.u.reduce((s0, q) => s0 + unit(q)(x), 0);
      const arg = (q) => (q.left ? (Math.abs(q.t) < 1e-9 ? '' : tn(q.t)) + '-x' : 'x' + (Math.abs(q.t) < 1e-9 ? '' : P.ts(-q.t)));
      const uTex = (q) => P.tc(q.a) + T`\,\mathrm{ReLU}(` + arg(q) + ')';
      const netTex = (act) => { const parts = act.map((q, i) => ((i || Math.abs(st.c) > 1e-9) && q.a >= 0 ? '+' : '') + uTex(q)); return T`$f(x)=` + (Math.abs(st.c) > 1e-9 || !act.length ? tn(st.c) : '') + parts.join('') + '$'; };
      const stats = U.stats([['err', 'Largest error'], ['kinks', 'Kinks'], ['units', 'Units in use']]), c1 = h('div'); let ch;
      const draw = () => { const f = TG[st.target][0], err = grid.reduce((m, x) => Math.max(m, Math.abs(net(x) - f(x))), 0), act = st.u.filter((q) => Math.abs(q.a) > 1e-9), cols = [2, 3, 'muted'];
        const o = { title: 'Target and network output', x: { label: 'x', min: -1, max: 1 }, y: { min: -0.6, max: 1.8 }, h: 280,
          keyTop: [{ kind: 'none', name: 'network', fn: T`$f(x)=c+\sum_{i=1}^3a_i\,\mathrm{ReLU}\bigl(s_i(x-t_i)\bigr)$, with $s_i=-1$ when unit $i$ faces left` }],
          series: [{ name: 'target', color: 'muted', dash: true, pts: grid.map((x) => [x, f(x)]), fn: TG[st.target][1] }, { name: 'network now', color: 1, pts: grid.map((x) => [x, net(x)]), fn: netTex(act) }]
            .concat(st.each ? act.map((q, i) => ({ name: 'unit ' + (st.u.indexOf(q) + 1), color: cols[i], dash: true, width: 1.4, pts: grid.map((x) => [x, unit(q)(x)]), fn: T`$${uTex(q)}$` })) : []),
          marks: act.map((q) => ({ x: q.t, y: net(q.t), color: 2 })), key: act.length ? [{ kind: 'dot', color: 2, name: 'kinks', fn: T`at $x=t_i$ for each unit in use` }] : [] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ err, kinks: new Set(act.map((q) => q.t)).size, units: act.length }); if (err < 0.03) api.check(st.target, true); };
      const rows = st.u.map((q, i) => U.mark(h('div', { class: 'ctl' }, h('b', { class: 'small' }, 'Unit ' + (i + 1)), U.slider('relu', { id: 'a' + i, sym: 'a_' + (i + 1), label: 'weight', min: -4, max: 4, step: 0.1, value: q.a }, (v) => { q.a = v; draw(); }),
        U.slider('relu', { id: 't' + i, sym: 't_' + (i + 1), label: 'kink', min: -1, max: 1, step: 0.05, value: q.t }, (v) => { q.t = v; draw(); }), U.check('relu', { id: 'l' + i, sym: 's_' + (i + 1) + '=-1', label: 'faces left', value: q.left }, (v) => { q.left = v; draw(); })), { formal: true }));
      api.el.append(U.groups(U.select('relu', { id: 'target', sym: 'f', label: 'target', value: st.target, options: [['abs', 'absolute value'], ['ramp', 'ramp'], ['hat', 'hat']] }, (v) => { st.target = v; draw(); }),
        U.slider('relu', { id: 'c', sym: 'c', label: 'output bias', min: -2, max: 2, step: 0.05, value: 0 }, (v) => { st.c = v; draw(); }), ...rows, U.check('relu', { id: 'each', label: 'Show each unit', value: false }, (v) => { st.each = v; draw(); })), c1, stats); draw(); } });

  /* ---------- 3. Density ---------- */
  const TARGETS = { smooth: (x) => Math.sin(2 * Math.PI * x), kink: (x) => 2 * Math.abs(x - 0.37), cliff: (x) => Math.tanh(40 * (x - 0.5)) };
  const TTEX = { smooth: T`$f(x)=\sin(2\pi x)$`, kink: T`$f(x)=2|x-0.37|$`, cliff: T`$f(x)=\tanh\bigl(40(x-\tfrac12)\bigr)$` };
  const interp = (f, N) => (x) => { const j = Math.min(N - 1, Math.floor(x * N)), a = j / N, b = (j + 1) / N; return f(a) + (f(b) - f(a)) * (x - a) * N; };
  D.add('density', {
    title: 'How many units does a target need?',
    caption: 'A one-hidden-layer ReLU network with $N$ units can draw any continuous piecewise linear function with $N$ pieces; here it interpolates the target on a uniform grid. With a polynomial activation of degree 2 every network is a quadratic, whatever $N$ is.',
    missions: [
      { id: 'smooth', text: 'Approximate the smooth target to within 0.05 using at most 12 ReLU units.' },
      { id: 'cliff', text: 'Now the cliff. Get within 0.05 and note how many units it takes.' },
      { id: 'poly', text: 'Switch to the polynomial activation and raise $N$ to at least 100. Does the error move?' }],
    build(api) {
      const st = { t: 'smooth', N: 4, act: 'relu', knots: false }, grid = M.linspace(0, 1, 2001), c1 = h('div'), stats = U.stats([['err', 'Largest error'], ['units', 'Hidden units']]); let ch;
      const quad = (f) => { const xs = M.linspace(0, 1, 401), G = M.range(3, (a) => M.range(3, (b) => xs.reduce((s0, x) => s0 + Math.pow(x, a + b), 0))), c = M.solve(G, M.range(3, (a) => xs.reduce((s0, x) => s0 + Math.pow(x, a) * f(x), 0))); return (x) => c[0] + c[1] * x + c[2] * x * x; };
      const draw = () => { const f = TARGETS[st.t], g = st.act === 'relu' ? interp(f, st.N) : quad(f), err = grid.reduce((m, x) => Math.max(m, Math.abs(g(x) - f(x))), 0), show = M.linspace(0, 1, 513), relu = st.act === 'relu';
        const o = { title: 'Target and approximant', x: { label: 'x', min: 0, max: 1 }, h: 290,
          series: [{ name: 'target', color: 'muted', dash: true, pts: show.map((x) => [x, f(x)]), fn: TTEX[st.t] },
            { name: relu ? 'ReLU network' : 'best quadratic', color: 1, pts: show.map((x) => [x, g(x)]), fn: relu ? T`the interpolant of $f$ at $x_j=j/N$, a network $c+\sum_{j=1}^Na_j\,\mathrm{ReLU}(x-x_{j-1})$ with $N=${st.N}$ units` : T`$c_0+c_1x+c_2x^2$ closest to $f$ in least squares; with $\sigma(t)=t^2$ every network is a quadratic` }],
          marks: relu && st.knots && st.N <= 64 ? M.range(st.N + 1, (j) => ({ x: j / st.N, y: f(j / st.N), color: 2 })) : [], key: relu && st.knots ? [{ kind: 'dot', color: 2, name: 'grid points', fn: T`$(x_j,f(x_j))$, where the network matches $f$` + (st.N > 64 ? ' (not drawn above 64 units)' : '') }] : [] };
        if (ch) ch.set(o); else ch = P.chart(c1, o); stats.set({ err, units: String(st.N) });
        api.check('smooth', st.t === 'smooth' && st.act === 'relu' && err < 0.05 && st.N <= 12); api.check('cliff', st.t === 'cliff' && st.act === 'relu' && err < 0.05); api.check('poly', st.act === 'poly' && st.N >= 100); };
      api.el.append(U.groups(U.select('density', { id: 't', sym: 'f', label: 'target', value: st.t, options: [['smooth', 'smooth wave'], ['kink', 'kink'], ['cliff', 'cliff']] }, (v) => { st.t = v; draw(); }),
        U.select('density', { id: 'act', sym: T`\sigma`, label: 'activation', value: st.act, options: [['relu', 'ReLU'], ['poly', 'polynomial, degree 2']] }, (v) => { st.act = v; draw(); }),
        U.slider('density', { id: 'N', sym: 'N', label: 'hidden units', min: 1, max: 128, step: 1, value: st.N }, (v) => { st.N = v; draw(); }), U.check('density', { id: 'knots', label: 'Mark the grid points', value: false }, (v) => { st.knots = v; draw(); })), c1, stats); draw(); } });

  /* ---------- 4. Rates ---------- */
  D.add('rates', {
    title: 'Read the rate off the slope',
    caption: 'Largest error of the $N$-piece ReLU interpolant against $N$, on logarithmic axes, for three targets of different smoothness: a smooth wave, a kink $|x-\\tfrac13|$ and a cusp $\\sqrt{|x-\\tfrac13|}$. A straight line of slope $-r$ means error of order $N^{-r}$.',
    missions: [
      { id: 'slope', text: 'What is the slope for the smooth target, to the nearest whole number?', ask: { hint: 'slope', ok: (v) => Math.abs(Math.abs(v) - 2) < 0.3, miss: 'Not yet. Each doubling of N divides the error by how much?' } },
      { id: 'curse', text: 'In dimension $d$, smoothness $s$ needs about $\\varepsilon^{-d/s}$ parameters. How many for $s=2$, $d=10$, $\\varepsilon=0.1$?', ask: { hint: 'count', ok: (v) => Math.abs(v - 1e5) < 5e3, miss: 'Not yet. Use the calculator under the chart.' } },
      { id: 'eps', text: 'Set the target accuracy to 0.001 or smaller and compare the three unit counts.' }],
    build(api) {
      const F = { smooth: TARGETS.smooth, kink: (x) => Math.abs(x - 1 / 3), cusp: (x) => Math.sqrt(Math.abs(x - 1 / 3)) }, names = { smooth: 'smooth wave', kink: 'kink', cusp: 'cusp' }, Ns = [2, 4, 8, 16, 32, 64, 128, 256, 512], grid = M.linspace(0, 1, 12289);
      const FX = { smooth: T`$f(x)=\sin(2\pi x)$`, kink: T`$f(x)=|x-\tfrac13|$`, cusp: T`$f(x)=\sqrt{|x-\tfrac13|}$` };
      const data = {}, line = {}; Object.keys(F).forEach((k) => { data[k] = Ns.map((N) => { const g = interp(F[k], N); return [N, grid.reduce((m, x) => Math.max(m, Math.abs(g(x) - F[k](x))), 0)]; });
        const pts = data[k].slice(-5).map((p) => [Math.log(p[0]), Math.log(p[1])]), mx = pts.reduce((a, p) => a + p[0], 0) / 5, my = pts.reduce((a, p) => a + p[1], 0) / 5, sl = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + Math.pow(p[0] - mx, 2), 0); line[k] = { sl, b: my - sl * mx }; });
      const st = { eps: 0.01, s: 2, d: 10, lines: false }, c1 = h('div'), stats = U.stats([['smooth', 'Units, smooth wave'], ['kink', 'Units, kink'], ['cusp', 'Units, cusp'], ['calc', 'Parameters in dimension d']]); let ch;
      const draw = () => { const o = { title: 'Error against number of units', x: { label: 'units N', log: true }, y: { label: 'largest error', log: true }, h: 300, hlines: [{ y: st.eps, label: 'target accuracy', name: 'target accuracy', fn: T`$\varepsilon=${P.tn(st.eps, 4)}$` }],
          keyTop: [{ kind: 'none', name: 'each curve', fn: T`$\|f-g_N\|_\infty$ on $[0,1]$, $g_N$ the interpolant of $f$ on $N$ equal pieces (a ReLU network with $N$ units)` }],
          series: Object.keys(F).map((k, i) => ({ name: names[k], color: i + 1, mode: 'both', pts: data[k], fn: FX[k] })).concat(st.lines ? Object.keys(F).map((k, i) => ({ name: 'fitted line, ' + names[k], color: i + 1, dash: true, width: 1.2, pts: Ns.map((N) => [N, Math.exp(line[k].b + line[k].sl * Math.log(N))]), fn: T`$CN^{-r}$ with $r=${tn(-line[k].sl, 2)}$, fitted to the last five points` })) : []) };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        const need = (k) => U.count(Math.ceil(Math.exp((Math.log(st.eps) - line[k].b) / line[k].sl))); stats.set({ smooth: need('smooth'), kink: need('kink'), cusp: need('cusp'), calc: pow10(-Math.log10(st.eps) * st.d / st.s) }); api.check('eps', st.eps <= 0.00101); };
      api.el.append(c1, U.groups(U.slider('rates', { id: 'eps', sym: T`\varepsilon`, label: 'target accuracy', min: 1e-4, max: 0.1, log: true, value: st.eps }, (v) => { st.eps = v; draw(); }),
        U.slider('rates', { id: 's', sym: 's', label: 'smoothness, for the calculator', min: 1, max: 8, step: 1, value: st.s }, (v) => { st.s = v; draw(); }), U.slider('rates', { id: 'd', sym: 'd', label: 'dimension, for the calculator', min: 1, max: 50, step: 1, value: st.d }, (v) => { st.d = v; draw(); }),
        U.check('rates', { id: 'lines', label: 'Show the fitted lines', value: false }, (v) => { st.lines = v; draw(); })), stats); draw(); } });

  /* ---------- 5. Depth ---------- */
  const tent = (x) => (x < 0.5 ? 2 * x : 2 - 2 * x), tentK = (x, k) => { for (let i = 0; i < k; i++) x = tent(x); return x; };
  D.add('depth', {
    title: 'Sawtooth and squaring',
    caption: 'Composing the tent map $\\Delta$ with itself $k$ times costs $2k$ ReLU units and makes $2^k$ linear pieces. Subtracting scaled sawtooths from $x$ approximates $x^2$: $f_m(x)=x-\\sum_{s\\le m}4^{-s}\\Delta^{\\circ s}(x)$.',
    missions: [
      { id: 'pieces', text: 'Make a sawtooth with 64 linear pieces.' },
      { id: 'square', text: 'Switch to squaring and get the error below 0.0001.' },
      { id: 'shallow', text: 'How many units would one hidden layer need to match the $k=8$ sawtooth exactly?', ask: { hint: 'units', ok: (v) => v === 255, miss: 'Not yet. One unit per kink.' } }],
    build(api) {
      const st = { mode: 'saw', k: 3, m: 2, ref: true }, grid = M.linspace(0, 1, 2049), c1 = h('div'), stats = U.stats([['a', ''], ['b', ''], ['c', '']]); let ch;
      const lab = stats.querySelectorAll('.stat span'), sq = (x, m) => { let v = x, t = x; for (let s0 = 1; s0 <= m; s0++) { t = tent(t); v -= t / Math.pow(4, s0); } return v; };
      const kS = U.slider('depth', { id: 'k', sym: 'k', label: 'compositions', min: 1, max: 8, step: 1, value: st.k }, (v) => { st.k = v; draw(); }), mS = U.slider('depth', { id: 'm', sym: 'm', label: 'terms', min: 0, max: 8, step: 1, value: st.m }, (v) => { st.m = v; draw(); });
      const refC = U.check('depth', { id: 'ref', label: 'Show the reference curve', value: true }, (v) => { st.ref = v; draw(); });
      function draw() { kS.hidden = st.mode !== 'saw'; mS.hidden = st.mode === 'saw'; let o;
        if (st.mode === 'saw') { o = { title: 'The k-fold tent map', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: 1 }, h: 290,
            series: (st.ref ? [{ name: 'one tent', color: 'muted', dash: true, pts: [[0, 0], [0.5, 1], [1, 0]], fn: T`$\Delta(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\tfrac12)$` }] : []).concat([{ name: 'k-fold tent map', color: 1, pts: grid.map((x) => [x, tentK(x, st.k)]), fn: T`$\Delta^{\circ k}=\Delta\circ\cdots\circ\Delta$, $k=${st.k}$` }]) };
          lab[0].textContent = 'Linear pieces'; lab[1].textContent = 'Units, deep network'; lab[2].textContent = 'Units, one hidden layer'; stats.set({ a: String(Math.pow(2, st.k)), b: String(2 * st.k), c: String(Math.pow(2, st.k) - 1) }); api.check('pieces', st.k === 6); }
        else { const err = grid.reduce((mx, x) => Math.max(mx, Math.abs(x * x - sq(x, st.m))), 0); o = { title: 'Approximating the square', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: 1 }, h: 290,
            series: (st.ref ? [{ name: 'x squared', color: 'muted', dash: true, pts: grid.filter((_, i) => i % 8 === 0).map((x) => [x, x * x]), fn: T`$x^2$` }] : []).concat([{ name: 'network with m terms', color: 1, pts: grid.filter((_, i) => i % 4 === 0).map((x) => [x, sq(x, st.m)]), fn: T`$f_m(x)=x-\sum_{s=1}^m4^{-s}\Delta^{\circ s}(x)$, $m=${st.m}$` }]) };
          lab[0].textContent = 'Largest error'; lab[1].textContent = 'Predicted, 4^-(m+1)'; lab[2].textContent = 'Hidden layers'; stats.set({ a: err, b: Math.pow(4, -(st.m + 1)), c: String(st.m) }); api.check('square', err < 1e-4); }
        if (ch) ch.set(o); else ch = P.chart(c1, o); }
      const modeSeg = U.mark(h('div', { class: 'pick' }, h('span', null, 'construction'), U.seg([['saw', 'Sawtooth'], ['square', 'Squaring']], st.mode, (v) => { st.mode = v; draw(); })), { formal: true });
      api.el.append(U.groups(modeSeg, kS, mS, refC), c1, stats); draw(); } });

  /* ---------- 6. Dimension ---------- */
  D.add('dimension', {
    title: 'What a grid costs in high dimension',
    caption: 'Cells a uniform grid needs to approximate every 1-Lipschitz function on $[0,1]^d$ to accuracy $\\varepsilon$, namely $(\\sqrt d/2\\varepsilon)^d$, against the $4(rC_f)^2/\\varepsilon^2$ units of Barron\'s theorem ($rC_f=1$ at the start). The vertical axis is the exponent: 80 means $10^{80}$.',
    missions: [
      { id: 'atoms', text: 'At accuracy 0.1, find the smallest dimension where the grid needs more than $10^{80}$ cells.' },
      { id: 'gap', text: 'Make the grid need at least $10^{50}$ times more than the Barron network.' },
      { id: 'barron', text: 'With $r=C_f=1$, how many units does Barron\'s bound need for squared error 0.01?', ask: { hint: 'units', ok: (v) => Math.abs(v - 400) <= 20, miss: 'Not yet. Squared error is at most (2rC)^2 / n.' } }],
    build(api) {
      const st = { d: 10, eps: 0.1, rc: 1, dmax: 100 }, gExp = (d, e) => Math.max(0, d * Math.log10(Math.sqrt(d) / (2 * e))), bExp = (e) => Math.log10(4 * st.rc * st.rc / (e * e)); let dstar = 1; while (gExp(dstar, 0.1) <= 80) dstar++;
      const c1 = h('div'), stats = U.stats([['grid', 'Grid cells'], ['barron', 'Barron units'], ['ratio', 'Grid / Barron']]); let ch;
      const draw = () => { const g = gExp(st.d, st.eps), b = bExp(st.eps), xmax = Math.max(st.dmax, st.d), ytop = xmax > 100 ? 1000 : 200, o = { title: 'Exponent of the count against dimension', x: { label: 'dimension d', min: 1, max: xmax }, y: { label: 'log10 of the count', min: 0, max: ytop }, h: 300,
          hlines: [{ y: 80, label: 'about 10^80: atoms in the observable universe', name: 'atoms', fn: T`$80$: about $10^{80}$ atoms in the observable universe` }], marks: [{ x: st.d, y: Math.min(g, ytop), label: 'd = ' + st.d }],
          series: [{ name: 'grid cells', color: 1, pts: M.range(xmax, (i) => [i + 1, Math.min(gExp(i + 1, st.eps), ytop)]), fn: T`$\log_{10}\bigl(\sqrt d/2\varepsilon\bigr)^d$, $\varepsilon=${tn(st.eps, 3)}$` }, { name: 'Barron units', color: 2, pts: [[1, b], [xmax, b]], fn: T`$\log_{10}\bigl(4(rC_f)^2/\varepsilon^2\bigr)$, the same in every dimension; $rC_f=${tn(st.rc)}$` }] };
        if (ch) ch.set(o); else ch = P.chart(c1, o); stats.set({ grid: pow10(g), barron: U.count(4 * st.rc * st.rc / (st.eps * st.eps)), ratio: pow10(g - b) });
        api.check('atoms', Math.abs(st.eps - 0.1) < 0.006 && st.d === dstar); api.check('gap', g - b >= 50); };
      api.el.append(U.groups(U.slider('dimension', { id: 'd', sym: 'd', label: 'dimension', min: 1, max: 300, step: 1, value: st.d }, (v) => { st.d = v; draw(); }),
        U.slider('dimension', { id: 'eps', sym: T`\varepsilon`, label: 'accuracy', min: 0.01, max: 0.5, log: true, value: st.eps, fmt: (v) => v.toFixed(3) }, (v) => { st.eps = v; draw(); }),
        U.slider('dimension', { id: 'rc', sym: 'rC_f', label: 'Barron constant times radius', min: 0.25, max: 4, log: true, value: st.rc, fmt: (v) => v.toFixed(2) }, (v) => { st.rc = v; draw(); }),
        U.select('dimension', { id: 'dmax', label: 'Dimensions shown', value: '100', options: [['100', 'up to 100'], ['300', 'up to 300']] }, (v) => { st.dmax = +v; draw(); })), c1, stats); draw(); } });
})();
