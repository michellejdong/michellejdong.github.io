/* Part VII: how to read each figure (App.reading, same format as data/reading.js) and what each mission shows
   (App.insights, same format as data/insights.js). */
(() => {
  'use strict';
  const T = String.raw, A = window.App, ix = A.reading.ix, play = A.reading.play;

  /* ---------- Unit 23 ---------- */
  ix.scalings = { axes: [['the width m', 'the mean distance a unit moves'], ['the width m', 'the training loss after T steps']],
    see: 'Left: for seven widths, how far the parameters of an average unit travel during training, in the NTK scaling and in the mean-field scaling, with a dashed line of slope -1/2 for reference. Right: the training loss each run reaches.',
    means: T`In the NTK scaling the points fall along the line of slope $-\frac12$: at width 1024 the units barely move, so the features are those of the initialization. In the mean-field scaling the distance stays of order 1 at every width. Both runs fit the data; they differ in how.` };
  ix.mup = { axes: [['the learning rate', 'the training loss after 10 steps'], ['the width m', 'the relative change of the first layer']],
    see: 'Left: for the parametrization you pick, the loss after ten steps at each learning rate, for widths 64, 256 and 1024; points at the top are runs that diverged. Right: at your learning rate, how much the first layer changes at six widths in each parametrization.',
    means: T`In the standard parametrization the curves slide left as the width grows: the best learning rate shrinks and the one tuned at width 64 diverges at 1024. In μP the curves lie on top of each other, so the best learning rate transfers. On the right, NTK features change less and less with width, μP features change by the same amount at every width.` };

  /* ---------- Unit 24 ---------- */
  ix.mp = { axes: [['an eigenvalue', 'the density of eigenvalues']],
    see: 'A histogram of the nonzero eigenvalues of one sample covariance of Gaussian data with identity covariance, the Marchenko–Pastur density for the same ratio d/n, its two edges, and the true eigenvalue 1.',
    means: T`Although every true eigenvalue is 1, the sample eigenvalues spread over the whole bulk, even for $d/n$ as small as 0.1. As $d/n$ approaches 1 the left edge reaches 0, and past 1 a fraction $1-n/d$ of the eigenvalues is exactly 0. A single sample already follows the limiting law closely: the spectrum concentrates even though the matrix does not.` };
  ix.ridgeless = { axes: [['the ratio d/n', 'the excess risk'], ['the ratio d/n', 'the bias and the variance']],
    see: 'Left: the limiting excess risk of ridge regression with your penalty (or without one), the risk with the best penalty at each ratio, averages over simulated data sets, and the risk of predicting 0. Right: the bias and variance parts of the first curve.',
    means: T`Without a penalty the variance blows up at $d/n=1$: double descent. Any fixed penalty tames the peak, and the best penalty $\gamma\sigma^2/r^2$ gives a risk that rises steadily with $d/n$, so more features never hurt it. The simulated points follow the limit already at $n=80$.` };
  ix.benign = { axes: [['the number D of weak directions', 'the excess risk']],
    see: 'The excess risk of the minimum-norm interpolant against the number of weak directions, from simulation, with the variance term, the bias from the implicit ridge, their sum, and the risk of least squares that knows the strong directions.',
    means: T`The interpolant fits every noisy label, yet with enough weak directions its risk approaches that of the oracle: the variance falls like $n/D$. If the weak directions carry too much variance in total, $D\varepsilon\gg n$, they act as a strong ridge penalty and shrink the signal away: overfitting is benign only between the two.` };

  /* ---------- Unit 25 ---------- */
  ix.precond = { axes: [['the first coordinate', 'the second coordinate'], ['the step', 'the loss']],
    see: 'Left: three level sets of the quadratic valley and the paths of gradient descent with its best fixed step, gradient descent preconditioned by the diagonal of the Hessian, and Adam with your step size. Right: the loss along each path.',
    means: T`When the stiff direction lies along an axis, the diagonal preconditioner makes the valley round and converges in a step or two, whatever the condition number. Rotate the valley and the advantage shrinks; at 45° the diagonal is a multiple of the identity and the preconditioned path is gradient descent's. Adam behaves like a sign method with momentum: fast at first, then limited by its step size.` };
  ix.adamfail = { axes: [['the round t', 'the iterate x'], ['the round t', 'the average regret']],
    see: 'The losses are Cx, -x, -x, repeating, on the interval [-1, 1], so the best fixed point is -1. Left: where Adam, AMSGrad and online gradient descent are after every third round. Right: their average regret.',
    means: T`With the memory $\beta_2=1/(1+C^2)$ of the theorem, Adam climbs to $+1$ and its average regret stays positive: the rare large gradient is normalized away by the time it matters. AMSGrad, which never lets its normalization shrink, and plain online gradient descent go to $-1$ with vanishing regret. Longer memories rescue Adam on this example.` };

  /* ---------- Unit 26 ---------- */
  ix.isoflop = { axes: [['the number of parameters N', 'the loss'], ['the compute C', 'the optimal number of parameters and of tokens']],
    see: 'Left: for seven compute budgets, the loss of a model with N parameters trained on the tokens the budget allows, from the parametric law, with the minimum of each curve marked. Right: the optimal parameters and tokens against compute.',
    means: T`Each budget has a best model size: smaller models waste compute on data they cannot use, larger ones are undertrained. The minima move right along straight lines on log-log axes, with slopes $\beta/(\alpha+\beta)$ and $\alpha/(\alpha+\beta)$; when the exponents are equal the two lines are parallel and the tokens per parameter stay fixed.` };
  ix.powerlaw = { axes: [['the number of parameters N', 'the loss']],
    see: 'A true scaling law with an irreducible loss, noisy measurements of eight small models, a straight line fitted to them on log-log axes, and a fit that includes the irreducible loss, both extended to a model a hundred times larger than the largest measured.',
    means: T`The true curve bends toward the floor $E$. A straight line through the small models is too steep, so far out it predicts a loss below the truth, sometimes below the floor. Fitting $E$ as well removes most of the error, at the price of needing measurements that span enough of the bend; with noise and a narrow range it can be off too.` };

  /* ---------- Play figures ---------- */
  play.particles = { axes: [['the position of a unit\u2019s kink, -b/w', 'the unit\u2019s output weight a'], ['the input x', 'the output of the network']],
    see: 'Left: every unit of the network drawn by where its kink sits and how large its output weight is, before training in gray and after training in color, for the scaling you choose to draw. Right: the data and the two trained networks.',
    means: T`In the NTK scaling at large width the colored points sit on top of the gray ones: training changes the function without changing the features. In the mean-field scaling the units travel, gathering their kinks where the target bends. At small width even the NTK scaling moves its units: laziness is a property of wide networks.` };
  play.spike = { axes: [['an eigenvalue', 'the density of eigenvalues'], ['the spike strength β', 'the share of the spike in the top eigenvector']],
    see: 'Left: the eigenvalues of one sample covariance with a spike, the Marchenko–Pastur density of the bulk, the edge of the bulk, the BBP prediction for the top eigenvalue, and the top eigenvalue itself. Right: the predicted share of the spike captured by the top eigenvector, and this sample\u2019s share.',
    means: T`Below $\beta=\sqrt{d/n}$ the top eigenvalue sits at the edge of the bulk and its eigenvector is unrelated to the spike. Above it the eigenvalue separates, to the right of $1+\beta$, and the share rises along the curve. Near the threshold a finite sample fluctuates around the prediction; far from it the prediction is close.` };
  play.nqm = { axes: [['the step', 'the expected loss'], ['the batch size', 'the fewest steps to reach 0.05']],
    see: 'Left: the exact expected loss of your run and of the same optimizer and batch at the constant step size that ends lowest, with the target 0.05. Right: for each batch size, the fewest steps any constant step size needs to reach the target, for SGD and for the preconditioned optimizer, and your run if it gets there.',
    means: T`A constant step drops fast and then stalls at a floor proportional to $\eta/B$; a decaying schedule keeps the fast start and gets below that floor. Larger batches cut the steps needed in proportion until the curvature, not the noise, sets the pace: the curve on the right flattens at the critical batch size. Preconditioning lowers that flat part, so it gains more from large batches.` };
  play.budget = { axes: [['the number of features N', 'the excess loss'], ['the compute N times n', 'the excess loss']],
    see: 'Left: the exact excess loss against the number of features, for your number of samples and for ten times fewer and more, with your model marked. Right: the best loss at each compute, minimized over the split between features and samples, with your choice marked.',
    means: T`Each curve on the left falls while features capture more of the signal, bottoms out, and rises steeply as $N$ approaches $n$ and the estimation error explodes. The best size moves right as samples grow, like $n^{1/(1+a)}$, and the frontier on the right is a straight line on log-log axes: a scaling law with an exponent set by the spectrum.` };

  Object.assign(A.insights, {
    'particles:lazy': 'At width 1024 in the NTK scaling the network fits the data with units that move a few hundredths: training finds the function by tiny coordinated moves of many units, which is a kernel method.',
    'particles:ratio': T`The ratio grows like $\sqrt m$: the NTK units move by $m^{-1/2}$ and the mean-field units by order 1. At width 512 the ratio passes 20.`,
    'particles:small': 'With eight units the NTK scaling is far from lazy: the units travel as much as in the mean-field scaling. The kernel description is a large-width approximation, not a property of the scaling alone.',
    'spike:see': T`A spike well above $\sqrt{d/n}$ pulls the top eigenvalue out of the bulk, to about $(1+\beta)(1+\gamma/\beta)$, more than its true value $1+\beta$: sample eigenvalues overstate signals.`,
    'spike:blind': T`At $d/n\ge1$ a spike of strength 1 is at or below the threshold $\sqrt{d/n}$: its eigenvalue stays in the bulk, so nothing in the spectrum shows it. At this finite size the top eigenvector still leans toward the spike a little, by less and less as $d$ grows.`,
    'spike:recover': T`With few dimensions per sample, $d/n\le0.3$, a spike of strength 2 is recovered to more than 80%: the formula $(1-\gamma/\beta^2)/(1+\gamma/\beta)$ in action.`,
    'nqm:floor': 'A constant step must trade speed against the floor it leaves; decaying the step uses a large step while the loss is high and a small one near the end, and beats every constant choice.',
    'nqm:batch': 'Large batches cut the gradient noise so a larger step can be used, until the curvature of the flattest directions sets the pace: plain SGD needs about 40 steps however large the batch.',
    'nqm:pre': T`Scaling each direction by $h_i^{-1/2}$ speeds up the flat directions, so the curvature limit drops: with large batches the preconditioned optimizer gets there in about 10 steps.`,
    'budget:wall': T`With $N$ close to $n$ the estimation error $\sigma^2N/(n-N-1)$ explodes: more features than the data can support make the loss worse, the classical side of the bias-variance curve.`,
    'budget:optimal': 'At fixed compute, too few features leave signal on the table and too many leave too few samples to estimate them; the best split balances the two error terms.',
    'budget:slow': T`For a flat spectrum, small $a$, the loss falls like $n^{-a/(1+a)}$: ten times more data buys little. Small exponents, as in language models, mean slow but steady returns.`,
  });
})();
