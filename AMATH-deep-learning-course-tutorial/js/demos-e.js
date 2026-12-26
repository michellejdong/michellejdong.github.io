/* Figures for Part VI: wide networks against their linearization, the interpolant an algorithm returns, signals and
   gradients at initialization, and sampling by reversing noise. Numerics in js/num6.js. */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, T = String.raw, tn = P.tn, N6 = window.Num6;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fmtE = (v) => (isFinite(v) ? P.fmt(v) : 'diverged');

  /* ---------- 19. Wide networks train like their linearization ---------- */
  D.add('ntktrain', {
    title: 'Wide networks train like their linearization',
    caption: 'A two-layer tanh network $F(x)=\\alpha\\bigl(g(x;\\theta)-g(x;\\theta_0)\\bigr)$ with $g(x;\\theta)=\\frac1{\\sqrt m}\\sum_{j=1}^ma_j\\tanh(w_jx+b_j)$, trained by 400 steps of gradient descent on $\\frac1{2\\alpha^2}\\sum_i\\bigl(F(x_i)-y_i\\bigr)^2$ to fit 8 points of $\\sin(2.5x)$, with step $1/\\lambda_{\\max}$ of the kernel at initialization. The linearized model takes the same steps: it is kernel regression with the neural tangent kernel at initialization.',
    missions: [
      { id: 'match', text: 'Make the network agree with its linearized model everywhere on the plot, to within 0.01.' },
      { id: 'still', text: 'Train it while its weights move by less than 1% of their size.' },
      { id: 'rich', text: 'Make the features move: change the kernel by more than 50% during training.' }],
    build(api) {
      const X = [-0.9, -0.65, -0.4, -0.15, 0.1, 0.35, 0.6, 0.85], Y = X.map((x) => Math.sin(2.5 * x)), grid = lin(-1.2, 1.2, 97), S = 400, st = { m: 16, a: 1, seed: 7 };
      const c1 = h('div'), c2 = h('div'), stats = U.stats([['loss', 'Training loss'], ['gap', 'Largest gap to the linearized model'], ['move', 'Relative change of the weights'], ['kch', 'Relative change of the kernel']]); let ch1, ch2;
      const draw = () => {
        const net0 = N6.net2(st.m, st.seed, 'tanh'), K0 = N6.gram((p, q) => N6.ntkEmp(net0, p, q), X), eta = 1 / N6.eigSym(K0).vals[0];
        const tr = N6.train2(net0, X, Y, st.a, S, eta), kg = N6.kernelGD(K0, Y, eta, S), flin = (x) => X.reduce((t, xi, i) => t + N6.ntkEmp(net0, x, xi) * kg.beta[i], 0);
        const lossLin = lin(0, S, 81).map((s) => [s, Math.max(1e-12, 0.5 * kg.vals.reduce((t, l, i) => t + Math.pow(1 - eta * l, 2 * s) * kg.c[i] * kg.c[i], 0))]);
        const FL = grid.map(flin), FN = tr.diverged ? null : grid.map((x) => tr.F(x)), gap = FN ? Math.max(...FN.map((v, i) => Math.abs(v - FL[i]))) : Infinity;
        let kch = Infinity, move = Infinity; if (!tr.diverged) { const K1 = N6.gram((p, q) => N6.ntkEmp(tr.net, p, q), X); let dk = 0, sk = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { dk += (K1[i][j] - K0[i][j]) ** 2; sk += K0[i][j] ** 2; } kch = Math.sqrt(dk / sk); move = N6.paramDist(tr.net, net0); }
        const series = [{ name: 'linearized model', color: 2, width: 2.5, dash: true, pts: grid.map((x, i) => [x, FL[i]]), fn: T`$F_{\mathrm{lin}}(x)=\Theta_0(x,X)\,\beta$, kernel gradient descent for ${S}$ steps` }];
        if (FN) series.unshift({ name: 'network', color: 1, width: 2.5, pts: grid.map((x, i) => [x, Math.max(-3, Math.min(3, FN[i]))]), fn: T`$F(x)$ after ${S} steps, $m=${st.m}$, $\alpha=${tn(st.a)}$` });
        series.push({ name: 'data', color: 'ink', mode: 'points', r: 4, pts: X.map((x, i) => [x, Y[i]]), fn: T`$y_i=\sin(2.5x_i)$, 8 points` });
        const o1 = { title: 'The trained network and its linearized model', x: { label: 'input x', min: -1.2, max: 1.2 }, y: { label: 'output', min: -2, max: 2 }, series };
        const o2 = { title: 'Training loss of the network and of the linearized model', x: { label: 'step', min: 0, max: S }, y: { label: 'loss', log: true, min: 1e-6, max: 100 },
          series: [{ name: 'linearized model', color: 2, dash: true, pts: lossLin, fn: T`$\frac12\sum_k(1-\eta\lambda_k)^{2s}c_k^2$` }].concat(tr.diverged ? [] : [{ name: 'network', color: 1, width: 2.5, pts: tr.loss.map((v, s) => [s, Math.max(1e-12, v)]).filter((p, s) => s % 5 === 0 || s === S), fn: T`$\frac12\sum_i\bigl(F(x_i)-y_i\bigr)^2$` }]) };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ loss: tr.diverged ? 'diverged' : fmtE(tr.loss[S]), gap: fmtE(gap), move: fmtE(move), kch: fmtE(kch) });
        api.check('match', gap < 0.01); api.check('still', move < 0.01); api.check('rich', isFinite(kch) && kch > 0.5); };
      api.el.append(U.groups(U.slider('ntktrain', { id: 'm', sym: 'm', label: 'width', min: 8, max: 1030, step: Math.log10(2) / 4, log: true, int: true, value: st.m }, (v) => { st.m = v; draw(); }),
        U.slider('ntktrain', { id: 'a', sym: T`\alpha`, label: 'output scale', min: 0.1, max: 100, log: true, value: st.a }, (v) => { st.a = v; draw(); }),
        U.button('New network', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- 20. Which interpolant? ---------- */
  D.add('interpolants', {
    title: 'Which interpolant?',
    caption: 'Twenty noiseless measurements $y=Xw^\\star$ of a vector $w^\\star\\in\\mathbb R^{40}$ with three nonzero entries, $X$ Gaussian. Both methods fit the data exactly; they differ in which of the many interpolants they return. Gradient descent from $w_0=s\\,g$, with $g$ a fixed random vector, returns the interpolant closest to $w_0$. The diagonal network $w=u\\odot u-v\\odot v$ started at $u=v=s\\mathbf 1$ returns the minimizer of $Q_\\alpha$ with $\\alpha=s$, computed exactly.',
    missions: [
      { id: 'l2', text: 'Make gradient descent return the minimum-$\\ell_2$-norm interpolant: within $10^{-3}$ of it.' },
      { id: 'sparse', text: 'Recover the sparse truth with the diagonal network: an error below 0.02.' },
      { id: 'kernel', text: 'Make the diagonal network behave like gradient descent from zero: within 0.01 of the minimum-$\\ell_2$-norm interpolant.' }],
    build(api) {
      const st = { alg: 'gd', s: 1, seed: 11 }, c1 = h('div'), stats = U.stats([['err', 'Error to the truth'], ['dmin', 'Distance to the minimum-norm interpolant'], ['l1', 'Sum of absolute values'], ['l2', 'Euclidean norm']]); let ch, prob = null;
      const make = () => { const r = M.rng(st.seed), d = 40, n = 20, X = M.range(n, () => M.range(d, () => M.gauss(r))), wt = new Array(d).fill(0); wt[3] = 1.5; wt[17] = -1; wt[29] = 0.8;
        const y = X.map((row) => N6.dot(row, wt)), g = M.range(d, () => M.gauss(r)); prob = { X, y, wt, g, d, wmin: N6.closest(X, y, new Array(d).fill(0)) }; };
      const draw = () => { if (!prob) make(); const { X, y, wt, g, d, wmin } = prob;
        const w = st.alg === 'gd' ? N6.closest(X, y, g.map((v) => st.s * v)) : N6.qalpha(X, y, st.s).w;
        const err = N6.norm(w.map((v, i) => v - wt[i])), dmin = N6.norm(w.map((v, i) => v - wmin[i])), idx = M.range(d, (i) => i + 1);
        const o = { title: 'The forty coordinates of the truth, the minimum-norm interpolant and the answer', x: { label: 'coordinate i', min: 0, max: d + 1 }, y: { label: 'value', min: -2, max: 2 },
          series: [{ name: 'answer', color: 1, mode: 'both', r: 3, width: 1.4, pts: idx.map((i) => [i, Math.max(-2, Math.min(2, w[i - 1]))]),
            fn: st.alg === 'gd' ? T`$w_0+X^\top(XX^\top)^{-1}(y-Xw_0)$, $w_0=s\,g$, $s=${tn(st.s, 3)}$` : T`$\arg\min\{Q_\alpha(w):Xw=y\}$, $\alpha=${tn(st.s, 3)}$` },
            { name: 'minimum-norm interpolant', color: 2, mode: 'points', r: 3, pts: idx.map((i) => [i, Math.max(-2, Math.min(2, wmin[i - 1]))]), fn: T`$X^\top(XX^\top)^{-1}y$` },
            { name: 'truth', color: 'ink', mode: 'points', r: 5, pts: idx.filter((i) => wt[i - 1] !== 0).map((i) => [i, wt[i - 1]]), fn: T`$w^\star$: three nonzero entries` }] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ err: fmtE(err), dmin: fmtE(dmin), l1: w.reduce((t, v) => t + Math.abs(v), 0).toFixed(3), l2: N6.norm(w).toFixed(3) });
        api.check('l2', st.alg === 'gd' && dmin < 1e-3); api.check('sparse', st.alg === 'diag' && err < 0.02); api.check('kernel', st.alg === 'diag' && dmin < 0.01); };
      api.el.append(U.groups(U.select('interpolants', { id: 'alg', label: 'method', value: st.alg, options: [['gd', 'Gradient descent'], ['diag', 'Diagonal linear network']] }, (v) => { st.alg = v; draw(); }),
        U.slider('interpolants', { id: 's', sym: 's', label: 'scale of the starting point', min: 1e-4, max: 10, log: true, value: st.s }, (v) => { st.s = v; draw(); }),
        U.button('New problem', () => { st.seed += 1; prob = null; draw(); })), c1, stats); draw(); } });

  /* ---------- 21. Signals and gradients at initialization ---------- */
  D.add('deepinit', {
    title: 'Signals and gradients at initialization',
    caption: 'A network of 40 layers of width 96 with weights drawn from $\\mathcal N(0,\\sigma_w^2/96)$ and no biases, run forward on one random input and backward from one random gradient at the last layer. The lines show the root mean square of the pre-activations in every layer, and of the gradient with respect to them, against the predictions of the variance recursion and of $\\chi$. With layer normalization, every layer\'s pre-activations are normalized before the activation.',
    missions: [
      { id: 'he', text: 'Find the scale that keeps the signal of a ReLU network the same size in every layer, according to the variance recursion.' },
      { id: 'explode', text: 'Make the gradients of a tanh network explode: more than 10 times larger at the first layer than at the last.' },
      { id: 'ln', text: 'Use layer normalization to keep the signal at a constant size with a scale of $\\sigma_w^2=0.5$ or less.' }],
    build(api) {
      const st = { act: 'relu', sw2: 1, norm: 'none', seed: 1 }, L = 40, c1 = h('div'), c2 = h('div'), stats = U.stats([['fw', 'Signal, last layer over first'], ['bw', 'Gradient, first layer over last'], ['chi', 'Factor χ per layer'], ['phase', 'At initialization']]); let ch1, ch2, net = null;
      const draw = () => { if (!net) net = N6.deep(96, L, st.seed); const ln = st.norm === 'ln', res = N6.deepRun(net, st.act, st.sw2, 0, ln), lay = M.range(L, (l) => l + 1);
        const q0 = res.fw[0] ** 2, th = ln ? null : N6.recur(st.act, st.sw2, 0, q0, L), clip = (v) => Math.max(1e-40, Math.min(1e40, v));
        let bth = null; if (th) { bth = new Array(L); bth[L - 1] = res.bw[L - 1]; for (let l = L - 2; l >= 0; l--) bth[l] = bth[l + 1] * Math.sqrt(th.chi[l]); }
        const fwr = res.fw[L - 1] / res.fw[0], bwr = res.bw[0] / res.bw[L - 1], chi = th ? th.chi[L - 1] : null;
        const s1 = [{ name: 'this network', color: 1, mode: 'both', r: 2.5, pts: lay.map((l) => [l, clip(res.fw[l - 1])]), fn: T`root mean square of $z^\ell$, ${st.act === 'relu' ? 'ReLU' : 'tanh'}, $\sigma_w^2=${tn(st.sw2)}$${ln ? ', layer normalization' : ''}` }];
        if (th) s1.push({ name: 'variance recursion', color: 2, dash: true, pts: lay.map((l) => [l, clip(Math.sqrt(th.q[l - 1]))]), fn: T`$\sqrt{q^\ell}$, $q^{\ell+1}=\sigma_w^2\,\mathbb E[\phi(z)^2]$` });
        const s2 = [{ name: 'this network', color: 1, mode: 'both', r: 2.5, pts: lay.map((l) => [l, clip(res.bw[l - 1])]), fn: T`root mean square of $\partial\ell/\partial z^\ell$` }];
        if (bth) s2.push({ name: 'prediction', color: 2, dash: true, pts: lay.map((l) => [l, clip(bth[l - 1])]), fn: T`a factor $\sqrt{\chi}$ per layer, $\chi=\sigma_w^2\,\mathbb E[\phi'(z)^2]$` });
        const rng = (arr) => { const v = arr.filter((x) => x > 0 && isFinite(x)); return { min: Math.max(1e-40, Math.min(...v) / 3), max: Math.min(1e40, Math.max(...v) * 3) }; };
        const r1 = rng(res.fw.concat(th ? th.q.map(Math.sqrt) : [])), r2 = rng(res.bw.concat(bth || []));
        const o1 = { title: 'Size of the signal in each layer, going forward', x: { label: 'layer', min: 1, max: L }, y: Object.assign({ label: 'root mean square', log: true }, r1), series: s1 };
        const o2 = { title: 'Size of the gradient in each layer, going backward', x: { label: 'layer', min: 1, max: L }, y: Object.assign({ label: 'root mean square', log: true }, r2), series: s2 };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        const thRatio = th ? Math.sqrt(th.q[L - 1] / th.q[0]) : 1;
        stats.set({ fw: fmtE(fwr), bw: fmtE(bwr), chi: chi === null ? 'reset by the normalization' : chi.toFixed(3), phase: ln ? 'normalized' : st.act === 'relu' ? (Math.abs(st.sw2 - 2) < 0.011 ? 'critical: the He scale' : st.sw2 < 2 ? 'signals shrink' : 'signals grow') : chi < 0.98 ? 'ordered: gradients vanish' : chi > 1.02 ? 'chaotic: gradients explode' : 'near the edge of chaos' });
        api.check('he', st.act === 'relu' && !ln && thRatio > 0.8 && thRatio < 1.25); api.check('explode', st.act === 'tanh' && !ln && bwr > 10); api.check('ln', ln && st.sw2 <= 0.5 + 1e-9 && fwr > 0.5 && fwr < 2); };
      api.el.append(U.groups(U.select('deepinit', { id: 'act', sym: T`\phi`, label: 'activation', value: st.act, options: [['relu', 'ReLU'], ['tanh', 'tanh']] }, (v) => { st.act = v; draw(); }),
        U.slider('deepinit', { id: 'sw2', sym: T`\sigma_w^2`, label: 'scale of the weights', min: 0.25, max: 8, step: 0.05, value: st.sw2 }, (v) => { st.sw2 = v; draw(); }),
        U.select('deepinit', { id: 'norm', label: 'normalization', value: st.norm, options: [['none', 'None'], ['ln', 'Layer normalization']] }, (v) => { st.norm = v; draw(); }),
        U.button('New network', () => { st.seed += 1; net = null; draw(); })), c1, c2, stats); draw(); } });

  /* ---------- 22. Sampling by running the noise backward ---------- */
  const DATA = N6.mix([0.3, 0.45, 0.25], [-2.2, 0, 2.0], [0.25, 0.4, 0.3]);
  D.add('sampler', {
    title: 'Sampling by running the noise backward',
    caption: 'The data are a mixture of three Gaussians on the line. The forward process $dX=-\\frac12X\\,dt+dW$ turns them into nearly $\\mathcal N(0,1)$ by time $T=6$, and its score $\\nabla\\log p_t$ is known exactly here. 2000 particles start from $\\mathcal N(0,1)$ and follow the reverse-time SDE or the probability flow ODE back to $t=0.001$ in $K$ steps. A score error $e$ replaces a fraction $e$ of the true score by the score of pure noise, $-x$, as an imperfect network might.',
    missions: [
      { id: 'sde', text: 'Sample within total variation 0.08 of the data with the reverse SDE in 50 steps or fewer.' },
      { id: 'ode', text: 'Do the same with the deterministic probability flow ODE.' },
      { id: 'score', text: 'Show that more steps cannot fix a wrong score: with 200 steps or more and a score error of 0.3 or more, the samples stay more than 0.12 away.' }],
    build(api) {
      const st = { K: 5, meth: 'sde', e: 0, seed: 3 }, c1 = h('div'), c2 = h('div'), stats = U.stats([['tv', 'Total variation to the data'], ['modes', 'Share in each mode (data: 30%, 45%, 25%)'], ['steps', 'Score evaluations']]); let ch1, ch2;
      const nb = 40, lo = -4, hi = 4, bw = (hi - lo) / nb, xs = lin(-4, 4, 161);
      const draw = () => { const res = N6.sampleDiff(DATA, { K: st.K, ode: st.meth === 'ode', e: st.e, np: 2000, seed: st.seed, keep: 25 }), H = N6.tvHist(res.xs, DATA, lo, hi, nb);
        const step = []; H.cnt.forEach((c, b) => { const v = c / (res.xs.length * bw); step.push([lo + b * bw, v], [lo + (b + 1) * bw, v]); });
        const share = [0, 0, 0]; res.xs.forEach((x) => { share[x < -1.1 ? 0 : x < 1 ? 1 : 2]++; });
        const o1 = { title: 'Samples after the last step against the data density', x: { label: 'x', min: lo, max: hi }, y: { label: 'density', min: 0, max: 1.6 },
          series: [{ name: 'data density', color: 2, width: 2.5, pts: xs.map((x) => [x, DATA.pdf(x)]), fn: T`$p_0(x)=\sum_k\pi_k\,\mathcal N(x;\mu_k,\sigma_k^2)$` },
            { name: 'samples', color: 1, width: 1.6, pts: step, fn: T`histogram of 2000 samples, ${st.meth === 'ode' ? 'probability flow ODE' : 'reverse SDE'}, $K=${st.K}$, $e=${tn(st.e)}$` }] };
        const o2 = { title: 'Paths of 25 particles, from noise at the right to data at the left', x: { label: 'time t of the forward process', min: 0, max: 6 }, y: { label: 'x', min: -4, max: 4 },
          series: res.paths.map((pth, i) => ({ name: i === 0 ? 'particle paths' : undefined, color: 1, width: 1.1, pts: pth.map((q) => [q[0], Math.max(-4, Math.min(4, q[1]))]),
            fn: i === 0 ? (st.meth === 'ode' ? T`$\frac{dx}{dt}=-\frac12\bigl[x+s_t(x)\bigr]$, integrated backward` : T`$dx=\bigl[-\frac12x-s_t(x)\bigr]dt+d\bar W$, backward in $t$`) : undefined })) };
        if (ch1) ch1.set(o1); else ch1 = P.chart(c1, o1); if (ch2) ch2.set(o2); else ch2 = P.chart(c2, o2);
        stats.set({ tv: H.tv.toFixed(3), modes: share.map((v) => Math.round(100 * v / res.xs.length) + '%').join(', '), steps: String(st.K) });
        api.check('sde', st.meth === 'sde' && st.K <= 50 && H.tv < 0.08); api.check('ode', st.meth === 'ode' && H.tv < 0.08); api.check('score', st.K >= 200 && st.e >= 0.3 - 1e-9 && H.tv > 0.12); };
      api.el.append(U.groups(U.slider('sampler', { id: 'K', sym: 'K', label: 'number of steps', min: 2, max: 400, log: true, int: true, value: st.K }, (v) => { st.K = v; draw(); }),
        U.slider('sampler', { id: 'e', sym: 'e', label: 'score error', min: 0, max: 0.6, step: 0.05, value: st.e }, (v) => { st.e = v; draw(); }),
        U.select('sampler', { id: 'meth', label: 'sampler', value: st.meth, options: [['sde', 'Reverse SDE'], ['ode', 'Probability flow ODE']] }, (v) => { st.meth = v; draw(); }),
        U.button('New noise', () => { st.seed += 1; draw(); })), c1, c2, stats); draw(); } });
})();
