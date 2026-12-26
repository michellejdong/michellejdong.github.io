/* "How to read this plot": under every figure, what its axes measure, what its curves, points and colors stand for,
   and what the picture shows. The text is in data/reading.js; this file lays it out and adds "logarithmic scale"
   to an axis that uses one. Figures with more than one plot get numbered plot titles (Plot 1, Plot 2) to match. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline;
  const plots = (root) => [...root.querySelectorAll('.chart svg, svg.ix-svg, canvas.ix-canvas')];
  A.numberPlots = (root) => { const t = [...root.querySelectorAll('.ptitle')]; if (t.length > 1) t.forEach((p, i) => p.setAttribute('data-n', String(i + 1))); };
  const scale = (el, ax) => (el && el.dataset && el.dataset[ax + 'log'] === '1' ? h('span', { class: 'ht-log' }, ', on a logarithmic scale') : null);
  A.howto = (kind, id, root) => { const r = ((A.reading || {})[kind] || {})[id]; if (!r) return null;
    const ps = plots(root), many = r.axes.length > 1, dl = h('dl', { class: 'ht' });
    r.axes.forEach((ax, i) => { const el = ps[i], name = many ? 'Plot ' + (i + 1) : null;
      if (typeof ax === 'string') { dl.append(h('dt', null, name || 'The picture'), h('dd', null, inline(ax))); return; }
      if (many) dl.append(h('dt', null, name), h('dd', null, h('span', { class: 'ht-row' }, h('span', { class: 'ht-ax' }, 'Horizontal: '), inline(ax[0]), scale(el, 'x')), h('span', { class: 'ht-row' }, h('span', { class: 'ht-ax' }, 'Vertical: '), inline(ax[1]), scale(el, 'y'))));
      else dl.append(h('dt', null, 'Horizontal axis'), h('dd', null, inline(ax[0]), scale(el, 'x')), h('dt', null, 'Vertical axis'), h('dd', null, inline(ax[1]), scale(el, 'y'))); });
    dl.append(h('dt', null, 'What you see'), h('dd', null, inline(r.see)), h('dt', null, 'What it shows'), h('dd', null, inline(r.means)));
    return h('details', { class: 'howto', open: true, 'data-plots': String(ps.length) }, h('summary', null, many ? 'How to read these plots' : 'How to read this plot'), dl); };
})();
