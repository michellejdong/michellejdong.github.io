/* Comparison tables: the renderer behind ":::table id" lines in the notes and the Tables page, the live table of
   bounds for one network, and the Tables page itself. Table data is in data/tables.js. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline, UI = window.UI;
  const KIND = { compare: 'Side by side', connect: 'Connections' };

  /* "@unit/section" in a cell becomes a link to that section of the notes, labeled with its number */
  const secRef = A.secRef = (unit, sec) => { const u = A.unit(unit); if (!u) return null; const i = u.sections.findIndex((s) => s.id === sec);
    return i < 0 ? null : { u, s: u.sections[i], n: u.n + '.' + (i + 1) }; };
  const refs = A.tableRefs = (text) => String(text).replace(/@([a-z]+)\/([a-z0-9-]+)/g, (m, u, s) => { const r = secRef(u, s); return r ? '[' + r.n + '](#u-' + u + '-learn@' + s + ')' : m; });
  const cell = (text) => inline(refs(text));
  const titleLinks = A.refTitles = (root) => root.querySelectorAll('a[href*="-learn@"]').forEach((a) => { const m = a.getAttribute('href').match(/^#u-([a-z]+)-learn@([a-z0-9-]+)$/), r = m && secRef(m[1], m[2]);
    if (r) { a.title = r.n + ' ' + r.s.title.replace(/\$/g, ''); a.setAttribute('aria-label', 'Section ' + r.n + ', ' + r.s.title.replace(/\$/g, '')); if (/^\d+\.\d+$/.test(a.textContent.trim())) a.classList.add('secref'); } });

  /* table numbers follow the order of the ":::table" lines in each unit: Table 7.1, 7.2, ... */
  let numbers = null;
  const tableNo = A.tableNo = (id) => { if (!numbers) { numbers = {}; A.units.forEach((u) => { let k = 0; u.sections.forEach((s) => (s.body.match(/^:::table\s+[a-z0-9-]+\s*$/gm) || []).forEach((l) => { numbers[l.trim().split(/\s+/)[1]] = u.n + '.' + (++k); })); }); }
    return numbers[id] || null; };

  /* a note on wide tables, shown only while the table is wider than its frame */
  let ro = null;
  const watchWidth = (wrap, hint) => { const check = () => { hint.hidden = wrap.scrollWidth <= wrap.clientWidth + 2; };
    if (!window.ResizeObserver) { requestAnimationFrame(check); return; }
    if (!ro) { ro = new ResizeObserver((es) => es.forEach((e) => e.target._check && e.target._check())); A.onLeave(() => { if (ro) ro.disconnect(); ro = null; }); }
    wrap._check = check; ro.observe(wrap); };

  const bare = (x) => String(x).replace(/@[a-z]+\/[a-z0-9-]+/g, '0.0').replace(/\\[a-zA-Z]+|[{}^_$\\]/g, '');
  const grid = (t) => { const short = t.cols.map((c, j) => j > 0 && t.rows.every((r) => bare(r[j]).length <= 16) && bare(c).length <= 18);
    const cls = (j) => [short[j] ? 'sh' : null, t.cols[j] === 'Where' ? 'where' : null].filter(Boolean).join(' ') || null; const hint = h('p', { class: 'ct-hint', hidden: true }, 'Scroll the table sideways to see all ' + t.cols.length + ' columns.');
    const table = h('table', { class: 'ct' }, h('thead', null, h('tr', null, t.cols.map((c, j) => h('th', { scope: 'col', class: cls(j) }, cell(c))))),
      h('tbody', null, t.rows.map((r) => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', i ? { class: cls(i) } : { scope: 'row' }, cell(c)))))));
    const wrap = h('div', { class: 'ctwrap', role: 'region', tabindex: '0', 'aria-label': t.title + ', a table' }, table); watchWidth(wrap, hint);
    return [hint, wrap]; };

  /* opt.page: drawn on the Tables page (says where it sits in the notes); otherwise drawn inside the notes */
  A.ctable = (id, opt) => { opt = opt || {}; const t = (A.tables || []).find((x) => x.id === id); if (!t) return h('p', { class: 'muted' }, 'This table is missing.');
    const no = tableNo(t.id), place = t.unit && t.sec ? secRef(t.unit, t.sec) : null;
    const fig = h('figure', { class: 'ctable' + (t.live ? ' live' : ''), id: 'tb-' + t.id, 'data-table': t.id, 'data-kind': t.kind },
      h('figcaption', null, h('span', { class: 'ct-top' }, no ? h('span', { class: 'ct-no' }, 'Table ' + no) : null, h('span', { class: 'ct-kind' }, t.live ? 'Live' : KIND[t.kind])),
        h('b', { class: 'ct-t' }, inline(t.title)), t.intro ? h('span', { class: 'ct-intro' }, cell(t.intro)) : null));
    if (t.live) fig.append(A.liveBounds()); else fig.append(...grid(t));
    if (t.note) fig.append(h('p', { class: 'ct-note' }, cell(t.note)));
    fig.append(h('p', { class: 'ct-foot' }, opt.page ? (place ? ['In the notes: ', h('a', { href: '#u-' + t.unit + '-learn@' + t.sec }, place.n + ' ' + place.s.title.replace(/\$/g, ''))] : 'Only on this page.')
      : h('a', { href: '#tables@' + t.id }, 'All ' + A.tables.length + ' tables, with filters')));
    titleLinks(fig); return fig; };

  /* ---------- the live table: bounds side by side for one network ---------- */
  const LN2 = Math.log(2), tn = window.Plot.tn;
  A.liveBounds = () => {
    const id = 'bounds', box = h('div', { class: 'lb' }), redraw = () => draw();
    const sig = (x) => +(+x).toPrecision(3), sl = (o) => UI.slider(id, Object.assign({ fmt: (x) => (o.int ? UI.count(sig(x)) : String(sig(x))), step: o.log ? 0.0001 : undefined }, o), redraw), sub = (title, ...els) => h('div', { class: 'lb-sub' }, h('p', { class: 'lb-subh' }, title), h('div', { class: 'ctl' }, els));
    const c = {
      n: sl({ id: 'n', sym: 'n', label: 'training examples', min: 100, max: 1e8, value: 6e4, log: true, int: true }),
      dl: UI.select(id, { id: 'delta', sym: '\\delta', label: 'failure probability', value: '0.05', options: [['0.1', '0.1'], ['0.05', '0.05'], ['0.01', '0.01'], ['0.001', '0.001']] }, redraw),
      W: sl({ id: 'W', sym: 'W', label: 'weights', min: 100, max: 1e10, value: 5e5, log: true, int: true }),
      L: sl({ id: 'L', sym: 'L', label: 'layers', min: 2, max: 200, value: 3, log: true, int: true }),
      b: sl({ id: 'b', sym: 'b', label: 'bits per weight', min: 1, max: 32, value: 32, int: true, step: 1 }),
      tr: sl({ id: 'train', sym: '\\hat R_n', label: 'training error', min: 0, max: 0.5, value: 0.02 }),
      rho: sl({ id: 'rho', sym: 'B_1B_2C/\\gamma', label: 'norms over margin', min: 1, max: 1e4, value: 30, log: true }),
      mg: sl({ id: 'margin', sym: '\\hat R_\\gamma', label: 'fraction with margin below \u03b3', min: 0, max: 0.5, value: 0.05 }),
      dist: sl({ id: 'dist', sym: '\\|w-w_0\\|', label: 'distance from initialization', min: 0.1, max: 1000, value: 5, log: true }),
      sg: sl({ id: 'sigma', sym: '\\sigma', label: 'noise added to each weight', min: 0.001, max: 1, value: 0.1, log: true }),
      nq: sl({ id: 'noisy', sym: '\\hat R_n(Q)', label: 'training error with that noise', min: 0, max: 0.5, value: 0.06 }) };
    const preset = (name, v) => UI.button(name, () => { Object.keys(v).forEach((k) => c[k].set(v[k])); draw(); });
    const presets = h('div', { class: 'ctl lb-presets' }, preset('ResNet-50 on ImageNet', { n: 1.28e6, W: 2.56e7, L: 50 }), preset('MNIST-sized network', { n: 6e4, W: 5e5, L: 3 }), preset('Small network, much data', { n: 1e7, W: 1e4, L: 3 }));
    const panel = h('div', { class: 'cpanel lb-panel' },
      h('div', { class: 'cgrp formal', role: 'group', 'aria-label': 'Formal variables: symbols that appear in the formulas' }, h('p', { class: 'cgrp-h' }, h('b', null, 'Formal variables'), h('span', null, 'symbols that appear in the formulas')),
        h('div', { class: 'lb-subs' }, sub('Data and confidence', c.n, c.dl), sub('Size, for the counting rows', c.W, c.L, c.b, c.tr), sub('Norms, for the margin row', c.rho, c.mg), sub('Noisy weights, for the PAC-Bayes row', c.dist, c.sg, c.nq))),
      h('div', { class: 'cgrp other', role: 'group', 'aria-label': 'Other settings: not part of the formulas' }, h('p', { class: 'cgrp-h' }, h('b', null, 'Other settings'), h('span', null, 'presets set only n, W and L')), presets));
    const tbody = h('tbody'), read = h('p', { class: 'ix-read lb-read', 'aria-live': 'polite' });
    const table = h('table', { class: 'ct lb-t' }, h('thead', null, h('tr', null, ['Bound', 'Complexity term', 'Training error', 'Bound on the risk', ''].map((x, i) => h('th', { scope: 'col', class: i === 4 ? 'lb-barh' : null }, i === 4 ? h('span', { class: 'lb-legend' }, h('i', { class: 'lb-k tr' }), 'training error ', h('i', { class: 'lb-k cx' }), 'complexity, on a scale to 1') : x)))), tbody);
    const hint = h('p', { class: 'ct-hint', hidden: true }, 'Scroll the table sideways to see all 5 columns.'), wrap = h('div', { class: 'ctwrap', role: 'region', tabindex: '0', 'aria-label': 'Bounds for one network, a table' }, table);
    watchWidth(wrap, hint);
    const times = (v) => { if (v < 10) return '\u00d7' + v.toFixed(1); if (v < 1e4) return '\u00d7' + Math.round(v).toLocaleString('en-US'); const e = Math.floor(Math.log10(v)); return ['\u00d7' + (v / Math.pow(10, e)).toFixed(1) + '\u00b710', h('sup', null, String(e))]; };
    const bar = (tr, cx) => { if (cx == null) return h('div', { class: 'lb-bar none', role: 'img', 'aria-label': 'No bound' }, h('b', { class: 'lb-over' }, 'no bound'));
      const tot = tr + cx, sc = Math.max(1, tot), over = tot > 1;
      return h('div', { class: 'lb-bar' + (over ? ' over' : ''), role: 'img', 'aria-label': over ? 'Beyond 1, so it says nothing' : 'Bound ' + tot.toFixed(2) + ' of 1' },
        h('span', { class: 'lb-tr', style: { width: (100 * tr / sc).toFixed(1) + '%' } }), h('span', { class: 'lb-cx', style: { width: (100 * Math.min(cx, sc - tr) / sc).toFixed(1) + '%' } }), over ? h('i', { class: 'lb-one', title: 'risk 1', style: { left: (100 / sc).toFixed(2) + '%' } }) : null, over ? h('b', { class: 'lb-over' }, isFinite(tot) ? times(tot) : 'no bound') : null); };
    function draw() {
      const n = sig(c.n.val()), dl = +c.dl.val(), W = sig(c.W.val()), L = Math.max(2, c.L.val()), b = c.b.val(), tr = c.tr.val(), conf = Math.sqrt(Math.log(1 / dl) / (2 * n));
      const vc = (d) => (d >= n ? null : Math.sqrt(2 * d * Math.log(Math.E * n / d) / n) + conf);
      const dLo = W * L * Math.log(Math.max(W / L, Math.E)), dHi = W * L * Math.log(W), kl = Math.pow(sig(c.dist.val()), 2) / (2 * Math.pow(sig(c.sg.val()), 2));
      const rows = [
        { name: 'One predictor fixed in advance', base: true, set: 'Hoeffding: what $n$ held-out examples certify for a predictor chosen before seeing them. No bound for a trained network can do better', ref: '@learning/hoeffding', fx: '\\sqrt{\\ln(2/\\delta)/2n}', cx: Math.sqrt(Math.log(2 / dl) / (2 * n)), tr, trs: '\\hat R_n' },
        { name: 'Counting bits', set: 'every network whose $W$ weights are stored in $b$ bits each: a finite class of $N=2^{bW}$ networks', ref: '@vc/finite', fx: '\\sqrt{(bW\\ln2+\\ln(2/\\delta))/2n}', cx: Math.sqrt((b * W * LN2 + Math.log(2 / dl)) / (2 * n)), tr, trs: '\\hat R_n' },
        { name: 'VC, lower end', set: 'ReLU networks, VC-dimension $d=WL\\ln(W/L)$', ref: '@vc/networks', fx: '\\sqrt{2d\\ln(en/d)/n}+\\sqrt{\\ln(1/\\delta)/2n}', d: dLo, cx: vc(dLo), tr, trs: '\\hat R_n' },
        { name: 'VC, upper end', set: 'ReLU networks, VC-dimension $d=WL\\ln W$', ref: '@vc/networks', fx: '\\sqrt{2d\\ln(en/d)/n}+\\sqrt{\\ln(1/\\delta)/2n}', d: dHi, cx: vc(dHi), tr, trs: '\\hat R_n' },
        { name: 'Norms and margin', set: 'two-layer networks only, with $\\|a\\|_1\\le B_2$, $\\|w_j\\|_2\\le B_1$, $\\|x\\|_2\\le C$ and margin $\\gamma$', ref: '@rademacher/networks', fx: '\\frac{4B_1B_2C}{\\gamma\\sqrt n}+\\sqrt{\\ln(1/\\delta)/2n}', cx: 4 * sig(c.rho.val()) / Math.sqrt(n) + conf, tr: c.mg.val(), trs: '\\hat R_\\gamma' },
        { name: 'PAC-Bayes, Gaussian', set: 'prior $N(w_0,\\sigma^2I)$, posterior $N(w,\\sigma^2I)$; it bounds the randomized network', ref: '@pacbayes/cases', fx: '\\sqrt{\\bigl(\\tfrac{\\|w-w_0\\|^2}{2\\sigma^2}+\\ln\\tfrac{2\\sqrt n}\\delta\\bigr)/2n}', kl, cx: Math.sqrt((kl + Math.log(2 * Math.sqrt(n) / dl)) / (2 * n)), tr: c.nq.val(), trs: '\\hat R_n(Q)' }];
      let best = null;
      tbody.replaceChildren(...rows.map((r) => { const ok = r.cx != null, tot = ok ? r.tr + r.cx : Infinity, says = ok && tot < 1; if (says && !r.base && (!best || tot < best.tot)) best = { name: r.name, tot };
        const extra = r.d != null ? A.tex('d=' + tn(r.d, 0)) : r.kl != null ? A.tex('\\mathrm{KL}=' + tn(r.kl, 1)) : null;
        return h('tr', { class: (says ? 'ok' : 'vac') + (r.base ? ' base' : '') }, h('th', { scope: 'row' }, h('span', { class: 'lb-name' }, r.name), h('span', { class: 'lb-set' }, ...cell(r.set + ' (' + r.ref + ')'))),
          h('td', null, A.tex(r.fx), extra ? h('span', { class: 'lb-x' }, extra) : null, h('span', { class: 'lb-v' }, ok ? A.tex('=' + tn(r.cx, 3)) : 'no bound: d is at least n')),
          h('td', { class: 'num' }, A.tex(r.trs + '=' + tn(r.tr, 3))),
          h('td', { class: 'num lb-tot' }, ok ? A.tex(tn(tot, 3)) : A.tex('\\ge1'), h('span', { class: 'lb-say' }, says ? 'says something' : 'says nothing')),
          h('td', { class: 'lb-barc' }, bar(r.tr, ok ? r.cx : null))); }));
      titleLinks(tbody);
      read.replaceChildren(...inline(best ? 'Of the bounds for a trained network, the tightest here is **' + best.name + '**, at ' + best.tot.toFixed(3) + '. The first row is the yardstick: what a held-out set of the same size would certify.' : 'With these settings every bound for a trained network reaches 1, so none of them says anything about its risk. The first row is the yardstick: what a held-out set of the same size would certify.'));
    }
    draw();
    box.append(panel, hint, wrap, read, h('p', { class: 'ct-note' }, ...cell('Constants in the VC-dimension are set to 1, as in the figure of @vc/networks. The norm row is the margin bound of @rademacher/linear with the two-layer complexity of @rademacher/networks; deep versions multiply norms across layers. The PAC-Bayes row bounds the randomized network, and its training error is that of the network with noise $\\sigma$ added to every weight: in practice it grows with $\\sigma$, faster at a sharp minimum (@pacbayes/nonvacuous). Here you set it by hand. The ResNet-50 numbers are those of @vc/networks; the other presets are illustrative.')));
    return box; };

  /* ---------- the Tables page ---------- */
  A.views.tables = () => {
    const st = { kind: 'all', group: 'all', q: '' }, list = h('div', { class: 'ct-list' }), count = h('p', { class: 'small muted' }), none = h('p', { hidden: true }, 'No table matches. Clear the search box or choose All.');
    const groups = [['across', 'Across the course']].concat(A.parts.map((p) => [p.id, 'Part ' + p.n + '. ' + p.title])), groupOf = (t) => (t.across ? 'across' : t.part);
    const plain = (t) => [t.title, t.intro, (t.cols || []).join(' '), (t.rows || []).flat().join(' '), t.note || ''].join(' ').toLowerCase();
    const items = A.tables.map((t) => ({ t, el: A.ctable(t.id, { page: true }), text: plain(t) }));
    const toc = h('div', { class: 'ct-toc' }), secs = {};
    groups.forEach((g) => { const mine = items.filter((x) => groupOf(x.t) === g[0]); if (!mine.length) return;
      const sec = h('section', { class: 'ct-group', 'data-part': g[0] === 'across' ? null : g[0] }, h('h2', null, g[0] === 'across' ? null : h('i', { class: 'key', 'aria-hidden': 'true' }), g[1]), mine.map((x) => x.el)); secs[g[0]] = { sec, mine }; list.append(sec);
      toc.append(h('div', { class: 'ct-tocg', 'data-g': g[0] }, h('b', null, g[1]), h('ul', null, mine.map((x) => { x.li = h('li', null, h('a', { href: '#tables@' + x.t.id, onclick: (e) => { e.preventDefault(); x.el.scrollIntoView({ block: 'start' }); } }, inline(x.t.title))); return x.li; })))); });
    const paint = () => { const q = st.q.trim().toLowerCase(); let shown = 0;
      items.forEach((x) => { const ok = (st.kind === 'all' || x.t.kind === st.kind || (st.kind === 'live' && x.t.live)) && (st.group === 'all' || groupOf(x.t) === st.group) && (!q || x.text.includes(q)); x.el.hidden = !ok; x.li.hidden = !ok; if (ok) shown++; });
      Object.values(secs).forEach((s) => { s.sec.hidden = !s.mine.some((x) => !x.el.hidden); });
      toc.querySelectorAll('.ct-tocg').forEach((g) => { g.hidden = !g.querySelector('li:not([hidden])'); });
      count.textContent = 'Showing ' + shown + ' of ' + items.length + ' tables.'; none.hidden = shown > 0; };
    const KINDS = [['all', 'All'], ['compare', 'Side by side'], ['connect', 'Connections'], ['live', 'Live']];
    const chips = h('div', { class: 'filters', role: 'group', 'aria-label': 'Kind of table' }, KINDS.map((k) => h('button', { type: 'button', class: 'chip', 'data-k': k[0], 'aria-pressed': String(k[0] === st.kind),
      onclick: () => { st.kind = k[0]; chips.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === st.kind))); paint(); } }, k[1])));
    const sel = h('select', { id: 'tb-group', onchange: (e) => { st.group = e.target.value; paint(); } }, h('option', { value: 'all' }, 'the whole course'), groups.map((g) => h('option', { value: g[0] }, g[1])));
    const search = h('input', { type: 'search', id: 'tb-q', placeholder: 'for example: margin, kappa, depth', oninput: (e) => { st.q = e.target.value; paint(); } });
    paint();
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Tables'),
      h('p', { class: 'lead', 'data-noterms': '' }, A.tables.length + ' tables that put the results of the course side by side or show how its ideas lead to one another. Each one also appears in the unit where its topic is taught. Terms in the tables are clickable, and section numbers open the notes.'),
      chips, h('div', { class: 'filters' }, h('label', { class: 'pick', for: 'tb-group' }, 'From', sel), h('label', { class: 'pick', for: 'tb-q' }, 'Search', search)), count, none,
      h('details', { class: 'ct-tocbox' }, h('summary', null, 'List of tables'), toc)), list); };
})();
