/* À voix haute — shell: routes, navigation, looks, highlighter, search, start-up */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data, h = A.h;

  /* ---------- looks ---------- */
  const LOOKS = [['auto', 'Automatique'], ['ciel', 'Ciel'], ['nuit', 'Nuit'], ['defile', 'Défilé']];
  A.LOOKS = LOOKS;
  A.applyLook = function () {
    const root = document.documentElement, pref = A.store.get('prefs').look || 'auto';
    let look = pref;
    if (pref === 'auto') {
      const host = root.getAttribute('data-theme');
      look = host === 'dark' || (host !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'nuit' : 'ciel';
    }
    if (look === 'ciel') root.removeAttribute('data-look'); else root.setAttribute('data-look', look);
  };
  try { new MutationObserver(() => A.applyLook()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* no observer */ }
  if (window.matchMedia) { try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => A.applyLook()); } catch (e) { /* old browser */ } }

  /* ---------- routes ---------- */
  A.routes = {};
  A.route = (name, fn, section) => { A.routes[name] = { fn: fn, section: section || name }; };
  const leave = [];
  A.onLeave = (fn) => { leave.push(fn); };
  A.go = function (hash, state) { A.routeState = state || null; if (location.hash === '#' + hash) render(); else location.hash = hash; };
  function parse() {
    let raw = '';
    try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { raw = ''; }
    if (!raw) return ['accueil', ''];
    const names = Object.keys(A.routes).sort((a, b) => b.length - a.length);
    for (const n of names) { if (raw === n) return [n, '']; if (raw.indexOf(n + '-') === 0) return [n, raw.slice(n.length + 1)]; }
    return ['accueil', ''];
  }
  let view = null, crumbs = null, navEl = null;
  A.crumbs = function () {
    A.clear(crumbs);
    Array.from(arguments).forEach((c, i) => { if (i) crumbs.appendChild(document.createTextNode('/')); crumbs.appendChild(Array.isArray(c) ? h('a', { href: '#' + c[1] }, c[0]) : h('span', null, c)); });
  };
  function render() {
    while (leave.length) { try { leave.pop()(); } catch (e) { /* ignore */ } }
    A.voice.stop();
    if (A.closeInspector) A.closeInspector();
    const pr = parse(), r = A.routes[pr[0]], st = A.routeState || {};
    A.routeState = null;
    A.clear(view); A.clear(crumbs);
    window.scrollTo(0, 0);
    try { r.fn(view, pr[1], st); }
    catch (e) { console.error(e); view.appendChild(h('div', { class: 'card' }, h('h2', null, 'Cette page n’a pas pu s’afficher'), h('p', { class: 'muted' }, 'Revenez à l’accueil et réessayez.'), h('a', { class: 'btn', href: '#accueil' }, 'Accueil'))); }
    A.$$('a', navEl).forEach((a) => a.classList.toggle('on', a.dataset.sec === r.section));
  }
  A.rerender = render;

  /* ---------- shell ---------- */
  const NAV = [['accueil', 'Accueil', 'home'], ['aide', 'Aide-mémoire', 'book'], ['conjugaison', 'Conjugaison', 'verb'], ['vocabulaire', 'Vocabulaire', 'words'], ['mondes', 'Mondes', 'globe'], ['atelier', 'Atelier', 'game'], ['examen', 'Salle d’examen', 'exam'], ['mediatheque', 'Médiathèque', 'media'], ['carnet', 'Carnet', 'note'], ['portrait', 'Mon portrait', 'user']];
  function shell() {
    const app = A.$('#app');
    navEl = h('nav', { class: 'nav', 'aria-label': 'Navigation principale' }, NAV.map((n) => h('a', { href: '#' + n[0], 'data-sec': n[0] }, A.icon(n[2], 20), h('span', null, n[1]), n[0] === 'carnet' ? h('span', { class: 'count', hidden: true, id: 'due-count' }) : null)));
    const sync = h('div', { class: 'sync', id: 'sync' });
    const rail = h('header', { class: 'rail' }, h('a', { class: 'brand', href: '#accueil' }, 'À voix haute', h('small', null, 'le français, de A1 à C2')), navEl,
      h('div', { class: 'rail-foot' }, h('a', { class: 'btn sm ghost', href: '#reglages' }, A.icon('gear'), h('span', null, 'Réglages')), sync));
    crumbs = h('div', { class: 'crumbs grow' });
    const hlToggle = h('button', { type: 'button', class: 'btn sm ghost', style: { border: '0', padding: '4px 6px', background: 'none' }, 'aria-pressed': 'false', title: 'Surligneur : touchez ensuite des mots', onclick: () => setHl(!A.hl.on) }, A.icon('pen'), h('span', null, 'Surligner'));
    const dots = [1, 2, 3, 4].map((c) => h('button', { type: 'button', class: 'dot c' + c, 'aria-label': 'Couleur ' + c, onclick: () => { A.hl.color = c; setHl(true); } }));
    const hlbar = h('div', { class: 'hlbar' }, hlToggle, dots);
    function setHl(on) { A.hl.on = on; document.body.classList.toggle('hl-on', on); hlbar.classList.toggle('on', on); hlToggle.setAttribute('aria-pressed', String(on)); dots.forEach((d, i) => d.classList.toggle('on', on && A.hl.color === i + 1)); if (on) A.toast('Surligneur actif : touchez des mots. Touchez « Surligner » pour l’arrêter.'); }
    const lookBtn = A.ibtn('Changer d’allure : Ciel, Nuit, Défilé', 'look', () => {
      const p = A.store.get('prefs'), order = ['ciel', 'nuit', 'defile'];
      const curLook = document.documentElement.getAttribute('data-look') || 'ciel';
      p.look = order[(order.indexOf(curLook) + 1) % order.length]; A.store.save('prefs'); A.applyLook();
      A.toast('Allure : ' + LOOKS.find((l) => l[0] === p.look)[1]);
    });
    const toolbar = h('div', { class: 'toolbar no-print' }, crumbs, A.btn('Chercher', 'search', openPalette, 'sm ghost'), hlbar, lookBtn);
    view = h('main', { id: 'view' });
    A.add(app, rail, h('div', null, toolbar, view));
  }
  function refreshBadges() {
    const el = A.$('#due-count'); if (!el) return;
    const n = A.deck.due().length; el.hidden = !n; el.textContent = n;
    const s = A.$('#sync'); if (s) s.textContent = A.store.synced() ? 'Carnet enregistré dans votre compte' : A.capState === 'absent' ? 'Carnet gardé dans ce navigateur' : 'Carnet gardé ici, synchronisation en attente';
  }
  let badgeT = null;
  A.on('store', () => { clearTimeout(badgeT); badgeT = setTimeout(refreshBadges, 300); });
  let ready = false;
  A.on('synced', () => { A.applyLook(); if (!ready) return; A.mine.all().forEach((m) => A.addCorpus(Object.assign({ mine: true }, m))); refreshBadges(); const p = parse()[0]; if ((p === 'accueil' || p === 'carnet') && !A.$('.insp.open') && !A.$('#view textarea')) render(); });
  A.on('cap', refreshBadges);

  /* ---------- search palette ---------- */
  const STATIC = [['Recueil de phrases', 'phrases', 'outil'], ['Conjugaison : tous les temps', 'conjugaison', 'outil'], ['Conjugaison : les groupes de verbes', 'conjugaison-groupes', 'outil'], ['Conjugaison : les exceptions', 'conjugaison-exceptions', 'outil'], ['Vocabulaire', 'vocabulaire', 'outil'], ['Quiz : quelle préposition ?', 'vocabulaire', 'jeu'], ['Conjugueur', 'conjugueur', 'outil'], ['Frise des temps', 'frise', 'outil'], ['Dire les maths', 'sciences', 'outil'], ['Réglages et test de la voix', 'reglages', 'outil'], ['Carte des idées', 'carte', 'outil'], ['Prise de parole', 'jeu-parole', 'jeu'], ['Sprint de conjugaison', 'jeu-sprint', 'jeu'], ['Pivoter', 'jeu-pivoter', 'jeu'], ['Agrandir une phrase', 'jeu-agrandir', 'jeu'], ['Déplier une phrase longue', 'jeu-deplier', 'jeu'], ['Paires de sons', 'jeu-paires', 'jeu'], ['Lecture à voix haute', 'jeu-lecture', 'jeu']];
  A.search = function (q) {
    const n = L.deaccent(q.toLowerCase().trim()), out = [];
    if (n.length < 2) return out;
    const has = (s) => L.deaccent(String(s).toLowerCase()).indexOf(n) >= 0;
    STATIC.forEach((s) => { if (has(s[0])) out.push({ what: s[2], label: s[0], href: s[1] }); });
    D.AIDE.forEach((p) => { if (has(p.t) || String(p.n) === n) out.push({ what: 'page ' + p.n, label: p.t, href: 'aide-' + p.n }); });
    D.WORLDS.forEach((w) => { if (has(w.fr)) out.push({ what: 'monde', label: w.fr, href: 'monde-' + w.id }); });
    D.DOSSIERS.forEach((d) => { if (has(d.t) || has(d.q) || has(d.g)) out.push({ what: 'dossier', label: d.t, href: 'dossier-' + d.id }); });
    D.FIELDS.forEach((f) => { if (has(f.fr) || has(f.en) || f.terms.some((t) => has(t[0]) || has(t[1]))) out.push({ what: 'sciences', label: f.fr, href: 'sciences-' + f.id }); });
    const vb = L.conj.list.filter((v) => L.deaccent(v).indexOf(n) === 0).slice(0, 4);
    vb.forEach((v) => out.push({ what: 'verbe', label: 'Conjuguer « ' + v + ' »', href: 'conjugueur-' + A.verbSlug(v) }));
    const lk = L.conj.lookup(q.trim().toLowerCase()).slice(0, 2);
    lk.forEach((r) => { if (vb.indexOf(r.inf) < 0) out.push({ what: 'forme', label: q.trim() + ' : ' + L.describe(r) + ' de « ' + r.inf + ' »', href: 'conjugueur-' + A.verbSlug(r.inf) }); });
    D.FEATURES.forEach((f) => { if (has(f.fr)) out.push({ what: 'phrases', label: 'Phrases : ' + f.fr, href: 'phrases', state: { feat: f.id } }); });
    Object.keys(D.CONJ_TENSES).forEach((id) => { if (has(L.TENSES[id].fr)) out.push({ what: 'temps', label: 'Le ' + L.TENSES[id].fr + ' : emploi, formation, exemples', href: 'conjugaison-temps-' + id.toLowerCase() }); });
    if (A.lex.ready) { const seenW = new Set(); A.lex.find(q.trim()).map((x) => x.e).concat(A.lex.entries.filter((e) => e.p !== 'np' && (L.deaccent(e.h.toLowerCase()).indexOf(n) === 0 || (n.length > 3 && has(e.en))))).slice(0, 6).forEach((e) => { if (seenW.has(e.id)) return; seenW.add(e.id); out.push({ what: 'mot', label: A.lex.label(e) + ' : ' + e.en, href: 'vocabulaire', state: { q: e.h } }); }); }
    D.MEDIA.forEach((m) => { if (has(m.t) || has(m.note)) out.push({ what: 'média', label: m.t, href: 'mediatheque', state: { q: q } }); });
    let k = 0;
    for (const s of A.corpus) { if (k >= 8) break; if (has(s.fr) || has(s.en) || s.tags.some(has)) { out.push({ what: s.lv || 'phrase', label: L.typo(s.fr), sentence: s }); k++; } }
    return out.slice(0, 40);
  };
  function openPalette() {
    const res = h('div', { class: 'pal-res' }), input = h('input', { type: 'search', placeholder: 'Un mot, une forme de verbe, un point de grammaire, un sujet…', 'aria-label': 'Chercher dans tout le site', autocomplete: 'off' });
    const back = h('div', { class: 'pal-back', onclick: (e) => { if (e.target === back) close(); } }, h('div', { class: 'pal', role: 'dialog', 'aria-label': 'Recherche' }, input, res));
    let items = [], sel = 0;
    function close() { back.remove(); document.removeEventListener('keydown', onKey, true); }
    function pick(it) { close(); if (it.sentence) A.inspect(it.sentence, -1); else A.go(it.href, it.state); }
    function draw() {
      A.clear(res);
      if (!items.length) { res.appendChild(h('p', { class: 'muted small', style: { padding: '14px 18px' } }, input.value.trim().length < 2 ? 'Essayez : subjonctif, vinrent, se souvenir, besoin, Galois, yoga, lettre de motivation.' : 'Rien trouvé. Essayez un autre mot.')); return; }
      items.forEach((it, i) => res.appendChild(h('a', { href: '#', class: i === sel ? 'on' : '', onclick: (e) => { e.preventDefault(); pick(it); } }, h('span', { class: 'what' }, it.what), h('span', { lang: 'fr' }, it.label))));
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); pick(items[sel]); }
    }
    input.addEventListener('input', () => { items = A.search(input.value); sel = 0; draw(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back); draw(); input.focus();
  }
  A.openPalette = openPalette;
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { if (!A.$('.pal-back')) { e.preventDefault(); openPalette(); } }
  });

  /* ---------- start ---------- */
  async function boot() {
    A.applyLook();
    shell();
    view.appendChild(h('p', { class: 'wait' }, h('span', { class: 'dots' }), 'Ouverture du carnet…'));
    try {
      const pre = window.AVH_DATA || {};
      const got = await Promise.all([pre.aide || fetch('data/aide.json').then((r) => r.json()), pre.mondes || fetch('data/mondes.json').then((r) => r.json()), L.conj.load()]);
      D.AIDE = got[0].pages; D.DOSSIERS = got[1].dossiers;
      if (pre.lex) A.lex.ingest(pre.lex);
    } catch (e) {
      console.error(e); A.clear(view);
      view.appendChild(h('div', { class: 'card' }, h('h2', null, 'Les données n’ont pas pu être chargées'), h('p', { class: 'muted' }, 'Rechargez la page. Si le problème continue, la connexion est peut-être coupée.')));
      return;
    }
    D.AIDE.forEach((p) => p.s.forEach((s) => A.addCorpus({ fr: s.fr, en: s.en, tags: s.tags, lv: s.lv, pg: p.n })));
    A.mine.all().forEach((m) => A.addCorpus(Object.assign({ mine: true }, m)));
    D.DOSSIER_BY_ID = {}; D.DOSSIERS.forEach((d) => { D.DOSSIER_BY_ID[d.id] = d; });
    window.addEventListener('hashchange', render);
    ready = true;
    render(); refreshBadges();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
