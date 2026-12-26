/* Clips for the Preliminaries and Parts I to IV (units P1 to P5 and 1 to 14). See js/clips.js. */
(() => {
  'use strict';
  const CL = window.CL, T = String.raw, TAU = 2 * Math.PI;
  const lg = (z) => window.IX.lgamma(z);
  /* least squares by the normal equations, solved by Gaussian elimination with partial pivoting */
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) { if (r === c || !M[c][c]) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / (r[i] || 1e-12)); };
  const polyfit = (xs, ys, deg, lam) => { const d = deg + 1, A = Array.from({ length: d }, () => Array(d).fill(0)), b = Array(d).fill(0);
    xs.forEach((x, i) => { const p = []; for (let k = 0; k < d; k++) p.push(Math.pow(x, k)); for (let r = 0; r < d; r++) { b[r] += p[r] * ys[i]; for (let c = 0; c < d; c++) A[r][c] += p[r] * p[c]; } });
    for (let r = 0; r < d; r++) A[r][r] += lam || 1e-10; return solve(A, b); };
  const peval = (w, x) => w.reduce((a, c, k) => a + c * Math.pow(x, k), 0);

  /* ---------- P1 ---------- */
  CL.add('p-clt', { title: 'Averages become Gaussian', dur: 14, poster: 13.5,
    cues: [[0, T`One draw from a skewed distribution: an exponential with mean 1 and standard deviation 1.`],
      [3, T`The average of two draws, then of four: its distribution narrows and loses its skew.`],
      [9, T`With sixteen draws it is close to the Gaussian with the same mean and standard deviation $\sigma/\sqrt n$ (dashed): the central limit theorem.`]],
    frame(P, t, S) {
      const dens = (n, x) => (x <= 0 ? 0 : Math.exp(n * Math.log(n) + (n - 1) * Math.log(x) - n * x - lg(n))), ns = [1, 2, 4, 16], seg = t < 3 ? 0 : t < 6 ? 1 : t < 9 ? 2 : 3;
      const from = ns[Math.max(0, seg - 1)], to = ns[seg], u = seg === 0 ? 1 : S.e(S.u(t, [0, 3, 6, 9][seg], [0, 3, 6, 9][seg] + 1.2));
      const { X, Y } = P.axes(60, 40, 500, 240, { xr: [0, 3], yr: [0, 1.75], xl: 'value of the average', yl: 'density' });
      [0, 1, 2].forEach((v) => { P.line(X(v), 276, X(v), 284, 'ink3 w1.5'); P.text(X(v), 302, String(v), 'ink3 14 mid'); });
      const pts = []; for (let i = 0; i <= 200; i++) { const x = 3 * i / 200; pts.push([X(x), Y(Math.min(1.72, S.lerp(dens(from, x), dens(to, x), u)))]); }
      P.shape([[X(0), Y(0)]].concat(pts, [[X(3), Y(0)]]), 'Fsoft'); P.poly(pts, 's1 w3');
      if (t > 9) { const n = 16, sd = 1 / Math.sqrt(n); P.fn((x) => Math.exp(-((x - 1) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(TAU)), 0, 3, X, Y, 'ink w2 dash', 160); }
      const n = u > 0.5 ? to : from; P.text(540, 70, 'n = ' + n, 'ink 22 end b'); P.text(540, 100, 'spread σ/√n = ' + (1 / Math.sqrt(n)).toFixed(2), 'ink2 16 end');
    } });

  /* ---------- P2 ---------- */
  CL.add('p-mle', { title: 'Maximum likelihood with Gaussian noise is least squares', dur: 14, poster: 13.5,
    cues: [[0, T`A model says $y=a+bx$ plus Gaussian noise. Each bell shows the density it gives to $y$ at one $x$; the dot is the observed $y$.`],
      [3.4, T`The likelihood multiplies the heights of the dots on their bells. A dot far from the line sits low on its bell and costs a lot.`],
      [7.4, T`Moving the line to raise the log-likelihood $-\frac1{2\sigma^2}\sum_ir_i^2+\text{const}$ is the same as lowering the sum of squared residuals: least squares.`]],
    init() { const xs = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85], ys = [0.32, 0.36, 0.58, 0.55, 0.78, 0.83], n = xs.length;
      const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n, b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
      return { xs, ys, fit: [my - b * mx, b], start: [0.75, -0.35] }; },
    frame(P, t, S, st) {
      const u = S.e(S.u(t, 4.6, 11)), a = S.lerp(st.start[0], st.fit[0], u), b = S.lerp(st.start[1], st.fit[1], u), sig = 0.08;
      const X = (x) => 50 + x * 440, Y = (y) => 280 - y * 250; P.line(44, 280, 500, 280, 'rule w1');
      P.line(X(0), Y(a), X(1), Y(a + b), 's2 w3');
      let ssr = 0;
      st.xs.forEach((x, i) => { const yh = a + b * x, r = st.ys[i] - yh; ssr += r * r; const bell = [], hgt = (y) => 34 * Math.exp(-((y - yh) ** 2) / (2 * sig * sig));
        for (let k = -40; k <= 40; k++) { const y = yh + k * 3 * sig / 40; bell.push([X(x) + hgt(y), Y(y)]); } P.poly(bell, 's1 w2 o80'); P.line(X(x), Y(yh - 3 * sig), X(x), Y(yh + 3 * sig), 'ink3 w1 o60');
        P.line(X(x), Y(st.ys[i]), X(x) + hgt(st.ys[i]), Y(st.ys[i]), 'acc w3'); P.circle(X(x), Y(st.ys[i]), 6, 'Fink'); });
      const ll = -ssr / (2 * sig * sig);
      P.text(50, 310, 'sum of squares ' + ssr.toFixed(3), 'ink 17 b'); P.text(590, 310, 'log-likelihood ' + (ll >= 0 ? '' : '−') + Math.abs(ll).toFixed(1) + ' + const', 'ink 17 end b');
    } });

  /* ---------- P3 ---------- */
  CL.add('p-fit', { title: 'A richer model fits the sample better, not the truth', dur: 15, poster: 14.6,
    cues: [[0, T`Ten noisy points from a smooth curve (dashed). Fit polynomials of degree 1, 3 and 9 by least squares.`],
      [3.6, T`A line underfits: high error on the training points and on new data.`],
      [7.2, T`Degree 3 follows the curve: both errors are low.`],
      [10.8, T`Degree 9 passes through every point, noise included: zero training error, large test error.`]],
    init(S) { const r = S.rng(4), f = (x) => Math.sin(2.6 * x), xs = Array.from({ length: 10 }, (_, i) => -1 + 2 * (i + 0.5) / 10 + 0.04 * (r() - 0.5)), ys = xs.map((x) => f(x) + 0.28 * S.gauss(r));
      const degs = [1, 3, 9], fits = degs.map((d) => polyfit(xs, ys, d, d === 9 ? 1e-12 : 1e-9));
      const err = (w) => ({ tr: xs.reduce((a, x, i) => a + (peval(w, x) - ys[i]) ** 2, 0) / 10, te: Array.from({ length: 200 }, (_, i) => -0.95 + 1.9 * i / 199).reduce((a, x) => a + (peval(w, x) - f(x)) ** 2, 0) / 200 + 0.28 * 0.28 });
      return { f, xs, ys, degs, fits, errs: fits.map(err) }; },
    frame(P, t, S, st) {
      const X = (x) => 165 + x * 140, Y = (y) => 160 - y * 82, k = t < 3.6 ? -1 : t < 7.2 ? 0 : t < 10.8 ? 1 : 2;
      P.rect(20, 26, 290, 270, 'Fpaper rule w1', 10); P.fn(st.f, -1, 1, X, Y, 'ink3 w2 dash');
      if (k >= 0) P.fn((x) => Math.max(-1.6, Math.min(1.6, peval(st.fits[k], x))), -1.0, 1.0, X, Y, 's2 w3', 240);
      st.xs.forEach((x, i) => P.circle(X(x), Y(st.ys[i]), 5.5, 'Fs1'));
      if (k >= 0) P.text(165, 288, 'degree ' + st.degs[k], 'ink 17 mid b');
      const bx = 360, bw = 220, base = 270, sc = 200; P.line(bx - 4, base, bx + bw, base, 'rule w1'); P.text(470, 46, 'mean squared error', 'ink2 15 mid');
      st.degs.forEach((d, i) => { if (i > k) return; const e = st.errs[i], x0 = bx + 12 + i * 72; P.rect(x0, base - Math.min(200, e.tr * sc), 24, Math.min(200, e.tr * sc), 'Fs1', 3); P.rect(x0 + 28, base - Math.min(200, e.te * sc), 24, Math.min(200, e.te * sc), 'Fs2', 3);
        P.text(x0 + 26, base + 20, 'deg ' + d, 'ink2 14 mid'); });
      P.rect(380, 64, 12, 12, 'Fs1', 2); P.text(398, 75, 'training', 'ink 14'); P.rect(478, 64, 12, 12, 'Fs2', 2); P.text(496, 75, 'test', 'ink 14');
    } });

  CL.add('p-cv', { title: 'Five-fold cross-validation', dur: 14, poster: 13.6,
    cues: [[0, T`Split the sample into five folds.`],
      [1.6, T`Train on four folds and measure the error on the fifth, which the model has not seen.`],
      [4.2, T`Rotate: every fold serves once as the validation fold.`],
      [11, T`The average of the five validation errors estimates the test error. Repeat for each candidate setting and keep the best.`]],
    frame(P, t, S) {
      const errs = [0.21, 0.26, 0.19, 0.24, 0.22], k = Math.min(4, Math.floor(Math.max(0, t - 1.6) / 1.9)), done = t >= 1.6 ? Math.min(5, Math.floor((t - 1.6) / 1.9) + (t >= 1.6 ? 1 : 0)) : 0;
      for (let f = 0; f < 5; f++) for (let j = 0; j < 4; j++) { const x = 40 + (f * 4 + j) * 26, val = t >= 1.6 && f === k && t < 11; P.rect(x, 70, 22, 46, val ? 'Facc' : t >= 1.6 && t < 11 ? 'Fsoft' : 'Fwash', 5); }
      for (let f = 0; f < 5; f++) { P.text(40 + f * 104 + 50, 58, 'fold ' + (f + 1), 'ink2 14 mid'); }
      if (t >= 1.6 && t < 11) { P.text(40 + k * 104 + 50, 140, 'validation', 'ink 15 mid b'); P.text(300, 172, 'round ' + (k + 1) + ': train on the other four folds', 'ink2 16 mid'); }
      const base = 300, sc = 400; P.line(80, base, 540, base, 'rule w1');
      for (let i = 0; i < Math.min(done, 5); i++) { const hh = errs[i] * sc; P.rect(110 + i * 70, base - hh, 40, hh, 'Fs1', 4); P.text(130 + i * 70, base + 18, errs[i].toFixed(2), 'ink 14 mid'); }
      if (t >= 11) { const m = errs.reduce((a, b) => a + b) / 5, y = base - m * sc; P.line(96, y, 470, y, 'acc w3 dash'); P.label(478, y + 5, 'average ' + m.toFixed(3), 'ink 16 b'); }
    } });

  /* ---------- P4 ---------- */
  CL.add('p-forest', { title: 'Averaging trees grown on bootstrap samples', dur: 14, poster: 13.5,
    cues: [[0, T`A noisy sample from a smooth curve (dashed), and one regression tree of depth 3 grown on a bootstrap resample: a jumpy step function.`],
      [3.4, T`Each new resample grows a different tree. Their average (thick) is smoother than any one of them.`],
      [9.4, T`With many trees the variance of the average falls, down to the part that comes from the trees' correlation.`]],
    init(S) { const r = S.rng(9), f = (x) => Math.sin(TAU * x) * 0.8 + 0.3 * x, n = 40, xs = Array.from({ length: n }, (_, i) => (i + r()) / n), ys = xs.map((x) => f(x) + 0.3 * S.gauss(r));
      const grow = (idx, depth) => { const vals = idx.map((i) => ys[i]), mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length); if (depth === 0 || idx.length < 4) return { leaf: mean };
        const srt = idx.slice().sort((a, b) => xs[a] - xs[b]); let best = null;
        for (let s = 2; s < srt.length - 1; s++) { const L = srt.slice(0, s), R = srt.slice(s), sse = (I) => { const m = I.reduce((a, i) => a + ys[i], 0) / I.length; return I.reduce((a, i) => a + (ys[i] - m) ** 2, 0); }, c = sse(L) + sse(R); if (!best || c < best[0]) best = [c, (xs[srt[s - 1]] + xs[srt[s]]) / 2, L, R]; }
        return { cut: best[1], l: grow(best[2], depth - 1), r: grow(best[3], depth - 1) }; };
      const ev = (tr, x) => (tr.leaf != null ? tr.leaf : ev(x < tr.cut ? tr.l : tr.r, x));
      const trees = Array.from({ length: 16 }, () => grow(Array.from({ length: n }, () => Math.floor(r() * n)), 3)).map((tr) => (x) => ev(tr, x));
      return { f, xs, ys, trees }; },
    frame(P, t, S, st) {
      const X = (x) => 50 + x * 500, Y = (y) => 160 - y * 92, m = t < 3.4 ? 1 : Math.min(16, Math.pow(2, Math.floor((t - 3.4) / 1.5) + 1));
      P.line(44, 160, 556, 160, 'rule w1'); st.xs.forEach((x, i) => P.circle(X(x), Y(st.ys[i]), 4, 'Fink3 o70')); P.fn(st.f, 0, 1, X, Y, 'ink3 w2 dash');
      for (let k = 0; k < m; k++) P.fn(st.trees[k], 0, 1, X, Y, 's1 w1.5 o' + (m === 1 ? 90 : 35), 300);
      const avg = (x) => { let a = 0; for (let k = 0; k < m; k++) a += st.trees[k](x); return a / m; }; if (m > 1) P.fn(avg, 0, 1, X, Y, 's2 w3.5', 300);
      let e = 0; for (let i = 0; i < 200; i++) { const x = (i + 0.5) / 200; e += (avg(x) - st.f(x)) ** 2; } P.text(300, 304, m + (m === 1 ? ' tree' : ' trees') + ', mean squared error of the average ' + (e / 200).toFixed(3), 'ink 16 mid b');
    } });

  /* ---------- P5 ---------- */
  CL.add('p-kmeans', { title: "Lloyd's algorithm for k-means", dur: 15, poster: 14.6,
    cues: [[0, T`Points from three groups, and three starting centers placed badly.`],
      [2, T`Assign: each point joins its nearest center.`],
      [4, T`Update: each center moves to the mean of its points. Neither step can increase the within-cluster sum of squares $W$.`],
      [9, T`Repeat until nothing changes. The result is a local minimum; another start can end elsewhere, so k-means is often run from several starts.`]],
    init(S) { const r = S.rng(21), C = [[-1.2, 0.8], [1.2, 0.9], [0.1, -1.1]], pts = []; C.forEach((c) => { for (let i = 0; i < 22; i++) pts.push([c[0] + 0.42 * S.gauss(r), c[1] + 0.42 * S.gauss(r)]); });
      let cen = [[-1.6, -1.2], [-1.1, -0.6], [1.8, -1.4]]; const hist = [cen.map((c) => c.slice())], asg = [];
      for (let it = 0; it < 5; it++) { const a = pts.map((p) => { let b = 0, bd = 1e9; cen.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; }); asg.push(a);
        cen = cen.map((c, j) => { const m = pts.filter((_, i) => a[i] === j); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : c; }); hist.push(cen.map((c) => c.slice())); }
      const W = (it) => pts.reduce((s, p, i) => { const c = hist[it + 1][asg[it][i]]; return s + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; }, 0);
      return { pts, hist, asg, W: [0, 1, 2, 3, 4].map(W) }; },
    frame(P, t, S, st) {
      const X = (x) => 220 + x * 82, Y = (y) => 160 - y * 62, it = Math.min(4, Math.max(0, Math.floor((t - 2) / 2.4))), ph = t < 2 ? -1 : ((t - 2) % 2.4) / 2.4;
      const cols = ['Fs1', 'Fs2', 'Fs3'], cen = t < 2 ? st.hist[0] : st.hist[it].map((c, j) => S.mixp(c, st.hist[it + 1][j], S.e(S.u(ph, 0.45, 0.9)))), a = t < 2 ? null : st.asg[it];
      st.pts.forEach((p, i) => P.circle(X(p[0]), Y(p[1]), 4.5, a ? cols[a[i]] + ' o80' : 'Fink3 o70'));
      cen.forEach((c, j) => { P.circle(X(c[0]), Y(c[1]), 11, cols[j] + ' ink w2.5'); P.circle(X(c[0]), Y(c[1]), 3.2, 'Fpaper'); });
      if (t >= 2) { P.text(470, 60, 'iteration ' + (it + 1), 'ink 18 b'); P.text(470, 90, ph < 0.45 ? 'assign' : 'update', 'acc 17 b'); P.text(470, 130, 'W = ' + st.W[it].toFixed(1), 'ink 18'); }
    } });

  CL.add('p-ae', { title: 'A linear autoencoder finds the principal direction', dur: 14, poster: 13.5,
    cues: [[0, T`Points in the plane, spread mostly along one direction. A linear autoencoder encodes each point by one number $z=u\cdot x$ and decodes it as $zu$.`],
      [3.6, T`The lines join each point to its reconstruction. Training rotates $u$ to make them as short as possible on average.`],
      [9.4, T`The best $u$ is the first principal component (dashed): a linear autoencoder learns the principal subspace, and no more.`]],
    init(S) { const r = S.rng(13), th = 0.55, pts = Array.from({ length: 34 }, () => { const a = 1.6 * S.gauss(r), b = 0.4 * S.gauss(r); return [a * Math.cos(th) - b * Math.sin(th), a * Math.sin(th) + b * Math.cos(th)]; });
      let sxx = 0, sxy = 0, syy = 0; pts.forEach(([x, y]) => { sxx += x * x; sxy += x * y; syy += y * y; }); const pc = 0.5 * Math.atan2(2 * sxy, sxx - syy); return { pts, pc, start: pc + 1.25 }; },
    frame(P, t, S, st) {
      const ang = S.lerp(st.start, st.pc, S.e(S.u(t, 3.8, 9.2))), u = [Math.cos(ang), Math.sin(ang)], X = (x) => 230 + x * 52, Y = (y) => 160 - y * 52;
      let err = 0; st.pts.forEach((p) => { const z = p[0] * u[0] + p[1] * u[1], q = [z * u[0], z * u[1]]; err += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (t > 3.4) P.line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), 'acc w1.5 o70'); });
      P.line(X(-4 * u[0]), Y(-4 * u[1]), X(4 * u[0]), Y(4 * u[1]), 's2 w3'); if (t > 9.4) P.line(X(-4.3 * Math.cos(st.pc)), Y(-4.3 * Math.sin(st.pc)), X(4.3 * Math.cos(st.pc)), Y(4.3 * Math.sin(st.pc)), 'ink w2 dash');
      st.pts.forEach((p) => P.circle(X(p[0]), Y(p[1]), 4.5, 'Fs1'));
      P.text(590, 60, 'reconstruction error', 'ink2 15 end'); P.text(590, 88, (err / st.pts.length).toFixed(3), 'ink 20 end b');
    } });

  /* ---------- Unit 1 ---------- */
  CL.add('u1-errors', { title: 'Excess risk in three pieces', dur: 14, poster: 13.6,
    cues: [[0, T`Inside the set of all predictors: $f^\star$, the best possible, and the class $\mathcal F$ we train in.`],
      [2.6, T`Approximation error: the gap from $f^\star$ to the best predictor in the class. Part II studies it.`],
      [5.6, T`Generalization error: the gap from the best in the class to the minimizer of the training error, caused by having only a sample. Part IV.`],
      [8.6, T`Optimization error: the gap from that minimizer to what training actually returns. Part III. The excess risk is at most the sum of the three.`]],
    frame(P, t, S) {
      P.path('M60 60 Q300 10 560 70 Q600 170 540 280 Q300 320 70 270 Q20 160 60 60 Z', 'Fwash rule w1.5'); P.text(560, 300, 'all predictors', 'ink2 15 end');
      P.circle(360, 168, 112, 'Fsoft acc w2'); P.text(452, 82, 'class ℱ', 'ink 17 b');
      const pt = { star: [120, 120], best: [260, 150], erm: [400, 246], got: [446, 186] };
      const show = (k, a, lbl, col, dy) => { if (a <= 0) return; P.g({ opacity: a }, () => { P.circle(pt[k][0], pt[k][1], 7, 'F' + col); P.label(pt[k][0], pt[k][1] + (dy || -14), lbl, col + ' 16 mid b'); }); };
      const seg = (a, b, aa, lbl, col, dy) => { if (aa <= 0) return; P.g({ opacity: aa }, () => { P.arrow(pt[a][0], pt[a][1], S.lerp(pt[a][0], pt[b][0], Math.min(1, aa * 1.2)), S.lerp(pt[a][1], pt[b][1], Math.min(1, aa * 1.2)), col + ' w3', 10);
        P.label((pt[a][0] + pt[b][0]) / 2, (pt[a][1] + pt[b][1]) / 2 + dy, lbl, col + ' 15 mid'); }); };
      show('star', S.u(t, 0.2, 0.8), 'f*', 'ink'); show('best', S.u(t, 1.2, 1.8), 'best in ℱ', 'ink');
      seg('star', 'best', S.u(t, 2.6, 3.6), 'approximation', 's1', 24); show('erm', S.u(t, 5.4, 6), 'ERM', 'ink', 28); seg('best', 'erm', S.u(t, 5.6, 6.6), 'generalization', 's2', 28);
      show('got', S.u(t, 8.4, 9), 'trained', 'ink'); seg('erm', 'got', S.u(t, 8.6, 9.6), 'optimization', 's3', 22);
    } });

  /* ---------- Unit 2 ---------- */
  CL.add('u2-backprop', { title: 'Backpropagation: one pass forward, one pass back', dur: 15, poster: 14.6,
    cues: [[0, T`A small ReLU network with inputs $x=(1,-1)$. The forward pass computes every unit's value, layer by layer.`],
      [5, T`The loss compares the output with the target $y=1$.`],
      [6.4, T`The backward pass sends $\delta=\partial\text{loss}/\partial(\text{value})$ from the output back through each layer: one multiplication by a weight per edge, and zero through a ReLU that was off.`],
      [12.2, T`Each weight's gradient is the $\delta$ at its head times the value at its tail. One forward and one backward pass give all of them.`]],
    init() { const x = [1, -1], W1 = [[0.8, -0.4], [-0.6, 0.9], [0.5, 0.7]], b1 = [0.1, 0.2, 0.5], W2 = [0.9, -0.7, 1.1], b2 = 0.05;
      const pre = W1.map((w, j) => w[0] * x[0] + w[1] * x[1] + b1[j]), h = pre.map((v) => Math.max(0, v)), out = W2.reduce((a, w, j) => a + w * h[j], b2), y = 1, loss = 0.5 * (out - y) ** 2;
      const dout = out - y, dh = W2.map((w, j) => (pre[j] > 0 ? w * dout : 0)); return { x, W1, W2, pre, h, out, loss, dout, dh }; },
    frame(P, t, S, st) {
      const L0 = [[90, 104], [90, 208]], L1 = [[270, 62], [270, 155], [270, 248]], L2 = [[450, 155]];
      L0.forEach((a) => L1.forEach((b, j) => P.line(a[0] + 22, a[1], b[0] - 22, b[1], 'ink3 w1.5'))); L1.forEach((a) => P.line(a[0] + 22, a[1], L2[0][0] - 22, L2[0][1], 'ink3 w1.5'));
      const fw = (k) => S.u(t, 0.6 + k * 1.3, 1.4 + k * 1.3), bw = (k) => S.u(t, 6.6 + k * 1.6, 7.6 + k * 1.6);
      L0.forEach((p, i) => { P.circle(p[0], p[1], 22, 'Fpaper ink3 w2'); P.text(p[0], p[1] + 6, String(st.x[i]), 'ink 16 mid b'); });
      L1.forEach((p, j) => { const on = st.pre[j] > 0; P.circle(p[0], p[1], 22, (fw(1) > 0.5 ? (on ? 'Fsoft' : 'Fwash') : 'Fpaper') + ' ink3 w2'); if (fw(1) > 0) P.text(p[0], p[1] + 6, st.h[j].toFixed(2), 'ink 15 mid b o' + Math.round(fw(1) * 100));
        if (bw(0) > 0) P.label(p[0], p[1] + 44, 'δ = ' + st.dh[j].toFixed(2), 's2 15 mid b o' + Math.round(bw(0) * 100)); if (fw(1) > 0.5 && !on) P.text(p[0], p[1] - 30, 'off', 'ink3 13 mid'); });
      P.circle(L2[0][0], L2[0][1], 24, (fw(2) > 0.5 ? 'Fsoft' : 'Fpaper') + ' ink3 w2'); if (fw(2) > 0) P.text(L2[0][0], L2[0][1] + 6, st.out.toFixed(2), 'ink 15 mid b o' + Math.round(fw(2) * 100));
      if (t > 5) { P.text(540, 130, 'target 1', 'ink2 15 mid'); P.text(540, 160, 'loss ' + st.loss.toFixed(3), 'ink 16 mid b'); }
      if (t > 6.4) P.label(L2[0][0], L2[0][1] + 48, 'δ = ' + st.dout.toFixed(2), 's2 15 mid b');
      if (t > 6.4 && t < 12.2) { const k = Math.min(1, Math.floor((t - 6.4) / 1.6)); P.text(300, 316, k === 0 ? 'backward through the output weights' : 'backward through the first layer', 'acc 15 mid b'); }
      if (t > 12.2) P.text(300, 316, 'gradient of a weight = δ at its head × value at its tail', 'ink 15 mid b');
      if (t < 5) P.text(300, 316, 'forward', 'acc 15 mid b');
    } });

  /* ---------- Unit 3 ---------- */
  CL.add('u3-size', { title: 'Density says nothing about size', dur: 14, poster: 13.6,
    cues: [[0, T`Two continuous targets on $[0,1]$: a gentle one and one with a steep step. Approximate each by $N$ ReLU units (the interpolant on $N$ pieces).`],
      [3, T`Doubling $N$ again and again: the gentle target is matched to 0.01 after a handful of units.`],
      [8, T`The steep one needs far more: the error stays large until the pieces are narrower than its step. Density guarantees some $N$, and says nothing about how large.`]],
    frame(P, t, S) {
      const N = Math.pow(2, Math.min(7, 1 + Math.floor(Math.max(0, t - 2) / 1.3))), soft = (x) => 0.5 + 0.35 * Math.sin(3 * x), steep = (x) => 1 / (1 + Math.exp(-120 * (x - 0.53)));
      const panel = (f, x0, label) => { const X = (x) => x0 + x * 240, Y = (y) => 240 - y * 170, pl = []; for (let i = 0; i <= N; i++) pl.push([X(i / N), Y(f(i / N))]);
        P.line(x0 - 4, 240, x0 + 244, 240, 'rule w1'); P.fn(f, 0, 1, X, Y, 'ink3 w2 dash', 300); P.poly(pl, 's1 w2.5'); let e = 0; for (let i = 0; i <= 600; i++) { const x = i / 600, k = Math.min(N - 1, Math.floor(x * N)), xa = k / N, xb = (k + 1) / N, g = f(xa) + (f(xb) - f(xa)) * (x - xa) * N; e = Math.max(e, Math.abs(g - f(x))); }
        P.text(x0 + 120, 46, label, 'ink2 16 mid'); P.text(x0 + 120, 280, 'error ' + e.toFixed(3), (e < 0.01 ? 's3' : 'ink') + ' 17 mid b'); };
      panel(soft, 34, 'gentle target'); panel(steep, 326, 'steep target'); P.text(300, 312, 'N = ' + N + ' units', 'acc 18 mid b');
    } });

  /* ---------- Unit 4 ---------- */
  CL.add('u4-interp', { title: 'Rates you can see: halving and quartering', dur: 14, poster: 13.6,
    cues: [[0, T`Interpolate two targets by piecewise linear functions with $N$ pieces: a smooth curve, and one with a kink.`],
      [2.6, T`Each doubling of $N$ divides the smooth target's error by about 4: the rate $N^{-2}$ for two derivatives.`],
      [7.6, T`The kinked target's error only halves, because near the kink it has one derivative and no more: the rate $N^{-1}$. Smoothness buys the exponent.`]],
    frame(P, t, S) {
      const k = Math.min(4, Math.floor(Math.max(0, t - 1.4) / 2)), N = 4 * Math.pow(2, k), sm = (x) => Math.sin(2.5 * x) * 0.4 + 0.45, kink = (x) => 0.85 - 0.9 * Math.abs(x - 1 / 3);
      const err = (f, n) => { let e = 0; for (let i = 0; i <= 800; i++) { const x = i / 800, j = Math.min(n - 1, Math.floor(x * n)), xa = j / n, xb = (j + 1) / n; e = Math.max(e, Math.abs(f(xa) + (f(xb) - f(xa)) * (x - xa) * n - f(x))); } return e; };
      const panel = (f, x0, label) => { const X = (x) => x0 + x * 240, Y = (y) => 220 - y * 170, pl = []; for (let i = 0; i <= N; i++) pl.push([X(i / N), Y(f(i / N))]);
        P.line(x0 - 4, 220, x0 + 244, 220, 'rule w1'); P.fn(f, 0, 1, X, Y, 'ink3 w2 dash', 300); P.poly(pl, 's1 w2.5'); pl.forEach(([x, y]) => P.circle(x, y, 3, 'Fs1'));
        P.text(x0 + 120, 34, label, 'ink2 16 mid'); const e = err(f, N), r = k > 0 ? err(f, N / 2) / e : null; P.text(x0 + 120, 258, 'error ' + e.toExponential(1), 'ink 17 mid b'); if (r) P.text(x0 + 120, 284, 'divided by ' + r.toFixed(1), 'acc 16 mid b'); };
      panel(sm, 34, 'smooth target'); panel(kink, 326, 'target with a kink'); P.text(300, 312, 'N = ' + N + ' pieces', 'ink 16 mid');
    } });

  /* ---------- Unit 5 ---------- */
  CL.add('u5-pieces', { title: 'Width adds pieces, depth multiplies them', dur: 14, poster: 13.6,
    cues: [[0, T`Spend the same number of ReLU units in two ways: side by side in one hidden layer, or two per layer in a deep stack.`],
      [2.6, T`Side by side, each unit adds one kink: $N$ units give at most $N+1$ pieces. In the stack, each layer of two units folds the tent once more and doubles the teeth.`],
      [10, T`Eight units: 9 pieces against 16, and the gap grows exponentially with depth. That is the engine of depth separations.`]],
    frame(P, t, S) {
      const k = Math.min(4, Math.max(1, Math.floor((t - 1.2) / 2) + 1)), units = 2 * k, X1 = (x) => 30 + x * 250, Y1 = (y) => 230 - y * 160, X2 = (x) => 320 + x * 250;
      const kinks = Array.from({ length: units }, (_, i) => (i + 1) / (units + 1)), shallow = (x) => 0.2 + 1.4 * kinks.reduce((a, c, i) => a + (i % 2 ? -1 : 1) * Math.max(0, x - c), 0);
      const tent = (x) => 2 * Math.min(x, 1 - x), deep = (x) => { let v = x; for (let i = 0; i < k; i++) v = tent(v); return v; };
      const pl = [[X1(0), Y1(shallow(0))]]; kinks.forEach((c) => pl.push([X1(c), Y1(shallow(c))])); pl.push([X1(1), Y1(shallow(1))]);
      P.line(26, 230, 284, 230, 'rule w1'); P.poly(pl, 's1 w2.5'); kinks.forEach((c) => P.circle(X1(c), Y1(shallow(c)), 4, 'Fs1'));
      P.line(316, 230, 574, 230, 'rule w1'); P.fn(deep, 0, 1, X2, (y) => 230 - y * 160, 's2 w2.5', 520);
      P.text(155, 36, 'one wide layer', 'ink2 16 mid'); P.text(445, 36, k + (k === 1 ? ' layer' : ' layers') + ' of 2 units', 'ink2 16 mid');
      P.text(155, 272, units + ' units: ' + (units + 1) + ' pieces', 'ink 17 mid b'); P.text(445, 272, units + ' units: ' + Math.pow(2, k) + ' pieces', 'ink 17 mid b');
    } });

  /* ---------- Unit 6 ---------- */
  CL.add('u6-maurey', { title: "Maurey's argument: averaging random vertices", dur: 15, poster: 14.6,
    cues: [[0, T`A target $f$ (star) is a convex combination of the vertices $g_j$, with weights $\lambda_j$.`],
      [2.6, T`Draw vertices at random with probabilities $\lambda_j$ and average them. The running average wanders toward $f$.`],
      [8.6, T`Its expected squared distance to $f$ is at most $\max\|g_j\|^2/N$, so the error falls like $1/\sqrt N$. Nothing here depends on the dimension.`]],
    init(S) { const r = S.rng(31), V = Array.from({ length: 7 }, (_, j) => [Math.cos(TAU * j / 7 + 0.3), Math.sin(TAU * j / 7 + 0.3)]), lam = [0.28, 0.06, 0.1, 0.2, 0.04, 0.12, 0.2];
      const f = [V.reduce((a, v, j) => a + lam[j] * v[0], 0), V.reduce((a, v, j) => a + lam[j] * v[1], 0)], draws = [], avg = []; let s = [0, 0];
      for (let n = 1; n <= 200; n++) { let u = r(), j = 0; while (u > lam[j] && j < 6) { u -= lam[j]; j++; } draws.push(j); s = [s[0] + V[j][0], s[1] + V[j][1]]; avg.push([s[0] / n, s[1] / n]); } return { V, lam, f, draws, avg }; },
    frame(P, t, S, st) {
      const X = (x) => 190 + x * 130, Y = (y) => 160 - y * 130, n = Math.max(0, Math.min(200, Math.floor(Math.pow(Math.max(0, t - 2.6) / 6, 2.2) * 200)));
      P.shape(st.V.map((v) => [X(v[0]), Y(v[1])]), 'Fsoft acc w1.5'); st.V.forEach((v, j) => { P.circle(X(v[0]), Y(v[1]), 4 + 16 * st.lam[j], 'Facc'); });
      if (n > 0) { const path = st.avg.slice(0, n).map((p) => [X(p[0]), Y(p[1])]); P.poly(path, 's2 w1.5 o70'); const c = st.avg[n - 1]; P.circle(X(c[0]), Y(c[1]), 6, 'Fs2'); }
      P.label(X(st.f[0]), Y(st.f[1]) + 7, '★', 'ink 22 mid');
      if (n > 0) { const c = st.avg[n - 1];
        const d = Math.hypot(c[0] - st.f[0], c[1] - st.f[1]); P.text(470, 120, 'N = ' + n, 'ink 22 mid b'); P.text(470, 160, 'distance ' + d.toFixed(3), 'ink 17 mid'); P.text(470, 196, '1/√N = ' + (1 / Math.sqrt(n)).toFixed(3), 'ink2 16 mid'); }
    } });

  /* ---------- Unit 7 ---------- */
  CL.add('u7-steps', { title: 'Four step sizes on one quadratic', dur: 14, poster: 13.6,
    cues: [[0, T`Gradient descent on $f(x)=\frac L2x^2$ multiplies $x$ by $1-\eta L$ at every step.`],
      [2.4, T`$\eta=0.5/L$: steady descent. $\eta=1/L$: the minimum in one step.`],
      [6.4, T`$\eta=1.8/L$: the iterates jump across the minimum and still converge. $\eta=2.1/L$: each jump is longer than the last, and gradient descent diverges.`]],
    frame(P, t, S) {
      const etas = [0.5, 1, 1.8, 2.1], k = Math.min(8, Math.floor(Math.max(0, t - 2) / 0.9));
      etas.forEach((eta, i) => { const x0 = 18 + i * 146, X = (x) => x0 + 65 + x * 50, Y = (y) => 238 - y * 112;
        P.fn((x) => 0.5 * x * x, -1.3, 1.3, X, Y, 'ink3 w2', 60); let x = 1; const pts = [[X(x), Y(0.5 * x * x)]];
        for (let j = 0; j < k; j++) { x = (1 - eta) * x; if (Math.abs(x) > 1.3) break; pts.push([X(x), Y(0.5 * x * x)]); } P.poly(pts, 's2 w2'); pts.forEach((p, j) => P.circle(p[0], p[1], j === pts.length - 1 ? 6 : 3.5, 'Fs2'));
        P.text(x0 + 65, 36, 'η = ' + eta + '/L', 'ink 17 mid b'); P.text(x0 + 65, 280, eta < 1.99 ? (eta === 1 ? 'one step' : 'converges') : 'diverges', (eta < 1.99 ? 's3' : 's2') + ' 16 mid b'); });
    } });

  /* ---------- Unit 8 ---------- */
  CL.add('u8-ode', { title: 'Acceleration as a damped oscillator', dur: 15, poster: 14.6,
    cues: [[0, T`In the limit of small steps Nesterov's method follows $\ddot X+\frac3t\dot X+\nabla f(X)=0$. Here $f(x)=\frac12x^2$, starting at rest at $x=1$.`],
      [3.6, T`The ball overshoots the minimum and swings back: momentum. The friction $3/t$ fades with time, so it keeps oscillating.`],
      [9, T`Still, $f(X(t))$ stays below $2\|x_0-x^\star\|^2/t^2$ (dashed): the $1/t^2$ rate of acceleration, against $1/t$ for gradient flow on general convex functions.`]],
    init() { let t = 0.02, x = 1 - t * t / 8, v = -t / 4; const out = [[t, x]], dt = 0.004;
      const acc = (tt, xx, vv) => -3 / tt * vv - xx; while (t < 16) { const k1x = v, k1v = acc(t, x, v), k2x = v + dt / 2 * k1v, k2v = acc(t + dt / 2, x + dt / 2 * k1x, v + dt / 2 * k1v), k3x = v + dt / 2 * k2v, k3v = acc(t + dt / 2, x + dt / 2 * k2x, v + dt / 2 * k2v), k4x = v + dt * k3v, k4v = acc(t + dt, x + dt * k3x, v + dt * k3v);
        x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); t += dt; if (Math.round(t / dt) % 10 === 0) out.push([t, x]); } return { out }; },
    frame(P, t, S, st) {
      const tt = Math.max(0.02, S.clamp((t - 1) * 1.25, 0, 16)), at = st.out.find((p) => p[0] >= tt) || st.out[st.out.length - 1], x = at[1];
      const BX = (u) => 140 + u * 100, BY = (y) => 230 - y * 120; P.fn((u) => 0.5 * u * u, -1.25, 1.25, BX, BY, 'ink3 w2.5', 80); P.circle(BX(x), BY(0.5 * x * x) - 10, 10, 'Fs2'); P.text(140, 270, 'x = ' + x.toFixed(2), 'ink 16 mid b');
      const X = (s) => 300 + s * 17, Y = (v) => 250 - v * 380; P.line(298, 250, 580, 250, 'rule w1'); P.text(580, 272, 'time t', 'ink2 14 end'); P.text(300, 40, 'f(X(t))', 'ink2 15');
      const q = st.out.filter((p) => p[0] <= tt).map((p) => [X(p[0]), Y(0.5 * p[1] * p[1])]); P.poly(q, 's2 w2.5');
      if (t > 9) P.fn((s) => Math.min(0.55, 2 / (s * s)), 2, 16, X, Y, 'ink w2 dash', 120);
    } });

  /* ---------- Unit 9 ---------- */
  CL.add('u9-floor', { title: 'The noise floor of SGD, and when it disappears', dur: 15, poster: 14.6,
    cues: [[0, T`SGD on the same bowl in three settings, from the same start. Each step follows a noisy gradient.`],
      [2.4, T`Constant step: fast progress, then the iterates jitter in a ball around the minimum, the noise floor, of size about $\eta\sigma^2$.`],
      [7, T`Decreasing steps shrink the ball, but slowly. Under interpolation the noise vanishes at the minimum itself, so a constant step converges all the way.`]],
    init(S) { const runs = [[], [], []], r = S.rng(77); for (let m = 0; m < 3; m++) { let p = [-1.8, 1.2]; runs[m].push(p.slice());
        for (let k = 0; k < 160; k++) { const eta = m === 1 ? 0.35 / (1 + k / 12) : 0.18, g = [p[0], 2 * p[1]], nz = m === 2 ? Math.hypot(p[0], p[1]) : 1, e = [0.9 * nz * S.gauss(r), 0.9 * nz * S.gauss(r)];
          p = [p[0] - eta * (g[0] + e[0]), p[1] - eta * (g[1] + e[1])]; runs[m].push(p.slice()); } } return { runs }; },
    frame(P, t, S, st) {
      const k = Math.floor(S.clamp((t - 1.6) * 14, 0, 160)), names = ['constant step', 'decreasing step', 'interpolation'], cols = ['s1', 's2', 's3'];
      st.runs.forEach((run, m) => { const x0 = 20 + m * 192, X = (x) => x0 + 92 + x * 42, Y = (y) => 160 - y * 42;
        [0.25, 1, 2.2].forEach((c) => { const q = []; for (let i = 0; i <= 60; i++) { const a = TAU * i / 60; q.push([X(Math.sqrt(2 * c) * Math.cos(a)), Y(Math.sqrt(c) * Math.sin(a))]); } P.poly(q, 'rule w1'); });
        P.poly(run.slice(0, k + 1).map((p) => [X(Math.max(-2.1, Math.min(2.1, p[0]))), Y(Math.max(-2.6, Math.min(2.6, p[1])))]), cols[m] + ' w1.5 o80'); const e = run[k]; P.circle(X(e[0]), Y(e[1]), 5.5, 'F' + cols[m]);
        P.text(x0 + 92, 36, names[m], 'ink 16 mid b'); P.text(x0 + 92, 290, 'distance ' + Math.hypot(e[0], e[1]).toFixed(3), 'ink2 15 mid'); });
    } });

  /* ---------- Unit 10 ---------- */
  CL.add('u10-landscape', { title: 'A non-convex loss whose minima are all global', dur: 14, poster: 13.6,
    cues: [[0, T`The loss $f(u,v)=(uv-1)^2$ is not convex. Its minimizers form the curve $uv=1$ (thick); its only other stationary point is the saddle at the origin.`],
      [3, T`Gradient descent from five random starts.`],
      [7.4, T`Every run reaches a global minimum, though not the same one: for this problem, as for matrix factorization and phase retrieval, local means global.`]],
    init(S) { const r = S.rng(5), runs = []; for (let m = 0; m < 5; m++) { let p = [2.2 * (r() - 0.5) * 2, 2.2 * (r() - 0.5) * 2]; const run = [p.slice()];
        for (let k = 0; k < 90; k++) { const g = 2 * (p[0] * p[1] - 1); p = [p[0] - 0.035 * g * p[1], p[1] - 0.035 * g * p[0]]; run.push(p.slice()); } runs.push(run); } return { runs }; },
    frame(P, t, S, st) {
      const X = (u) => 300 + u * 62, Y = (v) => 160 - v * 52; P.line(X(-2.6), Y(0), X(2.6), Y(0), 'rule w1'); P.line(X(0), Y(-2.6), X(0), Y(2.6), 'rule w1');
      [-1, 0.4, 2.2].forEach((c) => [1, -1].forEach((sg) => { const q = []; for (let i = 1; i <= 60; i++) { const u = sg * (0.08 + 2.6 * i / 60), v = c / u; if (Math.abs(v) < 2.8) q.push([X(u), Y(v)]); } P.poly(q, 'rule w1.2'); }));
      [1, -1].forEach((sg) => { const q = []; for (let i = 1; i <= 80; i++) { const u = sg * (0.36 + 2.3 * i / 80); q.push([X(u), Y(1 / u)]); } P.poly(q, 'acc w4'); });
      P.circle(X(0), Y(0), 6, 'Fink'); P.label(X(0) + 10, Y(0) - 10, 'saddle', 'ink 14');
      const k = Math.floor(S.clamp((t - 3) * 18, 0, 90)); if (t > 3) st.runs.forEach((run, m) => { P.poly(run.slice(0, k + 1).map((p) => [X(Math.max(-2.6, Math.min(2.6, p[0]))), Y(Math.max(-2.9, Math.min(2.9, p[1])))]), ['s1', 's2', 's3', 's1', 's2'][m] + ' w2'); const e = run[k]; P.circle(X(e[0]), Y(e[1]), 5, 'F' + ['s1', 's2', 's3', 's1', 's2'][m]); });
      P.text(580, 40, 'uv = 1', 'ink 17 end b');
    } });

  /* ---------- Unit 11 ---------- */
  CL.add('u11-shatter', { title: 'Lines shatter three points but not four', dur: 16, poster: 15.6,
    cues: [[0, T`Three points in the plane. A half-plane labels each point $+$ or $-$.`],
      [1.6, T`All $2^3=8$ labelings are possible: for each one there is a line with the $+$ points on one side. Lines shatter these three points.`],
      [10.4, T`No set of four points can be shattered: for these four, the labeling with $+$ on one diagonal and $-$ on the other needs two lines. The VC-dimension of half-planes is 3.`]],
    frame(P, t, S) {
      const pts = [[130, 90], [70, 230], [210, 230]], lab = Math.min(7, Math.floor(Math.max(0, t - 1.6) / 1.1)), L = [(lab >> 0) & 1, (lab >> 1) & 1, (lab >> 2) & 1];
      const lines = { 0: null, 7: null, 1: [[60, 150], [220, 80]], 2: [[40, 180], [160, 270]], 4: [[150, 280], [240, 170]], 3: [[110, 280], [240, 140]], 5: [[40, 150], [200, 280]], 6: [[40, 170], [240, 110]] };
      if (t > 1.6) { const ln = lines[lab]; if (ln) P.line(ln[0][0], ln[0][1], ln[1][0], ln[1][1], 'acc w3'); P.text(140, 300, 'labeling ' + (lab + 1) + ' of 8' + (ln ? '' : (lab ? ': all +' : ': all −')), 'ink 15 mid b'); }
      pts.forEach((p, i) => { const plus = t > 1.6 && L[i]; P.circle(p[0], p[1], 15, 'Fpaper'); P.circle(p[0], p[1], 15, (plus ? 'Fs2 o30 s2' : 'Fs1 o30 s1') + ' w3'); P.text(p[0], p[1] + 7, t > 1.6 ? (plus ? '+' : '−') : '', 'ink 20 mid b'); });
      if (t > 10.4) { const q = [[380, 90], [520, 90], [380, 230], [520, 230]], pl = [1, 0, 0, 1]; P.g({ opacity: S.u(t, 10.4, 11.2) }, () => {
        q.forEach((p, i) => { P.circle(p[0], p[1], 15, 'Fpaper'); P.circle(p[0], p[1], 15, (pl[i] ? 'Fs2 o30 s2' : 'Fs1 o30 s1') + ' w3'); P.text(p[0], p[1] + 7, pl[i] ? '+' : '−', 'ink 20 mid b'); });
        P.line(340, 300, 560, 40, 'ink3 w2 dash'); P.line(340, 40, 560, 300, 'ink3 w2 dash'); P.text(450, 300, 'no single line works', 'ink 15 mid b'); }); }
    } });

  /* ---------- Unit 12 ---------- */
  CL.add('u12-noise', { title: 'Fitting random signs', dur: 15, poster: 14.6,
    cues: [[0, T`Put random signs $\sigma_i=\pm1$ on $n$ points on a line. How well can a class correlate with pure noise?`],
      [3, T`Thresholds ($+1$ to the right of a cut, $-1$ to the left, or the reverse) do a little better than chance.`],
      [6.6, T`Averaged over the signs, their best correlation $\mathbb E\sup_f\frac1n\sum_i\sigma_if(x_i)$ falls like $1/\sqrt n$ as $n$ grows. A class of all functions would score 1 at every $n$.`]],
    init(S) { const r = S.rng(3), best = (sg) => { const n = sg.length; let s = 0, m = 0; const pre = [0]; sg.forEach((v) => pre.push(pre[pre.length - 1] + v)); for (let c = 0; c <= n; c++) { const right = pre[n] - pre[c], left = pre[c]; m = Math.max(m, Math.abs(right - left)); } return [m / n, pre]; };
      const ns = [8, 32, 128, 512], rows = ns.map((n) => { const draws = Array.from({ length: 60 }, () => Array.from({ length: n }, () => (r() < 0.5 ? -1 : 1))); const avg = draws.reduce((a, d) => a + best(d)[0], 0) / draws.length; return { n, show: draws[0], avg }; }); return { rows, best }; },
    frame(P, t, S, st) {
      const k = Math.min(3, Math.floor(Math.max(0, t - 6.6) / 1.8)), row = st.rows[t < 6.6 ? 0 : k], n = row.n, sg = row.show, X = (i) => 40 + (i + 0.5) * 520 / n;
      const [corr, pre] = st.best(sg); let cut = 0, bm = -1, dir = 1; for (let c = 0; c <= n; c++) { const v = (pre[n] - pre[c]) - pre[c]; if (Math.abs(v) > bm) { bm = Math.abs(v); cut = c; dir = v >= 0 ? 1 : -1; } }
      sg.forEach((v, i) => { const y = v > 0 ? 70 : 120; if (n <= 128) P.circle(X(i), y, n <= 32 ? 7 : 3.5, v > 0 ? 'Fs2' : 'Fs1'); else P.line(X(i), 95, X(i), v > 0 ? 70 : 120, (v > 0 ? 's2' : 's1') + ' w1'); });
      P.text(30, 76, '+1', 'ink2 14 end'); P.text(30, 126, '−1', 'ink2 14 end');
      if (t > 3) { const xc = 40 + cut * 520 / n; P.poly([[40, dir > 0 ? 120 : 70], [xc, dir > 0 ? 120 : 70], [xc, dir > 0 ? 70 : 120], [560, dir > 0 ? 70 : 120]], 'acc w3'); P.text(300, 160, 'best threshold: correlation ' + corr.toFixed(2), 'ink 16 mid b'); }
      if (t > 6.6) { P.line(80, 290, 540, 290, 'rule w1'); st.rows.forEach((rw, i) => { if (i > k) return; const x = 120 + i * 120, hh = rw.avg * 200; P.rect(x - 22, 290 - hh, 44, hh, 'Fs3', 4); P.text(x, 290 - hh - 6, rw.avg.toFixed(2), 'ink 14 mid'); P.text(x, 310, 'n = ' + rw.n, 'ink2 14 mid'); }); }
    } });

  /* ---------- Unit 13 ---------- */
  CL.add('u13-posterior', { title: 'Flat minima make cheap posteriors', dur: 14, poster: 13.6,
    cues: [[0, T`A training loss with two minima of the same depth: a sharp one and a flat one. The prior $P$ (dashed) is fixed before training.`],
      [3, T`A posterior $Q$ is a Gaussian around a minimum. Around the flat one it can be wide and still have low expected loss.`],
      [7.6, T`Around the sharp one it must be narrow, and a narrow $Q$ is far from the prior: a large $\mathrm{KL}(Q\|P)$ and a weaker bound.`]],
    frame(P, t, S) {
      const loss = (w) => Math.min(1, 0.05 + 6 * (w + 1.2) ** 2, 0.05 + 0.45 * (w - 1.3) ** 2), X = (w) => 300 + w * 110, Y = (v) => 250 - v * 200;
      P.line(30, 250, 570, 250, 'rule w1'); P.fn(loss, -2.6, 2.6, X, Y, 'ink w2.5', 260); P.fn((w) => 0.36 * Math.exp(-w * w / 8), -2.6, 2.6, X, Y, 'ink3 w2 dash', 120); P.text(X(0), Y(0.42), 'prior P', 'ink2 14 mid');
      const g = (m, s) => (w) => 0.5 * Math.exp(-((w - m) ** 2) / (2 * s * s)) * (0.2 / s) * 1.2, sf = 0.5, ss = S.lerp(0.5, 0.11, S.e(S.u(t, 7.6, 9.4)));
      const KL = (m, s) => Math.log(2 / s) + (s * s + m * m) / 8 - 0.5, EL = (m, s) => { let a = 0, z = 0; for (let i = -40; i <= 40; i++) { const w = m + s * i / 10, p = Math.exp(-i * i / 200); a += p * loss(w); z += p; } return a / z; };
      if (t > 3) { P.fn(g(1.3, sf), -2.6, 2.6, X, (v) => Y(Math.min(1.1, v)), 's2 w2.5', 200); P.text(X(1.3), 300, 'flat: KL ' + KL(1.3, sf).toFixed(2) + ', loss ' + EL(1.3, sf).toFixed(2), 's2 15 mid b'); }
      if (t > 3) { P.fn(g(-1.2, ss), -2.6, 2.6, X, (v) => Y(Math.min(1.1, v)), 's1 w2.5', 300); P.text(X(-1.2), 300, 'sharp: KL ' + KL(-1.2, ss).toFixed(2) + ', loss ' + EL(-1.2, ss).toFixed(2), 's1 15 mid b'); }
    } });

  /* ---------- Unit 14 ---------- */
  CL.add('u14-random', { title: 'Fitting random labels (schematic)', dur: 14, poster: 13.6,
    cues: [[0, T`A schematic of the experiment of Zhang et al. (2017): the same network and training, once on the true labels and once on random ones.`],
      [3, T`Training error reaches zero in both runs. Random labels take longer, but the network memorizes them anyway.`],
      [8.4, T`Test error: low on true labels, at chance on random labels. Same class, same algorithm, different data: capacity alone cannot explain generalization.`]],
    frame(P, t, S) {
      const X = (e) => 70 + e * 4.6, Y = (v) => 270 - v * 230, E = S.clamp((t - 1) * 12, 0, 100);
      P.arrow(66, 270, 560, 270, 'ink3 w1.5', 8); P.arrow(70, 274, 70, 30, 'ink3 w1.5', 8); P.text(560, 296, 'training time', 'ink2 15 end'); P.text(78, 40, 'error', 'ink2 15'); P.text(560, 40, 'schematic', 'ink3 14 end i');
      const trT = (e) => 0.9 * Math.exp(-e / 9), trR = (e) => 0.9 / (1 + Math.exp((e - 46) / 7)), teT = (e) => 0.12 + 0.78 * Math.exp(-e / 9), teR = () => 0.9;
      const plot = (f, col) => { const q = []; for (let e = 0; e <= E; e++) q.push([X(e), Y(f(e))]); P.poly(q, col); };
      plot(trT, 's1 w3'); plot(trR, 's2 w3'); if (t > 8.4) { plot(teT, 's1 w2 dash'); plot(teR, 's2 w2 dash'); }
      const lg2 = [['true labels, training', 's1', false], ['random labels, training', 's2', false], ['true labels, test', 's1', true], ['random labels, test', 's2', true]];
      lg2.forEach(([n, c, d], i) => { if (d && t < 8.4) return; const y = 112 + i * 26; P.line(330, y - 5, 360, y - 5, c + ' w3' + (d ? ' dash' : '')); P.text(368, y, n, 'ink 15'); });
    } });
})();
