/* Interactive illustrations, Part I: units 1 (the learning problem) and 2 (neural networks).
   Every illustration says what it plots: its key lists each curve with the formula and the current values. Its
   controls come in two groups: formal variables (the symbols of that formula, given with sym) and other settings
   (the sample drawn, the window, what is shown). */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, s = A.s, T = String.raw;
  const lin = I.lin, relu = I.relu, num = I.num, tn = P.tn, ts = P.ts, tc = P.tc;

  /* 1.1 The excess risk of a predictor is its squared L2 distance to the regression function. */
  I.add('risk', (host, k) => {
    const xs = lin(-1, 1, 401), fsOf = (w) => (x) => 0.75 * Math.sin(w * x) + 0.3 * x * x; let seed = 7;
    const a = k.slider({ id: 'a', sym: 'a', label: 'intercept', min: -1, max: 1, step: 0.01, value: -0.4 }), b = k.slider({ id: 'b', sym: 'b', label: 'slope', min: -2, max: 2, step: 0.01, value: -0.6 }),
      sg = k.slider({ id: 'sig', sym: T`\sigma`, label: 'noise level', min: 0, max: 0.8, step: 0.01, value: 0.3 }), om = k.slider({ id: 'om', sym: T`\omega`, label: 'frequency in f*', min: 0, max: 8, step: 0.1, value: 2.6 }),
      nS = k.slider({ id: 'n', label: 'Points drawn', min: 10, max: 400, step: 1, value: 80, int: true });
    const bestLine = (fs) => { const a0 = I.mean(xs, fs), b0 = 3 * I.mean(xs, (x) => x * fs(x)); return [a0, b0, I.mean(xs, (x) => (a0 + b0 * x - fs(x)) ** 2)]; };
    k.row(a, b, sg, om, nS, k.button('Best line', () => { const [a0, b0] = bestLine(fsOf(om.val())); a.set(+a0.toFixed(2)); b.set(+b0.toFixed(2)); }), k.button('New sample', () => { seed++; }));
    const ch = k.chart({ h: 270 }), out = k.read();
    k.on(() => { const av = a.val(), bv = b.val(), sig = sg.val(), w = om.val(), n = nS.val(), fs = fsOf(w), r = M.rng(seed * 101 + 7);
      const pts = M.range(n, () => { const x = 2 * r() - 1; return [x, fs(x) + sig * M.gauss(r)]; }), ex = I.mean(xs, (x) => (av + bv * x - fs(x)) ** 2), best = bestLine(fs)[2];
      ch.set({ title: 'A sample, the regression function and a linear predictor', x: { label: 'x', min: -1, max: 1 }, y: { min: -2.4, max: 2.4 },
        series: [{ name: 'sample', color: 3, mode: 'points', r: 2.6, pts, fn: T`points $(x_i,y_i)$ with $y_i=f^\star(x_i)+\sigma\varepsilon_i$, $x_i\sim U[-1,1]$, $\varepsilon_i\sim N(0,1)$; $n=${n}$` },
          { name: 'regression function', color: 'ink', dash: true, pts: xs.filter((_, i) => i % 4 === 0).map((x) => [x, fs(x)]), fn: T`$f^\star(x)=0.75\sin(\omega x)+0.3x^2$ with $\omega=${tn(w, 1)}$` },
          { name: 'your line', color: 1, width: 2.5, pts: [[-1, av - bv], [1, av + bv]], fn: T`$f(x)=a+bx=${tn(av)}${ts(bv)}\,x$` }] });
      out.say(T`Risk $R(f)=\sigma^2+\mathbb E(f-f^\star)^2=${num(sig * sig, 3)}+${num(ex, 3)}=$ **${num(ex + sig * sig, 3)}**. The best line still has excess ${num(best, 3)}: no line reaches $f^\star$, and that remainder is the approximation error of the class of lines. Raise $\omega$ and it grows.`); });
  });

  /* 1.2 ERM over thresholds: the chosen predictor's training error is biased downward, its risk upward. */
  I.add('erm', (host, k) => {
    const sample = (n, r, eta, t0) => { const x = new Float64Array(n), y = new Uint8Array(n); for (let i = 0; i < n; i++) { x[i] = r(); y[i] = (x[i] >= t0) !== (r() < eta) ? 1 : 0; } return [x, y]; };
    const erm = (x, y, steps) => { const n = x.length, o = Array.from(x.keys()).sort((i, j) => x[i] - x[j]); let left1 = 0, right0 = 0; for (let i = 0; i < n; i++) if (!y[i]) right0++;
      let best = right0, bi = 0, prev = right0; const st = steps ? [[0, right0 / n]] : null;
      for (let j = 0; j < n; j++) { const i = o[j]; if (y[i]) left1++; else right0--; const e = left1 + right0; if (st) st.push([x[i], prev / n], [x[i], e / n]); prev = e; if (e < best) { best = e; bi = j + 1; } }
      if (st) st.push([1, prev / n]); const lo = bi ? x[o[bi - 1]] : 0, hi = bi < n ? x[o[bi]] : 1; return { t: (lo + hi) / 2, train: best / n, st }; };
    let seed = 3; const avg = new Map();
    const nS = k.slider({ id: 'n', sym: 'n', label: 'sample size', min: 10, max: 2000, value: 40, log: true, int: true }), eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'label noise', min: 0, max: 0.45, step: 0.01, value: 0.2 }),
      tS = k.slider({ id: 'ts', sym: T`t^\star`, label: 'true threshold', min: 0.1, max: 0.9, step: 0.01, value: 0.5 }), mS = k.slider({ id: 'm', label: 'Samples averaged', min: 20, max: 300, step: 10, value: 200, int: true });
    k.row(nS, eS, tS, mS, k.button('New sample', () => { seed++; }));
    const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const nv = nS.val(), eta = eS.val(), t0 = tS.val(), m = mS.val(), R = (t) => eta + (1 - 2 * eta) * Math.abs(t - t0), [x, y] = sample(nv, M.rng(seed * 7919 + nv), eta, t0), e = erm(x, y, true), key = [nv, eta, t0, m].join();
      if (!avg.has(key)) { const r = M.rng(99 + nv); let tr = 0, rk = 0; for (let j = 0; j < m; j++) { const [xa, ya] = sample(nv, r, eta, t0), z = erm(xa, ya, false); tr += z.train; rk += R(z.t); } avg.set(key, [tr / m, rk / m]); }
      const [aTr, aRk] = avg.get(key);
      ch.set({ title: 'True and empirical risk of the threshold classifiers', x: { label: 'threshold t', min: 0, max: 1 }, y: { label: 'error', min: 0, max: 0.75 },
        series: [{ name: 'risk', color: 1, pts: [[0, R(0)], [t0, R(t0)], [1, R(1)]], fn: T`$R(t)=\eta+(1-2\eta)\,|t-t^\star|$ with $\eta=${tn(eta)}$, $t^\star=${tn(t0)}$` },
          { name: 'empirical risk', color: 2, width: 1.6, pts: e.st, fn: T`$\hat R_n(t)=\frac1n\sum_{i=1}^n\mathbf 1\bigl[\mathbf 1[x_i\ge t]\ne y_i\bigr]$ on this sample, $n=${nv}$` }],
        hlines: [{ y: eta, label: 'best possible', name: 'Bayes risk', fn: T`$R^\star=\eta=${tn(eta)}$` }],
        marks: [{ x: e.t, y: e.train, color: 2, label: 'ERM', name: 'ERM', fn: T`$\hat t=\arg\min_t\hat R_n(t)=${tn(e.t)}$, training error $${tn(e.train, 3)}$` }, { x: e.t, y: R(e.t), color: 1, name: 'its risk', fn: T`$R(\hat t)=${tn(R(e.t), 3)}$` }] });
      out.say(T`Averaged over ${m} samples of size ${nv}: $\mathbb E\,\hat R_n(\hat f)=${num(aTr, 3)}\le\eta=${num(eta)}\le\mathbb E\,R(\hat f)=${num(aRk, 3)}$. The training error of the chosen threshold is biased down and its risk up; the gap closes as $n$ grows.`); });
  });

  /* 1.3 The classical trade-off, schematic: approximation k^(-alpha) against generalization c sqrt(k/n). */
  I.add('tradeoff', (host, k) => {
    let range = 3;
    const n = k.slider({ id: 'n', sym: 'n', label: 'sample size', min: 10, max: 100000, value: 1000, log: true, int: true }), al = k.slider({ id: 'al', sym: T`\alpha`, label: 'approximation exponent', min: 0.25, max: 2, step: 0.05, value: 1 }),
      c = k.slider({ id: 'c', sym: 'c', label: 'complexity constant', min: 0.2, max: 3, step: 0.05, value: 1 });
    k.row(n, al, c, k.seg('Sizes shown', [['3', 'k up to 10\u00b3'], ['5', 'k up to 10\u2075']], '3', (v) => { range = +v; }));
    const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const nv = n.val(), a = al.val(), cv = c.val(), top = Math.pow(10, range), ks = I.logs(1, top, 220), es = (q) => cv * Math.sqrt(q / nv);
      const k0 = Math.max(1, Math.pow(2 * a * Math.sqrt(nv) / cv, 1 / (a + 0.5))), best = Math.pow(k0, -a) + es(k0), kx = Math.min(k0, top);
      ch.set({ title: 'Approximation error, generalization error and their sum against the size of the class (schematic)', x: { label: 'size of the class k', log: true, min: 1, max: top }, y: { label: 'error', min: 0, max: 1.4 },
        series: [{ name: 'approximation', color: 2, pts: ks.map((q) => [q, Math.pow(q, -a)]), fn: T`$k^{-\alpha}$ with $\alpha=${tn(a)}$` }, { name: 'generalization', color: 3, pts: ks.map((q) => [q, es(q)]), fn: T`$c\sqrt{k/n}$ with $c=${tn(cv)}$, $n=${tn(nv, 0)}$` },
          { name: 'their sum', color: 1, width: 2.5, pts: ks.map((q) => [q, Math.pow(q, -a) + es(q)]), fn: T`$k^{-\alpha}+c\sqrt{k/n}$` }],
        marks: [{ x: kx, y: Math.pow(kx, -a) + es(kx), label: k0 > top ? 'best size is further right' : 'best size', name: 'best size', fn: T`$k^\star=\bigl(2\alpha\sqrt n/c\bigr)^{1/(\alpha+1/2)}\approx${tn(Math.round(k0), 0)}$` }] });
      out.say(T`The sum is smallest at $k^\star\approx$ **${Math.round(k0).toLocaleString('en-US')}**, where it equals ${num(best, 3)}. Since $k^\star\propto n^{1/(2\alpha+1)}$, multiplying $n$ by 8 multiplies $k^\star$ by $8^{1/(2\alpha+1)}=${num(Math.pow(8, 1 / (2 * a + 1)))}$: more data pays for a larger class.`); });
  });

  /* 1.4 Hoeffding's bound against the exact binomial tail. */
  I.add('hoeffding', (host, k) => {
    const tS = k.slider({ id: 't', sym: 't', label: 'deviation', min: 0.01, max: 0.25, step: 0.01, value: 0.05 }), pS = k.slider({ id: 'p', sym: 'p', label: 'mean of the coin', min: 0.05, max: 0.95, step: 0.05, value: 0.5 }),
      nS = k.slider({ id: 'n', sym: 'n', label: 'sample size', min: 10, max: 5000, value: 500, log: true, int: true, step: 0.00001 }), dS = k.slider({ id: 'd', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, value: 0.05, log: true, fmt: (v) => v.toPrecision(2) }),
      cheb = k.check({ id: 'cheb', label: 'Also show Chebyshev\u2019s bound', value: false });
    k.row(tS, pS, nS, dS, cheb); const ch = k.chart({ h: 270 }), out = k.read(), grid = I.logs(5, 5000, 70).map(Math.round).filter((v, i, a) => i === 0 || v !== a[i - 1]);
    const tail = (n, p, t) => { const lo = Math.floor(n * (p - t) + 1e-9), hi = Math.ceil(n * (p + t) - 1e-9), lp = Math.log(p), lq = Math.log(1 - p), term = (j) => Math.exp(I.lchoose(n, j) + j * lp + (n - j) * lq); let sum = 0;
      for (let j = 0; j <= Math.min(lo, n); j++) sum += term(j); for (let j = Math.max(hi, 0); j <= n; j++) sum += term(j); return Math.min(1, sum); };
    k.on(() => { const t = tS.val(), p = pS.val(), nv = nS.val(), dl = dS.val(), bound = (n) => Math.min(1, 2 * Math.exp(-2 * n * t * t)), e0 = tail(nv, p, t), b0 = bound(nv), nd = Math.log(2 / dl) / (2 * t * t);
      const series = [{ name: 'exact', color: 1, pts: grid.map((n) => [n, tail(n, p, t)]).filter((q) => q[1] > 1e-7), fn: T`$\mathbb P\bigl(|\bar Z_n-p|\ge t\bigr)=\sum_{|j/n-p|\ge t}\binom nj p^j(1-p)^{n-j}$ for a coin with $p=${tn(p)}$, $t=${tn(t)}$` },
        { name: 'Hoeffding\u2019s bound', color: 2, dash: true, pts: grid.map((n) => [n, bound(n)]).filter((q) => q[1] > 1e-7), fn: T`$2e^{-2nt^2}$` }];
      if (cheb.val()) series.push({ name: 'Chebyshev\u2019s bound', color: 3, dash: true, pts: grid.map((n) => [n, Math.min(1, p * (1 - p) / (n * t * t))]), fn: T`$p(1-p)/(nt^2)$` });
      ch.set({ title: 'Probability that a sample mean is off by at least t', x: { label: 'sample size n', log: true, min: 5, max: 5000 }, y: { label: 'probability', log: true, min: 1e-6, max: 1, floor: 1e-6 }, series,
        hlines: [{ y: dl, label: '\u03b4', left: true, name: 'failure probability', fn: T`$\delta=${tn(dl, 3)}$` }],
        vlines: [{ x: nv, name: 'your sample size', fn: T`$n=${nv}$` }, { x: Math.min(nd, 5000), label: nd > 5000 ? 'needed n is off the chart' : 'n needed', row: 1, name: 'enough for confidence 1 \u2212 \u03b4', fn: T`$n_\delta=\ln(2/\delta)/(2t^2)=${tn(Math.ceil(nd), 0)}$` }],
        marks: [{ x: nv, y: Math.max(e0, 1e-6), color: 1 }, { x: nv, y: Math.max(b0, 1e-6), color: 2 }] });
      out.say(T`At $n=${nv}$: exact probability **$${I.sci(e0)}$**, bound $2e^{-2nt^2}=${I.sci(b0)}$. The bound ignores the variance $p(1-p)$, so it is loosest for $p$ near 0 or 1. At this $n$, with probability $1-\delta$, $|R(f)-\hat R_n(f)|\le\sqrt{\ln(2/\delta)/2n}=${num(Math.sqrt(Math.log(2 / dl) / (2 * nv)), 3)}$.`); });
  });

  /* 2.1 Counting parameters. */
  I.add('params', (host, k) => {
    const d0 = k.slider({ id: 'd0', sym: 'd_0', label: 'input dimension', min: 1, max: 64, step: 1, value: 10, int: true }), L = k.slider({ id: 'l', sym: 'L', label: 'depth (affine maps)', min: 2, max: 6, step: 1, value: 3, int: true }),
      w = k.slider({ id: 'w', sym: T`d_\ell`, label: 'hidden width', min: 1, max: 64, step: 1, value: 20, int: true }), dL = k.slider({ id: 'dl', sym: 'd_L', label: 'output dimension', min: 1, max: 10, step: 1, value: 1, int: true }),
      bias = k.check({ id: 'b', sym: T`b_\ell`, label: 'biases included', value: true }), capS = k.slider({ id: 'cap', label: 'Units drawn per layer', min: 3, max: 12, step: 1, value: 8, int: true });
    k.row(d0, L, w, dL, bias, capS); const svg = k.svg(640, 250, 'Diagram of the network'), key = k.plotted(null, 'Drawn'), out = k.read();
    k.on(() => { const cap = capS.val(), hid = L.val() - 1, dims = [d0.val()].concat(Array(hid).fill(w.val()), [dL.val()]), cols = dims.length, X = (i) => 46 + i * (548 / (cols - 1)), kids = [], bv = bias.val();
      const sp = Math.min(24, 196 / Math.max(1, cap - 1)), rad = Math.min(8, sp * 0.4), shown = (d) => (d > cap ? cap : d), Y = (j, m) => 112 + (j - (m - 1) / 2) * sp, real = (d, j) => !(d > cap && j === cap - 2);
      for (let i = 0; i + 1 < cols; i++) { const m1 = shown(dims[i]), m2 = shown(dims[i + 1]);
        for (let a = 0; a < m1; a++) for (let b = 0; b < m2; b++) if (real(dims[i], a) && real(dims[i + 1], b)) kids.push(s('line', { class: 'edge', x1: X(i), y1: Y(a, m1), x2: X(i + 1), y2: Y(b, m2) })); }
      dims.forEach((d, i) => { const m = shown(d), cls = i === 0 ? 'node in' : i === cols - 1 ? 'node out' : 'node hid';
        for (let j = 0; j < m; j++) kids.push(real(d, j) ? s('circle', { class: cls, cx: X(i), cy: Y(j, m), r: rad }) : s('text', { x: X(i), y: Y(j, m) + 5, 'text-anchor': 'middle', class: 'big' }, '\u22EE'));
        kids.push(s('text', { x: X(i), y: 232, 'text-anchor': 'middle', class: 'big' }, String(d)), s('text', { x: X(i), y: 247, 'text-anchor': 'middle' }, i === 0 ? 'input' : i === cols - 1 ? 'output' : 'hidden ' + i)); });
      svg.replaceChildren(...kids);
      const per = (l) => dims[l + 1] * (dims[l] + (bv ? 1 : 0)), total = dims.slice(1).reduce((t, d, l) => t + per(l), 0), terms = dims.slice(1).map((d, l) => d + T`\cdot` + (bv ? '(' + dims[l] + '+1)' : dims[l])).join('+');
      key.set([{ kind: 'ring', color: 'var(--ink3)', bg: 'var(--wash)', name: 'input', fn: T`$x\in\mathbb R^{d_0}$, $d_0=${dims[0]}$` },
        { kind: 'ring', color: 'var(--accent)', bg: 'var(--accent-soft)', name: 'hidden layers', fn: T`$a_\ell=\sigma(W_\ell a_{\ell-1}${bv ? '+b_\\ell' : ''})\in\mathbb R^{${w.val()}}$ for $\ell=1,\dots,${hid}$, with $a_0=x$` },
        { kind: 'dot', color: 'var(--accent-pop)', name: 'output', fn: T`$\Phi_\theta(x)=W_La_{L-1}${bv ? '+b_L' : ''}\in\mathbb R^{${dims[cols - 1]}}$, $L=${cols - 1}$` },
        { kind: 'edge', color: 'var(--ink3)', name: 'lines', fn: T`one per weight $(W_\ell)_{ij}$; a layer wider than ${cap} is drawn with ${cap} units` }]);
      out.say(T`Parameters: $${terms}=$ **${total.toLocaleString('en-US')}**. The hidden-to-hidden terms grow like the square of the width, so doubling the width roughly quadruples them.`); });
  });

  /* 2.1 A gallery of activation functions: each one with its slope, and the properties the course relies on. */
  I.add('activations', (host, k) => {
    const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
    const sg = (x) => 1 / (1 + Math.exp(-x)), sp = (x) => (x > 30 ? x : Math.log1p(Math.exp(x))), LAM = 1.0507009873554805, ALF = 1.6732632423543772;
    /* a cubic B-spline on 5 equal cells of [-3, 3], with fixed coefficients: the kind of curve a KAN learns on each edge */
    const KN = (u) => (u < 0 || u >= 4 ? 0 : u < 1 ? u ** 3 / 6 : u < 2 ? (-3 * u ** 3 + 12 * u ** 2 - 12 * u + 4) / 6 : u < 3 ? (3 * u ** 3 - 24 * u ** 2 + 60 * u - 44) / 6 : (4 - u) ** 3 / 6);
    const HS = 6 / 5, CS = [0.3, -0.8, 0.5, -0.1, 0.7, 1.2, -0.2, 0.6], spline = (x) => CS.reduce((a, c, i) => a + c * KN((x - (-3 + (i - 3) * HS)) / HS), 0);
    const SA = 'semialgebraic: definable in the real field', EX = T`definable in $\mathbb R_{\exp}$`, PF = T`definable in a Pfaffian structure, but not in $\mathbb R_{\mathrm{an},\exp}$`;
    /* id: [label, f(x, prm), formula in TeX (with the current parameters), smoothness, definability, universal?] */
    const AF = {
      relu: ['ReLU', (x) => Math.max(x, 0), () => T`\max(t,0)`, 'continuous, with a kink at 0', SA, true],
      leaky: ['Leaky ReLU and PReLU', (x, q) => Math.max(x, q.a * x), (q) => T`\max(t,${tn(q.a)}t)`, 'continuous, with a kink at 0 unless the slope is 1', SA, true],
      relup: [T`ReLU to a power`, (x, q) => Math.max(x, 0) ** q.p, (q) => T`\max(t,0)^{${q.p}}`, null, SA, true],
      step: ['Hard threshold', (x) => (x >= 0 ? 1 : 0), () => T`\mathbf 1[t\ge0]`, 'not continuous: a jump at 0', SA, true],
      htanh: ['Hard tanh', (x) => Math.max(-1, Math.min(1, x)), () => T`\max(-1,\min(1,t))`, T`continuous, with kinks at $\pm1$`, SA, true],
      hsig: ['Hard sigmoid', (x) => Math.max(0, Math.min(1, (x + 3) / 6)), () => T`\max\bigl(0,\min(1,\tfrac{t+3}6)\bigr)`, T`continuous, with kinks at $\pm3$`, SA, true],
      spline: ['Cubic spline (as in KANs)', spline, () => T`\textstyle\sum_{i=0}^7c_iB_i(t)`, 'twice continuously differentiable; zero outside the grid', SA, true],
      sigmoid: ['Logistic sigmoid', sg, () => T`1/(1+e^{-t})`, 'infinitely differentiable', EX, true],
      tanh: ['tanh', Math.tanh, () => T`\tanh t`, 'infinitely differentiable', EX, true],
      softplus: ['Softplus', sp, () => T`\log(1+e^t)`, 'infinitely differentiable', EX, true],
      elu: ['ELU', (x, q) => (x >= 0 ? x : q.e * Math.expm1(x)), (q) => T`t\ \text{if }t\ge0,\ ${tn(q.e)}(e^t-1)\ \text{if }t<0`, null, EX, true],
      selu: ['SELU', (x) => LAM * (x >= 0 ? x : ALF * Math.expm1(x)), () => T`1.0507\,\mathrm{ELU}_{1.6733}(t)`, 'continuous, with a kink at 0', EX, true],
      gelu: ['GELU', (x) => 0.5 * x * (1 + erf(x / Math.SQRT2)), () => T`t\,\Phi(t)=\tfrac t2\bigl(1+\mathrm{erf}(t/\sqrt2)\bigr)`, 'infinitely differentiable', PF, true],
      gelut: ['GELU, tanh approximation', (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))), () => T`\tfrac t2\bigl(1+\tanh(\sqrt{2/\pi}\,(t+0.044715t^3))\bigr)`, 'infinitely differentiable', EX, true],
      swish: ['Swish (SiLU when the factor is 1)', (x, q) => x * sg(q.b * x), (q) => T`t/(1+e^{-${tn(q.b)}t})`, 'infinitely differentiable', EX, true],
      swiglu: [T`SwiGLU, along $x_1=x_2=t$`, (x, q) => x * x * sg(q.b * x), (q) => T`x_1\,\mathrm{Swish}(x_2)\text{ at }x_1=x_2=t:\ t^2/(1+e^{-${tn(q.b)}t})`, 'infinitely differentiable', EX, true],
      softsign: ['Softsign', (x) => x / (1 + Math.abs(x)), () => T`t/(1+|t|)`, 'once continuously differentiable: the second derivative jumps at 0', SA, true],
      mish: ['Mish', (x) => x * Math.tanh(sp(x)), () => T`t\tanh\bigl(\log(1+e^t)\bigr)`, 'infinitely differentiable', EX, true],
      square: ['Square', (x) => x * x, () => T`t^2`, 'infinitely differentiable', SA, false],
      identity: ['Identity', (x) => x, () => T`t`, 'infinitely differentiable', SA, false] };
    let act = 'relu';
    const pick = window.UI.select('ix-activations', { id: 'act', sym: T`\sigma`, label: 'activation', value: act, options: Object.keys(AF).map((key) => [key, AF[key][0].replace(/\$[^$]*\$/g, (m) => (m === '$x_1=x_2=t$' ? 'x1 = x2 = t' : m.slice(1, -1)))]) }, (v) => { act = v; k.redraw(); });
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'slope for negative inputs', min: 0, max: 1, step: 0.01, value: 0.1 }), eS = k.slider({ id: 'e', sym: T`\alpha`, label: 'scale for negative inputs', min: 0, max: 3, step: 0.05, value: 1 }),
      pS = k.slider({ id: 'p', sym: 'p', label: 'power', min: 1, max: 4, step: 1, value: 2, int: true }), bS = k.slider({ id: 'b', sym: T`\beta`, label: 'gate sharpness', min: 0.1, max: 5, step: 0.05, value: 1 }),
      dC = k.check({ id: 'd', label: 'Show the slope' , value: true }), wS = k.slider({ id: 'w', label: 'Window half-width', min: 2, max: 8, step: 0.5, value: 4 });
    k.row(pick, aS, eS, pS, bS, dC, wS); const ch = k.chart({}), out = k.read();
    k.on(() => { const A0 = AF[act], q = { a: aS.val(), e: eS.val(), p: pS.val(), b: bS.val() }, f = (x) => A0[1](x, q), w = wS.val(), xs = lin(-w, w, 801), h = 1e-4;
      aS.hidden = act !== 'leaky'; eS.hidden = act !== 'elu'; pS.hidden = act !== 'relup'; bS.hidden = !(act === 'swish' || act === 'swiglu');
      const df = (x) => (f(x + h) - f(x - h)) / (2 * h), ys = xs.map(f), dys = xs.map((x) => (act === 'step' && Math.abs(x) < 2 * h ? NaN : df(x)));
      /* the slope keeps growing (no Lipschitz constant) when it doubles from |t| = 20 to |t| = 40; otherwise take its largest size on a fine grid, plus points next to the kinks */
      const sl = (x) => Math.abs(df(x)), s40 = Math.max(sl(40), sl(-40)), s20 = Math.max(sl(20), sl(-20)), grows = act !== 'step' && s40 > 2 && s40 > 1.5 * s20;
      const lip = grows ? Infinity : act === 'step' ? NaN : Math.max(...lin(-40, 40, 16001).concat([-1e-6, 1e-6, -1 + 1e-6, 1 - 1e-6, -3 + 1e-6, 3 - 1e-6]).map(sl));
      const smooth = A0[3] || (act === 'relup' ? (q.p === 1 ? 'continuous, with a kink at 0' : T`${q.p - 1} times continuously differentiable, not ${q.p}`) : act === 'elu' ? (Math.abs(q.e - 1) < 1e-9 ? 'once continuously differentiable (the slopes meet at 0 because the scale is 1)' : 'continuous, with a kink at 0 (the slopes match only for scale 1)') : '');
      const lipTxt = act === 'step' ? 'none: it jumps' : isFinite(lip) ? num(lip, 4) : 'none: the slope grows without bound';
      const ser = [{ name: 'activation', color: 1, width: 2.5, pts: xs.map((x, i) => [x, ys[i]]), fn: T`$\sigma(t)=${A0[2](q)}$` }];
      if (dC.val()) ser.push({ name: 'slope', color: 2, width: 1.8, dash: '6 4', pts: xs.map((x, i) => [x, dys[i]]).filter((p) => isFinite(p[1])), fn: act === 'step' ? T`$\sigma'(t)=0$ for $t\ne0$; at $t=0$ there is no slope` : T`$\sigma'(t)$, the slope, by a central difference` });
      const lo = Math.min(...ys, dC.val() ? Math.min(...dys.filter(isFinite)) : 0, -0.2), hi = Math.max(...ys, dC.val() ? Math.max(...dys.filter(isFinite)) : 0, 1.2);
      ch.set({ title: 'The activation and its slope', x: { label: 't', min: -w, max: w }, y: { label: 'value', min: lo - 0.05 * (hi - lo), max: hi + 0.05 * (hi - lo) }, series: ser, hlines: [{ y: 0, color: 'muted' }] });
      const extra = act === 'gelut' ? T` Its largest gap to the exact GELU on $[-${tn(w)},${tn(w)}]$ is $${tn(Math.max(...xs.map((x) => Math.abs(f(x) - AF.gelu[1](x)))))}$.` : '', f0 = f(0), z0 = Math.abs(f0) < 5e-5 ? '0' : tn(f0);
      out.say(T`**${A0[0]}**: $\sigma(0)=${z0}$; Lipschitz constant ${lipTxt}; ${smooth}; ${A0[4]}; shallow networks with it are ${A0[5] ? '**dense** in $C(K)$' : '**not dense**: it is a polynomial'}.${extra}`); });
  });

  /* 2.2 Three identities, unit by unit. */
  I.add('relus', (host, k) => {
    let mode = 'hat';
    const yS = k.slider({ id: 'y', sym: 'y', label: 'in max and min', min: -0.9, max: 0.9, step: 0.05, value: 0.3 }), cS = k.slider({ id: 'c', sym: 'c', label: 'shift of the kinks', min: -0.5, max: 0.5, step: 0.05, value: 0 }),
      wS = k.slider({ id: 'w', sym: 'w', label: 'half-width of the hat', min: 0.1, max: 0.9, step: 0.05, value: 0.5 }), each = k.check({ id: 'each', label: 'Show each unit', value: true });
    const units = (c, y, w) => ({ unit: [[1, 1, -c]], abs: [[1, 1, -c], [1, -1, c]], id: [[1, 1, -c], [-1, -1, c]], max: [[1, 1, 0], [-1, -1, 0], [1, -1, y]], min: [[1, 1, 0], [-1, -1, 0], [-1, 1, -y]], clip: [[1 / (2 * w), 1, w - c], [-1 / (2 * w), 1, -w - c]], hat: [[1 / w, 1, w - c], [-2 / w, 1, -c], [1 / w, 1, -w - c]] })[mode];
    const uTex = (u) => tc(u[0]) + T`\,\mathrm{ReLU}(` + (u[1] < 0 ? '-x' : 'x') + (Math.abs(u[2]) > 1e-9 ? ts(u[2]) : '') + ')';
    const uName = (u) => { const [a, sg, b] = u, arg = (sg < 0 ? '\u2212x' : 'x') + (b > 1e-9 ? ' + ' + +b.toFixed(2) : b < -1e-9 ? ' \u2212 ' + +(-b).toFixed(2) : ''); return (a < 0 ? '\u2212' : '') + (Math.abs(a - Math.sign(a)) < 1e-9 ? '' : +Math.abs(a).toFixed(2)) + 'ReLU(' + arg + ')'; };
    k.row(k.seg('identity', [['unit', 'One unit'], ['abs', '|x \u2212 c|'], ['id', 'x \u2212 c'], ['max', 'max'], ['min', 'min'], ['clip', 'Clip'], ['hat', 'Hat']], mode, (v) => { mode = v; }, { formal: true }), cS, yS, wS, each);
    const ch = k.chart({ h: 250 }), out = k.read(), xs = lin(-1, 1, 401), cols = [2, 3, 'muted'];
    k.on(() => { yS.hidden = mode !== 'max' && mode !== 'min'; cS.hidden = mode === 'max' || mode === 'min'; wS.hidden = mode !== 'hat' && mode !== 'clip'; const c = cS.val(), y = yS.val(), w = wS.val(), U = units(c, y, w), term = (u) => (x) => u[0] * relu(u[1] * x + u[2]);
      const SUM = { unit: T`$\mathrm{ReLU}(x-c)$ with $c=${tn(c)}$`, abs: T`$|x-c|=\mathrm{ReLU}(x-c)+\mathrm{ReLU}(c-x)$, $c=${tn(c)}$`, id: T`$x-c=\mathrm{ReLU}(x-c)-\mathrm{ReLU}(c-x)$, $c=${tn(c)}$`,
        max: T`$\max(x,y)=x+\mathrm{ReLU}(y-x)$ with $x=\mathrm{ReLU}(x)-\mathrm{ReLU}(-x)$, $y=${tn(y)}$`, min: T`$\min(x,y)=x-\mathrm{ReLU}(x-y)$ with $x=\mathrm{ReLU}(x)-\mathrm{ReLU}(-x)$, $y=${tn(y)}$`,
        clip: T`$\tfrac1{2w}\bigl[\mathrm{ReLU}(x-c+w)-\mathrm{ReLU}(x-c-w)\bigr]$, $c=${tn(c)}$, $w=${tn(w)}$`, hat: T`$\tfrac1w\bigl[\mathrm{ReLU}(x-c+w)-2\,\mathrm{ReLU}(x-c)+\mathrm{ReLU}(x-c-w)\bigr]$, $c=${tn(c)}$, $w=${tn(w)}$` };
      ch.set({ title: 'ReLU units and their sum', x: { label: 'x', min: -1, max: 1 }, y: { min: -1.6, max: 1.8 },
        series: (each.val() ? U.map((u, i) => ({ name: uName(u), color: cols[i], dash: true, width: 1.6, pts: xs.map((x) => [x, term(u)(x)]), fn: T`$${uTex(u)}$` })) : []).concat([{ name: 'sum', color: 1, width: 3, pts: xs.map((x) => [x, U.reduce((t, u) => t + term(u)(x), 0)]), fn: SUM[mode] }]) });
      const SAY = { unit: T`One unit: one kink, at $x=c=${tn(c)}$.`, abs: T`Two units, one kink at $x=c$.`, id: T`Two units pass a value through a ReLU layer unchanged, up to the shift $c$.`,
        max: T`$\max(x,${tn(y)})$: three units, one kink at $x=y=${tn(y)}$.`, min: T`$\min(x,${tn(y)})$: three units, one kink at $x=y=${tn(y)}$, where the sum stops following $x$.`,
        clip: T`Two units clip a ramp: 0 left of $c-w=${tn(c - w)}$, 1 right of $c+w=${tn(c + w)}$, linear in between.`, hat: T`Three units make a hat of height 1 on $[c-w,c+w]=[${tn(c - w)},${tn(c + w)}]$, zero outside: the building block of piecewise linear interpolation.` };
      out.say(SAY[mode]); });
  });

  /* 2.2 In the plane, the kinks of a shallow network are lines, and it is affine on each region they cut out. */
  I.add('regions', (host, k) => {
    let seed = 5; const N = k.slider({ id: 'n', sym: 'N', label: 'units', min: 1, max: 16, step: 1, value: 5, int: true }), zS = k.slider({ id: 'z', label: 'Window half-width', min: 1, max: 4, step: 0.1, value: 1 }),
      lines = k.check({ id: 'lines', label: 'Draw the kink lines', value: true });
    k.row(N, zS, lines, k.button('New units', () => { seed++; }));
    const cv = k.canvas(360, 360, 'Regions on which a shallow ReLU network with two inputs is affine'), key = k.plotted(), out = k.read(), base = ['s1', 's2', 's3', 'p1-pop', 'p2-pop', 'p3-pop', 'p4-pop', 'a2'];
    k.on(() => { const n = N.val(), z = zS.val(), r = M.rng(seed * 31 + 7), U = M.range(n, () => { const a = 2 * Math.PI * r(), c = [1.6 * r() - 0.8, 1.6 * r() - 0.8]; return [Math.cos(a), Math.sin(a), -(Math.cos(a) * c[0] + Math.sin(a) * c[1])]; });
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(360 * dpr); if (cv.width !== W) { cv.width = W; cv.height = W; }
      const C = k.colors(base.concat(['paper', 'ink'])), pal = []; base.forEach((nm) => pal.push(I.mix(C[nm], C.paper, 0.34), I.mix(C[nm], C.paper, 0.6)));
      const ctx = cv.getContext('2d'), img = ctx.createImageData(W, W), seen = new Set();
      for (let py = 0; py < W; py++) { const y = z * (1 - 2 * (py + 0.5) / W); for (let px = 0; px < W; px++) { const x = z * (2 * (px + 0.5) / W - 1); let code = 0;
        for (let i = 0; i < n; i++) if (U[i][0] * x + U[i][1] * y + U[i][2] > 0) code |= 1 << i;
        seen.add(code); let hs = Math.imul(code ^ 0x5bd1e995, 0x85ebca6b) >>> 0; hs = (hs ^ (hs >>> 13)) >>> 0; const c = pal[hs % pal.length], o = (py * W + px) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; } }
      ctx.putImageData(img, 0, 0);
      if (lines.val()) { ctx.strokeStyle = I.css(C.ink); ctx.lineWidth = 1.6 * dpr; const PX = (x) => (x / z + 1) / 2 * W, PY = (y) => (1 - y / z) / 2 * W;
        U.forEach((u) => { ctx.beginPath(); if (Math.abs(u[1]) > Math.abs(u[0])) { ctx.moveTo(0, PY((-u[2] + u[0] * z) / u[1])); ctx.lineTo(W, PY((-u[2] - u[0] * z) / u[1])); } else { ctx.moveTo(PX((-u[2] - u[1] * z) / u[0]), 0); ctx.lineTo(PX((-u[2] + u[1] * z) / u[0]), W); } ctx.stroke(); }); }
      cv.setAttribute('aria-label', 'The kink lines of ' + n + (n === 1 ? ' unit' : ' units') + ' and the ' + seen.size + ' regions they cut in the window');
      const mixc = (nm, t) => 'color-mix(in srgb, var(--' + nm + ') ' + Math.round(t * 100) + '%, var(--paper))';
      key.set([{ kind: 'area', bg: 'linear-gradient(90deg, ' + [mixc('s1', 0.34), mixc('s2', 0.6), mixc('s3', 0.34), mixc('p1-pop', 0.6)].join(', ') + ')', name: 'colored regions', fn: T`the sets of $x\in[-${tn(z, 1)},${tn(z, 1)}]^2$ with the same on/off pattern $\bigl(\mathbf 1[w_i\cdot x+b_i>0]\bigr)_{i\le N}$; on each, $\Phi(x)=c+\sum_{i=1}^Na_i\,\mathrm{ReLU}(w_i\cdot x+b_i)$ is affine` },
        lines.val() ? { kind: 'line', color: 'ink', name: 'lines', fn: T`the kinks $w_i\cdot x+b_i=0$ for $i=1,\dots,${n}$, with $|w_i|=1$` } : null]);
      out.say(T`$N=${n}$ units: **${seen.size}** regions in this window. $N$ lines cut the whole plane into at most $1+N+\binom N2=${1 + n + n * (n - 1) / 2}$ regions, polynomially many; widen the window to see more of them. Unit 5 shows that depth can do much better.`); });
  });

  /* 2.3 Composition and linear combination, with the bookkeeping of layers and units. */
  I.add('compose', (host, k) => {
    const tent = (x) => 2 * relu(x) - 4 * relu(x - 0.5), ramp = (x) => relu(x - 0.25) - relu(x - 0.75); let op = 'sum';
    const a = k.slider({ id: 'a', sym: 'a', label: 'weight of \u03a6\u2081', min: -1, max: 1, step: 0.05, value: 1 }), b = k.slider({ id: 'b', sym: 'b', label: 'weight of \u03a6\u2082', min: -2, max: 2, step: 0.05, value: -1.5 }),
      m = k.slider({ id: 'm', sym: 'm', label: 'copies composed', min: 1, max: 7, step: 1, value: 2, int: true }), show = k.check({ id: 'show', label: 'Show \u03a6\u2081 and \u03a6\u2082', value: true });
    k.row(k.seg('the network built', [['sum', 'a\u03A6\u2081 + b\u03A6\u2082'], ['tt', '\u03A6\u2081\u2218\u2026\u2218\u03A6\u2081'], ['rt', '\u03A6\u2082\u2218\u03A6\u2081'], ['tr', '\u03A6\u2081\u2218\u03A6\u2082']], op, (v) => { op = v; }, { sym: T`\Phi` }), a, b, m, show);
    const ch = k.chart({ h: 240 }), out = k.read(), xs = lin(0, 1, 4097);
    k.on(() => { a.hidden = b.hidden = op !== 'sum'; m.hidden = op !== 'tt'; const av = a.val(), bv = b.val(), mv = m.val();
      const F = { sum: (x) => av * tent(x) + bv * ramp(x), tt: (x) => { let v = x; for (let i = 0; i < mv; i++) v = tent(v); return v; }, rt: (x) => ramp(tent(x)), tr: (x) => tent(ramp(x)) }[op], ys = xs.map(F);
      let pieces = 1; for (let i = 2; i < xs.length; i++) if (Math.abs((ys[i] - ys[i - 1]) - (ys[i - 1] - ys[i - 2])) > 1e-9) { pieces++; i++; }
      const R = { sum: T`$a\Phi_1+b\Phi_2$ with $a=${tn(av)}$, $b=${tn(bv)}$`, tt: T`$\Phi_1^{\circ ${mv}}=\Phi_1\circ\cdots\circ\Phi_1$, ${mv} ${mv === 1 ? 'copy' : 'copies'}`, rt: T`$\Phi_2\circ\Phi_1$, the ramp applied to the tent`, tr: T`$\Phi_1\circ\Phi_2$, the tent applied to the ramp` }[op];
      ch.set({ title: 'Two small networks and a network built from them', x: { label: 'x', min: 0, max: 1 }, y: { min: -2.1, max: 2.1 },
        series: (show.val() ? [{ name: '\u03A6\u2081, the tent', color: 2, dash: true, width: 1.6, pts: xs.filter((_, i) => i % 8 === 0).map((x) => [x, tent(x)]), fn: T`$\Phi_1(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\tfrac12)$, 2 units` },
          { name: '\u03A6\u2082, a clipped ramp', color: 3, dash: true, width: 1.6, pts: xs.filter((_, i) => i % 8 === 0).map((x) => [x, ramp(x)]), fn: T`$\Phi_2(x)=\mathrm{ReLU}(x-\tfrac14)-\mathrm{ReLU}(x-\tfrac34)$, 2 units` }] : [])
          .concat([{ name: 'result', color: 1, width: 3, pts: xs.map((x, i) => [x, ys[i]]), fn: R }]) });
      out.say(op === 'sum' ? T`Parallel networks, then one linear map: one hidden layer of $2+2=4$ units. The result has **${pieces}** linear pieces on $[0,1]$.`
        : op === 'tt' ? T`Composing ${mv} copies: ${mv} hidden ${mv === 1 ? 'layer' : 'layers'} of width 2, since the last affine map of each copy merges with the first of the next. The result has **${pieces}** linear pieces on $[0,1]$, that is $2^m=${Math.pow(2, mv)}$: depth doubles the count at a cost of 2 units.`
          : T`Composition: $1+1=2$ hidden layers of width $\max(2,2)=2$, since the last affine map of the inner network merges with the first of the outer one. The result has **${pieces}** linear pieces on $[0,1]$.`); });
  });

  /* 2.4 Backpropagation on a network with one input, two ReLU units and a squared loss. */
  I.add('backprop', (host, k) => {
    const b1 = 0.2, b2 = -0.4, v2 = -0.7;
    const x = k.slider({ id: 'x', sym: 'x', label: 'input', min: -1, max: 1, step: 0.01, value: 0.6 }), w1 = k.slider({ id: 'w1', sym: 'w_1', label: 'weight', min: -2, max: 2, step: 0.01, value: 1.2 }),
      w2 = k.slider({ id: 'w2', sym: 'w_2', label: 'weight', min: -2, max: 2, step: 0.01, value: 0.9 }), v1S = k.slider({ id: 'v1', sym: 'v_1', label: 'outer weight', min: -2, max: 2, step: 0.01, value: 1 }),
      yS = k.slider({ id: 'y', sym: 'y', label: 'target', min: -1, max: 1, step: 0.01, value: 0.5 }), eta = k.slider({ id: 'eta', sym: T`\eta`, label: 'step size', min: 0.05, max: 2, step: 0.05, value: 0.5 });
    const fw = (xv, p, q, v1, yv) => { const z1 = p * xv + b1, z2 = q * xv + b2, a1 = relu(z1), a2 = relu(z2), z = v1 * a1 + v2 * a2, d = z - yv, d1 = z1 > 0 ? v1 * d : 0, d2 = z2 > 0 ? v2 * d : 0; return { z1, z2, a1, a2, z, L: 0.5 * d * d, d, d1, d2, g1: d1 * xv, g2: d2 * xv }; };
    k.row(x, w1, w2, v1S, yS, eta, k.button('Take a gradient step', () => { const g = fw(x.val(), w1.val(), w2.val(), v1S.val(), yS.val()); w1.set(A.clamp(+(w1.val() - eta.val() * g.g1).toFixed(2), -2, 2)); w2.set(A.clamp(+(w2.val() - eta.val() * g.g2).toFixed(2), -2, 2)); }));
    const svg = k.svg(640, 260, 'Forward values and backward error signals of a small network'), key = k.plotted(null, 'Drawn'), out = k.read(), f = (v) => (v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(2);
    k.on(() => { const xv = x.val(), p = w1.val(), q = w2.val(), v1 = v1S.val(), yv = yS.val(), g = fw(xv, p, q, v1, yv), hh = 1e-6, fd = (fw(xv, p + hh, q, v1, yv).L - fw(xv, p - hh, q, v1, yv).L) / (2 * hh);
      const box = (cx, cy, w, cls, l1, l2, top) => [s('rect', { class: 'node ' + cls, x: cx - w / 2, y: cy - 25, width: w, height: 50, rx: 12 }), s('text', { class: cls === 'out' ? 'on-acc' : 'big', x: cx, y: cy - 4, 'text-anchor': 'middle' }, l1),
        l2 ? s('text', { class: cls === 'out' ? 'on-acc' : 'acc', x: cx, y: cy + 15, 'text-anchor': 'middle' }, l2) : null, top ? s('text', { x: cx, y: cy - 33, 'text-anchor': 'middle' }, top) : null];
      const edge = (x1, y1, x2, y2, on) => s('line', { class: 'edge' + (on ? ' hot' : ' dead'), x1, y1, x2, y2 }), lab = (x0, y0, t, cls) => s('text', { x: x0, y: y0, 'text-anchor': 'middle', class: cls || null }, t);
      svg.replaceChildren(...[edge(84, 130, 196, 70, g.z1 > 0), edge(84, 130, 196, 190, g.z2 > 0), edge(324, 70, 430, 130, g.z1 > 0), edge(324, 190, 430, 130, g.z2 > 0), s('line', { class: 'edge hot', x1: 530, y1: 130, x2: 552, y2: 130 }),
        lab(132, 70, 'w\u2081 = ' + f(p)), lab(132, 87, '\u2202\u2113/\u2202w\u2081 = ' + f(g.g1), 'acc'), lab(132, 184, 'w\u2082 = ' + f(q)), lab(132, 201, '\u2202\u2113/\u2202w\u2082 = ' + f(g.g2), 'acc'), lab(384, 88, 'v\u2081 = ' + f(v1)), lab(384, 182, 'v\u2082 = ' + f(v2)),
        box(52, 130, 64, 'in', 'x = ' + f(xv), null, 'input'), box(260, 70, 128, g.z1 > 0 ? 'hid' : 'off', 'a\u2081 = ' + f(g.a1), '\u03B4\u2081 = ' + f(g.d1), 'z\u2081 = w\u2081x + ' + b1 + ' = ' + f(g.z1)),
        box(260, 190, 128, g.z2 > 0 ? 'hid' : 'off', 'a\u2082 = ' + f(g.a2), '\u03B4\u2082 = ' + f(g.d2), 'z\u2082 = w\u2082x \u2212 ' + (-b2) + ' = ' + f(g.z2)),
        box(480, 130, 100, 'out', '\u0177 = ' + f(g.z), '\u03B4 = ' + f(g.d), 'output'), box(596, 130, 84, 'in', '\u2113 = ' + g.L.toFixed(3), null, 'loss, y = ' + f(yv))].flat());
      key.set([{ kind: 'ring', color: 'var(--accent)', bg: 'var(--accent-soft)', name: 'forward', fn: T`$z_i=w_ix+b_i$, $a_i=\mathrm{ReLU}(z_i)$, $\hat y=v_1a_1+v_2a_2$, $\ell=\tfrac12(\hat y-y)^2$; here $b_1=0.2$, $b_2=-0.4$, $v_2=-0.7$` },
        { kind: 'edge', color: 'var(--accent)', name: 'backward', fn: T`$\delta=\hat y-y$, $\delta_i=v_i\,\mathbf 1[z_i>0]\,\delta$, $\partial\ell/\partial w_i=\delta_i\,x$; a dashed line is a unit that is off` },
        { kind: 'none', name: 'gradient step', fn: T`$w_i\leftarrow w_i-\eta\,\partial\ell/\partial w_i$ with $\eta=${tn(eta.val())}$` }]);
      out.say(T`$\partial\ell/\partial w_1=\delta_1x=$ **${num(g.g1, 4)}** (a finite difference gives ${num(fd, 4)}), $\partial\ell/\partial w_2=\delta_2x=$ **${num(g.g2, 4)}**.` + (g.z1 <= 0 || g.z2 <= 0 ? T` A unit with $z\le0$ is off: $\sigma'(z)=0$ stops the error signal, and its incoming weight gets no gradient.` : T` Both units are on, so $\delta_i=v_i\,\delta$.`) + T` A step with $\eta=${tn(eta.val())}$ would move the loss from ${num(g.L, 4)} to ${num(fw(xv, A.clamp(p - eta.val() * g.g1, -2, 2), A.clamp(q - eta.val() * g.g2, -2, 2), v1, yv).L, 4)}.`); });
  });

  /* 2.5 Permuting or rescaling units gives the same function, and the loss along straight segments is not convex. */
  I.add('symmetry', (host, k) => {
    const th = [1, 0.4, 1, 1, -0.3, -1.5], f = (p, x) => p[2] * relu(p[0] * x + p[1]) + p[5] * relu(p[3] * x + p[4]), xs = lin(-1, 1, 201), tgt = xs.map((x) => f(th, x));
    const swap = [th[3], th[4], th[5], th[0], th[1], th[2]], resc = (c) => [c * th[0], c * th[1], th[2] / c, th[3], th[4], th[5]];
    let path = 'swap', win = 1; const t = k.slider({ id: 't', sym: 't', label: 'position along the path', min: 0, max: 1, step: 0.01, value: 0.5 }), cS = k.slider({ id: 'c', sym: 'c', label: 'rescaling at the far end', min: 1.5, max: 8, step: 0.1, value: 4 });
    k.row(k.seg('path', [['swap', 'Swap the units'], ['line', 'Rescale: straight'], ['curve', 'Rescale: symmetry curve']], path, (v) => { path = v; }, { sym: T`\theta(t)` }), t, cS,
      k.seg('Plot window', [['1', 'x in [\u22121, 1]'], ['2', 'x in [\u22122, 2]']], '1', (v) => { win = +v; }));
    const at = (u, C) => (path === 'swap' ? th.map((v, i) => (1 - u) * v + u * swap[i]) : path === 'line' ? th.map((v, i) => (1 - u) * v + u * resc(C)[i]) : resc(Math.pow(C, u)));
    const loss = (p) => xs.reduce((acc, x, i) => acc + (f(p, x) - tgt[i]) ** 2, 0) / xs.length, us = lin(0, 1, 101);
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { cS.hidden = path === 'swap'; const u = t.val(), C = cS.val(), p = at(u, C), Lp = us.map((v) => [v, loss(at(v, C))]), top = Math.max(0.05, ...Lp.map((q) => q[1])) * 1.1, xw = lin(-win, win, 241);
      const PATH = { swap: T`$\theta(t)=(1-t)\,\theta_0+t\,\pi(\theta_0)$, where $\pi$ swaps the two units`, line: T`$\theta(t)=(1-t)\,\theta_0+t\,\theta_1$, $\theta_1=(cw_1,cb_1,a_1/c;\,w_2,b_2,a_2)$, $c=${tn(C, 1)}$`, curve: T`$\theta(t)=(c^tw_1,c^tb_1,a_1/c^t;\,w_2,b_2,a_2)$, $c=${tn(C, 1)}$` }[path];
      c1.set({ title: 'Loss along the path', x: { label: 'position t', min: 0, max: 1 }, y: { label: 'loss', min: 0, max: top }, series: [{ name: 'loss', color: 1, pts: Lp, fn: T`$L(\theta(t))=\frac1{201}\sum_j\bigl(\Phi_{\theta(t)}(x_j)-\Phi_{\theta_0}(x_j)\bigr)^2$ over a grid of $[-1,1]$` }],
        marks: [{ x: u, y: loss(p) }], key: [{ kind: 'none', name: 'path', fn: PATH }] });
      c2.set({ title: 'The function at this position', x: { label: 'x', min: -win, max: win }, y: { min: -0.6 * win, max: 1.4 * win },
        series: [{ name: 'target', color: 'ink', dash: true, pts: xw.map((x) => [x, f(th, x)]), fn: T`$\Phi_{\theta_0}(x)=a_1\mathrm{ReLU}(w_1x+b_1)+a_2\mathrm{ReLU}(w_2x+b_2)$, $\theta_0=(1,0.4,1;\,1,-0.3,-1.5)$` },
          { name: 'network here', color: 1, width: 2.5, pts: xw.map((x) => [x, f(p, x)]), fn: T`$\Phi_{\theta(t)}$ at $t=${tn(u)}$` }] });
      out.say(T`Loss here: **${num(loss(p), 4)}**. ` + (path === 'swap' ? T`Both ends compute the target exactly. Convexity would keep the loss at 0 along the segment; the midpoint averages the two units into one and fits badly.`
        : path === 'line' ? T`The far end multiplies unit 1's incoming weights by $c=${tn(C, 1)}$ and its outgoing weight by $1/c$: the same function. The straight segment between them leaves the minimum, and leaves it further for larger $c$.`
          : T`Along the curve $(cw_1,cb_1,a_1/c)$ the function, and so the loss, does not change: minimizers come in continuous families, and the Hessian is singular along them.`)); });
  });
})();
