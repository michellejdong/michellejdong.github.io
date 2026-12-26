/* Interactive illustrations inside the notes. A ":::fig name" block in the unit text draws App.ix[name] when one is
   registered (otherwise the static sketch of that name). Each illustration gets a small kit: controls that redraw it,
   a chart or canvas, a "Plotted" key that gives the formula of everything drawn, and a readout line that states the
   numbers the controls produce. Controls given a sym are formal variables (symbols of the formula); k.row lays them
   out apart from the other settings. Colors are theme tokens, so the illustrations follow the palette and the part
   of the course they sit in. */
(() => {
  'use strict';
  const A = window.App, P = window.Plot, UI = window.UI, h = A.h, s = A.s;
  const IX = window.IX = { defs: {} };
  A.ix = IX.defs;
  IX.add = (id, build) => { IX.defs[id] = build; };

  /* numerics shared by the illustrations */
  IX.lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  IX.logs = (a, b, n) => IX.lin(Math.log10(a), Math.log10(b), n).map((v) => Math.pow(10, v));
  IX.relu = (t) => (t > 0 ? t : 0);
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  IX.lgamma = (z) => { if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - IX.lgamma(1 - z); z -= 1; let x = LG[0]; for (let i = 1; i < 9; i++) x += LG[i] / (z + i); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  IX.lchoose = (n, k) => IX.lgamma(n + 1) - IX.lgamma(k + 1) - IX.lgamma(n - k + 1);
  /* trapezoid mean of g over a grid */
  IX.mean = (xs, g) => { let t = 0; const n = xs.length; for (let i = 0; i < n; i++) t += g(xs[i]) * (i === 0 || i === n - 1 ? 0.5 : 1); return t / (n - 1); };
  IX.num = (v, d) => (v == null || !isFinite(v) ? '\u2013' : Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? P.fmt(v) : v.toFixed(d == null ? 2 : d));
  IX.sci = (v) => { if (!isFinite(v)) return '\\infty'; if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return Math.abs(e) <= 3 ? String(+v.toPrecision(3)) : (+m.toFixed(1)) + '\\times10^{' + e + '}'; };

  /* resolve theme colors (CSS variables) to RGB triples, for drawing on a canvas */
  IX.colors = (host, names) => { const probe = h('span', { style: { display: 'none' } }); host.append(probe); const out = {};
    names.forEach((n) => { probe.style.color = 'var(--' + n + ')'; const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]; out[n] = [+m[0], +m[1], +m[2]]; }); probe.remove(); return out; };
  IX.mix = (a, b, t) => [a[0] * t + b[0] * (1 - t), a[1] * t + b[1] * (1 - t), a[2] * t + b[2] * (1 - t)];
  IX.css = (c) => 'rgb(' + c.map((v) => Math.round(v)).join(',') + ')';

  /* fill a canvas from f(x, y): values in [-1, 1] on a diverging scale (negative s1, positive s2), or [0, 1] with o.seq */
  IX.heat = (k, cv, size, f, o) => { o = o || {}; const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(size * dpr); if (cv.width !== W) { cv.width = W; cv.height = W; }
    const C = k.colors(['s1', 's2', 'paper', 'ink']), ctx = cv.getContext('2d'), img = ctx.createImageData(W, W), bx = o.box || [-1, 1, -1, 1], res = o.res || 2, d = img.data;
    for (let py = 0; py < W; py += res) for (let px = 0; px < W; px += res) { const x = bx[0] + (px + res / 2) / W * (bx[1] - bx[0]), y = bx[3] - (py + res / 2) / W * (bx[3] - bx[2]), v = Math.max(-1, Math.min(1, f(x, y)));
      const c = o.seq ? IX.mix(C.s1, C.paper, Math.abs(v)) : v >= 0 ? IX.mix(C.s2, C.paper, v) : IX.mix(C.s1, C.paper, -v);
      for (let dy = 0; dy < res && py + dy < W; dy++) for (let dx = 0; dx < res && px + dx < W; dx++) { const q = ((py + dy) * W + px + dx) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; } }
    ctx.putImageData(img, 0, 0); return { ctx, W, C, dpr }; };

  /* a visible title for a picture that is not a chart, kept equal to its aria-label as the picture redraws */
  const titled = (el) => { const t = h('p', { class: 'ptitle' }, el.getAttribute('aria-label'));
    if (window.MutationObserver) new MutationObserver(() => { t.textContent = el.getAttribute('aria-label'); }).observe(el, { attributes: true, attributeFilter: ['aria-label'] }); return t; };
  function kit(id, host) {
    const name = 'ix-' + id; let draw = () => {}, themed = false;
    const k = {
      on: (fn) => { draw = fn; },
      redraw: () => draw(),
      slider: (o) => UI.slider(name, o, () => draw()),
      /* seg(label, options, value, fn, { sym }): a segmented choice; with sym it sets a symbol of the formula */
      seg: (label, options, value, fn, o) => { const el = UI.seg(options, value, (v) => { fn(v); draw(); }); el.setAttribute('aria-label', label);
        return UI.mark(h('div', { class: 'pick' }, h('span', { 'aria-hidden': 'true' }, o && o.sym ? [h('span', { class: 'sym' }, A.tex(o.sym)), ' '] : null, label), el), o); },
      check: (o, fn) => UI.check(name, o, (v) => { if (fn) fn(v); draw(); }),
      button: (text, fn) => UI.button(text, () => { fn(); draw(); }),
      /* the controls of an illustration, in two groups: formal variables (sliders with a sym) and other settings */
      row: (...els) => { const r = UI.groups(els); host.append(r); return r; },
      /* the key under a picture that is not a chart: rows { color, kind, bg, name, fn } as in Plot.key */
      plotted: (rows, title, into) => { const el = h('div', { class: 'plotted', hidden: true }); (into || host).append(el); el.set = (r, t) => P.key(el, r, t || title); if (rows) el.set(rows); return el; },
      box: (cls) => { const d = h('div', { class: 'ix-box' + (cls ? ' ' + cls : '') }); host.append(d); return d; },
      chart: (o, into) => P.chart(into || k.box(), Object.assign(into ? { w: 400, h: 290, series: [] } : { h: 250, series: [] }, o)),
      field: (o, into) => P.field(into || k.box(), Object.assign({ h: 340, w: 640, xmin: -1, xmax: 1, ymin: -1, ymax: 1, f: () => 0, levels: [], key: 'blank' }, o)),
      svg: (w, hgt, label, into) => { const el = s('svg', { viewBox: '0 0 ' + w + ' ' + hgt, role: 'img', 'aria-label': label, class: 'ix-svg' }); (into || k.box()).append(titled(el), el); return el; },
      canvas: (w, hgt, label, into) => { const c = h('canvas', { width: w, height: hgt, role: 'img', 'aria-label': label, class: 'ix-canvas' }); (into || k.box()).append(titled(c), c); k.usesCanvas = true;
        if (!themed) { themed = true; const re = () => draw(); document.addEventListener('dlt-theme', re); A.onLeave(() => document.removeEventListener('dlt-theme', re)); } return c; },
      read: () => { const p = h('p', { class: 'ix-read', 'aria-live': 'polite' }); host.append(p); p.say = (t) => p.replaceChildren(...[].concat(A.inline(t)).flat(Infinity)); return p; },
      key: (items) => { const el = h('div', { class: 'legend ix-key' }, items.map((q) => h('span', null, h('i', { style: { background: q[0], width: '14px', height: '14px', borderRadius: '4px' } }), q[1]))); host.append(el); return el; },
      grid: (...boxes) => { const g = h('div', { class: 'ix-two' }, boxes); host.append(g); return g; },
      colors: (names) => IX.colors(host, names),
      seed: 1,
    };
    return k;
  }

  /* mount an illustration into host and draw it at once, so the page has its final height before anyone scrolls in it.
     A canvas needs the theme's colors, which only resolve once the host is in the page: those are drawn again then. */
  IX.mount = (id, host) => { const build = IX.defs[id]; if (!build) return false; const k = kit(id, host); host.classList.add('ix-host'); build(host, k); k.redraw(); if (A.numberPlots) A.numberPlots(host);
    if (k.usesCanvas) { let tries = 0; const again = () => { if (host.isConnected) k.redraw(); else if (++tries < 240) requestAnimationFrame(again); }; requestAnimationFrame(again); } return true; };
})();
