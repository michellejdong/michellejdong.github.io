/* À voix haute — home, the map of ideas, settings */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h, s = A.s;
  const LV = D.LEVELS;
  const cut = (t, n) => (t.length > n ? t.slice(0, n - 1).replace(/[\s,;:]+$/, '') + '…' : t);

  /* ---------- the map ---------- */
  const X = { root: [492, 144], br: [254, 214], pg: [6, 228], wd: [660, 190], ds: [874, 240] };
  A.mapView = function (opt) {
    opt = opt || {};
    const open = new Set(opt.open || []);
    let sel = opt.sel || null, lv = null, q = '';
    const wrap = h('div', { class: 'mapwrap' }), panel = h('div', { class: 'card stack stack-sm' });
    const prog = A.progress.get();
    const rev = {}; // page -> dossiers that point to it
    D.DOSSIERS.forEach((d) => d.r.forEach((n) => { (rev[n] = rev[n] || []).push(d); }));
    const pins = () => A.store.get('links').list || [];
    const parentOf = (id) => (id[0] === 'p' ? 'b:' + D.AIDE[+id.slice(2) - 1].b : id[0] === 'd' ? 'w:' + D.DOSSIER_BY_ID[id.slice(2)].w : id);
    const label = (id) => (id[0] === 'p' ? 'Page ' + id.slice(2) + ' · ' + L.typo(D.AIDE[+id.slice(2) - 1].t) : id[0] === 'd' ? L.typo(D.DOSSIER_BY_ID[id.slice(2)].t) : id[0] === 'b' ? D.BRANCHES[id.slice(2)].fr : id[0] === 'w' ? D.WORLDS.find((w) => w.id === id.slice(2)).fr : 'À voix haute');
    const related = (id) => {
      if (id[0] === 'p') { const p = D.AIDE[+id.slice(2) - 1]; return p.r.map((n) => 'p:' + n).concat((rev[p.n] || []).map((d) => 'd:' + d.id)); }
      if (id[0] === 'd') return D.DOSSIER_BY_ID[id.slice(2)].r.map((n) => 'p:' + n);
      return [];
    };
    function draw() {
      const pos = {}, nodes = [], edges = [];
      const nq = L.deaccent(q.toLowerCase().trim());
      const hit = (t) => nq.length > 1 && L.deaccent(t.toLowerCase()).indexOf(nq) >= 0;
      function column(groups, pX, cX, kind) {
        let y = 14;
        groups.forEach((g) => {
          const isOpen = open.has(g.id) || (nq.length > 1 && g.kids.some((k) => hit(k.label)));
          const hgt = isOpen ? Math.max(40, g.kids.length * 30 + 4) : 40;
          pos[g.id] = { x: pX[0], w: pX[1], y: y + hgt / 2, h: 34, side: kind };
          nodes.push(g);
          if (isOpen) g.kids.forEach((k, i) => { pos[k.id] = { x: cX[0], w: cX[1], y: y + 17 + i * 30, h: 26, side: kind }; nodes.push(k); edges.push([g.id, k.id, g.attr]); });
          y += hgt + 8;
        });
        return y;
      }
      const left = D.BRANCH_ORDER.map((b) => ({ id: 'b:' + b, cls: 'br', attr: ['data-b', b], label: D.BRANCHES[b].fr, sub: D.AIDE.filter((p) => p.b === b).length + ' pages',
        kids: D.AIDE.filter((p) => p.b === b).map((p) => ({ id: 'p:' + p.n, cls: 'pg' + (prog.pages[p.n] && prog.pages[p.n].drilled ? ' done' : '') + (lv && !(LV.indexOf(lv) >= LV.indexOf(p.lv[0]) && LV.indexOf(lv) <= LV.indexOf(p.lv[1])) ? ' dim' : ''), attr: ['data-b', b], label: p.n + '  ' + cut(L.typo(p.t), 29) })) }));
      const right = D.WORLDS.map((w) => ({ id: 'w:' + w.id, cls: 'wd', attr: ['data-w', w.id], label: w.fr, sub: '',
        kids: D.DOSSIERS.filter((d) => d.w === w.id).map((d) => ({ id: 'd:' + d.id, cls: 'ds' + (prog.dossiers[d.id] ? ' done' : ''), attr: ['data-w', w.id], label: cut(L.typo(d.t), 33) })) }));
      const H = Math.max(column(left, X.br, X.pg, 'L'), column(right, X.wd, X.ds, 'R'), 200) + 10;
      pos.root = { x: X.root[0], w: X.root[1], y: H / 2, h: 46, side: 'C' };
      const svg = s('svg', { viewBox: '0 0 1120 ' + H, role: 'img', 'aria-label': 'Carte des idées : la langue à gauche, les mondes à droite' });
      const anchor = (id, toward) => { const p = pos[id]; return [toward === 'L' ? p.x : p.x + p.w, p.y]; };
      const curve = (a, b) => { const mx = (a[0] + b[0]) / 2; return 'M' + a[0] + ',' + a[1] + ' C' + mx + ',' + a[1] + ' ' + mx + ',' + b[1] + ' ' + b[0] + ',' + b[1]; };
      left.forEach((g) => svg.appendChild(s('path', { class: 'edge b', 'data-b': g.attr[1], d: curve(anchor('root', 'L'), anchor(g.id, 'R')) })));
      right.forEach((g) => svg.appendChild(s('path', { class: 'edge wl', 'data-w': g.attr[1], d: curve(anchor('root', 'R'), anchor(g.id, 'L')) })));
      edges.forEach((e) => { const a = pos[e[0]], b = pos[e[1]]; const attr = { class: 'edge ' + (a.side === 'L' ? 'b' : 'wl'), d: a.side === 'L' ? curve(anchor(e[0], 'L'), anchor(e[1], 'R')) : curve(anchor(e[0], 'R'), anchor(e[1], 'L')) }; attr[e[2][0]] = e[2][1]; svg.appendChild(s('path', attr)); });
      // cross links for the selected node, and pinned links
      const vis = (id) => (pos[id] ? id : parentOf(id));
      const link = (a, b, cls) => {
        const va = vis(a), vb = vis(b); if (va === vb || !pos[va] || !pos[vb]) return;
        const pa = pos[va], pb = pos[vb];
        let d;
        if (pa.side !== pb.side) d = curve(anchor(va, pa.side === 'L' ? 'R' : 'L'), anchor(vb, pb.side === 'L' ? 'R' : 'L'));
        else { const ax = pa.side === 'L' ? pa.x + pa.w : pa.x, bx = pb.side === 'L' ? pb.x + pb.w : pb.x, out = pa.side === 'L' ? 46 : -46; d = 'M' + ax + ',' + pa.y + ' C' + (ax + out) + ',' + pa.y + ' ' + (bx + out) + ',' + pb.y + ' ' + bx + ',' + pb.y; }
        svg.appendChild(s('path', { class: 'xlink ' + (cls || ''), d: d }));
      };
      pins().forEach((p) => { if (D.AIDE && (p.a[0] !== 'd' || D.DOSSIER_BY_ID[p.a.slice(2)]) && (p.b[0] !== 'd' || D.DOSSIER_BY_ID[p.b.slice(2)])) link(p.a, p.b, 'user'); });
      if (sel) related(sel).forEach((r) => link(sel, r));
      const box = (id, cls, attr, text, sub) => {
        const p = pos[id];
        const g = s('g', { class: 'node ' + cls + (sel === id ? ' sel' : '') + (hit(text) ? ' hit' : ''), tabindex: '0', role: 'button', 'aria-label': text }, s('rect', { x: p.x, y: p.y - p.h / 2, width: p.w, height: p.h }),
          s('text', { x: p.x + (cls === 'root' ? p.w / 2 : 12), y: p.y + (sub ? -1 : 4.5), 'text-anchor': cls === 'root' ? 'middle' : 'start' }, text), sub ? s('text', { class: 'sub', x: p.x + 12, y: p.y + 12 }, sub) : null);
        if (attr) g.setAttribute(attr[0], attr[1]);
        const act = () => { if (id[0] === 'b' || id[0] === 'w') { if (open.has(id) && sel === id) open.delete(id); else open.add(id); } sel = id; draw(); };
        g.addEventListener('click', act);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
        svg.appendChild(g);
      };
      box('root', 'root', null, 'À voix haute');
      nodes.forEach((n) => box(n.id, n.cls, n.attr, n.label, n.sub && !open.has(n.id) ? n.sub : ''));
      A.clear(wrap); wrap.appendChild(svg);
      drawPanel();
    }
    function chipFor(id) { return h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => { open.add(parentOf(id)); sel = id; draw(); } }, cut(label(id), 44)); }
    function drawPanel() {
      A.clear(panel);
      if (!sel || sel === 'root') { A.add(panel, h('p', { class: 'muted' }, 'À gauche, la langue : ' + D.BRANCH_ORDER.length + ' branches, ' + D.AIDE.length + ' pages. À droite, les mondes et leurs dossiers. Touchez une branche pour la déplier, puis une page ou un dossier : les traits en pointillé montrent ce qui s’y relie.')); return; }
      const k = sel[0], id = sel.slice(2);
      if (k === 'b') { const B = D.BRANCHES[id], pages = D.AIDE.filter((p) => p.b === id); A.add(panel, h('div', { class: 'row' }, A.mono(id), h('h3', { lang: 'fr' }, B.fr)), h('p', { class: 'muted' }, B.en), h('p', { class: 'small' }, pages.filter((p) => prog.pages[p.n] && prog.pages[p.n].seen).length + ' pages ouvertes sur ' + pages.length), h('div', null, h('a', { class: 'btn sm', href: '#aide-' + pages[0].n }, 'Commencer à la page ' + pages[0].n))); }
      else if (k === 'w') { const W = D.WORLDS.find((w) => w.id === id); A.add(panel, h('div', { class: 'row' }, h('span', { class: 'wdot', 'data-w': id }), h('h3', { lang: 'fr' }, W.fr)), h('p', { class: 'muted' }, W.en), h('div', null, h('a', { class: 'btn sm', href: '#monde-' + id }, 'Ouvrir ce monde'))); }
      else if (k === 'p') { const p = D.AIDE[+id - 1]; A.add(panel, h('div', { class: 'row' }, A.mono(p.b, true), h('h3', { lang: 'fr' }, 'Page ' + p.n + ' — ' + L.typo(p.t)), h('span', { class: 'lv', 'data-lv': p.lv[0] }, p.lv[0]), h('span', { class: 'lv', 'data-lv': p.lv[1] }, p.lv[1])), h('p', { class: 'small muted', lang: 'fr' }, cut(L.typo(p.f[0] || ''), 150)), h('div', null, h('a', { class: 'btn sm pri', href: '#aide-' + p.n }, 'Ouvrir la page'))); }
      else { const d = D.DOSSIER_BY_ID[id]; A.add(panel, h('div', { class: 'row' }, h('span', { class: 'wdot', 'data-w': d.w }), h('h3', { lang: 'fr' }, L.typo(d.t))), h('p', { class: 'fr', lang: 'fr', style: { fontSize: '1.08rem' } }, L.typo(d.q)), h('p', { class: 'small muted' }, d.g), h('div', null, h('a', { class: 'btn sm pri', href: '#dossier-' + d.id }, 'Ouvrir le dossier'))); }
      const rel = related(sel);
      if (rel.length) A.add(panel, h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Relié à'), rel.map(chipFor)));
      const mine = pins().filter((p) => p.a === sel || p.b === sel);
      mine.forEach((p) => A.add(panel, h('div', { class: 'row small' }, A.icon('link', 16), chipFor(p.a === sel ? p.b : p.a), p.text ? h('span', { class: 'fr', lang: 'fr', style: { fontSize: '1rem' } }, '« ' + p.text + ' »') : null,
        A.ibtn('Retirer ce lien', 'x', () => { const b = A.store.get('links'); b.list = (b.list || []).filter((x) => x !== p); A.store.save('links'); draw(); }, 'sm'))));
      if (k === 'p' || k === 'd') {
        const target = h('select', { 'aria-label': 'Relier à', style: { width: 'auto', maxWidth: '260px' } }, h('option', { value: '' }, 'Relier à…'),
          D.AIDE.map((p) => h('option', { value: 'p:' + p.n }, 'Page ' + p.n + ' · ' + cut(p.t, 34))), D.DOSSIERS.map((d) => h('option', { value: 'd:' + d.id }, cut(d.t, 40))));
        const why = h('input', { type: 'text', lang: 'fr', placeholder: 'Votre phrase de lien (facultatif)', style: { flex: '1 1 200px', width: 'auto' } });
        A.add(panel, h('div', { class: 'row' }, target, why, A.btn('Relier', 'link', () => { if (!target.value || target.value === sel) return; const b = A.store.get('links'); b.list = b.list || []; b.list.push({ a: sel, b: target.value, text: why.value.trim().slice(0, 200), t: Date.now() }); A.store.save('links'); A.toast('Lien ajouté à la carte'); draw(); }, 'sm')));
      }
    }
    const search = h('input', { type: 'search', placeholder: 'Chercher sur la carte', 'aria-label': 'Chercher sur la carte', style: { width: 'auto', flex: '1 1 180px' } });
    let t = null; search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { q = search.value; draw(); }, 160); });
    const chips = LV.map((x) => h('button', { type: 'button', class: 'chip', onclick: () => { lv = lv === x ? null : x; chips.forEach((c, i) => c.classList.toggle('on', LV[i] === lv)); D.BRANCH_ORDER.forEach((b) => { if (lv) open.add('b:' + b); }); draw(); } }, x));
    const el = h('div', { class: 'stack stack-sm' },
      h('div', { class: 'row' }, search, chips, A.btn('Tout déplier', 'plus', () => { D.BRANCH_ORDER.forEach((b) => open.add('b:' + b)); D.WORLDS.forEach((w) => open.add('w:' + w.id)); draw(); }, 'sm ghost'), A.btn('Replier', 'x', () => { open.clear(); sel = null; draw(); }, 'sm ghost')),
      wrap, panel);
    draw();
    return el;
  };
  A.route('carte', (root) => {
    A.crumbs(['Accueil', 'accueil'], 'Carte des idées');
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Carte des idées'), h('p', { class: 'lede' }, 'Tout ce qui s’apprend ici, et ce qui relie une règle à un sujet. Ajoutez vos propres liens : ils restent dans votre carnet.'), A.mapView({ open: ['b:temps', 'w:idees'] })));
  }, 'accueil');

  /* ---------- home ---------- */
  function nextPage() {
    const pr = A.progress.get().pages, lv = (A.store.get('prefs').level || 'B1');
    const ok = (p) => LV.indexOf(lv) >= LV.indexOf(p.lv[0]) - 1 && LV.indexOf(lv) <= LV.indexOf(p.lv[1]) + 1;
    return D.AIDE.find((p) => ok(p) && !(pr[p.n] && pr[p.n].drilled)) || D.AIDE.find((p) => !(pr[p.n] && pr[p.n].seen)) || D.AIDE[A.dayIndex() % D.AIDE.length];
  }
  const GAMES = [['sprint', 'Sprint de conjugaison'], ['pivoter', 'Pivoter'], ['agrandir', 'Agrandir une phrase'], ['deplier', 'Déplier'], ['paires', 'Paires de sons'], ['lecture', 'Lecture à voix haute']];
  A.route('accueil', (root) => {
    const day = A.dayIndex(), today = A.progress.today(), now = new Date();
    const Q = A.pick(D.QUESTIONS, day), M = A.pick(D.MAXIMES, day * 7 + 3);
    const due = A.deck.due().length, pg = nextPage(), game = A.pick(GAMES, day), dos = A.pick(D.DOSSIERS, day * 5 + 1), streak = A.progress.streak();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const wpool = A.lex.ready ? A.lex.entries.filter((e) => e.u && !e.b && (e.p === 'v' || e.p === 'loc' || e.p === 'adj')) : [];
    const words = wpool.length ? [0, 1, 2].map((k) => A.pick(wpool, day * 31 + k * 4099 + k * k * 17)).filter((e, k, a) => a.indexOf(e) === k) : [];
    let qi = day;
    const heroQ = h('div'), answer = h('div');
    function drawQ() {
      const q = A.pick(D.QUESTIONS, qi);
      const pair = D.REPONSES[D.QUESTIONS.indexOf(q)] || null;
      A.clear(heroQ); A.clear(answer);
      A.add(heroQ, A.sent(q[0], { en: q[1], size: 'lg', bare: true }),
        h('div', { class: 'row', style: { marginTop: '14px' } }, A.btn('Écouter', 'play', () => A.voice.say(q[0]), 'sm'),
          A.btn('Y répondre à voix haute', 'mic', () => { A.clear(answer); answer.appendChild(A.speak({ task: q[0], fmt: 'Question du jour · deux minutes', talk: 120, jury: true, back: 'accueil', model: false })); }, 'pri'),
          A.btn('Une réponse à écouter et à répéter', 'eye', () => { A.clear(answer); answer.appendChild(A.modelAnswer(pair, q[0], { back: 'accueil' })); }),
          A.btn('Une autre question', 'redo', () => { qi++; drawQ(); }, 'sm ghost')));
    }
    const step = (k, name, title, sub, href, state) => h('a', { class: 'step' + (today[name] ? ' done' : ''), href: '#' + href, onclick: state ? (e) => { e.preventDefault(); A.go(href, state); } : null }, h('span', { class: 'k' }, today[name] ? '✓' : k), h('b', null, title), h('span', { lang: 'fr' }, sub));
    const lastSeen = Object.keys(A.progress.get().pages).map((n) => ({ n: +n, t: A.progress.get().pages[n].seen || 0 })).sort((a, b) => b.t - a.t)[0];
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('section', { class: 'cover' },
        h('div', null, h('div', { class: 'masthead' }, 'À voix haute'),
          h('div', { class: 'issue' }, h('span', null, 'Numéro ' + dayOfYear), h('span', { lang: 'fr' }, now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), streak ? h('span', null, streak + ' jour' + (streak > 1 ? 's' : '') + ' de suite') : h('span', null, 'Parler d’abord'))),
        h('aside', { class: 'pcard' }, h('span', { class: 'kicker' }, 'La maxime du jour'), A.sent(M.fr, { en: M.en, bare: true }), h('p', { class: 'small', lang: 'fr' }, M.by + ', ' + M.src), h('p', { class: 'small muted' }, M.note),
          h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(M.fr), 'sm'), A.btn('La dire', 'mic', () => A.startDrill([{ fr: M.fr, en: M.en }], 'La maxime du jour', { back: 'accueil' }), 'sm ghost')))),
      h('section', { class: 'hero stack' }, h('span', { class: 'kicker' }, 'La question du jour, à la manière du bac de philosophie'), heroQ, answer),
      h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'La séance du jour'), h('span', { class: 'small muted' }, 'Vingt à trente minutes, dans l’ordre.')),
        h('div', { class: 'steps' },
          step(1, 'carnet', 'Rallumer', due ? due + ' carte' + (due > 1 ? 's' : '') + ' à revoir' : 'Rien à revoir : gardez des phrases', 'carnet'),
          step(2, 'page', 'Une page', pg.n + ' · ' + L.typo(pg.t), 'aide-' + pg.n),
          step(3, 'jeu', 'Un jeu', game[1], 'jeu-' + game[0]),
          step(4, 'dossier', 'Un dossier', L.typo(dos.t), 'dossier-' + dos.id),
          step(5, 'parole', 'Prendre la parole', 'Deux minutes sur la question du jour', 'jeu-parole', { task: Q[0] }))),
      words.length ? h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'Trois mots et leurs constructions'), h('div', { class: 'row' }, h('a', { href: '#vocabulaire' }, 'Tout le vocabulaire'), h('a', { href: '#conjugaison' }, 'La conjugaison'))),
        h('div', { class: 'grid cols-3' }, words.map((e) => h('div', { class: 'card flat stack stack-sm' }, A.lexBlock(e), h('div', { class: 'row', style: { marginTop: 'auto' } }, A.btn('Garder', 'keep', () => A.keepWord(e), 'sm ghost'), h('a', { class: 'btn sm ghost', href: '#vocabulaire', onclick: (ev) => { ev.preventDefault(); A.go('vocabulaire', { q: e.h }); } }, 'Des phrases')))))) : null,
      h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'Les mondes'), h('a', { href: '#mondes' }, 'Tous les dossiers')),
        h('div', { class: 'grid cols-4' }, D.WORLDS.map((w) => h('a', { class: 'tile', 'data-w': w.id, href: '#monde-' + w.id }, h('span', { class: 'n' }, D.DOSSIERS.filter((d) => d.w === w.id).length + ' dossiers'), h('span', { class: 'display', lang: 'fr' }, w.fr), h('p', null, w.en))))),
      h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'La carte des idées'), h('a', { href: '#carte' }, 'Ouvrir en grand')), A.mapView({})),
      h('section', { class: 'grid cols-3' },
        h('a', { class: 'card', href: lastSeen ? '#aide-' + lastSeen.n : '#aide' }, h('span', { class: 'kicker' }, 'Reprendre'), h('h3', { lang: 'fr' }, lastSeen ? 'Page ' + lastSeen.n + ' · ' + L.typo(D.AIDE[lastSeen.n - 1].t) : 'Ouvrir l’aide-mémoire'), h('p', { class: 'small muted' }, D.AIDE.length + ' pages de phrases à dire, de A1 à C2.')),
        h('a', { class: 'card', href: '#portrait' }, h('span', { class: 'kicker' }, 'Mon portrait'), h('h3', null, 'Se présenter, pour chaque occasion'), h('p', { class: 'small muted' }, 'Jury, séminaire, soirée, lettre de motivation.')),
        h('a', { class: 'card', href: '#examen' }, h('span', { class: 'kicker' }, 'Salle d’examen'), h('h3', null, 'DELF B2, DALF C1 et C2, TEF, TCF'), h('p', { class: 'small muted' }, 'Sujets, minuteurs, jury, corrections.')))));
    drawQ();
  }, 'accueil');

  /* ---------- settings ---------- */
  A.route('reglages', (root) => {
    A.crumbs('Réglages');
    const p = A.store.get('prefs');
    const set = (k, v) => { p[k] = v; A.store.save('prefs'); };
    const group = (label, opts, cur, onPick) => { const chips = opts.map((o) => h('button', { type: 'button', class: 'chip' + (o[0] === cur ? ' on' : ''), onclick: () => { chips.forEach((c) => c.classList.remove('on')); chips[opts.indexOf(o)].classList.add('on'); onPick(o[0]); } }, o[1])); return h('div', { class: 'row optrow' }, h('span', { class: 'small muted', style: { minWidth: '150px' } }, label), h('div', { class: 'row' }, chips)); };
    const status = h('div', { class: 'stack stack-sm' });
    function drawStatus() {
      A.clear(status);
      const line = (ok, yes, no) => h('p', { class: 'small' }, h('b', { style: { color: ok ? 'var(--good)' : 'var(--warn)' } }, ok ? 'Disponible. ' : 'Absent ici. '), ok ? yes : no);
      const own = !!A.standalone, hasVoice = A.voice.browserVoices().length > 0, tutor = A.link.describe();
      A.add(status, own ? line(hasVoice, 'Lecture à voix haute par la voix française de votre navigateur.', 'Ce navigateur n’annonce aucune voix française. Chrome, Edge et Safari en ont une.')
        : line(!!A.cap.tts, 'Lecture à voix haute par les voix de Claude.', 'La page utilise la voix française de votre navigateur, s’il en a une. Les voix de Claude existent dans l’application de bureau et dans Chrome.'),
        own ? line(!!A.cap.dictation, 'Dictée par la reconnaissance vocale de votre navigateur : vous parlez, la page écrit et compare.', 'Ce navigateur n’a pas de reconnaissance vocale : vous écrivez vos réponses. Chrome, Edge et Safari en ont une.')
          : line(!!A.cap.dictation, 'Dictée : vous parlez, la page écrit et compare.', 'Sans dictée, vous écrivez vos réponses. Elle existe dans l’application de bureau Claude et dans Chrome ou Edge.'),
        h('p', { class: 'small' }, h('b', { style: { color: tutor[0] ? 'var(--good)' : 'var(--warn)' } }, tutor[0] ? 'Disponible. ' : 'Éteint. '), tutor[1]),
        line(A.store.synced(), 'Votre carnet est enregistré dans votre compte et vous suit d’un appareil à l’autre.', 'Votre carnet est gardé dans ce navigateur seulement.'));
    }
    /* Claude's voices where the view has them; otherwise the French voices this browser carries. */
    const voices = h('div');
    function drawVoices() {
      A.clear(voices);
      if (A.cap.tts) { voices.appendChild(group('Voix', [['', 'par défaut'], ['buttery', 'douce'], ['airy', 'aérienne'], ['glassy', 'claire'], ['rounded', 'ronde']], p.voice || '', (v) => { set('voice', v); A.voice.say('Bonjour, voici ma voix.'); })); return; }
      const vs = A.voice.browserVoices();
      if (vs.length > 1) voices.appendChild(group('Voix du navigateur', [['', 'par défaut']].concat(vs.slice(0, 10).map((v) => [v.voiceURI, v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim()])), p.bvoice || '', (v) => { set('bvoice', v); A.voice.say('Bonjour, voici ma voix.'); }));
    }
    const off = [A.on('cap', (n) => { drawStatus(); if (n === 'tts' || n === 'voices') drawVoices(); }), A.on('synced', drawStatus)]; A.onLeave(() => off.forEach((f) => f()));
    const TEST = 'Je voudrais un café, s’il vous plaît, et les horaires des trains pour Lyon.';
    const rate = h('input', { type: 'range', min: '0.7', max: '1.2', step: '0.05', value: String(p.rate || 1), 'aria-label': 'Vitesse de la voix', style: { width: '180px' } });
    rate.addEventListener('change', () => { set('rate', +rate.value); A.voice.say('Voici la nouvelle vitesse.'); });
    const counts = () => [['cartes', A.deck.all().length], ['phrases surlignées', A.marks.all().length], ['idées', A.ideas.all().length], ['corrections', A.errors.all().length], ['phrases à moi', A.mine.all().length]];
    let armed = false;
    const wipe = A.btn('Tout effacer', 'x', () => {
      if (!armed) { armed = true; wipe.lastChild.textContent = 'Confirmer : effacer mon carnet'; wipe.classList.add('live'); setTimeout(() => { armed = false; wipe.lastChild.textContent = 'Tout effacer'; wipe.classList.remove('live'); }, 5000); return; }
      ['cards0', 'cards1', 'cards2', 'cards3', 'marks', 'ideas', 'errors', 'links', 'progress', 'mine', 'exam'].forEach((b) => { const st = A.store.get(b); Object.keys(st).forEach((k) => delete st[k]); A.store.save(b); });
      A.toast('Carnet effacé'); A.rerender();
    }, 'ghost');
    A.add(root, h('div', { class: 'stack stack-lg measure' }, h('h1', { class: 'title' }, 'Réglages'),
      h('section', { class: 'card stack' }, h('h2', null, 'Allure'), group('Couleurs', A.LOOKS, p.look || 'auto', (v) => { set('look', v); A.applyLook(); }),
        group('Temps en couleur', [[true, 'soulignés'], [false, 'sans couleur']], p.tint !== false, (v) => set('tint', v)),
        group('Noms', [['genre', 'soulignés selon le genre'], ['uni', 'soulignés, une seule couleur'], ['non', 'sans soulignement']], p.nouns || 'genre', (v) => set('nouns', v)),
        h('div', { class: 'row' }, ['pres', 'past', 'fut', 'cond', 'subj', 'imp', 'lit', 'nf'].map((f, i) => A.tchip(['présent', 'passé', 'futur', 'conditionnel', 'subjonctif', 'impératif', 'littéraire', 'infinitif, participes'][i], f)), h('span', { class: 'chip still nnkey', 'data-g': 'm' }, 'nom masculin'), h('span', { class: 'chip still nnkey', 'data-g': 'f' }, 'nom féminin')),
        h('p', { class: 'small muted' }, 'Trait épais : un verbe, de la couleur de son temps. Trait fin : un nom. Pointillé : un marqueur de temps. Laissez le pointeur sur un mot pour voir son sens ; touchez-le pour tout savoir.')),
      h('section', { class: 'card stack' }, h('h2', null, 'Voix et micro'), status,
        voices,
        h('div', { class: 'row' }, h('span', { class: 'small muted', style: { minWidth: '150px' } }, 'Vitesse'), rate),
        h('div', { class: 'stack stack-sm' }, h('h3', null, 'Test'), h('p', { class: 'fr', lang: 'fr' }, TEST), h('div', { class: 'row' }, A.btn('Écouter la phrase', 'play', () => A.voice.say(TEST), 'sm'), A.btn('Lentement', 'slow', () => A.voice.say(TEST, { rate: 0.75 }), 'sm ghost')), A.sayBox(TEST, { label: 'Tester la dictée' }),
          h('p', { class: 'auto' }, 'La dictée transcrit vos mots : elle permet de vérifier la grammaire, le vocabulaire et l’intelligibilité, pas la qualité de l’accent.' + (A.standalone ? ' Le son est traité par le service de reconnaissance vocale de votre navigateur.' : '')))),
      h('section', { class: 'card stack', id: 'tuteur' }, h('h2', null, 'Tuteur'), A.link.panel()),
      h('section', { class: 'card stack' }, h('h2', null, 'Mon français'),
        group('Niveau travaillé', [['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1'], ['C2', 'C2']], p.level || 'B1', (v) => set('level', v)),
        group('Accord avec « je »', [[true, 'au féminin'], [false, 'au masculin']], p.fem !== false, (v) => set('fem', v)),
        group('Explications du tuteur', [['en', 'in English'], ['fr', 'en français']], p.expl || 'en', (v) => set('expl', v))),
      h('section', { class: 'card stack' }, h('h2', null, 'Mon carnet'), h('div', { class: 'row' }, counts().map((c) => h('span', { class: 'chip still' }, c[1] + ' ' + c[0]))),
        h('div', { class: 'row' }, A.btn('Exporter une copie', 'keep', async () => {
          const dl = A.cap.downloads; if (!dl) { A.toast('Downloading is not available in this view.', 'err'); return; }
          const dump = {}; ['prefs', 'cards0', 'cards1', 'cards2', 'cards3', 'marks', 'ideas', 'errors', 'links', 'progress', 'mine', 'exam'].forEach((b) => { dump[b] = A.store.get(b); });
          try { await dl.save({ filename: 'a-voix-haute-carnet.json', data: JSON.stringify(dump, null, 1) }); A.toast('Copie enregistrée'); } catch (e) { A.toast('The copy could not be saved.', 'err'); }
        }), wipe), h('p', { class: 'small muted' }, 'Le portrait n’est pas effacé par ce bouton : il se modifie dans « Mon portrait ».')),
      h('section', { class: 'card stack stack-sm' }, h('h2', null, 'À propos'),
        h('p', { class: 'small' }, 'Les conjugaisons viennent du Lefff, lexique des formes fléchies du français (licence LGPL-LR), par le paquet french-verbs-lefff. Les polices sont Bodoni Moda, Newsreader et Bricolage Grotesque (licence SIL Open Font).'),
        h('p', { class: 'small' }, 'Le vocabulaire (sens, genre, constructions) a été écrit pour ce site ; il couvre les mots des pages et des dossiers, pas toute la langue. Pour un mot absent, le tuteur ou un dictionnaire prend le relais.'),
        h('p', { class: 'small' }, 'Les textes anciens cités sont dans le domaine public. Les sujets d’examen sont écrits pour ce site dans le format des épreuves ; les sujets officiels sont seulement indiqués par des liens. Aucune parole de chanson n’est reproduite.'),
        h('p', { class: 'small' }, 'Les analyses locales (temps, découpage, liaisons) sont calculées par règles et peuvent se tromper ; celles du tuteur sont écrites par une IA. En cas de doute, la page de l’aide-mémoire fait foi.'))));
    drawStatus(); drawVoices();
  }, 'reglages');
})();
