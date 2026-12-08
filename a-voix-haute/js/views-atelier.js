/* À voix haute — Atelier: spoken games */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const GAMES = [
    { id: 'parole', t: 'Prise de parole', d: 'Vous parlez deux minutes. Le tuteur rend votre message en français naturel, corrige, et vous le redites.', lv: 'A2 à C1', foil: true },
    { id: 'sprint', t: 'Sprint de conjugaison', d: 'Une personne, un verbe, un temps : soixante secondes pour en dire le plus possible.', lv: 'A2 à C1' },
    { id: 'pivoter', t: 'Pivoter', d: 'Une phrase, et on la retourne : au passé, au négatif, avec des pronoms, au subjonctif, au passif.', lv: 'A2 à C1' },
    { id: 'agrandir', t: 'Agrandir', d: 'Un noyau de deux mots qui grandit, ajout après ajout, jusqu’à la phrase de C1.', lv: 'B1 à C1' },
    { id: 'deplier', t: 'Déplier', d: 'Une phrase longue, pliée sur son noyau. Vous la dépliez couche par couche, puis vous la dites.', lv: 'B2 à C1' },
    { id: 'paires', t: 'Paires de sons', d: 'Tu ou tout ? Vin, vent ou vont ? Écoutez, choisissez, puis dites-les.', lv: 'A1 à B2' },
    { id: 'lecture', t: 'Lecture à voix haute', d: 'N’importe quel texte français, phrase par phrase : écouter, redire, comparer.', lv: 'A2 à C1' }
  ];
  A.route('atelier', (root) => {
    A.crumbs('Atelier');
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Atelier'), h('p', { class: 'lede' }, 'Sept jeux où l’on parle. La grammaire s’y apprend par la bouche : on dit, on compare, on redit.')),
      h('div', { class: 'grid cols-3' }, GAMES.map((g) => h('a', { class: 'pcard' + (g.foil ? ' foil' : ''), href: '#jeu-' + g.id, style: { textDecoration: 'none', color: 'inherit' } },
        h('span', { class: 'small muted' }, g.lv), h('h2', { class: 'display', style: { fontSize: '1.7rem' } }, g.t), h('p', { class: 'small' }, g.d), h('span', { class: 'btn sm', style: { marginTop: 'auto', alignSelf: 'flex-start' } }, 'Jouer')))),
      h('p', { class: 'small muted' }, 'La dictée compare vos mots à la phrase attendue. Elle ne juge pas l’accent : pour cela, écoutez le modèle, redites, et fiez-vous à votre oreille.')));
  }, 'atelier');

  /* ---------- sprint ---------- */
  function sprint(root, st) {
    const prefLv = A.store.get('prefs').level || 'B1';
    let lv = D.SPRINT_SETS[prefLv] ? prefLv : 'B1', only = st.verb || '', onlyT = st.tense && L.TENSES[st.tense] ? st.tense : '';
    const tset = () => (onlyT ? [onlyT] : D.SPRINT_SETS[lv]);
    const stage = h('div', { class: 'drill stack' });
    const lvChips = Object.keys(D.SPRINT_SETS).map((x) => h('button', { type: 'button', class: 'chip' + (x === lv ? ' on' : ''), onclick: () => { lv = x; lvChips.forEach((c, i) => c.classList.toggle('on', Object.keys(D.SPRINT_SETS)[i] === lv)); intro(); } }, x));
    function intro() {
      A.clear(stage);
      A.add(stage, h('p', { class: 'muted' }, only ? 'Verbe : ' : 'Verbes fréquents. ', only ? h('b', { lang: 'fr' }, only) : null, only ? A.btn('Tous les verbes', 'x', () => { only = ''; intro(); }, 'sm ghost') : null),
        h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Temps :'), tset().map((t) => A.tchip(L.TENSES[t].fr, L.TENSES[t].fam, '#aide-' + L.TENSES[t].pg)), onlyT ? A.btn('Tous les temps du niveau', 'x', () => { onlyT = ''; intro(); }, 'sm ghost') : null),
        h('div', null, A.btn('Partir pour soixante secondes', 'clock', run, 'pri')));
    }
    function run() {
      const fem = A.store.get('prefs').fem !== false;
      let left = 60, ok = 0, n = 0, cur = null; const misses = [];
      const face = h('div', { class: 'timer' }, '1:00'), prompt = h('div', { class: 'target', lang: 'fr' }), fb = h('div', { class: 'heard', lang: 'fr' });
      const input = h('input', { type: 'text', lang: 'fr', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Votre réponse', placeholder: 'Écrivez la forme, puis Entrée' });
      let ses = null;
      const mic = A.btn('Dire', 'mic', () => {
        if (ses) { ses.stop(); return; }
        if (!A.voice.canListen()) { input.focus(); A.toast('Dictation is not available here: type your answers.', 'err'); return; }
        ses = A.voice.listen({ onText(t) { input.value = t; }, onDone(t) { ses = null; mic.classList.remove('live'); if (t) check(t); }, onError() { ses = null; mic.classList.remove('live'); } });
        if (ses) mic.classList.add('live');
      });
      function next() {
        for (let k = 0; k < 30; k++) {
          const v = only || A.pick(D.SPRINT_VERBS, Math.floor(Math.random() * 1000)), base = v.replace(/^s['’]|^se /, ''), t = A.pick(tset(), Math.floor(Math.random() * 1000));
          const p = t === 'Y' ? [1, 3, 4][Math.floor(Math.random() * 3)] : Math.floor(Math.random() * 6);
          const row = L.conj.one(base, t, t === 'Y' ? [1, 3, 4].indexOf(p) : p, { pron: base !== v, fem: fem });
          if (!row || !row.v) continue;
          cur = { v: v, t: t, p: p, full: (row.s + row.v).replace(/[()]/g, '').replace(/ \/ elle \/ on| \/ elles/g, '').replace(/\s+/g, ' ').trim(), form: row.v };
          A.clear(prompt);
          A.add(prompt, h('span', null, t === 'Y' ? '(' + ['', 'tu', '', 'nous', 'vous'][p] + ')' : L.PERS[p].split(' / ')[fem && (p === 2 || p === 5) ? 1 : 0]), ' ', h('b', null, v), ' ', A.tchip(L.TENSES[t].fr, L.TENSES[t].fam));
          input.value = ''; input.focus();
          return;
        }
      }
      function check(ans) {
        if (!cur || !String(ans).trim()) return;
        n++;
        const a = L.norm(ans), good = a === L.norm(cur.full) || a === L.norm(cur.form) || L.diff(cur.full, ans).score === 100 || L.norm(cur.full).replace(/^(que |qu')/, '') === a;
        if (good) { ok++; fb.textContent = '✓ ' + L.typo(cur.full); fb.style.color = 'var(--good)'; } else { fb.textContent = '→ ' + L.typo(cur.full); fb.style.color = 'var(--warn)'; misses.push(cur); }
        next();
      }
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(input.value); });
      const id = setInterval(() => { left--; face.textContent = A.fmtTime(Math.max(0, left)); face.classList.toggle('low', left <= 10); if (left <= 0) end(); }, 1000);
      A.onLeave(() => { clearInterval(id); if (ses) ses.stop(); });
      function end() {
        clearInterval(id); if (ses) ses.stop();
        A.clear(stage); A.progress.step('jeu');
        A.add(stage, h('div', { class: 'row' }, h('span', { class: 'score' }, ok + ' sur ' + n), h('span', { class: 'muted' }, n ? 'formes justes en une minute' : 'Aucune réponse : relancez quand vous voulez.')),
          misses.length ? h('div', { class: 'stack stack-sm' }, h('h3', null, 'À revoir'), misses.slice(0, 12).map((m) => h('div', { class: 'row' }, A.tchip(L.TENSES[m.t].fr, L.TENSES[m.t].fam), h('b', { class: 'fr', lang: 'fr', style: { cursor: 'pointer' }, onclick: () => A.voice.say(m.full) }, L.typo(m.full)), h('a', { class: 'small', href: '#conjugueur-' + A.verbSlug(m.v) }, m.v))),
            h('div', null, A.btn('Garder ces formes', 'keep', () => { let k = 0; misses.forEach((m) => { if (A.deck.add({ id: 'v' + L.sid(m.full + m.t), k: 'verbe', fr: m.full, en: m.v + ' · ' + L.TENSES[m.t].fr, cue: m.v + ', ' + L.TENSES[m.t].fr })) k++; }); A.toast(k + ' formes dans le carnet'); }, 'sm'))) : n ? h('p', { class: 'muted' }, 'Sans faute. Montez d’un niveau.') : null,
          h('div', { class: 'row' }, A.btn('Rejouer', 'redo', run, 'pri'), A.btn('Changer les réglages', 'gear', intro, 'ghost')));
      }
      A.clear(stage);
      A.add(stage, h('div', { class: 'spread' }, face, A.btn('Arrêter', 'stop', end, 'sm ghost')), prompt, h('div', { class: 'row' }, h('div', { style: { flex: '1 1 240px' } }, input), mic), fb);
      next();
    }
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, 'Sprint de conjugaison'), h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Niveau'), lvChips), stage));
    intro();
  }

  /* ---------- pivoter and agrandir ---------- */
  function pivoter(root) {
    const items = D.PIVOTS;
    const play = (it) => A.startDrill(it.ops.map((o) => ({ fr: o[1], cue: o[0], en: it.base })), 'Pivoter', { mode: 'recall', back: 'jeu-pivoter' });
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Pivoter'), h('p', { class: 'lede' }, 'Vous voyez une phrase et une consigne. Dites la nouvelle phrase, puis comparez avec le modèle.'),
      h('div', null, A.btn('Mélange de dix', 'redo', () => { const all = []; items.forEach((it) => it.ops.forEach((o) => all.push({ fr: o[1], cue: o[0], en: it.base }))); A.startDrill(A.shuffle(all).slice(0, 10), 'Pivoter, mélange', { mode: 'recall', back: 'jeu-pivoter' }); }, 'pri')),
      h('div', { class: 'grid cols-2' }, items.map((it) => h('div', { class: 'card flat stack stack-sm' }, h('div', { class: 'row' }, h('span', { class: 'lv', 'data-lv': it.lv }, it.lv), h('span', { class: 'small muted' }, it.ops.length + ' tours')),
        h('p', { class: 'fr', lang: 'fr' }, L.typo(it.base)), h('div', { class: 'row' }, it.ops.slice(0, 3).map((o) => h('span', { class: 'tag', style: { cursor: 'default' }, lang: 'fr' }, L.typo(o[0])))), h('div', null, A.btn('Jouer', 'mic', () => play(it), 'sm')))))));
  }
  function agrandir(root) {
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Agrandir'), h('p', { class: 'lede' }, 'On part de deux mots. À chaque étape, un ajout : dites la phrase agrandie avant de voir le modèle.'),
      h('div', { class: 'grid cols-2' }, D.LADDERS.map((ld) => h('div', { class: 'card flat stack stack-sm' }, h('h2', { class: 'fr', lang: 'fr' }, ld.t), h('p', { class: 'small muted', lang: 'fr' }, L.typo(ld.steps[ld.steps.length - 1][1])),
        h('div', null, A.btn('Faire grandir', 'mic', () => A.startDrill(ld.steps.map((s, i) => ({ fr: s[1], cue: s[0], en: i ? ld.steps[i - 1][1] : ld.t })), 'Agrandir : ' + ld.t, { mode: 'recall', back: 'jeu-agrandir' }), 'sm pri')))))));
  }

  /* ---------- déplier ---------- */
  function deplier(root) {
    let k = 0, depth = 0;
    const stage = h('div', { class: 'drill stack' });
    const picks = D.UNFOLD.map((u, i) => h('button', { type: 'button', class: 'chip', onclick: () => { k = i; depth = 0; draw(); } }, u.lv + ' · ' + (i + 1)));
    function draw() {
      picks.forEach((c, i) => c.classList.toggle('on', i === k));
      const u = D.UNFOLD[k], max = Math.max.apply(null, u.parts.map((p) => p[1]));
      const full = u.parts.map((p) => p[0]).join(' ');
      const shown = u.parts.filter((p) => p[1] <= depth).map((p) => p[0]).join(' ').replace(/,\s*$/, '.').replace(/,(\s*[.])/, '$1');
      A.clear(stage);
      A.add(stage, h('div', { class: 'spread' }, h('span', { class: 'small muted' }, depth === 0 ? 'Le noyau : ce qui reste quand on enlève tout le reste.' : depth >= max ? 'La phrase entière.' : 'Profondeur ' + depth + ' sur ' + max), h('span', { class: 'lv', 'data-lv': u.lv }, u.lv)),
        h('p', { class: 'target unfold', lang: 'fr' }, u.parts.map((p) => [h('span', { class: 'd' + p[1] + (p[1] > depth ? ' off' : '') }, L.typo(p[0])), ' '])),
        h('div', { class: 'row' }, A.btn('Replier', 'left', () => { depth = Math.max(0, depth - 1); draw(); }, 'sm ghost'), A.btn(depth >= max ? 'Dépliée' : 'Déplier une couche', 'right', () => { depth = Math.min(max, depth + 1); draw(); }, 'sm pri'),
          A.btn('Écouter cette version', 'play', () => A.voice.say(shown), 'sm'), A.btn('Écouter lentement', 'slow', () => A.voice.say(shown, { rate: 0.75 }), 'sm ghost')),
        A.sayBox(shown, { label: depth >= max ? 'Dire la phrase entière' : 'Dire cette version' }),
        depth >= max ? h('div', { class: 'stack stack-sm' }, h('h3', null, 'Sa partition'), A.partition(full), h('div', null, A.btn('Voir la phrase mot à mot', 'more', () => A.inspect(A.S(full, { lv: u.lv }), -1), 'sm ghost'))) : null);
    }
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, 'Déplier'), h('p', { class: 'lede' }, 'Une phrase longue n’est pas difficile : elle est pliée. Trouvez le noyau, puis rouvrez les couches une à une, à voix haute.'), h('div', { class: 'row' }, picks), stage,
      h('p', { class: 'small muted' }, 'La méthode est expliquée aux pages ', h('a', { href: '#aide-34' }, '34'), ' et ', h('a', { href: '#aide-35' }, '35'), ' de l’aide-mémoire.')));
    draw();
  }

  /* ---------- paires ---------- */
  function paires(root) {
    let ok = 0, n = 0, cur = null, target = 0;
    const stage = h('div', { class: 'drill stack' });
    function round() {
      cur = A.pick(D.PAIRS, Math.floor(Math.random() * 1000)); target = Math.random() < 0.5 ? 0 : 1;
      A.clear(stage);
      const fb = h('div', { class: 'heard' });
      const choose = (i) => { n++; if (i === target) { ok++; fb.textContent = '✓ C’était bien « ' + cur[target] + ' ».'; fb.style.color = 'var(--good)'; } else { fb.textContent = 'C’était « ' + cur[target] + ' ». Réécoutez les deux.'; fb.style.color = 'var(--warn)'; } score.textContent = ok + ' sur ' + n; };
      const score = h('span', { class: 'score' }, ok + ' sur ' + n);
      A.add(stage, h('div', { class: 'spread' }, h('span', { class: 'chip still' }, cur[2]), score),
        h('div', { class: 'row' }, A.btn('Écouter le mot mystère', 'play', () => A.voice.say(cur[target]), 'pri'), A.btn('Encore, lentement', 'slow', () => A.voice.say(cur[target], { rate: 0.75 }), 'ghost')),
        h('div', { class: 'row' }, [0, 1].map((i) => h('button', { type: 'button', class: 'btn', lang: 'fr', style: { fontFamily: 'var(--f-fr)', fontSize: '1.5rem', padding: '14px 26px' }, onclick: () => choose(i) }, cur[i]))),
        fb,
        h('div', { class: 'row' }, A.btn('Écouter les deux', 'wave', () => A.voice.say([{ text: cur[0] }, { text: cur[1] }], { rate: 0.8 }), 'sm'), A.btn('Paire suivante', 'right', round, 'sm dark')),
        h('div', { class: 'stack stack-sm' }, h('h3', null, 'À vous : dites « ' + cur[0] + ' », puis « ' + cur[1] + ' »'), A.sayBox(cur[0] + ' ' + cur[1], { label: 'Dire les deux' }), h('p', { class: 'auto' }, 'Si la dictée écrit l’autre mot de la paire, c’est le son à travailler.')));
    }
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, 'Paires de sons'), h('p', { class: 'lede' }, 'Deux mots qu’un seul son sépare. D’abord l’oreille, ensuite la bouche.'), stage, h('p', { class: 'small muted' }, 'Pour comprendre ces sons : le dossier ', h('a', { href: '#dossier-sons' }, 'Les sons du français à côté de vos langues'), '.')));
    round();
  }

  /* ---------- lecture ---------- */
  function lecture(root) {
    const ta = h('textarea', { lang: 'fr', placeholder: 'Collez ici un texte en français : un article, un courriel, un paragraphe de votre domaine.', 'aria-label': 'Texte à lire' });
    const presets = D.DOSSIERS.filter((d) => ['hugo-aube', 'fontaine', 'galois', 'montaigne', 'yoga', 'journee'].indexOf(d.id) >= 0);
    const go = () => { const list = L.sentences(ta.value.replace(/\s*\/\/?\s*/g, '. ')).filter((x) => L.countWords(x) >= 2).slice(0, 40); if (!list.length) { A.toast('Collez ou choisissez d’abord un texte.'); return; } A.startDrill(list.map((fr) => ({ fr: fr })), 'Lecture à voix haute', { back: 'jeu-lecture' }); };
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, 'Lecture à voix haute'), h('p', { class: 'lede' }, 'Le texte est découpé en phrases. Pour chacune : écouter, redire, comparer. Quarante phrases au plus.'),
      ta, h('div', { class: 'row' }, A.btn('Commencer', 'mic', go, 'pri')),
      h('div', { class: 'stack stack-sm' }, h('h3', null, 'Ou un texte du site'), h('div', { class: 'row' }, presets.map((d) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => { ta.value = d.src && d.src.length && d.src[0].text.indexOf(' / ') > 0 ? d.src[0].text.replace(/ \/\/ /g, ' / ') : d.h.B2; ta.focus(); } }, L.typo(d.t)))))));
  }

  /* ---------- prise de parole ---------- */
  function parole(root, st) {
    const slot = h('div');
    const PROMPTS = ['Racontez votre journée d’hier, du réveil au coucher.', 'Présentez votre travail ou vos études en une minute, sans jargon.', 'Décrivez un lieu que vous aimez : ce qu’on y voit, ce qu’on y entend, ce que vous y faites.', 'Racontez un souvenir d’enfance, à l’imparfait et au passé composé.', 'Qu’est-ce que vous feriez si vous aviez une année entière de liberté ?', 'Expliquez à un ami pourquoi il devrait apprendre une nouvelle langue.', 'Parlez d’un livre, d’un film ou d’un spectacle qui vous a marquée.', 'Qu’est-ce qui a changé dans votre vie depuis cinq ans ?'];
    const day = A.dayIndex();
    const ideas = [A.pick(D.QUESTIONS, day)[0], A.pick(D.QUESTIONS, day + 11)[0], A.pick(PROMPTS, day), A.pick(PROMPTS, day + 3), A.pick(D.DOSSIERS, day + 2).q, A.pick(D.DOSSIERS, day + 9).speak[0].task];
    const own = h('input', { type: 'text', lang: 'fr', placeholder: 'Ou votre propre sujet', 'aria-label': 'Votre sujet' });
    const start = (task) => { const qk = D.QUESTIONS.findIndex((q) => q[0] === task); A.clear(slot); slot.appendChild(A.speak({ task: task, fmt: 'Prise de parole · deux minutes', talk: 120, jury: true, back: 'jeu-parole', model: qk >= 0 ? D.REPONSES[qk] : null })); slot.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, 'Prise de parole'),
      h('p', { class: 'lede' }, 'Parlez sans vous arrêter, même avec des fautes, même avec un mot d’anglais. Ensuite : la version naturelle, les corrections, et vous redites.'),
      h('div', { class: 'stack stack-sm' }, ideas.map((t) => h('button', { type: 'button', class: 'card flat', lang: 'fr', style: { textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--f-fr)', fontSize: '1.15rem' }, onclick: () => start(t) }, L.typo(t)))),
      h('div', { class: 'row' }, h('div', { style: { flex: '1 1 260px' } }, own), A.btn('Parler de ce sujet', 'mic', () => { if (own.value.trim()) start(own.value.trim()); })), slot));
    if (st.task) start(st.task);
  }

  A.route('jeu', (root, arg, st) => {
    const g = GAMES.find((x) => x.id === arg);
    if (!g) { A.go('atelier'); return; }
    A.crumbs(['Atelier', 'atelier'], g.t);
    if (arg !== 'sprint' && arg !== 'parole') A.progress.step('jeu');
    ({ sprint: sprint, pivoter: pivoter, agrandir: agrandir, deplier: deplier, paires: paires, lecture: lecture, parole: parole })[arg](root, st);
  }, 'atelier');
})();
