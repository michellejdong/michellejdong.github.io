/* À voix haute — lexicon: English meanings, gender, forms, constructions (à, de, que…), and fixed expressions */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = G.AVH, L = A.lang;
  const X = (A.lex = { ready: false, entries: [], byForm: new Map(), verbs: new Map(), locs: new Map(), byHead: new Map() });
  const norm = (w) => String(w).toLowerCase().replace(/’/g, "'");
  X.norm = norm;
  X.POS = { nm: 'nom masculin', nf: 'nom féminin', nmf: 'nom masculin ou féminin', nmpl: 'nom masculin pluriel', nfpl: 'nom féminin pluriel', adj: 'adjectif', adv: 'adverbe', v: 'verbe', prep: 'préposition', conj: 'conjonction', pron: 'pronom', det: 'déterminant', num: 'nombre', int: 'interjection', loc: 'expression', np: 'nom propre' };
  X.GROUPS = [['n', 'Noms'], ['v', 'Verbes'], ['adj', 'Adjectifs'], ['adv', 'Adverbes et mots de liaison'], ['loc', 'Expressions']];
  X.groupOf = (e) => (e.p[0] === 'n' && e.p !== 'num' && e.p !== 'np' ? 'n' : e.p === 'v' ? 'v' : e.p === 'adj' ? 'adj' : e.p === 'loc' ? 'loc' : e.p === 'np' ? 'np' : 'adv');
  X.isNoun = (e) => e.p === 'nm' || e.p === 'nf' || e.p === 'nmf' || e.p === 'nmpl' || e.p === 'nfpl';

  /* ---------- regular forms ---------- */
  function plural(w) { if (/[sxz]$/.test(w)) return w; if (/(eau|au|eu|œu)$/.test(w)) return w + 'x'; if (/al$/.test(w)) return w.slice(0, -2) + 'aux'; return w + 's'; }
  const EUR_E = /^(meilleur|supérieur|inférieur|intérieur|extérieur|antérieur|postérieur|majeur|mineur|ultérieur)$/;
  function feminine(w) {
    if (/e$/.test(w)) return w;
    if (/(eux|oux)$/.test(w)) return w.slice(0, -1) + 'se';
    if (/if$/.test(w)) return w.slice(0, -1) + 've';
    if (/er$/.test(w)) return w.slice(0, -2) + 'ère';
    if (/(el|eil)$/.test(w)) return w + 'le';
    if (/(en|on)$/.test(w)) return w + 'ne';
    if (/et$/.test(w)) return w + 'te';
    if (EUR_E.test(w)) return w + 'e';
    if (/[aciu]teur$/.test(w)) return w.slice(0, -4) + 'trice';
    if (/eur$/.test(w)) return w.slice(0, -1) + 'se';
    if (/g$/.test(w)) return w + 'ue';
    return w + 'e';
  }
  X.plural = plural; X.feminine = feminine;
  function spec(str) { const o = { extra: [] }; String(str || '').split(/[,\s]+/).filter(Boolean).forEach((t) => { if (t === 'inv') o.inv = true; else if (t[0] === '=') o.extra.push(t.slice(1)); else { const k = t.indexOf(':'); if (k > 0) o[t.slice(0, k)] = t.slice(k + 1).replace(/_/g, ' '); } }); return o; }
  /* All written forms of an entry: [[form, tag]], tag = m, f, mp, fp or '' */
  X.formsOf = function (e) {
    const h = e.h, s = spec(e.f), out = [];
    const add = (f, t) => { if (f) out.push([f, t]); };
    if (X.isNoun(e)) {
      const g = e.p === 'nm' ? 'm' : e.p === 'nf' ? 'f' : e.p === 'nmpl' ? 'mp' : e.p === 'nfpl' ? 'fp' : 'mf';
      add(h, g);
      if (g === 'm' || g === 'f' || g === 'mf') add(s.inv ? h : s.pl || plural(h), g === 'mf' ? 'mfp' : g + 'p');
      if (s.f) { add(s.f, 'f'); add(s.fpl || plural(s.f), 'fp'); }
    } else if (e.p === 'adj') {
      add(h, 'm');
      if (!s.inv) { const f = s.f || feminine(h); add(f, 'f'); add(s.mpl || s.pl || plural(h), 'mp'); add(s.fpl || plural(f), 'fp'); if (s.alt) add(s.alt, 'm'); }
    } else add(h, '');
    s.extra.forEach((x) => add(x, ''));
    return out;
  };

  /* ---------- loading ---------- */
  const REFL = new Set(['me', "m'", 'te', "t'", 'se', "s'", 'nous', 'vous']);
  const POSS = new Set(['mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs']);
  const EQ = { de: ['de', "d'", 'du', 'des'], 'à': ['à', 'au', 'aux'], que: ['que', "qu'"], je: ['je', "j'"], ne: ['ne', "n'"], ce: ['ce', "c'"], le: ['le', "l'"], la: ['la', "l'"], si: ['si', "s'"], jusque: ['jusque', "jusqu'"] };
  const SKIP = new Set(['ne', "n'", 'pas', 'plus', 'jamais', 'rien', 'bien', 'vraiment', 'encore', 'toujours', 'déjà', 'aussi', 'donc', 'même', 'tout', 'trop', 'très', 'peu', 'beaucoup', 'souvent', 'parfois', 'vite', 'enfin', 'alors', 'y', 'en', 'le', 'la', 'les', "l'", 'lui', 'leur', 'me', 'te', 'se', 'nous', 'vous', "m'", "t'", "s'", 'je', 'tu', 'il', 'elle', 'on', 'ils', 'elles', 't', 'guère', 'point', 'tant', 'tellement', 'si', 'presque', 'sans', 'doute', 'peut-être', 'certainement', 'sûrement', 'probablement', 'finalement', 'longtemps']);
  const isInf = (t) => L.conj.ready && L.conj.verbs.has(t);
  function patternOf(e) {
    const src = /^pat:/.test(e.f || '') ? e.f.slice(4) : e.h;
    return src.replace(/’/g, "'").split(/\s+/).filter(Boolean).map((raw) => {
      if (raw === '…' || raw === '...') return { gap: true };
      if (raw[0] === '=') return { lit: raw.slice(1).toLowerCase() };
      const parts = L.tokens(raw).map((t) => norm(t.t));
      return parts.map((t) => (t === 'se' || t === "s'" ? { refl: true } : POSS.has(t) && (t === 'son' || t === 'sa' || t === 'ses') ? { poss: true } : isInf(t) ? { inf: t } : { lit: t }));
    }).reduce((a, x) => a.concat(x), []);
  }
  function addRow(r, i) {
      let h = r[0], basic = false;
      if (h[0] === '*') { basic = true; h = h.slice(1); }
      const e = { id: i, h: h, p: r[1], en: r[2] || '', u: r[3] || '', f: r[4] || '', b: basic };
      X.entries.push(e);
      if (!X.byHead.has(norm(h))) X.byHead.set(norm(h), e);
      if (e.p === 'v') {
        const pron = /^(se |s['’])/.test(h), base = norm(h.replace(/^(se |s['’])/, ''));
        e.pron = pron; e.base = base;
        const slot = X.verbs.get(base) || {}; if (pron) slot.pron = slot.pron || e; else slot.plain = slot.plain || e; X.verbs.set(base, slot);
        if (!isInf(base)) { if (!X.byForm.has(base)) X.byForm.set(base, []); X.byForm.get(base).push({ e: e, tag: '' }); } // a verb the conjugation data does not have
      } else if (e.p === 'loc') {
        e.pat = patternOf(e);
        const first = e.pat.find((t) => !t.gap); if (!first) return;
        const key = first.refl ? 'se' : first.inf ? 'v:' + first.inf : first.poss ? 'poss' : first.lit;
        if (!X.locs.has(key)) X.locs.set(key, []);
        X.locs.get(key).push(e);
      } else {
        X.formsOf(e).forEach((ft) => { const k = norm(ft[0]); if (!X.byForm.has(k)) X.byForm.set(k, []); const list = X.byForm.get(k); if (!list.some((x) => x.e === e && x.tag === ft[1])) list.push({ e: e, tag: ft[1] }); });
      }
  }
  const sortForms = () => X.byForm.forEach((list, form) => { list.sort((a, b) => (norm(b.e.h) === form) - (norm(a.e.h) === form) || (b.e.b ? 1 : 0) - (a.e.b ? 1 : 0)); });
  X.ingest = function (data) {
    X.entries = []; X.byForm.clear(); X.verbs.clear(); X.locs.clear(); X.byHead.clear();
    X.en = new Set(String(data.en || '').split(' ').filter(Boolean));
    (data.e || data).forEach(addRow);
    sortForms();
    X.ready = true;
    return X;
  };
  /* Add entries after loading: a reader's own words, kept in their private data. Rows are arrays or { h, p, en, u, f }. */
  X.extend = function (rows) {
    if (!X.ready || !Array.isArray(rows)) return 0;
    const known = new Set(X.entries.map((e) => norm(e.h) + '|' + e.p));
    let added = 0;
    rows.forEach((r) => {
      const row = Array.isArray(r) ? r : r && r.h ? [r.h, r.p, r.en, r.u, r.f] : null;
      if (!row || !row[0] || !X.POS[row[1]]) return;
      const key = norm(String(row[0]).replace(/^\*/, '')) + '|' + row[1];
      if (known.has(key)) return;
      known.add(key); addRow(row.map((v) => (v == null ? '' : String(v))), X.entries.length); added++;
    });
    if (added) { sortForms(); if (A.analyzeReset) A.analyzeReset(); }
    return added;
  };

  /* ---------- lookup ---------- */
  X.find = (w) => X.byForm.get(norm(w)) || [];
  /* ---------- what to hand the voice ----------
     When the voice cannot be told the language, it guesses from the words: « table », « porter » or « important »
     said alone then come out in English. A French word in front settles it: an article for a noun (which also gives
     its gender), a subject for a verb form, and the name of the word's class for the rest. Sentences are left alone. */
  X.en = new Set();
  X.isEn = (w) => { w = norm(w); return /^[a-z]+$/.test(w) && X.en.has(w); };
  const FR_MARK = /[àâäéèêëîïôöùûüÿçœæ]|['’]$/;
  const STRONG = new Set('le la les un une des du de je tu il elle nous vous ils elles ce cet cette ces mon ma mes ta tes sa ses notre votre leur leurs que qui ne pas et ou au aux dans sur avec est sont'.split(' '));
  const looksFrench = (t) => { const w = norm(t); if (FR_MARK.test(w) || STRONG.has(w)) return true; return w.split('-').some((p) => /^[a-z]+$/.test(p) && !X.en.has(p)); };
  const PRON = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const COMMON_V = new Set(['être', 'avoir', 'faire', 'aller', 'dire', 'pouvoir', 'vouloir', 'savoir', 'voir', 'venir', 'devoir', 'prendre', 'mettre']);
  function nounSaid(e, form, tag) {
    const s = spec(e.f);
    if (!form || norm(form) === norm(e.h)) {
      if (e.p === 'nmpl' || e.p === 'nfpl') return 'des ' + e.h;
      if (e.p === 'nmf') return 'un ' + e.h + ', une ' + e.h;
      return (e.p === 'nf' ? 'une ' : 'un ') + e.h + (s.f ? ', une ' + s.f : '');
    }
    const t = tag || '';
    return (/p$/.test(t) ? 'des ' : t === 'f' ? 'une ' : 'un ') + form;
  }
  function wordSaid(w, e, tag, verb) {
    if (e && X.isNoun(e)) return nounSaid(e, w, tag);
    if (!X.isEn(w)) return w;
    if (verb && verb.p != null && 'PIJFCS'.indexOf(verb.t) >= 0) { const pr = PRON[verb.p]; return (pr === 'je' && /^[aeiouyhàâéèêëîïôûù]/i.test(w) ? 'j’' : pr + ' ') + w; }
    const lab = !e ? 'Le mot' : e.p === 'v' ? 'Le verbe' : e.p === 'adj' ? 'L’adjectif' : e.p === 'adv' ? 'L’adverbe' : e.p === 'np' ? 'Le nom' : 'Le mot';
    return lab + ' : ' + w + '.';
  }
  /* true when a text is long enough, or French-looking enough, to be read in French without help */
  X.soundsFrench = function (text) { const toks = L.tokens(String(text)); return toks.length > 3 || toks.some((t) => looksFrench(t.t)); };
  /* opt: { entry, head: true when the headword itself is wanted, tag, verb } */
  X.cue = function (text, opt) {
    opt = opt || {};
    const s = String(text).trim();
    if (!X.ready || !s) return s;
    const e = opt.entry || null;
    if (e && opt.head) {
      if (X.isNoun(e)) return nounSaid(e);
      if (e.p !== 'loc') return wordSaid(e.h, e, '', null);
    }
    const toks = L.tokens(s);
    if (!toks.length || toks.length > 3) return s;
    if (toks.length === 1) {
      const w = toks[0].t;
      let ent = e, tag = opt.tag || '';
      if (!ent && !opt.verb) { // no context: « est », « a », « fait » are first of all forms of the commonest verbs
        const fin = L.conj.ready ? L.conj.lookup(norm(w)).filter((k) => 'PIJFCS'.indexOf(k.t) >= 0) : [];
        const core = fin.find((k) => COMMON_V.has(k.inf));
        if (core) return X.isEn(w) ? wordSaid(w, null, '', core) : w;
        const r = X.find(w);
        if (r.length) { ent = r[0].e; tag = r[0].tag; } else if (fin.length && X.isEn(w)) return wordSaid(w, null, '', fin[0]);
      }
      return wordSaid(w, ent, tag, opt.verb || null);
    }
    return toks.some((t) => looksFrench(t.t)) ? s : 'L’expression : ' + s;
  };
  X.verbEntry = function (inf, refl) { const s = X.verbs.get(inf); if (!s) return null; return refl ? s.pron || s.plain : s.plain || s.pron; };
  X.article = function (e, tag) {
    if (!X.isNoun(e)) return '';
    const t = tag || (e.p === 'nm' ? 'm' : e.p === 'nf' ? 'f' : e.p === 'nmpl' ? 'mp' : e.p === 'nfpl' ? 'fp' : 'mf');
    return t === 'm' ? 'un ' : t === 'f' ? 'une ' : t === 'mf' ? 'un / une ' : 'des ';
  };
  /* The headword as a learner should memorise it: with its article, or with « se ». */
  X.label = function (e) { if (X.isNoun(e)) { const s = spec(e.f); return X.article(e) + e.h + (s.f ? ', une ' + s.f : ''); } return e.h; };
  X.formLine = function (e) {
    const fs = X.formsOf(e).map((x) => x[0]).filter((x, i, a) => a.indexOf(x) === i);
    return fs.length > 1 ? fs.join(', ') : '';
  };
  X.usage = (e) => (e.u ? e.u.split(' · ').map((s) => s.trim()).filter(Boolean) : []);
  /* Which small words an entry is built with: used by the filters and the preposition quiz. */
  const BUILD = [['à', /(^|\s)(à|au|aux)(\s|$)/], ['de', /(^|\s)(de|d'|du|des)(\s|$)/], ['en', /(^|\s)en(\s|$)/], ['dans', /(^|\s)dans(\s|$)/], ['sur', /(^|\s)sur(\s|$)/], ['avec', /(^|\s)avec(\s|$)/], ['pour', /(^|\s)pour(\s|$)/], ['par', /(^|\s)par(\s|$)/], ['contre', /(^|\s)contre(\s|$)/], ['que', /(^|\s)(que|qu')(\s|$)/], ['inf', /\+ inf|inf\./], ['subj', /subj/]];
  X.builds = function (e) { const u = norm(e.u + (e.p === 'loc' ? ' ' + e.h : '')), out = []; BUILD.forEach((b) => { if (b[1].test(u)) out.push(b[0]); }); return out; };

  /* ---------- expressions inside a sentence ---------- */
  function tokMatch(pt, w, cs) {
    if (pt.refl) return REFL.has(w);
    if (pt.poss) return POSS.has(w);
    if (pt.inf) return w === pt.inf || cs.some((c) => c.inf === pt.inf);
    return w === pt.lit || (EQ[pt.lit] && EQ[pt.lit].indexOf(w) >= 0);
  }
  const AUX = (cs) => cs.some((c) => (c.inf === 'être' || c.inf === 'avoir') && c.t !== 'K');
  function tryLoc(e, low, cands, i) {
    const pat = e.pat, idx = [];
    let j = i, canSkip = false;
    for (let k = 0; k < pat.length; k++) {
      const pt = pat[k];
      if (pt.gap) { const nx = pat[k + 1]; if (!nx) break; let g = 0, found = -1; for (; g <= 7 && j + g < low.length; g++) if (tokMatch(nx, low[j + g], cands[j + g])) { found = j + g; break; } if (found < 0) return null; j = found; canSkip = false; continue; }
      let s = 0, ok = false;
      for (; s <= (canSkip ? 3 : 1) && j + s < low.length; s++) {
        if (tokMatch(pt, low[j + s], cands[j + s])) { ok = true; break; }
        if (canSkip ? !(SKIP.has(low[j + s]) || AUX(cands[j + s])) : !(k > 0 && (low[j + s] === 'ne' || low[j + s] === "n'"))) break;
      }
      // « j'en ai besoin », « il y fait face » : the closing preposition may be carried by a pronoun
      if (!ok) { if (k === pat.length - 1 && k >= 2 && pat[0].inf && pt.lit && /^(de|à)$/.test(pt.lit)) break; return null; }
      j += s; idx.push(j); j++;
      canSkip = !!(pt.inf || pt.refl);
    }
    return idx.length ? idx : null;
  }
  X.matchLocs = function (low, cands) {
    const out = new Array(low.length).fill(null);
    if (!X.ready) return out;
    for (let i = 0; i < low.length; i++) {
      const w = low[i], keys = [w];
      for (const k in EQ) if (EQ[k].indexOf(w) >= 0 && k !== w) keys.push(k);
      if (REFL.has(w)) keys.push('se');
      if (POSS.has(w)) keys.push('poss');
      cands[i].forEach((c) => { const k = 'v:' + c.inf; if (keys.indexOf(k) < 0) keys.push(k); });
      let best = null;
      keys.forEach((k) => (X.locs.get(k) || []).forEach((e) => { const idx = tryLoc(e, low, cands, i); if (idx && (!best || idx.length > best.idx.length)) best = { e: e, idx: idx }; }));
      if (best) best.idx.forEach((j) => { if (!out[j] || out[j].idx.length < best.idx.length) out[j] = best; });
    }
    return out;
  };

  /* ---------- annotate an analysis: info[i].lex, info[i].ex ---------- */
  const DET_M = new Set(['le', 'un', 'ce', 'cet', 'mon', 'ton', 'son', 'du', 'au', 'aucun', 'quel', 'tout', 'nul']);
  const DET_F = new Set(['la', 'une', 'cette', 'ma', 'ta', 'sa', 'aucune', 'quelle', 'toute', 'nulle']);
  const DET_ANY = new Set(['le', 'la', 'les', "l'", 'un', 'une', 'des', 'du', 'au', 'aux', 'ce', 'cet', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs', 'quelques', 'plusieurs', 'chaque', 'aucun', 'aucune', 'quel', 'quelle', 'quels', 'quelles', "d'", 'de', 'deux', 'trois', 'quatre', 'cinq', 'six', 'dix', 'certains', 'certaines', 'tout', 'toute', 'tous', 'toutes']);
  const FW_NOUN = new Set(['personne', 'bien', 'tout', 'pas', 'mal', 'ensemble', 'devant', 'pour', 'contre', 'oui', 'non', 'or', 'plus', 'moins', 'aucun', 'même']);
  X.annotate = function (an, fr, low, cands) {
    if (!X.ready) return;
    const n = low.length, info = an.info, toks = an.toks;
    const ex = X.matchLocs(low, cands);
    for (let i = 0; i < n; i++) {
      const w = low[i], inf = info[i], prev = low[i - 1] || '';
      if (ex[i]) inf.ex = ex[i];
      if (/^\d/.test(w)) continue;
      // endings and stems quoted in a rule (« -ais, -ait », « ser-, aur- ») are not words
      const before = fr.slice(Math.max(0, toks[i].a - 2), toks[i].a), after = fr.slice(toks[i].b, toks[i].b + 2);
      if (/(^|[\s,;:(«])-$/.test(before) || /^-($|[\s,;:.)»])/.test(after)) { inf.sfx = true; if (inf.verb) { delete inf.verb; an.verbs = an.verbs.filter((v) => v.i !== i); } delete inf.fw; continue; }
      if (inf.sfx) continue;
      let lex = null;
      const nv = X.find(w);
      const afterDet = DET_ANY.has(prev);
      const pickNV = () => {
        if (!nv.length) return null;
        let c = nv[0];
        const nouns = nv.filter((x) => X.isNoun(x.e));
        if (afterDet && nouns.length) {
          const g = DET_F.has(prev) ? 'f' : DET_M.has(prev) ? 'm' : '';
          c = (g && nouns.find((x) => x.tag[0] === g && x.tag.indexOf('mf') < 0)) || nouns[0];
        } else if (nv.length > 1 && nv.some((x) => x.e.p === 'num')) {
          const nextNoun = i + 1 < n && X.find(low[i + 1]).some((x) => X.isNoun(x.e));
          c = nextNoun ? nv.find((x) => x.e.p === 'num') : nv.find((x) => x.e.p !== 'num') || c;
        } else if (nv.length > 1 && nouns.length && nouns.length < nv.length) { // « dehors », « français », « calme » : noun or not?
          const other = nv.find((x) => !X.isNoun(x.e));
          const afterPrep = /^(en|de|d'|à|par|sans|pour|avec|sur|sous|dans|entre|comme|du|au)$/.test(prev);
          const afterNoun = !L.fw(prev) && X.find(prev).some((x) => X.isNoun(x.e));
          const afterBe = i > 0 && cands[i - 1].some((k) => /^(être|sembler|devenir|rester|paraître)$/.test(k.inf));
          if (afterPrep) c = nouns[0];
          else if (other.e.p !== 'adj' || afterNoun || afterBe) c = other;
        }
        return { e: c.e, tag: c.tag, all: nv.map((x) => x.e).filter((e, k, a) => a.indexOf(e) === k) };
      };
      // a doubtful verb reading of a word the lexicon only knows as a noun or an adjective (« en revanche », « la choucroute »)
      if (inf.verb && inf.verb.conf === 'probable' && inf.auxOf == null && nv.length && !X.verbEntry(inf.verb.inf)) { delete inf.verb; an.verbs = an.verbs.filter((v) => v.i !== i); }
      // a capitalised word the lexicon knows as a name (« René Descartes »)
      if (inf.verb && inf.verb.conf === 'probable' && inf.auxOf == null && /^\p{Lu}/u.test(an.toks[i].t) && nv.some((y) => y.e.p === 'np')) { delete inf.verb; an.verbs = an.verbs.filter((v) => v.i !== i); }
      if (inf.verb) {
        const v = inf.verb;
        if (v.t === 'K' && v.conf === 'probable' && nv.length) lex = pickNV();
        else {
          let refl = false;
          for (let j = i - 1; j >= Math.max(0, i - 3); j--) if (REFL.has(low[j]) && !(low[j] === 'nous' || low[j] === 'vous') || ((low[j] === 'nous' || low[j] === 'vous') && j > 0 && low[j - 1] === low[j])) { refl = true; break; }
          if (!refl && inf.verb.aux === 'être' && !inf.verb.passive && !L.conj.usesEtre(v.inf)) refl = true;
          const ve = X.verbEntry(v.inf, refl);
          if (ve) lex = { e: ve, tag: '', all: [ve].concat(nv.map((x) => x.e)).filter((e, k, a) => a.indexOf(e) === k), refl: refl && ve.pron };
          else lex = pickNV();
        }
      } else if (inf.fw) {
        if (afterDet && prev !== 'de' && prev !== "d'" && FW_NOUN.has(w) && nv.some((x) => X.isNoun(x.e))) lex = pickNV();
        else if (nv.length) inf.lexAlt = pickNV();
      } else {
        lex = pickNV();
        if (!lex && w.indexOf('-') > 0) { // composed words: look at the parts
          const parts = w.split('-').map((p) => X.find(p)[0] || (L.fw(p) ? { e: { h: p, p: '', en: L.fw(p)[1], u: '', f: '' } } : null));
          if (parts.every(Boolean)) lex = { e: { h: toks[i].t, p: 'composé', en: parts.map((p) => p.e.en.split(/[;,]/)[0]).join(' + '), u: '', f: '', synth: true }, tag: '', all: [] };
        }
        if (!lex && cands[i].length) { const ve = X.verbEntry(cands[i][0].inf); if (ve) lex = { e: ve, tag: '', all: [ve], guess: true }; }
        if (!lex && /^\p{Lu}/u.test(toks[i].t) && i > 0 && !/[.!?…]\s*$/.test(fr.slice(toks[i - 1].b, toks[i].a))) inf.np = true;
      }
      if (lex) {
        if (X.isNoun(lex.e) && (lex.tag === 'mf' || lex.tag === 'mfp')) lex.tag = DET_F.has(prev) ? 'f' : DET_M.has(prev) ? 'm' : lex.tag;
        inf.lex = lex;
      }
    }
  };

  /* ---------- vocabulary of a set of texts ---------- */
  X.vocabOf = function (texts, opt) {
    opt = opt || {};
    const seen = new Map();
    (Array.isArray(texts) ? texts : [texts]).forEach((t) => {
      if (!t) return;
      const an = A.analyze(L.typo(t));
      an.info.forEach((inf, i) => {
        const push = (e, tag) => { if (!e || e.synth || e.p === 'np' || (!opt.basic && e.b)) return; if (!seen.has(e.id)) seen.set(e.id, { e: e, tag: tag || '', n: 0, ctx: t }); seen.get(e.id).n++; };
        if (inf.ex) push(inf.ex.e);
        if (inf.lex && !inf.lex.guess) push(inf.lex.e, inf.lex.tag);
      });
    });
    return Array.from(seen.values());
  };
})();
