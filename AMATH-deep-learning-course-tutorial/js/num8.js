/* Numerics for Part VIII (units 27 to 29): window.Num8. Tame and wild networks, shattering, ReLU gates, Bellman-Ford,
   power iteration, sorting networks, interpolation on graded and adaptive knots, and Brownian paths.
   Everything is deterministic given its seed (MathX.rng). */
(() => {
  'use strict';
  const M = window.MathX, N8 = window.Num8 = {};
  const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };

  /* ---------- 27. Tame against wild: how many intervals of constant sign ---------- */
  /* centered activations, so that a sum of units with random signs changes sign */
  N8.acts = { relu: (t) => (t > 0 ? t : 0), sigmoid: (t) => 1 / (1 + Math.exp(-t)) - 0.5, tanh: Math.tanh, gelu: (t) => 0.5 * t * (1 + erf(t / Math.SQRT2)), sine: Math.sin };
  /* k units whose kinks t_j = -b_j/w_j spread over [-1, 1], with output weights of alternating sign, so that the
     network changes sign several times; the same inner weights serve the sine network */
  N8.net27 = (k, seed) => { const r = M.rng(seed), t = M.range(k, (j) => -0.9 + 1.8 * (j + 0.5) / k + 0.12 * (r() - 0.5)), w = M.range(k, () => 0.6 + 0.8 * r()), b = t.map((tj, j) => -w[j] * tj);
    const a = M.range(k, (j) => (j === 0 ? 1 : (j % 2 ? -1 : 1) * (2 + 0.3 * (r() - 0.5))));
    return { k, a, w, b, wmax: Math.max(...w.map((v, j) => Math.abs(v) + Math.abs(b[j]))) }; };
  N8.f27 = (P, act, s) => { const f = N8.acts[act]; return (x) => { let v = 0; for (let j = 0; j < P.k; j++) v += P.a[j] * f(s * (P.w[j] * x + P.b[j])); return v; }; };
  /* intervals of constant sign of f on [-1, 1], on a grid fine enough for the scale s; zeros of f are skipped */
  N8.signIntervals = (P, act, s) => { const f = N8.f27(P, act, s), G = Math.min(400001, 2001 + Math.ceil(12 * s * P.wmax)); let prev = 0, ch = 0;
    for (let i = 0; i < G; i++) { const v = f(-1 + 2 * i / (G - 1)); if (Math.abs(v) < 1e-12) continue; const sg = v > 0 ? 1 : -1; if (prev && sg !== prev) ch++; prev = sg; }
    return ch + 1; };

  /* ---------- 27. Shattering points 10^{-i} ---------- */
  N8.changes = (y) => y.slice(1).reduce((c, v, i) => c + (v !== y[i] ? 1 : 0), 0);
  N8.runsPlus = (y) => y.reduce((c, v, i) => c + (v > 0 && (i === 0 || y[i - 1] < 0) ? 1 : 0), 0);
  /* theta realizing labels y in {-1, 1} on x_i = 10^{-i}: pi (1 + sum c_i 10^i), c_i = (1 - y_i)/2 */
  N8.theta = (y) => Math.PI * (1 + y.reduce((t, v, i) => t + (v < 0 ? Math.pow(10, i + 1) : 0), 0));
  /* which labelings each class realizes, and a member that realizes them, as a function of u = -log10 x (u_i = i) */
  N8.CLASSES = {
    sine: { name: 'sine unit', params: 1, ok: () => true },
    neuron: { name: 'single neuron', params: 2, ok: (y) => N8.changes(y) <= 1 },
    interval: { name: 'interval', params: 2, ok: (y) => N8.runsPlus(y) <= 1 },
    relu2: { name: 'two ReLU units', params: 7, ok: (y) => N8.changes(y) <= 2 },
    cubic: { name: 'cubic', params: 4, ok: (y) => N8.changes(y) <= 3 } };
  N8.member = (cls, y) => { const n = y.length, z = []; for (let i = 1; i < n; i++) if (y[i] !== y[i - 1]) z.push(i + 0.5); const y0 = y[0];
    if (cls === 'sine') { const th = N8.theta(y); return (u) => Math.sin(th * Math.pow(10, -u)); }
    if (cls === 'neuron') return z.length ? (u) => y0 * (z[0] - u) : () => y0;
    if (cls === 'interval') { if (!y.some((v) => v > 0)) return () => -1; const lo = y.indexOf(1) + 0.5, hi = y.lastIndexOf(1) + 1.5; return (u) => (u > lo && u < hi ? 1 : -1); }
    if (cls === 'relu2') { if (!z.length) return () => y0; if (z.length === 1) return (u) => y0 * (z[0] - u); const m = (z[0] + z[1]) / 2, hw = (z[1] - z[0]) / 2; return (u) => y0 * (Math.abs(u - m) - hw); }
    return (u) => z.reduce((p, zz) => p * (zz - u), y0); };

  /* ---------- 28. Gates as ReLU networks ---------- */
  const tent = (x) => (x < 0.5 ? 2 * x : 2 * (1 - x));
  N8.sq = (x, m) => { let g = x, s = x; for (let i = 1; i <= m; i++) { g = tent(g); s -= g / Math.pow(4, i); } return s; };   // x^2 on [0, 1], error at most 4^-(m+1)
  N8.mul = (x, y, m) => 2 * N8.sq((x + y) / 2, m) - N8.sq(x, m) / 2 - N8.sq(y, m) / 2;                                       // xy on [0, 1]^2
  const R = (t) => (t > 0 ? t : 0);
  /* each gate: its true value, its ReLU network, units, layers, and whether it is exact */
  N8.GATES = {
    and: { name: 'AND', f: (x, y) => x * y, net: (x, y) => R(x + y - 1), units: () => 1, layers: () => 1, exact: true, bits: true },
    or: { name: 'OR', f: (x, y) => Math.max(x, y), net: (x, y) => x + y - R(x + y - 1), units: () => 1, layers: () => 1, exact: true, bits: true },
    xor: { name: 'XOR', f: (x, y) => (x + y) % 2, net: (x, y) => x + y - 2 * R(x + y - 1), units: () => 1, layers: () => 1, exact: true, bits: true },
    max: { name: 'maximum', f: Math.max, net: (x, y) => x + R(y - x), units: () => 3, layers: () => 1, exact: true },
    min: { name: 'minimum', f: Math.min, net: (x, y) => x - R(x - y), units: () => 3, layers: () => 1, exact: true },
    square: { name: 'square', f: (x) => x * x, net: (x, y, m) => N8.sq(x, m), units: (m) => 4 * m, layers: (m) => m, exact: false },
    product: { name: 'product', f: (x, y) => x * y, net: (x, y, m) => N8.mul(x, y, m), units: (m) => 12 * m, layers: (m) => m, exact: false } };
  /* the largest error of the approximate gates over the unit square, on a grid */
  N8.gateErr = (key, m) => { const G = N8.GATES[key]; if (G.exact) return 0; let e = 0;
    if (key === 'square') { for (let i = 0; i <= 6000; i++) { const x = i / 6000; e = Math.max(e, Math.abs(x * x - N8.sq(x, m))); } return e; }
    const K = 96; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const x = i / K, y = j / (K + 1); e = Math.max(e, Math.abs(G.f(x, y) - G.net(x, y, m))); }
    return e; };

  /* ---------- 28. Bellman-Ford on a weighted graph ---------- */
  /* vertices on a circle; cheap edges around the ring, dearer random chords; undirected */
  N8.graph = (k, seed) => { const r = M.rng(seed), W = M.range(k, () => new Array(k).fill(Infinity)), pos = M.range(k, (i) => [Math.cos(Math.PI / 2 + 2 * Math.PI * i / k), Math.sin(Math.PI / 2 + 2 * Math.PI * i / k)]), E = [];
    const add = (u, v, w) => { W[u][v] = W[v][u] = w; E.push([u, v, w]); };
    for (let i = 0; i < k; i++) add(i, (i + 1) % k, 1 + Math.round(3 * r()));
    for (let u = 0; u < k; u++) for (let v = u + 2; v < k; v++) if (!(u === 0 && v === k - 1) && r() < 0.3) add(u, v, 7 + Math.round(8 * r()));
    return { k, W, pos, E }; };
  N8.bellman = (Gr, s) => { const k = Gr.k, D = [M.range(k, (v) => (v === s ? 0 : Infinity))], P = [M.range(k, () => -1)];
    for (let t = 1; t < k; t++) { const d = D[t - 1].slice(), p = P[t - 1].slice();
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) { const c = D[t - 1][u] + Gr.W[u][v]; if (c < d[v] - 1e-12) { d[v] = c; p[v] = u; } }
      D.push(d); P.push(p); }
    return { D, P }; };

  /* ---------- 28. Power iteration ---------- */
  N8.symMat = (k, ratio, seed) => { const r = M.rng(seed), Q = [];
    for (let i = 0; i < k; i++) { const v = M.range(k, () => M.gauss(r)); for (const q of Q) { const d = q.reduce((t, x, j) => t + x * v[j], 0); for (let j = 0; j < k; j++) v[j] -= d * q[j]; } const nv = Math.hypot(...v); Q.push(v.map((x) => x / nv)); }
    const lam = M.range(k, (i) => (i === 0 ? 1 : i === 1 ? ratio : ratio * (2 * r() - 1)));
    const A = M.range(k, (i) => M.range(k, (j) => Q.reduce((t, q, l) => t + lam[l] * q[i] * q[j], 0)));
    return { A, lam, v0: M.range(k, () => M.gauss(r)) }; };
  N8.powerIt = (S, T) => { const A = S.A, k = A.length; let v = S.v0.slice(); const nv = Math.hypot(...v); v = v.map((x) => x / nv); const err = [];
    for (let t = 0; t <= T; t++) { const Av = A.map((row) => row.reduce((s, a, j) => s + a * v[j], 0)), rq = v.reduce((s, x, i) => s + x * Av[i], 0); err.push(Math.abs(rq - 1));
      const n2 = Math.hypot(...Av); v = Av.map((x) => x / n2); }
    return err; };

  /* ---------- 28. Sorting networks ---------- */
  N8.layout = (comps, n) => { const last = new Array(n).fill(-1), lay = comps.map(([i, j]) => { const l = Math.max(last[i], last[j]) + 1; last[i] = last[j] = l; return l; });
    return { lay, depth: comps.length ? Math.max(...lay) + 1 : 0 }; };
  N8.run = (comps, x) => { const a = x.slice(); for (const [i, j] of comps) if (a[i] > a[j]) { const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  N8.check01 = (comps, n) => { let ok = 0, fail = null;
    for (let m = 0; m < (1 << n); m++) { const x = M.range(n, (i) => (m >> (n - 1 - i)) & 1), y = N8.run(comps, x), s = y.every((v, i) => i === 0 || y[i - 1] <= v); if (s) ok++; else if (!fail) fail = { x, y }; }
    return { ok, total: 1 << n, fail }; };

  /* ---------- 29. Linear interpolation of x^alpha, exactly ---------- */
  /* largest error on [a, b] of the chord of the concave function x^alpha */
  N8.powPieceErr = (al, a, b) => { const fa = Math.pow(a, al), fb = Math.pow(b, al), sl = (fb - fa) / (b - a); if (!(sl > 0)) return 0;
    let xs = Math.pow(sl / al, 1 / (al - 1)); xs = Math.min(b, Math.max(a, xs)); return Math.max(0, Math.pow(xs, al) - (fa + sl * (xs - a))); };
  N8.powErr = (al, kn) => { let e = 0; for (let i = 1; i < kn.length; i++) e = Math.max(e, N8.powPieceErr(al, kn[i - 1], kn[i])); return e; };
  N8.graded = (n, p) => M.range(n + 1, (i) => Math.pow(i / n, p));
  /* greedy: split the piece with the largest error where that error is attained */
  N8.greedyPow = (al, n) => { const kn = [0, 1];
    while (kn.length < n + 1) { let bi = 1, be = -1; for (let i = 1; i < kn.length; i++) { const e = N8.powPieceErr(al, kn[i - 1], kn[i]); if (e > be) { be = e; bi = i; } }
      const a = kn[bi - 1], b = kn[bi], sl = (Math.pow(b, al) - Math.pow(a, al)) / (b - a), xs = Math.min(b - 1e-15, Math.max(a + 1e-15, Math.pow(sl / al, 1 / (al - 1)))); kn.splice(bi, 0, xs); }
    return kn; };

  /* ---------- 29. A Brownian path on 2^J pieces, and its interpolants ---------- */
  N8.brown = (seed, J) => { const r = M.rng(seed), N = 1 << (J || 14), B = new Float64Array(N + 1), sd = Math.sqrt(1 / N); for (let i = 1; i <= N; i++) B[i] = B[i - 1] + sd * M.gauss(r); return B; };
  N8.gridPieceErr = (B, a, b) => { let e = 0, at = a; const fa = B[a], sl = (B[b] - fa) / (b - a); for (let i = a + 1; i < b; i++) { const d = Math.abs(B[i] - fa - sl * (i - a)); if (d > e) { e = d; at = i; } } return [e, at]; };
  N8.gridErr = (B, idx) => { let e = 0; for (let i = 1; i < idx.length; i++) e = Math.max(e, N8.gridPieceErr(B, idx[i - 1], idx[i])[0]); return e; };
  N8.gridGraded = (N, n, p) => { const idx = [0]; for (let i = 1; i <= n; i++) idx.push(Math.max(idx[i - 1] + 1, Math.min(N - (n - i), Math.round(N * Math.pow(i / n, p))))); idx[n] = N; return idx; };
  N8.gridGreedy = (B, n) => { const N = B.length - 1, idx = [0, N], pe = [N8.gridPieceErr(B, 0, N)];
    while (idx.length < n + 1) { let bi = 0; for (let i = 1; i < pe.length; i++) if (pe[i][0] > pe[bi][0]) bi = i; const at = pe[bi][1]; if (pe[bi][0] <= 0) break;
      idx.splice(bi + 1, 0, at); pe.splice(bi, 1, N8.gridPieceErr(B, idx[bi], at), N8.gridPieceErr(B, at, idx[bi + 2])); }
    return idx; };
  /* least-squares slope of log(err) against log(n) */
  N8.slope = (ns, es) => { const p = ns.map((n, i) => [Math.log(n), Math.log(es[i])]).filter((q) => isFinite(q[1])), m = p.length; if (m < 2) return NaN;
    const mx = p.reduce((s, q) => s + q[0], 0) / m, my = p.reduce((s, q) => s + q[1], 0) / m; return p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / p.reduce((s, q) => s + (q[0] - mx) ** 2, 0); };
})();
