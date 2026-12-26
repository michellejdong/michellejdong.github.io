/* Views, part 1: the map (home) and the unit page with its five stages. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, inline = A.inline;
  const pct = (v) => Math.round((v || 0) * 100) + '%';
  const STAGES = [['learn', 'Learn'], ['play', 'Play'], ['prove', 'Prove'], ['quiz', 'Quiz'], ['sources', 'Sources']];
  /* the next unit to suggest: the Preliminaries are background, so the suggestion starts at Unit 1 */
  const nextUnit = () => A.units.find((u) => !A.part(u.part).pre && A.unitStats(u).mastery < 0.9) || null;
  const SHORT = { learning: 'risk', networks: 'networks', density: 'density', rates: 'rates', depth: 'depth', dimension: 'dimension', gd: 'descent', momentum: 'momentum', sgd: 'SGD', saddles: 'saddles', vc: 'VC', rademacher: 'Rademacher', pacbayes: 'PAC-Bayes', rethinking: 'rethinking' };

  /* ---------- a multiple-choice question; used by the unit quizzes and the review page ---------- */
  A.mcq = (item, label, prev, onAnswer) => {
    const box = h('div', { class: 'mcq' }), why = h('div', { class: 'why', hidden: true }, A.md('**Why.** ' + item.why)), first = h('p', { class: 'small muted', hidden: true });
    let answered = false;
    const lis = item.opts.map((o, i) => { const li = h('li', { role: 'button', tabindex: 0 }, inline(o)); const pick = () => answer(i);
      li.addEventListener('click', pick); li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }); return li; });
    const reveal = () => { answered = true; box.classList.add('answered'); lis[item.a].classList.add('right'); why.hidden = false; lis.forEach((li) => { li.removeAttribute('tabindex'); li.setAttribute('aria-disabled', 'true'); }); };
    function answer(i) { if (answered) return; if (i !== item.a) lis[i].classList.add('wrong'); reveal(); if (onAnswer) onAnswer(i === item.a); }
    box.append(h('h3', null, label ? label + '. ' : '', inline(item.t)), A.md(item.q), h('ul', { class: 'opts' }, lis), first, why);
    if (prev) { reveal(); first.hidden = false; first.textContent = prev === 'r' ? 'You answered this correctly on the first try.' : 'Your first answer was not this one.'; }
    return box; };

  /* ---------- map ---------- */
  const profile = () => {
    const W = 1000, H = 326, x0 = 84, x1 = 950, top = 76, base = 262, hs = [96, 89, 79, 71, 64, 58, 48, 41, 35, 30, 22, 16, 11, 7], OUT = A.parts.filter((p) => !p.beyond);
    const X = (i) => x0 + i * (x1 - x0) / 13, Y = (v) => base - v / 100 * (base - top), nxt = nextUnit(), id = A.id('map');
    let curve = ''; for (let i = 1; i < 14; i++) { const mx = (X(i - 1) + X(i)) / 2; curve += ' C' + mx + ' ' + Y(hs[i - 1]) + ' ' + mx + ' ' + Y(hs[i]) + ' ' + X(i) + ' ' + Y(hs[i]); }
    const ridge = 'M0 ' + Y(hs[0]) + ' L' + X(0) + ' ' + Y(hs[0]) + curve + ' L' + W + ' ' + Y(hs[13]), land = ridge + ' L' + W + ' ' + base + ' L0 ' + base + ' Z';
    const bands = [[0, 1, 'the setting'], [2, 5, 'approximation error'], [6, 9, 'optimization error'], [10, 13, 'generalization error']];
    const edge = [0].concat(bands.slice(1).map((b) => (X(b[0] - 1) + X(b[0])) / 2), [W]);
    /* the sky of the current look, a glow on the horizon where the route ends, and (in the dark) stars above the land */
    const defs = s('defs', null, s('clipPath', { id: id + 'p' }, s('rect', { x: 0, y: 0, width: W, height: H, rx: 20 })),
      s('linearGradient', { id: id + 's', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { class: 'sky-a', offset: 0 }), s('stop', { class: 'sky-b', offset: 0.55 }), s('stop', { class: 'sky-c', offset: 1 })),
      s('radialGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', cx: W * 0.86, cy: base + 26, r: 268 }, s('stop', { class: 'sun-a', offset: 0 }), s('stop', { class: 'sun-b', offset: 1 })),
      bands.map((b, k) => [s('clipPath', { id: id + 'c' + k }, s('rect', { x: edge[k], y: 0, width: edge[k + 1] - edge[k] + (k < 3 ? 0.7 : 0), height: base })),
        s('linearGradient', { id: id + 'l' + k, 'data-part': OUT[k].id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: top, x2: 0, y2: base }, s('stop', { class: 'land-a', offset: 0 }), s('stop', { class: 'land-b', offset: 1 }))]));
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, stars = [];
    for (let n = 0; n < 90; n++) { const x = rnd() * W, y = 8 + rnd() * (base - 40), i = Math.max(0, Math.min(12, Math.floor((x - x0) / ((x1 - x0) / 13)))), r = 0.7 + rnd() * 0.9;
      if (y < Math.min(Y(hs[i]), Y(hs[Math.min(13, i + 1)])) - 26) stars.push(s('circle', { class: 'star', cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(2), 'fill-opacity': (0.45 + rnd() * 0.55).toFixed(2) })); }
    const scene = s('g', { 'clip-path': 'url(#' + id + 'p)' }, s('rect', { x: 0, y: 0, width: W, height: base, fill: 'url(#' + id + 's)' }), s('rect', { x: 0, y: 0, width: W, height: base, fill: 'url(#' + id + 'g)' }), stars,
      bands.map((b, k) => s('path', { d: land, fill: 'url(#' + id + 'l' + k + ')', 'clip-path': 'url(#' + id + 'c' + k + ')' })), s('path', { class: 'ridge', d: ridge }),
      s('rect', { class: 'strip', x: 0, y: base, width: W, height: H - base }), s('line', { class: 'horizon', x1: 0, x2: W, y1: base, y2: base }));
    const kids = [defs, scene, s('rect', { class: 'frame', x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 20 })];
    bands.forEach((b, k) => { const cx = (Math.max(edge[k], 24) + Math.min(edge[k + 1], W - 24)) / 2, p = OUT[k];
      if (k) kids.push(s('line', { class: 'band', x1: edge[k], x2: edge[k], y1: 46, y2: Y(hs[b[0]]) - 6 }), s('line', { class: 'band low', x1: edge[k], x2: edge[k], y1: base + 8, y2: H - 10 }));
      kids.push(s('text', { class: 'bandlabel', x: cx, y: 36, 'text-anchor': 'middle' }, p.n + '. ' + p.title), s('text', { class: 'errlabel', 'data-part': p.id, x: cx, y: base + 48, 'text-anchor': 'middle' }, b[2])); });
    A.units.filter((u) => !A.part(u.part).beyond).forEach((u, i) => { const st = A.unitStats(u), C = 2 * Math.PI * 19, cx = X(i), cy = Y(hs[i]), arc = { cx, cy, r: 19, 'stroke-dasharray': (st.mastery * C).toFixed(1) + ' ' + C.toFixed(1), transform: 'rotate(-90 ' + cx + ' ' + cy + ')' };
      const g = s('g', { class: 'stn' + (st.mastery >= 0.9 ? ' full' : '') + (nxt && nxt.id === u.id ? ' next' : '') },
        s('circle', { class: 'hit', cx, cy, r: 25 }), nxt && nxt.id === u.id ? s('circle', { class: 'halo', cx, cy, r: 15 }) : null,
        st.mastery > 0 ? [s('circle', Object.assign({ class: 'progbg' }, arc)), s('circle', Object.assign({ class: 'prog' }, arc))] : null, s('circle', { class: 'base', cx, cy, r: 15 }), s('text', { x: cx, y: cy + 5 }, String(u.n)));
      kids.push(s('a', { href: '#u-' + u.id, 'aria-label': 'Unit ' + u.n + ': ' + u.title + ', ' + pct(st.mastery) + ' done' }, s('title', null, 'Unit ' + u.n + ': ' + u.title + ' (' + pct(st.mastery) + ' done)'), g,
        s('text', { class: 'axlabel', x: cx, y: base + 24, 'text-anchor': 'middle' }, SHORT[u.id] || ''))); });
    return h('figure', { class: 'route' }, h('div', { class: 'routewrap' }, s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'The fourteen units as a descent through the three errors' }, kids)),
      h('figcaption', null, h('b', null, 'The route. '), 'The height of the land is the excess risk still unexplained, and each part of the course removes one source of it. Stations are units; the ring around a station fills as you complete its stages. Select a station to open the unit.')); };

  A.views.map = () => {
    const nxt = nextUnit(), started = A.units.some((u) => A.unitStats(u).started), q = A.quiz, counts = { sec: A.units.reduce((a, u) => a + u.sections.length, 0), fig: Object.keys(A.demos).length, mc: Object.values(q).reduce((a, x) => a + x.mcq.length, 0), pr: Object.values(q).reduce((a, x) => a + x.problems.length, 0) };
    const page = h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Mathematics of deep learning'),
      h('p', { class: 'lead' }, 'A field guide to the theory behind neural networks, in fourteen units: why they can represent what we want, why training finds good weights, and why what they learn carries over to new data. Five preliminary units come first, on the machine learning the outline takes for granted, and twenty more go beyond it: four suggested by the instructor\'s research, four on topics that most such courses now touch, four advanced ones, three on algorithmic approximation, and five on the families of networks used in practice.'),
      h('p', { class: 'small muted' }, 'It follows the published outline of AMATH 446/646 at the University of Waterloo. The arrangement, notes, figures and questions were written for this guide from public sources. They are not the course\'s own notes. ', h('a', { href: '#course' }, 'What the course itself says')),
      h('div', { class: 'quick' }, nxt ? h('a', { class: 'btn pri cta', href: '#u-' + nxt.id }, (started ? 'Continue with' : 'Start with') + ' Unit ' + nxt.n + ': ' + nxt.title) : h('a', { class: 'btn pri cta', href: '#review' }, 'All units complete. Take a mixed review'),
        h('a', { class: 'btn', href: '#cheatsheet' }, 'Cheat sheet'), h('a', { class: 'btn', href: '#sheet' }, 'Formula sheet'), h('a', { class: 'btn', href: '#library' }, 'Library')),
      h('div', { class: 'lookrow', role: 'group', 'aria-label': 'Colors' }, h('span', null, 'Colors'), A.looks.map((l) => A.lookButton(l, 'lookdot')))), profile());
    const toc = h('div', { class: 'toc col' });
    A.parts.forEach((p) => { const sec = h('section', { 'data-part': p.id }, h('h2', null, h('i', { class: 'key', 'aria-hidden': 'true' }), 'Part ' + p.n + '. ' + p.title), h('p', { class: 'small muted', style: { margin: '0 0 .3em' } }, p.beyond ? p.outline + '. ' : 'Outline: ' + p.outline + '.', p.beyond ? h('a', { href: '#course@' + p.id }, 'Why these topics') : null)); toc.append(sec);
      A.units.filter((u) => u.part === p.id).forEach((u) => { const st = A.unitStats(u);
        sec.append(h('a', { class: 'tocrow', href: '#u-' + u.id }, h('span', { class: 'n' }, String(u.n)), h('span', { class: 't' }, h('b', null, u.title), h('span', null, u.blurb)), h('span', { class: 'dots', 'aria-hidden': 'true' }),
          h('span', { class: 'pips', title: 'Learn, Play, Prove, Quiz' }, ['learn', 'play', 'prove', 'quiz'].map((k) => h('i', null, h('b', { style: { width: pct(st.parts[k]) } })))), h('span', { class: 'pct' }, pct(st.mastery)))); }); });
    page.append(toc, h('div', { class: 'col' }, h('h2', null, 'How a unit works'),
      h('ul', null, h('li', null, h('b', null, 'Learn. '), 'Definitions and theorems with proof ideas, in ' + counts.sec + ' short sections across the guide. Mark each section when you have read it.'),
        h('li', null, h('b', null, 'Play. '), counts.fig + ' figures you can operate. Each has missions that are ticked off when you find the phenomenon.'),
        h('li', null, h('b', null, 'Prove. '), counts.pr + ' longer problems with worked solutions.'), h('li', null, h('b', null, 'Quiz. '), counts.mc + ' questions that check themselves and explain the answer.'),
        h('li', null, h('b', null, 'Sources. '), 'What to read and watch next, from a library of ' + A.library.length + ' checked links.')),
      h('p', { class: 'small muted' }, 'Progress and points are kept in this browser only. ', h('a', { href: '#progress' }, 'See your progress'))));
    return page; };

  /* ---------- unit page ---------- */
  A.views.unit = (u, stage) => {
    const part = A.part(u.part), S = A.S(), idx = A.units.indexOf(u), prevU = A.units[idx - 1], nextU = A.units[idx + 1], Q = A.quiz[u.id] || { mcq: [], problems: [] };
    const tabs = h('nav', { class: 'stages', 'aria-label': 'Stages of this unit' });
    const drawTabs = () => { const st = A.unitStats(u); tabs.replaceChildren(...STAGES.map((sg) => h('a', { href: '#u-' + u.id + '-' + sg[0], 'aria-current': sg[0] === stage ? 'page' : null }, sg[1],
      sg[0] !== 'sources' && st.parts[sg[0]] != null ? h('span', { class: 'bar', title: pct(st.parts[sg[0]]) + ' done' }, h('b', { style: { width: pct(st.parts[sg[0]]) } })) : null))); };
    const body = h('div'), si = STAGES.findIndex((x) => x[0] === stage);
    const page = h('div', { class: 'page' }, h('div', { class: 'col' }, h('div', { class: 'unit-hero' }, h('div', { class: 'crumb' }, h('a', { href: '#map' }, 'Map'), ' / Part ' + part.n + '. ' + part.title),
      h('div', { class: 'unit-n' }, 'Unit ' + u.n), h('h1', null, u.title), h('p', { class: 'lead' }, u.blurb))), tabs, body);

    if (stage === 'learn') {
      const ctx = { n: u.n, unit: u.id, k: 0 }, col = h('div', { class: 'col' }), jump = h('ol', { class: 'onpage' });
      /* key ideas (data/keys.js): one per section, highlighted under its title and listed in the outline */
      const keys = (A.keyIdeas || {})[u.id] || {}, hasKeys = u.sections.some((sec) => keys[sec.id]);
      const skim = hasKeys ? h('button', { type: 'button', class: 'btn sm skim-btn', 'aria-pressed': 'false' }, 'Key ideas only') : null;
      if (skim) skim.addEventListener('click', () => { const on = !col.classList.contains('skim'); col.classList.toggle('skim', on); skim.setAttribute('aria-pressed', String(on)); skim.textContent = on ? 'Show the full notes' : 'Key ideas only'; });
      col.append(h('div', { class: 'goals' }, h('h3', null, 'After this unit you can'), h('ul', null, u.goals.map((g) => h('li', null, inline(g))))),
        h('div', { class: 'outline-head' }, h('p', { class: 'small muted' }, 'About ' + u.minutes + ' minutes for all five stages. ' + (hasKeys ? 'Sections and their key ideas:' : 'Sections:')), skim), jump);
      u.sections.forEach((sec, i) => { const el = h('section', { class: 'sec', id: 'sec-' + sec.id }, h('h2', null, h('span', { class: 'sec-n' }, u.n + '.' + (i + 1)), ' ', inline(sec.title)), A.keyIdea ? A.keyIdea(keys[sec.id]) : null, A.md(sec.body, ctx));
        const tick = h('span', { class: 'tick', 'aria-hidden': 'true' }), btn = h('button', { type: 'button', class: 'btn sm' }), note = h('span', { class: 'small muted' });
        const paint = () => { const done = !!(S.read[u.id] || {})[sec.id]; btn.textContent = done ? 'Read \u2713' : 'Mark as read'; btn.classList.toggle('done', done); btn.setAttribute('aria-pressed', String(done)); tick.textContent = done ? '\u2713' : ''; note.textContent = done ? 'Select again to unmark.' : ''; };
        btn.addEventListener('click', () => { const r = S.read[u.id] || (S.read[u.id] = {}); if (r[sec.id]) delete r[sec.id]; else { r[sec.id] = 1; A.award('read:' + u.id + ':' + sec.id, 5, 'Section read'); A.emit('read', { unit: u.id, sec: sec.id }); } A.save(); paint(); drawTabs(); A.checkBadges(); });
        /* a question about this section goes to the study pet's notes, with the section attached */
        const ask = A.pet ? h('button', { type: 'button', class: 'btn sm ghost ask-btn', 'data-pet-open': '', onclick: () => A.pet.note({ unit: u.id, sec: sec.id }) }, 'Note a question') : null;
        el.append(h('div', { class: 'sec-foot' }, btn, note, ask)); col.append(el);
        jump.append(h('li', null, h('button', { type: 'button', class: 'linkbtn', onclick: () => { const far = Math.abs(el.getBoundingClientRect().top) > 1.5 * window.innerHeight; el.scrollIntoView({ behavior: A.reduced() || far ? 'auto' : 'smooth', block: 'start' }); } }, inline(sec.title)), tick,
          keys[sec.id] ? h('p', { class: 'ki-line' }, inline(keys[sec.id])) : null)); paint(); });
      col.append(h('div', { class: 'goals' }, h('h3', null, 'In one page'), h('ul', null, u.takeaways.map((g) => h('li', null, inline(g))))));
      const front = A.frontierBox ? A.frontierBox(u) : null;   /* how the unit's ideas are used in current research (data/frontier.js) */
      if (front) { col.append(front); jump.append(h('li', null, h('button', { type: 'button', class: 'linkbtn', onclick: () => front.scrollIntoView({ behavior: A.reduced() ? 'auto' : 'smooth', block: 'start' }) }, 'At the frontier: how these ideas are used in research'))); }
      const gens = A.genBox ? A.genBox(u) : null;   /* the unit's methods on the Generations page */
      if (gens) { col.append(gens); jump.append(h('li', null, h('button', { type: 'button', class: 'linkbtn', onclick: () => gens.scrollIntoView({ behavior: A.reduced() ? 'auto' : 'smooth', block: 'start' }) }, 'Where these methods sit among their generations'))); }
      const vids = A.videoSection ? A.videoSection(u) : null;   /* videos that explain the unit, from data/videos.js */
      if (vids) { col.append(vids); jump.append(h('li', null, h('button', { type: 'button', class: 'linkbtn', onclick: () => vids.scrollIntoView({ behavior: A.reduced() ? 'auto' : 'smooth', block: 'start' }) }, 'Videos that explain this unit'))); }
      body.append(col); }

    if (stage === 'play') {
      body.append(h('p', { class: 'col muted' }, 'Operate the figure' + (u.demos.length > 1 ? 's' : '') + '. A mission is ticked off as soon as you find the phenomenon it describes, and each is worth 15 points.'));
      u.demos.forEach((d, i) => body.append(window.Demos.mount(d, 'Figure ' + u.n + '.' + (i + 1), drawTabs))); }

    if (stage === 'prove') { const col = h('div', { class: 'col' });
      col.append(h('p', { class: 'muted' }, 'Try each problem on paper before opening the solution. Marking a problem as worked is on your honor and is worth 10 points.'));
      Q.problems.forEach((p, i) => { const btn = h('button', { type: 'button', class: 'btn sm' }), paint = () => { const done = !!(S.solved[u.id] || {})[i]; btn.textContent = done ? 'Worked through \u2713' : 'I worked through this'; btn.classList.toggle('done', done); btn.setAttribute('aria-pressed', String(done)); };
        btn.addEventListener('click', () => { const r = S.solved[u.id] || (S.solved[u.id] = {}); if (r[i]) delete r[i]; else { r[i] = 1; A.award('p:' + u.id + ':' + i, 10, 'Problem worked'); } A.save(); paint(); drawTabs(); A.checkBadges(); });
        col.append(h('div', { class: 'problem' }, h('h3', null, 'Problem ' + u.n + '.' + (i + 1) + '. ', inline(p.t)), A.md(p.q), h('details', { class: 'sol' }, h('summary', null, 'Worked solution'), A.md(p.sol)), h('div', { class: 'sec-foot' }, btn))); paint(); });
      if (!Q.problems.length) col.append(h('p', null, 'This unit has no long problems yet.')); body.append(col); }

    if (stage === 'quiz') { const col = h('div', { class: 'col' }), score = h('span'), again = h('button', { type: 'button', class: 'btn sm' }, 'Clear my answers');
      const paintScore = () => { const r = S.quiz[u.id] || {}, n = Object.keys(r).length, ok = Object.values(r).filter((v) => v === 'r').length; score.textContent = 'Answered ' + n + ' of ' + Q.mcq.length + '. Correct on the first try: ' + ok + '.'; again.hidden = n === 0; };
      const build = () => { const list = h('div'); Q.mcq.forEach((m, i) => list.append(A.mcq(m, 'Question ' + (i + 1), (S.quiz[u.id] || {})[i], (ok) => { const r = S.quiz[u.id] || (S.quiz[u.id] = {}); r[i] = ok ? 'r' : 'w'; if (ok) A.award('q:' + u.id + ':' + i, 10, 'Correct on the first try'); A.save(); paintScore(); drawTabs(); A.checkBadges(); }))); return list; };
      let list = build(); again.addEventListener('click', () => { delete S.quiz[u.id]; A.save(); const fresh = build(); list.replaceWith(fresh); list = fresh; paintScore(); drawTabs(); });
      col.append(h('p', { class: 'muted' }, 'Select an answer to check it. The explanation appears once you have answered. Only your first answer counts toward the score.'), h('div', { class: 'scoreline' }, score, again), list); paintScore(); body.append(col); }

    if (stage === 'sources') { const col = h('div', { class: 'col' }), row = (x) => { const r = A.lib(x[0]); return h('div', { class: 'res' }, h('div', { class: 'kind' }, A.kindName(r.kind)),
        h('div', null, h('div', { class: 'ti' }, A.link(r.url, r.title)), h('div', { class: 'by' }, r.by + (r.year ? ', ' + r.year : '')), h('div', { class: 'nt' }, x[1]), r.pack ? h('span', { class: 'tag pack' }, 'in the materials zip') : null)); };
      const fr = A.frontierRefs ? A.frontierRefs(u) : [];
      col.append(h('h2', { style: { marginTop: 0 } }, 'Read'), ...u.read.map(row), h('h2', null, 'Watch'), ...u.watch.map(row),
        ...(fr.length ? [h('h2', null, 'At the frontier'), h('p', { class: 'small muted' }, 'Current research that uses the ideas of this unit. ', h('a', { href: '#u-' + u.id + '-learn@frontier' }, 'What each paper does with them')), ...fr.map((id) => row([id, A.lib(id).note]))] : []),
        h('p', { class: 'small muted', style: { marginTop: '1.2em' } }, 'Links open the publisher\'s or author\'s page. ', h('a', { href: '#library', onclick: (e) => { e.preventDefault(); A.go('library', { unit: u.id }); } }, 'Open the library filtered to this unit')));
      body.append(col); }

    const bar = h('div', { class: 'nextbar col' });
    if (si > 0) bar.append(h('a', { class: 'btn', href: '#u-' + u.id + '-' + STAGES[si - 1][0] }, 'Back to ' + STAGES[si - 1][1]));
    else if (prevU) bar.append(h('a', { class: 'btn', href: '#u-' + prevU.id }, 'Previous: Unit ' + prevU.n));
    if (si < STAGES.length - 1) bar.append(h('a', { class: 'btn pri', href: '#u-' + u.id + '-' + STAGES[si + 1][0] }, 'Go on to ' + STAGES[si + 1][1]));
    else if (nextU) bar.append(h('a', { class: 'btn pri', href: '#u-' + nextU.id }, 'Next: Unit ' + nextU.n + ', ' + nextU.title)); else bar.append(h('a', { class: 'btn pri', href: '#review' }, 'Finish with a mixed review'));
    bar.append(h('a', { class: 'btn', href: '#map' }, 'Map'));
    page.append(bar); drawTabs(); return page; };

  A.kindName = (k) => ({ book: 'Book', notes: 'Notes', paper: 'Paper', survey: 'Survey', video: 'Video', course: 'Course', code: 'Code' }[k] || k);
})();
