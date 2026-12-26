/* Interactive illustrations, Part V: units 15 (architectures), 16 (dynamical systems), 17 (reinforcement learning)
   and 18 (verification). Same conventions as ix-1 to ix-4: a Plotted key with the formula of everything drawn,
   formal variables apart from other settings, and a readout with the numbers. */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, s = A.s, T = String.raw;
  const lin = I.lin, num = I.num, tn = P.tn, relu = I.relu;
  const C = (n) => 'var(--' + n + ')';
  const sech2 = (z) => { const c = Math.cosh(z); return isFinite(c) ? 1 / (c * c) : 0; };
  /* least squares by the normal equations with a tiny ridge */
  const lsq = (rows, rhs, ridge) => { const p = rows[0].length, G = M.range(p, () => new Array(p).fill(0)), g = new Array(p).fill(0);
    rows.forEach((r, i) => { for (let a = 0; a < p; a++) { if (!r[a]) continue; g[a] += r[a] * rhs[i]; for (let b = 0; b < p; b++) G[a][b] += r[a] * r[b]; } });
    let tr = 0; for (let a = 0; a < p; a++) tr += G[a][a]; for (let a = 0; a < p; a++) G[a][a] += (ridge || 1e-10) * (tr / p + 1e-12); return M.solve(G, g); };
  /* random tanh features, fixed by a seed */
  const feats = (m, seed, scale) => { const r = M.rng(seed); return M.range(m, () => ({ w: (r() * 2 - 1) * scale, b: (r() * 2 - 1) * scale })); };
  const svgText = (x, y, t, o) => s('text', Object.assign({ class: 'lbl', x, y }, o || {}), t);

  /* ===================== Unit 15 ===================== */

  /* 15.2 A convolution commutes with shifts. */
  I.add('conv', (host, k) => {
    const n = 48; let sig = 'bump', fil = 'avg';
    const SIG = { bump: (i) => Math.exp(-(((i - 16) / 4) ** 2)), steps: (i) => (i >= 10 && i <= 22 ? 1 : i >= 30 && i <= 34 ? 0.6 : 0), noise: (i) => Math.exp(-(((i - 16) / 4) ** 2)) + 0.18 * Math.sin(1.7 * i) * Math.cos(0.9 * i * i) };
    const FIL = { avg: [0.2, 0.2, 0.2, 0.2, 0.2], edge: [0, 0.5, 0, -0.5, 0], sharp: [-0.25, -0.5, 2.5, -0.5, -0.25] }, FN = { avg: T`w=(\tfrac15,\tfrac15,\tfrac15,\tfrac15,\tfrac15)`, edge: T`w=(0,\tfrac12,0,-\tfrac12,0)`, sharp: T`w=(-\tfrac14,-\tfrac12,\tfrac52,-\tfrac12,-\tfrac14)` };
    const md = (i) => ((i % n) + n) % n, conv = (w, x) => M.range(n, (i) => { let t = 0; for (let j = -2; j <= 2; j++) t += w[j + 2] * x[md(i - j)]; return t; }), shift = (x, sh) => M.range(n, (i) => x[md(i - sh)]);
    const sS = k.slider({ id: 's', sym: 's', label: 'shift', min: 0, max: 24, step: 1, value: 6, int: true });
    k.row(sS, k.seg('Signal', [['bump', 'Bump'], ['steps', 'Steps'], ['noise', 'Noisy bump']], sig, (v) => { sig = v; }), k.seg('Filter', [['avg', 'Average'], ['edge', 'Edge'], ['sharp', 'Sharpen']], fil, (v) => { fil = v; }, { sym: 'w' }));
    const c1 = k.chart({ h: 200 }), c2 = k.chart({ h: 200 }), out = k.read();
    k.on(() => { const sh = sS.val(), x = M.range(n, SIG[sig]), w = FIL[fil], xs = shift(x, sh), y1 = conv(w, xs), y2 = shift(conv(w, x), sh), err = Math.max(...y1.map((v, i) => Math.abs(v - y2[i])));
      c1.set({ title: 'Input signal and the same signal shifted', x: { label: 'position i (cyclic, 48 positions)', min: 0, max: n - 1 }, y: { label: 'value', min: -0.5, max: 1.4 },
        series: [{ name: 'input x', color: 'muted', pts: x.map((v, i) => [i, v]), fn: T`$x_i$` }, { name: 'shifted input', color: 1, width: 2.5, pts: xs.map((v, i) => [i, v]), fn: T`$(S^sx)_i=x_{i-s}$, $s=${sh}$` }] });
      c2.set({ title: 'Convolution of the shifted input, and the shifted convolution', x: { label: 'position i', min: 0, max: n - 1 }, y: { label: 'value', min: fil === 'sharp' ? -1 : -0.6, max: fil === 'sharp' ? 2.6 : 1.2 },
        series: [{ name: 'output of the shifted input', color: 1, width: 2.5, pts: y1.map((v, i) => [i, v]), fn: T`$(w*S^sx)_i=\sum_{j=-2}^{2}w_jx_{i-j-s}$, ${FN[fil]}` }, { name: 'shifted output', color: 2, mode: 'points', r: 3.2, pts: y2.map((v, i) => [i, v]), fn: T`$(S^s(w*x))_i$` }] });
      out.say(T`Shift by $s=${sh}$: the largest difference between $w*(S^sx)$ and $S^s(w*x)$ is **${num(err, 6)}**, so the two outputs coincide. The filter has 5 weights; a dense linear map on 48 positions has $48^2=2304$.`); });
  });

  /* 15.3 Gradient norms through L layers, with and without the identity path. */
  I.add('resjac', (host, k) => {
    const d = 16;
    const LS = k.slider({ id: 'L', sym: 'L', label: 'depth', min: 2, max: 80, step: 1, value: 40, int: true }), sS = k.slider({ id: 's', sym: 's', label: 'branch scale', min: 0.2, max: 2.5, step: 0.05, value: 1.2 }),
      sc = k.check({ id: 'sc', label: 'Divide each branch by the depth ($K=c/L$)', value: true });
    k.row(LS, sS, sc); const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const L = LS.val(), sv = sS.val(), byL = sc.val(), r = M.rng(11), mats = M.range(L, () => M.range(d * d, () => M.gauss(r) * sv / Math.sqrt(d)));
      const vecs = M.range(6, () => { const v = M.range(d, () => M.gauss(r)), nv = Math.hypot(...v); return v.map((t) => t / nv); });
      const run = (res) => { const meds = []; let cur = vecs.map((v) => v.slice()); meds.push(1);
        for (let l = 0; l < L; l++) { const Wm = mats[l], f = byL ? 1 / L : 1; cur = cur.map((v) => M.range(d, (i) => { let t = 0; for (let j = 0; j < d; j++) t += Wm[i * d + j] * v[j]; return (res ? v[i] : 0) + (res ? f : 1) * t; }));
          const ns = cur.map((v) => Math.hypot(...v)).sort((a, b) => a - b); meds.push(ns[3]); } return meds; };
      const pl = run(false), rs = run(true), K = 2 * sv * (byL ? 1 / L : 1), bound = M.range(L + 1, (l) => Math.pow(1 + K, l));
      ch.set({ title: 'Norm of a gradient passed back through l layers (median of six directions)', x: { label: 'number of layers l', min: 0, max: L }, y: { label: 'norm', log: true, min: 1e-8, max: 1e8 },
        series: [{ name: 'without skip', color: 2, width: 2.5, pts: pl.map((v, l) => [l, Math.max(v, 1e-12)]), fn: T`$\|A_l\cdots A_1v\|$, $A$ random with entries of variance $s^2/d$, $s=${tn(sv)}$, $d=16$` },
          { name: 'with skip', color: 1, width: 2.5, pts: rs.map((v, l) => [l, v]), fn: T`$\|(I+${byL ? T`\tfrac1L` : ''}A_l)\cdots(I+${byL ? T`\tfrac1L` : ''}A_1)v\|$` },
          { name: 'upper bound', color: 'muted', dash: true, pts: bound.map((v, l) => [l, Math.min(v, 1e9)]), fn: T`$(1+K)^l$ with $K\approx2s${byL ? '/L' : ''}$, the norm of one branch` }] });
      out.say(T`After $L=${L}$ layers the plain product has norm about **${num(pl[L], 3)}**, the residual one **${num(rs[L], 3)}**. ` + (byL ? T`With branches scaled by $1/L$ the residual norm stays within a factor $e^{\pm2s}$ whatever the depth.` : T`Without the $1/L$ scaling, the residual factors $(1+K)$ compound too: the identity path helps only when the branches are small.`)); });
  });

  /* 15.4 Gradients through time in a random tanh recurrent network, against an LSTM cell path. */
  I.add('rnngrad', (host, k) => {
    const d = 16, Tn = 100; let act = 'tanh';
    const rS = k.slider({ id: 'r', sym: T`\rho`, label: 'spectral radius of W', min: 0.5, max: 1.5, step: 0.01, value: 0.9 }), fS = k.slider({ id: 'f', sym: 'f', label: 'LSTM forget gate', min: 0.8, max: 1, step: 0.002, value: 0.98 });
    k.row(rS, fS, k.seg('Activation', [['tanh', 'tanh'], ['lin', 'linear']], act, (v) => { act = v; })); const ch = k.chart({ h: 260 }), out = k.read();
    /* a random orthogonal matrix, by Gram-Schmidt */
    const r0 = M.rng(5), G = M.range(d, () => M.range(d, () => M.gauss(r0))), Q = [];
    G.forEach((v) => { let u = v.slice(); Q.forEach((q) => { let t = 0; for (let i = 0; i < d; i++) t += u[i] * q[i]; for (let i = 0; i < d; i++) u[i] -= t * q[i]; }); const nu = Math.hypot(...u); Q.push(u.map((t) => t / nu)); });
    const inputs = M.range(Tn + 1, () => M.range(d, () => 0.5 * M.gauss(r0)));
    k.on(() => { const rho = rS.val(), fg = fS.val(), W = Q.map((row) => row.map((t) => t * rho));
      let h = new Array(d).fill(0); const D = [];
      for (let t = 1; t <= Tn; t++) { const z = M.range(d, (i) => { let v = inputs[t][i]; for (let j = 0; j < d; j++) v += W[i][j] * h[j]; return v; }); D.push(z.map((v) => (act === 'tanh' ? sech2(v) : 1))); h = z.map((v) => (act === 'tanh' ? Math.tanh(v) : v)); }
      let g = M.range(d, (i) => (i === 0 ? 1 : 0)); const norms = [[0, 1]];
      for (let lag = 1; lag <= Tn; lag++) { const Ds = D[Tn - lag]; const gd = g.map((v, i) => v * Ds[i]); g = M.range(d, (j) => { let v = 0; for (let i = 0; i < d; i++) v += W[i][j] * gd[i]; return v; }); norms.push([lag, Math.max(Math.hypot(...g), 1e-30)]); }
      const at50 = norms[50][1];
      ch.set({ title: 'Size of the gradient with respect to the state a given number of steps back', x: { label: 'lag T - t (steps)', min: 0, max: Tn }, y: { label: 'norm', log: true, min: 1e-12, max: 1e12 },
        series: [{ name: 'recurrent network', color: 1, width: 2.5, pts: norms, fn: T`$\|\partial h_T/\partial h_t\|$ for $h_t=${act === 'tanh' ? T`\tanh` : ''}(Wh_{t-1}+u_t)$, $W=\rho Q$ with $Q$ orthogonal, $\rho=${tn(rho)}$` },
          { name: 'bound', color: 'muted', dash: true, pts: norms.map((q) => [q[0], Math.max(Math.pow(rho, q[0]), 1e-30)]), fn: T`$(\gamma\|W\|)^{T-t}$ with $\gamma=1$: $\rho^{T-t}$` },
          { name: 'LSTM cell path', color: 2, width: 2.5, pts: norms.map((q) => [q[0], Math.max(Math.pow(fg, q[0]), 1e-30)]), fn: T`$\prod_sf_s=f^{\,T-t}$, $f=${tn(fg, 3)}$` }] });
      out.say(T`At a lag of 50 steps the recurrent gradient is **${num(at50, 3)}** and the LSTM cell path **${num(Math.pow(fg, 50), 3)}**. ` + (act === 'tanh' ? T`tanh shrinks the gradient further wherever units saturate, so the curve lies below $\rho^{T-t}$.` : T`Without a nonlinearity the gradient is $W^{T-t}$ applied to a vector, exactly $\rho^{T-t}$ times its length.`)); });
  });

  /* 15.5 One query attending to seven keys. */
  I.add('attention', (host, k) => {
    const n = 7, keys = M.range(n, (j) => { const a = 2 * Math.PI * j / n + 0.3, rr = 0.75 + 0.25 * Math.cos(3 * j); return [rr * Math.cos(a), rr * Math.sin(a)]; });
    const thS = k.slider({ id: 'th', sym: T`\theta`, label: 'direction of the query (degrees)', min: 0, max: 360, step: 1, value: 40, int: true }), qS = k.slider({ id: 'q', sym: T`\|q\|`, label: 'length of the query', min: 0, max: 6, step: 0.05, value: 2 }),
      tS = k.slider({ id: 't', sym: T`\tau`, label: 'temperature (the divisor of the scores)', min: 0.25, max: 8, step: 0.05, value: 1 });
    k.row(thS, qS, tS); const svg = k.svg(620, 300, 'One query and seven keys in the plane, and the attention weight of each key'), key = k.plotted(), out = k.read();
    k.on(() => { const th = thS.val() * Math.PI / 180, ql = qS.val(), tau = tS.val(), q = [ql * Math.cos(th), ql * Math.sin(th)], sc = keys.map((kk) => (q[0] * kk[0] + q[1] * kk[1]) / tau), mx = Math.max(...sc), ex = sc.map((v) => Math.exp(v - mx)), Z = ex.reduce((a, b) => a + b, 0), al = ex.map((v) => v / Z);
      const o = [0, 1].map((c) => al.reduce((t, a, j) => t + a * keys[j][c], 0)), H = -al.reduce((t, a) => t + (a > 0 ? a * Math.log(a) : 0), 0);
      const cx = 150, cy = 150, R = 115, X = (v) => cx + v * R, Y = (v) => cy - v * R, kids = [];
      kids.push(s('circle', { cx, cy, r: R, fill: 'none', stroke: C('rule'), 'stroke-dasharray': '3 4' }));
      keys.forEach((kk, j) => { kids.push(s('line', { x1: cx, y1: cy, x2: X(kk[0]), y2: Y(kk[1]), stroke: C('rule2'), 'stroke-width': 1 }), s('circle', { cx: X(kk[0]), cy: Y(kk[1]), r: 4 + 16 * al[j], fill: C('s2'), 'fill-opacity': 0.25 + 0.75 * al[j], stroke: C('paper'), 'stroke-width': 1.5 }), svgText(X(kk[0] * 1.17) - 5, Y(kk[1] * 1.17) + 4, 'k' + (j + 1))); });
      const qd = Math.min(1.25, ql / 4); kids.push(s('line', { x1: cx, y1: cy, x2: X(qd * Math.cos(th)), y2: Y(qd * Math.sin(th)), stroke: C('s1'), 'stroke-width': 3 }), svgText(X(qd * Math.cos(th)) + 6, Y(qd * Math.sin(th)) - 6, 'q'));
      kids.push(s('circle', { cx: X(o[0]), cy: Y(o[1]), r: 7, fill: C('s3'), stroke: C('paper'), 'stroke-width': 2 }), svgText(X(o[0]) + 9, Y(o[1]) + 14, 'output'));
      const bx = 330, bw = 36, base = 250; kids.push(s('line', { x1: bx - 6, x2: bx + n * bw, y1: base, y2: base, stroke: C('axis') }));
      al.forEach((a, j) => { const hh = a * 200; kids.push(s('rect', { x: bx + j * bw + 4, y: base - hh, width: bw - 8, height: Math.max(hh, 0.5), rx: 3, fill: C('s2') }), svgText(bx + j * bw + 8, base + 16, 'k' + (j + 1)), svgText(bx + j * bw + 3, base - hh - 5, a.toFixed(2))); });
      kids.push(svgText(bx, 28, 'attention weights'));
      svg.replaceChildren(...kids);
      key.set([{ color: C('s2'), kind: 'dot', name: 'keys and their weights', fn: T`$\alpha_j=e^{q\cdot k_j/\tau}\big/\sum_le^{q\cdot k_l/\tau}$, $\tau=${tn(tau)}$` }, { color: C('s1'), kind: 'line', name: 'query', fn: T`$q$, $\|q\|=${tn(ql)}$, direction ${thS.val()}°` }, { color: C('s3'), kind: 'dot', name: 'output', fn: T`$\sum_j\alpha_jk_j$ (values equal to keys here)` }]);
      out.say(T`The largest weight is **${num(Math.max(...al), 3)}** and the entropy of the weights is ${num(H, 2)} (a uniform average has $\ln7\approx1.95$). Scores of size $\|q\|\,\|k\|/\tau$: a long query or a small $\tau$ makes attention a hard maximum, a short one a plain average. With $d_k$-dimensional random vectors the scores spread like $\sqrt{d_k}$, so $\tau=\sqrt{d_k}$ keeps them of order 1.`); });
  });

  /* 15.6 Weisfeiler-Leman color refinement on pairs of graphs. */
  I.add('wl', (host, k) => {
    const PAIRS = {
      cyc: { a: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], b: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]], n: 6, la: '6-cycle', lb: 'two triangles' },
      star: { a: [[0, 1], [1, 2], [2, 3]], b: [[0, 1], [0, 2], [0, 3]], n: 4, la: 'path', lb: 'star' },
      tree: { a: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], n: 6, la: 'leaf on the second node', lb: 'leaf on the middle node' } };
    let pk = 'cyc';
    const rS = k.slider({ id: 'r', sym: 'r', label: 'rounds of refinement', min: 0, max: 4, step: 1, value: 1, int: true });
    k.row(rS, k.seg('Pair of graphs', [['cyc', 'Cycle and triangles'], ['star', 'Path and star'], ['tree', 'Two trees']], pk, (v) => { pk = v; })); const svg = k.svg(620, 250, 'Two graphs with each node colored by its Weisfeiler-Leman color'), key = k.plotted(), out = k.read();
    const PAL = ['s1', 's2', 's3', 'p1-pop', 'p3-pop', 'p5-pop', 'p4-pop', 'p2-pop', 'ink3'];
    const refine = (pr, R) => { const nb = (E, n) => { const N = M.range(n, () => []); E.forEach(([u, v]) => { N[u].push(v); N[v].push(u); }); return N; };
      const Na = nb(pr.a, pr.n), Nb = nb(pr.b, pr.n); let ca = new Array(pr.n).fill(0), cb = new Array(pr.n).fill(0); const hist = []; let sep = null;
      const histOf = (c) => { const m = {}; c.forEach((v) => { m[v] = (m[v] || 0) + 1; }); return JSON.stringify(Object.keys(m).sort().map((x) => [x, m[x]])); };
      for (let t = 0; t <= 4; t++) { hist.push([ca.slice(), cb.slice()]); if (sep === null && histOf(ca) !== histOf(cb)) sep = t;
        const sig = (c, N, v) => c[v] + '|' + N[v].map((u) => c[u]).sort((x, y) => x - y).join(','), all = {}, ids = []; [[ca, Na], [cb, Nb]].forEach(([c, N]) => { for (let v = 0; v < pr.n; v++) ids.push(sig(c, N, v)); });
        [...new Set(ids)].sort().forEach((x, i) => { all[x] = i; }); ca = M.range(pr.n, (v) => all[sig(ca, Na, v)]); cb = M.range(pr.n, (v) => all[sig(cb, Nb, v)]); }
      return { hist, sep, R }; };
    const layout = (n, ox) => M.range(n, (i) => [ox + 85 * Math.cos(2 * Math.PI * i / n - Math.PI / 2), 120 + 85 * Math.sin(2 * Math.PI * i / n - Math.PI / 2)]);
    k.on(() => { const pr = PAIRS[pk], R = rS.val(), res = refine(pr, R), [ca, cb] = res.hist[R], kids = [];
      [[pr.a, ca, 155, pr.la], [pr.b, cb, 465, pr.lb]].forEach(([E, c, ox, lab]) => { const pos = layout(pr.n, ox);
        E.forEach(([u, v]) => kids.push(s('line', { x1: pos[u][0], y1: pos[u][1], x2: pos[v][0], y2: pos[v][1], stroke: C('ink3'), 'stroke-width': 2 })));
        pos.forEach((p, i) => kids.push(s('circle', { cx: p[0], cy: p[1], r: 13, fill: C(PAL[c[i] % PAL.length]), stroke: C('paper'), 'stroke-width': 2 })));
        kids.push(svgText(ox, 238, lab, { 'text-anchor': 'middle' })); });
      svg.replaceChildren(...kids);
      key.set([{ color: C('s1'), kind: 'dot', name: 'node colors', fn: T`$c_v^{(t+1)}=\mathrm{new}\bigl(c_v^{(t)},\{\!\{c_u^{(t)}:u\in N(v)\}\!\}\bigr)$, after $t=${R}$ rounds` }]);
      const same = res.sep === null || res.sep > R;
      out.say(T`After ${R} round${R === 1 ? '' : 's'} the color histograms of the two graphs are **${same ? 'equal' : 'different'}**. ` + (res.sep === null ? 'They stay equal in every round: the test, and every message-passing network, cannot tell these graphs apart.' : T`The test separates the pair at round ${res.sep}, so a message-passing network with ${res.sep} layer${res.sep === 1 ? '' : 's'} can too.`)); });
  });

  /* ===================== Unit 16 ===================== */

  /* 16.1 Euler steps against the flow of x' = a(x - x^3). */
  I.add('flow', (host, k) => {
    const hS = k.slider({ id: 'h', sym: 'h', label: 'step size', min: 0.05, max: 1.6, step: 0.01, value: 0.3 }), aS = k.slider({ id: 'a', sym: 'a', label: 'strength of the field', min: 0.5, max: 3, step: 0.05, value: 1 });
    k.row(hS, aS); const ch = k.chart({ h: 290 }), out = k.read();
    k.on(() => { const h = hS.val(), a = aS.val(), Tm = 4, x0 = lin(-1.6, 1.6, 9), f = (x) => a * (x - x * x * x), cl = (v) => A.clamp(v, -3, 3);
      const exact = x0.map((x) => { let y = x; const pts = [[0, y]], dt = 0.002; for (let t = dt; t <= Tm + 1e-9; t += dt) { const k1 = f(y), k2 = f(y + dt * k1 / 2), k3 = f(y + dt * k2 / 2), k4 = f(y + dt * k3); y += dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6; if (Math.round(t / dt) % 20 === 0) pts.push([t, y]); } return pts; });
      const N = Math.ceil(Tm / h - 1e-9), eul = x0.map((x) => { let y = x; const pts = [[0, y]]; for (let i = 1; i <= N; i++) { y = y + h * f(y); if (!isFinite(y) || Math.abs(y) > 1e6) { y = Math.sign(y || 1) * 1e6; } pts.push([i * h, y]); } return pts; });
      let cross = null, blow = eul.some((p) => p.some((q) => Math.abs(q[1]) > 50));
      for (let i = 1; i <= N && cross === null; i++) for (let j = 0; j < 8; j++) if (eul[j][i][1] > eul[j + 1][i][1] + 1e-12) { cross = i; break; }
      const series = []; exact.forEach((p, j) => series.push({ color: 'muted', width: 1.3, pts: p, name: j === 0 ? 'exact flow' : undefined, fn: j === 0 ? T`$\dot x=a\,(x-x^3)$, $a=${tn(a)}$, nine starting points` : undefined }));
      eul.forEach((p, j) => series.push({ color: 1, mode: 'both', r: 2.8, width: 1.6, pts: p.map((q) => [q[0], cl(q[1])]), name: j === 0 ? 'Euler steps' : undefined, fn: j === 0 ? T`$x_{k+1}=x_k+h\,a\,(x_k-x_k^3)$, $h=${tn(h)}$` : undefined }));
      ch.set({ title: 'Solutions of a one-dimensional ODE and Euler steps with step h', x: { label: 'time t', min: 0, max: Tm }, y: { label: 'state x', min: -2.2, max: 2.2 }, series });
      out.say(T`With $h=${tn(h)}$, ${N} steps. ` + (blow ? T`Some Euler trajectories **blow up**: the step overshoots so far that the cubic term takes over.` : cross ? T`Two Euler trajectories **change order** at step ${cross}: a residual network with steps this large is not a flow.` : T`The Euler trajectories **keep their order**, like the exact solutions.`) + T` Near the stable states $x=\pm1$ the field has slope $-2a$, so Euler overshoots them once $h>1/(2a)=${tn(1 / (2 * a), 3)}$ and stops converging to them once $h>1/a=${tn(1 / a, 3)}$.`); });
  });

  /* 16.2 A linear system, its trajectories, and the solution of the Lyapunov equation. */
  I.add('lyaplin', (host, k) => {
    const S = (id, sym, label, v) => k.slider({ id, sym, label, min: -2, max: 2, step: 0.05, value: v });
    const aS = S('a', 'a_{11}', 'entry (1,1)', -0.5), bS = S('b', 'a_{12}', 'entry (1,2)', 1.5), cS = S('c', 'a_{21}', 'entry (2,1)', -1.2), dS = S('d', 'a_{22}', 'entry (2,2)', -0.6);
    k.row(aS, bS, cS, dS); const fld = k.field({ h: 360, w: 640 }), out = k.read();
    k.on(() => { const a = aS.val(), b = bS.val(), c = cS.val(), d = dS.val(), tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det, hurwitz = tr < 0 && det > 0;
      const ev = disc >= 0 ? [(tr + Math.sqrt(disc)) / 2, (tr - Math.sqrt(disc)) / 2] : null, evTxt = ev ? T`$${tn(ev[0], 3)}$ and $${tn(ev[1], 3)}$` : T`$${tn(tr / 2, 3)}\pm${tn(Math.sqrt(-disc) / 2, 3)}i$`;
      /* A^T P + P A = -I for symmetric P = [[p, q], [q, r]]: three linear equations */
      let Pm = null; if (hurwitz) { const sol = M.solve([[2 * a, 2 * c, 0], [b, a + d, c], [0, 2 * b, 2 * d]], [-1, 0, -1]); Pm = { p: sol[0], q: sol[1], r: sol[2] }; }
      const f = (x, y) => [a * x + b * y, c * x + d * y], starts = M.range(8, (i) => [1.7 * Math.cos(2 * Math.PI * i / 8 + 0.2), 1.7 * Math.sin(2 * Math.PI * i / 8 + 0.2)]);
      const paths = starts.map((p0, i) => { let p = p0.slice(); const pts = [p.slice()], dt = 0.02; for (let t = 0; t < 400; t++) { const k1 = f(p[0], p[1]), k2 = f(p[0] + dt * k1[0] / 2, p[1] + dt * k1[1] / 2), k3 = f(p[0] + dt * k2[0] / 2, p[1] + dt * k2[1] / 2), k4 = f(p[0] + dt * k3[0], p[1] + dt * k3[1]);
        p = [p[0] + dt * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, p[1] + dt * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6]; if (Math.abs(p[0]) > 4 || Math.abs(p[1]) > 4) break; if (t % 3 === 0) pts.push(p.slice()); }
        return { pts, color: i === 0 ? 1 : 1, dots: false, name: i === 0 ? 'trajectories' : undefined, fn: i === 0 ? T`$\dot x=Ax$, $A=\begin{pmatrix}${tn(a)}&${tn(b)}\\${tn(c)}&${tn(d)}\end{pmatrix}$` : undefined }; });
      const V = Pm ? (x, y) => Pm.p * x * x + 2 * Pm.q * x * y + Pm.r * y * y : () => 0, lv = Pm ? [0.05, 0.15, 0.35, 0.7, 1.2, 2].map((t) => t * (Pm.p + Pm.r)) : [];
      fld.set({ title: 'Trajectories of a linear system and level sets of the Lyapunov function', key: 'ly' + [a, b, c, d].join(','), xmin: -2, xmax: 2, ymin: -2, ymax: 2, f: V, levels: lv, fn: Pm ? T`levels of $V(x)=x^\top Px$ with $A^\top P+PA=-I$` : undefined, fnName: 'Lyapunov level sets', paths,
        marks: [{ x: 0, y: 0, color: 'ink', name: 'equilibrium', fn: T`$x=0$` }] });
      out.say(T`Eigenvalues ${evTxt}. ` + (hurwitz ? T`$A$ is Hurwitz, and $P=\begin{pmatrix}${tn(Pm.p, 3)}&${tn(Pm.q, 3)}\\${tn(Pm.q, 3)}&${tn(Pm.r, 3)}\end{pmatrix}\succ0$ solves $A^\top P+PA=-I$. Along every trajectory $\dot V=-\|x\|^2$, so the trajectories cross the ellipses inward.` : T`$A$ has an eigenvalue with nonnegative real part, so **no** $P\succ0$ solves $A^\top P+PA=-I$: there is no quadratic Lyapunov function, and some trajectories do not approach 0.`)); });
  });

  /* 16.3 A physics-informed fit of u' = -a u, u(0) = 1, solved exactly by least squares on the output weights. */
  I.add('pinn', (host, k) => {
    const aS = k.slider({ id: 'a', sym: 'a', label: 'decay rate (negative: growth)', min: -2, max: 3, step: 0.05, value: 1.5 }), mS = k.slider({ id: 'm', label: 'Number of tanh units', min: 2, max: 40, step: 1, value: 8, int: true }),
      nS = k.slider({ id: 'n', label: 'Number of collocation points', min: 4, max: 60, step: 1, value: 12, int: true }), lS = k.slider({ id: 'l', sym: T`\lambda`, label: 'weight of the initial condition', min: 0.01, max: 100, value: 10, log: true });
    k.row(aS, lS, mS, nS); const c1 = k.chart({ h: 230 }), c2 = k.chart({ h: 200 }), out = k.read();
    k.on(() => { const a = aS.val(), m = mS.val(), Nr = nS.val(), lam = lS.val(), Tm = 2, F = feats(m, 7, 3), ts = lin(0, Tm, Nr);
      const row = (t) => [a].concat(F.map((q) => q.w * sech2(q.w * t + q.b) + a * Math.tanh(q.w * t + q.b))), rows = ts.map(row), rhs = ts.map(() => 0);
      rows.push([Math.sqrt(lam)].concat(F.map((q) => Math.sqrt(lam) * Math.tanh(q.b)))); rhs.push(Math.sqrt(lam));
      const cf = lsq(rows, rhs), u = (t) => cf[0] + F.reduce((v, q, j) => v + cf[j + 1] * Math.tanh(q.w * t + q.b), 0), du = (t) => F.reduce((v, q, j) => v + cf[j + 1] * q.w * sech2(q.w * t + q.b), 0);
      const grid = lin(0, Tm, 241), ex = (t) => Math.exp(-a * t), res = grid.map((t) => du(t) + a * u(t)), err = grid.map((t) => u(t) - ex(t));
      const eps = Math.max(...res.map(Math.abs)), e0 = Math.abs(u(0) - 1), emax = Math.max(...err.map(Math.abs)), bound = a > 0 ? e0 + eps / a : NaN, top = Math.max(2, ex(Tm) * 1.15);
      c1.set({ title: 'Exact solution and the physics-informed fit', x: { label: 'time t', min: 0, max: Tm }, y: { label: 'u(t)', min: Math.min(0, ...grid.map(u)) - 0.05, max: top },
        series: [{ name: 'exact', color: 'muted', width: 3, pts: grid.map((t) => [t, ex(t)]), fn: T`$u(t)=e^{-at}$, $a=${tn(a)}$` }, { name: 'fit', color: 1, width: 2, pts: grid.map((t) => [t, u(t)]), fn: T`$u_\theta(t)=c_0+\sum_{j=1}^{${m}}c_j\tanh(w_jt+b_j)$, $c$ by least squares` },
          { name: 'collocation points', color: 2, mode: 'points', r: 3.5, pts: ts.map((t) => [t, u(t)]), fn: T`$${Nr}$ points where $u_\theta'+au_\theta$ is penalized` }] });
      c2.set({ title: 'Size of the residual and of the error', x: { label: 'time t', min: 0, max: Tm }, y: { label: 'absolute value', log: true, min: 1e-8, max: 100 },
        series: [{ name: 'residual', color: 2, pts: grid.map((t, i) => [t, Math.max(Math.abs(res[i]), 1e-12)]), fn: T`$|u_\theta'(t)+a\,u_\theta(t)|$` }, { name: 'error', color: 1, pts: grid.map((t, i) => [t, Math.max(Math.abs(err[i]), 1e-12)]), fn: T`$|u_\theta(t)-e^{-at}|$` }],
        hlines: a > 0 ? [{ y: Math.max(bound, 1e-12), label: 'bound', name: 'bound of the proposition', fn: T`$\varepsilon_0+\varepsilon/a=${tn(bound, 3)}$` }] : [] });
      out.say(T`Largest residual $\varepsilon=${num(eps, 3)}$, initial error $\varepsilon_0=${num(e0, 3)}$, largest error **${num(emax, 3)}**. ` + (a > 0 ? T`For this stable equation the error stays below $\varepsilon_0+\varepsilon/a=${num(bound, 3)}$.` : a < 0 ? T`With $a<0$ the equation is unstable: errors grow like $e^{|a|t}$, so a small residual no longer guarantees a small error.` : T`With $a=0$ the error can grow linearly, like $\varepsilon t$.`)); });
  });

  /* 16.4 Learning W for x' = -x + x^3 from Zubov's equation, then certifying a sublevel set. */
  I.add('zubov', (host, k) => {
    let seed = 3; const f = (x) => -x + x * x * x, Psi = (x) => x * x, Wex = (x) => (Math.abs(x) < 1 ? 1 - Math.sqrt(1 - x * x) : 1);
    const mS = k.slider({ id: 'm', label: 'Number of tanh units', min: 3, max: 30, step: 1, value: 12, int: true }), RS = k.slider({ id: 'R', sym: 'R', label: 'half-width of the training interval', min: 0.3, max: 0.97, step: 0.01, value: 0.9 });
    k.row(mS, RS, k.button('New random units', () => { seed += 1; })); const c1 = k.chart({ h: 240 }), c2 = k.chart({ h: 190 }), out = k.read();
    k.on(() => { const m = mS.val(), R = RS.val(), F = feats(m, 100 + seed, 4), xs = lin(-R, R, 81);
      const row = (x) => [-Psi(x)].concat(F.map((q) => q.w * sech2(q.w * x + q.b) * f(x) - Psi(x) * Math.tanh(q.w * x + q.b))), rows = xs.map(row), rhs = xs.map((x) => -Psi(x));
      rows.push([100].concat(F.map((q) => 100 * Math.tanh(q.b)))); rhs.push(0);
      const cf = lsq(rows, rhs), W = (x) => cf[0] + F.reduce((v, q, j) => v + cf[j + 1] * Math.tanh(q.w * x + q.b), 0), dW = (x) => F.reduce((v, q, j) => v + cf[j + 1] * q.w * sech2(q.w * x + q.b), 0), Wdot = (x) => dW(x) * f(x);
      /* certify: the largest c below W at both ends such that Wdot < 0 on {W <= c}, |x| >= 0.05 */
      const g = lin(-R, R, 801), r0 = 0.05; let c = Math.min(W(-R), W(R));
      g.forEach((x) => { if (Math.abs(x) >= r0 && Wdot(x) >= 0) c = Math.min(c, W(x)); });
      c -= 1e-9; let il = 400, ih = 400; while (il > 0 && W(g[il - 1]) <= c) il--; while (ih < 800 && W(g[ih + 1]) <= c) ih++;
      const lo = W(g[400]) <= c ? g[il] : 0, hi = W(g[400]) <= c ? g[ih] : 0, resid = Math.max(...xs.map((x) => Math.abs(Wdot(x) + Psi(x) * (1 - W(x)))));
      const full = lin(-1, 1, 401);
      c1.set({ title: 'Exact solution of Zubov\'s equation and the learned one', x: { label: 'state x', min: -1.05, max: 1.05 }, y: { label: 'W(x)', min: -0.1, max: 1.1 },
        series: [{ name: 'exact', color: 'muted', width: 3, pts: full.map((x) => [x, Wex(x)]), fn: T`$W(x)=1-\sqrt{1-x^2}$ on $(-1,1)$` }, { name: 'learned', color: 1, width: 2, pts: g.filter((_, i) => i % 2 === 0).map((x) => [x, W(x)]), fn: T`$W_\theta=c_0+\sum_{j=1}^{${m}}c_j\tanh(w_jx+b_j)$, residual of $W'f+\Psi(1-W)$ minimized on $[-${tn(R)},${tn(R)}]$` }],
        hlines: [{ y: c, label: 'certified level c', name: 'certified level', fn: T`$c=${tn(c, 3)}$` }], vlines: [{ x: lo, label: '', name: 'certified interval', fn: T`$\{W_\theta\le c\}=[${tn(lo, 3)},${tn(hi, 3)}]$` }, { x: hi }, { x: -1, color: 2 }, { x: 1, color: 2, name: 'true domain of attraction', fn: T`$\mathcal D=(-1,1)$` }] });
      c2.set({ title: 'The decrease condition along solutions', x: { label: 'state x', min: -1.05, max: 1.05 }, y: { label: 'dW/dt', min: -0.5, max: 0.1 },
        series: [{ name: 'learned', color: 1, pts: g.filter((_, i) => i % 2 === 0).map((x) => [x, Wdot(x)]), fn: T`$\dot W_\theta(x)=W_\theta'(x)\,(-x+x^3)$, must be negative on the certified set` }, { name: 'exact', color: 'muted', dash: true, pts: full.filter((x) => Math.abs(x) < 0.999).map((x) => [x, -x * x * Math.sqrt(1 - x * x)]), fn: T`$-x^2\sqrt{1-x^2}$` }], hlines: [{ y: 0 }] });
      out.say(T`Certified: $\{W_\theta\le${num(c, 3)}\}=[${num(lo, 3)},${num(hi, 3)}]$, which is **${num(100 * (hi - lo) / 2, 1)}%** of the true domain $(-1,1)$. The largest Zubov residual on the training interval is ${num(resid, 3)}. The certified set can only lie inside the interval where the conditions were checked: widen $R$ to certify more.`); });
  });

  /* 16.5 A barrier filter steers around an obstacle. */
  I.add('barrier', (host, k) => {
    const kS = k.slider({ id: 'k', sym: T`\kappa`, label: 'barrier rate', min: 0.2, max: 10, value: 2, log: true }), rS = k.slider({ id: 'r', sym: 'r', label: 'radius of the obstacle', min: 0.3, max: 0.9, step: 0.01, value: 0.6 }),
      yS = k.slider({ id: 'y', label: 'Height of the start', min: -0.8, max: 0.8, step: 0.02, value: -0.16 });
    k.row(kS, rS, yS); const fld = k.field({ h: 340, w: 640 }), out = k.read();
    k.on(() => { const kap = kS.val(), r = rS.val(), y0 = yS.val(), goal = [1.7, 0.1], h = (p) => p[0] * p[0] + p[1] * p[1] - r * r, dt = 0.01;
      const nom = (p) => { const v = [goal[0] - p[0], goal[1] - p[1]], nv = Math.hypot(v[0], v[1]), sc = Math.min(1, nv) / (nv || 1); return [v[0] * sc, v[1] * sc]; };
      const run = (filt) => { let p = [-1.8, y0]; const pts = [p.slice()]; let hmin = h(p), tGoal = null, acted = 0;
        for (let t = 0; t < 800; t++) { let u = nom(p); if (filt) { const gh = [2 * p[0], 2 * p[1]], lhs = gh[0] * u[0] + gh[1] * u[1], need = -kap * h(p); if (lhs < need) { const g2 = gh[0] * gh[0] + gh[1] * gh[1] || 1; u = [u[0] + (need - lhs) / g2 * gh[0], u[1] + (need - lhs) / g2 * gh[1]]; acted++; } }
          p = [p[0] + dt * u[0], p[1] + dt * u[1]]; hmin = Math.min(hmin, h(p)); if (tGoal === null && Math.hypot(p[0] - goal[0], p[1] - goal[1]) < 0.05) tGoal = (t + 1) * dt; if (t % 4 === 0) pts.push(p.slice()); }
        return { pts, hmin, tGoal, acted }; };
      const a = run(false), b = run(true);
      fld.set({ title: 'A point steered to a goal behind a round obstacle, with and without the barrier filter', key: 'bar' + r, xmin: -2.1, xmax: 2.1, ymin: -1.05, ymax: 1.05, f: (x, y) => x * x + y * y - r * r, levels: [0, 0.25, 0.7], fn: T`levels of $h(x)=\|x\|^2-r^2$, $r=${tn(r)}$; the obstacle is $h<0$`, fnName: 'barrier level sets',
        paths: [{ pts: a.pts, color: 'muted', dots: false, name: 'nominal controller', fn: T`$\dot x=u_0(x)$, straight to the goal at speed 1` }, { pts: b.pts, color: 1, dots: false, name: 'with the barrier filter', fn: T`$u=u_0+\frac{(-\kappa h-\nabla h\cdot u_0)_+}{\|\nabla h\|^2}\nabla h$, $\kappa=${tn(kap)}$` }],
        marks: [{ x: -1.8, y: y0, color: 'ink', label: 'start', name: 'start' }, { x: goal[0], y: goal[1], color: 2, label: 'goal', name: 'goal' }] });
      out.say(T`Without the filter the smallest value of $h$ along the path is ${num(a.hmin, 3)}: ${a.hmin < 0 ? '**it enters the obstacle**' : 'it misses the obstacle anyway'}. With it the smallest value is **${num(b.hmin, 3)}**, never negative, and the filter changed the command on ${b.acted} of 800 steps. ` + (b.tGoal ? T`It reaches the goal at $t\approx${num(b.tGoal, 2)}$.` : T`It does not reach the goal in 8 time units: aimed straight at the obstacle, the filter can stall the point in front of it.`) + T` Larger $\kappa$ lets it pass closer.`); });
  });

  /* ===================== Unit 17 ===================== */
  /* a small grid world: reward 10 at the goal, -10 in the pit, -0.1 per step otherwise; the goal and the pit end the episode */
  const GW = { R: 4, C: 6, goal: [0, 5], pit: [1, 5], wall: [[1, 2], [2, 2]], start: [3, 0] };
  const gwSolve = (gamma, iters, slip) => { const { R, C } = GW, isW = (i, j) => GW.wall.some((w) => w[0] === i && w[1] === j), term = (i, j) => (i === GW.goal[0] && j === GW.goal[1]) || (i === GW.pit[0] && j === GW.pit[1]);
    const rew = (i, j) => (i === GW.goal[0] && j === GW.goal[1] ? 10 : i === GW.pit[0] && j === GW.pit[1] ? -10 : -0.1), MV = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const go = (i, j, a) => { const ni = i + MV[a][0], nj = j + MV[a][1]; return ni < 0 || nj < 0 || ni >= R || nj >= C || isW(ni, nj) ? [i, j] : [ni, nj]; };
    const q = (V, i, j, a) => { let t = 0; for (let b = 0; b < 4; b++) { const pr = b === a ? 1 - slip : slip / 3; if (!pr) continue; const [ni, nj] = go(i, j, b); t += pr * (rew(ni, nj) + (term(ni, nj) ? 0 : gamma * V[ni][nj])); } return t; };
    const step = (V) => V.map((row, i) => row.map((v, j) => (isW(i, j) || term(i, j) ? 0 : Math.max(...[0, 1, 2, 3].map((a) => q(V, i, j, a))))));
    let V = M.range(R, () => new Array(C).fill(0)); const hist = [V];
    for (let t = 0; t < iters; t++) { V = step(V); hist.push(V); }
    let Vs = V; for (let t = 0; t < 3000; t++) { const N2 = step(Vs); let d = 0; N2.forEach((row, i) => row.forEach((v, j) => { d = Math.max(d, Math.abs(v - Vs[i][j])); })); Vs = N2; if (d < 1e-12) break; }
    const pol = (Vx) => Vx.map((row, i) => row.map((v, j) => (isW(i, j) || term(i, j) ? -1 : [0, 1, 2, 3].reduce((b, a) => (q(Vx, i, j, a) > q(Vx, i, j, b) + 1e-12 ? a : b), 0))));
    return { hist, Vs, pol, isW, term, go }; };
  const gwDraw = (svg, V, pol, isW, term, ox, oy, cs, lo, hi) => { const kids = [], { R, C } = GW, AR = ['\u2191', '\u2192', '\u2193', '\u2190'];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const x = ox + j * cs, y = oy + i * cs, v = V[i][j], w = isW(i, j), tm = term(i, j);
      const t = v >= 0 ? Math.min(1, v / Math.max(hi, 1e-9)) : Math.min(1, -v / Math.max(-lo, 1e-9));
      kids.push(s('rect', { x, y, width: cs - 2, height: cs - 2, rx: 6, style: 'fill:' + (w ? C2('ink3') : 'color-mix(in srgb, var(--' + (v >= 0 ? 's3' : 's2') + ') ' + Math.round(12 + 55 * t) + '%, var(--paper))'), stroke: C2('rule') }));
      if (!w) kids.push(svgText(x + cs / 2 - 1, y + (tm ? cs / 2 + 5 : cs - 9), tm ? (i === GW.goal[0] && j === GW.goal[1] ? '+10' : '\u221210') : v.toFixed(1), { 'text-anchor': 'middle' }));
      if (!w && !tm && pol) kids.push(s('text', { x: x + cs / 2 - 1, y: y + cs / 2 - 2, 'text-anchor': 'middle', class: 'lbl', style: 'font-size:20px' }, AR[pol[i][j]])); }
    return kids; };
  function C2(n) { return 'var(--' + n + ')'; }

  /* 17.2 Value iteration on a grid world, against the contraction bound. */
  I.add('valueiter', (host, k) => {
    const gS = k.slider({ id: 'g', sym: T`\gamma`, label: 'discount factor', min: 0.5, max: 0.99, step: 0.01, value: 0.9 }), kS = k.slider({ id: 'k', sym: 'k', label: 'iterations', min: 0, max: 60, step: 1, value: 6, int: true });
    k.row(gS, kS); const svg = k.svg(620, 250, 'Values after k iterations of value iteration, and the greedy action in each cell'), key = k.plotted(), ch = k.chart({ h: 220 }), out = k.read();
    k.on(() => { const g = gS.val(), it = kS.val(), sol = gwSolve(g, 60, 0), V = sol.hist[it], Vs = sol.Vs, err = sol.hist.map((Vk) => Math.max(...Vk.flat().map((v, q) => Math.abs(v - Vs.flat()[q])))), e0 = err[0];
      const all = V.flat(), lo = Math.min(-1, ...all), hi = Math.max(1, ...all);
      svg.replaceChildren(...gwDraw(svg, V, sol.pol(V), sol.isW, sol.term, 130, 22, 56, lo, hi), svgText(20, 40, 'k = ' + it), svgText(20, 60, '\u03b3 = ' + g.toFixed(2)));
      key.set([{ color: C('s3'), kind: 'area', name: 'cell color and number', fn: T`$V_k(s)$ with $V_{k+1}=TV_k$, $V_0=0$, $k=${it}$` }, { color: C('ink'), kind: 'line', name: 'arrows', fn: T`greedy action $\arg\max_a\bigl[r+\gamma V_k(s')\bigr]$` }]);
      ch.set({ title: 'Distance to the optimal values after k iterations', x: { label: 'iteration k', min: 0, max: 60 }, y: { label: 'sup-norm error', log: true, min: 1e-6, max: 100 },
        series: [{ name: 'value iteration', color: 1, mode: 'both', r: 2.5, pts: err.map((e, i) => [i, Math.max(e, 1e-12)]), fn: T`$\|V_k-V^\star\|_\infty$` }, { name: 'contraction bound', color: 'muted', dash: true, pts: err.map((_, i) => [i, Math.max(e0 * Math.pow(g, i), 1e-12)]), fn: T`$\gamma^k\|V_0-V^\star\|_\infty$, $\gamma=${tn(g)}$` }],
        marks: [{ x: it, y: Math.max(err[it], 1e-6), name: 'your k', fn: T`$k=${it}$` }] });
      out.say(T`After $k=${it}$ iterations the error is **${num(err[it], 3)}**; the contraction bound allows ${num(e0 * Math.pow(g, it), 3)}. The effective horizon is $1/(1-\gamma)=${num(1 / (1 - g), 1)}$ steps. With a small $\gamma$ the values ignore the distant goal and the arrows near the start need not point toward it.`); });
  });

  /* 17.3 Policy gradient on a three-armed bandit. */
  I.add('bandit', (host, k) => {
    const mu = [1, 0.8, 0.2];
    const eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.01, max: 1, value: 0.1, log: true }), sS = k.slider({ id: 's', sym: T`\sigma`, label: 'noise of the rewards', min: 0, max: 3, step: 0.05, value: 1 }),
      TS = k.slider({ id: 'T', label: 'Steps', min: 50, max: 1500, step: 50, value: 600, int: true });
    k.row(eS, sS, TS); const ch = k.chart({ h: 270 }), out = k.read();
    k.on(() => { const eta = eS.val(), sig = sS.val(), Ts = TS.val(), runs = 30, every = Math.max(1, Math.round(Ts / 120));
      const soft = (th) => { const m = Math.max(...th), e = th.map((v) => Math.exp(v - m)), Z = e[0] + e[1] + e[2]; return e.map((v) => v / Z); };
      let th = [0, 0, 0]; const exact = [[0, 1 / 3]];
      for (let t = 1; t <= Ts; t++) { const p = soft(th), J = p[0] * mu[0] + p[1] * mu[1] + p[2] * mu[2]; th = th.map((v, a) => v + eta * p[a] * (mu[a] - J)); if (t % every === 0) exact.push([t, soft(th)[0]]); }
      const sample = (base) => { const acc = M.range(Math.floor(Ts / every) + 1, () => 0); let gv = 0, gn = 0;
        for (let rn = 0; rn < runs; rn++) { const r = M.rng(900 + rn); let th2 = [0, 0, 0], b = 0; acc[0] += 1 / 3;
          for (let t = 1; t <= Ts; t++) { const p = soft(th2), u = r(), a = u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2, rw = mu[a] + sig * M.gauss(r), adv = rw - (base ? b : 0);
            const g = [0, 1, 2].map((j) => adv * ((j === a ? 1 : 0) - p[j])); gv += g[0] * g[0]; gn++; th2 = th2.map((v, j) => v + eta * g[j]); if (base) b += 0.05 * (rw - b); if (t % every === 0) acc[t / every] += soft(th2)[0]; } }
        return { pts: acc.map((v, i) => [i * every, v / runs]), varg: gv / gn }; };
      const nb = sample(false), wb = sample(true);
      ch.set({ title: 'Probability of choosing the best arm during training', x: { label: 'step t', min: 0, max: Ts }, y: { label: 'probability of the best arm', min: 0, max: 1 },
        series: [{ name: 'exact gradient', color: 'muted', width: 2.5, pts: exact, fn: T`$\theta_a\leftarrow\theta_a+\eta\,\pi_a(\mu_a-J)$, $\mu=(1,0.8,0.2)$, $\eta=${tn(eta)}$` }, { name: 'REINFORCE', color: 2, width: 2, pts: nb.pts, fn: T`$\theta\leftarrow\theta+\eta\,r\,\nabla\ln\pi(a)$, rewards $\mu_a+\sigma\xi$, $\sigma=${tn(sig)}$, mean of ${runs} runs` },
          { name: 'REINFORCE with baseline', color: 1, width: 2, pts: wb.pts, fn: T`$\theta\leftarrow\theta+\eta\,(r-b)\,\nabla\ln\pi(a)$, $b$ a running mean of rewards` }] });
      out.say(T`After ${Ts} steps the best arm has probability ${num(exact[exact.length - 1][1], 2)} with the exact gradient, ${num(nb.pts[nb.pts.length - 1][1], 2)} with REINFORCE and **${num(wb.pts[wb.pts.length - 1][1], 2)}** with a baseline. The baseline cuts the mean square of the gradient estimate from ${num(nb.varg, 3)} to ${num(wb.varg, 3)} without changing its expectation.`); });
  });

  /* 17.4 The two-state example of off-policy divergence. */
  I.add('triad', (host, k) => {
    const gS = k.slider({ id: 'g', sym: T`\gamma`, label: 'discount factor', min: 0, max: 1, step: 0.01, value: 0.9 }), aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'step size', min: 0.01, max: 0.24, step: 0.005, value: 0.1 }),
      nS = k.slider({ id: 'n', label: 'Updates', min: 10, max: 300, step: 10, value: 120, int: true });
    k.row(gS, aS, nS); const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const g = gS.val(), al = aS.val(), N = nS.val(), off = [[0, 1]], on = [[0, 1]]; let w = 1, v = 1;
      for (let t = 1; t <= N; t++) { w = w + al * (g * 2 * w - w); off.push([t, Math.min(Math.abs(w), 1e30)]); if (t % 2 === 1) v = v + al * (g * 2 * v - v); else v = v + al * (0 - 2 * v) * 2; on.push([t, Math.max(Math.min(Math.abs(v), 1e30), 1e-30)]); }
      const fo = 1 + al * (2 * g - 1), fe = (1 + al * (2 * g - 1)) * (1 - 4 * al);
      ch.set({ title: 'Size of the weight w under temporal-difference updates', x: { label: 'update', min: 0, max: N }, y: { label: '|w|', log: true, min: 1e-6, max: 1e6 },
        series: [{ name: 'off-policy (first transition only)', color: 2, width: 2.5, pts: off.map((q) => [q[0], Math.max(q[1], 1e-30)]), fn: T`$w\leftarrow w+\alpha(\gamma\cdot2w-w)$, factor $1+\alpha(2\gamma-1)=${tn(fo, 4)}$` },
          { name: 'on-policy (both transitions)', color: 1, width: 2.5, pts: on, fn: T`alternating with $w\leftarrow w+\alpha(0-2w)\cdot2$; factor per pair $${tn(fe, 4)}$` }] });
      out.say(T`Off-policy, each update multiplies $w$ by $1+\alpha(2\gamma-1)=${num(fo, 4)}$: ${fo > 1 ? '**it diverges**, as it does whenever $\\gamma>\\tfrac12$' : 'it converges, since $\\gamma\\le\\tfrac12$'}. On-policy, each pair of updates multiplies it by ${num(fe, 4)}: ${Math.abs(fe) < 1 ? 'it converges' : '**it diverges too**, because the step size is too large'}. The true values are 0, and the features can represent them exactly: the instability comes from the updates, not from the features.`); });
  });

  /* 17.5 The scalar linear-quadratic regulator. */
  I.add('riccati', (host, k) => {
    const aS = k.slider({ id: 'a', sym: 'a', label: 'dynamics', min: 0.5, max: 2.5, step: 0.05, value: 2 }), bS = k.slider({ id: 'b', sym: 'b', label: 'input gain', min: 0.2, max: 2, step: 0.05, value: 1 }),
      qS = k.slider({ id: 'q', sym: 'q', label: 'state cost', min: 0.1, max: 5, value: 1, log: true }), rS = k.slider({ id: 'r', sym: 'r', label: 'input cost', min: 0.1, max: 5, value: 1, log: true });
    k.row(aS, bS, qS, rS); const c1 = k.chart({ h: 210 }), c2 = k.chart({ h: 230 }), out = k.read();
    k.on(() => { const a = aS.val(), b = bS.val(), q = qS.val(), r = rS.val(), B = r * (1 - a * a) - q * b * b, Ps = (-B + Math.sqrt(B * B + 4 * b * b * q * r)) / (2 * b * b), Ks = a * b * Ps / (r + b * b * Ps);
      const it = [[0, 0]]; let p = 0; for (let t = 1; t <= 30; t++) { p = q + a * a * p - a * a * b * b * p * p / (r + b * b * p); it.push([t, p]); }
      const kl = (a - 1) / b, kh = (a + 1) / b, Ks2 = lin(kl + 1e-3 * (kh - kl), kh - 1e-3 * (kh - kl), 300), J = (K) => (q + r * K * K) / (1 - (a - b * K) ** 2), top = Math.min(20 * Ps, Math.max(...Ks2.map(J)));
      c1.set({ title: 'Riccati iterates from zero', x: { label: 'iteration k', min: 0, max: 30 }, y: { label: 'p_k', min: 0, max: Ps * 1.25 + 0.1 },
        series: [{ name: 'iterates', color: 1, mode: 'both', r: 2.8, pts: it, fn: T`$p_{k+1}=q+a^2p_k-\frac{a^2b^2p_k^2}{r+b^2p_k}$, $p_0=0$` }], hlines: [{ y: Ps, label: 'p*', name: 'fixed point', fn: T`$p^\star=${tn(Ps, 4)}$` }] });
      c2.set({ title: 'Cost of every stabilizing gain', x: { label: 'gain K', min: kl, max: kh }, y: { label: 'cost J(K)', min: 0, max: top },
        series: [{ name: 'cost', color: 2, width: 2.5, pts: Ks2.map((K) => [K, Math.min(J(K), top * 1.2)]), fn: T`$J(K)=\frac{q+rK^2}{1-(a-bK)^2}$ on $|a-bK|<1$` }], marks: [{ x: Ks, y: J(Ks), name: 'optimal gain', fn: T`$K^\star=\frac{abp^\star}{r+b^2p^\star}=${tn(Ks, 4)}$` }] });
      out.say(T`The iterates reach $p^\star=${num(Ps, 4)}$, and the optimal gain $K^\star=${num(Ks, 4)}$ gives the closed loop $a-bK^\star=${num(a - b * Ks, 4)}$, ` + (Math.abs(a - b * Ks) < 1 ? 'stable' : 'unstable') + T`${a > 1 ? ' although the open loop, $a>1$, is not' : ''}. The minimum of $J$ is $J(K^\star)=${num(J(Ks), 4)}=p^\star$, its only stationary point on the stabilizing interval. For matrices the cost is not convex in $K$, and policy gradient still finds $K^\star$.`); });
  });

  /* ===================== Unit 18 ===================== */

  /* 18.1 The closest point across a linear boundary in three norms. */
  I.add('advlin', (host, k) => {
    let pn = '2'; const x0 = [-0.35, 0.25];
    const phS = k.slider({ id: 'ph', sym: T`\varphi`, label: 'direction of w (degrees)', min: 5, max: 85, step: 1, value: 30, int: true }), bS = k.slider({ id: 'b', sym: 'b', label: 'bias', min: 0.35, max: 1.2, step: 0.01, value: 0.6 }),
      dS = k.slider({ id: 'd', sym: 'd', label: 'dimension, for the readout', min: 2, max: 10000, value: 784, log: true, int: true, step: 0.0001 });
    k.row(phS, bS, dS, k.seg('Norm of the perturbation', [['1', 'l1'], ['2', 'l2'], ['inf', 'l\u221e']], pn, (v) => { pn = v; }, { sym: 'p' })); const svg = k.svg(620, 320, 'A linear classifier, a point, and the smallest perturbation that crosses the boundary'), key = k.plotted(), out = k.read();
    k.on(() => { const ph = phS.val() * Math.PI / 180, w = [Math.cos(ph), Math.sin(ph)], b = bS.val(), f = w[0] * x0[0] + w[1] * x0[1] + b, n1 = Math.abs(w[0]) + Math.abs(w[1]), ni = Math.max(Math.abs(w[0]), Math.abs(w[1]));
      const rad = pn === '1' ? f / ni : pn === '2' ? f : f / n1, i0 = Math.abs(w[0]) >= Math.abs(w[1]) ? 0 : 1;
      const dl = pn === '1' ? (i0 === 0 ? [-f / w[0], 0] : [0, -f / w[1]]) : pn === '2' ? [-f * w[0], -f * w[1]] : [-rad * Math.sign(w[0]), -rad * Math.sign(w[1])];
      const S0 = 130, cx = 310, cy = 165, X = (v) => cx + v * S0, Y = (v) => cy - v * S0, kids = [];
      const line = [[-2.4, (-b + 2.4 * w[0]) / w[1]], [2.4, (-b - 2.4 * w[0]) / w[1]]];
      kids.push(s('rect', { x: 0, y: 0, width: 620, height: 320, fill: C('field'), rx: 8 }), s('line', { x1: X(line[0][0]), y1: Y(line[0][1]), x2: X(line[1][0]), y2: Y(line[1][1]), stroke: C('ink'), 'stroke-width': 2 }));
      let ball; if (pn === '2') ball = s('circle', { cx: X(x0[0]), cy: Y(x0[1]), r: rad * S0, fill: C('s1'), 'fill-opacity': 0.12, stroke: C('s1'), 'stroke-width': 2 });
      else if (pn === 'inf') ball = s('rect', { x: X(x0[0] - rad), y: Y(x0[1] + rad), width: 2 * rad * S0, height: 2 * rad * S0, fill: C('s1'), 'fill-opacity': 0.12, stroke: C('s1'), 'stroke-width': 2 });
      else ball = s('path', { d: 'M' + X(x0[0] + rad) + ' ' + Y(x0[1]) + 'L' + X(x0[0]) + ' ' + Y(x0[1] + rad) + 'L' + X(x0[0] - rad) + ' ' + Y(x0[1]) + 'L' + X(x0[0]) + ' ' + Y(x0[1] - rad) + 'Z', fill: C('s1'), 'fill-opacity': 0.12, stroke: C('s1'), 'stroke-width': 2 });
      kids.push(ball, s('line', { x1: X(x0[0]), y1: Y(x0[1]), x2: X(x0[0] + dl[0]), y2: Y(x0[1] + dl[1]), stroke: C('s2'), 'stroke-width': 3 }), s('circle', { cx: X(x0[0]), cy: Y(x0[1]), r: 6, fill: C('ink') }), s('circle', { cx: X(x0[0] + dl[0]), cy: Y(x0[1] + dl[1]), r: 6, fill: C('s2'), stroke: C('paper'), 'stroke-width': 2 }),
        svgText(X(x0[0]) - 14, Y(x0[1]) + 22, 'x'), svgText(X(x0[0] + dl[0]) + 8, Y(x0[1] + dl[1]) - 8, 'x + \u03b4'), svgText(16, 24, 'the solid line is the boundary f(x) = 0; f > 0 on the side of x'));
      svg.replaceChildren(...kids);
      const qn = pn === '1' ? T`\|w\|_\infty` : pn === '2' ? T`\|w\|_2` : T`\|w\|_1`, pl = pn === 'inf' ? T`\infty` : pn;
      key.set([{ color: C('ink'), kind: 'line', name: 'decision boundary', fn: T`$w^\top x+b=0$, $w=(${tn(w[0], 3)},${tn(w[1], 3)})$, $b=${tn(b)}$` }, { color: C('s1'), kind: 'area', name: 'smallest ball that reaches it', fn: T`$\ell_{${pl}}$ ball of radius $f(x)/${qn}=${tn(rad, 3)}$` }, { color: C('s2'), kind: 'line', name: 'closest perturbation', fn: T`$\delta=(${tn(dl[0], 3)},${tn(dl[1], 3)})$` }]);
      const d = dS.val(), ratio = 1 / Math.sqrt(d);
      out.say(T`Margin $f(x)=${num(f, 3)}$. The smallest $\ell_{${pl}}$ perturbation has size **${num(rad, 3)}**. In $d=${d.toLocaleString('en-US').replace(/,/g, '{,}')}$ dimensions with all $|w_i|$ equal, $\|w\|_1=\sqrt d\,\|w\|_2$, so the $\ell_\infty$ radius is $1/\sqrt d=${num(ratio, 4)}$ times the $\ell_2$ radius: an imperceptible change in every pixel adds up.`); });
  });

  /* 18.2 Exact Lipschitz constant of a one-hidden-layer ReLU network on the line, against the product of norms. */
  I.add('lipbound', (host, k) => {
    let seed = 1;
    const mS = k.slider({ id: 'm', sym: 'm', label: 'width', min: 2, max: 64, step: 1, value: 12, int: true }), xS = k.slider({ id: 'x', sym: 'x_0', label: 'point to certify', min: -2.5, max: 2.5, step: 0.01, value: 0.7 });
    k.row(mS, xS, k.button('New weights', () => { seed += 1; })); const ch = k.chart({ h: 290 }), out = k.read();
    k.on(() => { const m = mS.val(), x0 = xS.val(), r = M.rng(70 + seed), w = M.range(m, () => M.gauss(r)), b = M.range(m, () => M.gauss(r)), a = M.range(m, () => M.gauss(r) / Math.sqrt(m)), c0 = 0.6;
      const f = (x) => c0 + a.reduce((t, aj, j) => t + aj * relu(w[j] * x + b[j]), 0), kinks = w.map((wj, j) => -b[j] / wj).filter((v) => isFinite(v)).sort((p, q) => p - q);
      const pts = [-1e3].concat(kinks, [1e3]); let Lt = 0; for (let i = 0; i + 1 < pts.length; i++) { const mid = (pts[i] + pts[i + 1]) / 2; let sl = 0; for (let j = 0; j < m; j++) if (w[j] * mid + b[j] > 0) sl += a[j] * w[j]; Lt = Math.max(Lt, Math.abs(sl)); }
      const Lb = Math.hypot(...a) * Math.hypot(...w), fx = f(x0), xs = lin(-3, 3, 400), rt = fx > 0 ? fx / Lt : 0, rb = fx > 0 ? fx / Lb : 0;
      ch.set({ title: 'A one-hidden-layer ReLU network and the cones its Lipschitz bounds allow', x: { label: 'input x', min: -3, max: 3 }, y: { label: 'output f(x)', min: -3, max: 3 },
        series: [{ name: 'network', color: 'ink', width: 2.5, pts: xs.map((x) => [x, f(x)]), fn: T`$f(x)=${tn(c0)}+\sum_{j=1}^{${m}}a_j\,\mathrm{ReLU}(w_jx+b_j)$, random weights` },
          { name: 'exact constant', color: 1, pts: xs.map((x) => [x, fx - Lt * Math.abs(x - x0)]), fn: T`$f(x_0)-L|x-x_0|$, $L=\max|f'|=${tn(Lt, 3)}$` },
          { name: 'product bound', color: 2, dash: true, pts: xs.map((x) => [x, fx - Lb * Math.abs(x - x0)]), fn: T`$f(x_0)-\|a\|_2\|w\|_2\,|x-x_0|$, $\|a\|_2\|w\|_2=${tn(Lb, 3)}$` }],
        hlines: [{ y: 0 }], marks: [{ x: x0, y: fx, name: 'the point', fn: T`$x_0=${tn(x0)}$, $f(x_0)=${tn(fx, 3)}$` }] });
      out.say(T`The exact Lipschitz constant is $${num(Lt, 3)}$, the product of norms $${num(Lb, 3)}$, **${num(Lb / Math.max(Lt, 1e-12), 2)} times** larger. ` + (fx > 0 ? T`With $f(x_0)=${num(fx, 3)}>0$ the sign of $f$ is certified on $|x-x_0|<${num(rt, 3)}$ with the exact constant, and only on $|x-x_0|<${num(rb, 3)}$ with the bound.` : T`Here $f(x_0)\le0$, so there is no positive margin to certify: move $x_0$ to where the curve is above 0.`)); });
  });

  /* 18.3 Interval bound propagation through a small ReLU network. */
  I.add('ibp', (host, k) => {
    const W1 = [[1.2, -0.8], [0.6, 1.1]], b1 = [0.1, -0.2], W2 = [[1.0, -1.3], [0.7, 0.9]], b2 = [0.2, 0.1];
    const eS = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'radius of the input box', min: 0.05, max: 1, step: 0.01, value: 0.4 }), c1S = k.slider({ id: 'c1', sym: 'c_1', label: 'center, first coordinate', min: -1, max: 1, step: 0.02, value: 0.3 }),
      c2S = k.slider({ id: 'c2', sym: 'c_2', label: 'center, second coordinate', min: -1, max: 1, step: 0.02, value: 0.2 });
    k.row(eS, c1S, c2S); const svg = k.svg(640, 300, 'Images of an input box after the hidden layer and after the output layer, with the boxes interval arithmetic computes'), key = k.plotted(), out = k.read();
    const aff = (Wm, bv, x) => [Wm[0][0] * x[0] + Wm[0][1] * x[1] + bv[0], Wm[1][0] * x[0] + Wm[1][1] * x[1] + bv[1]];
    const ib = (Wm, bv, lo, hi) => { const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], r = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2], cc = aff(Wm, bv, c), rr = [Math.abs(Wm[0][0]) * r[0] + Math.abs(Wm[0][1]) * r[1], Math.abs(Wm[1][0]) * r[0] + Math.abs(Wm[1][1]) * r[1]]; return [[cc[0] - rr[0], cc[1] - rr[1]], [cc[0] + rr[0], cc[1] + rr[1]]]; };
    k.on(() => { const e = eS.val(), c = [c1S.val(), c2S.val()], lo0 = [c[0] - e, c[1] - e], hi0 = [c[0] + e, c[1] + e];
      const z1 = ib(W1, b1, lo0, hi0), h1 = [[Math.max(0, z1[0][0]), Math.max(0, z1[0][1])], [Math.max(0, z1[1][0]), Math.max(0, z1[1][1])]], z2 = ib(W2, b2, h1[0], h1[1]);
      const samp = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const x = [lo0[0] + 2 * e * i / 24, lo0[1] + 2 * e * j / 24], h = aff(W1, b1, x).map(relu); samp.push([h, aff(W2, b2, h)]); }
      const bb = (pts) => [[Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))], [Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))]];
      const tb1 = bb(samp.map((q) => q[0])), tb2 = bb(samp.map((q) => q[1])), kids = [];
      const panel = (ox, box, tbox, pts, title) => { const span = [Math.min(box[0][0], tbox[0][0]) - 0.15, Math.max(box[1][0], tbox[1][0]) + 0.15, Math.min(box[0][1], tbox[0][1]) - 0.15, Math.max(box[1][1], tbox[1][1]) + 0.15], sz = Math.max(span[1] - span[0], span[3] - span[2]);
        const X = (v) => ox + 20 + (v - span[0]) / sz * 250, Y = (v) => 280 - (v - span[2]) / sz * 250;
        kids.push(s('rect', { x: ox + 10, y: 20, width: 270, height: 270, fill: C('field'), rx: 8 }), svgText(ox + 18, 14, title));
        pts.forEach((p) => kids.push(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 1.8, fill: C('s3') })));
        kids.push(s('rect', { x: X(tbox[0][0]), y: Y(tbox[1][1]), width: Math.max(1, X(tbox[1][0]) - X(tbox[0][0])), height: Math.max(1, Y(tbox[0][1]) - Y(tbox[1][1])), fill: 'none', stroke: C('ink3'), 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }),
          s('rect', { x: X(box[0][0]), y: Y(box[1][1]), width: Math.max(1, X(box[1][0]) - X(box[0][0])), height: Math.max(1, Y(box[0][1]) - Y(box[1][1])), fill: 'none', stroke: C('s1'), 'stroke-width': 2.5 })); };
      panel(0, h1, tb1, samp.map((q) => q[0]), 'hidden layer, after ReLU'); panel(320, z2, tb2, samp.map((q) => q[1]), 'output');
      svg.replaceChildren(...kids);
      key.set([{ color: C('s3'), kind: 'dot', name: 'images of points of the box', fn: T`$h=\mathrm{ReLU}(W_1x+b_1)$ and $W_2h+b_2$ for a $25\times25$ grid of $x$ in $[c-\varepsilon,c+\varepsilon]$, $\varepsilon=${tn(e)}$` },
        { color: C('s1'), kind: 'ring', name: 'interval bounds', fn: T`center $Wc+b$, radius $|W|r$, then ReLU on the bounds` }, { color: C('ink3'), kind: 'dash', name: 'true bounding box', fn: T`the smallest box around the images` }]);
      const area = (bx) => Math.max(1e-12, (bx[1][0] - bx[0][0]) * (bx[1][1] - bx[0][1])), ratio = area(z2) / area(tb2);
      out.say(T`At the output the interval box has **${num(ratio, 2)} times** the area of the true bounding box (${num(area(z2), 3)} against ${num(area(tb2), 3)}); in the hidden layer the ratio is ${num(area(h1) / area(tb1), 2)}. Every image point lies inside the interval box, as the proposition promises. The output box is computed from the hidden box, not from the image, so the slack of the first layer is passed on and grows.`); });
  });

  /* 18.4 Unstable units of a random ReLU network as the box grows. */
  I.add('unstable', (host, k) => {
    let seed = 2;
    const eS = k.slider({ id: 'e', sym: T`\varepsilon`, label: 'radius of the input box', min: 0.001, max: 1, value: 0.05, log: true }), wS = k.slider({ id: 'w', label: 'Width of each hidden layer', min: 10, max: 60, step: 5, value: 40, int: true });
    k.row(eS, wS, k.button('New network', () => { seed += 1; })); const ch = k.chart({ h: 270 }), out = k.read();
    k.on(() => { const e = eS.val(), wd = wS.val(), d = 10, r = M.rng(300 + seed), W1 = M.range(wd, () => M.range(d, () => M.gauss(r) / Math.sqrt(d))), b1 = M.range(wd, () => 0.3 * M.gauss(r)), W2 = M.range(wd, () => M.range(wd, () => M.gauss(r) / Math.sqrt(wd))), b2 = M.range(wd, () => 0.3 * M.gauss(r)), x0 = M.range(d, () => M.gauss(r));
      const count = (eps) => { const z1 = W1.map((row, i) => { let c = b1[i], rr = 0; row.forEach((v, j) => { c += v * x0[j]; rr += Math.abs(v) * eps; }); return [c - rr, c + rr]; }), u1 = z1.filter((q) => q[0] < 0 && q[1] > 0).length;
        const h = z1.map((q) => [Math.max(0, q[0]), Math.max(0, q[1])]), z2 = W2.map((row, i) => { let c = b2[i], rr = 0; row.forEach((v, j) => { const cj = (h[j][0] + h[j][1]) / 2, rj = (h[j][1] - h[j][0]) / 2; c += v * cj; rr += Math.abs(v) * rj; }); return [c - rr, c + rr]; }), u2 = z2.filter((q) => q[0] < 0 && q[1] > 0).length;
        return [u1, u2]; };
      const es = I.logs(0.001, 1, 80), cs = es.map(count), cur = count(e), tot = cur[0] + cur[1];
      ch.set({ title: 'Unstable ReLUs of a random network as the input box grows', x: { label: 'radius of the input box', log: true, min: 0.001, max: 1 }, y: { label: 'number of unstable units', min: 0, max: wd },
        series: [{ name: 'first hidden layer', color: 1, width: 2.5, pts: es.map((v, i) => [v, cs[i][0]]), fn: T`units with $l<0<u$ for $W_1x+b_1$ on $\|x-x_0\|_\infty\le\varepsilon$; $d=10$, width ${wd}` },
          { name: 'second hidden layer', color: 2, width: 2.5, pts: es.map((v, i) => [v, cs[i][1]]), fn: T`the same with interval bounds passed through the first layer` }],
        marks: [{ x: e, y: cur[0], name: 'your radius', fn: T`$\varepsilon=${tn(e, 3)}$` }] });
      out.say(T`At $\varepsilon=${num(e, 3)}$, **${tot}** units are unstable (${cur[0]} and ${cur[1]}). An exact verifier must consider up to $2^{${tot}}$ activation patterns${tot > 30 ? ', more than a billion' : ''}; the others are fixed on the whole box. The count grows with the box, and faster in the second layer, where the bounds are looser.`); });
  });
})();
