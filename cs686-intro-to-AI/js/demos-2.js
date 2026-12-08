/* Interactive demos, part 2: Bayesian networks, localization, sampling, Bayesian learning, neural networks, clustering, decisions, MDPs, reinforcement learning. */
(function () {
  'use strict';
  var D = window.Demos, h = D.h, btn = D.btn, css = D.css, slider = D.slider, select = D.select, mkCanvas = D.mkCanvas, bars = D.bars, fx = D.fx, reg = D.reg;

  /* ---------- 7. Bayesian networks: exact inference by enumeration ---------- */
  var BN = D.core.bn = {
    nets: {
      cancer: { title: 'Diagnosis network (lecture 8a)', nodes: [
        { id: 'M', name: 'Malfunction', pa: [], p: [0.08], x: 14, y: 14 }, { id: 'C', name: 'Cancer', pa: [], p: [0.32], x: 56, y: 14 },
        { id: 'B', name: 'Test B', pa: ['M', 'C'], p: [0.044, 0.78, 0.52, 0.61], x: 32, y: 50 }, { id: 'A', name: 'Test A', pa: ['C'], p: [0.15, 0.80], x: 84, y: 50 },
        { id: 'R', name: 'Report', pa: ['B'], p: [0.01, 0.98], x: 32, y: 86 }, { id: 'D', name: 'Database', pa: ['R'], p: [0.001, 0.96], x: 72, y: 86 }] },
      coffee: { title: 'Coffee chain (lecture 8a)', nodes: [
        { id: 'A', name: 'Alarm fails', pa: [], p: [0.3], x: 10, y: 50 }, { id: 'C', name: 'No coffee', pa: ['A'], p: [0.15, 0.8], x: 30, y: 50 },
        { id: 'G', name: 'Grumpy', pa: ['C'], p: [0.2, 1.0], x: 50, y: 50 }, { id: 'L', name: 'Lecture goes badly', pa: ['G'], p: [0.2, 0.7], x: 70, y: 50 }, { id: 'S', name: 'Students sad', pa: ['L'], p: [0.3, 0.9], x: 90, y: 50 }] },
      bridge: { title: 'Explaining away (the bridge)', nodes: [
        { id: 'F', name: 'Bridge on fire', pa: [], p: [0.1], x: 25, y: 20 }, { id: 'C', name: 'Friends crazy', pa: [], p: [0.0001], x: 75, y: 20 },
        { id: 'J', name: 'Friends jump', pa: ['F', 'C'], p: [0.01, 0.99, 0.99, 0.95], x: 50, y: 78 }] }
    },
    infer: function (net, ev) { // ev: {id: true|false}. Returns P(evidence) and P(node = true | evidence).
      var ns = net.nodes, n = ns.length, idx = {}, post = {}, tot = 0, m, i, j;
      ns.forEach(function (x, k) { idx[x.id] = k; post[x.id] = 0; });
      for (m = 0; m < (1 << n); m++) {
        var pr = 1, ok = true;
        for (i = 0; i < n && ok; i++) {
          var v = !!(m & (1 << i)), nd = ns[i], k = 0;
          if (nd.id in ev && ev[nd.id] !== v) { ok = false; break; }
          for (j = 0; j < nd.pa.length; j++) k = k * 2 + ((m & (1 << idx[nd.pa[j]])) ? 1 : 0);
          pr *= v ? nd.p[k] : 1 - nd.p[k];
        }
        if (!ok) continue;
        tot += pr; for (i = 0; i < n; i++) if (m & (1 << i)) post[ns[i].id] += pr;
      }
      for (var id in post) post[id] = tot > 0 ? post[id] / tot : NaN;
      return { pe: tot, post: post };
    }
  };
  reg('bayes', 'l8a', 'Query a Bayesian network', 'Set evidence on any node and watch every other belief update. The numbers match the lecture slides.', function (root) {
    var key = 'cancer', ev = {}, stage = h('div', { class: 'net' }), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    var sel = select('bayes-net', 'Network', Object.keys(BN.nets).map(function (k) { return [k, BN.nets[k].title]; }), key, function (v) { key = v; ev = {}; draw(); });
    function draw() {
      var net = BN.nets[key], r = BN.infer(net, ev), pos = {};
      net.nodes.forEach(function (n) { pos[n.id] = n; });
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'wires'); svg.setAttribute('aria-hidden', 'true');
      net.nodes.forEach(function (n) { n.pa.forEach(function (p) { var l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', pos[p].x); l.setAttribute('y1', pos[p].y); l.setAttribute('x2', n.x); l.setAttribute('y2', n.y); svg.append(l); }); });
      stage.replaceChildren(svg);
      net.nodes.forEach(function (n) {
        var p = r.post[n.id], obs = n.id in ev;
        function set(v) { return function () { if (v === null) delete ev[n.id]; else ev[n.id] = v; draw(); }; }
        stage.append(h('div', { class: 'nd' + (obs ? ' obs' : ''), style: 'left:' + n.x + '%;top:' + n.y + '%' },
          h('b', null, n.name), h('span', { class: 'bt' }, h('i', { style: 'width:' + (isNaN(p) ? 0 : 100 * p).toFixed(1) + '%' })),
          h('span', { class: 'pv' }, obs ? (ev[n.id] ? 'observed true' : 'observed false') : 'P(true) = ' + (p < 0.001 && p > 0 ? p.toExponential(1) : fx(p, 3))),
          h('span', { class: 'tf' }, h('button', { type: 'button', class: 'mini' + (ev[n.id] === true ? ' on' : ''), 'aria-pressed': ev[n.id] === true, 'aria-label': n.name + ' is true', onclick: set(true) }, 'T'),
            h('button', { type: 'button', class: 'mini' + (ev[n.id] === false ? ' on' : ''), 'aria-pressed': ev[n.id] === false, 'aria-label': n.name + ' is false', onclick: set(false) }, 'F'),
            obs ? h('button', { type: 'button', class: 'mini', 'aria-label': 'Clear ' + n.name, onclick: set(null) }, '×') : null)));
      });
      var keys = Object.keys(ev);
      out.textContent = !keys.length ? 'No evidence yet. These are the prior probabilities. Press T or F on a node to observe it.' : r.pe === 0 ? 'That combination of evidence has probability zero.' : 'Probability of this evidence: ' + (r.pe < 0.001 ? r.pe.toExponential(2) : fx(r.pe, 4)) + '.';
    }
    function preset(label, e) { return btn(label, function () { key = 'cancer'; sel.set(key); ev = e; draw(); }); }
    root.append(h('div', { class: 'ctl' }, sel.el, btn('Clear evidence', function () { ev = {}; draw(); })), h('div', { class: 'scroll' }, stage), out,
      h('div', { class: 'ctl' }, h('span', { class: 'hint' }, 'Reproduce the slide:'), preset('Database entry positive', { D: true }), preset('Database positive, Test A positive', { D: true, A: true }), preset('Database positive, Test A negative', { D: true, A: false })),
      h('p', { class: 'hint' }, 'Each line is an arrow that points down the page, or left to right along a row. In the diagnosis network, set Database true and note P(Malfunction). Then also set Cancer true: malfunction drops. That is explaining away. In the bridge network, observe the jump, then set the fire true or false and watch "Friends crazy".'));
    draw();
  });

  /* ---------- 8. Robot localization (HMM filtering) ---------- */
  var HM = D.core.hmm = {
    N: 16, doors: [2, 4, 7, 11],
    uniform: function () { var b = []; for (var i = 0; i < 16; i++) b.push(1 / 16); return b; },
    observe: function (b, door) { var self = this, z = 0, out = b.map(function (p, i) { var isD = self.doors.indexOf(i) >= 0, l = door ? (isD ? 0.8 : 0.1) : (isD ? 0.2 : 0.9); return p * l; }); out.forEach(function (p) { z += p; }); return out.map(function (p) { return p / z; }); },
    move: function (b, dir) { var out = [], i, j; for (i = 0; i < 16; i++) out.push(0); for (j = 0; j < 16; j++) for (i = 0; i < 16; i++) { var d = ((i - j) * dir % 16 + 16) % 16; out[i] += b[j] * (d === 0 ? 0.1 : d === 1 ? 0.8 : d === 2 ? 0.074 : 0.002); } return out; }
  };
  reg('hmm', 'l8b', 'The kidnapped robot', 'Filtering in the 16-location corridor. Give the robot observations and moves and watch its belief.', function (root) {
    var b = HM.uniform(), hist = [], box = h('div', { class: 'belief' }), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    function draw() {
      var mx = Math.max.apply(null, b), best = b.indexOf(mx);
      box.replaceChildren.apply(box, b.map(function (p, i) { var d = HM.doors.indexOf(i) >= 0; return h('div', { class: 'bc' + (d ? ' door' : ''), title: 'Location ' + i + ': ' + fx(p, 3) }, h('span', { class: 'bp' }, p >= 0.095 ? fx(p, 2) : ''), h('i', { style: 'height:' + Math.max(1, 100 * p / Math.max(mx, 0.25)).toFixed(1) + '%' }), h('span', { class: 'bi' }, i), h('span', { class: 'bd' }, d ? 'door' : '')); }));
      out.textContent = (hist.length ? 'So far: ' + hist.join(', ') + '. ' : 'The robot could be anywhere: every location has probability 1/16. ') + 'Most likely location: ' + best + ' with probability ' + fx(mx, 2) + '.';
    }
    function act(label, f) { return btn(label, function () { b = f(b); hist.push(label.toLowerCase()); draw(); }); }
    root.append(box, h('div', { class: 'ctl' }, act('See a door', function (x) { return HM.observe(x, true); }), act('See no door', function (x) { return HM.observe(x, false); }), act('Go right', function (x) { return HM.move(x, 1); }), act('Go left', function (x) { return HM.move(x, -1); }), btn('Start over', function () { b = HM.uniform(); hist = []; draw(); })),
      h('div', { class: 'ctl' }, btn('Replay the lecture: door, right, no door, right, door', function () { b = HM.uniform(); b = HM.observe(b, true); b = HM.move(b, 1); b = HM.observe(b, false); b = HM.move(b, 1); b = HM.observe(b, true); hist = ['see a door', 'go right', 'see no door', 'go right', 'see a door']; draw(); }, 'pri')), out,
      h('p', { class: 'hint' }, 'Doors are at 2, 4, 7 and 11. The sensor reports a door with probability 0.8 at a door and 0.1 elsewhere. A move goes one step with probability 0.8, stays with 0.1, overshoots by one with 0.074, and lands anywhere else with 0.002 each. Observations sharpen the belief and moves blur it.'));
    draw();
  });

  /* ---------- 8b. Sampling ---------- */
  var SM = D.core.sample = {
    reject: function (n, rnd) { var acc = 0, a = 0; for (var i = 0; i < n; i++) { var A = rnd() < 0.4, E = rnd() < (A ? 0.1 : 0.3); if (E) { acc++; if (A) a++; } } return { est: acc ? a / acc : NaN, used: acc }; },
    weight: function (n, rnd) { var wa = 0, w = 0; for (var i = 0; i < n; i++) { var A = rnd() < 0.4, x = A ? 0.1 : 0.3; w += x; if (A) wa += x; } return { est: wa / w, used: n }; },
    hoeffding: function (eps, delta) { return Math.ceil(Math.log(2 / delta) / (2 * eps * eps)); }
  };
  reg('sample', 'l8b', 'Estimating a probability by sampling', 'Rejection sampling against likelihood weighting on the lecture’s two-node network, and how many samples a given accuracy needs.', function (root) {
    var n = 1000, out = h('div'), eps = 0.1, del = 0.05, hout = h('p', { class: 'readout' });
    var sn = slider('sample-n', 'Samples', 1, 5, 0.25, 3, function (v) { return Math.round(Math.pow(10, v)).toLocaleString(); }, function (v) { n = Math.round(Math.pow(10, v)); });
    function run() {
      var a = SM.reject(n, Math.random), b = SM.weight(n, Math.random), truth = 0.04 / 0.22;
      out.replaceChildren(bars([{ label: 'Exact', v: truth, note: fx(truth, 4) }, { label: 'Rejection', v: a.est || 0, note: isNaN(a.est) ? 'no samples kept' : fx(a.est, 4) + '  (kept ' + a.used.toLocaleString() + ' of ' + n.toLocaleString() + ')' }, { label: 'Weighting', v: b.est, note: fx(b.est, 4) + '  (used all ' + n.toLocaleString() + ')' }], 0.5));
    }
    function hd() { hout.textContent = 'To be within ±' + fx(eps, 3) + ' with probability at least ' + fx(1 - del, 3) + ' you need n ≥ ln(2/δ) / (2ε²) = ' + SM.hoeffding(eps, del).toLocaleString() + ' samples.'; }
    root.append(h('p', { class: 'hint' }, 'Network A → E with P(A) = 0.4, P(E | A) = 0.1, P(E | not A) = 0.3. Query: P(A | E is true). Exact answer 0.04 / 0.22 = 0.1818.'),
      h('div', { class: 'ctl' }, sn.el, btn('Draw samples', run, 'pri')), out, h('p', { class: 'hint' }, 'Run it several times at 100 samples and at 10,000. Rejection sampling keeps only about 22% of its samples, so its estimate is noisier for the same effort.'),
      h('h4', null, 'How many samples?'), h('div', { class: 'ctl' }, slider('sample-eps', 'Error ε', 0.005, 0.2, 0.005, 0.1, function (v) { return fx(v, 3); }, function (v) { eps = v; hd(); }).el, slider('sample-del', 'Failure probability δ', 0.005, 0.2, 0.005, 0.05, function (v) { return fx(v, 3); }, function (v) { del = v; hd(); }).el), hout);
    run(); hd();
  });

  /* ---------- 9. Bayesian learning: candy and Beta ---------- */
  var CD = D.core.candy = {
    prior: [0.1, 0.2, 0.4, 0.2, 0.1], lime: [0, 0.25, 0.5, 0.75, 1],
    post: function (l, c) { var w = this.prior.map(function (p, i) { return p * Math.pow(CD.lime[i], l) * Math.pow(1 - CD.lime[i], c); }), z = w.reduce(function (a, x) { return a + x; }, 0); return w.map(function (x) { return z ? x / z : 0; }); },
    predict: function (l, c) {
      var po = this.post(l, c), bayes = 0, map = 0, ml = 0, bl = -1, i;
      for (i = 0; i < 5; i++) { bayes += po[i] * this.lime[i]; if (po[i] > po[map] + 1e-12) map = i; var lk = Math.pow(this.lime[i], l) * Math.pow(1 - this.lime[i], c); if (lk > bl + 1e-12) { bl = lk; ml = i; } }
      return { post: po, bayes: bayes, map: map, ml: (l + c) ? ml : -1 };
    }
  };
  reg('candy', 'l9a', 'The candy bag: Bayesian, MAP and maximum-likelihood prediction', 'Draw candies one at a time and compare the three ways of predicting the next one.', function (root) {
    var l = 0, c = 0, seq = [], box = h('div'), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    var names = ['h1: all cherry', 'h2: 75% cherry', 'h3: half and half', 'h4: 25% cherry', 'h5: all lime'];
    function draw() {
      var r = CD.predict(l, c), z = r.post.reduce(function (a, x) { return a + x; }, 0);
      box.replaceChildren(bars(r.post.map(function (p, i) { return { label: names[i], v: p, note: fx(p, 3), cls: i === r.map && z ? 'hi' : '' }; }), 1));
      out.textContent = !z ? 'No bag type can produce both a lime and a cherry from these draws with these hypotheses excluded. Start again.' : (seq.length ? 'Drawn: ' + seq.join(', ') + '. ' : 'Nothing drawn yet. ') + 'P(next is lime): Bayesian ' + fx(r.bayes, 3) + ';  MAP (' + names[r.map].slice(0, 2) + ') ' + fx(CD.lime[r.map], 2) + ';  maximum likelihood ' + (r.ml < 0 ? 'undefined with no data' : '(' + names[r.ml].slice(0, 2) + ') ' + fx(CD.lime[r.ml], 2)) + '.';
    }
    root.append(box, h('div', { class: 'ctl' }, btn('Draw a lime', function () { l++; seq.push('lime'); draw(); }, 'pri'), btn('Draw a cherry', function () { c++; seq.push('cherry'); draw(); }), btn('Start again', function () { l = c = 0; seq = []; draw(); })), out,
      h('p', { class: 'hint' }, 'Prior: 0.1, 0.2, 0.4, 0.2, 0.1. Draw three limes in a row and compare with the table in the notes. Then draw one cherry and see which hypotheses die.'));
    draw();
  });
  reg('beta', 'l9a', 'A Beta prior and its posterior', 'The prior acts like imaginary candies seen before the real ones.', function (root) {
    var a = 2, b = 2, n = 3, k = 1, cv = mkCanvas(560, 230), out = h('p', { class: 'readout' });
    function pdf(al, be) { var xs = [], z = 0, i; for (i = 1; i < 400; i++) { var x = i / 400, y = Math.exp((al - 1) * Math.log(x) + (be - 1) * Math.log(1 - x)); xs.push(y); z += y / 400; } return xs.map(function (y) { return y / z; }); }
    function draw() {
      var g = cv.g, L = 14, B = cv.h - 26, W = cv.w - 28, H = B - 14, p1 = pdf(a, b), p2 = pdf(a + n, b + k), mx = Math.min(12, Math.max.apply(null, p1.concat(p2)));
      g.clearRect(0, 0, cv.w, cv.h); g.strokeStyle = css('--line'); g.lineWidth = 1; g.beginPath(); g.moveTo(L, B); g.lineTo(L + W, B); g.stroke();
      g.fillStyle = css('--ink2'); g.font = '12px ' + css('--ui'); g.textAlign = 'center'; g.textBaseline = 'top'; [0, .25, .5, .75, 1].forEach(function (x) { g.fillText(x, L + x * W, B + 6); });
      [[p1, css('--ink2'), 'prior'], [p2, css('--accent'), 'posterior']].forEach(function (s, j) { g.strokeStyle = s[1]; g.lineWidth = j ? 2.5 : 1.5; g.setLineDash(j ? [] : [5, 4]); g.beginPath(); s[0].forEach(function (y, i) { var X = L + (i + 1) / 400 * W, Y = B - Math.min(y, mx) / mx * H; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke(); g.setLineDash([]); g.fillStyle = s[1]; g.textAlign = 'left'; g.fillText(s[2], L + 6, 6 + j * 15); });
      var A = a + n, Bq = b + k;
      out.textContent = 'Posterior is Beta(' + fx(A, 1) + ', ' + fx(Bq, 1) + '). Predicted P(cherry): posterior mean ' + fx(A / (A + Bq), 3) + (A > 1 && Bq > 1 ? ', MAP ' + fx((A - 1) / (A + Bq - 2), 3) : '') + (n + k ? ', maximum likelihood ' + fx(n / (n + k), 3) : '') + '.';
    }
    function sl(id, label, min, max, step, val, set) { return slider('beta-' + id, label, min, max, step, val, function (v) { return fx(v, step < 1 ? 1 : 0); }, function (v) { set(v); draw(); }).el; }
    root.append(h('div', { class: 'ctl' }, sl('a', 'Prior a (imaginary cherries)', 0.5, 10, 0.5, 2, function (v) { a = v; }), sl('b', 'Prior b (imaginary limes)', 0.5, 10, 0.5, 2, function (v) { b = v; })),
      h('div', { class: 'ctl' }, sl('n', 'Cherries observed', 0, 40, 1, 3, function (v) { n = v; }), sl('k', 'Limes observed', 0, 40, 1, 1, function (v) { k = v; })), cv.c, out,
      h('p', { class: 'hint' }, 'Horizontal axis: θ, the fraction of cherries. Set a = b = 1 for a flat prior, and the posterior mean becomes the Laplace-corrected estimate (n + 1) / (n + k + 2). Increase the data and all three estimates agree.'));
    draw();
  });

  /* ---------- 10. A small neural network ---------- */
  var NN = D.core.nn = {
    data: function (kind, seed) {
      var r = D.rng(seed || 7), pts = [];
      while (pts.length < 80) {
        var x = r() * 2 - 1, y = r() * 2 - 1, t;
        if (kind === 'circle') { var d = Math.sqrt(x * x + y * y); if (d > 0.5 && d < 0.68) continue; t = d < 0.6 ? 1 : 0; }
        else { if (Math.abs(x) < 0.14 || Math.abs(y) < 0.14) continue; t = kind === 'and' ? (x > 0 && y > 0) : kind === 'or' ? (x > 0 || y > 0) : ((x > 0) !== (y > 0)); t = t ? 1 : 0; }
        pts.push([x, y, t]);
      }
      return pts;
    },
    make: function (hid, seed) { var r = D.rng(seed), W1 = [], W2 = [], i; for (i = 0; i < hid; i++) W1.push([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]); for (i = 0; i <= (hid || 2); i++) W2.push((r() * 2 - 1) * 0.5); return { hid: hid, W1: W1, W2: W2 }; },
    fwd: function (net, x, y) {
      var z, hs = null, j;
      if (!net.hid) z = net.W2[0] + net.W2[1] * x + net.W2[2] * y;
      else { hs = []; z = net.W2[0]; for (j = 0; j < net.hid; j++) { var a = Math.tanh(net.W1[j][0] + net.W1[j][1] * x + net.W1[j][2] * y); hs.push(a); z += net.W2[j + 1] * a; } }
      return { o: 1 / (1 + Math.exp(-z)), h: hs };
    },
    train: function (net, pts, lr, steps) { // full-batch gradient descent on log loss
      var self = this, loss = 0, acc = 0, s, j;
      for (s = 0; s < steps; s++) {
        var g2 = net.W2.map(function () { return 0; }), g1 = net.W1.map(function () { return [0, 0, 0]; }); loss = 0; acc = 0;
        pts.forEach(function (p) {
          var f = self.fwd(net, p[0], p[1]), d = f.o - p[2];
          loss -= p[2] ? Math.log(f.o + 1e-12) : Math.log(1 - f.o + 1e-12); if ((f.o > 0.5) === (p[2] === 1)) acc++;
          if (!net.hid) { g2[0] += d; g2[1] += d * p[0]; g2[2] += d * p[1]; }
          else { g2[0] += d; for (j = 0; j < net.hid; j++) { g2[j + 1] += d * f.h[j]; var dh = d * net.W2[j + 1] * (1 - f.h[j] * f.h[j]); g1[j][0] += dh; g1[j][1] += dh * p[0]; g1[j][2] += dh * p[1]; } }
        });
        var n = pts.length;
        net.W2 = net.W2.map(function (w, i) { return w - lr * g2[i] / n; });
        net.W1 = net.W1.map(function (row, jj) { return row.map(function (w, i) { return w - lr * g1[jj][i] / n; }); });
      }
      return { loss: loss / pts.length, acc: acc / pts.length };
    }
  };
  reg('nn', 'l9b', 'A linear classifier against a network with one hidden layer', 'Train by gradient descent and watch the decision boundary. A single linear unit cannot learn XOR.', function (root) {
    var kind = 'xor', hid = 0, lr = 0.5, pts, net, seed = 3, steps = 0, timer = null, cv = mkCanvas(360, 360), out = h('p', { class: 'readout', 'aria-live': 'polite' }), last = { loss: NaN, acc: NaN };
    function stop() { if (timer) { clearInterval(timer); timer = null; runB.textContent = 'Train'; } }
    function reset(newSeed) { stop(); if (newSeed) seed++; pts = NN.data(kind, 7); net = NN.make(hid, seed * 101 + hid); steps = 0; last = NN.train(net, pts, 0, 1); draw(); }
    function draw() {
      var g = cv.g, n = 36, s = cv.w / n, i, j, ca = [43, 75, 214], cb = [242, 169, 0];
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var o = NN.fwd(net, (i + .5) / n * 2 - 1, 1 - (j + .5) / n * 2).o, t = Math.max(0, Math.min(1, o)); g.fillStyle = 'rgba(' + Math.round(cb[0] + (ca[0] - cb[0]) * t) + ',' + Math.round(cb[1] + (ca[1] - cb[1]) * t) + ',' + Math.round(cb[2] + (ca[2] - cb[2]) * t) + ',' + (0.12 + 0.5 * Math.abs(t - 0.5)).toFixed(3) + ')'; g.clearRect(i * s, j * s, s + 1, s + 1); g.fillRect(i * s, j * s, s + 1, s + 1); }
      pts.forEach(function (p) { g.beginPath(); g.arc((p[0] + 1) / 2 * cv.w, (1 - p[1]) / 2 * cv.h, 4.5, 0, 7); g.fillStyle = p[2] ? 'rgb(43,75,214)' : 'rgb(242,169,0)'; g.fill(); g.strokeStyle = css('--paper'); g.lineWidth = 1.5; g.stroke(); });
      out.textContent = 'After ' + steps + ' steps: log loss ' + fx(last.loss, 3) + ', training accuracy ' + Math.round(last.acc * 100) + '%.' + (hid === 0 && kind === 'xor' && steps > 400 ? ' A linear unit cannot do better than this: no straight line separates XOR. Add hidden units.' : '') + (hid === 0 && kind === 'circle' && steps > 400 ? ' No straight line separates the inside of a circle from the outside.' : '');
    }
    function go(k) { last = NN.train(net, pts, lr, k); steps += k; draw(); }
    var runB = btn('Train', function () { if (timer) return stop(); runB.textContent = 'Pause'; timer = setInterval(function () { go(25); }, 40); }, 'pri');
    root.append(h('div', { class: 'ctl' }, select('nn-data', 'Data', [['and', 'AND'], ['or', 'OR'], ['xor', 'XOR'], ['circle', 'Circle']], kind, function (v) { kind = v; reset(); }).el,
      select('nn-hid', 'Model', [['0', 'Linear unit (logistic regression)'], ['2', '2 hidden units'], ['3', '3 hidden units'], ['4', '4 hidden units'], ['8', '8 hidden units']], '0', function (v) { hid = +v; reset(); }).el,
      slider('nn-lr', 'Learning rate', 0.02, 3, 0.02, 0.5, function (v) { return fx(v, 2); }, function (v) { lr = v; }).el),
      h('div', { class: 'ctl' }, runB, btn('100 steps', function () { stop(); go(100); }), btn('New starting weights', function () { reset(true); })), cv.c, out,
      h('p', { class: 'hint' }, 'Background color is the network’s output, from gold (class 0) to blue (class 1). With two hidden units XOR sometimes gets stuck in a poor local minimum; press "New starting weights" and train again. Push the learning rate up to see training become unstable.'));
    reset(); return stop;
  });

  /* ---------- 11. k-means and soft assignments ---------- */
  var KM = D.core.kmeans = {
    data: function (seed) { var r = D.rng(seed), c = [[.25, .3], [.7, .28], [.5, .75]], pts = []; function gauss() { return (r() + r() + r() + r() - 2) * 0.55; } for (var i = 0; i < 150; i++) { var m = c[i % 3]; pts.push([Math.max(.02, Math.min(.98, m[0] + gauss() * .2)), Math.max(.02, Math.min(.98, m[1] + gauss() * .2))]); } return pts; },
    resp: function (pts, means, soft) { return pts.map(function (p) { var d = means.map(function (m) { return (p[0] - m[0]) * (p[0] - m[0]) + (p[1] - m[1]) * (p[1] - m[1]); }); if (!soft) { var b = d.indexOf(Math.min.apply(null, d)); return d.map(function (_, i) { return i === b ? 1 : 0; }); } var mn = Math.min.apply(null, d), w = d.map(function (x) { return Math.exp(-(x - mn) / (2 * 0.01)); }), z = w.reduce(function (a, x) { return a + x; }, 0); return w.map(function (x) { return x / z; }); }); },
    update: function (pts, R, means) { return means.map(function (m, k) { var sx = 0, sy = 0, w = 0; pts.forEach(function (p, i) { sx += R[i][k] * p[0]; sy += R[i][k] * p[1]; w += R[i][k]; }); return w > 1e-9 ? [sx / w, sy / w] : m; }); },
    sse: function (pts, means) { return pts.reduce(function (a, p) { return a + Math.min.apply(null, means.map(function (m) { return (p[0] - m[0]) * (p[0] - m[0]) + (p[1] - m[1]) * (p[1] - m[1]); })); }, 0); }
  };
  reg('kmeans', 'l9c', 'k-means, one step at a time', 'Assign, then update. Switch to soft assignments to see the EM version.', function (root) {
    var k = 3, seed = 5, pts = KM.data(11), means, R, soft = false, phase = 0, it = 0, cv = mkCanvas(420, 420), out = h('p', { class: 'readout', 'aria-live': 'polite' }), rnd = D.rng(seed);
    var pal = [[43, 75, 214], [242, 169, 0], [31, 138, 91], [214, 69, 65], [140, 82, 196], [20, 160, 170]];
    function init() { means = []; for (var i = 0; i < k; i++) means.push(pts[Math.floor(rnd() * pts.length)].slice()); R = null; phase = 0; it = 0; draw(); }
    function draw() {
      var g = cv.g; g.clearRect(0, 0, cv.w, cv.h); g.fillStyle = css('--paper2'); g.fillRect(0, 0, cv.w, cv.h);
      pts.forEach(function (p, i) { var c = [120, 126, 140]; if (R) { c = [0, 0, 0]; R[i].forEach(function (w, j) { c[0] += w * pal[j][0]; c[1] += w * pal[j][1]; c[2] += w * pal[j][2]; }); } g.fillStyle = 'rgb(' + c.map(Math.round).join(',') + ')'; g.beginPath(); g.arc(p[0] * cv.w, p[1] * cv.h, 4, 0, 7); g.fill(); });
      means.forEach(function (m, j) { var x = m[0] * cv.w, y = m[1] * cv.h; g.fillStyle = 'rgb(' + pal[j].join(',') + ')'; g.strokeStyle = css('--ink'); g.lineWidth = 2.5; g.beginPath(); g.rect(x - 8, y - 8, 16, 16); g.fill(); g.stroke(); });
      out.textContent = 'Iteration ' + it + '. Total squared distance to the nearest mean: ' + fx(KM.sse(pts, means), 3) + '. ' + (phase === 0 ? 'Next: assign each point to a mean.' : 'Next: move each mean to the average of its points.');
    }
    function step() { if (phase === 0) { R = KM.resp(pts, means, soft); phase = 1; } else { means = KM.update(pts, R, means); phase = 0; it++; } draw(); }
    var chk = h('input', { type: 'checkbox', id: 'kmeans-soft' }); chk.addEventListener('change', function () { soft = chk.checked; if (R) R = KM.resp(pts, means, soft); draw(); });
    root.append(h('div', { class: 'ctl' }, slider('kmeans-k', 'Number of classes k', 2, 6, 1, 3, function (v) { return v; }, function (v) { k = v; init(); }).el, h('label', { class: 'chk', for: 'kmeans-soft' }, chk, ' Soft assignments (EM)')),
      h('div', { class: 'ctl' }, btn('Next half-step', step, 'pri'), btn('Run 10 iterations', function () { for (var i = 0; i < 20; i++) step(); }), btn('New starting means', init), btn('New data', function () { pts = KM.data(Math.floor(Math.random() * 1e6)); init(); })), cv.c, out,
      h('p', { class: 'hint' }, 'Squares are the class means. Try k = 3 from several starting points: sometimes two means end up sharing one cluster, a local optimum. With soft assignments, points between clusters take a blended color because they belong partly to each.'));
    init();
  });

  /* ---------- 12. Decisions under uncertainty ---------- */
  var DC = D.core.decide = {
    robot: function (pS, pL) { return [['Long route, pads', pL * 30 + (1 - pL) * 75], ['Long route, no pads', pL * 0 + (1 - pL) * 80], ['Short route, pads', pS * 35 + (1 - pS) * 95], ['Short route, no pads', pS * 3 + (1 - pS) * 100]]; },
    umbrella: function (pr) {
      var F = ['sunny', 'cloudy', 'rainy'], pf = { n: [0.7, 0.2, 0.1], r: [0.15, 0.25, 0.6] }, rows = [], val = 0;
      F.forEach(function (f, i) { var take = (1 - pr) * pf.n[i] * 20 + pr * pf.r[i] * 70, leave = (1 - pr) * pf.n[i] * 100; rows.push({ f: f, take: take, leave: leave, best: take > leave ? 'take' : 'leave' }); val += Math.max(take, leave); });
      var blind = Math.max((1 - pr) * 20 + pr * 70, (1 - pr) * 100);
      return { rows: rows, value: val, blind: blind, blindAct: (1 - pr) * 20 + pr * 70 > (1 - pr) * 100 ? 'take' : 'leave' };
    }
  };
  reg('decide', 'l10a', 'Expected utility and the value of a forecast', 'Two lecture examples with the probabilities left adjustable.', function (root) {
    var pS = 0.2, pL = 0.01, pr = 0.3, b1 = h('div'), o1 = h('p', { class: 'readout' }), b2 = h('div', { class: 'scroll' }), o2 = h('p', { class: 'readout' });
    function d1() { var r = DC.robot(pS, pL), mx = Math.max.apply(null, r.map(function (x) { return x[1]; })); b1.replaceChildren(bars(r.map(function (x) { return { label: x[0], v: x[1], note: fx(x[1], 2), cls: x[1] === mx ? 'hi' : '' }; }), 100)); o1.textContent = 'Best choice: ' + r.filter(function (x) { return x[1] === mx; })[0][0].toLowerCase() + ', with expected utility ' + fx(mx, 2) + '.'; }
    function d2() {
      var u = DC.umbrella(pr);
      b2.replaceChildren(h('table', { class: 'tbl num' }, h('thead', null, h('tr', null, ['Forecast', 'Take it', 'Leave it', 'Policy'].map(function (x) { return h('th', null, x); }))), h('tbody', null, u.rows.map(function (r) { return h('tr', null, h('td', null, r.f), h('td', null, fx(r.take, 2)), h('td', null, fx(r.leave, 2)), h('td', null, h('b', null, r.best))); }))));
      o2.textContent = 'Expected utility with the forecast: ' + fx(u.value, 2) + '. Without it you would always ' + u.blindAct + ' the umbrella, for ' + fx(u.blind, 2) + '. The forecast is worth ' + fx(u.value - u.blind, 2) + '.';
    }
    root.append(h('h4', null, 'The delivery robot: which route, and pads or not?'), h('div', { class: 'ctl' }, slider('decide-ps', 'P(accident on the short route)', 0, 0.6, 0.01, 0.2, function (v) { return fx(v, 2); }, function (v) { pS = v; d1(); }).el, slider('decide-pl', 'P(accident on the long route)', 0, 0.2, 0.005, 0.01, function (v) { return fx(v, 3); }, function (v) { pL = v; d1(); }).el), b1, o1,
      h('h4', null, 'The umbrella: what is the forecast worth?'), h('div', { class: 'ctl' }, slider('decide-pr', 'P(rain)', 0, 1, 0.01, 0.3, function (v) { return fx(v, 2); }, function (v) { pr = v; d2(); }).el), b2, o2,
      h('p', { class: 'hint' }, 'Each cell is the contribution to expected utility for that forecast and action, already weighted by how likely the forecast is. Slide P(rain) toward 0 or 1: the forecast stops changing what you do, and its value falls to zero.'));
    d1(); d2();
  });

  /* ---------- 13. MDP: value iteration on a grid ---------- */
  var GW = D.core.grid = {
    R: 4, C: 6, walls: { '1,1': 1, '2,1': 1 }, term: { '0,5': 10, '1,5': -10 }, dirs: [[-1, 0], [0, 1], [1, 0], [0, -1]], arrows: ['↑', '→', '↓', '←'],
    states: function () { var s = []; for (var r = 0; r < this.R; r++) for (var c = 0; c < this.C; c++) if (!this.walls[r + ',' + c]) s.push([r, c]); return s; },
    next: function (r, c, a) { var nr = r + this.dirs[a][0], nc = c + this.dirs[a][1]; if (nr < 0 || nc < 0 || nr >= this.R || nc >= this.C || this.walls[nr + ',' + nc]) return [r, c, true]; return [nr, nc, false]; },
    q: function (V, r, c, a, o) { // o: {gamma, p, step}
      var q = 0; for (var d = 0; d < 4; d++) { var pr = d === a ? o.p : (1 - o.p) / 3, n = this.next(r, c, d), k = n[0] + ',' + n[1], rew = o.step + (n[2] ? -1 : 0) + (this.term[k] || 0); q += pr * (rew + o.gamma * (this.term[k] != null ? 0 : (V[k] || 0))); } return q;
    },
    sweep: function (V, o) { var self = this, nv = {}, pol = {}, delta = 0; this.states().forEach(function (s) { var k = s[0] + ',' + s[1]; if (self.term[k] != null) return; var best = -Infinity, ba = 0; for (var a = 0; a < 4; a++) { var q = self.q(V, s[0], s[1], a, o); if (q > best + 1e-12) { best = q; ba = a; } } nv[k] = best; pol[k] = ba; delta = Math.max(delta, Math.abs(best - (V[k] || 0))); }); return { V: nv, pol: pol, delta: delta }; },
    solve: function (o) { var V = {}, r, n = 0; do { r = this.sweep(V, o); V = r.V; n++; } while (r.delta > 1e-6 && n < 5000); r.n = n; return r; }
  };
  function drawGrid(cv, G, V, pol, extra) {
    var g = cv.g, cw = cv.w / G.C, ch = cv.h / G.R, vals = Object.keys(V).map(function (k) { return V[k]; }), lim = Math.max(1, Math.max.apply(null, vals.map(Math.abs).concat([1])));
    g.clearRect(0, 0, cv.w, cv.h); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var r = 0; r < G.R; r++) for (var c = 0; c < G.C; c++) {
      var k = r + ',' + c, x = c * cw, y = r * ch, t = G.term && G.term[k], cl = G.cliff && G.cliff[k];
      g.fillStyle = css('--paper2'); g.fillRect(x, y, cw, ch);
      if (G.walls && G.walls[k]) { g.fillStyle = css('--ink'); g.fillRect(x, y, cw, ch); }
      else if (t != null || cl) { g.fillStyle = (!cl && t >= 0) ? css('--good') : css('--bad'); g.globalAlpha = 0.85; g.fillRect(x, y, cw, ch); g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '600 17px ' + css('--ui'); g.fillText(cl ? 'cliff' : t === 0 ? '' : (t > 0 ? '+' : '') + t, x + cw / 2, y + ch / 2); }
      else {
        var v = V[k] || 0; g.fillStyle = v >= 0 ? css('--good') : css('--bad'); g.globalAlpha = Math.min(0.6, Math.abs(v) / lim * 0.6); g.fillRect(x, y, cw, ch); g.globalAlpha = 1;
        g.fillStyle = css('--ink'); g.font = '13px ' + css('--ui'); g.fillText(fx(v, 2), x + cw / 2, y + ch - 16);
        if (pol && pol[k] != null) { g.font = '26px ' + css('--ui'); g.fillText(G.arrows[pol[k]], x + cw / 2, y + ch / 2 - 8); }
      }
      g.strokeStyle = css('--line'); g.lineWidth = 1; g.strokeRect(x + .5, y + .5, cw, ch);
    }
    if (extra) extra(g, cw, ch);
  }
  reg('mdp', 'l10b', 'Value iteration on a grid', 'Apply the Bellman update one sweep at a time and watch values spread out from the rewards.', function (root) {
    var o = { gamma: 0.9, p: 0.7, step: -0.1 }, V = {}, pol = {}, n = 0, delta = 0, cv = mkCanvas(600, 400), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    function draw() { drawGrid(cv, GW, V, pol); out.textContent = n ? 'After ' + n + ' sweep' + (n === 1 ? '' : 's') + ': largest change in the last sweep ' + fx(delta, 4) + (delta < 1e-4 ? '. Converged.' : '.') : 'All values start at zero. Press "One sweep".'; }
    function sweep() { var r = GW.sweep(V, o); V = r.V; pol = r.pol; delta = r.delta; n++; }
    function reset() { V = {}; pol = {}; n = 0; delta = 0; draw(); }
    function sl(id, label, min, max, step, val, key, d) { return slider('mdp-' + id, label, min, max, step, val, function (v) { return fx(v, d); }, function (v) { o[key] = v; reset(); }).el; }
    root.append(h('div', { class: 'ctl' }, sl('g', 'Discount γ', 0.5, 0.99, 0.01, 0.9, 'gamma', 2), sl('p', 'P(moves as intended)', 0.4, 1, 0.05, 0.7, 'p', 2), sl('s', 'Reward per step', -2, 0, 0.05, -0.1, 'step', 2)),
      h('div', { class: 'ctl' }, btn('One sweep', function () { sweep(); draw(); }, 'pri'), btn('Run to convergence', function () { var k = 0; do { sweep(); k++; } while (delta > 1e-6 && k < 5000); draw(); }), btn('Reset values', reset)), cv.c, out,
      h('p', { class: 'hint' }, 'Green squares end the episode with +10, red with −10. Dark squares are walls. As in the lecture, the robot goes the intended way with the chosen probability and each other way with a third of the rest; bumping into a wall costs 1. Make moves less reliable and watch the policy start to avoid the red square. Make each step expensive and it takes risks.'));
    reset();
  });

  /* ---------- 14. Q-learning and SARSA on the cliff ---------- */
  var CL = D.core.cliff = {
    R: 4, C: 8, arrows: GW.arrows, dirs: GW.dirs, cliff: { '3,1': 1, '3,2': 1, '3,3': 1, '3,4': 1, '3,5': 1, '3,6': 1 }, term: { '3,7': 0 }, start: [3, 0],
    newQ: function () { return {}; },
    qv: function (Q, s) { return Q[s] || (Q[s] = [0, 0, 0, 0]); },
    pick: function (Q, s, eps, rnd) { var q = this.qv(Q, s); if (rnd() < eps) return Math.floor(rnd() * 4); var b = 0; for (var a = 1; a < 4; a++) if (q[a] > q[b] + 1e-12 || (Math.abs(q[a] - q[b]) <= 1e-12 && rnd() < 0.5)) b = a; return b; },
    stepEnv: function (r, c, a) { var nr = Math.max(0, Math.min(this.R - 1, r + this.dirs[a][0])), nc = Math.max(0, Math.min(this.C - 1, c + this.dirs[a][1])), k = nr + ',' + nc; if (this.cliff[k]) return { r: nr, c: nc, rew: -100, done: true }; return { r: nr, c: nc, rew: -1, done: this.term[k] != null }; },
    episode: function (Q, o, rnd) { // o: {alg, alpha, eps, gamma}
      var r = this.start[0], c = this.start[1], s = r + ',' + c, a = this.pick(Q, s, o.eps, rnd), ret = 0, path = [[r, c]], n = 0;
      while (n++ < 400) {
        var e = this.stepEnv(r, c, a), s2 = e.r + ',' + e.c, a2 = this.pick(Q, s2, o.eps, rnd), q = this.qv(Q, s), q2 = this.qv(Q, s2);
        var target = e.rew + (e.done ? 0 : o.gamma * (o.alg === 'sarsa' ? q2[a2] : Math.max.apply(null, q2)));
        q[a] += o.alpha * (target - q[a]); ret += e.rew; path.push([e.r, e.c]);
        if (e.done) break; r = e.r; c = e.c; s = s2; a = a2;
      }
      return { ret: ret, path: path };
    },
    greedy: function (Q) { var r = this.start[0], c = this.start[1], path = [[r, c]], ret = 0, n = 0; while (n++ < 60) { var q = this.qv(Q, r + ',' + c), a = q.indexOf(Math.max.apply(null, q)), e = this.stepEnv(r, c, a); ret += e.rew; path.push([e.r, e.c]); if (e.done) break; r = e.r; c = e.c; } return { path: path, ret: ret, ok: n <= 60 }; }
  };
  reg('rl', 'l10c', 'Q-learning and SARSA at the cliff', 'The same agent, the same exploration, two update rules. They learn different routes.', function (root) {
    var o = { alg: 'q', alpha: 0.5, eps: 0.1, gamma: 1 }, Q = {}, eps = 0, recent = [], last = null, cv = mkCanvas(640, 320), out = h('p', { class: 'readout', 'aria-live': 'polite' });
    function draw() {
      var V = {}, pol = {}; Object.keys(Q).forEach(function (k) { V[k] = Math.max.apply(null, Q[k]); pol[k] = Q[k].indexOf(V[k]); });
      var gp = eps ? CL.greedy(Q) : null;
      drawGrid(cv, CL, V, eps ? pol : null, function (g, cw, ch) {
        g.fillStyle = css('--ink'); g.font = '600 14px ' + css('--ui'); g.fillText('start', cw / 2, 3 * ch + 14); g.fillStyle = '#fff'; g.fillText('goal', 7 * cw + cw / 2, 3 * ch + ch / 2);
        function line(path, col, w, dash) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); path.forEach(function (p, i) { var x = p[1] * cw + cw / 2, y = p[0] * ch + ch / 2; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
        if (last) line(last.path, css('--ink2'), 1.5, [4, 4]);
        if (gp) line(gp.path, css('--accent'), 4);
      });
      var avg = recent.length ? recent.reduce(function (a, x) { return a + x; }, 0) / recent.length : NaN;
      out.textContent = eps ? 'Episodes: ' + eps + '. Average return over the last ' + recent.length + ' (with exploration): ' + fx(avg, 1) + '. The greedy route (thick line) has return ' + (gp.ok ? gp.ret : 'no route yet') + '. The dashed line is the most recent episode.' : 'Nothing learned yet. Every step costs 1, and stepping off the cliff costs 100 and ends the episode.';
    }
    function run(n) { for (var i = 0; i < n; i++) { last = CL.episode(Q, o, Math.random); eps++; recent.push(last.ret); if (recent.length > 100) recent.shift(); } draw(); }
    function reset() { Q = {}; eps = 0; recent = []; last = null; draw(); }
    root.append(h('div', { class: 'ctl' }, select('rl-alg', 'Update rule', [['q', 'Q-learning (off-policy)'], ['sarsa', 'SARSA (on-policy)']], 'q', function (v) { o.alg = v; reset(); }).el,
      slider('rl-alpha', 'Learning rate α', 0.05, 1, 0.05, 0.5, function (v) { return fx(v, 2); }, function (v) { o.alpha = v; }).el, slider('rl-eps', 'Exploration ε', 0, 0.5, 0.01, 0.1, function (v) { return fx(v, 2); }, function (v) { o.eps = v; }).el),
      h('div', { class: 'ctl' }, btn('1 episode', function () { run(1); }), btn('100 episodes', function () { run(100); }, 'pri'), btn('2,000 episodes', function () { run(2000); }), btn('Forget everything', reset)), cv.c, out,
      h('p', { class: 'hint' }, 'Run a few thousand episodes with each rule. Q-learning learns the shortest route, right along the edge, and keeps falling off while it explores. SARSA learns a route further from the edge, because the values it learns include its own random steps. Set ε to 0 after learning and both walk their route safely.'));
    reset();
  });
})();
