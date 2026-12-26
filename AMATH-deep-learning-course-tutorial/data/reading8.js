/* Part VIII: how to read each figure (App.reading, same format as data/reading.js) and what each mission shows
   (App.insights, same format as data/insights.js). */
(() => {
  'use strict';
  const T = String.raw, A = window.App, ix = A.reading.ix, play = A.reading.play;

  /* ---------- Unit 27 ---------- */
  ix.tame = { axes: [['the input x', 'the value of each network, divided by its largest value'], ['the scale s of the inner weights', 'the number of intervals of [-1, 1] on which the network keeps one sign']],
    see: 'Left: one network with the activation you choose and the same network with sine units, after multiplying every inner weight and bias by s. Right: how many intervals of constant sign each network has, at 19 scales from 1 to 1000, with your scale marked.',
    means: T`The definable networks settle into a fixed number of pieces as $s$ grows: they become steeper, never more oscillatory, which is the uniform finiteness of o-minimal structures. For ReLU the count does not move at all, since $\mathrm{ReLU}(st)=s\,\mathrm{ReLU}(t)$. The sine network gains zeros in proportion to $s$; no bound holds uniformly in the weights, which is why a single sine unit can shatter any finite set.` };
  play.shatter = { axes: [['u = -log10 x, so that the point x_i sits at u = i', 'the value of a member of the class, and the labels']],
    see: 'The n points with the labels you chose, drawn above the axis when labeled + and below when labeled −, and, when the class can realize the labels, one member of the class that does, with its values at the points.',
    means: T`The sine unit realizes every labeling with one parameter, by writing the labels into the digits of $\theta$; it oscillates wildly to do so. Each semialgebraic class runs out: a neuron allows one sign change, two ReLU units two, a cubic three. Finitely many sign changes for every choice of weights is what tameness guarantees, and it caps the VC-dimension.` };

  /* ---------- Unit 28 ---------- */
  ix.gates = { axes: [['the first input x', 'the value of the gate and of its ReLU network'], ['the digits of accuracy, log10(1/ε)', 'the number of ReLU units']],
    see: 'Left: the gate you choose along a line of the input square, with the other input fixed, and the ReLU network that replaces it; for Boolean gates the true values at the bits are marked. Right: the number of units each kind of gate needs for a given accuracy, with your gate highlighted and marked.',
    means: T`Boolean gates, maxima and minima cost one or three units at any accuracy: their ReLU forms are exact. Squares and products are approximate, and each extra sawtooth layer divides their error by 4, so their cost grows with the number of digits, $O(\log(1/\varepsilon))$. This is the cost that the compilation theorem multiplies by the number of gates.` };
  ix.minplus = { axes: [['position in the plane', 'position in the plane'], ['the round t', 'the distance from the source after t rounds']],
    see: 'Left: a weighted graph with cheap edges around a ring and dearer chords. The source is marked; after t rounds of Bellman–Ford each reached vertex is labeled with its current distance, and the edges that attain the minima are drawn heavy. Right: each distance against the round, with the farthest vertex in color and your round marked.',
    means: T`Each round is one min-plus layer, $d_t(v)=\min\bigl(d_{t-1}(v),\min_u d_{t-1}(u)+w_{uv}\bigr)$, and distances only fall. Vertices far along the ring need as many rounds as edges on their shortest path, and after $k-1$ rounds every distance is final. Only sums and minima occur, so the whole computation is an exact ReLU network.` };
  ix.powerit = { axes: [['the number of steps T', 'the error of the Rayleigh quotient'], ['the digits of accuracy, log10(1/ε)', 'the number of parameters, up to constant factors']],
    see: 'Left: the error of power iteration on a random symmetric matrix with top eigenvalue 1 and your gap ratio, with the predicted geometric decay. Right: the size of the network that compiles the iteration, against the generic rate for Lipschitz functions of the matrix entries and its best deep version.',
    means: T`The error falls by a constant factor $|\lambda_2/\lambda_1|^2$ per step, a straight line on the left, so accuracy $\varepsilon$ takes a number of steps proportional to $\log(1/\varepsilon)$. Compiled, the network grows like a power of the number of digits, which on the right is a gently bending curve; the generic rates are straight lines whose slope grows with the number of entries, and they leave the plot almost at once.` };
  play.sortnet = { axes: [['the round of comparators', 'the wire, 1 at the top']],
    see: 'The wires, the comparators you have placed in the earliest rounds their wires allow, and a dashed preview of the next comparator. A random input is written on the left and its output on the right; the counts below check all inputs of zeros and ones.',
    means: T`A comparator network sorts everything exactly when it sorts every 0-1 input, so a finite check certifies it. Small networks are puzzles: 5 comparators sort 4 numbers in 3 rounds, and 9 is the least for 5. Every comparator is one ReLU unit plus carries, so a sorting network is an exact ReLU network whose depth is the number of rounds.` };

  /* ---------- Unit 29 ---------- */
  ix.knots = { axes: [['x', 'the value of x^α and of its interpolants'], ['the number of pieces n', 'the largest error']],
    see: 'Left: the power x^α and its linear interpolants on n equal pieces and on n graded pieces with knots (i/n)^p, the graded knots marked. Right: the largest error of both against n, exactly computed, with reference slopes -α and -2 and your n marked.',
    means: T`On equal pieces all the error sits in the first piece, where $x^\alpha$ is steep, and it falls only like $n^{-\alpha}$. Grading the knots toward 0 moves resolution to where it is needed: the error falls like $n^{-p\alpha}$ until it reaches $n^{-2}$, the rate of a function with two derivatives, once $p\ge2/\alpha$. Choosing the pieces after seeing the target is nonlinear approximation.` };
  ix.regrates = { axes: [['1/ε, the inverse accuracy', 'the number of parameters, with constants set to 1']],
    see: 'For your dimension d and smoothness s, the number of parameters needed for accuracy ε in five regimes: Lipschitz targets with shallow and very deep networks, Sobolev targets, the Barron class, and analytic targets.',
    means: T`A rate $\varepsilon^{-r}$ is a straight line of slope $r$ on these axes, and the slope $d$, $d/2$ or $d/s$ grows with the dimension. The Barron line does not move with $d$. The analytic curve is not a line: it grows like a power of $\log(1/\varepsilon)$, so for high accuracy it falls far below all the others. The constants, set to 1 here, decide which curve wins at moderate accuracy.` };
  play.roughpath = { axes: [['x', 'the target and its interpolant'], ['the number of pieces n', 'the largest error']],
    see: 'Left: the target you choose, the square root or a Brownian path, and its linear interpolant on n pieces placed by the rule you choose. Right: the largest error against n for equal, graded and adaptive pieces, with reference slopes -1/2 and -2 and your choice marked.',
    means: T`For the square root, graded or adaptive pieces turn the rate $n^{-1/2}$ into $n^{-2}$: its roughness sits at one point, and a short description says where. For the Brownian path every rule falls like about $n^{-1/2}$: the roughness is everywhere, and adaptive pieces gain only a small factor. The two targets have the same Hölder smoothness and very different complexity.` };

  Object.assign(A.insights, {
    'shatter:alt': T`Seven alternating labels need $\theta=\pi(1+10^2+10^4+10^6)$, about $3.2\times10^6$: the labels sit in the digits of $\theta$. One parameter, infinite VC-dimension.`,
    'shatter:relu': 'Two ReLU units give a piecewise linear function with at most two sign changes, so the alternating labeling of four points, with three, is out of reach.',
    'shatter:cubic': 'A cubic has at most three real roots, so at most three sign changes: the alternating labeling of five points needs four. Every semialgebraic class has some such limit, and so a finite VC-dimension.',
    'sortnet:four': 'Compare the pairs (1, 2) and (3, 4), then (1, 3) and (2, 4), then (2, 3): five comparators, and no network with four sorts every input.',
    'sortnet:shallow': 'The five-comparator network also has depth 3, which is optimal for 4 inputs: as a ReLU network it needs only three layers of comparators.',
    'sortnet:five': 'Nine comparators is the proven minimum for 5 inputs. Sorting n numbers needs about n log n comparators, and the 0-1 principle is how such networks are checked.',
    'roughpath:sqrt': T`Equal pieces would need about $1/(16\cdot0.001^2)=62{,}500$ pieces for this accuracy; graded or adaptive knots get there with 32. The roughness of $\sqrt x$ is all at 0.`,
    'roughpath:rate': T`The graded error falls like $n^{-p/2}$ until it reaches $n^{-2}$ at $p=4$: once the knots crowd near 0 fast enough, the square root is as easy as a smooth function.`,
    'roughpath:path': 'Adaptive pieces gain a factor of 1.5 to 2 on the Brownian path, a logarithm and not a power: the path is rough everywhere, and describing it to accuracy ε takes about ε⁻² numbers.',
  });
})();
