/* Clips for Part IX, the network families (units 30 to 34). Each clip is drawn in a 600 by 320 frame; see js/clips.js. */
(() => {
  'use strict';
  const CL = window.CL, T = String.raw, TAU = 2 * Math.PI;
  const r2 = (v) => Math.round(v * 100) / 100;

  /* ---------- Unit 30 ---------- */
  CL.add('conv-fourier', { title: 'A filter scales each frequency', dur: 15, poster: 14.5,
    cues: [[0, T`A signal is a sum of waves: a slow one, a medium one and a fast one.`],
      [3.3, T`A blur filter keeps slow waves and damps fast ones. Its frequency response $\hat w_k$ is one number per frequency.`],
      [7, T`Convolution multiplies each wave by its $\hat w_k$, and the waves do not mix: $\widehat{w*x}_k=\hat w_k\,\hat x_k$.`],
      [11, T`Adding the waves back gives the output: the smooth part of the signal. Two filters in a row multiply their responses.`]],
    frame(P, t, S) {
      const ks = [1, 3, 7], amp = [1, 0.75, 0.6], resp = [1, 0.5, 0.08], rows = [66, 128, 190], X0 = 40, X1 = 220, R0 = 360, R1 = 560;
      P.text(130, 26, 'waves in', 'ink2 17 mid'); P.text(282, 26, 'response ŵₖ', 'ink2 17 mid'); P.text(460, 26, 'waves out', 'ink2 17 mid');
      ks.forEach((k, i) => { const y = rows[i], a = S.fade(t, 0.3 + i * 0.8, 1.1 + i * 0.8);
        if (a > 0) P.g({ opacity: a }, () => { P.line(X0, y, X1, y, 'rule w1'); P.fn((x) => amp[i] * Math.sin(TAU * k * x), 0, 1, (x) => X0 + x * (X1 - X0), (v) => y - v * 22, 's1 w2.5', 180); P.text(X0 - 8, y + 6, 'k=' + k, 'ink3 15 end'); });
        const g = S.e(S.u(t, 3.4 + i * 0.5, 4.4 + i * 0.5)), bh = 44 * resp[i] * g;
        P.rect(262, y - 22, 30, 44, 'Fwash', 4); if (bh > 0.5) P.rect(262, y + 22 - bh, 30, bh, 'Facc', 4); if (g > 0.95) P.text(300, y + 6, resp[i].toFixed(2), 'ink 16');
        const m = S.e(S.u(t, 7 + i * 0.8, 8.4 + i * 0.8));
        if (m > 0) P.g({ opacity: Math.min(1, m * 3) }, () => { const sc = S.lerp(1, resp[i], m); P.line(R0, y, R1, y, 'rule w1'); P.fn((x) => amp[i] * sc * Math.sin(TAU * k * x), 0, 1, (x) => R0 + x * (R1 - R0), (v) => y - v * 22, 's2 w2.5', 180); }); });
      const b = S.fade(t, 11, 12);
      if (b > 0) { const yb = 262, f = (x, o) => ks.reduce((acc, k, i) => acc + amp[i] * (o ? resp[i] : 1) * Math.sin(TAU * k * x), 0);
        P.g({ opacity: b }, () => { P.line(X0, yb, R1, yb, 'rule w1'); P.fn((x) => f(x, false), 0, 1, (x) => X0 + x * (R1 - X0), (v) => yb - v * 14, 's1 w1.5 dash', 320);
          P.fn((x) => f(x, true), 0, 1, (x) => X0 + x * (R1 - X0), (v) => yb - v * 14, 's2 w3', 320); P.text(300, 310, 'sum of the waves in (dashed) and out', 'ink2 16 mid'); }); }
    } });

  CL.add('conv-groups', { title: 'Rotate the input, and the output rotates', dur: 13, poster: 12.5,
    cues: [[0, T`A signal on a ring of 8 positions: the group of rotations by multiples of $45^\circ$ acts on it.`],
      [2.6, T`A group convolution $L f=f\star\psi$ mixes each position with its neighbors, the same way at every position.`],
      [5.8, T`Rotate the input by one step.`],
      [8.2, T`The output rotates by the same step: $L(\lambda_gf)=\lambda_g(Lf)$. That is equivariance, and every linear equivariant map is of this form.`]],
    init() { const f = [1, 0.85, 0.25, 0, 0, 0.1, 0.3, 0.6], psi = [0.5, 0.25, 0, 0, 0, 0, 0, 0.25];
      const out = f.map((_, j) => f.reduce((acc, fh, hh) => acc + fh * psi[(j - hh + 8) % 8], 0)); const mx = Math.max(...out); return { f, out: out.map((v) => v / mx) }; },
    frame(P, t, S, st) {
      const ring = (cx, cy, vals, rot, appear, label, mark) => { P.circle(cx, cy, 86, 'rule w1 dash');
        vals.forEach((v, j) => { const a = appear(j); if (a <= 0) return; const th = -Math.PI / 2 + (j * 45 + rot) * Math.PI / 180, x = cx + 86 * Math.cos(th), y = cy + 86 * Math.sin(th);
          P.g({ opacity: a }, () => { P.circle(x, y, 21, 'Fpaper ink3 w1.5'); P.circle(x, y, 21, 'Facc o' + Math.round(v * 100)); if (j === mark) P.circle(x, y, 27, 'ink w2'); }); });
        P.text(cx, cy + 6, label, 'ink2 17 mid'); };
      const rotIn = 45 * S.e(S.u(t, 6, 8)), rotOut = 45 * S.e(S.u(t, 8.4, 10.2));
      ring(150, 168, st.f, rotIn, (j) => S.u(t, 0.2 + j * 0.22, 0.6 + j * 0.22), 'input f', 0);
      const outOn = (j) => S.u(t, 3 + j * 0.25, 3.6 + j * 0.25);
      ring(450, 168, st.out, rotOut, outOn, 'output Lf', st.out.indexOf(Math.max(...st.out)));
      const a = S.fade(t, 2.6, 3.2); if (a > 0) P.g({ opacity: a }, () => { P.arrow(262, 168, 338, 168, 'acc w3', 12); P.text(300, 150, 'L = ⋆ψ', 'ink 17 mid'); });
      const e = S.fade(t, 10.6, 11.4); if (e > 0) P.g({ opacity: e }, () => P.text(300, 304, 'L(rotated f) = rotated (Lf)', 'ink 18 mid b'));
      if (t > 5.8 && t < 10.4) { P.text(150, 40, '↻ rotate the input', 'ink2 16 mid'); if (t > 8.2) P.text(450, 40, '↻ the output follows', 'ink2 16 mid'); }
    } });

  /* ---------- Unit 31 ---------- */
  CL.add('rnn-gates', { title: 'Gradients through time, with and without a gate', dur: 14, poster: 11,
    cues: [[0, T`Two recurrent networks unrolled over ten steps. The loss is read at the last step.`],
      [2, T`Backpropagation sends the gradient back one step at a time. In a plain network each step multiplies it by about $\gamma\|W\|$, here $0.62$.`],
      [8.2, T`After nine steps the plain network's gradient is $0.62^9\approx0.01$ of its size: early inputs barely train. Through a gate near 0, each step multiplies by almost 1.`],
      [11.4, T`Gates let the network decide from its input when to keep its state and when to overwrite it: the identity path of LSTMs and GRUs.`]],
    frame(P, t, S) {
      const N = 10, xs = (i) => 62 + i * 53, rows = [[118, 0.62, 's2', 'plain recurrent network'], [250, 0.97, 'acc', 'with a gate near 0']];
      const p = 9 - 9 * S.u(t, 2, 8);
      rows.forEach(([y, g, col, label]) => { P.text(36, y - 76, label, 'ink2 16');
        for (let i = 0; i < N; i++) { if (i < N - 1) P.arrow(xs(i) + 17, y, xs(i + 1) - 18, y, 'ink3 w1.5', 7);
          P.rect(xs(i) - 17, y - 13, 34, 26, 'Fpaper ink3 w1.5', 6); P.text(xs(i), y + 6, 'h' + (i + 1), 'ink2 13 mid');
          if (i >= p - 1e-6 && t > 2) { const v = Math.pow(g, N - 1 - i), bh = 52 * v; P.rect(xs(i) - 8, y - 16 - bh, 16, Math.max(1.5, bh), 'F' + col, 3); } }
        if (t > 2 && t < 8.6) P.circle(xs(0) + p * 53, y, 9, 'F' + col + ' o80');
        if (t > 8.2) P.label(xs(0), y + 36, '×' + (Math.round(Math.pow(g, 9) * 100) / 100).toFixed(2), 'ink 16 mid b'); });
      P.arrow(62, 304, 540, 304, 'ink3 w1.5', 8); P.text(300, 296, 'time →, gradients flow back ←', 'ink3 14 mid');
    } });

  CL.add('rnn-stack', { title: 'A stack of bits stored in one number', dur: 17, poster: 11,
    cues: [[0, T`Encode a stack of bits $b_1$ (the top), $b_2,\dots$ as $q=\sum_i(2b_i+1)\,4^{-i}$: the base-4 digits of $q$ are 1 for a 0 and 3 for a 1.`],
      [2, T`Push 1: $q\mapsto q/4+3/4$. One linear map with a saturating unit.`],
      [4.6, T`Push 0: $q\mapsto q/4+1/4$. The old bits move one digit to the right.`],
      [7.2, T`Push 1 again. Now $q$ holds three bits.`],
      [9.8, T`Read the top with one unit: $\sigma(4q-2)$ is 1 when $q\ge3/4$ and 0 when $q<1/2$.`],
      [12.4, T`Pop: $q\mapsto4q-(2b_1+1)$ removes the top digit.`],
      [14.6, T`Unbounded memory in a single number needs exact arithmetic: with $b$ bits per unit the network is only a finite automaton.`]],
    frame(P, t, S) {
      const X = (q) => 70 + q * 470, Y = 238, ph = [[0, 0, []], [2, 0.75, [1]], [4.6, 0.4375, [0, 1]], [7.2, 0.859375, [1, 0, 1]], [9.8, 0.859375, [1, 0, 1]], [12.4, 0.4375, [0, 1]]];
      let k = 0; for (let i = 0; i < ph.length; i++) if (t >= ph[i][0]) k = i;
      const prev = ph[Math.max(0, k - 1)], cur = ph[k], q = S.lerp(prev[1], cur[1], S.e(S.u(t, cur[0], cur[0] + 1.2)));
      P.rect(X(0.25), Y - 16, X(0.5) - X(0.25), 32, 'Fs1 o18'); P.rect(X(0.75), Y - 16, X(1) - X(0.75), 32, 'Fs2 o18');
      P.text((X(0.25) + X(0.5)) / 2, Y + 48, 'top = 0', 's1 15 mid'); P.text((X(0.75) + X(1)) / 2, Y + 48, 'top = 1', 's2 15 mid');
      P.line(X(0), Y, X(1), Y, 'ink2 w2'); ['0', '¼', '½', '¾', '1'].forEach((l, i) => { P.line(X(i / 4), Y - 8, X(i / 4), Y + 8, 'ink2 w2'); P.text(X(i / 4), Y + 28, l, 'ink2 16 mid'); });
      P.shape([[X(q), Y - 12], [X(q) - 9, Y - 28], [X(q) + 9, Y - 28]], 'Facc'); P.label(X(q), Y - 36, 'q = ' + (Math.round(q * 1e6) / 1e6), 'ink 16 mid b');
      const ops = ['empty stack: q = 0', 'push 1: q ↦ q/4 + 3/4', 'push 0: q ↦ q/4 + 1/4', 'push 1: q ↦ q/4 + 3/4', 'read: σ(4q − 2) = 1', 'pop: q ↦ 4q − 3'];
      P.text(330, 52, ops[k], 'ink 19 mid b');
      if (k === 4) P.rect(X(0.75), Y - 16, X(1) - X(0.75), 32, 's2 w3');
      const bits = cur[2]; P.text(48, 52, 'stack', 'ink2 15 mid');
      bits.forEach((bt, i) => { const y = 72 + i * 32; P.rect(30, y, 36, 26, (i === 0 ? 'Facc' : 'Fpaper ink3 w1.5'), 5); P.text(48, y + 19, String(bt), (i === 0 ? 'paper' : 'ink') + ' 16 mid b'); });
      if (t > 14.6) P.text(330, 150, 'each push adds 2 bits of precision', 'ink2 16 mid');
    } });

  CL.add('rnn-scan', { title: 'A linear recurrence in a few parallel rounds', dur: 14, poster: 13,
    cues: [[0, T`Eight steps of $h_t=a_th_{t-1}+b_t$. Write step $t$ as the pair $(a_t,b_t)$, the map $h\mapsto a_th+b_t$.`],
      [2.4, T`Composing two steps gives another such map: $(a_2,b_2)\circ(a_1,b_1)=(a_2a_1,\ a_2b_1+b_2)$. Composition is associative.`],
      [5, T`So every position can combine with the one $2^r$ steps back, all at once: after round $r$ it holds $2^r$ steps.`],
      [10.6, T`Three rounds give every state $h_1,\dots,h_8$, where one step after another would take seven. With $T$ steps: about $\log_2T$ rounds.`]],
    frame(P, t, S) {
      const x = (i) => 112 + i * 62, y = (r) => 66 + r * 70, rounds = [0, 2.4, 5, 7.6];
      ['start', 'round 1', 'round 2', 'round 3'].forEach((l, r) => { if (t >= rounds[r]) P.text(14, y(r) + 6, l, 'ink3 15'); });
      for (let r = 0; r < 4; r++) { const a = S.u(t, rounds[r], rounds[r] + 1); if (a <= 0) continue;
        for (let i = 0; i < 8; i++) { const lo = Math.max(0, i - (1 << r) + 1);
          if (r > 0) { const ap = S.u(t, rounds[r], rounds[r] + 0.7); P.g({ opacity: ap }, () => { P.line(x(i), y(r - 1) + 13, x(i), y(r) - 13, 'ink3 w1.5'); const j = i - (1 << (r - 1)); if (j >= 0) P.line(x(j), y(r - 1) + 13, x(i) - 10, y(r) - 13, 'acc w1.5'); }); }
          P.g({ opacity: a }, () => { const full = lo === 0; P.rect(x(i) - 24, y(r) - 13, 48, 26, full ? 'Fsoft acc w2' : 'Fpaper ink3 w1.5', 7); P.text(x(i), y(r) + 6, lo === i ? String(i + 1) : (lo + 1) + '–' + (i + 1), 'ink 14 mid'); }); } }
      if (t > 10.6) { P.text(560, 314, '3 rounds instead of 7 steps', 'ink 16 end b'); }
    } });

  /* ---------- Unit 32 ---------- */
  CL.add('tf-rope', { title: 'Rotary positions: only the difference counts', dur: 14, poster: 13.6,
    cues: [[0, T`Rotary embeddings turn a query at position $m$ by the angle $m\theta$ and a key at position $n$ by $n\theta$.`],
      [3, T`Move both tokens three places later: both vectors turn by the same angle, and their score $q_m\cdot k_n$ does not change.`],
      [8, T`Move only the key: the angle between them, $(n-m)\theta$ plus a fixed offset, changes, and so does the score.`],
      [11.5, T`So absolute positions are encoded, but only relative positions reach attention. In $d$ dimensions this happens in $d/2$ planes, each at its own speed $\theta_i$.`]],
    frame(P, t, S) {
      const th = 15, a0 = 15, b0 = 45, cx = 160, cy = 172, R = 118;
      const m = 2 + 3 * S.e(S.u(t, 3.4, 7)), n = 4 + 3 * S.e(S.u(t, 3.4, 7)) + 2 * S.e(S.u(t, 8.4, 11));
      const qa = (a0 + m * th) * Math.PI / 180, ka = (b0 + n * th) * Math.PI / 180;
      P.circle(cx, cy, R, 'rule w1'); P.line(cx - R - 10, cy, cx + R + 10, cy, 'rule w1'); P.line(cx, cy - R - 10, cx, cy + R + 10, 'rule w1');
      const steps = 30, arc = []; for (let i = 0; i <= steps; i++) { const g = qa + (ka - qa) * i / steps; arc.push([cx + 44 * Math.cos(g), cy - 44 * Math.sin(g)]); } P.poly(arc, 'acc w3');
      P.arrow(cx, cy, cx + R * Math.cos(qa), cy - R * Math.sin(qa), 's1 w3.5', 13); P.arrow(cx, cy, cx + R * Math.cos(ka), cy - R * Math.sin(ka), 's2 w3.5', 13);
      P.label(cx + (R + 16) * Math.cos(qa), cy - (R + 16) * Math.sin(qa) + 6, 'q', 's1 18 mid b'); P.label(cx + (R + 16) * Math.cos(ka), cy - (R + 16) * Math.sin(ka) + 6, 'k', 's2 18 mid b');
      const ang = (b0 - a0) + (n - m) * th, sc = Math.cos(ang * Math.PI / 180);
      const L = 340; P.text(L, 70, 'query position m = ' + m.toFixed(1), 's1 18'); P.text(L, 104, 'key position n = ' + n.toFixed(1), 's2 18');
      P.text(L, 150, 'angle = 30° + (n − m)·15° = ' + Math.round(ang) + '°', 'ink 17'); P.text(L, 196, 'score q·k = ' + sc.toFixed(2), 'ink 22 b');
      P.text(L, 236, 'n − m = ' + (n - m).toFixed(1), 'acc 18 b');
    } });

  CL.add('tf-icl', { title: 'One attention layer takes one gradient step', dur: 14, poster: 12,
    cues: [[0, T`The prompt holds examples $(x_i,y_i)$ and a query $x_q$. Here $y\approx1.2\,x$.`],
      [2.8, T`Linear attention scores each example by $x_i\cdot x_q$ and adds up $\eta\,y_i\,x_i\cdot x_q/n$: one contribution per token.`],
      [9, T`The total is the prediction of the line $w_1x$ with $w_1=\frac\eta n\sum_iy_ix_i$: one step of gradient descent from $w=0$ on the squared loss.`],
      [11.8, T`More layers take more steps, toward the least-squares line (dashed). Trained transformers were found to learn such updates.`]],
    init() { const xs = [-1.6, -1.0, -0.4, 0.5, 1.1, 1.7], noise = [0.25, -0.2, 0.15, -0.1, 0.2, -0.15], ys = xs.map((x, i) => 1.2 * x + noise[i]);
      const n = xs.length, eta = 0.6, xq = 1.3, contrib = xs.map((x, i) => eta * ys[i] * x * xq / n), w1 = eta * xs.reduce((a, x, i) => a + ys[i] * x, 0) / n;
      const wls = xs.reduce((a, x, i) => a + x * ys[i], 0) / xs.reduce((a, x) => a + x * x, 0); return { xs, ys, xq, contrib, w1, wls }; },
    frame(P, t, S, st) {
      const { X, Y } = P.axes(46, 36, 270, 248, { xr: [-2, 2], yr: [-2.6, 2.6], xAt: 0, yAt: 0, xl: 'x', yl: 'y' });
      const shown = S.u(t, 3, 9) * 6, part = st.contrib.reduce((a, c, i) => a + c * S.clamp(shown - i, 0, 1), 0), w = part / st.xq;
      st.xs.forEach((x, i) => P.circle(X(x), Y(st.ys[i]), 6.5, (shown > i + 0.5 ? 'Facc' : 'Fs1') + ' o' + Math.round(100 * S.u(t, 0.2 + i * 0.25, 0.6 + i * 0.25))));
      P.line(X(st.xq), Y(-2.6), X(st.xq), Y(2.6), 'ink3 w1.5 dash'); P.text(X(st.xq) + 6, Y(-2.3), 'x_q', 'ink2 15');
      if (t > 2.8) { P.line(X(-2), Y(-2 * w), X(2), Y(2 * w), 's2 w3'); P.circle(X(st.xq), Y(part), 8, 'Fs2'); }
      if (t > 11.8) P.line(X(-2), Y(-2 * st.wls), X(2), Y(2 * st.wls), 's3 w2 dash');
      const bx = 360, by = 270, sc = 70; P.text(470, 40, 'contribution of each token', 'ink2 15 mid'); P.line(bx - 6, by, 580, by, 'rule w1');
      st.contrib.forEach((c, i) => { const f = S.clamp(shown - i, 0, 1); if (f <= 0) return; const hh = c * sc * f; P.rect(bx + i * 30, by - hh, 22, hh, 'Facc', 3); P.text(bx + 11 + i * 30, by + 20, String(i + 1), 'ink3 13 mid'); });
      if (shown > 0.2) { const hh = part * sc; P.rect(bx + 200, by - hh, 26, hh, 'Fs2', 3); P.text(bx + 213, by + 20, 'sum', 'ink2 13 mid'); P.label(bx + 213, by - hh - 8, r2(part).toFixed(2), 'ink 15 mid b'); }
    } });

  CL.add('tf-collapse', { title: 'Without skip connections, attention averages tokens away', dur: 13, poster: 12.5,
    cues: [[0, T`Eight tokens, drawn as points. Each attention layer replaces every token by a weighted average of all of them.`],
      [3, T`Layer after layer the averages pull together: with attention alone the tokens collapse toward one point, exponentially fast.`],
      [8, T`With a skip connection each layer adds to the token instead of replacing it, and with normalization the tokens stay apart.`]],
    init(S) { const r = S.rng(7), N = 8, L = 6, start = []; for (let i = 0; i < N; i++) { const a = TAU * i / N + 0.4 * r(); start.push([92 * Math.cos(a) * (0.6 + 0.4 * r()), 92 * Math.sin(a) * (0.6 + 0.4 * r())]); }
      const W = [[Math.cos(0.35) * 1.1, -Math.sin(0.35) * 1.1], [Math.sin(0.35) * 1.1, Math.cos(0.35) * 1.1]];
      const att = (X) => X.map((xi) => { const s = X.map((xj) => Math.exp((xi[0] * xj[0] + xi[1] * xj[1]) / 2600)), z = s.reduce((a, b) => a + b, 0);
        const m = [0, 0]; X.forEach((xj, j) => { m[0] += s[j] * xj[0] / z; m[1] += s[j] * xj[1] / z; }); return [W[0][0] * m[0] + W[0][1] * m[1], W[1][0] * m[0] + W[1][1] * m[1]]; });
      const norm = (X) => { const c = [X.reduce((a, p) => a + p[0], 0) / X.length, X.reduce((a, p) => a + p[1], 0) / X.length], Y = X.map((p) => [p[0] - c[0], p[1] - c[1]]), rms = Math.sqrt(Y.reduce((a, p) => a + p[0] * p[0] + p[1] * p[1], 0) / Y.length); return Y.map((p) => [p[0] * 64 / rms, p[1] * 64 / rms]); };
      const A = [start], B = [norm(start)]; for (let l = 0; l < L; l++) { A.push(att(A[l])); const a = att(B[l]); B.push(norm(B[l].map((p, i) => [p[0] + a[i][0], p[1] + a[i][1]]))); } return { A, B, L }; },
    frame(P, t, S, st) {
      const lay = S.clamp((t - 2.2) / 1.3, 0, st.L), l0 = Math.min(st.L - 1, Math.floor(lay)), u = S.e(lay - l0);
      const draw = (Ls, cx, title) => { const X = Ls[l0].map((p, i) => S.mixp(p, Ls[l0 + 1][i], u)), c = [X.reduce((a, p) => a + p[0], 0) / 8, X.reduce((a, p) => a + p[1], 0) / 8];
        const rad = Math.max(...X.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        P.circle(cx + c[0], 178 + c[1], Math.max(4, rad + 10), 'ink3 w1.5 dash'); P.text(cx, 48, title, 'ink2 17 mid');
        X.forEach((p, i) => P.circle(cx + p[0], 178 + p[1], 8, ['Fs1', 'Fs2', 'Fs3', 'Facc'][i % 4]));
        P.text(cx, 304, 'spread ' + Math.round(2 * rad), 'ink 16 mid b'); };
      draw(st.A, 150, 'attention only'); if (t > 7.6) draw(st.B, 450, 'with skip + normalization'); else P.text(450, 178, '…', 'ink3 22 mid');
      P.text(300, 178, 'layer ' + Math.round(lay), 'acc 18 mid b');
    } });

  /* ---------- Unit 33 ---------- */
  CL.add('gnn-wl', { title: 'Two different graphs that message passing cannot tell apart', dur: 15, poster: 14,
    cues: [[0, T`Left, a triangular prism; right, the complete bipartite graph $K_{3,3}$. Both have 6 nodes, each with 3 neighbors.`],
      [3, T`Round 1: every node collects the colors of its neighbors. Every node receives the same multiset, three nodes of one color, so every node gets the same new color.`],
      [7.5, T`Round 2 repeats it: still one color in each graph. The Weisfeiler–Leman test, and every message-passing network, sees the two graphs as equal.`],
      [11.5, T`Yet they differ: the prism has two triangles and $K_{3,3}$ has none. Counting substructures or adding positional encodings separates them.`]],
    frame(P, t, S) {
      const G1 = { n: [[80, 80], [220, 80], [150, 148], [80, 274], [220, 274], [150, 206]], e: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]] };
      const G2 = { n: [[380, 80], [380, 177], [380, 274], [530, 80], [530, 177], [530, 274]], e: [] }; for (let i = 0; i < 3; i++) for (let j = 3; j < 6; j++) G2.e.push([i, j]);
      const cols = ['Facc', 'Fs2', 'Fs1'], rd = t < 3 ? 0 : t < 7.5 ? 1 : 2, msg = (t >= 3 && t < 5.6) ? S.u(t, 3, 5.2) : (t >= 7.5 && t < 10.1) ? S.u(t, 7.5, 9.7) : -1;
      const draw = (G, label) => { G.e.forEach(([a, b]) => P.line(G.n[a][0], G.n[a][1], G.n[b][0], G.n[b][1], 'ink3 w2'));
        if (msg >= 0) G.e.forEach(([a, b]) => { P.circle(S.lerp(G.n[a][0], G.n[b][0], msg), S.lerp(G.n[a][1], G.n[b][1], msg), 4.5, 'Fink2'); P.circle(S.lerp(G.n[b][0], G.n[a][0], msg), S.lerp(G.n[b][1], G.n[a][1], msg), 4.5, 'Fink2'); });
        const c = msg >= 0 && msg < 0.95 ? Math.max(0, rd - 1) : rd; G.n.forEach(([x, y]) => P.circle(x, y, 15, cols[c] + ' paper w3'));
        P.text(G === G1 ? 150 : 455, 26, label, 'ink2 17 mid'); };
      draw(G1, 'prism'); draw(G2, 'K₃,₃');
      if (t > 11.5) { const a = S.u(t, 11.5, 12.5); P.g({ opacity: a }, () => { [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]].forEach(([p, q]) => P.line(G1.n[p][0], G1.n[p][1], G1.n[q][0], G1.n[q][1], 's3 w5 o70')); P.text(300, 304, 'triangles: 2 versus 0', 'ink 17 mid b'); }); }
      P.text(300, 177, 'round ' + rd, 'acc 17 mid b');
    } });

  CL.add('gnn-smooth', { title: 'Oversmoothing: node features blur into one', dur: 13, poster: 12.5,
    cues: [[0, T`Two groups of nodes with opposite features, $-1$ on the left and $+1$ on the right, joined by two edges.`],
      [2.2, T`Each layer replaces a node's feature by the average over itself and its neighbors: a low-pass filter on the graph.`],
      [6.5, T`Within a group the features agree at once; then the bridge mixes the groups, and the difference between them decays geometrically.`],
      [10.4, T`After many layers every node has the same feature and the classes cannot be told apart. Remedies keep a path back to the input.`]],
    init() { const L = [[90, 110], [160, 80], [215, 140], [175, 215], [100, 215]], R = [[385, 140], [440, 80], [510, 110], [500, 215], [425, 215]], pos = L.concat(R);
      const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3], [5, 6], [6, 7], [7, 8], [8, 9], [9, 5], [6, 8], [7, 9], [2, 5], [3, 9]];
      const nb = pos.map(() => []); E.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); }); const xs = [pos.map((_, i) => (i < 5 ? -1 : 1))];
      for (let l = 0; l < 30; l++) { const x = xs[l]; xs.push(x.map((v, i) => (v + nb[i].reduce((a, j) => a + x[j], 0)) / (1 + nb[i].length))); } return { pos, E, xs }; },
    frame(P, t, S, st) {
      const lay = Math.max(0, (t - 2.4) * 2.6), l0 = Math.min(29, Math.floor(lay)), u = lay - l0, x = st.xs[l0].map((v, i) => S.lerp(v, st.xs[l0 + 1][i], u));
      st.E.forEach(([a, b]) => P.line(st.pos[a][0], st.pos[a][1], st.pos[b][0], st.pos[b][1], (a < 5 && b >= 5 ? 'acc w3' : 'ink3 w2')));
      st.pos.forEach(([px, py], i) => { const v = x[i]; P.circle(px, py, 17, 'Fpaper ink3 w1.5'); if (v < 0) P.circle(px, py, 17, 'Fs1 o' + Math.round(-v * 100)); if (v > 0) P.circle(px, py, 17, 'Fs2 o' + Math.round(v * 100)); });
      const dL = x.slice(0, 5).reduce((a, b) => a + b, 0) / 5, dR = x.slice(5).reduce((a, b) => a + b, 0) / 5;
      P.text(300, 268, 'layer ' + Math.round(lay), 'acc 18 mid b'); P.text(300, 300, 'difference between the groups: ' + (dR - dL).toFixed(2), 'ink 17 mid');
    } });

  CL.add('gnn-spectral', { title: 'Graph frequencies and a low-pass filter', dur: 14, poster: 13.5,
    cues: [[0, T`A signal on a path of 16 nodes: one number per node.`],
      [2.6, T`The eigenvectors of the graph Laplacian are its frequencies. This signal is a slow part (small eigenvalue) plus a fast part (large eigenvalue).`],
      [7, T`A graph convolution multiplies each frequency by $g(\lambda)$. The GCN layer is a low-pass filter: $g$ is near 1 for the slow part and near 0 for the fast one.`],
      [11.2, T`The filtered signal keeps the slow trend. A polynomial filter of degree $K$ mixes only nodes within $K$ hops.`]],
    init() { const n = 16, v = (k) => Array.from({ length: n }, (_, i) => Math.cos(Math.PI * k * (i + 0.5) / n)), lam = (k) => 2 - 2 * Math.cos(Math.PI * k / n);
      const slow = v(1).map((a) => 0.85 * a), fast = v(13).map((a) => 0.55 * a), g = (l) => 1 - l / 4; return { n, slow, fast, gs: g(lam(1)), gf: g(lam(13)) }; },
    frame(P, t, S, st) {
      const X = (i) => 60 + i * 32, stems = (vals, y, st0, o) => vals.forEach((v, i) => { P.line(X(i), y, X(i), y - v * 36, st0 + ' w2' + (o != null ? ' o' + o : '')); P.circle(X(i), y - v * 36, 5, 'F' + st0.split(' ')[0] + (o != null ? ' o' + o : '')); });
      const split = S.e(S.u(t, 2.8, 5)), filt = S.e(S.u(t, 7.4, 10)), gs = S.lerp(1, st.gs, filt), gf = S.lerp(1, st.gf, filt);
      const sig = st.slow.map((a, i) => gs * a + gf * st.fast[i]);
      P.line(X(0) - 12, 170, X(st.n - 1) + 12, 170, 'rule w1'); for (let i = 0; i < st.n - 1; i++) P.line(X(i), 170, X(i + 1), 170, 'ink3 w1 o40');
      stems(sig, 170, 'ink', null); P.text(30, 176, 'x', 'ink 17 end b');
      if (split > 0) { P.g({ opacity: split }, () => { P.line(X(0) - 12, 72, X(st.n - 1) + 12, 72, 'rule w1'); stems(st.slow.map((a) => gs * a), 72, 's1'); P.text(30, 78, 'slow', 's1 15 end');
        P.line(X(0) - 12, 270, X(st.n - 1) + 12, 270, 'rule w1'); stems(st.fast.map((a) => gf * a), 270, 's2'); P.text(30, 276, 'fast', 's2 15 end'); }); }
      if (t > 7.4) { P.label(580, 60, 'g = ' + gs.toFixed(2), 's1 16 end b'); P.label(580, 312, 'g = ' + gf.toFixed(2), 's2 16 end b'); }
    } });

  /* ---------- Unit 34 ---------- */
  CL.add('op-deeponet', { title: 'DeepONet: coefficients times basis functions', dur: 15, poster: 13.8,
    cues: [[0, T`The input is a function $u$, read at a few fixed sensors.`],
      [2.6, T`The branch net turns the sensor readings into coefficients $b_1,\dots,b_p$.`],
      [5.2, T`The trunk net turns a location $y$ into basis functions $t_1(y),\dots,t_p(y)$, the same for every input.`],
      [8, T`The prediction is $\mathcal G(u)(y)\approx\sum_kb_k\,t_k(y)$, built here term by term toward the target (dashed).`],
      [12.6, T`Whatever the branch net does, the output stays in the span of $t_1,\dots,t_p$: the limit of a linear decoder.`]],
    init() { const c = [0.9, -0.55, 0.38, 0.22], u = (x) => 0.6 + 0.5 * Math.sin(5 * x) - 0.3 * x, sens = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]; return { c, u, sens }; },
    frame(P, t, S, st) {
      const ux = (x) => 36 + x * 170, uy = (v) => 150 - v * 70;
      P.text(120, 30, 'input u', 'ink2 16 mid'); P.line(36, 150, 206, 150, 'rule w1'); P.fn(st.u, 0, 1, ux, uy, 's1 w2.5', 80);
      st.sens.forEach((x, i) => { const a = S.u(t, 0.6 + i * 0.25, 1 + i * 0.25); if (a > 0) P.circle(ux(x), uy(st.u(x)), 5.5, 'Facc o' + Math.round(a * 100)); });
      const br = S.u(t, 2.6, 3.4); if (br > 0) P.g({ opacity: br }, () => { P.rect(222, 72, 64, 52, 'Fsoft acc w2', 10); P.text(254, 103, 'branch', 'ink 15 mid b'); P.arrow(206, 98, 220, 98, 'ink3 w1.5', 7);
        P.line(350, 52, 350, 152, 'rule w1'); st.c.forEach((c, k) => { const g = S.e(S.u(t, 3 + k * 0.4, 3.8 + k * 0.4)), w = Math.abs(c) * 50 * g, y = 58 + k * 24; P.rect(c >= 0 ? 350 : 350 - w, y, w, 16, c >= 0 ? 'Fs2' : 'Fs1', 3); P.text(310, y + 13, 'b' + (k + 1), 'ink3 13 end'); }); });
      const tr = S.u(t, 5.2, 6); if (tr > 0) P.g({ opacity: tr }, () => { P.rect(80, 212, 64, 52, 'Fsoft acc w2', 10); P.text(112, 243, 'trunk', 'ink 15 mid b'); P.text(40, 243, 'y →', 'ink2 15');
        for (let k = 0; k < 4; k++) P.fn((y) => Math.sin((k + 1) * Math.PI * y), 0, 1, (y) => 172 + y * 170, (v) => 236 - v * 10 - (k - 1.5) * 26, ['s1', 's2', 's3', 'acc'][k] + ' w2', 60); P.text(256, 310, 't₁ … t₄', 'ink2 15 mid'); });
      const X = (y) => 400 + y * 176, Y = (v) => 190 - v * 82; P.text(488, 30, 'output G(u)(y)', 'ink2 16 mid'); P.line(400, 190, 576, 190, 'rule w1');
      const target = (y) => st.c.reduce((a, c, k) => a + c * Math.sin((k + 1) * Math.PI * y), 0); P.fn(target, 0, 1, X, Y, 'ink3 w2 dash', 120);
      if (t > 8) { const m = S.clamp((t - 8) / 1.1, 0, 4), sum = (y) => st.c.reduce((a, c, k) => a + c * S.clamp(m - k, 0, 1) * Math.sin((k + 1) * Math.PI * y), 0); P.fn(sum, 0, 1, X, Y, 's2 w3', 120);
        P.text(488, 300, 'terms: ' + Math.min(4, Math.ceil(m)), 'ink 16 mid b'); }
    } });

  CL.add('op-curse', { title: 'Why general operators are costly to learn', dur: 14, poster: 13.5,
    cues: [[0, T`Describe the inputs by $n$ numbers, and ask for accuracy $\epsilon$. Covering one number takes about $1/\epsilon$ cells.`],
      [3.2, T`Two numbers take $(1/\epsilon)^2$ cells, three take $(1/\epsilon)^3$: the cost multiplies with every number.`],
      [7, T`An input function needs more numbers the finer the accuracy, so $n$ grows as $\epsilon$ shrinks, and the count explodes.`],
      [10.5, T`Lanthaler and Stuart (2023): for general Lipschitz operators the size can grow exponentially in a power of $1/\epsilon$. Good rates need structure.`]],
    frame(P, t, S) {
      const a1 = S.u(t, 0.3, 1.2), a2 = S.u(t, 3.3, 4.4), a3 = S.u(t, 4.8, 6);
      if (a1 > 0) P.g({ opacity: a1 }, () => { for (let i = 0; i < 5; i++) P.rect(36 + i * 28, 150, 26, 26, 'Fsoft acc w1.5', 3); P.text(106, 210, 'n = 1: 5 cells', 'ink 16 mid'); });
      if (a2 > 0) P.g({ opacity: a2 }, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) P.rect(216 + i * 24, 102 + j * 24, 22, 22, 'Fsoft acc w1.5', 3); P.text(276, 252, 'n = 2: 25', 'ink 16 mid'); });
      if (a3 > 0) P.g({ opacity: a3 }, () => { for (let k = 4; k >= 0; k--) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) P.rect(398 + i * 20 + k * 12, 124 + j * 20 - k * 12, 18, 18, 'Fpaper acc w1.2', 2); P.text(478, 252, 'n = 3: 125', 'ink 16 mid'); });
      if (t > 7) { const n = Math.min(40, Math.round(3 + (t - 7) * 9)), sup = (v) => String(v).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join(''); P.text(300, 40, 'n = ' + n + ' numbers: about 5' + sup(n) + ' ≈ 10' + sup(Math.round(n * Math.log10(5))) + ' cells', 'ink 19 mid b'); }
      if (t > 10.5) P.text(300, 300, 'structure (smoothness, the equation) is what makes learning feasible', 'ink2 16 mid');
    } });

  CL.add('op-pinn', { title: 'Physics in the loss', dur: 13, poster: 12.6,
    cues: [[0, T`Solve $u''=-\pi^2\sin\pi x$ on $[0,1]$ with $u(0)=u(1)=0$. The exact solution (dashed) is $\sin\pi x$.`],
      [2.4, T`A physics-informed network has no solution data. Its loss is the residual of the equation at sampled points (bars), plus the boundary values.`],
      [5.6, T`Training lowers the residual everywhere at once, and the network's curve moves onto the solution.`],
      [10.4, T`The data it needs is the equation itself. The price: each step differentiates the network, and stiff or chaotic problems are hard to train this way.`]],
    frame(P, t, S) {
      const e = Math.exp(-3.6 * S.u(t, 2.6, 10.2)), u = (x) => Math.sin(Math.PI * x) + e * (0.5 * Math.sin(3 * Math.PI * x) + 0.25 * Math.cos(2 * Math.PI * x));
      const res = (x) => e * Math.abs(-0.5 * 9 * Math.PI * Math.PI * Math.sin(3 * Math.PI * x) - 0.25 * 4 * Math.PI * Math.PI * Math.cos(2 * Math.PI * x));
      const X = (x) => 60 + x * 480, Y = (v) => 200 - v * 110; P.line(52, 200, 548, 200, 'rule w1');
      P.fn((x) => Math.sin(Math.PI * x), 0, 1, X, Y, 'ink3 w2 dash', 120); P.fn(u, 0, 1, X, Y, 's2 w3', 160);
      [0, 1].forEach((b) => P.rect(X(b) - 6, Y(u(b)) - 6, 12, 12, 'Facc', 2));
      if (t > 2.4) { P.line(52, 296, 548, 296, 'rule w1'); for (let i = 1; i <= 11; i++) { const x = i / 12, r = res(x) / 60; P.rect(X(x) - 6, 296 - Math.min(52, r * 52), 12, Math.min(52, r * 52), 'Fs1 o80', 2); P.circle(X(x), Y(u(x)), 4, 'Fs1'); } P.text(300, 316, 'residual at the sample points', 's1 15 mid'); }
      const loss = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].reduce((a, i) => a + (res(i / 12) / 60) ** 2, 0) / 11; P.text(560, 40, 'residual loss ' + loss.toFixed(3), 'ink 17 end b');
    } });
})();
