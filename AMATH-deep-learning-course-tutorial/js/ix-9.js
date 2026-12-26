/* Interactive illustrations, Part IX: units 30 (convolutional networks), 31 (recurrent networks and state space
   models), 32 (transformers), 33 (graph neural networks) and 34 (neural operators). Same kit and conventions as
   js/ix-1.js. Numerics are in js/num9.js (window.Num9). */
(() => {
  'use strict';
  const I = window.IX, M = window.MathX, P = window.Plot, T = String.raw;
  const lin = I.lin, logs = I.logs, num = I.num, tn = P.tn, N9 = window.Num9;
  const sel = (fig, o, k) => window.UI.select('ix-' + fig, o, () => k.redraw());
  const nice = (v) => String(+(+v).toPrecision(3));
  const pct = (v) => (v >= 0.995 ? Math.round(100 * v) : +(100 * v).toPrecision(2)) + '%';
  const sci = (v) => { if (!(v > 0)) return '0'; if (v >= 1e-3) return String(+v.toPrecision(3)); const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return T`${+m.toFixed(1)}\times10^{${e}}`; };
  const ORD = { 1: 'sample', 2: 'second sample', 4: 'fourth sample', 8: 'eighth sample' };

  /* 30.2 Receptive field against effective receptive field. */
  I.add('receptive', (host, k) => {
    const NAME = { avg: 'averaging', tri: 'triangular', skew: 'decaying' };
    const pick = sel('receptive', { id: 'w', label: 'filter', value: 'avg', options: [['avg', 'averaging: equal weights'], ['tri', 'triangular: heavier in the middle'], ['skew', 'decaying: heavier at the start']] }, k);
    const kS = k.slider({ id: 'k', sym: 'k', label: 'filter width', min: 2, max: 7, step: 1, int: true, value: 3 }), LS = k.slider({ id: 'L', sym: 'L', label: 'layers', min: 1, max: 40, step: 1, int: true, value: 12 });
    k.row(pick, kS, LS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    k.on(() => { const kk = kS.val(), L = LS.val(), w = N9.filt30[pick.val()](kk), mo = N9.moments(w), sd1 = Math.sqrt(mo.v);
      const Ls = M.range(40, (i) => i + 1), win = []; let pp = [1], p = null;
      Ls.forEach((l) => { const q = new Array(pp.length + kk - 1).fill(0); for (let i = 0; i < pp.length; i++) for (let j = 0; j < kk; j++) q[i + j] += pp[i] * w[j]; pp = q; win.push(N9.window(pp, 0.9)); if (l === L) p = pp; });
      const W = win[L - 1], rf = p.length, sd = sd1 * Math.sqrt(L);
      const gauss = lin(0, rf - 1, 241).map((j) => [j, Math.exp(-((j - L * mo.mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI))]);
      c1.set({ title: 'Weight of each input after ' + L + ' layer' + (L > 1 ? 's' : ''), x: { label: 'offset j of the input', min: 0, max: Math.max(1, rf - 1) }, y: { label: 'weight of input i − j on output i', min: 0, max: Math.max(...p) * 1.18 },
        series: [{ name: 'weight', color: 1, width: 2.2, mode: rf <= 50 ? 'both' : null, r: 2.5, pts: p.map((v, j) => [j, v]), fn: T`$(w^{*L})_j$: the ${NAME[pick.val()]} filter of width $${kk}$, convolved with itself $L=${L}$ times` },
          { name: 'normal approximation', color: 'muted', width: 1.6, dash: true, pts: gauss, fn: T`density of $N(L\mu,L\sigma^2)$, $\mu=${tn(mo.mu)}$, $\sigma^2=${tn(mo.v)}$` }],
        vlines: [{ x: W.a, color: 'accent', fn: T`the window holding 90% of the weight, offsets ${W.a} to ${W.b}` }, { x: W.b, color: 'accent' }] });
      const top = (kk - 1) * 40 + 1;
      c2.set({ title: 'Receptive field and effective width', x: { label: 'layers L', min: 1, max: 40 }, y: { label: 'number of inputs', min: 0, max: top },
        series: [{ name: 'receptive field', color: 2, width: 2.2, pts: Ls.map((l) => [l, (kk - 1) * l + 1]), fn: T`$(k-1)L+1$: every input that can affect the output` },
          { name: '90% window', color: 1, width: 2.4, pts: Ls.map((l, i) => [l, win[i].width]), fn: 'the central window holding 90% of the weight, 5% cut from each end' },
          { name: 'central limit prediction', color: 'muted', width: 1.6, dash: true, pts: Ls.map((l) => [l, Math.min((kk - 1) * l + 1, 2 * 1.645 * sd1 * Math.sqrt(l))]), fn: T`$2\times1.645\,\sigma\sqrt L$` }],
        marks: [{ x: L, y: W.width, color: 'accent', fn: T`your $L=${L}$: ${W.width} of ${rf} inputs` }] });
      out.say(T`After $L=${L}$ layers the receptive field has **${rf}** inputs, but 90% of the weight lies on **${W.width}** of them (${Math.round(100 * W.width / rf)}%). The central limit theorem predicts a window of about $2\times1.645\,\sigma\sqrt L\approx${tn(2 * 1.645 * sd, 1)}$. The receptive field grows like $L$ and the effective one like $\sqrt L$, so the share of the field that matters keeps shrinking.`); });
  });

  /* 30.3 A stride folds frequencies; a blur first removes the ones that would fold. */
  I.add('aliasing', (host, k) => {
    const n = 64, BL = { none: 'no blur', box: 'box filter [1, 1]/2', binom3: 'binomial [1, 2, 1]/4', binom5: 'binomial [1, 4, 6, 4, 1]/16' };
    const fS = k.slider({ id: 'f', sym: 'f', label: 'input frequency', min: 0, max: 32, step: 1, int: true, value: 27 });
    const sS = sel('aliasing', { id: 's', sym: 's', label: 'stride', value: '2', options: [['1', '1: keep every sample'], ['2', '2'], ['4', '4'], ['8', '8']] }, k);
    const pick = sel('aliasing', { id: 'blur', label: 'blur before the stride', value: 'none', options: Object.keys(BL).map((q) => [q, BL[q]]) }, k);
    k.row(fS, sS, pick); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const phi = 0.4;
    k.on(() => { const f = fS.val(), s = +sS.val(), b = N9.blurs[pick.val()], B = N9.resp(b, f, n), A = B.abs, psi = phi + B.arg, Fo = N9.fold(f, n, s), m = n / s, nyq = m / 2;
      const ts = lin(0, n - 1, 641), kept = M.range(m, (i) => i * s), psiA = Fo.flip ? -psi : psi;
      c1.set({ title: 'The signal and the samples a stride of ' + s + ' keeps', x: { label: 'sample index j', min: 0, max: n - 1 }, y: { label: 'value', min: -1.15, max: 1.15 },
        series: [{ name: 'signal after the blur', color: 1, width: 1.4, pts: ts.map((t) => [t, A * Math.cos(2 * Math.PI * f * t / n + psi)]), fn: T`$|\hat b(f)|\cos(2\pi fj/64+\varphi)$, $f=${f}$, with the blur's gain $|\hat b(f)|=${tn(A)}$` },
          { name: 'kept samples', color: 2, mode: 'points', r: 4.5, pts: kept.map((j) => [j, A * Math.cos(2 * Math.PI * f * j / n + psi)]), fn: T`$j=0,${s},${2 * s},\dots$: every ${ORD[s]}` },
          { name: 'what the samples look like', color: 3, width: 2, dash: true, pts: ts.map((t) => [t, A * Math.cos(2 * Math.PI * Fo.f * t / n + psiA)]), fn: T`the slowest cosine through the kept samples: frequency $${Fo.f}$` }] });
      const fs = M.range(33, (q) => q), gain = fs.map((q) => N9.resp(b, q, n).abs), low = fs.filter((q) => q <= nyq), high = fs.filter((q) => q >= nyq);
      const ser = [{ name: 'kept as it is', color: 1, width: 2.4, pts: low.map((q) => [q, gain[q]]), fn: T`$|\hat b(f)|$ for $f\le n/(2s)=${nyq}$` }];
      if (high.length > 1) ser.push({ name: 'folded by the stride', color: 2, width: 3, pts: high.map((q) => [q, gain[q]]), fn: T`$|\hat b(f)|$ for $f>${nyq}$: after the stride these reappear as lower frequencies` });
      c2.set({ title: 'What the blur lets through', x: { label: 'input frequency f', min: 0, max: 32 }, y: { label: 'gain of the blur', min: 0, max: 1.1 }, series: ser,
        vlines: s > 1 ? [{ x: nyq, color: 'accent', fn: T`the Nyquist frequency of the subsampled signal, $n/(2s)=${nyq}$` }] : [],
        marks: [{ x: f, y: A, color: 'accent', fn: T`your frequency: gain ${tn(A)}` }] });
      const folds = f > nyq;
      out.say(folds ? T`Frequency $f=${f}$ with stride ${s}: the ${m} kept samples are those of a cosine of frequency **${Fo.f}**. Above the Nyquist frequency ${nyq} of the subsampled signal, $f$ cannot be told apart from $|f-${m}j|$ for whole numbers $j$, and the smallest of these is ${Fo.f}. ${pick.val() === 'none' ? 'With no blur, all of its amplitude is aliased.' : A < 0.05 ? 'The blur has removed it almost entirely first: ' + pct(A) + ' of its amplitude survives.' : pct(A) + ' of its amplitude survives the blur, and all of that is aliased.'}`
        : T`Frequency $f=${f}$ is at most the Nyquist frequency $n/(2s)=${nyq}$ of the subsampled signal, so the ${m} kept samples show it as it is. ${s === 1 ? 'With stride 1 nothing is folded.' : 'Raise $f$ past ' + nyq + ' to see it fold.'}`); });
  });

  /* 30.4 The Fourier modulus moves under a small dilation; first-order scattering coefficients barely do. */
  I.add('deform', (host, k) => {
    const xiS = k.slider({ id: 'xi', sym: T`\xi`, label: 'frequency of the burst', min: 4, max: 160, step: 1, int: true, value: 80 }), eS = k.slider({ id: 'e', sym: T`\epsilon`, label: 'dilation', min: 0, max: 0.25, step: 0.005, value: 0.05 });
    k.row(xiS, eS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const B = N9.bands(1), EPS = lin(0, 0.25, 26), cache = {};
    const curves = (xi) => { if (!cache[xi]) { const x0 = N9.burst(xi, 0), F0 = N9.fourierMod(x0), S0 = N9.scat1(x0, B); cache[xi] = { F0, S0, d: EPS.map((e) => { const x = N9.burst(xi, e); return [N9.relDist(F0, N9.fourierMod(x)), N9.relDist(S0, N9.scat1(x, B))]; }) }; } return cache[xi]; };
    k.on(() => { const xi = xiS.val(), e = eS.val(), C = curves(xi), x = N9.burst(xi, e), F = N9.fourierMod(x), dF = N9.relDist(C.F0, F), dS = N9.relDist(C.S0, N9.scat1(x, B));
      const kmax = Math.min(512, Math.round(xi * 1.5 + 25)), m0 = Math.max(...C.F0), m1 = Math.max(...F), ks = M.range(kmax + 1, (q) => q);
      c1.set({ title: 'Fourier modulus near the burst', x: { label: 'frequency k, cycles per signal', min: 0, max: kmax }, y: { label: 'modulus, largest value 1', min: 0, max: 1.12 },
        series: [{ name: 'original', color: 1, width: 2.2, pts: ks.map((q) => [q, C.F0[q] / m0]), fn: T`$|\hat x_k|$ for a burst oscillating at $\xi=${xi}$` },
          { name: 'dilated', color: 2, width: 2, dash: true, pts: ks.map((q) => [q, F[q] / m1]), fn: T`$|\widehat{L_\tau x}_k|$ for $L_\tau x(u)=x\bigl(u/(1+\epsilon)\bigr)$, $1+\epsilon=${tn(1 + e, 3)}$` }] });
      c2.set({ title: 'How much each representation changes', x: { label: 'dilation ε', min: 0, max: 0.25 }, y: { label: 'change, both scaled to norm 1', min: 0, max: 1.55 },
        series: [{ name: 'Fourier modulus', color: 2, width: 2.4, pts: EPS.map((v, i) => [v, C.d[i][0]]), fn: T`$\bigl\||\widehat{L_\tau x}|-|\hat x|\bigr\|$ after scaling each to norm 1` },
          { name: 'first-order scattering', color: 1, width: 2.4, pts: EPS.map((v, i) => [v, C.d[i][1]]), fn: T`the same for the averages $\overline{|x*\psi_j|}$, one wavelet per octave` }],
        hlines: [{ y: Math.SQRT2, color: 'muted', fn: T`$\sqrt2$: two unit vectors with no overlap at all` }],
        marks: [{ x: e, y: dF, color: 'accent', name: 'your dilation', fn: T`$\epsilon=${tn(e, 3)}$ on both curves` }, { x: e, y: dS, color: 'accent' }] });
      const shift = xi * e / (1 + e);
      out.say(T`A dilation by $1+\epsilon=${tn(1 + e, 3)}$ moves the peak at $\xi=${xi}$ by about ${tn(shift, 1)} cycles, against a peak width of about 2.7 cycles: the Fourier moduli differ by **${tn(dF)}** ($\sqrt2\approx1.41$ means no overlap). The scattering coefficients change by **${tn(dS)}**, roughly in proportion to $\epsilon$ and whatever the frequency, because each wavelet averages over a band as wide as an octave.`); });
  });

  /* 31.3 Fitting memory kernels with sums of decaying exponentials. */
  I.add('memkernel', (host, k) => {
    const NAME = { exp: 'exponential memory', power: 'power-law memory', delay: 'a delay of 40 steps' }, TEX = { exp: T`e^{-k/20}`, power: T`(1+k/2)^{-1.2}`, delay: T`e^{-(k-40)^2/32}` };
    const pick = sel('memkernel', { id: 'tgt', label: 'target memory', value: 'power', options: Object.keys(NAME).map((q) => [q, NAME[q]]) }, k);
    const mS = k.slider({ id: 'm', sym: 'm', label: 'number of exponentials', min: 1, max: 12, step: 1, int: true, value: 4 }), tS = k.slider({ id: 'tau', sym: T`\tau_{\max}`, label: 'longest time constant', min: 2, max: 2000, log: true, value: 20 });
    k.row(pick, mS, tS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const TG = logs(2, 2000, 31), cache = {};
    k.on(() => { const kind = pick.val(), y = N9.target31(kind), m = mS.val(), tm = tS.val(), F = N9.fitExp(y, m, tm), K = 150, ks = M.range(K + 1, (q) => q);
      c1.set({ title: 'The target memory and its best fit', x: { label: 'lag k', min: 0, max: K }, y: { label: 'weight of the input k steps back', min: -0.3, max: 1.1 },
        series: [{ name: 'target', color: 'muted', width: 5, pts: ks.map((q) => [q, y[q]]), fn: T`$\rho_k=${TEX[kind]}$` },
          { name: 'best fit', color: 1, width: 2.2, pts: ks.map((q) => [q, F.fit[q]]), fn: T`$\sum_{i=1}^{${m}}c_ie^{-k/\tau_i}$, time constants from 1 to $${nice(tm)}$, least squares on $k<300$` }], hlines: [{ y: 0, color: 'muted' }] });
      const key = kind + ':' + m; if (!cache[key]) cache[key] = { a: TG.map((t) => N9.fitExp(y, m, t).err), b: TG.map((t) => N9.fitExp(y, 12, t).err) }; const E = cache[key];
      c2.set({ title: 'Error of the best fit', x: { label: 'longest time constant (log scale)', log: true, min: 2, max: 2000 }, y: { label: 'relative error (log scale)', log: true, min: 1e-4, max: 2 },
        series: [{ name: m + ' exponential' + (m > 1 ? 's' : ''), color: 1, width: 2.4, pts: TG.map((t, i) => [t, Math.max(1e-4, E.a[i])]), fn: T`$\|\rho-\hat\rho\|/\|\rho\|$ with $m=${m}$` },
          { name: '12 exponentials', color: 2, width: 1.6, dash: true, pts: TG.map((t, i) => [t, Math.max(1e-4, E.b[i])]), fn: T`the same with $m=12$` }],
        marks: [{ x: tm, y: Math.max(1e-4, F.err), color: 'accent', fn: T`your setting: error ${num(F.err, 3)}` }] });
      const lam = Math.exp(-1 / tm), tail = kind === 'delay' ? T`Decaying exponentials cannot put a bump at lag 40: the error stays near ${num(F.err, 2)} whatever the time constants. A delay needs oscillating modes, complex eigenvalues, which is one reason S4 and the LRU use complex diagonal states.`
        : kind === 'exp' ? T`The target has time constant 20, and the fit becomes exact once $\tau_{\max}$ reaches it.`
        : T`The power law keeps weight on long lags, so the fit improves until $\tau_{\max}$ is comparable to the window of 300 steps: long memory needs eigenvalues close to 1.`;
      out.say(T`With ${m} exponential${m > 1 ? 's' : ''} and longest time constant $\tau_{\max}=${nice(tm)}$, the largest eigenvalue of the recurrence is $e^{-1/\tau_{\max}}=${tn(lam, 4)}$ and the relative error is **${num(F.err, 3)}**. ${tail}`); });
  });

  /* 31.4 HiPPO-LegS: the whole past rebuilt from N numbers. */
  I.add('hippo', (host, k) => {
    const NAME = { smooth: 'smooth', step: 'steps', chirp: 'rising frequency' };
    const pick = sel('hippo', { id: 'sig', label: 'signal', value: 'chirp', options: Object.keys(NAME).map((q) => [q, NAME[q]]) }, k);
    const NS = k.slider({ id: 'N', sym: 'N', label: 'state size', min: 1, max: 64, step: 1, int: true, value: 32 }), tS = k.slider({ id: 't', sym: 't', label: 'time of reading', min: 0.05, max: 1, step: 0.01, value: 1 });
    k.row(pick, NS, tS); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const cache = {}, get = (s) => { if (!cache[s]) { const u = N9.signal31(s); cache[s] = { u, C: N9.legsRun(u) }; } return cache[s]; };
    k.on(() => { const s = pick.val(), D = get(s), N = NS.val(), ki = Math.max(1, Math.round(tS.val() * N9.STEPS)), t = ki / N9.STEPS, c = D.C[ki - 1], E = N9.legsErrors(D.u, c, t);
      c1.set({ title: 'The past, rebuilt from ' + N + ' number' + (N > 1 ? 's' : ''), x: { label: 'time s', min: 0, max: 1 }, y: { label: 'value', min: -1.7, max: 1.7 },
        series: [{ name: 'signal', color: 'muted', width: 4, pts: lin(0, 1, 501).map((v) => [v, D.u(v)]), fn: T`the input $u(s)$, a signal with ${NAME[s]}` },
          { name: 'rebuilt from the state', color: 1, width: 2.2, pts: lin(0, t, 401).map((v) => [v, N9.legsRebuild(c, N, t, v)]), fn: T`$\sum_{n<${N}}c_n(t)\,g_n(s)$, with $c(t)$ from the HiPPO-LegS recurrence at $t=${tn(t)}$` }],
        vlines: [{ x: t, color: 'accent', fn: T`the time of reading, $t=${tn(t)}$: what comes later has not been read yet` }] });
      c2.set({ title: 'Error against the state size', x: { label: 'state size N', min: 1, max: 64 }, y: { label: 'relative error (log scale)', log: true, min: 1e-4, max: 2 },
        series: [{ name: 'error', color: 1, width: 2.4, pts: E.map((v, i) => [i + 1, Math.max(1e-4, v)]), fn: T`root-mean-square error of the rebuilt past on $[0,t]$, relative to the signal` }],
        marks: [{ x: N, y: Math.max(1e-4, E[N - 1]), color: 'accent', fn: T`your $N=${N}$: error ${num(E[N - 1], 3)}` }] });
      const nOK = E.findIndex((v) => v < 0.1) + 1;
      out.say(T`At $t=${tn(t)}$ the state holds $N=${N}$ numbers, updated once per step by a fixed linear recurrence. They rebuild the whole past $[0,${tn(t)}]$ with relative error **${num(E[N - 1], 3)}**. ${s === 'step' ? 'Jumps are hard for polynomials: the error falls slowly with $N$, with overshoots next to each jump.' : s === 'chirp' ? (E[N - 1] >= 0.1 ? 'The error stays large until $N$ is enough for the fastest oscillation seen so far' + (nOK ? ', about $N=' + nOK + '$ here' : '') + ', then drops fast: try a larger $N$ or an earlier time of reading.' : 'That is enough for the fastest oscillation seen so far; below about $N=' + nOK + '$ the error stays large, and an earlier time of reading needs fewer numbers.') : 'For a smooth signal the error falls very fast once $N$ passes the number of oscillations.'}`); });
  });

  /* 32.1 Attention as a Nadaraya-Watson kernel smoother on the circle. */
  I.add('attnkernel', (host, k) => {
    const bS = k.slider({ id: 'b', sym: T`\beta`, label: 'inverse temperature', min: 0.3, max: 300, log: true, value: 3 }), nS = k.slider({ id: 'n', sym: 'n', label: 'keys', min: 8, max: 128, step: 1, int: true, value: 32 }), sS = k.slider({ id: 's', sym: T`\sigma`, label: 'noise in the values', min: 0, max: 1, step: 0.05, value: 0.3 });
    let seed = 1; const nb = k.button('New sample', () => { seed += 1; });
    k.row(bS, nS, sS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const BG = logs(0.3, 300, 41);
    k.on(() => { const b = bS.val(), n = nS.val(), s = sS.val(), K = N9.keys32(n, s, seed), th = lin(-Math.PI, Math.PI, 361), e = N9.err32(K, b), errs = BG.map((v) => N9.err32(K, v)), ib = errs.indexOf(Math.min(...errs));
      c1.set({ title: 'Attention as a kernel smoother', x: { label: 'angle θ of the query', min: -Math.PI, max: Math.PI }, y: { label: 'value', min: -2.6, max: 2.6 },
        series: [{ name: 'true function', color: 'muted', width: 4, pts: th.map((t) => [t, N9.f32(t)]), fn: T`$f(\theta)=\sin\theta+\tfrac12\sin3\theta$` },
          { name: 'values at the keys', color: 2, mode: 'points', r: 3.5, pts: K.th.map((t, j) => [t, K.v[j]]), fn: T`$v_j=f(\theta_j)+\sigma\varepsilon_j$ at the angles $\theta_j$ of the ${n} keys` },
          { name: 'attention output', color: 1, width: 2.4, pts: th.map((t) => [t, N9.attend(K, b, t)]), fn: T`$\sum_j\mathrm{softmax}_j\bigl(\beta\cos(\theta-\theta_j)\bigr)\,v_j$ with $\beta=${nice(b)}$` }] });
      c2.set({ title: 'Error against the inverse temperature', x: { label: 'inverse temperature β (log scale)', log: true, min: 0.3, max: 300 }, y: { label: 'root-mean-square error', min: 0, max: 0.9 },
        series: [{ name: 'error', color: 1, width: 2.4, pts: BG.map((v, i) => [v, errs[i]]), fn: T`root mean square of the attention output minus $f$, over all angles` }],
        hlines: s > 0 ? [{ y: s, color: 'muted', fn: T`$\sigma=${tn(s)}$: the noise in one value` }] : [],
        marks: [{ x: b, y: e, color: 'accent', fn: T`your $\beta$: error ${tn(e, 3)}` }] });
      const wid = 1 / Math.sqrt(b), keysIn = Math.max(1, Math.round(n * 2 * wid / (2 * Math.PI)));
      out.say(T`With $\beta=${nice(b)}$ the weights $e^{\beta(\cos(\theta-\theta_j)-1)}$ form a bump of width about $1/\sqrt\beta\approx${tn(wid)}$ radians, covering about ${Math.min(n, keysIn)} of the ${n} keys, and the error is **${tn(e, 3)}**. For this sample the best inverse temperature is about $${nice(BG[ib])}$, with error ${tn(errs[ib], 3)}. ${b < BG[ib] / 2 ? 'Lower temperatures would help: the kernel is averaging too widely (bias).' : b > BG[ib] * 2 ? 'The kernel is too narrow: it copies single noisy values (variance).' : 'This is close to the best trade-off between bias and variance.'}`); });
  });

  /* 32.3 Rank collapse: attention layers with and without skip connections. */
  I.add('rankcollapse', (host, k) => {
    const nS = k.slider({ id: 'n', sym: 'n', label: 'tokens', min: 4, max: 48, step: 1, int: true, value: 16 }), cS = k.slider({ id: 'c', sym: 'c', label: 'scale of the scores', min: 0.25, max: 4, step: 0.05, value: 1 }), LS = k.slider({ id: 'L', sym: T`\ell`, label: 'depth shown', min: 0, max: 30, step: 1, int: true, value: 3 });
    let seed = 1; const nb = k.button('New weights', () => { seed += 1; });
    k.row(nS, cS, LS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const cache = {}, FL = 1e-16;
    k.on(() => { const n = nS.val(), c = cS.val(), L = LS.val(), key = n + ':' + c + ':' + seed; if (!cache[key]) cache[key] = N9.collapse(n, c, 30, seed); const R = cache[key], ls = M.range(31, (i) => i);
      const rel = (run) => ls.map((l) => [l, Math.max(FL, run.diam[l] / run.diam[0])]);
      c1.set({ title: 'How far apart the tokens stay', x: { label: 'layer ℓ', min: 0, max: 30 }, y: { label: 'spread relative to the input (log scale)', log: true, min: FL, max: 100 },
        series: [{ name: 'attention only', color: 1, width: 2.4, pts: rel(R.pure), fn: T`$\mathrm{diam}(X_\ell)/\mathrm{diam}(X_0)$ for $X_{\ell+1}=P_\ell X_\ell W_\ell$` },
          { name: 'with skip connections', color: 2, width: 2.4, pts: rel(R.skip), fn: T`the same for $X_{\ell+1}=X_\ell+P_\ell X_\ell W_\ell$` },
          { name: 'the bound', color: 'muted', width: 1.6, dash: true, pts: ls.map((l) => [l, Math.max(FL, R.pure.bound[l])]), fn: T`$\prod_{m<\ell}(1-n\delta_m)$, $\delta_m$ the smallest attention weight of layer $m$; $\|W_m\|=1$` }],
        vlines: [{ x: L, color: 'accent', fn: T`the depth shown on the right, $\ell=${L}$` }] });
      const proj = (X) => { const d = X[0].length, mean = M.range(d, (j) => X.reduce((s, x) => s + x[j], 0) / X.length); return X.map((x) => R.dirs.map((u) => x.reduce((s, v, j) => s + (v - mean[j]) * u[j], 0))); };
      const P0 = proj(R.pure.Xs[0]), Pp = proj(R.pure.Xs[L]), Ps = proj(R.skip.Xs[L]), ext = Math.max(...P0.concat(Ps).map((p) => Math.max(Math.abs(p[0]) / 1.38, Math.abs(p[1])))) * 1.12;
      c2.set({ title: 'The tokens at layer ' + L + ', centered', x: { label: 'first principal direction of the input', min: -1.38 * ext, max: 1.38 * ext }, y: { label: 'second principal direction', min: -ext, max: ext }, hover: false,
        series: [{ name: 'with skip connections', color: 2, mode: 'points', r: 4, pts: Ps, fn: T`$x_i-\bar x$ at layer $${L}$, with skip connections` }, { name: 'attention only', color: 1, mode: 'points', r: 5, pts: Pp, fn: T`$x_i-\bar x$ at layer $${L}$, attention only` }] });
      const dp = R.pure.diam[L] / R.pure.diam[0], dk = R.skip.diam[L] / R.skip.diam[0];
      out.say(T`After $\ell=${L}$ layers, attention alone has shrunk the spread of the ${n} tokens to **${dp < 1e-15 ? 'below rounding error' : num(dp, 3)}** of its initial value${L > 0 ? T`, within the bound ${num(R.pure.bound[L], 3)}` : ''}; with skip connections it is **${num(dk, 3)}**. ${c > 2 ? 'Large scores make the attention weights uneven, so $\\delta$ is small and the collapse slower.' : 'As the tokens draw together their scores become equal and the weights uniform, which speeds the collapse up: it is faster than exponential.'}`); });
  });

  /* 33.1 Sum, mean and max aggregation of two neighborhoods. */
  I.add('aggregate', (host, k) => {
    const s = (id, lab, v) => k.slider({ id, label: lab, min: 0, max: 6, step: 1, int: true, value: v });
    const a1 = s('a1', 'first node: neighbors of kind a', 1), a2 = s('a2', 'first node: neighbors of kind b', 1), b1 = s('b1', 'second node: neighbors of kind a', 2), b2 = s('b2', 'second node: neighbors of kind b', 2);
    k.row(a1, a2, b1, b2); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const agg = (na, nb) => { const t = na + nb; return { sum: [na, nb], mean: t ? [na / t, nb / t] : [0, 0], max: [na > 0 ? 1 : 0, nb > 0 ? 1 : 0] }; };
    k.on(() => { const A = [a1.val(), a2.val()], B = [b1.val(), b2.val()];
      const star = (cx, na, nb) => { const t = na + nb, pts = M.range(t, (i) => { const a = Math.PI / 2 + 2 * Math.PI * i / Math.max(t, 1); return [cx + 0.62 * Math.cos(a), 0.62 * Math.sin(a)]; }); return { a: pts.slice(0, na), b: pts.slice(na), all: pts }; };
      const S1 = star(-0.85, A[0], A[1]), S2 = star(0.85, B[0], B[1]);
      const edges = S1.all.map((p) => ({ color: 'muted', width: 1.2, pts: [[-0.85, 0], p] })).concat(S2.all.map((p) => ({ color: 'muted', width: 1.2, pts: [[0.85, 0], p] })));
      if (edges.length) Object.assign(edges[0], { name: 'edges', fn: 'each node and its neighbors' });
      c1.set({ title: 'Two nodes and their neighbors', x: { min: -1.73, max: 1.73 }, y: { min: -1.25, max: 1.25 }, hover: false,
        series: edges.concat([{ name: 'kind a', color: 1, mode: 'points', r: 7, pts: S1.a.concat(S2.a), fn: T`neighbors with feature $e_a=(1,0)$` }, { name: 'kind b', color: 2, mode: 'points', r: 7, pts: S1.b.concat(S2.b), fn: T`neighbors with feature $e_b=(0,1)$` },
          { name: 'the two nodes', color: 'muted', mode: 'points', r: 9, pts: [[-0.85, 0], [0.85, 0]], fn: 'first node on the left, second on the right' }]) });
      const GA = agg(A[0], A[1]), GB = agg(B[0], B[1]), ser = [];
      [['sum', 1, T`\sum_ue_u`], ['mean', 2, T`\frac1{|N(v)|}\sum_ue_u`], ['max', 3, T`\max_ue_u`]].forEach(([q, col, tex]) => {
        ser.push({ name: q + ', first node', color: col, mode: 'points', r: 8, pts: [GA[q]], fn: T`$${tex}$ = (${tn(GA[q][0])}, ${tn(GA[q][1])})` }, { name: q + ', second node', color: col, mode: 'points', r: 4, pts: [GB[q]], fn: T`$${tex}$ = (${tn(GB[q][0])}, ${tn(GB[q][1])})` }); });
      const top = Math.max(6.4, ...A, ...B) * 1.05;
      c2.set({ title: 'What each aggregation sees', x: { label: 'component along kind a', min: -0.3, max: top }, y: { label: 'component along kind b', min: -0.3, max: top }, series: ser, hover: false });
      const same = (q) => GA[q][0] === GB[q][0] && GA[q][1] === GB[q][1], col = ['sum', 'mean', 'max'].filter(same), dif = ['sum', 'mean', 'max'].filter((q) => !same(q));
      out.say(T`First node: ${A[0]} of kind a and ${A[1]} of kind b; second node: ${B[0]} and ${B[1]}. ${col.length ? '**' + col.join(', ') + '** give' + (col.length === 1 ? 's' : '') + ' the two nodes the same vector, so no later layer can tell them apart. ' : ''}${dif.length ? (dif.length === 3 ? 'All three aggregations tell' : '**' + dif.join(', ') + '** ' + (dif.length === 1 ? 'tells' : 'tell')) + ' them apart. ' : ''}Sum separates any two neighborhoods with different counts; mean sees only proportions, and max only which kinds occur.`); });
  });

  /* 33.5 Oversquashing: how much a source node can affect the others after r rounds. */
  I.add('squash', (host, k) => {
    const NAME = { barbell: 'two cliques joined by one edge', tree: 'binary tree', grid: 'square grid', ring: 'ring' }, SIZE = { barbell: (m) => m + 2, tree: (m) => m, grid: (m) => m + 2, ring: (m) => m + 1 };
    const pick = sel('squash', { id: 'g', label: 'graph', value: 'tree', options: Object.keys(NAME).map((q) => [q, NAME[q]]) }, k);
    const mS = k.slider({ id: 'm', label: 'size', min: 3, max: 6, step: 1, int: true, value: 5 }), rS = k.slider({ id: 'r', sym: 'r', label: 'rounds', min: 1, max: 16, step: 1, int: true, value: 10 });
    const cut = k.check({ id: 'cut', label: 'add one shortcut edge', value: false });
    k.row(pick, mS, rS, cut); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const cache = {};
    k.on(() => { const kind = pick.val(), m = SIZE[kind](mS.val()), r = rS.val(), on = cut.val(), key = kind + m; if (!cache[key]) { const Gr = N9.graph33(kind, m); cache[key] = { Gr, A: N9.influence(Gr, 16, false), B: N9.influence(Gr, 16, true) }; }
      const { Gr, A, B } = cache[key], Z = on ? B : A, x = Z.rows[r], pos = Gr.pos;
      const edges = Gr.E.map(([u, v]) => ({ color: 'muted', width: 1.1, pts: [pos[u], pos[v]] })); if (edges.length) Object.assign(edges[0], { name: 'edges', fn: Gr.n + ' nodes, ' + Gr.E.length + ' edges' });
      if (on) edges.push({ name: 'shortcut', color: 3, width: 3, pts: [pos[Gr.cut[0]], pos[Gr.cut[1]]], fn: 'one added edge across the middle' });
      const ids = M.range(Gr.n, (i) => i).filter((i) => i !== Gr.src), big = ids.filter((i) => x[i] >= 1e-2), mid = ids.filter((i) => x[i] < 1e-2 && x[i] >= 1e-4), low = ids.filter((i) => x[i] < 1e-4);
      c1.set({ title: NAME[kind] + ', after ' + r + ' round' + (r > 1 ? 's' : ''), x: { min: -1.73, max: 1.73 }, y: { min: -1.25, max: 1.25 }, hover: false,
        series: edges.concat([{ name: 'strong', color: 1, mode: 'points', r: 6, pts: big.map((i) => pos[i]), fn: T`$(\hat A^r)_{vu}\ge10^{-2}$` }, { name: 'weak', color: 2, mode: 'points', r: 5, pts: mid.map((i) => pos[i]), fn: T`$10^{-4}\le(\hat A^r)_{vu}<10^{-2}$` }, { name: 'almost none', color: 'muted', mode: 'points', r: 4, pts: low.map((i) => pos[i]), fn: T`$(\hat A^r)_{vu}<10^{-4}$, including 0 beyond distance $r$` }]),
        marks: [{ x: pos[Gr.src][0], y: pos[Gr.src][1], color: 'accent', label: 'u', name: 'source', fn: 'the source node u' }, { x: pos[Gr.dst][0], y: pos[Gr.dst][1], color: 3, label: 'v', name: 'far node', fn: 'the node v farthest from u' }] });
      const rs = M.range(16, (i) => i + 1), line = (Q) => rs.filter((q) => Q.rows[q][Gr.dst] > 0).map((q) => [q, Q.rows[q][Gr.dst]]);
      c2.set({ title: 'Influence of u on the far node v', x: { label: 'rounds r', min: 1, max: 16 }, y: { label: 'bound on the influence (log scale)', log: true, min: 1e-10, max: 1 },
        series: [{ name: 'graph as it is', color: 1, width: 2.4, pts: line(A), fn: T`$(\hat A^r)_{vu}$, zero until $r$ reaches the distance ${A.D[Gr.dst]}` }, { name: 'with the shortcut', color: 2, width: 2.4, pts: line(B), fn: T`the same with one added edge: distance ${B.D[Gr.dst]}` }],
        vlines: [{ x: r, color: 'accent', fn: T`your $r=${r}$` }] });
      const v = x[Gr.dst];
      out.say(T`After $r=${r}$ rounds, the source $u$ can affect the far node $v$ at distance ${Z.D[Gr.dst]} only through $(\hat A^r)_{vu}=${sci(v)}$, times $w^r$ for weights of norm $w$. ${v === 0 ? 'Below the distance nothing gets through at all.' : ''} ${big.length} of the ${Gr.n - 1} other nodes have weight at least $10^{-2}$ and ${low.length} less than $10^{-4}$. ${on ? 'The shortcut shortens the distance and raises the influence: this is what rewiring does.' : 'Tick the shortcut to add one edge across the middle.'}`); });
  });

  /* 34.2 The best DeepONet with p trunk functions: projection on the top principal components of the outputs. */
  I.add('branchtrunk', (host, k) => {
    const NAME = { id: 'identity: no smoothing', anti: 'antiderivative', heat: 'heat flow' }, TEX = { id: T`\mathcal G(u)=u`, anti: T`\mathcal G(u)(y)=\int_0^yu(s)\,ds`, heat: T`\mathcal G(u)=e^{\nu T\partial_{yy}}u,\ \nu T=10^{-3}` };
    const pick = sel('branchtrunk', { id: 'op', label: 'operator', value: 'anti', options: Object.keys(NAME).map((q) => [q, NAME[q]]) }, k);
    const pS = k.slider({ id: 'p', sym: 'p', label: 'trunk functions', min: 1, max: 64, step: 1, int: true, value: 4 }), lS = k.slider({ id: 'ell', sym: T`\ell`, label: 'length scale of the inputs', min: 0.01, max: 0.3, log: true, value: 0.05, fmt: (v) => String(+v.toPrecision(2)) });
    let seed = 1; const nb = k.button('New input', () => { seed += 1; });
    k.row(pick, pS, lS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const cache = {}, spec = (ell) => { const key = ell.toPrecision(3); if (!cache[key]) cache[key] = { id: N9.outSpec('id', ell), anti: N9.outSpec('anti', ell), heat: N9.outSpec('heat', ell) }; return cache[key]; };
    k.on(() => { const op = pick.val(), p = pS.val(), ell = +lS.val().toPrecision(2), S = spec(ell), O = S[op], n = N9.N34, u = N9.sampleSE(n, ell, seed), Gu = N9.apply(O.G, u), pr = new Array(n).fill(0);
      for (let j = 0; j < p; j++) { const v = O.E.vec(j); let c = 0; for (let i = 0; i < n; i++) c += v[i] * Gu[i]; for (let i = 0; i < n; i++) pr[i] += c * v[i]; }
      const ys = M.range(n, (i) => i / n), all = u.concat(Gu), lo = Math.min(...all), hi = Math.max(...all), pad = 0.12 * (hi - lo || 1);
      c1.set({ title: 'One input, its output, and the best DeepONet with p = ' + p, x: { label: 'y', min: 0, max: 1 }, y: { label: 'value', min: lo - pad, max: hi + pad },
        series: [{ name: 'input', color: 'muted', width: 1.6, pts: ys.map((y, i) => [y, u[i]]), fn: T`$u$: a random function with length scale $\ell=${nice(ell)}$` }, { name: 'output', color: 1, width: 2.6, pts: ys.map((y, i) => [y, Gu[i]]), fn: T`$${TEX[op]}$` },
          { name: 'best with p trunk functions', color: 2, width: 2, dash: true, pts: ys.map((y, i) => [y, pr[i]]), fn: T`projection of $\mathcal G(u)$ on the top $p=${p}$ principal components of the outputs` }] });
      const ps = M.range(64, (i) => i + 1), line = (q) => ps.map((pp) => [pp, Math.max(1e-12, S[q].rel[pp - 1])]);
      c2.set({ title: 'Error that no branch net can remove', x: { label: 'trunk functions p', min: 1, max: 64 }, y: { label: 'relative mean squared error (log scale)', log: true, min: 1e-12, max: 1 },
        series: [{ name: 'identity', color: 2, width: op === 'id' ? 3 : 1.5, pts: line('id'), fn: T`$\sum_{k>p}\lambda_k/\sum_k\lambda_k$ for $\mathcal G(u)=u$` }, { name: 'antiderivative', color: 1, width: op === 'anti' ? 3 : 1.5, pts: line('anti'), fn: 'the same for the antiderivative' }, { name: 'heat flow', color: 3, width: op === 'heat' ? 3 : 1.5, pts: line('heat'), fn: T`the same for the heat flow with $\nu T=10^{-3}$` }],
        marks: [{ x: p, y: Math.max(1e-12, O.rel[p - 1]), color: 'accent', fn: T`your $p=${p}$ for the ${NAME[op].split(':')[0]}: ${num(O.rel[p - 1], 3)}` }] });
      let e = 0, z = 0; for (let i = 0; i < n; i++) { e += (Gu[i] - pr[i]) ** 2; z += Gu[i] * Gu[i]; }
      out.say(T`With $p=${p}$ trunk functions, every DeepONet for the ${NAME[op].split(':')[0]} has relative mean squared error at least **${num(O.rel[p - 1], 3)}** over random inputs with $\ell=${nice(ell)}$; for the input shown the projection misses ${num(Math.sqrt(e / Math.max(z, 1e-12)), 3)} of the output in norm. ${op === 'id' ? 'The identity does not smooth, so its outputs are as rough as its inputs and need many trunk functions, more as $\\ell$ shrinks.' : op === 'heat' ? 'The heat flow kills high frequencies, so beyond a cutoff almost no energy is left.' : 'Integration damps frequency $k$ by $1/k$, so the output spectrum decays faster than the input one.'}`); });
  });

  /* 34.3 One spectral layer on three grids, against a local filter tuned on one grid. */
  I.add('resolution', (host, k) => {
    const kS = k.slider({ id: 'k', sym: T`k_{\max}`, label: 'Fourier modes kept', min: 1, max: 7, step: 1, int: true, value: 5 }), sS = k.slider({ id: 's', sym: T`\nu T`, label: 'smoothing time', min: 0.0005, max: 0.005, log: true, value: 0.002, fmt: (v) => String(+v.toPrecision(2)) });
    let seed = 3; const nb = k.button('New input', () => { seed += 1; });
    k.row(kS, sS, nb); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const c1 = k.chart({}, g1), c2 = k.chart({}, g2), out = k.read();
    const GR = [16, 64, 256], COL = [3, 2, 1], RAD = [5, 3, 0];
    k.on(() => { const km = kS.val(), s = +sS.val().toPrecision(2), F = N9.func34(7, 1, seed), R = (q) => N9.heat(q, s), m = Math.max(1, Math.round(16384 * s)), xs = lin(0, 1, 401);
      const exact = xs.map((x) => [x, N9.evalF(F, x, R)]), spec = GR.map((n) => N9.spectral(N9.sampleF(F, n), R, km)), loc = GR.map((n) => { let x = N9.sampleF(F, n); for (let i = 0; i < m; i++) x = N9.stencil(x, [0.25, 0.5, 0.25]); return x; });
      const vals = exact.map((p) => p[1]).concat(...spec, ...loc), lo = Math.min(...vals), hi = Math.max(...vals), pad = 0.08 * (hi - lo || 1);
      const grids = (Y, what) => GR.map((n, g) => ({ name: n + ' points', color: COL[g], width: g === 2 ? 1.6 : 2, mode: RAD[g] ? 'both' : null, r: RAD[g], pts: M.range(n, (j) => [j / n, Y[g][j]]).concat([[1, Y[g][0]]]), fn: T`${what} on a grid of $n=${n}$ points` }));
      const ex = { name: 'exact solution', color: 'muted', width: 6, pts: exact, fn: T`$v(\cdot,T)=e^{\nu T\partial_{xx}}u$ with $\nu T=${nice(s)}$` };
      c1.set({ title: 'Spectral layer: one function at every resolution', x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: lo - pad, max: hi + pad }, series: [ex].concat(grids(spec, T`$\mathcal F^{-1}\bigl(e^{-4\pi^2\nu Tk^2}\hat u_k\bigr)$ for $|k|\le${km}$`)) });
      c2.set({ title: 'Local filter: tuned on 64 points', x: { label: 'x', min: 0, max: 1 }, y: { label: 'value', min: lo - pad, max: hi + pad }, series: [ex].concat(grids(loc, T`$${m}$ passes of the filter $[1,2,1]/4$`)) });
      const at = GR.map((n) => M.range(n, (j) => N9.evalF(F, j / n, R))), mx = (Y, g) => Math.max(...Y[g].map((v, j) => Math.abs(v - at[g][j])));
      const sp = GR.map((n, g) => mx(spec, g)), lc = GR.map((n, g) => mx(loc, g));
      out.say(T`Spectral layer: on 16, 64 and 256 points it computes the same function, with largest errors ${GR.map((n, g) => num(sp[g], 2)).join(', ')} against the exact solution${km < 7 ? T`, which come from dropping the modes above $k_{\max}=${km}$ and are the same at every resolution` : ''}. Local filter: ${m} passes of $[1,2,1]/4$ match the heat flow on 64 points (largest error ${num(lc[1], 2)}), but the same filter smooths far too much on 16 points (${num(lc[0], 2)}) and far too little on 256 (${num(lc[2], 2)}), because its width is counted in grid points.`); });
  });
})();
