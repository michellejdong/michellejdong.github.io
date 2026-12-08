/* À voix haute — engine: corpus and features, local sentence analysis, deck, highlights, ideas, tutor prompts */
(function () {
  'use strict';
  const A = window.AVH, L = A.lang, D = A.data;

  /* ---------- features and corpus ---------- */
  A.features = function (tags, fr) {
    const out = new Set();
    for (const t of tags || []) { const x = t.toLowerCase().replace(/’/g, "'"); for (const f of D.FEATURES) if (f.re.test(x)) out.add(f.id); }
    if (fr && L.countWords(fr) >= 22) out.add('long');
    return Array.from(out);
  };
  D.FEATURE_BY_ID = {};
  D.FEATURES.forEach((f) => { D.FEATURE_BY_ID[f.id] = f; });
  D.FEATURE_BY_ID.long = { id: 'long', fr: 'phrase longue', pg: 34 };
  A.corpus = [];
  const byId = new Map();
  A.addCorpus = function (o) {
    const id = L.sid(o.fr);
    if (byId.has(id)) return byId.get(id);
    const s = { id: id, fr: o.fr, en: o.en || '', tags: o.tags || [], lv: o.lv || '', pg: o.pg || 0, src: o.src || '', mine: !!o.mine };
    s.feats = A.features(s.tags, s.fr);
    byId.set(id, s); A.corpus.push(s);
    return s;
  };
  A.sentenceById = (id) => byId.get(id);
  const LVN = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
  A.similar = function (s, n) {
    const mine = new Set(s.feats && s.feats.length ? s.feats : A.guessFeatures(s.fr));
    if (!mine.size) return [];
    const lv = LVN[s.lv] || 3;
    return A.corpus.filter((c) => c.id !== s.id).map((c) => {
      let inter = 0; for (const f of c.feats) if (mine.has(f)) inter++;
      const uni = mine.size + c.feats.length - inter;
      return { c: c, k: (uni ? inter / uni : 0) - Math.abs((LVN[c.lv] || 3) - lv) * 0.04 };
    }).filter((x) => x.k > 0.12).sort((a, b) => b.k - a.k).slice(0, n || 5).map((x) => x.c);
  };
  /* For sentences that carry no tags (dossier text, tutor output): guess families from the local analysis. */
  A.guessFeatures = function (fr) {
    const an = A.analyze(fr), out = new Set();
    const map = { P: 'pres', PC: 'pc', I: 'impf', PQP: 'pqp', F: 'fut', FP: 'fut', FA: 'fut', C: 'cond', CP: 'cond', S: 'subj', SP: 'subj', Y: 'imper', J: 'lit', T: 'lit', G: 'inf', W: 'inf' };
    an.verbs.forEach((v) => { if (map[v.t]) out.add(map[v.t]); if (v.passive) out.add('pass'); });
    const low = fr.toLowerCase();
    if (/\b(ne|n['’])\b/.test(low)) out.add('neg');
    if (/\b(qui|que|dont|où|lequel|laquelle|auquel)\b/.test(low)) out.add('rel');
    if (/\?/.test(fr)) out.add('quest');
    if (/\bsi\b|\bs['’]il/.test(low)) out.add('si');
    if (/\b(bien que|quoique|pourtant|cependant|alors que|même si|malgré)\b/.test(low)) out.add('conc');
    if (/\b(parce que|puisque|donc|si bien que|pour que|afin)\b/.test(low)) out.add('cause');
    if (L.countWords(fr) >= 22) out.add('long');
    return Array.from(out);
  };

  /* ---------- local analysis: verbs, tenses, function words, time markers ---------- */
  const SUBJ = { je: 0, "j'": 0, tu: 1, il: 2, elle: 2, on: 2, ce: 2, "c'": 2, ça: 2, cela: 2, ceci: 2, qui: -1, nous: 3, vous: 4, ils: 5, elles: 5 };
  const CLIT = new Set(['ne', "n'", 'me', "m'", 'te', "t'", 'se', "s'", 'le', 'la', 'les', "l'", 'lui', 'leur', 'y', 'en', 'nous', 'vous']);
  const DET = new Set(['un', 'une', 'des', 'du', 'ce', 'cet', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs', 'quelques', 'plusieurs', 'chaque', 'aucun', 'aucune', 'quel', 'quelle', 'quels', 'quelles', 'au', 'aux', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'vingt', 'cent', 'mille', 'même', 'autre', 'autres', 'certains', 'certaines', 'tel', 'telle']);
  const PREP = new Set(['de', "d'", 'à', 'en', 'par', 'pour', 'sans', 'avec', 'sur', 'sous', 'dans', 'chez', 'vers', 'entre', 'contre', 'malgré', 'selon', 'depuis', 'pendant', 'avant', 'après', 'dès', 'comme']);
  const ADV = new Set(['pas', 'plus', 'jamais', 'rien', 'déjà', 'bien', 'encore', 'toujours', 'souvent', 'vraiment', 'tout', 'beaucoup', 'trop', 'aussi', 'enfin', 'peut-être', 'même', 'presque', 'vite', 'mal', 'mieux', 'point', 'guère', 'ainsi', 'donc', 'alors', 'seulement', 'également', 'longtemps', 'tous', 'toutes', 'sans', 'doute', 'probablement', 'finalement', 'heureusement', 'véritablement', 'régulièrement', 'désormais', 'aussitôt', 'pourtant', 'ensuite', 'd\'abord', 'peu', 'très', 'si', 'tellement', 'réellement']);
  const NOTV = new Set(['devant', 'pendant', 'durant', 'suivant', 'maintenant', 'avant', 'cependant', 'pourtant', 'autant', 'tant', 'paris', 'or', 'car', 'mais', 'fois', 'bas', 'haut', 'cours', 'sens', 'point', 'nuit', 'moins', 'puis', 'voici', 'voilà', 'merci', 'bonjour', 'oui', 'non', 'entre', 'vers', 'lors', 'lorsque', 'personne', 'place', 'partie', 'page', 'rue', 'sorte', 'suite', 'face', 'grâce', 'cause', 'chose', 'mode', 'monde', 'temps', 'pas', 'plus', 'bien', 'tout', 'tous', 'est-ce', 'premier', 'première', 'second', 'seconde', 'double', 'simple', 'grave', 'rare', 'rares', 'libre', 'libres', 'calme', 'propre', 'vide', 'juste', 'ferme', 'sombre', 'sombres', 'tendre', 'jeune', 'jeunes', 'ancien', 'ordinaire', 'solide', 'solides', 'utile', 'facile', 'difficile', 'sévère', 'large', 'stable', 'stables', 'visible', 'possible', 'capable', 'capables', 'fière', 'fier', 'riche', 'riches', 'fort', 'forte', 'court', 'courte', 'neuf', 'neuve', 'vive', 'vif', 'pire', 'bref', 'brève', 'tard', 'tôt', 'loin', 'près', 'hier', 'ici', 'là', 'avenir', 'souvenir', 'plaisir', 'loisir', 'pouvoir', 'devoir', 'savoir', 'être', 'dîner', 'déjeuner', 'souper', 'goûter', 'rire', 'sourire', 'lever', 'coucher', 'revanche', 'faute', 'modèle', 'politique', 'chambre', 'chapitre', 'syllabe', 'robe', 'couture', 'gauche', 'étiquette', 'force', 'mesure', 'important', 'importante', 'étudiant', 'étudiante', 'pourvu', 'semblant', 'puissant', 'courant', 'tête', 'table', 'forme', 'question', 'pratique', 'critique', 'musique', 'physique', 'cuisine', 'danse', 'marche', 'porte', 'montre', 'note', 'livre', 'compte', 'reste', 'garde', 'aide', 'demande', 'recherche', 'rencontre', 'voyage', 'visite', 'place', 'ferme', 'coupe', 'couche', 'tombe', 'joue', 'voile', 'somme', 'lit', 'pont', 'vis', 'bois', 'avions', 'portes', 'livres', 'notes', 'formes', 'questions', 'marches', 'visites', 'demandes', 'recherches', 'rencontres', 'voyages', 'critiques', 'pratiques', 'mesures', 'forces', 'tables', 'chambres', 'modèles', 'fin', 'matière', 'matières', 'mine', 'peine', 'scène', 'date', 'dates', 'groupe', 'groupes', 'classe', 'classes', 'centre', 'cadre', 'nombre', 'ombre', 'ombres', 'titre', 'trace', 'traces', 'signe', 'signes', 'ligne', 'lignes', 'règle', 'règles', 'figure', 'figures', 'image', 'images', 'page', 'pages', 'plante', 'colle', 'file', 'pile', 'carte', 'cartes', 'tranche', 'branche', 'branches', 'pointe', 'crème', 'sucre', 'huile', 'sale', 'salle', 'balle', 'gare', 'bande', 'bandes', 'fête', 'fêtes', 'guide', 'copie', 'copies', 'envie', 'vague', 'étude', 'études', 'offre', 'offres', 'approche', 'approches', 'preuve', 'preuves', 'chance', 'avance', 'distance', 'science', 'sciences', 'expérience', 'expériences', 'influence', 'différence', 'différences', 'licence', 'silence', 'urgence', 'conscience', 'confiance', 'tâche', 'tâches', 'cible', 'trouble', 'double', 'exemple', 'couple', 'article', 'obstacle', 'cercle', 'siècle', 'règne', 'rêve', 'rêves', 'geste', 'gestes', 'texte', 'textes', 'liste', 'piste', 'poste', 'reste', 'veste', 'conte', 'compte', 'honte', 'route', 'doute', 'voûte', 'goutte', 'lutte', 'chute', 'minute', 'minutes', 'dispute', 'limite', 'limites', 'visite', 'suite', 'fuite', 'conduite', 'réussite', 'faillite']);
  const NOAUX = new Set(['été', 'fait', 'dit', 'mis', 'pris', 'eu', 'vu', 'su', 'pu', 'dû', 'lu', 'bu', 'cru', 'plu', 'ri', 'né', 'fini', 'parti', 'sorti', 'part', 'mort', 'écrit', 'conduit', 'produit', 'ouvert', 'offert', 'couvert', 'joint', 'craint', 'peint', 'acquis', 'assis', 'compris', 'appris', 'permis', 'promis', 'admis', 'remis', 'surpris', 'repris']);
  const CORE = new Set(['être', 'avoir', 'aller', 'faire', 'voir', 'pouvoir', 'vouloir', 'devoir', 'falloir', 'savoir', 'venir', 'dire', 'prendre', 'mettre', 'croire', 'sembler', 'paraître', 'rester', 'devenir', 'exister', 'permettre', 'comprendre', 'apprendre', 'connaître', 'suffire', 'valoir', 'tenir']);
  const COMP = { P: 'PC', I: 'PQP', F: 'FA', C: 'CP', S: 'SP', J: 'PA', W: 'IP', G: 'PPC', T: 'SPQP' };
  L.TENSES.PA = { fr: 'passé antérieur', en: 'literary past perfect', fam: 'lit', pg: 18, how: 'avoir / être au passé simple + participe passé', mk: [] };
  L.TENSES.IP = { fr: 'infinitif passé', en: 'having done', fam: 'nf', pg: 17, how: 'avoir / être + participe passé', mk: ['après avoir…', 'merci d\'avoir…', 'sans avoir…'] };
  L.TENSES.PPC = { fr: 'participe composé', en: 'having done', fam: 'nf', pg: 17, how: 'ayant / étant + participe passé', mk: [] };
  L.TENSES.SPQP = { fr: 'subjonctif plus-que-parfait', en: 'literary', fam: 'lit', pg: 18, how: 'forme littéraire', mk: [] };
  const FINITE = 'PIJFCST';
  const INTENS = /^(très|trop|si|assez|plus|moins|aussi|peu|fort|bien|tout|vraiment|particulièrement|profondément|mathématiquement|légèrement|largement|tellement)$/;
  const cache = new Map();
  A.analyzeReset = () => cache.clear();

  A.analyze = function (fr) {
    if (cache.has(fr)) return cache.get(fr);
    const toks = L.tokens(fr), n = toks.length;
    const low = toks.map((t) => t.t.toLowerCase().replace(/’/g, "'"));
    const info = toks.map(() => ({}));
    const gap = (i) => (i < n - 1 ? fr.slice(toks[i].b, toks[i + 1].a) : '');
    const hy = (i) => i >= 0 && i < n - 1 && gap(i) === '-';
    const clauseStart = (i) => { for (let j = i - 1; j >= 0; j--) if (/[.;:!?…«»(]/.test(gap(j))) return j + 1; return 0; };
    const cands = low.map((w) => (!L.conj.ready || /'$/.test(w) || /^(pas|plus|bien|tout|tous|or|car|mais|puis|est-ce|voici|voilà|oui|non|merci|bonjour|entre|vers|lors|lorsque|hier|ici|là|moins|tard|tôt|loin|près|point|fois)$/.test(w) ? [] : L.conj.lookup(w)));
    const weak = low.map((w) => NOTV.has(w));
    const isQ = /\?/.test(fr);
    const markers = [];
    for (const m of D.MARKERS) {
      const re = new RegExp(m[0].source, m[0].flags.indexOf('g') >= 0 ? m[0].flags : m[0].flags + 'g');
      let r, k = 0;
      while ((r = re.exec(fr)) && k++ < 6) { if (!r[0]) { re.lastIndex++; continue; } if (!markers.some((x) => r.index < x.b && r.index + r[0].length > x.a)) markers.push({ a: r.index, b: r.index + r[0].length, text: r[0], t: m[1], gloss: m[2] }); }
    }
    markers.sort((x, y) => x.a - y.a);
    const wantsSubj = markers.some((m) => m.t === 'S');
    const finiteAt = [];

    function subjectBefore(i, cs) {
      const start = Math.max(clauseStart(i), i - 5);
      for (let j = i - 1; j >= start; j--) {
        const w = low[j];
        if (w in SUBJ) { const p = SUBJ[w]; if (p === -1 || cs.some((c) => c.p === p && FINITE.indexOf(c.t) >= 0)) return p; if (w === 'nous' || w === 'vous') continue; return null; }
        if (CLIT.has(w)) continue;
        return null;
      }
      return null;
    }
    function subjectAfter(i) {
      if (!hy(i)) return null;
      if (low[i + 1] in SUBJ && low[i + 1] !== 'qui') return SUBJ[low[i + 1]];
      if (low[i + 1] === 't' && hy(i + 1) && low[i + 2] in SUBJ) return SUBJ[low[i + 2]];
      return null;
    }
    function pick(cs, p, pref) {
      let list = cs.filter((c) => FINITE.indexOf(c.t) >= 0 && (p == null || p === -1 || c.p === p));
      if (!list.length) return null;
      if (pref) { const s = list.find((c) => c.t === pref); if (s) return s; }
      return list[0];
    }
    function auxBefore(i) {
      for (let j = i - 1, k = 0; j >= 0 && k < 6; j--, k++) {
        if (/[.;:!?…]/.test(gap(j))) return null;
        const w = low[j];
        const c = cands[j].find((x) => (x.inf === 'être' || x.inf === 'avoir') && x.t !== 'Y');
        if (c) return { j: j, c: c };
        if (ADV.has(w) || w in SUBJ || w === 't' || CLIT.has(w)) continue;
        return null;
      }
      return null;
    }
    const tname = (t) => (L.TENSES[t] ? L.TENSES[t].fr : t);

    /* a word that can head a noun subject: a noun, a name, or a word the lexicon does not know */
    const nounish = (x) => { if (!(A.lex && A.lex.ready)) return true; const r = A.lex.find(x); return !r.length || r.some((y) => A.lex.isNoun(y.e) || y.e.p === 'np' || y.e.p === 'pron'); };
    for (let i = 0; i < n; i++) {
      const w = low[i], cs = cands[i];
      const fw = L.fw(w);
      const prev = low[i - 1], prev2 = low[i - 2];
      const nounBefore = i >= 2 && !L.fw(prev2) && !DET.has(prev2) && !PREP.has(prev2) && !ADV.has(prev2) && !info[i - 2].verb && !/[,;:.!?…«»()]/.test(gap(i - 2)) && nounish(prev2) && cs.some((c) => FINITE.indexOf(c.t) >= 0 && (c.p === 2 || c.p === 5)) && !NOTV.has(w);
      const afterDet = DET.has(prev) || ((prev === 'le' || prev === 'la' || prev === 'les' || prev === "l'") && !((prev2 in SUBJ && !/^-(t-)?$/.test(i >= 3 ? gap(i - 3) : '')) || CLIT.has(prev2) || prev2 === 'qui' || nounBefore));
      if (fw && !(cs.length && CORE.has(cs[0].inf) && !afterDet && !(w in SUBJ) && !CLIT.has(w) && !PREP.has(w) && !ADV.has(w) && !DET.has(w))) { info[i].fw = fw; continue; }
      if (!cs.length) continue;
      const capMid = /^\p{Lu}/u.test(toks[i].t) && i > 0 && !/[.!?…]/.test(gap(i - 1));
      if (capMid && !CORE.has(cs[0].inf)) continue;
      // 1. past participle after an auxiliary: compound tense or passive
      const kc = cs.find((c) => c.t === 'K');
      if (kc && !afterDet) {
        const ax = auxBefore(i);
        if (ax) {
          let aux = ax.c, auxI = ax.j, passive = false, t = COMP[aux.t] || 'PC', chain = [auxI];
          if (aux.inf === 'être' && aux.t === 'K') { // « a été signé »
            const ax2 = auxBefore(auxI);
            if (ax2 && ax2.c.inf === 'avoir') { passive = true; t = COMP[ax2.c.t] || 'PC'; chain.push(ax2.j); aux = ax2.c; auxI = ax2.j; }
          } else if (aux.inf === 'être' && !L.conj.usesEtre(kc.inf)) {
            let refl = false;
            for (let j = ax.j - 1; j >= Math.max(0, ax.j - 2); j--) if (/^(me|m'|te|t'|se|s'|nous|vous)$/.test(low[j])) refl = true;
            if (!refl) { passive = true; t = aux.t; }
          }
          const p = FINITE.indexOf(aux.t) >= 0 ? aux.p : null;
          const agent = passive && /\bpar\b/i.test(fr.slice(toks[i].b));
          const lab = passive ? (agent ? 'passif · ' : 'être + participe · ') + tname(t) : tname(t);
          info[i].verb = { inf: kc.inf, t: t, p: p, label: lab, fam: (L.TENSES[t] || L.TENSES.PC).fam, conf: 'sûr', passive: passive, aux: ax.c.inf, group: [Math.min.apply(null, chain), i], form: kc };
          chain.forEach((j) => { info[j] = { auxOf: i, verb: { inf: cands[j].find((x) => x.inf === 'être' || x.inf === 'avoir').inf, t: 'AUX', label: 'auxiliaire', fam: info[i].verb.fam, conf: 'sûr' } }; });
          if (p != null) finiteAt.push(i);
          continue;
        }
      }
      if (afterDet) continue;
      // 2. finite form with evidence
      const hasFinite = cs.some((c) => FINITE.indexOf(c.t) >= 0);
      if (hasFinite) {
        let pa = subjectAfter(i);
        if (pa != null && !isQ && (low[i + 1] === 'vous' || low[i + 1] === 'nous') && cs.some((c) => c.t === 'Y') && subjectBefore(i, cs) == null && !/^(peut-être|aussi|ainsi|encore|sans|à|doute)$/.test(prev || '')) pa = null;
        const pb = pa == null ? subjectBefore(i, cs) : null;
        const p = pa != null ? pa : pb;
        let prefS = null;
        if (wantsSubj) for (let j = i - 1; j >= Math.max(0, i - 4); j--) { if (/^qu(e|')$/.test(low[j]) || /^(quoique|quoiqu')$/.test(low[j])) { if (low[j - 1] !== 'ce' && low[j - 1] !== 'parce' && low[j - 1] !== 'est-ce') prefS = 'S'; break; } }
        let c = null, conf = 'sûr';
        if (p != null) c = pick(cs, p, prefS);
        const impLike = p == null && !isQ && (/(ez|ons)$/.test(w) || w === 'dites' || w === 'faites') && cs.some((x) => x.t === 'Y') && (() => { let j = i - 1; const s0 = clauseStart(i); while (j >= s0 && CLIT.has(low[j])) j--; return j < s0 || /^(et|puis|mais)$/.test(low[j] || ''); })();
        if (!c && !impLike && CORE.has(cs[0].inf) && !PREP.has(prev)) c = pick(cs, null, prefS);
        let jb = i - 1; while (jb >= 0 && CLIT.has(low[jb])) jb--;
        if (!c && /^(et|ou|mais|puis|ni)$/.test(low[jb] || '') && finiteAt.length) { const last = info[finiteAt[finiteAt.length - 1]].verb; c = pick(cs, last.p, null); }
        const pv = low[jb];
        if (!c && jb >= clauseStart(i) && !PREP.has(pv) && !fwOnly(pv) && !ADV.has(pv) && !INTENS.test(pv) && !info[jb].verb && !L.fw(pv) && !(cs.some((x) => x.t === 'W'))) {
          const third = cs.find((x) => FINITE.indexOf(x.t) >= 0 && (x.p === 2 || x.p === 5));
          const sub = (() => { for (let j = i - 1; j >= 0; j--) { if (/[,.;:!?…«»()]/.test(gap(j)) || /^(que|qu'|qui|quand|si|lorsque|lorsqu'|puisque|comme|où|dont|et|mais|ou|car|donc)$/.test(low[j])) return j; } return -1; })();
          const nounSubject = !!(weak[i] && third && third.t === 'P' && A.lex && A.lex.ready && (A.lex.find(pv).some((x) => A.lex.isNoun(x.e)) || (jb >= 1 && (DET.has(low[jb - 1]) || /^(le|la|les|l')$/.test(low[jb - 1])))) && !finiteAt.some((k) => k > sub));
          if (third && (!weak[i] || nounSubject) && !cs.some((x) => x.t === 'K' && NOAUX.has(w))) { c = prefS && cs.find((x) => x.t === 'S' && x.p === third.p) || third; conf = 'IFCT'.indexOf(c.t) >= 0 || /ent$/.test(w) ? 'sûr' : 'probable'; }
        }
        if (c && !(c.t === 'J' && p == null && cs.some((x) => x.t === 'K'))) {
          info[i].verb = { inf: c.inf, t: c.t, p: c.p, label: tname(c.t), fam: L.TENSES[c.t].fam, conf: conf, group: [i, i], form: c };
          finiteAt.push(i);
          continue;
        }
      }
      // 3. imperative
      const yc = cs.find((c) => c.t === 'Y');
      let j0 = i - 1; const cs0 = clauseStart(i);
      while (j0 >= cs0 && CLIT.has(low[j0])) j0--;
      if (yc && (j0 < cs0 || /^(et|puis|mais)$/.test(low[j0] || '')) && !isQ) {
        const clitAfter = hy(i) && /^(moi|toi|nous|vous|le|la|les|lui|leur|y|en)$/.test(low[i + 1] || '');
        const strong = /(ez|ons)$/.test(w) || w === 'dites' || w === 'faites' || clitAfter;
        let rival = false;
        for (let j = i + 1; j < n && !/[,.;:!?…]/.test(gap(j - 1)); j++) if (cands[j].some((x) => CORE.has(x.inf) && FINITE.indexOf(x.t) >= 0) && !L.fw(low[j])) rival = true;
        if (i + 2 < n && CLIT.has(low[i + 1]) && !hy(i) && cands[i + 2].some((x) => FINITE.indexOf(x.t) >= 0) && !weak[i + 2]) rival = true;
        if (strong || (!rival && !(weak[i] && j0 >= cs0) && !/^(paris|marie|pierre|rose)$/.test(w))) { info[i].verb = { inf: yc.inf, t: 'Y', p: yc.p, label: 'impératif', fam: 'imp', conf: strong ? 'sûr' : 'probable', group: [i, i], form: yc }; continue; }
      }
      // 4. infinitive
      const wc = cs.find((c) => c.t === 'W');
      if (wc) {
        let lab = 'infinitif', t = 'W', fam = 'nf';
        for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
          const v = info[j].verb;
          if (v && v.inf === 'aller' && (v.t === 'P' || v.t === 'I')) { t = 'FP'; lab = v.t === 'P' ? 'futur proche' : 'futur proche dans le passé'; fam = 'fut'; info[j].semi = i; break; }
          if (v && v.inf === 'venir' && v.t === 'P' && /^d/.test(low[j + 1] || '')) { t = 'PR'; lab = 'passé récent'; fam = 'past'; info[j].semi = i; break; }
          if (!(CLIT.has(low[j]) || ADV.has(low[j]) || PREP.has(low[j]))) break;
        }
        info[i].verb = { inf: wc.inf, t: t, p: null, label: lab, fam: fam, conf: 'sûr', group: [i, i], form: wc };
        continue;
      }
      // 5. gerund and present participle
      const gc = cs.find((c) => c.t === 'G');
      if (gc && (prev === 'en' || (prev2 === 'en' && CLIT.has(prev)) || !weak[i])) { const ger = prev === 'en' || (prev2 === 'en' && CLIT.has(prev)); info[i].verb = { inf: gc.inf, t: 'G', p: null, label: ger ? 'gérondif' : 'participe présent ou adjectif en -ant', fam: 'nf', conf: ger ? 'sûr' : 'probable', group: [i, i], form: gc }; continue; }
      // 6. past participle on its own
      if (kc && !NOAUX.has(w) && !weak[i] && /(é|ée|és|ées|i|ie|is|ies|u|ue|us|ues|t|te|ts|tes)$/.test(w) && w.length > 3) {
        info[i].verb = { inf: kc.inf, t: 'K', p: null, label: 'participe passé employé comme adjectif', fam: 'nf', conf: 'probable', group: [i, i], form: kc };
      }
    }
    function fwOnly(w) { return !w || DET.has(w) || w === 'de' || w === "d'"; }
    const verbs = [];
    info.forEach((x, i) => { if (x.verb && x.auxOf == null) verbs.push(Object.assign({ i: i, word: fr.slice(toks[x.verb.group[0]].a, toks[i].b) }, x.verb)); });
    markers.forEach((m) => { toks.forEach((t, i) => { if (t.a >= m.a && t.b <= m.b) info[i].mk = m; }); });
    const out = { toks: toks, info: info, verbs: verbs, markers: markers };
    if (A.lex && A.lex.ready) A.lex.annotate(out, fr, low, cands);
    if (cache.size > 1500) cache.clear();
    cache.set(fr, out);
    return out;
  };

  /* ---------- deck: spaced review ---------- */
  const SH = 4;
  const shard = (id) => { let x = 0; for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) >>> 0; return 'cards' + (x % SH); };
  const DAY = 86400000;
  A.deck = {
    all() { const out = []; for (let i = 0; i < SH; i++) { const b = A.store.get('cards' + i); if (b.c) for (const k in b.c) out.push(b.c[k]); } return out; },
    get(id) { const b = A.store.get(shard(id)); return b.c ? b.c[id] : null; },
    has(id) { return !!A.deck.get(id); },
    add(card) {
      const b = A.store.get(shard(card.id)); b.c = b.c || {};
      if (b.c[card.id]) return false;
      b.c[card.id] = Object.assign({ iv: 0, ef: 2.3, n: 0, due: Date.now(), t: Date.now() }, card);
      A.store.save(shard(card.id)); return true;
    },
    remove(id) { const b = A.store.get(shard(id)); if (b.c && b.c[id]) { delete b.c[id]; A.store.save(shard(id)); } },
    due() { const now = Date.now(); return A.deck.all().filter((c) => c.due <= now).sort((a, b) => a.due - b.due); },
    /* r: 0 encore, 1 difficile, 2 bien, 3 facile */
    grade(id, r) {
      const c = A.deck.get(id); if (!c) return;
      if (r === 0) { c.iv = 0; c.ef = Math.max(1.3, c.ef - 0.2); c.lapses = (c.lapses || 0) + 1; c.due = Date.now() + 10 * 60000; }
      else {
        if (r === 1) { c.iv = Math.max(1, c.iv * 1.2); c.ef = Math.max(1.3, c.ef - 0.15); }
        else if (r === 2) c.iv = c.iv < 1 ? 1 : c.iv < 3 ? 3 : c.iv * c.ef;
        else { c.iv = c.iv < 1 ? 3 : c.iv * c.ef * 1.3; c.ef = Math.min(2.9, c.ef + 0.15); }
        c.due = Date.now() + c.iv * DAY * (0.95 + Math.random() * 0.1);
      }
      c.n = (c.n || 0) + 1; c.last = Date.now();
      A.store.save(shard(id));
    },
    keepSentence(s, extra) { return A.deck.add(Object.assign({ id: s.id || L.sid(s.fr), k: 'phrase', fr: s.fr, en: s.en || '', lv: s.lv || '', pg: s.pg || 0 }, extra || {})); }
  };

  /* ---------- highlights and ideas ---------- */
  A.hl = { on: false, color: 1 };
  A.marks = {
    get(sid) { const m = A.store.get('marks'); return m.s ? m.s[sid] : null; },
    all() { const m = A.store.get('marks'); return Object.keys(m.s || {}).map((k) => Object.assign({ id: k }, m.s[k])).sort((a, b) => (b.t || 0) - (a.t || 0)); },
    word(s, i, color) {
      const m = A.store.get('marks'); m.s = m.s || {};
      const e = m.s[s.id] || (m.s[s.id] = { fr: s.fr, en: s.en || '', w: {} }); e.w = e.w || {};
      if (e.w[i] === color) delete e.w[i]; else e.w[i] = color;
      e.t = Date.now(); A.marks.tidy(m, s.id); A.store.save('marks');
    },
    sentence(s, color) {
      const m = A.store.get('marks'); m.s = m.s || {};
      const e = m.s[s.id] || (m.s[s.id] = { fr: s.fr, en: s.en || '', w: {} });
      if (!color || e.c === color) delete e.c; else e.c = color;
      e.t = Date.now(); A.marks.tidy(m, s.id); A.store.save('marks');
    },
    tidy(m, id) { const e = m.s[id]; if (e && !e.c && !Object.keys(e.w || {}).length) delete m.s[id]; },
    remove(id) { const m = A.store.get('marks'); if (m.s) { delete m.s[id]; A.store.save('marks'); } }
  };
  A.ideas = {
    all() { return (A.store.get('ideas').list || []).slice().sort((a, b) => b.t - a.t); },
    add(o) { const b = A.store.get('ideas'); b.list = b.list || []; b.list.push({ id: 'i' + Date.now().toString(36), t: Date.now(), text: String(o.text).slice(0, 2000), fr: o.fr || '', ref: o.ref || '' }); A.store.save('ideas'); },
    remove(id) { const b = A.store.get('ideas'); b.list = (b.list || []).filter((x) => x.id !== id); A.store.save('ideas'); }
  };
  A.errors = {
    all() { return (A.store.get('errors').list || []).slice().sort((a, b) => b.t - a.t); },
    add(fixes) { const b = A.store.get('errors'); b.list = b.list || []; fixes.forEach((f) => b.list.push({ t: Date.now(), said: String(f.said || '').slice(0, 300), better: String(f.better || '').slice(0, 300), type: String(f.type || 'autre').slice(0, 40), why: String(f.why || '').slice(0, 400) })); if (b.list.length > 300) b.list = b.list.slice(-300); A.store.save('errors'); }
  };
  A.mine = {
    all() { return A.store.get('mine').list || []; },
    add(o) { const b = A.store.get('mine'); b.list = b.list || []; if (b.list.some((x) => x.fr === o.fr)) return false; b.list.push({ fr: o.fr, en: o.en || '', tags: o.tags || [], lv: o.lv || '', pg: o.pg || 0, src: o.src || 'tuteur', t: Date.now() }); if (b.list.length > 400) b.list = b.list.slice(-400); A.store.save('mine'); A.addCorpus(Object.assign({ mine: true }, o)); return true; }
  };
  A.progress = {
    get() { const p = A.store.get('progress'); p.pages = p.pages || {}; p.days = p.days || {}; p.dossiers = p.dossiers || {}; p.media = p.media || {}; return p; },
    page(n, patch) { const p = A.progress.get(); p.pages[n] = Object.assign(p.pages[n] || {}, patch); A.store.save('progress'); },
    step(name) { const p = A.progress.get(), d = A.today(); p.days[d] = p.days[d] || {}; if (!p.days[d][name]) { p.days[d][name] = 1; const ks = Object.keys(p.days).sort(); if (ks.length > 120) delete p.days[ks[0]]; A.store.save('progress'); } },
    today() { return A.progress.get().days[A.today()] || {}; },
    streak() { const p = A.progress.get(); let k = 0; const d = new Date(); for (;;) { const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (p.days[key] && Object.keys(p.days[key]).length) { k++; d.setDate(d.getDate() - 1); } else if (k === 0 && key === A.today()) { d.setDate(d.getDate() - 1); if (d < new Date(Date.now() - 2 * DAY)) break; } else break; } return k; }
  };

  /* ---------- tutor prompts ---------- */
  const expl = () => (A.store.get('prefs').expl === 'fr' ? 'French (simple, B1 level)' : 'English');
  const level = () => A.store.get('prefs').level || 'B1-B2';
  /* The learner's own setting (Réglages, « Accord avec je »): the prompts never assume it. */
  const agree = () => (A.store.get('prefs').fem !== false ? 'feminine' : 'masculine');
  A.tutor = {
    analysisKey: (s) => 'an:' + L.sid(s),
    cached(fr) { return A.ls.get('an:' + L.sid(fr)); },
    async analyse(fr) {
      const toks = L.tokens(fr);
      const prompt = 'You are a precise French grammar tutor. Analyse this French sentence for a learner at level ' + level() + '. Write glosses and notes in ' + expl() + '.\n' +
        'Sentence: « ' + fr + ' »\nTokens (index: word): ' + toks.map((t, i) => i + ': ' + t.t).join(' | ') + '\n' +
        'Return ONLY a JSON object with exactly these keys:\n' +
        '"en": natural English translation;\n' +
        '"tokens": an array with one object per token index above: {"i": index, "lemma": dictionary form, "pos": part of speech in French (nom, verbe, adjectif, adverbe, pronom, préposition, conjonction, déterminant), "gloss": meaning in this context, "note": for verbs give tense, mood, person and why this tense or mood is used here; for other words give agreement, why this preposition or pronoun, or leave ""};\n' +
        '"expr": array of fixed expressions, idioms, collocations or constructions in the sentence: {"text": as written, "meaning": meaning, "register": "familier" | "courant" | "soutenu", "note": how to reuse it};\n' +
        '"structure": two or three sentences describing how the sentence is built (main clause, each subordinate clause and what triggers its tense or mood);\n' +
        '"time": array of time or mood markers in the sentence: {"text": marker, "effect": which tense or mood it calls for};\n' +
        '"say": one short tip for saying it aloud (liaisons, silent letters, where the voice rises).';
      const r = await A.ai.json(prompt, { tier: 'quick', cache: { gcTime: 86400000 } });
      if (!r || typeof r !== 'object') throw { code: 'invalid_json' };
      const clean = {
        en: String(r.en || ''), structure: String(r.structure || ''), say: String(r.say || ''),
        tokens: (Array.isArray(r.tokens) ? r.tokens : []).filter((t) => t && Number.isInteger(t.i)).map((t) => ({ i: t.i, lemma: String(t.lemma || ''), pos: String(t.pos || ''), gloss: String(t.gloss || ''), note: String(t.note || '') })),
        expr: (Array.isArray(r.expr) ? r.expr : []).filter(Boolean).map((e) => ({ text: String(e.text || ''), meaning: String(e.meaning || ''), register: String(e.register || ''), note: String(e.note || '') })),
        time: (Array.isArray(r.time) ? r.time : []).filter(Boolean).map((e) => ({ text: String(e.text || ''), effect: String(e.effect || '') }))
      };
      const key = 'an:' + L.sid(fr);
      A.ls.set(key, clean);
      const idx = A.ls.get('an-index') || []; idx.push(key);
      while (idx.length > 300) A.ls.del(idx.shift());
      A.ls.set('an-index', idx);
      return clean;
    },
    /* New sentences built like a model sentence, or on a list of features. */
    async more(o) {
      const prompt = 'Write ' + (o.n || 5) + ' new French sentences for a learner (level ' + (o.lv || level()) + ').\n' +
        (o.model ? 'Each must reuse the grammatical structure of this model, with different vocabulary: « ' + o.model + ' »\n' : '') +
        (o.features ? 'Each must combine several of these features: ' + o.features.join('; ') + '.\n' : '') +
        (o.topic ? 'Topic: ' + o.topic + '.\n' : 'Vary the topics among: science and research, music and dance, daily life, history, philosophy.\n') +
        'When the subject is « je », use ' + agree() + ' agreement. Natural, correct, idiomatic French; no rare words.\n' +
        'Return ONLY a JSON array of objects {"fr": sentence, "en": English translation, "tags": array of 2 to 4 short French labels naming the grammar features used}.';
      const r = await A.ai.json(prompt, { tier: 'quick', cache: false });
      return (Array.isArray(r) ? r : []).filter((x) => x && x.fr).slice(0, 8).map((x) => ({ fr: String(x.fr), en: String(x.en || ''), tags: (Array.isArray(x.tags) ? x.tags : []).map(String).slice(0, 5) }));
    },
    /* Correction of speech or writing. */
    async coach(o) {
      const prompt = 'You are a demanding, kind French coach preparing a learner for DELF B2 and DALF C1. Explanations in ' + expl() + '.\n' +
        (o.written ? 'The learner WROTE the text below.' : 'The learner SPOKE; the text below is an automatic transcript, so ignore punctuation, capitals and obvious speech-recognition slips.') + ' Where « je » needs an agreement, it is ' + agree() + '.\n' +
        'Task being answered (' + (o.fmt || 'free speaking') + '): ' + o.task + '\n' +
        (o.context ? 'Context: ' + o.context + '\n' : '') +
        'The learner’s words: """' + String(o.text).slice(0, 6000) + '"""\n' +
        'Return ONLY a JSON object:\n' +
        '"natural": the learner’s message rewritten in natural, correct French one step above that level, same ideas, similar length; where English words were used, put the natural French;\n' +
        '"fixes": up to 8 most useful corrections, most important first: {"said": exact fragment from the learner’s words, "better": corrected fragment, "type": one of "grammaire", "conjugaison", "temps", "préposition", "vocabulaire", "genre et accord", "ordre des mots", "registre", "anglicisme", "why": one short sentence};\n' +
        '"upgrade": 2 or 3 full French sentences about THE SAME topic showing B2/C1 structures the learner could have used (concession, hypothesis, subjunctive, nominalisation, connectors);\n' +
        '"praise": one specific thing done well;\n"focus": the single thing to practise next;\n' +
        '"level": rough CEFR estimate for this sample only: "A2", "B1", "B2" or "C1"' +
        (o.criteria ? ';\n"grid": for each criterion in this list, in order: {"criterion": text, "score": integer 0 to 5, "comment": one sentence}. Criteria: ' + o.criteria.map((c, i) => (i + 1) + '. ' + c).join(' ') : '') + '.';
      const r = await A.ai.json(prompt, { tier: 'default', cache: false });
      if (!r || typeof r !== 'object') throw { code: 'invalid_json' };
      return {
        natural: String(r.natural || ''), praise: String(r.praise || ''), focus: String(r.focus || ''), level: String(r.level || ''),
        fixes: (Array.isArray(r.fixes) ? r.fixes : []).filter(Boolean).slice(0, 8).map((f) => ({ said: String(f.said || ''), better: String(f.better || ''), type: String(f.type || ''), why: String(f.why || '') })),
        upgrade: (Array.isArray(r.upgrade) ? r.upgrade : []).map(String).slice(0, 4),
        grid: (Array.isArray(r.grid) ? r.grid : []).filter(Boolean).slice(0, 6).map((g) => ({ criterion: String(g.criterion || ''), score: Math.max(0, Math.min(5, Number(g.score) || 0)), comment: String(g.comment || '') }))
      };
    },
    /* One follow-up question from an examiner. */
    async jury(o) {
      const turns = o.turns.map((t) => (t.who === 'jury' ? 'Examinateur : ' : agree() === 'feminine' ? 'Candidate : ' : 'Candidat : ') + t.text).join('\n');
      return A.ai.text('Tu es examinateur pour ' + (o.fmt || 'un examen oral de français') + '. Sujet : ' + o.task + '\n' + (o.context ? 'Documents : ' + o.context + '\n' : '') +
        'Échange jusqu’ici :\n' + turns + '\n\nPose UNE seule question de relance, courte, en français, comme le ferait un jury bienveillant mais exigeant : demande de préciser, objecte, ou élargis. ' + (o.sec === 'B' ? 'Tu joues un ami qui hésite : tutoie et donne une objection.' : o.sec === 'A' || o.sec === '2' ? 'Tu joues la personne qui a les informations : réponds brièvement à sa dernière question en inventant des détails plausibles, puis attends la suite.' : '') + ' Écris seulement ta réplique.', { tier: 'quick' });
    },
    /* A model answer to a speaking task, at a chosen level. */
    async model(o) {
      const fem = A.store.get('prefs').fem !== false;
      return A.ai.text('Tu aides une personne qui apprend le français à préparer un oral. Écris une réponse modèle, faite pour être dite à voix haute en une minute environ (110 à 150 mots), à la question ou à la consigne suivante : « ' + o.task + ' »\n' +
        (o.fmt ? 'Cadre : ' + o.fmt + '.\n' : '') + (o.context ? 'Documents ou contexte : ' + String(o.context).slice(0, 3000) + '\n' : '') +
        'Niveau visé : ' + o.lv + ' du CECR. Emploie les structures typiques de ce niveau et rien de plus difficile' + (o.lv === 'C2' ? ' : nuance, concession, une période bien construite, sans mots rares inutiles' : '') + '.\n' +
        'Une position claire, deux arguments ou exemples, une phrase de conclusion. Si la réponse est à la première personne, accorde au ' + (fem ? 'féminin' : 'masculin') + '. N’invente aucun fait précis (date, chiffre, nom). Écris seulement la réponse, sans titre ni commentaire.', { tier: 'default' });
    },
    /* The same story, one height above C1: no new facts. */
    async c2(text, title) {
      return A.ai.text('Réécris ce texte de niveau C1 au niveau C2 du CECR, pour une personne de niveau avancé : même contenu, mêmes faits, AUCUN fait ajouté ; ce qui change, c’est la langue : nuance, concession, une ou deux périodes bien construites, connecteurs du registre soutenu, éventuellement une litote ou une tournure littéraire, sans mots rares inutiles. Longueur : 3 ou 4 phrases. Sujet : « ' + title + ' ».\nTexte : ' + text + '\nÉcris seulement le texte réécrit.', { tier: 'default' });
    },
    /* A new dossier in the four-height format. */
    async dossier(topic, world) {
      const prompt = 'Create a short French learning dossier about: « ' + topic + ' » (theme: ' + world + ').\nFacts must be accurate and well established; if unsure of a date or name, leave it out. Do not quote song lyrics or copyrighted text.\n' +
        'Return ONLY a JSON object: {"t": title in French, "q": one open question in French in the style of a philosophy exam, "g": one-line English gist,\n' +
        '"h": {"A2": 3 or 4 very simple sentences, "B1": 3 sentences with imparfait/passé composé and a relative clause, "B2": 2 sentences with concession or hypothesis, "C1": 2 dense sentences with subjunctive, inversion or nominalisation},\n' +
        '"adds": {"B1": what grammar B1 adds, in English, "B2": same, "C1": same},\n"vocab": array of 6 to 8 pairs [French word with article, English],\n' +
        '"speak": [{"fmt": "DELF B2 · point de vue", "task": a debate question in French}, {"fmt": "Libre · 1 minute", "task": a speaking task in French}]}';
      const r = await A.ai.json(prompt, { tier: 'default', cache: false });
      if (!r || !r.h || !r.h.A2) throw { code: 'invalid_json' };
      const str = (x) => String(x || '');
      return { id: 'x' + Date.now().toString(36), w: world, t: str(r.t), q: str(r.q), g: str(r.g), gen: true,
        h: { A2: str(r.h.A2), B1: str(r.h.B1), B2: str(r.h.B2), C1: str(r.h.C1) }, adds: { B1: str(r.adds && r.adds.B1), B2: str(r.adds && r.adds.B2), C1: str(r.adds && r.adds.C1) },
        src: [], links: [], r: [], vocab: (Array.isArray(r.vocab) ? r.vocab : []).filter((v) => Array.isArray(v) && v.length >= 2).map((v) => [str(v[0]), str(v[1])]).slice(0, 10),
        speak: (Array.isArray(r.speak) ? r.speak : []).filter((x) => x && x.task).map((x) => ({ fmt: str(x.fmt) || 'Libre', task: str(x.task) })).slice(0, 3) };
    }
  };
})();
