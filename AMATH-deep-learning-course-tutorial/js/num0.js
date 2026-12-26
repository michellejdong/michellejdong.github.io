/* Numerics shared by the Preliminaries' figures (js/demos-p.js) and illustrations (js/ix-0.js). */
(() => {
  'use strict';
  const M = window.MathX;
  const NP = window.NumP = {};

  /* ---------- shared numerics for the preliminaries ---------- */
  /* complementary error function with relative error below 1.2e-7 (Numerical Recipes' erfcc), so tails stay accurate */
  NP.erfc = (x) => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r; };
  NP.Phi = (x) => 0.5 * NP.erfc(-x / Math.SQRT2);           /* standard Gaussian distribution function */
  NP.phi = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  /* binomial probabilities P(S = k), k = 0..n, computed in logs */
  NP.binom = (n, p) => { const lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i));
    const lp = Math.log(Math.max(p, 1e-300)), lq = Math.log(Math.max(1 - p, 1e-300));
    return M.range(n + 1, (k) => Math.exp(lf[n] - lf[k] - lf[n - k] + k * lp + (n - k) * lq)); };
  NP.mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;


  /* Legendre polynomials P_0..P_p at 2x-1, a well-conditioned basis on [0, 1] */
  NP.legendre = (x, p) => { const t = 2 * x - 1, v = [1, t]; for (let k = 1; k < p; k++) v.push(((2 * k + 1) * t * v[k] - k * v[k - 1]) / (k + 1)); return v.slice(0, p + 1); };
  /* ridge fit of a degree-p polynomial: returns its coefficients in the Legendre basis */
  NP.polyfit = (xs, ys, p, lam) => { const F = xs.map((x) => NP.legendre(x, p)), m = p + 1, G = M.range(m, (i) => M.range(m, (j) => F.reduce((t, f) => t + f[i] * f[j], 0) + (i === j ? lam : 0))),
    b = M.range(m, (i) => F.reduce((t, f, k) => t + f[i] * ys[k], 0)); return M.solve(G, b); };
  NP.polyval = (c, x) => { const v = NP.legendre(x, c.length - 1); return c.reduce((t, ci, i) => t + ci * v[i], 0); };

  /* ---------- classical methods on points (x, y, label 0 or 1) ---------- */
  /* two interleaved half-moons with Gaussian noise */
  NP.moons = (n, noise, seed) => { const r = M.rng(seed); return M.range(n, (i) => { const c = i % 2, t = Math.PI * r();
    const x = c ? 1 - Math.cos(t) : Math.cos(t), y = c ? 0.5 - Math.sin(t) : Math.sin(t); return [x + noise * M.gauss(r), y + noise * M.gauss(r), c]; }); };
  NP.moonsBox = [-1.6, 2.6, -1.2, 1.7];
  /* fraction of class 1 among the k nearest training points */
  NP.knn = (D, k) => { const n = D.length, dist = new Float64Array(n), idx = new Int32Array(n);
    return (x, y) => { for (let i = 0; i < n; i++) { dist[i] = (D[i][0] - x) ** 2 + (D[i][1] - y) ** 2; idx[i] = i; }
      const ord = Array.from(idx).sort((a, b) => dist[a] - dist[b]); let c = 0; for (let j = 0; j < k && j < n; j++) c += D[ord[j]][2]; return c / Math.min(k, n); }; };
  /* a classification tree grown greedily by the Gini impurity; mtry coordinates tried per split (1 for a random forest on the plane) */
  NP.tree = (D, depth, mtry, rnd) => {
    const grow = (S, d) => { const n = S.length, p = S.reduce((t, q) => t + q[2], 0) / n;
      if (d === 0 || p === 0 || p === 1 || n < 2) return { p };
      const feats = mtry === 1 ? [rnd() < 0.5 ? 0 : 1] : [0, 1]; let best = null;
      for (const f of feats) { const ord = S.slice().sort((a, b) => a[f] - b[f]), tot = ord.reduce((t, q) => t + q[2], 0); let left = 0;
        for (let i = 1; i < n; i++) { left += ord[i - 1][2]; if (ord[i][f] === ord[i - 1][f]) continue; const nl = i, nr = n - i, pl = left / nl, pr = (tot - left) / nr;
          const g = (nl * 2 * pl * (1 - pl) + nr * 2 * pr * (1 - pr)) / n; if (!best || g < best.g) best = { g, f, s: (ord[i][f] + ord[i - 1][f]) / 2 }; } }
      if (!best || best.g >= 2 * p * (1 - p) - 1e-12) return { p };
      return { f: best.f, s: best.s, l: grow(S.filter((q) => q[best.f] <= best.s), d - 1), r: grow(S.filter((q) => q[best.f] > best.s), d - 1) }; };
    return grow(D, depth); };
  NP.treeP = (t, x, y) => { while (t.f !== undefined) t = (t.f === 0 ? x : y) <= t.s ? t.l : t.r; return t.p; };
  NP.leaves = (t) => (t.f === undefined ? 1 : NP.leaves(t.l) + NP.leaves(t.r));
  NP.forest = (D, B, depth, seed) => { const r = M.rng(seed), n = D.length; return M.range(B, () => NP.tree(M.range(n, () => D[Math.floor(r() * n)]), depth, 1, r)); };
  NP.forestP = (F, x, y) => F.reduce((t, tr) => t + (NP.treeP(tr, x, y) >= 0.5 ? 1 : 0), 0) / F.length;
  /* AdaBoost with decision stumps; labels are mapped to +1 and -1 */
  NP.adaboost = (D, T) => { const n = D.length, w = new Array(n).fill(1 / n), st = [];
    for (let t = 0; t < T; t++) { let best = null;
      for (const f of [0, 1]) { const ord = M.range(n, (i) => i).sort((a, b) => D[a][f] - D[b][f]); let pos = 0, tot = 0; ord.forEach((i) => { if (D[i][2]) tot += w[i]; });
        /* predict +1 above the threshold: error = weight of 1-labels below + 0-labels above */
        let errAbove = 0; ord.forEach((i) => { if (!D[i][2]) errAbove += w[i]; }); let below1 = 0, below0 = 0;
        for (let j = 0; j <= n; j++) { if (j > 0) { const i = ord[j - 1]; if (D[i][2]) below1 += w[i]; else below0 += w[i]; } if (j > 0 && j < n && D[ord[j]][f] === D[ord[j - 1]][f]) continue;
          const s = j === 0 ? D[ord[0]][f] - 1e-6 : j === n ? D[ord[n - 1]][f] + 1e-6 : (D[ord[j]][f] + D[ord[j - 1]][f]) / 2, e = below1 + (errAbove - below0);
          if (!best || e < best.e) best = { e, f, s, sg: 1 }; if (!best || 1 - e < best.e) best = { e: 1 - e, f, s, sg: -1 }; } void pos; void tot; }
      const e = Math.min(1 - 1e-12, Math.max(1e-12, best.e)), a = 0.5 * Math.log((1 - e) / e); let Z = 0;
      for (let i = 0; i < n; i++) { const h = ((D[i][best.f] > best.s ? 1 : -1) * best.sg), y = D[i][2] ? 1 : -1; w[i] *= Math.exp(-a * y * h); Z += w[i]; }
      for (let i = 0; i < n; i++) w[i] /= Z; st.push({ f: best.f, s: best.s, sg: best.sg, a, e }); }
    return st; };
  NP.boostF = (st, x, y, T) => { let F = 0; for (let t = 0; t < Math.min(T, st.length); t++) { const q = st[t]; F += q.a * ((q.f === 0 ? x : y) > q.s ? 1 : -1) * q.sg; } return F; };
  NP.err = (pred, D) => D.filter((q) => (pred(q[0], q[1]) >= 0.5 ? 1 : 0) !== q[2]).length / D.length;

  /* ---------- clustering in the plane: k-means (Lloyd) and EM with full covariances ---------- */
  /* n points around the given centers; group sizes in proportion to the weights w, or equal (by i mod k) without them */
  NP.blobs = (n, centers, spread, seed, w) => { const r = M.rng(seed), cw = []; let acc = 0; (w || []).forEach((v) => { acc += v; cw.push(acc); });
    return M.range(n, (i) => { const c = w ? Math.max(0, cw.findIndex((v) => (i + 0.5) / n <= v + 1e-12)) : i % centers.length; return [centers[c][0] + spread[c][0] * M.gauss(r), centers[c][1] + spread[c][1] * M.gauss(r), c]; }); };
  NP.initRand = (X, k, seed) => { const r = M.rng(seed); return M.range(k, () => { const x = X[Math.floor(r() * X.length)]; return [x[0], x[1]]; }); };
  /* the history of Lloyd's algorithm: { mu, lab, W } after 0, 1, ..., T steps (step 0 = the initial centers with their assignment) */
  NP.lloyd = (X, init, T) => { let mu = init.map((m) => m.slice()); const out = [];
    for (let t = 0; t <= T; t++) { let W = 0; const lab = X.map((x) => { let b = 0, bd = Infinity; mu.forEach((m, j) => { const d = (x[0] - m[0]) ** 2 + (x[1] - m[1]) ** 2; if (d < bd) { bd = d; b = j; } }); W += bd; return b; });
      out.push({ mu: mu.map((m) => m.slice()), lab, W });
      mu = mu.map((m, j) => { let a = 0, b = 0, c = 0; X.forEach((x, i) => { if (lab[i] === j) { a += x[0]; b += x[1]; c++; } }); return c ? [a / c, b / c] : m; }); }
    return out; };
  /* EM for a mixture of k Gaussians in the plane: history of { mu, S, pi, lab, ll } with ll the average log-likelihood */
  NP.em2 = (X, init, T) => { const k = init.length, n = X.length; let mu = init.map((m) => m.slice()), S = M.range(k, () => [1, 0, 1]), pi = new Array(k).fill(1 / k); const out = [];
    const dens = (x, m, s) => { const det = s[0] * s[2] - s[1] * s[1], a = x[0] - m[0], b = x[1] - m[1]; return Math.exp(-(s[2] * a * a - 2 * s[1] * a * b + s[0] * b * b) / (2 * det)) / (2 * Math.PI * Math.sqrt(det)); };
    for (let t = 0; t <= T; t++) { let ll = 0; const R = X.map((x) => { const q = mu.map((m, j) => pi[j] * dens(x, m, S[j])), z = q.reduce((a, b) => a + b, 0) || 1e-300; ll += Math.log(z); return q.map((v) => v / z); });
      out.push({ mu: mu.map((m) => m.slice()), S: S.map((v) => v.slice()), pi: pi.slice(), lab: R.map((r) => r.indexOf(Math.max(...r))), ll: ll / n }); if (t === T) break;
      for (let j = 0; j < k; j++) { const N = R.reduce((a, r) => a + r[j], 0) + 1e-12; pi[j] = N / n; const m0 = R.reduce((a, r, i) => a + r[j] * X[i][0], 0) / N, m1 = R.reduce((a, r, i) => a + r[j] * X[i][1], 0) / N; mu[j] = [m0, m1];
        let a00 = 0, a01 = 0, a11 = 0; R.forEach((r, i) => { const a = X[i][0] - m0, b = X[i][1] - m1; a00 += r[j] * a * a; a01 += r[j] * a * b; a11 += r[j] * b * b; }); S[j] = [a00 / N + 1e-3, a01 / N, a11 / N + 1e-3]; } }
    return out; };
  /* the points of the ellipse at Mahalanobis radius 2 of a covariance [s00, s01, s11] */
  NP.ellipse = (m, s) => { const tr = s[0] + s[2], det = s[0] * s[2] - s[1] * s[1], l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det)), th = 0.5 * Math.atan2(2 * s[1], s[0] - s[2]);
    return M.range(61, (i) => { const a = 2 * Math.PI * i / 60, u = 2 * Math.sqrt(l1) * Math.cos(a), v = 2 * Math.sqrt(Math.max(0, l2)) * Math.sin(a); return [m[0] + u * Math.cos(th) - v * Math.sin(th), m[1] + u * Math.sin(th) + v * Math.cos(th)]; }); };
  /* agreement with the true groups (purity): each cluster is labeled by its most common true group */
  NP.purity = (lab, X, k) => { let ok = 0; for (let j = 0; j < k; j++) { const cnt = {}; X.forEach((x, i) => { if (lab[i] === j) cnt[x[2]] = (cnt[x[2]] || 0) + 1; }); ok += Math.max(0, ...Object.values(cnt)); } return ok / X.length; };
  /* k-means++ seeding: each new center is a data point drawn with probability proportional to its squared distance to the centers so far */
  NP.initPP = (X, k, seed) => { const r = M.rng(seed), C = [X[Math.floor(r() * X.length)]];
    while (C.length < k) { const d = X.map((x) => Math.min(...C.map((c) => (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2))), S = d.reduce((a, b) => a + b, 0); let u = r() * S, i = 0; while (i < X.length - 1 && u > d[i]) { u -= d[i]; i++; } C.push(X[i]); }
    return C.map((c) => [c[0], c[1]]); };
  /* Lloyd's algorithm until the assignment stops changing: { mu, lab, W, it } */
  NP.kmeansFit = (X, init, maxIt) => { let mu = init.map((m) => m.slice()), lab = null, W = 0, it = 0;
    for (; it <= maxIt; it++) { W = 0; const nl = X.map((x) => { let b = 0, bd = Infinity; mu.forEach((m, j) => { const d = (x[0] - m[0]) ** 2 + (x[1] - m[1]) ** 2; if (d < bd) { bd = d; b = j; } }); W += bd; return b; });
      if (lab && nl.every((v, i) => v === lab[i])) break; lab = nl;
      mu = mu.map((m, j) => { let a = 0, b = 0, c = 0; X.forEach((x, i) => { if (lab[i] === j) { a += x[0]; b += x[1]; c++; } }); return c ? [a / c, b / c] : m; }); }
    return { mu, lab, W, it: Math.min(it, maxIt) }; };
  /* EM for a Gaussian mixture with full covariances until the average log-likelihood rises by less than 1e-7: { mu, S, pi, lab, ll, it } */
  NP.emFit = (X, init, maxIt) => { const k = init.length, n = X.length; let mu = init.map((m) => m.slice()), S = M.range(k, () => [1, 0, 1]), pi = new Array(k).fill(1 / k), prev = -Infinity, it = 0, R = null, ll = 0;
    const dens = (x, m, s) => { const det = s[0] * s[2] - s[1] * s[1], a = x[0] - m[0], b = x[1] - m[1]; return Math.exp(-(s[2] * a * a - 2 * s[1] * a * b + s[0] * b * b) / (2 * det)) / (2 * Math.PI * Math.sqrt(det)); };
    for (;; it++) { ll = 0; R = X.map((x) => { const q = mu.map((m, j) => pi[j] * dens(x, m, S[j])), z = q.reduce((a, b) => a + b, 0) || 1e-300; ll += Math.log(z); return q.map((v) => v / z); }); ll /= n;
      if (it >= maxIt || ll - prev < 1e-7) break; prev = ll;
      for (let j = 0; j < k; j++) { const N = R.reduce((a, r) => a + r[j], 0) + 1e-12; pi[j] = N / n; const m0 = R.reduce((a, r, i) => a + r[j] * X[i][0], 0) / N, m1 = R.reduce((a, r, i) => a + r[j] * X[i][1], 0) / N; mu[j] = [m0, m1];
        let a00 = 0, a01 = 0, a11 = 0; R.forEach((r, i) => { const a = X[i][0] - m0, b = X[i][1] - m1; a00 += r[j] * a * a; a01 += r[j] * a * b; a11 += r[j] * b * b; }); S[j] = [a00 / N + 1e-3, a01 / N, a11 / N + 1e-3]; } }
    return { mu, S, pi, lab: R.map((r) => r.indexOf(Math.max(...r))), ll, it }; };
})();
