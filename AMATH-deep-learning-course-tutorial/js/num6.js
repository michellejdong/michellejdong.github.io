/* Numerics shared by the Part VI figures (js/demos-e.js and js/ix-6.js): symmetric eigenvalues, Gaussian
   expectations, kernels of two-layer ReLU networks, a two-layer network trained by gradient descent, a deep random
   network with its backward pass, the interpolant of a diagonal linear network, and Gaussian mixtures with their
   scores. Uses window.MathX (js/demos.js) for random numbers and linear solves. */
(() => {
  'use strict';
  const N = window.Num6 = {};
  const M = () => window.MathX;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  N.range = range;
  N.dot = (u, v) => { let t = 0; for (let i = 0; i < u.length; i++) t += u[i] * v[i]; return t; };
  N.norm = (u) => Math.sqrt(N.dot(u, u));
  N.relu = (t) => (t > 0 ? t : 0);

  /* eigenvalues and eigenvectors of a symmetric matrix by Jacobi rotations; V[k][i] is entry k of eigenvector i */
  N.eigSym = (A) => {
    const n = A.length, a = A.map((r) => r.slice()), V = range(n, (i) => range(n, (j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 80; sweep++) {
      let off = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { tot += a[i][j] * a[i][j]; if (i !== j) off += a[i][j] * a[i][j]; }
      if (off <= 1e-26 * (tot || 1)) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (a[p][q] === 0) continue;
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
        for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
        for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
      } }
    const vals = range(n, (i) => a[i][i]), order = range(n, (i) => i).sort((i, j) => vals[j] - vals[i]);
    return { vals: order.map((i) => vals[i]), V: range(n, (k) => order.map((i) => V[k][i])) };
  };

  /* expectations over z ~ N(0, 1) on a fine grid; pairs of correlated Gaussians on a coarser one */
  const grid = (h, lim) => { const z = [], w = []; for (let t = -lim; t <= lim + 1e-9; t += h) { z.push(t); w.push(Math.exp(-t * t / 2)); } const s = w.reduce((a, b) => a + b, 0); return { z, w: w.map((v) => v / s) }; };
  const G1 = grid(0.05, 8), G2 = grid(0.2, 6);
  N.E1 = (f, q) => { const r = Math.sqrt(Math.max(q, 0)); let t = 0; for (let i = 0; i < G1.z.length; i++) t += G1.w[i] * f(r * G1.z[i]); return t; };
  N.E2 = (f, q, c) => { const r = Math.sqrt(Math.max(q, 0)), cc = Math.max(-1, Math.min(1, c)), sn = Math.sqrt(1 - cc * cc); let t = 0;
    for (let i = 0; i < G2.z.length; i++) { const u1 = r * G2.z[i], f1 = f(u1); if (!f1) continue; let inner = 0;
      for (let j = 0; j < G2.z.length; j++) inner += G2.w[j] * f(r * (cc * G2.z[i] + sn * G2.z[j])); t += G2.w[i] * f1 * inner; }
    return t; };

  /* kernels of ReLU features with w ~ N(0, I): E[relu(w.x) relu(w.y)] and E[1{w.x>0} 1{w.y>0}] */
  N.k1 = (x, y) => { const nx = N.norm(x), ny = N.norm(y); if (!nx || !ny) return 0; const c = Math.max(-1, Math.min(1, N.dot(x, y) / (nx * ny))), th = Math.acos(c);
    return nx * ny * (Math.sin(th) + (Math.PI - th) * c) / (2 * Math.PI); };
  N.k0 = (x, y) => { const nx = N.norm(x), ny = N.norm(y); if (!nx || !ny) return 0; const c = Math.max(-1, Math.min(1, N.dot(x, y) / (nx * ny))); return (Math.PI - Math.acos(c)) / (2 * Math.PI); };
  /* infinite-width neural tangent kernel of f(x) = m^{-1/2} sum_j a_j relu(w_j.x), both layers trained, a ~ N(0,1) */
  N.ntkInf = (x, y) => N.k1(x, y) + N.k0(x, y) * N.dot(x, y);
  N.aug = (x) => [x, 1];   /* a one-dimensional input with a bias coordinate */

  /* a two-layer network in the NTK parameterization on inputs (x, 1), with ReLU or tanh units */
  const ACT2 = { relu: [(z) => (z > 0 ? z : 0), (z) => (z > 0 ? 1 : 0)], tanh: [Math.tanh, (z) => { const c = Math.cosh(z); return isFinite(c) ? 1 / (c * c) : 0; }] };
  N.net2 = (m, seed, act) => { const r = M().rng(seed), g = () => M().gauss(r); return { m, act: act || 'relu', a: range(m, g), w: range(m, () => [g(), g()]) }; };
  N.copyNet = (net) => ({ m: net.m, act: net.act, a: net.a.slice(), w: net.w.map((v) => v.slice()) });
  N.g2 = (net, x) => { const f = ACT2[net.act][0]; let t = 0; for (let j = 0; j < net.m; j++) t += net.a[j] * f(net.w[j][0] * x + net.w[j][1]); return t / Math.sqrt(net.m); };
  /* empirical kernel of g at the current weights, for one-dimensional inputs */
  N.ntkEmp = (net, x, y) => { const [f, d] = ACT2[net.act]; let t = 0; const xy = x * y + 1;
    for (let j = 0; j < net.m; j++) { const zx = net.w[j][0] * x + net.w[j][1], zy = net.w[j][0] * y + net.w[j][1]; t += f(zx) * f(zy) + net.a[j] * net.a[j] * d(zx) * d(zy) * xy; }
    return t / net.m; };
  N.gram = (k, X) => X.map((x) => X.map((y) => k(x, y)));
  /* gradient descent on R = (1/(2 alpha^2)) sum_i (F_i - y_i)^2 with F = alpha (g - g0), from net0; returns the trained net and losses.
     Stops early, with diverged set, if the loss stops being finite. */
  N.train2 = (net0, X, Y, alpha, steps, eta) => {
    /* flat typed arrays, and each unit's value and slope computed once per step: this is the hot loop of the Part VI figures */
    const m = net0.m, n = X.length, sm = Math.sqrt(m), relu = net0.act === 'relu', f0 = X.map((x) => N.g2(net0, x)), loss = [];
    const a = Float64Array.from(net0.a), w0 = Float64Array.from(net0.w, (v) => v[0]), w1 = Float64Array.from(net0.w, (v) => v[1]);
    const Fz = new Float64Array(n * m), Dz = new Float64Array(n * m), r = new Float64Array(n), ga = new Float64Array(m), g0 = new Float64Array(m), g1 = new Float64Array(m); let diverged = false;
    for (let s = 0; s <= steps; s++) {
      let L = 0;
      for (let i = 0; i < n; i++) { const x = X[i], o = i * m; let t = 0;
        for (let j = 0; j < m; j++) { const z = w0[j] * x + w1[j]; let fz, dz; if (relu) { fz = z > 0 ? z : 0; dz = z > 0 ? 1 : 0; } else { fz = Math.tanh(z); dz = 1 - fz * fz; } Fz[o + j] = fz; Dz[o + j] = dz; t += a[j] * fz; }
        r[i] = alpha * (t / sm - f0[i]) - Y[i]; L += r[i] * r[i]; }
      L *= 0.5; if (!isFinite(L) || L > 1e12) { diverged = true; break; }
      loss.push(L); if (s === steps) break;
      ga.fill(0); g0.fill(0); g1.fill(0);
      for (let i = 0; i < n; i++) { const ri = r[i] / (alpha * sm); if (!ri) continue; const x = X[i], o = i * m;
        for (let j = 0; j < m; j++) { ga[j] += ri * Fz[o + j]; const c = ri * a[j] * Dz[o + j]; g0[j] += c * x; g1[j] += c; } }
      for (let j = 0; j < m; j++) { a[j] -= eta * ga[j]; w0[j] -= eta * g0[j]; w1[j] -= eta * g1[j]; } }
    const net = { m, act: net0.act, a: Array.from(a), w: Array.from(w0, (v, j) => [v, w1[j]]) };
    return { net, f0, loss, diverged, F: (x, i) => alpha * (N.g2(net, x) - (i === undefined ? N.g2(net0, x) : f0[i])) };
  };
  N.paramDist = (n1, n2) => { let d = 0, s = 0; for (let j = 0; j < n1.m; j++) { d += (n1.a[j] - n2.a[j]) ** 2 + (n1.w[j][0] - n2.w[j][0]) ** 2 + (n1.w[j][1] - n2.w[j][1]) ** 2; s += n1.a[j] ** 2 + n1.w[j][0] ** 2 + n1.w[j][1] ** 2; } return Math.sqrt(d / s); };
  /* the linearized model trained by the same steps: kernel gradient descent with the Gram matrix K of g at initialization */
  N.kernelGD = (K, Y, eta, steps) => { const { vals, V } = N.eigSym(K), n = Y.length, c = range(n, (i) => { let t = 0; for (let k = 0; k < n; k++) t += V[k][i] * Y[k]; return t; });
    /* coefficients beta with F_lin(x) = k(x, X) . beta */
    const beta = range(n, (k) => { let t = 0; for (let i = 0; i < n; i++) { const l = vals[i]; if (l <= 1e-12) continue; t += V[k][i] * c[i] * (1 - Math.pow(1 - eta * l, steps)) / l; } return t; });
    return { beta, vals, V, c };
  };

  /* a deep random network with independent N(0,1) weights; scales are applied when it is run */
  N.deep = (n, L, seed) => { const r = M().rng(seed), g = () => M().gauss(r);
    return { n, L, W: range(L, () => range(n, () => range(n, g))), b: range(L, () => range(n, g)), x: range(n, g), top: range(n, g) }; };
  const ACT = { relu: [(z) => (z > 0 ? z : 0), (z) => (z > 0 ? 1 : 0)], tanh: [Math.tanh, (z) => { const c = Math.cosh(z); return isFinite(c) ? 1 / (c * c) : 0; }], linear: [(z) => z, () => 1] };
  N.ACT = ACT;
  /* forward and backward pass; returns the root mean square of the pre-activations and of the backpropagated signal per layer */
  N.deepRun = (net, act, sw2, sb, ln) => {
    const { n, L } = net, [phi, dphi] = ACT[act], sw = Math.sqrt(sw2 / n), rms = (v) => Math.sqrt(N.dot(v, v) / v.length), clamp = (v) => (isFinite(v) ? Math.max(-1e150, Math.min(1e150, v)) : (v > 0 ? 1e150 : -1e150));
    const zs = [], hs = [], st = [], fw = []; let h = net.x.slice();
    for (let l = 0; l < L; l++) { const W = net.W[l]; let z = range(n, (i) => { let t = sb * net.b[l][i]; for (let j = 0; j < n; j++) t += sw * W[i][j] * h[j]; return clamp(t); });
      let s = null; if (ln) { const mu = z.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(z.reduce((a, b) => a + (b - mu) * (b - mu), 0) / n) || 1e-300; z = z.map((v) => (v - mu) / sd); s = sd; }
      zs.push(z); st.push(s); fw.push(rms(z)); h = z.map(phi); hs.push(h); }
    /* backward from a random gradient at the last pre-activation */
    const bw = new Array(L); let d = net.top.slice();
    for (let l = L - 1; l >= 0; l--) {
      if (ln) { const zh = zs[l], md = d.reduce((a, b) => a + b, 0) / n, mz = N.dot(d, zh) / n; d = d.map((v, i) => (v - md - zh[i] * mz) / st[l]); }
      bw[l] = rms(d);
      if (l === 0) break;
      const W = net.W[l], dz = zs[l - 1].map(dphi), nd = new Array(n).fill(0);
      for (let i = 0; i < n; i++) { const di = d[i] * sw; if (!di) continue; for (let j = 0; j < n; j++) nd[j] += W[i][j] * di; }
      d = nd.map((v, j) => clamp(v * dz[j])); }
    return { fw, bw };
  };
  /* the wide-limit recursions for the variance and for chi */
  N.recur = (act, sw2, sb, q0, L) => { const [phi, dphi] = ACT[act], q = [q0], chi = []; for (let l = 1; l < L; l++) { const ql = q[l - 1];
      q.push(Math.min(1e300, sw2 * (act === 'relu' ? ql / 2 : act === 'linear' ? ql : N.E1((z) => phi(z) ** 2, ql)) + sb * sb)); }
    q.forEach((ql) => chi.push(sw2 * (act === 'relu' ? 0.5 : act === 'linear' ? 1 : N.E1((z) => dphi(z) ** 2, ql)))); return { q, chi }; };
  N.qstar = (sw2, sb) => { let q = 1; for (let i = 0; i < 200; i++) q = sw2 * N.E1((z) => Math.tanh(z) ** 2, q) + sb * sb; return q; };
  N.cmap = (sw2, sb, q, c) => (sw2 * N.E2(Math.tanh, q, c) + sb * sb) / q;

  /* the interpolant of a diagonal linear network from scale alpha: argmin Q_alpha(w) subject to Xw = y,
     by Newton's method on the dual, min_mu sum_i 2 alpha^2 cosh((X^T mu)_i) - y.mu, so that w_i = 2 alpha^2 sinh((X^T mu)_i) */
  N.qalpha = (X, y, alpha, mu0) => {
    const n = X.length, d = X[0].length, c = 2 * alpha * alpha;
    const zOf = (mu) => range(d, (i) => { let t = 0; for (let k = 0; k < n; k++) t += X[k][i] * mu[k]; return t; });
    const G = (mu) => { const z = zOf(mu); let v = 0; for (let i = 0; i < d; i++) { const e = Math.cosh(z[i]); if (!isFinite(e)) return Infinity; v += c * e; } return v - N.dot(y, mu); };
    let mu = mu0 && mu0.length === n ? mu0.slice() : new Array(n).fill(0); const ny = 1 + N.norm(y);
    for (let it = 0; it < 300; it++) {
      const z = zOf(mu), sh = z.map((v) => c * Math.sinh(v)), ch = z.map((v) => c * Math.cosh(v));
      const g = range(n, (k) => { let t = -y[k]; for (let i = 0; i < d; i++) t += X[k][i] * sh[i]; return t; });
      if (N.norm(g) < 1e-11 * ny) break;
      const H = range(n, (k) => range(n, (l) => { let t = 0; for (let i = 0; i < d; i++) t += X[k][i] * X[l][i] * ch[i]; return t; }));
      let tr = 0; for (let k = 0; k < n; k++) tr += H[k][k]; for (let k = 0; k < n; k++) H[k][k] += 1e-13 * tr / n;
      const step = M().solve(H, g), dz = zOf(step), mx = Math.max(...dz.map(Math.abs)); let s = mx > 3 ? 3 / mx : 1; const G0 = G(mu), slope = N.dot(g, step), tol = 1e-12 * (Math.abs(G0) + 1);
      /* the tolerance lets Newton's quadratic convergence finish once G no longer changes beyond rounding */
      let moved = false; for (let b = 0; b < 60; b++) { const cand = mu.map((v, k) => v - s * step[k]); if (G(cand) <= G0 - 1e-4 * s * slope + tol) { mu = cand; moved = true; break; } s /= 2; }
      if (!moved) break; }
    const z = zOf(mu); return { w: z.map((v) => c * Math.sinh(v)), mu };
  };
  /* the minimum-norm interpolant closest to w0: w0 + X^T (X X^T)^{-1} (y - X w0) */
  N.closest = (X, y, w0) => { const n = X.length, d = X[0].length, r = range(n, (k) => y[k] - N.dot(X[k], w0)), G = range(n, (k) => range(n, (l) => N.dot(X[k], X[l]))), v = M().solve(G, r);
    return range(d, (i) => { let t = w0[i]; for (let k = 0; k < n; k++) t += X[k][i] * v[k]; return t; }); };

  /* Gaussian mixtures: density, log-density and score, and the same mixture after the forward process at time t */
  N.mix = (pis, mus, sds) => {
    const lp = (x) => { let mx = -Infinity; const t = pis.map((p, k) => { const v = Math.log(p) - 0.5 * ((x - mus[k]) / sds[k]) ** 2 - Math.log(sds[k]) - 0.9189385332046727; if (v > mx) mx = v; return v; });
      return mx + Math.log(t.reduce((a, v) => a + Math.exp(v - mx), 0)); };
    const score = (x) => { let mx = -Infinity; const t = pis.map((p, k) => { const v = Math.log(p) - 0.5 * ((x - mus[k]) / sds[k]) ** 2 - Math.log(sds[k]); if (v > mx) mx = v; return v; });
      let s0 = 0, s1 = 0; t.forEach((v, k) => { const e = Math.exp(v - mx); s0 += e; s1 += e * (-(x - mus[k]) / (sds[k] * sds[k])); }); return s1 / s0; };
    const cdf = (x) => pis.reduce((a, p, k) => a + p * 0.5 * (1 + N.erf((x - mus[k]) / (sds[k] * Math.SQRT2))), 0);
    return { pis, mus, sds, lp, pdf: (x) => Math.exp(lp(x)), score, cdf, at: (abar) => N.mix(pis, mus.map((m) => Math.sqrt(abar) * m), sds.map((s) => Math.sqrt(abar * s * s + 1 - abar))) };
  };
  /* a fast score for a mixture with the given weights, means and variances (no allocation per call) */
  N.scorer = (pis, mus, vars) => { const K = pis.length, c = pis.map((p, k) => Math.log(p) - 0.5 * Math.log(vars[k])), iv = vars.map((v) => 1 / v);
    return (x) => { let mx = -Infinity; for (let k = 0; k < K; k++) { const d = x - mus[k], l = c[k] - 0.5 * d * d * iv[k]; if (l > mx) mx = l; }
      let s0 = 0, s1 = 0; for (let k = 0; k < K; k++) { const d = x - mus[k], e = Math.exp(c[k] - 0.5 * d * d * iv[k] - mx); s0 += e; s1 -= e * d * iv[k]; } return s1 / s0; }; };
  /* the score of the data mixture after the forward process dX = -X/2 dt + dW up to time t */
  N.scoreAt = (mix, t) => { const ab = Math.exp(-t); return N.scorer(mix.pis, mix.mus.map((m) => Math.sqrt(ab) * m), mix.sds.map((s) => ab * s * s + 1 - ab)); };
  /* reverse-time sampling from N(0,1) at time T down to tmin, on a geometric time grid; e blends the score toward that of N(0,1) */
  N.sampleDiff = (mix, opt) => { const { K, ode, e, np, seed, T, tmin, keep } = Object.assign({ e: 0, np: 2000, seed: 3, T: 6, tmin: 1e-3, keep: 0 }, opt), r = M().rng(seed), g = () => M().gauss(r);
    const xs = new Float64Array(np); for (let i = 0; i < np; i++) xs[i] = g();
    const ts = range(K + 1, (k) => T * Math.pow(tmin / T, k / K)), paths = range(keep, (i) => [[ts[0], xs[i]]]);
    for (let k = 0; k < K; k++) { const t = ts[k], dt = t - ts[k + 1], sc = N.scoreAt(mix, t), sq = Math.sqrt(dt);
      for (let i = 0; i < np; i++) { const x = xs[i], s = (1 - e) * sc(x) - e * x; xs[i] = ode ? x + dt * 0.5 * (x + s) : x + dt * (0.5 * x + s) + sq * g(); }
      for (let i = 0; i < keep; i++) paths[i].push([ts[k + 1], xs[i]]); }
    return { xs: Array.from(xs), paths, ts }; };
  N.erf = (x) => { const s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a); return s * y; };
  /* total variation between samples (histogram on [lo, hi] with nb bins) and a mixture, using exact bin masses */
  N.tvHist = (xs, mix, lo, hi, nb) => { const cnt = new Array(nb).fill(0), w = (hi - lo) / nb; let out = 0;
    xs.forEach((x) => { const b = Math.floor((x - lo) / w); if (b >= 0 && b < nb) cnt[b]++; else out++; });
    let tv = 0; for (let b = 0; b < nb; b++) tv += Math.abs(cnt[b] / xs.length - (mix.cdf(lo + (b + 1) * w) - mix.cdf(lo + b * w)));
    tv += Math.abs(out / xs.length - (1 - (mix.cdf(hi) - mix.cdf(lo)))); return { tv: tv / 2, cnt }; };
})();
