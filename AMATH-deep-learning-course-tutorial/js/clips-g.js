/* Clips for the Generations page: one per lineage, named gen-<lineage>. See js/clips.js. */
(() => {
  'use strict';
  const CL = window.CL, T = String.raw, TAU = 2 * Math.PI;

  /* ---------- classifiers: four kinds of boundary on the same data ---------- */
  CL.add('gen-classifiers', { title: 'Four generations of boundaries on the same data', dur: 16, poster: 15.5,
    cues: [[0, T`Two classes: dots inside a disk and squares around it. No straight line separates them.`],
      [2.4, T`Linear rules (Fisher, logistic regression, the perceptron) can only cut the plane in two: about half of the points land on the wrong side.`],
      [5.6, T`A kernel SVM draws a line in a space of features, here distances, which becomes a circle: every point is right, with the widest margin.`],
      [8.8, T`A decision tree cuts the plane into boxes along the axes; forests and boosting average many such cuts.`],
      [12, T`A neural network learns its own features, and its boundary bends to fit the data.`]],
    init(S) { const r = S.rng(11), pts = [];
      for (let i = 0; i < 70; i++) { const inner = i < 30, rad = inner ? 0.45 * Math.sqrt(r()) : 0.66 + 0.3 * r(), a = TAU * r(); pts.push([rad * Math.cos(a), rad * Math.sin(a), inner ? 1 : 0]); }
      return { pts }; },
    frame(P, t, S, st) {
      const cx = 160, cy = 164, sc = 128, X = (x) => cx + x * sc, Y = (y) => cy - y * sc, T0 = [2.4, 5.6, 8.8, 12, 99];
      const stage = t < 2.4 ? -1 : t < 5.6 ? 0 : t < 8.8 ? 1 : t < 12 ? 2 : 3, a = (s) => S.fade(t, T0[s], T0[s] + 0.8, T0[s + 1], T0[s + 1] + 0.6);
      P.rect(X(-1), Y(1), 2 * sc, 2 * sc, 'Fpaper rule w1', 10);
      /* the line 0.9x + 0.3y = 0.05, clipped to the square, and the half-plane on its right */
      const L = (x, y) => 0.9 * x + 0.3 * y - 0.05, sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]], half = [], seg = [];
      sq.forEach((p, i) => { const q = sq[(i + 1) % 4], lp = L(p[0], p[1]), lq = L(q[0], q[1]); if (lp > 0) half.push(p); if ((lp > 0) !== (lq > 0)) { const u = lp / (lp - lq), m = [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]; half.push(m); seg.push(m); } });
      const inside = [(x, y) => L(x, y) > 0, (x, y) => x * x + y * y < 0.3, (x, y) => Math.abs(x) < 0.55 && Math.abs(y) < 0.55 && !(Math.abs(x) > 0.38 && Math.abs(y) > 0.38), (x, y) => Math.pow(Math.abs(x), 2.6) + Math.pow(Math.abs(y), 2.6) < 0.2];
      const regions = [() => { P.shape(half.map(([x, y]) => [X(x), Y(y)]), 'Fs1 o16'); if (seg.length === 2) P.line(X(seg[0][0]), Y(seg[0][1]), X(seg[1][0]), Y(seg[1][1]), 's1 w2.5'); },
        () => P.circle(cx, cy, Math.sqrt(0.3) * sc, 'Fs1 o16 s1 w2.5'),
        () => P.path('M' + [[-0.55, -0.38], [-0.38, -0.38], [-0.38, -0.55], [0.38, -0.55], [0.38, -0.38], [0.55, -0.38], [0.55, 0.38], [0.38, 0.38], [0.38, 0.55], [-0.38, 0.55], [-0.38, 0.38], [-0.55, 0.38]].map(([x, y]) => X(x) + ' ' + Y(y)).join('L') + 'Z', 'Fs1 o16 s1 w2.5'),
        () => { const q = []; for (let i = 0; i <= 96; i++) { const th = TAU * i / 96, c = Math.cos(th), sn = Math.sin(th), r = Math.pow(0.2 / (Math.pow(Math.abs(c), 2.6) + Math.pow(Math.abs(sn), 2.6)), 1 / 2.6); q.push([X(r * c), Y(r * sn)]); } P.shape(q, 'Fs1 o16 s1 w2.5'); }];
      for (let s0 = 0; s0 < 4; s0++) { const o = a(s0); if (o > 0) P.g({ opacity: o }, regions[s0]); }
      st.pts.forEach(([x, y, c]) => { const ok = stage < 0 || inside[stage](x, y) === (c === 1);
        if (c) P.circle(X(x), Y(y), 5.5, 'Fs1'); else P.rect(X(x) - 5, Y(y) - 5, 10, 10, 'Fs2', 1.5); if (!ok) P.circle(X(x), Y(y), 10, 'ink w1.5'); });
      const names = [['linear rule', '1936–1958'], ['kernel SVM', '1992–1995'], ['decision tree', '1984'], ['neural network', '1986–']], acc = stage < 0 ? null : st.pts.filter(([x, y, c]) => inside[stage](x, y) === (c === 1)).length / st.pts.length;
      names.forEach(([n, yr], i) => { const on = i === stage, y = 74 + i * 50; P.rect(352, y - 26, 222, 40, on ? 'Fsoft acc w2' : 'Fpaper rule w1', 9); P.text(366, y, n, (on ? 'ink' : 'ink3') + ' 17 b'); P.text(560, y, yr, (on ? 'ink2' : 'ink3') + ' 14 end'); });
      if (acc != null) P.text(463, 292, 'correct: ' + Math.round(acc * 100) + '%', 'ink 20 mid b');
    } });

  /* ---------- optimizers: one valley, three optimizers ---------- */
  CL.add('gen-optimizers', { title: 'One narrow valley, three optimizers', dur: 15, poster: 15,
    cues: [[0, T`A narrow valley, $f(x,y)=\tfrac12(x^2+12y^2)$: steep across, flat along. The minimum is at the cross.`],
      [2, T`Gradient descent (blue) steps straight downhill: it zigzags across the valley and crawls along it.`],
      [6.5, T`Momentum (orange) adds up past steps: the zigzags cancel and the steps along the valley build up speed.`],
      [10.5, T`Adam (green) divides each coordinate by its typical gradient size, so both directions move at the same pace.`]],
    init() { const f = (p) => [p[0], 12 * p[1]], start = [-3.2, 1.0], N = 40, run = (step) => { const out = [start.slice()]; let p = start.slice(), s = {}; for (let k = 0; k < N; k++) { p = step(p, f(p), s, k); out.push(p.slice()); } return out; };
      const gd = run((p, g) => [p[0] - 0.155 * g[0], p[1] - 0.155 * g[1]]);
      const mom = run((p, g, s) => { s.v = s.v || [0, 0]; s.v = [0.72 * s.v[0] + g[0], 0.72 * s.v[1] + g[1]]; return [p[0] - 0.045 * s.v[0], p[1] - 0.045 * s.v[1]]; });
      const adam = run((p, g, s, k) => { s.m = s.m || [0, 0]; s.v = s.v || [0, 0]; s.m = s.m.map((m, i) => 0.8 * m + 0.2 * g[i]); s.v = s.v.map((v, i) => 0.99 * v + 0.01 * g[i] * g[i]);
        const mh = s.m.map((m) => m / (1 - Math.pow(0.8, k + 1))), vh = s.v.map((v) => v / (1 - Math.pow(0.99, k + 1))); return p.map((x, i) => x - 0.22 * mh[i] / (Math.sqrt(vh[i]) + 1e-8)); });
      const reach = (tr) => { const i = tr.findIndex((p) => 0.5 * (p[0] * p[0] + 12 * p[1] * p[1]) < 0.02); return i < 0 ? '>40' : String(i); };
      return { gd, mom, adam, rg: reach(gd), rm: reach(mom), ra: reach(adam), N }; },
    frame(P, t, S, st) {
      const X = (x) => 300 + x * 78, Y = (y) => 148 - y * 100;
      [0.15, 0.6, 1.5, 3, 5.2].forEach((c) => { const q = []; for (let i = 0; i <= 80; i++) { const a = TAU * i / 80; q.push([X(Math.sqrt(2 * c) * Math.cos(a)), Y(Math.sqrt(2 * c / 12) * Math.sin(a))]); } P.poly(q, 'rule w1.2'); });
      P.line(X(0) - 8, Y(0), X(0) + 8, Y(0), 'ink w2.5'); P.line(X(0), Y(0) - 8, X(0), Y(0) + 8, 'ink w2.5');
      const k = (t0) => S.clamp((t - t0) * 9, 0, st.N), path = (tr, t0, col) => { const kk = k(t0); if (kk <= 0) return; const n = Math.floor(kk), q = tr.slice(0, n + 1); if (n < st.N) q.push(S.mixp(tr[n], tr[n + 1], kk - n));
        P.poly(q.map((p) => [X(p[0]), Y(p[1])]), col + ' w2.5'); const e = q[q.length - 1]; P.circle(X(e[0]), Y(e[1]), 6, 'F' + col); };
      P.circle(X(-3.2), Y(1.0), 6, 'Fink'); path(st.gd, 2.2, 's1'); path(st.mom, 6.6, 's2'); path(st.adam, 10.2, 's3');
      const rows = [['gradient descent', 's1', st.rg, 2.2], ['momentum', 's2', st.rm, 6.6], ['Adam', 's3', st.ra, 10.2]];
      P.text(16, 290, 'steps to f < 0.02:', 'ink2 15');
      rows.forEach(([n, c, r, t0], i) => { if (t < t0) return; const x = [150, 330, 470][i]; P.line(x, 285, x + 20, 285, c + ' w4'); P.text(x + 26, 290, n + (k(t0) >= st.N - 0.01 ? '  ' + r : ''), 'ink 15' + (k(t0) >= st.N - 0.01 ? ' b' : '')); });
      P.text(584, 26, 'f(x, y) = ½ (x² + 12 y²)', 'ink2 15 end');
    } });

  /* ---------- network architectures: how each mixes information ---------- */
  CL.add('gen-networks', { title: 'How each architecture mixes information', dur: 17, poster: 12.5,
    cues: [[0, T`A fully connected layer joins every input to every output, each pair with its own weight: no assumption about the data.`],
      [3.4, T`A convolution joins each output to a small window, with the same weights everywhere. Stacking layers widens the window: locality and translation.`],
      [6.8, T`A recurrent network reads the inputs in order and carries a state forward: order, with one set of weights reused at every step.`],
      [10.2, T`Attention joins every input to every output, but the weights depend on the inputs themselves: mixing chosen by the data.`],
      [13.6, T`A graph network mixes each node with its neighbors in a graph: relations, and no fixed order.`]],
    init(S) { const r = S.rng(5), w = Array.from({ length: 7 }, () => 0.3 + r()); return { w }; },
    frame(P, t, S, st) {
      const xs = (i) => 90 + i * 70, yin = 262, yout = 66, mid = 164, panel = Math.min(4, Math.floor(t / 3.4)), o = S.fade(t % 3.4, 0, 0.5, 3.0, 3.4);
      const names = ['fully connected', 'convolution', 'recurrent', 'attention', 'graph'];
      names.forEach((n, i) => P.text(60 + i * 120, 312, n, (i === panel ? 'acc' : 'ink3') + ' 14 mid' + (i === panel ? ' b' : '')));
      const tok = (x, y, col) => P.circle(x, y, 15, (col || 'Fpaper') + ' ink3 w2');
      P.g({ opacity: panel === 4 ? Math.min(1, S.u(t, 13.6, 14.1)) : o }, () => {
        if (panel === 0) { for (let i = 0; i < 7; i++) for (let j = 2; j < 5; j++) P.line(xs(i), yin - 15, xs(j), yout + 15, 'acc w' + (st.w[(i + j) % 7] * 2.2).toFixed(1) + ' o60'); for (let i = 0; i < 7; i++) tok(xs(i), yin); for (let j = 2; j < 5; j++) tok(xs(j), yout, 'Fsoft'); }
        if (panel === 1) { const grow = S.u(t, 4.8, 6); for (let i = 2; i <= 4; i++) P.line(xs(i), yin - 15, xs(3), mid + 15, 'acc w2.5');
          if (grow > 0) for (let j = 2; j <= 4; j++) { P.g({ opacity: grow }, () => { P.line(xs(j), mid - 15, xs(3), yout + 15, 'acc w2.5'); for (let i = j - 1; i <= j + 1; i++) if (j !== 3) P.line(xs(i), yin - 15, xs(j), mid + 15, 'acc w1.5 o50'); }); }
          for (let i = 0; i < 7; i++) tok(xs(i), yin, i >= 3 - (grow > 0 ? 2 : 1) && i <= 3 + (grow > 0 ? 2 : 1) ? 'Fsoft' : null); for (let j = 2; j <= 4; j++) tok(xs(j), mid); tok(xs(3), yout, 'Fsoft'); P.text(560, mid + 6, grow > 0 ? 'window 5' : 'window 3', 'ink 16 end b'); }
        if (panel === 2) { const k = S.clamp((t - 7.2) * 2.4, 0, 7); for (let i = 0; i < 7; i++) { P.line(xs(i), yin - 15, xs(i), mid + 15, 'ink3 w2'); if (i < 6) P.arrow(xs(i) + 15, mid, xs(i + 1) - 16, mid, i < k - 1 ? 'acc w3' : 'ink3 w1.5', 9); }
          for (let i = 0; i < 7; i++) { tok(xs(i), yin); tok(xs(i), mid, i < k ? 'Fsoft' : null); } P.arrow(xs(6), mid - 15, xs(6), yout + 16, 'acc w2.5', 9); tok(xs(6), yout, 'Fsoft'); P.text(xs(0) - 20, mid + 6, 'h', 'ink2 16 end'); }
        if (panel === 3) { const ph = (t - 10.2) * 1.6, q = 3; for (let i = 0; i < 7; i++) { const sc = Math.exp(1.6 * Math.cos(ph + i * 0.9)), z = [0, 1, 2, 3, 4, 5, 6].reduce((a, j) => a + Math.exp(1.6 * Math.cos(ph + j * 0.9)), 0), a = sc / z;
            P.line(xs(i), yin - 15, xs(q), yout + 15, 'acc w' + (1 + 14 * a).toFixed(1) + ' o' + Math.round(30 + 70 * a)); P.label((xs(i) + xs(q)) / 2 + (i - q) * 6, (yin + yout) / 2 + 30, a.toFixed(2), 'ink2 13 mid'); }
          for (let i = 0; i < 7; i++) tok(xs(i), yin); tok(xs(q), yout, 'Fsoft'); }
        if (panel === 4) { const pos = [[130, 100], [230, 70], [300, 160], [200, 210], [100, 240], [400, 110], [480, 220], [380, 260]], E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [5, 6], [6, 7], [7, 2], [3, 7]], c = 2, hop = S.u(t, 15, 15.8);
          E.forEach(([a, b]) => { const near = a === c || b === c; P.line(pos[a][0], pos[a][1], pos[b][0], pos[b][1], near ? 'acc w3.5' : 'ink3 w2'); });
          pos.forEach(([x, y], i) => { const nb = E.some(([a, b]) => (a === c && b === i) || (b === c && a === i)); tok(x, y, i === c ? 'Facc' : nb ? 'Fsoft' : null); });
          if (hop > 0) P.text(560, 60, '2 layers: 2 hops', 'ink 16 end b o' + Math.round(hop * 100)); }
      });
    } });

  /* ---------- generative models: from noise to data ---------- */
  CL.add('gen-generative', { title: 'From noise to data: diffusion and flow matching', dur: 16, poster: 15.5,
    cues: [[0, T`Points drawn from noise, on the left and on the right. The data lie in three clusters (dashed rings).`],
      [2.4, T`Diffusion (left) runs the noising backward: many small steps along the score, each with a little fresh noise.`],
      [9, T`Flow matching (right) learns a velocity field that carries noise to data along a deterministic path; here 8 steps already put most points on the data.`],
      [13.2, T`Fewer and straighter steps are what the newest generation sells: latent diffusion, consistency models and rectified flows all cut the cost of sampling.`]],
    init(S) { const mu = [[0, 1.6], [-1.4, -0.8], [1.4, -0.8]], s2 = 0.06, r = S.rng(3), N = 110, z = Array.from({ length: N }, () => [S.gauss(r), S.gauss(r)]);
      /* diffusion: variance-preserving process with beta linear on [0.1, 16]; reverse SDE with the exact score of the noised mixture */
      const B = (u) => 0.1 + u * 15.9, ab = (u) => Math.exp(-(0.1 * u + 0.5 * 15.9 * u * u));
      const score = (x, u) => { const a = Math.sqrt(ab(u)), v = a * a * s2 + (1 - a * a); let ws = mu.map((m) => Math.exp(-((x[0] - a * m[0]) ** 2 + (x[1] - a * m[1]) ** 2) / (2 * v))), Z = ws.reduce((p, q) => p + q, 0) || 1e-300; ws = ws.map((w) => w / Z);
        return [ws.reduce((p, w, k) => p + w * (a * mu[k][0] - x[0]) / v, 0), ws.reduce((p, w, k) => p + w * (a * mu[k][1] - x[1]) / v, 0)]; };
      const K = 60, dif = [z.map((p) => p.slice())]; let cur = z.map((p) => p.slice());
      for (let k = 0; k < K; k++) { const u = 1 - k / K, du = 1 / K, b = B(u); cur = cur.map((x) => { const g = score(x, u), n0 = S.gauss(r), n1 = S.gauss(r);
          return [x[0] + (0.5 * b * x[0] + b * g[0]) * du + Math.sqrt(b * du) * n0, x[1] + (0.5 * b * x[1] + b * g[1]) * du + Math.sqrt(b * du) * n1]; }); dif.push(cur); }
      /* flow matching: x_t = t x1 + (1 - t) z with z standard normal; exact marginal velocity for the mixture; 8 Euler steps */
      const vel = (x, tt) => { const comp = mu.map((m) => { const sv = tt * tt * s2 + (1 - tt) * (1 - tt), d0 = x[0] - tt * m[0], d1 = x[1] - tt * m[1]; return { m, sv, d0, d1, w: Math.exp(-(d0 * d0 + d1 * d1) / (2 * sv)) / sv }; });
        const Z = comp.reduce((p, c) => p + c.w, 0) || 1e-300; return comp.reduce((acc, c) => { const k = (tt * s2 - (1 - tt)) / c.sv, w = c.w / Z; return [acc[0] + w * (c.m[0] + k * c.d0), acc[1] + w * (c.m[1] + k * c.d1)]; }, [0, 0]); };
      const fm = [z.map((p) => p.slice())]; cur = z.map((p) => p.slice()); for (let k = 0; k < 8; k++) { const tt = k / 8; cur = cur.map((x) => { const v = vel(x, tt); return [x[0] + v[0] / 8, x[1] + v[1] / 8]; }); fm.push(cur); }
      return { mu, dif, fm, K }; },
    frame(P, t, S, st) {
      const L = (p) => [150 + p[0] * 52, 168 - p[1] * 52], R = (p) => [450 + p[0] * 52, 168 - p[1] * 52];
      [L, R].forEach((M, side) => { st.mu.forEach((m) => { const [x, y] = M(m); P.circle(x, y, 22, 'ink3 w1.5 dash'); }); P.text(side ? 450 : 150, 26, side ? 'flow matching, 8 steps' : 'diffusion, 60 steps', 'ink2 16 mid'); });
      const kd = S.clamp((t - 2.6) / 6.2, 0, 1) * st.K, kf = S.clamp((t - 9.2) / 3.6, 0, 1) * 8;
      const at = (traj, k) => { const n = Math.min(traj.length - 2, Math.floor(k)), u = Math.min(1, k - n); return traj[n].map((p, i) => S.mixp(p, traj[n + 1][i], u)); };
      const D = at(st.dif, kd), F = at(st.fm, kf);
      if (t > 9.2) for (let i = 0; i < D.length; i += 4) { const q = []; for (let k = 0; k <= Math.floor(kf); k++) q.push(R(st.fm[k][i])); q.push(R(F[i])); P.poly(q, 's2 w1 o35'); }
      D.forEach((p) => { const [x, y] = L(p); if (x > 10 && x < 290 && y > 34 && y < 290) P.circle(x, y, 3.4, 'Fs1 o85'); });
      F.forEach((p) => { const [x, y] = R(p); if (x > 310 && x < 590 && y > 34 && y < 290) P.circle(x, y, 3.4, 'Fs2 o85'); });
      P.text(150, 312, 'step ' + Math.round(kd) + ' of 60', 'ink 15 mid b'); P.text(450, 312, 'step ' + Math.round(kf) + ' of 8', 'ink 15 mid b');
    } });

  /* ---------- training ingredients: the signal through depth ---------- */
  CL.add('gen-ingredients', { title: 'Keeping the signal alive through 30 layers', dur: 15, poster: 14.8,
    cues: [[0, T`Push an input through 30 ReLU layers and track the size (variance) of the signal, on a logarithmic scale.`],
      [2, T`With weights of variance $1/n$, each ReLU layer halves the signal: after 30 layers it has shrunk a billion times.`],
      [5.4, T`With variance $3/n$ it grows by half at every layer and explodes. Gradients do the same on the way back.`],
      [8.8, T`He initialization, variance $2/n$, makes the factor exactly 1, so the signal keeps its size at any depth.`],
      [12, T`Normalization layers reset the scale at every layer during training, so good behavior no longer hangs on the exact initialization.`]],
    frame(P, t, S) {
      const X = (l) => 66 + l * 13, Y = (lg) => 168 - lg * 19;
      P.line(60, 168, 470, 168, 'rule w1'); P.arrow(60, 300, 470, 300, 'ink3 w1.5', 8); P.arrow(60, 300, 60, 30, 'ink3 w1.5', 8);
      P.text(462, 318, 'layer', 'ink2 15 end'); P.text(68, 40, 'signal size (log)', 'ink2 15'); [-6, -3, 0, 3, 6].forEach((v) => { P.line(56, Y(v), 64, Y(v), 'ink3 w1.5'); P.text(52, Y(v) + 5, v === 0 ? '1' : '10' + (v > 0 ? '' : '⁻') + '⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(v)], 'ink3 13 end'); });
      const curve = (fac, t0, col, lbl, noise) => { const L = S.clamp((t - t0) * 12, 0, 30); if (L <= 0) return; const q = []; for (let l = 0; l <= L; l++) q.push([X(l), Y(Math.max(-6.2, Math.min(6.8, l * Math.log10(fac) + (noise ? 0.06 * Math.sin(l * 1.7) : 0))))]);
        P.poly(q, col); if (L >= 30) P.label(X(30) + 8, q[q.length - 1][1] + 5, lbl, col.split(' ')[0] + ' 15 b'); };
      curve(0.5, 2.2, 's1 w3', 'variance 1/n', true); curve(1.5, 5.6, 's2 w3', 'variance 3/n', true); curve(1, 9, 's3 w3.5', '2/n (He)', true);
      if (t > 12.2) { const L = S.clamp((t - 12.2) * 12, 0, 30), q = []; for (let l = 0; l <= L; l++) q.push([X(l), Y(0.18 * Math.sin(l * 0.9))]); P.poly(q, 'acc w2.5 dash'); if (L >= 30) P.label(X(30) + 8, Y(0) + 26, 'normalized', 'acc 15 b'); }
    } });

  /* ---------- generalization: double descent ---------- */
  CL.add('gen-generalization', { title: 'Test error as the model grows: double descent', dur: 15, poster: 14.8,
    cues: [[0, T`Fit models of growing size to the same noisy data. The horizontal axis is the number of parameters per training example.`],
      [2, T`Classical regime: the test error first falls, then rises as the model starts fitting noise. This U is what capacity bounds predict.`],
      [6.6, T`At the interpolation threshold the model has just enough parameters to fit every example exactly, noise included, and the test error peaks.`],
      [9.8, T`Past it, the test error falls again, often below the classical best: among the many exact fits, training picks a smooth one.`]],
    frame(P, t, S) {
      const X = (lx) => 70 + (lx + 1.3) / 2.6 * 470, Y = (e) => 270 - e * 330;
      const test = (x) => { const b = 0.1 + 0.22 * Math.exp(-2.2 * x), v = x < 1 ? 0.035 * x / (1 - x + 0.035) : 0.04 / (x - 1 + 0.04); return Math.min(0.62, b + Math.min(0.42, v * (x < 1 ? 0.55 : 0.7))); };
      const train = (x) => Math.max(0, 0.32 * (1 - x) * (1 - x) * (x < 1 ? 1 : 0));
      P.arrow(64, 270, 560, 270, 'ink3 w1.5', 8); P.arrow(70, 276, 70, 34, 'ink3 w1.5', 8); P.text(560, 316, 'parameters per example (log)', 'ink2 15 end'); P.text(78, 44, 'error', 'ink2 15');
      [[0.1, '0.1'], [1, '1'], [10, '10']].forEach(([v, l]) => { P.line(X(Math.log10(v)), 266, X(Math.log10(v)), 274, 'ink3 w1.5'); P.text(X(Math.log10(v)), 292, l, 'ink3 14 mid'); });
      const lxEnd = -1.3 + 2.6 * S.u(t, 2, 13), pts = [], tr = [];
      for (let lx = -1.3; lx <= lxEnd + 1e-9; lx += 0.01) { const x = Math.pow(10, lx); pts.push([X(lx), Y(test(x))]); tr.push([X(lx), Y(train(x))]); }
      if (t > 6.6) { const o = S.u(t, 6.6, 7.4); P.line(X(0), 40, X(0), 270, 'acc w2 dash o' + Math.round(o * 100)); P.label(X(0) + 6, 58, 'interpolation threshold', 'acc 15 b o' + Math.round(o * 100)); }
      P.poly(tr, 's1 w2.5'); P.poly(pts, 's2 w3.5'); if (pts.length) { const e = pts[pts.length - 1]; P.circle(e[0], e[1], 6, 'Fs2'); }
      if (t > 3) { P.line(380, 96, 404, 96, 's2 w3.5'); P.text(410, 101, 'test error', 'ink 15'); P.line(380, 122, 404, 122, 's1 w2.5'); P.text(410, 127, 'training error', 'ink 15'); }
      if (t > 4) P.text(X(-0.75), Y(0.05), 'classical', 'ink3 15 mid'); if (t > 10.5) P.text(X(0.75), Y(0.05), 'modern', 'ink3 15 mid');
    } });

  /* ---------- approximation: pieces and depth ---------- */
  CL.add('gen-approximation', { title: 'Building a function from pieces, then from depth', dur: 16, poster: 15.6,
    cues: [[0, T`Target: the parabola $x^2$ on $[0,1]$ (dashed).`],
      [1.6, T`A shallow ReLU network is a piecewise linear function: each unit adds one kink. With $N$ pieces the error falls like $1/N^2$.`],
      [7.6, T`Depth works differently. Composing the tent map $g$ with itself doubles the number of teeth with every layer: $2^{s-1}$ teeth from $s$ layers.`],
      [11.6, T`Yarotsky's construction $x^2\approx x-\sum_{s\le m}g_s(x)/4^s$ reaches error $4^{-m-1}$ with about $m$ layers: exponentially accurate in depth.`]],
    frame(P, t, S) {
      const X = (x) => 46 + x * 232, Y = (y) => 278 - y * 220, X2 = (x) => 340 + x * 232;
      P.line(40, 278, 284, 278, 'rule w1'); P.fn((x) => x * x, 0, 1, X, Y, 'ink3 w2 dash', 60);
      const N = t < 1.6 ? 0 : Math.min(8, Math.pow(2, Math.floor((t - 1.6) / 1.5))), pl = []; if (N >= 1) { for (let i = 0; i <= N; i++) pl.push([X(i / N), Y((i / N) * (i / N))]); P.poly(pl, 's1 w3'); pl.forEach(([x, y]) => P.circle(x, y, 4, 'Fs1')); P.text(160, 30, N + (N === 1 ? ' piece' : ' pieces') + ', error ' + (1 / (4 * N * N)).toFixed(3), 'ink 16 mid b'); }
      if (t > 7.6) { const s = Math.min(4, 1 + Math.floor((t - 7.6) / 1)), tent = (x) => 2 * Math.min(x, 1 - x), gs = (x, k) => { let v = x; for (let i = 0; i < k; i++) v = tent(v); return v; };
        P.line(334, 278, 578, 278, 'rule w1'); for (let k = 1; k <= s; k++) P.fn((x) => gs(x, k), 0, 1, X2, (y) => 278 - y * 46 - (k - 1) * 56, ['s2', 's3', 'acc', 's1'][k - 1] + ' w2', 260);
        P.text(456, 30, s + (s === 1 ? ' layer: ' : ' layers: ') + Math.pow(2, s - 1) + (s === 1 ? ' tooth' : ' teeth'), 'ink 16 mid b'); }
      if (t > 11.6) { const m = Math.min(4, 1 + Math.floor((t - 11.6) / 1)), tent = (x) => 2 * Math.min(x, 1 - x), f = (x) => { let v = x, out = x; for (let s = 1; s <= m; s++) { v = tent(v); out -= v / Math.pow(4, s); } return out; };
        P.g({ opacity: S.u(t, 11.6, 12.2) }, () => { P.fn(f, 0, 1, X, Y, 's2 w3', 300); P.text(160, 56, 'depth ' + m + ': error ' + Math.pow(4, -m - 1).toExponential(1), 's2 16 mid b'); }); }
    } });

  /* ---------- reinforcement learning: values spread back from the goal ---------- */
  CL.add('gen-rl', { title: 'Values spread back from the goal', dur: 16, poster: 15.6,
    cues: [[0, T`A grid world: reaching the star pays 1, the dark cells are walls, and rewards are discounted by $\gamma=0.9$ per step.`],
      [2, T`Value iteration applies the Bellman update to every cell: $V(s)\leftarrow\max_a\bigl(r+\gamma V(s')\bigr)$. Value spreads one step farther from the goal per sweep.`],
      [10.6, T`After enough sweeps the values settle, and following the arrows (the greedy policy) leads to the star by a shortest path.`],
      [13.4, T`Temporal-difference learning and Q-learning make the same update from sampled moves, without a model; deep RL puts a network in place of the table.`]],
    init() { const n = 5, goal = [0, 4], wall = new Set(['1,1', '2,1', '3,3', '1,3']), V = [Array.from({ length: n }, () => Array(n).fill(0))], mv = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const ok = (r, c) => r >= 0 && c >= 0 && r < n && c < n && !wall.has(r + ',' + c);
      for (let k = 0; k < 10; k++) { const P0 = V[k], N0 = P0.map((row) => row.slice());
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (!ok(r, c)) continue; if (r === goal[0] && c === goal[1]) { N0[r][c] = 1; continue; } let best = 0; mv.forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (ok(rr, cc)) best = Math.max(best, 0.9 * P0[rr][cc]); }); N0[r][c] = best; }
        V.push(N0); } return { n, goal, wall, V, ok, mv }; },
    frame(P, t, S, st) {
      const cs = 50, x0 = 36, y0 = 40, k = Math.min(10, Math.max(0, Math.floor((t - 2) / 0.8) + 1)), V = t < 2 ? st.V[0] : st.V[k];
      for (let r = 0; r < st.n; r++) for (let c = 0; c < st.n; c++) { const x = x0 + c * cs, y = y0 + r * cs;
        if (st.wall.has(r + ',' + c)) { P.rect(x + 2, y + 2, cs - 4, cs - 4, 'Fink2', 6); continue; }
        P.rect(x + 2, y + 2, cs - 4, cs - 4, 'Fpaper rule w1', 6); const v = V[r][c]; if (v > 0) P.rect(x + 2, y + 2, cs - 4, cs - 4, 'Facc o' + Math.round(8 + 34 * v), 6);
        if (r === st.goal[0] && c === st.goal[1]) P.text(x + cs / 2, y + cs / 2 + 9, '★', 'ink 26 mid'); else if (v > 0 && t <= 10.6) P.text(x + cs / 2, y + cs / 2 + 5, v.toFixed(2), 'ink 13 mid b'); }
      if (t > 10.6) { const o = S.u(t, 10.6, 11.4); P.g({ opacity: o }, () => { for (let r = 0; r < st.n; r++) for (let c = 0; c < st.n; c++) { if (!st.ok(r, c) || (r === st.goal[0] && c === st.goal[1])) continue; let best = -1, bd = null;
          st.mv.forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (st.ok(rr, cc) && st.V[10][rr][cc] > best) { best = st.V[10][rr][cc]; bd = [dr, dc]; } }); if (!bd) continue;
          const cx = x0 + c * cs + cs / 2, cy = y0 + r * cs + cs / 2; P.arrow(cx - bd[1] * 12, cy - bd[0] * 12, cx + bd[1] * 13, cy + bd[0] * 13, 'ink w2.5', 9); } }); }
      P.text(430, 70, t < 2 ? 'before any sweep' : 'sweep ' + k, 'ink 20 mid b'); P.text(430, 112, 'V(s) ← max over moves of', 'ink2 16 mid'); P.text(430, 136, 'r + 0.9 · V(next cell)', 'ink2 16 mid');
      if (t > 13.4) { P.text(430, 214, 'TD and Q-learning: the same update,', 'ink2 15 mid'); P.text(430, 236, 'from sampled moves', 'ink2 15 mid'); }
    } });
})();
