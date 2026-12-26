/* "At the frontier": how the ideas of a unit, or of a lineage of the Generations page, are used in current research.
   The items are in data/frontier.js and the papers in data/library.js. A.frontierBox(unit) goes at the end of a unit's
   notes ("#u-gd@frontier" opens the notes at it), A.frontierRefs(unit) gives its papers for the Sources stage, and
   A.lineageFrontierBox(lineage) ends a lineage's generations on the Generations page. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s;
  const inline = (x) => A.inline(x);

  /* a flag on a summit */
  const icon = () => s('svg', { class: 'front-ico', viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: 'M2.6 20.6 9 9.8l3.5 5.8 2.8-4.1 6.1 9.1z', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    s('path', { d: 'M9 9.8V2.9', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    s('path', { d: 'M9 3.1l5.8 1.8L9 6.7z', fill: 'currentColor' }));

  const join = (xs, sep) => xs.flatMap((x, i) => (i ? [sep, x] : [x]));
  const cite = (id) => { const r = A.lib(id); if (!r) return null;
    return h('span', { class: 'front-ref' }, A.link(r.url, r.title), ' (' + r.by + (r.year ? ', ' + r.year : '') + ')'); };
  const item = (it) => { const refs = it.refs.map(cite).filter(Boolean);
    return h('li', null, h('p', { class: 'front-h' }, inline(it.h)), h('p', { class: 'front-t' }, inline(it.t)),
      refs.length ? h('p', { class: 'front-src' }, h('span', { class: 'front-lab' }, refs.length > 1 ? 'Papers: ' : 'Paper: '), ...join(refs, '; ')) : null); };
  const box = (attrs, title, lead, items) => { const hid = attrs.id + '-h';
    return h('section', Object.assign({ class: 'frontier', 'aria-labelledby': hid }, attrs), h('div', { class: 'front-top' }, icon(), h('h3', { id: hid }, title)),
      h('p', { class: 'front-lead' }, lead), h('ol', { class: 'front-list' }, items.map(item))); };

  A.frontierBox = (u) => { const items = (A.frontier || {})[u.id]; if (!items || !items.length) return null;
    return box({ id: 'sec-frontier' }, 'At the frontier', 'How the ideas of this unit are used in current research. Each item names its paper; the papers are also listed under Sources.', items); };
  A.frontierRefs = (u) => [...new Set(((A.frontier || {})[u.id] || []).flatMap((it) => it.refs))].filter((id) => A.lib(id));
  A.lineageFrontierBox = (lin) => { const items = (A.lineageFrontier || {})[lin.id]; if (!items || !items.length) return null;
    return box({ id: 'gnfr-' + lin.id, class: 'frontier gen-frontier' }, 'Where it is heading', 'Recent work that carries this lineage past its last generation.', items); };
})();
