/* Numerics for Part VII (units 23 to 26), shared by the illustrations (js/ix-7.js) and the Play figures
   (js/demos-f.js). Everything is computed in the page: small training runs, random matrices, exact recursions. */
(() => {
  'use strict';
  const M = window.MathX, N7 = window.Num7 = {};

  /* ---------- Unit 23: two-layer ReLU networks on one input, NTK (alpha = 1/2) or mean-field (alpha = 1) scaling ---------- */
  N7.target1 = (x) => Math.abs(x) - 0.4 + 0.3 * Math.sin(3 * x);
  N7.data1 = (n) => { const X = M.range(n, (i) => -1 + 2 * (i + 0.5) / n); return { X, Y: X.map(N7.target1) }; };
  /* symmetric initialization: units in pairs (a, w, b) and (-a, w, b), so the network starts at exactly 0 */
  N7.init1 = (m, seed) => { const r = M.rng(seed), h = m / 2, a = new Float64Array(m), w = new Float64Array(m), b = new Float64Array(m);
    for (let j = 0; j < h; j++) { a[j] = M.gauss(r); w[j] = M.gauss(r); b[j] = 0.5 * M.gauss(r); a[j + h] = -a[j]; w[j + h] = w[j]; b[j + h] = b[j]; }
    return { a, w, b }; };
  /* full-batch gradient descent with step eta * m^(2 alpha - 1) on the mean squared error / 2; returns the units before
     and after, the loss after each step, the mean distance moved and the fitted function */
  N7.train1 = (m, alpha, eta, T, seed, n) => { const D = N7.data1(n || 20), X = D.X, Y = D.Y, nn = X.length, P0 = N7.init1(m, seed), a = P0.a.slice(), w = P0.w.slice(), b = P0.b.slice();
    const c = Math.pow(m, -alpha), lr = eta * Math.pow(m, 2 * alpha - 1), losses = [], res = new Float64Array(nn);
    const out = (x) => { let s = 0; for (let j = 0; j < m; j++) { const z = w[j] * x + b[j]; if (z > 0) s += a[j] * z; } return c * s; };
    for (let t = 0; t <= T; t++) { let L = 0; for (let i = 0; i < nn; i++) { res[i] = out(X[i]) - Y[i]; L += res[i] * res[i]; } L /= 2 * nn; losses.push(L);
      if (t === T || !isFinite(L) || L > 1e8) break;
      for (let j = 0; j < m; j++) { let ga = 0, gw = 0, gb = 0; for (let i = 0; i < nn; i++) { const z = w[j] * X[i] + b[j]; if (z > 0) { const q = res[i] * c / nn; ga += q * z; gw += q * a[j] * X[i]; gb += q * a[j]; } }
        a[j] -= lr * ga; w[j] -= lr * gw; b[j] -= lr * gb; } }
    let disp = 0; for (let j = 0; j < m; j++) disp += Math.hypot(a[j] - P0.a[j], w[j] - P0.w[j], b[j] - P0.b[j]);
    return { X, Y, P0, P: { a, w, b }, losses, loss: losses[losses.length - 1], disp: disp / m, f: out, c }; };

  /* ---------- Unit 23: standard, NTK and maximal update parametrizations of a two-layer network on 4 inputs ---------- */
  const r0 = M.rng(5), DIN = 4, NS = 32, XS = M.range(NS, () => M.range(DIN, () => M.gauss(r0))), TW = M.range(3, () => M.range(DIN, () => M.gauss(r0)));
  const YS = XS.map((x) => TW.reduce((s, w, k) => s + (k ? -0.7 : 1) * Math.max(0, w.reduce((t, v, i) => t + v * x[i], 0)), 0) - 0.5);
  /* par: 'sp' (a ~ N(0, 1/m), step eta), 'ntk' (output / sqrt m, step eta), 'mup' (output / m, step eta m); returns the
     training loss after T steps and the relative change of the first layer's weights */
  N7.mupRun = (par, m, eta, T, seed) => { const r = M.rng(seed), a = new Float64Array(m), W = new Float64Array(m * DIN);
    for (let j = 0; j < m; j++) { a[j] = M.gauss(r) * (par === 'sp' ? 1 / Math.sqrt(m) : 1); for (let i = 0; i < DIN; i++) W[j * DIN + i] = M.gauss(r); }
    const W0 = W.slice(), c = par === 'sp' ? 1 : par === 'ntk' ? 1 / Math.sqrt(m) : 1 / m, lr = par === 'mup' ? eta * m : eta, sd = 1 / Math.sqrt(DIN), H = new Float64Array(m * NS), res = new Float64Array(NS), gw = new Float64Array(DIN);
    let loss = 0;
    for (let t = 0; t <= T; t++) { loss = 0;
      for (let k = 0; k < NS; k++) { let s = 0; const x = XS[k]; for (let j = 0; j < m; j++) { let z = 0; for (let i = 0; i < DIN; i++) z += W[j * DIN + i] * x[i]; z *= sd; H[j * NS + k] = z; if (z > 0) s += a[j] * z; } res[k] = c * s - YS[k]; loss += res[k] * res[k]; }
      loss /= 2 * NS; if (!isFinite(loss) || loss > 1e6) return { loss: Infinity, feat: Infinity }; if (t === T) break;
      for (let j = 0; j < m; j++) { let ga = 0; gw.fill(0); for (let k = 0; k < NS; k++) { const z = H[j * NS + k]; if (z > 0) { const q = res[k] * c / NS; ga += q * z; for (let i = 0; i < DIN; i++) gw[i] += q * a[j] * XS[k][i] * sd; } }
        a[j] -= lr * ga; for (let i = 0; i < DIN; i++) W[j * DIN + i] -= lr * gw[i]; } }
    let dW = 0, nW = 0; for (let q = 0; q < m * DIN; q++) { dW += (W[q] - W0[q]) ** 2; nW += W0[q] ** 2; }
    return { loss, feat: Math.sqrt(dW / nW) }; };

  /* ---------- Unit 24: random matrices ---------- */
  /* eigenvalues and eigenvectors of a symmetric matrix (rows of numbers) by cyclic Jacobi rotations */
  N7.eigSym = (A0) => { const d = A0.length, a = A0.map((r) => Float64Array.from(r)), V = M.range(d, (i) => { const v = new Float64Array(d); v[i] = 1; return v; });
    for (let sweep = 0; sweep < 50; sweep++) { let off = 0; for (let p = 0; p < d; p++) for (let q = p + 1; q < d; q++) off += a[p][q] * a[p][q]; if (off < 1e-22) break;
      for (let p = 0; p < d; p++) for (let q = p + 1; q < d; q++) { const apq = a[p][q]; if (Math.abs(apq) < 1e-14) continue;
        const th = (a[q][q] - a[p][p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
        for (let k = 0; k < d; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq; }
        for (let k = 0; k < d; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = cs * apk - sn * aqk; a[q][k] = sn * apk + cs * aqk; }
        for (let k = 0; k < d; k++) { const vp = V[p][k], vq = V[q][k]; V[p][k] = cs * vp - sn * vq; V[q][k] = sn * vp + cs * vq; } } }
    return { vals: M.range(d, (i) => a[i][i]), vec: (i) => V[i] }; };
  /* sample covariance of n Gaussian vectors in dimension d with covariance I + beta e1 e1^T */
  N7.sampleCov = (d, n, beta, seed) => { const r = M.rng(seed), S = M.range(d, () => new Float64Array(d)), x = new Float64Array(d), s1 = Math.sqrt(1 + beta);
    for (let k = 0; k < n; k++) { for (let i = 0; i < d; i++) x[i] = M.gauss(r); x[0] *= s1; for (let i = 0; i < d; i++) { const xi = x[i] / n; const Si = S[i]; for (let j = i; j < d; j++) Si[j] += xi * x[j]; } }
    for (let i = 0; i < d; i++) for (let j = 0; j < i; j++) S[i][j] = S[j][i]; return S; };
  N7.mpEdges = (g) => [(1 - Math.sqrt(g)) ** 2, (1 + Math.sqrt(g)) ** 2];
  N7.mpDensity = (lam, g) => { const [lo, hi] = N7.mpEdges(g); return lam <= lo || lam >= hi ? 0 : Math.sqrt((hi - lam) * (lam - lo)) / (2 * Math.PI * g * lam); };
  N7.bbpTop = (g, beta) => (beta > Math.sqrt(g) ? (1 + beta) * (1 + g / beta) : (1 + Math.sqrt(g)) ** 2);
  N7.bbpOverlap = (g, beta) => (beta > Math.sqrt(g) ? (1 - g / (beta * beta)) / (1 + g / beta) : 0);
  /* Stieltjes transform of the Marchenko-Pastur law at -lambda and its derivative there; ridge risk (bias, variance) */
  N7.mp = (g, lam) => { const D = Math.sqrt((1 - g + lam) ** 2 + 4 * g * lam), m = (D - (1 - g + lam)) / (2 * g * lam); return { m, dm: (g * m * m + m) / D }; };
  N7.ridgeRisk = (g, lam, r2, s2) => { if (lam <= 0) { if (Math.abs(g - 1) < 1e-9) return { B: g > 1 ? 0 : 0, V: Infinity };
      return g < 1 ? { B: 0, V: s2 * g / (1 - g) } : { B: r2 * (1 - 1 / g), V: s2 / (g - 1) }; }
    const q = N7.mp(g, lam); return { B: r2 * lam * lam * q.dm, V: s2 * g * (q.m - lam * q.dm) }; };
  /* Gaussian elimination with partial pivoting */
  N7.solve = (A, b) => { const n = b.length, Mx = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(Mx[r][c]) > Math.abs(Mx[p][c])) p = r; const tmp = Mx[c]; Mx[c] = Mx[p]; Mx[p] = tmp;
      const piv = Mx[c][c] || 1e-300; for (let r = c + 1; r < n; r++) { const f = Mx[r][c] / piv; if (f) for (let k = c; k <= n; k++) Mx[r][k] -= f * Mx[c][k]; } }
    const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = Mx[r][n]; for (let k = r + 1; k < n; k++) s -= Mx[r][k] * x[k]; x[r] = s / (Mx[r][r] || 1e-300); } return x; };
  /* one simulated excess risk of ridge (lam > 0) or minimum-norm least squares (lam = 0) with isotropic features */
  N7.ridgeSim = (n, d, lam, r2, s2, seed) => { const r = M.rng(seed), beta = M.range(d, () => M.gauss(r)), nb = Math.hypot(...beta); for (let i = 0; i < d; i++) beta[i] *= Math.sqrt(r2) / nb;
    const X = M.range(n, () => M.range(d, () => M.gauss(r))), y = X.map((x) => x.reduce((s, v, i) => s + v * beta[i], 0) + Math.sqrt(s2) * M.gauss(r)); let bh;
    if (d <= n && lam > 0 || d < n) { const A = M.range(d, (i) => M.range(d, (j) => X.reduce((s, x) => s + x[i] * x[j], 0) / n + (i === j ? lam : 0))), bb = M.range(d, (i) => X.reduce((s, x, k) => s + x[i] * y[k], 0) / n); bh = N7.solve(A, bb); }
    else { const K = M.range(n, (i) => M.range(n, (j) => X[i].reduce((s, v, q) => s + v * X[j][q], 0) / n + (i === j ? lam : 0))), al = N7.solve(K, y.map((v) => v / n)); bh = M.range(d, (q) => X.reduce((s, x, k) => s + x[q] * al[k], 0)); }
    return bh.reduce((s, v, i) => s + (v - beta[i]) ** 2, 0); };
  /* minimum-norm interpolation with s signal directions of variance 1 and D tail directions of variance eps */
  N7.benignSim = (n, s, D, eps, sig, seed) => { const r = M.rng(seed), p = s + D, sq = M.range(p, (i) => (i < s ? 1 : Math.sqrt(eps))), beta = M.range(p, (i) => (i < s ? 1 / Math.sqrt(s) : 0));
    const X = M.range(n, () => sq.map((v) => v * M.gauss(r))), y = X.map((x) => { let t = 0; for (let i = 0; i < s; i++) t += x[i] * beta[i]; return t + sig * M.gauss(r); });
    const K = M.range(n, (i) => M.range(n, (j) => { let t = 0; const xi = X[i], xj = X[j]; for (let q = 0; q < p; q++) t += xi[q] * xj[q]; return t; })), al = N7.solve(K, y);
    let ex = 0; for (let q = 0; q < p; q++) { let bq = 0; for (let k = 0; k < n; k++) bq += X[k][q] * al[k]; ex += sq[q] * sq[q] * (bq - beta[q]) ** 2; } return ex; };

  /* ---------- Unit 25: optimizers ---------- */
  /* a quadratic valley 1/2 x^T H x with eigenvalues 1 and kappa, its stiff axis at angle phi */
  N7.valley = (kappa, phi) => { const c = Math.cos(phi), s = Math.sin(phi), H = [[c * c + kappa * s * s, (1 - kappa) * c * s], [(1 - kappa) * c * s, s * s + kappa * c * c]];
    return { H, f: (x) => 0.5 * (H[0][0] * x[0] * x[0] + 2 * H[0][1] * x[0] * x[1] + H[1][1] * x[1] * x[1]), g: (x) => [H[0][0] * x[0] + H[0][1] * x[1], H[0][1] * x[0] + H[1][1] * x[1]] }; };
  /* the path of an optimizer: 'gd', 'diag' (gradient descent preconditioned by diag H), 'adagrad', 'adam', 'sign' */
  N7.path2 = (F, name, lr, T, x0, b1, b2) => { let x = x0.slice(), m = [0, 0], v = [0, 0], G = [0, 0]; const pts = [x.slice()], fs = [F.f(x)], eps = 1e-12; b1 = b1 == null ? 0.9 : b1; b2 = b2 == null ? 0.999 : b2;
    for (let t = 1; t <= T; t++) { const g = F.g(x);
      if (name === 'gd') x = [x[0] - lr * g[0], x[1] - lr * g[1]];
      else if (name === 'diag') x = [x[0] - lr * g[0] / F.H[0][0], x[1] - lr * g[1] / F.H[1][1]];
      else if (name === 'adagrad') { G = [G[0] + g[0] * g[0], G[1] + g[1] * g[1]]; x = [x[0] - lr * g[0] / (Math.sqrt(G[0]) + eps), x[1] - lr * g[1] / (Math.sqrt(G[1]) + eps)]; }
      else if (name === 'adam') { m = [b1 * m[0] + (1 - b1) * g[0], b1 * m[1] + (1 - b1) * g[1]]; v = [b2 * v[0] + (1 - b2) * g[0] * g[0], b2 * v[1] + (1 - b2) * g[1] * g[1]]; const c1 = 1 - Math.pow(b1, t), c2 = 1 - Math.pow(b2, t);
        x = [x[0] - lr * (m[0] / c1) / (Math.sqrt(v[0] / c2) + eps), x[1] - lr * (m[1] / c1) / (Math.sqrt(v[1] / c2) + eps)]; }
      else x = [x[0] - lr * Math.sign(g[0]), x[1] - lr * Math.sign(g[1])];
      const f = F.f(x); pts.push(x.slice()); fs.push(isFinite(f) ? f : Infinity); if (!isFinite(f) || f > 1e12) break; }
    return { pts, fs }; };
  /* the counterexample of Reddi, Kale and Kumar: losses C x, -x, -x, ... on [-1, 1]; algorithms 'adam' (beta1 = 0), 'ams', 'ogd' */
  N7.reddi = (C, alg, T, b2, lr0) => { let x = 0, v = 0, vmax = 0, regret = 0; const xs = [[0, 0]], reg = [];
    for (let t = 1; t <= T; t++) { const g = t % 3 === 1 ? C : -1; regret += g * x + g; v = b2 * v + (1 - b2) * g * g; vmax = Math.max(vmax, v); const lr = lr0 / Math.sqrt(t);
      const step = alg === 'ogd' ? lr * g / C : lr * g / Math.sqrt(alg === 'adam' ? v : vmax); x = Math.max(-1, Math.min(1, x - step));
      if (t % 3 === 0) { xs.push([t, x]); reg.push([t, regret / t]); } }
    return { xs, reg, x, avg: regret / T }; };
  /* the noisy quadratic model: h_i = 1/i for i = 1..d, gradient noise of variance h_i / B; exact second moments.
     opt: 'sgd', 'mom' (heavy ball, momentum 0.9), 'pre' (preconditioned by H^(-1/2)); sched: 'const', 'cos', 'step', 'warm' */
  N7.NQ = 100;
  N7.nqm = (opt, lr, B, T, sched, every) => { const d = N7.NQ, h = M.range(d, (i) => 1 / (i + 1)), p = opt === 'pre' ? 0.5 : 0, beta = 0.9;
    const Ex = new Float64Array(d).fill(1), Exv = new Float64Array(d), Ev = new Float64Array(d), out = [], step = every || Math.max(1, Math.floor(T / 150));
    const L = () => { let s = 0; for (let i = 0; i < d; i++) s += h[i] * Ex[i]; return s / 2; };
    for (let t = 0; t <= T; t++) { const l = L(); if (t === T || t % step === 0) out.push([t, l]); if (t === T || !isFinite(l) || l > 1e8) break;
      const f = sched === 'cos' ? 0.5 * (1 + Math.cos(Math.PI * t / T)) : sched === 'step' ? (t < T / 2 ? 1 : t < 0.75 * T ? 0.1 : 0.01) : sched === 'warm' ? Math.min(1, (t + 1) / (0.1 * T)) * 0.5 * (1 + Math.cos(Math.PI * t / T)) : 1;
      for (let i = 0; i < d; i++) { const a = lr * f * Math.pow(h[i], -p), q = a * h[i], s2 = a * a * h[i] / B;
        if (opt === 'mom') { const xx = Ex[i], xv = Exv[i], vv = Ev[i];
          Ex[i] = (1 - q) * (1 - q) * xx + 2 * (1 - q) * beta * xv + beta * beta * vv + s2; Exv[i] = -q * (1 - q) * xx + (1 - 2 * q) * beta * xv + beta * beta * vv + s2; Ev[i] = q * q * xx - 2 * q * beta * xv + beta * beta * vv + s2; }
        else Ex[i] = (1 - q) * (1 - q) * Ex[i] + s2; } }
    return out; };
  /* steps for the expected loss to reach a target, with a constant step size (Infinity if never within T) */
  N7.nqmSteps = (opt, lr, B, target, T) => { const d = N7.NQ, h = M.range(d, (i) => 1 / (i + 1)), p = opt === 'pre' ? 0.5 : 0, beta = 0.9, Ex = new Float64Array(d).fill(1), Exv = new Float64Array(d), Ev = new Float64Array(d);
    for (let t = 0; t <= T; t++) { let l = 0; for (let i = 0; i < d; i++) l += h[i] * Ex[i]; l /= 2; if (l <= target) return t; if (!isFinite(l) || l > 1e8) return Infinity;
      for (let i = 0; i < d; i++) { const a = lr * Math.pow(h[i], -p), q = a * h[i], s2 = a * a * h[i] / B;
        if (opt === 'mom') { const xx = Ex[i], xv = Exv[i], vv = Ev[i]; Ex[i] = (1 - q) * (1 - q) * xx + 2 * (1 - q) * beta * xv + beta * beta * vv + s2; Exv[i] = -q * (1 - q) * xx + (1 - 2 * q) * beta * xv + beta * beta * vv + s2; Ev[i] = q * q * xx - 2 * q * beta * xv + beta * beta * vv + s2; }
        else Ex[i] = (1 - q) * (1 - q) * Ex[i] + s2; } }
    return Infinity; };

  /* ---------- Unit 26: a power-law spectrum ---------- */
  /* tail of the signal power s_k = c k^-(1+a) beyond the first N features (sum to 10^6 terms, then an integral) */
  /* tails for one exponent are computed once: suffix sums up to K = 200000, then the integral beyond */
  let tailKey = null, tailSum = null; const KT = 200000;
  N7.tail = (N, a, c) => { if (tailKey !== a) { tailKey = a; tailSum = new Float64Array(KT + 2); tailSum[KT + 1] = Math.pow(KT + 0.5, -a) / a; for (let k = KT; k >= 1; k--) tailSum[k] = tailSum[k + 1] + Math.pow(k, -(1 + a)); }
    return c * (N + 1 <= KT ? tailSum[N + 1] : Math.pow(N + 0.5, -a) / a); };
  /* exact expected excess loss of least squares on the first N of the features, with n samples and noise s2 */
  N7.truncLoss = (N, n, a, c, s2) => { if (N >= n - 1) return Infinity; const t = N7.tail(N, a, c); return t + (s2 + t) * N / (n - N - 1); };
})();
