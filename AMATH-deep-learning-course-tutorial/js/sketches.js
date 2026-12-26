/* Sketches: small static illustrations placed inside the unit text with a ":::fig name" block.
   Each entry of App.sketches draws into the element it is given, using the same charts as the figures. */
(() => {
  'use strict';
  const A = window.App, P = window.Plot, K = A.sketches = {};
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const draw = (host, o) => P.chart(host, Object.assign({ hover: false, table: false, h: 230 }, o));
  const blank = () => '', relu = (t) => Math.max(t, 0), tent = (x) => (x < 0.5 ? 2 * x : 2 - 2 * x);

  K.tradeoff = (host) => { const xs = lin(1, 10, 80); draw(host, { title: 'The classical trade-off between approximation and generalization error (schematic)', x: { label: 'size of the class', min: 1, max: 10, fmt: blank }, y: { label: 'error', min: 0, max: 1.05, fmt: blank },
    series: [{ name: 'approximation error', color: 2, pts: xs.map((x) => [x, 0.9 / x]) }, { name: 'generalization error', color: 3, pts: xs.map((x) => [x, 0.06 * x]) }, { name: 'their sum', color: 1, pts: xs.map((x) => [x, 0.9 / x + 0.06 * x]) }] }); };

  K.relus = (host) => { const xs = lin(-1, 1, 201); draw(host, { title: 'Three functions built from ReLU units', x: { label: 'x', min: -1, max: 1 }, y: { min: -0.1, max: 1.1 },
    series: [{ name: 'ReLU(x): one unit', color: 1, pts: xs.map((x) => [x, relu(x)]) }, { name: '|x|: two units', color: 2, pts: xs.map((x) => [x, Math.abs(x)]) }, { name: 'a hat: three units', color: 3, pts: xs.map((x) => [x, relu(1 - 2 * Math.abs(x))]) }] }); };

  K.interp = (host) => { const f = (x) => Math.sin(2 * Math.PI * x) + 0.5 * Math.cos(5 * x), N = 6, xs = lin(0, 1, 241), knots = lin(0, 1, N + 1);
    const g = (x) => { const j = Math.min(N - 1, Math.floor(x * N)), a = j / N, b = (j + 1) / N; return f(a) + (f(b) - f(a)) * (x - a) * N; };
    draw(host, { title: 'A continuous target and its piecewise linear interpolant on six pieces', x: { label: 'x', min: 0, max: 1 }, series: [{ name: 'target', color: 'muted', dash: true, pts: xs.map((x) => [x, f(x)]) }, { name: 'network with 6 ReLU units', color: 1, pts: xs.map((x) => [x, g(x)]) }, { name: 'kinks', color: 1, mode: 'points', pts: knots.map((x) => [x, f(x)]) }] }); };

  K.slopes = (host) => { const ns = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]; draw(host, { title: 'Three rates on logarithmic axes', x: { label: 'units N', log: true, min: 1, max: 1024 }, y: { label: 'error', log: true, min: 1e-6, max: 1 },
    series: [{ name: 'rate 1/2: slope -1/2', color: 3, pts: ns.map((n) => [n, Math.pow(n, -0.5)]) }, { name: 'rate 1: slope -1', color: 2, pts: ns.map((n) => [n, 1 / n]) }, { name: 'rate 2: slope -2', color: 1, pts: ns.map((n) => [n, 1 / (n * n)]) }] }); };

  K.sawtooth = (host) => { const xs = lin(0, 1, 513), it = (x, k) => { for (let i = 0; i < k; i++) x = tent(x); return x; }; draw(host, { title: 'The tent map composed with itself once, twice and three times', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: 1 },
    series: [{ name: 'one tent: 2 pieces', color: 'muted', dash: true, pts: xs.map((x) => [x, tent(x)]) }, { name: 'composed twice: 4 pieces', color: 2, pts: xs.map((x) => [x, it(x, 2)]) }, { name: 'composed three times: 8 pieces', color: 1, pts: xs.map((x) => [x, it(x, 3)]) }] }); };

  K.squaring = (host) => { const xs = lin(0, 1, 257), fm = (x, m) => { let v = x, t = x; for (let s = 1; s <= m; s++) { t = tent(t); v -= t / Math.pow(4, s); } return v; }; draw(host, { title: 'The square and its first sawtooth approximations', x: { label: 'x', min: 0, max: 1 }, y: { min: 0, max: 1 },
    series: [{ name: 'x squared', color: 'ink', dash: true, pts: xs.map((x) => [x, x * x]) }, { name: 'no sawtooth: x', color: 3, pts: xs.map((x) => [x, x]) }, { name: 'one sawtooth', color: 2, pts: xs.map((x) => [x, fm(x, 1)]) }, { name: 'two sawtooths', color: 1, pts: xs.map((x) => [x, fm(x, 2)]) }] }); };

  K.descent = (host) => { const f = (x) => 0.5 * x * x + 0.6 * Math.cos(1.5 * x), df = (x) => x - 0.9 * Math.sin(1.5 * x), L = 2.35, xk = 2.3, xn = xk - df(xk) / L, xs = lin(-0.5, 3.2, 201), q = (y) => f(xk) + df(xk) * (y - xk) + 0.5 * L * (y - xk) * (y - xk);
    draw(host, { title: 'A smooth function, its quadratic upper bound at one point, and the gradient step', x: { label: 'x', min: -0.5, max: 3.2 }, y: { min: 0, max: 5 }, marks: [{ x: xk, y: f(xk), label: 'current point', color: 'ink' }, { x: xn, y: f(xn), label: 'after one step', color: 'accent' }],
      series: [{ name: 'the function', color: 1, pts: xs.map((x) => [x, f(x)]) }, { name: 'quadratic upper bound at the current point', color: 2, dash: true, pts: xs.map((x) => [x, q(x)]) }] }); };

  K.floor = (host) => { const run = (eta) => { let m = 9; const out = [[0, 4.5]]; for (let k = 1; k <= 300; k++) { m = (1 - eta) * (1 - eta) * m + eta * eta; out.push([k, m / 2]); } return out; };
    draw(host, { title: 'Expected loss of SGD with a large and a small constant step', x: { label: 'step', min: 0, max: 300 }, y: { label: 'expected loss', log: true, min: 1e-3, max: 10 }, series: [{ name: 'step 0.5: fast, high floor', color: 2, pts: run(0.5) }, { name: 'step 0.02: slow, low floor', color: 1, pts: run(0.02) }] }); };

  K.modes = (host) => { const ks = lin(0, 120, 121); draw(host, { title: 'Two coordinates of gradient descent near a saddle', x: { label: 'step', min: 0, max: 120 }, y: { label: 'size of the coordinate', log: true, min: 1e-6, max: 10 },
    series: [{ name: 'positive curvature: shrinks', color: 1, pts: ks.map((k) => [k, Math.pow(0.9, k)]) }, { name: 'negative curvature: grows from a tiny start', color: 2, pts: ks.map((k) => [k, Math.min(1e-5 * Math.pow(1.1, k), 1)]) }] }); };

  K.growth = (host) => { const ns = lin(1, 20, 20), C = (n, k) => { let v = 1; for (let i = 0; i < k; i++) v = v * (n - i) / (i + 1); return v; }, sauer = (n) => C(n, 0) + C(n, 1) + C(n, 2) + C(n, 3);
    draw(host, { title: 'All labelings against the most a class of VC-dimension 3 can realize', x: { label: 'number of points n', min: 1, max: 20 }, y: { label: 'labelings', log: true, min: 1, max: 2e6 }, series: [{ name: 'all labelings, 2^n', color: 'muted', dash: true, mode: 'both', r: 3, pts: ns.map((n) => [n, Math.pow(2, n)]) }, { name: 'Sauer-Shelah bound for d = 3', color: 1, mode: 'both', r: 3, pts: ns.map((n) => [n, sauer(n)]) }] }); };

  K.double = (host) => { const lo = lin(0.1, 0.985, 120), hi = lin(1.015, 10, 400), under = (x) => 0.35 + 0.6 * (1 - x) * (1 - x) + 0.04 * x / (1 - x), over = (x) => 0.2 + 0.04 / (x - 1) + 0.15 / x;
    draw(host, { title: 'Double descent: test error against model size (schematic)', x: { label: 'parameters per data point', log: true, min: 0.1, max: 10 }, y: { label: 'test error', min: 0, max: 2.5, fmt: blank }, vlines: [{ x: 1, label: 'interpolation threshold' }],
      series: [{ name: 'test error', color: 1, pts: lo.map((x) => [x, under(x)]) }, { name: '', color: 1, pts: hi.map((x) => [x, over(x)]) }] }); };
})();
