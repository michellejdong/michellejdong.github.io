/* Interactive illustrations, Part II: units 3 (universal approximation), 4 (rates), 5 (depth), 6 (dimension).
   Each one lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, T = String.raw;
  const lin = I.lin, relu = I.relu, num = I.num, tn = P.tn, sig = (t) => 1 / (1 + Math.exp(-t));
  const tent = (x) => (x < 0.5 ? 2 * x : 2 - 2 * x), iter = (x, k) => { for (let i = 0; i < k; i++) x = tent(x); return x; };
  const supErr = (xs, f, g) => xs.reduce((m, x) => Math.max(m, Math.abs(f(x) - g(x))), 0);
  const interpOn = (f, N) => { const ys = lin(0, 1, N + 1).map(f); return (x) => { const j = Math.min(N - 1, Math.max(0, Math.floor(x * N))); return ys[j] + (ys[j + 1] - ys[j]) * (x * N - j); }; };
  const DIV = 'linear-gradient(90deg, var(--s1), var(--paper), var(--s2))', SEQ = 'linear-gradient(90deg, var(--paper), var(--s1))';
  const deg = (v) => Math.round(v) + '\u00B0';

  /* 3.1 Sigmoids are soft steps; N of them make a staircase that follows any continuous curve. */
  I.add('steps', (host, k) => {
    let tg = 'wave'; const F = { wave: [(x) => 0.6 * Math.sin(2 * Math.PI * x) + 0.3 * x, T`$f(x)=0.6\sin(2\pi x)+0.3x$`], kink: [(x) => Math.abs(x - 0.4) - 0.2, T`$f(x)=|x-0.4|-0.2$`], bump: [(x) => Math.exp(-40 * (x - 0.5) ** 2) - 0.3, T`$f(x)=e^{-40(x-1/2)^2}-0.3$`] };
    const N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 2, max: 60, step: 1, value: 8, int: true }), K = k.slider({ id: 'k', sym: 'k', label: 'steepness', min: 5, max: 3000, value: 80, log: true, step: 0.001, int: true }),
      cen = k.check({ id: 'c', label: 'Mark the step centers', value: false });
    k.row(k.seg('target', [['wave', 'a wave'], ['kink', 'a kink'], ['bump', 'a bump']], tg, (v) => { tg = v; }, { sym: 'f' }), N, K, cen);
    const ch = k.chart({ h: 250 }), out = k.read(), xs = lin(0, 1, 801);
    k.on(() => { const n = N.val(), kk = K.val(), f = F[tg][0], kn = lin(0, 1, n + 1), mid = M.range(n, (j) => (kn[j] + kn[j + 1]) / 2);
      const g = (x) => { let v = f(0); for (let j = 1; j <= n; j++) v += (f(kn[j]) - f(kn[j - 1])) * sig(kk * (x - mid[j - 1])); return v; }, e = supErr(xs, f, g);
      ch.set({ title: 'A continuous target and a sum of N sigmoid units', x: { label: 'x', min: 0, max: 1 }, y: { min: -0.8, max: 1.1 },
        series: [{ name: 'target', color: 'ink', dash: true, pts: xs.filter((_, i) => i % 4 === 0).map((x) => [x, f(x)]), fn: F[tg][1] },
          { name: 'network', color: 1, width: 2.5, pts: xs.map((x) => [x, g(x)]), fn: T`$g(x)=f(0)+\sum_{j=1}^N\bigl(f(x_j)-f(x_{j-1})\bigr)\,\sigma\bigl(k(x-m_j)\bigr)$, $\sigma(t)=\frac1{1+e^{-t}}$, $x_j=\frac jN$, $m_j=\frac{x_{j-1}+x_j}2$; $N=${n}$, $k=${kk}$` }],
        marks: cen.val() ? mid.map((m) => ({ x: m, y: g(m), color: 2 })) : [], key: cen.val() ? [{ kind: 'dot', color: 2, name: 'step centers', fn: T`the points $m_j$, where unit $j$ is halfway up` }] : [] });
      out.say(T`With $N=${n}$ units and $k=${kk}$: largest error **${num(e, 3)}**. Steeper units make cleaner steps, more units make smaller steps, and together they drive the error to 0.`); });
  });

  /* 3.2 Density holds exactly when the activation is not a polynomial: error against width for four activations. */
  I.add('acts', (host, k) => {
    let tg = 'kink', seed = 2; const F = { kink: [(x) => Math.abs(x - 0.3), T`$f(x)=|x-0.3|$`], wave: [(x) => Math.sin(3 * Math.PI * x), T`$f(x)=\sin(3\pi x)$`] };
    const sS = k.slider({ id: 's', sym: 's', label: 'spread of the inner weights', min: 0.5, max: 8, step: 0.1, value: 2 }), poly = k.check({ id: 'poly', label: 'Show the two polynomial activations', value: true });
    k.row(k.seg('target', [['kink', '|x \u2212 0.3|'], ['wave', 'sin 3\u03C0x']], tg, (v) => { tg = v; }, { sym: 'f' }), sS, poly, k.button('New random units', () => { seed++; }));
    const ch = k.chart({ h: 260 }), out = k.read(), xs = lin(-1, 1, 201), Ns = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64], cache = new Map();
    const ACT = [['ReLU', relu, 1, T`$\sigma(t)=\max(t,0)$`], ['tanh', Math.tanh, 2, T`$\sigma(t)=\tanh t$`], ['t\u00B2', (t) => t * t, 3, T`$\sigma(t)=t^2$, a polynomial`], ['t\u00B3', (t) => t * t * t, 'muted', T`$\sigma(t)=t^3$, a polynomial`]];
    const fit = (act, N, r, f, sc) => { const W = M.range(N, () => [sc * M.gauss(r), 2 * r() - 1]), cols = (x) => [1].concat(W.map((w) => act(w[0] * (x - w[1]))));
      const Phi = xs.map(cols), m = N + 1, G = M.range(m, () => new Array(m).fill(0)), bv = new Array(m).fill(0); let tr = 0;
      Phi.forEach((row, i) => { const y = f(xs[i]); for (let a = 0; a < m; a++) { bv[a] += row[a] * y; for (let c = 0; c < m; c++) G[a][c] += row[a] * row[c]; } });
      for (let a = 0; a < m; a++) tr += G[a][a]; for (let a = 0; a < m; a++) G[a][a] += 1e-10 * tr / m;
      const c = M.solve(G, bv); return Phi.reduce((e, row, i) => Math.max(e, Math.abs(row.reduce((t, v, j) => t + v * c[j], 0) - f(xs[i]))), 0); };
    k.on(() => { const f = F[tg][0], sc = sS.val(), ck = [tg, sc, seed].join();
      if (!cache.has(ck)) cache.set(ck, ACT.map((a, i) => { const r = M.rng(seed * 101 + i); return Ns.map((N) => [N, Math.max(fit(a[1], N, r, f, sc), 1e-6)]); }));
      const res = cache.get(ck);
      ch.set({ title: 'Largest error of the best combination of N random units, by activation', x: { label: 'units N', log: true, min: 1, max: 64 }, y: { label: 'largest error', log: true, min: 1e-4, max: 2, floor: 1e-4 },
        series: ACT.map((a, i) => (i >= 2 && !poly.val() ? null : { name: a[0], color: a[2], mode: 'both', r: 3, pts: res[i], fn: a[3] })).filter(Boolean),
        keyTop: [{ kind: 'none', name: 'each curve', fn: T`$\min_c\max_{x\in[-1,1]}\bigl|c_0+\sum_{i=1}^Nc_i\,\sigma\bigl(w_i(x-b_i)\bigr)-f(x)\bigr|$ with $w_i\sim N(0,s^2)$, $b_i\sim U[-1,1]$, $s=${tn(sc, 1)}$; ` + F[tg][1] }] });
      out.say(T`At $N=64$: ReLU **${num(res[0][11][1], 3)}**, tanh **${num(res[1][11][1], 3)}**, $t^2$ **${num(res[2][11][1], 3)}**, $t^3$ **${num(res[3][11][1], 3)}**. Networks with $\sigma(t)=t^2$ are quadratics in $x$ however wide they are, so their error stops at the distance from the target to the quadratics.`); });
  });

  /* 3.3 The interpolant on N pieces, against the bound by the modulus of continuity. */
  I.add('interp', (host, k) => {
    let tg = 'wave'; const bS = k.slider({ id: 'b', sym: T`\beta`, label: 'steepness of the rise', min: 5, max: 200, value: 40, log: true, step: 0.001, int: true });
    const F = () => ({ wave: [(x) => Math.sin(2 * Math.PI * x) + 0.5 * Math.cos(5 * x), T`$f(x)=\sin(2\pi x)+0.5\cos(5x)$`], kink: [(x) => Math.abs(x - 1 / 3), T`$f(x)=|x-\tfrac13|$`], steep: [(x) => Math.tanh(bS.val() * (x - 0.55)), T`$f(x)=\tanh\bigl(\beta(x-0.55)\bigr)$ with $\beta=${bS.val()}$`] })[tg];
    const N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 1, max: 40, step: 1, value: 6, int: true }), kinks = k.check({ id: 'kinks', label: 'Mark the kinks', value: true });
    k.row(k.seg('target', [['wave', 'smooth wave'], ['kink', '|x \u2212 1/3|'], ['steep', 'a steep rise']], tg, (v) => { tg = v; }, { sym: 'f' }), N, bS, kinks);
    const ch = k.chart({ h: 250 }), out = k.read(), xs = lin(0, 1, 1601);
    const omega = (f, h) => { const ys = xs.map(f), w = Math.max(1, Math.round(h * (xs.length - 1))); let m = 0; for (let i = 0; i < ys.length; i++) { let lo = ys[i], hi = ys[i]; for (let j = i + 1; j <= Math.min(ys.length - 1, i + w); j++) { if (ys[j] < lo) lo = ys[j]; if (ys[j] > hi) hi = ys[j]; } if (hi - lo > m) m = hi - lo; } return m; };
    k.on(() => { bS.hidden = tg !== 'steep'; const n = N.val(), [f, fx] = F(), g = interpOn(f, n), e = supErr(xs, f, g), w = omega(f, 1 / n), knots = lin(0, 1, n + 1).map((x) => [x, f(x)]);
      ch.set({ title: 'A target and its piecewise linear interpolant: a ReLU network with N units', x: { label: 'x', min: 0, max: 1 }, y: { min: tg === 'kink' ? -0.05 : -1.6, max: tg === 'kink' ? 0.72 : 1.6 },
        series: [{ name: 'target', color: 'ink', dash: true, pts: xs.filter((_, i) => i % 4 === 0).map((x) => [x, f(x)]), fn: fx },
          { name: 'network', color: 1, width: 2.5, pts: knots, fn: T`$g(x)=f(x_j)+N(x-x_j)\bigl(f(x_{j+1})-f(x_j)\bigr)$ on $[x_j,x_{j+1}]$, $x_j=j/N$, $N=${n}$` }]
          .concat(kinks.val() ? [{ name: 'kinks', color: 1, mode: 'points', pts: knots, fn: T`$(x_j,f(x_j))$, $j=0,\dots,N$` }] : []) });
      out.say(T`$N=${n}$: largest error **${num(e, 3)}** $\le\omega_f(1/N)=${num(w, 3)}$. The bound is the largest rise or fall of the target within one piece, so a steep target needs many units.`); });
  });

  /* 3.4 Derivatives in the weight are limits of networks: difference quotients approach t^k sigma^(k)(theta). */
  I.add('dquot', (host, k) => {
    let order = 1, win = 2; const lam = k.slider({ id: 'l', sym: T`\lambda`, label: 'inner weight', min: 0.01, max: 1.5, value: 0.8, log: true, step: 0.001 }), th = k.slider({ id: 't', sym: T`\theta`, label: 'bias', min: -3, max: 3, step: 0.1, value: 1 });
    k.row(k.seg('order', [['1', '1'], ['2', '2'], ['3', '3']], '1', (v) => { order = +v; }, { sym: 'k' }), lam, th, k.seg('Window', [['2', 't in [\u22122, 2]'], ['4', 't in [\u22124, 4]']], '2', (v) => { win = +v; }));
    const ch = k.chart({ h: 250 }), out = k.read();
    const dsig = (q, t) => { const a = sig(t), d1 = a * (1 - a); return q === 1 ? d1 : q === 2 ? d1 * (1 - 2 * a) : d1 * (1 - 6 * a + 6 * a * a); };
    k.on(() => { const q = order, l = lam.val(), t0 = th.val(), ts = lin(-win, win, 241), C = [1, q, q * (q - 1) / 2, 1].slice(0, q + 1), lim = (t) => Math.pow(t, q) * dsig(q, t0);
      const quo = (t) => { let v = 0; for (let j = 0; j <= q; j++) v += ((q - j) % 2 ? -1 : 1) * (j === 0 || j === q ? 1 : C[j]) * sig(j * l * t + t0); return v / Math.pow(l, q); };
      const e = ts.reduce((m, t) => Math.max(m, Math.abs(quo(t) - lim(t))), 0), top = Math.max(0.05, ...ts.map((t) => Math.abs(lim(t)))) * 1.4;
      ch.set({ title: 'A difference quotient of sigmoid units and its limit as the weight shrinks', x: { label: 't', min: -win, max: win }, y: { min: -top, max: top },
        series: [{ name: 'limit', color: 'ink', dash: true, pts: ts.map((t) => [t, lim(t)]), fn: T`$t^k\sigma^{(k)}(\theta)$, $\sigma(t)=\frac1{1+e^{-t}}$, $k=${q}$, $\theta=${tn(t0, 1)}$` },
          { name: 'network of ' + (q + 1) + ' units', color: 1, width: 2.5, pts: ts.map((t) => [t, quo(t)]), fn: T`$\lambda^{-k}\sum_{j=0}^k(-1)^{k-j}\binom kj\,\sigma(j\lambda t+\theta)$ with $\lambda=${tn(l, 3)}$` }] });
      out.say(T`With $\lambda=${num(l, 3)}$ the network is within **${num(e, 4)}** of $t^k\sigma^{(k)}(\theta)$, and $\sigma^{(k)}(${num(t0, 1)})=${num(dsig(q, t0), 4)}$. Shrink $\lambda$ and the gap closes: monomials, hence polynomials, lie in the closure.`); });
  });

  /* 3.4 Ridge functions vary in one direction; sums of them over many directions can make round shapes. */
  I.add('ridge', (host, k) => {
    let prof = 'bump'; const K = k.slider({ id: 'k', sym: 'K', label: 'directions', min: 1, max: 24, step: 1, value: 1, int: true }), A0 = k.slider({ id: 'a', sym: T`\alpha_0`, label: 'first direction', min: 0, max: 180, step: 1, value: 30, fmt: deg }),
      wS = k.slider({ id: 'w', sym: 's', label: 'width of the bump', min: 0.05, max: 0.6, step: 0.01, value: 0.2 }), oS = k.slider({ id: 'o', sym: T`\omega`, label: 'frequency of the cosine', min: 1, max: 16, step: 0.5, value: 6 }),
      zS = k.slider({ id: 'z', label: 'Window half-width', min: 1, max: 3, step: 0.1, value: 1 });
    k.row(k.seg('profile', [['bump', 'a bump'], ['wave', 'a cosine']], prof, (v) => { prof = v; }, { sym: 'g' }), K, A0, wS, oS, zS);
    const cv = k.canvas(340, 340, 'A sum of ridge functions'), key = k.plotted(), out = k.read();
    k.on(() => { wS.hidden = prof !== 'bump'; oS.hidden = prof === 'bump'; const n = K.val(), a0 = A0.val() * Math.PI / 180, z = zS.val(), sw = wS.val(), om = oS.val();
      const g = prof === 'bump' ? (t) => Math.exp(-(t * t) / (sw * sw)) : (t) => Math.cos(om * t), W = M.range(n, (j) => [Math.cos(a0 + Math.PI * j / n), Math.sin(a0 + Math.PI * j / n)]);
      const F = (x, y) => W.reduce((t, w) => t + g(w[0] * x + w[1] * y), 0) / n;
      I.heat(k, cv, 340, F, { seq: prof === 'bump', box: [-z, z, -z, z] });
      cv.setAttribute('aria-label', (n === 1 ? 'One ridge function' : 'Average of ' + n + ' ridge functions') + ' with a ' + (prof === 'bump' ? 'bump' : 'cosine') + ' profile');
      key.set([{ kind: 'area', bg: prof === 'bump' ? SEQ : DIV, name: 'color', fn: T`$F(x)=\frac1K\sum_{j=1}^Kg(w_j\cdot x)$ on $[-${tn(z, 1)},${tn(z, 1)}]^2$, $w_j=(\cos\alpha_j,\sin\alpha_j)$, $\alpha_j=\alpha_0+\pi j/K$, $K=${n}$; ` + (prof === 'bump' ? T`pale 0, full color 1` : T`full color $\pm1$`) },
        { kind: 'none', name: 'profile', fn: prof === 'bump' ? T`$g(t)=e^{-t^2/s^2}$ with $s=${tn(sw)}$` : T`$g(t)=\cos(\omega t)$ with $\omega=${tn(om, 1)}$` }]);
      out.say(n === 1 ? T`One ridge function $g(w\cdot x)$ is constant along every line perpendicular to $w$: a band across the square. Add directions.`
        : T`The average of $K=${n}$ ridge functions. ` + (prof === 'bump' ? T`Only near the center do all ${n} bands overlap, so the sum peaks there: ridge functions in many directions build a round bump, the step from one dimension to many.` : T`Waves in ${n} directions interfere into a pattern no single direction has.`)); });
  });

  /* 4.1 A rate is a worst case over a class: for L-Lipschitz targets the interpolant's error can be L/(2N). */
  I.add('lipworst', (host, k) => {
    let tg = 'worst'; const N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 1, max: 16, step: 1, value: 4, int: true }), LS = k.slider({ id: 'L', sym: 'L', label: 'Lipschitz constant', min: 0.25, max: 2, step: 0.05, value: 1 }),
      err = k.check({ id: 'err', label: 'Show the error f \u2212 g', value: false });
    k.row(k.seg('target', [['smooth', 'a smooth one'], ['worst', 'the worst one for this grid']], tg, (v) => { tg = v; }, { sym: 'f' }), N, LS, err);
    const ch = k.chart({ h: 240 }), out = k.read(), xs = lin(0, 1, 1601);
    k.on(() => { const n = N.val(), L = LS.val(), f = tg === 'smooth' ? (x) => L * Math.sin(2 * Math.PI * x) / (2 * Math.PI) : (x) => { const u = x * n; return L * Math.abs(u - Math.round(u)) / n; }, g = interpOn(f, n), e = supErr(xs, f, g);
      ch.set({ title: 'Two L-Lipschitz targets and their interpolants on N pieces', x: { label: 'x', min: 0, max: 1 }, y: { min: -0.32 * L, max: 0.6 * L },
        series: [{ name: 'target', color: 'ink', dash: true, pts: xs.filter((_, i) => i % 2 === 0).map((x) => [x, f(x)]), fn: tg === 'smooth' ? T`$f(x)=\frac L{2\pi}\sin(2\pi x)$, $L=${tn(L)}$` : T`$f(x)=L\,\mathrm{dist}\bigl(x,\tfrac1N\mathbb Z\bigr)$: slope $\pm L$, zero at every $j/N$; $L=${tn(L)}$` },
          { name: 'interpolant', color: 1, width: 2.5, pts: lin(0, 1, n + 1).map((x) => [x, f(x)]), fn: T`$g$, linear between the values at $x_j=j/N$, $N=${n}$` }]
          .concat(err.val() ? [{ name: 'error', color: 2, width: 1.6, pts: xs.filter((_, i) => i % 2 === 0).map((x) => [x, f(x) - g(x)]), fn: T`$f(x)-g(x)$` }] : []),
        hlines: [{ y: L / (2 * n), label: 'L/(2N)', name: 'bound', fn: T`$L/(2N)=${tn(L / (2 * n), 3)}$` }] });
      out.say(tg === 'worst' ? T`The zigzag has slope $\pm L$ and vanishes at every grid point, so its interpolant is 0 and the error is exactly **${num(e, 3)}** $=L/(2N)$: the bound for Lipschitz targets is attained. The rate of a class is set by its worst member.`
        : T`This smooth $L$-Lipschitz target has error **${num(e, 4)}**, far below $L/(2N)=${num(L / (2 * n), 3)}$. One target can be easy by accident; $E_N(\mathcal K)$ takes the worst case.`); });
  });

  /* 4.2 The two interpolation bounds, against the actual error, on logarithmic axes. */
  I.add('bound2', (host, k) => {
    const a = k.slider({ id: 'a', sym: 'a', label: 'frequency in sin(ax)', min: 1, max: 40, step: 0.5, value: 8 }), N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 1, max: 512, value: 16, log: true, int: true, step: 0.00001 }),
      bnd = k.check({ id: 'bnd', label: 'Show the two bounds', value: true });
    k.row(a, N, bnd); const ch = k.chart({ h: 260 }), out = k.read(), xs = lin(0, 1, 4001), Ns = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512];
    k.on(() => { const av = a.val(), f = (x) => Math.sin(av * x), L = av * xs.reduce((m, x) => Math.max(m, Math.abs(Math.cos(av * x))), 0), D2 = av * av * xs.reduce((m, x) => Math.max(m, Math.abs(Math.sin(av * x))), 0);
      const err = (n) => Math.max(supErr(xs, f, interpOn(f, n)), 1e-9), nv = N.val();
      ch.set({ title: 'Error of the interpolant of sin(ax) and the two bounds', x: { label: 'units N', log: true, min: 1, max: 512 }, y: { label: 'largest error', log: true, min: 1e-7, max: 10, floor: 1e-7 },
        series: [{ name: 'actual error', color: 1, mode: 'both', r: 3, pts: Ns.map((n) => [n, err(n)]), fn: T`$\|f-g_N\|_\infty$ on $[0,1]$ for $f(x)=\sin(ax)$, $a=${tn(av, 1)}$, $g_N$ its interpolant on $N$ pieces` }]
          .concat(bnd.val() ? [{ name: 'Lipschitz bound', color: 3, dash: true, pts: Ns.map((n) => [n, L / (2 * n)]), fn: T`$L/(2N)$ with $L=\|f'\|_\infty=${tn(L)}$` }, { name: 'second-derivative bound', color: 2, dash: true, pts: Ns.map((n) => [n, D2 / (8 * n * n)]), fn: T`$\|f''\|_\infty/(8N^2)$ with $\|f''\|_\infty=${tn(D2)}$` }] : []),
        vlines: [{ x: nv, name: 'your N', fn: T`$N=${nv}$` }] });
      out.say(T`At $N=${nv}$: error **${num(err(nv), 5)}**, bounds $L/2N=${num(L / (2 * nv), 4)}$ and $\|f''\|_\infty/8N^2=${num(D2 / (8 * nv * nv), 5)}$. Once the grid resolves the oscillations the error follows the second bound, slope $-2$; a higher frequency only delays that by raising $\|f''\|_\infty=a^2$.`); });
  });

  /* 4.3 The lower bound's mechanism: many small bumps with free signs, which a coarse network cannot follow. */
  I.add('lowerbumps', (host, k) => {
    let seed = 4, pat = 'rand'; const Mb = k.slider({ id: 'm', sym: 'M', label: 'bumps', min: 2, max: 64, step: 1, value: 16, int: true }), N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 2, max: 256, value: 12, log: true, int: true, step: 0.00001 }),
      sm = k.slider({ id: 's', sym: 's', label: 'smoothness', min: 1, max: 3, step: 1, value: 1, int: true });
    k.row(Mb, N, sm, k.seg('signs', [['rand', 'random'], ['plus', 'all +'], ['alt', 'alternating']], pat, (v) => { pat = v; }, { sym: T`\xi_j` }), k.button('New random signs', () => { seed++; }));
    const ch = k.chart({ h: 240 }), out = k.read(), xs = lin(0, 1, 2049);
    k.on(() => { const m = Mb.val(), n = N.val(), sv = sm.val(), hgt = Math.pow(m, -sv), r = M.rng(seed * 13 + m), sg = M.range(m, (j) => (pat === 'plus' ? 1 : pat === 'alt' ? (j % 2 ? -1 : 1) : r() < 0.5 ? -1 : 1));
      const f = (x) => { const u = x * m, j = Math.min(m - 1, Math.floor(u)), v = Math.sin(Math.PI * (u - j)); return sg[j] * hgt * v * v; }, g = interpOn(f, n), e = supErr(xs, f, g);
      ch.set({ title: 'A target made of M bumps with free signs, and its interpolant on N pieces', x: { label: 'x', min: 0, max: 1 }, y: { min: -1.3 * hgt, max: 1.3 * hgt, fmt: (v) => num(v, 3) },
        series: [{ name: 'target', color: 'ink', dash: true, width: 1.4, pts: xs.map((x) => [x, f(x)]), fn: T`$f(x)=\sum_{j=1}^M\xi_j\,M^{-s}\,\phi(Mx-j+1)$, $\phi(u)=\sin^2(\pi u)$ on $[0,1)$; $\xi_j=\pm1$, $M=${m}$, $s=${sv}$` },
          { name: 'interpolant', color: 1, width: 2.2, pts: lin(0, 1, n + 1).map((x) => [x, f(x)]), fn: T`$g$, linear between the values at $i/N$, $N=${n}$` }] });
      out.say(T`Bump height $M^{-s}=${num(hgt, 4)}$, error **${num(e, 4)}** (${num(e / hgt, 2)} heights). With $N$ well below $M$ the error is about one bump height. The bumps have $2^M$ sign patterns, all in the class, so accuracy $\varepsilon=M^{-s}$ needs $N\gtrsim M=\varepsilon^{-1/s}$, and $\varepsilon^{-d/s}$ in dimension $d$.`); });
  });

  /* 4.4 Reading a rate: a straight line on logarithmic axes. */
  I.add('slopes', (host, k) => {
    const r = k.slider({ id: 'r', sym: 'r', label: 'rate', min: 0.25, max: 3, step: 0.05, value: 1 }), eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'target error', min: 1e-6, max: 0.1, value: 1e-3, log: true, step: 0.001 }),
      C = k.slider({ id: 'c', sym: 'C', label: 'constant', min: 0.1, max: 10, value: 1, log: true, step: 0.001 }), refs = k.check({ id: 'refs', label: 'Show the rates 1/2 and 2 for comparison', value: true });
    k.row(r, eps, C, refs); const ch = k.chart({ h: 250 }), out = k.read(), Ns = I.logs(1, 1e6, 61);
    k.on(() => { const rv = r.val(), e = eps.val(), cv = C.val(), Ne = Math.pow(cv / e, 1 / rv);
      ch.set({ title: 'Error C N^(\u2212r) on logarithmic axes', x: { label: 'units N', log: true, min: 1, max: 1e6 }, y: { label: 'error', log: true, min: 1e-9, max: 10, floor: 1e-9 },
        series: [{ name: 'rate ' + rv, color: 1, width: 2.5, pts: Ns.map((n) => [n, cv * Math.pow(n, -rv)]), fn: T`$CN^{-r}$ with $C=${tn(cv)}$, $r=${tn(rv)}$` }]
          .concat(refs.val() ? [{ name: 'rate 1/2', color: 'muted', dash: true, pts: Ns.map((n) => [n, Math.pow(n, -0.5)]), fn: T`$N^{-1/2}$` }, { name: 'rate 2', color: 3, dash: true, pts: Ns.map((n) => [n, Math.pow(n, -2)]), fn: T`$N^{-2}$` }] : []),
        hlines: [{ y: e, label: '\u03B5', name: 'target error', fn: T`$\varepsilon=${I.sci(e)}$` }], marks: Ne <= 1e6 && Ne >= 1 ? [{ x: Ne, y: e, label: 'N = ' + I.num(Ne, 0), name: 'units needed', fn: T`$N_\varepsilon=(C/\varepsilon)^{1/r}\approx${I.sci(Ne)}$` }] : [] });
      out.say(T`Slope $-r=-${rv}$. Doubling $N$ divides the error by $2^r=${num(Math.pow(2, rv), 2)}$; one more digit of accuracy multiplies $N$ by $10^{1/r}=${I.sci(Math.pow(10, 1 / rv))}$. Error $\varepsilon=${I.sci(e)}$ needs $N=(C/\varepsilon)^{1/r}\approx$ **$${I.sci(Ne)}$**.`); });
  });

  /* 4.5 The cost eps^(-d/s): exponential in d, softened by s. */
  I.add('sd', (host, k) => {
    let dmax = 30; const sv = k.slider({ id: 's', sym: 's', label: 'smoothness', min: 1, max: 8, step: 1, value: 2, int: true }), eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'accuracy', min: 0.001, max: 0.5, value: 0.01, log: true, step: 0.001 });
    k.row(sv, eps, k.seg('Dimensions shown', [['30', 'd up to 30'], ['100', 'd up to 100']], '30', (v) => { dmax = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const sw = sv.val(), e = eps.val(), ds = M.range(dmax, (i) => i + 1), cost = (d, q) => -d / q * Math.log10(e), fx = (q) => T`$\log_{10}N=\frac d{${q}}\log_{10}\frac1\varepsilon$ with $\varepsilon=${tn(e, 3)}$`;
      ch.set({ title: 'Units needed, N = \u03B5^(\u2212d/s), as a power of ten', x: { label: 'input dimension d', min: 1, max: dmax }, y: { label: 'log\u2081\u2080 N', min: 0 },
        series: [{ name: 's = ' + sw, color: 1, width: 2.5, mode: dmax > 40 ? null : 'both', r: 2.5, pts: ds.map((d) => [d, cost(d, sw)]), fn: fx(sw) }, { name: 's = ' + 2 * sw, color: 2, dash: true, pts: ds.map((d) => [d, cost(d, 2 * sw)]), fn: fx(2 * sw) }, { name: 's = 1', color: 'muted', dash: true, pts: ds.map((d) => [d, cost(d, 1)]), fn: fx(1) }] });
      out.say(T`At $\varepsilon=${num(e, 3)}$ and $s=${sw}$: $d=2$ needs about $10^{${num(cost(2, sw), 1)}}$ units, $d=10$ about $10^{${num(cost(10, sw), 1)}}$, $d=30$ about $10^{${num(cost(30, sw), 1)}}$. Each extra derivative divides the exponent; each extra dimension adds to it.`); });
  });

  /* 5.1 Pieces of random deep networks, against the bound (m+1)^L. */
  I.add('pieces', (host, k) => {
    let seed = 1; const m = k.slider({ id: 'm', sym: 'm', label: 'width', min: 1, max: 16, step: 1, value: 4, int: true }), L = k.slider({ id: 'l', sym: 'L', label: 'hidden layers', min: 1, max: 6, step: 1, value: 3, int: true }),
      bS = k.slider({ id: 'b', sym: T`\beta`, label: 'spread of the biases', min: 0, max: 2, step: 0.05, value: 0.5 }), aS = k.slider({ id: 'a', label: 'Window half-width', min: 1, max: 10, step: 0.5, value: 3 });
    k.row(m, L, bS, aS, k.button('New weights', () => { seed++; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const mv = m.val(), Lv = L.val(), bv = bS.val(), av = aS.val(), xs = lin(-av, av, 24001), r = M.rng(seed * 977 + mv * 31 + Lv), layers = [];
      let fan = 1; for (let l = 0; l < Lv; l++) { layers.push(M.range(mv, () => [M.range(fan, () => M.gauss(r) * Math.sqrt(2 / fan)), M.gauss(r)])); fan = mv; }
      const out1 = M.range(mv, () => M.gauss(r) / Math.sqrt(mv));
      const net = (x) => { let a = [x]; for (const Lr of layers) a = Lr.map((u) => relu(u[0].reduce((t, w, i) => t + w * a[i], 0) + bv * u[1])); return a.reduce((t, v, i) => t + v * out1[i], 0); };
      const ys = xs.map(net); let pieces = 1; const tol = 1e-9 * (1 + Math.max(...ys.map(Math.abs)));
      for (let i = 2; i < ys.length; i++) if (Math.abs(ys[i] - 2 * ys[i - 1] + ys[i - 2]) > tol * 10 + 1e-12) { pieces++; i++; }
      ch.set({ title: 'A ReLU network with random weights, one input', x: { label: 'x', min: -av, max: av }, series: [{ name: 'network', color: 1, width: 2, pts: xs.filter((_, i) => i % 20 === 0).map((x, i) => [x, ys[i * 20]]),
        fn: T`$\Phi(x)=v\cdot a_L(x)$, $a_\ell=\mathrm{ReLU}(W_\ell a_{\ell-1}+b_\ell)$, $a_0=x$, with $(W_\ell)_{ij}\sim N(0,2/d_{\ell-1})$, $(b_\ell)_i\sim N(0,\beta^2)$, $v_i\sim N(0,1/m)$; $m=${mv}$, $L=${Lv}$, $\beta=${tn(bv)}$` }] });
      out.say(T`About **${pieces}** linear pieces on $[-${tn(av, 1)},${tn(av, 1)}]$, against the bound $(m+1)^L=${Math.pow(mv + 1, Lv).toLocaleString('en-US')}$. Random weights come nowhere near the bound: the count grows roughly with the number of units, ${mv * Lv} here. The bound is about what depth can do, which the sawtooth shows next.`); });
  });

  /* 5.2 The sawtooth: 2k units, 2^k pieces. */
  I.add('sawtooth', (host, k) => {
    let zoom = 1; const K = k.slider({ id: 'k', sym: 'k', label: 'compositions', min: 1, max: 8, step: 1, value: 3, int: true }), one = k.check({ id: 'one', label: 'Show one tent', value: true });
    k.row(K, one, k.seg('Window', [['1', 'x in [0, 1]'], ['4', 'x in [0, 1/4]']], '1', (v) => { zoom = +v; })); const ch = k.chart({ h: 240 }), out = k.read();
    k.on(() => { const kk = K.val(), xs = lin(0, 1 / zoom, Math.pow(2, kk) * 8 + 1);
      ch.set({ title: 'The tent map composed with itself k times', x: { label: 'x', min: 0, max: 1 / zoom }, y: { min: 0, max: 1 },
        series: (one.val() ? [{ name: 'one tent', color: 'muted', dash: true, pts: [[0, 0], [0.5, 1], [1, 0]], fn: T`$\Delta(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\tfrac12)$` }] : [])
          .concat([{ name: 'composed', color: 1, width: 2, pts: xs.map((x) => [x, iter(x, kk)]), fn: T`$\Delta^{\circ k}=\Delta\circ\cdots\circ\Delta$, $k=${kk}$ copies` }]) });
      out.say(T`$\Delta^{\circ${kk}}$: $k=${kk}$ hidden layers of width 2, so **${2 * kk}** units, and **${Math.pow(2, kk)}** linear pieces with slopes $\pm2^{${kk}}=\pm${Math.pow(2, kk)}$. One hidden layer needs at least $2^k-1=${Math.pow(2, kk) - 1}$ units for the same function.`); });
  });

  /* 5.3 Squaring with sawtooths: each one subtracted divides the error by four. */
  I.add('squaring', (host, k) => {
    const mS = k.slider({ id: 'm', sym: 'm', label: 'sawtooths', min: 0, max: 6, step: 1, value: 2, int: true }), terms = k.check({ id: 'terms', label: 'Show the subtracted sawtooths', value: false });
    k.row(mS, terms); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), xs = lin(0, 1, 1025), cols = [2, 3, 'muted', 2, 3, 'muted'];
    k.on(() => { const m = mS.val(), fm = (x) => { let v = x; for (let q = 1; q <= m; q++) v -= iter(x, q) / Math.pow(4, q); return v; }, bound = Math.pow(4, -(m + 1)), e = xs.reduce((t, x) => Math.max(t, fm(x) - x * x), 0);
      c1.set({ title: 'x squared and its approximation', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: 1 }, series: [{ name: 'x\u00B2', color: 'ink', dash: true, pts: xs.filter((_, i) => i % 8 === 0).map((x) => [x, x * x]), fn: T`$x^2$` },
        { name: 'f_m', color: 1, width: 2, pts: xs.map((x) => [x, fm(x)]), fn: T`$f_m(x)=x-\sum_{s=1}^m4^{-s}\Delta^{\circ s}(x)$, $m=${m}$` }]
        .concat(terms.val() ? M.range(m, (q) => ({ name: 'term ' + (q + 1), color: cols[q], dash: true, width: 1.3, pts: xs.filter((_, i) => i % 2 === 0).map((x) => [x, iter(x, q + 1) / Math.pow(4, q + 1)]), fn: T`$4^{-${q + 1}}\Delta^{\circ ${q + 1}}(x)$` })) : []) });
      c2.set({ title: 'The error f_m(x) \u2212 x\u00B2', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: bound * 1.15, fmt: (v) => num(v, 4) }, series: [{ name: 'error', color: 2, width: 2, pts: xs.map((x) => [x, fm(x) - x * x]), fn: T`$f_m(x)-x^2$` }],
        hlines: [{ y: bound, label: '4^\u2212(m+1)', name: 'bound', fn: T`$4^{-(m+1)}=${tn(bound, 6)}$` }] });
      out.say(T`$f_m$ interpolates $x^2$ on a grid of mesh $2^{-${m}}$. Largest error **${num(e, 6)}** $=4^{-(m+1)}=${num(bound, 6)}$, with $O(m)$ units: accuracy $\varepsilon$ costs $O(\log(1/\varepsilon))$ units.`); });
  });

  /* 5.3 Multiplication from squaring: xy = 2((x+y)/2)^2 - x^2/2 - y^2/2. */
  I.add('mult', (host, k) => {
    let scale = 'bound'; const mS = k.slider({ id: 'm', sym: 'm', label: 'sawtooths per square', min: 0, max: 6, step: 1, value: 2, int: true });
    k.row(mS, k.seg('Color scale', [['bound', 'full color at the bound'], ['max', 'full color at the largest error']], scale, (v) => { scale = v; }));
    const cv = k.canvas(320, 320, 'Error of the product network over the unit square'), key = k.plotted(), out = k.read();
    k.on(() => { const m = mS.val(), fm = (x) => { let v = x; for (let q = 1; q <= m; q++) v -= iter(x, q) / Math.pow(4, q); return v; }, Pm = (x, y) => 2 * fm((x + y) / 2) - fm(x) / 2 - fm(y) / 2, bound = 2 * Math.pow(4, -(m + 1));
      let worst = 0; for (let i = 0; i <= 64; i++) for (let j = 0; j <= 64; j++) { const x = i / 64, y = j / 64; worst = Math.max(worst, Math.abs(Pm(x, y) - x * y)); }
      const sc = scale === 'bound' ? bound : Math.max(worst, 1e-12); I.heat(k, cv, 320, (x, y) => (Pm(x, y) - x * y) / sc, { box: [0, 1, 0, 1] });
      key.set([{ kind: 'area', bg: DIV, name: 'color', fn: T`$P_m(x,y)-xy$ on $[0,1]^2$, where $P_m(x,y)=2f_m\bigl(\tfrac{x+y}2\bigr)-\tfrac12f_m(x)-\tfrac12f_m(y)$; full color at $\pm${tn(sc, 6)}$` },
        { kind: 'area', color: 'var(--s2)', name: 'above xy' }, { kind: 'area', color: 'var(--s1)', name: 'below xy' }]);
      out.say(T`Each square has error in $[0,4^{-(m+1)}]$, so with weights $2,-\tfrac12,-\tfrac12$ the product has error at most $2\cdot4^{-(m+1)}=${num(bound, 5)}$; the largest found is **${num(worst, 5)}**. Three squarings in parallel: multiplication costs $O(\log(1/\varepsilon))$ units too.`); });
  });

  /* 5.4 A radial function is a composition: first |x|, then a function of one variable. */
  I.add('radial', (host, k) => {
    let kind = 'radial'; const w = k.slider({ id: 'w', sym: T`\omega`, label: 'oscillations', min: 1, max: 8, step: 0.5, value: 3 }), ph = k.slider({ id: 'p', sym: T`\varphi`, label: 'direction of w', min: 0, max: 180, step: 1, value: 37, fmt: deg }),
      zS = k.slider({ id: 'z', label: 'Window half-width', min: 0.5, max: 2, step: 0.1, value: 1 });
    k.row(k.seg('function', [['radial', 'radial: g(\u2016x\u2016)'], ['ridge', 'ridge: g(w\u00B7x)']], kind, (v) => { kind = v; }, { formal: true }), w, ph, zS);
    const cv = k.canvas(320, 320, 'A function of two variables'), key = k.plotted(), out = k.read();
    k.on(() => { ph.hidden = kind !== 'ridge'; const om = w.val(), z = zS.val(), a = ph.val() * Math.PI / 180, g = (r) => Math.cos(2 * Math.PI * om * r);
      I.heat(k, cv, 320, kind === 'radial' ? (x, y) => g(Math.hypot(x, y)) : (x, y) => g(Math.cos(a) * x + Math.sin(a) * y), { box: [-z, z, -z, z] });
      key.set([{ kind: 'area', bg: DIV, name: 'color', fn: (kind === 'radial' ? T`$g(\|x\|)$` : T`$g(w\cdot x)$, $w=(\cos\varphi,\sin\varphi)$, $\varphi=${Math.round(ph.val())}^\circ$`) + T` on $[-${tn(z, 1)},${tn(z, 1)}]^2$, with $g(r)=\cos(2\pi\omega r)$, $\omega=${tn(om, 1)}$; full color $\pm1$` }]);
      out.say(kind === 'radial' ? T`Two hidden layers: the first computes $\|x\|^2=\sum_ix_i^2$ from one-variable squarings, the second applies a function of one variable. One hidden layer has only ridge functions to build these rings from, and in high dimension that takes exponentially many.`
        : T`A ridge function $g(w\cdot x)$, the only shape one unit can make: constant along lines perpendicular to $w$. Compare the rings of the radial function.`); });
  });

  /* 6.1 The curse in numbers: eps^(-d/s) against the atoms in the observable universe. */
  I.add('curse', (host, k) => {
    let dmax = 100; const eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'accuracy', min: 0.01, max: 0.5, value: 0.1, log: true, step: 0.001 }), sv = k.slider({ id: 's', sym: 's', label: 'smoothness', min: 1, max: 4, step: 1, value: 1, int: true });
    k.row(eps, sv, k.seg('Dimensions shown', [['100', 'd up to 100'], ['1000', 'd up to 1000']], '100', (v) => { dmax = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const e = eps.val(), sw = sv.val(), lg = (d) => -d / sw * Math.log10(e), ds = lin(1, dmax, 200);
      ch.set({ title: 'Parameters needed, as a power of ten', x: { label: 'input dimension d', min: 1, max: dmax }, y: { label: 'log\u2081\u2080 of parameters', min: 0, max: Math.max(100, lg(dmax) * 1.05) },
        series: [{ name: 'parameters', color: 1, width: 2.5, pts: ds.map((d) => [d, lg(d)]), fn: T`$\log_{10}\varepsilon^{-d/s}=\frac ds\log_{10}\frac1\varepsilon$ with $\varepsilon=${tn(e)}$, $s=${sw}$` }],
        hlines: [{ y: 80, left: true, label: 'atoms in the observable universe, about 10^80', name: 'atoms', fn: T`$\log_{10}10^{80}=80$` }] });
      out.say(T`With $\varepsilon=${num(e, 2)}$ and $s=${sw}$: $d=2$ needs about $10^{${num(lg(2), 1)}}$, $d=10$ about $10^{${num(lg(10), 1)}}$, $d=100$ about $10^{${num(lg(100), 1)}}$ parameters.`); });
  });

  /* 6.2 The counting argument: M cones of free signs, 2^M functions pairwise 2 eps apart. */
  I.add('bumps', (host, k) => {
    let seed = 3, pat = 'rand'; const eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'accuracy', min: 0.03, max: 0.25, step: 0.005, value: 0.1 }), cen = k.check({ id: 'c', label: 'Mark the centers', value: false });
    k.row(eps, k.seg('signs', [['rand', 'random'], ['plus', 'all +'], ['check', 'checkerboard']], pat, (v) => { pat = v; }, { sym: T`\xi_{ij}` }), cen, k.button('New random signs', () => { seed++; }));
    const cv = k.canvas(320, 320, 'Cones of radius \u03b5 with random signs, one per grid cell'), key = k.plotted(), out = k.read();
    k.on(() => { const e = eps.val(), q = Math.floor(1 / (2 * e)), r = M.rng(seed * 7 + q), sg = M.range(q * q, (t) => (pat === 'plus' ? 1 : pat === 'check' ? ((t % q) + Math.floor(t / q)) % 2 ? -1 : 1 : r() < 0.5 ? -1 : 1));
      const H = I.heat(k, cv, 320, (x, y) => { const i = Math.floor(x / (2 * e)), j = Math.floor(y / (2 * e)); if (i >= q || j >= q) return 0; const cx = e + 2 * e * i, cy = e + 2 * e * j; return sg[j * q + i] * Math.max(0, e - Math.hypot(x - cx, y - cy)) / e; }, { box: [0, 1, 0, 1], res: 1 });
      if (cen.val()) { H.ctx.fillStyle = I.css(H.C.ink); for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { H.ctx.beginPath(); H.ctx.arc((e + 2 * e * i) * H.W, (1 - e - 2 * e * j) * H.W, 2.2 * H.dpr, 0, 2 * Math.PI); H.ctx.fill(); } }
      const Mv = q * q;
      key.set([{ kind: 'area', bg: DIV, name: 'color', fn: T`$f(x)=\sum_{i,j}\xi_{ij}\max\bigl(0,\varepsilon-\|x-c_{ij}\|\bigr)$, $c_{ij}=\bigl((2i+1)\varepsilon,(2j+1)\varepsilon\bigr)$, $\xi_{ij}=\pm1$; full color $\pm\varepsilon$, $\varepsilon=${tn(e, 3)}$` },
        cen.val() ? { kind: 'dot', color: 'ink', name: 'centers', fn: T`the ${Mv} points $c_{ij}$` } : null]);
      out.say(T`$M=\lfloor1/2\varepsilon\rfloor^2=$ **${Mv}** cones of height $\varepsilon$ in the unit square, each with its own sign: $2^{${Mv}}\approx10^{${num(Mv * Math.log10(2), 1)}}$ functions, all 1-Lipschitz, any two $2\varepsilon$ apart at some center. Telling them apart takes $M$ bits; in dimension $d$, $M=\lfloor1/2\varepsilon\rfloor^d$.`); });
  });

  /* 6.3 Barron's constant for a Gaussian grows like sqrt(d). */
  I.add('barron', (host, k) => {
    const dS = k.slider({ id: 'd', sym: 'd', label: 'dimension', min: 1, max: 1000, value: 100, log: true, int: true, step: 0.00001 }), eps = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'accuracy', min: 0.001, max: 0.5, value: 0.05, log: true, step: 0.001 }),
      rS = k.slider({ id: 'r', sym: 'r', label: 'radius of the ball', min: 0.25, max: 4, value: 1, log: true, step: 0.001 }), sq = k.check({ id: 'sq', label: 'Show \u221Ad for comparison', value: true });
    k.row(dS, eps, rS, sq); const ch = k.chart({ h: 250 }), out = k.read(), ds = I.logs(1, 1000, 60), Cf = (d) => Math.SQRT2 * Math.exp(I.lgamma((d + 1) / 2) - I.lgamma(d / 2));
    k.on(() => { const d = dS.val(), e = eps.val(), rv = rS.val(), c = Cf(d), n = Math.pow(2 * rv * c / e, 2);
      ch.set({ title: 'Barron constant of the Gaussian exp(\u2212\u2016x\u2016\u00B2/2)', x: { label: 'dimension d', log: true, min: 1, max: 1000 }, y: { label: 'C_f', log: true, min: 0.5, max: 50 },
        series: [{ name: 'Barron constant', color: 1, width: 2.5, pts: ds.map((v) => [v, Cf(v)]), fn: T`$C_f=\mathbb E\|Z\|=\sqrt2\,\Gamma\bigl(\tfrac{d+1}2\bigr)/\Gamma\bigl(\tfrac d2\bigr)$ for $f(x)=e^{-\|x\|^2/2}$, $Z\sim N(0,I_d)$` }]
          .concat(sq.val() ? [{ name: '\u221Ad', color: 2, dash: true, pts: ds.map((v) => [v, Math.sqrt(v)]), fn: T`$\sqrt d$` }] : []), marks: [{ x: d, y: c, name: 'your d', fn: T`$C_f=${tn(c)}$ at $d=${d}$` }] });
      out.say(T`For this Gaussian, $\hat f$ is a Gaussian too and $C_f=\int\|\omega\|\,|\hat f(\omega)|\,d\omega=\mathbb E\|Z\|=${num(c, 2)}$ at $d=${d}$, close to $\sqrt d$. On the ball of radius $r=${tn(rv)}$, accuracy $\varepsilon=${num(e, 3)}$ in $L^2(\mu)$ needs $n=(2rC_f/\varepsilon)^2\approx$ **$${I.sci(n)}$** units: polynomial in $d$, not exponential.`); });
  });

  /* 6.4 Maurey's argument: averages of k random atoms, error^2 about B^2/k, in any dimension. */
  I.add('maurey', (host, k) => {
    let dim = '10', seed = 1; const kS = k.slider({ id: 'k', sym: 'k', label: 'atoms sampled', min: 1, max: 512, value: 8, log: true, int: true, step: 0.00001 }), RS = k.slider({ id: 'R', label: 'Draws averaged for the curve', min: 8, max: 48, step: 8, value: 24, int: true });
    k.row(k.seg('dimension', [['1', '1'], ['10', '10'], ['100', '100'], ['300', '300']], dim, (v) => { dim = v; }, { sym: 'd' }), kS, RS, k.button('New sample', () => { seed++; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), cache = {}, J = 400, Pn = 160, ks = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
    const setup = (d) => { if (cache[d]) return cache[d]; const r = M.rng(17 + d), sc = 3 / Math.sqrt(d), atoms = M.range(J, () => [M.range(d, () => sc * M.gauss(r)), 0]);
      const X = M.range(Pn, () => M.range(d, () => 2 * r() - 1)), lineDir = M.range(d, () => M.gauss(r)), nrm = Math.hypot(...lineDir), Lx = lin(-1, 1, 81).map((t) => lineDir.map((v) => v / nrm * t * Math.sqrt(d) * 0.55));
      const val = (a, x) => Math.cos(a[0].reduce((t, w, i) => t + w * x[i], 0) + a[1]), G = atoms.map((a) => X.map((x) => val(a, x))), GL = atoms.map((a) => Lx.map((x) => val(a, x)));
      const f = X.map((_, p) => G.reduce((t, row) => t + row[p], 0) / J), fL = Lx.map((_, p) => GL.reduce((t, row) => t + row[p], 0) / J); return (cache[d] = { G, GL, f, fL, curves: {} }); };
    const err2 = (S, idx) => S.f.reduce((t, fv, p) => { let a = 0; for (const j of idx) a += S.G[j][p]; return t + (fv - a / idx.length) ** 2; }, 0) / Pn;
    k.on(() => { const d = +dim, S = setup(d), kv = kS.val(), R = RS.val(), r = M.rng(seed * 131 + d + kv), idx = M.range(kv, () => Math.floor(r() * J)), e2 = err2(S, idx);
      const curve = S.curves[R] || (S.curves[R] = ks.map((q) => { const rr = M.rng(5 + q + d); let t = 0; for (let rep = 0; rep < R; rep++) t += err2(S, M.range(q, () => Math.floor(rr() * J))); return [q, t / R]; }));
      const fk = S.fL.map((_, p) => idx.reduce((t, j) => t + S.GL[j][p], 0) / kv);
      c1.set({ title: 'Along a line through the cube', x: { label: 'position', min: -1, max: 1 }, y: { min: -1.1, max: 1.1 }, series: [{ name: 'f', color: 'ink', dash: true, pts: S.fL.map((v, i) => [-1 + i / 40, v]), fn: T`$f(x)=\frac1{400}\sum_{j=1}^{400}\cos(w_j\cdot x)$, $w_j\sim N\bigl(0,\tfrac9dI_d\bigr)$, $d=${d}$` },
        { name: 'average of k atoms', color: 1, width: 2, pts: fk.map((v, i) => [-1 + i / 40, v]), fn: T`$\frac1k\sum_{i=1}^kg_i$, each $g_i$ drawn at random from the 400 atoms; $k=${kv}$` }] });
      c2.set({ title: 'Mean squared error against k', x: { label: 'k', log: true, min: 1, max: 512 }, y: { log: true, min: 1e-4, max: 2 }, series: [{ name: 'error\u00B2', color: 1, mode: 'both', r: 3, pts: curve, fn: T`$\bigl\|f-\frac1k\sum_ig_i\bigr\|^2$ on 160 random points of the cube, mean of ${R} draws` },
        { name: 'bound', color: 2, dash: true, pts: ks.map((q) => [q, 1 / q]), fn: T`$B^2/k$ with $B=1$` }], marks: [{ x: kv, y: Math.max(e2, 1e-4), name: 'this draw', fn: T`$${tn(e2, 4)}$ at $k=${kv}$` }] });
      out.say(T`Atoms $\cos(w\cdot x)$ with random $w\in\mathbb R^{${d}}$, so $\|g\|\le B=1$; their average over all $w$ is a smooth bump. This draw of $k=${kv}$: $\|f-\tfrac1k\sum g_i\|^2=$ **${num(e2, 4)}**, against the bound $B^2/k=${num(1 / kv, 4)}$. Switch the dimension: the curve stays on the line $1/k$, like a Monte Carlo integral.`); });
  });

  /* 6.5 Learned features against a fixed dictionary: C1 n^(-1/2) against the lower bound (C2/d) n^(-1/d). */
  I.add('adaptive', (host, k) => {
    let top = 12; const dS = k.slider({ id: 'd', sym: 'd', label: 'dimension', min: 3, max: 200, value: 50, log: true, int: true, step: 0.00001 }),
      c1S = k.slider({ id: 'c1', sym: 'C_1', label: 'constant of the learned rate', min: 0.1, max: 10, value: 1, log: true, step: 0.001 }), c2S = k.slider({ id: 'c2', sym: 'C_2', label: 'constant of the fixed rate', min: 0.1, max: 10, value: 1, log: true, step: 0.001 });
    k.row(dS, c1S, c2S, k.seg('Range of n', [['12', 'up to 10\u00B9\u00B2'], ['40', 'up to 10\u2074\u2070']], '12', (v) => { top = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const d = dS.val(), C1 = c1S.val(), C2 = c2S.val(), nmax = Math.pow(10, top), ns = I.logs(1, nmax, 120), cross = Math.pow(d * C1 / C2, 1 / (0.5 - 1 / d));
      ch.set({ title: 'Error rates (schematic: the constants are yours to set)', x: { label: 'basis functions n', log: true, min: 1, max: nmax }, y: { label: 'error', log: true, min: top > 20 ? 1e-21 : 1e-7, max: 10 },
        series: [{ name: 'learned features', color: 1, width: 2.5, pts: ns.map((n) => [n, C1 * Math.pow(n, -0.5)]), fn: T`$C_1n^{-1/2}$ with $C_1=${tn(C1)}$` }, { name: 'fixed dictionary, lower bound', color: 2, width: 2.5, pts: ns.map((n) => [n, C2 * Math.pow(n, -1 / d) / d]), fn: T`$\frac{C_2}d\,n^{-1/d}$ with $C_2=${tn(C2)}$, $d=${d}$` }],
        marks: cross < nmax && cross > 1 ? [{ x: cross, y: C1 * Math.pow(cross, -0.5), label: 'crossing', name: 'crossing', fn: T`$n=(dC_1/C_2)^{1/(1/2-1/d)}\approx${I.sci(cross)}$` }] : [] });
      out.say(T`With $d=${d}$ the fixed dictionary's lower bound barely moves: a hundredfold larger basis lowers it by a factor $100^{1/d}=${num(Math.pow(100, 1 / d), 3)}$. The adaptive rate overtakes it at $n\approx${I.sci(cross)}$ and keeps going. Schematic: the constants only move the crossing; the exponents are the point.`); });
  });
})();
