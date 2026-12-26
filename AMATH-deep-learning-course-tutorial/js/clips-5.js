/* Clips for Parts V to VIII (units 15 to 29). See js/clips.js. */
(() => {
  'use strict';
  const CL = window.CL, T = String.raw, TAU = 2 * Math.PI;
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) { if (r === c || !M[c][c]) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / (r[i] || 1e-12)); };
  /* E[g(z)] for z standard normal, by a fine trapezoid rule */
  const gaussE = (g) => { let a = 0, z = 0; for (let i = -60; i <= 60; i++) { const x = i / 10, w = Math.exp(-x * x / 2); a += w * g(x); z += w; } return a / z; };

  /* ---------- Unit 15 ---------- */
  CL.add('u15-equiv', { title: 'Shift, then filter, equals filter, then shift', dur: 14, poster: 13.6,
    cues: [[0, T`A signal on 24 positions (top) and what two layers make of it: a convolution (middle) and a dense layer with random weights (bottom).`],
      [3.6, T`Slide the input along. The convolution's output slides with it, unchanged in shape: convolution is translation equivariant.`],
      [9, T`The dense layer's output changes shape as the input moves: it has no reason to treat shifted inputs alike. Building the symmetry in saves learning it from data.`]],
    init(S) { const r = S.rng(15), n = 24, W = Array.from({ length: n }, () => Array.from({ length: n }, () => S.gauss(r) / Math.sqrt(n))); return { n, W }; },
    frame(P, t, S, st) {
      const n = st.n, sh = 6 * S.e(S.u(t, 3.8, 8.6)), c = 6 + sh, x = Array.from({ length: n }, (_, i) => { const d = Math.min(Math.abs(i - c), n - Math.abs(i - c)); return Math.exp(-d * d / 3) - 0.6 * Math.exp(-((d - 3) ** 2) / 2); });
      const k = [0.1, 0.2, 0.4, 0.2, 0.1], conv = x.map((_, i) => k.reduce((a, w, j) => a + w * x[(i + j - 2 + n) % n], 0)), dense = st.W.map((row) => row.reduce((a, w, j) => a + w * x[j], 0));
      const X = (i) => 70 + i * 21, row = (v, y, col, sc, label) => { P.line(60, y, 570, y, 'rule w1'); v.forEach((a, i) => { P.line(X(i), y, X(i), y - a * sc, col + ' w3'); P.circle(X(i), y - a * sc, 3.5, 'F' + col); }); P.text(54, y + 5, label, 'ink2 14 end'); };
      row(x, 74, 's1', 40, 'x'); row(conv, 174, 's2', 52, 'w∗x'); row(dense, 274, 's3', 30, 'Wx');
      if (t > 3.6) P.text(570, 28, 'shift ' + sh.toFixed(1), 'ink 16 end b');
    } });

  /* ---------- Unit 16 ---------- */
  CL.add('u16-euler', { title: 'A residual network is Euler’s method', dur: 14, poster: 13.6,
    cues: [[0, T`The flow of $\dot x=Ax$, a slow spiral into the origin (dashed), from a starting point.`],
      [2.6, T`A residual network with $L$ blocks takes $L$ Euler steps, $x_{\ell+1}=x_\ell+hAx_\ell$ with $h=T/L$.`],
      [5.6, T`With 8 blocks the path cuts corners and overshoots; with 16, 32 and 64 it hugs the flow. Once the steps are small, the error at the end falls like $1/L$.`]],
    init() { const A = [[-0.3, -1.2], [1.2, -0.3]], T0 = 4, x0 = [1.5, 0], ex = (t) => { const e = Math.exp(-0.3 * t); return [e * (x0[0] * Math.cos(1.2 * t) - x0[1] * Math.sin(1.2 * t)), e * (x0[0] * Math.sin(1.2 * t) + x0[1] * Math.cos(1.2 * t))]; };
      const euler = (L) => { const h = T0 / L, out = [x0.slice()]; let p = x0.slice(); for (let i = 0; i < L; i++) { p = [p[0] + h * (A[0][0] * p[0] + A[0][1] * p[1]), p[1] + h * (A[1][0] * p[0] + A[1][1] * p[1])]; out.push(p.slice()); } return out; };
      return { ex, T0, x0, runs: [8, 16, 32, 64].map((L) => ({ L, pts: euler(L) })) }; },
    frame(P, t, S, st) {
      const X = (x) => 205 + x * 70, Y = (y) => 160 - y * 70, ex = []; for (let i = 0; i <= 200; i++) ex.push(st.ex(st.T0 * i / 200));
      P.poly(ex.map((p) => [X(p[0]), Y(p[1])]), 'ink3 w2 dash'); P.circle(X(0), Y(0), 4, 'Fink3');
      const k = t < 2.6 ? -1 : Math.min(3, Math.floor((t - 2.6) / 2.4)), end = st.ex(st.T0);
      st.runs.forEach((r, i) => { if (i > k) return; const on = i === k, pts = r.pts.map((p) => [X(p[0]), Y(p[1])]); P.poly(pts, (on ? 's2 w3' : 's1 w1.5 o45')); if (on && r.L <= 16) pts.forEach((p) => P.circle(p[0], p[1], 3.5, 'Fs2')); });
      P.circle(X(end[0]), Y(end[1]), 5, 'Fpaper ink w2');
      if (k >= 0) { const r = st.runs[k], e = r.pts[r.pts.length - 1]; P.text(480, 120, 'L = ' + r.L + ' blocks', 'ink 20 mid b'); P.text(480, 156, 'error at the end ' + Math.hypot(e[0] - end[0], e[1] - end[1]).toFixed(3), 'ink 16 mid'); }
      P.circle(X(st.x0[0]), Y(st.x0[1]), 6, 'Fink'); P.text(480, 230, 'dashed: the exact flow', 'ink2 14 mid');
    } });

  /* ---------- Unit 17 ---------- */
  CL.add('u17-mdp', { title: 'One episode of a Markov decision process', dur: 15, poster: 14.6,
    cues: [[0, T`Five states in a row; the goal is the last one, worth reward 1. In every state the agent chooses left or right.`],
      [2.6, T`The policy says right, but moves are noisy: with probability 0.2 the agent slips back. Transitions depend only on the current state and action.`],
      [6.2, T`One episode: right, slip, right, right, right, right. The reward comes at step 6.`],
      [11, T`Its discounted return is $\gamma^5\cdot1$ with $\gamma=0.9$, about 0.59. The value of a state is the expected return from it; Bellman's equation relates neighboring values.`]],
    frame(P, t, S) {
      const X = (i) => 80 + i * 110, y = 150, path = [0, 1, 0, 1, 2, 3, 4], k = Math.min(path.length - 1, Math.max(0, Math.floor((t - 6.2) / 0.75))), u = S.e(S.u((t - 6.2) % 0.75, 0, 0.5));
      for (let i = 0; i < 5; i++) { P.rect(X(i) - 32, y - 32, 64, 64, (i === 4 ? 'Fsoft acc w2' : 'Fpaper ink3 w2'), 14); P.text(X(i), y + 52, 's' + (i + 1), 'ink2 15 mid'); if (i === 4) P.text(X(i), y - 6, '★', 'ink 20 mid'); }
      if (t > 2.6) for (let i = 0; i < 4; i++) { P.arrow(X(i) + 34, y - 14, X(i + 1) - 34, y - 14, 's2 w2', 8); P.text((X(i) + X(i + 1)) / 2, y - 22, '0.8', 's2 13 mid'); P.arrow(X(i + 1) - 34, y + 16, X(i) + 34, y + 16, 's1 w1.5 dash', 7); P.text((X(i) + X(i + 1)) / 2, y + 34, '0.2', 's1 13 mid'); }
      if (t > 6.2) { const a = path[k], b = path[Math.min(path.length - 1, k + 1)], pos = k >= path.length - 1 ? X(4) : S.lerp(X(a), X(b), u); P.circle(pos, y + 12, 10, 'Fink');
        P.text(300, 260, 'step ' + Math.min(k + 1, 6) + (k >= 1 && path[k] < path[k - 1] ? ': slipped' : ''), 'ink 17 mid b'); }
      if (t > 11) P.text(300, 296, 'return = 0.9⁵ × 1 ≈ 0.59', 'acc 19 mid b');
    } });

  /* ---------- Unit 18 ---------- */
  CL.add('u18-lyap', { title: 'A Lyapunov certificate for a closed loop', dur: 14, poster: 13.6,
    cues: [[0, T`A closed-loop system, plant and controller together, and a candidate Lyapunov function $V$: its level sets are the ellipses.`],
      [3, T`Trajectories from three starting states. Each crosses the level sets inward, so $V$ decreases along every one of them (right).`],
      [8.4, T`Checking $\dot V<0$ at every state of the region, by hand or with a verifier, proves this for all starting states at once: a certificate, not a simulation.`]],
    init() { const A = [[0, 1], [-1, -0.8]], sim = (p0) => { const out = [p0.slice()]; let p = p0.slice(); for (let i = 0; i < 400; i++) { const d = [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]]; p = [p[0] + 0.02 * d[0], p[1] + 0.02 * d[1]]; out.push(p.slice()); } return out; };
      const V = (p) => 1.4 * p[0] * p[0] + 0.8 * p[0] * p[1] + 1.0 * p[1] * p[1]; return { runs: [[1.8, 0.4], [-1.6, 1.2], [0.3, -1.9]].map(sim), V }; },
    frame(P, t, S, st) {
      const X = (x) => 200 + x * 64, Y = (y) => 160 - y * 56, cols = ['s1', 's2', 's3'];
      [0.4, 1.2, 2.4, 4, 6].forEach((c) => { const q = []; for (let i = 0; i <= 80; i++) { const a = TAU * i / 80, d = [Math.cos(a), Math.sin(a)], r = Math.sqrt(c / st.V(d)); q.push([X(r * d[0]), Y(r * d[1])]); } P.poly(q, 'ink3 w1.5 o70'); });
      P.circle(X(0), Y(0), 4, 'Fink'); const k = Math.floor(S.clamp((t - 3) * 60, 0, 400));
      st.runs.forEach((run, m) => { if (t < 3) return; P.poly(run.slice(0, k + 1).map((p) => [X(p[0]), Y(p[1])]), cols[m] + ' w2.5'); const e = run[k]; P.circle(X(e[0]), Y(e[1]), 5, 'F' + cols[m]); });
      if (t > 3) { const bx = 420, by = 250; P.line(bx, by, 584, by, 'ink3 w1.5'); P.line(bx, by, bx, 90, 'ink3 w1.5'); P.text(500, 74, 'V along each run', 'ink2 15 mid'); P.text(584, 272, 'time', 'ink2 14 end');
        st.runs.forEach((run, m) => { const q = []; for (let i = 0; i <= k; i += 4) q.push([bx + i * 0.4, by - st.V(run[i]) * 26]); P.poly(q, cols[m] + ' w2'); }); }
    } });

  /* ---------- Unit 19 ---------- */
  CL.add('u19-kernel', { title: 'Kernel regression, one bump per example', dur: 14, poster: 13.6,
    cues: [[0, T`Six training examples. In the kernel regime, training predicts with a fixed kernel: $f(x)=\sum_i\alpha_i\,k(x,x_i)$.`],
      [3, T`Each example contributes one bump, its kernel $k(\cdot,x_i)$ scaled by a coefficient $\alpha_i$ solved from the data.`],
      [8, T`The sum fits the examples. A wide network trained in the lazy regime ends at this predictor, with the neural tangent kernel as $k$: no features are learned.`]],
    init() { const xs = [0.08, 0.25, 0.38, 0.55, 0.72, 0.9], ys = [0.2, 0.75, 0.55, -0.2, 0.15, 0.6], k = (a, b) => Math.exp(-((a - b) ** 2) / (2 * 0.08 * 0.08)), K = xs.map((a) => xs.map((b) => k(a, b) + (a === b ? 1e-3 : 0)));
      return { xs, ys, k, al: solve(K, ys) }; },
    frame(P, t, S, st) {
      const X = (x) => 40 + x * 520, Y = (y) => 190 - y * 120; P.line(36, 190, 564, 190, 'rule w1');
      const shown = S.clamp((t - 3) / 0.8, 0, 6), cols = ['s1', 's2', 's3', 's1', 's2', 's3'];
      st.xs.forEach((xi, i) => { const a = S.clamp(shown - i, 0, 1); if (a > 0) P.fn((x) => st.al[i] * st.k(x, xi), 0, 1, X, Y, cols[i] + ' w1.5 o' + Math.round(70 * a), 160); });
      if (t > 8) { const f = (x) => st.xs.reduce((s, xi, i) => s + st.al[i] * st.k(x, xi), 0); P.fn(f, 0, 1, X, Y, 'ink w3', 300); }
      st.xs.forEach((x, i) => P.circle(X(x), Y(st.ys[i]), 6.5, 'Facc'));
      P.text(560, 300, t > 8 ? 'sum of the bumps' : 'bumps added: ' + Math.floor(shown), 'ink 16 end b');
    } });

  /* ---------- Unit 20 ---------- */
  CL.add('u20-geometry', { title: 'Same constraint, two geometries, two answers', dur: 15, poster: 14.6,
    cues: [[0, T`Every point on the line $w_1+2w_2=2$ fits the data exactly. Which one does training return?`],
      [2.6, T`Gradient descent from 0 moves straight to the closest point in the Euclidean norm: where a growing circle first touches the line.`],
      [7.6, T`A diagonal linear network $w=u\odot u-v\odot v$ from a small start runs up the $w_2$ axis to the point of smallest $\ell_1$ norm, where a growing diamond first touches the line: the sparse answer.`]],
    init() { const a = [1, 2], y = 2, gd = [[0, 0]]; let w = [0, 0]; for (let i = 0; i < 80; i++) { const r = a[0] * w[0] + a[1] * w[1] - y; w = [w[0] - 0.05 * r * a[0], w[1] - 0.05 * r * a[1]]; gd.push(w.slice()); }
      let u = [0.03, 0.03], v = [0.03, 0.03]; const dn = []; for (let i = 0; i < 6000; i++) { const ww = [u[0] * u[0] - v[0] * v[0], u[1] * u[1] - v[1] * v[1]], r = a[0] * ww[0] + a[1] * ww[1] - y; if (i % 60 === 0) dn.push(ww);
        u = [u[0] - 0.01 * r * a[0] * 2 * u[0], u[1] - 0.01 * r * a[1] * 2 * u[1]]; v = [v[0] + 0.01 * r * a[0] * 2 * v[0], v[1] + 0.01 * r * a[1] * 2 * v[1]]; } dn.push([u[0] * u[0] - v[0] * v[0], u[1] * u[1] - v[1] * v[1]]); return { gd, dn }; },
    frame(P, t, S, st) {
      const X = (x) => 220 + x * 100, Y = (y) => 200 - y * 100; P.line(X(-1.3), Y(0), X(2.8), Y(0), 'ink3 w1.5'); P.line(X(0), Y(-1.05), X(0), Y(1.78), 'ink3 w1.5');
      P.text(X(2.8), Y(0) + 22, 'w₁', 'ink2 15 end'); P.text(X(0) + 10, Y(1.7), 'w₂', 'ink2 15');
      P.line(X(-1.2), Y(1.6), X(2.6), Y(-0.3), 'ink w3'); P.label(X(-0.85), Y(1.6) - 4, 'w₁ + 2w₂ = 2', 'ink 15 mid');
      if (t > 2.6) { const r = Math.sqrt(0.8) * S.e(S.u(t, 2.8, 5)); P.circle(X(0), Y(0), r * 100, 's1 w1.5 dash'); const k = Math.floor(S.clamp((t - 4) * 30, 0, 80)), q = st.gd.slice(0, k + 1).map((p) => [X(p[0]), Y(p[1])]); P.poly(q, 's1 w3'); const e = st.gd[k]; P.circle(X(e[0]), Y(e[1]), 6, 'Fs1'); if (k >= 80) { P.circle(424, 44, 6, 'Fs1'); P.text(436, 49, 'ℓ₂ pick (0.4, 0.8)', 's1 15 b'); } }
      if (t > 7.6) { const r = S.e(S.u(t, 7.8, 10)); P.shape([[X(r), Y(0)], [X(0), Y(r)], [X(-r), Y(0)], [X(0), Y(-r)]], 's2 w1.5 dash'); const k = Math.floor(S.clamp((t - 9) * 25, 0, st.dn.length - 1)), q = st.dn.slice(0, k + 1).map((p) => [X(p[0]), Y(p[1])]); P.poly(q, 's2 w3'); const e = st.dn[k]; P.circle(X(e[0]), Y(e[1]), 6, 'Fs2'); if (k >= st.dn.length - 1) { P.circle(424, 72, 6, 'Fs2'); P.text(436, 77, 'ℓ₁ pick (0, 1)', 's2 15 b'); } }
    } });

  /* ---------- Unit 21 ---------- */
  CL.add('u21-cobweb', { title: 'The variance map of a deep network', dur: 16, poster: 9,
    cues: [[0, T`At initialization the variance of a layer's pre-activations, $q_{\ell+1}$, is a function of the previous one, $q_\ell$. Here for tanh with $\sigma_w=1.6$, $\sigma_b=0.2$.`],
      [2.6, T`Iterate the map: up to the curve, across to the diagonal, again. From a small start and from a large one, the variance settles at the same fixed point $q^\ast$.`],
      [9.4, T`For ReLU without bias the map is a line, $q\mapsto\frac{\sigma_w^2}2q$: below $\sigma_w^2=2$ the signal shrinks to 0, above it grows without bound, and $\sigma_w^2=2$ (He) keeps every variance.`]],
    init() { const map = (q) => 1.6 * 1.6 * gaussE((z) => Math.tanh(Math.sqrt(q) * z) ** 2) + 0.04, cob = (q0) => { const pts = [[q0, 0]]; let q = q0; for (let i = 0; i < 8; i++) { const nq = map(q); pts.push([q, nq], [nq, nq]); q = nq; } return pts; };
      const grid = Array.from({ length: 61 }, (_, i) => 3 * i / 60); return { map, grid, mg: grid.map(map), c1: cob(0.08), c2: cob(2.8) }; },
    frame(P, t, S, st) {
      const X = (q) => 70 + q * 150, Y = (q) => 280 - q * 80; P.arrow(66, 280, 560, 280, 'ink3 w1.5', 8); P.arrow(70, 284, 70, 30, 'ink3 w1.5', 8); P.text(556, 302, 'q at layer ℓ', 'ink2 14 end'); P.text(78, 40, 'q at layer ℓ+1', 'ink2 14');
      P.line(X(0), Y(0), X(3.1), Y(3.1), 'ink3 w1.5 dash');
      if (t < 9.4) { P.poly(st.grid.map((q, i) => [X(q), Y(st.mg[i])]), 's2 w3');
        const n = Math.floor(S.clamp((t - 2.8) * 3.2, 0, 16)); [st.c1, st.c2].forEach((c, m) => { const q = c.slice(0, n + 1).map((p) => [X(p[0]), Y(p[1])]); P.poly(q, (m ? 's3' : 's1') + ' w2'); });
        if (n >= 16) { const qs = st.c1[st.c1.length - 1][0]; P.circle(X(qs), Y(qs), 6, 'Facc'); P.label(X(qs) + 14, Y(qs) + 30, 'q* = ' + qs.toFixed(2), 'ink 15 b'); } }
      else { const a = S.u(t, 9.4, 10.2); [[1.5, 's1'], [2, 's3'], [2.6, 's2']].forEach(([w2, c], i) => { const sl = w2 / 2; P.g({ opacity: a }, () => { P.line(X(0), Y(0), X(Math.min(3, 3 / sl)), Y(Math.min(3 * sl, 3)), c + ' w3'); P.label(X(2.4), Y(2.4 * sl) - 8, 'σw² = ' + w2, c + ' 15 mid b'); }); }); }
    } });

  /* ---------- Unit 22 ---------- */
  CL.add('u22-langevin', { title: 'Langevin dynamics, plain and annealed', dur: 19, poster: 18.6,
    cues: [[0, T`A density with two modes, 35% of the mass on the left and 65% on the right (rings), and points scattered at random.`],
      [2.4, T`Langevin dynamics: each step moves every point a little along the score $\nabla\log p$ and adds a little noise, $x\leftarrow x+\epsilon\nabla\log p(x)+\sqrt{2\epsilon}\,\xi$. The points settle into the modes.`],
      [7.6, T`But the shares are wrong. Points almost never cross the gap between the modes, so where a point starts decides where it ends.`],
      [9.8, T`Annealed Langevin starts from the same points with the score of the density blurred by heavy noise, where the modes merge, and lowers the noise level by level.`],
      [16.6, T`Now the shares come out close to 35% and 65%. A diffusion model learns the score at every noise level for exactly this reason.`]],
    init(S) { const mu = [[-1.2, 0.25], [1.1, -0.15]], w = [0.35, 0.65], s2 = 0.15, r = S.rng(8), N = 240;
      const score = (x, v) => { const c = mu.map((m, k) => w[k] * Math.exp(-((x[0] - m[0]) ** 2 + (x[1] - m[1]) ** 2) / (2 * v)) / v), Z = c[0] + c[1] + 1e-300; return [c.reduce((a, ck, k) => a + ck * (mu[k][0] - x[0]) / v, 0) / Z, c.reduce((a, ck, k) => a + ck * (mu[k][1] - x[1]) / v, 0) / Z]; };
      const step = (Q, v, a) => Q.map((x) => { const g = score(x, v); return [x[0] + a * g[0] + Math.sqrt(2 * a) * S.gauss(r), x[1] + a * g[1] + Math.sqrt(2 * a) * S.gauss(r)]; });
      const P0 = Array.from({ length: N }, () => [4.4 * (r() - 0.5), 2.2 * (r() - 0.5)]); let Q = P0; const plain = [Q];
      for (let k = 0; k < 120; k++) { Q = step(Q, s2, 0.02); plain.push(Q); }
      const sig = Array.from({ length: 10 }, (_, i) => 1.3 * Math.pow(0.05 / 1.3, i / 9)), ann = [{ Q: P0, s: sig[0] }]; Q = P0;
      sig.forEach((sg) => { const v = s2 + sg * sg; for (let k = 0; k < 12; k++) { Q = step(Q, v, 0.02 * v / s2); ann.push({ Q, s: sg }); } });
      for (let k = 0; k < 20; k++) { Q = step(Q, s2, 0.02); ann.push({ Q, s: 0 }); }
      const left = (Q) => Q.filter((p) => p[0] < -0.05).length / Q.length; return { mu, w, s2, plain, ann, left }; },
    frame(P, t, S, st) {
      const X = (x) => 300 + x * 112, Y = (y) => 150 - y * 100, annealed = t >= 9.8, k = annealed ? Math.floor(S.clamp((t - 9.8) * 21, 0, st.ann.length - 1)) : Math.floor(S.clamp((t - 2.4) * 24, 0, 120));
      const sg = annealed ? st.ann[k].s : 0, Q = annealed ? st.ann[k].Q : st.plain[k];
      st.mu.forEach((m, j) => [0.6, 1.2, 1.9].forEach((c) => { const rad = c * Math.sqrt(st.s2 + sg * sg) * 100 * (0.8 + 0.4 * st.w[j]); if (rad < 190) P.circle(X(m[0]), Y(m[1]), rad, 'acc w1.5 o55'); }));
      Q.forEach((p) => { const x = X(p[0]), y = Y(p[1]); if (x > 4 && x < 596 && y > 30 && y < 272) P.circle(x, y, 3.4, 'Fs2 o85'); });
      P.text(20, 22, annealed ? (sg > 0 ? 'annealed, noise level σ = ' + sg.toFixed(2) : 'annealed, last steps at the data') : 'plain Langevin, step ' + k, 'ink 16 b');
      if (t > 2.4) P.text(300, 304, 'left mode ' + Math.round(st.left(Q) * 100) + '%, target 35%', 'ink 17 mid b');
    } });

  /* ---------- Unit 23 ---------- */
  CL.add('u23-particles', { title: 'Units as particles flowing downhill', dur: 15, poster: 14.6,
    cues: [[0, T`Each unit of a wide two-layer network is a particle in parameter space. With the squared loss the risk is a potential on single particles plus an interaction between pairs.`],
      [3.4, T`Gradient descent moves every particle downhill at once. Here the risk measures how far the particles' distribution is from a target one (rings), a risk of exactly this form: particles are drawn to the targets and push each other apart.`],
      [9.6, T`The particles split almost evenly over the three targets. The risk is convex as a function of the distribution, though not of the positions; global convergence proofs in the mean-field limit build on this.`]],
    init(S) { const r = S.rng(23), C = [[-1.3, 0.6], [1.2, 0.8], [0, -1.1]], tg = []; C.forEach((c) => { for (let i = 0; i < 20; i++) tg.push([c[0] + 0.25 * S.gauss(r), c[1] + 0.25 * S.gauss(r)]); });
      let p = Array.from({ length: 45 }, () => [0.5 * S.gauss(r) - 0.2, 0.5 * S.gauss(r) + 0.1]); const fr = [p], h = 0.7, k = (a, b) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (2 * h * h));
      const energy = (q) => { let e = 0; q.forEach((a) => q.forEach((b) => { e += k(a, b) / (q.length * q.length); })); q.forEach((a) => tg.forEach((b) => { e -= 2 * k(a, b) / (q.length * tg.length); })); return e; };
      let cst = 0; tg.forEach((a) => tg.forEach((b) => { cst += k(a, b) / (tg.length * tg.length); })); const en = [energy(p) + cst];
      for (let it = 0; it < 300; it++) { p = p.map((a) => { const g = [0, 0]; p.forEach((b) => { const w = k(a, b) / (p.length * h * h); g[0] -= w * (a[0] - b[0]); g[1] -= w * (a[1] - b[1]); }); tg.forEach((b) => { const w = k(a, b) / (tg.length * h * h); g[0] += w * (a[0] - b[0]); g[1] += w * (a[1] - b[1]); });
        return [a[0] - 2.2 * g[0], a[1] - 2.2 * g[1]]; }); if (it % 2 === 1) { fr.push(p); en.push(energy(p) + cst); } }
      return { C, fr, en }; },
    frame(P, t, S, st) {
      const X = (x) => 200 + x * 92, Y = (y) => 160 - y * 92; st.C.forEach((c) => P.circle(X(c[0]), Y(c[1]), 40, 'acc w2 dash'));
      const k = Math.floor(S.clamp((t - 3.4) * 24, 0, 150)); st.fr[k].forEach((p) => P.circle(X(p[0]), Y(p[1]), 4.5, 'Fs1 o85'));
      const bx = 430, by = 240, hi = Math.log10(st.en[0]), lo = Math.log10(Math.min(...st.en)); P.line(bx, by, 590, by, 'ink3 w1.5'); P.line(bx, by, bx, 80, 'ink3 w1.5'); P.text(436, 72, 'risk (log scale)', 'ink2 15'); P.text(590, 262, 'step', 'ink2 14 end');
      P.poly(st.en.slice(0, k + 1).map((e, i) => [bx + i * (160 / 150), by - (Math.log10(e) - lo) / (hi - lo + 1e-12) * 150]), 's2 w2.5');
    } });

    /* ---------- Unit 24 ---------- */
  CL.add('u24-bbp', { title: 'When PCA sees a signal: the BBP transition', dur: 15, poster: 14.6,
    cues: [[0, T`Pure noise with $d/n=\gamma=\tfrac12$: the eigenvalues of the sample covariance fill the Marchenko–Pastur bulk, not the true value 1.`],
      [3, T`Plant one direction of strength $\beta$. While $\beta<\sqrt\gamma\approx0.71$ the top eigenvalue stays at the edge of the bulk and its eigenvector tells nothing about the signal.`],
      [8.6, T`Past the threshold an outlier leaves the bulk, at $(1+\beta)(1+\gamma/\beta)$, and the top eigenvector starts to align with the planted direction.`]],
    frame(P, t, S) {
      const g = 0.5, lo = (1 - Math.sqrt(g)) ** 2, hi = (1 + Math.sqrt(g)) ** 2, X = (l) => 50 + l * 105, Y = (d) => 260 - d * 260;
      P.line(46, 260, 580, 260, 'rule w1'); [0, 1, 2, 3, 4, 5].forEach((v) => { P.line(X(v), 256, X(v), 264, 'ink3 w1.5'); P.text(X(v), 282, String(v), 'ink3 14 mid'); }); P.text(580, 306, 'eigenvalue', 'ink2 14 end');
      const pts = []; for (let i = 0; i <= 160; i++) { const l = lo + (hi - lo) * i / 160, d = Math.sqrt(Math.max(0, (hi - l) * (l - lo))) / (2 * Math.PI * g * l); pts.push([X(l), Y(d)]); }
      P.shape([[X(lo), Y(0)]].concat(pts, [[X(hi), Y(0)]]), 'Fsoft'); P.poly(pts, 's1 w2.5'); P.text(X(1.4), 40, 'bulk', 's1 15 mid b');
      if (t > 3) { const b = 1.6 * S.u(t, 3.4, 13), out = b > Math.sqrt(g) ? (1 + b) * (1 + g / b) : hi, ov = b > Math.sqrt(g) ? (1 - g / (b * b)) / (1 + g / b) : 0;
        P.line(X(out), Y(0), X(out), Y(0.36), 's2 w4'); P.circle(X(out), Y(0.36), 6, 'Fs2'); P.label(X(out), Y(0.36) - 12, 'top eigenvalue', 's2 14 mid b');
        P.line(X(1 + b), 252, X(1 + b), 268, 'ink w2'); P.text(X(1 + b), 300, '1 + β', 'ink 14 mid');
        P.text(580, 44, 'β = ' + b.toFixed(2), 'ink 18 end b'); P.text(580, 72, 'alignment ' + ov.toFixed(2), 'ink 16 end'); P.text(580, 92, '(squared cosine with the signal)', 'ink2 13 end'); }
    } });

  /* ---------- Unit 25 ---------- */
  CL.add('u25-adagrad', { title: 'AdaGrad gives rare features larger steps', dur: 14, poster: 13.6,
    cues: [[0, T`Two coordinates. The first gets a gradient at every step; the second only every eighth step, as a rare feature would.`],
      [3, T`AdaGrad adds up each coordinate's squared gradients, $G_i$, and steps by $\eta/\sqrt{G_i}$.`],
      [7.4, T`The frequent coordinate's step shrinks quickly; the rare one keeps a large step, so it still learns when its gradient finally appears.`]],
    frame(P, t, S) {
      const n = Math.floor(S.clamp((t - 1) * 3.4, 0, 40)), G = [0, 0], st = [[], []];
      for (let k = 1; k <= n; k++) { G[0] += 1; if (k % 8 === 1) G[1] += 1; st[0].push(1 / Math.sqrt(G[0])); st[1].push(G[1] ? 1 / Math.sqrt(G[1]) : 1); }
      const B = (k) => 110 + k * 11;
      for (let k = 0; k < 40; k++) { const on = k < n; P.rect(B(k), 62, 8, 22, on ? 'Fs1' : 'Fwash', 2); P.rect(B(k), 98, 8, 22, on && k % 8 === 0 ? 'Fs2' : 'Fwash', 2); }
      P.text(100, 79, 'frequent', 's1 14 end'); P.text(100, 115, 'rare', 's2 14 end'); P.text(110, 44, 'a gradient at each step (filled)', 'ink2 14');
      const X = (k) => B(k), Y = (v) => 292 - v * 110; P.line(106, 292, 556, 292, 'ink3 w1.5'); P.line(106, 292, 106, 170, 'ink3 w1.5'); P.text(110, 160, 'step size η/√G', 'ink2 14');
      [0, 1].forEach((i) => { if (st[i].length) P.poly(st[i].map((v, k) => [X(k) + 4, Y(v)]), (i ? 's2' : 's1') + ' w3'); });
      if (n >= 3) { P.label(X(n - 1) + 12, Y(st[0][n - 1]) + 5, st[0][n - 1].toFixed(2), 's1 14 b'); P.label(X(n - 1) + 12, Y(st[1][n - 1]) + 5, st[1][n - 1].toFixed(2), 's2 14 b'); }
    } });

  CL.add('u25-schedule', { title: 'Warmup, a noise floor, and the drop after decay', dur: 15, poster: 14.6,
    cues: [[0, T`The noisy quadratic model: SGD on a quadratic with noisy gradients. The expected loss follows a simple recursion that can be computed exactly.`],
      [2.6, T`Warmup raises the step over the first ten steps (bottom); then a constant step drives the loss down to a plateau, the noise floor, which grows with the step size.`],
      [9, T`Cutting the step by 10 at step 120 lowers the floor by about 10: the drop seen in real training curves after a learning-rate decay.`]],
    init() { const h = 0.5, eta = (k) => (k < 10 ? 0.5 * (k + 1) / 10 : k < 120 ? 0.5 : 0.05), out = []; let m = 10;
      for (let k = 0; k < 200; k++) { const e = eta(k); out.push([k, 0.5 * h * m, e]); m = (1 - e * h) ** 2 * m + e * e * h; } return { out }; },
    frame(P, t, S, st) {
      const X = (k) => 76 + k * 2.5, Y = (v) => 196 - Math.log10(v / 0.005) / Math.log10(600) * 168, n = Math.floor(S.clamp((t - 1.6) * 16, 0, 199));
      P.line(72, 196, 580, 196, 'ink3 w1.5'); P.line(72, 196, 72, 24, 'ink3 w1.5'); P.text(80, 26, 'expected loss (log scale)', 'ink2 14');
      [0.01, 0.1, 1].forEach((v) => { P.line(68, Y(v), 72, Y(v), 'ink3 w1.5'); P.text(64, Y(v) + 5, String(v), 'ink3 13 end'); });
      P.poly(st.out.slice(0, n + 1).map(([k, v]) => [X(k), Y(v)]), 's2 w3');
      const Z = (e) => 296 - e * 90; P.line(72, 296, 580, 296, 'ink3 w1.5'); P.line(72, 296, 72, 236, 'ink3 w1.5'); P.text(80, 236, 'step size', 'ink2 14'); P.text(580, 316, 'step', 'ink2 14 end');
      P.poly(st.out.slice(0, n + 1).map(([k, , e]) => [X(k), Z(e)]), 's1 w2.5');
      if (n > 120) { P.line(X(120), 30, X(120), 296, 'ink3 w1.5 dash'); P.label(X(120) + 8, 48, 'decay ÷10', 'ink 14 b'); }
    } });

  /* ---------- Unit 26 ---------- */
  CL.add('u26-frontier', { title: 'The compute frontier is a power law', dur: 15, poster: 14.6,
    cues: [[0, T`Loss against compute for models of five sizes, from the fit $L=E+A/N^\alpha+B/D^\beta$ of Hoffmann et al. (2022), with $D=C/6N$ tokens. The vertical axis is the loss above the irreducible part $E$, on a log scale.`],
      [4, T`Each size improves with more compute, then flattens: once data is plentiful, its parameters limit it.`],
      [8.6, T`The best model at each budget traces the lower envelope (dashed). On these log–log axes it is a straight line: the frontier is a power law in compute, with exponent $\alpha\beta/(\alpha+\beta)\approx0.15$ in this fit.`]],
    init() { const gap = (N, D) => 406.4 / Math.pow(N, 0.34) + 410.7 / Math.pow(D, 0.28), sizes = [[7, '10M'], [7.75, '56M'], [8.5, '320M'], [9.25, '1.8B'], [10, '10B']];
      const curves = sizes.map(([lN, name]) => { const N = Math.pow(10, lN), q = []; for (let c = 18; c <= 25.0001; c += 0.05) { const g = gap(N, Math.pow(10, c) / (6 * N)); if (g < 3.2) q.push([c, Math.log10(g)]); } return { name, q }; });
      const front = []; for (let c = 18; c <= 25.0001; c += 0.05) { let best = 1e9; for (let lN = 5; lN <= 12; lN += 0.01) { const N = Math.pow(10, lN); best = Math.min(best, gap(N, Math.pow(10, c) / (6 * N))); } if (best < 3.2) front.push([c, Math.log10(best)]); }
      return { curves, front }; },
    frame(P, t, S, st) {
      const X = (c) => 74 + (c - 18) / 7 * 440, Y = (lg) => 40 + (0.52 - lg) / 1.55 * 230; P.line(70, 270, 516, 270, 'ink3 w1.5'); P.line(70, 270, 70, 30, 'ink3 w1.5');
      [18, 20, 22, 24].forEach((c) => { P.line(X(c), 270, X(c), 275, 'ink3 w1.5'); P.text(X(c), 292, '10' + ['¹⁸', '', '²⁰', '', '²²', '', '²⁴'][c - 18], 'ink3 13 mid'); }); P.text(516, 314, 'compute (FLOPs)', 'ink2 14 end');
      [[0.1, '0.1'], [0.3, '0.3'], [1, '1'], [3, '3']].forEach(([v, s]) => { P.line(66, Y(Math.log10(v)), 70, Y(Math.log10(v)), 'ink3 w1.5'); P.text(62, Y(Math.log10(v)) + 5, s, 'ink3 13 end'); }); P.text(78, 24, 'loss minus E', 'ink2 14');
      const cEnd = 18 + 7 * S.u(t, 0.6, 8), cols = ['s1', 's2', 's3', 's1', 's2'];
      st.curves.forEach((cv, i) => { const q = cv.q.filter((p) => p[0] <= cEnd).map((p) => [X(p[0]), Y(p[1])]); P.poly(q, cols[i] + ' w2.5'); if (cEnd > 24.9 && q.length) P.text(522, q[q.length - 1][1] + 5, cv.name, cols[i] + ' 14 b'); });
      if (t > 8.6) { const q = st.front.map((p) => [X(p[0]), Y(p[1])]); P.poly(q.slice(0, Math.max(2, Math.floor(q.length * S.u(t, 8.6, 11)))), 'ink w2.5 dash'); }
    } });

  /* ---------- Unit 27 ---------- */
  CL.add('u27-sine', { title: 'One sine unit shatters any number of points', dur: 16, poster: 15.6,
    cues: [[0, T`Four points $x_i=2^{-i}$ and the one-parameter class $x\mapsto\operatorname{sign}\sin(\theta x)$.`],
      [2, T`Each labeling has a frequency that realizes it: $\theta=\pi\bigl(1+\sum_{i\in S}2^i\bigr)$ puts exactly the points in $S$ on the negative side. All 16 labelings, one after another.`],
      [12.6, T`The same works for any number of points, so the VC-dimension is infinite with a single parameter. Definable activations rule this out: their classes have finite VC-dimension.`]],
    frame(P, t, S) {
      const xs = [0.5, 0.25, 0.125, 0.0625], lab = Math.min(15, Math.floor(Math.max(0, t - 2) / 0.66)), Sset = [0, 1, 2, 3].filter((i) => (lab >> i) & 1), th = Math.PI * (1 + Sset.reduce((a, i) => a + Math.pow(2, i + 1), 0));
      const X = (x) => 50 + x / 0.56 * 520, Y = (y) => 140 - y * 72; P.line(46, 140, 572, 140, 'rule w1');
      if (t > 2) P.fn((x) => Math.sin(th * x), 0, 0.56, X, Y, 's1 w2', 900);
      xs.forEach((x, i) => { const s = t > 2 ? Math.sign(Math.sin(th * x)) : 0; P.circle(X(x), 140, 13, 'Fpaper'); P.circle(X(x), 140, 13, (s < 0 ? 'Fs2 o30 s2' : 'Fs1 o30 s1') + ' w3'); P.text(X(x), 147, s < 0 ? '−' : s > 0 ? '+' : '', 'ink 19 mid b'); P.text(X(x), 240, 'x' + '₁₂₃₄'[i], 'ink2 15 mid'); P.line(X(x), 222, X(x), 228, 'ink3 w1.5'); });
      if (t > 2) { P.text(300, 278, 'labeling ' + (lab + 1) + ' of 16', 'ink 17 mid b'); P.text(300, 304, 'θ = π × ' + Math.round(th / Math.PI), 'ink2 16 mid'); }
    } });

  CL.add('u27-wild', { title: 'Tame and wild functions under the microscope', dur: 15, poster: 13,
    cues: [[0, T`Left, a definable function: a polynomial. Right, $x\sin(1/x)$, continuous on $[0,1]$ but not definable in any o-minimal structure.`],
      [3, T`Zoom in toward 0. The polynomial soon looks like a straight line: finitely many monotone pieces, as the monotonicity theorem promises.`],
      [8, T`$x\sin(1/x)$ keeps oscillating at every scale: infinitely many zeros near 0. O-minimality forbids exactly this, and with it the wild classes of the last section.`]],
    frame(P, t, S) {
      const z = Math.pow(10, -2.3 * S.u(t, 3, 12)), panel = (f, x0, label, n) => { const X = (x) => x0 + x / z * 250, Y = (y) => 160 - y / z * 110; P.line(x0, 160, x0 + 254, 160, 'rule w1'); P.line(x0, 40, x0, 280, 'rule w1');
        const pts = []; for (let i = 0; i <= n; i++) { const x = z * i / n; pts.push([X(x), Y(Math.max(-1.2 * z, Math.min(1.2 * z, f(x))))]); } P.poly(pts, 's2 w2'); P.text(x0 + 127, 34, label, 'ink2 15 mid'); };
      panel((x) => 0.9 * x - 2.4 * x * x + 1.6 * x * x * x, 30, 'a polynomial', 300); panel((x) => (x > 0 ? x * Math.sin(1 / x) : 0), 316, 'x sin(1/x)', 2400);
      P.text(300, 304, 'window [0, ' + (z < 0.01 ? z.toExponential(1) : z.toFixed(3)) + ']', 'ink 16 mid b');
    } });

  /* ---------- Unit 28 ---------- */
  CL.add('u28-xor', { title: 'A circuit for XOR, and the same circuit made of ReLUs', dur: 15, poster: 14.6,
    cues: [[0, T`A circuit computes $x_1\oplus x_2$ with three gates: OR, NAND, and an AND of the two. Its size is 3 and its depth 2.`],
      [2.4, T`Feed it the four inputs in turn; the gates light up with their values.`],
      [9.6, T`On 0/1 values each gate is a ReLU unit: $\mathrm{AND}(a,b)=\mathrm{ReLU}(a+b-1)$, $\mathrm{OR}(a,b)=1-\mathrm{ReLU}(1-a-b)$, $\mathrm{NAND}=1-\mathrm{AND}$. The circuit becomes a network of the same size and depth.`]],
    frame(P, t, S) {
      const ins = [[0, 0], [0, 1], [1, 0], [1, 1]], k = t < 2.4 ? -1 : Math.min(3, Math.floor((t - 2.4) / 1.8)), x = k >= 0 ? ins[k] : null;
      const OR = x ? Math.max(x[0], x[1]) : null, NAND = x ? 1 - x[0] * x[1] : null, OUT = x ? OR * NAND : null, relu = t > 9.6;
      const gate = (cx, cy, name, val, form) => { P.rect(cx - 76, cy - 26, 152, 52, (val === 1 ? 'Fsoft acc w2.5' : 'Fpaper ink3 w2'), 12); P.text(cx, cy + (relu ? -4 : 6), name, 'ink 17 mid b'); if (relu) P.text(cx, cy + 16, form, 'ink2 13 mid'); if (val != null) P.text(cx, cy + 48, 'outputs ' + val, 'acc 15 mid b'); };
      P.circle(70, 110, 24, 'Fpaper ink3 w2'); P.circle(70, 220, 24, 'Fpaper ink3 w2'); P.text(70, 116, x ? String(x[0]) : 'x₁', 'ink 18 mid b'); P.text(70, 226, x ? String(x[1]) : 'x₂', 'ink 18 mid b');
      [110, 220].forEach((y1) => { P.arrow(94, y1, 196, 84, 'ink3 w1.5', 8); P.arrow(94, y1, 196, 226, 'ink3 w1.5', 8); });
      gate(272, 78, 'OR', OR, '1 − ReLU(1 − a − b)'); gate(272, 222, 'NAND', NAND, '1 − ReLU(a + b − 1)'); P.arrow(348, 84, 424, 140, 'ink3 w1.5', 8); P.arrow(348, 216, 424, 164, 'ink3 w1.5', 8);
      gate(500, 152, 'AND', OUT, 'ReLU(a + b − 1)'); if (x) P.text(500, 300, 'x₁ XOR x₂ = ' + OUT, 'ink 18 mid b');
    } });

  /* ---------- Unit 29 ---------- */
  CL.add('u29-knots', { title: 'Free knots tame a singularity', dur: 14, poster: 13.6,
    cues: [[0, T`Interpolate $\sqrt x$ on $[0,1]$, which is steep at 0, by piecewise linear functions with $n$ pieces.`],
      [2.6, T`Uniform knots (left): the first piece misses badly, and doubling $n$ only divides the error by $\sqrt2$, the rate $n^{-1/2}$.`],
      [7, T`Knots at $(i/n)^4$ crowd near the singularity (right): doubling $n$ divides the error by 4, the rate $n^{-2}$ of a smooth function. Where the knots go matters as much as how many there are.`]],
    frame(P, t, S) {
      const k = Math.min(3, Math.floor(Math.max(0, t - 1.4) / 2.6)), n = 4 * Math.pow(2, k), f = Math.sqrt;
      const err = (kn) => { let e = 0; for (let j = 0; j < kn.length - 1; j++) for (let s = 0; s <= 40; s++) { const x = kn[j] + (kn[j + 1] - kn[j]) * s / 40, g = f(kn[j]) + (f(kn[j + 1]) - f(kn[j])) * s / 40; e = Math.max(e, Math.abs(g - f(x))); } return e; };
      const panel = (kn, x0, label, prev) => { const X = (x) => x0 + x * 250, Y = (y) => 250 - y * 190; P.line(x0 - 4, 250, x0 + 254, 250, 'rule w1'); P.fn(f, 0, 1, X, Y, 'ink3 w2 dash', 300);
        P.poly(kn.map((x) => [X(x), Y(f(x))]), 's2 w2.5'); kn.forEach((x) => P.circle(X(x), Y(f(x)), 3.5, 'Fs2')); P.text(x0 + 125, 34, label, 'ink2 15 mid');
        const e = err(kn); P.text(x0 + 125, 282, 'error ' + String(Number(e.toPrecision(2))), 'ink 16 mid b'); if (prev) P.text(x0 + 125, 306, 'divided by ' + (prev / e).toFixed(1), 'acc 15 mid b'); };
      const uni = (m) => Array.from({ length: m + 1 }, (_, i) => i / m), gr = (m) => Array.from({ length: m + 1 }, (_, i) => Math.pow(i / m, 4));
      panel(uni(n), 32, 'uniform knots, n = ' + n, k ? err(uni(n / 2)) : null); panel(gr(n), 318, 'knots (i/n)⁴, n = ' + n, k ? err(gr(n / 2)) : null);
    } });
})();
