/* À voix haute — the worlds, their dossiers, and the science shelves */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const HEIGHTS = ['A2', 'B1', 'B2', 'C1', 'C2'];
  const world = (id) => D.WORLDS.find((w) => w.id === id);
  const gen = () => A.store.get('mine').gen || [];
  A.getDossier = (id) => D.DOSSIER_BY_ID[id] || gen().find((d) => d.id === id);
  const examOral = (id) => D.EXAMS.find((e) => e.id === id).oral;

  /* Options for the speaking panel, from the format label of a task. */
  A.taskOptions = function (t, back) {
    const f = t.fmt || '', o = { task: t.task, fmt: f, back: back };
    if (/^DELF/.test(f)) Object.assign(o, { prep: 600, prepNote: 'Préparation : 10 min ici, 30 min à l’examen. Notez des mots-clés, pas des phrases.', talk: 300, jury: true, criteria: examOral('delf-b2').criteria });
    else if (/^DALF/.test(f)) Object.assign(o, { prep: 900, prepNote: 'Préparation : 15 min ici, une heure à l’examen. Notez un plan, pas des phrases.', talk: 480, jury: true, criteria: examOral('dalf-c1').criteria });
    else if (/^TCF/.test(f)) Object.assign(o, { talk: 270, jury: /tâche 2/.test(f), sec: /tâche 2/.test(f) ? '2' : '3' });
    else if (/^TEF/.test(f)) Object.assign(o, { talk: 300, jury: true, sec: /section A/.test(f) ? 'A' : 'B' });
    else { const m = f.match(/(\d+) minute/); o.talk = (m ? +m[1] : 1) * 60; }
    return o;
  };
  function taskCard(t, back) {
    const slot = h('div');
    return h('div', { class: 'card flat stack stack-sm' }, h('span', { class: 'kicker' }, t.fmt), h('p', { class: 'fr', lang: 'fr' }, L.typo(t.task)),
      h('div', null, A.btn('Commencer', 'mic', (e) => { A.clear(slot); slot.appendChild(A.speak(A.taskOptions(t, back))); e.currentTarget.hidden = true; }, 'pri')), slot);
  }
  A.taskCard = taskCard;
  function vocabGrid(pairs, keepSrc) {
    return h('div', { class: 'stack stack-sm' }, h('div', { class: 'vocab' }, pairs.map((v) => h('div', null, h('span', { class: 'fr', lang: 'fr', title: 'Écouter', onclick: () => A.voice.say(v[0]) }, L.typo(v[0])), h('span', { class: 'en' }, v[1])))),
      h('div', null, A.btn('Garder ces mots', 'keep', () => { let n = 0; pairs.forEach((v) => { if (A.deck.add({ id: 'm' + L.sid(v[0]), k: 'mot', fr: v[0], en: v[1], ctx: keepSrc || '' })) n++; }); A.toast(n ? n + ' mots dans le carnet' : 'Ces mots sont déjà dans le carnet'); }, 'sm ghost')));
  }
  A.vocabGrid = vocabGrid;

  /* ---------- all worlds ---------- */
  A.route('mondes', (root) => {
    A.crumbs('Mondes');
    const out = h('div'), topic = h('input', { type: 'text', lang: 'fr', placeholder: 'Un sujet qui vous plaît : Emmy Noether, le tango, la Commune de Paris…', 'aria-label': 'Sujet du dossier' });
    const sel = h('select', { 'aria-label': 'Monde', style: { width: 'auto' } }, D.WORLDS.map((w) => h('option', { value: w.id }, w.fr)));
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Mondes'), h('p', { class: 'lede' }, 'Apprendre le français en apprenant autre chose. Chaque dossier raconte la même histoire à plusieurs hauteurs, de A2 à C1 (et C2 sur demande), puis vous donne la parole.')),
      h('div', { class: 'grid cols-4' }, D.WORLDS.map((w) => h('a', { class: 'tile', 'data-w': w.id, href: '#monde-' + w.id }, h('span', { class: 'n' }, D.DOSSIERS.filter((d) => d.w === w.id).length + ' dossiers'), h('span', { class: 'display', lang: 'fr' }, w.fr), h('p', null, w.en)))),
      h('a', { class: 'card', href: '#sciences', 'data-w': 'sciences' }, h('span', { class: 'kicker' }, 'Sciences à voix haute'), h('h2', null, 'Dire les maths, lire un séminaire, vulgariser'), h('p', { class: 'muted' }, 'Comment se disent ∂f/∂x, « soit M une variété lisse », et onze domaines avec leur vocabulaire.')),
      h('section', { class: 'card stack' }, h('h2', null, 'Créer un dossier'), h('p', { class: 'muted' }, 'Le tuteur écrit un dossier à quatre hauteurs sur le sujet de votre choix. Il est gardé dans votre carnet.'),
        h('div', { class: 'row' }, h('div', { style: { flex: '1 1 280px' } }, topic), sel, A.btn('Créer', 'spark', () => makeDossier(topic.value, sel.value, out), 'pri')), out)));
  }, 'mondes');
  async function makeDossier(topic, w, out) {
    topic = String(topic || '').trim();
    if (topic.length < 3) { A.toast('Écrivez d’abord un sujet.'); return; }
    if (!A.ai.ok()) { A.clear(out); out.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
    A.clear(out);
    const d = await A.ai.run(out, 'Le tuteur écrit le dossier. Cela peut prendre une minute.', () => A.tutor.dossier(topic.slice(0, 120), w));
    if (!d) return;
    const b = A.store.get('mine'); b.gen = b.gen || []; b.gen.push(d); if (b.gen.length > 20) b.gen.shift(); A.store.save('mine');
    A.go('dossier-' + d.id);
  }

  /* ---------- one world ---------- */
  A.route('monde', (root, arg) => {
    const w = world(arg); if (!w) { A.go('mondes'); return; }
    A.crumbs(['Mondes', 'mondes'], w.fr);
    const prog = A.progress.get().dossiers, mineD = gen().filter((d) => d.w === w.id), out = h('div');
    const card = (d) => h('a', { class: 'card stack stack-sm', href: '#dossier-' + d.id }, h('div', { class: 'spread' }, h('h3', { lang: 'fr' }, L.typo(d.t)), prog[d.id] ? h('span', { title: 'Déjà lu' }, A.icon('check')) : null), h('p', { class: 'fr', lang: 'fr', style: { fontSize: '1.08rem' } }, L.typo(d.q)), h('p', { class: 'small muted' }, d.g || ''), d.gen ? h('span', { class: 'auto' }, 'Écrit par le tuteur') : null);
    const media = D.MEDIA.filter((m) => m.w.indexOf(w.id) >= 0).slice(0, 6);
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('header', { 'data-w': w.id, style: { background: 'var(--w)', color: 'var(--on)', padding: 'clamp(20px,4vw,40px)', border: 'var(--bw) solid var(--ink)' } }, h('p', { style: { fontWeight: '700' } }, w.line), h('h1', { class: 'title', lang: 'fr', style: { fontSize: 'clamp(2.6rem,8vw,5.4rem)' } }, w.fr), h('p', { style: { maxWidth: '50ch', marginTop: '8px' } }, w.en)),
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'Dossiers'), h('div', { class: 'grid cols-2' }, D.DOSSIERS.filter((d) => d.w === w.id).concat(mineD).map(card))),
      w.id === 'sciences' ? h('a', { class: 'card', href: '#sciences' }, h('h3', null, 'Sciences à voix haute'), h('p', { class: 'muted small' }, 'Dire les formules, les phrases de la démonstration, le vocabulaire de onze domaines.')) : null,
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'D’autres sujets'), h('p', { class: 'muted small' }, 'Touchez un sujet : le tuteur écrit le dossier, à quatre hauteurs.'), h('div', { class: 'row' }, w.topics.map((t) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => makeDossier(t, w.id, out) }, t))), out),
      w.vocab ? h('section', { class: 'stack stack-sm' }, h('h2', null, 'Les mots de la musique'), vocabGrid(w.vocab, 'musique')) : null,
      media.length ? h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'À regarder, à écouter'), h('a', { href: '#mediatheque' }, 'Toute la médiathèque')), h('div', { class: 'grid cols-3' }, media.map((m) => h('div', { class: 'card flat stack stack-sm' }, A.ext(m.t, m.url), h('p', { class: 'small muted' }, m.note))))) : null));
  }, 'mondes');

  /* ---------- one dossier ---------- */
  A.route('dossier', (root, arg, st) => {
    const d = A.getDossier(arg); if (!d) { A.go('mondes'); return; }
    const w = world(d.w) || D.WORLDS[0];
    A.crumbs(['Mondes', 'mondes'], [w.fr, 'monde-' + w.id], cutTitle(d.t));
    const pr = A.progress.get(); pr.dossiers[d.id] = Date.now(); A.store.save('progress'); A.progress.step('dossier');
    let lv = st.lv || (HEIGHTS.indexOf(A.store.get('prefs').level) >= 0 ? A.store.get('prefs').level : 'B1');
    const c2key = 'c2:' + d.id, vocBox = h('div');
    const textBox = h('div', { class: 'stack' }), tabs = HEIGHTS.map((x) => h('button', { type: 'button', class: 'tab', onclick: () => { lv = x; drawText(); } }, x));
    const answer = h('div');
    function drawText() {
      tabs.forEach((t, i) => t.classList.toggle('on', HEIGHTS[i] === lv));
      A.clear(textBox);
      const k = HEIGHTS.indexOf(lv);
      A.clear(vocBox);
      if (lv === 'C2' && !A.ls.get(c2key)) {
        const slot = h('div', { class: 'stack stack-sm' });
        A.add(textBox, h('p', { class: 'muted' }, 'La hauteur C2 n’est pas écrite d’avance : le tuteur réécrit le texte C1 un niveau plus haut, sans ajouter de faits. Regardez ensuite ce qui a changé dans la langue.'),
          h('div', null, A.btn('Écrire la version C2', 'spark', async () => {
            if (!A.ai.ok()) { A.clear(slot); slot.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
            A.clear(slot);
            const t = await A.ai.run(slot, 'Le tuteur réécrit le texte au niveau C2…', () => A.tutor.c2(d.h.C1, d.t));
            if (t) { A.ls.set(c2key, String(t).trim()); drawText(); }
          }, 'pri')), slot, h('a', { class: 'small', href: '#aide-51' }, 'Le supplément C2 de l’aide-mémoire, pages 51 à 56'));
        return;
      }
      const text = lv === 'C2' ? A.ls.get(c2key) : d.h[lv] || '', sents = L.sentences(text);
      vocBox.appendChild(h('details', { class: 'vocdet' }, h('summary', null, 'Tous les mots de cette hauteur, avec leurs constructions'), A.vocabSection([text], { back: 'dossier-' + d.id, title: cutTitle(d.t), ctx: d.t })));
      A.add(textBox, A.para(text, { lv: lv, src: 'Dossier « ' + d.t + ' », ' + lv }),
        lv === 'C2' ? h('p', { class: 'auto' }, 'Version C2 écrite par le tuteur à partir du texte C1 : la langue change, les faits restent ceux du dossier.') : null,
        h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(sents.slice(0, 10)), 'sm'), A.btn('Dire phrase par phrase', 'mic', () => A.startDrill(sents.map((fr) => ({ fr: fr })), cutTitle(d.t) + ' · ' + lv, { back: 'dossier-' + d.id }), 'sm pri'),
          k < HEIGHTS.length - 1 ? A.btn('Monter à ' + HEIGHTS[k + 1], 'right', () => { lv = HEIGHTS[k + 1]; drawText(); }, 'sm ghost') : null),
        lv === 'C2' ? h('div', { class: 'note' }, h('b', null, 'Ce que C2 ajoute : '), 'nuance, concessions fines, une période construite, des tours du registre soutenu. Comparez phrase à phrase avec la version C1.') : k > 0 && d.adds[lv] ? h('div', { class: 'note' }, h('b', null, 'Ce que ' + lv + ' ajoute : '), d.adds[lv]) : h('p', { class: 'small muted' }, 'Touchez un mot : temps, conjugaison, sens. Puis montez d’un niveau et regardez ce qui change.'));
    }
    const idea = h('textarea', { placeholder: 'Ce que ce dossier vous fait penser, un lien avec autre chose…', style: { minHeight: '80px', fontFamily: 'var(--f-ui)', fontSize: '1rem' } });
    A.add(root, h('div', { class: 'stack stack-lg', 'data-w': w.id },
      h('header', { class: 'stack' }, h('div', { class: 'row' }, h('span', { class: 'wdot', 'data-w': w.id }), h('a', { href: '#monde-' + w.id, lang: 'fr' }, w.fr), d.gen ? h('span', { class: 'auto' }, 'Dossier écrit par le tuteur : vérifiez les faits qui comptent pour vous.') : null),
        h('h1', { class: 'title', lang: 'fr' }, L.typo(d.t)), d.g ? h('p', { class: 'lede' }, d.g) : null),
      h('section', { class: 'hero stack' }, h('span', { class: 'kicker' }, 'La question'), A.sent(d.q, { size: 'lg', bare: true }),
        h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(d.q), 'sm'), A.btn('Y répondre tout de suite', 'mic', () => { A.clear(answer); answer.appendChild(A.speak({ task: d.q, fmt: 'Question du dossier · deux minutes', talk: 120, jury: true, back: 'dossier-' + d.id })); }, 'sm pri')), answer),
      h('section', { class: 'card stack' }, h('div', { class: 'spread' }, h('h2', null, 'La même histoire, à plusieurs hauteurs'), h('div', { class: 'tabs', role: 'tablist' }, tabs)), textBox),
      d.src && d.src.length ? h('section', { class: 'stack' }, h('h2', null, 'Le texte'), d.src.map((x) => h('div', { class: 'card flat stack stack-sm' }, h('span', { class: 'kicker', lang: 'fr' }, L.typo(x.label)), x.text.indexOf(' / ') > 0 ? A.poem(x.text, x.label) : A.para(x.text, { src: x.label }),
        h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(x.text.split(/ \/\/? /).join(' ').slice(0, 1900)), 'sm'), A.btn('Le dire, ligne à ligne', 'mic', () => A.startDrill((x.text.indexOf(' / ') > 0 ? x.text.split(/ \/\/? /) : L.sentences(x.text)).map((fr) => ({ fr: fr })), x.label, { back: 'dossier-' + d.id }), 'sm ghost'))))) : null,
      h('section', { class: 'stack' }, h('h2', null, 'À vous de parler'), h('div', { class: 'grid cols-2' }, d.speak.map((t) => taskCard(t, 'dossier-' + d.id)))),
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'Les mots du dossier'), d.vocab.length ? vocabGrid(d.vocab, d.t) : null, vocBox),
      d.r.length ? h('section', { class: 'stack stack-sm' }, h('h2', null, 'La grammaire qui sert ici'), h('div', { class: 'pagelist' }, d.r.map((n) => { const p = D.AIDE[n - 1]; return h('a', { class: 'pagelink', 'data-b': p.b, href: '#aide-' + p.n }, h('span', { class: 'num' }, p.n), h('span', { lang: 'fr' }, L.typo(p.t))); }))) : null,
      d.links.length ? h('section', { class: 'stack stack-sm' }, h('h2', null, 'Pour aller plus loin'), h('ul', null, d.links.map((l) => h('li', null, A.ext(l.label, l.url)))), h('p', { class: 'small muted' }, 'Les liens ouvrent d’autres sites, dans un nouvel onglet.')) : null,
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'Une idée à garder'), idea, h('div', null, A.btn('Enregistrer l’idée', 'bulb', () => { if (!idea.value.trim()) return; A.ideas.add({ text: idea.value.trim(), fr: d.q, ref: 'dossier-' + d.id }); idea.value = ''; A.toast('Idée enregistrée dans le carnet'); }, 'sm')))));
    drawText();
  }, 'mondes');
  function cutTitle(t) { return t.length > 38 ? t.slice(0, 36) + '…' : t; }

  /* ---------- sciences ---------- */
  A.route('sciences', (root, arg) => {
    A.crumbs(['Mondes', 'mondes'], ['Sciences', 'monde-sciences'], 'Sciences à voix haute');
    let field = D.FIELDS.find((f) => f.id === arg) || D.FIELDS[0];
    const fbox = h('div', { class: 'stack' });
    const chips = D.FIELDS.map((f) => h('button', { type: 'button', class: 'chip', onclick: () => { field = f; drawField(); } }, f.fr));
    function drawField() {
      chips.forEach((c, i) => c.classList.toggle('on', D.FIELDS[i] === field));
      A.clear(fbox);
      const slot = h('div');
      A.add(fbox, h('div', { class: 'row' }, h('h3', { lang: 'fr', style: { fontSize: '1.3rem' } }, field.fr), h('span', { class: 'muted' }, field.en)),
        A.vocabGrid(field.terms, field.fr),
        h('div', { class: 'card flat', style: { padding: '4px 16px' } }, field.say.map((x) => A.sent(x, { src: field.fr }))),
        h('div', { class: 'row' }, A.btn('Dire ces phrases', 'mic', () => A.startDrill(field.say.map((fr) => ({ fr: fr })), field.fr, { back: 'sciences-' + field.id }), 'sm pri'),
          A.btn('Vulgariser en une minute', 'user', () => { A.clear(slot); slot.appendChild(A.speak({ task: 'Expliquez en une minute, à un ami qui n’est pas du domaine, une idée de ce champ : ' + field.fr.toLowerCase() + '. Pas de formule, une image.', fmt: 'Vulgariser · 1 minute', talk: 60, back: 'sciences-' + field.id })); }, 'sm'),
          A.btn('Lire comme au séminaire', 'book', () => { A.clear(slot); slot.appendChild(A.speak({ task: 'Présentez un résultat ou une définition de ce domaine comme au début d’un exposé : « Soit… », « On considère… », « On en déduit que… ». Domaine : ' + field.fr.toLowerCase() + '.', fmt: 'Séminaire · 2 minutes', talk: 120, back: 'sciences-' + field.id })); }, 'sm ghost')), slot);
    }
    A.add(root, h('div', { class: 'stack stack-lg', 'data-w': 'sciences' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Sciences à voix haute'), h('p', { class: 'lede' }, 'Trois gestes : dire une formule, lire un énoncé, expliquer simplement. Les mots sont ceux des cours et des séminaires français.')),
      h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h2', null, 'Dire les maths'), A.btn('S’entraîner : voir le symbole, dire la phrase', 'mic', () => A.startDrill(A.shuffle(D.DIRE_MATHS).slice(0, 12).map((m) => ({ fr: m[1], cue: m[0] })), 'Dire les maths', { back: 'sciences', en: false }), 'sm pri')),
        h('div', { class: 'maths' }, D.DIRE_MATHS.map((m) => h('button', { type: 'button', onclick: () => A.voice.say(m[1]) }, h('span', { class: 'sym' }, m[0]), h('span', { class: 'say', lang: 'fr' }, m[1])))),
        h('p', { class: 'small muted' }, 'En français, la virgule sépare les décimales : 3,14 se dit « trois virgule quatorze ».')),
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'Les phrases de la démonstration'), h('div', { class: 'card flat', style: { padding: '4px 16px' } }, D.PREUVE.map((x) => A.sent(x[0], { en: x[1], src: 'Phrases de la démonstration' })))),
      h('section', { class: 'card stack' }, h('h2', null, 'Onze domaines'), h('div', { class: 'row' }, chips), fbox),
      h('section', { class: 'grid cols-3' }, D.DOSSIERS.filter((d) => d.w === 'sciences').map((d) => h('a', { class: 'card', href: '#dossier-' + d.id }, h('span', { class: 'kicker' }, 'Dossier'), h('h3', { lang: 'fr' }, L.typo(d.t)))))));
    drawField();
  }, 'mondes');
})();
