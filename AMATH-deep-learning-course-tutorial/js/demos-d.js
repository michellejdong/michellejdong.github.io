/* Figures for Part V: gradients through time, a certified region of attraction, planning in a grid world, and
   attacking or certifying a classifier. Same conventions as demos-a to demos-c. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, fmt = P.fmt, T = String.raw, tn = P.tn;
  const relu = (t) => (t > 0 ? t : 0);

  /* ---------- 15. Gradients through time ---------- */
  D.add('gradtime', {
    title: 'Gradients through time',
    caption: 'A recurrent network with 16 units, $h_t=\\sigma(Wh_{t-1}+u_t)$, driven by random inputs for 100 steps, with $W=\\rho Q$ for a fixed random orthogonal $Q$, so that every eigenvalue of $W$ has modulus $\\rho$. The curve is the norm of $\\partial h_{100}/\\partial h_{100-k}$ applied to a unit vector, computed by backpropagation through time. The LSTM curve is the cell path $f^k$ for a constant forget gate $f$.',
    missions: [
      { id: 'explode', text: 'Make the gradient over 50 steps explode: larger than 1,000.' },
      { id: 'vanish', text: 'Make it vanish: smaller than 0.001 over 50 steps. Try both activations.' },
      { id: 'lstm', text: 'Keep the LSTM cell path above 0.5 over 50 steps while the recurrent gradient is below 0.001.' }],
    build(api) {
      const d = 16, Tn = 100, st = { rho: 1, act: 'linear', f: 0.95 }, c1 = h('div'), stats = U.stats([['g50', 'Recurrent gradient, lag 50'], ['l50', 'LSTM cell path, lag 50'], ['regime', 'Regime']]); let ch;
      const r0 = M.rng(5), G = M.range(d, () => M.range(d, () => M.gauss(r0))), Q = [];
      G.forEach((v) => { const u = v.slice(); Q.forEach((q) => { let t = 0; for (let i = 0; i < d; i++) t += u[i] * q[i]; for (let i = 0; i < d; i++) u[i] -= t * q[i]; }); const nu = Math.hypot(...u); Q.push(u.map((t) => t / nu)); });
      const inputs = M.range(Tn + 1, () => M.range(d, () => 0.5 * M.gauss(r0)));
      const draw = () => { const W = Q.map((row) => row.map((t) => t * st.rho)); let hh = new Array(d).fill(0); const Dg = [];
        for (let t = 1; t <= Tn; t++) { const z = M.range(d, (i) => { let v = inputs[t][i]; for (let j = 0; j < d; j++) v += W[i][j] * hh[j]; return v; }); Dg.push(z.map((v) => (st.act === 'tanh' ? 1 / Math.cosh(v) ** 2 : 1))); hh = z.map((v) => (st.act === 'tanh' ? Math.tanh(v) : v)); }
        let g = M.range(d, (i) => (i === 0 ? 1 : 0)); const norms = [[0, 1]];
        for (let lag = 1; lag <= Tn; lag++) { const Ds = Dg[Tn - lag], gd = g.map((v, i) => v * Ds[i]); g = M.range(d, (j) => { let v = 0; for (let i = 0; i < d; i++) v += W[i][j] * gd[i]; return v; }); norms.push([lag, Math.max(Math.hypot(...g), 1e-30)]); }
        const g50 = norms[50][1], l50 = Math.pow(st.f, 50);
        const o = { title: 'Norm of the gradient with respect to the state k steps back', x: { label: 'lag k (steps)', min: 0, max: Tn }, y: { label: 'norm', log: true, min: 1e-10, max: 1e10 }, h: 300,
          hlines: [{ y: 1e3, label: '1,000', name: 'explosion level', fn: T`$10^3$` }, { y: 1e-3, label: '0.001', name: 'vanishing level', fn: T`$10^{-3}$` }], vlines: [{ x: 50, label: 'lag 50' }],
          series: [{ name: 'recurrent network', color: 1, width: 2.5, pts: norms, fn: T`$\|\partial h_{100}/\partial h_{100-k}\,e_1\|$, $\sigma=${st.act === 'tanh' ? T`\tanh` : T`\mathrm{id}`}$, $\rho=${tn(st.rho)}$` },
            { name: 'LSTM cell path', color: 2, width: 2.5, pts: norms.map((q) => [q[0], Math.max(Math.pow(st.f, q[0]), 1e-30)]), fn: T`$f^k$, $f=${tn(st.f, 3)}$` }] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ g50, l50, regime: g50 > 1e3 ? 'exploding' : g50 < 1e-3 ? 'vanishing' : 'neither' });
        api.check('explode', g50 > 1e3); api.check('vanish', g50 < 1e-3); api.check('lstm', l50 > 0.5 && g50 < 1e-3); };
      api.el.append(U.groups(U.slider('gradtime', { id: 'rho', sym: T`\rho`, label: 'spectral radius of W', min: 0.5, max: 1.5, step: 0.01, value: st.rho }, (v) => { st.rho = v; draw(); }),
        U.slider('gradtime', { id: 'f', sym: 'f', label: 'LSTM forget gate', min: 0.8, max: 1, step: 0.002, value: st.f, fmt: (v) => v.toFixed(3) }, (v) => { st.f = v; draw(); }),
        U.select('gradtime', { id: 'act', sym: T`\sigma`, label: 'activation', value: st.act, options: [['tanh', 'tanh'], ['linear', 'linear (identity)']] }, (v) => { st.act = v; draw(); })), c1, stats); draw(); } });

  /* ---------- 16. Certifying a region of attraction ---------- */
  /* x1' = -x2, x2' = x1 + (x1^2 - 1) x2: the Van der Pol equation run backward. The origin is stable, and its domain
     of attraction is the inside of the Van der Pol limit cycle. */
  const vdp = (x) => [-x[1], x[0] + (x[0] * x[0] - 1) * x[1]];
  const cycle = (() => { const f = (x) => [x[1], -x[0] + (1 - x[0] * x[0]) * x[1]], dt = 0.005, rk = (x) => { const k1 = f(x), k2 = f([x[0] + dt * k1[0] / 2, x[1] + dt * k1[1] / 2]), k3 = f([x[0] + dt * k2[0] / 2, x[1] + dt * k2[1] / 2]), k4 = f([x[0] + dt * k3[0], x[1] + dt * k3[1]]);
      return [x[0] + dt * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, x[1] + dt * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6]; };
    let x = [2, 0]; for (let i = 0; i < 6000; i++) x = rk(x);
    const down = (y) => y[1] > 0 && rk(y)[1] <= 0; let g = 0; while (!down(x) && g++ < 5000) x = rk(x);   /* start where the orbit crosses the axis */
    const pts = [x]; let n = 0; do { x = rk(x); n++; if (n % 10 === 0) pts.push(x); } while (!(n > 100 && down(x)) && n < 5000);   /* one period */
    let ar = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; ar += p[0] * q[1] - q[0] * p[1]; } return { pts, area: Math.abs(ar) / 2 }; })();
  const certify = (p11, p12, p22) => { if (p11 <= 0 || p11 * p22 - p12 * p12 <= 0) return { c: 0, ok: false };
    const V = (x) => p11 * x[0] * x[0] + 2 * p12 * x[0] * x[1] + p22 * x[1] * x[1], Vd = (x) => { const f = vdp(x); return 2 * ((p11 * x[0] + p12 * x[1]) * f[0] + (p12 * x[0] + p22 * x[1]) * f[1]); };
    let c = Infinity, early = false; for (let a = 0; a < 720; a++) { const th = Math.PI * a / 720, u = [Math.cos(th), Math.sin(th)];   /* V and its derivative are symmetric under x -> -x */
      for (let r = 0.02; r <= 4; r += 0.01) { const x = [r * u[0], r * u[1]]; if (Vd(x) >= 0) { if (r < 0.025) early = true; c = Math.min(c, V(x)); break; } } }
    for (let a = 0; a < 360; a++) { const th = 2 * Math.PI * a / 360; c = Math.min(c, V([4 * Math.cos(th), 4 * Math.sin(th)])); }   /* stay inside the checked disk */
    if (early) c = 0;   /* the decrease fails arbitrarily close to the origin: nothing is certified */
    return { c, ok: true, area: Math.PI * c / Math.sqrt(p11 * p22 - p12 * p12), V, Vd }; };
  D.add('roa', {
    title: 'Certifying a region of attraction',
    caption: 'The system $\\dot x_1=-x_2$, $\\dot x_2=x_1+(x_1^2-1)x_2$ has an asymptotically stable origin whose domain of attraction is the inside of a closed orbit, drawn in gray. A quadratic candidate $V(x)=x^\\top Px$ certifies the largest sublevel set $\\{V\\le c\\}$ on which $\\dot V<0$ except at 0, found by scanning 720 directions. The certified ellipse lies inside the domain of attraction by Lyapunov\'s theorem.',
    missions: [
      { id: 'strict', text: 'With $P=I$ the derivative $\\dot V$ is only $\\le0$, so nothing is certified. Find a $P$ that certifies an area of at least 1.' },
      { id: 'lyap', text: 'Press "Solve the Lyapunov equation" to use $A^\\top P+PA=-I$ for the linearization.' },
      { id: 'share', text: 'An ellipse cannot follow the shape of the true domain. What share of it does the Lyapunov-equation matrix certify, to the nearest percent?', ask: { hint: 'percent', ok: (v) => Math.abs(v - 47) <= 1.5, miss: 'Not yet. Press the button and read the share under the plot.' } }],
    build(api) {
      const st = { p11: 1, p12: 0, p22: 1 }, PL = { p11: 1.5, p12: -0.5, p22: 1 }, c1 = h('div'), stats = U.stats([['c', 'Certified level c'], ['area', 'Certified area'], ['frac', 'Share of the true domain'], ['pd', 'P positive definite']]); let fl;
      const sl = {};
      const draw = () => { const cr = certify(st.p11, st.p12, st.p22), dt = 0.03;
        const paths = [{ pts: cycle.pts.concat([cycle.pts[0]]), color: 'muted', dots: false, name: 'boundary of the domain of attraction', fn: T`the closed orbit of $\dot x_1=x_2$, $\dot x_2=-x_1+(1-x_1^2)x_2$, area $${tn(cycle.area, 3)}$` }];
        [[0.6, 1.8], [-1.6, -1.2], [1.9, 0.2], [-0.4, -1.9]].forEach((x0, i) => { let x = x0.slice(); const pts = [x.slice()]; for (let t = 0; t < 600; t++) { const f = vdp(x); x = [x[0] + dt * f[0], x[1] + dt * f[1]]; if (Math.hypot(x[0], x[1]) > 6) break; if (t % 3 === 0) pts.push(x.slice()); }
          paths.push({ pts, color: 2, dots: false, name: i === 0 ? 'some solutions' : undefined, fn: i === 0 ? T`$\dot x_1=-x_2$, $\dot x_2=x_1+(x_1^2-1)x_2$` : undefined }); });
        const o = { title: 'Sublevel sets of a quadratic Lyapunov candidate inside the true domain of attraction', key: 'roa' + st.p11 + ',' + st.p12 + ',' + st.p22 + ',' + cr.c, xmin: -3, xmax: 3, ymin: -3, ymax: 3, w: 560, h: 560,
          f: (x, y) => (cr.ok ? cr.V([x, y]) : 0), levels: cr.ok && cr.c > 0 ? [cr.c] : [], fn: cr.ok ? T`$x^\top Px=c$ with $P=\begin{pmatrix}${tn(st.p11)}&${tn(st.p12)}\\${tn(st.p12)}&${tn(st.p22)}\end{pmatrix}$, $c=${tn(cr.c, 3)}$` : undefined, fnName: 'certified ellipse', paths,
          marks: [{ x: 0, y: 0, color: 'ink', name: 'equilibrium', fn: T`$x=0$` }] };
        if (fl) fl.set(o); else fl = P.field(c1, o);
        stats.set({ c: cr.ok ? cr.c : 0, area: cr.ok ? cr.area : 0, frac: cr.ok ? Math.round(100 * cr.area / cycle.area) + '%' : '0%', pd: cr.ok ? 'yes' : 'no: not a candidate' });
        api.check('strict', cr.ok && cr.area >= 1); api.check('lyap', Math.abs(st.p11 - PL.p11) < 1e-9 && Math.abs(st.p12 - PL.p12) < 1e-9 && Math.abs(st.p22 - PL.p22) < 1e-9); };
      const mk = (id, sym, label, min, max, v) => { sl[id] = U.slider('roa', { id, sym, label, min, max, step: 0.02, value: v }, (x) => { st[id] = x; draw(); }); return sl[id]; };
      api.el.append(U.groups(mk('p11', 'p_{11}', 'entry (1,1) of P', 0.1, 3, st.p11), mk('p12', 'p_{12}', 'entry (1,2) of P', -1.5, 1.5, st.p12), mk('p22', 'p_{22}', 'entry (2,2) of P', 0.1, 3, st.p22),
        U.button('Solve the Lyapunov equation', () => { Object.assign(st, PL); ['p11', 'p12', 'p22'].forEach((k) => sl[k].set(st[k])); draw(); }), U.button('Reset to the identity', () => { Object.assign(st, { p11: 1, p12: 0, p22: 1 }); ['p11', 'p12', 'p22'].forEach((k) => sl[k].set(st[k])); draw(); })), c1, stats); draw(); } });

  /* ---------- 17. Planning in a slippery grid world ---------- */
  const GR = 5, GC = 7, START = [4, 0], GOAL = [4, 6], NEAR = [1, 0], isCliff = (i, j) => i === 4 && j >= 1 && j <= 5;
  const gwTerm = (i, j) => isCliff(i, j) || (i === GOAL[0] && j === GOAL[1]) || (i === NEAR[0] && j === NEAR[1]), gwRew = (i, j) => (isCliff(i, j) ? -10 : i === GOAL[0] && j === GOAL[1] ? 10 : i === NEAR[0] && j === NEAR[1] ? 2 : 0);
  const MV = [[-1, 0], [0, 1], [1, 0], [0, -1]], gwGo = (i, j, a) => { const ni = i + MV[a][0], nj = j + MV[a][1]; return ni < 0 || nj < 0 || ni >= GR || nj >= GC ? [i, j] : [ni, nj]; };
  const gwPlan = (gamma, slip) => { const q = (V, i, j, a) => { let t = 0; for (let b = 0; b < 4; b++) { const pr = b === a ? 1 - slip : slip / 3; if (!pr) continue; const [ni, nj] = gwGo(i, j, b); t += pr * (gwRew(ni, nj) + (gwTerm(ni, nj) ? 0 : gamma * V[ni][nj])); } return t; };
    let V = M.range(GR, () => new Array(GC).fill(0));
    for (let it = 0; it < 2000; it++) { let dm = 0; const N2 = V.map((row, i) => row.map((v, j) => { if (gwTerm(i, j)) return 0; const nv = Math.max(...[0, 1, 2, 3].map((a) => q(V, i, j, a))); dm = Math.max(dm, Math.abs(nv - v)); return nv; })); V = N2; if (dm < 1e-10) break; }
    const pol = V.map((row, i) => row.map((v, j) => (gwTerm(i, j) ? -1 : [0, 1, 2, 3].reduce((b, a) => (q(V, i, j, a) > q(V, i, j, b) + 1e-12 ? a : b), 0))));
    const path = [START.slice()]; let cur = START.slice(); for (let k = 0; k < 40 && !gwTerm(cur[0], cur[1]); k++) { cur = gwGo(cur[0], cur[1], pol[cur[0]][cur[1]]); path.push(cur.slice()); if (path.length > 2 && path.slice(0, -1).some((p) => p[0] === cur[0] && p[1] === cur[1])) break; }
    return { V, pol, path }; };
  D.add('gridworld', {
    title: 'Planning in a slippery grid world',
    caption: 'Value iteration to convergence on a 5 by 7 grid. Entering the green cell at the bottom right pays 10, the one on the left edge three cells above the start pays 2, and the cliff along the bottom costs 10; all three end the episode. With probability $p$ a move goes in one of the other three directions instead. Arrows show the greedy policy, and the outlined cells the path it takes from the start when no slip happens.',
    missions: [
      { id: 'near', text: 'Make the agent settle for the reward of 2 instead of heading for the 10.' },
      { id: 'switch', text: 'On a floor that does not slip, what is the smallest discount, to two decimals, at which it still heads for the 10?', ask: { hint: 'discount', ok: (v) => v >= 0.72 && v <= 0.735, miss: 'Not yet. Set the slip to 0 and lower the discount one step at a time until the path changes.' } },
      { id: 'safe', text: 'With a slippery floor, make it head for the 10 while staying at least one row away from the cliff until the last step.' }],
    build(api) {
      const st = { g: 0.9, p: 0 }, svg = s('svg', { viewBox: '0 0 560 420', role: 'img', 'aria-label': 'The grid world: values, greedy actions and the path from the start', class: 'ix-svg' }), head = h('p', { class: 'ptitle' }, 'The grid world: values, greedy actions and the path from the start');
      const key = h('div', { class: 'plotted' }), stats = U.stats([['vs', 'Value of the start'], ['dest', 'Where the path ends'], ['len', 'Path length'], ['near', 'Closest approach to the cliff']]);
      const draw = () => { const pl = gwPlan(st.g, st.p), cs = 70, ox = 30, oy = 30, AR = ['\u2191', '\u2192', '\u2193', '\u2190'], kids = [], vals = pl.V.flat(), hi = Math.max(1, ...vals), lo = Math.min(-1, ...vals);
        for (let i = 0; i < GR; i++) for (let j = 0; j < GC; j++) { const x = ox + j * cs, y = oy + i * cs, v = pl.V[i][j], term = gwTerm(i, j), rw = gwRew(i, j), onPath = pl.path.some((p) => p[0] === i && p[1] === j);
          const t = term ? 1 : v >= 0 ? Math.min(1, v / hi) : Math.min(1, -v / -lo), base = term ? (rw > 0 ? 's3' : 's2') : v >= 0 ? 's3' : 's2';
          kids.push(s('rect', { x, y, width: cs - 3, height: cs - 3, rx: 7, style: 'fill: color-mix(in srgb, var(--' + base + ') ' + Math.round(10 + 50 * t) + '%, var(--paper))', stroke: onPath ? 'var(--ink)' : 'var(--rule)', 'stroke-width': onPath ? 3 : 1 }));
          kids.push(s('text', { class: 'lbl', x: x + cs / 2 - 2, y: term ? y + cs / 2 + 5 : y + cs - 10, 'text-anchor': 'middle' }, term ? (rw > 0 ? '+' + rw : '\u221210') : v.toFixed(2)));
          if (!term) kids.push(s('text', { class: 'lbl', x: x + cs / 2 - 2, y: y + cs / 2, 'text-anchor': 'middle', style: 'font-size:22px' }, AR[pl.pol[i][j]])); }
        kids.push(s('text', { class: 'lbl', x: ox + 6, y: oy + 4 * cs + 16 }, 'start'));
        svg.replaceChildren(...kids);
        P.key(key, [{ color: 'var(--s3)', kind: 'area', name: 'cell color and number', fn: T`$V^\star(s)$ by value iteration, $\gamma=${tn(st.g)}$, slip $p=${tn(st.p)}$` }, { color: 'var(--ink)', kind: 'ring', name: 'outlined cells', fn: T`the path of $\pi(s)=\arg\max_a\sum_{s'}P(s'\mid s,a)\bigl[r(s')+\gamma V^\star(s')\bigr]$ from the start` }]);
        const end = pl.path[pl.path.length - 1], dest = end[0] === GOAL[0] && end[1] === GOAL[1] ? 'the 10' : end[0] === NEAR[0] && end[1] === NEAR[1] ? 'the 2' : isCliff(end[0], end[1]) ? 'the cliff' : 'nowhere (it circles)';
        const risky = pl.path.slice(0, -1).filter((p) => p[0] === 3 && p[1] >= 1 && p[1] <= 5).length, minRow = Math.max(...pl.path.slice(0, -1).filter((p) => p[1] >= 1 && p[1] <= 5).map((p) => p[0]), -1);
        stats.set({ vs: pl.V[START[0]][START[1]], dest, len: String(pl.path.length - 1), near: minRow === 3 ? 'next to it' : minRow < 0 ? 'never above it' : (4 - minRow - 1) + ' row' + (4 - minRow - 1 === 1 ? '' : 's') + ' between' });
        api.check('near', dest === 'the 2'); api.check('safe', st.p > 0 && dest === 'the 10' && risky === 0); };
      api.el.append(U.groups(U.slider('gridworld', { id: 'g', sym: T`\gamma`, label: 'discount factor', min: 0.5, max: 0.99, step: 0.01, value: st.g }, (v) => { st.g = v; draw(); }),
        U.slider('gridworld', { id: 'p', sym: 'p', label: 'slip probability', min: 0, max: 0.4, step: 0.01, value: st.p }, (v) => { st.p = v; draw(); })), head, h('div', { class: 'chart' }, svg), key, stats); draw(); } });

  /* ---------- 18. Attack or certify ---------- */
  /* a two-layer ReLU classifier fitted to "inside the circle of radius 0.6" by least squares on random features */
  const CL = (() => { const r = M.rng(41), m = 24, W = M.range(m, () => { const a = 2 * Math.PI * r(); return [Math.cos(a) * (1.5 + 2 * r()), Math.sin(a) * (1.5 + 2 * r())]; }), b = M.range(m, () => (r() * 2 - 1) * 1.6);
    const feat = (x) => [1].concat(W.map((w, j) => relu(w[0] * x[0] + w[1] * x[1] + b[j]))), rows = [], y = [];
    for (let i = 0; i < 25; i++) for (let j = 0; j < 25; j++) { const x = [-1.2 + 2.4 * i / 24, -1.2 + 2.4 * j / 24]; rows.push(feat(x)); y.push(Math.hypot(x[0], x[1]) < 0.6 ? 1 : -1); }
    const p = m + 1, G = M.range(p, () => new Array(p).fill(0)), g = new Array(p).fill(0); rows.forEach((rw, i) => { for (let a = 0; a < p; a++) { g[a] += rw[a] * y[i]; for (let c = 0; c < p; c++) G[a][c] += rw[a] * rw[c]; } }); for (let a = 0; a < p; a++) G[a][a] += 0.3;   /* a little ridge keeps the weights moderate */
    const c = M.solve(G, g), f = (x) => feat(x).reduce((t, v, i) => t + c[i] * v, 0);
    const grad = (x) => { let gx = 0, gy = 0; W.forEach((w, j) => { if (w[0] * x[0] + w[1] * x[1] + b[j] > 0) { gx += c[j + 1] * w[0]; gy += c[j + 1] * w[1]; } }); return [gx, gy]; };
    const ibp = (x, e) => { let lo = c[0], hi = c[0], unst = 0; W.forEach((w, j) => { const z = w[0] * x[0] + w[1] * x[1] + b[j], rr = e * (Math.abs(w[0]) + Math.abs(w[1])), l = relu(z - rr), u = relu(z + rr); if (z - rr < 0 && z + rr > 0) unst++;
      if (c[j + 1] >= 0) { lo += c[j + 1] * l; hi += c[j + 1] * u; } else { lo += c[j + 1] * u; hi += c[j + 1] * l; } }); return { lo, hi, unst }; };
    return { f, grad, ibp }; })();
  D.add('attack', {
    title: 'Attack or certify',
    caption: 'A two-layer ReLU network with 24 hidden units, fitted by least squares with a small ridge penalty to say $+1$ inside the circle of radius 0.6 and $-1$ outside; its decision boundary $f=0$ is the thin closed curve. The square is the $\\ell_\\infty$ box of radius $\\varepsilon$ around your point. The attack runs 40 steps of projected gradient descent on the margin from the center and from the four corners. The certificate is the interval bound on $f$ over the box. A fine grid over the box stands in for the exact answer. Plot 2 shows the box up close.',
    missions: [
      { id: 'attack', text: 'Find a point and a radius at which the attack changes the prediction.' },
      { id: 'certify', text: 'Certify a box of radius 0.03 or more: interval bounds prove that the prediction cannot change in it.' },
      { id: 'gap', text: 'Find a box that the interval bounds cannot certify, although the prediction does not change anywhere in it.' }],
    build(api) {
      const st = { x: 0.25, y: 0.1, e: 0.02 }, c1 = h('div', { style: { flex: '1.4 1 300px', minWidth: 0 } }), c2 = h('div', { style: { flex: '1 1 220px', minWidth: 0 } }),
        stats = U.stats([['f', 'f at the point'], ['lb', 'Interval bound on the margin'], ['att', 'Attack'], ['grid', 'Smallest margin on the grid'], ['un', 'Unstable units']]); let fl, fl2;
      const draw = () => { const x0 = [st.x, st.y], e = st.e, f0 = CL.f(x0), sg = f0 >= 0 ? 1 : -1, bd = CL.ibp(x0, e), lbm = sg > 0 ? bd.lo : -bd.hi, cert = lbm > 0;
        const clip = (x) => [A.clamp(x[0], x0[0] - e, x0[0] + e), A.clamp(x[1], x0[1] - e, x0[1] + e)];
        let best = null; [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach((s0) => { let x = clip([x0[0] + s0[0] * e, x0[1] + s0[1] * e]); for (let t = 0; t < 40; t++) { const g = CL.grad(x); x = clip([x[0] - sg * 0.25 * e * Math.sign(g[0]), x[1] - sg * 0.25 * e * Math.sign(g[1])]); }
          const v = sg * CL.f(x); if (!best || v < best.v) best = { x, v }; });
        let gm = Infinity; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) gm = Math.min(gm, sg * CL.f([x0[0] - e + 2 * e * i / 20, x0[1] - e + 2 * e * j / 20]));
        const broken = best.v < 0, box = [[x0[0] - e, x0[1] - e], [x0[0] + e, x0[1] - e], [x0[0] + e, x0[1] + e], [x0[0] - e, x0[1] + e], [x0[0] - e, x0[1] - e]];
        const o = { title: 'The decision boundary of the network, your box, and the attack', key: 'attack', xmin: -1.2, xmax: 1.2, ymin: -1.2, ymax: 1.2, w: 520, h: 520, f: (x, y) => CL.f([x, y]), levels: [0], fn: T`$f(x)=c_0+\sum_{j=1}^{24}c_j\,\mathrm{ReLU}(w_j\cdot x+b_j)=0$`, fnName: 'decision boundary',
          paths: [{ pts: box, color: cert ? 3 : 1, dots: false, name: 'the box', fn: T`$\|x-x_0\|_\infty\le\varepsilon$, $\varepsilon=${tn(e, 3)}$` }],
          marks: [{ x: x0[0], y: x0[1], color: 'ink', name: 'your point', fn: T`$x_0=(${tn(x0[0])},${tn(x0[1])})$` }, { x: best.x[0], y: best.x[1], color: broken ? 2 : 'muted', name: 'attack result', fn: T`margin $${tn(best.v, 3)}$ after projected gradient steps` }] };
        if (fl) fl.set(o); else fl = P.field(c1, o);
        const z = 2.4 * e, o2 = { title: 'The box up close', key: 'z' + x0[0] + ',' + x0[1] + ',' + e, xmin: x0[0] - z, xmax: x0[0] + z, ymin: x0[1] - z, ymax: x0[1] + z, w: 360, h: 360, f: (x, y) => CL.f([x, y]), levels: [0],
          paths: [{ pts: box, color: cert ? 3 : 1, dots: false }], marks: [{ x: x0[0], y: x0[1], color: 'ink' }, { x: best.x[0], y: best.x[1], color: broken ? 2 : 'muted' }] };   /* same marks as Plot 1, so no second key */
        if (fl2) fl2.set(o2); else fl2 = P.field(c2, o2);
        stats.set({ f: f0, lb: lbm, att: broken ? 'changes the prediction' : 'fails', grid: gm, un: String(bd.unst) + ' of 24' });
        api.check('attack', broken); api.check('certify', cert && e >= 0.03); api.check('gap', !cert && !broken && gm > 0); };
      api.el.append(U.groups(U.slider('attack', { id: 'x', sym: 'x_{0,1}', label: 'point, first coordinate', min: -1, max: 1, step: 0.01, value: st.x }, (v) => { st.x = v; draw(); }),
        U.slider('attack', { id: 'y', sym: 'x_{0,2}', label: 'point, second coordinate', min: -1, max: 1, step: 0.01, value: st.y }, (v) => { st.y = v; draw(); }),
        U.slider('attack', { id: 'e', sym: T`\varepsilon`, label: 'radius of the box', min: 0.005, max: 0.5, log: true, value: st.e }, (v) => { st.e = v; draw(); })),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-start' } }, c1, c2), stats); draw(); } });
})();
