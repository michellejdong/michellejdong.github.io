/* Clips: short animated explanations. A clip is a picture drawn as a function of time t (in seconds) into an SVG
   frame, with captions that change at given moments. Every clip uses the same player: a play button, a scrubber, the
   time, a speed button, the current caption under the picture, and a transcript whose lines jump to their moment.
   Keyboard: Space or K plays and pauses, the arrow keys step two seconds, Home and End jump to the ends.
   A clip never starts by itself. It shows a still frame (its poster) until it is played, and it pauses when it
   scrolls out of view, when the tab is hidden and when the page changes. Colors are theme classes, so a clip follows
   the palette, dark mode and the part of the course it sits in.

   CL.add(id, { title, dur, w, h, poster, cues: [[t, caption], ...], init(S), frame(P, t, S, st) })
     init(S) runs once and returns the clip's state st; frame draws the picture at time t with the pen P.
   The pen draws with style strings: a color (ink, ink2, ink3, s1, s2, s3, acc, rule, paper), a width such as w2,
   dash or dots, a fill F<color> (Fsoft is the part's light tint, Fwash the page tint), an opacity o0 to o100.
   Text styles: a color, a size in pixels, mid or end for the anchor, b for bold, i for italic, an opacity.
   S has timing helpers: S.u(t, a, b) is the progress from a to b, clamped to [0, 1]; S.e eases it; S.lerp;
   S.fade(t, a, b, c, d) rises from a to b and falls from c to d; S.rng(seed) is a fixed random stream and
   S.gauss(r) a normal draw from it. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s, inline = A.inline;
  const CL = window.CL = { defs: {} };
  A.clips = CL.defs;
  CL.add = (id, spec) => { CL.defs[id] = spec; };

  /* ---------- the pen: one frame as SVG markup ---------- */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r1 = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 10) / 10);
  const COLORS = { ink: 1, ink2: 1, ink3: 1, s1: 1, s2: 1, s3: 1, acc: 1, rule: 1, paper: 1, soft: 1, wash: 1, pop: 1 };
  const styleOf = (st, text) => { const cls = [], at = {}; let size = null, anchor = null, weight = null, ital = false;
    String(st || '').split(/\s+/).forEach((tk) => { if (!tk) return;
      if (tk[0] === 'F' && COLORS[tk.slice(1)]) cls.push('f-' + tk.slice(1));
      else if (/^w\d+(\.\d+)?$/.test(tk)) at['stroke-width'] = +tk.slice(1);
      else if (tk === 'dash' || tk === 'dots' || tk === 'round') cls.push(tk);
      else if (/^o\d+$/.test(tk)) at.opacity = Math.min(100, +tk.slice(1)) / 100;
      else if (text && /^\d+(\.\d+)?$/.test(tk)) size = +tk;
      else if (text && tk === 'mid') anchor = 'middle'; else if (text && tk === 'end') anchor = 'end';
      else if (text && tk === 'b') weight = 700; else if (text && tk === 'i') ital = true;
      else if (COLORS[tk]) cls.push((text ? 'f-' : 'k-') + tk); });
    if (text) { at['font-size'] = size || 16; if (anchor) at['text-anchor'] = anchor; if (weight) at['font-weight'] = weight; if (ital) at['font-style'] = 'italic'; }
    at.class = (text ? 'tx ' : '') + cls.join(' '); return at; };
  const attrs = (o) => Object.keys(o).map((k) => (o[k] == null || o[k] === '' ? '' : ' ' + k + '="' + (typeof o[k] === 'number' ? r1(o[k]) : esc(o[k])) + '"')).join('');
  function Pen() {
    const buf = [];
    const P = {
      out: () => buf.join(''),
      raw: (t) => { buf.push(t); },
      line: (x1, y1, x2, y2, st) => { buf.push('<line' + attrs(Object.assign({ x1, y1, x2, y2 }, styleOf(st))) + '/>'); },
      path: (d, st) => { buf.push('<path' + attrs(Object.assign({ d }, styleOf(st))) + '/>'); },
      poly: (pts, st) => { if (pts.length > 1) buf.push('<polyline' + attrs(Object.assign({ points: pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ') }, styleOf(st))) + '/>'); },
      shape: (pts, st) => { if (pts.length > 2) buf.push('<polygon' + attrs(Object.assign({ points: pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ') }, styleOf(st))) + '/>'); },
      circle: (cx, cy, r, st) => { if (r > 0) buf.push('<circle' + attrs(Object.assign({ cx, cy, r }, styleOf(st))) + '/>'); },
      rect: (x, y, w, hh, st, rx) => { if (w > 0 && hh > 0) buf.push('<rect' + attrs(Object.assign({ x, y, width: w, height: hh, rx: rx || null }, styleOf(st))) + '/>'); },
      text: (x, y, t, st) => { buf.push('<text' + attrs(Object.assign({ x, y }, styleOf(st, true))) + '>' + esc(t) + '</text>'); },
      /* text with a halo of the paper color, readable over lines */
      label: (x, y, t, st) => { const a = styleOf(st, true); a.class += ' halo'; buf.push('<text' + attrs(Object.assign({ x, y }, a)) + '>' + esc(t) + '</text>'); },
      /* a straight arrow; the head is filled with the line's color */
      arrow: (x1, y1, x2, y2, st, hd) => { hd = hd || 10; const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * hd, by = y2 - uy * hd;
        P.line(x1, y1, x2 - ux * hd * 0.6, y2 - uy * hd * 0.6, st); const col = (String(st || '').split(/\s+/).find((tk) => COLORS[tk]) || 'ink');
        P.shape([[x2, y2], [bx - uy * hd * 0.5, by + ux * hd * 0.5], [bx + uy * hd * 0.5, by - ux * hd * 0.5]], 'F' + col + (String(st).match(/o\d+/) ? ' ' + String(st).match(/o\d+/)[0] : '')); },
      /* a group: P.g({ transform, opacity }, () => { ...drawing... }) */
      g: (o, fn) => { buf.push('<g' + attrs(o || {}) + '>'); fn(); buf.push('</g>'); },
      /* the graph of y = f(x) for x from a to b, through the maps X and Y */
      fn: (f, a, b, X, Y, st, n) => { n = n || 120; const pts = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (isFinite(y)) pts.push([X(x), Y(y)]); } P.poly(pts, st); },
      /* axes in the box (x, y, w, h) for the ranges xr and yr; returns the maps X and Y */
      axes: (x, y, w, hh, o) => { o = o || {}; const xr = o.xr || [0, 1], yr = o.yr || [0, 1];
        const X = (v) => x + (v - xr[0]) / (xr[1] - xr[0]) * w, Y = (v) => y + hh - (v - yr[0]) / (yr[1] - yr[0]) * hh;
        const y0 = o.xAt != null ? Y(o.xAt) : y + hh, x0 = o.yAt != null ? X(o.yAt) : x;
        P.arrow(x - 4, y0, x + w + 12, y0, 'ink3 w1.5', 8); if (o.yaxis !== false) P.arrow(x0, y + hh + 4, x0, y - 12, 'ink3 w1.5', 8);
        if (o.xl) P.text(x + w + 10, y0 + 22, o.xl, 'ink2 15 end'); if (o.yl) P.text(x0 + 8, y - 4, o.yl, 'ink2 15');
        return { X, Y }; },
    };
    return P;
  }
  CL.Pen = Pen;

  /* ---------- timing helpers ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S = {
    clamp,
    u: (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    e: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    lerp: (a, b, u) => a + (b - a) * u,
    mixp: (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u],
    fade: (t, a, b, c, d) => (t < a ? 0 : t < b ? (t - a) / (b - a) : c == null || t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0),
    rng: (seed) => { let x = (seed >>> 0) || 1; return () => { x = (x + 0x6D2B79F5) >>> 0; let z = x; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; },
    gauss: (r) => { const u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
  };
  CL.S = S;

  /* ---------- the player ---------- */
  const ICON = { play: 'M8 5.5v13l11-6.5z', pause: 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z', replay: 'M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z' };
  const icon = (k, size) => s('svg', { viewBox: '0 0 24 24', width: size || 20, height: size || 20, 'aria-hidden': 'true', focusable: 'false' }, s('path', { d: ICON[k], fill: 'currentColor' }));
  const mmss = (t) => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const SPEEDS = [1, 1.5, 0.5];
  let playing = null;   /* one clip plays at a time */

  /* the figure for a clip; captionKids is the text under it */
  CL.figure = (id, captionKids) => {
    const sp = CL.defs[id];
    if (!sp) return h('figure', { class: 'clip missing' }, h('p', null, 'This clip could not be found.'));
    const W = sp.w || 600, H = sp.h || 320, dur = sp.dur, cues = sp.cues || [], poster = sp.poster != null ? sp.poster : dur;
    let st = null; try { st = sp.init ? sp.init(S) : null; } catch (e) { if (window.console) console.error(e); }
    const layer = s('g'), svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'clip-svg', role: 'img', 'aria-label': 'Animation: ' + sp.title + '. Its captions are in the transcript under it.' }, layer);
    const stage = h('div', { class: 'clip-stage', tabindex: '0', role: 'group', 'aria-label': 'Clip: ' + sp.title + '. Space plays or pauses, the arrow keys step two seconds.' }, svg);
    const big = h('button', { type: 'button', class: 'clip-big', 'aria-label': 'Play the clip ' + sp.title }, icon('play', 34));
    stage.append(big);
    const cap = h('p', { class: 'clip-cap' }), playBtn = h('button', { type: 'button', class: 'clip-btn', 'aria-label': 'Play' }, icon('play'));
    const range = h('input', { type: 'range', class: 'clip-range', min: 0, max: dur, step: 0.05, value: poster, 'aria-label': 'Position in the clip ' + sp.title });
    const time = h('span', { class: 'clip-time' }), speedBtn = h('button', { type: 'button', class: 'clip-speed', 'aria-label': 'Playback speed' }, '1\u00d7');
    const bar = h('div', { class: 'clip-bar' }, playBtn, time, range, speedBtn);
    const lines = cues.map(([t, text]) => h('li', null, h('button', { type: 'button', class: 'linkbtn clip-seek', 'data-t': t }, mmss(t)), ' ', ...[].concat(inline(text)).flat(Infinity)));
    const tr = h('details', { class: 'clip-tr' }, h('summary', null, 'Transcript'), h('ol', null, lines));
    const fig = h('figure', { class: 'clip', 'data-clip': id }, stage, cap, bar, tr, h('figcaption', null, h('span', { class: 'clip-kind' }, 'Clip'), ' ', h('b', null, sp.title + '. '), captionKids || null));
    let t = poster, speed = 1, raf = 0, last = 0, cueIx = -2, started = false;

    const frame = (tt) => { const P = Pen(); try { sp.frame(P, tt, S, st); } catch (e) { if (window.console) console.error(e); } layer.innerHTML = P.out(); };
    const show = () => {
      frame(t); fig.dataset.t = t.toFixed(2);
      let k = -1; for (let i = 0; i < cues.length; i++) if (cues[i][0] <= t + 1e-6) k = i;
      if (k !== cueIx) { cueIx = k; cap.replaceChildren(...(k >= 0 ? [].concat(inline(cues[k][1])).flat(Infinity) : []));
        lines.forEach((li, i) => li.classList.toggle('now', i === k)); fig.dataset.cue = String(k); }
      range.value = t; time.textContent = mmss(t) + ' / ' + mmss(dur); };
    const setIcon = () => { const ended = !raf && t >= dur - 1e-6 && started;
      playBtn.replaceChildren(icon(raf ? 'pause' : ended ? 'replay' : 'play')); playBtn.setAttribute('aria-label', raf ? 'Pause' : ended ? 'Play again' : 'Play');
      big.hidden = !!raf || (started && !ended); big.replaceChildren(icon(ended ? 'replay' : 'play', 34)); big.setAttribute('aria-label', (ended ? 'Play again: ' : 'Play the clip ') + sp.title);
      fig.classList.toggle('is-playing', !!raf); };
    const tick = (now) => { const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; t = Math.min(dur, t + dt * speed); show();
      if (t >= dur) { raf = 0; setIcon(); if (playing === api) playing = null; return; } raf = requestAnimationFrame(tick); };
    const play = () => { if (raf) return; if (playing && playing !== api) playing.pause(); playing = api;
      if (!started || t >= dur - 1e-6) { t = 0; } started = true; last = performance.now(); raf = requestAnimationFrame(tick); setIcon(); };
    const pause = () => { if (raf) cancelAnimationFrame(raf); raf = 0; if (playing === api) playing = null; setIcon(); };
    const seek = (v) => { t = clamp(v, 0, dur); started = true; show(); setIcon(); };
    const api = { play, pause, seek, toggle: () => (raf ? pause() : play()), get t() { return t; }, get playing() { return !!raf; }, fig };
    fig.clip = api;

    big.addEventListener('click', (e) => { e.stopPropagation(); play(); stage.focus({ preventScroll: true }); });
    playBtn.addEventListener('click', () => api.toggle());
    range.addEventListener('input', () => { if (raf) pause(); seek(+range.value); });
    speedBtn.addEventListener('click', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; speedBtn.textContent = speed + '\u00d7'; speedBtn.setAttribute('aria-label', 'Playback speed ' + speed + ' times'); });
    tr.addEventListener('click', (e) => { const b = e.target.closest('.clip-seek'); if (b) { pause(); seek(+b.dataset.t + 0.01); stage.scrollIntoView({ block: 'nearest', behavior: A.reduced() ? 'auto' : 'smooth' }); } });
    stage.addEventListener('keydown', (e) => { const k = e.key;
      if (k === ' ' || k === 'k' || k === 'K') { e.preventDefault(); api.toggle(); }
      else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); pause(); seek(t + (k === 'ArrowRight' ? 2 : -2)); }
      else if (k === 'Home' || k === 'End') { e.preventDefault(); pause(); seek(k === 'Home' ? 0 : dur); } });
    stage.addEventListener('click', (e) => { if (!e.target.isConnected || e.target.closest('.clip-big')) return; if (started) api.toggle(); });
    if (window.IntersectionObserver) { const io = new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting && raf) pause(); }), { threshold: 0.15 }); io.observe(stage); A.onLeave(() => io.disconnect()); }
    A.onLeave(pause);
    show(); setIcon(); return fig; };

  /* a frame of a clip as SVG markup, for tests and previews */
  CL.frameAt = (id, t) => { const sp = CL.defs[id], P = Pen(); sp.frame(P, t, S, sp.init ? sp.init(S) : null); return P.out(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) playing.pause(); });
})();
