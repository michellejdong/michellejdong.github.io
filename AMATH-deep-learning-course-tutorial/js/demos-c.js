/* Figures for Part IV: shattering with lines, the VC bound, Rademacher complexity, a PAC-Bayes trade-off, double descent.
   Each figure lists what it plots with the formula and the current values, and splits its controls into formal
   variables (symbols of that formula) and other settings. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, P = window.Plot, U = window.UI, M = window.MathX, D = window.Demos, fmt = P.fmt, T = String.raw, tn = P.tn;

  /* ---------- 11. Shattering with lines ---------- */
  /* A labeling is realizable by a half-plane exactly when the two classes are strictly separated along some direction.
     It is enough to test the directions joining two points and the directions perpendicular to those. */
  const separate = (pts, mask) => { const pos = [], neg = []; pts.forEach((p, i) => (((mask >> i) & 1) ? pos : neg).push(p));
    if (!pos.length || !neg.length) return { nx: 0, ny: pos.length ? 1 : -1, c: pos.length ? -0.07 : 0.07, gap: 1 };
    let best = null; const tryDir = (nx, ny) => { const len = Math.hypot(nx, ny); if (len < 1e-12) return; nx /= len; ny /= len;
      [1, -1].forEach((sg) => { let lo = Infinity, hi = -Infinity; pos.forEach((p) => { lo = Math.min(lo, sg * (nx * p.x + ny * p.y)); }); neg.forEach((p) => { hi = Math.max(hi, sg * (nx * p.x + ny * p.y)); });
        if (lo - hi > 1e-7 && (!best || lo - hi > best.gap)) best = { gap: lo - hi, nx: sg * nx, ny: sg * ny, c: (lo + hi) / 2 }; }); };
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y; tryDir(dx, dy); tryDir(-dy, dx); }
    return best; };
  D.add('vc', {
    title: 'Which labelings can a line realize?',
    caption: 'Drag the numbered points, or focus one and use the arrow keys. Each small panel is one way to label them, filled for $+1$ and hollow for $-1$. The shaded side is a half-plane that realizes the labeling; a crossed panel has none. The points are shattered when no panel is crossed.',
    missions: [
      { id: 'three', text: 'Three points on a line give only 6 labelings. Move one point until all 8 appear.' },
      { id: 'four', text: 'Add a fourth point and reach 14 labelings. Look at which two are missing.' },
      { id: 'five', text: 'How many labelings can lines realize on five points in general position?', ask: { hint: 'count', ok: (v) => v === 22, miss: 'Not yet. Add a fifth point and read the count.' } }],
    build(api) {
      const line3 = () => [{ x: 0.25, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.75, y: 0.5 }], st = { pts: line3() }, extra = [{ x: 0.5, y: 0.82 }, { x: 0.3, y: 0.2 }];
      const W = 400, H = 260, X = (x) => 26 + x * (W - 52), Y = (y) => H - 26 - y * (H - 52);
      const pad = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pad', role: 'group', 'aria-label': 'Points to label' }), grid = h('div', { class: 'tiles' });
      const stats = U.stats([['count', 'Labelings realized'], ['shat', 'Shattered'], ['max', 'Most that lines allow']]), keyEl = h('div', { class: 'plotted' }); let nodes = [];
      const tile = (mask, r) => { const tx = (x) => 7 + x * 46, ty = (y) => 41 - y * 36, kids = [];
        if (r) { const px = r.c * r.nx, py = r.c * r.ny, ux = -r.ny, uy = r.nx, q = (a, b) => tx(px + a * ux + b * r.nx).toFixed(1) + ',' + ty(py + a * uy + b * r.ny).toFixed(1);
          kids.push(s('polygon', { points: [q(-3, 0), q(3, 0), q(3, 3), q(-3, 3)].join(' '), class: 'side' }), s('line', { x1: tx(px - 3 * ux), y1: ty(py - 3 * uy), x2: tx(px + 3 * ux), y2: ty(py + 3 * uy), class: 'cut' })); }
        else kids.push(s('line', { x1: 4, y1: 4, x2: 56, y2: 44, class: 'nope' }), s('line', { x1: 56, y1: 4, x2: 4, y2: 44, class: 'nope' }));
        st.pts.forEach((p, i) => kids.push(s('circle', { cx: tx(p.x), cy: ty(p.y), r: 4, class: ((mask >> i) & 1) ? 'plus' : 'minus' })));
        const word = st.pts.map((_, i) => (((mask >> i) & 1) ? '+' : '\u2212')).join(' ');
        return h('div', { class: 'tile' + (r ? '' : ' no'), title: word + (r ? ': realized by a line' : ': no line does this') }, s('svg', { viewBox: '0 0 60 48', role: 'img', 'aria-label': 'Labeling ' + word + (r ? ', realized by a line' : ', not realizable') }, kids), h('span', null, r ? word : 'no line')); };
      const refresh = () => { const n = st.pts.length; let count = 0; const tiles = []; for (let mask = 0; mask < (1 << n); mask++) { const r = separate(st.pts, mask); if (r) count++; tiles.push(tile(mask, r)); }
        grid.replaceChildren(...tiles); nodes.forEach((g, i) => g.setAttribute('transform', 'translate(' + X(st.pts[i].x) + ' ' + Y(st.pts[i].y) + ')'));
        stats.set({ count: count + ' of ' + (1 << n), shat: count === (1 << n) ? 'yes' : 'no', max: String(2 * (1 + (n - 1) + (n - 1) * (n - 2) / 2)) });
        P.key(keyEl, [{ kind: 'ring', color: 'var(--ink)', bg: 'var(--accent-soft)', name: 'points', fn: T`$x_1,\dots,x_n\in[0,1]^2$ with $n=${n}$; drag them` },
          { kind: 'area', color: 'var(--accent-soft)', name: 'each panel', fn: T`one labeling $(y_1,\dots,y_n)\in\{\pm1\}^n$ of the ${1 << n}: filled for $+1$, hollow for $-1$` },
          { kind: 'area', bg: 'color-mix(in srgb, var(--s1) 22%, var(--paper))', name: 'shaded side', fn: T`a half-plane $\{x:w\cdot x+b>0\}$ whose classifier $\mathrm{sign}(w\cdot x+b)$ gives exactly these labels` },
          { kind: 'none', name: 'crossed panel', fn: T`no half-plane realizes it; lines allow at most $2\bigl(1+(n-1)+\binom{n-1}2\bigr)$ labelings` }], 'Drawn');
        api.check('three', n === 3 && count === 8); api.check('four', n === 4 && count === 14); };
      const rebuild = () => { nodes = st.pts.map((p, i) => { const g = s('g', { class: 'pt', tabindex: 0, role: 'button', 'aria-label': 'Point ' + (i + 1) + '. Use the arrow keys to move it.' }, s('circle', { r: 13 }), s('text', { y: 4.5, 'text-anchor': 'middle' }, String(i + 1)));
          const to = (ev) => { const b = pad.getBoundingClientRect(); p.x = A.clamp(((ev.clientX - b.left) / b.width * W - 26) / (W - 52), 0, 1); p.y = A.clamp((H - 26 - (ev.clientY - b.top) / b.height * H) / (H - 52), 0, 1); refresh(); };
          g.addEventListener('pointerdown', (ev) => { g.setPointerCapture(ev.pointerId); g.classList.add('drag'); ev.preventDefault(); g.focus(); });
          g.addEventListener('pointermove', (ev) => { if (g.classList.contains('drag')) to(ev); });
          const up = () => g.classList.remove('drag'); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
          g.addEventListener('keydown', (ev) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!d) return; ev.preventDefault(); const stp = ev.shiftKey ? 0.1 : 0.02; p.x = A.clamp(p.x + d[0] * stp, 0, 1); p.y = A.clamp(p.y + d[1] * stp, 0, 1); refresh(); });
          return g; });
        pad.replaceChildren(s('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 8, class: 'bg' }), ...nodes); refresh(); };
      const nCtl = U.mark(h('div', { class: 'pick' }, h('span', { class: 'sym' }, A.tex('n')), h('span', null, 'points'), U.button('Add a point', () => { if (st.pts.length < 5) { st.pts.push(Object.assign({}, extra[st.pts.length - 3] || { x: 0.7, y: 0.25 })); rebuild(); } }),
        U.button('Remove a point', () => { if (st.pts.length > 2) { st.pts.pop(); rebuild(); } })), { formal: true });
      api.el.append(U.groups(nCtl, U.button('Three points on a line', () => { st.pts = line3(); rebuild(); })), h('p', { class: 'ptitle' }, 'Points to label: drag them, or focus one and use the arrow keys'), h('div', { class: 'chart' }, pad), stats, grid, keyEl); rebuild(); } });

  /* ---------- 11b. The VC bound as a calculator ---------- */
  const vcGap = (n, d, delta) => (n <= d ? Infinity : Math.sqrt(2 * d * Math.log(Math.E * n / d) / n) + Math.sqrt(Math.log(1 / delta) / (2 * n)));
  D.add('vcbound', {
    title: 'When does the VC bound say anything?',
    caption: 'The gap between test and training error is at most $\\sqrt{2d\\ln(en/d)/n}+\\sqrt{\\ln(1/\\delta)/2n}$ with probability $1-\\delta$ ($\\delta=0.05$ at the start), for a class of VC-dimension $d$ and $n$ samples. A value above 1 says nothing, since errors lie between 0 and 1.',
    missions: [
      { id: 'vacuous', text: 'A network with a million weights has VC-dimension of at least that order. Set $d=10^6$ and $n=50{,}000$ or fewer. What does the bound say?' },
      { id: 'useful', text: 'For $d=1000$, find a sample size that brings the bound down to 0.1.' }],
    build(api) {
      const st = { d: 100, n: 1e4, delta: 0.05, parts: false }, c1 = h('div'), stats = U.stats([['gap', 'Bound on the gap'], ['ratio', 'Samples per unit of d'], ['verdict', 'Verdict']]); let ch;
      const draw = () => { const g = vcGap(st.n, st.d, st.delta), ns = M.range(61, (i) => Math.pow(10, 2 + 7 * i / 60)), cap = (v) => Math.min(isFinite(v) ? v : 100, 100);
        const o = { title: 'The VC bound against sample size', x: { label: 'samples n', log: true, min: 100, max: 1e9 }, y: { label: 'bound on the gap', log: true, min: 1e-3, max: 100 }, h: 290, hlines: [{ y: 1, label: 'vacuous above this line', name: 'vacuous', fn: T`a gap above 1 says nothing about errors in $[0,1]$` }],
          marks: [{ x: st.n, y: cap(g), label: 'n', name: 'your sample size', fn: T`$n=${P.tn(st.n, 0)}$` }],
          series: [{ name: 'bound', color: 1, pts: ns.map((n) => [n, cap(vcGap(n, st.d, st.delta))]), fn: T`$\sqrt{2d\ln(en/d)/n}+\sqrt{\ln(1/\delta)/2n}$ for $n>d$, with $d=${P.tn(st.d, 0)}$, $\delta=${tn(st.delta, 3)}$` }]
            .concat(st.parts ? [{ name: 'complexity term', color: 2, dash: true, pts: ns.map((n) => [n, cap(n > st.d ? Math.sqrt(2 * st.d * Math.log(Math.E * n / st.d) / n) : Infinity)]), fn: T`$\sqrt{2d\ln(en/d)/n}$` }, { name: 'confidence term', color: 3, dash: true, pts: ns.map((n) => [n, Math.sqrt(Math.log(1 / st.delta) / (2 * n))]), fn: T`$\sqrt{\ln(1/\delta)/2n}$` }] : []) };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ gap: isFinite(g) ? g : 'no bound (n is at most d)', ratio: st.n / st.d >= 100 ? U.count(st.n / st.d) : fmt(st.n / st.d), verdict: !(g < 1) ? 'vacuous' : g <= 0.1 ? 'informative' : 'weak' });
        api.check('vacuous', st.d >= 9e5 && st.n <= 5.2e4 && !(g < 1)); api.check('useful', st.d >= 900 && st.d <= 1100 && g <= 0.1); };
      api.el.append(U.groups(U.slider('vcbound', { id: 'd', sym: 'd', label: 'VC-dimension', min: 1, max: 1e7, log: true, step: 0.05, value: st.d, int: true }, (v) => { st.d = v; draw(); }),
        U.slider('vcbound', { id: 'n', sym: 'n', label: 'samples', min: 100, max: 1e9, log: true, step: 0.05, value: st.n, int: true }, (v) => { st.n = v; draw(); }),
        U.slider('vcbound', { id: 'delta', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, log: true, value: st.delta, fmt: (v) => v.toPrecision(2) }, (v) => { st.delta = v; draw(); }),
        U.check('vcbound', { id: 'parts', label: 'Show the two terms separately', value: false }, (v) => { st.parts = v; draw(); })), c1, stats); draw(); } });

  /* ---------- 12. Rademacher complexity ---------- */
  D.add('rademacher', {
    title: 'Fitting random signs with a bounded linear class',
    caption: 'Empirical Rademacher complexity of $\\{x\\mapsto\\langle w,x\\rangle:\\|w\\|_2\\le B\\}$ on $n$ points of the unit sphere in $\\mathbb R^d$, estimated by averaging $\\tfrac Bn\\|\\sum_i\\sigma_ix_i\\|_2$ over random sign vectors (60 at the start). The dashed line is the bound $B/\\sqrt n$. The third curve is the parameter-counting bound $\\sqrt{2d\\ln(en/d)/n}$ for comparison; it controls a different loss, so compare shapes, not values.',
    missions: [
      { id: 'half', text: 'Starting from $n=100$, how large must $n$ be to halve the complexity?', ask: { hint: 'n', ok: (v) => Math.abs(v - 400) <= 40, miss: 'Not yet. The complexity falls like one over the square root of n.' } },
      { id: 'dim', text: 'Find a setting where the measured complexity is below 0.2 while the parameter-counting bound is vacuous.' },
      { id: 'norm', text: 'With $n$ at 100 or more, push the measured complexity above 0.5 using the norm bound alone.' }],
    build(api) {
      const NS = [10, 20, 50, 100, 200, 500, 1000], DS = [2, 5, 20, 50, 200], st = { ni: 3, di: 0, B: 1, seed: 1, draws: 60 }, cache = {};
      const c1 = h('div'), stats = U.stats([['mc', 'Measured complexity'], ['bound', 'Bound B / sqrt(n)'], ['vc', 'Parameter-counting bound']]); let ch;
      const measure = (d, seed) => { const R = st.draws, key = d + ':' + seed + ':' + R; if (cache[key]) return cache[key]; const r = M.rng(seed * 104729 + d), out = NS.map((n) => { const X = new Float64Array(n * d);
          for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < d; j++) { const g = M.gauss(r); X[i * d + j] = g; q += g * g; } q = Math.sqrt(q); for (let j = 0; j < d; j++) X[i * d + j] /= q; }
          let tot = 0; const v = new Float64Array(d); for (let t = 0; t < R; t++) { v.fill(0); for (let i = 0; i < n; i++) { const sg = r() < 0.5 ? -1 : 1; for (let j = 0; j < d; j++) v[j] += sg * X[i * d + j]; } let q = 0; for (let j = 0; j < d; j++) q += v[j] * v[j]; tot += Math.sqrt(q); }
          return tot / R / n; }); cache[key] = out; return out; };
      const draw = () => { const d = DS[st.di], n = NS[st.ni], base = measure(d, st.seed), mc = base[st.ni] * st.B, vc = vcGap(n, d, 1) , vcv = isFinite(vc) ? vc : Infinity;
        const o = { title: 'Complexity against sample size', x: { label: 'samples n', log: true, min: 10, max: 1000 }, y: { label: 'complexity', log: true, min: 0.01, max: 10 }, h: 300, hlines: [{ y: 1, label: 'vacuous above this line', name: 'vacuous', fn: T`1` }], marks: [{ x: n, y: mc, label: 'n = ' + n }],
          series: [{ name: 'measured complexity', color: 1, mode: 'both', pts: NS.map((m, i) => [m, base[i] * st.B]), fn: T`$\frac Bn\,\mathbb E_\sigma\bigl\|\sum_{i=1}^n\sigma_ix_i\bigr\|_2$, $x_i$ uniform on the unit sphere of $\mathbb R^{${d}}$, mean of ${st.draws} sign vectors; $B=${tn(st.B, 1)}$` },
            { name: 'bound', color: 'muted', dash: true, pts: NS.map((m) => [m, st.B / Math.sqrt(m)]), fn: T`$B/\sqrt n$` },
            { name: 'parameter-counting bound', color: 2, pts: NS.map((m) => { const g = vcGap(m, d, 1); return [m, Math.min(isFinite(g) ? g : 10, 10)]; }), fn: T`$\sqrt{2d\ln(en/d)/n}$, $d=${d}$` }] };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        stats.set({ mc, bound: st.B / Math.sqrt(n), vc: vcv >= 1 ? 'vacuous' : vcv });
        api.check('dim', mc < 0.2 && vcv >= 1); api.check('norm', n >= 100 && mc > 0.5); };
      api.el.append(U.groups(U.slider('rademacher', { id: 'n', sym: 'n', label: 'samples', min: 0, max: NS.length - 1, step: 1, value: st.ni, fmt: (i) => String(NS[i]) }, (v) => { st.ni = v; draw(); }),
        U.slider('rademacher', { id: 'd', sym: 'd', label: 'dimension', min: 0, max: DS.length - 1, step: 1, value: st.di, fmt: (i) => String(DS[i]) }, (v) => { st.di = v; draw(); }),
        U.slider('rademacher', { id: 'B', sym: 'B', label: 'norm bound', min: 0.5, max: 8, step: 0.5, value: st.B }, (v) => { st.B = v; draw(); }),
        U.slider('rademacher', { id: 'draws', label: 'Sign vectors averaged', min: 20, max: 200, step: 20, value: st.draws }, (v) => { st.draws = v; draw(); }), U.button('Draw new points', () => { st.seed++; draw(); })), c1, stats); draw(); } });

  /* ---------- 13. PAC-Bayes ---------- */
  D.add('pacbayes', {
    title: 'A PAC-Bayes bound as a trade-off',
    caption: 'Prior $N(0,\\sigma^2I)$, posterior $N(w,\\sigma^2I)$ around the trained weights, so $\\mathrm{KL}=R^2/2\\sigma^2$ with $R=\\|w\\|$. The perturbed training error is modeled as $0.02+c\\,\\sigma^2$, where the sharpness $c$ measures how fast the loss rises around $w$. The bound is the sum of that and $\\sqrt{(\\mathrm{KL}+\\ln(2\\sqrt n/\\delta))/2n}$ with $\\delta=0.05$ at the start. This is a toy model for the shape of the trade-off, not a bound for a real network.',
    missions: [
      { id: 'best', text: 'Find the noise level that minimizes the bound (within 2% of the best).' },
      { id: 'flat', text: 'Flatten the minimum: lower the sharpness to 0.5 or less and get the bound under 0.2.' },
      { id: 'prior', text: 'With sharpness 1 or more, still get under 0.2 by moving the prior closer or adding data.' }],
    build(api) {
      const st = { sig: 0.05, c: 1, R: 30, n: 5e4, delta: 0.05, parts: true }, c1 = h('div'), stats = U.stats([['kl', 'KL divergence'], ['emp', 'Perturbed training error'], ['comp', 'Complexity term'], ['bound', 'Bound'], ['best', 'Best noise level']]); let ch;
      const emp = (sg) => 0.02 + st.c * sg * sg, comp = (sg) => Math.sqrt((st.R * st.R / (2 * sg * sg) + Math.log(2 * Math.sqrt(st.n) / st.delta)) / (2 * st.n)), tot = (sg) => emp(sg) + comp(sg);
      const draw = () => { const xs = M.range(121, (i) => Math.pow(10, -2 + 3 * i / 120)), cap = (v) => Math.min(v, 2); let bi = 0; xs.forEach((x, i) => { if (tot(x) < tot(xs[bi])) bi = i; });
        const o = { title: 'The bound and its two terms against the noise level', x: { label: 'noise level of prior and posterior', log: true, min: 0.01, max: 10 }, y: { label: 'error', min: 0, max: 1.5 }, h: 310, hlines: [{ y: 1, label: 'vacuous above this line', name: 'vacuous', fn: T`1` }],
          marks: [{ x: st.sig, y: cap(tot(st.sig)), label: 'now', name: 'your noise level', fn: T`$\sigma=${tn(st.sig, 3)}$` }],
          series: [{ name: 'bound', color: 1, pts: xs.map((x) => [x, cap(tot(x))]), fn: T`$0.02+c\sigma^2+\sqrt{\bigl(R^2/2\sigma^2+\ln(2\sqrt n/\delta)\bigr)/2n}$` }]
            .concat(st.parts ? [{ name: 'perturbed training error', color: 2, pts: xs.map((x) => [x, cap(emp(x))]), fn: T`$0.02+c\sigma^2$, sharpness $c=${tn(st.c)}$` }, { name: 'complexity term', color: 3, pts: xs.map((x) => [x, cap(comp(x))]), fn: T`$\sqrt{\bigl(\mathrm{KL}+\ln(2\sqrt n/\delta)\bigr)/2n}$, $\mathrm{KL}=R^2/2\sigma^2$, $R=${tn(st.R, 1)}$, $n=${P.tn(st.n, 0)}$, $\delta=${tn(st.delta, 3)}$` }] : []) };
        if (ch) ch.set(o); else ch = P.chart(c1, o);
        const b = tot(st.sig); stats.set({ kl: st.R * st.R / (2 * st.sig * st.sig), emp: emp(st.sig), comp: comp(st.sig), bound: b >= 1 ? fmt(b) + ' (vacuous)' : b, best: xs[bi] });
        api.check('best', b <= 1.02 * tot(xs[bi])); api.check('flat', st.c <= 0.5 && b < 0.2); api.check('prior', st.c >= 1 && b < 0.2); };
      api.el.append(U.groups(U.slider('pacbayes', { id: 'sig', sym: T`\sigma`, label: 'noise level', min: 0.01, max: 10, log: true, value: st.sig }, (v) => { st.sig = v; draw(); }),
        U.slider('pacbayes', { id: 'c', sym: 'c', label: 'sharpness', min: 0.01, max: 10, log: true, value: st.c }, (v) => { st.c = v; draw(); }),
        U.slider('pacbayes', { id: 'R', sym: 'R', label: 'distance from the prior', min: 1, max: 100, log: true, value: st.R }, (v) => { st.R = v; draw(); }),
        U.slider('pacbayes', { id: 'n', sym: 'n', label: 'samples', min: 1000, max: 1e6, log: true, value: st.n, int: true }, (v) => { st.n = v; draw(); }),
        U.slider('pacbayes', { id: 'delta', sym: T`\delta`, label: 'failure probability', min: 0.001, max: 0.5, log: true, value: st.delta, fmt: (v) => v.toPrecision(2) }, (v) => { st.delta = v; draw(); }),
        U.check('pacbayes', { id: 'parts', label: 'Show the two terms', value: true }, (v) => { st.parts = v; draw(); })), c1, stats); draw(); } });

  /* ---------- 14. Double descent and random labels ---------- */
  D.add('descent', {
    title: 'Double descent with random features',
    caption: 'Forty training points in six dimensions, labeled by a small teacher network plus noise. From $p=n$ on the training error is zero and leaves the bottom of the chart. The model is a two-layer ReLU network whose first layer is random and frozen; only the $p$ output weights are fitted, by least squares for $p<n$ and by the minimum-norm interpolant for $p\\ge n$. Curves are medians over several draws of the random layer (five at the start); test error is the expected squared error on fresh noisy data.',
    missions: [
      { id: 'peak', text: 'Move the width to where the test error peaks.' },
      { id: 'memorize', text: 'Replace the labels by coin flips. What is the smallest width that fits them exactly?', ask: { hint: 'width', ok: (v) => v === 40, miss: 'Not yet. Find where the training error first drops to zero.' } },
      { id: 'second', text: 'With true labels, find a width beyond the peak whose test error beats every width below the peak.' }],
    build(api) {
      const PS = [1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 28, 32, 35, 37, 38, 39, 40, 41, 42, 43, 45, 48, 52, 60, 70, 85, 100, 130, 170, 220, 300, 400, 550, 750, 1000], n = 40, d = 6, NT = 200;
      const st = { pi: 9, sigma: 0.1, rand: false, seed: 3, draws: 5 }; let res = null, key = '', ch1, ch2; const c1 = h('div'), c2 = h('div'), stats = U.stats([['tr', 'Training error'], ['te', 'Test error'], ['norm', 'Norm of the output weights'], ['regime', 'Regime']]);
      const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
      const compute = () => { const r = M.rng(st.seed * 9973 + 1), sph = (rad) => { const v = []; let q = 0; for (let i = 0; i < d; i++) { const g = M.gauss(r); v.push(g); q += g * g; } q = Math.sqrt(q); return v.map((t) => t / q * rad); };
        const Ut = [sph(1), sph(1), sph(1)], dot = (a, b) => { let q = 0; for (let i = 0; i < d; i++) q += a[i] * b[i]; return q; }, teach = (x) => 1.2 * (Math.max(0, dot(Ut[0], x)) - Math.max(0, dot(Ut[1], x))) + 0.6 * dot(Ut[2], x);
        const X = [], y = [], XT = [], yT = []; for (let i = 0; i < n; i++) { const x = sph(Math.sqrt(d)); X.push(x); const noise = M.gauss(r), coin = r() < 0.5 ? -1 : 1; y.push(st.rand ? coin : teach(x) + st.sigma * noise); }
        for (let i = 0; i < NT; i++) { const x = sph(Math.sqrt(d)); XT.push(x); yT.push(st.rand ? 0 : teach(x)); }
        const pmax = PS[PS.length - 1], acc = PS.map(() => ({ te: [], tr: [], nm: [] }));
        for (let s0 = 0; s0 < st.draws; s0++) { const fr = M.rng(5000 + s0 * 7919), Wt = new Float64Array(pmax * d); for (let i = 0; i < pmax * d; i++) Wt[i] = M.gauss(fr) / Math.sqrt(d);
          const feat = (x) => { const o = new Float64Array(pmax); for (let j = 0; j < pmax; j++) { let t = 0; for (let i = 0; i < d; i++) t += Wt[j * d + i] * x[i]; o[j] = t > 0 ? t : 0; } return o; };
          const F = X.map(feat), FT = XT.map(feat), Kn = M.range(n, () => new Float64Array(n)); let done = 0;
          PS.forEach((p, pi) => { for (let a = done; a < p; a++) for (let i = 0; i < n; i++) { const v = F[i][a]; if (v) for (let k = 0; k < n; k++) Kn[i][k] += v * F[k][a]; } done = p; let c;
            if (p < n) { let mx = 0; const G = M.range(p, (a) => M.range(p, (b) => { let v = 0; for (let i = 0; i < n; i++) v += F[i][a] * F[i][b]; if (a === b) mx = Math.max(mx, v); return v; })); for (let a = 0; a < p; a++) G[a][a] += 1e-12 * mx; c = M.solve(G, M.range(p, (a) => { let v = 0; for (let i = 0; i < n; i++) v += F[i][a] * y[i]; return v; })); }
            else { let mx = 0; const KK = Kn.map((row, i) => { mx = Math.max(mx, row[i]); return Array.from(row); }); for (let i = 0; i < n; i++) KK[i][i] += 1e-12 * mx; const al = M.solve(KK, y); c = new Float64Array(p); for (let a = 0; a < p; a++) { let v = 0; for (let i = 0; i < n; i++) v += F[i][a] * al[i]; c[a] = v; } }
            let te = 0, tr = 0, nm = 0; for (let t = 0; t < NT; t++) { let v = 0; const row = FT[t]; for (let a = 0; a < p; a++) v += c[a] * row[a]; te += (v - yT[t]) * (v - yT[t]); } for (let i = 0; i < n; i++) { let v = 0; for (let a = 0; a < p; a++) v += c[a] * F[i][a]; tr += (v - y[i]) * (v - y[i]); } for (let a = 0; a < p; a++) nm += c[a] * c[a];
            acc[pi].te.push(te / NT + (st.rand ? 1 : st.sigma * st.sigma)); acc[pi].tr.push(tr / n); acc[pi].nm.push(Math.sqrt(nm * p)); }); }
        return PS.map((p, i) => ({ p, te: med(acc[i].te), tr: med(acc[i].tr), nm: med(acc[i].nm) })); };
      const draw = () => { const k = st.sigma + ':' + st.rand + ':' + st.seed + ':' + st.draws; if (k !== key) { res = compute(); key = k; } const cur = res[st.pi], cap = (v) => A.clamp(v, 1e-30, 1e4), dr = st.draws === 1 ? 'one draw' : 'median over ' + st.draws + ' draws';
        const o1 = { title: 'Training and test error against width', x: { label: 'width p (number of random features)', log: true, min: 1, max: 1000 }, y: { label: 'mean squared error', log: true, min: 1e-3, max: 100 }, h: 320,
          vlines: [{ x: n, label: 'p = n', name: 'interpolation threshold', fn: T`$p=n=40$` }], marks: [{ x: cur.p, y: A.clamp(cur.te, 1e-3, 100), label: 'width ' + cur.p, name: 'your width', fn: T`$p=${cur.p}$` }],
          keyTop: [{ kind: 'none', name: 'model', fn: T`$\hat f(x)=\sum_{j=1}^pc_j\,\mathrm{ReLU}(w_j\cdot x)$ with random frozen $w_j$; $c$ by least squares for $p<n$, the minimum-norm interpolant for $p\ge n$; $n=40$ points in $\mathbb R^6$, labels ` + (st.rand ? 'random signs' : T`$y=\text{teacher}(x)+\sigma\varepsilon$, $\sigma=${tn(st.sigma)}$`) }],
          series: [{ name: 'test error', color: 1, mode: 'both', r: 3, pts: res.map((q) => [q.p, cap(q.te)]), fn: T`$\mathbb E(\hat f(x)-y)^2$ on fresh data, ${dr} of the random layer` }, { name: 'training error', color: 2, mode: 'both', r: 3, pts: res.map((q) => [q.p, cap(q.tr)]), fn: T`$\frac1n\sum_i(\hat f(x_i)-y_i)^2$` }] };
        const o2 = { title: 'Norm of the fitted output weights against width', x: { label: 'width p', log: true, min: 1, max: 1000 }, y: { label: 'norm', log: true }, h: 200, vlines: [{ x: n, label: 'p = n' }], marks: [{ x: cur.p, y: cur.nm }], legend: true, series: [{ name: 'norm of the output weights', color: 3, pts: res.map((q) => [q.p, q.nm]), fn: T`$\sqrt p\,\|c\|_2$, ${dr}` }] };
        if (ch1) { ch1.set(o1); ch2.set(o2); } else { ch1 = P.chart(c1, o1); ch2 = P.chart(c2, o2); }
        stats.set({ tr: cur.tr < 1e-12 ? '0 (interpolates)' : cur.tr, te: cur.te, norm: cur.nm, regime: cur.p < n ? 'classical, p < n' : cur.p === n ? 'interpolation threshold' : 'overparameterized, p > n' });
        const below = Math.min(...res.filter((q) => q.p < n).map((q) => q.te)), top = res.reduce((a, q) => (q.te > a.te ? q : a), res[0]);
        api.check('peak', cur.p === top.p); api.check('second', !st.rand && cur.p > n && cur.te < below); };
      api.el.append(U.groups(U.slider('descent', { id: 'p', sym: 'p', label: 'width', min: 0, max: PS.length - 1, step: 1, value: st.pi, fmt: (i) => String(PS[i]) }, (v) => { st.pi = v; draw(); }),
        U.slider('descent', { id: 'sigma', sym: T`\sigma`, label: 'label noise', min: 0.05, max: 0.6, step: 0.05, value: st.sigma, fmt: (v) => v.toFixed(2) }, (v) => { st.sigma = v; draw(); }),
        U.check('descent', { id: 'rand', sym: T`y_i=\pm1`, label: 'random labels (coin flips)', value: false }, (v) => { st.rand = v; draw(); }),
        U.select('descent', { id: 'draws', label: 'Draws of the random layer', value: '5', options: [['1', '1'], ['3', '3'], ['5', '5'], ['9', '9']] }, (v) => { st.draws = +v; draw(); }), U.button('Draw new data', () => { st.seed++; draw(); })), c1, stats, c2); draw(); } });
})();
