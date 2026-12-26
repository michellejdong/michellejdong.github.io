/* Interactive illustrations, Part IV: units 11 (VC), 12 (Rademacher), 13 (PAC-Bayes), 14 (rethinking generalization).
   Each one lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, I = window.IX, M = window.MathX, P = window.Plot, s = A.s, T = String.raw;
  const lin = I.lin, relu = I.relu, num = I.num, tn = P.tn;
  /* threshold classifiers on labels flipped with probability eta around 1/2 */
  const Rth = (t, eta) => eta + (1 - 2 * eta) * Math.abs(Math.min(1, Math.max(0, t)) - 0.5);
  const noisyThresh = (n, r, eta) => { const x = new Float64Array(n), y = new Uint8Array(n); for (let i = 0; i < n; i++) { x[i] = r(); y[i] = (x[i] >= 0.5) !== (r() < eta) ? 1 : 0; } return [x, y]; };
  /* empirical risk of every threshold on a grid, from sorted data */
  const empCurve = (x, y, grid) => { const n = x.length, o = Array.from(x.keys()).sort((i, j) => x[i] - x[j]); let p = 0, left1 = 0, right0 = 0; for (let i = 0; i < n; i++) if (!y[i]) right0++;
    return grid.map((t) => { while (p < n && x[o[p]] < t) { if (y[o[p]]) left1++; else right0--; p++; } return (left1 + right0) / n; }); };
  const kl = (q, p) => (q > 0 ? q * Math.log(q / p) : 0) + (q < 1 ? (1 - q) * Math.log((1 - q) / (1 - p)) : 0);
  const klInv = (q, c) => { let lo = q, hi = 1 - 1e-12; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (kl(q, m) > c) hi = m; else lo = m; } return lo; };
  const vcGap = (d, n) => (n > d ? Math.sqrt(2 * d * Math.log(Math.E * n / d) / n) : NaN);
  const deg = (v) => Math.round(v) + '\u00B0', pf = (v) => P.fmt(v);

  /* 11.1 The deviation of one fixed classifier against the largest deviation over the whole class. */
  I.add('uniform', (host, k) => {
    let seed = 1; const grid = lin(0, 1, 1001), cache = {};
    const nS = k.slider({ id: 'n', sym: 'n', label: 'sample size', min: 20, max: 2000, value: 100, log: true, int: true, step: 0.00001 }), eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'label noise', min: 0, max: 0.45, step: 0.01, value: 0.2 }),
      tS = k.slider({ id: 't0', sym: 't_0', label: 'classifier fixed in advance', min: 0, max: 1, step: 0.01, value: 0.3 }), mS = k.slider({ id: 'm', label: 'Samples averaged', min: 50, max: 500, step: 50, value: 300, int: true });
    k.row(nS, eS, tS, mS, k.button('New sample', () => { seed++; })); const ch = k.chart({ h: 240 }), out = k.read();
    k.on(() => { const n = nS.val(), eta = eS.val(), t0 = tS.val(), m = mS.val(), [x, y] = noisyThresh(n, M.rng(seed * 31 + n), eta), D = empCurve(x, y, grid).map((v, i) => Math.abs(Rth(grid[i], eta) - v)), j0 = Math.round(t0 * 1000), jm = D.reduce((b, v, i) => (v > D[b] ? i : b), 0), ck = [n, eta, t0, m].join();
      if (!cache[ck]) { const r = M.rng(77 + n); let a = 0, b = 0; for (let q = 0; q < m; q++) { const [u, v] = noisyThresh(n, r, eta), dd = empCurve(u, v, grid).map((e, i) => Math.abs(Rth(grid[i], eta) - e)); a += dd[j0]; b += Math.max(...dd); } cache[ck] = [a / m, b / m]; }
      ch.set({ title: 'Deviation |R(t) \u2212 R\u0302(t)| of every threshold classifier on one sample', x: { label: 'threshold t', min: 0, max: 1 }, y: { min: 0, max: Math.max(0.05, D[jm] * 1.3) },
        series: [{ name: 'deviation on this sample', color: 1, width: 1.6, pts: grid.map((t, i) => [t, D[i]]), fn: T`$|R(t)-\hat R_n(t)|$ for each $t$, with $R(t)=\eta+(1-2\eta)\,|t-\tfrac12|$, $\eta=${tn(eta)}$, $n=${n}$` }],
        marks: [{ x: t0, y: D[j0], color: 2, label: 'fixed in advance', name: 'fixed in advance', fn: T`$t_0=${tn(t0)}$, deviation $${tn(D[j0], 3)}$` }, { x: grid[jm], y: D[jm], label: 'largest', name: 'largest', fn: T`$\sup_t|R(t)-\hat R_n(t)|=${tn(D[jm], 3)}$` }] });
      out.say(T`Averaged over ${m} samples of size ${n}: the classifier fixed in advance deviates by **${num(cache[ck][0], 3)}**, the worst one in the class by **${num(cache[ck][1], 3)}**. A trained classifier can be any of them, so the bound must hold for the largest; Hoeffding's scale $\sqrt{\ln(2/\delta)/2n}$ is ${num(Math.sqrt(Math.log(40) / (2 * n)), 3)} at $\delta=0.05$.`); });
  });

  /* 11.2 The union bound for N independent classifiers is nearly exact. */
  I.add('finite', (host, k) => {
    let top = 6; const nS = k.slider({ id: 'n', sym: 'n', label: 'sample size', min: 20, max: 5000, value: 500, log: true, int: true, step: 0.00001 }), dS = k.slider({ id: 'd', sym: T`\delta`, label: 'failure probability', min: 0.01, max: 0.2, step: 0.01, value: 0.05 });
    k.row(nS, dS, k.seg('Class sizes shown', [['6', 'N up to 10\u2076'], ['12', 'N up to 10\u00B9\u00B2']], '6', (v) => { top = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const n = nS.val(), dl = dS.val(), Ns = I.logs(1, Math.pow(10, top), 25), lp = M.range(n + 1, (j) => I.lchoose(n, j) - n * Math.LN2), tail = [];
      const probAtLeast = (u) => { let t = 0; for (let j = 0; j <= n; j++) if (Math.abs(2 * j - n) >= u) t += Math.exp(lp[j]); return t; };
      for (let u = 0; u <= n; u++) tail.push(probAtLeast(u));
      const quant = (N) => { const a = -Math.expm1(Math.log1p(-dl) / N); let u = 0; while (u < n && tail[u] > a) u++; return u / (2 * n); };
      const ex = Ns.map((N) => [N, quant(N)]), bd = Ns.map((N) => [N, Math.sqrt(Math.log(2 * N / dl) / (2 * n))]);
      ch.set({ title: 'Largest deviation among N independent classifiers that cannot be exceeded with probability 1 \u2212 \u03B4', x: { label: 'number of classifiers N', log: true, min: 1, max: Math.pow(10, top) }, y: { label: 'deviation', min: 0 },
        series: [{ name: 'exact quantile', color: 1, mode: 'both', r: 2.5, pts: ex, fn: T`smallest $\varepsilon$ with $\mathbb P\bigl(\max_{j\le N}|\hat R_n(f_j)-R(f_j)|\ge\varepsilon\bigr)\le\delta$, for independent $f_j$ with $R(f_j)=\tfrac12$; $n=${n}$` },
          { name: 'union bound', color: 2, dash: true, pts: bd, fn: T`$\sqrt{\ln(2N/\delta)/(2n)}$, $\delta=${tn(dl)}$` }] });
      out.say(T`With $n=${n}$: one classifier needs **${num(ex[0][1], 3)}**, the largest class shown needs **${num(ex[ex.length - 1][1], 3)}**, and the bound gives ${num(bd[bd.length - 1][1], 3)}. The class size enters through $\ln N$: a million costs $\ln10^6\approx14$ in the numerator. For independent classifiers the union bound is close to exact; correlated ones, like the thresholds above, do better.`); });
  });

  /* 11.3 Sauer-Shelah: the growth function against 2^n. */
  I.add('growth', (host, k) => {
    let nmax = 60; const dS = k.slider({ id: 'd', sym: 'd', label: 'VC-dimension', min: 1, max: 12, step: 1, value: 3, int: true }), ub = k.check({ id: 'ub', label: 'Show the bound (en/d)^d', value: true });
    k.row(dS, ub, k.seg('Points shown', [['60', 'n up to 60'], ['200', 'n up to 200']], '60', (v) => { nmax = +v; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const d = dS.val(), ns = M.range(nmax, (i) => i + 1), ytop = nmax > 60 ? 1e60 : 1e18, sau = (n) => { let t = 0; for (let i = 0; i <= Math.min(d, n); i++) t += Math.exp(I.lchoose(n, i)); return t; }, fr = sau(30) / Math.pow(2, 30);
      ch.set({ title: 'Labelings available on n points, logarithmic scale', x: { label: 'number of points n', min: 1, max: nmax }, y: { log: true, min: 1, max: ytop },
        series: [{ name: 'all labelings', color: 'muted', dash: true, pts: ns.filter((n) => Math.pow(2, n) <= ytop * 2).map((n) => [n, Math.pow(2, n)]), fn: T`$2^n$` }, { name: 'Sauer-Shelah', color: 1, width: 2.5, pts: ns.map((n) => [n, sau(n)]), fn: T`$\sum_{i=0}^d\binom ni$, the most a class of VC-dimension $d=${d}$ can realize` }]
          .concat(ub.val() ? [{ name: 'bound', color: 2, dash: true, pts: ns.filter((n) => n >= d).map((n) => [n, Math.pow(Math.E * n / d, d)]), fn: T`$(en/d)^d$ for $n\ge d$` }] : []) });
      out.say(T`Up to $n=d=${d}$ a class of VC-dimension ${d} may realize all $2^n$ labelings; after that at most $\sum_{i\le d}\binom ni$, a polynomial of degree $d$. At $n=30$ that is a fraction **$${I.sci(fr)}$** of all labelings.`); });
  });

  /* 11.5 The VC bound for networks, with constants set to 1. */
  I.add('vcnet', (host, k) => {
    const W = k.slider({ id: 'w', sym: 'W', label: 'weights', min: 1e3, max: 1e10, value: 2.56e7, log: true, int: true, step: 0.00001, fmt: pf }), L = k.slider({ id: 'l', sym: 'L', label: 'layers', min: 2, max: 200, value: 50, log: true, int: true, step: 0.00001 }),
      nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 1e3, max: 1e12, value: 1.28e6, log: true, int: true, step: 0.00001, fmt: pf }), hi = k.check({ id: 'hi', label: 'Show the upper estimate d = WL ln W', value: true });
    k.row(W, L, nS, hi, k.button('ResNet-50 on ImageNet', () => { W.set(2.56e7); L.set(50); nS.set(1.28e6); }));
    const ch = k.chart({ h: 250 }), out = k.read(), ns = I.logs(1e3, 1e16, 90);
    k.on(() => { const w = W.val(), l = L.val(), n = nS.val(), dHi = w * l * Math.log(w), dLo = w * l * Math.log(Math.max(w / l, 2)), g = vcGap(dLo, n);
      ch.set({ title: 'VC bound on the gap with d between WL ln(W/L) and WL ln W (constants set to 1)', x: { label: 'examples n', log: true, min: 1e3, max: 1e16 }, y: { label: 'bound on the gap', min: 0, max: 2 },
        series: [{ name: 'lower estimate of d', color: 1, width: 2.5, pts: ns.map((q) => [q, vcGap(dLo, q)]).filter((q) => isFinite(q[1])), fn: T`$\sqrt{2d\ln(en/d)/n}$ with $d=WL\ln(W/L)=${I.sci(dLo)}$` }]
          .concat(hi.val() ? [{ name: 'upper estimate of d', color: 2, dash: true, pts: ns.map((q) => [q, vcGap(dHi, q)]).filter((q) => isFinite(q[1])), fn: T`the same with $d=WL\ln W=${I.sci(dHi)}$` }] : []),
        hlines: [{ y: 1, label: 'vacuous above 1', name: 'vacuous', fn: T`a gap of 1 says nothing about an error in $[0,1]$` }], vlines: [{ x: n, label: 'your n', name: 'your n', fn: T`$n=${I.sci(n)}$` }] });
      out.say(T`$d\approx${I.sci(dLo)}$ to $${I.sci(dHi)}$. With $n=${I.sci(n)}$ examples ` + (isFinite(g) && g < 1 ? T`the bound is **${num(g, 3)}**.` : T`$n$ is ${isFinite(g) ? 'barely above' : 'below'} $d$ and the bound is **vacuous**: it says nothing about a classifier with error in $[0,1]$.`) + T` A useful bound would need $n$ well beyond $d$, around $${I.sci(dLo * 100)}$ examples here.`); });
  });

  /* 12.1 How well a class fits random signs: unions of k intervals. */
  I.add('noisefit', (host, k) => {
    let seed = 1; const nS = k.slider({ id: 'n', sym: 'n', label: 'points', min: 10, max: 300, step: 1, value: 60, int: true }), kS = k.slider({ id: 'k', sym: 'k', label: 'intervals', min: 1, max: 20, step: 1, value: 3, int: true }),
      DS = k.slider({ id: 'D', label: 'Sign draws averaged', min: 20, max: 120, step: 20, value: 60, int: true });
    k.row(nS, kS, DS, k.button('New signs', () => { seed++; })); const svg = k.svg(640, 110, 'Random signs and the union of intervals that fits them best'), sk = k.plotted(null, 'Drawn'), ch = k.chart({ h: 220 }), out = k.read(), cache = {};
    const best = (sg, kk) => { const cur = new Array(kk + 1).fill(-Infinity), bst = new Array(kk + 1).fill(0); for (const v of sg) for (let j = kk; j >= 1; j--) { cur[j] = Math.max(cur[j], bst[j - 1]) + v; if (cur[j] > bst[j]) bst[j] = cur[j]; } return bst[kk]; };
    const segs = (sg, kk) => { const n = sg.length, cu = M.range(n + 1, () => new Array(kk + 1).fill(-Infinity)), bs = M.range(n + 1, () => new Array(kk + 1).fill(0)), ext = M.range(n + 1, () => new Array(kk + 1).fill(false)), took = M.range(n + 1, () => new Array(kk + 1).fill(false));
      for (let i = 1; i <= n; i++) for (let j = 1; j <= kk; j++) { ext[i][j] = cu[i - 1][j] >= bs[i - 1][j - 1]; cu[i][j] = (ext[i][j] ? cu[i - 1][j] : bs[i - 1][j - 1]) + sg[i - 1]; took[i][j] = cu[i][j] > bs[i - 1][j]; bs[i][j] = took[i][j] ? cu[i][j] : bs[i - 1][j]; }
      const out2 = []; let i = n, j = kk, inSeg = false, end = 0;
      while (i > 0 && j > 0) { if (!inSeg) { if (took[i][j]) { inSeg = true; end = i; } else i--; } else if (ext[i][j]) i--; else { out2.push([i, end]); i--; j--; inSeg = false; } } return out2; };
    k.on(() => { const n = nS.val(), kk = kS.val(), Dn = DS.val(), xs = M.range(n, (i) => (i + 0.5) / n), r = M.rng(seed * 101 + n), sg = M.range(n, () => (r() < 0.5 ? -1 : 1)), S0 = sg.reduce((t, v) => t + v, 0), V = best(sg, kk), corr = (2 * V - S0) / n, ck = n + ':' + Dn;
      if (!cache[ck]) { const rr = M.rng(5 + n), draws = M.range(Dn, () => M.range(n, () => (rr() < 0.5 ? -1 : 1))); cache[ck] = M.range(20, (q) => { const kq = q + 1; return [kq, draws.reduce((t, d) => t + (2 * best(d, kq) - d.reduce((a, v) => a + v, 0)) / n, 0) / draws.length]; }); }
      const kids = [s('rect', { class: 'frame', x: 10, y: 10, width: 620, height: 80, rx: 8 })]; segs(sg, kk).forEach((sgm) => kids.push(s('rect', { class: 'bar2', opacity: 0.25, x: 10 + (sgm[0] - 1) / n * 620, y: 10, width: (sgm[1] - sgm[0] + 1) / n * 620, height: 80 })));
      xs.forEach((x, i) => kids.push(s('circle', { cx: 10 + x * 620, cy: sg[i] > 0 ? 32 : 68, r: Math.max(2.5, Math.min(6, 160 / n)), class: sg[i] > 0 ? 'bar2' : 'bar1' })));
      svg.replaceChildren(...kids);
      sk.set([{ kind: 'dot', color: 2, name: 'upper row', fn: T`points $x_i=(i-\tfrac12)/n$ with random sign $\sigma_i=+1$` }, { kind: 'dot', color: 1, name: 'lower row', fn: T`points with $\sigma_i=-1$` },
        { kind: 'area', bg: 'color-mix(in srgb, var(--s2) 25%, var(--field))', name: 'shaded', fn: T`where the best $h$, a union of $k=${kk}$ intervals, says $+1$: $h$ maximizes $\frac1n\sum_i\sigma_ih(x_i)$` }]);
      ch.set({ title: 'Empirical Rademacher complexity of unions of k intervals', x: { label: 'intervals k', min: 1, max: 20 }, y: { min: 0, max: 1 },
        series: [{ name: 'estimate', color: 1, mode: 'both', r: 3, pts: cache[ck], fn: T`$\hat{\mathfrak R}_S(\mathcal H_k)=\mathbb E_\sigma\max_{h\in\mathcal H_k}\frac1n\sum_i\sigma_ih(x_i)$, mean of ${Dn} sign draws, $n=${n}$` },
          { name: 'bound', color: 2, dash: true, pts: cache[ck].filter((q) => 2 * q[0] < n).map((q) => [q[0], Math.min(1, Math.sqrt(4 * q[0] * Math.log(Math.E * n / (2 * q[0])) / n))]), fn: T`$\sqrt{2\cdot2k\,\ln(en/2k)/n}$, from VC-dimension $2k$` }], marks: [{ x: kk, y: cache[ck][kk - 1][1] }] });
      out.say(T`This draw: the best union of ${kk} intervals correlates **${num(corr, 3)}** with the random signs; the average over draws is ${num(cache[ck][kk - 1][1], 3)}. More intervals fit noise better, and with $2k$ near $n$ the class matches almost every sign pattern.`); });
  });

  /* 12.2 The Rademacher bound as a sum of three terms. */
  I.add('radbound', (host, k) => {
    const tr = k.slider({ id: 'tr', sym: T`\hat R_n`, label: 'training error', min: 0, max: 0.3, step: 0.01, value: 0.05 }), c = k.slider({ id: 'c', sym: 'c', label: 'complexity constant', min: 0.1, max: 30, value: 3, log: true, step: 0.001 }),
      nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 100, max: 1e7, value: 1e4, log: true, int: true, step: 0.00001 }), dS = k.slider({ id: 'd', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, value: 0.05, log: true, step: 0.001, fmt: (v) => v.toPrecision(2) }),
      parts = k.check({ id: 'parts', label: 'Show the two terms separately', value: true });
    k.row(tr, c, nS, dS, parts); const ch = k.chart({ h: 250 }), out = k.read(), ns = I.logs(100, 1e7, 60);
    k.on(() => { const t = tr.val(), cv = c.val(), n = nS.val(), dl = dS.val(), comp = (q) => 2 * cv / Math.sqrt(q), conf = (q) => Math.sqrt(Math.log(1 / dl) / (2 * q)), tot = (q) => t + comp(q) + conf(q);
      ch.set({ title: 'Bound on the risk: training error + complexity + confidence', x: { label: 'examples n', log: true, min: 100, max: 1e7 }, y: { min: 0, max: 1.5 },
        series: [{ name: 'bound', color: 1, width: 2.5, pts: ns.map((q) => [q, Math.min(1.6, tot(q))]), fn: T`$\hat R_n+2\mathfrak R_n+\sqrt{\ln(1/\delta)/2n}$, with $\mathfrak R_n=c/\sqrt n$` }]
          .concat(parts.val() ? [{ name: 'complexity', color: 2, dash: true, pts: ns.map((q) => [q, Math.min(1.6, comp(q))]), fn: T`$2\mathfrak R_n=2c/\sqrt n$, $c=${tn(cv)}$` }, { name: 'confidence', color: 3, dash: true, pts: ns.map((q) => [q, conf(q)]), fn: T`$\sqrt{\ln(1/\delta)/2n}$, $\delta=${tn(dl, 3)}$` }] : []),
        hlines: [{ y: t, left: true, label: 'training error', name: 'training error', fn: T`$\hat R_n=${tn(t)}$` }, { y: 1, label: 'vacuous above 1', name: 'vacuous', fn: T`1` }], vlines: [{ x: n, name: 'your n', fn: T`$n=${I.sci(n)}$` }] });
      out.say(T`At $n=${I.sci(n)}$: risk $\le${num(t, 2)}+${num(comp(n), 3)}+${num(conf(n), 3)}=$ **${num(tot(n), 3)}**. The complexity term dominates the confidence term whenever $c$ is large, and both fall like $1/\sqrt n$.`); });
  });

  /* 12.3 Massart's finite class lemma, measured. */
  I.add('massart', (host, k) => {
    const nS = k.slider({ id: 'n', sym: 'n', label: 'points', min: 10, max: 400, step: 1, value: 50, int: true }), RS = k.slider({ id: 'R', label: 'Sign draws averaged', min: 10, max: 100, step: 10, value: 50, int: true });
    k.row(nS, RS); const ch = k.chart({ h: 240 }), out = k.read(), Ns = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048], cache = {};
    k.on(() => { const n = nS.val(), R = RS.val(), ck = n + ':' + R;
      if (!cache[ck]) { const r = M.rng(11 + n), V = M.range(2048, () => M.range(n, () => (r() < 0.5 ? -1 : 1))), sig = M.range(R, () => M.range(n, () => (r() < 0.5 ? -1 : 1)));
        const dots = sig.map((sg) => V.map((v) => v.reduce((t, a, i) => t + a * sg[i], 0) / n)); cache[ck] = Ns.map((N) => [N, dots.reduce((t, row) => { let m = -Infinity; for (let j = 0; j < N; j++) if (row[j] > m) m = row[j]; return t + m; }, 0) / dots.length]); }
      const est = cache[ck];
      ch.set({ title: 'Rademacher complexity of N random sign vectors on n points', x: { label: 'class size N', log: true, min: 1, max: 2048 }, y: { min: 0, max: 1.2 },
        series: [{ name: 'estimate', color: 1, mode: 'both', r: 3, pts: est, fn: T`$\mathbb E_\sigma\max_{j\le N}\frac1n\sum_{i=1}^n\sigma_iv_{j,i}$ for $N$ random vectors $v_j\in\{\pm1\}^n$, mean of ${R} draws of $\sigma$; $n=${n}$` },
          { name: 'Massart\u2019s bound', color: 2, dash: true, pts: Ns.map((N) => [N, Math.sqrt(2 * Math.log(N) / n)]), fn: T`$\sqrt{2\ln N/n}$, since $\|v_j\|/\sqrt n=1$` }] });
      out.say(T`With $n=${n}$ and $N=2048$: estimate **${num(est[11][1], 3)}**, bound $\sqrt{2\ln N/n}=${num(Math.sqrt(2 * Math.log(2048) / n), 3)}$. Doubling $N$ adds a constant to $\ln N$, so the complexity grows only like $\sqrt{\ln N}$.`); });
  });

  /* 12.4 The margin bound: margin errors against the complexity term 2BC/(gamma sqrt n). */
  I.add('margin', (host, k) => {
    const n = 200; let seed = 4;
    const th = k.slider({ id: 't', sym: T`\theta`, label: 'direction of w', min: 0, max: 180, step: 1, value: 32, fmt: deg }), gm = k.slider({ id: 'g', sym: T`\gamma`, label: 'margin', min: 0.02, max: 0.8, step: 0.01, value: 0.15 }),
      sd = k.slider({ id: 's', sym: T`\sigma`, label: 'spread of each class', min: 0.1, max: 0.6, step: 0.01, value: 0.32 });
    k.row(th, gm, sd, k.button('New data', () => { seed++; })); const svg = k.svg(640, 300, 'Two classes, a linear classifier and its margin band'), key = k.plotted(null, 'Drawn'), out = k.read();
    k.on(() => { const sv = sd.val(), r0 = M.rng(seed), X = M.range(n, (i) => { const y = i % 2 ? 1 : -1; return [0.55 * y + sv * M.gauss(r0), 0.35 * y + sv * M.gauss(r0), y]; }), C = Math.max(...X.map((p) => Math.hypot(p[0], p[1], 1)));
      const a = th.val() * Math.PI / 180, w = [Math.cos(a), Math.sin(a)], pr = X.map((p) => w[0] * p[0] + w[1] * p[1]), b = -(Math.max(...pr.filter((_, i) => X[i][2] < 0)) + Math.min(...pr.filter((_, i) => X[i][2] > 0))) / 2;
      const B = Math.hypot(1, b), mg = X.map((p, i) => p[2] * (pr[i] + b) / B), g = gm.val(), errG = mg.filter((m) => m < g).length / n, comp = 2 * C / (g * Math.sqrt(n)), conf = Math.sqrt(Math.log(20) / (2 * n)), gmin = Math.min(...mg);
      const SX = (x) => 320 + x * 120, SY = (y) => 150 - y * 120, line = (off) => { const pts = []; for (const tx of [-3, 3]) pts.push([-w[1] * tx - w[0] * (b - off * B), w[0] * tx - w[1] * (b - off * B)]); return pts; };
      const L0 = line(0), Lp = line(g), Lm = line(-g), seg = (Lq, cls, dash) => s('line', { x1: SX(Lq[0][0]), y1: SY(Lq[0][1]), x2: SX(Lq[1][0]), y2: SY(Lq[1][1]), class: cls, 'stroke-dasharray': dash || null });
      svg.replaceChildren(s('rect', { class: 'frame', x: 0, y: 0, width: 640, height: 300, rx: 10 }), seg(Lp, 'edge hot', '6 5'), seg(Lm, 'edge hot', '6 5'), seg(L0, 'line'),
        ...X.map((p, i) => s('circle', { cx: SX(p[0]), cy: SY(p[1]), r: mg[i] < g ? 5.5 : 3.6, class: p[2] > 0 ? 'bar2' : 'bar1', stroke: mg[i] < g ? 'var(--ink)' : 'none', 'stroke-width': 1.6 })));
      key.set([{ kind: 'dot', color: 2, name: 'class +1', fn: T`$x\sim N\bigl((0.55,0.35),\sigma^2I\bigr)$, $\sigma=${tn(sv)}$` }, { kind: 'dot', color: 1, name: 'class \u22121', fn: T`$x\sim N\bigl((-0.55,-0.35),\sigma^2I\bigr)$; $n=200$ points in all` },
        { kind: 'line', color: 'ink', name: 'line', fn: T`$w\cdot x+b=0$, $w=(\cos\theta,\sin\theta)$, $\theta=${Math.round(th.val())}^\circ$, $b$ halfway between the classes` },
        { kind: 'dash', color: 'var(--accent)', name: 'band', fn: T`margin $y(w\cdot x+b)/\|(w,b)\|=\pm\gamma$, $\gamma=${tn(g)}$` }, { kind: 'ring', color: 'var(--ink)', name: 'outlined', fn: T`points with margin below $\gamma$, counted in $\hat R_\gamma$` }]);
      out.say(T`This direction ${gmin > 0 ? T`separates the data with normalized margin ${num(gmin, 3)}` : 'does not separate the data'}. At $\gamma=${num(g, 2)}$: margin errors $\hat R_\gamma=$ **${num(errG, 3)}**, complexity $\tfrac2\gamma\cdot\tfrac{BC}{\sqrt n}=${num(comp, 3)}$ with $C=${num(C, 2)}$, so the risk is at most **${num(errG + comp + conf, 3)}**. Raising $\gamma$ trades margin errors for a smaller complexity term; a direction with a wide margin wins both.`); });
  });

  /* 12.5 A norm-based bound does not grow with width; a parameter count does. */
  I.add('widthbound', (host, k) => {
    const nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 1e3, max: 1e8, value: 6e4, log: true, int: true, step: 0.00001, fmt: pf }), dS = k.slider({ id: 'd', sym: 'd', label: 'input dimension', min: 2, max: 1000, value: 784, log: true, int: true, step: 0.00001 }),
      BS = k.slider({ id: 'b', sym: 'B_1B_2C', label: 'norm bounds', min: 0.5, max: 50, value: 5, log: true, step: 0.001 }), vcS = k.check({ id: 'vc', label: 'Show the parameter-count bound', value: true });
    k.row(nS, dS, BS, vcS); const ch = k.chart({ h: 250 }), out = k.read(), ms = I.logs(1, 1e6, 60);
    k.on(() => { const n = nS.val(), d = dS.val(), bb = BS.val(), nb = 2 * bb / Math.sqrt(n), vc = (m) => { const Wm = m * (d + 2) + 1; return vcGap(Wm * Math.log(Wm), n); };
      ch.set({ title: 'Two bounds for a two-layer network as its width grows (constants set to 1 in the count)', x: { label: 'width m', log: true, min: 1, max: 1e6 }, y: { min: 0, max: 2 },
        series: [{ name: 'norm bound', color: 1, width: 2.5, pts: ms.map((m) => [m, Math.min(2, nb)]), fn: T`$2B_1B_2C/\sqrt n$, the same at every width` }]
          .concat(vcS.val() ? [{ name: 'parameter-count bound', color: 2, width: 2.5, pts: ms.map((m) => [m, vc(m)]).filter((q) => isFinite(q[1])), fn: T`$\sqrt{2D\ln(en/D)/n}$ with $D=W\ln W$, $W=m(d+2)+1$ weights` }] : []),
        hlines: [{ y: 1, label: 'vacuous above 1', name: 'vacuous', fn: T`1` }] });
      const mStar = ms.find((m) => !(vc(m) < 1)); out.say(T`The norm bound is **${num(nb, 3)}** at every width. The parameter-count bound passes 1 at a width of about **${mStar ? Math.round(mStar).toLocaleString('en-US') : 'more than a million'}** and does not apply at all once the weights outnumber the examples. If training keeps the norms bounded, width costs nothing.`); });
  });

  /* 13.1 A randomized predictor: the Gibbs risk averages the risk curve over the posterior. */
  I.add('gibbs', (host, k) => {
    const th = k.slider({ id: 't', sym: T`\theta`, label: 'posterior mean', min: 0, max: 1, step: 0.01, value: 0.5 }), sd = k.slider({ id: 's', sym: 's', label: 'posterior spread', min: 0.005, max: 0.5, value: 0.1, log: true, step: 0.001 }),
      eS = k.slider({ id: 'eta', sym: T`\eta`, label: 'label noise', min: 0, max: 0.45, step: 0.01, value: 0.2 }), dens = k.check({ id: 'q', label: 'Show the posterior density', value: true });
    k.row(th, sd, eS, dens); const ch = k.chart({ h: 250 }), out = k.read(), ts = lin(-0.3, 1.3, 641);
    k.on(() => { const m = th.val(), sv = sd.val(), eta = eS.val(), dn = (t) => Math.exp(-0.5 * ((t - m) / sv) ** 2) / (sv * Math.sqrt(2 * Math.PI)), gq = lin(m - 6 * sv, m + 6 * sv, 801), dq = gq[1] - gq[0];
      const RQ = gq.reduce((t, q) => t + Rth(q, eta) * dn(q) * dq, 0) / gq.reduce((t, q) => t + dn(q) * dq, 0), sc = 0.45 / dn(m);
      ch.set({ title: 'Risk of each threshold classifier and a Gaussian posterior over them', x: { label: 'threshold t', min: -0.3, max: 1.3 }, y: { min: 0, max: 0.75 },
        series: [{ name: 'risk', color: 1, width: 2.5, pts: ts.map((t) => [t, Rth(t, eta)]), fn: T`$R(t)=\eta+(1-2\eta)\,|t-\tfrac12|$, $t$ clipped to $[0,1]$, $\eta=${tn(eta)}$` }]
          .concat(dens.val() ? [{ name: 'posterior', color: 2, dash: true, pts: ts.map((t) => [t, dn(t) * sc]), fn: T`density of $Q=N(\theta,s^2)$, rescaled; $\theta=${tn(m)}$, $s=${tn(sv, 3)}$` }] : []),
        hlines: [{ y: RQ, left: true, label: 'Gibbs risk R(Q)', name: 'Gibbs risk', fn: T`$R(Q)=\mathbb E_{t\sim Q}R(t)=${tn(RQ, 3)}$` }], marks: [{ x: m, y: Rth(m, eta), name: 'center', fn: T`$R(\theta)=${tn(Rth(m, eta), 3)}$` }] });
      out.say(T`$R(Q)=\mathbb E_{h\sim Q}R(h)=$ **${num(RQ, 3)}**, against $R(\theta)=${num(Rth(m, eta), 3)}$ at the center. Spreading the posterior costs risk where the risk curve bends upward, which is the price paid for a smaller $\mathrm{KL}(Q\,\|\,P)$ in the bound.`); });
  });

  /* 13.2 The kl form of the bound against its square-root relaxation. */
  I.add('klinv', (host, k) => {
    const KL = k.slider({ id: 'kl', sym: T`\mathrm{KL}(Q\|P)`, label: '', min: 1, max: 1e5, value: 300, log: true, step: 0.001, fmt: (v) => num(v, 0) }), nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 100, max: 1e7, value: 6e4, log: true, int: true, step: 0.00001, fmt: pf }),
      rh = k.slider({ id: 'r', sym: T`\hat R_n(Q)`, label: 'empirical risk', min: 0, max: 0.5, step: 0.005, value: 0.02 }), dS = k.slider({ id: 'd', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, value: 0.05, log: true, step: 0.001, fmt: (v) => v.toPrecision(2) }),
      diag = k.check({ id: 'diag', label: 'Show the line of no gap', value: true });
    k.row(KL, nS, rh, dS, diag); const ch = k.chart({ h: 250 }), out = k.read(), qs = lin(0, 0.5, 101);
    k.on(() => { const n = nS.val(), dl = dS.val(), c = (KL.val() + Math.log(2 * Math.sqrt(n) / dl)) / n, q0 = rh.val(), a = klInv(q0, c), b = Math.min(1, q0 + Math.sqrt(c / 2));
      ch.set({ title: 'Bounds on R(Q) as functions of the empirical risk', x: { label: 'empirical risk of Q', min: 0, max: 0.5 }, y: { label: 'bound on R(Q)', min: 0, max: 1 },
        keyTop: [{ kind: 'none', name: 'with', fn: T`$c=\bigl(\mathrm{KL}(Q\|P)+\ln(2\sqrt n/\delta)\bigr)/n=${I.sci(c)}$` }],
        series: [{ name: 'kl form', color: 1, width: 2.5, pts: qs.map((q) => [q, klInv(q, c)]), fn: T`$\sup\{p:\mathrm{kl}(\hat R_n\,\|\,p)\le c\}$` }, { name: 'square-root form', color: 2, width: 2.5, pts: qs.map((q) => [q, Math.min(1, q + Math.sqrt(c / 2))]), fn: T`$\hat R_n+\sqrt{c/2}$` }]
          .concat(diag.val() ? [{ name: 'no gap', color: 'muted', dash: true, pts: [[0, 0], [0.5, 0.5]], fn: T`$R(Q)=\hat R_n(Q)$` }] : []), marks: [{ x: q0, y: a }, { x: q0, y: b, color: 2 }] });
      out.say(T`At empirical risk ${num(q0, 3)} the kl form gives **${num(a, 4)}** and the square-root form **${num(b, 4)}**. Near zero empirical risk the kl gap is of order $c$, the square-root gap of order $\sqrt c$; near $\tfrac12$ the two agree.`); });
  });

  /* 13.3 Change of measure for Gaussians: equality exactly at the Gibbs posterior. */
  I.add('dv', (host, k) => {
    const mu = k.slider({ id: 'm', sym: T`\mu`, label: 'mean of Q', min: -2, max: 3, step: 0.05, value: 0.5 }), sd = k.slider({ id: 's', sym: 's', label: 'spread of Q', min: 0.2, max: 2, step: 0.05, value: 0.6 }),
      la = k.slider({ id: 'l', sym: T`\lambda`, label: 'in \u03C6(h) = \u03BBh', min: 0, max: 2.5, step: 0.05, value: 1.5 }), sp = k.slider({ id: 'p', sym: 's_P', label: 'spread of the prior', min: 0.5, max: 2, step: 0.05, value: 1 }),
      gib = k.check({ id: 'gib', label: 'Show the Gibbs posterior', value: true });
    k.row(mu, sd, la, sp, gib, k.button('Use the Gibbs posterior', () => { const v = sp.val(); mu.set(+(la.val() * v * v).toFixed(2)); sd.set(v); }));
    const ch = k.chart({ h: 240 }), out = k.read(), hs = lin(-4, 5, 361), g = (h, m, v) => Math.exp(-0.5 * ((h - m) / v) ** 2) / (v * Math.sqrt(2 * Math.PI));
    k.on(() => { const m = mu.val(), v = sd.val(), l = la.val(), vp = sp.val(), lhs = l * m, KLv = Math.log(vp / v) + (v * v + m * m) / (2 * vp * vp) - 0.5, lmg = l * l * vp * vp / 2, rhs = KLv + lmg, gap = Math.log(vp / v) + (v * v + (m - l * vp * vp) ** 2) / (2 * vp * vp) - 0.5, top = 1.1 * Math.max(0.5, 1 / (Math.min(v, vp) * Math.sqrt(2 * Math.PI)));
      ch.set({ title: 'A prior P, a posterior Q and the Gibbs posterior \u221D e^\u03C6 dP', x: { label: 'h', min: -4, max: 5 }, y: { min: 0, max: top },
        series: [{ name: 'prior', color: 'muted', dash: true, pts: hs.map((h) => [h, g(h, 0, vp)]), fn: T`$P=N(0,s_P^2)$, $s_P=${tn(vp)}$` }, { name: 'posterior', color: 1, width: 2.5, pts: hs.map((h) => [h, g(h, m, v)]), fn: T`$Q=N(\mu,s^2)$, $\mu=${tn(m)}$, $s=${tn(v)}$` }]
          .concat(gib.val() ? [{ name: 'Gibbs posterior', color: 2, dash: true, pts: hs.map((h) => [h, g(h, l * vp * vp, vp)]), fn: T`$\propto e^{\lambda h}\,dP(h)$, which is $N(\lambda s_P^2,s_P^2)$; $\lambda=${tn(l)}$` }] : []) });
      out.say(T`$\mathbb E_Q\varphi=\lambda\mu=${num(lhs, 3)}\le\mathrm{KL}(Q\|P)+\ln\mathbb E_Pe^{\varphi}=${num(KLv, 3)}+${num(lmg, 3)}=${num(rhs, 3)}$. The gap is $\mathrm{KL}(Q\,\|\,\text{Gibbs})=$ **${num(gap, 4)}**, zero exactly when $Q$ is the Gibbs posterior.`); });
  });

  /* 13.4 A point mass: the complexity term is a description length. */
  I.add('occam', (host, k) => {
    const bits = k.slider({ id: 'b', sym: T`\log_2\tfrac1{P(h)}`, label: 'description length, bits', min: 0, max: 1000, step: 1, value: 100, int: true }), nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 100, max: 1e7, value: 1e4, log: true, int: true, step: 0.00001, fmt: pf }),
      dS = k.slider({ id: 'd', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, value: 0.05, log: true, step: 0.001, fmt: (v) => v.toPrecision(2) }), more = k.check({ id: 'more', label: 'Also show n/10 and 10n', value: true });
    k.row(bits, nS, dS, more); const ch = k.chart({ h: 240 }), out = k.read(), bs = lin(0, 1000, 101);
    k.on(() => { const n = nS.val(), b = bits.val(), dl = dS.val(), term = (q, nn) => Math.sqrt((q * Math.LN2 + Math.log(2 * Math.sqrt(nn) / dl)) / (2 * nn)), fx = (nn) => T`$\sqrt{\bigl(\ln\frac1{P(h)}+\ln\frac{2\sqrt n}\delta\bigr)/2n}$ with $n=${I.sci(nn)}$, $\delta=${tn(dl, 3)}$`;
      ch.set({ title: 'Complexity term of the bound for a point mass on h', x: { label: 'description length in bits', min: 0, max: 1000 }, y: { min: 0, max: 0.5 },
        series: (more.val() ? [{ name: 'n/10', color: 'muted', dash: true, pts: bs.map((q) => [q, term(q, n / 10)]), fn: fx(n / 10) }] : []).concat([{ name: 'n', color: 1, width: 2.5, pts: bs.map((q) => [q, term(q, n)]), fn: fx(n) }],
          more.val() ? [{ name: '10n', color: 2, dash: true, pts: bs.map((q) => [q, term(q, n * 10)]), fn: fx(n * 10) }] : []), marks: [{ x: b, y: term(b, n), name: 'your hypothesis', fn: T`$${b}$ bits: $${tn(term(b, n), 4)}$` }] });
      out.say(T`A hypothesis that takes ${b} bits to name under the prior pays **${num(term(b, n), 4)}** with $n=${I.sci(n)}$. With the uniform prior on $N$ hypotheses every one takes $\log_2N$ bits, which is the finite-class bound of Unit 11.`); });
  });

  /* 13.5 Flat against sharp minima: the best PAC-Bayes bound for each, optimized over the noise level. */
  I.add('flat', (host, k) => {
    const nS = k.slider({ id: 'n', sym: 'n', label: 'examples', min: 100, max: 1e6, value: 1e4, log: true, int: true, step: 0.00001, fmt: pf }), aS = k.slider({ id: 'a', sym: 'a_s', label: 'curvature of the sharp minimum', min: 10, max: 1e4, value: 400, log: true, step: 0.001, fmt: (v) => num(v, 0) }),
      fS = k.slider({ id: 'f', sym: 'a_f', label: 'curvature of the flat minimum', min: 1, max: 50, value: 4, log: true, step: 0.001, fmt: (v) => num(v, 1) });
    k.row(nS, aS, fS); const ch = k.chart({ h: 250 }), out = k.read(), ss = I.logs(1e-3, 3, 90), zs = lin(-5, 5, 201), wz = zs.map((z) => Math.exp(-z * z / 2)), wsum = wz.reduce((a, b) => a + b, 0);
    const noisy = (a, sg) => zs.reduce((t, z, i) => t + Math.min(1, 0.02 + 0.5 * a * (sg * z) ** 2) * wz[i], 0) / wsum;
    k.on(() => { const n = nS.val(), sharp = { w: 0.8, a: aS.val() }, flat = { w: 1.2, a: fS.val() }, B = (mn, sg) => Math.min(1.2, noisy(mn.a, sg) + Math.sqrt((mn.w * mn.w / (2 * sg * sg) + Math.log(2 * Math.sqrt(n) / 0.05)) / (2 * n)));
      const cs = ss.map((sg) => [sg, B(sharp, sg)]), cf = ss.map((sg) => [sg, B(flat, sg)]), bs = cs.reduce((m, q) => (q[1] < m[1] ? q : m)), bf = cf.reduce((m, q) => (q[1] < m[1] ? q : m));
      ch.set({ title: 'PAC-Bayes bound around each minimum as the posterior noise \u03C3 grows (prior N(0, \u03C3\u00B2))', x: { label: 'noise level \u03C3', log: true, min: 1e-3, max: 3 }, y: { label: 'bound', min: 0, max: 1.2 },
        keyTop: [{ kind: 'none', name: 'each curve', fn: T`$\mathbb E_{\varepsilon\sim N(0,\sigma^2)}\ell(w+\varepsilon)+\sqrt{\bigl(\mathrm{KL}+\ln(2\sqrt n/\delta)\bigr)/2n}$ with $\ell(w+\varepsilon)=\min\bigl(1,0.02+\tfrac a2\varepsilon^2\bigr)$, $\mathrm{KL}=\tfrac{w^2}{2\sigma^2}$, $\delta=0.05$, $n=${I.sci(n)}$` }],
        series: [{ name: 'flat minimum', color: 1, width: 2.5, pts: cf, fn: T`$a=a_f=${tn(flat.a, 1)}$ at $w=1.2$` }, { name: 'sharp minimum', color: 2, width: 2.5, pts: cs, fn: T`$a=a_s=${tn(sharp.a, 0)}$ at $w=0.8$` }],
        marks: [{ x: bf[0], y: bf[1], name: 'best for the flat one', fn: T`$${tn(bf[1], 3)}$ at $\sigma=${tn(bf[0], 3)}$` }, { x: bs[0], y: bs[1], color: 2, name: 'best for the sharp one', fn: T`$${tn(bs[1], 3)}$ at $\sigma=${tn(bs[0], 3)}$` }] });
      out.say(T`Both minima have training loss 0.02. The best bound is **${num(bf[1], 3)}** at the flat minimum and **${num(bs[1], 3)}** at the sharp one: the flatter minimum tolerates more noise, so its posterior can stay closer to the prior. One weight only, for the picture.`); });
  });

  /* symmetric eigendecomposition by cyclic Jacobi rotations */
  const jacobi = (S) => { const n = S.length, a = S.map((r) => r.slice()), V = M.range(n, (i) => M.range(n, (j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q]; if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-300) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
        for (let r = 0; r < n; r++) { const x = a[r][p], y = a[r][q]; a[r][p] = c * x - sn * y; a[r][q] = sn * x + c * y; } for (let r = 0; r < n; r++) { const x = a[p][r], y = a[q][r]; a[p][r] = c * x - sn * y; a[q][r] = sn * x + c * y; }
        for (let r = 0; r < n; r++) { const x = V[r][p], y = V[r][q]; V[r][p] = c * x - sn * y; V[r][q] = sn * x + c * y; } } }
    return { val: a.map((r, i) => r[i]), vec: V }; };

  /* 14.1 The random-label experiment on a small scale: random ReLU features, trained by gradient descent. */
  I.add('randomlabels', (host, k) => {
    let m = 240; const n = 60, r0 = M.rng(21), Xtr = M.range(n, () => [2 * r0() - 1, 2 * r0() - 1]), Xte = M.range(400, () => [2 * r0() - 1, 2 * r0() - 1]), lab = (p) => (p[0] * p[0] + p[1] * p[1] < 0.5 ? 1 : -1);
    const ytrue = Xtr.map(lab), yte = Xte.map(lab), flip = M.range(n, () => r0()), rnd = M.range(n, () => (r0() < 0.5 ? 1 : -1)), base = {}, sets = {};
    const pS = k.slider({ id: 'p', sym: 'p', label: 'fraction randomized in the middle run', min: 0.05, max: 0.95, step: 0.05, value: 0.5 });
    k.row(k.seg('random features', [['60', '60'], ['240', '240'], ['960', '960']], '240', (v) => { m = +v; }, { sym: 'm' }), pS);
    const ch = k.chart({ h: 260 }), out = k.read(), ts = [0].concat(I.logs(1, 1e8, 80));
    const setup = (mm) => { if (base[mm]) return base[mm]; const r = M.rng(5 + mm), Wf = M.range(mm, () => [2 * M.gauss(r), 2 * M.gauss(r), 2 * r() - 1]), feat = (p) => Wf.map((w) => relu(w[0] * p[0] + w[1] * p[1] + w[2]) / Math.sqrt(mm));
      const F = Xtr.map(feat), Ft = Xte.map(feat), K = F.map((a) => F.map((b) => a.reduce((t, v, j) => t + v * b[j], 0) / n)), Kt = Ft.map((a) => F.map((b) => a.reduce((t, v, j) => t + v * b[j], 0) / n)), E = jacobi(K), eta = 1 / Math.max(...E.val);
      return (base[mm] = { E, Kt, eta }); };
    const study = (mm, p) => { const key = mm + ':' + p; if (sets[key]) return sets[key]; const { E, Kt, eta } = setup(mm);
      const run = (y) => { const proj = E.vec[0].map((_, i) => E.vec.reduce((t, row, q) => t + row[i] * y[q], 0)); return ts.map((t) => { const f = E.val.map((l) => Math.pow(Math.max(0, 1 - eta * l), t)), yh = y.map((yy, q) => yy - E.vec[q].reduce((acc, v, i) => acc + v * f[i] * proj[i], 0));
        return { t, err: yh.filter((v, q) => Math.sign(v) !== y[q]).length / n }; }); };
      const test = (y, t) => { const proj = E.vec[0].map((_, i) => E.vec.reduce((acc, row, q) => acc + row[i] * y[q], 0)), a = E.val.map((l, i) => (l > 1e-12 ? (1 - Math.pow(Math.max(0, 1 - eta * l), t)) / (n * l) * proj[i] : 0)), alpha = E.vec.map((row) => row.reduce((acc, v, i) => acc + v * a[i], 0));
        return Kt.filter((row, q) => Math.sign(row.reduce((acc, v, j) => acc + v * alpha[j] * n, 0)) === yte[q]).length / Kt.length; };
      return (sets[key] = [0, p, 1].map((pp) => { const y = ytrue.map((v, i) => (flip[i] < pp ? rnd[i] : v)), tr = run(y), fit = tr.find((o) => o.err === 0); return { p: pp, tr, fit: fit ? fit.t : null, acc: test(y, fit ? fit.t : 1e8) }; })); };
    k.on(() => { const p = pS.val(), S = study(m, p), cols = [1, 3, 2], FN = [T`labels $y_i=\mathrm{sign}(0.5-\|x_i\|^2)$`, T`a fraction $p=${tn(p)}$ of those labels replaced by random signs`, T`all labels random signs`];
      ch.set({ title: 'Training error of gradient descent on random-feature regression, by fraction of labels randomized', x: { label: 'epochs', log: true, min: 1, max: 1e8 }, y: { label: 'training error', min: 0, max: 0.6 },
        keyTop: [{ kind: 'none', name: 'model', fn: T`$f(x)=\sum_{j=1}^ma_j\,\mathrm{ReLU}(w_j\cdot x+b_j)/\sqrt m$ with random fixed $w_j,b_j$; gradient descent on $\frac1{2n}\sum_i(f(x_i)-y_i)^2$ from $a=0$, $\eta=1/\lambda_{\max}$; $n=60$, $m=${m}$` }],
        series: S.map((o, i) => ({ name: o.p === 0 ? 'true labels' : o.p === 1 ? 'all labels random' : 'part random', color: cols[i], width: 2.5, pts: o.tr.filter((q) => q.t >= 1).map((q) => [q.t, q.err]), fn: T`training error with ` + FN[i] })) });
      const fmtFit = (o) => (o.fit != null ? (o.fit < 1.5 ? 'at once' : 'after about ' + Math.round(o.fit).toLocaleString('en-US') + ' epochs') : 'not within $10^8$ epochs');
      out.say(T`${m} features, 60 training points. Zero training error: true labels ${fmtFit(S[0])}, ${Math.round(100 * p)}% random ${fmtFit(S[1])}, all random ${fmtFit(S[2])}. Test accuracy once fitted: **${num(100 * S[0].acc, 0)}%**, ${num(100 * S[1].acc, 0)}%, ${num(100 * S[2].acc, 0)}%. The same model and algorithm memorize noise, only more slowly.`); });
  });

  /* 14.2 Memorization with 2n + d weights: interlaced biases make a triangular system. */
  I.add('memorize', (host, k) => {
    let seed = 2; const nS = k.slider({ id: 'n', sym: 'n', label: 'points', min: 2, max: 16, step: 1, value: 7, int: true }), thS = k.slider({ id: 'th', sym: T`\theta`, label: 'where each bias sits between two points', min: 0.1, max: 0.9, step: 0.05, value: 0.5 }),
      bm = k.check({ id: 'bm', label: 'Mark the biases', value: false });
    k.row(nS, thS, bm, k.button('New labels', () => { seed++; })); const g1 = k.box(), g2 = k.box(); k.grid(g1, g2); const ch = k.chart({}, g1), svg = k.svg(300, 300, 'The matrix of the linear system', g2), mk = k.plotted(null, 'Drawn', g2), out = k.read();
    k.on(() => { const n = nS.val(), th = thS.val(), r = M.rng(seed * 7 + n), z = M.range(n, (i) => (i + 0.3 + 0.4 * r()) / n), y = M.range(n, () => 2 * r() - 1), b = z.map((v, j) => (j ? z[j - 1] + th * (v - z[j - 1]) : v - 0.5 / n));
      const Am = z.map((zi) => b.map((bj) => relu(zi - bj))), c = []; for (let i = 0; i < n; i++) { let v = y[i]; for (let j = 0; j < i; j++) v -= Am[i][j] * c[j]; c.push(v / Am[i][i]); }
      const f = (x) => b.reduce((t, bj, j) => t + c[j] * relu(x - bj), 0), xs = lin(0, 1, 401);
      ch.set({ title: 'A network with n units through n points', x: { label: 'z = a\u00B7x', min: 0, max: 1 }, series: [{ name: 'network', color: 1, width: 2.5, pts: xs.map((x) => [x, f(x)]), fn: T`$\Phi(z)=\sum_{j=1}^nc_j\,\mathrm{ReLU}(z-b_j)$, $b_j=z_{j-1}+\theta(z_j-z_{j-1})$, $\theta=${tn(th)}$` },
        { name: 'labels', color: 2, mode: 'points', r: 4.5, pts: z.map((v, i) => [v, y[i]]), fn: T`$(z_i,y_i)$, $y_i\sim U[-1,1]$, $n=${n}$` }], marks: bm.val() ? b.map((v) => ({ x: v, y: f(v), color: 3 })) : [], key: bm.val() ? [{ kind: 'dot', color: 3, name: 'biases', fn: T`the kinks $b_j$` }] : [] });
      const cell = 260 / n, mx = Math.max(...Am.flat()), kids = [];
      Am.forEach((row, i) => row.forEach((v, j) => kids.push(s('rect', { x: 20 + j * cell, y: 20 + i * cell, width: cell - 1, height: cell - 1, class: v > 0 ? 'bar1' : 'barm', opacity: v > 0 ? 0.25 + 0.75 * v / mx : 0.25 }))));
      svg.replaceChildren(...kids);
      mk.set([{ kind: 'area', color: 'var(--s1)', name: 'matrix', fn: T`$A_{ij}=\mathrm{ReLU}(z_i-b_j)$, row $i$, column $j$; darker is larger, grey is 0` }]);
      out.say(T`The biases sit between consecutive points, so $\mathrm{ReLU}(z_i-b_j)=0$ for $j>i$: the matrix is lower triangular with a positive diagonal, and forward substitution gives output weights that fit any labels. Weights: $2n+d=${2 * n + 1}$ for $n=${n}$ points in $d=1$.`); });
  });

  /* 14.3 Gradient descent from the origin finds the minimum-norm solution; from elsewhere it does not. */
  I.add('minnorm', (host, k) => {
    const a = [1, 0.6], yv = 1.2, na = a[0] * a[0] + a[1] * a[1], wd = [a[0] * yv / na, a[1] * yv / na];
    const x0 = k.slider({ id: 'x', sym: 'w_{0,1}', label: 'start, first weight', min: -1.5, max: 2, step: 0.05, value: -1 }), y0 = k.slider({ id: 'y', sym: 'w_{0,2}', label: 'start, second weight', min: -1.5, max: 2, step: 0.05, value: 1.5 }),
      eS = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.05, max: 1.4, step: 0.05, value: 0.4 }), TS = k.slider({ id: 'T', label: 'Steps drawn', min: 5, max: 100, step: 5, value: 40, int: true });
    k.row(x0, y0, eS, TS, k.button('Start at 0', () => { x0.set(0); y0.set(0); })); const fld = k.field({ h: 360, w: 640 }), out = k.read();
    k.on(() => { const e = eS.val(), T0 = TS.val(); let w = [x0.val(), y0.val()]; const Pp = [w.slice()]; for (let t = 0; t < T0; t++) { const res = a[0] * w[0] + a[1] * w[1] - yv; w = [w[0] - e * res * a[0], w[1] - e * res * a[1]]; Pp.push(w.slice()); }
      const lineP = [[-1.5, (yv + 1.5 * a[0]) / a[1]], [2.2, (yv - 2.2 * a[0]) / a[1]]];
      fld.set({ title: 'Loss \u00BD(a\u00B7w \u2212 y)\u00B2 with one equation in two unknowns: every point of the line is a solution', key: 'mn', xmin: -1.6, xmax: 2.2, ymin: -1.6, ymax: 2.2, f: (p, q) => 0.5 * (a[0] * p + a[1] * q - yv) ** 2, levels: [0.02, 0.1, 0.3, 0.6, 1, 1.6],
        fn: T`levels of $\tfrac12(a\cdot w-y)^2$, $a=(1,0.6)$, $y=1.2$`,
        paths: [{ pts: lineP, color: 'muted', dots: false, name: 'solutions', fn: T`the line $a\cdot w=y$` }, { pts: Pp, color: 1, name: 'gradient descent', fn: T`$w_{t+1}=w_t-\eta\,(a\cdot w_t-y)\,a$ from $w_0=(${tn(x0.val())},${tn(y0.val())})$, $\eta=${tn(e)}$, ${T0} steps` }],
        marks: [{ x: wd[0], y: wd[1], label: 'minimum norm', name: 'minimum norm', fn: T`$w^\dagger=a\,y/\|a\|^2$` }, { x: 0, y: 0, color: 'muted', name: 'origin', fn: T`$w=0$` }] });
      const nl = Math.hypot(w[0], w[1]), nd = Math.hypot(wd[0], wd[1]);
      out.say(T`Gradient descent ends at $(${num(w[0], 3)},\,${num(w[1], 3)})$ with norm **${num(nl, 3)}**; the minimum-norm solution has norm ${num(nd, 3)}. Every gradient is a multiple of $a$, so the component of the start orthogonal to $a$ never changes. From 0 that component is 0, and the limit is $w^\dagger$.` + (e * na >= 2 ? T` With $\eta\|a\|^2\ge2$ the steps overshoot and diverge.` : '')); });
  });

  /* 14.4 Double descent, from the limiting risk of minimum-norm least squares with isotropic features. */
  I.add('double', (host, k) => {
    let wide = false; const s2 = k.slider({ id: 's', sym: T`\sigma^2`, label: 'noise variance', min: 0, max: 1, step: 0.01, value: 0.25 }), r2 = k.slider({ id: 'r', sym: T`\|\beta\|^2`, label: 'signal', min: 0.2, max: 4, step: 0.05, value: 1 }),
      nul = k.check({ id: 'nul', label: 'Show the risk of predicting 0', value: true });
    k.row(s2, r2, nul, k.seg('Range of p/n', [['n', '0.1 to 10'], ['w', '0.01 to 100']], 'n', (v) => { wide = v === 'w'; })); const ch = k.chart({ h: 260 }), out = k.read();
    k.on(() => { const lo = wide ? 0.01 : 0.1, hi = 1 / lo, gs = I.logs(lo, hi, 300).filter((g) => Math.abs(g - 1) > 0.004), sv = s2.val(), rv = r2.val(), R = (g) => (g < 1 ? sv * g / (1 - g) : rv * (1 - 1 / g) + sv / (g - 1)), top = 3 * (rv + sv) + 0.1, over = gs.filter((g) => g > 1).map((g) => [g, R(g)]), bo = over.reduce((m, q) => (q[1] < m[1] ? q : m));
      ch.set({ title: 'Limiting excess risk of the minimum-norm least-squares fit, p features and n examples', x: { label: 'p / n', log: true, min: lo, max: hi }, y: { label: 'excess risk', min: 0, max: top },
        series: [{ name: 'p < n', color: 1, width: 2.5, pts: gs.filter((g) => g < 1).map((g) => [g, Math.min(R(g), top * 1.2)]), fn: T`least squares: $\sigma^2\gamma/(1-\gamma)$ with $\gamma=p/n<1$` }, { name: 'p > n', color: 2, width: 2.5, pts: over.map((q) => [q[0], Math.min(q[1], top * 1.2)]), fn: T`minimum-norm interpolation: $\|\beta\|^2(1-1/\gamma)+\sigma^2/(\gamma-1)$, $\gamma>1$` }],
        hlines: nul.val() ? [{ y: rv, label: 'predicting 0', name: 'predicting 0', fn: T`$\|\beta\|^2=${tn(rv)}$` }] : [], vlines: [{ x: 1, label: 'p = n', name: 'interpolation threshold', fn: T`$p=n$` }], marks: [{ x: bo[0], y: bo[1], color: 2, name: 'lowest point past p = n', fn: T`$${tn(bo[1], 3)}$ at $p/n\approx${tn(bo[0])}$` }] });
      out.say(T`Below $p=n$ the risk is pure variance. Above, its lowest point is **${num(bo[1], 3)}** at $p/n\approx${num(bo[0], 2)}$, with $\sigma^2=${tn(sv)}$ and $\|\beta\|^2=${tn(rv)}$. At $p=n$ it is infinite whenever $\sigma^2>0$. ${sv === 0 ? 'Without noise there is no peak.' : 'Raise the noise and the peak widens.'}`); });
  });

  /* 14.5 Algorithmic stability: two SGD runs on samples that differ in one example. */
  I.add('stability', (host, k) => {
    const n = 50, d = 10, r0 = M.rng(9), Ad = M.range(n, () => M.range(d, () => M.gauss(r0) / Math.sqrt(d))), xo = M.range(d, () => M.gauss(r0)), bd = Ad.map((a) => a.reduce((t, v, i) => t + v * xo[i], 0) + 0.3 * M.gauss(r0));
    const A2 = Ad.map((a) => a.slice()), b2 = bd.slice(); A2[0] = M.range(d, () => M.gauss(r0) / Math.sqrt(d)); b2[0] = 0.3 * M.gauss(r0);
    let seed = 3; const eta = k.slider({ id: 'e', sym: T`\eta`, label: 'step size', min: 0.01, max: 1, value: 0.2, log: true, step: 0.001 }), EPs = k.slider({ id: 'T', sym: 'T', label: 'passes over the data', min: 1, max: 60, step: 1, value: 20, int: true });
    k.row(eta, EPs, k.button('New order of examples', () => { seed++; })); const ch = k.chart({ h: 250 }), out = k.read();
    k.on(() => { const e = eta.val(), EP = EPs.val(), r = M.rng(seed), order = M.range(EP * n, () => Math.floor(r() * n)); let w = new Array(d).fill(0), v = new Array(d).fill(0); const pts = [[0, 0]];
      order.forEach((i, t) => { const g = (Am, b, x) => { const res = Am[i].reduce((acc, q, j) => acc + q * x[j], 0) - b[i]; return x.map((q, j) => q - e * res * Am[i][j]); }; w = g(Ad, bd, w); v = g(A2, b2, v); if ((t + 1) % 5 === 0) pts.push([(t + 1) / n, Math.hypot(...w.map((q, j) => q - v[j]))]); });
      const at = (ep) => pts.reduce((m, q) => (Math.abs(q[0] - ep) < Math.abs(m[0] - ep) ? q : m))[1];
      ch.set({ title: 'Distance between two SGD runs on samples that differ in one of 50 examples', x: { label: 'passes over the data', min: 0, max: EP }, y: { label: '\u2016w\u209C \u2212 w\u2032\u209C\u2016', min: 0 },
        series: [{ name: 'distance', color: 1, width: 2.5, pts, fn: T`$\|w_t-w'_t\|$, where both runs follow $w_{t+1}=w_t-\eta\,(a_{i_t}\cdot w_t-y_{i_t})\,a_{i_t}$ with the same order $i_t$ and $w_0=0$, on samples of $n=50$ that differ in example 1; $\eta=${tn(e, 3)}$` }] });
      out.say(T`With $\eta=${num(e, 3)}$ the runs are **${num(at(1), 3)}** apart after one pass and ${num(at(EP), 3)} after ${EP}. The two runs differ only when the changed example is drawn, about once per pass, so the gap grows slowly with the number of passes and in proportion to the step: few passes with small steps make the output depend little on any one example.`); });
  });
})();
