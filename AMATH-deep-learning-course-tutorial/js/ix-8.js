/* Interactive illustrations, Part VIII: units 27 (definable networks), 28 (circuits) and 29 (regularity and
   complexity). Same kit and conventions as js/ix-1.js. Numerics are in js/num8.js (window.Num8). */
(() => {
  'use strict';
  const I = window.IX, M = window.MathX, P = window.Plot, T = String.raw;
  const lin = I.lin, logs = I.logs, num = I.num, tn = P.tn, N8 = window.Num8;
  const sel = (fig, o, k) => window.UI.select('ix-' + fig, o, () => k.redraw());
  const nice = (v) => String(+(+v).toPrecision(3));
  const sup = (v) => { if (!(v > 0) || !isFinite(v)) return T`\infty`; const e = Math.floor(Math.log10(v)); return Math.abs(e) < 4 ? num(v, 3) : T`10^{${e}}`; };

  /* 27.2 Tame against wild: intervals of constant sign as the inner weights are scaled up. */
  I.add('tame', (host, k) => {
    const NAME = { relu: 'ReLU', sigmoid: 'logistic sigmoid', tanh: 'tanh', gelu: 'GELU' }, TEX = { relu: T`\mathrm{ReLU}`, sigmoid: T`(\sigma-\tfrac12)`, tanh: T`\tanh`, gelu: T`\mathrm{GELU}` };
    const pick = sel('tame', { id: 'act', sym: T`\sigma`, label: 'activation', value: 'sigmoid', options: Object.keys(NAME).map((q) => [q, NAME[q]]) }, k);
    const kS = k.slider({ id: 'k', sym: 'k', label: 'units', min: 3, max: 8, step: 1, int: true, value: 6 }), sS = k.slider({ id: 's', sym: 's', label: 'scale of the inner weights', min: 1, max: 1000, log: true, value: 30 });
    let seed = 1; const nb = k.button('New network', () => { seed += 1; });
    k.row(pick, kS, sS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const SC = logs(1, 1000, 19), cache = {};
    const counts = (act, kk) => { const key = act + kk + ':' + seed; if (!cache[key]) { const Pn = N8.net27(kk, seed); cache[key] = SC.map((s) => N8.signIntervals(Pn, act, s)); } return cache[key]; };
    k.on(() => { const act = pick.val(), kk = kS.val(), s = sS.val(), Pn = N8.net27(kk, seed), f = N8.f27(Pn, act, s), g = N8.f27(Pn, 'sine', s), xs = lin(-1, 1, 1601);
      const fy = xs.map(f), gy = xs.map(g), nf = Math.max(1e-12, ...fy.map(Math.abs)), ng = Math.max(1e-12, ...gy.map(Math.abs)), A = counts(act, kk), Sn = counts('sine', kk), here = N8.signIntervals(Pn, act, s), hs = N8.signIntervals(Pn, 'sine', s);
      c1.set({ title: 'The two networks at scale s = ' + nice(s), x: { label: 'x', min: -1, max: 1 }, y: { label: 'value, scaled to a largest value of 1', min: -1.1, max: 1.1 },
        series: [{ name: NAME[act] + ' network', color: 1, width: 2.4, pts: xs.map((x, i) => [x, fy[i] / nf]), fn: T`$f(x)=\sum_{j=1}^{${kk}}a_j\,${TEX[act]}\bigl(s(w_jx+b_j)\bigr)$, divided by its largest value` },
          { name: 'sine network', color: 2, width: 1.2, dash: true, pts: xs.map((x, i) => [x, gy[i] / ng]), fn: T`the same weights with $\sin$ in place of $\sigma$` }], hlines: [{ y: 0, color: 'muted' }] });
      const hl = act === 'relu' ? [{ y: kk + 2, color: 'muted', fn: T`$k+2=${kk + 2}$: the most a ReLU network with $k$ units can have` }] : [];
      c2.set({ title: 'Intervals of constant sign on [-1, 1]', x: { label: 'scale s (log scale)', log: true, min: 1, max: 1000 }, y: { label: 'number of intervals (log scale)', log: true, min: 1, max: 3000 },
        series: [{ name: NAME[act] + ' network', color: 1, width: 2.4, mode: 'both', r: 3, pts: SC.map((v, i) => [v, A[i]]), fn: T`intervals of $[-1,1]$ on which $f$ keeps one sign, at 19 scales` },
          { name: 'sine network', color: 2, width: 2.2, mode: 'both', r: 3, pts: SC.map((v, i) => [v, Sn[i]]), fn: T`the same count for the sine network` }], hlines: hl,
        marks: [{ x: s, y: here, color: 'accent', fn: T`your scale: ${here} intervals` }] });
      out.say(T`At $s=${nice(s)}$ the ${NAME[act]} network has **${here}** intervals of constant sign on $[-1,1]$ and the sine network **${hs}**. From $s=1$ to $1000$ the ${NAME[act]} count stays between ${Math.min(...A)} and ${Math.max(...A)}${act === 'relu' ? ' (it cannot change at all: $\\mathrm{ReLU}(st)=s\\,\\mathrm{ReLU}(t)$)' : ''}, while the sine count grows from ${Sn[0]} to ${Sn[Sn.length - 1]}, roughly in proportion to $s$.`); });
  });

  /* 28.2 Gates as ReLU networks: exact for Boolean gates and maxima, approximate for products. */
  I.add('gates', (host, k) => {
    const G = N8.GATES, ORDER = ['and', 'or', 'xor', 'max', 'min', 'square', 'product'], TEXG = { and: T`x\wedge y`, or: T`x\vee y`, xor: T`x\oplus y`, max: T`\max(x,y)`, min: T`\min(x,y)`, square: 'x^2', product: 'xy' };
    const NET = { and: T`\mathrm{ReLU}(x+y-1)`, or: T`x+y-\mathrm{ReLU}(x+y-1)`, xor: T`x+y-2\,\mathrm{ReLU}(x+y-1)`, max: T`x+\mathrm{ReLU}(y-x)`, min: T`x-\mathrm{ReLU}(x-y)`, square: T`x-\sum_{s\le m}g_s(x)/4^s`, product: T`2f_m(\tfrac{x+y}2)-\tfrac12f_m(x)-\tfrac12f_m(y)` };
    const pick = sel('gates', { id: 'gate', label: 'gate', value: 'xor', options: ORDER.map((q) => [q, G[q].name]) }, k);
    const yS = k.slider({ id: 'y', sym: 'y', label: 'the other input', min: 0, max: 1, step: 0.05, value: 1 }), mS = k.slider({ id: 'm', sym: 'm', label: 'sawtooth layers', min: 1, max: 8, step: 1, int: true, value: 2 });
    k.row(pick, yS, mS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const digits = lin(0, 12, 49), mOf = (dg, c) => Math.max(1, Math.ceil(Math.log(c * Math.pow(10, dg)) / Math.log(4) - 1));
    k.on(() => { const key = pick.val(), g = G[key], y = yS.val(), m = mS.val(), xs = lin(0, 1, 401); yS.hidden = key === 'square'; mS.hidden = g.exact;
      const truth = g.bits ? [] : [{ name: 'the gate', color: 'muted', width: 6, pts: xs.map((x) => [x, g.f(x, y)]), fn: T`$${TEXG[key]}${key === 'square' ? '' : T`\text{ with }y=${tn(y)}`}$` }];
      const marks = g.bits && (y === 0 || y === 1) ? [0, 1].map((x) => ({ x, y: g.f(x, y), color: 'accent', label: tn(g.f(x, y)) })) : [];
      if (marks.length) Object.assign(marks[0], { name: 'the gate on bits', fn: T`$${TEXG[key]}$ at $x\in\{0,1\}$, $y=${y}$` });
      c1.set({ title: 'The ' + g.name + ' gate and its ReLU network', x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: -0.15, max: 1.25 },
        series: truth.concat([{ name: 'ReLU network', color: 1, width: 2.4, pts: xs.map((x) => [x, g.net(x, y, m)]), fn: T`$${NET[key]}$${g.exact ? '' : T`, $m=${m}$`}${key === 'square' ? '' : T`, at $y=${tn(y)}$`}` }]), marks });
      const ser = [{ name: 'AND, OR, XOR', color: 'muted', width: key === 'and' || key === 'or' || key === 'xor' ? 3.4 : 1.6, pts: digits.map((d) => [d, 1]), fn: 'one unit at any accuracy: exact on bits' },
        { name: 'maximum, minimum', color: 3, width: key === 'max' || key === 'min' ? 3.4 : 1.6, pts: digits.map((d) => [d, 3]), fn: 'three units: one ReLU and two to carry a value' },
        { name: 'square', color: 1, width: key === 'square' ? 3.4 : 1.6, pts: digits.map((d) => [d, 4 * mOf(d, 1)]), fn: T`$4m$ units, with $m$ the fewest layers for error $4^{-(m+1)}\le\varepsilon$` },
        { name: 'product', color: 2, width: key === 'product' ? 3.4 : 1.6, pts: digits.map((d) => [d, 12 * mOf(d, 3)]), fn: T`three squares: $12m$ units, error at most $3\cdot4^{-(m+1)}$` }];
      const err = N8.gateErr(key, m), dHere = g.exact ? 12 : Math.log10(1 / Math.max(err, 1e-12));
      c2.set({ title: 'Units needed against the accuracy', x: { label: 'digits of accuracy, log10(1/ε)', min: 0, max: 12 }, y: { label: 'units (log scale)', log: true, min: 0.8, max: 400 }, series: ser,
        marks: [{ x: Math.min(12, dHere), y: g.units(m), color: 'accent', fn: g.exact ? T`this gate: ${g.units(m)} unit${g.units(m) > 1 ? 's' : ''}, exact` : T`this gate with $m=${m}$: ${g.units(m)} units, error ${num(err, 3)}` }] });
      out.say(g.exact ? T`**${g.name}**: the ReLU network is exact${g.bits ? ' on bits' : ''}, with ${g.units(m)} unit${g.units(m) > 1 ? 's' : ''} in one layer, however much accuracy is asked for.${g.bits ? ' Between the bits the formula takes other values, which a circuit never feeds it.' : ''}`
        : T`**${g.name}** with $m=${m}$ sawtooth layers: largest error over the unit ${key === 'square' ? 'interval' : 'square'} ${num(err, 3)}, against the bound ${num((key === 'square' ? 1 : 3) * Math.pow(4, -(m + 1)), 3)}, with ${g.units(m)} units in ${g.layers(m)} layers. Each extra layer divides the error by 4: units grow like the number of digits.`); });
  });

  /* 28.3 Bellman-Ford as min-plus layers: the shortest-path tree after t rounds. */
  I.add('minplus', (host, k) => {
    const kS = k.slider({ id: 'k', sym: 'k', label: 'vertices', min: 4, max: 9, step: 1, int: true, value: 7 }), tS = k.slider({ id: 't', sym: 't', label: 'rounds', min: 0, max: 8, step: 1, int: true, value: 1 });
    let seed = 3; const nb = k.button('New graph', () => { seed += 1; });
    k.row(kS, tS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const kk = kS.val(), Gr = N8.graph(kk, seed), R = N8.bellman(Gr, 0), t = Math.min(tS.val(), kk - 1), D = R.D[t], Pr = R.P[t], fin = R.D[kk - 1], far = fin.indexOf(Math.max(...fin));
      const edges = Gr.E.map(([u, v]) => ({ color: 'muted', width: 1.2, pts: [Gr.pos[u], Gr.pos[v]] }));
      const tree = M.range(kk, (v) => v).filter((v) => Pr[v] >= 0).map((v) => ({ color: 1, width: 3.2, pts: [Gr.pos[Pr[v]], Gr.pos[v]] }));
      if (tree.length) Object.assign(tree[0], { name: 'shortest-path tree so far', fn: T`the edge $u\to v$ that attains $d_t(v)=\min_u\bigl(d_{t-1}(u)+w_{uv}\bigr)$, after $t=${t}$ rounds` });
      if (edges.length) Object.assign(edges[0], { name: 'edges', fn: T`ring edges of weight 1 to 5, chords of weight 6 to 14` });
      const reached = M.range(kk, (v) => v).filter((v) => isFinite(D[v]) && v > 0), wait = M.range(kk, (v) => v).filter((v) => !isFinite(D[v]));
      c1.set({ title: 'The graph after ' + t + ' round' + (t === 1 ? '' : 's'), x: { min: -1.73, max: 1.73 }, y: { min: -1.25, max: 1.25 }, hover: false,
        series: edges.concat(tree, [{ name: 'reached', color: 1, mode: 'points', r: 6, pts: reached.map((v) => Gr.pos[v]), fn: T`vertices with $d_t(v)<\infty$, labeled with $d_t(v)$` },
          { name: 'not reached yet', color: 'muted', mode: 'points', r: 6, pts: wait.map((v) => Gr.pos[v]), fn: T`$d_t(v)=\infty$: no path with at most $t$ edges` }]),
        marks: [{ x: Gr.pos[0][0], y: Gr.pos[0][1], color: 'accent', label: 'source', fn: 'the source s, at distance 0' }].concat(reached.map((v) => ({ x: Gr.pos[v][0], y: Gr.pos[v][1], color: 1, label: String(D[v]) }))) });
      const ts = M.range(kk, (q) => q), cap = Math.max(...fin) * 1.6;
      const lines = M.range(kk - 1, (j) => j + 1).map((v) => ({ color: v === far ? 2 : 'muted', width: v === far ? 2.6 : 1.3, mode: v === far ? 'both' : null, r: 3.5, pts: ts.filter((q) => isFinite(R.D[q][v])).map((q) => [q, R.D[q][v]]) }));
      const fl = lines[far - 1]; Object.assign(fl, { name: 'the farthest vertex', fn: T`$d_t(v)$ for the vertex at final distance ${fin[far]}, against $t$` });
      const other = lines.find((q, j) => j + 1 !== far); if (other) Object.assign(other, { name: 'other vertices', fn: T`$d_t(v)$ for the others` });
      c2.set({ title: 'Distances after each round', x: { label: 'round t', min: 0, max: kk - 1 }, y: { label: 'distance from the source', min: 0, max: cap }, series: lines, vlines: [{ x: t, color: 'accent', fn: T`your round, $t=${t}$` }] });
      const done = M.range(kk, (v) => v).filter((v) => D[v] === fin[v]).length, last = R.D.findIndex((d) => d.every((v, i) => v === fin[i])), lay = (kk - 2) * Math.ceil(Math.log2(kk)), units = (kk - 2) * kk * (kk - 1) * (2 + Math.ceil(Math.log2(kk)));
      out.say(T`After $t=${t}$ round${t === 1 ? '' : 's'}, **${done} of ${kk}** distances are final; all of them are after ${last} round${last === 1 ? '' : 's'}, within the $k-1=${kk - 1}$ the theorem allows. Each round is a min-plus layer: as a ReLU network the whole computation has about ${lay} layers of pairwise minima and ${units.toLocaleString('en-US')} units, and it is exact.`); });
  });

  /* 28.4 Power iteration: error against steps, and the size of the compiled network against the generic rate. */
  I.add('powerit', (host, k) => {
    const rS = k.slider({ id: 'r', sym: T`|\lambda_2/\lambda_1|`, label: 'gap ratio', min: 0.2, max: 0.97, step: 0.01, value: 0.8 }), kS = k.slider({ id: 'k', sym: 'k', label: 'matrix size', min: 3, max: 12, step: 1, int: true, value: 5 });
    let seed = 1; const nb = k.button('New matrix', () => { seed += 1; });
    k.row(rS, kS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const TM = 150, DG = lin(1, 14, 53);
    k.on(() => { const r = rS.val(), kk = kS.val(), S = N8.symMat(kk, r, seed), E = N8.powerIt(S, TM), C = Math.max(1e-16, E[0]);
      const steps = (eps) => { const i = E.findIndex((e) => e <= eps); return i >= 0 ? i : Math.ceil(Math.log(eps / C) / (2 * Math.log(r))); };
      const prods = kk * kk + 2 * kk + 6, units = (dg) => { const eps = Math.pow(10, -dg), Ts = Math.max(1, steps(eps)); return 12 * prods * Ts * (Math.log2(4 * Ts / eps) + 4 * Ts); };
      c1.set({ title: 'Power iteration on a random symmetric matrix', x: { label: 'steps T', min: 0, max: TM }, y: { label: 'error (log scale)', log: true, min: 1e-16, max: 10 },
        series: [{ name: 'error', color: 1, width: 2.4, pts: E.map((e, t) => [t, Math.max(1e-16, e)]), fn: T`$|v_T^\top Av_T-\lambda_1|$ for a $${kk}\times${kk}$ matrix with $\lambda_1=1$, $\lambda_2=${tn(r)}$` },
          { name: 'prediction', color: 'muted', width: 1.6, dash: true, pts: lin(0, TM, 61).map((t) => [t, Math.max(1e-16, C * Math.pow(r, 2 * t))]), fn: T`$C\,|\lambda_2/\lambda_1|^{2T}$` }] });
      const gen = (dg) => Math.pow(10, dg * kk * (kk + 1) / 2), gen2 = (dg) => Math.pow(10, dg * kk * (kk + 1) / 4);
      c2.set({ title: 'Network size against the accuracy, up to constants', x: { label: 'digits of accuracy, log10(1/ε)', min: 1, max: 14 }, y: { label: 'parameters (log scale)', log: true, min: 1, max: 1e40 },
        series: [{ name: 'power iteration, compiled', color: 1, width: 2.6, pts: DG.map((d) => [d, units(d)]), fn: T`$12\times$ products per step $\times$ steps $\times$ bits per gate, $\ell=\log_2(4T/\varepsilon)+4T$` },
          { name: 'generic Lipschitz rate', color: 2, width: 2.2, pts: DG.map((d) => [d, Math.min(1e60, gen(d))]), fn: T`$\varepsilon^{-k(k+1)/2}$: the entries of a symmetric matrix as $${kk * (kk + 1) / 2}$ variables` },
          { name: 'generic, very deep', color: 2, width: 1.6, dash: true, pts: DG.map((d) => [d, Math.min(1e60, gen2(d))]), fn: T`$\varepsilon^{-k(k+1)/4}$, the most depth can gain` }],
        marks: [{ x: 6, y: units(6), color: 'accent', fn: T`accuracy $10^{-6}$: about $${sup(units(6))}$` }] });
      const t6 = steps(1e-6);
      out.say(T`The error falls by $|\lambda_2/\lambda_1|^2=${tn(r * r, 3)}$ per step and reaches $10^{-6}$ after **${t6}** steps. At that accuracy the compiled network has about $${sup(units(6))}$ parameters, up to a constant factor, against $${sup(gen(6))}$ for the generic Lipschitz rate in ${kk * (kk + 1) / 2} variables. Closing the gap ratio toward 1 slows the iteration, but only through the logarithm.`); });
  });

  /* 29.3 Interpolating x^alpha on equal and on graded pieces. */
  I.add('knots', (host, k) => {
    const aS = k.slider({ id: 'a', sym: T`\alpha`, label: 'power', min: 0.1, max: 0.9, step: 0.05, value: 0.5 }), pS = k.slider({ id: 'p', sym: 'p', label: 'grading', min: 1, max: 10, step: 0.5, value: 2 }),
      nS = k.slider({ id: 'n', sym: 'n', label: 'pieces', min: 2, max: 64, log: true, int: true, value: 8 });
    k.row(aS, pS, nS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const NS = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
    k.on(() => { const al = aS.val(), p = pS.val(), n = nS.val(), kg = N8.graded(n, p), ku = N8.graded(n, 1), xs = lin(0, 1, 801), f = (x) => Math.pow(x, al);
      const ip = (kn) => (x) => { let i = 1; while (i < kn.length - 1 && kn[i] < x) i++; const a = kn[i - 1], b = kn[i]; return f(a) + (f(b) - f(a)) * (x - a) / (b - a); };
      const gi = ip(kg), ui = ip(ku);
      c1.set({ title: 'x^α and two interpolants with n = ' + n + ' pieces', x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: 0, max: 1.05 },
        series: [{ name: 'target', color: 'ink', width: 1.6, pts: xs.map((x) => [x, f(x)]), fn: T`$x^{${tn(al)}}$` },
          { name: 'equal pieces', color: 2, width: 2, dash: true, pts: xs.map((x) => [x, ui(x)]), fn: T`linear interpolation at $x_i=i/n$` },
          { name: 'graded pieces', color: 1, width: 2.4, pts: xs.map((x) => [x, gi(x)]), fn: T`linear interpolation at $x_i=(i/n)^{${tn(p)}}$` },
          { name: 'graded knots', color: 1, mode: 'points', r: 3.5, pts: kg.map((x) => [x, f(x)]) }] });
      const eu = NS.map((m) => N8.powErr(al, N8.graded(m, 1))), eg = NS.map((m) => N8.powErr(al, N8.graded(m, p))), eh = N8.powErr(al, kg), uh = N8.powErr(al, ku);
      c2.set({ title: 'Largest error against the number of pieces', x: { label: 'pieces n (log scale)', log: true, min: 2, max: 1024 }, y: { label: 'largest error (log scale)', log: true, min: 1e-7, max: 1 },
        series: [{ name: 'equal pieces', color: 2, width: 2.2, mode: 'both', r: 3, pts: NS.map((m, i) => [m, eu[i]]), fn: T`$\|x^\alpha-g_n\|_\infty$ with $x_i=i/n$` },
          { name: 'graded pieces', color: 1, width: 2.4, mode: 'both', r: 3, pts: NS.map((m, i) => [m, eg[i]]), fn: T`the same with $x_i=(i/n)^{${tn(p)}}$` },
          { name: 'slope -α', color: 'muted', width: 1.4, dash: true, pts: [[2, eu[0]], [1024, eu[0] * Math.pow(512, -al)]], fn: T`$n^{-\alpha}$, the rate of equal pieces` },
          { name: 'slope -2', color: 'muted', width: 1.4, dash: true, pts: [[2, 0.5 * eu[0]], [1024, 0.5 * eu[0] / 262144]], fn: T`$n^{-2}$, the rate of a function with two derivatives` }],
        marks: [{ x: n, y: eh, color: 'accent', fn: T`graded, $n=${n}$: error ${num(eh, 3)}` }] });
      const sg = N8.slope(NS.slice(3), eg.slice(3)), need = 2 / al;
      out.say(T`With $n=${n}$ pieces the error is ${num(uh, 3)} on equal pieces and **${num(eh, 3)}** on graded ones. Measured from $n=16$ to $1024$, the graded error falls like $n^{${num(sg, 2)}}$; the theory predicts $n^{-\min(p\alpha,\,2)}=n^{${num(-Math.min(p * al, 2), 2)}}$, so the rate of a smooth function needs $p\ge2/\alpha=${nice(need)}$.`); });
  });

  /* 29.4 What accuracy costs in each regime, as orders of growth. */
  I.add('regrates', (host, k) => {
    const dS = k.slider({ id: 'd', sym: 'd', label: 'input dimension', min: 1, max: 20, step: 1, int: true, value: 8 }), sS = k.slider({ id: 's', sym: 's', label: 'smoothness', min: 1, max: 8, step: 0.5, value: 3 });
    k.row(dS, sS); const out0 = k.chart({}), out = k.read(), XS = logs(10, 1e12, 89);
    k.on(() => { const d = dS.val(), s = sS.val(), L = (x) => Math.log(x);
      const R = [['continuous, shallow', 2, 2.2, false, (x) => Math.pow(x, d), T`$\varepsilon^{-d}$: Lipschitz targets, one value per cell of a grid`],
        ['continuous, very deep', 2, 1.6, true, (x) => Math.pow(x, d / 2), T`$\varepsilon^{-d/2}$: the most depth gains for ReLU`],
        ['Sobolev, smoothness s', 1, 2.4, false, (x) => Math.pow(x, d / s), T`$\varepsilon^{-d/s}$, with $s=${tn(s)}$`],
        ['Barron class', 3, 2.2, false, (x) => x * x, T`$\varepsilon^{-2}$ in $L^2$, in any dimension`],
        ['analytic', 'ink', 2.4, false, (x) => Math.pow(L(x), d + 1), T`$\bigl(\log(1/\varepsilon)\bigr)^{d+1}$, holomorphic targets`]];
      out0.set({ title: 'Parameters needed for accuracy ε, constants set to 1', x: { label: '1/ε (log scale)', log: true, min: 10, max: 1e12 }, y: { label: 'parameters (log scale)', log: true, min: 1, max: 1e40 },
        series: R.map((q) => ({ name: q[0], color: q[1], width: q[2], dash: q[3], pts: XS.map((x) => [x, Math.min(1e60, q[4](x))]), fn: q[5] })), vlines: [{ x: 1000, color: 'accent', fn: T`accuracy $\varepsilon=10^{-3}$` }] });
      const at = R.map((q) => q[0] + ' ' + T`$${sup(q[4](1000))}$`).join('; ');
      out.say(T`At accuracy $10^{-3}$ in dimension $d=${d}$: ${at}. The first three curves are straight lines whose slope grows with $d$; the analytic curve bends over, since it grows like a power of the number of digits, not of $1/\varepsilon$.`); });
  });
})();
