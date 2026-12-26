/* Figures for Part IX (units 30 to 34), in the format of js/demos-a.js. Numerics are in window.Num9 (js/num9.js). */
(() => {
  'use strict';
  const A = window.App, h = A.h, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, T = String.raw, tn = P.tn;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fmt = (v) => (isFinite(v) ? P.fmt(v) : '\u2013'), pc = (v) => { if (!isFinite(v)) return '\u2013'; const x = 100 * v; return (x >= 99.5 ? String(Math.round(x)) : x < 0.1 ? x.toFixed(3) : String(+x.toPrecision(2))) + '%'; }, N9 = window.Num9;

  /* ---------- 30. Design a filter ---------- */
  D.add('filterlab', {
    title: 'Design a filter',
    caption: 'A filter $w=(w_{-2},w_{-1},w_0,w_1,w_2)$ acts on a periodic signal of 128 samples by convolution, $L$ times in a row. Left: the frequency response $|\\hat w(\\xi)|^L$, with $\\hat w(\\xi)=\\sum_jw_je^{-i\\xi j}$, for frequencies $\\xi$ from 0 to $\\pi$, the fastest oscillation 128 samples can carry. Right: a test signal and the output. By the convolution theorem, the output at each frequency is the input multiplied by the response.',
    missions: [
      { id: 'lowpass', text: 'With one layer, make a filter that passes constants unchanged, $\\hat w(0)=1$, and removes the fastest oscillation, $\\hat w(\\pi)=0$.' },
      { id: 'edge', text: 'With one layer, make a filter that ignores constants, $\\hat w(0)=0$, and passes the fastest oscillation at full strength or more, $|\\hat w(\\pi)|\\ge1$.' },
      { id: 'stack', text: 'Stack copies of a filter with $\\hat w(0)=1$ until the response at $\\xi=\\pi/2$ is below 0.1.' }],
    build(api) {
      const PRE = { avg3: [0, 1 / 3, 1 / 3, 1 / 3, 0], avg5: [0.2, 0.2, 0.2, 0.2, 0.2], id: [0, 0, 1, 0, 0], sharp: [0, -0.25, 1.5, -0.25, 0] }, st = { w: PRE.avg3.slice(), L: 1, sig: 'noisy' }, n = 128, c1 = h('div'), c2 = h('div');
      const r0 = M.rng(4), noise = M.range(n, () => 0.35 * M.gauss(r0));
      const SIG = { noisy: (j) => (j >= 32 && j < 96 ? 1 : -1) + noise[j], sines: (j) => Math.sin(2 * Math.PI * 2 * j / n) + 0.6 * Math.sin(2 * Math.PI * 56 * j / n), impulse: (j) => (j === 64 ? 1 : 0) };
      const SNAME = { noisy: 'a step with noise', sines: 'a slow sine plus a fast one', impulse: 'an impulse: the output is the stacked filter itself' };
      const H = (xi) => { let re = 0, im = 0; st.w.forEach((w, i) => { const j = i - 2; re += w * Math.cos(xi * j); im -= w * Math.sin(xi * j); }); return { re, im, abs: Math.hypot(re, im) }; };
      const stats = U.stats([['h0', 'Response at 0'], ['hpi', 'Response at π'], ['h2', 'Response at π/2'], ['rf', 'Receptive field']]); let ch1, ch2;
      const taps = M.range(5, (i) => U.slider('filterlab', { id: 'w' + i, sym: T`w_{${i - 2}}`, label: 'tap at offset ' + (i - 2), min: -1, max: 1.5, step: 0.05, value: st.w[i] }, (v) => { st.w[i] = v; draw(); }));
      const pre = U.select('filterlab', { id: 'pre', label: 'Start from', value: 'avg3', options: [['avg3', 'moving average of 3'], ['avg5', 'moving average of 5'], ['id', 'identity'], ['sharp', 'sharpening']] }, (v) => { if (PRE[v]) { st.w = PRE[v].slice(); taps.forEach((t, i) => t.set(st.w[i])); } draw(); });
      const draw = () => { const L = st.L, xs = lin(0, Math.PI, 181), resp = xs.map((x) => Math.pow(H(x).abs, L)), h0 = H(0), hp = H(Math.PI), h2 = H(Math.PI / 2), top = Math.max(1.1, Math.min(12, Math.max(...resp) * 1.1));
        const o1 = { w: 400, h: 290, title: 'Frequency response of ' + L + ' layer' + (L > 1 ? 's' : ''), x: { label: 'frequency ξ / π', min: 0, max: 1 }, y: { label: 'gain', min: 0, max: top },
          series: [{ name: 'response', color: 1, width: 2.6, pts: xs.map((x, i) => [x / Math.PI, resp[i]]), fn: T`$|\hat w(\xi)|^{${L}}$` }], hlines: [{ y: 1, color: 'muted', fn: 'gain 1: passed unchanged in size' }],
          marks: [{ x: 0.5, y: Math.pow(h2.abs, L), color: 'accent', fn: T`$|\hat w(\pi/2)|^{${L}}=${tn(Math.pow(h2.abs, L), 3)}$` }], hover: false };
        let x = M.range(n, SIG[st.sig]); const wr = st.w.slice().reverse(); for (let l = 0; l < L; l++) x = N9.stencil(x, wr); const xin = M.range(n, SIG[st.sig]), all = xin.concat(x), lo = Math.min(...all), hi = Math.max(...all), pad = 0.1 * (hi - lo || 1);
        const o2 = { w: 400, h: 290, title: 'Test signal and output', x: { label: 'sample j', min: 0, max: n - 1 }, y: { label: 'value', min: lo - pad, max: hi + pad }, hover: false,
          series: [{ name: 'input', color: 'muted', width: 1.4, pts: xin.map((v, j) => [j, v]), fn: SNAME[st.sig] }, { name: 'output', color: 1, width: 2.2, pts: x.map((v, j) => [j, v]), fn: T`$w^{*${L}}*x$: the filter applied ${L} time${L > 1 ? 's' : ''}` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        const nz = st.w.map((v, i) => (Math.abs(v) > 1e-9 ? i : -1)).filter((i) => i >= 0), span = nz.length ? nz[nz.length - 1] - nz[0] : 0;
        stats.set({ h0: tn(Math.pow(h0.re, L), 3), hpi: tn(Math.pow(hp.abs, L), 3), h2: tn(Math.pow(h2.abs, L), 3), rf: (span * L + 1) + ' inputs' });
        api.check('lowpass', L === 1 && Math.abs(h0.re - 1) < 0.02 && hp.abs < 0.02); api.check('edge', L === 1 && Math.abs(h0.re) < 0.02 && hp.abs >= 0.98);
        api.check('stack', L >= 2 && Math.abs(Math.pow(h0.re, L) - 1) < 0.02 && Math.pow(h2.abs, L) < 0.1); };
      api.el.append(U.groups(taps, U.slider('filterlab', { id: 'L', sym: 'L', label: 'layers', min: 1, max: 8, step: 1, int: true, value: 1 }, (v) => { st.L = v; draw(); }), pre,
        U.select('filterlab', { id: 'sig', label: 'Test signal', value: st.sig, options: [['noisy', 'step with noise'], ['sines', 'slow and fast sine'], ['impulse', 'impulse']] }, (v) => { st.sig = v; draw(); })), h('div', { class: 'ix-two' }, c1, c2), stats);
      draw(); } });

  /* ---------- 31. Remember the marked token ---------- */
  D.add('recall', {
    title: 'Remember the marked token',
    caption: 'A sequence of numbers $v_t$, a few of them marked. At every step the task is to output the value of the most recent marked token. Both models are one-dimensional state space models, $h_t=e^{-\\Delta_t}h_{t-1}+(1-e^{-\\Delta_t})\\,v_t$, the zero-order hold of $\\dot h=-h+v$. The fixed model uses the same step $\\Delta$ for every token. The selective model, as in Mamba, lets the step depend on the input: $\\Delta e^{g}$ on marked tokens and $\\Delta e^{-g}$ on the others.',
    missions: [
      { id: 'tune', text: 'Find the step $\\Delta$ that gives the fixed model its smallest error.' },
      { id: 'hold', text: 'Make the selective model hold every marked value with error below 2%.' },
      { id: 'long', text: 'With 240 steps and only 2 marks, keep the selective model\u2019s error below 1%.' }],
    build(api) {
      const st = { D: 1, g: 2, T: 60, marks: 4, seed: 1 }, c1 = h('div'), c2 = h('div'); let ch1, ch2;
      const stats = U.stats([['ef', 'Error, fixed step'], ['es', 'Error, selective'], ['best', 'Best fixed error']]), DG = M.range(61, (i) => Math.pow(10, -2 + 3 * i / 60));
      const draw = () => { const S = N9.seq31(st.T, st.marks, st.seed), Rf = N9.run31(S, S.v.map(() => st.D)), Rs = N9.run31(S, N9.steps31(S, st.D, st.g)), ef = N9.err31(S, Rf.out), es = N9.err31(S, Rs.out);
        const best = Math.min(...DG.map((d) => N9.err31(S, N9.run31(S, S.v.map(() => d)).out))), ts = M.range(st.T, (t) => t), mk = ts.filter((t) => S.mk[t]), um = ts.filter((t) => !S.mk[t]);
        const o1 = { w: 400, h: 290, title: 'The sequence and the two outputs', x: { label: 'step t', min: 0, max: st.T - 1 }, y: { label: 'value', min: -1.25, max: 1.25 }, hover: false,
          series: [{ name: 'target', color: 'muted', width: 5, pts: ts.map((t) => [t, S.y[t]]), fn: 'the value of the most recent marked token' }, { name: 'tokens', color: 'muted', mode: 'points', r: 2.5, pts: um.map((t) => [t, S.v[t]]), fn: T`unmarked $v_t$` },
            { name: 'marked tokens', color: 3, mode: 'points', r: 6, pts: mk.map((t) => [t, S.v[t]]), fn: T`marked $v_t$, ${mk.length} of them` },
            { name: 'fixed step', color: 1, width: 2, pts: ts.map((t) => [t, Rf.out[t]]), fn: T`$h_t$ with $\Delta_t=${tn(st.D, 3)}$` }, { name: 'selective', color: 2, width: 2.2, pts: ts.map((t) => [t, Rs.out[t]]), fn: T`$h_t$ with $\Delta_t=\Delta e^{\pm g}$, $g=${tn(st.g)}$` }] };
        const wf = N9.weights31(Rf), ws = N9.weights31(Rs);
        const o2 = { w: 400, h: 290, title: 'Weight of each token in the final state', x: { label: 'step t', min: 0, max: st.T - 1 }, y: { label: 'weight', min: 0, max: 1.05 }, hover: false,
          series: [{ name: 'fixed step', color: 1, width: 2, pts: ts.map((t) => [t, wf[t]]), fn: T`$(1-e^{-\Delta})e^{-\Delta(T-1-t)}$: one exponential, the same for every input` }, { name: 'selective', color: 2, width: 2, pts: ts.map((t) => [t, ws[t]]), fn: T`$(1-a_t)\prod_{s>t}a_s$ with $a_s=e^{-\Delta_s}$: depends on which tokens are marked` }],
          vlines: mk.map((t, i) => ({ x: t, color: 'muted', fn: i ? undefined : 'positions of the marked tokens' })) };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        stats.set({ ef: pc(ef), es: pc(es), best: pc(best) });
        api.check('tune', ef <= 1.03 * best); api.check('hold', es < 0.02); api.check('long', st.T >= 240 && st.marks === 2 && es < 0.01); };
      api.el.append(U.groups(U.slider('recall', { id: 'D', sym: T`\Delta`, label: 'step', min: 0.01, max: 10, log: true, value: st.D }, (v) => { st.D = v; draw(); }),
        U.slider('recall', { id: 'g', sym: 'g', label: 'selectivity', min: 0, max: 10, step: 0.5, value: st.g }, (v) => { st.g = v; draw(); }),
        U.slider('recall', { id: 'T', label: 'Length of the sequence', min: 40, max: 240, step: 20, int: true, value: st.T }, (v) => { st.T = v; draw(); }),
        U.slider('recall', { id: 'marks', label: 'Marked tokens', min: 2, max: 8, step: 1, int: true, value: st.marks }, (v) => { st.marks = v; draw(); }),
        U.button('New sequence', () => { st.seed += 1; draw(); })), h('div', { class: 'ix-two' }, c1, c2), stats);
      draw(); } });

  /* ---------- 32. Learn in context ---------- */
  D.add('incontext', {
    title: 'Gradient descent inside a transformer',
    caption: 'Prompts of $n$ examples $(x_i,y_i)$ with $y_i=w^\\top x_i+\\sigma\\varepsilon_i$, $x_i\\sim N(0,I_d)$, and a new $w\\sim N(0,I_d)$ for every prompt. A stack of $k$ linear attention layers, each built as in Section 32.4, predicts with $w_k$, the result of $k$ steps of gradient descent from 0 with step $\\eta$. The error is the mean squared error on a new query, averaged over many prompts; least squares is the minimum-norm fit to the examples.',
    missions: [
      { id: 'tune', text: 'With one layer, choose the step $\\eta$ that makes its error as small as possible.' },
      { id: 'beat', text: 'Find settings where a few layers beat least squares by at least 5%.' },
      { id: 'diverge', text: 'Find a step so large that adding layers makes the error at least ten times worse than with one layer.' }],
    build(api) {
      const st = { d: 5, n: 20, s: 0.5, eta: 0.4, k: 1, seed: 1 }, c1 = h('div'), c2 = h('div'); let ch1, ch2;
      const NS = M.range(12, (i) => i + 1).concat(M.range(24, (i) => 14 + 2 * i)), cache = {};
      const stats = U.stats([['ek', 'Error with k layers'], ['ls', 'Least squares'], ['e1', 'One layer, best step'], ['eta', 'Best step for one layer']]);
      const curveTasks = () => { const key = st.d + ':' + st.s + ':' + st.seed; if (!cache[key]) cache[key] = NS.map((n, i) => { const tk = N9.tasks32(st.d, n, st.s, 60, 1000 * st.seed + 7 + i); return { tk, ls: N9.lsError(tk, st.s) }; }); return cache[key]; };
      const draw = () => { const CT = curveTasks(), ks = M.range(20, (i) => i + 1), tasks = N9.tasks32(st.d, st.n, st.s, 200, 31 * st.seed + st.n), ls = N9.lsError(tasks, st.s), G = N9.gdErrors(tasks, st.eta, 20, st.s), e1s = N9.etaOne(tasks), e1 = N9.gdErrors(tasks, e1s, 1, st.s)[1];
        const curve = CT.map((c) => { const g = N9.gdErrors(c.tk, st.eta, st.k, st.s); return { k: g[st.k], one: g[1], ls: c.ls }; }), cap = (v) => Math.min(1e6, Math.max(1e-3, v)), top = (vals) => Math.pow(10, Math.ceil(Math.log10(Math.min(1e6, Math.max(10, 2 * Math.max(1, ...vals.filter((v) => isFinite(v))))))));
        const o1 = { w: 400, h: 290, title: 'Error against the number of examples', x: { label: 'examples in the prompt, n', min: 1, max: 60 }, y: { label: 'test error (log scale)', log: true, min: Math.max(1e-3, st.s * st.s * 0.5), max: top(curve.flatMap((c) => [c.ls, c.k, c.one])) }, hover: false,
          series: [{ name: 'least squares', color: 2, width: 2.2, pts: NS.map((n, i) => [n, cap(curve[i].ls)]), fn: T`minimum-norm least squares; it peaks where $n=d=${st.d}$` }, { name: 'your k layers', color: 1, width: 2.4, pts: NS.map((n, i) => [n, cap(curve[i].k)]), fn: T`$k=${st.k}$ gradient step${st.k > 1 ? 's' : ''} with $\eta=${tn(st.eta)}$` },
            { name: '1 layer', color: 'muted', width: 1.4, dash: true, pts: NS.map((n, i) => [n, cap(curve[i].one)]), fn: T`one step with $\eta=${tn(st.eta)}$` }],
          vlines: [{ x: st.n, color: 'accent', fn: T`your $n=${st.n}$` }] };
        const o2 = { w: 400, h: 290, title: 'Error against the number of layers, n = ' + st.n, x: { label: 'layers k', min: 1, max: 20 }, y: { label: 'test error (log scale)', log: true, min: Math.max(1e-3, st.s * st.s * 0.5), max: top(G.slice(1).concat([ls])) }, hover: false,
          series: [{ name: 'k layers', color: 1, width: 2.4, pts: ks.map((q) => [q, cap(G[q])]), fn: T`$k$ steps of gradient descent from 0, $\eta=${tn(st.eta)}$, ${st.d === 1 ? 'one dimension' : st.d + ' dimensions'}` }],
          hlines: [{ y: cap(ls), color: 2, fn: T`least squares: ${fmt(ls)}` }], marks: [{ x: st.k, y: cap(G[st.k]), color: 'accent', fn: T`your $k=${st.k}$: ${fmt(G[st.k])}` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        stats.set({ ek: fmt(G[st.k]), ls: fmt(ls), e1: fmt(e1), eta: tn(e1s, 3) });
        api.check('tune', st.k === 1 && G[1] <= 1.02 * e1); api.check('beat', st.k >= 2 && G[st.k] < 0.95 * ls); api.check('diverge', st.k >= 2 && G[st.k] > 10 * G[1]); };
      api.el.append(U.groups(U.slider('incontext', { id: 'eta', sym: T`\eta`, label: 'step of each layer', min: 0.05, max: 2, step: 0.05, value: st.eta }, (v) => { st.eta = v; draw(); }),
        U.slider('incontext', { id: 'k', sym: 'k', label: 'layers', min: 1, max: 20, step: 1, int: true, value: st.k }, (v) => { st.k = v; draw(); }),
        U.slider('incontext', { id: 'n', sym: 'n', label: 'examples', min: 1, max: 60, step: 1, int: true, value: st.n }, (v) => { st.n = v; draw(); }),
        U.slider('incontext', { id: 'd', sym: 'd', label: 'dimension', min: 1, max: 10, step: 1, int: true, value: st.d }, (v) => { st.d = v; draw(); }),
        U.slider('incontext', { id: 's', sym: T`\sigma`, label: 'noise', min: 0, max: 1, step: 0.05, value: st.s }, (v) => { st.s = v; draw(); }),
        U.button('New prompts', () => { st.seed += 1; draw(); })), h('div', { class: 'ix-two' }, c1, c2), stats);
      draw(); } });

  /* ---------- 33. Smooth, but not too much ---------- */
  D.add('smooth', {
    title: 'Smooth, but not too much',
    caption: 'A graph of 100 nodes in two communities: edges inside a community with probability $p_{\\mathrm{in}}$, across with $p_{\\mathrm{out}}$. Each node has 6 noisy features, the first shifted by $\\pm\\mu$ according to its community. The features are propagated $K$ times, $Z\\leftarrow(1-\\alpha)\\hat AZ+\\alpha X$; with $\\alpha=0$ this is the simplified graph convolution $\\hat A^KX$. A linear classifier is then fitted on 4 labeled nodes per community and tested on all the others.',
    missions: [
      { id: 'best', text: 'Without teleport, find a depth $K$ that classifies at least 98% of the nodes correctly.' },
      { id: 'collapse', text: 'Without teleport, push $K$ until the accuracy falls to 60% or less.' },
      { id: 'teleport', text: 'Keep $K$ at 48 or more and bring the accuracy back to at least 80% with the teleport.' }],
    build(api) {
      const st = { pin: 0.3, pout: 0.05, mu: 0.7, K: 1, a: 0, seed: 1 }, c1 = h('div'), c2 = h('div'); let ch1, ch2;
      const KS = [0, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64], stats = U.stats([['acc', 'Accuracy'], ['dir', 'Dirichlet energy kept'], ['lam', 'λ, second eigenvalue']]);
      const sweep = (S, a) => { const out = new Map(); let Z = S.X; for (let t = 0; t <= 64; t++) { if (KS.includes(t)) out.set(t, N9.accuracy(S, Z, 4, 6)); if (t < 64) { const d = Z[0].length; let cols = M.range(d, (q) => Z.map((z) => z[q])); cols = cols.map((c, q) => N9.prop(S.G, c).map((v, i) => (1 - a) * v + a * S.X[i][q])); Z = M.range(S.n, (i) => cols.map((c) => c[i])); } } return out; };
      let memo = {};
      const draw = () => { const key = [st.pin, st.pout, st.mu, st.seed].join(':'); if (memo.key !== key) memo = { key, S: N9.sbm33(50, st.pin, st.pout, st.mu, st.seed), sw: {} }; const S = memo.S;
        if (!memo.lam) memo.lam = N9.secondEig(S); if (!memo.sw[0]) memo.sw[0] = sweep(S, 0); if (!memo.sw[st.a]) memo.sw[st.a] = sweep(S, st.a);
        const Z = N9.propagate(S, st.K, st.a), acc = N9.accuracy(S, Z, 4, 6), dir = N9.dirichlet(S, Z) / N9.dirichlet(S, S.X);
        const o1 = { w: 400, h: 290, title: 'Accuracy against the depth of propagation', x: { label: 'propagation steps K', min: 0, max: 64 }, y: { label: 'accuracy on unlabeled nodes', min: 0.4, max: 1.02 }, hover: false,
          series: [{ name: 'no teleport', color: 1, width: 2.4, pts: KS.map((q) => [q, memo.sw[0].get(q)]), fn: T`$\hat A^KX$, then a linear classifier` }].concat(st.a > 0 ? [{ name: 'with teleport', color: 2, width: 2.4, pts: KS.map((q) => [q, memo.sw[st.a].get(q)]), fn: T`$K$ steps of $Z\leftarrow(1-\alpha)\hat AZ+\alpha X$, $\alpha=${tn(st.a)}$` }] : []),
          hlines: [{ y: 0.5, color: 'muted', fn: 'chance' }], marks: [{ x: st.K, y: acc, color: 'accent', fn: T`your $K=${st.K}$: ${pc(acc)}` }] };
        const pts = (c) => Z.map((z, i) => [z[0], z[1], i]).filter((p) => S.y[p[2]] === c).map((p) => [p[0], p[1]]), all = Z.flatMap((z) => [Math.abs(z[0]), Math.abs(z[1])]), ext = Math.max(1e-9, ...all) * 1.1;
        const o2 = { w: 400, h: 290, title: 'Node features after ' + st.K + ' step' + (st.K === 1 ? '' : 's'), x: { label: 'feature 1: carries the community', min: -ext, max: ext }, y: { label: 'feature 2: noise', min: -ext, max: ext }, hover: false,
          series: [{ name: 'community A', color: 1, mode: 'points', r: 4, pts: pts(1), fn: T`nodes with label $+1$` }, { name: 'community B', color: 2, mode: 'points', r: 4, pts: pts(-1), fn: T`nodes with label $-1$` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        stats.set({ acc: pc(acc), dir: dir < 1e-6 ? fmt(dir) : pc(dir), lam: tn(memo.lam, 3) });
        api.check('best', st.a === 0 && acc >= 0.98); api.check('collapse', st.a === 0 && acc <= 0.6); api.check('teleport', st.K >= 48 && st.a > 0 && acc >= 0.8); };
      api.el.append(U.groups(U.slider('smooth', { id: 'K', sym: 'K', label: 'propagation steps', min: 0, max: 64, step: 1, int: true, value: st.K }, (v) => { st.K = v; draw(); }),
        U.slider('smooth', { id: 'a', sym: T`\alpha`, label: 'teleport', min: 0, max: 0.3, step: 0.01, value: st.a }, (v) => { st.a = Math.round(v * 100) / 100; draw(); }),
        U.slider('smooth', { id: 'pin', label: 'Edge probability inside', min: 0.05, max: 0.5, step: 0.01, value: st.pin }, (v) => { st.pin = v; draw(); }),
        U.slider('smooth', { id: 'pout', label: 'Edge probability across', min: 0, max: 0.2, step: 0.01, value: st.pout }, (v) => { st.pout = v; draw(); }),
        U.slider('smooth', { id: 'mu', sym: T`\mu`, label: 'signal in the features', min: 0.2, max: 1.5, step: 0.05, value: st.mu }, (v) => { st.mu = v; draw(); }),
        U.button('New graph', () => { st.seed += 1; draw(); })), h('div', { class: 'ix-two' }, c1, c2), stats);
      draw(); } });

  /* ---------- 34. Learn the heat equation's solution operator ---------- */
  D.add('opfit', {
    title: 'Learn a solution operator',
    caption: 'Training pairs $(u_i,v_i)$: random periodic functions $u_i$ with modes up to 48, and $v_i$ the solution of the heat equation $\\partial_tv=\\partial_{xx}v$ at time $T$, both sampled on a grid and the outputs given noise $\\sigma$. A linear Fourier layer learns one multiplier per mode $|k|\\le k_{\\max}$ by least squares; a local 5-point filter learns 3 weights on the training grid. Both are tested on new inputs on a grid of your choice. The true operator multiplies mode $k$ by $e^{-4\\pi^2k^2T}$.',
    missions: [
      { id: 'few', text: 'With at most 4 training pairs, get the Fourier layer\u2019s error below 1% at the training resolution.' },
      { id: 'zeroshot', text: 'Train the Fourier layer on 32 points and test it on 256 points with error below 1%.' },
      { id: 'rough', text: 'With $T=0.0001$, so little smoothing, get the Fourier layer\u2019s error below 0.3%.' }],
    build(api) {
      const st = { model: 'fourier', N: 16, ntr: 32, nte: 32, km: 12, T: 0.001, s: 0.01, seed: 1 }, c1 = h('div'), c2 = h('div'); let ch1, ch2;
      const stats = U.stats([['err', 'Test error'], ['used', 'Modes learned'], ['nyq', 'Highest mode on the training grid']]);
      const mk = (N, n, seed, noise) => { const r = M.rng(seed), U0 = [], V = [], Vt = []; for (let i = 0; i < N; i++) { const f = N9.func34(48, 1.5, seed * 1000 + i); U0.push(N9.sampleF(f, n)); const v = N9.sampleF(f, n, (q) => N9.heat(q, st.T)); Vt.push(v); V.push(v.map((x) => x + noise * M.gauss(r))); } return { U: U0, V, Vt }; };
      const kmS = U.slider('opfit', { id: 'km', sym: T`k_{\max}`, label: 'Fourier modes learned', min: 1, max: 16, step: 1, int: true, value: st.km }, (v) => { st.km = v; draw(); });
      const draw = () => { const Tr = mk(st.N, st.ntr, st.seed, st.s), Te = mk(12, st.nte, 7777, 0), four = st.model === 'fourier', km = Math.min(st.km, st.ntr / 2);
        kmS.hidden = !four; kmS.input.max = st.ntr / 2; if (st.km > st.ntr / 2) { st.km = st.ntr / 2; kmS.set(st.km); }
        const Rh = four ? N9.fitModes(Tr.U, Tr.V, km) : null, w = four ? null : N9.fitStencil(Tr.U, Tr.V), Pr = Te.U.map((u) => (four ? N9.applyModes(u, Rh) : N9.stencil(u, w))), err = N9.relErr(Pr, Te.Vt);
        const xs = M.range(st.nte, (j) => j / st.nte), clo = (a) => a.concat([a[0]]), xx = xs.concat([1]), all = Te.U[0].concat(Te.Vt[0], Pr[0]), lo = Math.min(...all), hi = Math.max(...all), pad = 0.1 * (hi - lo || 1);
        const o1 = { w: 400, h: 290, title: 'A test input, the solution and the prediction', x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: lo - pad, max: hi + pad }, hover: false,
          series: [{ name: 'input', color: 'muted', width: 1.2, pts: xx.map((x, j) => [x, clo(Te.U[0])[j]]), fn: T`a new input $u$, sampled on ${st.nte} points` }, { name: 'true solution', color: 'muted', width: 5, pts: xx.map((x, j) => [x, clo(Te.Vt[0])[j]]), fn: T`$v(\cdot,T)$, $T=${fmt(st.T)}$` },
            { name: 'prediction', color: 1, width: 2.2, pts: xx.map((x, j) => [x, clo(Pr[0])[j]]), fn: four ? T`the learned Fourier layer, modes $|k|\le${km}$` : T`the learned 5-point filter, applied in grid units` }] };
        const K = Math.min(64, st.nte / 2), ks = M.range(K + 1, (q) => q), truth = ks.map((q) => [q, N9.heat(q, st.T)]);
        const learned = four ? ks.filter((q) => q <= km).map((q) => [q, Math.hypot(Rh[q].re, Rh[q].im)]) : ks.map((q) => [q, Math.abs(w[2] + 2 * w[1] * Math.cos(2 * Math.PI * q / st.nte) + 2 * w[0] * Math.cos(4 * Math.PI * q / st.nte))]);
        const o2 = { w: 400, h: 290, title: 'Multiplier for each mode', x: { label: 'mode k', min: 0, max: K }, y: { label: 'multiplier', min: 0, max: 1.15 }, hover: false,
          series: [{ name: 'true operator', color: 'muted', width: 4, pts: truth, fn: T`$e^{-4\pi^2k^2T}$` }, four ? { name: 'learned multipliers', color: 1, mode: 'points', r: 4, pts: learned, fn: T`$|\hat R(k)|$ for $k\le${km}$; zero above` } : { name: 'learned filter', color: 1, width: 2.2, pts: learned, fn: T`the 5-point filter's response on ${st.nte} points` }],
          vlines: [{ x: Math.min(K, st.ntr / 2), color: 'accent', fn: T`the highest mode the training grid of ${st.ntr} points can carry` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        stats.set({ err: pc(err), used: four ? String(km) : '3 weights', nyq: String(st.ntr / 2) });
        api.check('few', four && st.N <= 4 && st.nte === st.ntr && err < 0.01); api.check('zeroshot', four && st.ntr === 32 && st.nte === 256 && err < 0.01); api.check('rough', four && st.T <= 1.2e-4 && err < 0.003); };
      api.el.append(U.groups(U.select('opfit', { id: 'model', label: 'Model', value: st.model, options: [['fourier', 'Fourier layer'], ['local', 'local 5-point filter']] }, (v) => { st.model = v; draw(); }), kmS,
        U.slider('opfit', { id: 'T', sym: 'T', label: 'time of the heat flow', min: 0.0001, max: 0.01, log: true, value: st.T }, (v) => { st.T = v; draw(); }),
        U.slider('opfit', { id: 'N', label: 'Training pairs', min: 1, max: 64, step: 1, int: true, value: st.N }, (v) => { st.N = v; draw(); }),
        U.select('opfit', { id: 'ntr', label: 'Training grid', value: String(st.ntr), options: [16, 32, 64, 128].map((q) => [String(q), q + ' points']) }, (v) => { st.ntr = +v; draw(); }),
        U.select('opfit', { id: 'nte', label: 'Test grid', value: String(st.nte), options: [16, 32, 64, 128, 256, 512].map((q) => [String(q), q + ' points']) }, (v) => { st.nte = +v; draw(); }),
        U.slider('opfit', { id: 's', sym: T`\sigma`, label: 'noise in the outputs', min: 0, max: 0.1, step: 0.005, value: st.s }, (v) => { st.s = v; draw(); }),
        U.button('New training data', () => { st.seed += 1; draw(); })), h('div', { class: 'ix-two' }, c1, c2), stats);
      draw(); } });
})();
