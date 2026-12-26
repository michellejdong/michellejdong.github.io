/* Numerics for Part IX (units 30 to 34): window.Num9. Fourier transforms, receptive fields, aliasing and scattering;
   memory kernels, the HiPPO-LegS recurrence and selective state space models; attention as a kernel smoother, rank
   collapse and in-context regression; aggregation, propagation and influence on graphs; and operator learning.
   Everything is deterministic given its seed (MathX.rng). */
(() => {
  'use strict';
  const M = window.MathX, N9 = window.Num9 = {}, TAU = 2 * Math.PI;

  /* ---------- shared: FFT for lengths that are powers of 2, a symmetric eigensolver, Legendre polynomials ---------- */
  N9.fft = (re, im, inv) => { const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, ang = (inv ? 1 : -1) * TAU / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
        for (let k = 0; k < h; k++) { const p = i + k, q = p + h, br = re[q] * cr - im[q] * ci, bi = re[q] * ci + im[q] * cr;
          re[q] = re[p] - br; im[q] = im[p] - bi; re[p] += br; im[p] += bi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; } };
  N9.dft = (x) => { const re = Float64Array.from(x), im = new Float64Array(x.length); N9.fft(re, im, false); return { re, im }; };
  N9.idftReal = (re0, im0) => { const re = Float64Array.from(re0), im = Float64Array.from(im0); N9.fft(re, im, true); return Array.from(re); };
  /* symmetric eigenproblem: Householder tridiagonalization and the implicit QL method; eigenvalues in decreasing order */
  N9.eigh = (A0) => { const n = A0.length, a = A0.map((r) => Float64Array.from(r)), d = new Float64Array(n), e = new Float64Array(n);
    for (let i = n - 1; i > 0; i--) { const l = i - 1; let h = 0, scale = 0;
      if (l > 0) { for (let k = 0; k <= l; k++) scale += Math.abs(a[i][k]);
        if (scale === 0) e[i] = a[i][l];
        else { for (let k = 0; k <= l; k++) { a[i][k] /= scale; h += a[i][k] * a[i][k]; }
          let f = a[i][l], g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h); e[i] = scale * g; h -= f * g; a[i][l] = f - g; f = 0;
          for (let j = 0; j <= l; j++) { a[j][i] = a[i][j] / h; g = 0; for (let k = 0; k <= j; k++) g += a[j][k] * a[i][k]; for (let k = j + 1; k <= l; k++) g += a[k][j] * a[i][k]; e[j] = g / h; f += e[j] * a[i][j]; }
          const hh = f / (h + h);
          for (let j = 0; j <= l; j++) { f = a[i][j]; e[j] = g = e[j] - hh * f; for (let k = 0; k <= j; k++) a[j][k] -= f * e[k] + g * a[i][k]; } } }
      else e[i] = a[i][l];
      d[i] = h; }
    d[0] = 0; e[0] = 0;
    for (let i = 0; i < n; i++) { const l = i - 1;
      if (d[i]) for (let j = 0; j <= l; j++) { let g = 0; for (let k = 0; k <= l; k++) g += a[i][k] * a[k][j]; for (let k = 0; k <= l; k++) a[k][j] -= g * a[k][i]; }
      d[i] = a[i][i]; a[i][i] = 1; for (let j = 0; j <= l; j++) a[j][i] = a[i][j] = 0; }
    for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0;
    for (let l = 0; l < n; l++) { let iter = 0, m;
      do { for (m = l; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-15 * dd) break; }
        if (m !== l) { if (iter++ === 60) break;
          let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1); g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
          let s = 1, c = 1, p = 0, i;
          for (i = m - 1; i >= l; i--) { let f = s * e[i]; const b = c * e[i]; e[i + 1] = r = Math.hypot(f, g);
            if (r === 0) { d[i + 1] -= p; e[m] = 0; break; }
            s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
            for (let k = 0; k < n; k++) { f = a[k][i + 1]; a[k][i + 1] = s * a[k][i] + c * f; a[k][i] = c * a[k][i] - s * f; } }
          if (r === 0 && i >= l) continue;
          d[l] -= p; e[l] = g; e[m] = 0; } } while (m !== l); }
    const order = M.range(n, (i) => i).sort((x, y) => d[y] - d[x]);
    return { vals: order.map((i) => d[i]), vec: (j) => { const c = order[j]; return M.range(n, (k) => a[k][c]); } }; };
  N9.legendre = (N, x) => { const P = new Float64Array(N); P[0] = 1; if (N > 1) P[1] = x; for (let n = 1; n + 1 < N; n++) P[n + 1] = ((2 * n + 1) * x * P[n] - n * P[n - 1]) / (n + 1); return P; };
  const sumsq = (a) => { let s = 0; for (const v of a) s += v * v; return s; };

  /* ---------- 30. Receptive fields ---------- */
  N9.filt30 = { avg: (k) => M.range(k, () => 1 / k),
    tri: (k) => { const w = M.range(k, (j) => Math.min(j + 1, k - j)), s = w.reduce((p, q) => p + q, 0); return w.map((v) => v / s); },
    skew: (k) => { const w = M.range(k, (j) => Math.pow(0.55, j)), s = w.reduce((p, q) => p + q, 0); return w.map((v) => v / s); } };
  N9.moments = (w) => { const mu = w.reduce((s, v, j) => s + j * v, 0); return { mu, v: w.reduce((s, v, j) => s + (j - mu) * (j - mu) * v, 0) }; };
  N9.convPow = (w, L) => { let p = [1]; for (let l = 0; l < L; l++) { const q = new Array(p.length + w.length - 1).fill(0); for (let i = 0; i < p.length; i++) for (let j = 0; j < w.length; j++) q[i + j] += p[i] * w[j]; p = q; } return p; };
  /* the central window holding the fraction `mass` of a distribution: (1 - mass)/2 is trimmed from each end */
  N9.window = (p, mass) => { const t = (1 - mass) / 2 - 1e-12; let c = 0, a = 0, b = p.length - 1;
    for (let j = 0; j < p.length; j++) { c += p[j]; if (c >= t) { a = j; break; } }
    c = 0; for (let j = p.length - 1; j >= 0; j--) { c += p[j]; if (c >= t) { b = j; break; } }
    return { a, b, width: b - a + 1 }; };

  /* ---------- 30. Aliasing ---------- */
  N9.blurs = { none: { w: [1], o: 0 }, box: { w: [0.5, 0.5], o: 0 }, binom3: { w: [0.25, 0.5, 0.25], o: -1 }, binom5: { w: [1, 4, 6, 4, 1].map((v) => v / 16), o: -2 } };
  N9.resp = (b, f, n) => { let re = 0, im = 0; b.w.forEach((w, i) => { const a = -TAU * f * (i + b.o) / n; re += w * Math.cos(a); im += w * Math.sin(a); }); return { abs: Math.hypot(re, im), arg: Math.atan2(im, re) }; };
  /* the frequency that f looks like after keeping every s-th of n samples, and whether its phase flips */
  N9.fold = (f, n, s) => { const m = n / s, g = ((f % m) + m) % m; return g > m / 2 ? { f: m - g, flip: true } : { f: g, flip: false }; };

  /* ---------- 30. Deformations: the Fourier modulus against first-order scattering ---------- */
  N9.N30 = 1024;
  N9.burst = (xi, eps) => M.range(N9.N30, (j) => { const t = (j / N9.N30 - 0.5) / (1 + eps); return Math.exp(-t * t / (2 * 0.06 * 0.06)) * Math.cos(TAU * xi * t); });
  N9.fourierMod = (x) => { const F = N9.dft(x); return M.range(x.length / 2 + 1, (k) => Math.hypot(F.re[k], F.im[k])); };
  N9.bands = (Q) => { const out = []; for (let xi = N9.N30 / 4; xi >= 1.5; xi /= Math.pow(2, 1 / Q)) out.push({ xi, sg: xi * (1 - Math.pow(2, -1 / Q)) / 1.2 }); return out; };
  /* |x * psi_j| averaged over the whole signal, for analytic Gaussian band-pass filters psi_j */
  N9.scat1 = (x, B) => { const n = x.length, F = N9.dft(x);
    return B.map((b) => { const re = new Float64Array(n), im = new Float64Array(n);
      for (let k = 0; k <= n / 2; k++) { const g = Math.exp(-((k - b.xi) * (k - b.xi)) / (2 * b.sg * b.sg)); re[k] = F.re[k] * g; im[k] = F.im[k] * g; }
      N9.fft(re, im, true); let s = 0; for (let j = 0; j < n; j++) s += Math.hypot(re[j], im[j]); return s / n; }); };
  /* distance between two representations after scaling each to norm 1 */
  N9.relDist = (a, b) => { const na = Math.sqrt(sumsq(a)) || 1, nb = Math.sqrt(sumsq(b)) || 1; let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] / na - b[i] / nb) ** 2; return Math.sqrt(s); };

  /* ---------- 31. Memory kernels fitted by sums of decaying exponentials ---------- */
  N9.KLEN = 300;
  N9.target31 = (kind) => M.range(N9.KLEN, (k) => (kind === 'exp' ? Math.exp(-k / 20) : kind === 'power' ? Math.pow(1 + k / 2, -1.2) : Math.exp(-((k - 40) * (k - 40)) / 32)));
  N9.taus = (m, tauMax) => (m === 1 ? [tauMax] : M.range(m, (i) => Math.exp(Math.log(tauMax) * i / (m - 1))));
  N9.fitExp = (y, m, tauMax) => { const K = y.length, taus = N9.taus(m, tauMax), Phi = taus.map((t) => M.range(K, (k) => Math.exp(-k / t)));
    const G = M.range(m, (i) => M.range(m, (j) => { let s = 0; for (let k = 0; k < K; k++) s += Phi[i][k] * Phi[j][k]; return s; })), tr = G.reduce((s, r, i) => s + r[i], 0);
    for (let i = 0; i < m; i++) G[i][i] += 1e-10 * tr / m;
    const r = M.range(m, (i) => { let s = 0; for (let k = 0; k < K; k++) s += Phi[i][k] * y[k]; return s; }), c = M.solve(G, r);
    const fit = M.range(K, (k) => { let s = 0; for (let i = 0; i < m; i++) s += c[i] * Phi[i][k]; return s; });
    let e = 0; for (let k = 0; k < K; k++) e += (fit[k] - y[k]) ** 2; return { fit, taus, err: Math.sqrt(e / sumsq(y)) }; };

  /* ---------- 31. HiPPO-LegS: the Legendre coefficients of the whole past, updated online ---------- */
  N9.NMAX = 64; N9.STEPS = 2000;
  N9.signal31 = (kind) => { if (kind === 'step') { const br = [0.27, 0.55, 0.8], val = [0.8, -0.4, 0.5, -0.9]; return (s) => val[br.filter((b) => s >= b).length]; }
    if (kind === 'chirp') return (s) => Math.sin(TAU * (1.5 * s + 5 * s * s));
    const r = M.rng(5), ph = M.range(6, () => TAU * r()); return (s) => { let v = 0; for (let j = 1; j <= 6; j++) v += Math.sin(TAU * j * s + ph[j - 1]) / j; return 0.7 * v; }; };
  /* bilinear discretization of dc/dt = (-A c + B u)/t on t_k = k/STEPS; C[k - 1] is the state at t_k */
  N9.legsRun = (u) => { const N = N9.NMAX, S = N9.STEPS, sq = M.range(N, (n) => Math.sqrt(2 * n + 1)), C = [], Ac = new Float64Array(N);
    let c = new Float64Array(N); c[0] = u(0.5 / S); C.push(Float64Array.from(c));
    for (let k = 1; k < S; k++) { const uk = u(k / S), uk1 = u((k + 1) / S), h = 1 / (2 * (k + 1)), cn = new Float64Array(N);
      for (let n = 0; n < N; n++) { let s = (n + 1) * c[n]; for (let j = 0; j < n; j++) s += sq[n] * sq[j] * c[j]; Ac[n] = s; }
      for (let n = 0; n < N; n++) { let s = c[n] - Ac[n] / (2 * k) + sq[n] / 2 * (uk / k + uk1 / (k + 1)); for (let j = 0; j < n; j++) s -= h * sq[n] * sq[j] * cn[j]; cn[n] = s / (1 + h * (n + 1)); }
      c = cn; C.push(c); }
    return C; };
  /* the coefficients at time t by quadrature, to check the recurrence */
  N9.legsExact = (u, t, N) => { const G = 4000, out = new Float64Array(N); for (let i = 0; i <= G; i++) { const s = t * i / G, w = (i === 0 || i === G ? 1 : i % 2 ? 4 : 2) / (3 * G), P = N9.legendre(N, 2 * s / t - 1), us = u(s); for (let n = 0; n < N; n++) out[n] += w * us * Math.sqrt(2 * n + 1) * P[n]; } return out; };
  N9.legsRebuild = (c, N, t, s) => { const P = N9.legendre(N, 2 * s / t - 1); let v = 0; for (let n = 0; n < N; n++) v += c[n] * Math.sqrt(2 * n + 1) * P[n]; return v; };
  /* relative mean-square error of the rebuilt past on [0, t], for every N at once */
  N9.legsErrors = (u, c, t) => { const G = 500, N = N9.NMAX, err = new Float64Array(N); let z = 0;
    for (let i = 0; i < G; i++) { const s = t * (i + 0.5) / G, P = N9.legendre(N, 2 * s / t - 1), us = u(s); z += us * us; let v = 0; for (let n = 0; n < N; n++) { v += c[n] * Math.sqrt(2 * n + 1) * P[n]; err[n] += (us - v) * (us - v); } }
    return Array.from(err, (e) => Math.sqrt(e / Math.max(z, 1e-12))); };

  /* ---------- 31. Selective recall: a fixed step against a step that depends on the input ---------- */
  N9.seq31 = (T, marks, seed) => { const r = M.rng(seed), v = M.range(T, () => 2 * r() - 1), pos = new Set([1 + Math.floor(r() * Math.max(1, Math.floor(T / (2 * marks))))]);
    let guard = 0; while (pos.size < marks && guard++ < 1000) pos.add(2 + Math.floor(r() * (T - 3)));
    const mk = M.range(T, (t) => pos.has(t)); let last = 0, first = T; const y = M.range(T, (t) => { if (mk[t]) { last = v[t]; if (first === T) first = t; } return last; });
    return { v, mk, y, first }; };
  N9.steps31 = (S, D, g) => S.mk.map((m) => D * Math.exp(m ? g : -g));
  N9.run31 = (S, dt) => { let h = 0; const out = [], A = [], B = []; for (let t = 0; t < S.v.length; t++) { const a = Math.exp(-dt[t]), b = 1 - a; h = a * h + b * S.v[t]; out.push(h); A.push(a); B.push(b); } return { out, A, B }; };
  N9.err31 = (S, out) => { let e = 0, z = 0; for (let t = S.first; t < out.length; t++) { e += (out[t] - S.y[t]) ** 2; z += S.y[t] * S.y[t]; } return Math.sqrt(e / Math.max(z, 1e-12)); };
  /* the weight of each input in the final state: B_t times the product of the later A_s */
  N9.weights31 = (R) => { const T = R.A.length, w = new Array(T); let pr = 1; for (let t = T - 1; t >= 0; t--) { w[t] = R.B[t] * pr; pr *= R.A[t]; } return w; };

  /* ---------- 32. Attention as a kernel smoother on the circle ---------- */
  N9.f32 = (th) => Math.sin(th) + 0.5 * Math.sin(3 * th);
  N9.keys32 = (n, sigma, seed) => { const r = M.rng(seed), th = M.range(n, (j) => -Math.PI + TAU * (j + 0.5 + 0.6 * (r() - 0.5)) / n), z = M.range(n, () => M.gauss(r)); return { th, v: th.map((t, j) => N9.f32(t) + sigma * z[j]) }; };
  N9.attend = (K, beta, tq) => { let s = 0, w = 0; for (let j = 0; j < K.th.length; j++) { const e = Math.exp(beta * (Math.cos(tq - K.th[j]) - 1)); s += e * K.v[j]; w += e; } return w > 0 ? s / w : 0; };
  N9.err32 = (K, beta) => { const G = 180; let e = 0; for (let i = 0; i < G; i++) { const t = -Math.PI + TAU * (i + 0.5) / G, d = N9.attend(K, beta, t) - N9.f32(t); e += d * d; } return Math.sqrt(e / G); };

  /* ---------- 32. Rank collapse: tokens through attention layers with and without skip connections ---------- */
  N9.D32 = 16;
  const orth = (d, r) => { const Q = []; while (Q.length < d) { const v = M.range(d, () => M.gauss(r)); for (const q of Q) { const p = v.reduce((s, x, i) => s + x * q[i], 0); for (let i = 0; i < d; i++) v[i] -= p * q[i]; } const nv = Math.hypot(...v); if (nv > 1e-8) Q.push(v.map((x) => x / nv)); } return Q; };
  const matmul = (X, W) => X.map((x) => M.range(W[0].length, (j) => { let s = 0; for (let k = 0; k < x.length; k++) s += x[k] * W[k][j]; return s; }));
  N9.diam = (X) => { let m = 0; for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++) { let s = 0; for (let k = 0; k < X[i].length; k++) s += (X[i][k] - X[j][k]) ** 2; if (s > m) m = s; } return Math.sqrt(m); };
  N9.collapse = (n, c, L, seed) => { const d = N9.D32, r = M.rng(seed), X0 = M.range(n, () => M.range(d, () => M.gauss(r)));
    const W = M.range(L, () => ({ Q: M.range(d, () => M.range(d, () => M.gauss(r) / Math.sqrt(d))), K: M.range(d, () => M.range(d, () => M.gauss(r) / Math.sqrt(d))), V: orth(d, r) }));
    const run = (skip) => { let X = X0; const Xs = [X], diam = [N9.diam(X)], bound = [1]; let b = 1;
      for (const w of W) { const Xn = X.map((x) => { const s = Math.sqrt(sumsq(x) / d) || 1; return x.map((v) => v / s); }), Q = matmul(Xn, w.Q), K = matmul(Xn, w.K); let dmin = 1;
        const P = Q.map((q) => { const s = K.map((k) => c * q.reduce((t, v, i) => t + v * k[i], 0) / Math.sqrt(d)), mx = Math.max(...s), e = s.map((v) => Math.exp(v - mx)), z = e.reduce((t, v) => t + v, 0); return e.map((v) => { const p = v / z; if (p < dmin) dmin = p; return p; }); });
        const PX = P.map((p) => M.range(d, (j) => { let s = 0; for (let k = 0; k < n; k++) s += p[k] * X[k][j]; return s; })), PXV = matmul(PX, w.V);
        X = skip ? X.map((x, i) => x.map((v, j) => v + PXV[i][j])) : PXV; b *= Math.max(0, 1 - n * dmin); Xs.push(X); diam.push(N9.diam(X)); bound.push(b); }
      return { Xs, diam, bound }; };
    const mean = M.range(d, (j) => X0.reduce((s, x) => s + x[j], 0) / n), Cv = M.range(d, (i) => M.range(d, (j) => X0.reduce((s, x) => s + (x[i] - mean[i]) * (x[j] - mean[j]), 0) / n)), E = N9.eigh(Cv);
    return { pure: run(false), skip: run(true), dirs: [E.vec(0), E.vec(1)] }; };

  /* ---------- 32. In-context regression: gradient descent in the forward pass against least squares ---------- */
  N9.tasks32 = (d, n, sigma, T, seed) => { const r = M.rng(seed); return M.range(T, () => { const w = M.range(d, () => M.gauss(r)), S = M.range(d, () => new Float64Array(d)), b = new Float64Array(d);
    for (let i = 0; i < n; i++) { const x = M.range(d, () => M.gauss(r)); let y = sigma * M.gauss(r); for (let k = 0; k < d; k++) y += w[k] * x[k]; for (let k = 0; k < d; k++) { b[k] += y * x[k] / n; for (let l = 0; l < d; l++) S[k][l] += x[k] * x[l] / n; } }
    return { w, S, b }; }); };
  /* mean test error E|w_k - w|^2 + sigma^2 after k = 1..kmax steps of gradient descent from 0 with step eta */
  N9.gdErrors = (tasks, eta, kmax, sigma) => { const err = new Float64Array(kmax + 1);
    for (const t of tasks) { const d = t.w.length, w = new Float64Array(d), g = new Float64Array(d);
      err[0] += sumsq(t.w);
      for (let k = 1; k <= kmax; k++) { for (let i = 0; i < d; i++) { let s = -t.b[i]; for (let j = 0; j < d; j++) s += t.S[i][j] * w[j]; g[i] = s; } let e = 0; for (let i = 0; i < d; i++) { w[i] -= eta * g[i]; e += (w[i] - t.w[i]) ** 2; } err[k] += Math.min(e, 1e12); } }
    return Array.from(err, (e) => e / tasks.length + sigma * sigma); };
  N9.lsError = (tasks, sigma) => { let e = 0; for (const t of tasks) { const d = t.w.length, A = t.S.map((r, i) => Array.from(r, (v, j) => v + (i === j ? 1e-6 : 0))), w = M.solve(A, Array.from(t.b)); for (let i = 0; i < d; i++) e += (w[i] - t.w[i]) ** 2; } return e / tasks.length + sigma * sigma; };
  N9.etaOne = (tasks) => { let num = 0, den = 0; for (const t of tasks) for (let i = 0; i < t.w.length; i++) { num += t.b[i] * t.w[i]; den += t.b[i] * t.b[i]; } return den > 0 ? num / den : 1; };

  /* ---------- 33. Graphs ---------- */
  /* adjacency lists with a self-loop at every node, and x -> A_hat x */
  N9.adj = (n, E) => { const nb = M.range(n, (i) => [i]); for (const [u, v] of E) { nb[u].push(v); nb[v].push(u); } const dg = nb.map((l) => l.length); return { n, nb, dg }; };
  N9.prop = (G, x) => M.range(G.n, (v) => { let s = 0; for (const u of G.nb[v]) s += x[u] / Math.sqrt(G.dg[u] * G.dg[v]); return s; });
  N9.bfs = (G, s) => { const D = new Array(G.n).fill(Infinity); D[s] = 0; const q = [s]; while (q.length) { const v = q.shift(); for (const u of G.nb[v]) if (D[u] === Infinity) { D[u] = D[v] + 1; q.push(u); } } return D; };
  /* four families with a source, a far target and one shortcut edge across the middle */
  N9.graph33 = (kind, m) => { const E = [], pos = []; let n, src, dst, cut;
    if (kind === 'barbell') { n = 2 * m; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) { E.push([i, j]); E.push([m + i, m + j]); } E.push([m - 1, m]);
      for (let i = 0; i < m; i++) { const a = Math.PI * (1 - 2 * i / m) * 0.999 + Math.PI / m; pos.push([-0.95 + 0.62 * Math.cos(a), 0.62 * Math.sin(a)]); }
      for (let i = 0; i < m; i++) { const a = -Math.PI * 2 * i / m + Math.PI; pos.push([0.95 + 0.62 * Math.cos(a), -0.62 * Math.sin(a)]); }
      pos[m - 1] = [-0.33, 0]; pos[m] = [0.33, 0]; src = 0; dst = 2 * m - 1; cut = [1, 2 * m - 2]; }
    else if (kind === 'tree') { const dep = m; n = Math.pow(2, dep + 1) - 1; for (let v = 1; v < n; v++) E.push([v, (v - 1) >> 1]);
      for (let v = 0; v < n; v++) { const lv = Math.floor(Math.log2(v + 1)), i = v + 1 - Math.pow(2, lv), w = Math.pow(2, lv); pos.push([-1.6 + 3.2 * (i + 0.5) / w, 1.05 - 2.1 * lv / dep]); }
      src = Math.pow(2, dep) - 1; dst = n - 1; cut = [(src - 1) >> 1, (dst - 1) >> 1]; }
    else if (kind === 'grid') { n = m * m; const id = (i, j) => i * m + j; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { if (i + 1 < m) E.push([id(i, j), id(i + 1, j)]); if (j + 1 < m) E.push([id(i, j), id(i, j + 1)]); pos.push([-1.05 + 2.1 * j / (m - 1), 1.05 - 2.1 * i / (m - 1)]); }
      src = 0; dst = n - 1; cut = [id(0, 1), id(m - 1, m - 2)]; }
    else { n = 4 * m; for (let i = 0; i < n; i++) { E.push([i, (i + 1) % n]); const a = Math.PI / 2 + TAU * i / n; pos.push([1.05 * Math.cos(a), 1.05 * Math.sin(a)]); } src = 0; dst = 2 * m; cut = [1, 2 * m - 1]; }
    return { n, E, pos, src, dst, cut }; };
  N9.influence = (Gr, R, withCut) => { const G = N9.adj(Gr.n, withCut ? Gr.E.concat([Gr.cut]) : Gr.E); let x = M.range(Gr.n, (i) => (i === Gr.src ? 1 : 0)); const rows = [x]; for (let r = 0; r < R; r++) { x = N9.prop(G, x); rows.push(x); } return { rows, D: N9.bfs(G, Gr.src) }; };

  /* ---------- 33. Oversmoothing on a two-community graph ---------- */
  N9.sbm33 = (nPer, pin, pout, mu, seed) => { const r = M.rng(seed), n = 2 * nPer, E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < ((i < nPer) === (j < nPer) ? pin : pout)) E.push([i, j]);
    const y = M.range(n, (i) => (i < nPer ? 1 : -1)), X = M.range(n, (i) => M.range(6, (k) => (k === 0 ? mu * y[i] : 0) + M.gauss(r))); return { n, E, y, X, G: N9.adj(n, E) }; };
  /* the largest modulus of an eigenvalue of A_hat other than the top one */
  N9.secondEig = (S) => { const G = S.G, A = M.range(S.n, (i) => new Array(S.n).fill(0)); for (let v = 0; v < S.n; v++) for (const u of G.nb[v]) A[v][u] += 1 / Math.sqrt(G.dg[u] * G.dg[v]); const E = N9.eigh(A).vals; return Math.max(Math.abs(E[1]), Math.abs(E[E.length - 1])); };
  /* K steps of Z <- (1 - alpha) A_hat Z + alpha X, with columns propagated one at a time */
  N9.propagate = (S, K, alpha) => { const d = S.X[0].length; let cols = M.range(d, (k) => S.X.map((x) => x[k])); const X0 = cols.map((c) => c.slice());
    for (let t = 0; t < K; t++) cols = cols.map((c, k) => { const p = N9.prop(S.G, c); return p.map((v, i) => (1 - alpha) * v + alpha * X0[k][i]); });
    return M.range(S.n, (i) => cols.map((c) => c[i])); };
  N9.dirichlet = (S, Z) => { let e = 0; for (const [u, v] of S.E) for (let k = 0; k < Z[0].length; k++) e += (Z[u][k] / Math.sqrt(S.G.dg[u]) - Z[v][k] / Math.sqrt(S.G.dg[v])) ** 2; return e; };
  /* ridge regression of the labels on [Z, 1] from a few labeled nodes per class; accuracy on the others, over several splits */
  N9.accuracy = (S, Z, perClass, splits) => { const n = S.n, d = Z[0].length + 1, half = n / 2; let hit = 0, tot = 0; const r = M.rng(91), scale = Z.reduce((s, z) => s + sumsq(z), 0) / n;
    for (let sp = 0; sp < splits; sp++) { const lab = new Set(); while (lab.size < perClass) lab.add(Math.floor(r() * half)); while (lab.size < 2 * perClass) lab.add(half + Math.floor(r() * half));
      const A = M.range(d, () => new Array(d).fill(0)), b = new Array(d).fill(0);
      for (const i of lab) { const z = Z[i].concat([1]); for (let k = 0; k < d; k++) { b[k] += z[k] * S.y[i]; for (let l = 0; l < d; l++) A[k][l] += z[k] * z[l]; } }
      for (let k = 0; k < d - 1; k++) A[k][k] += 1e-3 * scale * 2 * perClass; A[d - 1][d - 1] += 1e-9;
      const w = M.solve(A, b); for (let i = 0; i < n; i++) if (!lab.has(i)) { const z = Z[i].concat([1]); let s = 0; for (let k = 0; k < d; k++) s += w[k] * z[k]; hit += (s >= 0 ? 1 : -1) === S.y[i] ? 1 : 0; tot++; } }
    return hit / tot; };

  /* ---------- 34. Operators on periodic functions ---------- */
  N9.N34 = 128;
  /* eigenvalues of the periodic squared-exponential covariance, which is circulant: the DFT of its first row */
  N9.seRow = (n, ell) => M.range(n, (j) => Math.exp(-(Math.sin(Math.PI * j / n) ** 2) / (2 * Math.PI * Math.PI * ell * ell)));   /* about exp(-d^2/(2 ell^2)) at distance d */
  N9.seSpec = (n, ell) => { const row = N9.seRow(n, ell), F = N9.dft(row); return Array.from(F.re, (v) => Math.max(v, 0)); };
  N9.sampleSE = (n, ell, seed) => { const r = M.rng(seed), mu = N9.seSpec(n, ell), z = N9.dft(M.range(n, () => M.gauss(r))); for (let k = 0; k < n; k++) { const s = Math.sqrt(mu[k]); z.re[k] *= s; z.im[k] *= s; } return N9.idftReal(z.re, z.im); };
  N9.heat = (k, T) => Math.exp(-4 * Math.PI * Math.PI * k * k * T);
  N9.HEAT34 = 0.001;
  N9.opMatrix = (kind, n) => { if (kind === 'anti') return M.range(n, (i) => M.range(n, (j) => (j < i ? 1 / n : j === i ? 0.5 / n : 0)));
    if (kind === 'heat') { const g = M.range(n, (j) => { let s = 0; for (let k = -n / 2; k < n / 2; k++) s += N9.heat(k, N9.HEAT34) * Math.cos(TAU * k * j / n); return s / n; }); return M.range(n, (i) => M.range(n, (j) => g[((i - j) % n + n) % n])); }
    return M.range(n, (i) => M.range(n, (j) => (i === j ? 1 : 0))); };
  N9.apply = (G, x) => G.map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
  /* eigen-decomposition of the second moment G C G^T of the outputs, C the input covariance */
  N9.outSpec = (kind, ell) => { const n = N9.N34, row = N9.seRow(n, ell), C = M.range(n, (i) => M.range(n, (j) => row[((i - j) % n + n) % n])), G = N9.opMatrix(kind, n);
    const GC = G.map((g) => M.range(n, (j) => { let s = 0; for (let k = 0; k < n; k++) s += g[k] * C[k][j]; return s; })), S = GC.map((gc) => M.range(n, (j) => { let s = 0; for (let k = 0; k < n; k++) s += gc[k] * G[j][k]; return s; }));
    const E = N9.eigh(S), tot = E.vals.reduce((s, v) => s + Math.max(v, 0), 0); let tail = tot; const rel = E.vals.map((v) => { tail -= Math.max(v, 0); return Math.max(tail, 0) / tot; });
    return { G, E, rel }; };

  /* ---------- 34. Spectral layers and local filters on grids ---------- */
  /* a periodic function: a constant and modes 1..K with amplitudes decaying like k^-p */
  N9.func34 = (K, p, seed) => { const r = M.rng(seed); return { c: 0.5 * M.gauss(r), a: M.range(K, (k) => M.gauss(r) / Math.pow(k + 1, p)), b: M.range(K, (k) => M.gauss(r) / Math.pow(k + 1, p)) }; };
  N9.evalF = (F, x, mult) => { let s = F.c * (mult ? mult(0) : 1); for (let k = 1; k <= F.a.length; k++) { const m = mult ? mult(k) : 1; if (m) s += m * (F.a[k - 1] * Math.cos(TAU * k * x) + F.b[k - 1] * Math.sin(TAU * k * x)); } return s; };
  N9.sampleF = (F, n, mult) => M.range(n, (j) => N9.evalF(F, j / n, mult));
  /* multiply the DFT of grid samples by R(|k|) for |k| <= kmax and zero above */
  N9.spectral = (x, R, kmax) => { const n = x.length, F = N9.dft(x); for (let k = 0; k < n; k++) { const kk = k <= n / 2 ? k : n - k, m = kk <= kmax ? R(kk) : 0; F.re[k] *= m; F.im[k] *= m; } return N9.idftReal(F.re, F.im); };
  N9.stencil = (x, w) => { const n = x.length, h = (w.length - 1) / 2; return M.range(n, (j) => { let s = 0; for (let i = 0; i < w.length; i++) s += w[i] * x[((j + i - h) % n + n) % n]; return s; }); };
  /* least-squares multipliers per mode from training pairs on one grid; complex in general */
  N9.fitModes = (U, V, kmax) => { const n = U[0].length, K = Math.min(kmax, n / 2), FU = U.map(N9.dft), FV = V.map(N9.dft);
    return M.range(K + 1, (k) => { let nr = 0, ni = 0, dn = 1e-12; for (let i = 0; i < U.length; i++) { const ur = FU[i].re[k], ui = FU[i].im[k], vr = FV[i].re[k], vi = FV[i].im[k]; nr += vr * ur + vi * ui; ni += vi * ur - vr * ui; dn += ur * ur + ui * ui; } return { re: nr / dn, im: ni / dn }; }); };
  N9.applyModes = (x, Rh) => { const n = x.length, F = N9.dft(x), K = Rh.length - 1;
    for (let k = 0; k < n; k++) { const kk = k <= n / 2 ? k : n - k; if (kk > K) { F.re[k] = 0; F.im[k] = 0; continue; } const c = Rh[kk], im = k <= n / 2 ? c.im : -c.im, re0 = F.re[k], im0 = F.im[k]; F.re[k] = re0 * c.re - im0 * im; F.im[k] = re0 * im + im0 * c.re; }
    return N9.idftReal(F.re, F.im); };
  /* a symmetric 5-point stencil (w2, w1, w0, w1, w2) fitted by least squares on the training grid */
  N9.fitStencil = (U, V) => { const A = M.range(3, () => [0, 0, 0]), b = [0, 0, 0];
    U.forEach((u, i) => { const n = u.length; for (let j = 0; j < n; j++) { const at = (o) => u[((j + o) % n + n) % n], f = [at(0), at(-1) + at(1), at(-2) + at(2)]; for (let p = 0; p < 3; p++) { b[p] += f[p] * V[i][j]; for (let q = 0; q < 3; q++) A[p][q] += f[p] * f[q]; } } });
    for (let p = 0; p < 3; p++) A[p][p] += 1e-9; const w = M.solve(A, b); return [w[2], w[1], w[0], w[1], w[2]]; };
  N9.relErr = (P, Y) => { let e = 0, z = 0; for (let i = 0; i < P.length; i++) for (let j = 0; j < P[i].length; j++) { e += (P[i][j] - Y[i][j]) ** 2; z += Y[i][j] * Y[i][j]; } return Math.sqrt(e / Math.max(z, 1e-12)); };
})();
