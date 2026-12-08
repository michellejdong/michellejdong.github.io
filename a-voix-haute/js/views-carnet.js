/* À voix haute — Médiathèque, Carnet, Mon portrait */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const LV = D.LEVELS;

  /* ---------- médiathèque ---------- */
  A.route('mediatheque', (root, arg, st) => {
    A.crumbs('Médiathèque');
    const state = { q: st.q || '', kind: '', w: '', lv: '' };
    const list = h('div', { class: 'grid cols-2' });
    const seen = () => A.progress.get().media;
    const own = () => A.store.get('links').media || [];
    function card(m, mine) {
      const slot = h('div');
      const vu = h('button', { type: 'button', class: 'chip' + (seen()[m.id] ? ' on' : ''), onclick: () => { const p = A.progress.get(); if (p.media[m.id]) delete p.media[m.id]; else p.media[m.id] = Date.now(); A.store.save('progress'); vu.classList.toggle('on'); } }, 'Vu');
      return h('article', { class: 'card stack stack-sm' },
        h('div', { class: 'spread' }, h('h3', null, A.ext(m.t, m.url)), h('div', { class: 'row' }, m.lv ? h('span', { class: 'small muted' }, m.lv[0] === m.lv[1] ? m.lv[0] : m.lv[0] + ' à ' + m.lv[1]) : null, mine ? A.ibtn('Retirer ce lien', 'x', () => { const b = A.store.get('links'); b.media = (b.media || []).filter((x) => x.id !== m.id); A.store.save('links'); draw(); }, 'sm') : vu)),
        h('div', { class: 'row' }, h('span', { class: 'tag', style: { cursor: 'default' } }, m.kind), h('span', { class: 'tag', style: { cursor: 'default' } }, m.src), (m.w || []).map((w) => h('span', { class: 'wdot', 'data-w': w, title: (D.WORLDS.find((x) => x.id === w) || {}).fr }))),
        m.note ? h('p', { class: 'small' }, m.note) : null,
        m.task ? h('p', { class: 'small', lang: 'fr' }, h('b', null, 'Après : '), L.typo(m.task)) : null,
        m.task ? h('div', null, A.btn('Faire le compte rendu', 'mic', (e) => { A.clear(slot); slot.appendChild(A.speak({ task: m.task, fmt: 'Après « ' + m.t + ' » · une minute', talk: 60, back: 'mediatheque' })); e.currentTarget.hidden = true; }, 'sm')) : null, slot);
    }
    function draw() {
      const n = L.deaccent(state.q.toLowerCase().trim()), has = (s) => L.deaccent(String(s).toLowerCase()).indexOf(n) >= 0;
      const m = D.MEDIA.filter((x) => (!state.kind || x.kind === state.kind) && (!state.w || x.w.indexOf(state.w) >= 0) && (!state.lv || (LV.indexOf(state.lv) >= LV.indexOf(x.lv[0]) && LV.indexOf(state.lv) <= LV.indexOf(x.lv[1]))) && (!n || has(x.t) || has(x.note) || has(x.task)));
      A.clear(list);
      own().forEach((x) => list.appendChild(card({ id: x.id, t: x.t, url: x.url, kind: 'mon lien', src: 'ajouté par moi', note: x.note, w: [] }, true)));
      m.forEach((x) => list.appendChild(card(x)));
      if (!m.length && !own().length) list.appendChild(h('p', { class: 'muted' }, 'Rien ne correspond. Enlevez un filtre.'));
    }
    const chipRow = (label, opts, key) => { const chips = opts.map((o) => h('button', { type: 'button', class: 'chip', onclick: () => { state[key] = state[key] === o[0] ? '' : o[0]; chips.forEach((c, i) => c.classList.toggle('on', opts[i][0] === state[key])); draw(); } }, o[1])); return h('div', { class: 'row' }, h('span', { class: 'small muted', style: { minWidth: '64px' } }, label), chips); };
    const input = h('input', { type: 'search', value: state.q, placeholder: 'Chercher une chaîne, un sujet…', 'aria-label': 'Chercher dans la médiathèque' });
    let t = null; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = input.value; draw(); }, 160); });
    const nt = h('input', { type: 'text', placeholder: 'Titre', 'aria-label': 'Titre du lien' }), nu = h('input', { type: 'url', placeholder: 'https://…', 'aria-label': 'Adresse du lien' }), nn = h('input', { type: 'text', placeholder: 'Pourquoi je le garde (facultatif)', 'aria-label': 'Note' });
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Médiathèque'), h('p', { class: 'lede' }, 'Des vidéos courtes, des émissions, des cours et des outils, choisis pour être écoutés puis racontés. Chaque lien vient avec une tâche à dire.')),
      h('div', { class: 'stack stack-sm' }, input, chipRow('Genre', ['vidéo', 'audio', 'cours', 'série', 'outil', 'examen'].map((k) => [k, k]), 'kind'), chipRow('Monde', D.WORLDS.map((w) => [w.id, w.fr]), 'w'), chipRow('Niveau', LV.filter((x) => x !== 'C2').map((x) => [x, x]), 'lv')),
      list,
      h('section', { class: 'card stack stack-sm' }, h('h2', null, 'Ajouter un lien à moi'), h('div', { class: 'grid cols-3' }, nt, nu, nn),
        h('div', null, A.btn('Ajouter', 'plus', () => { const u = A.safeUrl(nu.value.trim()); if (!nt.value.trim() || !u) { A.toast('Il faut un titre et une adresse qui commence par https://'); return; } const b = A.store.get('links'); b.media = b.media || []; b.media.push({ id: 'u' + Date.now().toString(36), t: nt.value.trim().slice(0, 120), url: u, note: nn.value.trim().slice(0, 300) }); A.store.save('links'); nt.value = nu.value = nn.value = ''; draw(); }, 'sm'))),
      h('p', { class: 'small muted' }, 'Les liens marqués « recherche YouTube » ouvrent une recherche plutôt qu’une page précise. Les vidéos ne peuvent pas être lues à l’intérieur de cette page : elles s’ouvrent dans un nouvel onglet.')));
    draw();
  }, 'mediatheque');

  /* ---------- carnet ---------- */
  const KIND = { phrase: 'phrase', mot: 'mot', verbe: 'verbe', correction: 'correction' };
  function review(box, cards, onEnd) {
    let k = 0, done = 0;
    function show() {
      A.clear(box);
      if (k >= cards.length) { A.add(box, h('div', { class: 'drill stack' }, h('div', { class: 'score' }, done + ' carte' + (done > 1 ? 's' : '') + ' revue' + (done > 1 ? 's' : '')), h('p', { class: 'muted' }, 'Elles reviendront au bon moment.'), h('div', null, A.btn('Fermer', 'check', onEnd, 'pri')))); if (done) A.progress.step('carnet'); return; }
      const c = cards[k], back = h('div', { class: 'stack stack-sm', hidden: true });
      const prompt = c.k === 'mot' ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'target', lang: 'fr' }, L.typo(c.fr)), h('p', { class: 'small muted' }, c.u ? 'Que veut dire ce mot, et avec quoi se construit-il ? Dites une phrase avec lui.' : 'Que veut dire ce mot ? Dites une phrase avec lui.'))
        : c.k === 'verbe' ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'kicker' }, c.cue), h('p', { class: 'small muted' }, 'Dites la forme.'))
          : c.k === 'correction' ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'small muted' }, 'Vous aviez dit :'), h('p', { class: 'fr', lang: 'fr', style: { textDecoration: 'line-through', color: 'var(--warn)' } }, c.cue || ''), h('p', { class: 'small muted' }, 'Dites la version juste.'))
            : h('div', { class: 'stack stack-sm' }, h('p', { class: 'target en' }, c.en || (L.typo(c.fr).split(' ').slice(0, 3).join(' ') + ' …')), h('p', { class: 'small muted' }, c.en ? 'Dites-la en français.' : 'Retrouvez la suite de la phrase.'));
      const reveal = () => { back.hidden = false; };
      A.add(back, c.k === 'mot' ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'en' }, c.en || ''), c.u ? h('ul', { class: 'usage', lang: 'fr' }, c.u.split(' · ').map((u) => h('li', null, L.typo(u)))) : null, c.ctx ? A.sent(c.ctx, { bare: true, size: 'sm' }) : null) : A.sent(c.fr, { bare: true, en: c.k === 'phrase' ? undefined : false }),
        c.k === 'correction' && c.en ? h('p', { class: 'small en' }, c.en) : null,
        h('div', { class: 'row' }, [['Encore', 0, 'ghost'], ['Difficile', 1, ''], ['Bien', 2, 'pri'], ['Facile', 3, '']].map((g) => A.btn(g[0], null, () => { A.deck.grade(c.id, g[1]); done++; k++; show(); }, g[2]))));
      A.add(box, h('div', { class: 'drill stack' },
        h('div', { class: 'spread' }, h('span', { class: 'small muted' }, (k + 1) + ' sur ' + cards.length + ' · ' + (KIND[c.k] || 'carte')), h('div', { class: 'meter', style: { width: '160px' } }, h('i', { style: { width: (100 * k / cards.length) + '%' } }))),
        prompt,
        c.k === 'mot' ? null : A.sayBox(c.fr, { onScore: reveal }),
        h('div', { class: 'row' }, A.btn('Voir la réponse', 'eye', reveal, 'sm'), A.btn('Écouter', 'play', () => { A.voice.say(c.fr); reveal(); }, 'sm ghost'), A.btn('Retirer cette carte', 'x', () => { A.deck.remove(c.id); k++; show(); }, 'sm ghost')),
        back));
    }
    show();
  }
  A.route('carnet', (root, arg) => {
    A.crumbs('Carnet');
    const TABS = [['rallumer', 'Rallumer'], ['cartes', 'Cartes'], ['surlignes', 'Surlignés'], ['idees', 'Idées'], ['erreurs', 'Corrections'], ['phrases', 'Mes phrases']];
    let tab = TABS.some((t) => t[0] === arg) ? arg : 'rallumer';
    const body = h('div', { class: 'stack' });
    const tabs = TABS.map((t) => h('button', { type: 'button', class: 'tab', onclick: () => { tab = t[0]; draw(); } }, t[1]));
    const empty = (msg, href, label) => h('div', { class: 'card flat stack stack-sm' }, h('p', { class: 'muted' }, msg), href ? h('div', null, h('a', { class: 'btn sm', href: '#' + href }, label)) : null);
    function draw() {
      tabs.forEach((b, i) => b.classList.toggle('on', TABS[i][0] === tab));
      A.clear(body);
      if (tab === 'rallumer') {
        const due = A.deck.due(), all = A.deck.all();
        if (!all.length) { A.add(body, empty('Le carnet est vide. Dans n’importe quelle phrase, touchez le signet pour la garder : elle reviendra ici au bon moment.', 'aide', 'Ouvrir l’aide-mémoire')); return; }
        const next = all.filter((c) => c.due > Date.now()).sort((a, b) => a.due - b.due)[0];
        A.add(body, h('div', { class: 'row' }, h('span', { class: 'score' }, due.length), h('span', { class: 'muted' }, 'carte' + (due.length > 1 ? 's' : '') + ' à revoir sur ' + all.length + (next && !due.length ? '. Prochaine : ' + new Date(next.due).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : ''))),
          h('div', { class: 'row' }, due.length ? A.btn('Rallumer maintenant', 'spark', () => review(body, due.slice(0, 25), draw), 'pri') : null, A.btn('Dix cartes au hasard', 'redo', () => review(body, A.shuffle(all).slice(0, 10), draw), due.length ? 'ghost' : 'pri')),
          h('p', { class: 'small muted' }, 'Après chaque carte, dites si c’était encore à revoir, difficile, bien ou facile : la carte revient plus ou moins vite.'));
      } else if (tab === 'cartes') {
        const all = A.deck.all().sort((a, b) => (b.t || 0) - (a.t || 0));
        if (!all.length) { A.add(body, empty('Aucune carte pour l’instant.', 'aide', 'Trouver des phrases à garder')); return; }
        A.add(body, h('p', { class: 'small muted' }, all.length + ' cartes'), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, all.slice(0, 150).map((c) => h('div', { class: 'sent' }, h('span', { class: 'tag', style: { cursor: 'default' } }, KIND[c.k] || 'carte'), h('div', null, h('div', { class: 'fr', lang: 'fr', style: { fontSize: '1.1rem' } }, L.typo(c.fr)), c.en ? h('div', { class: 'sent-en' }, c.en) : null), A.ibtn('Retirer', 'x', () => { A.deck.remove(c.id); draw(); }, 'sm')))));
      } else if (tab === 'surlignes') {
        const all = A.marks.all();
        if (!all.length) { A.add(body, empty('Rien de surligné. Activez « Surligner » en haut de la page, choisissez une couleur, puis touchez des mots dans n’importe quelle phrase.')); return; }
        A.add(body, h('div', { class: 'card flat', style: { padding: '4px 16px' } }, all.map((m) => h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, h('div', { style: { flex: '1' } }, A.sent(m.fr, { en: m.en || undefined })), A.ibtn('Effacer le surlignage', 'x', () => { A.marks.remove(m.id); draw(); }, 'sm')))),
          h('div', null, A.btn('Dire les phrases surlignées', 'mic', () => A.startDrill(all.slice(0, 20).map((m) => ({ fr: m.fr, en: m.en })), 'Phrases surlignées', { back: 'carnet-surlignes' }), 'sm pri')));
      } else if (tab === 'idees') {
        const all = A.ideas.all(), ta = h('textarea', { placeholder: 'Une idée libre : un lien entre deux règles, une question pour plus tard, un mot entendu…', style: { minHeight: '80px', fontFamily: 'var(--f-ui)', fontSize: '1rem' } });
        A.add(body, h('div', { class: 'stack stack-sm' }, ta, h('div', null, A.btn('Enregistrer l’idée', 'bulb', () => { if (!ta.value.trim()) return; A.ideas.add({ text: ta.value.trim() }); draw(); }, 'sm pri'))));
        if (!all.length) A.add(body, h('p', { class: 'muted' }, 'Vos idées apparaîtront ici. Vous pouvez aussi en noter depuis une phrase ou un dossier.'));
        all.forEach((i) => A.add(body, h('div', { class: 'card flat stack stack-sm' }, h('div', { class: 'spread' }, h('p', { style: { whiteSpace: 'pre-wrap' } }, i.text), A.ibtn('Supprimer', 'x', () => { A.ideas.remove(i.id); draw(); }, 'sm')), i.fr ? h('p', { class: 'fr small', lang: 'fr', style: { fontSize: '1rem', color: 'var(--ink-2)' } }, '« ' + L.typo(i.fr) + ' »') : null,
          h('div', { class: 'row small muted' }, h('span', null, new Date(i.t).toLocaleDateString('fr-FR')), i.ref && /^[a-z0-9-]+$/.test(i.ref) ? h('a', { href: '#' + i.ref }, 'Revenir à la source') : null))));
      } else if (tab === 'erreurs') {
        const all = A.errors.all();
        if (!all.length) { A.add(body, empty('Pas encore de corrections. Elles arrivent après une prise de parole corrigée par le tuteur.', 'jeu-parole', 'Prendre la parole')); return; }
        const by = {}; all.forEach((e) => { by[e.type] = (by[e.type] || 0) + 1; });
        A.add(body, h('div', { class: 'row' }, Object.keys(by).sort((a, b) => by[b] - by[a]).map((k) => h('span', { class: 'chip still' }, k + ' · ' + by[k]))),
          h('p', { class: 'small muted' }, 'Le type le plus fréquent est celui à travailler en premier.'),
          h('div', null, A.btn('Redire mes corrections', 'mic', () => A.startDrill(all.slice(0, 15).filter((e) => L.countWords(e.better) >= 2).map((e) => ({ fr: e.better, cue: e.type })), 'Mes corrections', { back: 'carnet-erreurs' }), 'sm pri')),
          h('div', { class: 'card flat' }, all.slice(0, 80).map((f) => h('div', { class: 'fix' }, h('span', { class: 'said', lang: 'fr' }, f.said), h('span', { 'aria-hidden': 'true' }, '→'), h('span', { class: 'better', lang: 'fr' }, f.better), h('span', { class: 'why' }, h('span', { class: 'tag', style: { cursor: 'default', marginRight: '6px' } }, f.type), f.why)))));
      } else {
        const all = A.mine.all().slice().reverse(), gens = A.store.get('mine').gen || [];
        if (!all.length && !gens.length) { A.add(body, empty('Les phrases et les dossiers écrits pour vous par le tuteur sont gardés ici.', 'mondes', 'Créer un dossier')); return; }
        if (gens.length) A.add(body, h('div', { class: 'stack stack-sm' }, h('h3', null, 'Mes dossiers'), h('div', { class: 'row' }, gens.map((g) => h('a', { class: 'chip', lang: 'fr', href: '#dossier-' + g.id }, L.typo(g.t))))));
        if (all.length) A.add(body, h('h3', null, 'Mes phrases'), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, all.slice(0, 120).map((m) => A.sent(m.fr, { en: m.en, tags: true }))));
      }
    }
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Carnet'), h('p', { class: 'lede' }, 'Ce que vous avez gardé, surligné, noté, et ce que le tuteur a corrigé. Tout ce qui est ici revient à vous au bon moment.'), h('div', { class: 'tabs' }, tabs), body));
    draw();
  }, 'carnet');

  /* ---------- mon portrait ---------- */
  let seedCache = null;
  async function loadSeed() {
    if (seedCache) return seedCache;
    if (!A.cap.db) return null;
    try {
      const snap = await Promise.race([A.cap.db.doc('priv/portrait').get(), new Promise((res) => setTimeout(() => res(null), 8000))]);
      if (snap && snap.exists) { seedCache = snap.data() || {}; if (Array.isArray(seedCache.lexPlus) && A.lex) A.lex.extend(seedCache.lexPlus); return seedCache; }
    } catch (e) { /* not the owner, or no access */ }
    return null;
  }
  /* The owner's own words join the lexicon as soon as their data can be read, whatever page is open. */
  if (A.cap && A.cap.db) loadSeed(); else A.on('cap', (n) => { if (n === 'db') loadSeed(); });
  A.route('portrait', (root) => {
    A.crumbs('Mon portrait');
    const body = h('div', { class: 'stack stack-lg' });
    A.add(root, h('div', { class: 'stack stack-lg' }, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Mon portrait'), h('p', { class: 'lede' }, 'Se présenter est l’exercice le plus fréquent de la vie en français, et la première tâche de plusieurs examens. Ici, vous préparez le vôtre pour chaque occasion, à l’oral et à l’écrit.'),
      h('p', { class: 'small muted' }, 'Ce que vous écrivez dans cette page reste dans votre carnet privé : cela ne fait pas partie de la page que d’autres pourraient voir.')), body));
    let alive = true; A.onLeave(() => { alive = false; });
    body.appendChild(h('p', { class: 'wait' }, h('span', { class: 'dots' }), 'Ouverture du portrait…'));
    const wait = A.cap.db || A.capState !== 'pending' ? Promise.resolve() : new Promise((res) => { const off = A.on('cap', (n) => { if (n === 'db') { off(); res(); } }); setTimeout(res, 2500); });
    wait.then(loadSeed).then((seed) => { if (alive) draw(seed || {}); });

    function draw(seed) {
      const P = A.store.get('portrait');
      const fiche = Object.assign({}, seed.fiche || {}, seed.fichePlus || {}, P.fiche || {});
      const hidden = new Set(P.hidden || []);
      const intros = (seed.intros || []).map((x, i) => Object.assign({ id: 's' + i }, x)).concat(seed.themes || [], P.intros || []).filter((x) => !hidden.has(x.id));
      const phrases = (seed.phrases || []).concat(seed.phrasesPlus || [], P.phrases || []);
      const fem = A.store.get('prefs').fem !== false;
      const facts = () => D.FICHE.map((f) => (fiche[f[0]] ? f[1] + ' : ' + fiche[f[0]] : '')).filter(Boolean).join('\n');
      A.clear(body);

      // 1. fiche
      const inputs = {};
      const ficheSec = h('section', { class: 'card stack' }, h('div', { class: 'spread' }, h('h2', null, 'Ma fiche'), h('span', { class: 'small muted' }, 'En français si possible ; sinon en anglais, le tuteur traduira.')),
        h('div', { class: 'grid cols-2' }, D.FICHE.map((f) => { const ta = h('textarea', { lang: 'fr', placeholder: f[2], style: { minHeight: '58px', fontSize: '1.02rem' } }); ta.value = fiche[f[0]] || ''; inputs[f[0]] = ta; return h('div', { class: 'field' }, h('label', null, f[1]), ta); })),
        h('div', null, A.btn('Enregistrer ma fiche', 'check', () => { P.fiche = {}; D.FICHE.forEach((f) => { const v = inputs[f[0]].value.trim().slice(0, 600); if (v) P.fiche[f[0]] = v; fiche[f[0]] = v; }); A.store.save('portrait'); A.toast('Fiche enregistrée'); }, 'pri')));

      // 2. presentations
      const introList = h('div', { class: 'grid cols-2' });
      const occName = (id) => (D.OCCASIONS.find((o) => o.id === id) || D.THEMES.find((t) => t.id === id) || { fr: id || 'Présentation' }).fr;
      const labelOf = (x) => occName(x.theme || x.occ);
      function introCard(x) {
        return h('article', { class: 'pcard' + (x.lv === 'C1' ? ' foil' : '') }, h('div', { class: 'spread' }, h('span', { class: 'kicker', lang: 'fr' }, labelOf(x)), h('div', { class: 'row' }, x.len ? h('span', { class: 'small muted' }, x.len) : null, x.lv ? h('span', { class: 'lv', 'data-lv': x.lv }, x.lv) : null)),
          A.para(x.text, { src: 'Mon portrait' }),
          x.notes && x.notes.length ? h('ul', { class: 'small muted' }, x.notes.map((n) => h('li', null, n))) : null,
          h('div', { class: 'row', style: { marginTop: 'auto' } }, A.btn('Écouter', 'play', () => A.voice.say(L.sentences(x.text).slice(0, 12)), 'sm'), A.btn('La dire', 'mic', () => A.startDrill(L.sentences(x.text).map((fr) => ({ fr: fr })), labelOf(x), { back: 'portrait' }), 'sm pri'),
            A.btn('De mémoire', 'eye', () => A.startDrill(L.sentences(x.text).map((fr, i, a) => ({ fr: fr, en: i ? a[i - 1] : 'Première phrase' })), labelOf(x) + ', de mémoire', { mode: 'recall', back: 'portrait', hint: 'Dites la phrase qui suit, sans regarder.' }), 'sm ghost'),
            A.ibtn('Retirer cette présentation', 'x', () => { P.hidden = (P.hidden || []).concat([x.id]); P.intros = (P.intros || []).filter((y) => y.id !== x.id); A.store.save('portrait'); draw(seed); }, 'sm')));
      }
      let flt = 'all';
      const groups = [['all', 'Toutes'], ['occ', 'Par occasion']].concat(D.THEMES.filter((t) => intros.some((x) => x.theme === t.id)).map((t) => [t.id, t.fr]));
      const fchips = groups.map((g) => h('button', { type: 'button', class: 'chip' + (g[0] === flt ? ' on' : ''), lang: 'fr', onclick: () => { flt = g[0]; fchips.forEach((c, i) => c.classList.toggle('on', groups[i][0] === flt)); drawIntros(); } }, g[1] + (g[0] === 'all' ? ' · ' + intros.length : '')));
      function drawIntros() { A.clear(introList); intros.filter((x) => flt === 'all' || (flt === 'occ' ? !x.theme : x.theme === flt)).forEach((x) => introList.appendChild(introCard(x))); }
      drawIntros();
      const occSel = h('select', { 'aria-label': 'Occasion' }, D.OCCASIONS.map((o) => h('option', { value: o.id }, o.fr)));
      const themeSel = h('select', { 'aria-label': 'Sujet' }, h('option', { value: '' }, 'Présentation générale'), D.THEMES.map((t) => h('option', { value: t.id }, t.fr)));
      const lenSel = h('select', { 'aria-label': 'Longueur', style: { width: 'auto' } }, D.LONGUEURS.map((l, i) => h('option', { value: i, selected: i === 1 }, l[0])));
      const lvSel = h('select', { 'aria-label': 'Niveau', style: { width: 'auto' } }, ['A2', 'B1', 'B2', 'C1', 'C2'].map((x) => h('option', { value: x, selected: x === (A.store.get('prefs').level || 'B1') }, x)));
      const tip = h('p', { class: 'small muted' }), genOut = h('div');
      const showTip = () => { const o = D.OCCASIONS.find((x) => x.id === occSel.value); tip.textContent = o.reg + '. ' + o.tip; };
      occSel.addEventListener('change', showTip); showTip();
      const makeIntro = async () => {
        if (!facts()) { A.toast('Remplissez et enregistrez d’abord votre fiche.'); return; }
        if (!A.ai.ok()) { A.clear(genOut); genOut.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
        const o = D.OCCASIONS.find((x) => x.id === occSel.value), len = D.LONGUEURS[+lenSel.value], th = D.THEMES.find((t) => t.id === themeSel.value);
        A.clear(genOut);
        const r = await A.ai.run(genOut, 'Le tuteur écrit votre présentation…', () => A.ai.json('Write a self-introduction in French for the person described below, to be SPOKEN by that person (or written, if the occasion is a written bio).\nOccasion: ' + o.fr + '. Register: ' + o.reg + '. Advice: ' + o.tip + (th ? '\nSubject of this presentation, to which it must keep: ' + th.fr + '. ' + th.tip : '') + '\nLength: about ' + len[1] + ' words. Language level: CEFR ' + lvSel.value + ' — use structures typical of that level and nothing harder, so that it can be said fluently.\n' + (o.id === 'bio' ? 'Third person.' : 'First person, ' + (fem ? 'feminine' : 'masculine') + ' agreement.') + '\nUse ONLY the facts below; do not invent degrees, places or achievements. If a fact is in English, put it into natural French.\nFacts:\n' + facts() + '\nReturn ONLY JSON: {"text": the introduction, "notes": [two or three short notes in English on structures worth reusing]}', { tier: 'default', cache: false }));
        if (!r || !r.text) return;
        const x = { id: 'g' + Date.now().toString(36), occ: o.id, theme: th ? th.id : undefined, len: len[0], lv: lvSel.value, text: String(r.text), notes: (Array.isArray(r.notes) ? r.notes : []).map(String).slice(0, 4) };
        P.intros = (P.intros || []).concat([x]); if (P.intros.length > 30) P.intros.shift(); A.store.save('portrait');
        intros.unshift(x); drawIntros();
        genOut.appendChild(h('p', { class: 'auto' }, 'Écrite par le tuteur à partir de votre fiche. Changez ce qui ne vous ressemble pas : c’est vous qui la direz.'));
      };
      const introSec = h('section', { class: 'stack' }, h('h2', null, 'Mes présentations'),
        intros.length ? null : h('p', { class: 'muted' }, 'Aucune présentation pour l’instant. Remplissez la fiche, choisissez une occasion, et le tuteur écrit la première.'),
        groups.length > 2 ? h('div', { class: 'row' }, fchips) : null,
        introList,
        h('div', { class: 'card stack stack-sm' }, h('h3', null, 'Une nouvelle présentation'), h('p', { class: 'small muted' }, 'Choisissez un sujet, une occasion, une longueur et un niveau : le tuteur l’écrit à partir de votre fiche.'), h('div', { class: 'row' }, h('div', { style: { flex: '1 1 220px' } }, themeSel), h('div', { style: { flex: '1 1 240px' } }, occSel), lenSel, lvSel, A.btn('Écrire', 'spark', makeIntro, 'pri')), tip, genOut));

      // 3. my sentences
      const themes = {}; phrases.forEach((p) => { (themes[p.theme || 'Divers'] = themes[p.theme || 'Divers'] || []).push(p); });
      const topicIn = h('input', { type: 'text', lang: 'fr', placeholder: 'Un de vos centres d’intérêt : une danse, un instrument, votre domaine…', 'aria-label': 'Thème' }), phOut = h('div', { class: 'stack stack-sm' });
      const phSec = h('section', { class: 'stack' }, h('h2', null, 'Mes phrases, par passion'),
        Object.keys(themes).map((t) => h('div', { class: 'stack stack-sm' }, h('h3', { lang: 'fr' }, t), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, themes[t].map((p) => A.sent(p.fr, { en: p.en }))))),
        h('div', { class: 'card stack stack-sm' }, h('h3', null, 'Des phrases pour parler de…'), h('div', { class: 'row' }, h('div', { style: { flex: '1 1 280px' } }, topicIn), A.btn('Écrire six phrases', 'spark', async () => {
          const t = topicIn.value.trim(); if (t.length < 2) { A.toast('Écrivez d’abord un thème.'); return; }
          if (!A.ai.ok()) { A.clear(phOut); phOut.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
          A.clear(phOut);
          const r = await A.ai.run(phOut, 'Le tuteur écrit des phrases à votre mesure…', () => A.ai.json('Write 6 French sentences that this person could say about themselves and this interest: « ' + t.slice(0, 100) + ' ». Two at A2, two at B1, one at B2, one at C1. First person, ' + (fem ? 'feminine' : 'masculine') + ' agreement. They must sound like real things one says when introducing oneself or chatting: how long, how often, why they like it, a memory, a wish. Use the facts below only where relevant, and invent nothing specific.\nFacts:\n' + (facts() || '(none given)') + '\nReturn ONLY a JSON array of {"fr": sentence, "en": English translation, "lv": level}.', { tier: 'default', cache: false }));
          if (!Array.isArray(r) || !r.length) return;
          const made = r.filter((x) => x && x.fr).slice(0, 8).map((x) => ({ theme: t.slice(0, 60), fr: String(x.fr), en: String(x.en || ''), lv: String(x.lv || '') }));
          P.phrases = (P.phrases || []).concat(made); if (P.phrases.length > 150) P.phrases = P.phrases.slice(-150); A.store.save('portrait');
          phOut.appendChild(h('div', { class: 'card flat', style: { padding: '4px 16px' } }, made.map((p) => A.sent(p.fr, { en: p.en, lv: p.lv }))));
          phOut.appendChild(h('div', { class: 'row' }, A.btn('Les dire', 'mic', () => A.startDrill(made, 'Mes phrases : ' + t, { back: 'portrait' }), 'sm pri'), h('span', { class: 'auto' }, 'Écrites par le tuteur ; gardées dans votre portrait.')));
        })), phOut));

      // 4. frames, 5. follow-up questions
      const frameSec = h('section', { class: 'stack stack-sm' }, h('h2', null, 'Charpentes'), h('p', { class: 'muted small' }, 'Des phrases à trous, de A2 à C1. Complétez-les à voix haute avec votre vie.'),
        h('div', { class: 'card flat', style: { padding: '4px 16px' } }, D.CHARPENTES.map((c) => h('div', { class: 'sent' }, h('span', { class: 'lv', 'data-lv': c[0] }, c[0]), h('div', { class: 'sent-fr', lang: 'fr' }, c[1]), A.ibtn('Écouter', 'play', () => A.voice.say(c[1].replace(/…/g, ' ')), 'sm')))), h('details', { class: 'vocdet' }, h('summary', null, 'Des charpentes pour chaque sujet : recherche, cours, musique, villes, rêves, langues…'), h('div', { class: 'stack stack-sm' }, D.THEMES.map((t) => h('div', { class: 'stack stack-sm' }, h('h3', { lang: 'fr' }, t.fr), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, t.frames.map((c) => h('div', { class: 'sent' }, h('span', { class: 'lv', 'data-lv': c[0] }, c[0]), h('div', { class: 'sent-fr', lang: 'fr' }, c[1]), A.ibtn('Écouter', 'play', () => A.voice.say(c[1].replace(/…/g, ' ')), 'sm')))))))),
        h('a', { class: 'small', href: '#aide-39' }, 'Voir aussi la page 39 : se présenter et parler de soi'));
      const relSlot = h('div');
      const relSec = h('section', { class: 'stack stack-sm' }, h('h2', null, 'Les questions qui suivent'), h('p', { class: 'muted small' }, 'Après « Présentez-vous », on vous posera l’une de celles-ci. Répondez en trente secondes.'),
        h('div', { class: 'grid cols-2' }, D.RELANCES.map((r) => h('div', { class: 'card flat stack stack-sm' }, h('p', { class: 'fr', lang: 'fr' }, r[0]), h('p', { class: 'small muted', lang: 'fr' }, r[1]), h('div', { class: 'row' }, A.ibtn('Écouter la question', 'play', () => A.voice.say(r[0]), 'sm'), A.btn('Répondre', 'mic', () => { A.clear(relSlot); relSlot.appendChild(A.speak({ task: r[0], fmt: 'Question de relance · trente secondes', context: 'Trame possible : ' + r[1], talk: 30, back: 'portrait' })); relSlot.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 'sm'))))), relSlot);

      // 6. applications
      const workshop = h('div');
      function openWorkshop(c) {
        A.clear(workshop);
        const vals = {};
        const panel = A.speak({ written: true, task: c.fr + ' : ' + c.plan.join(' '), fmt: c.fr, criteria: ['Respect du genre et des formules', 'Clarté du projet', 'Précision des exemples', 'Lexique', 'Morphosyntaxe et orthographe'], min: c.words[0], max: c.words[1], back: 'portrait' });
        const draftBox = h('div');
        A.add(workshop, h('div', { class: 'card stack' }, h('h3', null, c.fr), h('ol', { class: 'small' }, c.plan.map((p) => h('li', { lang: 'fr' }, p))),
          h('div', { class: 'grid cols-2' }, c.fields.map((f) => { const i = h('input', { type: 'text', lang: 'fr', placeholder: f[2] }); vals[f[0]] = i; return h('div', { class: 'field' }, h('label', null, f[1]), i); })),
          h('div', { class: 'row' }, A.btn('Premier jet du tuteur', 'spark', async () => {
            if (!A.ai.ok()) { A.clear(draftBox); draftBox.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
            A.clear(draftBox);
            const given = c.fields.map((f) => (vals[f[0]].value.trim() ? f[1] + ' ' + vals[f[0]].value.trim() : '')).filter(Boolean).join('\n');
            const txt = await A.ai.run(draftBox, 'Le tuteur rédige un premier jet…', () => A.ai.text('Rédige en français un premier jet : ' + c.fr + ' (' + c.en + '). Longueur : ' + c.words[0] + ' à ' + c.words[1] + ' mots. Plan à suivre : ' + c.plan.join(' ') + '\nRegistre soigné, phrases complètes, formules de politesse françaises correctes. ' + (c.id === 'bio' ? 'Troisième personne ; donne trois versions : 25, 60 et 120 mots.' : 'Première personne, accord au ' + (fem ? 'féminin' : 'masculin') + '.') + '\nN’utilise QUE les faits ci-dessous ; là où il manque une information, écris [à compléter].\nFaits sur la personne :\n' + (facts() || '(fiche vide)') + '\nPrécisions pour ce texte :\n' + (given || '(aucune)') + '\nÉcris seulement le texte.', { tier: 'default' }));
            if (txt) { panel.setText(txt); draftBox.appendChild(h('p', { class: 'auto' }, 'Premier jet du tuteur : réécrivez-le avec vos mots, puis faites-le relire.')); }
          }, 'pri'), h('span', { class: 'small muted' }, 'Ou écrivez directement ci-dessous, puis « Corriger mon texte ».')), draftBox), panel);
        workshop.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
      const candSec = h('section', { class: 'stack' }, h('h2', null, 'Candidatures'), h('p', { class: 'muted small' }, 'Lettres, e-mails, bios : le plan, vos précisions, un premier jet, puis une relecture selon les usages français.'),
        h('div', { class: 'grid cols-3' }, D.CANDIDATURES.map((c) => h('button', { type: 'button', class: 'card flat', style: { textAlign: 'left', cursor: 'pointer' }, onclick: () => openWorkshop(c) }, h('h3', { lang: 'fr' }, c.fr), h('p', { class: 'small muted' }, c.en), h('p', { class: 'small' }, c.words[0] + ' à ' + c.words[1] + ' mots')))), workshop,
        h('div', { class: 'card flat', style: { overflowX: 'auto' } }, h('h3', null, 'Les formules'), h('table', { class: 'exam' }, h('tbody', null, D.FORMULES.map((f) => h('tr', null, h('td', null, h('b', null, f[0])), h('td', { class: 'fr', lang: 'fr', style: { fontSize: '1.05rem' } }, f[1]), h('td', { class: 'small muted' }, f[2])))))),
        h('div', { class: 'card flat stack stack-sm' }, h('h3', null, 'Les rubriques d’un CV'), h('div', { class: 'vocab' }, D.CV.map((v) => h('div', null, h('span', { class: 'fr', lang: 'fr' }, v[0]), h('span', { class: 'en' }, v[1])))), h('a', { class: 'small', href: '#aide-46' }, 'Lettre de motivation, e-mail formel, essai : page 46')));

      // 7. 180 seconds
      const mtSlot = h('div');
      const mtSec = h('section', { class: 'card stack' }, h('h2', null, 'Mon travail en 180 secondes'), h('p', { class: 'muted' }, 'Le format du concours « Ma thèse en 180 secondes » : trois minutes, une seule diapositive, un public qui n’est pas du domaine.'),
        h('ol', null, D.MT180.map((x) => h('li', { lang: 'fr' }, x))),
        h('div', { class: 'row' }, A.btn('Me lancer', 'mic', () => { A.clear(mtSlot); mtSlot.appendChild(A.speak({ task: 'Présentez votre travail en 180 secondes à un public curieux qui n’est pas du domaine : une accroche, le problème, ce que vous faites, ce que cela change, une chute.', fmt: 'Ma thèse en 180 secondes', context: facts(), prep: 300, talk: 180, criteria: ['Accroche et chute', 'Clarté sans jargon', 'Structure', 'Lexique', 'Morphosyntaxe'], back: 'portrait' })); }, 'pri'), h('a', { class: 'btn ghost', href: '#dossier-cordes' }, 'Un exemple de vulgarisation')), mtSlot);

      A.add(body, ficheSec, introSec, phSec, frameSec, relSec, candSec, mtSec);
    }
  }, 'portrait');
})();
