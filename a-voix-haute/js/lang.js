/* À voix haute — language engine: typography, tokens, comparison, conjugation, tenses, approximate prosody */
(function () {
  'use strict';
  const A = (typeof window !== 'undefined' ? window : globalThis).AVH || ((typeof window !== 'undefined' ? window : globalThis).AVH = {});
  const L = (A.lang = {});

  /* French typography for display: curly apostrophes and narrow no-break spaces */
  L.typo = (s) => String(s).replace(/'/g, '’').replace(/ ([;:!?»])/g, ' $1').replace(/« /g, '« ');
  L.norm = (s) => String(s).toLowerCase().replace(/[’`´]/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .replace(/[^\p{L}\p{N}' -]/gu, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  L.deaccent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  L.sid = (s) => { const n = L.norm(s); let h = 5381; for (let i = 0; i < n.length; i++) h = ((h << 5) + h + n.charCodeAt(i)) >>> 0; return 's' + h.toString(36) + n.length.toString(36); };
  L.countWords = (s) => (String(s).trim().match(/\S+/g) || []).length; // the exams count space-separated groups

  /* ---- tokens ---- */
  const CLITIC = /^(je|tu|il|elle|on|nous|vous|ils|elles|ce|moi|toi|le|la|les|lui|leur|y|en|t)$/i;
  const WHOLE = /^(aujourd['’]hui|quelqu['’]une?|presqu['’]île|peut-être|est-ce|c['’]est-à-dire|vis-à-vis|après-midi|rendez-vous|week-end)$/i;
  L.tokens = function (s) {
    const out = [];
    const re = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*['’]?/gu;
    let m;
    while ((m = re.exec(s))) {
      const chunk = m[0], base = m.index;
      if (WHOLE.test(chunk)) { out.push({ t: chunk, a: base, b: base + chunk.length }); continue; }
      let cur = '', start = base;
      for (let i = 0; i < chunk.length; i++) {
        const ch = chunk[i];
        if ((ch === "'" || ch === '’') && /^(aujourd|quelqu)$/i.test(cur) && /^(hui|une?)(?![\p{L}])/iu.test(chunk.slice(i + 1))) cur += ch; // aujourd'hui, quelqu'un inside « d'aujourd'hui »
        else if (ch === "'" || ch === '’') { cur += ch; out.push({ t: cur, a: start, b: base + i + 1 }); cur = ''; start = base + i + 1; }
        else if (ch === '-') {
          const nxt = chunk.slice(i + 1).split(/['’-]/)[0];
          if (CLITIC.test(nxt) || /^t$/i.test(cur)) { if (cur) out.push({ t: cur, a: start, b: base + i }); cur = ''; start = base + i + 1; }
          else cur += ch;
        } else cur += ch;
      }
      if (cur) out.push({ t: cur, a: start, b: start + cur.length });
    }
    return out;
  };
  L.sentences = function (text) {
    const out = []; const re = /[^.!?…]+(?:[.!?…]+(?:\s*»)?|$)/g; let m;
    while ((m = re.exec(text))) { const t = m[0].trim(); if (t.length > 1) out.push(t); }
    return out;
  };

  /* ---- comparing what was said with the target ---- */
  const NUM = { '0': 'zéro', '1': 'un', '2': 'deux', '3': 'trois', '4': 'quatre', '5': 'cinq', '6': 'six', '7': 'sept', '8': 'huit', '9': 'neuf', '10': 'dix', '11': 'onze', '12': 'douze', '13': 'treize', '14': 'quatorze', '15': 'quinze', '16': 'seize', '20': 'vingt', '30': 'trente', '100': 'cent', '1000': 'mille' };
  const stem = (w) => { const d = L.deaccent(w); const r = d.replace(/(?:ent|es|e|s|x|t|d)+$/, ''); return r.length > 1 ? r : d; };
  function same(a, b) {
    if (a === b) return 2;
    a = NUM[a] || a; b = NUM[b] || b;
    if (a === b || L.deaccent(a) === L.deaccent(b)) return 2;
    if (a.length > 2 && b.length > 2 && stem(a) === stem(b)) return 1; // homophone-like endings (parle / parles / parlent)
    return 0;
  }
  L.diff = function (target, heard) {
    const t = L.norm(target).split(' ').filter(Boolean), h = L.norm(heard).split(' ').filter(Boolean);
    const n = t.length, m = h.length, dp = [];
    for (let i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = same(t[i], h[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const marks = new Array(n).fill(0); let i = 0, j = 0;
    while (i < n && j < m) {
      const k = same(t[i], h[j]);
      if (k) { marks[i] = k; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
    }
    const hit = marks.filter(Boolean).length;
    return { words: t, marks: marks, heard: h, score: n ? Math.round((100 * hit) / n) : 0 };
  };

  /* ---- conjugation ---- */
  const SLOTS = { W: [0, 1], P: [1, 6], I: [7, 6], J: [13, 6], F: [19, 6], C: [25, 6], S: [31, 6], T: [37, 6], Y: [43, 3], G: [46, 1], K: [47, 4] };
  const C = (L.conj = { ready: false, verbs: new Map(), byPrefix: new Map(), list: [], pats: [] });
  C.ingest = function (d) {
    C.pats = d.pats.map((p) => p.split(','));
    for (const v of d.verbs) {
      const k = v.lastIndexOf(':'), pre = v.slice(0, k), pi = +v.slice(k + 1);
      const inf = pre + (C.pats[pi][0] === '~' ? '' : C.pats[pi][0]);
      C.verbs.set(inf, [pre, pi]);
      if (!C.byPrefix.has(pre)) C.byPrefix.set(pre, []);
      C.byPrefix.get(pre).push(inf);
    }
    C.list = Array.from(C.verbs.keys()).sort((a, b) => a.localeCompare(b, 'fr'));
    C.ready = true;
    if (A.emit) A.emit('conj');
    return C;
  };
  C.load = function () {
    if (C._p) return C._p;
    const pre = (typeof window !== 'undefined' && window.AVH_DATA) || {};
    if (pre.conj) { C._p = Promise.resolve(C.ingest(pre.conj)); return C._p; }
    C._p = fetch('data/conj.json').then((r) => r.json()).then(C.ingest).catch((e) => { C._p = null; throw e; });
    return C._p;
  };
  /* The source data keeps one paradigm per verb; these are the everyday forms it leaves out. */
  const six = (stem, ends) => ends.split(' ').map((e) => stem + e);
  const ALT = {
    pouvoir: { P: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'] },
    taire: { P: ['tais', 'tais', 'tait', 'taisons', 'taisez', 'taisent'] },
    résoudre: { K: ['résolu', 'résolus', 'résolue', 'résolues'] },
    devoir: { K: ['dû', 'dus', 'due', 'dues'] }, croître: { K: ['crû', 'crus', 'crue', 'crues'] }, inclure: { K: ['inclus', 'inclus', 'incluse', 'incluses'] }, plaire: { K: ['plu', 'plu', 'plu', 'plu'] },
    asseoir: { P: ['assieds', 'assieds', 'assied', 'asseyons', 'asseyez', 'asseyent'], I: six('assey', 'ais ais ait ions iez aient'), F: six('assiér', 'ai as a ons ez ont'), C: six('assiér', 'ais ais ait ions iez aient'), S: six('assey', 'e es e ions iez ent'), Y: ['assieds', 'asseyons', 'asseyez'], G: ['asseyant'] }
  };
  C.forms = function (inf, raw) {
    const v = C.verbs.get(inf); if (!v) return null;
    const f = C.pats[v[1]].map((s) => (s === '~' ? '' : v[0] + s)), o = {};
    for (const k in SLOTS) o[k] = f.slice(SLOTS[k][0], SLOTS[k][0] + SLOTS[k][1]);
    if (!raw && ALT[inf]) Object.assign(o, ALT[inf]);
    return o;
  };
  const FREQ = ['être', 'avoir', 'faire', 'dire', 'pouvoir', 'aller', 'voir', 'savoir', 'vouloir', 'venir', 'devoir', 'falloir', 'prendre', 'trouver', 'donner', 'parler', 'mettre', 'passer', 'comprendre', 'croire', 'penser', 'aimer', 'rester', 'tenir', 'partir', 'sortir', 'vivre', 'connaître', 'lire', 'écrire', 'suivre', 'apprendre', 'attendre', 'entendre', 'rendre', 'répondre', 'ouvrir', 'finir', 'travailler', 'étudier', 'devenir', 'revenir', 'sentir', 'plaire', 'paraître', 'recevoir', 'boire', 'courir', 'dormir', 'servir', 'permettre', 'produire', 'réduire', 'construire', 'peindre', 'craindre', 'rejoindre', 'naître', 'mourir'];
  const TPRI = 'PKIFCSYWGJT';
  const memo = new Map();
  C.lookup = function (word) {
    if (!C.ready) return [];
    const w = String(word).toLowerCase().replace(/’/g, "'").replace(/'$/, '');
    if (memo.has(w)) return memo.get(w);
    const out = C._lookup(w);
    if (memo.size > 8000) memo.clear();
    memo.set(w, out);
    return out;
  };
  C._lookup = function (w) {
    const res = [], seen = new Set();
    for (let i = 0; i <= w.length; i++) {
      const infs = C.byPrefix.get(w.slice(0, i));
      if (!infs) continue;
      for (const inf of infs) {
        const f = C.forms(inf, true);
        for (const k in f) for (let p = 0; p < f[k].length; p++) {
          if (f[k][p] === w) { const key = inf + k + p; if (!seen.has(key)) { seen.add(key); res.push({ inf: inf, t: k, p: p }); } }
        }
      }
    }
    for (const inf in ALT) { const f = C.forms(inf); for (const k in ALT[inf]) for (let p = 0; p < f[k].length; p++) if (f[k][p] === w) { const key = inf + k + p; if (!seen.has(key)) { seen.add(key); res.push({ inf: inf, t: k, p: p }); } } }
    if (!res.length && !C._alt) { // paie = paye, essaie = essaye
      const w2 = w.replace(/ai(e|es|ent|era|erai|eras|erons|erez|eront|erais|erait|erions|eriez|eraient)$/, 'ay$1');
      if (w2 !== w) { C._alt = true; try { return C._lookup(w2); } finally { C._alt = false; } }
    }
    const rank = (r) => { const fi = FREQ.indexOf(r.inf); return (fi < 0 ? 500 : fi) * 20 + TPRI.indexOf(r.t); };
    return res.sort((a, b) => rank(a) - rank(b));
  };
  const ETRE = new Set(['aller', 'venir', 'arriver', 'partir', 'entrer', 'rentrer', 'sortir', 'monter', 'descendre', 'naître', 'mourir', 'rester', 'tomber', 'retourner', 'devenir', 'revenir', 'parvenir', 'intervenir', 'survenir', 'décéder', 'repartir']);
  const H_ASP = /^(haïr|hurler|heurter|hanter|harceler|hausser|hisser|hocher|huer|hâter|haleter|happer|hacher|hennir|héler|hérisser)/;
  C.usesEtre = (inf) => ETRE.has(inf);
  const PERS = ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'];
  const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se'];
  const vowel = (w, inf) => /^[aeiouyàâäéèêëîïôöùûüœh]/i.test(w) && !(/^h/i.test(w) && H_ASP.test(inf || ''));
  L.PERS = PERS;
  L.subject = function (p, form, inf, o) {
    o = o || {};
    let s = PERS[p];
    if (o.agree && p === 2) s = o.fem ? 'elle' : 'il';
    if (o.agree && p === 5) s = o.fem ? 'elles' : 'ils';
    if (o.pron) { const r = REFL[p]; const el = vowel(form, inf) && /e$/.test(r); return (p === 0 ? 'je ' : s + ' ') + (el ? r.slice(0, -1) + '’' : r + ' '); }
    if (p === 0 && vowel(form, inf)) return 'j’';
    return s + ' ';
  };
  /* Full table: every tense, six persons. opt: {pron, fem} */
  C.table = function (inf, opt) {
    opt = opt || {};
    const f = C.forms(inf); if (!f) return null;
    const etre = opt.pron || ETRE.has(inf);
    const aux = C.forms(etre ? 'être' : 'avoir');
    const pp = (p) => { const K = f.K; if (!etre) return K[0]; const plural = p >= 3; return opt.fem ? (plural ? K[3] : K[2]) : (plural ? K[1] : K[0]); };
    const simple = (id) => f[id].map((x, p) => (x ? { s: L.subject(p, x, inf, opt), v: x } : null));
    const optC = etre ? Object.assign({}, opt, { agree: true }) : opt;
    const comp = (auxId) => aux[auxId].map((a, p) => ({ s: L.subject(p, a, etre ? 'être' : 'avoir', optC), v: a + ' ' + pp(p) }));
    const que = (rows) => rows.map((r) => (r ? { s: (/^[aeiouyj]/i.test(r.s) && /^(il|elle|ils|elles|on)/.test(r.s) ? 'qu’' : 'que ') + r.s, v: r.v } : null));
    const aller = C.forms('aller').P, venir = C.forms('venir').P;
    const infForm = (opt.pron ? (vowel(inf, inf) ? 's’' : 'se ') : '') + inf;
    const refl = (p) => { if (!opt.pron) return ''; const r = REFL[p]; return vowel(inf, inf) && /e$/.test(r) ? r.slice(0, -1) + '’' : r + ' '; };
    const imp = [1, 3, 4].map((p, i) => (f.Y[i] ? { s: '(' + PERS[p].split(' ')[0] + ') ', v: f.Y[i] + (opt.pron ? '-' + ['toi', 'nous', 'vous'][i] : '') } : null));
    return [
      { id: 'P', mood: 'Indicatif', rows: simple('P') }, { id: 'PC', mood: 'Indicatif', rows: comp('P') },
      { id: 'I', mood: 'Indicatif', rows: simple('I') }, { id: 'PQP', mood: 'Indicatif', rows: comp('I') },
      { id: 'F', mood: 'Indicatif', rows: simple('F') }, { id: 'FA', mood: 'Indicatif', rows: comp('F') },
      { id: 'FP', mood: 'Périphrases', rows: aller.map((a, p) => ({ s: L.subject(p, a, 'aller'), v: a + ' ' + refl(p) + inf })) },
      { id: 'PR', mood: 'Périphrases', rows: venir.map((a, p) => ({ s: L.subject(p, a, 'venir'), v: a + (vowel(refl(p) || inf, inf) ? ' d’' : ' de ') + refl(p) + inf })) },
      { id: 'C', mood: 'Conditionnel', rows: simple('C') }, { id: 'CP', mood: 'Conditionnel', rows: comp('C') },
      { id: 'S', mood: 'Subjonctif', rows: que(simple('S')) }, { id: 'SP', mood: 'Subjonctif', rows: que(comp('S')) },
      { id: 'Y', mood: 'Impératif', rows: imp },
      { id: 'J', mood: 'Littéraire', rows: simple('J') }, { id: 'T', mood: 'Littéraire', rows: que(simple('T')) },
      { id: 'NF', mood: 'Formes non conjuguées', rows: [{ s: 'infinitif ', v: infForm }, { s: 'infinitif passé ', v: (etre ? (opt.pron ? 's’être ' : 'être ') : 'avoir ') + f.K[opt.fem && etre ? 2 : 0] }, { s: 'participe présent ', v: f.G[0] }, { s: 'gérondif ', v: 'en ' + (opt.pron ? refl(2) : '') + f.G[0] }, { s: 'participe passé ', v: f.K.filter((x, i, a) => x && a.indexOf(x) === i).join(', ') }] }
    ];
  };
  /* One conjugated form for a drill: tense ids as in the table */
  C.one = function (inf, tid, p, opt) {
    const tb = C.table(inf, opt); if (!tb) return null;
    const blk = tb.find((b) => b.id === tid); if (!blk || !blk.rows[p]) return null;
    return blk.rows[p];
  };

  /* ---- tenses: names, colour family, time markers, cheatsheet page ---- */
  L.TENSES = {
    P: { fr: 'présent', en: 'present', fam: 'pres', pg: 10, how: 'radical + terminaisons du présent', mk: ['maintenant', 'en ce moment', 'aujourd\'hui', 'tous les jours', 'd\'habitude', 'depuis deux ans'] },
    PC: { fr: 'passé composé', en: 'completed past', fam: 'past', pg: 12, how: 'avoir / être au présent + participe passé', mk: ['hier', 'ce matin', 'la semaine dernière', 'il y a deux jours', 'soudain', 'un jour', 'déjà', 'pas encore'] },
    I: { fr: 'imparfait', en: 'ongoing / habitual past', fam: 'past', pg: 13, how: 'radical de « nous » au présent + -ais, -ais, -ait, -ions, -iez, -aient', mk: ['avant', 'autrefois', 'à cette époque-là', 'quand j\'étais petite', 'tous les étés', 'pendant que', 'souvent'] },
    PQP: { fr: 'plus-que-parfait', en: 'past before the past', fam: 'past', pg: 13, how: 'avoir / être à l\'imparfait + participe passé', mk: ['la veille', 'déjà', 'auparavant', 'une heure plus tôt', 'avant cela'] },
    J: { fr: 'passé simple', en: 'literary past', fam: 'lit', pg: 18, how: 'radical + -ai, -as, -a… / -is… / -us…', mk: ['ce jour-là', 'alors', 'soudain', 'en 1789', 'puis'] },
    F: { fr: 'futur simple', en: 'future', fam: 'fut', pg: 14, how: 'infinitif + -ai, -as, -a, -ons, -ez, -ont', mk: ['demain', 'la semaine prochaine', 'dans trois jours', 'bientôt', 'un jour', 'quand je serai…'] },
    FP: { fr: 'futur proche', en: 'near future', fam: 'fut', pg: 14, how: 'aller au présent + infinitif', mk: ['tout à l\'heure', 'ce soir', 'dans un instant', 'tout de suite'] },
    FA: { fr: 'futur antérieur', en: 'future perfect', fam: 'fut', pg: 14, how: 'avoir / être au futur + participe passé', mk: ['d\'ici demain', 'dès que', 'une fois que', 'avant la fin du mois'] },
    PR: { fr: 'passé récent', en: 'just did', fam: 'past', pg: 28, how: 'venir au présent + de + infinitif', mk: ['à l\'instant', 'tout juste', 'il y a une minute'] },
    C: { fr: 'conditionnel présent', en: 'would', fam: 'cond', pg: 15, how: 'radical du futur + terminaisons de l\'imparfait', mk: ['à ta place', 'si + imparfait', 'au cas où', 'j\'aimerais (politesse)'] },
    CP: { fr: 'conditionnel passé', en: 'would have', fam: 'cond', pg: 15, how: 'avoir / être au conditionnel + participe passé', mk: ['si + plus-que-parfait', 'j\'aurais dû', 'il aurait fallu'] },
    S: { fr: 'subjonctif présent', en: 'subjunctive', fam: 'subj', pg: 16, how: 'radical de « ils » au présent + -e, -es, -e, -ions, -iez, -ent', mk: ['il faut que', 'bien que', 'pour que', 'avant que', 'je veux que', 'je doute que'] },
    SP: { fr: 'subjonctif passé', en: 'past subjunctive', fam: 'subj', pg: 16, how: 'avoir / être au subjonctif + participe passé', mk: ['bien que … hier', 'je suis contente que', 'avant que'] },
    T: { fr: 'subjonctif imparfait', en: 'literary subjunctive', fam: 'lit', pg: 18, how: 'forme littéraire, à reconnaître', mk: ['bien qu\'il fût', 'il fallait qu\'il vînt'] },
    Y: { fr: 'impératif', en: 'imperative', fam: 'imp', pg: 17, how: 'présent sans sujet (tu, nous, vous)', mk: ['d\'abord… puis…', 's\'il te plaît', 'allez !'] },
    G: { fr: 'participe présent', en: '-ing form', fam: 'nf', pg: 17, how: 'radical de « nous » + -ant', mk: ['en + -ant : en même temps', 'tout en'] },
    K: { fr: 'participe passé', en: 'past participle', fam: 'nf', pg: 12, how: '-é, -i, -u…', mk: [] },
    W: { fr: 'infinitif', en: 'infinitive', fam: 'nf', pg: 17, how: '', mk: [] },
    NF: { fr: 'formes non conjuguées', en: 'non-finite forms', fam: 'nf', pg: 17, how: '', mk: [] }
  };
  const PLAB = ['1re pers. sing. (je)', '2e pers. sing. (tu)', '3e pers. sing. (il / elle / on)', '1re pers. plur. (nous)', '2e pers. plur. (vous)', '3e pers. plur. (ils / elles)'];
  L.describe = function (r) {
    const t = L.TENSES[r.t];
    if (r.t === 'K') return 'participe passé' + [' (masc. sing.)', ' (masc. plur.)', ' (fém. sing.)', ' (fém. plur.)'][r.p];
    if (r.t === 'W' || r.t === 'G') return t.fr;
    if (r.t === 'Y') return 'impératif (' + ['tu', 'nous', 'vous'][r.p] + ')';
    return t.fr + ', ' + PLAB[r.p];
  };

  /* ---- approximate prosody for the score view ---- */
  const MONO = /^(le|je|me|te|se|ce|de|ne|que|les|des|mes|tes|ses|ces|est|et|tu|il|elle|on|un|une|du|au|en|y|a|à|ou|où|si|sa|ma|ta|la|pas|plus|très|trop|bien|mais|car|donc|puis|tout|tous|nous|vous|ils|elles|leur|lui|qui|quoi|dont|sur|sous|dans|chez|par|pour|sans|avec|vers)$/;
  const KEEP_FINAL = /^(fils|sens|bus|ours|mars|sud|est|ouest|net|huit|sept|cinq|sec|avec|donc|parc|lac|sac|chef|neuf|oeuf|œuf|mer|hiver|cher|fier|hier|amer|fer|ver|enfer|super|sur|pour|par|car|or|air|soir|noir|voir|avoir|pouvoir|savoir|devoir|vouloir|finir|partir|venir|tenir|dormir|sortir|ouvrir|il|elle|quel|seul|sel|mal|bal|hôtel|avril|mil|fil|plus|tous|as|os|ars|ces|des|les|mes|tes|ses|maths|lys|vis|bis|jadis|iris|virus|campus|corpus|cactus|tennis|sinus|but|fait|brut|ouest|test|juin)$/;
  const LIAISON_AFTER = /^(les|des|ces|mes|tes|ses|nos|vos|leurs|un|aux|quelques|plusieurs|deux|trois|six|dix|nous|vous|ils|elles|on|en|dans|chez|sans|sous|très|plus|moins|bien|tout|quand|est|sont|ont|petit|grand|bon|mauvais|premier|dernier|ancien|certains|autres|mon|ton|son|aucun|c'est)$/;
  const BREAK_BEFORE = /^(qui|que|qu'|dont|où|mais|et|ou|car|donc|parce|puisque|quand|lorsque|si|comme|pour|afin|avant|après|pendant|depuis|sans|avec|alors|tandis|quoique)$/;
  L.prosody = function (s) {
    const toks = L.tokens(s), n = toks.length, mute = {}, lia = [], groups = [];
    for (let i = 0; i < n; i++) {
      const w = toks[i].t.toLowerCase().replace(/’/g, "'");
      if (/'$/.test(w) || w.length < 2) continue;
      let k = 0;
      const verb = C.ready ? C.lookup(w)[0] : null;
      if (/ent$/.test(w) && verb && verb.p === 5 && 'PISCT'.indexOf(verb.t) >= 0) k = /aient$/.test(w) ? 3 : 3;
      else if (/es$/.test(w) && !MONO.test(w)) k = 2;
      else if (/[eë]$/.test(w) && !MONO.test(w) && !/[éèê]$/.test(w)) k = 1;
      else if (/er$/.test(w) && verb && verb.t === 'W') k = 1;
      else if (/[stdxzpg]$/.test(w) && !KEEP_FINAL.test(L.deaccent(w)) && !/^(un|et)$/.test(w)) k = 1;
      if (k && k < w.length) mute[i] = k;
      if (i < n - 1 && LIAISON_AFTER.test(w) && /[sxztdn]$/.test(w) && /^[aeiouyàâéèêîôûœh]/i.test(toks[i + 1].t) && toks[i + 1].a - toks[i].b <= 1 && !/^(h[aeo]r|huit|onze|oui)/i.test(toks[i + 1].t)) lia.push(i);
    }
    let start = 0;
    for (let i = 0; i < n; i++) {
      const gap = i < n - 1 ? s.slice(toks[i].b, toks[i + 1].a) : '.';
      const nextW = i < n - 1 ? toks[i + 1].t.toLowerCase().replace(/’/g, "'") : '';
      const len = i - start + 1;
      const next2 = i < n - 2 ? toks[i + 2].t.toLowerCase() : '';
      const bienQue = nextW === 'bien' && /^qu/.test(next2);
      if (bienQue && len >= 2) { groups.push([start, i]); start = i + 1; continue; }
      if (i === n - 1 || /[,;:.!?…—–()«»]/.test(gap) || (len >= 3 && BREAK_BEFORE.test(nextW) && n - i - 1 >= 2)) { groups.push([start, i]); start = i + 1; }
    }
    const q = /\?\s*»?\s*$/.test(s) && !/^(qui|que|qu|quoi|où|quand|comment|pourquoi|combien|quel|quelle|quels|quelles|lequel|est-ce)/i.test(toks[0] ? toks[0].t : '');
    return { toks: toks, groups: groups, liaisons: lia, mute: mute, rise: q };
  };

  /* ---- tiny instant lexicon for function words ---- */
  L.FW = {};
  (function () {
    const add = (ws, pos, g, pg) => ws.split(' ').forEach((w) => { L.FW[w] = [pos, g, pg || 0]; });
    add('le la les l\'', 'article défini', 'the', 2); add('un une', 'article indéfini', 'a / an; one', 2); add('des', 'article indéfini pluriel / de + les', 'some; of the', 2);
    add('du', 'partitif / de + le', 'some; of the, from the', 2); add('au aux', 'à + le / à + les', 'to the, at the', 2);
    add('je j\'', 'pronom sujet', 'I', 6); add('tu', 'pronom sujet (familier)', 'you', 6); add('il', 'pronom sujet', 'he; it', 6); add('elle', 'pronom sujet / tonique', 'she; her', 6);
    add('on', 'pronom sujet', 'we (spoken); one, people', 6); add('nous', 'pronom', 'we; us', 6); add('vous', 'pronom (poli ou pluriel)', 'you', 6); add('ils elles', 'pronom sujet pluriel', 'they', 6);
    add('me m\' te t\'', 'pronom objet', 'me; you', 7); add('se s\'', 'pronom réfléchi', 'oneself, himself, herself, themselves', 25); add('lui', 'pronom COI / tonique', 'to him, to her; him', 7); add('leur', 'pronom COI / possessif', 'to them; their', 7);
    add('y', 'pronom', 'there; to it (replaces à + thing)', 7); add('en', 'pronom / préposition', 'of it, some (replaces de + thing); in, by', 7);
    add('moi toi eux soi', 'pronom tonique', 'me; you; them; oneself', 6);
    add('qui', 'pronom relatif / interrogatif', 'who, which (subject)', 8); add('que qu\'', 'pronom relatif / conjonction', 'that, which (object); than', 8); add('dont', 'pronom relatif', 'whose, of which, about which (replaces de + …)', 8); add('où', 'pronom relatif / interrogatif', 'where; when', 8);
    add('lequel laquelle lesquels lesquelles auquel duquel', 'pronom relatif composé', 'which (after a preposition)', 8);
    add('ce c\'', 'démonstratif', 'this, that, it', 4); add('cet cette ces', 'adjectif démonstratif', 'this, that; these, those', 4); add('ça cela ceci', 'pronom démonstratif', 'that, this', 4); add('celui celle ceux celles', 'pronom démonstratif', 'the one(s)', 9);
    add('mon ma mes ton ta tes son sa ses notre nos votre vos leurs', 'adjectif possessif', 'my; your; his / her; our; your; their', 4);
    add('et', 'conjonction', 'and', 32); add('mais', 'conjonction', 'but', 33); add('ou', 'conjonction', 'or', 32); add('donc', 'conjonction', 'so, therefore', 32); add('car', 'conjonction', 'for, because', 32); add('ni', 'conjonction', 'nor', 30); add('or', 'conjonction', 'now, yet (in an argument)', 33);
    add('si', 'conjonction / adverbe', 'if; so; yes (contradicting)', 23); add('comme', 'conjonction', 'as, like; since', 32); add('quand lorsque', 'conjonction', 'when', 20); add('puisque', 'conjonction', 'since (known cause)', 32);
    add('parce', 'dans « parce que »', 'because', 32); add('pourtant cependant néanmoins toutefois', 'connecteur', 'however, yet', 33); add('alors', 'adverbe', 'then; so', 32); add('ainsi', 'adverbe', 'thus, in this way', 32);
    add('à', 'préposition', 'to, at, in', 37); add('de d\'', 'préposition', 'of, from; (after negation / quantity) any', 37); add('dans', 'préposition', 'in, inside; in (time from now)', 36); add('sur', 'préposition', 'on; about', 36); add('sous', 'préposition', 'under', 36);
    add('chez', 'préposition', 'at the home / place of', 36); add('avec', 'préposition', 'with', 37); add('sans', 'préposition', 'without', 37); add('pour', 'préposition', 'for; in order to', 37); add('par', 'préposition', 'by, through, per', 37);
    add('vers', 'préposition', 'towards; around (time)', 36); add('depuis', 'préposition', 'since, for (still going on)', 20); add('pendant', 'préposition', 'during, for (duration)', 20); add('entre', 'préposition', 'between', 36); add('contre', 'préposition', 'against', 37);
    add('malgré', 'préposition', 'despite', 33); add('selon', 'préposition', 'according to', 41); add('avant', 'préposition', 'before', 20); add('après', 'préposition', 'after', 20); add('jusqu\'', 'dans « jusqu\'à »', 'until, up to', 20); add('dès', 'préposition', 'from, as early as', 20);
    add('ne n\'', 'négation', '(first half of the negation)', 30); add('pas', 'négation', 'not', 30); add('plus', 'adverbe / négation', 'more; (ne… plus) no longer', 30); add('jamais', 'négation', 'never', 30); add('rien', 'négation', 'nothing', 30); add('personne', 'négation / nom', 'nobody; person', 30); add('aucun aucune', 'négation', 'no, not any', 30);
    add('très', 'adverbe', 'very', 38); add('trop', 'adverbe', 'too (much)', 38); add('assez', 'adverbe', 'enough; quite', 38); add('bien', 'adverbe', 'well; really', 38); add('mal', 'adverbe', 'badly', 38); add('aussi', 'adverbe', 'also; as', 38); add('encore', 'adverbe', 'still; again', 38);
    add('déjà', 'adverbe', 'already', 20); add('toujours', 'adverbe', 'always; still', 38); add('souvent', 'adverbe', 'often', 38); add('parfois', 'adverbe', 'sometimes', 38); add('peut-être', 'adverbe', 'maybe', 41); add('vraiment', 'adverbe', 'really', 38); add('même', 'adverbe / adjectif', 'even; same', 38);
    add('tout toute tous toutes', 'indéfini', 'all, every; everything', 4); add('chaque', 'indéfini', 'each, every', 4); add('quelques', 'indéfini', 'a few', 4); add('plusieurs', 'indéfini', 'several', 4); add('autre autres', 'indéfini', 'other', 4);
    add('est-ce', 'dans « est-ce que »', '(question marker)', 31); add('quel quelle quels quelles', 'interrogatif', 'which, what', 31); add('comment', 'interrogatif', 'how', 31); add('pourquoi', 'interrogatif', 'why', 31); add('combien', 'interrogatif', 'how much / many', 31); add('quoi', 'interrogatif', 'what', 31);
    add('voici voilà', 'présentatif', 'here is; there is', 29); add('oui non', 'adverbe', 'yes; no', 0); add('aujourd\'hui', 'adverbe', 'today', 20); add('hier', 'adverbe', 'yesterday', 20); add('demain', 'adverbe', 'tomorrow', 20); add('maintenant', 'adverbe', 'now', 20);
  })();
  L.fw = (w) => L.FW[String(w).toLowerCase().replace(/’/g, "'")] || null;
})();
