/* Interactive illustrations, Part VII: units 23 (mean-field networks), 24 (random matrices), 25 (adaptive optimizers)
   and 26 (scaling laws). Same kit and conventions as js/ix-1.js. Numerics are in js/num7.js (window.Num7). */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, T = String.raw;
  const lin = I.lin, logs = I.logs, num = I.num, tn = P.tn, N7 = window.Num7;
  const sel = (fig, o, k) => window.UI.select('ix-' + fig, o, () => k.redraw());
  const pct = (v) => (isFinite(v) ? Math.round(100 * v) + '%' : '\u2013');

  /* 23.1 How far the units move, against the width, in the NTK and mean-field scalings. */
  I.add('scalings', (host, k) => {
    const eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'base step size', min: 0.1, max: 4, log: true, value: 0.5 }),
      tS = k.slider({ id: 'T', sym: 'T', label: 'steps of gradient descent', min: 20, max: 600, log: true, int: true, value: 200 });
    k.row(eS, tS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const W = [16, 32, 64, 128, 256, 512, 1024];
    k.on(() => { const eta = eS.val(), TT = tS.val(), ntk = W.map((m) => N7.train1(m, 0.5, eta, TT, 3)), mf = W.map((m) => N7.train1(m, 1, eta, TT, 3));
      const slope = (r) => Math.log(r[r.length - 1].disp / r[0].disp) / Math.log(W[W.length - 1] / W[0]);
      c1.set({ title: 'Mean distance a unit moves, against the width', x: { label: 'width m (log scale)', log: true, min: 16, max: 1024 }, y: { label: 'distance moved (log scale)', log: true, min: 1e-3, max: 10 },
        series: [{ name: 'NTK scaling', color: 1, width: 2.5, mode: 'both', r: 4, pts: W.map((m, i) => [m, Math.max(1e-3, ntk[i].disp)]), fn: T`$\frac1m\sum_j\|\theta_j(T)-\theta_j(0)\|$, output scale $1/\sqrt m$` },
          { name: 'mean-field scaling', color: 2, width: 2.5, mode: 'both', r: 4, pts: W.map((m, i) => [m, Math.max(1e-3, mf[i].disp)]), fn: T`the same, output scale $1/m$` },
          { name: 'slope -1/2', color: 'muted', width: 1.5, dash: true, pts: [[16, ntk[0].disp], [1024, ntk[0].disp / 8]], fn: T`a line of slope $-\tfrac12$, for reference` }] });
      c2.set({ title: 'Training loss after T steps, against the width', x: { label: 'width m (log scale)', log: true, min: 16, max: 1024 }, y: { label: 'training loss (log scale)', log: true, min: 1e-5, max: 1 },
        series: [{ name: 'NTK scaling', color: 1, width: 2.5, mode: 'both', r: 4, pts: W.map((m, i) => [m, Math.max(1e-5, Math.min(1, ntk[i].loss))]), fn: T`$\frac1{2n}\sum_i(f(x_i)-y_i)^2$ after $T=${TT}$ steps of size $\eta\,m^{2\alpha-1}$, $\eta=${tn(eta)}$` },
          { name: 'mean-field scaling', color: 2, width: 2.5, mode: 'both', r: 4, pts: W.map((m, i) => [m, Math.max(1e-5, Math.min(1, mf[i].loss))]), fn: '20 points of a kinked target on [-1, 1]' }] });
      out.say(T`From width 16 to 1024 the units move ${num(ntk[0].disp, 3)} → ${num(ntk[6].disp, 3)} in the NTK scaling (slope ${num(slope(ntk), 2)} on log-log axes, against $-\tfrac12$ predicted) and ${num(mf[0].disp, 3)} → ${num(mf[6].disp, 3)} in the mean-field scaling (slope ${num(slope(mf), 2)}, against 0). Both fit the data; only the second changes its features.`); });
  });

  /* 23.2 Learning-rate transfer: the standard, NTK and maximal update parametrizations. */
  I.add('mup', (host, k) => {
    const lrs = M.range(15, (q) => Math.pow(2, q - 9)), cache = {}, WS = [64, 256, 1024], WF = [32, 64, 128, 256, 512, 1024], NAME = { sp: 'standard', ntk: 'NTK', mup: 'maximal update (μP)' };
    const pick = sel('mup', { id: 'par', label: 'Parametrization in the first plot', value: 'sp', options: [['sp', 'standard'], ['ntk', 'NTK'], ['mup', 'maximal update (μP)']] }, k),
      eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'learning rate', min: Math.pow(2, -9), max: Math.pow(2, 5), log: true, value: Math.pow(2, -3) });
    k.row(eS, pick); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const grid = (par) => cache[par] || (cache[par] = WS.map((m) => lrs.map((e) => N7.mupRun(par, m, e, 10, 7).loss)));
    k.on(() => { const par = pick.val(), G = grid(par), eta = eS.val(), clip = (v) => (isFinite(v) ? Math.min(10, Math.max(1e-2, v)) : 10);
      const best = G.map((L) => lrs[L.indexOf(Math.min(...L))]);
      c1.set({ title: 'Training loss after 10 steps, against the learning rate (' + NAME[par] + ')', x: { label: 'learning rate (log scale)', log: true, min: lrs[0], max: lrs[14] }, y: { label: 'loss (log scale)', log: true, min: 1e-2, max: 10 },
        series: WS.map((m, i) => ({ name: 'width ' + m, color: i + 1, width: 2.2, mode: 'both', r: 3, pts: lrs.map((e, q) => [e, clip(G[i][q])]), fn: i ? null : T`loss of a two-layer ReLU network on 32 points after 10 full-batch steps; a point at the top means training diverged` })),
        vlines: [{ x: eta, color: 'accent', fn: T`your learning rate $\eta=${tn(eta, 4)}$` }] });
      const F = ['sp', 'ntk', 'mup'].map((p) => WF.map((m) => N7.mupRun(p, m, eta, 10, 7).feat));
      c2.set({ title: 'Relative change of the first layer at your learning rate', x: { label: 'width m (log scale)', log: true, min: 32, max: 1024 }, y: { label: 'change (log scale)', log: true, min: 1e-4, max: 10 },
        series: ['sp', 'ntk', 'mup'].map((p, i) => ({ name: NAME[p], color: i + 1, width: 2.2, mode: 'both', r: 3, pts: WF.map((m, q) => [m, isFinite(F[i][q]) ? Math.min(10, Math.max(1e-4, F[i][q])) : 10]), fn: i ? null : T`$\|W_1(10)-W_1(0)\|_F/\|W_1(0)\|_F$ after 10 steps at $\eta=${tn(eta, 4)}$; 10 means diverged` })) });
      const div = F.map((f) => f.filter((v) => !isFinite(v)).length);
      const fc = (v) => (isFinite(v) ? num(v, 3) : 'nothing, since training diverged');
      out.say(T`In the ${NAME[par]} parametrization the best learning rate is ${tn(best[0], 4)} at width 64, ${tn(best[1], 4)} at 256 and ${tn(best[2], 4)} at 1024${best[2] === best[0] ? ': it transfers' : best[2] < best[0] ? ': it shrinks as the width grows' : ''}. At your learning rate the first layer changes by ${fc(F[0][5])} (standard), ${fc(F[1][5])} (NTK) and ${fc(F[2][5])} (μP) at width 1024${div[0] ? T`; the standard parametrization diverges at ${div[0]} of the 6 widths` : ''}.`); });
  });

  /* 24.1 The eigenvalues of one sample covariance against the Marchenko-Pastur law. */
  I.add('mp', (host, k) => {
    let seed = 1;
    const gS = k.slider({ id: 'g', sym: T`\gamma`, label: 'd/n, dimension over samples', min: 0.05, max: 4, log: true, value: 0.25 }),
      dS = k.slider({ id: 'd', sym: 'd', label: 'dimension', min: 40, max: 150, step: 10, int: true, value: 100 });
    k.row(gS, dS, k.button('New sample', () => { seed++; })); const c1 = k.chart({ h: 270 }), out = k.read();
    k.on(() => { const g = gS.val(), d = dS.val(), n = Math.max(2, Math.round(d / g)), ge = d / n, ev = N7.eigSym(N7.sampleCov(d, n, 0, seed * 13 + d)).vals.sort((a, b) => a - b);
      const [lo, hi] = N7.mpEdges(ge), nz = ev.filter((v) => v > 1e-8), top = Math.max(hi * 1.15, nz[nz.length - 1] * 1.05), nb = 40, bw = top / nb, cnt = new Array(nb).fill(0);
      nz.forEach((v) => { const b = Math.min(nb - 1, Math.floor(v / bw)); cnt[b]++; }); const hist = []; cnt.forEach((c, b) => { const v = c / (d * bw); hist.push([b * bw, v], [(b + 1) * bw, v]); });
      const xs = lin(Math.max(1e-4, lo), hi, 300), mean = ev.reduce((a, b) => a + b, 0) / d, varr = ev.reduce((a, b) => a + (b - mean) ** 2, 0) / d, zeros = d - nz.length;
      c1.set({ title: 'Eigenvalues of a sample covariance of Gaussian data', x: { label: 'eigenvalue', min: 0, max: top }, y: { label: 'density', min: 0 },
        series: [{ name: 'eigenvalues', color: 'muted', width: 1.4, pts: hist, fn: T`histogram of the ${nz.length} nonzero eigenvalues of $\hat\Sigma=\frac1n\sum_ix_ix_i^\top$, $d=${d}$, $n=${n}$` },
          { name: 'Marchenko–Pastur', color: 1, width: 2.5, pts: [[lo, 0]].concat(xs.map((x) => [x, N7.mpDensity(x, ge)]), [[hi, 0]]), fn: T`$p_\gamma(\lambda)=\frac{\sqrt{(\lambda_+-\lambda)(\lambda-\lambda_-)}}{2\pi\gamma\lambda}$, $\gamma=d/n=${tn(ge)}$` }],
        vlines: [{ x: lo, color: 2, fn: T`edges $\lambda_\pm=(1\pm\sqrt\gamma)^2=${tn(lo)},\ ${tn(hi)}$` }, { x: hi, color: 2 }, { x: 1, color: 'ink', fn: 'the population eigenvalue, 1' }] });
      out.say(T`All ${d} population eigenvalues are 1, but the sample eigenvalues run from ${num(nz[0], 3)} to ${num(nz[nz.length - 1], 3)}, against the predicted edges ${num(lo, 3)} and ${num(hi, 3)}. Their mean is ${num(mean, 3)} and their variance ${num(varr, 3)}, against 1 and $\gamma=${tn(ge)}$${zeros ? T`; ${zeros} eigenvalues are exactly 0, the atom of mass $1-1/\gamma$` : ''}.`); });
  });

  /* 24.2 The risk of ridge and ridgeless regression against d/n. */
  I.add('ridgeless', (host, k) => {
    let seed = 1; const r2 = 1;
    const lS = k.slider({ id: 'lam', sym: T`\lambda`, label: 'ridge penalty', min: 1e-3, max: 10, log: true, value: 0.05 }),
      sS = k.slider({ id: 's2', sym: T`\sigma^2`, label: 'noise variance', min: 0.05, max: 1, step: 0.05, value: 0.25 }),
      zC = k.check({ id: 'zero', label: 'No penalty (the ridgeless limit)', value: true });
    k.row(lS, sS, zC, k.button('New data', () => { seed++; })); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const GS = logs(0.1, 10, 161).filter((g) => Math.abs(g - 1) > 0.012), GSIM = [0.2, 0.5, 0.8, 1.25, 2, 4, 8], n = 80;
    k.on(() => { const s2 = sS.val(), z = zC.val(), lam = z ? 0 : lS.val(); lS.hidden = z;
      const R = (g, l) => { const q = N7.ridgeRisk(g, l, r2, s2); return q.B + q.V; }, cap = (v) => Math.min(4, v);
      const sim = GSIM.map((g) => { const d = Math.max(1, Math.round(g * n)); let e = 0; for (let q = 0; q < 2; q++) e += N7.ridgeSim(n, d, lam, r2, s2, seed * 31 + q * 7 + d) / 2; return [d / n, cap(e)]; });
      c1.set({ title: 'Excess risk against d/n', x: { label: 'd/n (log scale)', log: true, min: 0.1, max: 10 }, y: { label: 'excess risk', min: 0, max: 4 },
        series: [{ name: z ? 'ridgeless' : 'ridge', color: 1, width: 2.5, pts: GS.map((g) => [g, cap(R(g, lam))]), fn: z ? T`limit of minimum-norm least squares, $\|\beta\|^2=1$, $\sigma^2=${tn(s2)}$` : T`$R_\lambda(\gamma)$ with $\lambda=${tn(lam)}$, $\|\beta\|^2=1$, $\sigma^2=${tn(s2)}$` },
          { name: 'best penalty', color: 2, width: 2, dash: true, pts: GS.map((g) => [g, cap(R(g, g * s2 / r2))]), fn: T`$R_{\lambda^\star}(\gamma)$ with $\lambda^\star=\gamma\sigma^2/\|\beta\|^2$` },
          { name: 'simulated', color: 'ink', mode: 'points', r: 4.5, pts: sim, fn: T`average of 2 data sets with $n=${n}$` }],
        hlines: [{ y: r2, color: 'muted', fn: T`$\|\beta\|^2$, the risk of predicting 0` }] });
      c2.set({ title: 'Bias and variance of the chosen penalty', x: { label: 'd/n (log scale)', log: true, min: 0.1, max: 10 }, y: { label: 'contribution', min: 0, max: 4 },
        series: [{ name: 'bias', color: 3, width: 2.5, pts: GS.map((g) => [g, cap(N7.ridgeRisk(g, lam, r2, s2).B)]), fn: T`$r^2\lambda^2m'(-\lambda)$` }, { name: 'variance', color: 1, width: 2.5, pts: GS.map((g) => [g, cap(N7.ridgeRisk(g, lam, r2, s2).V)]), fn: T`$\sigma^2\gamma\bigl(m(-\lambda)-\lambda m'(-\lambda)\bigr)$` }] });
      const at = (g) => R(g, lam); out.say(T`${z ? 'Without a penalty' : T`With $\lambda=${tn(lam)}$`} the excess risk is ${num(at(0.5), 3)} at $d/n=0.5$, ${num(at(0.95), 3)} at 0.95, ${num(at(1.05), 3)} at 1.05 and ${num(at(2), 3)} at 2. The best penalty gives ${num(R(0.95, 0.95 * s2), 3)} and ${num(R(1.05, 1.05 * s2), 3)} at the last two: no peak.`); });
  });

  /* 24.3 Benign overfitting with a few strong directions and a long tail of weak ones. */
  I.add('benign', (host, k) => {
    let seed = 1; const n = 40, s = 3, DS = [50, 100, 200, 400, 800, 1600, 3200];
    const eS = k.slider({ id: 'eps', sym: T`\varepsilon`, label: 'variance of each tail direction', min: 1e-4, max: 0.1, log: true, value: 0.003 }),
      sS = k.slider({ id: 'sig', sym: T`\sigma`, label: 'noise level', min: 0.1, max: 1, step: 0.05, value: 0.5 });
    k.row(eS, sS, k.button('New data', () => { seed++; })); const c1 = k.chart({ h: 280 }), out = k.read();
    k.on(() => { const eps = eS.val(), sig = sS.val(), Dx = logs(50, 3200, 80);
      const sim = DS.map((D) => { let e = 0; for (let q = 0; q < 2; q++) e += N7.benignSim(n, s, D, eps, sig, seed * 17 + q * 5 + D) / 2; return [D, Math.max(1e-3, e)]; });
      const bias = (D) => { const l = D * eps / n; return (l / (1 + l)) ** 2; }, vari = (D) => sig * sig * (s / n + n / D);
      c1.set({ title: 'Excess risk of the minimum-norm interpolant against the size of the tail', x: { label: 'number D of weak directions (log scale)', log: true, min: 50, max: 3200 }, y: { label: 'excess risk (log scale)', log: true, min: 1e-3, max: 10 },
        series: [{ name: 'simulated', color: 'ink', mode: 'both', width: 1.5, r: 4.5, pts: sim, fn: T`average of 2 data sets: $n=${n}$, $s=${s}$ strong directions of variance 1, $D$ of variance $\varepsilon=${tn(eps, 4)}$, noise $\sigma=${tn(sig)}$` },
          { name: 'variance', color: 1, width: 2.2, pts: Dx.map((D) => [D, vari(D)]), fn: T`$\sigma^2\bigl(\frac sn+\frac nD\bigr)$, the variance term with $k^\star=s$, $R_s=D$` },
          { name: 'bias', color: 3, width: 2.2, pts: Dx.map((D) => [D, Math.max(1e-3, bias(D))]), fn: T`$\|\beta\|^2\bigl(\frac{\lambda}{1+\lambda}\bigr)^2$ with the implicit ridge $\lambda=D\varepsilon/n$` },
          { name: 'sum', color: 2, width: 2.5, dash: true, pts: Dx.map((D) => [D, vari(D) + bias(D)]), fn: 'variance plus bias' }],
        hlines: [{ y: sig * sig * s / n, color: 'muted', fn: T`$\sigma^2s/n=${tn(sig * sig * s / n)}$, least squares on the strong directions only` }] });
      const best = sim.reduce((b, p) => (p[1] < b[1] ? p : b));
      out.say(T`The interpolant fits all ${n} noisy labels exactly at every $D$. Its excess risk is ${num(sim[0][1], 3)} with $D=50$ weak directions and smallest, ${num(best[1], 3)}, at $D=${best[0]}$, against ${num(sig * sig * s / n, 3)} for least squares on the strong directions. Past that the implicit ridge $D\varepsilon/n$ grows to ${num(3200 * eps / n, 2)} and shrinks the signal away.`); });
  });

  /* 25.1 Gradient descent, diagonal preconditioning and Adam on a quadratic valley. */
  I.add('precond', (host, k) => {
    const kS = k.slider({ id: 'kappa', sym: T`\kappa`, label: 'condition number', min: 1, max: 1000, log: true, value: 100 }),
      pS = k.slider({ id: 'phi', sym: T`\varphi`, label: 'angle of the stiff direction', min: 0, max: 90, step: 1, value: 0, fmt: (v) => Math.round(v) + '\u00b0' }),
      aS = k.slider({ id: 'lr', sym: T`\eta`, label: 'step size of Adam', min: 1e-3, max: 1, log: true, value: 0.1 }),
      tS = k.slider({ id: 'T', sym: 'T', label: 'steps', min: 10, max: 300, log: true, int: true, value: 100 });
    k.row(kS, pS, aS, tS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const kap = kS.val(), phi = pS.val() * Math.PI / 180, F = N7.valley(kap, phi), x0 = [-1.2, 0.9], TT = tS.val();
      const Dg = [F.H[0][0], F.H[1][1]], Hp = [[1, F.H[0][1] / Math.sqrt(Dg[0] * Dg[1])], [F.H[0][1] / Math.sqrt(Dg[0] * Dg[1]), 1]], off = Math.abs(Hp[0][1]), kP = (1 + off) / Math.max(1e-12, 1 - off);
      const gd = N7.path2(F, 'gd', 2 / (1 + kap), TT, x0), dg = N7.path2(F, 'diag', 2 / ((1 - off) + (1 + off)), TT, x0), ad = N7.path2(F, 'adam', aS.val(), TT, x0);
      const lvl = [0.02, 0.2, 1].map((c) => lin(0, 2 * Math.PI, 121).map((t) => { const u = Math.sqrt(2 * c) * Math.cos(t), v = Math.sqrt(2 * c / kap) * Math.sin(t); return [u * Math.cos(phi) - v * Math.sin(phi), u * Math.sin(phi) + v * Math.cos(phi)]; }));
      const L = 1.7, clipP = (pts) => pts.map((p) => [Math.max(-4, Math.min(4, p[0])), Math.max(-4, Math.min(4, p[1]))]);
      c1.set({ title: 'Paths on the valley', x: { label: 'first coordinate', min: -L * 1.38, max: L * 1.38 }, y: { label: 'second coordinate', min: -L, max: L }, hover: false,
        series: lvl.map((pts, i) => ({ name: i ? null : 'level sets', color: 'muted', width: 1, pts, fn: i ? null : T`$f(x)=\frac12x^\top Hx=0.02,\ 0.2,\ 1$; eigenvalues 1 and $\kappa=${tn(kap)}$` }))
          .concat([{ name: 'gradient descent', color: 1, width: 1.8, mode: 'both', r: 2.2, pts: clipP(gd.pts), fn: T`$\eta=2/(1+\kappa)$, the best fixed step` },
            { name: 'diagonal preconditioning', color: 2, width: 1.8, mode: 'both', r: 2.2, pts: clipP(dg.pts), fn: T`$P=\mathrm{diag}(H)$ and its best fixed step` },
            { name: 'Adam', color: 3, width: 1.8, mode: 'both', r: 2.2, pts: clipP(ad.pts), fn: T`$\beta_1=0.9$, $\beta_2=0.999$, $\eta=${tn(aS.val(), 4)}$` }]) });
      const fl = (r) => r.fs.map((f, t) => [t, Math.max(1e-16, Math.min(1e3, f))]);
      c2.set({ title: 'Loss along the way', x: { label: 'step', min: 0, max: TT }, y: { label: 'loss (log scale)', log: true, min: 1e-16, max: 10 },
        series: [{ name: 'gradient descent', color: 1, width: 2.2, pts: fl(gd), fn: T`$f(x_k)$` }, { name: 'diagonal preconditioning', color: 2, width: 2.2, pts: fl(dg) }, { name: 'Adam', color: 3, width: 2.2, pts: fl(ad) }] });
      const fin = (r) => r.fs[r.fs.length - 1];
      out.say(T`The valley has condition number ${num(kap, 1)}; after diagonal preconditioning it has ${num(kP, 1)}${pS.val() < 1 ? ', a perfect fix because the stiff direction is a coordinate axis' : pS.val() > 44 && pS.val() < 46 ? ', no better than before: at 45° the diagonal of H is a multiple of the identity' : ''}. After ${TT} steps the loss is ${num(fin(gd), 3)} for gradient descent, ${num(fin(dg), 3)} with the preconditioner and ${num(fin(ad), 3)} for Adam.`); });
  });

  /* 25.2 The counterexample of Reddi, Kale and Kumar. */
  I.add('adamfail', (host, k) => {
    const cS = k.slider({ id: 'C', sym: 'C', label: 'size of the rare gradient', min: 2.5, max: 20, step: 0.5, value: 5 }),
      bS = k.slider({ id: 'b2', sym: T`\beta_2`, label: 'memory of the squared gradients', min: 0.001, max: 0.999, log: true, value: 1 / 26 }),
      tS = k.slider({ id: 'T', sym: 'T', label: 'rounds', min: 300, max: 30000, log: true, int: true, value: 3000 });
    k.row(cS, bS, tS, k.button('Set β2 = 1/(1+C²)', () => { bS.set(1 / (1 + cS.val() ** 2)); }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const C = cS.val(), b2 = bS.val(), TT = tS.val(), R = ['adam', 'ams', 'ogd'].map((a) => N7.reddi(C, a, TT, b2, 0.5)), NM = ['Adam', 'AMSGrad', 'online gradient descent'];
      c1.set({ title: 'The iterate after every third round', x: { label: 'round t (log scale)', log: true, min: 3, max: TT }, y: { label: 'x', min: -1.05, max: 1.05 },
        series: R.map((r, i) => ({ name: NM[i], color: i + 1, width: 2.2, pts: r.xs.filter((p) => p[0] >= 3), fn: i === 0 ? T`$\beta_1=0$, $\beta_2=${tn(b2, 4)}$, step $0.5/\sqrt t$, on losses $Cx,-x,-x,\dots$ with $C=${tn(C)}$` : i === 1 ? 'the same, normalized by the running maximum of v' : T`step $0.5/(C\sqrt t)$` })),
        hlines: [{ y: -1, color: 'ink', fn: T`$x^\star=-1$, the best fixed point` }] });
      c2.set({ title: 'Average regret', x: { label: 'round t (log scale)', log: true, min: 3, max: TT }, y: { label: 'regret / t' },
        series: R.map((r, i) => ({ name: NM[i], color: i + 1, width: 2.2, pts: r.reg, fn: i ? null : T`$\frac1t\sum_{s\le t}\bigl(f_s(x_s)-f_s(-1)\bigr)$` })) });
      out.say(T`After ${TT} rounds Adam sits at $x=${tn(R[0].x)}$ with average regret ${num(R[0].avg, 3)}; AMSGrad is at ${num(R[1].x, 3)} (regret ${num(R[1].avg, 3)}) and online gradient descent at ${num(R[2].x, 3)} (regret ${num(R[2].avg, 3)}). ${b2 < 1 / (1 + C * C) * 1.5 ? 'With such a short memory, Adam forgets the rare large gradient and drifts the wrong way.' : 'With a longer memory of squared gradients Adam may recover; the theorem picks the memory that breaks it.'}`); });
  });

  /* 26.1 IsoFLOP curves and the compute-optimal frontier. */
  I.add('isoflop', (host, k) => {
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'exponent in parameters', min: 0.1, max: 0.6, step: 0.01, value: 0.34 }),
      bS = k.slider({ id: 'b', sym: T`\beta`, label: 'exponent in tokens', min: 0.1, max: 0.6, step: 0.01, value: 0.28 });
    k.row(aS, bS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const E = 1.7, Ac = 400, Bc = 400, CS = [1e18, 1e19, 1e20, 1e21, 1e22, 1e23, 1e24], COL = [1, 'muted', 2, 'muted', 3, 'muted', 'ink'];
    k.on(() => { const al = aS.val(), be = bS.val(), Lf = (Nn, C) => E + Ac * Math.pow(Nn, -al) + Bc * Math.pow(C / (6 * Nn), -be), G = Math.pow(al * Ac / (be * Bc), 1 / (al + be));
      const Nopt = (C) => G * Math.pow(C / 6, be / (al + be)), Dopt = (C) => Math.pow(C / 6, al / (al + be)) / G, Ns = logs(1e6, 1e13, 160);
      c1.set({ title: 'Loss at fixed compute against model size', x: { label: 'parameters N (log scale)', log: true, min: 1e6, max: 1e13 }, y: { label: 'loss', min: E, max: E + 4 },
        series: CS.map((C, i) => ({ name: i % 2 ? null : 'C = 1e' + Math.round(Math.log10(C)), color: COL[i], width: i % 2 ? 1.2 : 2.2, pts: Ns.map((Nn) => [Nn, Math.min(E + 4, Lf(Nn, C))]), fn: i ? null : T`$L=E+AN^{-\alpha}+B(C/6N)^{-\beta}$ for $C=10^{18},\dots,10^{24}$; illustrative $E=1.7$, $A=B=400$` })),
        marks: CS.map((C, i) => ({ x: Nopt(C), y: Math.min(E + 4, Lf(Nopt(C), C)), color: 'accent', fn: i ? null : 'the minimum of each curve' })) });
      const Cx = logs(1e18, 1e24, 61);
      c2.set({ title: 'Compute-optimal parameters and tokens', x: { label: 'compute C in FLOPs (log scale)', log: true, min: 1e18, max: 1e24 }, y: { label: 'count (log scale)', log: true, min: 1e6, max: 1e15 },
        series: [{ name: 'parameters', color: 1, width: 2.5, pts: Cx.map((C) => [C, Nopt(C)]), fn: T`$N_{\mathrm{opt}}\propto C^{\beta/(\alpha+\beta)}=C^{${tn(be / (al + be))}}$` },
          { name: 'tokens', color: 2, width: 2.5, pts: Cx.map((C) => [C, Dopt(C)]), fn: T`$D_{\mathrm{opt}}\propto C^{\alpha/(\alpha+\beta)}=C^{${tn(al / (al + be))}}$` }] });
      out.say(T`Parameters grow like $C^{${tn(be / (al + be))}}$ and tokens like $C^{${tn(al / (al + be))}}$. With these constants the optimum at $10^{21}$ operations has ${num(Nopt(1e21) / 1e9, 2)} billion parameters and ${num(Dopt(1e21) / Nopt(1e21), 1)} tokens per parameter; at $10^{24}$, ${num(Nopt(1e24) / 1e9, 1)} billion and ${num(Dopt(1e24) / Nopt(1e24), 1)} tokens per parameter. Equal exponents keep that ratio fixed.`); });
  });

  /* 26.2 Fitting a scaling law on small models and extrapolating. */
  I.add('powerlaw', (host, k) => {
    let seed = 1;
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'true exponent', min: 0.05, max: 0.5, step: 0.01, value: 0.3 }),
      eS = k.slider({ id: 'E', sym: 'E', label: 'irreducible loss', min: 0, max: 3, step: 0.05, value: 1.5 }),
      nS = k.slider({ id: 'noise', label: 'Measurement noise', min: 0, max: 0.05, step: 0.001, value: 0.005 }),
      rS = k.slider({ id: 'top', label: 'Largest model fitted, in powers of 10', min: 7, max: 9, step: 0.1, value: 8.5 });
    k.row(aS, eS, nS, rS, k.button('New measurements', () => { seed++; })); const c1 = k.chart({ h: 280 }), out = k.read();
    k.on(() => { const al = aS.val(), E = eS.val(), A = 2.5 * Math.pow(1e6, al), Lt = (Nn) => E + A * Math.pow(Nn, -al), top = Math.pow(10, rS.val()), far = 100 * top, r = M.rng(seed * 11 + 3);
      const Nf = logs(1e6, top, 8), pts = Nf.map((Nn) => [Nn, Lt(Nn) * Math.exp(nS.val() * M.gauss(r))]);
      const lsq = (xs, ys) => { const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const b = sxy / sxx; return { b, a: my - b * mx, res: ys.reduce((t, y, i) => t + (y - my - b * (xs[i] - mx)) ** 2, 0) }; };
      const lx = pts.map((p) => Math.log(p[0])), f1 = lsq(lx, pts.map((p) => Math.log(p[1]))), line = (Nn) => Math.exp(f1.a + f1.b * Math.log(Nn));
      const minL = Math.min(...pts.map((p) => p[1])); let bestE = 0, bestF = null;
      for (let q = 0; q <= 400; q++) { const e = minL * 0.999 * q / 400, f = lsq(lx, pts.map((p) => Math.log(p[1] - e))); if (!bestF || f.res < bestF.res) { bestF = f; bestE = e; } }
      const fit2 = (Nn) => bestE + Math.exp(bestF.a + bestF.b * Math.log(Nn)), xs = logs(1e6, far, 120);
      c1.set({ title: 'Loss against model size, with two extrapolations', x: { label: 'parameters N (log scale)', log: true, min: 1e6, max: far }, y: { label: 'loss (log scale)', log: true },
        series: [{ name: 'true law', color: 'ink', width: 2, pts: xs.map((Nn) => [Nn, Lt(Nn)]), fn: T`$L=E+AN^{-\alpha}$, $E=${tn(E)}$, $\alpha=${tn(al)}$` },
          { name: 'measured', color: 'ink', mode: 'points', r: 4.5, pts, fn: T`8 small models with multiplicative noise ${tn(nS.val())}` },
          { name: 'straight line', color: 1, width: 2.2, dash: true, pts: xs.map((Nn) => [Nn, line(Nn)]), fn: T`$\log L$ fitted linearly in $\log N$: slope $${tn(f1.b)}$` },
          { name: 'with irreducible loss', color: 2, width: 2.2, dash: true, pts: xs.map((Nn) => [Nn, fit2(Nn)]), fn: T`$\hat E+\hat AN^{-\hat\alpha}$: $\hat E=${tn(bestE)}$, $\hat\alpha=${tn(-bestF.b)}$` }],
        vlines: [{ x: top, color: 'muted', fn: 'the largest model fitted' }, { x: far, color: 'accent', fn: '100 times larger: where the fits are compared' }] });
      const tv = Lt(far), e1 = (line(far) - tv) / tv, e2 = (fit2(far) - tv) / tv;
      out.say(T`At $N=${tn(far)}$ the true loss is ${num(tv, 3)}. The straight line predicts ${num(line(far), 3)} (${e1 >= 0 ? '+' : ''}${num(100 * e1, 1)}%), the fit with an irreducible loss ${num(fit2(far), 3)} (${e2 >= 0 ? '+' : ''}${num(100 * e2, 1)}%). ${E > 0.2 && e1 < 0 ? 'Ignoring the floor makes the line too steep, so it promises too low a loss.' : ''}`); });
  });
})();
