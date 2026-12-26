/* The cheat sheet page: data/cheatsheet.js in columns on screen, and on two printed pages plus one for each part beyond the outline
   (see the print rules in css/site.css). Section numbers under each block open the notes. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline;
  A.views.cheatsheet = () => {
    const sheet = h('div', { class: 'cs' }), extra = {};   /* each part beyond the outline starts a new printed page */
    A.cheatsheet.forEach((g) => { const part = g.part === 'across' ? null : g.part, into = A.part(g.part) && A.part(g.part).beyond ? (extra[g.part] = extra[g.part] || h('div', { class: 'cs cs-beyond' })) : sheet;
      into.append(h('h2', { class: 'cs-part', 'data-part': part }, part ? h('i', { class: 'key', 'aria-hidden': 'true' }) : null, g.title));
      g.blocks.forEach((b) => { const refs = (b.refs || '').split(/\s+/).filter(Boolean);
        into.append(h('section', { class: 'cs-block', id: 'cs-' + b.id, 'data-part': part }, h('h3', null, inline(b.title)),
          h('ul', null, b.items.map((it) => h('li', null, inline(it)))),
          refs.length ? h('p', { class: 'cs-refs' }, 'In the notes: ', inline(A.tableRefs(refs.join(', ')))) : null)); }); });
    const beyond = Object.values(extra); if (A.refTitles) [sheet].concat(beyond).forEach((el) => A.refTitles(el));
    const print = h('button', { type: 'button', class: 'btn pri', onclick: () => { try { window.print(); } catch (e) { /* the viewer may not allow printing */ } } }, 'Print or save as PDF');
    return h('div', { class: 'page cs-page' }, h('div', { class: 'col cs-head' }, h('h1', null, 'Cheat sheet'),
      h('p', { class: 'lead' }, 'The fourteen units of the outline on two printed pages, and the Preliminaries and Parts V to IX on one more page each: the definitions, theorems and rates in the notation of the notes, which tool to use when, numbers to know, common mistakes and proof techniques.'),
      h('div', { class: 'cs-tools' }, print, h('p', { class: 'small muted' }, 'Prints the outline on the two sides of one letter or A4 sheet, and the Preliminaries and Parts V to IX on a page each, in light colors whatever the theme. If nothing happens, your viewer blocks printing: open index.html from the zip and print from there, or use cheatsheet.pdf in the zip.'))), sheet, ...beyond); };
})();
