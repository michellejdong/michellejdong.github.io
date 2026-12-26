/* Figures for Part III: gradient descent on a quadratic, momentum, stochastic gradients, saddle points.
   Each figure lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, fmt = P.fmt, T = String.raw, tn = P.tn;
  const steps = (v) => (isFinite(v) ? String(v) : 'never');

  /* ---------- 7. Gradient descent on a quadratic ---------- */
  D.add('gd', {
    title: 'Gradient descent in a narrow valley',
    caption: 'The objective is $f(x,y)=\\tfrac12(x^2+\\kappa y^2)$, so $\\mu=1$, $L=\\kappa$ and the condition number is $\\kappa$. The step size is written as a multiple of $1/L$. Click the map to choose the starting point.',
    missions: [
      { id: 'diverge', text: 'Make gradient descent diverge.' },
      { id: 'fast', text: 'With $\\kappa=10$, shrink $f$ by a factor $10^6$ in 40 steps or fewer.' },
      { id: 'kappa', text: 'At step size $1/L$, by what factor does the step count grow when $\\kappa$ doubles from 10 to 20? (nearest whole number)', ask: { hint: 'factor', ok: (v) => Math.abs(v - 2) <= 0.3, miss: 'Not yet. Read the step count at both values of the condition number.' } }],
    build(api) {
      const KS = [1, 2, 5, 10, 20, 50, 100], st = { ki: 3, s: 1, x0: -2, y0: 1, W: 120 };
      const map = h('div'), c1 = h('div'), stats = U.stats([['eta', 'Step size'], ['rho', 'Contraction per step'], ['steps', 'Steps to shrink f by 10^6'], ['verdict', 'Verdict']]); let fld, ch;
      const draw = () => { const k = KS[st.ki], eta = st.s / k, f = (x, y) => 0.5 * (x * x + k * y * y), f0 = f(st.x0, st.y0) || 1e-300, W = st.W;
        const path = [[st.x0, st.y0]], vals = [[0, 1]]; let x = st.x0, y = st.y0, need = Infinity;
        for (let i = 1; i <= 3000; i++) { x *= 1 - eta; y *= 1 - eta * k; const v = f(x, y) / f0; if (i <= W) { path.push([x, y]); vals.push([i, A.clamp(v, 1e-30, 1e9)]); } if (v <= 1e-6 && !isFinite(need)) need = i; if (!isFinite(v) || v > 1e30) break; }
        const rho = Math.max(Math.abs(1 - eta), Math.abs(1 - eta * k));
        const fo = { title: 'Contours of f and the path of gradient descent', key: 'gd' + k, xmin: -2.4, xmax: 2.4, ymin: -1.6, ymax: 1.6, f, levels: [0.3, 0.6, 1, 1.5, 2, 2.6, 3.4, 4.5, 6, 9, 14].map((r) => 0.5 * r * r),
          fn: T`levels of $f(x,y)=\tfrac12(x^2+\kappa y^2)$, $\kappa=${k}$`, paths: [{ pts: path, color: 1, name: 'gradient descent', fn: T`$p_{t+1}=p_t-\eta\nabla f(p_t)$, $\eta=${tn(st.s)}/L$, $L=\kappa$; first ${Math.min(W, path.length - 1)} steps` }],
          marks: [{ x: st.x0, y: st.y0, label: 'start', color: 'ink', name: 'start', fn: T`$p_0=(${tn(st.x0)},${tn(st.y0)})$; click the map to move it` }, { x: 0, y: 0, label: 'minimum', color: 'accent', name: 'minimum', fn: T`$(0,0)$` }], onpick: (px, py) => { st.x0 = px; st.y0 = py; draw(); } };
        if (fld) fld.set(fo); else fld = P.field(map, fo);
        const co = { title: 'Loss against step', x: { label: 'step', min: 0, max: W }, y: { label: 'f / f(start)', log: true, min: 1e-8, max: 1e4 }, h: 240, hlines: [{ y: 1e-6, label: 'target', name: 'target', fn: T`$10^{-6}$` }],
          series: [{ name: 'gradient descent', color: 1, pts: vals, fn: T`$f(p_t)/f(p_0)$` }, { name: 'worst case', color: 'muted', dash: true, pts: M.range(W + 1, (i) => [i, A.clamp(Math.pow(rho, 2 * i), 1e-30, 1e9)]), fn: T`$\rho^{2t}$, $\rho=\max(|1-\eta|,|1-\eta\kappa|)=${tn(rho, 4)}$` }] };
        if (ch) ch.set(co); else ch = P.chart(c1, co);
        stats.set({ eta, rho, steps: steps(need), verdict: rho > 1 + 1e-12 ? 'diverges' : rho > 1 - 1e-12 ? 'stalls' : 'converges' });
        api.check('diverge', rho > 1 + 1e-9); api.check('fast', k === 10 && need <= 40); };
      api.el.append(U.groups(U.slider('gd', { id: 'k', sym: T`\kappa`, label: 'condition number', min: 0, max: KS.length - 1, step: 1, value: st.ki, fmt: (i) => String(KS[i]) }, (v) => { st.ki = v; draw(); }),
        U.slider('gd', { id: 's', sym: T`\eta L`, label: 'step size, in units of 1/L', min: 0.05, max: 2.2, step: 0.01, value: st.s, fmt: (v) => v.toFixed(2) }, (v) => { st.s = v; draw(); }),
        U.slider('gd', { id: 'w', label: 'Steps shown', min: 20, max: 400, step: 10, value: st.W }, (v) => { st.W = v; draw(); })), map, stats, c1); draw(); } });

  /* ---------- 8. Momentum ---------- */
  D.add('momentum', {
    title: 'Gradient descent, heavy ball and Nesterov on one quadratic',
    caption: 'A quadratic in twelve dimensions with eigenvalues spread between $\\mu=1$ and $L=\\kappa$. Gradient descent and Nesterov use step $1/L$; heavy ball uses $\\alpha=(1+\\sqrt\\beta)^2/L$. At $\\beta=0$ the three coincide.',
    missions: [
      { id: 'accel', text: 'With $\\kappa=100$, make heavy ball at least five times faster than gradient descent.' },
      { id: 'toomuch', text: 'Too much momentum: make heavy ball slower than gradient descent.' },
      { id: 'sqrt', text: 'Quadruple $\\kappa$ from 100 to 400, pressing the best-momentum button each time. By what factor does heavy ball\'s step count grow? (nearest whole number)', ask: { hint: 'factor', ok: (v) => Math.abs(v - 2) <= 0.35, miss: 'Not yet. Compare the two step counts for heavy ball.' } }],
    build(api) {
      const KS = [10, 25, 100, 400, 1600], WS = [50, 100, 200, 500, 1000, 2000], st = { ki: 2, beta: 0, wi: 3, hb: true, nag: true }, CAP = 30000, dim = 12;
      const c1 = h('div'), stats = U.stats([['gd', 'Steps, gradient descent'], ['hb', 'Steps, heavy ball'], ['nag', 'Steps, Nesterov'], ['bp', 'Best momentum, heavy ball'], ['bn', 'Best momentum, Nesterov']]); let ch, bS;
      const run = (k, beta, kind, W) => { const lam = M.range(dim, (i) => Math.pow(k, i / (dim - 1))), a = kind === 'hb' ? Math.pow(1 + Math.sqrt(beta), 2) / k : 1 / k, b = kind === 'gd' ? 0 : beta;
        const x = lam.map(() => 1), xp = x.slice(), f0 = lam.reduce((s0, l) => s0 + l, 0) / 2, pts = [[0, 1]]; let need = Infinity;
        for (let i = 1; i <= CAP; i++) { let f = 0; for (let j = 0; j < dim; j++) { const l = lam[j]; let nx; if (kind === 'nag') { const y = x[j] + b * (x[j] - xp[j]); nx = y - a * l * y; } else nx = x[j] - a * l * x[j] + b * (x[j] - xp[j]); xp[j] = x[j]; x[j] = nx; f += 0.5 * l * nx * nx; }
          const v = f / f0; if (i <= W) pts.push([i, A.clamp(v, 1e-30, 1e9)]); if (v <= 1e-6 && !isFinite(need)) need = i; if ((isFinite(need) && i >= W) || !isFinite(v) || v > 1e30) break; }
        return { pts, need }; };
      const best = (k) => { const r = (Math.sqrt(k) - 1) / (Math.sqrt(k) + 1); return { hb: r * r, nag: r }; };
      const draw = () => { const k = KS[st.ki], W = WS[st.wi], g = run(k, 0, 'gd', W), hb = run(k, st.beta, 'hb', W), ng = run(k, st.beta, 'nag', W), b = best(k), bt = tn(st.beta, 3);
        const o = { title: 'Loss against step for three methods', x: { label: 'step', min: 0, max: W }, y: { label: 'f / f(start)', log: true, min: 1e-8, max: 100 }, h: 310, hlines: [{ y: 1e-6, label: 'target', name: 'target', fn: T`$10^{-6}$` }],
          keyTop: [{ kind: 'none', name: 'function', fn: T`$f(x)=\sum_{j=1}^{12}\tfrac12\lambda_jx_j^2$, $\lambda_j=\kappa^{(j-1)/11}$ from $\mu=1$ to $L=\kappa=${k}$, $x_0=(1,\dots,1)$; each curve is $f(x_t)/f(x_0)$` }],
          series: [{ name: 'gradient descent', color: 1, pts: g.pts, fn: T`$x_{t+1}=x_t-\tfrac1L\nabla f(x_t)$` }]
            .concat(st.hb ? [{ name: 'heavy ball', color: 2, pts: hb.pts, fn: T`$x_{t+1}=x_t-\alpha\nabla f(x_t)+\beta(x_t-x_{t-1})$, $\alpha=(1+\sqrt\beta)^2/L$, $\beta=${bt}$` }] : [],
              st.nag ? [{ name: 'Nesterov', color: 3, pts: ng.pts, fn: T`$y_t=x_t+\beta(x_t-x_{t-1})$, $x_{t+1}=y_t-\tfrac1L\nabla f(y_t)$, $\beta=${bt}$` }] : []) };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ gd: steps(g.need), hb: steps(hb.need), nag: steps(ng.need), bp: b.hb.toFixed(3), bn: b.nag.toFixed(3) });
        api.check('accel', k === 100 && isFinite(hb.need) && g.need / hb.need >= 5); api.check('toomuch', st.beta > 0 && isFinite(g.need) && hb.need > g.need); };
      bS = U.slider('momentum', { id: 'beta', sym: T`\beta`, label: 'momentum', min: 0, max: 0.99, step: 0.001, value: st.beta, fmt: (v) => v.toFixed(3) }, (v) => { st.beta = v; draw(); });
      const setB = (v) => { st.beta = v; bS.set(v); draw(); };
      api.el.append(U.groups(U.slider('momentum', { id: 'k', sym: T`\kappa`, label: 'condition number', min: 0, max: KS.length - 1, step: 1, value: st.ki, fmt: (i) => String(KS[i]) }, (v) => { st.ki = v; draw(); }), bS,
        U.slider('momentum', { id: 'w', label: 'Steps shown', min: 0, max: WS.length - 1, step: 1, value: st.wi, fmt: (i) => String(WS[i]) }, (v) => { st.wi = v; draw(); }),
        U.check('momentum', { id: 'showhb', label: 'Show heavy ball', value: true }, (v) => { st.hb = v; draw(); }), U.check('momentum', { id: 'shownag', label: 'Show Nesterov', value: true }, (v) => { st.nag = v; draw(); }),
        U.button('Best momentum for heavy ball', () => setB(best(KS[st.ki]).hb)), U.button('Best momentum for Nesterov', () => setB(best(KS[st.ki]).nag)), U.button('No momentum', () => setB(0))), c1, stats); draw(); } });

  /* ---------- 9. Stochastic gradient descent ---------- */
  D.add('sgd', {
    title: 'Stochastic gradients: speed against the noise floor',
    caption: 'One-dimensional model $f(x)=\\tfrac12x^2$ started at $x_0=3$. With additive noise the stochastic gradient is $x+\\xi$, $\\xi$ of variance $\\sigma^2/b$ for batch size $b$ ($\\sigma^2=1$ at the start). In the interpolation model it is $\\bar a\\,x$ with $\\bar a$ the mean of $b$ samples of $a^2$, $a$ standard normal, so the noise vanishes at the minimizer. The expected loss is computed exactly; one random run is drawn beside it.',
    missions: [
      { id: 'budget', text: 'Reach expected loss below 0.001 at step 200 using at most 1,000 gradient evaluations (batch size times steps).' },
      { id: 'interp', text: 'Switch to the interpolation model. With batch size 1 and a constant step, get the expected loss below $10^{-8}$ at step 200.' },
      { id: 'unstable', text: 'Still in the interpolation model, find a step size below 2 at which the expected loss blows up.' }],
    build(api) {
      const BS = [1, 2, 4, 8, 16, 32, 64], K = 200, st = { eta: 0.3, bi: 0, sched: 'const', interp: false, seed: 1, s2: 1, one: true };
      const c1 = h('div'), stats = U.stats([['end', 'Expected loss at step 200'], ['floor', 'Noise floor'], ['evals', 'Gradient evaluations'], ['rho', 'Factor per step, at the start']]); let ch, sS;
      const draw = () => { sS.hidden = st.interp; const b = BS[st.bi], eta = (k) => (st.sched === 'const' ? st.eta : st.eta / (1 + st.eta * k)), r = M.rng(st.seed * 7919 + 5);
        const fac = (e) => (st.interp ? 1 - 2 * e + e * e * (1 + 2 / b) : (1 - e) * (1 - e)); let m = 9, x = 3; const exp = [[0, 4.5]], one = [[0, 4.5]];
        for (let k = 0; k < K; k++) { const e = eta(k); m = fac(e) * m + (st.interp ? 0 : e * e * st.s2 / b);
          if (st.interp) { let a = 0; for (let j = 0; j < b; j++) { const g = M.gauss(r); a += g * g; } x *= 1 - e * a / b; } else x = (1 - e) * x - e * Math.sqrt(st.s2 / b) * M.gauss(r);
          exp.push([k + 1, A.clamp(m / 2, 1e-30, 1e12)]); one.push([k + 1, A.clamp(x * x / 2, 1e-30, 1e12)]); }
        const floor = !st.interp && st.sched === 'const' && st.eta < 2 ? st.eta * st.s2 / (2 * b * (2 - st.eta)) : null;
        const rec = st.interp ? T`$x_{k+1}=(1-\eta_k\bar a_k)\,x_k$, $\bar a_k$ the mean of $b$ draws of $a^2$, $a\sim N(0,1)$` : T`$x_{k+1}=x_k-\eta_k(x_k+\xi_k)$, $\xi_k\sim N(0,\sigma^2/b)$, $\sigma^2=${tn(st.s2)}$`;
        const o = { title: 'Loss against step', x: { label: 'step', min: 0, max: K }, y: { label: 'loss', log: true, min: 1e-10, max: 1e3 }, h: 310, hlines: floor ? [{ y: floor, label: 'noise floor', name: 'noise floor', fn: T`$\dfrac{\eta\sigma^2}{2b(2-\eta)}$` }] : [],
          keyTop: [{ kind: 'none', name: 'recursion', fn: rec + T`, $x_0=3$, batch $b=${b}$, ` + (st.sched === 'const' ? T`$\eta_k=\eta=${tn(st.eta, 3)}$` : T`$\eta_k=\eta/(1+\eta k)$, $\eta=${tn(st.eta, 3)}$`) }],
          series: [{ name: 'expected loss', color: 1, pts: exp, fn: T`$\mathbb Ef(x_k)=\tfrac12\mathbb Ex_k^2$, computed exactly` }].concat(st.one ? [{ name: 'one run', color: 2, width: 1.3, pts: one, fn: T`$f(x_k)$ along one random run` }] : []) };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        const end = m / 2; stats.set({ end, floor: floor == null ? 'none' : floor, evals: U.count(K * b), rho: fac(st.eta) });
        api.check('budget', !st.interp && end < 1e-3 && K * b <= 1000); api.check('interp', st.interp && b === 1 && st.sched === 'const' && end < 1e-8); api.check('unstable', st.interp && st.eta < 2 && fac(st.eta) > 1 && st.sched === 'const'); };
      sS = U.slider('sgd', { id: 's2', sym: T`\sigma^2`, label: 'noise variance of one example', min: 0.1, max: 10, log: true, value: st.s2, fmt: (v) => v.toFixed(2) }, (v) => { st.s2 = v; draw(); });
      api.el.append(U.groups(U.slider('sgd', { id: 'eta', sym: T`\eta`, label: 'step size', min: 0.005, max: 1.5, log: true, value: st.eta, fmt: (v) => v.toFixed(3) }, (v) => { st.eta = v; draw(); }),
        U.slider('sgd', { id: 'b', sym: 'b', label: 'batch size', min: 0, max: BS.length - 1, step: 1, value: st.bi, fmt: (i) => String(BS[i]) }, (v) => { st.bi = v; draw(); }), sS,
        U.select('sgd', { id: 'sched', sym: T`\eta_k`, label: 'schedule', value: st.sched, options: [['const', 'constant step'], ['decay', 'decaying, step / (1 + step x k)']] }, (v) => { st.sched = v; draw(); }),
        U.check('sgd', { id: 'interp', sym: T`\bar a_kx_k`, label: 'interpolation model', value: false }, (v) => { st.interp = v; draw(); }), U.check('sgd', { id: 'one', label: 'Show one run', value: true }, (v) => { st.one = v; draw(); }),
        U.button('New run', () => { st.seed++; draw(); })), c1, stats); draw(); } });

  /* ---------- 10. Saddle points ---------- */
  D.add('saddles', {
    title: 'Leaving a saddle point',
    caption: 'The objective $f(x,y)=\\tfrac12x^2+\\tfrac14y^4-\\tfrac12y^2$ has a strict saddle at the origin and minima at $(0,\\pm1)$. Gradient descent started at height $y_0$ leaves the saddle after about $\\ln(1/|y_0|)/\\ln(1+\\eta)$ steps. Starting exactly on the line $y=0$ it never leaves. Click the map to choose a start.',
    missions: [
      { id: 'stuck', text: 'Start exactly on the ridge and watch gradient descent stop at the saddle.' },
      { id: 'noise', text: 'Keep that start and escape by switching on small random perturbations.' },
      { id: 'slow', text: 'Without perturbations and off the ridge, make the escape take more than 150 steps.' }],
    build(api) {
      const st = { eta: 0.1, x0: -1.6, y0: 1e-3, ridge: false, noise: false, seed: 1, rad: 0.01 }, f = (x, y) => 0.5 * x * x + 0.25 * y * y * y * y - 0.5 * y * y;
      const map = h('div'), c1 = h('div'), stats = U.stats([['esc', 'Steps to escape'], ['pred', 'Predicted'], ['end', 'Ends at'], ['loss', 'Loss at the end']]); let fld, ch, yS, rS;
      const draw = () => { rS.hidden = !st.noise; const y0 = st.ridge ? 0 : st.y0, r = M.rng(st.seed * 31 + 7), path = [[st.x0, y0]], ys = [[0, Math.abs(y0)]]; let x = st.x0, y = y0, esc = Infinity, last = -100;
        for (let k = 1; k <= 3000; k++) { const gx = x, gy = y * y * y - y; x -= st.eta * gx; y -= st.eta * gy;
          if (st.noise && Math.hypot(gx, gy) < 1e-3 && Math.abs(y) < 0.5 && k - last > 20) { const ang = 2 * Math.PI * r(), rad = st.rad * Math.sqrt(r()); x += rad * Math.cos(ang); y += rad * Math.sin(ang); last = k; }
          if (k <= 400) path.push([x, y]); ys.push([k, Math.abs(y)]); if (Math.abs(y) > 0.5 && !isFinite(esc)) esc = k; }
        const pred = y0 !== 0 && Math.abs(y0) < 0.5 ? Math.log(0.5 / Math.abs(y0)) / Math.log(1 + st.eta) : null, W = Math.max(60, Math.min(3000, Math.ceil((isFinite(esc) ? esc : 300) * 1.4)));
        const fo = { title: 'Contours of f and the path of gradient descent', key: 'saddle', xmin: -2, xmax: 2, ymin: -1.6, ymax: 1.6, f, levels: [-0.24, -0.2, -0.12, -0.04, 0, 0.08, 0.25, 0.5, 0.9, 1.4, 2], fn: T`levels of $f(x,y)=\tfrac12x^2+\tfrac14y^4-\tfrac12y^2$`,
          paths: [{ pts: path, color: 1, dots: false, name: 'gradient descent', fn: T`$p_{t+1}=p_t-\eta\nabla f(p_t)$, $\eta=${tn(st.eta)}$` + (st.noise ? T`, plus a uniform kick of radius $r=${tn(st.rad, 3)}$ when $\|\nabla f\|<10^{-3}$` : '') }],
          marks: [{ x: 0, y: 0, label: 'saddle', color: 2, name: 'saddle', fn: T`$(0,0)$` }, { x: 0, y: 1, label: 'minimum', color: 'accent', name: 'minima', fn: T`$(0,\pm1)$` }, { x: 0, y: -1, label: 'minimum', color: 'accent' }, { x: st.x0, y: y0, label: 'start', color: 'ink', name: 'start', fn: T`$(x_0,y_0)=(${tn(st.x0)},${P.tn(y0, 12)})$` }],
          onpick: (px, py) => { st.x0 = px; st.y0 = py === 0 ? 1e-12 : py; st.ridge = false; rB.querySelector('input').checked = false; yS.set(A.clamp(Math.abs(st.y0), 1e-12, 1)); draw(); } };
        if (fld) fld.set(fo); else fld = P.field(map, fo);
        const co = { title: 'Distance from the ridge against step', x: { label: 'step', min: 0, max: W }, y: { label: '|y|', log: true, min: 1e-13, max: 10 }, h: 240, hlines: [{ y: 0.5, label: 'escaped', name: 'escaped', fn: T`$|y|=0.5$` }],
          series: [{ name: 'gradient descent', color: 1, pts: ys.slice(0, W + 1).map((p) => [p[0], Math.max(p[1], 1e-13)]), fn: T`$|y_t|$ along the path` }].concat(pred != null && !st.noise ? [{ name: 'prediction', color: 'muted', dash: true, pts: M.range(Math.min(W, Math.ceil(pred)) + 1, (k) => [k, Math.min(Math.abs(y0) * Math.pow(1 + st.eta, k), 0.5)]), fn: T`$|y_0|(1+\eta)^t$, from the linearization at the saddle` }] : []) };
        if (ch) ch.set(co); else ch = P.chart(c1, co);
        stats.set({ esc: steps(esc), pred: pred == null ? 'never' : fmt(Math.round(pred)), end: Math.abs(y) > 0.9 ? 'a minimum' : Math.abs(y) < 0.05 && Math.abs(x) < 0.05 ? 'the saddle' : 'still moving', loss: f(x, y) });
        api.check('stuck', st.ridge && !st.noise && !isFinite(esc)); api.check('noise', st.ridge && st.noise && isFinite(esc)); api.check('slow', !st.ridge && !st.noise && isFinite(esc) && esc > 150); };
      yS = U.slider('saddles', { id: 'y0', sym: '|y_0|', label: 'starting height', min: 1e-12, max: 1, log: true, value: st.y0, fmt: (v) => v.toExponential(1) }, (v) => { st.y0 = (st.y0 < 0 ? -1 : 1) * v; draw(); });
      rS = U.slider('saddles', { id: 'rad', sym: 'r', label: 'radius of the kicks', min: 0.001, max: 0.1, log: true, value: st.rad, fmt: (v) => v.toFixed(3) }, (v) => { st.rad = v; draw(); });
      const rB = U.check('saddles', { id: 'ridge', sym: 'y_0=0', label: 'start exactly on the ridge', value: false }, (v) => { st.ridge = v; draw(); });
      api.el.append(U.groups(U.slider('saddles', { id: 'eta', sym: T`\eta`, label: 'step size', min: 0.02, max: 0.5, step: 0.01, value: st.eta, fmt: (v) => v.toFixed(2) }, (v) => { st.eta = v; draw(); }), yS, rB,
        U.check('saddles', { id: 'noise', sym: T`\xi_t`, label: 'add small random perturbations', value: false }, (v) => { st.noise = v; draw(); }), rS, U.button('New random kicks', () => { st.seed++; draw(); })), map, stats, c1); draw(); } });
})();
