/* Interactive comparisons on the Generations page: one per lineage where a live experiment says more than the map.
   Same kit as the diagrams in the notes (js/ix-core.js): formal variables apart from the other settings, a "Plotted"
   key with the formulas, a readout with the numbers, and a "How to read this plot" box (reading notes below). */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, T = String.raw;
  const num = I.num, tn = P.tn, lin = I.lin;
  A.genLive = A.genLive || {};

  /* ---------- optimizers: three generations on one landscape ---------- */
  const LAND = {
    valley: { name: 'a narrow tilted valley', box: [-3, 3, -2.2, 2.2], start: [-2.6, 1.7], min: [0, 0], eta: 0.04, L: 20,
      f: (x, y) => { const u = 0.88 * x + 0.47 * y, v = -0.47 * x + 0.88 * y; return 0.5 * (u * u + 20 * v * v); },
      g: (x, y) => { const u = 0.88 * x + 0.47 * y, v = -0.47 * x + 0.88 * y, gu = u, gv = 20 * v; return [0.88 * gu - 0.47 * gv, 0.47 * gu + 0.88 * gv]; },
      tex: T`$f=\tfrac12(u^2+20v^2)$, $(u,v)$ the axes turned by $28^\circ$`, levels: [0.05, 0.2, 0.6, 1.5, 3, 6, 12, 24, 40] },
    banana: { name: 'a curved valley (Rosenbrock)', box: [-2, 2, -1, 3], start: [-1.5, 2.2], min: [1, 1], eta: 0.008, L: 60,
      f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 20 * x * (y - x * x), 10 * (y - x * x)],
      tex: T`$f=(1-x)^2+5(y-x^2)^2$`, levels: [0.03, 0.1, 0.3, 0.7, 1.5, 3, 6, 10, 16, 25] },
    saddle: { name: 'a saddle between two minima', box: [-2, 2, -1.8, 1.8], start: [1.7, 0.03], min: [0, 1], eta: 0.1, L: 3, fmin: -0.25,
      f: (x, y) => 0.5 * x * x - 0.5 * y * y + 0.25 * y ** 4, g: (x, y) => [x, -y + y ** 3],
      tex: T`$f=\tfrac12x^2-\tfrac12y^2+\tfrac14y^4$`, levels: [-0.2, -0.1, 0, 0.15, 0.4, 0.8, 1.4, 2.2] } };
  const run = (Ld, method, eta, T0) => { let p = Ld.start.slice(), v = [0, 0], m = [0, 0], s2 = [0, 0]; const pts = [p.slice()], gap = [[0, Ld.f(p[0], p[1]) - (Ld.fmin || 0)]]; let dead = false;
    for (let t = 1; t <= T0; t++) { let g;
      if (method === 'gd') { g = Ld.g(p[0], p[1]); p = [p[0] - eta * g[0], p[1] - eta * g[1]]; }
      else if (method === 'nag') { const la = [p[0] + 0.9 * v[0], p[1] + 0.9 * v[1]]; g = Ld.g(la[0], la[1]); v = [0.9 * v[0] - eta * g[0], 0.9 * v[1] - eta * g[1]]; p = [p[0] + v[0], p[1] + v[1]]; }
      else { g = Ld.g(p[0], p[1]); m = [0.9 * m[0] + 0.1 * g[0], 0.9 * m[1] + 0.1 * g[1]]; s2 = [0.999 * s2[0] + 0.001 * g[0] * g[0], 0.999 * s2[1] + 0.001 * g[1] * g[1]];
        const c1 = 1 - Math.pow(0.9, t), c2 = 1 - Math.pow(0.999, t); p = [p[0] - eta * (m[0] / c1) / (Math.sqrt(s2[0] / c2) + 1e-8), p[1] - eta * (m[1] / c1) / (Math.sqrt(s2[1] / c2) + 1e-8)]; }
      if (!isFinite(p[0]) || !isFinite(p[1]) || Math.abs(p[0]) > 50 || Math.abs(p[1]) > 50) { dead = true; break; }
      pts.push(p.slice()); gap.push([t, Math.max(1e-12, Ld.f(p[0], p[1]) - (Ld.fmin || 0))]); }
    return { pts, gap, dead, end: p }; };
  I.add('gl-optimizers', (host, k) => {
    let land = 'valley';
    const eta = k.slider({ id: 'eta', sym: T`\eta`, label: 'learning rate', min: 0.001, max: 0.5, value: 0.04, log: true, step: 0.0001 }),
      TS = k.slider({ id: 'T', label: 'Steps', min: 10, max: 300, step: 10, value: 100, int: true });
    const pick = k.seg('Landscape', [['valley', 'Valley'], ['banana', 'Curved valley'], ['saddle', 'Saddle']], land, (v) => { land = v; eta.set(LAND[v].eta); });
    k.row(eta, TS, pick); const fld = k.field({ h: 340, w: 640 }), ch = k.chart({ h: 230 }), out = k.read();
    k.on(() => { const Ld = LAND[land], e = eta.val(), T0 = TS.val(), runs = [['gd', 'gradient descent (1847)', 1], ['nag', 'Nesterov momentum (1983)', 2], ['adam', 'Adam (2014)', 3]].map(([id, name, c]) => Object.assign({ id, name, c }, run(Ld, id, e, T0)));
      const FN = { gd: T`$x_{t+1}=x_t-\eta\nabla f(x_t)$`, nag: T`$v_{t+1}=0.9v_t-\eta\nabla f(x_t+0.9v_t)$, $x_{t+1}=x_t+v_{t+1}$`, adam: T`$x_{t+1}=x_t-\eta\,\hat m_t/(\sqrt{\hat s_t}+\epsilon)$, $\beta_1=0.9$, $\beta_2=0.999$` };
      fld.set({ title: 'Paths of three optimizers on ' + Ld.name, key: 'ls', xmin: Ld.box[0], xmax: Ld.box[1], ymin: Ld.box[2], ymax: Ld.box[3], f: Ld.f, levels: Ld.levels, fnName: 'contour lines', fn: T`levels of ` + Ld.tex,
        paths: runs.map((r) => ({ pts: r.pts, color: r.c, dots: false, name: r.name + (r.dead ? ', diverged' : ''), fn: FN[r.id] + T`, $\eta=${tn(e, 3)}$` })),
        marks: [{ x: Ld.min[0], y: Ld.min[1], label: 'minimum', name: 'a minimum', fn: T`$f=${Ld.fmin || 0}$` }, { x: Ld.start[0], y: Ld.start[1], label: 'start', name: 'start', fn: T`$x_0=(${Ld.start[0]},\,${Ld.start[1]})$` }] });
      ch.set({ title: 'Loss above the minimum, step by step', x: { label: 'step t', min: 0, max: T0 }, y: { label: 'f(x_t) - f*', log: true, min: 1e-8, max: Math.max(10, ...runs.map((r) => r.gap[0][1])) },
        series: runs.map((r) => ({ name: r.name, color: r.c, width: 2.2, pts: r.gap, fn: T`$f(x_t)-f^\star$` })) });
      const fin = runs.map((r) => r.dead ? r.name + ' **diverged**' : r.name + ' ends at **' + num(r.gap[r.gap.length - 1][1], 4) + '**');
      out.say(fin.join('; ') + T` above the minimum after ${T0} steps at $\eta=${tn(e, 3)}$. ` + (land === 'valley' ? T`Gradient descent must keep $\eta<2/L=0.1$ for the steep direction and then crawls along the flat one; momentum carries speed along the valley; Adam rescales each coordinate, which helps less here because the valley is tilted.`
        : land === 'banana' ? 'The valley bends, so a direction that was good soon is not: momentum overshoots the bend, and Adam\'s per-coordinate steps of about η move it along at a steady pace.'
          : 'Started almost on the ridge of the saddle, gradient descent leaves it only as fast as the tiny sideways gradient grows; momentum and Adam leave much sooner.')); });
  });
  A.genLive.optimizers = { id: 'gl-optimizers', caption: T`Gradient descent, Nesterov momentum and Adam from the same start with the same learning rate. Change the landscape and the rate: no generation wins everywhere.` };

  /* ---------- training ingredients: activation functions and their slopes ---------- */
  const SQ2 = Math.SQRT2, phiN = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), PhiN = (z) => 0.5 * (1 + erf(z / SQ2));
  function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
  const sig = (z) => 1 / (1 + Math.exp(-z));
  const ACT = { sigmoid: ['sigmoid (1980s)', sig, (z) => sig(z) * (1 - sig(z)), T`\sigma(z)=1/(1+e^{-z})`], tanh: ['tanh', Math.tanh, (z) => 1 - Math.tanh(z) ** 2, T`\tanh z`],
    relu: ['ReLU (2010)', (z) => Math.max(0, z), (z) => (z > 0 ? 1 : 0), T`\max(0,z)`], leaky: ['leaky ReLU (2013)', (z) => (z > 0 ? z : 0.1 * z), (z) => (z > 0 ? 1 : 0.1), T`\max(0.1z,z)`],
    elu: ['ELU (2015)', (z) => (z > 0 ? z : Math.expm1(z)), (z) => (z > 0 ? 1 : Math.exp(z)), T`z\ (z>0),\ e^z-1\ (z\le0)`], gelu: ['GELU (2016)', (z) => z * PhiN(z), (z) => PhiN(z) + z * phiN(z), T`z\,\Phi(z)`],
    silu: ['SiLU (2017)', (z) => z * sig(z), (z) => sig(z) * (1 + z * (1 - sig(z))), T`z\,\sigma(z)`] };
  const GROUPS = { classic: ['sigmoid', 'tanh', 'relu'], smooth: ['relu', 'gelu', 'silu'], rect: ['relu', 'leaky', 'elu'] };
  const gainOf = (fd) => { const zs = lin(-8, 8, 1601); return I.mean(zs, (z) => fd(z) ** 2 * phiN(z)) * 16; };
  I.add('gl-ingredients', (host, k) => {
    let grp = 'classic', what = 'value';
    const z0 = k.slider({ id: 'z', sym: 'z', label: 'input to the unit', min: -4, max: 4, step: 0.05, value: -1.5 });
    k.row(z0, k.seg('Compare', [['classic', 'Sigmoid, tanh, ReLU'], ['smooth', 'ReLU, GELU, SiLU'], ['rect', 'ReLU, leaky, ELU']], grp, (v) => { grp = v; }),
      k.seg('Show', [['value', 'The function'], ['slope', 'Its slope']], what, (v) => { what = v; }));
    const ch = k.chart({ h: 270 }), out = k.read();
    k.on(() => { const ids = GROUPS[grp], zs = lin(-4, 4, 321), z = z0.val();
      ch.set({ title: what === 'value' ? 'Three activation functions' : 'Their slopes, the factor each unit puts on a backpropagated gradient', x: { label: 'z', min: -4, max: 4 }, y: what === 'value' ? { min: -1.5, max: 4 } : { min: -0.2, max: 1.25 },
        series: ids.map((id, i) => { const a = ACT[id]; return { name: a[0], color: i + 1, width: 2.4, pts: zs.map((x) => [x, (what === 'value' ? a[1] : a[2])(x)]), fn: what === 'value' ? '$' + a[3] + '$' : T`slope of $` + a[3] + '$' }; }),
        vlines: [{ x: z, label: 'z', name: 'the input you chose', fn: T`$z=${tn(z, 2)}$` }] });
      out.say(ids.map((id) => { const a = ACT[id]; return a[0] + T`: value ${num(a[1](z), 3)}, slope **${num(a[2](z), 3)}**, mean squared slope $\mathbb E[\phi'(Z)^2]=${num(gainOf(a[2]), 3)}$`; }).join('; ') +
        T`. With $Z\sim N(0,1)$, that mean is the factor by which each layer scales the squared gradient: the sigmoid's $0.045$ makes gradients vanish within a few layers, which is the problem ReLU's $0.5$ (doubled by He's initialization) and its smooth successors fixed.`); });
  });
  A.genLive.ingredients = { id: 'gl-ingredients', caption: T`Activations of three generations, and their slopes. The slope multiplies every gradient that passes the unit, which is why the move from sigmoids to rectifiers mattered.` };

  /* ---------- generalization: double descent in least squares with weak features ---------- */
  /* y = x . beta + noise with x ~ N(0, I) in R^300 and the signal spread evenly over all 300 coordinates; the model
     uses the first p coordinates and the minimum-norm (or ridge) least-squares fit on n = 30 examples, averaged over
     six draws of the data. Its test error, beyond the noise, is ||beta_hat - beta||^2 in closed form. */
  const DD = (() => { const r = M.rng(7), n = 30, D = 300, draws = 6, beta = M.range(D, () => 1 / Math.sqrt(D));
    return { n, D, beta, X: M.range(draws, () => M.range(n, () => M.range(D, () => M.gauss(r)))), E: M.range(draws, () => M.range(n, () => M.gauss(r))) }; })();
  const DPS = [2, 4, 6, 8, 10, 13, 16, 20, 24, 27, 29, 30, 31, 33, 36, 40, 48, 60, 80, 110, 150, 200, 250, 300];
  const ddCurve = (noise, lam) => { const { n, D, beta, X, E } = DD;
    return DPS.map((p) => { let te = 0, tr = 0; X.forEach((Xd, d) => { const y = Xd.map((x, i) => x.reduce((t, v, j) => t + v * beta[j], 0) + noise * E[d][i]), Z = Xd.map((x) => x.slice(0, p)); let a;
        if (p <= n) { const G = M.range(p, (i) => M.range(p, (j) => Z.reduce((t, z) => t + z[i] * z[j], 0) + (i === j ? lam + 1e-9 : 0))), b = M.range(p, (i) => Z.reduce((t, z, q) => t + z[i] * y[q], 0)); a = M.solve(G, b); }
        else { const K = M.range(n, (i) => M.range(n, (j) => Z[i].reduce((t, v, q) => t + v * Z[j][q], 0) + (i === j ? lam + 1e-9 : 0))), c = M.solve(K, y); a = M.range(p, (q) => Z.reduce((t, z, i) => t + z[q] * c[i], 0)); }
        let err = 0; for (let j = 0; j < D; j++) err += ((j < p ? a[j] : 0) - beta[j]) ** 2; te += err; tr += Z.reduce((t, z, i) => t + (z.reduce((s2, v, q) => s2 + v * a[q], 0) - y[i]) ** 2, 0) / n; });
      return { p, test: Math.min(1e4, te / X.length), train: tr / X.length }; }); };
  I.add('gl-generalization', (host, k) => {
    const nz = k.slider({ id: 's', sym: T`\sigma`, label: 'label noise', min: 0, max: 1, step: 0.05, value: 0.3 }), lam = k.slider({ id: 'l', sym: T`\lambda`, label: 'ridge penalty', min: 1e-6, max: 30, value: 1e-6, log: true, step: 1e-7 });
    k.row(nz, lam); const ch = k.chart({ h: 280 }), out = k.read();
    k.on(() => { const c = ddCurve(nz.val(), lam.val()), under = c.filter((q) => q.p < DD.n), best = under.reduce((b, q) => (q.test < b.test ? q : b)), at = c.find((q) => q.p === DD.n), big = c[c.length - 1];
      ch.set({ title: 'Test and training error of least squares against the number of features used', x: { label: 'features used p', log: true, min: 2, max: 300 }, y: { label: 'error', log: true, min: 1e-3, max: 1e4 },
        series: [{ name: 'test error', color: 1, width: 2.5, mode: 'both', r: 3, pts: c.map((q) => [q.p, Math.max(1e-3, q.test)]), fn: T`$\|\hat\beta-\beta\|^2$, the test error beyond the noise` },
          { name: 'training error', color: 'muted', width: 2, pts: c.map((q) => [q.p, Math.max(1e-3, q.train)]), fn: T`$\frac1n\sum_i(x_i\cdot\hat\beta-y_i)^2$, $n=30$ (shown at 0.001 when it is 0)` }],
        hlines: [{ y: 1, name: 'predicting 0', label: 'predict 0', fn: T`$\|\beta\|^2=1$` }],
        vlines: [{ x: DD.n, label: 'p = n', name: 'interpolation threshold', fn: T`$p=n=30$: just enough features to fit every label` }] });
      const tail = big.test < best.test ? T` — below the best of the classical regime, ${num(best.test, 3)} at $p=${best.p}$.` : T`; the best of the classical regime is ${num(best.test, 3)} at $p=${best.p}$.`;
      out.say(T`At $p=n=30$ the test error is **${num(at.test, 3)}**; with all ${big.p} features it is ${num(big.test, 3)}` + tail + ' ' + (lam.val() < 1e-2 ? T`Without a penalty the fit must interpolate once $p\ge n$, and near $p=n$ it does so with huge weights: the peak. Beyond it the minimum-norm interpolant spreads its weight over many weak features and the error falls again: double descent (Belkin, Hsu and Xu 2019; Hastie et al. 2019).` : T`A ridge penalty $\lambda=${tn(lam.val(), 2)}$ caps the weights and shrinks the peak; a well-tuned one removes it (Nakkiran et al. 2020).`)); });
  });
  A.genLive.generalization = { id: 'gl-generalization', caption: T`The classical U-curve and the double descent that broke it, in least squares with many weak features. Raise the noise to raise the peak, then add a ridge penalty to flatten it.` };

  /* ---------- generative models: a density blurred by noise, and its score ---------- */
  const MIX = [[-2.2, 0.35, 0.3], [0.3, 0.25, 0.25], [2.1, 0.5, 0.45]];   /* mean, standard deviation, weight */
  const dens = (x, sg) => MIX.reduce((t, [m, s, w]) => { const v = s * s + sg * sg; return t + w * Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v); }, 0);
  const score = (x, sg) => { let a = 0, b = 0; MIX.forEach(([m, s, w]) => { const v = s * s + sg * sg, q = w * Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v); a += q * (m - x) / v; b += q; }); return a / b; };
  I.add('gl-generative', (host, k) => {
    const sg = k.slider({ id: 's', sym: T`\sigma`, label: 'noise level', min: 0.02, max: 3, value: 0.6, log: true, step: 0.001 }), cl = k.check({ id: 'c', label: 'Show the clean data density', value: true });
    k.row(sg, cl); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const s0 = sg.val(), xs = lin(-5, 5, 401), d = xs.map((x) => [x, dens(x, s0)]); let modes = 0; for (let i = 1; i < d.length - 1; i++) if (d[i][1] > d[i - 1][1] && d[i][1] >= d[i + 1][1]) modes++;
      c1.set({ title: 'The data density blurred by noise', x: { label: 'x', min: -5, max: 5 }, y: { min: 0, max: 1.05 * Math.max(...xs.map((x) => dens(x, 0.02))) },
        series: (cl.val() ? [{ name: 'clean data', color: 'muted', width: 1.6, dash: true, pts: xs.map((x) => [x, dens(x, 0)]), fn: T`$p(x)$, three Gaussians` }] : []).concat([{ name: 'blurred', color: 1, width: 2.5, pts: d, fn: T`$p_\sigma=p*N(0,\sigma^2)$, $\sigma=${tn(s0, 2)}$` }]) });
      c2.set({ title: 'Its score, the direction that raises the density', x: { label: 'x', min: -5, max: 5 }, y: { min: -6, max: 6 },
        series: [{ name: 'score', color: 2, width: 2.5, pts: xs.map((x) => [x, Math.max(-6, Math.min(6, score(x, s0)))]), fn: T`$\nabla\log p_\sigma(x)$` }], hlines: [{ y: 0, name: 'zero', fn: '$0$' }] });
      out.say(T`At $\sigma=${tn(s0, 2)}$ the blurred density has **${modes}** mode${modes > 1 ? 's' : ''}. ` + (modes >= 3 ? 'The score points into the nearest mode: sampling with it alone rarely crosses between modes.' : modes === 2 ? 'Two modes have merged: the score now carries points across the gap between them.' : 'One broad mode: the score pulls everything toward the middle, so samples spread over the whole range. A diffusion model starts here and lowers σ step by step, the trick behind annealed Langevin dynamics.')); });
  });
  A.genLive.generative = { id: 'gl-generative', caption: T`What a score-based model learns: the score of the data blurred at each noise level. Large noise merges the modes so that samples can move between them; small noise restores the detail.` };

  /* reading notes, in the format of data/reading.js */
  const R = A.reading && A.reading.ix; if (R) {
    R['gl-optimizers'] = { axes: [['x', 'y'], ['the step t', 'the loss above the minimum, on a log scale']],
      see: 'Top: contour lines of the loss, the start, a minimum, and the path of each optimizer. Bottom: how far above the minimum each one is after each step.',
      means: 'On the tilted valley, gradient descent needs a small rate for the steep direction and then crawls along the flat one, and momentum is the classic fix. Adam rescales each coordinate, which pays when the scales are axis-aligned. A rate that suits one method can make another diverge.' };
    R['gl-ingredients'] = { axes: [['the input z of a unit', 'the activation, or its slope']], see: 'Three activation functions (or their slopes) and a dashed line at the input you choose; the readout gives the values there and the mean squared slope for a standard normal input.',
      means: 'A slope below 1 shrinks the gradient at every layer it passes. Sigmoids have slope at most 0.25 and vanish in deep networks; rectifiers keep slope 1 on half the inputs, and GELU and SiLU smooth the corner while keeping that.' };
    R['gl-generalization'] = { axes: [['the number of features used p, on a log scale', 'error, on a log scale']], see: 'The test error (blue dots) and the training error (gray) of least squares on the first p of 300 features, each carrying a small share of the signal, fitted to 30 noisy examples; the dashed lines mark p = n = 30 and the error of predicting 0.',
      means: T`Below $p=n$ more features first help little and then hurt: the classical U, ending in a peak at $p=n$, where the fit interpolates the noise with huge weights. Beyond it the minimum-norm interpolant shares the weight among many features and the error falls again, here below the best small model: double descent. A ridge penalty flattens the peak.` };
    R['gl-generative'] = { axes: [['x', 'the density'], ['x', 'the score']], see: 'Left: a density made of three Gaussians (dashed) and the same density blurred by Gaussian noise of level σ. Right: the score of the blurred density.',
      means: 'Blurring merges modes, so the score at large noise carries points across the gaps; at small noise it points into the nearest mode. Diffusion models learn the score at every level and sample from large noise down to small.' };
  }
})();
