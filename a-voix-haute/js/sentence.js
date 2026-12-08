/* À voix haute — clickable sentences, the inspector, saying aloud, drills, the speaking panel */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;
  const PERS = ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'];
  const slug = (v) => L.deaccent(v.replace(/^s['’]|^se /, '')).replace(/[^a-z]/gi, '').toLowerCase();
  A.verbSlug = slug;
  const X = A.lex;
  /* The short gloss shown when the pointer rests on a word. */
  A.wordTip = function (inf) {
    let t = '';
    if (inf.lex) t = X.label(inf.lex.e) + ' : ' + inf.lex.e.en;
    else if (inf.fw) t = inf.fw[1];
    if (inf.ex) t += (t ? '  ·  ' : '') + '« ' + inf.ex.e.h + ' » : ' + inf.ex.e.en;
    return t;
  };
  const GENDER = { m: 'masculin', f: 'féminin', mp: 'masculin pluriel', fp: 'féminin pluriel' };
  /* One lexicon entry, laid out: headword with its article, nature, meaning, forms, how to use it. */
  A.lexBlock = function (e, o) {
    o = o || {};
    const use = X.usage(e), forms = e.p === 'v' || e.p === 'loc' ? '' : X.formLine(e);
    return h('div', { class: 'lexb' },
      h('div', { class: 'row' }, h('b', { class: 'fr lexh', lang: 'fr', title: 'Écouter', onclick: () => A.voice.say(e.h, { entry: e, head: true }) }, L.typo(X.label(e))),
        e.p ? h('span', { class: 'tag still' }, (X.POS[e.p] || e.p) + (o.tag && GENDER[o.tag] && e.p === 'adj' ? ', ici au ' + GENDER[o.tag] : '')) : null,
        e.p === 'v' && !e.synth && L.conj.verbs.has(e.base) ? h('a', { class: 'small', href: '#conjugueur-' + slug(e.h) }, 'conjuguer') : null),
      h('p', { class: 'lexen' }, e.en),
      forms ? h('p', { class: 'small muted', lang: 'fr' }, forms) : null,
      use.length ? h('div', { class: 'usage' }, h('span', { class: 'small muted' }, 'Comment l’employer'), h('ul', { lang: 'fr' }, use.map((u) => h('li', null, L.typo(u))))) : null);
  };
  A.keepWord = function (e, ctx) {
    const ok = A.deck.add({ id: 'm' + L.sid(X.label(e)), k: 'mot', fr: X.label(e), en: e.en, ctx: ctx || '', u: e.u || '' });
    A.toast(ok ? 'Mot gardé : il reviendra dans « Rallumer »' : 'Ce mot est déjà dans le carnet');
    return ok;
  };

  /* A sentence object: the corpus copy if this sentence is known, else a fresh one. */
  A.S = function (fr, o) {
    o = o || {};
    const c = A.sentenceById(L.sid(fr));
    if (c) return o.en && !c.en ? Object.assign({}, c, { en: o.en }) : c;
    return { id: L.sid(fr), fr: fr, en: o.en || '', tags: o.tags || [], lv: o.lv || '', pg: o.pg || 0, src: o.src || '', feats: o.tags ? A.features(o.tags, fr) : [] };
  };

  function paint(sp, s, i) { [1, 2, 3, 4].forEach((c) => sp.classList.remove('hl' + c)); const m = A.marks.get(s.id); if (m && m.w && m.w[i]) sp.classList.add('hl' + m.w[i]); }
  /* Render the words of a sentence into el. onWord(i, span) runs unless the highlighter is on. */
  function words(s, el, onWord, sel, plain) {
    const text = L.typo(s.fr), an = A.analyze(text), mark = A.marks.get(s.id);
    const tint = !plain && A.store.get('prefs').tint !== false, nouns = plain ? 'non' : A.store.get('prefs').nouns || 'genre';
    let pos = 0;
    an.toks.forEach((t, i) => {
      if (t.a > pos) el.appendChild(document.createTextNode(text.slice(pos, t.a)));
      const inf = an.info[i], sp = h('span', { class: 'w' }, text.slice(t.a, t.b));
      if (tint && inf.verb) { sp.classList.add('vb'); sp.dataset.fam = inf.verb.fam; }
      else if (tint && inf.mk) { sp.classList.add('mk'); sp.dataset.fam = (L.TENSES[inf.mk.t] || {}).fam || 'nf'; }
      const lx = inf.lex;
      if (nouns !== 'non' && lx && !inf.verb && X.isNoun(lx.e)) { sp.classList.add('nn'); sp.dataset.g = nouns === 'uni' || lx.tag.indexOf('mf') === 0 ? 'x' : lx.tag[0] || 'x'; }
      const tip = A.wordTip(inf); if (tip) sp.title = tip;
      if (inf.ex) {
        sp.dataset.x = inf.ex.idx[0];
        sp.addEventListener('mouseenter', () => A.$$('[data-x="' + inf.ex.idx[0] + '"]', el).forEach((x) => x.classList.add('xon')));
        sp.addEventListener('mouseleave', () => A.$$('.xon', el).forEach((x) => x.classList.remove('xon')));
      }
      if (mark && mark.w && mark.w[i]) sp.classList.add('hl' + mark.w[i]);
      if (i === sel) sp.classList.add('sel');
      sp.addEventListener('click', (e) => {
        e.stopPropagation();
        if (A.hl.on) { A.marks.word(s, i, A.hl.color); paint(sp, s, i); return; }
        onWord(i, sp);
      });
      el.appendChild(sp); pos = t.b;
    });
    if (pos < text.length) el.appendChild(document.createTextNode(text.slice(pos)));
    if (mark && mark.c) el.classList.add('hl' + mark.c);
    return an;
  }
  A.words = words;

  function keepButton(s, cls) {
    const b = A.ibtn('Garder dans le carnet', 'keep', () => {
      if (A.deck.has(s.id)) { A.deck.remove(s.id); b.classList.remove('on'); A.toast('Retirée du carnet'); }
      else { A.deck.keepSentence(s); b.classList.add('on'); A.toast('Gardée : elle reviendra dans « Rallumer »'); }
    }, (cls || 'sm') + (A.deck.has(s.id) ? ' on' : ''));
    return b;
  }

  /* One sentence as a row: play, clickable words, translation, tags, keep, inspector. */
  A.sent = function (fr, opt) {
    opt = opt || {};
    const s = A.S(fr, opt);
    const frEl = h('div', { class: 'sent-fr', lang: 'fr' });
    words(s, frEl, (i) => A.inspect(s, i));
    const main = h('div', { class: 'sent-main' }, frEl,
      opt.en !== false && s.en ? h('div', { class: 'sent-en' }, s.en) : null,
      opt.tags && s.tags.length ? h('div', { class: 'sent-tags' }, s.tags.map((t) => h('a', { class: 'tag', href: '#phrases', onclick: (e) => { e.preventDefault(); A.go('phrases', { q: t }); } }, t))) : null);
    if (opt.bare) return h('div', { class: 'sent bare ' + (opt.size || '') }, main);
    return h('div', { class: 'sent ' + (opt.size || '') },
      A.ibtn('Écouter', 'play', () => A.voice.say(s.fr), 'sm'), main,
      h('div', { class: 'sent-tools' }, s.lv ? h('span', { class: 'lv', 'data-lv': s.lv }, s.lv) : null, keepButton(s), A.ibtn('Tout voir sur cette phrase', 'more', () => A.inspect(s, -1), 'sm')));
  };
  /* Running text: every sentence clickable, word by word. */
  A.para = function (text, opt) {
    opt = opt || {};
    const box = h('p', { class: 'fr ' + (opt.cls || ''), lang: 'fr' });
    L.sentences(text).forEach((fr, k) => {
      const s = A.S(fr, { lv: opt.lv, src: opt.src });
      const sp = h('span', { class: 'sent-fr' });
      words(s, sp, (i) => A.inspect(s, i));
      if (k) box.appendChild(document.createTextNode(' '));
      box.appendChild(sp);
    });
    return box;
  };
  A.poem = function (text, src) {
    const box = h('div', { class: 'poem', lang: 'fr' });
    text.split(' // ').forEach((stz, k) => {
      const st = h('div', { class: k ? 'stz' : '' });
      stz.split(' / ').forEach((line) => { const s = A.S(line, { src: src }); const sp = h('span', { class: 'vline sent-fr' }); words(s, sp, (i) => A.inspect(s, i)); st.appendChild(sp); });
      box.appendChild(st);
    });
    return box;
  };
  A.tchip = (label, fam, href) => h(href ? 'a' : 'span', { class: 'tchip', 'data-fam': fam || 'nf', href: href || null }, label);

  /* ---------- partition: breath groups, liaisons, silent letters ---------- */
  A.partition = function (fr) {
    const text = L.typo(fr), pr = L.prosody(text), box = h('div', { class: 'partition', lang: 'fr' });
    pr.groups.forEach((g) => {
      const ge = h('span', { class: 'pgroup' });
      for (let i = g[0]; i <= g[1]; i++) {
        const w = pr.toks[i].t, k = pr.mute[i] || 0;
        ge.appendChild(h('span', { class: i === g[1] ? 'acc' : '' }, k ? [w.slice(0, w.length - k), h('span', { class: 'mute' }, w.slice(-k))] : w));
        if (i < g[1]) ge.appendChild(pr.liaisons.indexOf(i) >= 0 ? h('span', { class: 'lia', title: 'liaison' }, '‿') : document.createTextNode(/['’]$/.test(w) ? '' : ' '));
      }
      box.appendChild(ge);
    });
    box.appendChild(h('span', { class: 'contour' }, pr.rise ? '↗ la voix monte' : '↘ la voix descend'));
    return box;
  };

  /* ---------- say it: dictation, then a word-by-word comparison ---------- */
  A.sayBox = function (target, opt) {
    opt = opt || {};
    const nT = L.norm(target).split(' ').length;
    const heard = h('div', { class: 'heard', lang: 'fr', 'aria-live': 'polite' });
    const res = h('div', { class: 'stack stack-sm' });
    const typed = h('input', { type: 'text', lang: 'fr', placeholder: 'Écrivez la phrase', 'aria-label': 'Écrire la phrase', autocomplete: 'off', spellcheck: 'false' });
    const typedRow = h('div', { class: 'row', hidden: A.voice.canListen() }, h('div', { style: { flex: '1 1 220px' } }, typed), A.btn('Vérifier', 'check', () => finish(typed.value), 'sm'));
    typed.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(typed.value); });
    let ses = null, guard = null;
    const mic = A.btn(opt.label || 'Dire', 'mic', start, 'pri');
    function live(on) { mic.classList.toggle('live', on); mic.lastChild.textContent = on ? 'Arrêter' : (opt.label || 'Dire'); clearTimeout(guard); }
    function start() {
      if (ses) { ses.stop(); return; }
      if (!A.voice.canListen()) { typedRow.hidden = false; typed.focus(); return; }
      A.voice.stop(); A.clear(res); heard.textContent = '…';
      ses = A.voice.listen({
        onText(t, fin) { heard.textContent = t; if (fin && ses && L.norm(t).split(' ').length >= nT) ses.stop(); },
        onDone(t) { ses = null; live(false); if (t) finish(t); else heard.textContent = ''; },
        onError() { ses = null; live(false); typedRow.hidden = false; heard.textContent = ''; }
      });
      if (ses) { live(true); guard = setTimeout(() => { if (ses) ses.stop(); }, Math.max(20000, nT * 2500)); }
    }
    function finish(text) {
      if (!String(text).trim()) return;
      const d = L.diff(target, text);
      heard.textContent = '';
      A.clear(res);
      res.appendChild(h('div', { class: 'row' }, h('span', { class: 'score' }, d.score + ' %'), h('span', { class: 'small muted' }, d.score >= 90 ? 'Tous les mots y sont.' : d.score >= 60 ? 'Presque : regardez les mots en rouge.' : 'Réécoutez, puis redites-la par morceaux.')));
      res.appendChild(h('div', { class: 'fr', lang: 'fr' }, d.words.map((w, i) => [h('span', { class: 'w ' + (d.marks[i] === 2 ? 'ok' : d.marks[i] === 1 ? 'near' : 'miss') }, w), ' '])));
      res.appendChild(h('div', { class: 'small muted' }, 'Entendu : « ' + String(text).trim() + ' »'));
      if (opt.onScore) opt.onScore(d.score, text);
    }
    const box = h('div', { class: 'stack stack-sm' },
      h('div', { class: 'row' }, mic, A.voice.canListen() ? A.btn('Écrire', 'pen', () => { typedRow.hidden = !typedRow.hidden; if (!typedRow.hidden) typed.focus(); }, 'sm ghost') : null),
      typedRow, heard, res);
    box.stop = () => { if (ses) ses.stop(); };
    return box;
  };

  /* ---------- drill: a series of sentences to listen to, say, and keep ---------- */
  A.drill = function (list, opt) {
    opt = opt || {};
    let k = 0; const scores = [];
    const root = h('div', { class: 'drill stack' });
    function show() {
      A.clear(root);
      if (k >= list.length) return end();
      const it = list[k], s = A.S(it.fr, it), recall = opt.mode === 'recall' && (it.en || s.en);
      const target = h('div', { class: 'target', lang: 'fr' });
      const reveal = () => { A.clear(target); words(s, target, (i) => A.inspect(s, i)); };
      if (recall) target.appendChild(h('span', { class: 'en' }, it.en || s.en)); else reveal();
      const next = A.btn(k === list.length - 1 ? 'Terminer' : 'Suivante', 'right', () => { k++; show(); }, 'dark');
      A.add(root, 
        h('div', { class: 'spread' }, h('span', { class: 'small muted' }, (opt.title ? opt.title + ' — ' : '') + (k + 1) + ' sur ' + list.length), h('div', { class: 'meter', style: { width: '160px' } }, h('i', { style: { width: (100 * k / list.length) + '%' } }))),
        it.cue ? h('p', { class: 'kicker' }, it.cue) : null,
        recall ? h('p', { class: 'small muted' }, opt.hint || 'Dites la phrase attendue, puis comparez avec le modèle.') : null,
        target,
        !recall && (it.en || s.en) && opt.en !== false ? h('p', { class: 'en small' }, it.en || s.en) : null,
        h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(s.fr), 'sm'), A.btn('Lentement', 'slow', () => A.voice.say(s.fr, { rate: 0.75 }), 'sm ghost'), recall ? A.btn('Voir la phrase', 'eye', reveal, 'sm ghost') : null),
        A.sayBox(s.fr, { onScore(sc) { scores[k] = Math.max(scores[k] || 0, sc); if (recall) reveal(); } }),
        h('div', { class: 'spread' }, h('div', { class: 'row' }, keepButton(s, ''), h('span', { class: 'small muted' }, 'Garder')), next));
    }
    function end() {
      const done = scores.filter((x) => x != null), avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : 0;
      A.add(root, h('p', { class: 'kicker' }, opt.title || 'Série terminée'), h('div', { class: 'score' }, done.length ? avg + ' %' : 'Fini'),
        h('p', { class: 'muted' }, done.length ? done.length + ' phrase' + (done.length > 1 ? 's' : '') + ' dite' + (done.length > 1 ? 's' : '') + ' sur ' + list.length + '.' : 'Vous avez parcouru la série sans vous enregistrer.'),
        h('div', { class: 'row' }, A.btn('Recommencer', 'redo', () => { k = 0; scores.length = 0; show(); }), opt.back ? h('a', { class: 'btn pri', href: '#' + opt.back }, 'Revenir') : null));
      if (opt.onDone) opt.onDone(avg, done.length);
    }
    show();
    return root;
  };
  A.startDrill = function (list, title, o) { A.practice = Object.assign({ list: list, title: title }, o || {}); A.go('pratique', { fresh: true }); };

  /* ---------- the inspector ---------- */
  let insp = null, scrim = null, cur = null;
  function closeInsp() { if (!insp) return; insp.classList.remove('open'); scrim.classList.remove('on'); cur = null; }
  A.closeInspector = closeInsp;
  A.inspect = function (s, i) {
    if (!insp) {
      scrim = h('div', { class: 'scrim', onclick: closeInsp });
      insp = h('aside', { class: 'insp', 'aria-label': 'Inspecteur de phrase' });
      A.add(document.body, scrim, insp);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur) closeInsp(); });
    }
    cur = { s: s, i: i == null ? -1 : i };
    drawInsp();
    insp.classList.add('open'); scrim.classList.add('on');
  };

  function wordCard(s, an, i, tut) {
    const w = an.toks[i].t, inf = an.info[i], lx = inf.lex;
    const tt = tut && tut.tokens.find((t) => t.i === i);
    const box = h('div', { class: 'wordcard stack stack-sm' });
    box.appendChild(h('div', { class: 'spread' }, h('div', { class: 'big', lang: 'fr' }, w),
      h('div', { class: 'row' }, A.ibtn('Entendre le mot', 'play', () => A.voice.say(w.replace(/['’]$/, 'e'), { entry: lx ? lx.e : null, tag: lx ? lx.tag : '', verb: inf.verb && inf.verb.t !== 'AUX' ? inf.verb : null }), 'sm'),
        A.ibtn('Garder ce mot', 'keep', () => {
          if (lx && !lx.e.synth) { A.keepWord(lx.e, s.fr); return; }
          const ok = A.deck.add({ id: 'm' + L.sid(w + '|' + s.fr), k: 'mot', fr: w, en: (tt && tt.gloss) || (inf.fw && inf.fw[1]) || '', ctx: s.fr }); A.toast(ok ? 'Mot gardé avec sa phrase' : 'Ce mot est déjà dans le carnet');
        }, 'sm'))));
    if (inf.sfx) { box.appendChild(h('p', { class: 'small' }, 'Une terminaison ou un radical cité dans la règle, pas un mot.')); return box; }
    if (inf.verb) {
      const v = inf.auxOf != null ? an.info[inf.auxOf].verb : inf.verb;
      const T = L.TENSES[v.t] || {};
      if (inf.auxOf != null) box.appendChild(h('p', null, 'Auxiliaire ', h('b', null, inf.verb.inf), ' : il forme le '));
      box.appendChild(h('div', { class: 'row' }, A.tchip(v.label, v.fam, T.pg ? '#aide-' + T.pg : null), h('span', null, 'du verbe ', h('a', { href: '#conjugueur-' + slug(v.inf) }, h('b', { lang: 'fr' }, v.inf))), v.p != null && v.t !== 'Y' ? h('span', { class: 'muted small' }, PERS[v.p]) : v.t === 'Y' ? h('span', { class: 'muted small' }, ['tu', 'nous', 'vous'][v.p]) : null));
      if (v.conf === 'probable') box.appendChild(h('p', { class: 'auto' }, 'D’après la forme seulement : ce mot peut aussi être un nom ou un adjectif.'));
      if (T.how) box.appendChild(h('p', { class: 'small' }, h('b', null, 'Formation : '), T.how));
      if (v.passive) box.appendChild(h('p', { class: 'small' }, 'Être + participe passé accordé avec le sujet : un passif (surtout avec « par… ») ou un état. ', h('a', { href: '#aide-27' }, 'Page 27')));
      if (T.mk && T.mk.length) box.appendChild(h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Souvent avec'), T.mk.map((m) => h('span', { class: 'chip still', lang: 'fr' }, L.typo(m)))));
    }
    if (lx) {
      if (lx.guess) box.appendChild(h('p', { class: 'small' }, 'Une forme du verbe ', h('a', { href: '#conjugueur-' + slug(lx.e.h) }, h('b', { lang: 'fr' }, lx.e.h)), '.'));
      box.appendChild(A.lexBlock(lx.e, { tag: lx.tag }));
      const others = (lx.all || []).filter((e) => e !== lx.e);
      if (others.length) box.appendChild(h('div', { class: 'small' }, h('span', { class: 'muted' }, 'Le même mot peut aussi être : '), others.map((e, k) => [k ? ' ; ' : '', h('b', { lang: 'fr' }, L.typo(X.label(e))), ' (' + (X.POS[e.p] || e.p) + ') ', h('span', { class: 'en' }, e.en)])));
    }
    if (inf.fw && !lx) {
      box.appendChild(h('p', null, h('b', null, inf.fw[0]), ' : ', h('span', { class: 'en' }, inf.fw[1])));
      if (inf.lexAlt) box.appendChild(h('div', { class: 'small' }, h('span', { class: 'muted' }, 'Aussi : '), h('b', { lang: 'fr' }, L.typo(X.label(inf.lexAlt.e))), ' ', h('span', { class: 'en' }, inf.lexAlt.e.en), X.usage(inf.lexAlt.e).length ? h('ul', { lang: 'fr', class: 'usage' }, X.usage(inf.lexAlt.e).map((u) => h('li', null, L.typo(u)))) : null));
    }
    if (inf.ex) box.appendChild(h('div', { class: 'lexx' }, h('span', { class: 'small muted' }, 'Ce mot fait partie d’une expression'), A.lexBlock(inf.ex.e)));
    if (inf.np && !lx) box.appendChild(h('p', { class: 'small' }, 'Un nom propre.'));
    if (inf.mk) box.appendChild(h('p', { class: 'small' }, h('b', { lang: 'fr' }, '« ' + inf.mk.text + ' » '), A.tchip((L.TENSES[inf.mk.t] || {}).fr || '', (L.TENSES[inf.mk.t] || {}).fam, '#aide-20'), ' ', inf.mk.gloss));
    const acts = h('div', { class: 'row' });
    if (inf.verb) { const v = inf.auxOf != null ? an.info[inf.auxOf].verb : inf.verb, T = L.TENSES[v.t] || {}; A.add(acts, h('a', { class: 'btn sm', href: '#conjugueur-' + slug(v.inf) }, 'Toute la conjugaison'), T.pg ? h('a', { class: 'btn sm ghost', href: '#aide-' + T.pg }, 'Aide-mémoire, page ' + T.pg) : null); }
    if (inf.fw && inf.fw[2] && !lx) acts.appendChild(h('a', { class: 'btn sm ghost', href: '#aide-' + inf.fw[2] }, 'Aide-mémoire, page ' + inf.fw[2]));
    if (lx && !lx.e.synth) acts.appendChild(h('a', { class: 'btn sm ghost', href: '#vocabulaire', onclick: (e) => { e.preventDefault(); closeInsp(); A.go('vocabulaire', { q: lx.e.h }); } }, 'Dans le vocabulaire'));
    if (acts.childNodes.length) box.appendChild(acts);
    if (!lx && !inf.fw && !inf.verb && !inf.ex && !tt) {
      const q = encodeURIComponent(w.toLowerCase().replace(/['’]$/, ''));
      box.appendChild(h('div', { class: 'row small' }, h('span', { class: 'muted' }, 'Chercher ce mot :'), A.ext('WordReference', 'https://www.wordreference.com/fren/' + q), A.ext('Wiktionnaire', 'https://fr.wiktionary.org/wiki/' + q), A.ext('Forvo', 'https://forvo.com/word/' + q + '/#fr')));
    }
    if (tt) {
      box.appendChild(h('dl', { class: 'kv' }, tt.lemma ? [h('dt', null, 'lemme'), h('dd', { lang: 'fr' }, tt.lemma)] : null, tt.pos ? [h('dt', null, 'nature'), h('dd', null, tt.pos)] : null, tt.gloss ? [h('dt', null, 'sens ici'), h('dd', null, tt.gloss)] : null, tt.note ? [h('dt', null, 'note'), h('dd', null, tt.note)] : null));
      box.appendChild(h('p', { class: 'auto' }, 'Analyse automatique du tuteur : à vérifier en cas de doute.'));
    }
    return box;
  }

  function drawInsp() {
    if (!cur) return;
    const s = cur.s, text = L.typo(s.fr), tut = A.tutor.cached(s.fr);
    A.clear(insp);
    const frEl = h('div', { class: 'sent-fr', lang: 'fr', style: { flex: '1' } });
    const an = words(s, frEl, (k) => { cur.i = k; drawInsp(); }, cur.i);
    const body = h('div', { class: 'insp-body' });
    const tutBox = h('div');
    const runTutor = async () => {
      if (!A.ai.ok()) { A.toast(A.ai.msg({ code: 'absent' }), 'err'); return; }
      A.clear(tutBox);
      const me = cur;
      const r = await A.ai.run(tutBox, 'Le tuteur analyse la phrase…', () => A.tutor.analyse(s.fr));
      if (r && cur === me) drawInsp();
    };
    const mark = A.marks.get(s.id);
    const dots = [1, 2, 3, 4].map((c) => h('button', { type: 'button', class: 'dot c' + c + (mark && mark.c === c ? ' on' : ''), title: 'Surligner la phrase', 'aria-label': 'Surligner la phrase, couleur ' + c, onclick: () => { A.marks.sentence(s, c); drawInsp(); A.emit('marks-ui'); } }));
    const ideaTa = h('textarea', { placeholder: 'Une idée, un lien avec autre chose, une question…', style: { minHeight: '70px', fontFamily: 'var(--f-ui)', fontSize: '1rem' } });
    A.add(insp, 
      h('div', { class: 'insp-head' }, frEl, A.ibtn('Fermer', 'x', closeInsp)),
      h('div', { class: 'insp-acts' },
        A.btn('Écouter', 'play', () => A.voice.say(s.fr), 'sm'), A.btn('Lentement', 'slow', () => A.voice.say(s.fr, { rate: 0.75 }), 'sm ghost'),
        (() => { const has = A.deck.has(s.id); return A.btn(has ? 'Gardée' : 'Garder', 'keep', () => { if (A.deck.has(s.id)) A.deck.remove(s.id); else A.deck.keepSentence(s); drawInsp(); }, 'sm' + (has ? ' dark' : '')); })(),
        tut ? null : A.btn('Analyser', 'spark', runTutor, 'sm pri'),
        h('span', { class: 'row', style: { gap: '4px', marginLeft: 'auto' } }, dots)),
      body);
    body.appendChild(tutBox);
    if (cur.i >= 0 && an.toks[cur.i]) body.appendChild(h('div', { class: 'sec' }, wordCard(s, an, cur.i, tut)));
    else body.appendChild(h('p', { class: 'small muted', style: { padding: '10px 0 0' } }, 'Touchez un mot pour le voir de près.'));
    // say it
    body.appendChild(h('div', { class: 'sec' }, h('h3', null, A.icon('mic'), 'À vous de la dire'), A.sayBox(s.fr)));
    // the sentence
    const en = s.en || (tut && tut.en);
    const sec = h('div', { class: 'sec stack stack-sm' }, h('h3', null, 'La phrase'));
    if (en) sec.appendChild(h('p', { class: 'en' }, en));
    if (tut && tut.structure) sec.appendChild(h('p', { class: 'small' }, tut.structure));
    const meta = h('div', { class: 'row' }, s.lv ? h('span', { class: 'lv', 'data-lv': s.lv }, s.lv) : null, s.pg ? h('a', { class: 'chip', href: '#aide-' + s.pg }, 'Aide-mémoire, page ' + s.pg) : null, s.src ? h('span', { class: 'small muted' }, s.src) : null);
    if (meta.childNodes.length) sec.appendChild(meta);
    if (s.tags && s.tags.length) sec.appendChild(h('div', { class: 'sent-tags' }, s.tags.map((t) => h('a', { class: 'tag', href: '#phrases', onclick: (e) => { e.preventDefault(); closeInsp(); A.go('phrases', { q: t }); } }, t))));
    body.appendChild(sec);
    // verbs and tenses
    if (an.verbs.length) body.appendChild(h('div', { class: 'sec' }, h('h3', null, A.icon('clock'), 'Verbes et temps'),
      h('div', { class: 'stack stack-sm' }, an.verbs.map((v) => h('div', { class: 'row' }, h('button', { type: 'button', class: 'tchip', 'data-fam': v.fam, style: { cursor: 'pointer' }, onclick: () => { cur.i = v.i; drawInsp(); } }, v.label), h('b', { lang: 'fr', class: 'fr', style: { fontSize: '1.08rem' } }, v.word), h('span', { class: 'small muted' }, v.inf + (v.p != null && v.t !== 'Y' ? ' · ' + PERS[v.p] : '')))))));
    const tm = an.markers.map((m) => ({ text: m.text, effect: m.gloss, t: m.t })).concat(tut ? tut.time.filter((x) => !an.markers.some((m) => m.text.toLowerCase() === x.text.toLowerCase())) : []);
    if (tm.length) body.appendChild(h('div', { class: 'sec' }, h('h3', null, 'Marqueurs de temps et de mode'), h('div', { class: 'stack stack-sm' }, tm.map((m) => h('p', { class: 'small' }, h('b', { lang: 'fr' }, '« ' + m.text + ' » '), m.t ? A.tchip((L.TENSES[m.t] || {}).fr || '', (L.TENSES[m.t] || {}).fam, '#aide-20') : null, ' ', m.effect))), h('a', { class: 'small', href: '#aide-20' }, 'Tous les marqueurs, page 20')));
    const locs = []; an.info.forEach((f) => { if (f.ex && locs.indexOf(f.ex.e) < 0) locs.push(f.ex.e); });
    if (locs.length) body.appendChild(h('div', { class: 'sec' }, h('h3', null, 'Expressions de la phrase'), h('div', { class: 'stack stack-sm' }, locs.map((e) => A.lexBlock(e)))));
    const voc = X.vocabOf(s.fr).filter((v) => v.e.p !== 'loc');
    if (voc.length) body.appendChild(h('div', { class: 'sec stack stack-sm' }, h('h3', null, 'Les mots de la phrase'), A.vocabList(voc, { compact: true, ctx: s.fr })));
    if (tut && tut.expr.length) body.appendChild(h('div', { class: 'sec' }, h('h3', null, locs.length ? 'Expressions relevées par le tuteur' : 'Expressions'), h('div', { class: 'stack stack-sm' }, tut.expr.map((e) => h('div', null, h('b', { class: 'fr', lang: 'fr', style: { fontSize: '1.08rem' } }, e.text), e.register ? h('span', { class: 'tag', style: { marginLeft: '8px', cursor: 'default' } }, e.register) : null, h('div', { class: 'small en' }, e.meaning + (e.note ? ' — ' + e.note : '')))))));
    // partition
    body.appendChild(h('div', { class: 'sec' }, h('h3', null, A.icon('wave'), 'Partition'), A.partition(s.fr),
      h('p', { class: 'auto' }, 'Découpage automatique et approximatif : groupes de souffle, lettres muettes en gris, liaisons ‿.'), tut && tut.say ? h('p', { class: 'small' }, tut.say) : null));
    // similar sentences
    const sim = A.similar(s, 4), simBox = h('div', { class: 'stack stack-sm' });
    const genBox = h('div', { class: 'stack stack-sm' });
    sim.forEach((c) => simBox.appendChild(h('div', { class: 'row', style: { alignItems: 'baseline', flexWrap: 'nowrap' } }, c.lv ? h('span', { class: 'lv', 'data-lv': c.lv }, c.lv) : null, h('a', { class: 'fr', lang: 'fr', href: '#', style: { fontSize: '1.05rem', color: 'inherit', textDecoration: 'none' }, onclick: (e) => { e.preventDefault(); A.inspect(c, -1); } }, L.typo(c.fr)))));
    body.appendChild(h('div', { class: 'sec stack stack-sm' }, h('h3', null, A.icon('twin'), 'Phrases similaires'),
      sim.length ? simBox : h('p', { class: 'small muted' }, 'Pas encore de phrase voisine dans le recueil.'),
      h('div', { class: 'row' },
        sim.length ? A.btn('S’entraîner sur ces phrases', 'mic', () => { closeInsp(); A.startDrill([s].concat(sim), 'Phrases similaires'); }, 'sm') : null,
        A.btn('En créer de nouvelles', 'spark', async () => {
          if (!A.ai.ok()) { A.toast(A.ai.msg({ code: 'absent' }), 'err'); return; }
          A.clear(genBox);
          const r = await A.ai.run(genBox, 'Le tuteur écrit des phrases sur le même modèle…', () => A.tutor.more({ model: s.fr, lv: s.lv, n: 4 }));
          if (!r || !r.length) return;
          r.forEach((x) => { A.mine.add({ fr: x.fr, en: x.en, tags: x.tags, lv: s.lv, pg: s.pg, src: 'sur le modèle d’une phrase' }); genBox.appendChild(A.sent(x.fr, { en: x.en, size: 'sm' })); });
          genBox.appendChild(h('div', { class: 'row' }, A.btn('Les dire', 'mic', () => { closeInsp(); A.startDrill(r, 'Phrases du tuteur'); }, 'sm pri'), h('span', { class: 'auto' }, 'Écrites par le tuteur ; ajoutées à « Mes phrases ».')));
        }, 'sm ghost')), genBox));
    // idea
    body.appendChild(h('div', { class: 'sec stack stack-sm' }, h('h3', null, A.icon('bulb'), 'Une idée à garder'), ideaTa,
      h('div', null, A.btn('Enregistrer l’idée', 'check', () => { if (!ideaTa.value.trim()) return; A.ideas.add({ text: ideaTa.value.trim(), fr: s.fr, ref: s.pg ? 'aide-' + s.pg : '' }); ideaTa.value = ''; A.toast('Idée enregistrée dans le carnet'); }, 'sm'))));
  }

  /* ---------- speaking / writing panel with correction ---------- */
  const fmt = A.fmtTime;
  A.timer = function (seconds, opt) {
    opt = opt || {};
    let left = seconds, id = null;
    const face = h('div', { class: 'timer' }, fmt(left));
    const go = A.btn(opt.label || 'Lancer', 'clock', () => (id ? stop() : start()), 'sm');
    function tick() { left--; face.textContent = fmt(Math.max(0, left)); face.classList.toggle('low', left <= 30); if (left <= 0) { stop(); if (opt.onEnd) opt.onEnd(); A.toast(opt.endMsg || 'Temps écoulé'); } }
    function start() { if (left <= 0) left = seconds; id = setInterval(tick, 1000); go.lastChild.textContent = 'Pause'; }
    function stop() { clearInterval(id); id = null; go.lastChild.textContent = 'Reprendre'; }
    const el = h('div', { class: 'row' }, face, go, A.btn('Remettre à zéro', 'redo', () => { stop(); left = seconds; face.textContent = fmt(left); face.classList.remove('low'); go.lastChild.textContent = opt.label || 'Lancer'; }, 'sm ghost'));
    el.stop = stop;
    A.onLeave(stop);
    return el;
  };

  A.feedback = function (r, o) {
    o = o || {};
    const box = h('div', { class: 'stack' });
    if (r.natural) {
      box.appendChild(h('div', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h3', null, 'Votre message, en français naturel'), A.btn('Écouter', 'play', () => A.voice.say(L.sentences(r.natural).slice(0, 12)), 'sm')), A.para(r.natural)));
      box.appendChild(h('div', { class: 'row' }, A.btn('Redire la version corrigée', 'mic', () => A.startDrill(L.sentences(r.natural).map((fr) => ({ fr: fr })), 'Version corrigée', { back: o.back }), 'pri'),
        A.btn('Garder ces phrases', 'keep', () => { let n = 0; L.sentences(r.natural).forEach((fr) => { if (A.deck.add({ id: L.sid(fr), k: 'phrase', fr: fr, en: '', src: 'correction' })) n++; }); A.toast(n + ' phrase' + (n > 1 ? 's' : '') + ' dans le carnet'); })));
    }
    if (r.fixes.length) {
      box.appendChild(h('div', null, h('h3', null, 'Corrections'), r.fixes.map((f) => h('div', { class: 'fix' }, h('span', { class: 'said', lang: 'fr' }, f.said), h('span', { 'aria-hidden': 'true' }, '→'), h('span', { class: 'better', lang: 'fr' }, f.better), h('span', { class: 'why' }, h('span', { class: 'tag', style: { cursor: 'default', marginRight: '6px' } }, f.type), f.why)))));
      if (!o.logged) { A.errors.add(r.fixes); r.fixes.forEach((f) => { if (f.better) A.deck.add({ id: 'c' + L.sid(f.better + f.said), k: 'correction', fr: f.better, en: f.why, cue: f.said }); }); o.logged = true; box.appendChild(h('p', { class: 'small muted' }, 'Ces corrections sont notées dans le carnet et reviendront dans « Rallumer ».')); }
    }
    if (r.upgrade.length) box.appendChild(h('div', { class: 'stack stack-sm' }, h('h3', null, 'Pour monter d’un niveau'), r.upgrade.map((u) => A.sent(u, { size: 'sm' }))));
    if (r.grid.length) box.appendChild(h('div', null, h('h3', null, 'Selon les critères de l’épreuve'), h('table', { class: 'exam' }, r.grid.map((g) => h('tr', null, h('td', null, g.criterion), h('td', { class: 'wc' }, g.score + ' / 5'), h('td', { class: 'small' }, g.comment)))),
      h('p', { class: 'auto' }, 'Estimation du tuteur à partir de votre texte seul : il n’entend pas votre voix, et ce n’est pas une note officielle.')));
    box.appendChild(h('div', { class: 'note' }, r.praise ? h('p', null, h('b', null, 'Réussi : '), r.praise) : null, r.focus ? h('p', null, h('b', null, 'À travailler : '), r.focus) : null, r.level ? h('p', { class: 'small muted' }, 'Niveau estimé pour cet extrait seulement : ' + r.level) : null));
    return box;
  };

  /* opt: {task, fmt, context, criteria, written, min, max, prep, talk, jury, sec, back, onDone} */
  A.speak = function (opt) {
    const root = h('div', { class: 'card stack' });
    const ta = h('textarea', { lang: 'fr', placeholder: opt.written ? 'Écrivez ici.' : 'Parlez, ou écrivez ici ce que vous diriez.', 'aria-label': 'Votre texte' });
    const count = h('span', { class: 'wc' }, '0 mot');
    const out = h('div', { class: 'stack' });
    const turnsBox = h('div', { class: 'stack stack-sm' });
    const turns = [];
    let ses = null, base = '';
    const upd = () => { const n = L.countWords(ta.value); count.textContent = n + ' mot' + (n > 1 ? 's' : '') + (opt.min ? ' sur ' + opt.min + (opt.max ? ' à ' + opt.max : ' au moins') : ''); count.className = 'wc ' + (opt.min ? (n >= opt.min && (!opt.max || n <= opt.max) ? 'ok' : 'no') : ''); };
    ta.addEventListener('input', upd);
    const mic = opt.written ? null : A.btn('Parler', 'mic', () => {
      if (ses) { ses.stop(); return; }
      if (!A.voice.canListen()) { A.toast('Dictation is not available in this view: type what you would say.', 'err'); ta.focus(); return; }
      A.voice.stop(); base = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
      ses = A.voice.listen({ onText(t) { ta.value = base + t; upd(); }, onDone() { ses = null; mic.classList.remove('live'); mic.lastChild.textContent = 'Reprendre la parole'; }, onError() { ses = null; mic.classList.remove('live'); } });
      if (ses) { mic.classList.add('live'); mic.lastChild.textContent = 'Arrêter'; }
    }, 'pri');
    A.onLeave(() => { if (ses) ses.stop(); });
    const all = () => turns.filter((t) => t.who === 'moi').map((t) => t.text).concat(ta.value.trim() ? [ta.value.trim()] : []).join('\n');
    const modelSlot = h('div');
    const modelRow = h('div', null, A.btn('Voir une réponse possible', 'eye', (e) => { if (modelSlot.firstChild) { A.clear(modelSlot); e.currentTarget.lastChild.textContent = 'Voir une réponse possible'; } else { modelSlot.appendChild(A.modelAnswer(opt.model || null, opt.task, { back: opt.back, context: opt.context, fmt: opt.fmt })); e.currentTarget.lastChild.textContent = 'Cacher la réponse'; } }, 'sm ghost'));
    async function correct() {
      const text = all();
      if (L.countWords(text) < 4) { A.toast('Dites ou écrivez d’abord quelques phrases.'); return; }
      if (!A.ai.ok()) { A.clear(out); out.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
      if (ses) ses.stop();
      A.clear(out);
      const r = await A.ai.run(out, 'Le tuteur lit et corrige. Cela peut prendre une minute.', () => A.tutor.coach({ text: text, task: opt.task, fmt: opt.fmt, context: opt.context, criteria: opt.criteria, written: opt.written }));
      if (!r) return;
      out.appendChild(A.feedback(r, { back: opt.back }));
      A.progress.step('parole');
      if (opt.onDone) opt.onDone(r, text);
    }
    async function askJury() {
      const t = ta.value.trim();
      if (L.countWords(t) < 3) { A.toast('Répondez d’abord, puis donnez la parole au jury.'); return; }
      if (!A.ai.ok()) { A.toast(A.ai.msg({ code: 'absent' }), 'err'); return; }
      if (ses) ses.stop();
      turns.push({ who: 'moi', text: t }); turnsBox.appendChild(h('div', { class: 'bubble me', lang: 'fr' }, t)); ta.value = ''; upd();
      const q = await A.ai.run(turnsBox, 'Le jury réfléchit…', () => A.tutor.jury({ turns: turns, task: opt.task, fmt: opt.fmt, context: opt.context, sec: opt.sec }));
      if (!q) return;
      turns.push({ who: 'jury', text: q });
      const b = h('div', { class: 'bubble' }); b.appendChild(A.para(q, { cls: '' })); turnsBox.appendChild(h('div', { class: 'row', style: { alignItems: 'flex-start', flexWrap: 'nowrap' } }, A.ibtn('Écouter le jury', 'play', () => A.voice.say(q), 'sm'), b));
      A.voice.say(q, { quiet: true });
    }
    A.add(root, 
      opt.fmt ? h('p', { class: 'kicker' }, opt.fmt) : null,
      opt.task ? h('p', { class: 'fr', lang: 'fr' }, L.typo(opt.task)) : null,
      opt.task && !opt.written && opt.model !== false ? modelRow : null, modelSlot,
      opt.prep ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'small muted' }, opt.prepNote || 'Préparation : ' + Math.round(opt.prep / 60) + ' min. Notez des mots-clés, pas des phrases.'), A.timer(opt.prep, { label: 'Préparer', endMsg: 'Fin de la préparation : à vous de parler.' })) : null,
      turnsBox, ta,
      h('div', { class: 'spread' }, h('div', { class: 'row' }, mic, opt.jury ? A.btn(opt.sec === 'A' || opt.sec === '2' || opt.sec === 'B' ? 'Donner la parole à l’autre' : 'Donner la parole au jury', 'user', askJury) : null, A.btn(opt.written ? 'Corriger mon texte' : 'Corriger', 'check', correct, 'dark')), count),
      opt.talk && !opt.written ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'small muted' }, 'Temps de parole'), A.timer(opt.talk, { label: 'Chronométrer' })) : null,
      opt.written && opt.time ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'small muted' }, 'Temps de l’épreuve'), A.timer(opt.time, { label: 'Chronométrer' })) : null,
      out);
    if (opt.initial) ta.value = opt.initial;
    upd();
    root.setText = (v) => { ta.value = v; upd(); };
    root.getText = () => ta.value;
    return root;
  };

  /* ---------- a list of words with their meaning and their constructions ---------- */
  /* list: [{e, tag, ctx}] as returned by A.lex.vocabOf, or plain entries. opt: {compact, ctx, flat} */
  A.vocabList = function (list, opt) {
    opt = opt || {};
    const items = list.map((x) => (x.e ? x : { e: x, tag: '' }));
    const row = (it) => {
      const e = it.e, use = X.usage(e);
      const kb = A.ibtn('Garder ce mot', 'keep', () => { if (A.keepWord(e, it.ctx || opt.ctx)) kb.classList.add('on'); }, 'sm' + (A.deck.has('m' + L.sid(X.label(e))) ? ' on' : ''));
      return h('div', { class: 'vrow' },
        h('div', { class: 'vfr' }, h('span', { class: 'fr', lang: 'fr', title: 'Écouter', 'data-g': X.isNoun(e) ? (e.p === 'nm' || e.p === 'nmpl' ? 'm' : e.p === 'nf' || e.p === 'nfpl' ? 'f' : 'x') : null, onclick: () => A.voice.say(e.h, { entry: e, head: true }) }, L.typo(X.label(e))),
          !opt.compact && e.p === 'adj' && X.formLine(e) ? h('span', { class: 'small muted', lang: 'fr' }, X.formsOf(e).filter((f) => f[1] === 'f').map((f) => f[0]).slice(0, 1).join('')) : null),
        h('div', { class: 'ven' }, h('span', { class: 'en' }, e.en), use.length ? h('ul', { class: 'usage', lang: 'fr' }, use.slice(0, opt.compact ? 2 : 6).map((u) => h('li', null, L.typo(u)))) : null),
        kb);
    };
    if (opt.compact || opt.flat) return h('div', { class: 'vlist' + (opt.compact ? ' compact' : '') }, items.map(row));
    const box = h('div', { class: 'stack' });
    X.GROUPS.forEach((g) => {
      const part = items.filter((it) => X.groupOf(it.e) === g[0]);
      if (part.length) box.appendChild(h('div', { class: 'stack stack-sm' }, h('h3', null, g[1], h('span', { class: 'small muted', style: { fontWeight: '500', marginLeft: '8px' } }, part.length)), h('div', { class: 'vlist' }, part.map(row))));
    });
    return box;
  };
  /* The standard block under a text: its vocabulary, with « keep all » and a quiz. */
  A.vocabSection = function (texts, opt) {
    opt = opt || {};
    let basic = false;
    const body = h('div'), info = h('span', { class: 'small muted' });
    const cur = () => X.vocabOf(texts, { basic: basic });
    function draw() {
      const list = cur();
      A.clear(body);
      info.textContent = list.length + ' mots et expressions';
      if (!list.length) { body.appendChild(h('p', { class: 'muted small' }, 'Pas de mot nouveau ici : tout est dans les mots de base.')); return; }
      body.appendChild(A.vocabList(list, { ctx: opt.ctx }));
    }
    const baseBtn = h('button', { type: 'button', class: 'chip', onclick: () => { basic = !basic; baseBtn.classList.toggle('on', basic); draw(); } }, 'avec les mots de base');
    const el = h('div', { class: 'stack stack-sm' },
      h('div', { class: 'row' }, info, baseBtn,
        A.btn('Garder tous ces mots', 'keep', () => { let n = 0; cur().forEach((it) => { if (A.deck.add({ id: 'm' + L.sid(X.label(it.e)), k: 'mot', fr: X.label(it.e), en: it.e.en, ctx: it.ctx || '', u: it.e.u || '' })) n++; }); A.toast(n ? n + ' mots dans le carnet' : 'Ces mots sont déjà dans le carnet'); draw(); }, 'sm ghost'),
        A.btn('Quiz sur ces mots', 'game', () => A.go('vocabulaire-quiz', { ids: cur().map((it) => it.e.id), back: opt.back, title: opt.title }), 'sm')),
      h('p', { class: 'small muted' }, 'qqn = quelqu’un, qqch = quelque chose, inf. = infinitif, subj. = subjonctif. Touchez un mot français pour l’entendre.'),
      body);
    draw();
    return el;
  };

  /* ---------- a model answer: read it, hear it, repeat it sentence by sentence ---------- */
  /* pair: [simple (B1), riche (C1)] or null; task: the question. */
  A.modelAnswer = function (pair, task, opt) {
    opt = opt || {};
    const LV = ['A2', 'B1', 'B2', 'C1', 'C2'];
    const tabs = [], body = h('div', { class: 'stack stack-sm' });
    const key = (lv) => 'ma:' + L.sid(task) + lv;
    let cur = pair ? 'simple' : 'tuteur';
    function render(target, text, lv, auto) {
      const sents = L.sentences(text);
      A.add(target, A.para(text, { lv: lv, src: 'Réponse modèle' }),
        auto ? h('p', { class: 'auto' }, 'Écrite par le tuteur : une réponse possible parmi d’autres.') : null,
        h('div', { class: 'row' }, A.btn('Écouter', 'play', () => A.voice.say(sents.slice(0, 12)), 'sm'), A.btn('Lentement', 'slow', () => A.voice.say(sents.slice(0, 12), { rate: 0.75 }), 'sm ghost'),
          A.btn('Répéter phrase par phrase', 'mic', () => A.startDrill(sents.map((fr) => ({ fr: fr })), 'Réponse modèle', { back: opt.back }), 'sm pri'),
          A.btn('Garder ces phrases', 'keep', () => { let n = 0; sents.forEach((fr) => { if (A.deck.add({ id: L.sid(fr), k: 'phrase', fr: fr, en: '', src: 'réponse modèle' })) n++; }); A.toast(n + ' phrase' + (n > 1 ? 's' : '') + ' dans le carnet'); }, 'sm ghost')));
    }
    function draw() {
      tabs.forEach((t) => t.el.classList.toggle('on', t.id === cur));
      A.clear(body);
      if (cur === 'simple') render(body, pair[0], 'B1');
      else if (cur === 'riche') render(body, pair[1], 'C1');
      else {
        const sel = h('select', { 'aria-label': 'Niveau de la réponse', style: { width: 'auto' } }, LV.map((x) => h('option', { value: x, selected: x === (A.store.get('prefs').level || 'B1') }, x)));
        const out = h('div', { class: 'stack stack-sm' });
        const load = () => { A.clear(out); const c = A.ls.get(key(sel.value)); if (c) render(out, c, sel.value, true); };
        sel.addEventListener('change', load);
        A.add(body, h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Une réponse au niveau'), sel, A.btn('Demander au tuteur', 'spark', async () => {
          if (!A.ai.ok()) { A.clear(out); out.appendChild(h('p', { class: 'warn' }, A.ai.msg({ code: 'absent' }))); return; }
          A.clear(out);
          const lv = sel.value;
          const text = await A.ai.run(out, 'Le tuteur écrit une réponse…', () => A.tutor.model({ task: task, lv: lv, context: opt.context, fmt: opt.fmt }));
          if (!text) return;
          A.ls.set(key(lv), text); A.clear(out); render(out, text, lv, true);
        }, 'sm pri')), out);
        load();
      }
    }
    const mk = (id, label) => { const el = h('button', { type: 'button', class: 'tab', onclick: () => { cur = id; draw(); } }, label); tabs.push({ id: id, el: el }); return el; };
    const head = h('div', { class: 'tabs' }, pair ? [mk('simple', 'Simple, niveau B1'), mk('riche', 'Riche, niveau C1')] : null, mk('tuteur', pair ? 'À un autre niveau' : 'Réponse du tuteur'));
    const el = h('div', { class: 'card flat stack stack-sm model' }, h('span', { class: 'kicker' }, 'Une réponse possible'), head, body);
    draw();
    return el;
  };
})();
