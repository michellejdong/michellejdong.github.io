/* Interactive illustrations, Part III: units 7 (gradient descent), 8 (acceleration), 9 (SGD), 10 (saddles).
   Each one lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, s = A.s, T = String.raw;
  const lin = I.lin, num = I.num, tn = P.tn;
  const steps6 = (rho) => (rho >= 1 ? Infinity : Math.ceil(Math.log(1e6) / -Math.log(rho)));
  const k1 = (v) => num(v, 1);

  /* 7.1 The descent lemma: the quadratic upper bound and where one gradient step lands. */
  I.add('descent', (host, k) => {
    const f = (x) => 0.5 * x * x + 0.6 * Math.cos(1.5 * x), df = (x) => x - 0.9 * Math.sin(1.5 * x), Ltrue = 2.35, xs = lin(-1, 3.4, 221);
    const x0 = k.slider({ id: 'x', sym: 'x_k', label: 'current point', min: -0.5, max: 3.2, step: 0.01, value: 2.3 }), c = k.slider({ id: 'c', sym: T`\eta L`, label: 'step size times L', min: 0.1, max: 2.4, step: 0.01, value: 1 }),
      LS = k.slider({ id: 'L', sym: 'L', label: 'smoothness constant used', min: 0.5, max: 4, step: 0.05, value: 2.35 }), tan = k.check({ id: 'tan', label: 'Show the tangent line', value: false });
    k.row(x0, c, LS, tan); const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const xk = x0.val(), L = LS.val(), eta = c.val() / L, g = df(xk), xn = xk - eta * g, q = (y) => f(xk) + g * (y - xk) + 0.5 * L * (y - xk) ** 2, act = f(xk) - f(xn), gu = eta * (1 - L * eta / 2) * g * g;
      const below = xs.some((y) => q(y) < f(y) - 1e-9);
      ch.set({ title: 'An L-smooth function, its quadratic upper bound at the current point, and one gradient step', x: { label: 'x', min: -1, max: 3.4 }, y: { min: 0, max: 5 },
        series: [{ name: 'f', color: 'ink', width: 2.5, pts: xs.map((x) => [x, f(x)]), fn: T`$f(x)=\tfrac12x^2+0.6\cos(1.5x)$, which is $L$-smooth exactly for $L\ge2.35$` },
          { name: 'quadratic bound', color: 2, dash: true, pts: xs.map((y) => [y, q(y)]), fn: T`$f(x_k)+f'(x_k)(y-x_k)+\tfrac L2(y-x_k)^2$ with $L=${tn(L)}$` }]
          .concat(tan.val() ? [{ name: 'tangent', color: 3, dash: true, pts: xs.map((y) => [y, f(xk) + g * (y - xk)]), fn: T`$f(x_k)+f'(x_k)(y-x_k)$` }] : []),
        marks: [{ x: xk, y: f(xk), color: 'ink', label: 'x\u2096', name: 'current point', fn: T`$x_k=${tn(xk)}$` }, { x: xn, y: Math.max(0, f(xn)), label: 'x\u2096\u208A\u2081', name: 'after one step', fn: T`$x_{k+1}=x_k-\eta f'(x_k)=${tn(xn)}$, $\eta=${tn(c.val())}/L$` }] });
      out.say(T`$\eta=${num(c.val(), 2)}/L$: the loss falls by **${num(act, 3)}**; the lemma guarantees $\eta(1-\tfrac{L\eta}2)\,f'(x_k)^2=${num(gu, 3)}$.` + (below ? T` With $L=${tn(L)}$ below the true constant 2.35 the parabola dips under $f$: it is no longer an upper bound, and the guarantee can fail.` : c.val() > 2 ? T` Beyond $\eta=2/L$ the guarantee is negative: the step can overshoot the parabola's valley.` : Math.abs(c.val() - 1) < 1e-9 ? T` At $\eta=1/L$ the step lands at the parabola's minimum, the largest guaranteed decrease $f'(x_k)^2/2L$.` : '')); });
  });

  /* 7.1 Gradient descent finds stationary points: the smallest squared gradient against (f(x0) - f*)/(eta(1 - L eta/2) K). */
  I.add('stationary', (host, k) => {
    const f = (x) => 0.5 * x * x + 0.5 * Math.sin(3 * x) + 0.1 * Math.cos(7 * x), df = (x) => x + 1.5 * Math.cos(3 * x) - 0.7 * Math.sin(7 * x), L = 1 + 4.5 + 4.9;
    const grid = lin(-6, 6, 12001), fstar = Math.min(...grid.map(f));
    let KM = 1000; const x0 = k.slider({ id: 'x', sym: 'x_0', label: 'start', min: -5, max: 5, step: 0.05, value: 4.2 }), c = k.slider({ id: 'c', sym: T`\eta L`, label: 'step size times L', min: 0.1, max: 1.9, step: 0.05, value: 1 });
    k.row(x0, c, k.seg('Steps shown', [['1000', 'up to 1000'], ['10000', 'up to 10000']], '1000', (v) => { KM = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { let x = x0.val(); const eta = c.val() / L, f0 = f(x), mins = [], Ks = I.logs(1, KM, 44).map(Math.round).filter((v, i, a) => !i || v !== a[i - 1]); let best = Infinity;
      for (let K = 1; K <= KM; K++) { const g = df(x); best = Math.min(best, g * g); mins.push(best); x -= eta * g; }
      const cst = (f0 - fstar) / (eta * (1 - L * eta / 2));
      ch.set({ title: 'Smallest squared gradient among the first K steps', x: { label: 'steps K', log: true, min: 1, max: KM }, y: { log: true, min: 1e-12, max: 1e3, floor: 1e-12 },
        series: [{ name: 'smallest squared gradient', color: 1, width: 2.5, pts: Ks.map((K) => [K, Math.max(mins[K - 1], 1e-13)]), fn: T`$\min_{k<K}|f'(x_k)|^2$ along $x_{k+1}=x_k-\eta f'(x_k)$, for $f(x)=\tfrac12x^2+\tfrac12\sin3x+0.1\cos7x$` },
          { name: 'bound', color: 2, dash: true, pts: Ks.map((K) => [K, cst / K]), fn: T`$\dfrac{f(x_0)-f^\star}{\eta(1-L\eta/2)\,K}$ with $L=${k1(L)}$, $\eta=${tn(c.val())}/L$; at $\eta=1/L$ it is $2L(f(x_0)-f^\star)/K$` }] });
      out.say(T`Here $f(x_0)-f^\star=${num(f0 - fstar, 3)}$. Gradient descent ends near $x=${num(x, 3)}$, a ${f(x) - fstar < 1e-6 ? 'global' : 'local'} minimum with $f=${num(f(x), 3)}$. The bound holds at every $K$ but says only that gradients become small: from some starts the iterate settles in a local minimum that is not the global one.`); });
  });

  /* 7.2 The sublinear rate on a convex quadratic with eigenvalues decaying to 0. */
  I.add('rate1k', (host, k) => {
    const p = k.slider({ id: 'p', sym: 'p', label: 'decay of the eigenvalues', min: 0.5, max: 3, step: 0.1, value: 1.5 }), nS = k.slider({ id: 'n', sym: 'n', label: 'dimension', min: 10, max: 1000, value: 400, log: true, int: true, step: 0.00001 }),
      c = k.slider({ id: 'c', sym: T`\eta L`, label: 'step size times L', min: 0.1, max: 1, step: 0.05, value: 1 }), bnd = k.check({ id: 'bnd', label: 'Show the bound', value: true });
    k.row(p, nS, c, bnd); const ch = k.chart({ h: 250 }), out = k.read(), Ks = I.logs(1, 10000, 50).map(Math.round).filter((v, i, a) => !i || v !== a[i - 1]);
    k.on(() => { const pv = p.val(), N = nS.val(), eta = c.val(), lam = M.range(N, (i) => Math.pow(i + 1, -pv)), x0 = 1 / Math.sqrt(N), gap = (K) => lam.reduce((t, l) => t + 0.5 * l * x0 * x0 * Math.pow(1 - eta * l, 2 * K), 0);
      ch.set({ title: 'Gap f(x\u2096) \u2212 f* of gradient descent on a convex quadratic (L = 1)', x: { label: 'step k', log: true, min: 1, max: 10000 }, y: { log: true, min: 1e-8, max: 1, floor: 1e-8 },
        series: [{ name: 'gradient descent', color: 1, width: 2.5, pts: Ks.map((K) => [K, gap(K)]), fn: T`$f(x_k)-f^\star=\sum_{i=1}^n\tfrac12\lambda_i(1-\eta\lambda_i)^{2k}x_{0,i}^2$ with $\lambda_i=i^{-p}$, $x_{0,i}=1/\sqrt n$; $p=${tn(pv, 1)}$, $n=${N}$, $\eta=${tn(eta)}$` }]
          .concat(bnd.val() ? [{ name: 'bound', color: 2, dash: true, pts: Ks.map((K) => [K, 1 / (2 * eta * K)]), fn: T`$\|x_0-x^\star\|^2/(2\eta k)$, which is $L\|x_0-x^\star\|^2/2k$ at $\eta=1/L$` }] : []) });
      out.say(T`$L=1$, $\|x_0-x^\star\|=1$, ${N} eigenvalues down to $${I.sci(lam[N - 1])}$, so $\mu$ is tiny and only the $1/k$ rate applies. After $10^4$ steps the gap is **$${I.sci(gap(10000))}$**, under the bound $${I.sci(1 / (2 * eta * 10000))}$. Each digit of accuracy costs ten times the steps.`); });
  });

  /* 7.3 Contraction factors |1 - eta lambda| across the spectrum of a quadratic. */
  I.add('contract', (host, k) => {
    const kap = k.slider({ id: 'k', sym: T`\kappa`, label: 'condition number', min: 1.5, max: 1000, value: 10, log: true, step: 0.001, fmt: k1 }), c = k.slider({ id: 'c', sym: T`\eta L`, label: 'step size times L', min: 0.05, max: 2.3, step: 0.01, value: 1 }),
      ref = k.check({ id: 'ref', label: 'Show the best constant step', value: true });
    k.row(kap, c, ref, k.button('Use the best constant step', () => { const kv = kap.val(); c.set(+(2 / (1 + 1 / kv)).toFixed(2)); })); const ch = k.chart({ h: 240 }), out = k.read();
    k.on(() => { const kv = kap.val(), mu = 1 / kv, eta = c.val(), ls = lin(mu, 1, 200), rho = Math.max(Math.abs(1 - eta * mu), Math.abs(1 - eta)), best = (kv - 1) / (kv + 1);
      ch.set({ title: 'Factor by which each eigen-direction shrinks per step (L = 1, \u03BC = 1/\u03BA)', x: { label: 'eigenvalue \u03BB', min: mu, max: 1 }, y: { label: '|1 \u2212 \u03B7\u03BB|', min: 0, max: 1.4 },
        series: [{ name: 'this step', color: 1, width: 2.5, pts: ls.map((l) => [l, Math.abs(1 - eta * l)]), fn: T`$|1-\eta\lambda|$ for $\lambda\in[\mu,L]$, $\eta=${tn(eta)}$, $\mu=1/\kappa=${tn(mu, 4)}$` }]
          .concat(ref.val() ? [{ name: 'best constant step', color: 2, dash: true, pts: ls.map((l) => [l, Math.abs(1 - 2 / (1 + mu) * l)]), fn: T`$\bigl|1-\tfrac{2}{L+\mu}\lambda\bigr|$` }] : []), hlines: [{ y: 1, label: 'above 1: diverges', name: 'no contraction', fn: T`$|1-\eta\lambda|=1$` }] });
      out.say(T`Worst factor $\max_\lambda|1-\eta\lambda|=$ **${num(rho, 4)}**, so about **${isFinite(steps6(rho)) ? steps6(rho).toLocaleString('en-US') : 'never'}** steps to gain six digits. The best constant step gives $(\kappa-1)/(\kappa+1)=${num(best, 4)}$, ${steps6(best).toLocaleString('en-US')} steps: the flat direction ($\lambda=\mu$) sets the pace and the steep one ($\lambda=L$) caps the step.`); });
  });

  /* 7.4 A non-convex function that satisfies the PL inequality: x^2 + a sin^2 x. */
  I.add('pl', (host, k) => {
    const x0 = k.slider({ id: 'x', sym: 'x_0', label: 'start', min: -6, max: 6, step: 0.05, value: 5.2 }), aS = k.slider({ id: 'a', sym: 'a', label: 'height of the wiggles', min: 0, max: 5, step: 0.1, value: 3 }),
      c = k.slider({ id: 'c', sym: T`\eta L`, label: 'step size times L', min: 0.1, max: 1.9, step: 0.05, value: 1 });
    k.row(x0, aS, c); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), grid = lin(-6, 6, 241), fine = lin(-6, 6, 2401).filter((x) => Math.abs(x) > 1e-3);
    k.on(() => { const a = aS.val(), f = (x) => x * x + a * Math.sin(x) ** 2, df = (x) => 2 * x + a * Math.sin(2 * x), L = 2 + 2 * a, mu = Math.min(...fine.map((x) => 0.5 * df(x) ** 2 / f(x))), eta = c.val() / L, q = 1 - 2 * mu * eta * (1 - L * eta / 2);
      let x = x0.val(); const f0 = f(x), run = []; for (let t = 0; t <= 60; t++) { run.push([t, Math.max(f(x), 1e-16)]); x -= eta * df(x); }
      c1.set({ title: 'f(x) = x\u00B2 + a sin\u00B2 x', x: { label: 'x', min: -6, max: 6 }, y: { min: 0, max: 40 }, series: [{ name: 'f', color: 'ink', width: 2.5, pts: grid.map((v) => [v, f(v)]), fn: T`$f(x)=x^2+a\sin^2x$, $a=${tn(a, 1)}$; $f^\star=0$` }], marks: [{ x: x0.val(), y: f0, name: 'start', fn: T`$x_0=${tn(x0.val())}$` }] });
      c2.set({ title: 'Gradient descent from x\u2080', x: { label: 'step k', min: 0, max: 60 }, y: { log: true, min: 1e-14, max: 100, floor: 1e-14 },
        series: [{ name: 'gradient descent', color: 1, width: 2.5, mode: 'both', r: 2, pts: run, fn: T`$f(x_k)-f^\star$, $x_{k+1}=x_k-\eta f'(x_k)$, $\eta=${tn(c.val())}/L$, $L=2+2a$` },
          { name: 'PL bound', color: 2, dash: true, pts: run.map((r) => [r[0], f0 * Math.pow(q, r[0])]), fn: T`$\bigl(1-2\mu\eta(1-\tfrac{L\eta}2)\bigr)^k\,(f(x_0)-f^\star)$, $\mu\approx${tn(mu, 3)}$` }] });
      out.say(T`$f''(x)=2+2a\cos2x$ is ${a > 1 ? 'negative in places' : 'positive everywhere for $a\\le1$'}, and $L=${tn(L)}$. Yet $\tfrac12f'(x)^2\ge\mu f(x)$ everywhere with $\mu\approx$ **${num(mu, 3)}** (the smallest ratio on a fine grid), so the loss falls at least by the factor $${num(q, 4)}$ per step from any start: a straight line on the logarithmic axis.`); });
  });

  /* 7.5 Loss after K steps against the step size on a quadratic: the stability threshold 2/L. */
  I.add('stepsize', (host, k) => {
    const K = k.slider({ id: 'k', sym: 'K', label: 'steps', min: 1, max: 300, value: 30, log: true, int: true, step: 0.00001 }), kap = k.slider({ id: 'kap', sym: T`\kappa`, label: 'condition number', min: 2, max: 1000, value: 20, log: true, step: 0.001, fmt: k1 }),
      marks = k.check({ id: 'marks', label: 'Mark 1/L, 2/(L + \u03BC) and 2/L', value: true });
    k.row(K, kap, marks); const ch = k.chart({ h: 250 }), out = k.read(), es = lin(0.02, 2.4, 240);
    k.on(() => { const Kv = K.val(), kv = kap.val(), lam = I.logs(1 / kv, 1, 24), loss = (e) => lam.reduce((t, l) => t + 0.5 * l * Math.pow(1 - e * l, 2 * Kv), 0) / lam.length;
      const pts = es.map((e) => [e, Math.max(loss(e), 1e-30)]), b = pts.reduce((m, q) => (q[1] < m[1] ? q : m));
      ch.set({ title: 'Loss after K steps of gradient descent on a quadratic with eigenvalues in [1/\u03BA, 1]', x: { label: 'step size \u03B7 (L = 1)', min: 0, max: 2.4 }, y: { log: true, min: 1e-12, max: 1e6, floor: 1e-12 },
        series: [{ name: 'loss after K steps', color: 1, width: 2.5, pts, fn: T`$\frac1{24}\sum_{i=1}^{24}\tfrac12\lambda_i(1-\eta\lambda_i)^{2K}$, $\lambda_i$ spaced evenly on a log scale in $[1/\kappa,1]$, from $x_0=(1,\dots,1)$; $K=${Kv}$, $\kappa=${tn(kv, 1)}$` }],
        vlines: marks.val() ? [{ x: 1, label: '1/L', name: '1/L', fn: T`$\eta=1/L=1$` }, { x: 2 / (1 + 1 / kv), label: '2/(L+\u03BC)', row: 1, name: '2/(L + \u03BC)', fn: T`$\eta=2/(L+\mu)=${tn(2 / (1 + 1 / kv), 3)}$` }, { x: 2, label: '2/L', name: '2/L', fn: T`$\eta=2/L=2$` }] : [] });
      out.say(T`After $K=${Kv}$ steps the best step on this grid is $\eta\approx$ **${num(b[0], 2)}**, loss $${I.sci(b[1])}$. Past $\eta=2/L$ the steep direction grows by $|1-\eta L|>1$ per step and the loss explodes.`); });
  });

  /* 8.1 The chain function behind the lower bound: each gradient step reaches one more coordinate. */
  I.add('chain', (host, k) => {
    const K = k.slider({ id: 'k', sym: 'k', label: 'steps', min: 0, max: 40, step: 1, value: 6, int: true }), pS = k.slider({ id: 'p', sym: 'p', label: 'dimension', min: 11, max: 81, step: 2, value: 41, int: true }),
      minS = k.check({ id: 'min', label: 'Show the minimizer', value: true });
    k.row(K, pS, minS); const svg = k.svg(640, 230, 'Coordinates of the iterate and of the minimizer'), key = k.plotted(null, 'Drawn'), out = k.read();
    k.on(() => { const p = pS.val(), xs = M.range(p, (i) => 1 - (i + 1) / (p + 1)), Ax = (x) => x.map((v, i) => 2 * v - (i ? x[i - 1] : 0) - (i < p - 1 ? x[i + 1] : 0)), f = (x) => { const a = Ax(x); return 0.25 * (0.5 * x.reduce((t, v, i) => t + v * a[i], 0) - x[0]); };
      const fs = -xs[0] / 8, R2 = xs.reduce((t, v) => t + v * v, 0), kv = K.val(); let x = new Array(p).fill(0); for (let t = 0; t < kv; t++) { const g = Ax(x).map((v, i) => 0.25 * (v - (i ? 0 : 1))); x = x.map((v, i) => v - g[i]); }
      const nz = x.filter((v) => Math.abs(v) > 1e-15).length, gap = f(x) - fs, lb = 3 * R2 / (32 * (kv + 1) ** 2), bw = 600 / p, kids = [];
      xs.forEach((v, i) => { const hx = 20 + i * bw; if (minS.val()) kids.push(s('rect', { class: 'barm', x: hx + 1, y: 200 - v * 170, width: Math.max(1, bw - 2), height: v * 170, opacity: 0.55 })); kids.push(s('rect', { class: 'bar1', x: hx + Math.min(3, bw * 0.2), y: 200 - Math.max(0, x[i]) * 170, width: Math.max(1, bw - 2 * Math.min(3, bw * 0.2)), height: Math.max(0, x[i]) * 170 })); });
      kids.push(s('line', { class: 'line', x1: 20, x2: 620, y1: 200, y2: 200 }), s('text', { x: 20, y: 220 }, 'coordinate 1'), s('text', { x: 620, y: 220, 'text-anchor': 'end' }, 'coordinate ' + p));
      svg.replaceChildren(...kids);
      key.set([minS.val() ? { kind: 'area', color: 'var(--rule2)', name: 'grey bars', fn: T`the minimizer, $x^\star_i=1-\frac i{p+1}$ for $i=1,\dots,${p}$` } : null,
        { kind: 'area', color: 'var(--s1)', name: 'colored bars', fn: T`the iterate $x_k$, $k=${kv}$, of $x_{k+1}=x_k-\tfrac1L\nabla f(x_k)$ from $x_0=0$` },
        { kind: 'none', name: 'function', fn: T`$f(x)=\tfrac L4\bigl(\tfrac12x^\top Ax-x_1\bigr)$, $A$ tridiagonal with 2 on the diagonal and $-1$ beside it, $L=1$` }]);
      out.say(T`After $k=${kv}$ steps from $x_0=0$ exactly **${nz}** coordinates are non-zero: the gradient of this chain reaches one coordinate further per step, whatever the method. Gap $f(x_k)-f^\star=${num(gap, 5)}$` + (kv <= (p - 1) / 2 ? T`, at least the lower bound $3L\|x_0-x^\star\|^2/32(k+1)^2=${num(lb, 5)}$, valid while $k\le(p-1)/2$.` : T`; the lower bound only holds for $k\le(p-1)/2=${(p - 1) / 2}$.`)); });
  });

  /* 8.2 Heavy ball: the spectral radius is flat across the spectrum when the parameters are tuned. */
  I.add('hb', (host, k) => {
    const kap = k.slider({ id: 'k', sym: T`\kappa`, label: 'condition number', min: 2, max: 1000, value: 100, log: true, step: 0.001, fmt: k1 }), tune = k.slider({ id: 'b', sym: T`\beta`, label: 'momentum, \u00D7 tuned value', min: 0, max: 1.15, step: 0.01, value: 1 }),
      at = k.slider({ id: 'a', sym: T`\alpha`, label: 'step, \u00D7 tuned value', min: 0.5, max: 1.3, step: 0.01, value: 1 }), gdS = k.check({ id: 'gd', label: 'Show gradient descent', value: true });
    k.row(kap, tune, at, gdS); const ch = k.chart({ h: 250 }), out = k.read();
    const rhoHB = (l, a, b) => { const tr = 1 + b - a * l, disc = tr * tr - 4 * b; return disc < 0 ? Math.sqrt(b) : Math.max(Math.abs((tr + Math.sqrt(disc)) / 2), Math.abs((tr - Math.sqrt(disc)) / 2)); };
    k.on(() => { const kv = kap.val(), mu = 1 / kv, sk = Math.sqrt(kv), a = 4 / (1 + Math.sqrt(mu)) ** 2 * at.val(), bt = ((sk - 1) / (sk + 1)) ** 2 * tune.val(), ls = I.logs(mu, 1, 200);
      const hb = ls.map((l) => [l, rhoHB(l, a, bt)]), gd = ls.map((l) => [l, Math.abs(1 - 2 / (1 + mu) * l)]), wH = Math.max(...hb.map((q) => q[1])), wG = (kv - 1) / (kv + 1);
      ch.set({ title: 'Asymptotic contraction per step for each eigenvalue (L = 1)', x: { label: 'eigenvalue \u03BB', log: true, min: mu, max: 1 }, y: { min: 0, max: 1.2 },
        series: [{ name: 'heavy ball', color: 1, width: 2.5, pts: hb, fn: T`spectral radius of $\begin{pmatrix}1+\beta-\alpha\lambda&-\beta\\1&0\end{pmatrix}$, $\alpha=${tn(a, 3)}$, $\beta=${tn(bt, 4)}$` }]
          .concat(gdS.val() ? [{ name: 'gradient descent', color: 2, pts: gd, fn: T`$|1-\eta\lambda|$ with $\eta=2/(L+\mu)$` }] : []), hlines: [{ y: 1, label: 'diverges above', name: 'no contraction', fn: T`factor 1` }] });
      out.say(T`Worst factor: heavy ball **${num(wH, 4)}** (${isFinite(steps6(wH)) ? steps6(wH).toLocaleString('en-US') : 'never'} steps for six digits), gradient descent ${num(wG, 4)} (${steps6(wG).toLocaleString('en-US')} steps). Tuned ($\alpha=4/(\sqrt L+\sqrt\mu)^2$, $\beta=((\sqrt\kappa-1)/(\sqrt\kappa+1))^2$), every eigenvalue gets roots of modulus $\sqrt\beta$: $\sqrt\kappa$ in place of $\kappa$.`); });
  });

  /* 8.3 Nesterov against gradient descent on a convex quadratic, with both bounds. */
  I.add('nesterov', (host, k) => {
    const p = k.slider({ id: 'p', sym: 'p', label: 'decay of the eigenvalues', min: 1, max: 3, step: 0.1, value: 2 }), nS = k.slider({ id: 'n', sym: 'n', label: 'dimension', min: 20, max: 600, step: 10, value: 300, int: true }),
      bnd = k.check({ id: 'bnd', label: 'Show the two bounds', value: true });
    k.row(p, nS, bnd); const ch = k.chart({ h: 260 }), out = k.read(), KM = 3000, Ks = I.logs(1, KM, 60).map(Math.round).filter((v, i, a) => !i || v !== a[i - 1]);
    k.on(() => { const N = nS.val(), lam = M.range(N, (i) => Math.pow(i + 1, -p.val())), x0 = 1 / Math.sqrt(N), gapOf = (x) => lam.reduce((t, l, i) => t + 0.5 * l * x[i] * x[i], 0);
      let g = new Array(N).fill(x0), xn = g.slice(), xp = g.slice(); const G = [gapOf(g)], Nn = [gapOf(xn)];
      for (let kk = 1; kk <= KM; kk++) { g = g.map((v, i) => v - lam[i] * v); const b = (kk - 1) / (kk + 2), y = xn.map((v, i) => v + b * (v - xp[i])); xp = xn; xn = y.map((v, i) => v - lam[i] * v); G.push(gapOf(g)); Nn.push(gapOf(xn)); }
      ch.set({ title: 'Gap f(x\u2096) \u2212 f* on a convex quadratic (L = 1, \u2016x\u2080 \u2212 x*\u2016 = 1)', x: { label: 'step k', log: true, min: 1, max: KM }, y: { log: true, min: 1e-10, max: 1, floor: 1e-10 },
        keyTop: [{ kind: 'none', name: 'function', fn: T`$f(x)=\sum_{i=1}^n\tfrac12\lambda_ix_i^2$, $\lambda_i=i^{-p}$, $x_{0,i}=1/\sqrt n$; $p=${tn(p.val(), 1)}$, $n=${N}$` }],
        series: [{ name: 'gradient descent', color: 2, width: 2, pts: Ks.map((q) => [q, Math.max(G[q], 1e-11)]), fn: T`$f(x_k)-f^\star$, $x_{k+1}=x_k-\tfrac1L\nabla f(x_k)$` },
          { name: 'Nesterov', color: 1, width: 2.5, pts: Ks.map((q) => [q, Math.max(Nn[q], 1e-11)]), fn: T`$f(x_k)-f^\star$, $y_k=x_k+\tfrac{k-1}{k+2}(x_k-x_{k-1})$, $x_{k+1}=y_k-\tfrac1L\nabla f(y_k)$` }]
          .concat(bnd.val() ? [{ name: 'bound for gradient descent', color: 2, dash: true, pts: Ks.map((q) => [q, 1 / (2 * q)]), fn: T`$L\|x_0-x^\star\|^2/2k$` }, { name: 'bound for Nesterov', color: 1, dash: true, pts: Ks.map((q) => [q, 2 / (q + 1) ** 2]), fn: T`$2L\|x_0-x^\star\|^2/(k+1)^2$` }] : []) });
      out.say(T`After ${KM.toLocaleString('en-US')} steps: gradient descent **$${I.sci(G[KM])}$**, Nesterov **$${I.sci(Nn[KM])}$**. The momentum $\beta_k=\tfrac{k-1}{k+2}$ buys the $1/k^2$ rate; the price is that $f(x_k)$ no longer decreases at every step.`); });
  });

  /* 8.4 Nesterov's iterates follow the ODE X'' + (3/t) X' + c X = 0 as the step shrinks. */
  I.add('ode', (host, k) => {
    const sS = k.slider({ id: 's', sym: 's', label: 'step size', min: 0.001, max: 0.5, value: 0.1, log: true, step: 0.001 }), cS = k.slider({ id: 'c', sym: 'c', label: 'curvature of f', min: 0.25, max: 4, step: 0.05, value: 1 }),
      tS = k.slider({ id: 'T', label: 'Time shown', min: 5, max: 40, step: 1, value: 20, int: true });
    k.row(sS, cS, tS); const ch = k.chart({ h: 260 }), out = k.read(), cache = new Map();
    const odeOf = (c, TM) => { const key = c + ':' + TM; if (cache.has(key)) return cache.get(key); const dt = 0.002, pts = [[0, 1]]; let t = 1e-3, X = 1 - c * t * t / 8, V = -c * t / 4; const F = (tt, x, v) => [v, -3 / tt * v - c * x];
      while (t < TM) { const q1 = F(t, X, V), q2 = F(t + dt / 2, X + dt / 2 * q1[0], V + dt / 2 * q1[1]), q3 = F(t + dt / 2, X + dt / 2 * q2[0], V + dt / 2 * q2[1]), q4 = F(t + dt, X + dt * q3[0], V + dt * q3[1]);
        X += dt / 6 * (q1[0] + 2 * q2[0] + 2 * q3[0] + q4[0]); V += dt / 6 * (q1[1] + 2 * q2[1] + 2 * q3[1] + q4[1]); t += dt; if (t - pts[pts.length - 1][0] > 0.05) pts.push([t, X]); }
      cache.set(key, pts); return pts; };
    k.on(() => { const sv = sS.val(), c = cS.val(), TM = tS.val(), ode = odeOf(c, TM), odeAt = (t) => ode[Math.max(0, Math.min(ode.length - 1, Math.round(t / 0.05)))][1], n = Math.floor(TM / Math.sqrt(sv)); let x = 1, xp = 1; const it = [[0, 1]]; let dev = 0;
      for (let kk = 1; kk <= n; kk++) { const b = (kk - 1) / (kk + 2), y = x + b * (x - xp); xp = x; x = y - sv * c * y; const t = (kk + 1) * Math.sqrt(sv); if (t <= TM) { it.push([t, x]); dev = Math.max(dev, Math.abs(x - odeAt(t))); } }
      ch.set({ title: 'f(x) = cx\u00B2/2: the ODE solution and Nesterov iterates placed at t = k\u221As', x: { label: 'time t', min: 0, max: TM }, y: { min: -0.5, max: 1.05 },
        series: [{ name: 'ODE solution', color: 'ink', width: 2, pts: ode, fn: T`$X''+\tfrac3tX'+cX=0$, $X(0)=1$, $X'(0)=0$; $c=${tn(c)}$` }, { name: 'gradient flow', color: 'muted', dash: true, pts: ode.map((q) => [q[0], Math.exp(-c * q[0])]), fn: T`$X(t)=e^{-ct}$, which solves $X'=-cX$` },
          { name: 'Nesterov iterates', color: 1, mode: 'points', r: Math.max(1.5, Math.min(3.5, 30 * Math.sqrt(sv))), pts: it.filter((_, i) => i % Math.max(1, Math.round(it.length / 200)) === 0), fn: T`$x_k$ at time $t\approx k\sqrt s$: $y_k=x_k+\tfrac{k-1}{k+2}(x_k-x_{k-1})$, $x_{k+1}=y_k-s\,cy_k$, $s=${tn(sv, 3)}$` }] });
      out.say(T`With $s=${num(sv, 3)}$ the iterates stay within **${num(dev, 3)}** of $X(t)$ on $[0,${TM}]$; shrink $s$ and they converge to the curve. The ball overshoots and oscillates, unlike the gradient flow, and its energy bound gives $f(X(t))-f^\star\le2\|x_0-x^\star\|^2/t^2$.`); });
  });

  /* 8.5 Momentum as an average of past gradients. */
  I.add('ema', (host, k) => {
    let seed = 3; const B = k.slider({ id: 'b', sym: T`\beta`, label: 'momentum', min: 0, max: 0.98, step: 0.01, value: 0.9 }), sg = k.slider({ id: 's', sym: T`\sigma`, label: 'noise level', min: 0, max: 2, step: 0.05, value: 1 });
    k.row(B, sg, k.button('New noise', () => { seed++; })); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const b = B.val(), sv = sg.val(), r = M.rng(seed), noise = M.range(150, () => 1 + sv * M.gauss(r)), w = M.range(40, (j) => [j, (1 - b) * Math.pow(b, j)]); let m = 0; const avg = noise.map((g, t) => { m = b * m + (1 - b) * g; return [t, m]; });
      c1.set({ title: 'Weight of the gradient from j steps ago', x: { label: 'j', min: 0, max: 39 }, y: { min: 0, max: Math.max(0.12, 1 - b) * 1.05 }, series: [{ name: 'weight', color: 1, mode: 'both', r: 3, pts: w, fn: T`$(1-\beta)\beta^j$, $\beta=${tn(b)}$` }] });
      c2.set({ title: 'Noisy gradients and their momentum average', x: { label: 'step t', min: 0, max: 149 }, y: { min: -2 - 2 * sv, max: 4 + 2 * sv }, series: [{ name: 'gradients', color: 'muted', width: 1, pts: noise.map((g, t) => [t, g]), fn: T`$g_t=1+\sigma\xi_t$, $\xi_t\sim N(0,1)$, $\sigma=${tn(sv)}$` },
        { name: 'velocity', color: 1, width: 2.5, pts: avg, fn: T`$v_t=\beta v_{t-1}+(1-\beta)g_t$, $v_{-1}=0$` }] });
      out.say(T`$\beta=${num(b, 2)}$ averages about $1/(1-\beta)=$ **${num(1 / (1 - b), 1)}** past gradients, and cuts the noise's standard deviation by the factor $\sqrt{(1-\beta)/(1+\beta)}=${num(Math.sqrt((1 - b) / (1 + b)), 3)}$. The price is lag: the average takes about $1/(1-\beta)$ steps to follow a change.`); });
  });

  /* 9.1 SGD on a least-squares problem in the plane, against full gradient descent. */
  I.add('sgdpath', (host, k) => {
    const n = 12, r0 = M.rng(8), Ad = M.range(n, () => [M.gauss(r0), M.gauss(r0)]), xo = [1, 1.2], bd = Ad.map((a) => a[0] * xo[0] + a[1] * xo[1] + 0.6 * M.gauss(r0));
    const G = [[0, 0], [0, 0]], c = [0, 0]; Ad.forEach((a, i) => { G[0][0] += a[0] * a[0] / n; G[0][1] += a[0] * a[1] / n; G[1][1] += a[1] * a[1] / n; c[0] += a[0] * bd[i] / n; c[1] += a[1] * bd[i] / n; }); G[1][0] = G[0][1];
    const xs = M.solve(G, c), f = (x, y) => Ad.reduce((t, a, i) => t + (a[0] * x + a[1] * y - bd[i]) ** 2, 0) / (2 * n), fmin = f(xs[0], xs[1]), Lm = (G[0][0] + G[1][1] + Math.hypot(G[0][0] - G[1][1], 2 * G[0][1])) / 2;
    let seed = 1; const eta = k.slider({ id: 'e', sym: T`\eta L`, label: 'step size times L', min: 0.05, max: 1, step: 0.01, value: 0.4 }), bS = k.slider({ id: 'b', sym: 'b', label: 'batch size', min: 1, max: n, step: 1, value: 1, int: true }),
      TS = k.slider({ id: 'T', label: 'Steps drawn', min: 10, max: 200, step: 10, value: 60, int: true });
    k.row(eta, bS, TS, k.button('New run', () => { seed++; })); const fld = k.field({ h: 360, w: 640 }), out = k.read(), lev = [0.02, 0.05, 0.1, 0.2, 0.35, 0.6, 1, 1.6, 2.5].map((v) => fmin + v);
    k.on(() => { const e = eta.val() / Lm, b = bS.val(), T0 = TS.val(), r = M.rng(seed * 59 + b); let p = [-1, 2.8], q = [-1, 2.8]; const Pp = [p.slice()], Q = [q.slice()];
      for (let t = 0; t < T0; t++) { const idx = M.range(b, () => Math.floor(r() * n)); const g = [0, 0]; idx.forEach((i) => { const res = Ad[i][0] * p[0] + Ad[i][1] * p[1] - bd[i]; g[0] += res * Ad[i][0] / b; g[1] += res * Ad[i][1] / b; }); p = [p[0] - e * g[0], p[1] - e * g[1]]; Pp.push(p.slice());
        const gq = [G[0][0] * q[0] + G[0][1] * q[1] - c[0], G[1][0] * q[0] + G[1][1] * q[1] - c[1]]; q = [q[0] - e * gq[0], q[1] - e * gq[1]]; Q.push(q.slice()); }
      fld.set({ title: 'Contours of the training loss, with SGD and gradient descent paths', key: 'ls', xmin: -1.6, xmax: 3, ymin: -0.8, ymax: 3.2, f, levels: lev, fnName: 'contour lines', fn: T`levels of $f(x)=\frac1{2n}\sum_{i=1}^{n}(a_i\cdot x-y_i)^2$, $n=12$ examples in $\mathbb R^2$`,
        paths: [{ pts: Q, color: 2, dots: false, name: 'gradient descent', fn: T`$x_{t+1}=x_t-\eta\nabla f(x_t)$, ${T0} steps` }, { pts: Pp, color: 1, name: 'SGD', fn: T`$x_{t+1}=x_t-\frac\eta b\sum_{i\in B_t}(a_i\cdot x_t-y_i)\,a_i$, $B_t$ random, $b=${b}$, $\eta=${tn(eta.val())}/L$` }],
        marks: [{ x: xs[0], y: xs[1], label: 'minimizer', name: 'minimizer', fn: T`$x^\star=\arg\min f$` }] });
      out.say(T`After ${T0} steps: SGD (batch ${b}) at loss **${num(f(p[0], p[1]) - fmin, 4)}** above the minimum, gradient descent at ${num(f(q[0], q[1]) - fmin, 4)}. Each SGD step costs ${b} of the ${n} examples. Far away the noisy steps point roughly the right way; near the minimum the examples disagree and SGD jitters.`); });
  });

  /* 9.2 The expected one-step change of SGD as a function of the step: progress of order eta, damage of order eta^2. */
  I.add('onestep', (host, k) => {
    const G2 = k.slider({ id: 'g', sym: T`\|\nabla f\|^2`, label: 'squared gradient', min: 0.01, max: 10, value: 1, log: true, step: 0.001 }), S2 = k.slider({ id: 's', sym: T`\sigma^2`, label: 'noise variance', min: 0.01, max: 100, value: 3, log: true, step: 0.001 }),
      LS = k.slider({ id: 'L', sym: 'L', label: 'smoothness', min: 0.25, max: 4, value: 1, log: true, step: 0.001 }), gdS = k.check({ id: 'gd', label: 'Show the noise-free curve', value: true });
    k.row(G2, S2, LS, gdS); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const g = G2.val(), sv = S2.val(), L = LS.val(), d = (e) => -e * (1 - L * e / 2) * g + L * e * e / 2 * sv, es0 = g / (L * (g + sv)), z = 2 * g / (L * (g + sv)), lo = Math.min(d(es0) * 1.25, -0.002), hi = -1.5 * lo, xm = Math.min(2 / L, Math.max(1.6 * z, 0.1 / L)), es = lin(0, xm, 201);
      ch.set({ title: 'Bound on the expected change of the loss in one SGD step', x: { label: 'step size \u03B7', min: 0, max: xm }, y: { label: 'change', min: lo, max: hi },
        series: [{ name: 'with noise', color: 1, width: 2.5, pts: es.map((e) => [e, d(e)]), fn: T`$-\eta\bigl(1-\tfrac{L\eta}2\bigr)\|\nabla f\|^2+\tfrac{L\eta^2}2\sigma^2$` }]
          .concat(gdS.val() ? [{ name: 'without noise', color: 2, dash: true, pts: es.map((e) => [e, -e * (1 - L * e / 2) * g]), fn: T`$-\eta\bigl(1-\tfrac{L\eta}2\bigr)\|\nabla f\|^2$, gradient descent` }] : []),
        hlines: [{ y: 0, name: 'no change', fn: T`$0$` }], marks: [{ x: es0, y: d(es0), label: 'best \u03B7', name: 'best step', fn: T`$\eta^\star=\dfrac{\|\nabla f\|^2}{L(\|\nabla f\|^2+\sigma^2)}=${tn(es0, 3)}$` }] });
      out.say(T`The bound is smallest at $\eta^\star=$ **${num(es0, 3)}** and guarantees progress only for $\eta<${num(z, 3)}$. Far from a minimum the gradient dominates and large steps pay; near one, $\|\nabla f\|^2\to0$ and only small steps help, which is why the step must decay.`); });
  });

  /* 9.3 The noise floor of constant-step SGD on f(x) = x^2/2. */
  I.add('floor', (host, k) => {
    let seed = 2; const eta = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.01, max: 1.5, value: 0.2, log: true, step: 0.001 }), bS = k.slider({ id: 'b', sym: 'b', label: 'batch size', min: 1, max: 64, value: 1, log: true, int: true, step: 0.00001 }),
      sS = k.slider({ id: 's', sym: T`\sigma^2`, label: 'noise variance of one example', min: 0.1, max: 10, value: 1, log: true, step: 0.001 }), TS = k.slider({ id: 'T', label: 'Steps shown', min: 100, max: 1000, step: 50, value: 400, int: true });
    k.row(eta, bS, sS, TS, k.button('New run', () => { seed++; })); const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const e = eta.val(), b = bS.val(), sv = sS.val(), TM = TS.val(), r = M.rng(seed * 17 + b), floorE = e * sv / (2 * b * (2 - e)), bound = e * sv / (2 * b); let m2 = 9, x = 3; const Ef = [], path = [];
      for (let t = 0; t <= TM; t++) { Ef.push([t, m2 / 2]); path.push([t, Math.max(x * x / 2, 1e-12)]); m2 = (1 - e) ** 2 * m2 + e * e * sv / b; x = x - e * (x + Math.sqrt(sv / b) * M.gauss(r)); }
      ch.set({ title: 'SGD on f(x) = x\u00B2/2 with gradient noise of variance \u03C3\u00B2/b, from x\u2080 = 3', x: { label: 'step t', min: 0, max: TM }, y: { log: true, min: 1e-6, max: 10, floor: 1e-6 },
        series: [{ name: 'one run', color: 'muted', width: 1, pts: path, fn: T`$f(x_t)=\tfrac12x_t^2$ along $x_{t+1}=x_t-\eta(x_t+\xi_t)$, $\xi_t\sim N(0,\sigma^2/b)$` },
          { name: 'expected loss', color: 1, width: 2.5, pts: Ef, fn: T`$\mathbb Ef(x_t)$, from $\mathbb Ex_{t+1}^2=(1-\eta)^2\,\mathbb Ex_t^2+\eta^2\sigma^2/b$` }],
        hlines: [{ y: floorE, label: 'floor', name: 'exact floor', fn: T`$\dfrac{\eta\sigma^2}{2b(2-\eta)}=${tn(floorE, 4)}$` }, { y: bound, left: true, label: 'theorem', name: 'the theorem\u2019s floor', fn: T`$\dfrac{L\eta\sigma^2}{2\mu b}$ with $L=\mu=1$` }] });
      out.say(T`The expected loss falls like $(1-\eta)^{2t}$ and levels off at **$${I.sci(floorE)}$**; the theorem's floor is $${I.sci(bound)}$. Halve $\eta$ or double $b$ and the floor halves, but with a smaller $\eta$ the descent to it is slower.`); });
  });

  /* 9.4 Interpolation: with labels that can be fit exactly, constant-step SGD converges linearly. */
  I.add('interp9', (host, k) => {
    const n = 20, d = 5, r0 = M.rng(31), Ad = M.range(n, () => M.range(d, () => M.gauss(r0))), xo = M.range(d, () => M.gauss(r0)), clean = Ad.map((a) => a.reduce((t, v, i) => t + v * xo[i], 0)), z = M.range(n, () => M.gauss(r0));
    const Lmax = Math.max(...Ad.map((a) => a.reduce((t, v) => t + v * v, 0))), lsq = (bd) => { const G = M.range(d, (i) => M.range(d, (j) => Ad.reduce((t, a) => t + a[i] * a[j], 0))), c = M.range(d, (i) => Ad.reduce((t, a, q) => t + a[i] * bd[q], 0)); return M.solve(G, c); };
    const eta = k.slider({ id: 'e', sym: T`\eta L_{\max}`, label: 'step size times L_max', min: 0.02, max: 0.5, step: 0.01, value: 0.3 }), sg = k.slider({ id: 's', sym: T`\sigma`, label: 'label noise in the second run', min: 0.05, max: 2, step: 0.05, value: 0.5 }),
      RS = k.slider({ id: 'R', label: 'Runs averaged', min: 1, max: 16, step: 1, value: 8, int: true });
    k.row(eta, sg, RS); const ch = k.chart({ h: 260 }), out = k.read(), TM = 1500;
    const run = (bd, xt, e, R) => { const acc = new Array(TM + 1).fill(0); for (let rep = 0; rep < R; rep++) { const r = M.rng(100 + rep); let x = new Array(d).fill(0);
      for (let t = 0; t <= TM; t++) { acc[t] += x.reduce((s0, v, i) => s0 + (v - xt[i]) ** 2, 0) / R; const i = Math.floor(r() * n), res = Ad[i].reduce((s0, v, j) => s0 + v * x[j], 0) - bd[i]; x = x.map((v, j) => v - e * res * Ad[i][j]); } } return acc; };
    k.on(() => { const e = eta.val() / Lmax, sv = sg.val(), R = RS.val(), noisy = clean.map((v, i) => v + sv * z[i]), xsN = lsq(noisy), a = run(clean, xo, e, R), b = run(noisy, xsN, e, R), pick = (acc) => acc.map((v, t) => [t, Math.max(v, 1e-30)]).filter((_, t) => t % 10 === 0);
      ch.set({ title: 'SGD with batch size 1 and a constant step on least squares, 20 examples in 5 dimensions', x: { label: 'step t', min: 0, max: TM }, y: { label: '\u2016x\u209C \u2212 x*\u2016\u00B2', log: true, min: 1e-16, max: 100, floor: 1e-16 },
        keyTop: [{ kind: 'none', name: 'iteration', fn: T`$x_{t+1}=x_t-\eta\,(a_{i_t}\cdot x_t-y_{i_t})\,a_{i_t}$, $i_t$ uniform in $\{1,\dots,20\}$, $x_0=0$, $\eta=${tn(eta.val())}/L_{\max}$` }],
        series: [{ name: 'labels fit exactly', color: 1, width: 2.5, pts: pick(a), fn: T`$\|x_t-x^\star\|^2$ with $y_i=a_i\cdot x^\star$, mean of ${R} ${R === 1 ? 'run' : 'runs'}` },
          { name: 'noisy labels', color: 2, width: 2.5, pts: pick(b), fn: T`$\|x_t-x^\star\|^2$ with $y_i=a_i\cdot x_o+\sigma\varepsilon_i$, $\sigma=${tn(sv)}$, $x^\star$ the least-squares solution` }] });
      out.say(T`At the end: **$${I.sci(a[TM])}$** when the data can be fit exactly, **$${I.sci(b[TM])}$** with noisy labels. Under interpolation every example's gradient vanishes at $x^\star$, the noise shrinks with the distance, and a constant step converges linearly; otherwise it stalls at a floor of order $\eta\sigma_\star^2/\mu$.`); });
  });

  /* 9.5 Gradient evaluations to reach accuracy eps: n kappa ln(1/eps) for GD against kappa sigma^2/(mu eps) for SGD. */
  I.add('cost', (host, k) => {
    const eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'accuracy', min: 1e-5, max: 0.1, value: 1e-3, log: true, step: 0.001 }), kap = k.slider({ id: 'k', sym: T`\kappa`, label: 'condition number', min: 1, max: 1e4, value: 100, log: true, step: 0.001, fmt: (v) => num(v, 0) }),
      sS = k.slider({ id: 's', sym: T`\sigma^2`, label: 'gradient noise', min: 0.01, max: 100, value: 1, log: true, step: 0.001 });
    k.row(eps, kap, sS); const ch = k.chart({ h: 250 }), out = k.read(), ns = I.logs(10, 1e9, 60);
    k.on(() => { const e = eps.val(), kv = kap.val(), sv = sS.val(), gd = (n) => n * kv * Math.log(1 / e), sgd = kv * sv / e, nstar = sv / (e * Math.log(1 / e));
      ch.set({ title: 'Gradient evaluations to reach accuracy \u03B5 (\u03BC = 1, constants dropped)', x: { label: 'examples n', log: true, min: 10, max: 1e9 }, y: { label: 'gradient evaluations', log: true },
        series: [{ name: 'gradient descent', color: 2, width: 2.5, pts: ns.map((n) => [n, gd(n)]), fn: T`$n\kappa\ln(1/\varepsilon)$: $\kappa\ln(1/\varepsilon)$ steps of $n$ gradients each` }, { name: 'SGD', color: 1, width: 2.5, pts: ns.map((n) => [n, sgd]), fn: T`$\kappa\sigma^2/(\mu\varepsilon)$, independent of $n$; $\sigma^2=${tn(sv)}$` }],
        vlines: [{ x: Math.min(Math.max(nstar, 10), 1e9), label: 'equal', name: 'equal cost', fn: T`$n=\dfrac{\sigma^2}{\mu\varepsilon\ln(1/\varepsilon)}\approx${I.sci(nstar)}$` }] });
      out.say(T`The two costs are equal at $n\approx$ **$${I.sci(nstar)}$** examples, whatever $\kappa$. Beyond that SGD is cheaper, by a factor that grows with $n$; for a million examples it is $${I.sci(gd(1e6) / sgd)}$ times cheaper.`); });
  });

  /* 10.1 Classifying a stationary point by the signs of the Hessian's eigenvalues. */
  I.add('hessian', (host, k) => {
    const a = k.slider({ id: 'a', sym: T`\lambda_1`, label: 'eigenvalue', min: -1, max: 1, step: 0.05, value: 1 }), b = k.slider({ id: 'b', sym: T`\lambda_2`, label: 'eigenvalue', min: -1, max: 1, step: 0.05, value: -0.6 }),
      eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.05, max: 0.9, step: 0.05, value: 0.35 }), TS = k.slider({ id: 'T', label: 'Steps drawn', min: 5, max: 60, step: 1, value: 25, int: true });
    k.row(a, b, eS, TS); const fld = k.field({ h: 340, w: 640 }), out = k.read(), starts = [[1.6, 0.25], [-1.5, 0.6], [1.2, -0.9], [-0.4, -1.3]];
    k.on(() => { const av = a.val(), bv = b.val(), e = eS.val(), T0 = TS.val(), f = (x, y) => 0.5 * (av * x * x + bv * y * y), lv = [-1.2, -0.8, -0.45, -0.2, -0.05, 0.05, 0.2, 0.45, 0.8, 1.2];
      const paths = starts.map((p0, i) => { let p = p0.slice(); const Pp = [p.slice()]; for (let t = 0; t < T0; t++) { p = [p[0] - e * av * p[0], p[1] - e * bv * p[1]]; Pp.push(p.slice()); } return { pts: Pp, color: 1, name: i ? null : 'gradient descent', fn: i ? null : T`$p_{t+1}=p_t-\eta\nabla f(p_t)$ from four starts, $\eta=${tn(e)}$, ${T0} steps` }; });
      const kind = av > 0 && bv > 0 ? 'a strict local minimum' : av < 0 && bv < 0 ? 'a local maximum, a strict saddle by the definition' : av * bv < 0 ? 'a strict saddle' : (Math.min(av, bv) < 0 ? 'a strict saddle (one eigenvalue is 0, but another is negative)' : 'degenerate: the Hessian does not decide');
      fld.set({ title: 'Contours of f = (\u03BB\u2081x\u00B2 + \u03BB\u2082y\u00B2)/2 and gradient descent from four points', key: av + ':' + bv, xmin: -2, xmax: 2, ymin: -1.5, ymax: 1.5, f, levels: lv, fn: T`levels of $f(x,y)=\tfrac12(\lambda_1x^2+\lambda_2y^2)$, $\lambda_1=${tn(av)}$, $\lambda_2=${tn(bv)}$`, paths,
        marks: [{ x: 0, y: 0, label: 'stationary point', name: 'stationary point', fn: T`$(0,0)$, where $\nabla f=0$ and $\nabla^2f=\mathrm{diag}(\lambda_1,\lambda_2)$` }] });
      out.say(T`Hessian eigenvalues $${num(av, 2)}$ and $${num(bv, 2)}$: **${kind}**. Along a negative direction the paths are pushed away; along a positive one they are pulled in.` + (e * Math.max(Math.abs(av), Math.abs(bv)) > 2 ? T` With $\eta|\lambda|>2$ even a positive direction overshoots and diverges.` : '')); });
  });

  /* 10.2 Near a saddle: the stable coordinate shrinks, the unstable one grows from delta. */
  I.add('modes', (host, k) => {
    const del = k.slider({ id: 'd', sym: T`\delta`, label: 'unstable coordinate at the start', min: 1e-12, max: 0.1, value: 1e-5, log: true, step: 0.001 }), el = k.slider({ id: 'e', sym: T`\eta|\lambda_-|`, label: 'step times the negative curvature', min: 0.02, max: 0.5, step: 0.01, value: 0.1 }),
      ep = k.slider({ id: 'p', sym: T`\eta\lambda_+`, label: 'step times the positive curvature', min: 0.02, max: 1, step: 0.01, value: 0.1 }), esc = k.check({ id: 'esc', label: 'Show the escape level', value: true });
    k.row(del, el, ep, esc); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const d = del.val(), e = el.val(), q = ep.val(), kx = Math.ceil(Math.log(1 / d) / Math.log(1 + e)), KM = Math.max(40, Math.ceil(kx * 1.3)), ks = M.range(KM + 1, (i) => i);
      ch.set({ title: 'Gradient descent near a strict saddle, coordinates in the eigenbasis', x: { label: 'step k', min: 0, max: KM }, y: { log: true, min: 1e-14, max: 10, floor: 1e-14 },
        series: [{ name: 'stable coordinate', color: 2, width: 2.5, pts: ks.map((t) => [t, Math.max(Math.pow(Math.abs(1 - q), t), 1e-15)]), fn: T`$|1-\eta\lambda_+|^k$, starting at 1; $\eta\lambda_+=${tn(q)}$` },
          { name: 'unstable coordinate', color: 1, width: 2.5, pts: ks.map((t) => [t, d * Math.pow(1 + e, t)]), fn: T`$\delta\,(1+\eta|\lambda_-|)^k$, $\delta=${I.sci(d)}$, $\eta|\lambda_-|=${tn(e)}$` }],
        hlines: esc.val() ? [{ y: 1, label: 'escaped', name: 'escaped', fn: T`coordinate $=1$` }] : [] });
      out.say(T`The unstable coordinate reaches 1 after **${kx}** steps; the estimate $\ln(1/\delta)/\eta|\lambda_-|=${Math.round(Math.log(1 / d) / e)}$. Each factor of 10 closer to the stable set adds $\ln10/\ln(1+\eta|\lambda_-|)\approx${Math.round(Math.log(10) / Math.log(1 + e))}$ steps: logarithmic, but unbounded.`); });
  });

  /* 10.3 Basins of the two minima; the curve between them is the stable manifold of the saddle. */
  I.add('basins', (host, k) => {
    const aS = k.slider({ id: 'a', sym: 'a', label: 'bend of the boundary', min: 0, max: 1.2, step: 0.05, value: 0.6 }), eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'step size', min: 0.02, max: 0.2, step: 0.01, value: 0.1 }),
      nS = k.slider({ id: 'n', label: 'Steps drawn', min: 20, max: 600, step: 10, value: 300, int: true });
    const mk = () => { const a = aS.val(), eta = eS.val(), ph = (x) => a * Math.sin(1.5 * x), dph = (x) => 1.5 * a * Math.cos(1.5 * x), grad = (x, y) => { const u = y - ph(x), w = u * u * u - u; return [x - w * dph(x), w]; };
      const end = (x, y) => { for (let t = 0; t < 260; t++) { const g = grad(x, y); x -= eta * g[0]; y -= eta * g[1]; if (!(Math.abs(x) < 1e6 && Math.abs(y) < 1e6)) return NaN; } return y - ph(x); };
      const run = (x, y, nn) => { const Pp = [[x, y]]; for (let t = 0; t < nn; t++) { const g = grad(x, y); x -= eta * g[0]; y -= eta * g[1]; Pp.push([x, y]); } return Pp; };
      const onManifold = (x) => { let lo = -1.5, hi = 1.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (end(x, m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }; return { a, eta, ph, end, run, onManifold }; };
    let start = [-1.6, 0.9], cache = { key: null };
    k.row(aS, eS, nS, k.button('Start on the boundary', () => { start = [-1.6, mk().onManifold(-1.6)]; }), k.button('Start 10\u207B\u2076 above it', () => { start = [-1.6, mk().onManifold(-1.6) + 1e-6]; }), k.button('Random start', () => { start = [3.2 * Math.random() - 1.6, 3.2 * Math.random() - 1.6]; }));
    const cv = k.canvas(340, 340, 'Basins of attraction of two minima and paths of gradient descent'), key = k.plotted(), out = k.read();
    cv.addEventListener('pointerdown', (ev) => { const r = cv.getBoundingClientRect(); start = [-1.6 + 3.2 * (ev.clientX - r.left) / r.width, 1.6 - 3.2 * (ev.clientY - r.top) / r.height]; k.redraw(); });
    k.on(() => { const S = mk(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(340 * dpr); if (cv.width !== W) { cv.width = W; cv.height = W; }
      const res = Math.max(2, Math.round(4 * dpr)), nb = Math.ceil(W / res), ck = S.a + ':' + S.eta + ':' + W;
      if (cache.key !== ck) { const lab = new Int8Array(nb * nb); for (let j = 0; j < nb; j++) for (let i = 0; i < nb; i++) { const e = S.end(-1.6 + 3.2 * (i * res + res / 2) / W, 1.6 - 3.2 * (j * res + res / 2) / W); lab[j * nb + i] = isNaN(e) ? 0 : e > 0 ? 1 : -1; } cache = { key: ck, lab }; }
      const C = k.colors(['s1', 's2', 'paper', 'ink']), up = I.mix(C.s2, C.paper, 0.55), dn = I.mix(C.s1, C.paper, 0.55), ctx = cv.getContext('2d'), img = ctx.createImageData(W, W), dd = img.data;
      for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const l = cache.lab[Math.floor(py / res) * nb + Math.floor(px / res)], c = l > 0 ? up : l < 0 ? dn : C.paper, o = (py * W + px) * 4; dd[o] = c[0]; dd[o + 1] = c[1]; dd[o + 2] = c[2]; dd[o + 3] = 255; }
      ctx.putImageData(img, 0, 0);
      const Pp = S.run(start[0], start[1], nS.val()), last = Pp[Pp.length - 1], X = (x) => (x + 1.6) / 3.2 * W, Y = (y) => (1.6 - y) / 3.2 * W;
      ctx.strokeStyle = I.css(C.ink); ctx.lineWidth = 2 * dpr; ctx.beginPath(); Pp.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.stroke();
      [[0, 0], [0, 1], [0, -1]].forEach((q, i) => { ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), 5 * dpr, 0, 7); ctx.fillStyle = i ? I.css(C.ink) : I.css(C.paper); ctx.fill(); ctx.stroke(); });
      key.set([{ kind: 'none', name: 'function', fn: T`$f(x,y)=\tfrac12x^2+\tfrac14u^4-\tfrac12u^2$ with $u=y-a\sin(1.5x)$, $a=${tn(S.a)}$; minima $(0,\pm1)$, saddle $(0,0)$` },
        { kind: 'area', color: 'var(--s2)', name: 'upper basin', fn: T`starts from which gradient descent reaches the minimum $(0,1)$` }, { kind: 'area', color: 'var(--s1)', name: 'lower basin', fn: T`starts that reach $(0,-1)$` },
        { kind: 'line', color: 'ink', name: 'path', fn: T`$p_{t+1}=p_t-\eta\nabla f(p_t)$ from your start, $\eta=${tn(S.eta)}$, ${nS.val()} steps` }, { kind: 'ring', color: 'var(--ink)', bg: 'var(--paper)', name: 'hollow dot', fn: T`the saddle; filled dots are the minima` }]);
      const u = last[1] - S.ph(last[0]), where = !isFinite(u) ? 'nowhere: it diverged' : Math.abs(u) < 0.05 && Math.abs(last[0]) < 0.05 ? 'the saddle' : u > 0 ? 'the upper minimum' : 'the lower minimum';
      out.say(T`Started at $(${num(start[0], 2)},\,${num(start[1], 7)})$, gradient descent ends at **${where}**. The two colors are the two basins; the curve between them is the stable manifold of the saddle, a set of measure zero. Click the picture to start elsewhere.`); });
  });

  /* 10.4 Escape time against the starting distance, with and without random perturbations. */
  I.add('escape', (host, k) => {
    const rS = k.slider({ id: 'r', sym: 'r', label: 'perturbation radius', min: 1e-12, max: 1e-2, value: 1e-6, log: true, step: 0.001 }), el = k.slider({ id: 'e', sym: T`\eta|\lambda|`, label: 'step times the curvature', min: 0.02, max: 0.5, step: 0.01, value: 0.1 }),
      RS = k.slider({ id: 'R', label: 'Runs per point', min: 5, max: 31, step: 2, value: 15, int: true });
    k.row(rS, el, RS); const ch = k.chart({ h: 250 }), out = k.read(), ds = I.logs(1e-16, 1e-1, 46);
    const sim = (d, r, e, seed) => { const rr = M.rng(seed); let x = 1, y = d; for (let t = 1; t < 5000; t++) { x *= 1 - e; y *= 1 + e; if (r > 0 && Math.hypot(x * e, y * e) < 1e-3 && Math.abs(y) < r) { const a = 2 * Math.PI * rr(), q = r * Math.sqrt(rr()); x += q * Math.cos(a); y += q * Math.sin(a); } if (Math.abs(y) >= 1) return t; } return 5000; };
    k.on(() => { const r = rS.val(), e = el.val(), R = RS.val(), plain = ds.map((d) => [d, Math.log(1 / d) / Math.log(1 + e)]), pert = ds.map((d) => { const ts = M.range(R, (i) => sim(d, r, e, 11 + i)).sort((p, q) => p - q); return [d, ts[(R - 1) / 2]]; });
      ch.set({ title: 'Steps to escape a strict saddle against the starting distance from the stable set', x: { label: 'starting distance \u03B4', log: true, min: 1e-16, max: 0.1 }, y: { label: 'steps', min: 0 },
        series: [{ name: 'gradient descent', color: 2, width: 2.5, pts: plain, fn: T`$\ln(1/\delta)/\ln(1+\eta|\lambda|)$, on $f=\tfrac12(x^2-y^2)$ from $(1,\delta)$` }, { name: 'perturbed', color: 1, width: 2.5, mode: 'both', r: 2.5, pts: pert, fn: T`median of ${R} runs that add a uniform kick of radius $r$ when $\|\nabla f\|<10^{-3}$` }],
        vlines: [{ x: r, label: 'r', name: 'kick radius', fn: T`$r=${I.sci(r)}$` }] });
      out.say(T`Plain gradient descent needs $\ln(1/\delta)/\ln(1+\eta|\lambda|)$ steps, which grows without bound as $\delta\to0$, and from $\delta=0$ it never leaves. A random kick of radius $r=${I.sci(r)}$ whenever the gradient is small caps the escape time near **${Math.round(pert[0][1])}** steps, about $\ln(1/r)/\eta|\lambda|$.`); });
  });
})();
