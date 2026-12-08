/* Typeset mathematics that the notes' short texts (summaries, key points, quiz items, definitions) wrote in plain characters.
   One pass, longest match first; text already inside \( \) or \[ \] is left alone. */
(function () {
  'use strict';
  var C = window.C, R = String.raw;
  var P = [
    // lecture 1b, 2
    ['5×10²⁰', R`\(5\times10^{20}\)`], ['10¹⁰⁰', R`\(10^{100}\)`], ['10³⁶⁰', R`\(10^{360}\)`], ['2³⁰', R`\(2^{30}\)`],
    // 3 search
    ['f(p) = cost(p) + h(p)', R`\(f(p) = \mathrm{cost}(p) + h(p)\)`], ['h(n) ≤ cost(n, n′) + h(n′)', R`\(h(n) \le \mathrm{cost}(n, n') + h(n')\)`], ['h(n) ≥ cost(n, n′)', R`\(h(n) \ge \mathrm{cost}(n, n')\)`],
    ['cost(p) + h(p)', R`\(\mathrm{cost}(p) + h(p)\)`], ['cost(p)', R`\(\mathrm{cost}(p)\)`], ['h(p)', R`\(h(p)\)`], ['h(n)', R`\(h(n)\)`], ['the smallest h.', R`the smallest \(h\).`],
    ['h(S)', R`\(h(S)\)`], ['h(A)', R`\(h(A)\)`], ['h(B)', R`\(h(B)\)`], ['h(C)', R`\(h(C)\)`], ['h(G)', R`\(h(G)\)`],
    // 4 constraints
    ['e^(−Δ/T)', R`\(e^{-\Delta/T}\)`], ['e^(−2/T)', R`\(e^{-2/T}\)`], ['e^(−2T)', R`\(e^{-2T}\)`], ['e^(−T/2)', R`\(e^{-T/2}\)`], ['lowers T over', R`lowers \(T\) over`],
    // 5 logic
    ['KB ⊨ g', R`\(KB \models g\)`], ['KB ⊢ g', R`\(KB \vdash g\)`], ['symbol ⊢', R`symbol \(\vdash\)`], ['A → B and B', R`\(A \rightarrow B\) and \(B\)`], ['A → B', R`\(A \rightarrow B\)`], ['Concluding A from', R`Concluding \(A\) from`],
    ['h ← b₁ ∧ … ∧ bₘ', R`\(h \leftarrow b_1 \wedge \dots \wedge b_m\)`], ['¬g to KB', R`\(\neg g\) to \(KB\)`], ['¬KB to g', R`\(\neg KB\) to \(g\)`], ['g to KB', R`\(g\) to \(KB\)`],
    ['{¬P, Q}', R`\(\{\neg P, Q\}\)`], ['{P, R}', R`\(\{P, R\}\)`], ['{¬P, P}', R`\(\{\neg P, P\}\)`], ['{Q, R}', R`\(\{Q, R\}\)`], ['{Q, ¬R}', R`\(\{Q, \neg R\}\)`], ['{¬Q, R}', R`\(\{\neg Q, R\}\)`], ['{}', R`\(\{\}\)`],
    // 6 planning
    ['[off, cs, ¬RHC]', R`\([\mathit{off}, \mathit{cs}, \neg\mathit{RHC}]\)`], ['[cs, ¬RHC]', R`\([\mathit{cs}, \neg\mathit{RHC}]\)`], ['[off, RHC]', R`\([\mathit{off}, \mathit{RHC}]\)`], ['[cs, RHC]', R`\([\mathit{cs}, \mathit{RHC}]\)`], ['[RHC]', R`\([\mathit{RHC}]\)`], ['[off]', R`\([\mathit{off}]\)`],
    // 7a learning
    ['H = −Σ p log₂ p', R`\(H = -\sum p \log_2 p\)`], ['−½ log₂ ½ − ½ log₂ ½ = 1', R`\(-\tfrac12\log_2\tfrac12 - \tfrac12\log_2\tfrac12 = 1\)`],
    // 8a probability
    ['P(a, b) = P(a | b) P(b)', R`\(P(a, b) = P(a \mid b)\,P(b)\)`], ['P(Y) = Σₓ P(X = x, Y)', R`\(P(Y) = \sum_x P(X = x, Y)\)`], ['2ⁿ − 1', R`\(2^n - 1\)`], ['n binary variables', R`\(n\) binary variables`],
    ['P(disease | positive)', R`\(P(\text{disease} \mid \text{positive})\)`], ['0.9 × 0.01 / (0.9 × 0.01 + 0.05 × 0.99) = 0.009 / 0.0585 ≈ 0.15', R`\(\dfrac{0.9 \times 0.01}{0.9 \times 0.01 + 0.05 \times 0.99} = \dfrac{0.009}{0.0585} \approx 0.15\)`],
    ['X → Z ← Y', R`\(X \rightarrow Z \leftarrow Y\)`], ['X → Z → Y', R`\(X \rightarrow Z \rightarrow Y\)`], ['X ← Z → Y', R`\(X \leftarrow Z \rightarrow Y\)`],
    // 8b time and sampling
    ['P(Sₜ₊₁ | Sₜ)', R`\(P(S_{t+1} \mid S_t)\)`], ['P(Oₜ | Sₜ)', R`\(P(O_t \mid S_t)\)`], ['P(Sₜ | o₁..oₜ)', R`\(P(S_t \mid o_1, \dots, o_t)\)`],
    ['0.8 / (4 × 0.8 + 12 × 0.1) = 0.8 / 4.4', R`\(\dfrac{0.8}{4 \times 0.8 + 12 \times 0.1} = \dfrac{0.8}{4.4}\)`], ['P(evidence)', R`\(P(\text{evidence})\)`], ['1/ε²', R`\(1/\epsilon^2\)`], ['n is proportional', R`\(n\) is proportional`],
    // 9a Bayesian learning
    ['P(h | d) ∝ P(d | h) P(h)', R`\(P(h \mid d) \propto P(d \mid h)\,P(h)\)`], ['P(X | d) = Σₕ P(X | h) P(h | d)', R`\(P(X \mid d) = \sum_h P(X \mid h)\,P(h \mid d)\)`],
    ['argmax P(h) P(d | h)', R`\(\arg\max_h P(h)\,P(d \mid h)\)`], ['argmax P(d | h)', R`\(\arg\max_h P(d \mid h)\)`], ['Beta(a + n, b + k)', R`\(\mathrm{Beta}(a + n, b + k)\)`], ['Beta(a, b)', R`\(\mathrm{Beta}(a, b)\)`],
    ['Beta(2, 2)', R`\(\mathrm{Beta}(2, 2)\)`], ['Beta(5, 3)', R`\(\mathrm{Beta}(5, 3)\)`], ['Beta(1, 1)', R`\(\mathrm{Beta}(1, 1)\)`], ['after n successes and k failures', R`after \(n\) successes and \(k\) failures`], ['h₅', R`\(h_5\)`], ['0.1 × 1', R`\(0.1 \times 1\)`],
    ['P(h₁)', R`\(P(h_1)\)`], ['P(h₂)', R`\(P(h_2)\)`], ['P(h₃)', R`\(P(h_3)\)`], ['P(h₄)', R`\(P(h_4)\)`], ['P(h₅)', R`\(P(h_5)\)`],
    // 9b linear models and networks
    ['Σ wᵢXᵢ', R`\(\sum_i w_i X_i\)`], ['X₀ = 1', R`\(X_0 = 1\)`], ['1/(1+e⁻ˣ)', R`\(1/(1+e^{-x})\)`], ['f(1−f)', R`\(f(1-f)\)`], ['K(x, w) = φ(x)·φ(w)', R`\(K(x, w) = \phi(x)\cdot\phi(w)\)`],
    ['o = f(Σ w v)', R`\(o = f\big(\sum w\,v\big)\)`], ['nonlinearity f,', R`nonlinearity \(f\),`], ['wᵢ := wᵢ + η·δ·Xᵢ(e)', R`\(w_i := w_i + \eta\,\delta\,X_i(e)\)`], ['f′(0)', R`\(f'(0)\)`],
    ['f(x) = 1/(1 + e⁻ˣ)', R`\(f(x) = 1/(1 + e^{-x})\)`], ['f(0) = 0.5', R`\(f(0) = 0.5\)`], ['f′ = f(1 − f) = 0.25', R`\(f' = f(1 - f) = 0.25\)`],
    ['φ(x₁, x₂) = (x₁², √2 x₁x₂, x₂²)', R`\(\phi(x_1, x_2) = (x_1^2,\ \sqrt2\,x_1x_2,\ x_2^2)\)`], ['φ(x)·φ(w)', R`\(\phi(x)\cdot\phi(w)\)`], ['(x·w)²', R`\((x\cdot w)^2\)`], ['|x|² + |w|²', R`\(|x|^2 + |w|^2\)`], ['2(x·w)', R`\(2(x\cdot w)\)`], ['x·w', R`\(x\cdot w\)`],
    // 9c
    ['P(hidden | observed, current parameters)', R`\(P(\text{hidden} \mid \text{observed}, \text{current parameters})\)`],
    // 10a
    ['0.8 × 100 + 0.2 × 3', R`\(0.8 \times 100 + 0.2 \times 3\)`], ['2³', R`\(2^3\)`],
    // 10b
    ['Q*(s, a) = Σ P(s′ | s, a)[R + γV*(s′)]', R`\(Q^*(s, a) = \sum_{s'} P(s' \mid s, a)\,[R + \gamma V^*(s')]\)`], ['V*(s) = maxₐ Q*(s, a)', R`\(V^*(s) = \max_a Q^*(s, a)\)`], ['π*(s) = argmaxₐ Q*(s, a)', R`\(\pi^*(s) = \arg\max_a Q^*(s, a)\)`],
    ['V*(s) = Σₐ Q*(s, a)', R`\(V^*(s) = \sum_a Q^*(s, a)\)`], ['V*(s) = minₐ Q*(s, a)', R`\(V^*(s) = \min_a Q^*(s, a)\)`], ['V*(s) = Q*(s, a) for every a', R`\(V^*(s) = Q^*(s, a)\) for every \(a\)`],
    ['P(s′ | s, a)', R`\(P(s' \mid s, a)\)`], ['R(s, a, s′)', R`\(R(s, a, s')\)`], ['states S, actions A,', R`states \(S\), actions \(A\),`], ['r₁ + γr₂ + γ²r₃ + …', R`\(r_1 + \gamma r_2 + \gamma^2 r_3 + \cdots\)`], ['0 ≤ γ < 1', R`\(0 \le \gamma < 1\)`],
    ['Vπ(s) = Qπ(s, π(s))', R`\(V^\pi(s) = Q^\pi(s, \pi(s))\)`], ['Qπ(s, a)', R`\(Q^\pi(s, a)\)`], ['Vπ(s)', R`\(V^\pi(s)\)`], ['doing a in s', R`doing \(a\) in \(s\)`], ['γ = 0.9', R`\(\gamma = 0.9\)`],
    ['Q(a) = 0.9 × 2 = 1.8', R`\(Q(a) = 0.9 \times 2 = 1.8\)`], ['Q(b) = 0.9 × (0.5 × 4 + 0.5 × −2) = 0.9', R`\(Q(b) = 0.9 \times (0.5 \times 4 + 0.5 \times (-2)) = 0.9\)`], ['V*(s)', R`\(V^*(s)\)`], ['Q*(s, a)', R`\(Q^*(s, a)\)`], ['V*', R`\(V^*\)`], ['Q*', R`\(Q^*\)`],
    // 10c
    ['estimate := estimate + α(new sample − estimate)', R`\(\text{estimate} := \text{estimate} + \alpha\,(\text{new sample} - \text{estimate})\)`],
    ['Q[s, a] := Q[s, a] + α(r + γ maxₐ′ Q[s′, a′] − Q[s, a])', R`\(Q[s, a] := Q[s, a] + \alpha\,\big(r + \gamma \max_{a'} Q[s', a'] - Q[s, a]\big)\)`], ['… + α(r + γQ[s′, a′] − Q[s, a])', R`\(\dots + \alpha\,\big(r + \gamma\,Q[s', a'] - Q[s, a]\big)\)`],
    ['α = 0.5', R`\(\alpha = 0.5\)`], ['Q[s, a] = 2', R`\(Q[s, a] = 2\)`], ['does a in s,', R`does \(a\) in \(s\),`], ['r = 1', R`\(r = 1\)`], ['reaches s′', R`reaches \(s'\)`], ['Q[s′, a′]', R`\(Q[s', a']\)`], ['Q[s, a]', R`\(Q[s, a]\)`],
    ['2 + 0.5 × (1 + 0.9 × 4 − 2) = 2 + 0.5 × 2.6 = 3.3', R`\(2 + 0.5 \times (1 + 0.9 \times 4 - 2) = 2 + 0.5 \times 2.6 = 3.3\)`], ['or R.', R`or \(R\).`],
    ['P(X | parents(X))', R`\(P(X \mid \mathrm{parents}(X))\)`],
    // small expressions that were still plain
    ['Precision = 20/100. Recall = 20/(20 + 5).', R`Precision \(= 20/100\). Recall \(= 20/(20 + 5)\).`], ['1 + 2 + 2 + 2 + 2', R`\(1 + 2 + 2 + 2 + 2\)`], ['(0 + 1) / (4 + 2)', R`\((0 + 1)/(4 + 2)\)`], ['1/(1 − 0.9) = 10', R`\(1/(1 - 0.9) = 10\)`],
    ['Q = 1.8', R`\(Q = 1.8\)`], ['Q = 0.9', R`\(Q = 0.9\)`], ['k = 2', R`\(k = 2\)`], ['k + 1', R`\(k + 1\)`], ['k − 1', R`\(k - 1\)`], ['k−1', R`\(k-1\)`], ['X < Y', R`\(X < Y\)`], ['X = 3', R`\(X = 3\)`], ['Y = 1', R`\(Y = 1\)`], ['⟨X, c⟩', R`\(\langle X, c\rangle\)`],
    ['X {1, 2}, Y {2, 3}', R`\(X\colon \{1, 2\},\ Y\colon \{2, 3\}\)`], ['X {1}, Y {3}', R`\(X\colon \{1\},\ Y\colon \{3\}\)`], ['X {1, 2, 3}, Y {1, 2, 3}', R`\(X\colon \{1, 2, 3\},\ Y\colon \{1, 2, 3\}\)`], ['X {1, 2}, Y {1, 2, 3}', R`\(X\colon \{1, 2\},\ Y\colon \{1, 2, 3\}\)`], ['domain {1, 2, 3}', R`domain \(\{1, 2, 3\}\)`],
    ['Action a leads', R`Action \(a\) leads`], ['Action b leads', R`Action \(b\) leads`], ['State s has', R`State \(s\) has`], ['a, with', R`\(a\), with`], ['b, with', R`\(b\), with`],
    // single Greek letters that are still bare
    ['γ', R`\(\gamma\)`], ['α', R`\(\alpha\)`], ['ε', R`\(\varepsilon\)`], ['η', R`\(\eta\)`], ['τ', R`\(\tau\)`], ['θ', R`\(\theta\)`], ['δ', R`\(\delta\)`], ['π', R`\(\pi\)`]
  ];
  var map = {}, keys = [];
  P.forEach(function (p) { map[p[0]] = p[1]; keys.push(p[0]); });
  keys.sort(function (a, b) { return b.length - a.length; });
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var re = new RegExp('\\\\\\([\\s\\S]*?\\\\\\)|\\\\\\[[\\s\\S]*?\\\\\\]|' + keys.map(esc).join('|'), 'g');
  function mathify(s) { return String(s).replace(re, function (m) { return m.charAt(0) === '\\' ? m : map[m]; }); }
  C.mathify = mathify;
  C.texPairs = P;

  // single-letter variable names in running text, lecture by lecture (never "a", "A" or "I", which are words)
  var VARS = { l3: 'hf', l4: 'XYTck', l5: 'gP', l6: 'k', l7a: 'PN', l8a: 'XYH', l9c: 'k', l10a: 'p', l10b: 'QV', l10c: 'QV' };
  function vars(id, str) {
    var set = VARS[id], re = set ? new RegExp('(^|[\\s(])([' + set + '])(?=[\\s,.)?:;]|$)', 'g') : null;
    return String(str).split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|<[^>]+>)/).map(function (part, i) {
      if (i % 2) return part; // mathematics already typeset, or a tag
      return (re ? part.replace(re, function (all, pre, v, at, whole) { return pre === '(' && whole.charAt(at + all.length) === ')' ? all : pre + '\\(' + v + '\\)'; }) : part).replace(/(^|\s)(\d{1,3})\/(\d{1,3})(?=[\s,.;)]|$)/g, '$1\\(\\tfrac{$2}{$3}\\)');
    }).join('');
  }
  function fix(id) { return function (x) { return vars(id, mathify(x)); }; }
  C.mathifyFor = function (id, x) { return vars(id, mathify(x)); };
  // short texts: fix them once, here
  Object.keys(C.notes).forEach(function (id) {
    var n = C.notes[id], f = fix(id);
    n.sum = f(n.sum); n.goals = n.goals.map(f); n.keys = n.keys.map(f);
    n.quiz.forEach(function (q) { q.q = f(q.q); q.w = f(q.w); q.o = q.o.map(f); });
  });
  // two definitions read better rewritten than converted
  if (C.cx) {
    if (C.cx.l10c_t5) C.cx.l10c_t5.d = R`Off-policy temporal-difference learning of \(Q^*\): the target is \(r + \gamma \max_{a'} Q[s', a']\).`;
    if (C.cx.l5_t17) C.cx.l5_t17.d = R`Proving \(g\) by adding \(\neg g\) to the knowledge base and deriving the empty clause.`;
    if (C.cx.l10c_t6) C.cx.l10c_t6.d = R`On-policy temporal-difference learning: the target is \(r + \gamma\,Q[s', a']\) for the next action \(a'\) actually chosen.`;
  }
  // the definition shown for a term: the rewritten one if there is one, otherwise the original with its math typeset
  C.defOf = function (key) { var p = key.split('_t'), t = C.notes[p[0]].terms[+p[1]], x = C.cx && C.cx[key]; return x && x.d ? x.d : vars(p[0], mathify(t[1])); };
  // text nodes of a notes body: convert the few plain fragments that remain (tables, lists)
  var BODY = ['minimum cost(p) + h(p)', 'cost(p) + h(p)', 'cost(p)', 'h(p)', 'h(S)', 'h(A)', 'h(B)', 'h(C)', 'h(G)', 'Beta(1, 1)', 'P(h₁)', 'P(h₂)', 'P(h₃)', 'P(h₄)', 'P(h₅)'];
  var bmap = { 'minimum cost(p) + h(p)': R`minimum \(\mathrm{cost}(p) + h(p)\)` }; BODY.forEach(function (k) { if (!bmap[k]) bmap[k] = map[k]; });
  var bre = new RegExp('\\\\\\([\\s\\S]*?\\\\\\)|\\\\\\[[\\s\\S]*?\\\\\\]|' + BODY.slice().sort(function (a, b) { return b.length - a.length; }).map(esc).join('|'), 'g');
  C.mathifyBody = function (root) {
    if (!root.ownerDocument) return;
    var w = root.ownerDocument.createTreeWalker(root, 4, null), n, list = [];
    while ((n = w.nextNode())) { var p = n.parentNode, skip = false; while (p && p !== root) { var t = p.nodeName; if (t === 'PRE' || t === 'CODE' || t === 'svg' || t === 'SVG' || t === 'SCRIPT') { skip = true; break; } p = p.parentNode; } if (!skip && /[a-zA-Z]\(|Beta|P\(h/.test(n.nodeValue)) list.push(n); }
    list.forEach(function (n) { var v = n.nodeValue.replace(bre, function (m) { return m.charAt(0) === '\\' ? m : bmap[m]; }); if (v !== n.nodeValue) n.nodeValue = v; });
  };
})();
