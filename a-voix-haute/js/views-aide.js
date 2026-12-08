/* À voix haute — Aide-mémoire: index, page, sentence collection, conjugator, timeline, practice */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const LV = D.LEVELS;
  const fem = () => A.store.get('prefs').fem !== false;
  const lvIn = (p, lv) => LV.indexOf(lv) >= LV.indexOf(p.lv[0]) && LV.indexOf(lv) <= LV.indexOf(p.lv[1]);
  const mono = (b, sm) => h('span', { class: 'mono' + (sm ? ' sm' : ''), 'data-b': b, 'aria-hidden': 'true' }, D.BRANCHES[b].mono);
  A.mono = mono;
  /* A rule line: the label in bold, then words that can be touched like anywhere else. */
  const clickable = (el, text) => { const s = A.S(text); A.words(s, el, (i) => A.inspect(s, i), undefined, true); el.classList.add('rule'); return el; };
  A.clickable = clickable;
  const formulaLine = (f) => { const k = f.indexOf(' : '); return k > 0 && k < 46 ? h('p', { lang: 'fr' }, h('b', null, L.typo(f.slice(0, k))), ' : ', clickable(h('span'), f.slice(k + 3))) : clickable(h('p', { lang: 'fr' }), f); };
  A.formulaLine = formulaLine;
  const NUMW = { 50: 'Cinquante', 56: 'Cinquante-six' };
  const sayForm = (r) => (r.s + r.v).replace(/[()]/g, '').replace(/ \/ elle \/ on| \/ elles/g, '').replace(/\s+/g, ' ');

  /* A six-person table: one column per verb. */
  A.verbTable = function (verbs, tid) {
    const T = L.TENSES[tid] || {}, cols = [];
    verbs.forEach((v) => { const base = v.replace(/^s['’]|^se /, ''), tb = L.conj.table(base, { pron: base !== v, fem: fem() }); const blk = tb && tb.find((b) => b.id === tid); if (blk) cols.push({ v: v, rows: blk.rows }); });
    if (!cols.length) return null;
    const n = Math.max.apply(null, cols.map((c) => c.rows.length));
    const rows = [];
    for (let i = 0; i < n; i++) rows.push(h('tr', null, cols.map((c) => { const r = c.rows[i]; return r ? h('td', { class: 'say', lang: 'fr', title: 'Écouter', onclick: () => A.voice.say(sayForm(r)) }, h('span', { class: 'subj' }, r.s), r.v) : h('td', null, '—'); })));
    return h('div', { class: 'tense-block stack stack-sm' }, h('div', { class: 'row' }, A.tchip(T.fr || tid, T.fam, T.pg ? '#aide-' + T.pg : null), T.how ? h('span', { class: 'small muted' }, T.how) : null),
      h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, h('thead', null, h('tr', null, cols.map((c) => h('th', null, h('a', { href: '#conjugueur-' + A.verbSlug(c.v), lang: 'fr' }, c.v))))), h('tbody', null, rows))));
  };

  /* ---------- index ---------- */
  function index(root, st) {
    A.crumbs('Aide-mémoire');
    const prog = A.progress.get().pages;
    let lv = st.lv || null;
    const list = h('div');
    function draw() {
      A.clear(list);
      D.BRANCH_ORDER.forEach((b) => {
        const pages = D.AIDE.filter((p) => p.b === b);
        list.appendChild(h('section', { class: 'branch-row', 'data-b': b },
          h('div', { class: 'branch-head' }, mono(b), h('div', null, h('h2', { lang: 'fr' }, D.BRANCHES[b].fr), h('p', { class: 'small muted' }, D.BRANCHES[b].en))),
          h('div', { class: 'pagelist' }, pages.map((p) => h('a', { class: 'pagelink' + (prog[p.n] && prog[p.n].seen ? ' seen' : ''), href: '#aide-' + p.n, style: lv && !lvIn(p, lv) ? { opacity: '.35' } : null },
            h('span', { class: 'num' }, p.n), h('span', { lang: 'fr' }, L.typo(p.t)), prog[p.n] && prog[p.n].drilled ? h('span', { class: 'tick', title: 'Travaillée' }, A.icon('check', 16)) : null)))));
      });
    }
    const chips = LV.map((x) => h('button', { type: 'button', class: 'chip', onclick: () => { lv = lv === x ? null : x; chips.forEach((c, i) => c.classList.toggle('on', LV[i] === lv)); draw(); } }, x));
    A.add(root, h('div', { class: 'stack' },
      h('h1', { class: 'title' }, 'Aide-mémoire'),
      h('p', { class: 'lede' }, (NUMW[D.AIDE.length] || D.AIDE.length) + ' pages, ' + D.AIDE.reduce((a, p) => a + p.s.length, 0) + ' phrases, de A1 à C2. Chaque phrase mêle plusieurs points de grammaire : touchez un mot pour voir son temps, sa conjugaison, son rôle.'),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#phrases' }, A.icon('search'), h('span', null, 'Recueil de phrases')), h('a', { class: 'btn', href: '#conjugaison' }, A.icon('verb'), h('span', null, 'Conjugaison')), h('a', { class: 'btn', href: '#vocabulaire' }, A.icon('words'), h('span', null, 'Vocabulaire')), h('a', { class: 'btn', href: '#frise' }, A.icon('clock'), h('span', null, 'Frise des temps')),
        A.btn('Version à imprimer', 'print', async () => {
          const dl = A.cap.downloads;
          if (!dl) { A.toast('Downloading is not available in this view. The PDF sent in the conversation has the same pages.', 'err'); return; }
          try { await dl.save({ filename: 'aide-memoire-a-voix-haute.html', data: A.printHTML() }); A.toast('Fichier enregistré : ouvrez-le, puis imprimez-le.'); } catch (e) { A.toast('The file could not be saved.', 'err'); }
        }, 'ghost')),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Montrer les pages utiles au niveau'), chips),
      list));
    draw();
  }

  /* ---------- one page ---------- */
  function page(root, n) {
    const p = D.AIDE[n - 1]; if (!p) return index(root, {});
    const B = D.BRANCHES[p.b];
    A.crumbs(['Aide-mémoire', 'aide'], B.fr, 'page ' + p.n);
    A.progress.page(p.n, { seen: Date.now() }); A.progress.step('page');
    const more = h('div', { class: 'stack stack-sm' });
    const mineHere = A.mine.all().filter((m) => m.pg === p.n);
    const drillList = () => p.s.map((s) => ({ fr: s.fr, en: s.en }));
    const sec = (title, body, extra) => h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, title), extra || null), body);
    const tables = p.v.map((v) => A.verbTable(v.verbs, v.t)).filter(Boolean);
    root.setAttribute('data-b', p.b);
    A.onLeave(() => root.removeAttribute('data-b'));
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('header', { class: 'pagehead', 'data-b': p.b }, h('div', { class: 'bignum' }, p.n),
        h('div', { class: 'stack stack-sm' }, h('div', { class: 'row' }, mono(p.b, true), h('span', { class: 'small', lang: 'fr' }, B.fr), h('span', { class: 'lv', 'data-lv': p.lv[0] }, p.lv[0]), p.lv[1] !== p.lv[0] ? [h('span', { class: 'small muted' }, 'à'), h('span', { class: 'lv', 'data-lv': p.lv[1] }, p.lv[1])] : null),
          h('h1', { class: 'title', lang: 'fr' }, L.typo(p.t)),
          h('div', { class: 'row' }, A.btn('S’entraîner à les dire', 'mic', () => A.startDrill(drillList(), 'Page ' + p.n, { back: 'aide-' + p.n, onDone: (avg, k) => { if (k) A.progress.page(p.n, { drilled: Date.now(), best: Math.max(avg, (A.progress.get().pages[p.n] || {}).best || 0) }); } }), 'pri'),
            A.btn('De mémoire', 'eye', () => A.startDrill(A.shuffle(drillList()).slice(0, 6), 'Page ' + p.n + ', de mémoire', { mode: 'recall', back: 'aide-' + p.n })),
            p.n > 1 ? h('a', { class: 'ibtn', href: '#aide-' + (p.n - 1), title: 'Page précédente', 'aria-label': 'Page précédente' }, A.icon('left')) : null,
            p.n < D.AIDE.length ? h('a', { class: 'ibtn', href: '#aide-' + (p.n + 1), title: 'Page suivante', 'aria-label': 'Page suivante' }, A.icon('right')) : null))),
      p.f.length ? h('div', { class: 'formula', 'data-b': p.b }, p.f.map(formulaLine)) : null,
      tables.length ? sec('Six personnes', h('div', { class: 'stack' }, tables), h('span', { class: 'small muted' }, 'Touchez une forme pour l’entendre.')) : null,
      p.m.length ? sec('Marqueurs', h('div', { class: 'row' }, p.m.map((m) => h('a', { class: 'chip', lang: 'fr', href: '#phrases', onclick: (e) => { e.preventDefault(); A.go('phrases', { q: m.replace(/ \+.*$/, '') }); } }, L.typo(m)))), h('span', { class: 'small muted' }, 'Les mots qui appellent ce temps.')) : null,
      sec('Phrases', h('div', { class: 'card flat', style: { padding: '4px 16px' } }, p.s.map((s) => A.sent(s.fr, { tags: true }))), h('span', { class: 'small muted' }, p.s.length + ' phrases, plusieurs points dans chacune')),
      p.x.length ? sec('Pièges', h('ul', { class: 'traps' }, p.x.map((x) => clickable(h('li', { lang: 'fr' }), x)))) : null,
      sec('Vocabulaire de la page', A.vocabSection(p.s.map((x) => x.fr).concat(p.f, p.x), { back: 'aide-' + p.n, title: 'Page ' + p.n }), h('a', { class: 'small', href: '#vocabulaire' }, 'Tout le vocabulaire')),
      sec('Plus de phrases', h('div', { class: 'stack stack-sm' },
        mineHere.length ? h('div', { class: 'card flat', style: { padding: '4px 16px' } }, mineHere.map((m) => A.sent(m.fr, { en: m.en, tags: true }))) : null, more,
        h('div', { class: 'row' }, A.btn('Demander cinq phrases au tuteur', 'spark', async () => {
          if (!A.ai.ok()) { A.clear(more); more.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
          A.clear(more);
          const feats = p.f.map((f) => f.split(' : ')[0]).concat(p.s.slice(0, 3).map((s) => s.tags.join(', ')));
          const r = await A.ai.run(more, 'Le tuteur écrit cinq phrases sur cette page…', () => A.tutor.more({ features: [p.t].concat(feats).slice(0, 8), lv: p.lv[1] === 'C1' ? 'B2-C1' : p.lv[1], n: 5 }));
          if (!r || !r.length) return;
          const box = h('div', { class: 'card flat', style: { padding: '4px 16px' } });
          r.forEach((x) => { A.mine.add({ fr: x.fr, en: x.en, tags: x.tags, lv: '', pg: p.n, src: 'tuteur, page ' + p.n }); box.appendChild(A.sent(x.fr, { en: x.en, tags: true })); });
          A.add(more, box, h('div', { class: 'row' }, A.btn('Les dire', 'mic', () => A.startDrill(r, 'Phrases du tuteur', { back: 'aide-' + p.n }), 'sm pri'), h('span', { class: 'auto' }, 'Écrites par le tuteur : en cas de doute, comparez avec les phrases de la page.')));
        }), h('a', { class: 'btn ghost', href: '#phrases', onclick: (e) => { e.preventDefault(); A.go('phrases', { pg: p.n }); } }, 'Voir dans le recueil')))),
      p.r.length ? sec('Pages voisines', h('div', { class: 'pagelist' }, p.r.map((r) => { const q = D.AIDE[r - 1]; return h('a', { class: 'pagelink', 'data-b': q.b, href: '#aide-' + q.n }, h('span', { class: 'num' }, q.n), h('span', { lang: 'fr' }, L.typo(q.t))); }))) : null));
  }
  A.route('aide', (root, arg, st) => { const n = parseInt(arg, 10); if (n >= 1 && n <= D.AIDE.length) page(root, n); else index(root, st); }, 'aide');

  /* ---------- sentence collection ---------- */
  A.route('phrases', (root, arg, st) => {
    A.crumbs(['Aide-mémoire', 'aide'], 'Recueil de phrases');
    const state = { q: st.q || '', feat: st.feat || arg || '', lv: new Set(), pg: st.pg || 0, mine: false, shown: 40 };
    if (state.feat && !D.FEATURE_BY_ID[state.feat]) state.feat = '';
    const input = h('input', { type: 'search', value: state.q, placeholder: 'Un mot, une étiquette, une traduction…', 'aria-label': 'Chercher dans les phrases' });
    const list = h('div', { class: 'card flat', style: { padding: '4px 16px' } }), info = h('span', { class: 'small muted' });
    const featBox = h('div', { class: 'row' }), moreBtn = A.btn('Afficher plus', 'plus', () => { state.shown += 40; draw(); }, 'ghost');
    function match() {
      const n = L.deaccent(state.q.toLowerCase().trim());
      const has = (s) => L.deaccent(String(s).toLowerCase()).indexOf(n) >= 0;
      return A.corpus.filter((s) => (!state.feat || s.feats.indexOf(state.feat) >= 0) && (!state.lv.size || state.lv.has(s.lv)) && (!state.pg || s.pg === state.pg) && (!state.mine || s.mine) && (!n || has(s.fr) || has(s.en) || s.tags.some(has)));
    }
    function draw() {
      const m = match();
      A.clear(list);
      m.slice(0, state.shown).forEach((s) => list.appendChild(A.sent(s.fr, { tags: true })));
      if (!m.length) list.appendChild(h('p', { class: 'muted', style: { padding: '14px 0' } }, 'Aucune phrase ne correspond. Enlevez un filtre, ou demandez des phrases au tuteur depuis une page.'));
      info.textContent = m.length + ' phrase' + (m.length > 1 ? 's' : '') + (state.pg ? ' de la page ' + state.pg : '');
      moreBtn.hidden = m.length <= state.shown;
      A.$$('.chip', featBox).forEach((c) => c.classList.toggle('on', c.dataset.f === state.feat));
      cur = m;
    }
    let cur = [];
    D.FEATURES.concat([D.FEATURE_BY_ID.long]).forEach((f) => featBox.appendChild(h('button', { type: 'button', class: 'chip', 'data-f': f.id, onclick: () => { state.feat = state.feat === f.id ? '' : f.id; state.shown = 40; draw(); } }, f.fr)));
    const lvChips = LV.map((x) => h('button', { type: 'button', class: 'chip', onclick: (e) => { if (state.lv.has(x)) state.lv.delete(x); else state.lv.add(x); e.currentTarget.classList.toggle('on'); state.shown = 40; draw(); } }, x));
    let t = null; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = input.value; state.shown = 40; draw(); }, 160); });
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Recueil de phrases'),
      h('p', { class: 'lede' }, 'Toutes les phrases du site, triées par ce qu’elles contiennent. Choisissez un point, un niveau, ou cherchez un mot.'),
      input, h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Niveau'), lvChips,
        h('button', { type: 'button', class: 'chip', onclick: (e) => { state.mine = !state.mine; e.currentTarget.classList.toggle('on', state.mine); draw(); } }, 'Mes phrases'),
        state.pg ? h('button', { type: 'button', class: 'chip on', onclick: (e) => { state.pg = 0; e.currentTarget.remove(); draw(); } }, 'Page ' + state.pg + ' ×') : null),
      featBox,
      h('div', { class: 'spread' }, info, A.btn('Dire dix de ces phrases', 'mic', () => { if (cur.length) A.startDrill(A.shuffle(cur).slice(0, 10).map((s) => ({ fr: s.fr, en: s.en })), 'Sélection du recueil', { back: 'phrases' }); }, 'sm pri')),
      list, h('div', null, moreBtn)));
    draw();
  }, 'aide');

  /* ---------- conjugator ---------- */
  const MOODS = ['Indicatif', 'Périphrases', 'Conditionnel', 'Subjonctif', 'Impératif', 'Littéraire', 'Formes non conjuguées'];
  A.route('conjugueur', (root, arg, st) => {
    A.crumbs(['Conjugaison', 'conjugaison'], 'Conjugueur');
    let verb = (arg && L.conj.list.find((v) => A.verbSlug(v) === arg)) || 'être';
    let pron = !!st.pron, f = fem();
    const out = h('div', { class: 'stack' }), input = h('input', { type: 'text', value: verb, lang: 'fr', 'aria-label': 'Verbe à conjuguer', autocomplete: 'off', spellcheck: 'false', placeholder: 'Un infinitif ou une forme : vinrent, aille, se souvenir' });
    const sug = h('div', { class: 'suggest', hidden: true });
    const wrap = h('div', { style: { position: 'relative', flex: '1 1 260px' } }, input, sug);
    function suggest() {
      const raw = input.value.trim().toLowerCase().replace(/^s['’]\s*|^se\s+/, ''), n = L.deaccent(raw);
      A.clear(sug);
      if (n.length < 1) { sug.hidden = true; return; }
      const starts = L.conj.list.filter((v) => L.deaccent(v).indexOf(n) === 0).sort((a, b) => a.length - b.length).slice(0, 6);
      const forms = L.conj.lookup(raw).filter((r) => starts.indexOf(r.inf) < 0).slice(0, 3);
      starts.forEach((v) => sug.appendChild(h('button', { type: 'button', lang: 'fr', onclick: () => choose(v, /^s['’]|^se /.test(input.value.trim().toLowerCase())) }, v)));
      forms.forEach((r) => sug.appendChild(h('button', { type: 'button', lang: 'fr', onclick: () => choose(r.inf) }, raw + ' : ' + L.describe(r) + ' de ' + r.inf)));
      sug.hidden = !sug.childNodes.length;
    }
    function choose(v, p) { verb = v; if (p != null) pron = !!p; input.value = (pron ? (/^[aeiouyhéèêâî]/i.test(v) ? 's’' : 'se ') : '') + v; sug.hidden = true; draw(); try { history.replaceState(null, '', '#conjugueur-' + A.verbSlug(v)); } catch (e) { /* keep hash */ } }
    input.addEventListener('input', suggest);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = sug.querySelector('button'); if (b) b.click(); } if (e.key === 'Escape') sug.hidden = true; });
    input.addEventListener('blur', () => setTimeout(() => { sug.hidden = true; }, 180));
    const pronBtn = h('button', { type: 'button', class: 'chip' + (pron ? ' on' : ''), onclick: () => { pron = !pron; pronBtn.classList.toggle('on', pron); draw(); } }, 'pronominal (se)');
    const femBtn = h('button', { type: 'button', class: 'chip' + (f ? ' on' : ''), onclick: () => { f = !f; femBtn.classList.toggle('on', f); draw(); } }, 'accord au féminin');
    function draw() {
      A.clear(out);
      const tb = L.conj.table(verb, { pron: pron, fem: f });
      if (!tb) { out.appendChild(h('p', { class: 'warn' }, 'Ce verbe n’est pas dans la base. Vérifiez l’orthographe de l’infinitif.')); return; }
      const le = A.lex.verbEntry(verb, pron);
      out.appendChild(h('div', { class: 'row' }, h('h2', { class: 'display', lang: 'fr', style: { fontSize: '2.4rem' } }, (pron ? (/^[aeiouyhéèêâî]/i.test(verb) ? 's’' : 'se ') : '') + verb),
        h('span', { class: 'chip still' }, 'auxiliaire ' + (pron || L.conj.usesEtre(verb) ? 'être' : 'avoir')),
        A.btn('Sprint sur ce verbe', 'game', () => A.go('jeu-sprint', { verb: (pron ? 'se ' : '') + verb }), 'sm pri')));
      if (le) out.appendChild(h('div', { class: 'card flat' }, A.lexBlock(le)));
      MOODS.forEach((mood) => {
        const blocks = tb.filter((b) => b.mood === mood && b.rows.some(Boolean));
        if (!blocks.length) return;
        out.appendChild(h('section', { class: 'stack stack-sm' }, h('h3', { class: 'muted' }, mood), h('div', { class: 'conj-grid' }, blocks.map((b) => {
          const T = L.TENSES[b.id] || {};
          return h('div', { class: 'tense-block' }, h('h4', null, A.tchip(T.fr || b.id, T.fam, T.pg ? '#aide-' + T.pg : null)),
            h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, h('tbody', null, b.rows.filter(Boolean).map((r) => h('tr', null, h('td', { class: 'say', lang: 'fr', title: 'Écouter', onclick: () => A.voice.say(b.id === 'NF' ? r.v : sayForm(r)) }, h('span', { class: 'subj' }, r.s), r.v)))))));
        }))));
      });
      const ex = A.corpus.filter((s) => A.analyze(L.typo(s.fr)).verbs.some((v) => v.inf === verb)).slice(0, 6);
      if (ex.length) out.appendChild(h('section', { class: 'stack stack-sm' }, h('h2', null, 'Dans des phrases'), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, ex.map((s) => A.sent(s.fr)))));
      out.appendChild(h('p', { class: 'auto' }, 'Formes issues du lexique Lefff ; quelques verbes ont deux conjugaisons admises (je paie ou je paye) : une seule est affichée, les deux sont reconnues.'));
    }
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Conjugueur'),
      h('p', { class: 'lede' }, L.conj.list.length.toLocaleString('fr-FR') + ' verbes, tous les temps, six personnes. Écrivez un infinitif ou n’importe quelle forme rencontrée.'),
      h('div', { class: 'row' }, wrap, pronBtn, femBtn), out));
    if (st.pron) input.value = 'se ' + verb;
    draw();
  }, 'conjugaison');

  /* ---------- timeline ---------- */
  const LINE = ['PQP', 'I', 'PC', 'PR', 'P', 'FP', 'F'], LANES = ['FA', 'C', 'CP', 'S', 'SP', 'Y', 'J'];
  const WHEN = { PQP: 'avant un autre moment du passé', I: 'le décor, l’habitude', PC: 'l’événement terminé', PR: 'à l’instant', P: 'maintenant, en général', FP: 'tout de suite, décidé', F: 'plus tard', FA: 'ce qui sera fini avant', C: 'l’imaginé, le poli', CP: 'le regret, l’irréel du passé', S: 'après une volonté, un doute, un sentiment', SP: 'le subjonctif d’une action terminée', Y: 'l’ordre, le conseil', J: 'le récit écrit' };
  const TFEAT = { P: 'pres', PC: 'pc', I: 'impf', PQP: 'pqp', F: 'fut', FP: 'fut', FA: 'fut', C: 'cond', CP: 'cond', S: 'subj', SP: 'subj', Y: 'imper', J: 'lit', PR: 'modal' };
  A.route('frise', (root, arg, st) => {
    A.crumbs(['Conjugaison', 'conjugaison'], 'Frise des temps');
    let verb = st.verb || 'partir', p = 0, sel = st.t || 'PC';
    const line = h('div', { class: 'frise-inner' }), lanes = h('div', { class: 'lanes' }), detail = h('div', { class: 'card stack' });
    const select = h('select', { 'aria-label': 'Verbe', style: { width: 'auto' } }, D.SPRINT_VERBS.map((v) => h('option', { value: v, selected: v === verb }, v)));
    select.addEventListener('change', () => { verb = select.value; draw(); });
    const pchips = L.PERS.map((x, i) => h('button', { type: 'button', class: 'chip' + (i === p ? ' on' : ''), onclick: () => { p = i; pchips.forEach((c, k) => c.classList.toggle('on', k === p)); draw(); } }, x));
    function cell(tid, tb) {
      const T = L.TENSES[tid], blk = tb.find((b) => b.id === tid);
      const r = blk && (tid === 'Y' ? blk.rows[p === 3 ? 1 : p === 4 ? 2 : 0] : blk.rows[p]);
      return h('button', { type: 'button', class: 'fcell' + (tid === sel ? ' on' : ''), 'data-fam': T.fam, onclick: () => { sel = tid; draw(); if (r) A.voice.say(sayForm(r)); } }, h('b', null, T.fr), h('span', { lang: 'fr' }, r ? r.s + r.v : '—'));
    }
    function draw() {
      const base = verb.replace(/^s['’]|^se /, ''), tb = L.conj.table(base, { pron: base !== verb, fem: fem() });
      A.clear(line); A.clear(lanes); A.clear(detail);
      if (!tb) return;
      LINE.forEach((t) => line.appendChild(cell(t, tb)));
      LANES.forEach((t) => lanes.appendChild(cell(t, tb)));
      const T = L.TENSES[sel], ex = A.corpus.filter((s) => s.feats.indexOf(TFEAT[sel]) >= 0);
      A.add(detail, h('div', { class: 'row' }, A.tchip(T.fr, T.fam), h('span', { class: 'muted' }, WHEN[sel])),
        T.how ? h('p', null, h('b', null, 'Formation : '), T.how) : null,
        T.mk && T.mk.length ? h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Il vient avec'), T.mk.map((m) => h('span', { class: 'chip still', lang: 'fr' }, L.typo(m)))) : null,
        h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#aide-' + T.pg }, 'Aide-mémoire, page ' + T.pg), h('a', { class: 'btn sm ghost', href: '#aide-20' }, 'Tous les marqueurs'), h('a', { class: 'btn sm ghost', href: '#aide-21' }, 'Passé composé ou imparfait ?')),
        ex.length ? h('div', null, A.shuffle(ex).slice(0, 3).map((s) => A.sent(s.fr, { size: 'sm' }))) : null);
    }
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Frise des temps'),
      h('p', { class: 'lede' }, 'Un verbe, une personne, tous les temps posés sur la ligne du temps. Touchez un temps : vous l’entendez, et vous voyez les mots qui l’appellent.'),
      h('div', { class: 'row' }, select, pchips),
      h('div', { class: 'card', style: { padding: '16px' } }, h('div', { class: 'frise' }, line), h('p', { class: 'small muted', style: { marginTop: '12px' } }, 'Hors de la ligne : ce qui est imaginé, voulu, ordonné ou raconté dans les livres.'), lanes),
      detail));
    draw();
  }, 'conjugaison');

  /* ---------- practice ---------- */
  A.route('pratique', (root) => {
    const pr = A.practice;
    A.crumbs(['Atelier', 'atelier'], 'Pratique');
    if (!pr || !pr.list || !pr.list.length) { A.add(root, h('div', { class: 'card stack' }, h('h2', null, 'Rien à pratiquer pour l’instant'), h('p', { class: 'muted' }, 'Choisissez une page de l’aide-mémoire ou une phrase, puis « S’entraîner ».'), h('div', null, h('a', { class: 'btn pri', href: '#aide' }, 'Ouvrir l’aide-mémoire')))); return; }
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, pr.title || 'Pratique'),
      h('p', { class: 'muted small' }, 'Écoutez, dites la phrase, comparez. La dictée note les mots reconnus, pas l’accent : un mot en rouge peut venir du micro.'),
      A.drill(pr.list, { title: pr.title, mode: pr.mode, back: pr.back, onDone: pr.onDone })));
    A.progress.step('pratique');
  }, 'atelier');
})();
