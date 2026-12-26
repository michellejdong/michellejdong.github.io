/* Part IX: how to read each figure (App.reading, same format as data/reading.js) and what each mission shows
   (App.insights, same format as data/insights.js). */
(() => {
  'use strict';
  const T = String.raw, A = window.App, ix = A.reading.ix, play = A.reading.play;

  /* ---------- Unit 30 ---------- */
  ix.receptive = { axes: [['the offset j of an input from the output', 'the weight of that input on the output'], ['the number of layers L', 'a number of inputs']],
    see: 'Left: the weights of all inputs in the receptive field after L layers of the filter you choose, with the normal curve of the central limit theorem and the window that holds 90% of the weight. Right: the receptive field and the width of that window for every depth up to 40, with your depth marked.',
    means: T`The receptive field grows in a straight line, $(k-1)L+1$, while the 90% window bends like $\sqrt L$ and follows the central limit prediction. Most inputs that can affect an output barely do; skewed filters move the window but do not widen it.` };
  ix.aliasing = { axes: [['the sample index j', 'the value of the signal'], ['the frequency f of the input cosine', 'how much of its amplitude the blur keeps']],
    see: 'Left: a cosine after the blur you choose, the samples a stride keeps, and the slowest cosine through those samples. Right: the gain of the blur at every input frequency, split at the Nyquist frequency of the subsampled signal, with your frequency marked.',
    means: T`Below the Nyquist frequency $n/(2s)$ the kept samples show the true frequency; above it they trace a slower cosine, the alias, and a strided network cannot tell the two apart. A blur whose gain is small beyond the Nyquist frequency leaves little to fold, which is the anti-aliasing of Zhang (2019).` };
  ix.deform = { axes: [['the frequency k, in cycles per signal', 'the Fourier modulus, scaled to a largest value of 1'], ['the dilation ε', 'the change in each representation, both scaled to norm 1']],
    see: 'Left: the Fourier modulus of a burst and of the same burst dilated by the factor 1 + ε. Right: how much the Fourier modulus and the first-order scattering coefficients change as ε grows, with your ε marked on both.',
    means: T`The peak moves by about $\epsilon\xi$, so for a fast oscillation a small dilation separates the two moduli completely, and the change jumps to $\sqrt2$. Wavelet averages over octave-wide bands move only a little, in proportion to $\epsilon$ at every frequency: the stability that the scattering theorem guarantees.` };

  /* ---------- Unit 31 ---------- */
  ix.memkernel = { axes: [['the lag k', 'the weight of the input k steps back'], ['the longest time constant of the recurrence', 'the relative error of the best fit']],
    see: 'Left: the target memory kernel and its best least-squares fit by m decaying exponentials with time constants from 1 to the largest one you set. Right: the error of that fit for longest time constants from 2 to 2000, for your m and for 12 exponentials.',
    means: T`A linear recurrence can only produce sums of exponentials, $\sum_ic_i\lambda_i^k$. The power-law memory is fit only when the longest time constant approaches the length of the window, which means eigenvalues $e^{-1/\tau}$ very close to 1. A delayed bump cannot be fit by decaying exponentials at all; it needs oscillating modes, complex eigenvalues.` };
  ix.hippo = { axes: [['the time s', 'the value of the signal'], ['the state size N', 'the relative error of the rebuilt past']],
    see: 'Left: the signal, read from left to right, and the past rebuilt at the time of reading from the N numbers of the HiPPO-LegS state. Right: the error of the rebuilt past for every state size from 1 to 64, with your N marked.',
    means: T`A fixed linear recurrence keeps the Legendre coefficients of the whole history, so the rebuilt past is the best polynomial of degree below $N$ on $[0,t]$. Smooth signals are rebuilt to high accuracy with a few dozen numbers; jumps are not, and the error falls slowly. Reading earlier needs fewer numbers, because less has happened.` };

  /* ---------- Unit 32 ---------- */
  ix.attnkernel = { axes: [['the angle θ of the query', 'the value'], ['the inverse temperature β', 'the root-mean-square error of the attention output']],
    see: 'Left: a smooth function on the circle, noisy values at the keys, and the attention output for every query angle at your inverse temperature. Right: the error of the attention output for inverse temperatures from 0.3 to 300, with yours marked.',
    means: T`Attention is a kernel smoother with bandwidth about $1/\sqrt\beta$. Small $\beta$ averages over the whole circle and flattens the function (bias); large $\beta$ copies the nearest noisy value (variance). The error curve is U-shaped, as for any bandwidth choice, and its best point moves to larger $\beta$ when there are more keys or less noise.` };
  ix.rankcollapse = { axes: [['the layer ℓ', 'the spread of the tokens relative to the input'], ['the first principal direction of the input tokens', 'the second principal direction']],
    see: 'Left: the largest distance between two tokens after each of 30 random attention layers, with and without skip connections, and the bound of the proposition for attention alone. Right: the tokens, centered, at the depth you choose, for both kinds of layer.',
    means: T`Attention alone averages the tokens together: the spread falls below the bound $\prod(1-n\delta_m)$ and then faster than any exponential, until only rounding error is left and all tokens are one vector. With skip connections the identity keeps the differences, and the tokens stay spread out at every depth.` };

  /* ---------- Unit 33 ---------- */
  ix.aggregate = { axes: [['position in the plane', 'position in the plane'], ['the component of the aggregate along kind a', 'the component along kind b']],
    see: 'Left: two nodes with the neighbors you choose, of two kinds. Right: what each aggregation makes of each neighborhood, the sum, the mean and the maximum of the one-hot features, with large points for the first node and small ones for the second.',
    means: 'When a large and a small point of the same color coincide, that aggregation gives both nodes the same vector, and no later layer can separate them. The sum separates any two different neighborhoods; the mean only sees proportions, so it identifies neighborhoods that differ by a factor; the maximum only sees which kinds occur.' };
  ix.squash = { axes: [['position in the plane', 'position in the plane'], ['the number of rounds r', 'the bound on the influence of u on v']],
    see: 'Left: the graph, with every node colored by the weight of the source u on it after r rounds of propagation, and an added shortcut edge when it is ticked. Right: the weight of u on the far node v against r, for the graph as it is and with the shortcut.',
    means: T`The weight $(\hat A^r)_{vu}$ bounds how much node $u$ can affect node $v$ after $r$ rounds, whatever the weights of the network. It is zero below the distance and tiny across bottlenecks: in a tree the far leaf gets almost nothing even after many rounds. One added edge across the middle raises it by orders of magnitude, which is what rewiring does.` };

  /* ---------- Unit 34 ---------- */
  ix.branchtrunk = { axes: [['the output location y', 'the value of the function'], ['the number of trunk functions p', 'the relative mean squared error that no branch net can remove']],
    see: 'Left: a random input, its output under the operator you choose, and the best that any DeepONet with p trunk functions can do: the projection on the top p principal components of the outputs. Right: the error that remains against p, for the three operators.',
    means: T`The reconstruction bound makes the eigenvalues of the output covariance decide how many trunk functions are needed. The antiderivative damps frequency $k$ by $1/k$ and the heat flow by $e^{-4\pi^2\nu k^2T}$, so their outputs compress quickly; the identity keeps the inputs as rough as they are, and needs many more trunk functions, more as the length scale shrinks.` };
  ix.resolution = { axes: [['x', 'the value of the output'], ['x', 'the value of the output']],
    see: 'Left: a spectral layer that keeps the modes up to your cutoff and multiplies them by the heat-flow factors, applied to the same input sampled on 16, 64 and 256 points. Right: a local filter, several passes of [1, 2, 1]/4 tuned to match the heat flow on 64 points, applied on the same three grids. The exact solution is drawn under both.',
    means: 'The spectral layer is indexed by frequencies, so it computes the same function on every grid: the three outputs fall on one curve, the one the truncated multiplier defines. The local filter is indexed by grid points, so its physical width changes with the grid: it smooths far too much on the coarse grid and far too little on the fine one.' };

  /* ---------- Play ---------- */
  play.filterlab = { axes: [['the frequency ξ divided by π', 'the gain of the stacked filter'], ['the sample j', 'the value of the signal']],
    see: 'Left: the frequency response of your filter applied L times, with the gain at a quarter of the sampling rate marked. Right: the test signal you choose and the output of the stacked filter.',
    means: T`The output at each frequency is the input multiplied by the response, so the left picture predicts the right one: a response near 0 at high frequencies removes noise, a response 0 at $\xi=0$ removes constants. Stacking raises the response to the power $L$, which sharpens a low-pass filter, and the impulse shows the stacked filter itself spreading like $\sqrt L$.` };
  play.recall = { axes: [['the step t', 'the value'], ['the step t', 'the weight of token t in the final state']],
    see: 'Left: the sequence with its marked tokens, the target, which holds the value of the latest marked token, and the outputs of the two state space models. Right: how much each token contributes to the final state of each model.',
    means: T`The fixed model has one exponential kernel for every input, so it must trade forgetting the marked value against absorbing the unmarked ones, and no step does both. The selective model gives marked tokens a large step, which resets the state to them, and the others a tiny one, which leaves the state alone: its weights are concentrated on the latest marked token.` };
  play.incontext = { axes: [['the number n of examples in the prompt', 'the test error'], ['the number k of layers', 'the test error']],
    see: 'Left: the error of least squares, of one layer and of your number of layers, for prompts of 1 to 60 examples, with your n marked. Right: the error after each number of layers, from 1 to 20, at your n and step, with least squares as a line.',
    means: T`Each layer is one gradient step, so the right panel is a gradient descent run: with a small step it approaches least squares, and with too large a step it diverges. Least squares has a peak where the number of examples equals the dimension, the double descent of Units 14 and 24, while a few layers, stopping early, act like ridge regression and avoid it.` };
  play.smooth = { axes: [['the number of propagation steps K', 'the accuracy on the unlabeled nodes'], ['the first feature, which carries the community', 'the second feature, pure noise']],
    see: 'Left: the accuracy of a linear classifier trained on 8 labeled nodes after K propagation steps, from 0 to 64, without teleport and with your teleport. Right: the node features after your number of steps, colored by community.',
    means: T`A few steps of the low-pass filter $\hat A$ average away the noise within each community and the classes separate; many steps also average the two communities together, at the rate $\lambda^K$, and every node ends with features set by its degree. The teleport keeps a share $\alpha$ of each node's own features, so the accuracy stays well above chance however long the propagation runs.` };
  play.opfit = { axes: [['x', 'the value'], ['the mode k', 'the multiplier']],
    see: 'Left: a new test input, the true solution of the heat equation and the prediction of the learned model, on the test grid. Right: the learned multipliers or the response of the learned filter, against the true multipliers, with the highest mode the training grid can carry marked.',
    means: T`The Fourier layer learns one number per mode, the multiplier $e^{-4\pi^2k^2T}$, and those numbers mean the same on any grid, so the model transfers to finer grids. The local filter learns weights in grid units; on another grid they describe a different operator. Coarse training grids also alias the input's high modes onto low ones, which biases what is learned.` };

  Object.assign(A.insights, {
    'filterlab:lowpass': T`A response of 1 at 0 and 0 at $\pi$ needs $\sum_jw_j=1$ and $\sum_j(-1)^jw_j=0$, for example $(\frac14,\frac12,\frac14)$: the binomial filter that Zhang blurs with before a stride.`,
    'filterlab:edge': T`$\hat w(0)=\sum_jw_j=0$ makes the filter blind to constants, so on the step it fires only at the edges, and $|\hat w(\pi)|\ge1$ keeps the fast noise. Edge detectors are high-pass filters.`,
    'filterlab:stack': T`Stacking a low-pass filter raises its response to the power $L$: the response at $\pi/2$ falls geometrically while $\hat w(0)^L$ stays 1. Depth sharpens filters, and the impulse output shows the receptive field growing.`,
    'recall:tune': T`Even the best fixed step leaves a large error: a short memory forgets the marked value, a long one blurs it with the unmarked tokens. One exponential kernel for every input cannot do both, which is the limit of time-invariant models.`,
    'recall:hold': T`With selectivity the step on marked tokens is so large that the state is reset to them, and on the others so small that the state is kept: a gate, obtained from the discretization step, as in Mamba.`,
    'recall:long': T`Holding a value for over a hundred steps needs a leak of about $\Delta e^{-g}$ per step close to 0, which only a large selectivity gives; a fixed model with so small a step would never pick the marked value up in the first place.`,
    'incontext:tune': T`The best one-layer step is $\eta^*=\mathbb E[b^\top w]/\mathbb E\|b\|^2$ with $b=\frac1n\sum_iy_ix_i$: a single gradient step, and therefore a single attention layer, has to guess the curvature of the loss.`,
    'incontext:beat': T`Near $n=d$ least squares fits the noise and its error peaks, while stopping gradient descent after a few steps regularizes like ridge regression: the depth of the network acts as a stopping time.`,
    'incontext:diverge': T`Gradient descent diverges once $\eta$ exceeds $2/\lambda_{\max}(\hat\Sigma)$, and each layer multiplies the error by $|1-\eta\lambda|$ along the top direction. A stack of in-context gradient layers inherits the step-size limits of Unit 7.`,
    'smooth:best': 'A few steps of propagation average each node with its neighbors, mostly in its own community, which removes most of the feature noise while keeping the communities apart.',
    'smooth:collapse': T`After many steps the features of every node converge to a multiple of $\sqrt{\tilde d_v}$: the community signal has decayed like $\lambda^K$, and the classifier is left with degrees, which carry no information about the classes.`,
    'smooth:teleport': T`With teleport the propagation converges to $\alpha(I-(1-\alpha)\hat A)^{-1}X$, a fixed mix of all neighborhood sizes that keeps each node's own features, so no number of steps washes the signal out.`,
    'opfit:few': T`On a fine enough grid each mode can be estimated from very few pairs, because the operator is diagonal in the Fourier basis: one input with energy in mode $k$ already determines $R(k)$. On a coarse grid the high modes of the input alias onto the low ones and bias the estimates.`,
    'opfit:zeroshot': T`The multipliers learned on 32 points are reused unchanged on 256 points, and the error is even lower there, because the fine test grid no longer aliases the input's high modes. The local filter, trained on the same data, fails on the fine grid.`,
    'opfit:rough': T`With little smoothing the solution keeps many modes, so the model needs a fine training grid and many learned modes; the multipliers then follow $e^{-4\pi^2k^2T}$ far out, and errors come from noise in the highest modes.`,
  });
})();
