/* Look-ups over data/concepts.js: the concept behind a theorem of the notes, a glossary term or a formula sheet item,
   and the "Why it matters" line drawn under each of them. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline;
  let byId = null, byThm = null, byTerm = null, bySheet = null;
  const index = () => { if (byId) return; byId = {}; byThm = {}; byTerm = {}; bySheet = {};
    (A.concepts || []).forEach((c) => { byId[c.id] = c; if (c.thm) byThm[c.unit + '|' + c.thm] = c;
      (c.gloss || []).forEach((t) => { byTerm[t.toLowerCase()] = c; }); (c.sheet || []).forEach((s) => { bySheet[s] = c; }); }); };
  A.concept = (id) => { index(); return byId[id] || null; };
  A.conceptForThm = (unit, name) => { index(); return byThm[unit + '|' + String(name || '').trim()] || null; };
  A.conceptForTerm = (term) => { index(); return byTerm[String(term).toLowerCase()] || null; };
  A.conceptForSheet = (name) => { index(); return bySheet[name] || null; };
  /* the motivation for a glossary term: its own line if the concept has one for it, else the concept's */
  A.whyForTerm = (term) => { const c = A.conceptForTerm(term); if (!c) return null; return { c, text: (c.termWhy || {})[term] || c.why }; };
  const webLink = (c) => (A.views.web ? h('a', { class: 'why-web', href: '#web@' + c.id, title: 'See how ' + c.name.replace(/\$/g, '') + ' connects to the rest of the course' }, 'In the concept web') : null);
  /* the block under a definition or theorem */
  A.whyBlock = (c, text) => h('div', { class: 'why' }, h('span', { class: 'why-h' }, 'Why it matters. '), inline(text || c.why), ' ', webLink(c));
})();
