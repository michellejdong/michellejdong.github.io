/* À voix haute — Conjugaison (tenses, groups of verbs, exceptions, turns of phrase) and Vocabulaire (the lexicon and its quizzes) */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h, X = A.lex;
  const T = (id) => L.TENSES[id] || {};
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fem = () => A.store.get('prefs').fem !== false;
  const exList = (ex, src) => h('div', { class: 'card flat', style: { padding: '4px 16px' } }, ex.map((e) => A.sent(e[0], { en: e[1], src: src })));
  const drillBtn = (ex, title, back) => A.btn('Dire ces exemples', 'mic', () => A.startDrill(ex.map((e) => ({ fr: e[0], en: e[1] })), title, { back: back }), 'sm pri');
  const tables = (verbs, tid) => { const out = []; for (let k = 0; k < verbs.length; k += 6) { const t = A.verbTable(verbs.slice(k, k + 6), tid); if (t) out.push(t); } return out; };
  const known = (v) => L.conj.verbs.has(v.replace(/^s['’]|^se /, ''));
  const verbChip = (v) => h('a', { class: 'chip', lang: 'fr', href: '#conjugueur-' + A.verbSlug(v), title: (X.verbEntry(v.replace(/^s['’]|^se /, ''), /^s['’]|^se /.test(v)) || {}).en || '' }, v);
  /* One conjugated form with its subject, from the conjugation data: spec like "P0", "S3", "K2", "Y1". */
  function form(inf, spec) {
    const tid = spec.replace(/\d$/, ''), p = +spec.slice(-1), f = L.conj.forms(inf);
    if (!f) return '';
    if (tid === 'K') return f.K[p] || '';
    if (tid === 'Y') return f.Y[p] || '';
    const r = L.conj.one(inf, tid, p, { fem: fem() });
    return r ? r.s + r.v : '';
  }
  const sayCell = (text) => h('td', { class: 'say fr', lang: 'fr', title: 'Écouter', onclick: () => A.voice.say(text.replace(/ \/ elle \/ on| \/ elles/g, '')) }, L.typo(text));

  /* ====================== Conjugaison ====================== */
  A.route('conjugaison', (root, arg) => {
    A.crumbs('Conjugaison');
    const parts = (arg || '').split('-');
    const TABS = [['temps', 'Les temps'], ['groupes', 'Les groupes de verbes'], ['exceptions', 'Les exceptions'], ['tournures', 'Négation, question, passif']];
    let tab = TABS.some((t) => t[0] === parts[0]) ? parts[0] : 'temps', sub = parts.slice(1).join('-');
    const body = h('div', { class: 'stack stack-lg' });
    const tabs = TABS.map((t) => h('button', { type: 'button', class: 'tab', onclick: () => { tab = t[0]; sub = ''; setHash(); draw(); } }, t[1]));
    function setHash() { try { history.replaceState(null, '', '#conjugaison-' + tab + (sub ? '-' + sub : '')); } catch (e) { /* keep the hash */ } }
    const here = () => 'conjugaison-' + tab + (sub ? '-' + sub : '');

    /* ---- tenses ---- */
    function drawTemps() {
      const ids = D.CONJ_MOODS.reduce((a, m) => a.concat(m[1]), []);
      let cur = ids.find((x) => x.toLowerCase() === sub) || 'P';
      const detail = h('div', { class: 'stack stack-lg' });
      const nav = h('div', { class: 'stack stack-sm' }, D.CONJ_MOODS.map((m) => h('div', { class: 'row' }, h('span', { class: 'small muted moodlab' }, m[0]),
        m[1].map((id) => h('button', { type: 'button', class: 'tchip tbtn', 'data-fam': T(id).fam, 'data-id': id, onclick: () => { cur = id; sub = id.toLowerCase(); setHash(); show(); } }, T(id).fr)))));
      function show() {
        A.$$('.tbtn', nav).forEach((b) => b.classList.toggle('on', b.dataset.id === cur));
        A.clear(detail);
        const G = D.CONJ_TENSES[cur], t = T(cur), name = cap(t.fr);
        const feat = { P: 'pres', PC: 'pc', I: 'impf', PQP: 'pqp', F: 'fut', FP: 'fut', FA: 'fut', C: 'cond', CP: 'cond', S: 'subj', SP: 'subj', Y: 'imper', J: 'lit', T: 'lit', NF: 'inf', PR: 'modal' }[cur];
        A.add(detail,
          h('header', { class: 'stack stack-sm' }, h('div', { class: 'row' }, h('h2', { class: 'display', lang: 'fr', style: { fontSize: 'clamp(1.9rem,4.4vw,2.8rem)', lineHeight: '1.05' } }, name), A.tchip(t.en, t.fam)),
            h('p', { class: 'lede' }, G.en)),
          h('section', { class: 'grid cols-2' },
            h('div', { class: 'card flat stack stack-sm' }, h('h3', null, 'Quand l’employer'), h('ul', { class: 'uses' }, G.use.map((u) => A.clickable(h('li', { lang: 'fr' }), u)))),
            h('div', { class: 'card flat stack stack-sm' }, h('h3', null, 'Comment le former'), A.clickable(h('p', { class: 'fr', lang: 'fr' }), G.form),
              h('table', { class: 'exam endings' }, h('tbody', null, G.endings.map((e) => h('tr', null, A.clickable(h('td', { lang: 'fr' }), e[0]), A.clickable(h('td', { class: 'fr', lang: 'fr' }), e[1]))))))),
          h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h3', null, 'Les verbes modèles, aux six personnes'), h('span', { class: 'small muted' }, 'Touchez une forme pour l’entendre.')), tables(G.models, cur)),
          G.irreg.length ? h('section', { class: 'stack stack-sm' }, h('h3', null, 'Les irréguliers à connaître'), tables(G.irreg, cur)) : null,
          h('section', { class: 'stack stack-sm' }, h('h3', null, 'À retenir'), h('ul', { class: 'traps' }, G.notes.map((n) => A.clickable(h('li', { lang: 'fr' }), n)))),
          h('section', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('h3', null, 'Exemples'),
            h('div', { class: 'row' }, drillBtn(G.ex, name, here()),
              cur !== 'NF' ? A.btn('Sprint sur ce temps', 'game', () => A.go('jeu-sprint', { tense: cur }), 'sm') : null,
              t.pg ? h('a', { class: 'btn sm ghost', href: '#aide-' + t.pg }, 'Aide-mémoire, page ' + t.pg) : null,
              feat ? h('a', { class: 'btn sm ghost', href: '#phrases', onclick: (e) => { e.preventDefault(); A.go('phrases', { feat: feat }); } }, 'Plus de phrases') : null)),
            exList(G.ex, name)));
      }
      A.add(body, h('section', { class: 'card stack stack-sm' }, nav), detail);
      show();
    }

    /* ---- groups of verbs ---- */
    function keyForms(models) {
      const cols = [['participe passé', 'K0'], ['imparfait', 'I0'], ['futur', 'F0'], ['subjonctif', 'S0'], ['passé simple', 'J2']];
      const ms = models.filter(known);
      if (!ms.length) return null;
      return h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, h('thead', null, h('tr', null, h('th', null, 'infinitif'), cols.map((c) => h('th', null, c[0])), h('th', null, 'auxiliaire'))),
        h('tbody', null, ms.map((v) => { const base = v.replace(/^s['’]|^se /, ''), pron = base !== v; return h('tr', null, h('td', { lang: 'fr' }, h('a', { href: '#conjugueur-' + A.verbSlug(v) }, v)), cols.map((c) => sayCell(form(base, c[1]))), h('td', null, pron || L.conj.usesEtre(base) ? 'être' : 'avoir')); }))));
    }
    function drawGroupes() {
      const groups = []; D.CONJ_CLASSES.forEach((c) => { let g = groups.find((x) => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); });
      const index = h('div', { class: 'stack stack-sm' }, groups.map((g) => h('div', { class: 'row' }, h('span', { class: 'small muted moodlab' }, g.name), g.items.map((c) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => { sub = c.id; setHash(); const el = A.$('#cls-' + c.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, c.t.split(/[,;]/)[0])))));
      A.add(body, h('section', { class: 'card stack stack-sm' }, h('p', { class: 'muted' }, 'Trois groupes : les verbes en -er, les verbes en -ir qui prennent -iss-, et tous les autres. Pour chaque famille : la règle, le présent aux six personnes, les formes à retenir, les verbes qui suivent le modèle, des phrases.'), index));
      groups.forEach((g) => {
        A.add(body, h('h2', { class: 'grouphead' }, g.name));
        g.items.forEach((c) => {
          const like = (c.like || []).filter(known);
          A.add(body, h('section', { class: 'card stack', id: 'cls-' + c.id },
            h('div', { class: 'stack stack-sm' }, h('h3', { class: 'display', lang: 'fr', style: { fontSize: '1.7rem' } }, c.t), h('p', { class: 'muted' }, c.en)),
            A.clickable(h('p', { class: 'fr', lang: 'fr' }), c.rule),
            tables(c.models.filter(known), 'P'),
            c.fixed ? h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, h('thead', null, h('tr', null, ['', 'présent', 'imparfait', 'passé composé', 'futur', 'conditionnel', 'subjonctif'].map((x) => h('th', null, x)))), h('tbody', null, c.fixed.map((r) => h('tr', null, h('td', { lang: 'fr' }, h('b', null, r[0])), r[1].map((x) => sayCell(x))))))) : null,
            h('div', { class: 'stack stack-sm' }, h('span', { class: 'small muted' }, 'Les formes à retenir'), keyForms(c.models)),
            c.notes ? h('ul', { class: 'traps' }, c.notes.map((n) => A.clickable(h('li', { lang: 'fr' }), n))) : null,
            like.length ? h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Se conjuguent de la même façon'), like.map(verbChip)) : null,
            h('div', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('span', { class: 'small muted' }, 'Dans des phrases'), h('div', { class: 'row' }, drillBtn(c.ex, c.t, 'conjugaison-groupes-' + c.id), c.models.filter(known).slice(0, 1).map((v) => A.btn('Sprint sur « ' + v + ' »', 'game', () => A.go('jeu-sprint', { verb: v }), 'sm')))), exList(c.ex, c.t))));
        });
      });
      if (sub) setTimeout(() => { const el = A.$('#cls-' + sub); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
    }

    /* ---- exceptions ---- */
    function drawExceptions() {
      const index = h('div', { class: 'row' }, D.CONJ_PIEGES.map((c) => h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: () => { sub = c.id; setHash(); const el = A.$('#exc-' + c.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, c.t)));
      A.add(body, h('section', { class: 'card stack stack-sm' }, h('p', { class: 'muted' }, 'Les formes qui ne suivent pas la règle, rangées par sorte. Les tableaux sont calculés à partir de la base de conjugaison : touchez une forme pour l’entendre.'), index));
      D.CONJ_PIEGES.forEach((c) => {
        let table = null;
        if (c.list) table = h('div', { class: 'row' }, c.list.map((x) => { const t = form(x[0], x[1] + x[2]); return h('button', { type: 'button', class: 'bigform fr', lang: 'fr', onclick: () => A.voice.say(t.replace(/ \/ elle \/ on| \/ elles/g, '')) }, L.typo(t)); }));
        else if (c.cols) table = h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, h('thead', null, h('tr', null, h('th', null, 'verbe'), c.colNames.map((n) => h('th', null, n)))),
          h('tbody', null, c.verbs.filter(known).map((v) => h('tr', null, h('td', { lang: 'fr' }, h('a', { href: '#conjugueur-' + A.verbSlug(v) }, v)), c.cols.map((sp) => sayCell(form(v, sp))))),
            (c.fixed || []).map((r) => h('tr', null, h('td', { lang: 'fr' }, r[0]), r.slice(1).map((x) => (x ? sayCell(x) : h('td', null, '—'))))))));
        A.add(body, h('section', { class: 'card stack', id: 'exc-' + c.id }, h('h3', { class: 'display', lang: 'fr', style: { fontSize: '1.6rem' } }, c.t),
          A.clickable(h('p', { class: 'fr', lang: 'fr' }), c.text), c.text2 ? A.clickable(h('p', { class: 'fr', lang: 'fr' }), c.text2) : null, table,
          h('div', { class: 'stack stack-sm' }, h('div', { class: 'spread' }, h('span', { class: 'small muted' }, 'Dans des phrases'), drillBtn(c.ex, c.t, 'conjugaison-exceptions-' + c.id)), exList(c.ex, c.t))));
      });
      if (sub) setTimeout(() => { const el = A.$('#exc-' + sub); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
    }

    /* ---- negative, interrogative, passive, reflexive ---- */
    function drawTournures() {
      D.CONJ_TOURS.forEach((c) => {
        const head = h('thead', null, h('tr', null, c.cols.map((col) => h('th', null, col[0]))));
        const rows = [0, 1, 2, 3, 4, 5].map((i) => h('tr', null, c.cols.map((col) => (col[1][i] ? sayCell(col[1][i]) : h('td', null, '')))));
        A.add(body, h('section', { class: 'card stack' }, h('h3', { class: 'display', lang: 'fr', style: { fontSize: '1.6rem' } }, c.t), A.clickable(h('p', { class: 'fr', lang: 'fr' }), c.note),
          h('div', { class: 'ctab-wrap' }, h('table', { class: 'ctab' }, head, h('tbody', null, rows)))));
      });
      A.add(body, h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#aide-30' }, 'La négation, page 30'), h('a', { class: 'btn sm', href: '#aide-31' }, 'L’interrogation, page 31'), h('a', { class: 'btn sm', href: '#aide-27' }, 'Le passif, page 27'), h('a', { class: 'btn sm', href: '#aide-25' }, 'Les verbes pronominaux, page 25')));
    }

    function draw() {
      tabs.forEach((b, i) => b.classList.toggle('on', TABS[i][0] === tab));
      A.clear(body);
      ({ temps: drawTemps, groupes: drawGroupes, exceptions: drawExceptions, tournures: drawTournures })[tab]();
    }
    A.add(root, h('div', { class: 'stack stack-lg' },
      h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Conjugaison'),
        h('p', { class: 'lede' }, 'Tous les temps aux six personnes, les familles de verbes avec leurs modèles, et les exceptions qui reviennent sans cesse. Chaque tableau se lit à voix haute.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#conjugueur' }, A.icon('search'), h('span', null, 'Conjuguer un verbe')), h('a', { class: 'btn', href: '#frise' }, A.icon('clock'), h('span', null, 'Frise des temps')), h('a', { class: 'btn', href: '#jeu-sprint' }, A.icon('game'), h('span', null, 'Sprint de conjugaison')),
          h('span', { class: 'small muted' }, 'Les verbes à connaître par cœur :'), D.CONJ_TOP.slice(0, 14).map(verbChip))),
      h('div', { class: 'tabs' }, tabs), body));
    draw();
  }, 'conjugaison');

  /* ====================== Vocabulaire ====================== */
  const BUILD_CHIPS = [['à', 'à'], ['de', 'de'], ['en', 'en'], ['dans', 'dans'], ['sur', 'sur'], ['avec', 'avec'], ['pour', 'pour'], ['par', 'par'], ['contre', 'contre'], ['que', 'que'], ['inf', '+ infinitif'], ['subj', '+ subjonctif']];
  let exIndex = null; // entry id -> sentences of the site that use it
  function examplesOf(e) {
    if (!exIndex) {
      exIndex = new Map();
      A.corpus.forEach((s) => { const an = A.analyze(L.typo(s.fr)), seen = new Set(); an.info.forEach((f) => { [f.lex && !f.lex.guess ? f.lex.e : null, f.ex ? f.ex.e : null].forEach((x) => { if (x && !seen.has(x.id)) { seen.add(x.id); if (!exIndex.has(x.id)) exIndex.set(x.id, []); exIndex.get(x.id).push(s); } }); }); });
    }
    return (exIndex.get(e.id) || []).slice().sort((a, b) => a.fr.length - b.fr.length).slice(0, 3);
  }
  function entryCard(e) {
    const more = h('div', { class: 'stack stack-sm', hidden: true });
    let filled = false;
    const kb = A.ibtn('Garder ce mot', 'keep', () => { if (A.keepWord(e)) kb.classList.add('on'); }, 'sm' + (A.deck.has('m' + L.sid(X.label(e))) ? ' on' : ''));
    const open = () => {
      more.hidden = !more.hidden;
      if (filled || more.hidden) return;
      filled = true;
      const ex = examplesOf(e);
      A.add(more, ex.length ? h('div', null, ex.map((s) => A.sent(s.fr, { size: 'sm' }))) : h('p', { class: 'small muted' }, 'Pas encore de phrase avec ce mot dans le recueil.'),
        h('div', { class: 'row' }, e.p === 'v' && L.conj.verbs.has(e.base) ? h('a', { class: 'btn sm', href: '#conjugueur-' + A.verbSlug(e.h) }, 'Conjuguer') : null,
          A.btn('Des phrases avec ce mot', 'spark', async (ev) => {
            if (!A.ai.ok()) { A.toast(A.ai.msg({ code: 'absent' }), 'err'); return; }
            const slot = h('div'); more.appendChild(slot); ev.currentTarget.hidden = true;
            const r = await A.ai.run(slot, 'Le tuteur écrit trois phrases…', () => A.ai.json('Write 3 natural French sentences (levels A2, B1 and B2) that use « ' + e.h + ' » (' + e.en + ')' + (e.u ? ', each showing one of these constructions: ' + e.u : '') + '. Return ONLY a JSON array of {"fr": sentence, "en": English translation}.', { tier: 'quick', cache: { gcTime: 86400000 } }));
            if (Array.isArray(r)) { r.filter((x) => x && x.fr).slice(0, 4).forEach((x) => slot.appendChild(A.sent(String(x.fr), { en: String(x.en || ''), size: 'sm' }))); slot.appendChild(h('p', { class: 'auto' }, 'Phrases écrites par le tuteur.')); }
          }, 'sm ghost')));
    };
    return h('div', { class: 'ventry' }, h('div', { class: 'ventry-head' }, h('button', { type: 'button', class: 'ventry-open', 'aria-label': 'Voir des phrases avec ce mot', title: 'Voir des phrases', onclick: open }, A.icon('plus', 16)), h('div', { style: { flex: '1', minWidth: '0' } }, A.lexBlock(e)), kb), more);
  }

  A.route('vocabulaire', (root, arg, st) => {
    if (arg === 'quiz') return quiz(root, st);
    A.crumbs('Vocabulaire');
    const state = { q: st.q || '', g: st.g || '', b: st.b || '', basic: !!st.q, shown: 40 };
    const input = h('input', { type: 'search', value: state.q, lang: 'fr', placeholder: 'Un mot français ou anglais : souvenir, besoin, to miss, although…', 'aria-label': 'Chercher dans le vocabulaire' });
    const list = h('div', { class: 'stack stack-sm' }), info = h('span', { class: 'small muted' });
    const moreBtn = A.btn('Afficher plus', 'plus', () => { state.shown += 40; draw(); }, 'ghost');
    let cur = [];
    function match() {
      const n = L.deaccent(state.q.toLowerCase().trim());
      const has = (s) => L.deaccent(String(s).toLowerCase()).indexOf(n) >= 0;
      let out = X.entries.filter((e) => e.p !== 'np' && (!state.g || X.groupOf(e) === state.g) && (!state.b || X.builds(e).indexOf(state.b) >= 0) && (state.basic || n || state.b || !e.b));
      if (n) {
        const forms = new Set(X.find(state.q.trim()).map((x) => x.e.id)); L.conj.lookup(state.q.trim().toLowerCase()).slice(0, 3).forEach((r) => { const ve = X.verbEntry(r.inf); if (ve) forms.add(ve.id); });
        out = out.filter((e) => forms.has(e.id) || has(e.h) || has(e.en));
        const rank = (e) => (forms.has(e.id) ? 0 : L.deaccent(e.h.toLowerCase()) === n ? 0 : L.deaccent(e.h.toLowerCase()).indexOf(n) === 0 ? 1 : has(e.h) ? 2 : 3);
        out.sort((a, b) => rank(a) - rank(b) || a.h.localeCompare(b.h, 'fr'));
      } else out.sort((a, b) => a.h.replace(/^(se |s['’])/, '').localeCompare(b.h.replace(/^(se |s['’])/, ''), 'fr'));
      return out;
    }
    function draw() {
      cur = match();
      A.clear(list);
      cur.slice(0, state.shown).forEach((e) => list.appendChild(entryCard(e)));
      if (!cur.length) list.appendChild(h('p', { class: 'muted' }, 'Rien trouvé. Dans une phrase du site, touchez un mot : le tuteur peut l’analyser, et des dictionnaires sont à un lien.'));
      info.textContent = cur.length.toLocaleString('fr-FR') + ' entrée' + (cur.length > 1 ? 's' : '');
      moreBtn.hidden = cur.length <= state.shown;
    }
    const gChips = X.GROUPS.map((g) => h('button', { type: 'button', class: 'chip' + (state.g === g[0] ? ' on' : ''), onclick: () => { state.g = state.g === g[0] ? '' : g[0]; gChips.forEach((c, i) => c.classList.toggle('on', X.GROUPS[i][0] === state.g)); state.shown = 40; draw(); } }, g[1]));
    const bChips = BUILD_CHIPS.map((b) => h('button', { type: 'button', class: 'chip' + (state.b === b[0] ? ' on' : ''), lang: 'fr', onclick: () => { state.b = state.b === b[0] ? '' : b[0]; bChips.forEach((c, i) => c.classList.toggle('on', BUILD_CHIPS[i][0] === state.b)); state.shown = 40; draw(); } }, b[1]));
    const basicBtn = h('button', { type: 'button', class: 'chip' + (state.basic ? ' on' : ''), onclick: () => { state.basic = !state.basic; basicBtn.classList.toggle('on', state.basic); draw(); } }, 'avec les mots de base');
    let t = null; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = input.value; state.shown = 40; draw(); }, 160); });
    const n = X.entries.filter((e) => e.p !== 'np').length;
    A.add(root, h('div', { class: 'stack' }, h('h1', { class: 'title' }, 'Vocabulaire'),
      h('p', { class: 'lede' }, n.toLocaleString('fr-FR') + ' mots et expressions du site, avec leur sens en anglais, leur genre, leurs formes et surtout leurs constructions : quel petit mot vient après, à, de, que, et avec quel mode.'),
      input,
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Nature'), gChips, basicBtn),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Se construit avec'), bChips),
      h('div', { class: 'spread' }, info, h('div', { class: 'row' },
        A.btn('Quiz : le sens', 'game', () => A.go('vocabulaire-quiz', { ids: cur.slice(0, 400).map((e) => e.id), back: 'vocabulaire', title: 'Vocabulaire' }), 'sm pri'),
        A.btn('Quiz : quelle préposition ?', 'game', () => A.go('vocabulaire-quiz', { mode: 'prep', ids: cur.slice(0, 1500).map((e) => e.id), back: 'vocabulaire', title: 'Prépositions' }), 'sm'))),
      h('p', { class: 'small muted' }, 'qqn = quelqu’un (someone), qqch = quelque chose (something), inf. = infinitif, ind. = indicatif, subj. = subjonctif. Le signe + ouvre une entrée sur des phrases.'),
      list, h('div', null, moreBtn)));
    draw();
  }, 'vocabulaire');

  /* ---- quizzes: the meaning of a word; the preposition a word takes ---- */
  const PREPS = { 'à': 'à', au: 'à', aux: 'à', de: 'de', "d'": 'de', du: 'de', des: 'de', en: 'en', dans: 'dans', sur: 'sur', avec: 'avec', pour: 'pour', par: 'par', contre: 'contre', chez: 'chez', vers: 'vers' };
  const PREP_CHOICES = ['à', 'de', 'sur', 'en', 'avec', 'pour', 'par', 'contre', 'dans'];
  function prepItems(entries) {
    const out = [];
    entries.forEach((e) => {
      if (e.p !== 'v' && e.p !== 'adj' && e.p !== 'loc') return;
      const head = X.norm(e.h), bare = head.replace(/^(se |s')/, '');
      X.usage(e).forEach((u) => {
        const un = X.norm(u).replace(/\(.*?\)/g, '').trim();
        let rest = null;
        [head, 'être ' + head, bare].forEach((hd) => { if (rest == null && un.indexOf(hd + ' ') === 0) rest = un.slice(hd.length + 1); });
        if (rest == null) return;
        const w = rest.split(/\s+/)[0];
        let ans = null, tail = rest;
        if (PREPS[w]) { ans = PREPS[w]; tail = rest.slice(w.length).trim(); if (w === 'au' || w === 'du') tail = 'le ' + tail; if (w === 'aux' || w === 'des') tail = 'les ' + tail; }
        else if (/^(qqn|qqch|\+ inf)/.test(rest) && /no preposition/.test(u)) { ans = '—'; }
        if (!ans || !/^(qqn|qqch|\+ inf|le |la |les |l')/.test(tail)) return;
        out.push({ e: e, lead: (e.p === 'adj' ? 'être ' : '') + e.h, tail: tail.split(' · ')[0], ans: ans, full: u });
      });
    });
    return out;
  }
  function quiz(root, st) {
    A.crumbs(['Vocabulaire', 'vocabulaire'], 'Quiz');
    const mode = st.mode === 'prep' ? 'prep' : 'sens';
    let pool = (st.ids || []).map((id) => X.entries[id]).filter(Boolean);
    if (!pool.length) pool = X.entries.filter((e) => e.p !== 'np');
    const all = X.entries.filter((e) => e.p !== 'np');
    const items = mode === 'prep' ? A.shuffle(prepItems(pool)).slice(0, 12) : A.shuffle(pool.filter((e) => !e.synth)).slice(0, 10).map((e) => ({ e: e }));
    const box = h('div', { class: 'drill stack' });
    let k = 0, ok = 0; const missed = [];
    function next() {
      A.clear(box);
      if (k >= items.length) {
        A.add(box, h('p', { class: 'kicker' }, st.title || 'Quiz'), h('div', { class: 'score' }, ok + ' sur ' + items.length),
          missed.length ? h('div', { class: 'stack stack-sm' }, h('p', { class: 'muted' }, 'À revoir :'), A.vocabList(missed, { flat: true })) : h('p', { class: 'muted' }, 'Sans faute.'),
          h('div', { class: 'row' }, A.btn('Recommencer', 'redo', () => A.go('vocabulaire-quiz', st), 'pri'), missed.length ? A.btn('Garder les mots manqués', 'keep', () => { missed.forEach((e) => A.deck.add({ id: 'm' + L.sid(X.label(e)), k: 'mot', fr: X.label(e), en: e.en, ctx: '', u: e.u || '' })); A.toast('Mots gardés dans le carnet'); }) : null, h('a', { class: 'btn ghost', href: '#' + (st.back || 'vocabulaire') }, 'Revenir')));
        A.progress.step('jeu');
        return;
      }
      const it = items[k], e = it.e;
      let choices, right, promptEl;
      if (mode === 'prep') {
        right = it.ans;
        choices = A.shuffle([right].concat(A.shuffle(PREP_CHOICES.concat(['—']).filter((x) => x !== right)).slice(0, 3)));
        promptEl = h('div', { class: 'stack stack-sm' }, h('p', { class: 'target', lang: 'fr' }, L.typo(it.lead), ' ', h('span', { class: 'blank' }, '…'), ' ', L.typo(it.tail)), h('p', { class: 'en' }, e.en), h('p', { class: 'small muted' }, 'Quel petit mot vient ici ? Le tiret veut dire : rien, la suite vient directement.'));
      } else {
        right = e.en;
        const same = all.filter((x) => x !== e && X.groupOf(x) === X.groupOf(e) && x.en !== e.en);
        choices = A.shuffle([right].concat(A.shuffle(same).slice(0, 3).map((x) => x.en)));
        promptEl = h('div', { class: 'stack stack-sm' }, h('p', { class: 'target', lang: 'fr' }, L.typo(X.label(e))), h('div', null, A.btn('Écouter', 'play', () => A.voice.say(e.h, { entry: e, head: true }), 'sm ghost')));
      }
      const fb = h('div', { class: 'stack stack-sm' });
      const btns = choices.map((c) => h('button', { type: 'button', class: 'choice' + (mode === 'prep' ? ' fr' : ''), lang: mode === 'prep' ? 'fr' : null, onclick: () => {
        if (fb.firstChild) return;
        const good = c === right;
        if (good) ok++; else missed.push(e);
        btns.forEach((b, i) => { b.disabled = true; if (choices[i] === right) b.classList.add('good'); else if (choices[i] === c) b.classList.add('bad'); });
        A.add(fb, h('p', null, h('b', { style: { color: good ? 'var(--good)' : 'var(--warn)' } }, good ? 'Oui. ' : 'Non. '), mode === 'prep' ? h('span', { class: 'fr', lang: 'fr' }, L.typo(it.full)) : null), A.lexBlock(e),
          h('div', null, A.btn(k === items.length - 1 ? 'Voir le résultat' : 'Suivant', 'right', () => { k++; next(); }, 'dark')));
      } }, c));
      A.add(box, h('div', { class: 'spread' }, h('span', { class: 'small muted' }, (st.title ? st.title + ' — ' : '') + (k + 1) + ' sur ' + items.length), h('div', { class: 'meter', style: { width: '160px' } }, h('i', { style: { width: (100 * k / items.length) + '%' } }))),
        promptEl, h('div', { class: 'choices' }, btns), fb);
    }
    A.add(root, h('div', { class: 'stack measure' }, h('h1', { class: 'title' }, mode === 'prep' ? 'Quelle préposition ?' : 'Le sens des mots'), box));
    if (!items.length) { A.add(box, h('p', { class: 'muted' }, 'Pas assez de mots pour ce quiz avec ces filtres.'), h('div', null, h('a', { class: 'btn', href: '#vocabulaire' }, 'Revenir au vocabulaire'))); return; }
    next();
  }
})();
