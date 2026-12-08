/* À voix haute — Salle d’examen: formats, simulators, official links */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const log = () => (A.store.get('exam').log || []);
  function record(exam, part, title, r, text) {
    const b = A.store.get('exam'); b.log = b.log || [];
    b.log.push({ t: Date.now(), exam: exam, part: part, title: String(title).slice(0, 80), words: L.countWords(text), level: r.level || '', pts: r.grid && r.grid.length ? r.grid.reduce((a, g) => a + g.score, 0) + ' / ' + r.grid.length * 5 : '' });
    if (b.log.length > 80) b.log.shift();
    A.store.save('exam');
  }

  A.route('examen', (root) => {
    A.crumbs('Salle d’examen');
    const lg = log().slice().reverse().slice(0, 8);
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Salle d’examen'), h('p', { class: 'lede' }, 'Cinq examens, leurs épreuves, et de quoi s’entraîner à l’oral et à l’écrit dans leur format. Les sujets d’ici sont écrits pour ce site ; les sujets officiels sont à un lien.')),
      h('div', { class: 'grid cols-2' }, D.EXAMS.map((e) => h('a', { class: 'pcard', href: '#exam-' + e.id, style: { textDecoration: 'none', color: 'inherit' } }, h('h2', { class: 'display', style: { fontSize: '2.2rem' } }, e.name), h('p', { class: 'small muted' }, e.sub),
        h('ul', { class: 'small' }, e.parts.map((p) => h('li', null, p[0] + ' : ' + p[1]))), h('span', { class: 'btn sm', style: { marginTop: 'auto', alignSelf: 'flex-start' } }, 'Entrer')))),
      h('section', { class: 'card stack' }, h('h2', null, 'Le rythme'),
        h('p', null, 'Ordres de grandeur d’heures d’apprentissage cumulées pour atteindre chaque niveau : ', D.PACE.map((p, i) => [i ? ', ' : '', h('b', null, p[0]), ' ' + p[1]]), '. Ce sont des moyennes de cours ; parler chaque jour raccourcit la route.'),
        h('p', { class: 'small muted' }, 'Le DELF et le DALF sont des diplômes indépendants et valables à vie : on peut passer le B2 puis le C1, ou le C1 directement. Au Canada, les sessions tout public ont lieu en général en novembre, en mars et en juin, selon les centres. Le résultat du TCF est valable deux ans.'),
        h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#aide-44' }, 'La boîte à outils de l’oral'), h('a', { class: 'btn sm', href: '#aide-45' }, 'Exposé, débat, jeu de rôle'), h('a', { class: 'btn sm', href: '#aide-46' }, 'Lettre, essai, synthèse'))),
      lg.length ? h('section', { class: 'stack stack-sm' }, h('h2', null, 'Mes dernières simulations'), h('table', { class: 'exam' }, h('thead', null, h('tr', null, ['Date', 'Épreuve', 'Sujet', 'Mots', 'Estimation'].map((x) => h('th', null, x)))), h('tbody', null, lg.map((x) => h('tr', null, h('td', null, new Date(x.t).toLocaleDateString('fr-FR')), h('td', null, x.exam + ' · ' + x.part), h('td', { lang: 'fr' }, x.title), h('td', null, x.words), h('td', null, [x.pts, x.level].filter(Boolean).join(' · '))))))) : null));
  }, 'examen');

  A.route('exam', (root, arg) => {
    const E = D.EXAMS.find((e) => e.id === arg); if (!E) { A.go('examen'); return; }
    const S = D.SUJETS[E.id];
    A.crumbs(['Salle d’examen', 'examen'], E.name);
    const stage = h('div', { class: 'stack' });
    let short = true;
    const docText = (s) => (s.docs ? s.docs.map((d, i) => 'Document ' + (i + 1) + ' : ' + d).join('\n') : s.doc);
    function oralTask(s) {
      if (E.id === 'delf-b2') return 'À partir de ce document, dégagez le thème, donnez votre point de vue et défendez-le de façon construite. Le jury débattra ensuite avec vous.';
      if (E.id === 'dalf-c2') return 'Faites le compte rendu du document que vous avez écouté, puis développez votre point de vue sur la question : « ' + s.q + ' » Le jury débattra ensuite avec vous.';
      if (E.id === 'dalf-c1') return 'À partir de ces documents, présentez un exposé construit sur le thème « ' + s.t + ' », puis répondez aux questions du jury.';
      if (E.id === 'tef') return s.sec === 'A' ? 'Vous avez lu cette annonce. Vous téléphonez pour obtenir des informations : posez une dizaine de questions précises, avec « vous ».' : s.doc;
      return s.doc;
    }
    function playOral(s) {
      A.clear(stage);
      const prep = E.oral.prep ? (short ? Math.min(E.oral.prep, 300) : E.oral.prep) : 0;
      const talk = E.id === 'tef' ? (s.sec === 'A' ? 300 : 600) : E.id === 'tcf' ? (s.sec === '1' ? 120 : s.sec === '2' ? 210 : 270) : E.oral.talk;
      const docs = s.audio ? null : s.docs || (E.id === 'tef' && s.sec === 'B' || E.id === 'tcf' ? null : [s.doc]);
      let listen = null;
      if (s.audio) {
        const script = h('div', { hidden: true }, A.para(s.audio, { src: E.name })), parts = L.sentences(s.audio);
        const play = (n) => A.btn(n + ' écoute', 'play', async () => { for (let i = 0; i < parts.length; i += 6) { const ok = await A.voice.say(parts.slice(i, i + 6)); if (!ok) break; } }, n === 'Première' ? 'pri' : '');
        listen = h('div', { class: 'card flat stack stack-sm' }, h('span', { class: 'kicker' }, 'Document sonore'), h('p', { class: 'small muted' }, 'À l’examen, le document est un enregistrement que l’on écoute deux fois. Ici, un texte court est lu par la voix du site : écoutez-le deux fois en prenant des notes, sans lire la transcription.'),
          h('div', { class: 'row' }, play('Première'), play('Deuxième'), A.btn('Arrêter', 'stop', () => A.voice.stop(), 'sm ghost'), A.btn('Voir la transcription', 'eye', () => { script.hidden = !script.hidden; }, 'sm ghost')), script,
          h('p', { class: 'fr', lang: 'fr' }, h('b', { style: { fontFamily: 'var(--f-ui)', fontSize: '.9rem' } }, 'Question du développement : '), L.typo(s.q)));
      }
      A.add(stage, h('h3', { lang: 'fr' }, L.typo(s.t)), s.gen ? h('p', { class: 'auto' }, 'Sujet écrit par le tuteur, dans le format de l’épreuve.') : null,
        listen, docs ? h('div', { class: 'grid cols-2' }, docs.map((d, i) => h('div', { class: 'card flat stack stack-sm' }, h('span', { class: 'kicker' }, docs.length > 1 ? 'Document ' + (i + 1) : E.id === 'tef' ? 'Annonce' : 'Document déclencheur'), A.para(d, { src: E.name })))) : null,
        A.speak({ task: oralTask(s), fmt: E.oral.fmt, context: s.audio ? 'Document écouté : ' + s.audio : docs ? docText(s) : '', criteria: E.oral.criteria, prep: prep, prepNote: prep ? (prep < E.oral.prep ? 'Préparation courte : ' + Math.round(prep / 60) + ' min ici, ' + Math.round(E.oral.prep / 60) + ' min à l’examen.' : 'Préparation : ' + Math.round(prep / 60) + ' min, comme à l’examen.') + ' Notez des mots-clés, pas des phrases.' : '', talk: talk, jury: true, sec: s.sec, back: 'exam-' + E.id, onDone: (r, text) => record(E.name, 'oral', s.t, r, text) }));
      stage.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function playEcrit(task, conf, ctx) {
      A.clear(stage);
      A.add(stage, ctx ? h('div', { class: 'grid cols-2' }, ctx.map((d, i) => h('div', { class: 'card flat stack stack-sm' }, h('span', { class: 'kicker' }, 'Document ' + (i + 1)), A.para(d, { src: E.name })))) : null,
        A.speak({ written: true, task: task, fmt: conf.fmt, context: ctx ? ctx.map((d, i) => 'Document ' + (i + 1) + ' : ' + d).join('\n') : '', criteria: conf.criteria, min: conf.min, max: conf.max, time: conf.time, back: 'exam-' + E.id, onDone: (r, text) => record(E.name, 'écrit', task, r, text) }));
      stage.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    const genBox = h('div');
    async function newSubject() {
      if (!A.ai.ok()) { A.clear(genBox); genBox.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
      A.clear(genBox);
      const shape = E.id === 'dalf-c2' ? '{"t": theme in two or three words, "audio": an original spoken-style commentary in French of about 220 words on a debate of ideas, as heard on a cultural radio programme, with nuance and at least one concession, "q": one open question in French for the personal development}' : E.id === 'dalf-c1' ? '{"t": theme in two or three words, "docs": [two short original texts in French, 60 to 80 words each, with opposed angles on the theme]}' : E.id === 'delf-b2' ? '{"t": short title, "doc": one original trigger text in French of 50 to 70 words presenting a debate without taking sides}' : E.id === 'tef' ? '{"t": "Section A · " + two words, "sec": "A", "doc": an original classified advertisement in French of 20 to 30 words that leaves many details unsaid}' : '{"t": "Tâche 3 · " + two words, "sec": "3", "doc": one opinion question in French}';
      const r = await A.ai.run(genBox, 'Le tuteur prépare un sujet…', () => A.ai.json('Write an ORIGINAL practice subject for the speaking test of ' + E.name + ' (' + E.oral.label + '). Topics of general interest: society, education, work, technology, environment, culture, health, languages. Do not copy any existing exam paper. Return ONLY JSON: ' + shape, { tier: 'quick', cache: false }));
      if (!r || !(r.doc || r.docs || r.audio)) return;
      const s = { t: String(r.t || 'Nouveau sujet'), doc: r.doc ? String(r.doc) : undefined, docs: Array.isArray(r.docs) ? r.docs.map(String).slice(0, 3) : undefined, sec: r.sec ? String(r.sec) : undefined, audio: r.audio ? String(r.audio).slice(0, 1900) : undefined, q: r.q ? String(r.q) : undefined, gen: true };
      playOral(s);
    }
    const shortBtn = E.oral.prep > 300 ? h('button', { type: 'button', class: 'chip on', onclick: () => { short = !short; shortBtn.classList.toggle('on', short); shortBtn.textContent = short ? 'Préparation courte : 5 min' : 'Préparation réelle : ' + Math.round(E.oral.prep / 60) + ' min'; } }, 'Préparation courte : 5 min') : null;
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, E.name), h('p', { class: 'lede' }, E.sub + '. ' + E.pass)),
      h('section', { class: 'card', style: { overflowX: 'auto' } }, h('table', { class: 'exam' }, h('thead', null, h('tr', null, ['Épreuve', 'Durée', 'Points ou format', 'Ce qu’on y fait'].map((x) => h('th', null, x)))), h('tbody', null, E.parts.map((p) => h('tr', null, h('td', null, h('b', null, p[0])), h('td', null, p[1]), h('td', null, p[2]), h('td', { class: 'small' }, p[3])))))),
      h('section', { class: 'stack' }, h('div', { class: 'spread' }, h('h2', null, 'À l’oral : ' + E.oral.label.toLowerCase()), shortBtn), h('p', { class: 'muted measure' }, E.oral.how),
        h('div', { class: 'row' }, S.oral.map((s) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => playOral(s) }, L.typo(s.t))), A.btn('Un sujet neuf', 'spark', newSubject, 'sm'))),
      genBox,
      h('section', { class: 'stack' }, h('h2', null, 'À l’écrit : ' + E.ecrit.label.toLowerCase()),
        E.ecrit.note ? h('p', { class: 'small muted' }, E.ecrit.note) : null,
        h('div', { class: 'stack stack-sm' }, S.ecrit.map((t) => h('button', { type: 'button', class: 'card flat', lang: 'fr', style: { textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--f-fr)', fontSize: '1.1rem' }, onclick: () => (typeof t === 'string' ? playEcrit(t, E.ecrit) : playEcrit(t.t, E.ecrit, t.docs)) }, L.typo(typeof t === 'string' ? t : t.t)))),
        E.synth ? h('div', { class: 'stack stack-sm' }, h('h3', null, E.synth.label), h('p', { class: 'small muted' }, 'À l’examen, la synthèse porte sur des textes d’environ mille mots et fait 220 à 240 mots. Ici, deux textes courts et une synthèse de ' + E.synth.min + ' à ' + E.synth.max + ' mots, pour le geste.'),
          h('div', { class: 'row' }, S.oral.map((s) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => playEcrit('Rédigez une synthèse de ces deux documents, avec vos propres mots, sans donner votre avis.', E.synth, s.docs) }, L.typo(s.t))))) : null),
      stage,
      h('section', { class: 'stack stack-sm' }, h('h2', null, 'Les sujets officiels'), h('ul', null, E.links.map((l) => h('li', null, A.ext(l[0], l[1])))), h('p', { class: 'small muted' }, 'Ces liens ouvrent les sites des organismes d’examen. Faites au moins un sujet officiel complet, en temps réel, avant le jour de l’épreuve.'))));
  }, 'examen');
})();
