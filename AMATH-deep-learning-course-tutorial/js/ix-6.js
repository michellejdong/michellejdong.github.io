/* Interactive illustrations, Part VI: units 19 (the neural tangent kernel), 20 (implicit bias), 21 (initialization
   and normalization) and 22 (generative models and diffusion). Same conventions as ix-1 to ix-5: a Plotted key with
   the formula of everything drawn, formal variables apart from other settings, and a readout with the numbers.
   Numerics shared with the Play figures are in js/num6.js. */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, N6 = window.Num6, s = A.s, T = String.raw;
  const lin = I.lin, num = I.num, tn = P.tn, relu = N6.relu, deg = (r) => r * 180 / Math.PI;
  const pow2step = Math.log10(2) / 4;   /* log slider steps that land on powers of 2 */
  const clip = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ===================== Unit 19 ===================== */

  /* 19.1 Random ReLU features against the arc-cosine kernel. */
  I.add('rfkernel', (host, k) => {
    let seed = 1, cache = null; const MM = 4096, th = lin(0, Math.PI, 91), ms = M.range(13, (i) => 1 << i), kx = (t) => (Math.sin(t) + (Math.PI - t) * Math.cos(t)) / (2 * Math.PI);
    const mS = k.slider({ id: 'm', sym: 'm', label: 'number of random features', min: 1, max: 4100, step: pow2step, log: true, int: true, value: 16 });
    k.row(mS, k.button('New features', () => { seed++; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const make = () => { const r = M.rng(seed * 7 + 3), W = M.range(MM, () => [M.gauss(r), M.gauss(r)]);
      /* running sums over the features, so every m reads its estimate off one pass */
      const cum = th.map((t) => { const c = Math.cos(t), sn = Math.sin(t), a = new Float64Array(MM + 1); let acc = 0; for (let j = 0; j < MM; j++) { acc += relu(W[j][0]) * relu(W[j][0] * c + W[j][1] * sn); a[j + 1] = acc; } return a; });
      const err = (m) => Math.max(...th.map((t, i) => Math.abs(cum[i][m] / m - kx(t))));
      cache = { seed, cum, err, errs: ms.map((m) => [m, err(m)]) }; };
    k.on(() => { if (!cache || cache.seed !== seed) make(); const m = mS.val(), e = cache.err(m), tail = cache.errs.filter((q) => q[0] >= 16), cst = Math.exp(tail.reduce((a, q) => a + Math.log(q[1] * Math.sqrt(q[0])), 0) / tail.length);
      c1.set({ title: 'The kernel as a function of the angle', x: { label: 'angle between x and x\u2032 (degrees)', min: 0, max: 180 }, y: { label: 'k(x, x\u2032)', min: -0.05, max: 1 },
        series: [{ name: 'random features', color: 1, width: 2, pts: th.map((t, i) => [deg(t), cache.cum[i][m] / m]), fn: T`$k_m=\frac1m\sum_{j=1}^{m}\mathrm{ReLU}(w_j\cdot x)\,\mathrm{ReLU}(w_j\cdot x')$, $w_j\sim\mathcal N(0,I_2)$, $m=${m}$` },
          { name: 'arc-cosine kernel', color: 2, dash: true, width: 2.5, pts: th.map((t) => [deg(t), kx(t)]), fn: T`$k=\frac1{2\pi}\bigl(\sin\theta+(\pi-\theta)\cos\theta\bigr)$ for unit vectors` }] });
      c2.set({ title: 'Largest error over all angles', x: { label: 'number of features m', log: true, min: 1, max: 4096 }, y: { label: 'largest error', log: true, min: 1e-3, max: 10 },
        series: [{ name: 'largest error', color: 1, mode: 'both', r: 3.5, pts: cache.errs, fn: T`$\max_\theta|k_m(\theta)-k(\theta)|$ for $m=1,2,4,\dots,4096$` },
          { name: 'rate', color: 'muted', dash: true, pts: [[1, cst], [4096, cst / 64]], fn: T`$${tn(cst)}/\sqrt m$` }],
        marks: [{ x: m, y: Math.max(e, 1.1e-3), label: 'm = ' + m, name: 'this m', fn: T`$m=${m}$` }] });
      out.say(T`With $m=${m}$ features the largest error is **${num(e, 3)}**, or ${num(e * Math.sqrt(m), 2)} after multiplying by $\sqrt m$. Every fourfold increase in features halves the error on average: the $1/\sqrt m$ rate of an average of $m$ independent terms.`); });
  });

  /* 19.2 Kernel gradient flow with the limiting kernel of a two-layer ReLU network. */
  I.add('ntkflow', (host, k) => {
    let tgt = 'mixed'; const TG = { smooth: [(x) => Math.sin(Math.PI * x), T`$y=\sin(\pi x)$`], mixed: [(x) => 0.7 * Math.sin(Math.PI * x) + 0.4 * Math.sin(5 * Math.PI * x), T`$y=0.7\sin(\pi x)+0.4\sin(5\pi x)$`], step: [(x) => (x > 0.05 ? 0.8 : -0.8), T`$y=0.8\,\mathrm{sign}(x-0.05)$`] };
    const tS = k.slider({ id: 't', sym: 't', label: 'training time', min: 0.01, max: 1e4, log: true, value: 3 }), nS = k.slider({ id: 'n', sym: 'n', label: 'number of training points', min: 4, max: 16, step: 1, value: 12, int: true });
    k.row(tS, nS, k.seg('Target', [['smooth', 'Smooth'], ['mixed', 'Smooth plus rough'], ['step', 'Step']], tgt, (v) => { tgt = v; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), grid = lin(-1, 1, 161), Th = (a, b) => N6.ntkInf([a, 1], [b, 1]);
    k.on(() => { const t = tS.val(), n = nS.val(), X = lin(-1, 1, n), Y = X.map(TG[tgt][0]), K = X.map((a) => X.map((b) => Th(a, b))), E = N6.eigSym(K), lam = E.vals;
      const c = M.range(n, (i) => { let v = 0; for (let j = 0; j < n; j++) v += E.V[j][i] * Y[j]; return v; });
      const beta = M.range(n, (j) => { let v = 0; for (let i = 0; i < n; i++) v += E.V[j][i] * c[i] * (1 - Math.exp(-lam[i] * t)) / lam[i]; return v; }), f = (x) => X.reduce((a, xi, j) => a + Th(x, xi) * beta[j], 0);
      const res = c.map((v, i) => Math.abs(v) * Math.exp(-lam[i] * t)), fitted = lam.filter((l) => l * t > Math.log(100)).length, live = M.range(n, (i) => i + 1).filter((i) => Math.abs(c[i - 1]) > 1e-9);
      c1.set({ title: 'The fitted function at time t', x: { label: 'input x', min: -1, max: 1 }, y: { label: 'output', min: -1.6, max: 1.6 },
        series: [{ name: 'target', color: 'muted', dash: true, pts: grid.map((x) => [x, TG[tgt][0](x)]), fn: TG[tgt][1] },
          { name: 'network at time t', color: 1, width: 2.5, pts: grid.map((x) => [x, f(x)]), fn: T`$f_t(x)=\Theta_\infty(x,X)\,\Theta_\infty^{-1}\bigl(I-e^{-\Theta_\infty t}\bigr)y$, $t=${tn(t)}$` },
          { name: 'training points', color: 'ink', mode: 'points', r: 4, pts: X.map((x, i) => [x, Y[i]]), fn: T`$(x_i,y_i)$, $n=${n}$ points on $[-1,1]$` }] });
      c2.set({ title: 'The residual along each eigenvector', x: { label: 'eigenvector k, largest eigenvalue first', min: 0.5, max: n + 0.5 }, y: { label: 'size of the residual', log: true, min: 1e-6, max: 10 },
        series: [{ name: 'at the start', color: 'muted', mode: 'points', r: 5, pts: live.map((i) => [i, Math.abs(c[i - 1])]), fn: T`$|v_k\cdot y|$; eigenvectors with $v_k\cdot y=0$ by symmetry are left out` },
          { name: 'at time t', color: 1, mode: 'points', r: 4, pts: live.map((i) => [i, Math.max(res[i - 1], 1e-7)]), fn: T`$|v_k\cdot y|\,e^{-\lambda_kt}$, $\lambda_1=${tn(lam[0])}$, $\lambda_{${n}}=${tn(lam[n - 1], 3)}$` }] });
      out.say(T`At $t=${tn(t)}$ the residual has shrunk below 1% along **${fitted}** of the ${n} eigenvectors, those with $\lambda_kt>\log100$. The eigenvalues run from ${num(lam[0], 2)} down to ${num(lam[n - 1], 4)}, so the last directions need a time of about ${num(Math.log(100) / lam[n - 1], 0)}. The top eigenvectors are smooth; the rough part of a target is fitted last.`); });
  });

  /* 19.3 The kernel of one random network against its infinite-width limit, and how far it moves in training. */
  I.add('ntkwidth', (host, k) => {
    let seed = 1, curve = null; const x0 = 0.3, xs = lin(-1, 1, 121), Xd = [-0.9, -0.65, -0.4, -0.15, 0.1, 0.35, 0.6, 0.85], Yd = Xd.map((x) => Math.sin(2.5 * x)), WS = [16, 64, 256, 1024], S = 120;
    const mS = k.slider({ id: 'm', sym: 'm', label: 'width', min: 4, max: 4100, step: pow2step, log: true, int: true, value: 32 });
    k.row(mS, k.button('New network', () => { seed++; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    /* relative change of the 8 x 8 kernel matrix after S steps of gradient descent, averaged over two networks per width */
    const change = (m, sd) => { const net0 = N6.net2(m, sd, 'relu'), K0 = N6.gram((p, q) => N6.ntkEmp(net0, p, q), Xd), eta = 1 / N6.eigSym(K0).vals[0], tr = N6.train2(net0, Xd, Yd, 1, S, eta), K1 = N6.gram((p, q) => N6.ntkEmp(tr.net, p, q), Xd);
      let dk = 0, sk = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { dk += (K1[i][j] - K0[i][j]) ** 2; sk += K0[i][j] ** 2; } return Math.sqrt(dk / sk); };
    k.on(() => { if (!curve) curve = WS.map((m) => { const v = [11, 12, 13].map((sd) => change(m, sd)); return [m, (v[0] + v[1] + v[2]) / 3, v]; }); const m = mS.val(), net = N6.net2(m, seed, 'relu');
      const emp = xs.map((x) => N6.ntkEmp(net, x, x0)), lim = xs.map((x) => N6.ntkInf([x, 1], [x0, 1])), err = Math.max(...emp.map((v, i) => Math.abs(v - lim[i]))), cst = curve.slice(1).reduce((a, q) => a + q[1] * Math.sqrt(q[0]), 0) / (curve.length - 1);
      c1.set({ title: 'One row of the kernel at initialization', x: { label: 'input x', min: -1, max: 1 }, y: { label: 'kernel with x\u2032 = 0.3', min: 0, max: 2.6 },
        series: [{ name: 'this network', color: 1, width: 2, pts: xs.map((x, i) => [x, emp[i]]), fn: T`$\Theta_0(x,x')=\frac1m\sum_j\bigl[\sigma(w_j\cdot\tilde x)\sigma(w_j\cdot\tilde x')+a_j^2\sigma'(w_j\cdot\tilde x)\sigma'(w_j\cdot\tilde x')\,\tilde x\cdot\tilde x'\bigr]$, $\tilde x=(x,1)$, $m=${m}$` },
          { name: 'infinite width', color: 2, dash: true, width: 2.5, pts: xs.map((x, i) => [x, lim[i]]), fn: T`$\Theta_\infty(x,x')$, ReLU $\sigma$` }],
        vlines: [{ x: x0, label: 'x\u2032', name: 'the fixed input', fn: T`$x'=0.3$` }] });
      c2.set({ title: 'Change of the kernel during training', x: { label: 'width m', log: true, min: 4, max: 4096 }, y: { label: 'relative change', log: true, min: 1e-3, max: 1 },
        series: [{ name: 'each network', color: 'muted', mode: 'points', r: 3, pts: curve.flatMap((q) => q[2].map((v) => [q[0], Math.max(v, 1.1e-3)])), fn: T`$\|K_{${S}}-K_0\|_F/\|K_0\|_F$ on 8 points after ${S} steps, 3 networks per width` },
          { name: 'mean', color: 1, mode: 'both', r: 4, pts: curve.map((q) => [q[0], q[1]]), fn: T`mean over the 3 networks` },
          { name: 'rate', color: 'muted', dash: true, pts: [[4, cst / 2], [4096, cst / 64]], fn: T`$${tn(cst)}/\sqrt m$` }],
        vlines: [{ x: m, label: 'm = ' + m, name: 'this width', fn: T`$m=${m}$` }] });
      out.say(T`At width $m=${m}$ this network's kernel is at most **${num(err, 3)}** away from the limit on the plot, or ${num(err * Math.sqrt(m), 2)} times $1/\sqrt m$. In training, the kernel of width 16 moves by ${num(100 * curve[0][1], 0)}% on average and very unevenly, that of width 1,024 by ${num(100 * curve[3][1], 1)}%: wide networks keep the kernel they started with.`); });
  });

  /* 19.4 Output scale alpha: the network against its linearization, and its hidden features before and after training. */
  I.add('lazy', (host, k) => {
    let seed = 3; const m = 32, X = [-0.9, -0.65, -0.4, -0.15, 0.1, 0.35, 0.6, 0.85], Y = X.map((x) => Math.sin(2.5 * x)), grid = lin(-1.2, 1.2, 97), SHOW = 6;
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'output scale', min: 0.1, max: 100, log: true, value: 1 }), sS = k.slider({ id: 'S', label: 'Training steps', min: 50, max: 800, step: 50, value: 400, int: true });
    k.row(aS, sS, k.button('New network', () => { seed++; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const a = aS.val(), S = sS.val(), net0 = N6.net2(m, seed, 'tanh'), K0 = N6.gram((p, q) => N6.ntkEmp(net0, p, q), X), eta = 1 / N6.eigSym(K0).vals[0], tr = N6.train2(net0, X, Y, a, S, eta), kg = N6.kernelGD(K0, Y, eta, S);
      const flin = (x) => X.reduce((t, xi, i) => t + N6.ntkEmp(net0, x, xi) * kg.beta[i], 0), F = grid.map((x) => tr.F(x)), FL = grid.map(flin), gap = Math.max(...F.map((v, i) => Math.abs(v - FL[i]))), mv = N6.paramDist(tr.net, net0);
      const feat = (net, j) => grid.map((x) => [x, Math.tanh(net.w[j][0] * x + net.w[j][1])]);
      c1.set({ title: 'The network and its linearization after training', x: { label: 'input x', min: -1.2, max: 1.2 }, y: { label: 'output', min: -2, max: 2 },
        series: [{ name: 'network', color: 1, width: 2.5, pts: grid.map((x, i) => [x, clip(F[i], -3, 3)]), fn: T`$F=\alpha\bigl(g(x;\theta_S)-g(x;\theta_0)\bigr)$, $g=\frac1{\sqrt m}\sum_ja_j\tanh(w_jx+b_j)$, $m=${m}$, $\alpha=${tn(a)}$` },
          { name: 'linearization', color: 2, dash: true, width: 2.5, pts: grid.map((x, i) => [x, FL[i]]), fn: T`kernel gradient descent with $\Theta_0$, ${S} steps` },
          { name: 'data', color: 'ink', mode: 'points', r: 4, pts: X.map((x, i) => [x, Y[i]]), fn: T`$y_i=\sin(2.5x_i)$` }] });
      c2.set({ title: 'Six hidden features before and after training', x: { label: 'input x', min: -1.2, max: 1.2 }, y: { label: 'feature value', min: -1.05, max: 1.05 },
        series: M.range(SHOW, (j) => ({ name: j ? undefined : 'at initialization', color: 'muted', dash: true, pts: feat(net0, j), fn: j ? undefined : T`$\tanh(w_jx+b_j)$ at $\theta_0$, units $j=1,\dots,${SHOW}$` }))
          .concat(M.range(SHOW, (j) => ({ name: j ? undefined : 'after training', color: 1, width: 2, pts: feat(tr.net, j), fn: j ? undefined : T`$\tanh(w_jx+b_j)$ at $\theta_{${S}}$` }))) });
      out.say(T`With $\alpha=${tn(a)}$ the weights move by **${num(100 * mv, mv < 0.001 ? 4 : 2)}%** of their size, and the network stays within ${num(gap, 3)} of its linearization; $\alpha$ times the movement is ${num(a * mv, 3)}, nearly constant once $\alpha$ is large: movement of order $1/\alpha$. Small $\alpha$ lets the features themselves change.`); });
  });

  /* ===================== Unit 20 ===================== */

  /* 20.1 Gradient descent on one equation in two unknowns. */
  I.add('closest', (host, k) => {
    let alg = 'gd'; const a = [1, 2], y = 2, aa = 5, K = 40, proj = (w) => { const r = (a[0] * w[0] + a[1] * w[1] - y) / aa; return [w[0] - r * a[0], w[1] - r * a[1]]; };
    const x0 = k.slider({ id: 'x', sym: 'w_{0,1}', label: 'start', min: -3, max: 3, step: 0.05, value: -2.4 }), y0 = k.slider({ id: 'y', sym: 'w_{0,2}', label: 'start', min: -1.2, max: 2, step: 0.05, value: -0.8 }),
      eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.02, max: 0.38, step: 0.01, value: 0.08 });
    k.row(x0, y0, eS, k.seg('Algorithm', [['gd', 'Gradient descent'], ['cd', 'One coordinate at a time']], alg, (v) => { alg = v; }));
    const fld = k.field({ h: 360, w: 640 }), out = k.read();
    k.on(() => { const w0 = [x0.val(), y0.val()], e = eS.val(); let w = w0.slice(); const path = [w.slice()];
      for (let t = 0; t < K; t++) { if (alg === 'gd') { const r = a[0] * w[0] + a[1] * w[1] - y; w = [w[0] - e * a[0] * r, w[1] - e * a[1] * r]; }
        else { for (let i = 0; i < 2; i++) { const r = a[0] * w[0] + a[1] * w[1] - y; w[i] -= e * a[i] * r; } } path.push(w.slice()); }
      const pc = proj(w0), p0 = proj([0, 0]), d = Math.hypot(w[0] - pc[0], w[1] - pc[1]);
      fld.set({ title: 'Loss contours, the line of solutions, and the path from your start', key: 'mn', xmin: -3.2, xmax: 3.2, ymin: -1.4, ymax: 2.2, f: (u, v) => 0.5 * (a[0] * u + a[1] * v - y) ** 2, levels: [0.05, 0.25, 0.7, 1.4, 2.4, 3.8, 5.5],
        fnName: 'contour lines', fn: T`levels of $L(w)=\frac12(a\cdot w-y)^2$, $a=(1,2)$, $y=2$`,
        onpick: (u, v) => { x0.set(clip(Math.round(u * 20) / 20, -3, 3)); y0.set(clip(Math.round(v * 20) / 20, -1.2, 2)); k.redraw(); },
        paths: [{ pts: [[-3.2, 2.6], [3.2, -0.6]], color: 'muted', dots: false, name: 'all solutions', fn: T`$\{w:w_1+2w_2=2\}$` },
          { pts: path, color: 1, name: alg === 'gd' ? 'gradient descent' : 'one coordinate at a time', fn: alg === 'gd' ? T`$w_{k+1}=w_k-\eta\,a\,(a\cdot w_k-y)$, $\eta=${tn(e)}$, ${K} steps` : T`$w_i\leftarrow w_i-\eta\,a_i\,(a\cdot w-y)$ for $i=1$, then $i=2$, $\eta=${tn(e)}$` }],
        marks: [{ x: w0[0], y: w0[1], label: 'start', color: 'ink', name: 'start', fn: T`$w_0=(${tn(w0[0])},${tn(w0[1])})$; click the map to move it` },
          { x: pc[0], y: pc[1], label: 'closest', color: 2, name: 'closest interpolant', fn: T`$w_0+a\,\frac{y-a\cdot w_0}{\|a\|^2}$` },
          { x: p0[0], y: p0[1], label: 'minimum norm', color: 'accent', name: 'minimum-norm interpolant', fn: T`$a\,y/\|a\|^2=(0.4,0.8)$` }] });
      out.say(T`After ${K} steps the iterate is at $(${tn(w[0], 3)},${tn(w[1], 3)})$, at distance **${num(d, 4)}** from the interpolant closest to the start. ` + (alg === 'gd' ? 'Every step moves along $a$, at right angles to the line of solutions, so gradient descent lands on the projection of its start.' : 'Updating one coordinate at a time moves along the axes instead, and lands somewhere else on the same line: same loss, different answer.')); });
  });

  /* 20.2 Separable data: gradient flow on the logistic loss turns toward the maximum-margin separator, slowly. */
  I.add('maxmargin', (host, k) => {
    const Pt = [[2, 1.2], [1.4, 2.2], [2.6, 2.4], [0.9, 2.9], [3.0, 0.8], [-1.6, -0.4], [-1.0, -1.8], [-2.4, -1.4], [-0.4, -2.6], [-2.8, 0.2]], L = [1, 1, 1, 1, 1, -1, -1, -1, -1, -1];
    const marg = (w) => Math.min(...Pt.map((p, i) => L[i] * (w[0] * p[0] + w[1] * p[1]))) / Math.hypot(w[0], w[1]);
    let best = -1, bth = 0; for (let j = 0; j < 7200; j++) { const t = j / 7200 * 2 * Math.PI, v = marg([Math.cos(t), Math.sin(t)]); if (v > best) { best = v; bth = t; } }
    for (let h = 1e-3; h > 1e-9; h /= 2) for (const d of [-h, h]) { const v = marg([Math.cos(bth + d), Math.sin(bth + d)]); if (v > best) { best = v; bth += d; } }
    const wh = [Math.cos(bth) / best, Math.sin(bth) / best];   /* the hard-margin SVM: margin 1 at the support vectors */
    const grad = (w) => { let g0 = 0, g1 = 0; for (let i = 0; i < Pt.length; i++) { const z = L[i] * (w[0] * Pt[i][0] + w[1] * Pt[i][1]), q = z > 0 ? Math.exp(-z) / (1 + Math.exp(-z)) : 1 / (1 + Math.exp(z)); g0 += q * L[i] * Pt[i][0]; g1 += q * L[i] * Pt[i][1]; } return [g0, g1]; };
    /* gradient flow: small Euler steps up to t = 1, then fourth-order Runge-Kutta in log t */
    const traj = []; let w = [0, 0]; for (let j = 0; j < 1000; j++) { const g = grad(w); w = [w[0] + 0.001 * g[0], w[1] + 0.001 * g[1]]; } traj.push([0, w.slice()]);
    const fx = (tau, v) => { const t = Math.exp(tau), g = grad(v); return [t * g[0], t * g[1]]; }, hh = 0.02;
    for (let tau = 0; tau < Math.log(1e12) - 1e-9; tau += hh) { const k1 = fx(tau, w), k2 = fx(tau + hh / 2, [w[0] + hh / 2 * k1[0], w[1] + hh / 2 * k1[1]]), k3 = fx(tau + hh / 2, [w[0] + hh / 2 * k2[0], w[1] + hh / 2 * k2[1]]), k4 = fx(tau + hh, [w[0] + hh * k3[0], w[1] + hh * k3[1]]);
      w = [w[0] + hh / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), w[1] + hh / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])]; traj.push([tau + hh, w.slice()]); }
    const at = (t) => { const tau = Math.log(t), j = clip(Math.round(tau / hh), 0, traj.length - 1); return traj[j][1]; }, ang = (v) => Math.abs(deg(Math.atan2(v[0] * wh[1] - v[1] * wh[0], v[0] * wh[0] + v[1] * wh[1])));
    const tS = k.slider({ id: 't', sym: 't', label: 'time', min: 1, max: 1e12, log: true, value: 1e3 }), bandC = k.check({ id: 'band', label: 'Show the margin of the best separator', value: true });
    k.row(tS, bandC); const pic = k.box(), sv = k.svg(640, 420, 'Data, the separator of gradient flow at time t and the maximum-margin separator', pic), key = k.plotted(null, null, pic), c2 = k.chart({ h: 240 }), out = k.read();
    const W = 640, H = 420, xm = 4.7, ym = xm * H / W, X = (x) => (x + xm) / (2 * xm) * W, Y = (y) => H - (y + ym) / (2 * ym) * H;
    const line = (v, off, attrs) => { const n2 = v[0] * v[0] + v[1] * v[1], c0 = [v[0] * off / n2, v[1] * off / n2], d = [-v[1], v[0]], dn = Math.hypot(d[0], d[1]), L2 = 20;
      return s('line', Object.assign({ x1: X(c0[0] - L2 * d[0] / dn), y1: Y(c0[1] - L2 * d[1] / dn), x2: X(c0[0] + L2 * d[0] / dn), y2: Y(c0[1] + L2 * d[1] / dn) }, attrs)); };
    const curve = traj.filter((q, j) => j % 10 === 0).map((q) => [Math.exp(q[0]), ang(q[1])]), late = curve[curve.length - 1], Cr = late[1] * Math.log(late[0]);
    k.on(() => { const t = tS.val(), wt = at(t), a = ang(wt), mg = marg(wt), sup = Pt.map((p, i) => L[i] * (wh[0] * p[0] + wh[1] * p[1])).map((v) => v < 1 + 1e-6);
      const kids = [s('rect', { x: 0, y: 0, width: W, height: H, rx: 8, fill: 'var(--field)' }), s('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0), stroke: 'var(--rule2)' }), s('line', { y1: 0, y2: H, x1: X(0), x2: X(0), stroke: 'var(--rule2)' })];
      if (bandC.val()) kids.push(line(wh, 1, { stroke: P.col('muted'), 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }), line(wh, -1, { stroke: P.col('muted'), 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }));
      kids.push(line(wh, 0, { stroke: P.col(2), 'stroke-width': 2.5, 'stroke-dasharray': '8 5' }), line(wt, 0, { stroke: P.col(1), 'stroke-width': 2.5 }));
      Pt.forEach((p, i) => { if (sup[i]) kids.push(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 11, fill: 'none', stroke: P.col('muted'), 'stroke-width': 1.5 }));
        kids.push(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 6, fill: L[i] > 0 ? 'var(--ink)' : 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 2 })); });
      sv.replaceChildren(...kids); sv.setAttribute('aria-label', 'Data, the separator of gradient flow at time ' + P.fmt(t) + ' and the maximum-margin separator');
      key.set([{ color: 'ink', kind: 'dot', name: 'label +1', fn: T`$y_i=+1$` }, { color: 'ink', kind: 'ring', name: 'label \u22121', fn: T`$y_i=-1$; circled: the support vectors` },
        { color: 1, kind: 'line', name: 'gradient flow at time t', fn: T`$\{x:w_t\cdot x=0\}$, $\dot w=-\nabla\sum_i\log(1+e^{-y_iw\cdot x_i})$, $w_0=0$, $t=${tn(t)}$` },
        { color: 2, kind: 'dash', name: 'maximum-margin separator', fn: T`$\{x:\hat w\cdot x=0\}$, $\hat w=\arg\min\{\|w\|:y_iw\cdot x_i\ge1\}$` }].concat(bandC.val() ? [{ color: 'muted', kind: 'dash', name: 'margin', fn: T`$\hat w\cdot x=\pm1$` }] : []));
      c2.set({ title: 'Angle between the separator at time t and the best one', x: { label: 'time t', log: true, min: 1, max: 1e12 }, y: { label: 'angle (degrees)', min: 0, max: 14 },
        series: [{ name: 'angle', color: 1, width: 2.5, pts: curve, fn: T`$\angle(w_t,\hat w)$` }, { name: 'rate', color: 'muted', dash: true, pts: curve.filter((q) => q[0] >= 30).map((q) => [q[0], Cr / Math.log(q[0])]), fn: T`$${tn(Cr, 1)}/\log t$` }],
        marks: [{ x: t, y: a, label: 't = ' + P.fmt(t), name: 'now', fn: T`$t=${tn(t)}$` }] });
      out.say(T`At time $t=${tn(t)}$ the separator is **${num(a, 2)}°** from the maximum-margin direction, with normalized margin ${num(mg, 3)} against the best ${num(best, 3)}. The norm $\|w_t\|=${num(Math.hypot(wt[0], wt[1]), 2)}$ grows like $\log t$ and the angle shrinks like $1/\log t$: even at $t=10^{12}$ it is still ${num(late[1], 1)}°.`); });
  });

  /* 20.4 Sparse recovery with a diagonal linear network. */
  I.add('diaglin', (host, k) => {
    let seed = 11, cache = null; const d = 40, AL = M.range(26, (i) => Math.pow(10, 1 - 5 * i / 25));
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'scale of the initialization', min: 1e-4, max: 10, log: true, value: 0.03 }), nS = k.slider({ id: 'n', sym: 'n', label: 'number of measurements', min: 8, max: 36, step: 1, value: 20, int: true });
    k.row(aS, nS, k.button('New problem', () => { seed++; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const make = (n) => { const r = M.rng(seed), X = M.range(n, () => M.range(d, () => M.gauss(r))), wt = new Array(d).fill(0); wt[3] = 1.5; wt[17] = -1; wt[29] = 0.8; const y = X.map((row) => N6.dot(row, wt));
      const wmin = N6.closest(X, y, new Array(d).fill(0)); let mu = null; const sweep = AL.map((al) => { const res = N6.qalpha(X, y, al, mu); mu = res.mu; return [al, N6.norm(res.w.map((v, i) => v - wt[i]))]; });
      cache = { seed, n, X, y, wt, wmin, sweep, e2: N6.norm(wmin.map((v, i) => v - wt[i])) }; };
    k.on(() => { const n = nS.val(), al = aS.val(); if (!cache || cache.seed !== seed || cache.n !== n) make(n); const { X, y, wt, wmin, sweep, e2 } = cache, w = N6.qalpha(X, y, al).w, e = N6.norm(w.map((v, i) => v - wt[i])), idx = M.range(d, (i) => i + 1);
      c1.set({ title: 'Error against the scale of the initialization', x: { label: 'scale \u03B1', log: true, min: 1e-4, max: 10 }, y: { label: 'distance to the truth', log: true, min: Math.min(1e-3, Math.pow(10, Math.floor(Math.log10(Math.max(1e-9, Math.min(...sweep.map((q) => q[1]))))))), max: 10 },
        series: [{ name: 'diagonal network', color: 1, mode: 'both', r: 3, pts: sweep.map((q) => [q[0], Math.max(q[1], 1e-9)]), fn: T`$\|w_\alpha-w^\star\|$, $w_\alpha=\arg\min\{Q_\alpha(w):Xw=y\}$` }],
        hlines: [{ y: Math.max(e2, 1e-8), label: 'minimum \u21132 norm', name: 'minimum-norm interpolant', fn: T`$\|X^\top(XX^\top)^{-1}y-w^\star\|$` }],
        marks: [{ x: al, y: Math.max(e, 1.1e-8), label: '\u03B1 now', name: 'this scale', fn: T`$\alpha=${tn(al)}$` }] });
      c2.set({ title: 'The forty coordinates', x: { label: 'coordinate i', min: 0, max: d + 1 }, y: { label: 'value', min: -2, max: 2 },
        series: [{ name: 'diagonal network', color: 1, mode: 'both', r: 3, width: 1.4, pts: idx.map((i) => [i, clip(w[i - 1], -2, 2)]), fn: T`$w=u\odot u-v\odot v$ from $u=v=\alpha\mathbf 1$, $\alpha=${tn(al)}$` },
          { name: 'minimum-norm interpolant', color: 2, mode: 'points', r: 3, pts: idx.map((i) => [i, clip(wmin[i - 1], -2, 2)]), fn: T`$X^\top(XX^\top)^{-1}y$` },
          { name: 'truth', color: 'ink', mode: 'points', r: 5, pts: idx.filter((i) => wt[i - 1]).map((i) => [i, wt[i - 1]]), fn: T`$w^\star$, 3 nonzero of $d=40$, $y=Xw^\star$ with $n=${n}$` }] });
      out.say(T`From scale $\alpha=${tn(al)}$ the network's interpolant is **${num(e, 4)}** from the 3-sparse truth; the minimum-$\ell_2$-norm interpolant is ${num(e2, 3)} away. ` + (e < 0.01 ? 'Small scales recover the sparse vector from fewer measurements than unknowns.' : al > 0.5 ? T`At this scale $Q_\alpha$ is close to $\|w\|_2^2/4\alpha^2$ and the network behaves like gradient descent from zero.` : 'Make the scale smaller to push the bias toward the sparsest interpolant.')); });
  });

  /* 20.5 A loss with a sharp and a flat minimum: where gradient descent ends from every start. */
  I.add('flatmin', (host, k) => {
    const a = 25, b = 2, m1 = -1, m2 = 1.5, lse = (t) => { const l1 = Math.log(0.5) + 0.5 * Math.log(a) - a * (t - m1) ** 2 / 2, l2 = Math.log(0.5) + 0.5 * Math.log(b) - b * (t - m2) ** 2 / 2, mx = Math.max(l1, l2); return { mx, e1: Math.exp(l1 - mx), e2: Math.exp(l2 - mx) }; };
    const Lf = (t) => { const q = lse(t); return -(q.mx + Math.log(q.e1 + q.e2)) + 0.9189385332046727; }, dL = (t) => { const q = lse(t); return (q.e1 * a * (t - m1) + q.e2 * b * (t - m2)) / (q.e1 + q.e2); };
    const eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.01, max: 1.2, log: true, value: 0.03 }), tS = k.slider({ id: 't', sym: T`\theta_0`, label: 'start', min: -3, max: 4, step: 0.05, value: -1.8 });
    k.row(eS, tS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), grid = lin(-3, 4, 281), starts = lin(-3, 4, 57);
    const run = (t, e, K) => { const pts = [t]; for (let j = 0; j < K; j++) { t -= e * dL(t); if (!isFinite(t) || Math.abs(t) > 50) return { pts, end: NaN }; pts.push(t); } return { pts, end: t }; };
    k.on(() => { const e = eS.val(), t0 = tS.val(), tr = run(t0, e, 30), ends = starts.map((t) => [t, run(t, e, 400).end]);
      const sh = ends.filter((q) => Math.abs(q[1] - m1) < 0.02).length, fl = ends.filter((q) => Math.abs(q[1] - m2) < 0.02).length, nn = starts.length;
      c1.set({ title: 'The loss and the first 30 steps from your start', x: { label: '\u03B8', min: -3, max: 4 }, y: { label: 'loss', min: 0, max: 6 },
        series: [{ name: 'loss', color: 'muted', width: 2, pts: grid.map((t) => [t, Lf(t)]), fn: T`$L(\theta)=-\log\bigl(\tfrac12\mathcal N(\theta;-1,\tfrac1{25})+\tfrac12\mathcal N(\theta;1.5,\tfrac12)\bigr)$` },
          { name: 'gradient descent', color: 1, mode: 'both', r: 3, width: 1.2, pts: tr.pts.map((t) => [clip(t, -3.5, 4.5), Lf(clip(t, -3.5, 4.5))]), fn: T`$\theta_{k+1}=\theta_k-\eta L'(\theta_k)$, $\eta=${tn(e, 3)}$, $\theta_0=${tn(t0)}$` }],
        vlines: [{ x: m1, label: 'sharp', name: 'sharp minimum', fn: T`$L''\approx25$: stable for $\eta<0.08$` }, { x: m2, label: 'flat', name: 'flat minimum', fn: T`$L''\approx2$: stable for $\eta<1$` }] });
      c2.set({ title: 'Where gradient descent is after 400 steps', x: { label: 'start \u03B8\u2080', min: -3, max: 4 }, y: { label: 'final \u03B8', min: -3, max: 4 },
        series: [{ name: 'final position', color: 1, mode: 'points', r: 3.2, pts: ends.filter((q) => isFinite(q[1])).map((q) => [q[0], clip(q[1], -3, 4)]), fn: T`$\theta_{400}$ as a function of $\theta_0$, $\eta=${tn(e, 3)}$; the sharp minimum is at $-1$, the flat one at $1.5$` }] });
      out.say(T`With $\eta=${tn(e, 3)}$: **${Math.round(100 * sh / nn)}%** of the starting points end in the sharp minimum, ${Math.round(100 * fl / nn)}% in the flat one, and ${Math.round(100 * (nn - sh - fl) / nn)}% nowhere after 400 steps. ` + (e < 0.08 ? T`Both minima are stable, since $\eta<2/25$.` : e < 1 ? T`The sharp minimum is unstable, since $\eta>2/25$: every run that comes near it is thrown out, and the flat one collects them.` : T`Now $\eta>2/2$, and even the flat minimum is unstable.`)); });
  });

  /* ===================== Unit 21 ===================== */

  /* 21.2 Signals and gradients of a deep random network against the recursions. */
  I.add('varprop', (host, k) => {
    let act = 'tanh', seed = 1, net = null; const L = 30, n = 128;
    const wS = k.slider({ id: 'w', sym: T`\sigma_w^2`, label: 'scale of the weights', min: 0.5, max: 4, step: 0.05, value: 1.5 }), bS = k.slider({ id: 'b', sym: T`\sigma_b`, label: 'bias scale', min: 0, max: 1, step: 0.05, value: 0.1 });
    k.row(wS, bS, k.seg('Activation', [['tanh', 'tanh'], ['relu', 'ReLU']], act, (v) => { act = v; }, { sym: T`\phi` }), k.button('New network', () => { seed++; net = null; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { if (!net) net = N6.deep(n, L, seed + 40); const sw2 = wS.val(), sb = bS.val(), res = N6.deepRun(net, act, sw2, sb, false), th = N6.recur(act, sw2, sb, res.fw[0] ** 2, L), lay = M.range(L, (l) => l + 1), cl = (v) => clip(v, 1e-30, 1e30);
      const bth = new Array(L); bth[L - 1] = res.bw[L - 1]; for (let l = L - 2; l >= 0; l--) bth[l] = bth[l + 1] * Math.sqrt(th.chi[l]);
      const rg = (arr) => { const v = arr.filter((x) => x > 0 && isFinite(x)); return { min: clip(Math.pow(10, Math.floor(Math.log10(Math.min(...v) / 1.5))), 1e-30, 0.1), max: clip(Math.pow(10, Math.ceil(Math.log10(Math.max(...v) * 1.5))), 10, 1e30) }; };
      const AC = act === 'tanh' ? T`\tanh` : T`\mathrm{ReLU}`;
      c1.set({ title: 'Signal going forward', x: { label: 'layer', min: 1, max: L }, y: Object.assign({ label: 'root mean square', log: true }, rg(res.fw.concat(th.q.map(Math.sqrt)))),
        series: [{ name: 'network', color: 1, mode: 'both', r: 2.5, pts: lay.map((l) => [l, cl(res.fw[l - 1])]), fn: T`root mean square of $z^\ell$, $\phi=${AC}$, width ${n}, $\sigma_w^2=${tn(sw2)}$, $\sigma_b=${tn(sb)}$` },
          { name: 'recursion', color: 2, dash: true, width: 2.5, pts: lay.map((l) => [l, cl(Math.sqrt(th.q[l - 1]))]), fn: T`$\sqrt{q^\ell}$, $q^{\ell+1}=\sigma_w^2\,\mathbb E[\phi(z)^2]+\sigma_b^2$` }] });
      c2.set({ title: 'Gradient going backward', x: { label: 'layer', min: 1, max: L }, y: Object.assign({ label: 'root mean square', log: true }, rg(res.bw.concat(bth))),
        series: [{ name: 'network', color: 1, mode: 'both', r: 2.5, pts: lay.map((l) => [l, cl(res.bw[l - 1])]), fn: T`root mean square of $\delta^\ell=\partial\ell/\partial z^\ell$` },
          { name: 'recursion', color: 2, dash: true, width: 2.5, pts: lay.map((l) => [l, cl(bth[l - 1])]), fn: T`a factor $\sqrt{\chi_\ell}$ per layer, $\chi_\ell=\sigma_w^2\,\mathbb E[\phi'(z)^2]$, $z\sim\mathcal N(0,q^\ell)$` }] });
      const chi = th.chi[L - 1], fr = res.fw[L - 1] / res.fw[0], br = res.bw[0] / res.bw[L - 1];
      out.say(T`Over ${L} layers the signal is multiplied by **${num(fr, 3)}** and the gradient by **${num(br, 3)}**. In the last layers $\chi=${tn(chi, 3)}$, so each layer multiplies gradients by about $\sqrt\chi=${tn(Math.sqrt(chi), 3)}$. ` + (act === 'relu' ? T`For ReLU without biases $\chi=\sigma_w^2/2$: the He scale $\sigma_w^2=2$ keeps both sizes constant.` : 'For tanh the signal settles at a fixed point of the recursion, while the gradients keep their factor per layer.')); });
  });

  /* 21.3 The correlation map of a deep tanh network: order, chaos and the edge between them. */
  I.add('chaos', (host, k) => {
    const wS = k.slider({ id: 'w', sym: T`\sigma_w^2`, label: 'scale of the weights', min: 0.25, max: 4, step: 0.05, value: 2.5 }), bS = k.slider({ id: 'b', sym: T`\sigma_b`, label: 'bias scale', min: 0.05, max: 1, step: 0.05, value: 0.1 });
    k.row(wS, bS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), cs = lin(-1, 1, 41), D = 40;
    k.on(() => { const sw2 = wS.val(), sb = bS.val(), q = N6.qstar(sw2, sb), C = (c) => clip(N6.cmap(sw2, sb, q, c), -1, 1), chi = sw2 * N6.E1((z) => Math.cosh(z) ** -4, q);
      const orbit = (c0) => { const o = [[0, c0]]; let c = c0; for (let l = 1; l <= D; l++) { c = C(c); o.push([l, c]); } return o; }, o1 = orbit(0.2), o2 = orbit(0.97);
      c1.set({ title: 'Correlation in one layer against the layer before', x: { label: 'correlation c in layer \u2113', min: -1, max: 1 }, y: { label: 'correlation in layer \u2113 + 1', min: -1, max: 1 },
        series: [{ name: 'correlation map', color: 1, width: 2.5, pts: cs.map((c) => [c, C(c)]), fn: T`$c\mapsto\frac1{q^\ast}\bigl(\sigma_w^2\,\mathbb E[\tanh u_1\tanh u_2]+\sigma_b^2\bigr)$, $q^\ast=${tn(q, 3)}$` },
          { name: 'no change', color: 'muted', dash: true, pts: [[-1, -1], [1, 1]], fn: T`$c\mapsto c$` }] });
      c2.set({ title: 'Correlation of two inputs going deeper', x: { label: 'layer \u2113', min: 0, max: D }, y: { label: 'correlation', min: -0.05, max: 1.02 },
        series: [{ name: 'from 0.2', color: 1, mode: 'both', r: 2.2, pts: o1, fn: T`$c^\ell$ from $c^0=0.2$` }, { name: 'from 0.97', color: 2, mode: 'both', r: 2.2, pts: o2, fn: T`$c^\ell$ from $c^0=0.97$, two nearby inputs` }] });
      const phase = chi < 0.98 ? 'ordered: all inputs merge, and gradients vanish' : chi > 1.02 ? 'chaotic: nearby inputs separate, and gradients explode' : 'at the edge of chaos';
      out.say(T`Here $q^\ast=${tn(q, 3)}$ and the slope at $c=1$ is $\chi=$ **${num(chi, 3)}**, so the network is ${phase}. After ${D} layers the two pairs have correlations ${num(o1[D][1], 3)} and ${num(o2[D][1], 3)}. With $\sigma_b=0.05$ the edge of chaos lies close to $\sigma_w^2=1$.`); });
  });

  /* 21.4 A scale-invariant loss: gradient descent grows the weights and shrinks its own effective step. */
  I.add('scaleinv', (host, k) => {
    const K = 30, ph0 = 2.4;
    const eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.05, max: 20, log: true, value: 0.6 }), rS = k.slider({ id: 'r', sym: T`\|w_0\|`, label: 'starting norm', min: 0.3, max: 3, step: 0.05, value: 1 });
    k.row(eS, rS); const fld = k.field({ h: 360, w: 640 }), c2 = k.chart({ h: 220 }), out = k.read();
    k.on(() => { const e = eS.val(), r0 = rS.val(); let w = [r0 * Math.cos(ph0), r0 * Math.sin(ph0)]; const path = [w.slice()], eff = [];
      for (let t = 0; t < K; t++) { const r2 = w[0] * w[0] + w[1] * w[1], ph = Math.atan2(w[1], w[0]), g = [-Math.sin(ph) * w[1] / r2, Math.sin(ph) * w[0] / r2]; eff.push([t, e / r2]); w = [w[0] - e * g[0], w[1] - e * g[1]]; path.push(w.slice()); }
      const rK = Math.hypot(w[0], w[1]), phK = Math.atan2(w[1], w[0]);
      fld.set({ title: 'Contours of a loss that depends only on the direction of w', key: 'si', xmin: -4.5, xmax: 4.5, ymin: -2.53, ymax: 2.53, f: (u, v) => 1 - Math.cos(Math.atan2(v, u)), levels: [0.03, 0.15, 0.4, 0.8, 1.2, 1.6, 1.85, 1.97],
        fnName: 'contour lines', fn: T`levels of $L(w)=1-\cos\angle(w,e_1)$: rays from the origin`,
        paths: [{ pts: path, color: 1, name: 'gradient descent', fn: T`$w_{k+1}=w_k-\eta\nabla L(w_k)$, $\eta=${tn(e)}$, ${K} steps` }],
        marks: [{ x: path[0][0], y: path[0][1], label: 'start', color: 'ink', name: 'start', fn: T`$\|w_0\|=${tn(r0)}$` }, { x: clip(w[0], -4.4, 4.4), y: clip(w[1], -2.45, 2.45), label: 'after ' + K + ' steps', color: 2, name: 'end', fn: T`$\|w_{${K}}\|=${tn(rK, 3)}$` }] });
      c2.set({ title: 'Effective step on the direction', x: { label: 'step k', min: 0, max: K - 1 }, y: { label: 'effective step', log: true }, series: [{ name: 'effective step', color: 1, mode: 'both', r: 3, pts: eff, fn: T`$\eta/\|w_k\|^2$` }] });
      out.say(T`After ${K} steps the norm has grown from ${num(r0, 2)} to **${num(rK, 3)}**, since every step adds $\eta^2\|\nabla L\|^2$ to $\|w\|^2$, and the direction is ${num(Math.abs(deg(phK)), 1)}° from the best one. The effective step fell from ${num(e / (r0 * r0), 3)} to ${num(e / (rK * rK), 4)}: a step size that is too large inflates the weights and so shrinks itself.`); });
  });

  /* ===================== Unit 22 ===================== */

  /* 22.1 A Gaussian pushed through an invertible map, and the change-of-variables density. */
  I.add('flow1d', (host, k) => {
    let seed = 1, smp = null;
    const aS = k.slider({ id: 'a', sym: 'a', label: 'bend', min: 0, max: 3, step: 0.05, value: 1.5 }), sS = k.slider({ id: 's', sym: 's', label: 'slope', min: 0.2, max: 2, step: 0.05, value: 0.5 });
    k.row(aS, sS, k.button('New samples', () => { seed++; smp = null; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), zs = lin(-3.6, 3.6, 361), phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    k.on(() => { const a = aS.val(), sl = sS.val(), g = (z) => sl * z + a * Math.tanh(2 * z), dg = (z) => sl + 2 * a / Math.cosh(2 * z) ** 2;
      if (!smp) { const r = M.rng(seed * 13 + 1); smp = M.range(20000, () => M.gauss(r)); } const xs = smp.map(g), lo = g(-3.6), hi = g(3.6), nb = 60, bw = (hi - lo) / nb, cnt = new Array(nb).fill(0); xs.forEach((x) => { const b = Math.floor((x - lo) / bw); if (b >= 0 && b < nb) cnt[b]++; });
      const hist = []; cnt.forEach((c, b) => { const v = c / (xs.length * bw); hist.push([lo + b * bw, v], [lo + (b + 1) * bw, v]); });
      const dens = zs.map((z) => [g(z), phi(z) / dg(z)]), peaks = dens.filter((p, i) => i > 0 && i < dens.length - 1 && p[1] > dens[i - 1][1] && p[1] > dens[i + 1][1]).length, nll = -smp.reduce((t, z) => t + Math.log(phi(z) / dg(z)), 0) / smp.length;
      c1.set({ title: 'The invertible map', x: { label: 'z', min: -3.6, max: 3.6 }, y: { label: 'x = g(z)' }, series: [{ name: 'g', color: 1, width: 2.5, pts: zs.map((z) => [z, g(z)]), fn: T`$g(z)=${tn(sl)}z+${tn(a)}\tanh(2z)$, increasing, so invertible` }] });
      c2.set({ title: 'Density of x = g(z) for Gaussian z', x: { label: 'x', min: lo, max: hi }, y: { label: 'density', min: 0 },
        series: [{ name: 'samples', color: 'muted', width: 1.5, pts: hist, fn: T`histogram of $g(z_i)$ for 20,000 draws $z_i\sim\mathcal N(0,1)$` },
          { name: 'change of variables', color: 1, width: 2.5, pts: dens, fn: T`$p_X(x)=p_Z(z)/g'(z)$ at $x=g(z)$, $p_Z=\mathcal N(0,1)$` }] });
      out.say(T`The density has **${peaks}** ${peaks === 1 ? 'mode' : 'modes'}: where $g$ is steep it spreads mass thin, and where $g'$ is small it piles mass up. The average negative log-likelihood of the samples is ${num(nll, 3)}, computed exactly as $-\log p_Z(z)+\log g'(z)$, with no integral.`); });
  });

  /* 22.2 A one-dimensional latent model where the evidence, the posterior and the ELBO are exact. */
  I.add('elbo', (host, k) => {
    const w = 1.5, sg = 0.5, vp = 1 / (1 + w * w / (sg * sg)), lg = (x, m, v) => -0.5 * Math.log(2 * Math.PI * v) - (x - m) ** 2 / (2 * v), nd = (x, m, v) => Math.exp(lg(x, m, v));
    const xS = k.slider({ id: 'x', sym: 'x', label: 'observed value', min: -4, max: 4, step: 0.05, value: 1.5 }), mS = k.slider({ id: 'm', sym: 'm', label: 'mean of q', min: -3, max: 3, step: 0.02, value: 0 }), sS = k.slider({ id: 's', sym: 's', label: 'standard deviation of q', min: 0.05, max: 2, log: true, value: 0.8 });
    k.row(xS, mS, sS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), zs = lin(-4, 4, 241), ms = lin(-3, 3, 121);
    k.on(() => { const x = xS.val(), m = mS.val(), sd = sS.val(), mp = vp * w * x / (sg * sg), lpx = lg(x, 0, w * w + sg * sg);
      const elbo = (mm, ss) => -0.5 * Math.log(2 * Math.PI * sg * sg) - ((x - w * mm) ** 2 + w * w * ss * ss) / (2 * sg * sg) - 0.5 * (ss * ss + mm * mm - 1 - Math.log(ss * ss)), E = elbo(m, sd);
      c1.set({ title: 'Prior, posterior and your approximation', x: { label: 'latent z', min: -4, max: 4 }, y: { label: 'density', min: 0, max: Math.max(1.4, 1.05 / (sd * Math.sqrt(2 * Math.PI))) },
        series: [{ name: 'prior', color: 'muted', dash: true, pts: zs.map((z) => [z, nd(z, 0, 1)]), fn: T`$p(z)=\mathcal N(0,1)$` }, { name: 'posterior', color: 2, width: 2.5, pts: zs.map((z) => [z, nd(z, mp, vp)]), fn: T`$p(z\mid x)=\mathcal N(${tn(mp, 3)},${tn(vp, 3)})$ for $x\mid z\sim\mathcal N(1.5z,0.25)$, $x=${tn(x)}$` },
          { name: 'q', color: 1, width: 2.5, pts: zs.map((z) => [z, nd(z, m, sd * sd)]), fn: T`$q(z)=\mathcal N(m,s^2)$, $m=${tn(m)}$, $s=${tn(sd, 3)}$` }] });
      c2.set({ title: 'The ELBO as q moves, against the log-likelihood', x: { label: 'mean m of q', min: -3, max: 3 }, y: { label: 'log scale', min: Math.min(lpx - 6, E - 0.5), max: lpx + 0.6 },
        series: [{ name: 'ELBO', color: 1, width: 2.5, pts: ms.map((mm) => [mm, elbo(mm, sd)]), fn: T`$\mathbb E_q\log p(x\mid z)-\mathrm{KL}(q\,\|\,p)$ for $s=${tn(sd, 3)}$` }],
        hlines: [{ y: lpx, label: 'log p(x)', name: 'log-likelihood', color: 2, fn: T`$\log p(x)=\log\mathcal N(x;0,2.5)=${tn(lpx, 3)}$` }], marks: [{ x: m, y: E, label: 'your q', name: 'your q', fn: T`$m=${tn(m)}$` }] });
      out.say(T`$\log p(x)=${tn(lpx, 3)}$ and the ELBO of your $q$ is ${num(E, 3)}: the gap **${num(lpx - E, 3)}** is $\mathrm{KL}(q\,\|\,p(z\mid x))$. It closes exactly at $m=${tn(mp, 3)}$ and $s=\sqrt{0.1}=0.316$, the posterior.`); });
  });

  /* 22.3 The optimal discriminator and the Jensen-Shannon divergence. */
  I.add('gandisc', (host, k) => {
    const nd = (x, m, s2) => Math.exp(-((x - m) ** 2) / (2 * s2)) / Math.sqrt(2 * Math.PI * s2), pd = (x) => 0.5 * nd(x, -1.5, 0.2025) + 0.5 * nd(x, 1.5, 0.2025), xs = lin(-10, 10, 801), dx = xs[1] - xs[0];
    const JS = (mu, sd) => { let t = 0; xs.forEach((x) => { const p = pd(x), q = nd(x, mu, sd * sd), mm = (p + q) / 2; if (p > 1e-300) t += 0.5 * p * Math.log(p / mm); if (q > 1e-300) t += 0.5 * q * Math.log(q / mm); }); return t * dx; };
    const mS = k.slider({ id: 'm', sym: T`\mu`, label: 'generator mean', min: -4, max: 4, step: 0.05, value: -3 }), sS = k.slider({ id: 's', sym: T`\sigma`, label: 'generator spread', min: 0.1, max: 4, log: true, value: 0.5 });
    k.row(mS, sS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), show = lin(-5, 5, 301), mus = lin(-4, 4, 81);
    k.on(() => { const mu = mS.val(), sd = sS.val(), js = JS(mu, sd), curve = mus.map((v) => [v, JS(v, sd)]), bst = curve.reduce((a2, q) => (q[1] < a2[1] ? q : a2));
      c1.set({ title: 'Data, generator and the best discriminator', x: { label: 'x', min: -5, max: 5 }, y: { label: 'density or probability', min: 0, max: 1.05 },
        series: [{ name: 'data', color: 2, width: 2.5, pts: show.map((x) => [x, pd(x)]), fn: T`$p_{\mathrm{data}}=\frac12\mathcal N(-1.5,0.45^2)+\frac12\mathcal N(1.5,0.45^2)$` }, { name: 'generator', color: 1, width: 2.5, pts: show.map((x) => [x, nd(x, mu, sd * sd)]), fn: T`$p_G=\mathcal N(\mu,\sigma^2)$, $\mu=${tn(mu)}$, $\sigma=${tn(sd)}$` },
          { name: 'best discriminator', color: 'ink', dash: true, pts: show.map((x) => { const p = pd(x), q = nd(x, mu, sd * sd); return [x, p + q > 1e-300 ? p / (p + q) : 0.5]; }), fn: T`$D^\ast=\dfrac{p_{\mathrm{data}}}{p_{\mathrm{data}}+p_G}$` }] });
      c2.set({ title: 'Jensen-Shannon divergence as the generator moves', x: { label: 'generator mean \u03BC', min: -4, max: 4 }, y: { label: 'JS divergence', min: 0, max: 0.75 },
        series: [{ name: 'divergence', color: 1, width: 2.5, pts: curve, fn: T`$\mathrm{JS}(p_{\mathrm{data}}\,\|\,p_G)$ for $\sigma=${tn(sd)}$` }],
        hlines: [{ y: Math.LN2, label: 'log 2', name: 'largest possible value', fn: T`$\log2$, for disjoint supports` }], marks: [{ x: mu, y: js, label: 'now', name: 'this generator', fn: T`$\mu=${tn(mu)}$` }] });
      out.say(T`$\mathrm{JS}=${tn(js, 3)}$, so against the best discriminator the generator's value is $2\,\mathrm{JS}-\log4=$ **${num(2 * js - Math.log(4), 3)}**. For this spread the divergence is smallest at ${Math.abs(bst[0]) < 0.05 ? T`$\mu=0$` : T`$\mu=\pm${tn(Math.abs(bst[0]))}$`}. ` + (sd < 0.6 ? 'A narrow generator does best sitting on one mode: the game itself does not punish the missing one, the root of mode collapse.' : 'A wide generator covers both modes at the price of mass between them.') + (js > 0.66 ? ' Far from the data the divergence is stuck near log 2 and gives almost no gradient.' : '')); });
  });

  /* 22.4 Langevin dynamics on a two-mode density: shapes come quickly, the weights of the modes slowly. */
  I.add('langevin', (host, k) => {
    const tg = N6.mix([0.7, 0.3], [-2, 2], [0.6, 0.6]), sc = N6.scorer([0.7, 0.3], [-2, 2], [0.36, 0.36]), NP = 1500, xs = lin(-5, 5, 201);
    const eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.003, max: 0.5, log: true, value: 0.05 }), KS = k.slider({ id: 'K', sym: 'K', label: 'number of steps', min: 1, max: 2000, log: true, int: true, value: 100 }),
      nC = k.check({ id: 'noise', label: 'Add the noise term', value: true });
    k.row(eS, KS, nC); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const e = eS.val(), K = KS.val(), nz = nC.val(), r = M.rng(4), x = new Float64Array(NP); for (let i = 0; i < NP; i++) x[i] = 3 * M.gauss(r);
      const left = [], every = Math.max(1, Math.round(K / 150)), sq = Math.sqrt(2 * e); const share = () => { let c = 0; for (let i = 0; i < NP; i++) if (x[i] < 0) c++; return c / NP; }; left.push([0, share()]);
      for (let j = 1; j <= K; j++) { for (let i = 0; i < NP; i++) x[i] += e * sc(x[i]) + (nz ? sq * M.gauss(r) : 0); if (j % every === 0 || j === K) left.push([j, share()]); }
      const H = N6.tvHist(Array.from(x), tg, -5, 5, 50), bw = 0.2, hist = []; H.cnt.forEach((c, b) => { const v = c / (NP * bw); hist.push([-5 + b * bw, v], [-5 + (b + 1) * bw, v]); });
      c1.set({ title: 'Particles after K steps against the target', x: { label: 'x', min: -5, max: 5 }, y: { label: 'density', min: 0, max: 1.2 },
        series: [{ name: 'target', color: 2, width: 2.5, pts: xs.map((v) => [v, tg.pdf(v)]), fn: T`$p=0.7\,\mathcal N(-2,0.6^2)+0.3\,\mathcal N(2,0.6^2)$` },
          { name: 'particles', color: 1, width: 1.6, pts: hist.map((q) => [q[0], Math.min(q[1], 1.2)]), fn: T`histogram of ${NP} particles, $x_{k+1}=x_k+\eta\nabla\log p(x_k)${nz ? T`+\sqrt{2\eta}\,\xi_k` : ''}$, $x_0\sim\mathcal N(0,9)$` }] });
      c2.set({ title: 'Share of particles in the left mode', x: { label: 'step k', min: 0, max: K }, y: { label: 'share', min: 0, max: 1 },
        series: [{ name: 'left share', color: 1, width: 2, pts: left, fn: T`fraction with $x_k<0$, $\eta=${tn(e, 3)}$` }], hlines: [{ y: 0.7, label: 'target 0.7', name: 'weight of the left mode', fn: T`$0.7$` }] });
      const sh = left[left.length - 1][1];
      out.say(T`After $K=${K}$ steps (time $K\eta=${tn(K * e, 3)}$) the particles are **${num(H.tv, 3)}** from the target in total variation, with ${Math.round(100 * sh)}% in the left mode against 70%. ` + (!nz ? 'Without the noise every particle climbs to the nearest mode: this is gradient ascent on log p, not sampling.' : e > 0.2 ? 'A large step blurs each mode: the bias of the discretization.' : 'The shape of each mode appears within a short time, but particles cross the low-density gap between the modes only rarely, so the weights need a much longer time.')); });
  });

  /* 22.5 The forward process: densities at every noise level and the score the reverse process follows. */
  I.add('diffuse', (host, k) => {
    let data = 'two'; const DATA = { two: N6.mix([0.4, 0.6], [-2, 1.5], [0.35, 0.5]), three: N6.mix([0.3, 0.45, 0.25], [-2.2, 0, 2], [0.25, 0.4, 0.3]) }, FN = { two: T`$p_0=0.4\,\mathcal N(-2,0.35^2)+0.6\,\mathcal N(1.5,0.5^2)$`, three: T`$p_0$: three Gaussians at $-2.2$, $0$, $2$` };
    const tS = k.slider({ id: 't', sym: 't', label: 'noise level (time)', min: 0.001, max: 6, log: true, value: 0.3 });
    k.row(tS, k.seg('Data', [['two', 'Two modes'], ['three', 'Three modes']], data, (v) => { data = v; }));
    const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read(), xs = lin(-4, 4, 321), dx = xs[1] - xs[0];
    k.on(() => { const t = tS.val(), ab = Math.exp(-t), d0 = DATA[data], pt = d0.at(ab), nrm = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
      const tv = 0.5 * xs.reduce((a, x) => a + Math.abs(pt.pdf(x) - nrm(x)), 0) * dx, smax = Math.max(...xs.map((x) => Math.abs(pt.score(x))));
      c1.set({ title: 'Density at noise level t', x: { label: 'x', min: -4, max: 4 }, y: { label: 'density', min: 0, max: data === 'two' ? 0.75 : 0.8 },
        series: [{ name: 'data', color: 'muted', dash: true, pts: xs.map((x) => [x, Math.min(d0.pdf(x), 0.8)]), fn: FN[data] }, { name: 'noise', color: 2, dash: true, pts: xs.map((x) => [x, nrm(x)]), fn: T`$\mathcal N(0,1)$` },
          { name: 'at time t', color: 1, width: 2.5, pts: xs.map((x) => [x, Math.min(pt.pdf(x), 0.8)]), fn: T`$p_t$: law of $\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, $\bar\alpha_t=e^{-t}=${tn(ab, 3)}$` }] });
      c2.set({ title: 'The score at noise level t', x: { label: 'x', min: -4, max: 4 }, y: { label: 'score', min: -8, max: 8 },
        series: [{ name: 'score of the noise', color: 2, dash: true, pts: [[-4, 4], [4, -4]], fn: T`$-x$` }, { name: 'score at time t', color: 1, width: 2.5, pts: xs.map((x) => [x, clip(pt.score(x), -9, 9)]), fn: T`$\nabla\log p_t(x)$, $t=${tn(t, 3)}$` }] });
      out.say(T`At $t=${tn(t, 3)}$, $\bar\alpha_t=${tn(ab, 3)}$: $p_t$ is **${num(tv, 3)}** from $\mathcal N(0,1)$ in total variation, and the score reaches ${num(smax, 2)} in size. Small $t$ keeps the modes and a steep score; by $t=6$ only noise is left, with score $-x$. The reverse process needs the score at every level in between.`); });
  });
})();
