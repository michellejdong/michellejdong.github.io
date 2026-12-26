/* Defined terms. Each glossary phrase that appears in the text becomes a small button that opens a card with the
   definition, the symbol the notes use for it and its defining equation. App.linkTerms(root) marks the first
   occurrence of each term in each section (or quiz item, problem, figure, glossary entry); a MutationObserver on
   #main does it for everything drawn later. Formulas, links, headings, bold defining occurrences and the live
   parts of the figures (controls, readouts, keys) are left alone. */
(() => {
  'use strict';
  const A = window.App, h = A.h;
  let reI = null, reC = null; const byPhrase = new Map(), byId = new Map();
  const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0142/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const SKIP = '.katex, a, button, .ptitle, .gloss dt, [role="button"], strong, b, h1, h2, h3, h4, h5, code, pre, label, select, option, textarea, input, svg, canvas, summary, .head, .ix-host, .chart, .stats, .ctl, .cpanel, .plotted, .legend, .tip, .ix-read, .side, .top, .tc-top, .tc-rows, .tc-src, .opts, .tablewrap, .datatable, .results, .lookpanel, nav, #toasts, [data-noterms]';
  const SCOPES = ['.cs-block', '.sec', '.fig', '.mcq', '.problem', 'dd', '.sheet .thm', '.goals', '.tc-body', 'figure', '.lead'];

  function build() {
    const ci = [], cs = [];
    A.glossary.forEach((g) => { g.id = g.id || slug(g.term); byId.set(g.id, g);
      (g.links || [g.term.toLowerCase()]).forEach((p) => { byPhrase.set(p.toLowerCase(), g); ci.push([p.toLowerCase(), g]); });
      (g.cs || []).forEach((p) => { byPhrase.set('\u0000' + p, g); cs.push([p, g]); }); });
    const mk = (list, flags) => { if (!list.length) return null; list.sort((a, b) => b[0].length - a[0].length);
      return new RegExp('(^|[^\\p{L}\\p{N}_])(' + list.map((p) => esc(p[0]) + (p[1].x ? '(?!' + p[1].x + ')' : '')).join('|') + ')(?![\\p{L}\\p{N}_])', flags); };
    reI = mk(ci, 'giu'); reC = mk(cs, 'gu');
  }
  const ready = () => { if (!reI && A.glossary.length) build(); return !!reI; };
  A.term = (id) => { ready(); return byId.get(id); };

  /* where a term is defined: the section of its unit whose text has it in bold, or its Definition block */
  const sources = new Map();
  A.termSource = (g) => { if (sources.has(g.id)) return sources.get(g.id); const u = A.unit(g.unit); let sec = null, at = -1;
    if (u) { const names = (g.links || []).concat(g.cs || [], [g.term]).map((p) => p.toLowerCase());
      if (g.sec) { const id = g.sec.split('/')[1]; at = u.sections.findIndex((s) => s.id === id); }
      if (at < 0) at = u.sections.findIndex((s) => { const b = s.body.toLowerCase(); return names.some((p) => b.includes('**' + p + '**') || b.includes('**' + p + '.**') || b.includes('definition | ' + p)); });
      if (at < 0) at = u.sections.findIndex((s) => { const b = s.body.toLowerCase(); return names.some((p) => b.includes(p)); });
      if (at >= 0) sec = u.sections[at]; }
    const out = u ? { unit: u, sec, n: sec ? u.n + '.' + (at + 1) : null } : null; sources.set(g.id, out); return out; };

  const unitNow = () => { const m = (location.hash || '').match(/^#u-([a-z]+)/); return m ? m[1] : null; };
  const scopes = new WeakMap();
  const scopeOf = (el) => { for (const q of SCOPES) { const s = el.closest(q); if (s) return s; } return el.closest('p, li, div') || el; };

  A.linkTerms = (root) => {
    if (!root || !ready()) return; const unit = unitNow();
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { const p = n.parentElement; return p && /\S/.test(n.nodeValue) && !p.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach((n) => { const text = n.nodeValue, hits = [];
      [reI, reC].forEach((re, k) => { if (!re) return; re.lastIndex = 0; let m;
        while ((m = re.exec(text))) { const w = m[2], at = m.index + m[1].length, g = byPhrase.get(k ? '\u0000' + w : w.toLowerCase()); if (g) hits.push({ at, end: at + w.length, g }); if (re.lastIndex <= m.index) re.lastIndex = m.index + 1; } });
      if (!hits.length) return;
      const p = n.parentElement, sc = scopeOf(p), selfEl = p.closest('[data-term-self]'), self = selfEl ? selfEl.getAttribute('data-term-self') : null; let seen = scopes.get(sc); if (!seen) { seen = new Set(); scopes.set(sc, seen); }
      hits.sort((a, b) => a.at - b.at || b.end - a.end); const keep = []; let last = 0;
      hits.forEach((x) => { if (x.at < last) return; last = x.end;
        if (seen.has(x.g.id) || (self && self.split(' ').includes(x.g.id)) || (x.g.only && !(unit && x.g.only.includes(unit)))) return;
        if (x.g.nb) { x.g.nbRe = x.g.nbRe || new RegExp('(?:' + x.g.nb + ')$', 'i'); if (x.g.nbRe.test(text.slice(Math.max(0, x.at - 40), x.at))) return; }
        seen.add(x.g.id); keep.push(x); });
      if (!keep.length) return;
      const frag = document.createDocumentFragment(); let pos = 0;
      keep.forEach((x) => { if (x.at > pos) frag.append(text.slice(pos, x.at));
        frag.append(h('span', { class: 'term', role: 'button', tabindex: 0, 'data-term': x.g.id, 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: x.g.term }, text.slice(x.at, x.end))); pos = x.end; });
      if (pos < text.length) frag.append(text.slice(pos)); n.replaceWith(frag); }); };

  /* the card */
  let card = null, anchor = null, trail = [];
  const close = (back) => { if (!card || card.hidden) return; card.hidden = true; trail = [];
    if (anchor) { anchor.setAttribute('aria-expanded', 'false'); if (back && anchor.isConnected) anchor.focus({ preventScroll: true }); } anchor = null; };
  const place = () => { if (!card || card.hidden || !anchor) return; const vw = window.innerWidth, vh = window.innerHeight;
    if (vw < 600) { card.classList.add('sheet'); card.style.left = card.style.top = ''; return; } card.classList.remove('sheet');
    const r = anchor.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) { close(false); return; }
    const w = card.offsetWidth, ht = card.offsetHeight; let top = r.bottom + 8; if (top + ht > vh - 8 && r.top - ht - 8 >= 8) top = r.top - ht - 8;
    card.style.left = Math.round(Math.max(8, Math.min(r.left - 12, vw - w - 8))) + 'px'; card.style.top = Math.round(Math.max(8, Math.min(top, vh - ht - 8))) + 'px'; };
  const fill = (g) => { const src = A.termSource(g), here = unitNow(), body = h('div', { class: 'tc-body' });
    const rows = [g.sym ? [h('dt', null, 'Symbol'), h('dd', null, A.tex(g.sym))] : null, g.eq ? [h('dt', null, g.sym ? 'Defined by' : 'Formula'), h('dd', { class: 'tc-eq' }, A.tex(g.eq, true))] : null].filter(Boolean);
    const goSec = (e) => { e.preventDefault(); close(false); const id = 'sec-' + src.sec.id;
      if (here === src.unit.id && document.getElementById(id)) { const el = document.getElementById(id); el.scrollIntoView({ block: 'start', behavior: Math.abs(el.getBoundingClientRect().top) > 1.5 * window.innerHeight || A.reduced() ? 'auto' : 'smooth' }); if (A.focusHead) A.focusHead(el); }
      else A.go('u-' + src.unit.id + '-learn', { scrollTo: id }); };
    body.append(h('div', { class: 'tc-top' }, trail.length ? h('button', { type: 'button', class: 'tc-back', 'aria-label': 'Back to ' + trail[trail.length - 1].term, onclick: () => fill(trail.pop()) }, '\u2190') : null,
        h('p', { class: 'tc-t', id: 'tc-title' }, g.term), h('button', { type: 'button', class: 'tc-x', 'aria-label': 'Close', onclick: () => close(true) }, '\u00d7')),
      rows.length ? h('dl', { class: 'tc-rows' }, rows) : null, h('p', { class: 'tc-def', 'data-term-self': g.id }, A.inline(g.def)),
      (() => { const w = A.whyForTerm ? A.whyForTerm(g.term) : null; return w ? h('p', { class: 'tc-why', 'data-term-self': g.id }, h('span', { class: 'why-h' }, 'Why it matters. '), A.inline(w.text)) : null; })(),
      h('p', { class: 'tc-src' }, src && src.sec ? h('a', { href: '#u-' + src.unit.id + '-learn', onclick: goSec }, 'Defined in ' + src.n + ' ' + src.sec.title) : src ? h('a', { href: '#u-' + src.unit.id }, 'Unit ' + src.unit.n + ': ' + src.unit.title) : null,
        h('a', { href: '#glossary', onclick: (e) => { e.preventDefault(); close(false); A.go('glossary', { scrollTo: 'g-' + g.id, q: '' }); } }, 'All terms in the glossary')));
    card.replaceChildren(body); card.setAttribute('aria-label', g.term); card.dataset.term = g.id; A.linkTerms(body); place(); };
  const open = (btn) => { const g = A.term(btn.getAttribute('data-term')); if (!g) return;
    if (!card) { card = h('div', { class: 'termcard', role: 'dialog', tabindex: -1, hidden: true }); document.body.append(card); }
    if (anchor && anchor !== btn) anchor.setAttribute('aria-expanded', 'false');
    const inCard = card.contains(btn); if (inCard && card.dataset.term) trail.push(A.term(card.dataset.term)); else { trail = []; anchor = btn; btn.setAttribute('aria-expanded', 'true'); }
    card.hidden = false; fill(g); card.focus({ preventScroll: true }); };
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('.term');
    if (t) { e.preventDefault(); if (t === anchor && card && !card.hidden) close(false); else open(t); return; }
    if (card && !card.hidden && e.target.isConnected && !card.contains(e.target)) close(false); });
  document.addEventListener('keydown', (e) => { const t = e.target.closest && e.target.closest('.term');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); return; }
    if (e.key === 'Escape' && card && !card.hidden) { e.stopPropagation(); close(true); } }, true);
  window.addEventListener('scroll', () => place(), { passive: true, capture: true }); window.addEventListener('resize', () => place());
  window.addEventListener('hashchange', () => close(false));

  /* link everything the views draw */
  A.watchTerms = () => { const main = document.getElementById('main'); if (!main || !window.MutationObserver) return;
    const obs = new MutationObserver((list) => { const roots = new Set();
      list.forEach((m) => m.addedNodes.forEach((n) => { const el = n.nodeType === 1 ? n : n.parentElement; if (el && el.isConnected && !el.closest(SKIP)) roots.add(el); }));
      roots.forEach((r) => { for (const o of roots) if (o !== r && o.contains(r)) { roots.delete(r); return; } });
      roots.forEach((r) => A.linkTerms(r)); obs.takeRecords(); });
    obs.observe(main, { childList: true, subtree: true }); A.linkTerms(main); };
})();
