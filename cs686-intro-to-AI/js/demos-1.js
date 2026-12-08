/* Interactive demos, part 1: shared helpers, search, constraints, annealing, logic, planning, decision trees, entropy, design space. */
(function () {
  'use strict';
  var D = window.Demos = { list: [], byId: {}, core: {} };

  /* ---------- helpers shared by all demos ---------- */
  function h(tag, props) {
    var e = document.createElement(tag), k, v, i, c;
    if (props) for (k in props) {
      v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) {
      c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(String(x))); });
      else e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  function btn(label, fn, cls) { return h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, label); }
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888'; }
  function slider(id, label, min, max, step, val, fmt, oninput) {
    var out = h('output', { for: id }, fmt(val));
    var inp = h('input', { type: 'range', id: id, min: min, max: max, step: step, value: val });
    inp.addEventListener('input', function () { out.textContent = fmt(+inp.value); oninput(+inp.value); });
    var el = h('label', { class: 'sl', for: id }, h('span', null, label), inp, out);
    return { el: el, get: function () { return +inp.value; }, set: function (v) { inp.value = v; out.textContent = fmt(+v); } };
  }
  function select(id, label, options, val, onchange) {
    var s = h('select', { id: id }, options.map(function (o) { return h('option', { value: o[0], selected: o[0] === val }, o[1]); }));
    s.addEventListener('change', function () { onchange(s.value); });
    return { el: h('label', { class: 'sel', for: id }, h('span', null, label), s), get: function () { return s.value; }, set: function (v) { s.value = v; } };
  }
  function mkCanvas(w, hh) {
    var c = h('canvas', { class: 'cv' }), r = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * r; c.height = hh * r; c.style.maxWidth = w + 'px'; c.style.aspectRatio = w + ' / ' + hh;
    var g = c.getContext('2d'); g.scale(r, r);
    return { c: c, g: g, w: w, h: hh, pos: function (ev) { var b = c.getBoundingClientRect(); return { x: (ev.clientX - b.left) * w / b.width, y: (ev.clientY - b.top) * hh / b.height }; } };
  }
  function bars(items, max) { // items: [{label, v, note, cls}]
    max = max || 1;
    return h('div', { class: 'bars' }, items.map(function (it) {
      return h('div', { class: 'bar ' + (it.cls || '') }, h('span', { class: 'bl' }, it.label),
        h('span', { class: 'bt' }, h('i', { style: 'width:' + Math.max(0, Math.min(100, 100 * it.v / max)).toFixed(1) + '%' })), h('span', { class: 'bv' }, it.note != null ? it.note : it.v.toFixed(3)));
    }));
  }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function fx(v, d) { return (+v).toFixed(d == null ? 2 : d); }
  function reg(id, lec, title, blurb, mount) { var d = { id: id, lec: lec, title: title, blurb: blurb, mount: mount }; D.list.push(d); D.byId[id] = d; }
  D.h = h; D.btn = btn; D.css = css; D.slider = slider; D.select = select; D.mkCanvas = mkCanvas; D.bars = bars; D.rng = rng; D.fx = fx; D.reg = reg;

  /* ---------- 1. Search on a grid ---------- */
  var SC = D.core.search = {
    W: 16, H: 10,
    maze: function (name) {
      var W = this.W, H = this.H, g = [], r, c;
      for (r = 0; r < H; r++) { g.push([]); for (c = 0; c < W; c++) g[r].push(0); }
      if (name === 'wall') { for (r = 1; r < 8; r++) g[r][8] = 1; for (c = 4; c < 9; c++) g[7][c] = 1; }
      if (name === 'mud') { for (r = 0; r < H; r++) for (c = 6; c < 10; c++) if (r !== 0) g[r][c] = 2; }
      if (name === 'trap') { for (c = 5; c < 12; c++) { g[2][c] = 1; g[7][c] = 1; } for (r = 2; r < 8; r++) g[r][11] = 1; }
      return g;
    },
    cost: function (v) { return v === 2 ? 5 : 1; },
    init: function (grid, start, goal, algo, prune) {
      return { grid: grid, start: start, goal: goal, algo: algo, prune: prune, frontier: [{ r: start[0], c: start[1], g: 0, p: null, n: 0 }], closed: {}, expanded: 0, added: 1, done: false, path: null, last: null, note: '' };
    },
    hfn: function (s, r, c) { return Math.abs(r - s.goal[0]) + Math.abs(c - s.goal[1]); },
    step: function (s) {
      if (s.done) return s;
      var F = s.frontier, i, best, bi, k, self = this;
      while (true) {
        if (!F.length) { s.done = true; s.note = 'No path: the frontier is empty.'; return s; }
        if (s.algo === 'dfs') bi = F.length - 1; else if (s.algo === 'bfs') bi = 0;
        else {
          bi = 0; best = Infinity;
          for (i = 0; i < F.length; i++) {
            k = s.algo === 'lcfs' ? F[i].g : s.algo === 'greedy' ? self.hfn(s, F[i].r, F[i].c) : F[i].g + self.hfn(s, F[i].r, F[i].c);
            if (k < best || (k === best && F[i].n > F[bi].n && s.algo === 'astar')) { best = k; bi = i; }
          }
        }
        var node = F.splice(bi, 1)[0], key = node.r + ',' + node.c;
        if (s.prune && s.closed[key]) continue; // multiple-path pruning
        s.closed[key] = true; s.expanded++; s.last = node;
        if (node.r === s.goal[0] && node.c === s.goal[1]) {
          s.done = true; s.path = []; for (var q = node; q; q = q.p) s.path.unshift([q.r, q.c]); s.cost = node.g; return s;
        }
        var dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
        for (i = 0; i < 4; i++) {
          var r = node.r + dirs[i][0], c = node.c + dirs[i][1];
          if (r < 0 || c < 0 || r >= self.H || c >= self.W || s.grid[r][c] === 1) continue;
          if (s.prune) { if (s.closed[r + ',' + c]) continue; }
          else { var cyc = false; for (var a = node; a; a = a.p) if (a.r === r && a.c === c) { cyc = true; break; } if (cyc) continue; } // cycle check
          F.push({ r: r, c: c, g: node.g + self.cost(s.grid[r][c]), p: node, n: s.added++ });
        }
        if (F.length > 8000) { s.done = true; s.note = 'Stopped: more than 8,000 paths on the frontier. This is the exponential growth that pruning prevents.'; }
        return s;
      }
    },
    run: function (grid, start, goal, algo, prune) { var s = this.init(grid, start, goal, algo, prune), n = 0; while (!s.done && n++ < 200000) this.step(s); return s; }
  };
  reg('search', 'l3', 'Search strategies on a grid', 'One algorithm, six behaviors. Change how the frontier is ordered and watch what gets explored.', function (root) {
    var cv = mkCanvas(640, 400), cell = 40, timer = null;
    var start = [8, 1], goal = [1, 14], grid = SC.maze('wall'), st;
    var algo = select('search-algo', 'Strategy', [['bfs', 'Breadth-first'], ['dfs', 'Depth-first'], ['lcfs', 'Lowest-cost-first'], ['greedy', 'Greedy best-first'], ['astar', 'A*']], 'astar', reset);
    var maze = select('search-maze', 'Map', [['wall', 'Wall'], ['trap', 'Dead end'], ['mud', 'Mud (cost 5)'], ['open', 'Open']], 'wall', function (v) { grid = SC.maze(v); reset(); });
    var prune = h('input', { type: 'checkbox', id: 'search-prune', checked: true }); prune.addEventListener('change', reset);
    var info = h('p', { class: 'readout', 'aria-live': 'polite' });
    function reset() { stop(); st = SC.init(grid, start, goal, algo.get(), prune.checked); draw(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function draw() {
      var g = cv.g, r, c, i, ink = css('--ink'), line = css('--line');
      g.clearRect(0, 0, cv.w, cv.h);
      for (r = 0; r < SC.H; r++) for (c = 0; c < SC.W; c++) {
        var v = grid[r][c];
        g.fillStyle = v === 1 ? ink : v === 2 ? css('--mud') : css('--paper2');
        g.fillRect(c * cell, r * cell, cell, cell);
        if (st.closed[r + ',' + c] && v !== 1) { g.fillStyle = css('--tint'); g.fillRect(c * cell, r * cell, cell, cell); }
      }
      g.fillStyle = css('--gold');
      for (i = 0; i < st.frontier.length && i < 4000; i++) { var f = st.frontier[i]; g.fillRect(f.c * cell + 13, f.r * cell + 13, cell - 26, cell - 26); }
      g.strokeStyle = line; g.lineWidth = 1; g.beginPath();
      for (r = 0; r <= SC.H; r++) { g.moveTo(0, r * cell + .5); g.lineTo(cv.w, r * cell + .5); }
      for (c = 0; c <= SC.W; c++) { g.moveTo(c * cell + .5, 0); g.lineTo(c * cell + .5, cv.h); }
      g.stroke();
      var path = st.path; if (!path && st.last) { path = []; for (var q = st.last; q; q = q.p) path.unshift([q.r, q.c]); }
      if (path) { g.strokeStyle = st.path ? css('--accent') : css('--ink2'); g.lineWidth = st.path ? 5 : 2; g.lineJoin = 'round'; g.beginPath(); path.forEach(function (p, k) { var x = p[1] * cell + cell / 2, y = p[0] * cell + cell / 2; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
      g.font = '600 15px ' + css('--ui'); g.textAlign = 'center'; g.textBaseline = 'middle';
      [[start, 'S', css('--good')], [goal, 'G', css('--bad')]].forEach(function (m) { g.fillStyle = m[2]; g.beginPath(); g.arc(m[0][1] * cell + cell / 2, m[0][0] * cell + cell / 2, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(m[1], m[0][1] * cell + cell / 2, m[0][0] * cell + cell / 2 + 1); });
      info.textContent = 'Paths expanded: ' + st.expanded + '.  On the frontier: ' + st.frontier.length + '.  ' + (st.path ? 'Found a path of ' + (st.path.length - 1) + ' steps, cost ' + st.cost + '.' : st.note || 'Searching.');
    }
    cv.c.addEventListener('click', function (ev) {
      var p = cv.pos(ev), c = Math.floor(p.x / cell), r = Math.floor(p.y / cell);
      if (r < 0 || c < 0 || r >= SC.H || c >= SC.W || (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1])) return;
      grid[r][c] = (grid[r][c] + 1) % 3; reset();
    });
    root.append(h('div', { class: 'ctl' }, algo.el, maze.el, h('label', { class: 'chk', for: 'search-prune' }, prune, ' Multiple-path pruning')),
      h('div', { class: 'ctl' }, btn('Step', function () { stop(); SC.step(st); draw(); }), btn('Run', function () { stop(); timer = setInterval(function () { SC.step(st); draw(); if (st.done) stop(); }, 35); }, 'pri'), btn('Finish', function () { stop(); var n = 0; while (!st.done && n++ < 200000) SC.step(st); draw(); }), btn('Reset', reset)),
      cv.c, info,
      h('p', { class: 'hint' }, 'Click a square to cycle it between open, wall and mud. Blue squares have been expanded, gold squares are on the frontier. Try greedy best-first on the dead-end map, then A*. Try lowest-cost-first and breadth-first on the mud map.'));
    reset(); return stop;
  });

  /* ---------- 2. Arc consistency on the lecture's scheduling problem ---------- */
  var CS = D.core.csp = {
    vars: ['A', 'B', 'C', 'D', 'E'],
    cons: [ // [label, X, Y or null, test]
      ['B ≠ 3', 'B', null, function (b) { return b !== 3; }], ['C ≠ 2', 'C', null, function (c) { return c !== 2; }],
      ['A ≠ B', 'A', 'B', function (a, b) { return a !== b; }], ['B ≠ C', 'B', 'C', function (a, b) { return a !== b; }],
      ['C < D', 'C', 'D', function (a, b) { return a < b; }], ['A = D', 'A', 'D', function (a, b) { return a === b; }],
      ['E < A', 'E', 'A', function (a, b) { return a < b; }], ['E < B', 'E', 'B', function (a, b) { return a < b; }],
      ['E < C', 'E', 'C', function (a, b) { return a < b; }], ['E < D', 'E', 'D', function (a, b) { return a < b; }],
      ['B ≠ D', 'B', 'D', function (a, b) { return a !== b; }]],
    init: function (on) {
      var s = { dom: {}, queue: [], log: [], on: on, cur: null, done: false }, self = this;
      this.vars.forEach(function (v) { s.dom[v] = [1, 2, 3, 4]; });
      this.cons.forEach(function (c, i) { if (!on[i]) return; if (c[2] === null) { var before = s.dom[c[1]].length; s.dom[c[1]] = s.dom[c[1]].filter(c[3]); if (s.dom[c[1]].length < before) s.log.push('Unary constraint ' + c[0] + ' removes a value from ' + c[1] + '.'); } });
      this.cons.forEach(function (c, i) { if (on[i] && c[2] !== null) { s.queue.push([c[1], i]); s.queue.push([c[2], i]); } });
      return s;
    },
    ok: function (ci, X, x, y) { var c = this.cons[ci]; return X === c[1] ? c[3](x, y) : c[3](y, x); },
    step: function (s) {
      if (s.done) return s;
      if (!s.queue.length) { s.done = true; s.cur = null; return s; }
      var arc = s.queue.shift(), X = arc[0], ci = arc[1], c = this.cons[ci], Y = X === c[1] ? c[2] : c[1], self = this;
      var keep = s.dom[X].filter(function (x) { return s.dom[Y].some(function (y) { return self.ok(ci, X, x, y); }); });
      var gone = s.dom[X].filter(function (x) { return keep.indexOf(x) < 0; });
      s.cur = arc;
      if (gone.length) {
        s.dom[X] = keep; s.log.push('Arc ⟨' + X + ', ' + c[0] + '⟩: removed ' + gone.join(', ') + ' from ' + X + ' (no supporting value in ' + Y + ').');
        this.cons.forEach(function (c2, j) {
          if (!s.on[j] || j === ci || c2[2] === null || (c2[1] !== X && c2[2] !== X)) return;
          var Z = c2[1] === X ? c2[2] : c2[1];
          if (!s.queue.some(function (a) { return a[0] === Z && a[1] === j; })) s.queue.push([Z, j]);
        });
        if (!keep.length) { s.done = true; s.queue = []; }
      } else s.log.push('Arc ⟨' + X + ', ' + c[0] + '⟩ is consistent.');
      return s;
    },
    run: function (on) { var s = this.init(on); while (!s.done) this.step(s); return s; },
    count: function (on) { // backtracking in the order A..E; returns solutions and nodes visited
      var self = this, sols = [], nodes = 0, asg = {};
      function consistent() { return self.cons.every(function (c, i) { if (!on[i]) return true; if (c[2] === null) return !(c[1] in asg) || c[3](asg[c[1]]); return !(c[1] in asg) || !(c[2] in asg) || c[3](asg[c[1]], asg[c[2]]); }); }
      (function rec(k) { if (k === 5) { sols.push(self.vars.map(function (v) { return v + '=' + asg[v]; }).join(', ')); return; } for (var x = 1; x <= 4; x++) { asg[self.vars[k]] = x; nodes++; if (consistent()) rec(k + 1); delete asg[self.vars[k]]; } })(0);
      return { sols: sols, nodes: nodes };
    }
  };
  reg('csp', 'l4', 'Arc consistency, step by step', 'Run AC-3 on the lecture’s scheduling problem and watch the domains shrink to the solution.', function (root) {
    var on = CS.cons.map(function () { return true; }), st, domBox = h('div', { class: 'doms' }), logBox = h('ol', { class: 'log' }), out = h('p', { class: 'readout', 'aria-live': 'polite' }), chips = h('div', { class: 'chips' });
    function reset() { st = CS.init(on); draw(); }
    function draw() {
      domBox.replaceChildren.apply(domBox, CS.vars.map(function (v) {
        return h('div', { class: 'dom' + (st.cur && st.cur[0] === v ? ' cur' : '') }, h('b', null, v), [1, 2, 3, 4].map(function (x) { return h('span', { class: st.dom[v].indexOf(x) < 0 ? 'x' : '' }, x); }));
      }));
      logBox.replaceChildren.apply(logBox, st.log.slice(-7).map(function (l) { return h('li', null, l); }));
      var msg = 'Arcs waiting: ' + st.queue.length + '. ';
      if (st.done) {
        var empty = CS.vars.filter(function (v) { return !st.dom[v].length; }), single = CS.vars.every(function (v) { return st.dom[v].length === 1; });
        var bt = CS.count(on);
        msg = empty.length ? 'The domain of ' + empty[0] + ' is empty, so there is no solution.' : single ? 'Every domain has one value. That is the solution: ' + CS.vars.map(function (v) { return v + ' = ' + st.dom[v][0]; }).join(', ') + '.' : 'Arc consistent, but some domains still have several values. Arc consistency alone cannot decide: split a domain or search.';
        msg += ' For comparison, backtracking in the order A to E visits ' + bt.nodes + ' partial assignments and finds ' + bt.sols.length + ' solution' + (bt.sols.length === 1 ? '' : 's') + '; generate-and-test would check up to 1,024 full assignments.';
      }
      out.textContent = msg;
    }
    chips.append.apply(chips, CS.cons.map(function (c, i) {
      var b = h('button', { type: 'button', class: 'chip on', 'aria-pressed': 'true' }, c[0]);
      b.addEventListener('click', function () { on[i] = !on[i]; b.classList.toggle('on', on[i]); b.setAttribute('aria-pressed', on[i]); reset(); });
      return b;
    }));
    root.append(h('p', { class: 'hint' }, 'Variables A to E take values 1 to 4. Constraints (click one to switch it off and see what changes):'), chips, domBox,
      h('div', { class: 'ctl' }, btn('Process one arc', function () { CS.step(st); draw(); }, 'pri'), btn('Run to the end', function () { while (!st.done) CS.step(st); draw(); }), btn('Reset', reset)), out, logBox);
    reset();
  });

  /* ---------- 2b. Simulated annealing acceptance ---------- */
  reg('anneal', 'l4', 'Simulated annealing: when is a worse move accepted?', 'The acceptance probability e^(−Δ/T) as temperature falls.', function (root) {
    var cv = mkCanvas(560, 220), T = 1, out = h('p', { class: 'readout' });
    var sT = slider('anneal-t', 'Temperature T', -1.3, 1, 0.01, 0, function (v) { return fx(Math.pow(10, v), 2); }, function (v) { T = Math.pow(10, v); draw(); });
    function draw() {
      var g = cv.g, L = 44, B = cv.h - 30, W = cv.w - L - 12, H = B - 12, cols = [css('--accent'), css('--gold'), css('--bad')];
      g.clearRect(0, 0, cv.w, cv.h); g.strokeStyle = css('--line'); g.fillStyle = css('--ink2'); g.font = '12px ' + css('--ui'); g.lineWidth = 1;
      g.beginPath(); g.moveTo(L, 12); g.lineTo(L, B); g.lineTo(L + W, B); g.stroke();
      g.textAlign = 'right'; g.textBaseline = 'middle'; [0, .5, 1].forEach(function (p) { g.fillText(p, L - 6, B - p * H); });
      g.textAlign = 'center'; g.textBaseline = 'top'; [0.05, 0.1, 1, 10].forEach(function (t) { g.fillText(t, L + (Math.log10(t) + 1.3) / 2.3 * W, B + 6); });
      [1, 2, 3].forEach(function (d, i) { g.strokeStyle = cols[i]; g.lineWidth = 2; g.beginPath(); for (var x = 0; x <= W; x += 2) { var t = Math.pow(10, -1.3 + 2.3 * x / W), y = B - Math.exp(-d / t) * H; if (x) g.lineTo(L + x, y); else g.moveTo(L + x, y); } g.stroke(); g.fillStyle = cols[i]; g.textAlign = 'left'; g.fillText(d + ' worse', L + 8, 16 + i * 15); });
      var X = L + (Math.log10(T) + 1.3) / 2.3 * W; g.strokeStyle = css('--ink'); g.setLineDash([4, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(X, 12); g.lineTo(X, B); g.stroke(); g.setLineDash([]);
      out.textContent = 'At T = ' + fx(T, 2) + ': a move that is 1 worse is accepted with probability ' + fx(Math.exp(-1 / T), 3) + ', 2 worse ' + fx(Math.exp(-2 / T), 3) + ', 3 worse ' + fx(Math.exp(-3 / T), 4) + '.';
    }
    root.append(h('div', { class: 'ctl' }, sT.el), cv.c, out, h('p', { class: 'hint' }, 'Horizontal axis: temperature, on a log scale. At high temperature almost every move is accepted (a random walk). At low temperature only improvements are (greedy descent).'));
    draw();
  });

  /* ---------- 3. Logic: bottom-up proof and truth tables ---------- */
  var LG = D.core.logic = {
    parse: function (text) {
      var rules = [], bad = [];
      text.split(/[.\n]+/).forEach(function (line) {
        line = line.trim(); if (!line) return;
        var m = line.split(/<-|←|:-/), head = m[0].trim(), body = m[1] ? m[1].split(/&|∧|,/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
        if (!/^[a-z_][a-z0-9_]*$/i.test(head) || body.some(function (b) { return !/^[a-z_][a-z0-9_]*$/i.test(b); }) || m.length > 2) bad.push(line); else rules.push({ h: head, b: body });
      });
      return { rules: rules, bad: bad };
    },
    forward: function (rules) { // returns the steps of the bottom-up procedure
      var C = [], steps = [], changed = true;
      while (changed) {
        changed = false;
        for (var i = 0; i < rules.length; i++) {
          var r = rules[i];
          if (C.indexOf(r.h) < 0 && r.b.every(function (b) { return C.indexOf(b) >= 0; })) { C.push(r.h); steps.push({ atom: r.h, rule: r }); changed = true; break; }
        }
      }
      return steps;
    },
    args: [
      { name: 'Modus ponens', atoms: ['A', 'B'], prem: ['A → B', 'A'], concl: 'B', p: [function (v) { return !v.A || v.B; }, function (v) { return v.A; }], c: function (v) { return v.B; } },
      { name: 'Modus tollens', atoms: ['A', 'B'], prem: ['A → B', '¬B'], concl: '¬A', p: [function (v) { return !v.A || v.B; }, function (v) { return !v.B; }], c: function (v) { return !v.A; } },
      { name: 'Affirming the consequent', atoms: ['A', 'B'], prem: ['A → B', 'B'], concl: 'A', p: [function (v) { return !v.A || v.B; }, function (v) { return v.B; }], c: function (v) { return v.A; } },
      { name: 'Hockey', atoms: ['P', 'H', 'C'], prem: ['P → (¬H → C)', 'P → ¬H'], concl: 'P → C', p: [function (v) { return !v.P || (v.H || v.C); }, function (v) { return !v.P || !v.H; }], c: function (v) { return !v.P || v.C; } },
      { name: 'Inconsistent premises', atoms: ['E', 'J'], prem: ['E', '¬E'], concl: 'J', p: [function (v) { return v.E; }, function (v) { return !v.E; }], c: function (v) { return v.J; } }],
    table: function (a) {
      var n = a.atoms.length, rows = [], valid = true;
      for (var m = (1 << n) - 1; m >= 0; m--) {
        var v = {}; a.atoms.forEach(function (x, i) { v[x] = !!(m & (1 << (n - 1 - i))); });
        var pv = a.p.map(function (f) { return !!f(v); }), all = pv.every(Boolean), cv2 = !!a.c(v);
        if (all && !cv2) valid = false;
        rows.push({ v: v, p: pv, model: all, c: cv2 });
      }
      return { rows: rows, valid: valid };
    }
  };
  reg('logic', 'l5', 'Proof by hand: forward chaining and truth tables', 'Step the bottom-up procedure through a knowledge base, and check arguments against every interpretation.', function (root) {
    var ta = h('textarea', { id: 'logic-kb', rows: 7, spellcheck: 'false' });
    ta.value = 'rain <- clouds & wind.\nclouds <- humid & cyclone.\nclouds <- near_sea & cyclone.\nwind <- cyclone.\nnear_sea.\ncyclone.';
    var out = h('ol', { class: 'log' }), msg = h('p', { class: 'readout', 'aria-live': 'polite' }), steps = [], shown = 0;
    function load() { var p = LG.parse(ta.value); steps = LG.forward(p.rules); shown = 0; msg.textContent = p.bad.length ? 'Could not read: ' + p.bad.join(' | ') + '. Write rules as  head <- a & b.  and facts as  name.' : 'Derived set C is empty. ' + steps.length + ' atom' + (steps.length === 1 ? '' : 's') + ' can be derived.'; out.replaceChildren(); }
    function show(n) {
      shown = Math.min(steps.length, n);
      out.replaceChildren.apply(out, steps.slice(0, shown).map(function (s) { return h('li', null, h('b', null, s.atom), s.rule.b.length ? '  from  ' + s.rule.h + ' ← ' + s.rule.b.join(' ∧ ') : '  (a fact)'); }));
      msg.textContent = 'C = { ' + steps.slice(0, shown).map(function (s) { return s.atom; }).join(', ') + ' }' + (shown === steps.length ? '. Nothing more can be derived: this is the minimal model. Any atom not listed is not a logical consequence.' : '');
    }
    ta.addEventListener('input', load);
    var tsel = select('logic-arg', 'Argument', LG.args.map(function (a, i) { return [String(i), a.name]; }), '3', drawT), tbox = h('div', { class: 'scroll' }), tmsg = h('p', { class: 'readout' });
    function drawT() {
      var a = LG.args[+tsel.get()], t = LG.table(a);
      var tb = h('table', { class: 'tbl num' }, h('thead', null, h('tr', null, a.atoms.map(function (x) { return h('th', null, x); }), a.prem.map(function (x) { return h('th', null, x); }), h('th', null, a.concl))),
        h('tbody', null, t.rows.map(function (r) { return h('tr', { class: r.model ? (r.c ? 'ok' : 'bad') : '' }, a.atoms.map(function (x) { return h('td', null, r.v[x] ? 'T' : 'F'); }), r.p.map(function (x) { return h('td', null, x ? 'T' : 'F'); }), h('td', null, r.c ? 'T' : 'F')); })));
      tbox.replaceChildren(tb);
      var models = t.rows.filter(function (r) { return r.model; }).length;
      tmsg.textContent = (models ? models + ' interpretation' + (models === 1 ? ' makes' : 's make') + ' all premises true (highlighted). ' : 'No interpretation makes all the premises true. ') + (t.valid ? 'The conclusion is true in every one of them, so the argument is valid.' : 'In at least one of them the conclusion is false, so the argument is not valid.');
    }
    root.append(h('h4', null, 'Bottom-up proof'), h('label', { for: 'logic-kb', class: 'hint' }, 'Knowledge base (edit it: one definite clause per line, ending with a period)'), ta,
      h('div', { class: 'ctl' }, btn('Derive one atom', function () { show(shown + 1); }, 'pri'), btn('Derive all', function () { show(steps.length); }), btn('Start over', load)), msg, out,
      h('h4', null, 'Is the argument valid?'), h('div', { class: 'ctl' }, tsel.el), tbox, tmsg);
    load(); drawT();
  });

  /* ---------- 4. STRIPS planning for the delivery robot ---------- */
  var PL = D.core.plan = {
    locs: ['cs', 'off', 'lab', 'mr'], names: { cs: 'coffee shop', off: 'Sam’s office', lab: 'lab', mr: 'mail room' },
    acts: function (s) { // applicable actions with resulting states
      var i = this.locs.indexOf(s.loc), out = [];
      out.push(['mc', 'move clockwise to the ' + this.names[this.locs[(i + 1) % 4]], Object.assign({}, s, { loc: this.locs[(i + 1) % 4] })]);
      out.push(['mcc', 'move counterclockwise to the ' + this.names[this.locs[(i + 3) % 4]], Object.assign({}, s, { loc: this.locs[(i + 3) % 4] })]);
      if (s.loc === 'cs' && !s.rhc) out.push(['puc', 'pick up coffee', Object.assign({}, s, { rhc: true })]);
      if (s.loc === 'off' && s.rhc) out.push(['dc', 'deliver coffee', Object.assign({}, s, { rhc: false, swc: false })]);
      if (s.loc === 'mr' && s.mw) out.push(['pum', 'pick up mail', Object.assign({}, s, { rhm: true, mw: false })]);
      if (s.loc === 'off' && s.rhm) out.push(['dm', 'deliver mail', Object.assign({}, s, { rhm: false })]);
      return out;
    },
    key: function (s) { return s.loc + (s.rhc ? 1 : 0) + (s.swc ? 1 : 0) + (s.mw ? 1 : 0) + (s.rhm ? 1 : 0); },
    solve: function (s0, goal) { // breadth-first forward planning
      var q = [{ s: s0, p: null, a: null }], seen = {}, n = 0; seen[this.key(s0)] = 1;
      while (q.length) {
        var node = q.shift(); n++;
        if (goal(node.s)) { var plan = []; for (var x = node; x.p; x = x.p) plan.unshift({ a: x.a, d: x.d, s: x.s }); return { plan: plan, expanded: n }; }
        var as = this.acts(node.s);
        for (var i = 0; i < as.length; i++) { var k = this.key(as[i][2]); if (!seen[k]) { seen[k] = 1; q.push({ s: as[i][2], p: node, a: as[i][0], d: as[i][1] }); } }
      }
      return { plan: null, expanded: n };
    }
  };
  reg('plan', 'l6', 'Forward planning for the delivery robot', 'Set the starting state and the goal. Breadth-first search over the 64 states returns a shortest plan.', function (root) {
    var s0 = { loc: 'lab', rhc: false, swc: true, mw: true, rhm: false }, g = { coffee: true, mail: false }, out = h('ol', { class: 'log plan' }), msg = h('p', { class: 'readout', 'aria-live': 'polite' });
    function chk(id, label, get, set) { var c = h('input', { type: 'checkbox', id: id, checked: get() }); c.addEventListener('change', function () { set(c.checked); solve(); }); return h('label', { class: 'chk', for: id }, c, ' ' + label); }
    var loc = select('plan-loc', 'Robot starts at', PL.locs.map(function (l) { return [l, PL.names[l]]; }), 'lab', function (v) { s0.loc = v; solve(); });
    function desc(s) { return 'at ' + s.loc + (s.rhc ? ', has coffee' : '') + (s.swc ? ', Sam wants coffee' : '') + (s.mw ? ', mail waiting' : '') + (s.rhm ? ', has mail' : ''); }
    function solve() {
      var r = PL.solve(s0, function (s) { return (!g.coffee || !s.swc) && (!g.mail || (!s.mw && !s.rhm)); });
      out.replaceChildren.apply(out, (r.plan || []).map(function (p) { return h('li', null, h('b', null, p.a), '  ' + p.d, h('span', { class: 'sub' }, '  → ' + desc(p.s))); }));
      msg.textContent = !r.plan ? 'No plan reaches the goal.' : !r.plan.length ? 'The goal already holds in the starting state.' : 'Shortest plan: ' + r.plan.length + ' action' + (r.plan.length === 1 ? '' : 's') + '. The search expanded ' + r.expanded + ' of 64 states.';
    }
    root.append(h('div', { class: 'ctl' }, loc.el, chk('plan-rhc', 'Robot has coffee', function () { return s0.rhc; }, function (v) { s0.rhc = v; }), chk('plan-swc', 'Sam wants coffee', function () { return s0.swc; }, function (v) { s0.swc = v; }), chk('plan-mw', 'Mail is waiting', function () { return s0.mw; }, function (v) { s0.mw = v; }), chk('plan-rhm', 'Robot has mail', function () { return s0.rhm; }, function (v) { s0.rhm = v; })),
      h('div', { class: 'ctl' }, h('span', { class: 'hint' }, 'Goal:'), chk('plan-g1', 'Sam does not want coffee', function () { return g.coffee; }, function (v) { g.coffee = v; }), chk('plan-g2', 'All mail delivered', function () { return g.mail; }, function (v) { g.mail = v; })), msg, out,
      h('p', { class: 'hint' }, 'Locations form a ring: coffee shop, Sam’s office, lab, mail room. Turn on both goals and see how the plan interleaves them.'));
    solve();
  });

  /* ---------- 5. Decision tree on the discussion-board data ---------- */
  var TR = D.core.tree = {
    feats: ['author', 'thread', 'length', 'where'],
    vals: { author: ['known', 'unknown'], thread: ['new', 'followup'], length: ['long', 'short'], where: ['home', 'work'] },
    rows: ('known new long home skips|unknown new short work reads|unknown followup long work skips|known followup long home skips|known new short home reads|known followup long work skips|' +
      'unknown followup short work skips|unknown new short work reads|known followup long home skips|known new long work skips|unknown followup short home skips|known new long work skips|' +
      'known followup short home reads|known new short work reads|known new short home reads|known followup short work reads|known new short home reads|unknown new short work reads')
      .split('|').map(function (r, i) { var p = r.split(' '); return { id: 'e' + (i + 1), author: p[0], thread: p[1], length: p[2], where: p[3], y: p[4] }; }),
    H: function (rows) { var n = rows.length; if (!n) return 0; var p = rows.filter(function (r) { return r.y === 'reads'; }).length / n; return (p > 0 && p < 1) ? -p * Math.log2(p) - (1 - p) * Math.log2(1 - p) : 0; },
    gain: function (rows, f) { var self = this, n = rows.length, e = 0; this.vals[f].forEach(function (v) { var sub = rows.filter(function (r) { return r[f] === v; }); e += sub.length / n * self.H(sub); }); return this.H(rows) - e; },
    best: function (rows, feats) { var self = this, b = null, bg = -1; feats.forEach(function (f) { var g = self.gain(rows, f); if (g > bg + 1e-12) { bg = g; b = f; } }); return bg > 1e-9 ? b : null; },
    classify: function (node, ex) { while (node.f) node = node.kids[ex[node.f]]; var n = node.rows.length, r = node.rows.filter(function (x) { return x.y === 'reads'; }).length; return { n: n, reads: r, pred: n ? (r * 2 >= n ? 'reads' : 'skips') : '?' }; }
  };
  reg('tree', 'l7a', 'Grow a decision tree by information gain', 'The discussion-board data from the lecture. Choose each split yourself, or let the greedy rule choose.', function (root) {
    var tree, box = h('div', { class: 'tree' }), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    function leaf(rows, feats) { return { rows: rows, feats: feats }; }
    function split(node, f) { node.f = f; node.kids = {}; TR.vals[f].forEach(function (v) { node.kids[v] = leaf(node.rows.filter(function (r) { return r[f] === v; }), node.feats.filter(function (x) { return x !== f; })); }); }
    function auto(node) { var f = node.f || TR.best(node.rows, node.feats); if (!f) return; if (!node.f) split(node, f); TR.vals[f].forEach(function (v) { auto(node.kids[v]); }); }
    function view(node, label) {
      var n = node.rows.length, r = node.rows.filter(function (x) { return x.y === 'reads'; }).length, Hn = TR.H(node.rows);
      var head = h('div', { class: 'tn' + (node.f ? '' : Hn === 0 ? ' pure' : ' open') }, label ? h('span', { class: 'tl' }, label) : null, h('b', null, node.f ? 'split on ' + node.f : (n ? (r * 2 >= n ? 'reads' : 'skips') : 'no examples')), h('span', { class: 'sub' }, ' ' + r + ' read, ' + (n - r) + ' skipped, entropy ' + fx(Hn, 3)));
      if (!node.f && Hn > 0 && node.feats.length) head.append(h('div', { class: 'ctl tight' }, node.feats.map(function (f) { return btn(f + '  (gain ' + fx(TR.gain(node.rows, f), 3) + ')', function () { split(node, f); draw(); }); })));
      return h('div', { class: 'tw' }, head, node.f ? h('div', { class: 'tk' }, TR.vals[node.f].map(function (v) { return view(node.kids[v], node.f + ' = ' + v); })) : null);
    }
    function draw() {
      box.replaceChildren(view(tree));
      var a = TR.classify(tree, { author: 'unknown', thread: 'followup', length: 'long', where: 'work' }), b = TR.classify(tree, { author: 'unknown', thread: 'followup', length: 'short', where: 'home' });
      out.textContent = 'With this tree, e19 (unknown, follow-up, long, work) is predicted ' + a.pred + ' (' + a.reads + ' of ' + a.n + ' read at that leaf) and e20 (unknown, follow-up, short, home) is predicted ' + b.pred + ' (' + b.reads + ' of ' + b.n + ').';
    }
    function reset() { tree = leaf(TR.rows, TR.feats.slice()); draw(); }
    var tbl = h('details', null, h('summary', null, 'Show the 18 training examples'), h('div', { class: 'scroll' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['', 'author', 'thread', 'length', 'where read', 'action'].map(function (x) { return h('th', null, x); }))), h('tbody', null, TR.rows.map(function (r) { return h('tr', null, [r.id, r.author, r.thread, r.length, r.where, r.y].map(function (x) { return h('td', null, x); })); })))));
    root.append(h('div', { class: 'ctl' }, btn('Build the whole tree greedily', function () { auto(tree); draw(); }, 'pri'), btn('Start again', reset)), box, out, tbl,
      h('p', { class: 'hint' }, 'Each open leaf shows the gain for every remaining feature. Try splitting on author first and see how much bigger the tree becomes.'));
    reset();
  });

  reg('entropy', 'l7a', 'Entropy of a yes-or-no variable', 'How many bits of uncertainty there are at each class proportion.', function (root) {
    var cv = mkCanvas(520, 200), p = 0.5, out = h('p', { class: 'readout' });
    var s = slider('entropy-p', 'Fraction of positive examples', 0, 1, 0.01, 0.5, function (v) { return fx(v, 2); }, function (v) { p = v; draw(); });
    function Hb(q) { return q <= 0 || q >= 1 ? 0 : -q * Math.log2(q) - (1 - q) * Math.log2(1 - q); }
    function draw() {
      var g = cv.g, L = 40, B = cv.h - 26, W = cv.w - L - 10, H = B - 10; g.clearRect(0, 0, cv.w, cv.h);
      g.strokeStyle = css('--line'); g.lineWidth = 1; g.beginPath(); g.moveTo(L, 10); g.lineTo(L, B); g.lineTo(L + W, B); g.stroke();
      g.fillStyle = css('--ink2'); g.font = '12px ' + css('--ui'); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('1 bit', L - 5, 10); g.fillText('0', L - 5, B);
      g.textAlign = 'center'; g.textBaseline = 'top'; [0, .5, 1].forEach(function (x) { g.fillText(x, L + x * W, B + 6); });
      g.strokeStyle = css('--accent'); g.lineWidth = 2.5; g.beginPath(); for (var i = 0; i <= 200; i++) { var x = i / 200, y = B - Hb(x) * H; if (i) g.lineTo(L + x * W, y); else g.moveTo(L + x * W, y); } g.stroke();
      g.fillStyle = css('--gold'); g.beginPath(); g.arc(L + p * W, B - Hb(p) * H, 6, 0, 7); g.fill();
      out.textContent = 'H = ' + fx(Hb(p), 3) + ' bits. ' + (Hb(p) > 0.99 ? 'An even split is the most uncertain case.' : Hb(p) < 0.01 ? 'A pure set needs no more questions.' : 'For 18 examples that is about ' + Math.round(p * 18) + ' to ' + (18 - Math.round(p * 18)) + '.');
    }
    root.append(h('div', { class: 'ctl' }, s.el), cv.c, out); draw();
  });

  /* ---------- 6. Dimensions of complexity: which lecture handles this? ---------- */
  reg('dims', 'l2', 'Which part of the course handles this kind of problem?', 'Set the dimensions of complexity and see where the matching methods are taught.', function (root) {
    var st = { rep: 'states', eff: 'det', obs: 'full', pref: 'goal', learn: 'given' }, out = h('div', { class: 'callout' });
    function pick(key, label, opts) { return select('dims-' + key, label, opts, st[key], function (v) { st[key] = v; draw(); }).el; }
    function draw() {
      var L = [], why = [];
      if (st.learn === 'learned') {
        if (st.eff === 'det' && st.pref === 'goal') { L = ['l7a', 'l9a', 'l9b', 'l9c']; why.push('The agent has to learn its model of the world from data: supervised learning when the right answers are given, Bayesian learning to keep track of uncertainty about the model, EM when some variables are hidden.'); }
        else { L = ['l10c']; why.push('Unknown dynamics or rewards plus acting over time is reinforcement learning. The agent learns values from experience and has to explore.'); }
      } else if (st.eff === 'stoch' || st.pref === 'util') {
        if (st.obs === 'partial') { L = ['l8b', 'l10b']; why.push('Hidden state with noisy observations: track a belief state by filtering (hidden Markov models), and plan over beliefs (POMDPs).'); }
        else { L = st.pref === 'util' && st.eff === 'det' ? ['l10a'] : ['l10a', 'l10b']; why.push('Uncertain outcomes and trade-offs need utilities and expected value. For a few decisions use a decision network. For acting indefinitely use a Markov decision process and value iteration.'); }
      } else if (st.obs === 'partial') { L = ['l8a', 'l8b']; why.push('If the agent cannot see the state, it needs probability to reason about what the state might be: Bayesian networks, and filtering over time.'); }
      else if (st.rep === 'states') { L = ['l3']; why.push('Known, deterministic, fully observable, with states as opaque nodes: this is graph search. Use A* if you have a heuristic.'); }
      else if (st.rep === 'features') { L = ['l4', 'l6']; why.push('States described by variables: constraint satisfaction when you only need a consistent assignment, planning with STRIPS when you need a sequence of actions.'); }
      else { L = ['l5']; why.push('Knowledge about individuals and relations is stated in logic, and answers are derived by a proof procedure.'); }
      out.replaceChildren(h('p', null, why[0]), h('p', null, 'Go to: ', L.map(function (id, i) { var lec = window.C.lectures.filter(function (x) { return x.id === id; })[0]; return [i ? ', ' : '', h('a', { href: '#lec-' + id }, 'Lecture ' + lec.n + ', ' + lec.title)]; }).reduce(function (a, b) { return a.concat(b); }, [])));
    }
    root.append(h('div', { class: 'ctl' }, pick('rep', 'Representation', [['states', 'Explicit states'], ['features', 'Features'], ['relations', 'Individuals and relations']]), pick('eff', 'Effects of actions', [['det', 'Deterministic'], ['stoch', 'Stochastic']]), pick('obs', 'Sensing', [['full', 'Fully observable'], ['partial', 'Partially observable']]), pick('pref', 'Preferences', [['goal', 'A goal to achieve'], ['util', 'Trade-offs (utility)']]), pick('learn', 'Knowledge', [['given', 'Given'], ['learned', 'Learned from experience']])), out);
    draw();
  });
})();
