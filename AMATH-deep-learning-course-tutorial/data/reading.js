/* How to read each figure. App.reading.ix is keyed by the name of an illustration in the notes (":::fig name"),
   App.reading.play by the id of a figure under Play. Each entry is { axes, see, means }:
   axes has one item per plot, in the order the plots appear: [horizontal axis, vertical axis] for a chart, or one
   sentence for a picture that is not a chart (a map, a diagram, a colored square). js/howto.js adds "logarithmic
   scale" where a chart uses one, so the text here does not say it. see says what the curves, points and colors
   stand for; means says what the picture shows and what to try. */
(() => {
  'use strict';
  const T = String.raw, ix = {}, play = {};
  window.App.reading = { ix, play };

  /* ---------- Unit 1 ---------- */
  ix.risk = { axes: [[T`the input $x$`, T`the output: an observed $y$, or a prediction $f(x)$`]],
    see: T`Each dot is one example $(x_i,y_i)$: the regression function plus noise of size $\sigma$. The curve is the regression function $f^\star$, the best possible predictor. The straight line is your predictor $f(x)=a+bx$.`,
    means: T`The squared vertical gap between your line and the curve, averaged over $x$, is the excess risk $\mathbb E(f-f^\star)^2$. The scatter of the dots around the curve is the noise $\sigma^2$, which no predictor removes. Press *Best line*: a gap remains, the approximation error of the class of lines.` };
  ix.erm = { axes: [[T`the threshold $t$ of the classifier $x\mapsto\mathbf 1[x\ge t]$`, 'error: the probability of a mistake (risk), or the fraction of mistakes on the sample (empirical risk)']],
    see: T`The V-shaped line is the risk $R(t)$, lowest at the true threshold $t^\star$, where it equals the noise level $\eta$ (the Bayes risk, dashed). The step curve is the empirical risk on one sample: it jumps at each data point. The marks are the threshold ERM picks, the lowest point of the step curve, and its true risk.`,
    means: T`ERM picks the threshold that looks best on this sample, so its training error usually sits below $\eta$ and its risk above. Make $n$ smaller and the step curve strays further from the V: the gap widens.` };
  ix.tradeoff = { axes: [[T`the size $k$ of the class`, 'error, schematic']],
    see: 'The falling curve is the approximation error, which shrinks as the class grows. The rising curve is the generalization error, which grows with the class and shrinks with more data. The third curve is their sum, and the mark is the size where the sum is smallest.',
    means: T`This is the classical U-shaped trade-off. More data lowers the rising curve, so the best size moves right, like $n^{1/(2\alpha+1)}$. Unit 14 shows where deep learning departs from this picture.` };
  ix.hoeffding = { axes: [[T`the sample size $n$`, T`the probability that the sample mean misses $p$ by at least $t$`]],
    see: T`The jagged curve is the exact probability for a coin with mean $p$, computed from the binomial distribution. The smooth curve is Hoeffding's bound $2e^{-2nt^2}$, which always lies above it. The dashed level is the failure probability $\delta$. The marks are your $n$ and the $n$ at which the bound falls below $\delta$.`,
    means: T`Both curves fall exponentially in $n$. The bound uses only that the values lie in $[0,1]$, so it is loosest when the variance $p(1-p)$ is small: move $p$ toward 0 or 1 and the exact curve drops away from the bound.` };

  /* ---------- Unit 2 ---------- */
  ix.activations = { axes: [[T`the input $t$`, 'the value of the activation, and of its slope']],
    see: T`The solid curve is the activation $\sigma(t)$; the dashed curve is its slope $\sigma'(t)$, computed by a central difference; the gray line is zero. A kink in $\sigma$ is a jump in the slope.`,
    means: T`Smooth activations have smooth slopes, and those with a bounded slope are Lipschitz, which the generalization bounds of Part IV use. Every activation here except the two polynomials, the square and the identity, makes shallow networks universal. Try GELU against its tanh approximation: the readout gives the largest gap between them.` };
  ix.params = { axes: ['A diagram of the network: one column of circles per layer, from the input on the left to the output on the right. Each line is one weight.'],
    see: T`A layer wider than the number set under Other settings is drawn with only that many units. Biases are counted but not drawn.`,
    means: T`The readout counts the parameters layer by layer, $d_\ell(d_{\ell-1}+1)$ with biases. The connections between hidden layers dominate: their number grows like the square of the width.` };
  ix.relus = { axes: [[T`the input $x$`, 'the output of each unit, and of the network']],
    see: 'Each dashed curve is one ReLU unit times its outer weight: flat on one side of its kink, a straight ramp on the other. The solid curve is their sum, the output of the network.',
    means: T`Each unit adds one kink. Choose an identity and check that the sum is the function it names, such as $|x|$ or $\min(x,y)$; two units clip a ramp, and three make a hat, the building block of interpolation in Units 3 and 4.` };
  ix.regions = { axes: [T`The square of inputs $(x_1,x_2)$. Each line is where one unit switches on or off, and each colored region is a set of inputs with the same on/off pattern.`],
    see: 'The colors only tell neighboring regions apart; they carry no values. Inside each region the network is an affine function of the input.',
    means: T`$N$ lines cut the plane into at most $1+N+\binom N2$ regions: polynomially many for a shallow network. Widen the window to see regions that lie outside the square.` };
  ix.compose = { axes: [[T`the input $x$`, 'the output of each network']],
    see: T`The thin curves are the two small networks, $\Phi_1$ (a tent) and $\Phi_2$ (a clipped ramp). The bold curve is the network you build from them: a weighted sum, a composition, or repeated composition.`,
    means: 'The readout counts layers and units by the bookkeeping rules: networks side by side add units without adding layers, while composition adds layers. Later units build large networks out of small ones this way.' };
  ix.backprop = { axes: [T`A diagram of the network: one input $x$, two hidden ReLU units, one output. Boxes hold the values computed going forward, and the numbers under them are the error signals $\delta$ coming back.`],
    see: T`The edges into the hidden units carry the gradients $\delta_i\,x$ of the loss with respect to the first-layer weights. A dashed unit is switched off: its input is negative.`,
    means: 'The error at the output is passed back through each outer weight and stopped by every unit that is off. Push a unit below zero and its gradient vanishes; take a gradient step and the loss falls.' };
  ix.symmetry = { axes: [[T`the position $t$ along the path: the trained weights at $t=0$, the copy with the units swapped or rescaled at $t=1$`, 'the training loss'], [T`the input $x$`, T`the output of the target network, and of the network at position $t$`]],
    see: T`Plot 1 follows the loss along a straight segment between two weight vectors that compute the same function. Plot 2 shows the target and the network at the chosen position $t$.`,
    means: 'Both ends of the segment have loss 0 and the middle does not, so the loss is not a convex function of the weights. At the midpoint the two units are averaged into one, and plot 2 shows the poor fit that results.' };
  play.relu = { axes: [[T`the input $x$`, 'the output of your network, and the target']],
    see: T`The thick curve is your network and the other curve is the target you chose. Marks show the kinks $t_i$ of the units in use; *Show each unit* draws the units one by one.`,
    means: T`Each unit adds one kink, and its weight $a_i$ sets how much the slope changes there. A target with $k$ kinks needs at least $k$ units; when they match, the largest error in the stats drops to 0.` };

  /* ---------- Unit 3 ---------- */
  ix.steps = { axes: [[T`the input $x$`, 'the target, and the sum of sigmoid units']],
    see: T`The smooth curve is the target $f$. The staircase is the network: $N$ soft steps $\sigma(k(x-m_j))$, each as tall as the rise of $f$ across one grid interval. Marks show the centers $m_j$ of the steps.`,
    means: 'More units make the steps smaller and steeper units make them sharper. Together they drive the largest gap to 0, which is what density promises, with no rate attached.' };
  ix.acts = { axes: [[T`the number of units $N$`, 'the largest error of the best combination of the units']],
    see: T`One curve per activation. Each point is the best least-squares combination of $N$ random units, measured by its largest error on $[-1,1]$.`,
    means: T`The curves for ReLU and tanh keep falling. Those for $t^2$ and $t^3$ level off: with a polynomial activation the network stays in a fixed space of polynomials, however wide it is. This is the "only if" of the theorem.` };
  ix.interp = { axes: [[T`the input $x$`, 'the target, and its piecewise linear interpolant']],
    see: T`The smooth curve is the target $f$. The broken line joins its values at the grid points $x_j=j/N$, marked as kinks, and it is exactly a ReLU network with $N$ units.`,
    means: T`The gap between the two curves is at most $\omega_f(1/N)$, the largest rise or fall of the target within one piece. Make the target steeper and it needs more units for the same error.` };
  ix.ridge = { axes: [T`The square $[-1,1]^2$ of inputs. The color at each point is the value there of the average of ridge functions: pale for 0, full color for 1.`],
    see: T`A ridge function $g(w\cdot x)$ is constant along every line perpendicular to $w$, so on its own it draws a band across the square. With $K$ directions the bands cross.`,
    means: 'With a bump profile the bands reinforce each other only near the center, where they all overlap. So averages of ridge functions can build a localized bump: this is how a shallow network reaches functions of several variables.' };
  ix.dquot = { axes: [[T`the variable $t$`, 'the network, and its limit']],
    see: T`The solid curve is the limit $t^k\sigma^{(k)}(\theta)$. The other is a network of $k+1$ sigmoid units: a difference quotient in the inner weight $\lambda$.`,
    means: T`As $\lambda$ shrinks the network approaches the limit uniformly on the window. So the monomials $t^k$, and with them all polynomials, lie in the closure of the networks: the key step of the proof.` };
  play.density = { axes: [[T`the input $x$`, 'the target, and the network']],
    see: 'The smooth curve is the target. With ReLU, the other curve is the network that interpolates the target at the marked grid points; with the quadratic activation, it is the best the network can do, a quadratic.',
    means: 'With ReLU the largest error in the stats falls as you add units. With the quadratic activation it stops at the distance from the target to the quadratics, whatever the number of units.' };

  /* ---------- Unit 4 ---------- */
  ix.lipworst = { axes: [[T`the input $x$`, 'the targets, and their interpolants']],
    see: T`The zigzag is an $L$-Lipschitz target that vanishes at every grid point $j/N$, so its interpolant is the flat line at 0. The dashed level is the bound $L/(2N)$; *Show the error* draws the difference $f-g$.`,
    means: T`The error of the zigzag reaches the bound exactly, so $L/(2N)$ cannot be improved for this class. The rate of a class is set by its worst member.` };
  ix.bound2 = { axes: [[T`the number of units $N$`, 'the largest error of the interpolant']],
    see: T`The solid curve is the actual error for $\sin(ax)$. The two straight lines are the bounds $L/(2N)$, of slope $-1$, and $\|f''\|_\infty/(8N^2)$, of slope $-2$. The mark is your $N$.`,
    means: 'On logarithmic axes a power of $N$ is a straight line whose slope is the rate. Once $N$ resolves the oscillations the error follows the steeper bound; a higher frequency only delays that.' };
  ix.lowerbumps = { axes: [[T`the input $x$`, 'the target, and its interpolant']],
    see: T`The target is a row of $M$ bumps of height $M^{-s}$, with signs you can redraw. The other curve is its interpolant on $N$ pieces.`,
    means: T`With $N$ well below $M$ the interpolant misses the bumps, and the error is about one bump height. Every sign pattern belongs to the class, so accuracy $M^{-s}$ needs about $M$ units: the lower bound $N\gtrsim\varepsilon^{-1/s}$.` };
  ix.slopes = { axes: [[T`the number of units $N$`, T`the error $CN^{-r}$`]],
    see: T`The bold line is $CN^{-r}$ for your rate $r$; *Show the rates 1/2 and 2* adds two more lines for comparison. The dashed level is the target error $\varepsilon$, and the mark is the $N$ where your line reaches it.`,
    means: T`On these axes a rate is a slope. Doubling $N$ divides the error by $2^r$, and one more digit of accuracy multiplies $N$ by $10^{1/r}$.` };
  ix.sd = { axes: [[T`the input dimension $d$`, T`the exponent $\log_{10}N$: 30 means $10^{30}$ units`]],
    see: T`One line per smoothness $s$: the number of units $\varepsilon^{-d/s}$ needed for accuracy $\varepsilon$, written as a power of ten.`,
    means: T`The lines are straight because the exponent $\frac ds\log_{10}\frac1\varepsilon$ grows linearly in $d$. More smoothness makes the line flatter, but it still climbs without end.` };
  play.rates = { axes: [[T`the number of units $N$`, 'the largest error of the interpolant']],
    see: 'One curve per target: a smooth wave, a kink and a cusp. *Show the fitted lines* adds a straight line fitted to each curve, and the dashed level is your target accuracy.',
    means: T`The slope of each curve is its rate: about $-2$ for the smooth wave, $-1$ for the kink, $-\tfrac12$ for the cusp. The rougher the target, the more units it needs for the same accuracy, as the stats count.` };

  /* ---------- Unit 5 ---------- */
  ix.pieces = { axes: [[T`the input $x$`, 'the output of a ReLU network with random weights']],
    see: 'The curve is the network, a broken line. The readout counts its linear pieces and compares them with the bound of the lemma.',
    means: T`Random weights give about as many pieces as there are units, far below the bound $(m+1)^L$. The bound measures what depth can do with chosen weights, which the sawtooth shows next.` };
  ix.sawtooth = { axes: [[T`the input $x$`, T`the output of $\Delta^{\circ k}$`]],
    see: T`The thin curve is one tent $\Delta$. The bold curve is $\Delta$ composed with itself $k$ times: a sawtooth with $2^{k-1}$ teeth.`,
    means: T`Each composition adds one hidden layer of two units and doubles the number of pieces, so $2k$ units make $2^k$ pieces. Narrow the window to count them.` };
  ix.squaring = { axes: [[T`the input $x$`, T`$x^2$, and the network $f_m$`], [T`the input $x$`, T`the error $f_m(x)-x^2$`]],
    see: T`Plot 1 shows $x^2$ and the network $f_m$, which subtracts $m$ scaled sawtooths from $x$; the two curves nearly coincide. Plot 2 magnifies their difference, and its dashed level is the bound $4^{-(m+1)}$.`,
    means: T`Each sawtooth subtracted divides the error by four and adds only a few units, so accuracy $\varepsilon$ costs $O(\log(1/\varepsilon))$ units.` };
  ix.mult = { axes: [T`The unit square of inputs $(x,y)$. The color is the error of the product network, $P_m(x,y)-xy$: one color where it is above $xy$, the other where it is below, pale near 0.`],
    see: T`The network computes $xy$ from three squaring networks, $2f_m\bigl(\tfrac{x+y}2\bigr)-\tfrac12f_m(x)-\tfrac12f_m(y)$. The pattern in the error follows the grids of the three squarings.`,
    means: T`The error stays below $2\cdot4^{-(m+1)}$ everywhere, so multiplication also costs $O(\log(1/\varepsilon))$ units: the step from squaring to polynomials.` };
  ix.radial = { axes: [T`The square $[-1,1]^2$ of inputs. The color is the value of the function: one color for positive values, the other for negative, pale near 0.`],
    see: T`A radial function $g(\|x\|)$ has circles as level sets; a ridge function $g(w\cdot x)$ has lines perpendicular to $w$. Switch between the two.`,
    means: 'A radial function is a composition: first the sum of squares, then a function of one variable. Two hidden layers compute it cheaply. One hidden layer has to assemble the rings from ridge functions, and in high dimension that takes exponentially many.' };
  play.depth = { axes: [[T`the input $x$`, 'the output of the construction']],
    see: T`With the sawtooth chosen, the bold curve is $\Delta^{\circ k}$. With squaring chosen, it is $f_m$, and the reference curve is $x^2$.`,
    means: T`The stats compare what the deep network costs with what one hidden layer needs: $2k$ units against at least $2^k-1$ for the sawtooth.` };

  /* ---------- Unit 6 ---------- */
  ix.curse = { axes: [[T`the input dimension $d$`, T`the exponent of the parameter count: 80 means $10^{80}$`]],
    see: T`The line is the number of parameters $\varepsilon^{-d/s}$ needed for accuracy $\varepsilon$, written as a power of ten. The dashed level is about the number of atoms in the observable universe.`,
    means: 'The line passes the dashed level at a modest dimension. If smoothness were all we knew about the target, no method could learn functions of a few hundred variables.' };
  ix.bumps = { axes: [T`The unit square of inputs. The color is the value of a sum of cones of radius $\varepsilon$ on a grid: one color for cones with sign $+1$, the other for $-1$.`],
    see: 'Each cone has its own random sign; *Mark the centers* shows the grid. Every choice of signs gives a 1-Lipschitz function.',
    means: T`Any two sign patterns differ by $2\varepsilon$ at some center, so a method accurate to $\varepsilon$ must tell all $2^M$ of them apart, with $M=\lfloor1/(2\varepsilon)\rfloor^d$: exponential in $d$.` };
  ix.barron = { axes: [[T`the dimension $d$`, T`the Barron constant $C_f$ of a Gaussian`]],
    see: T`The solid curve is $C_f=\mathbb E\|Z\|$ for $f(x)=e^{-\|x\|^2/2}$; *Show √d for comparison* adds the curve $\sqrt d$. The mark is your $d$.`,
    means: T`For a Gaussian the constant grows only like $\sqrt d$, so the $(2rC_f/\varepsilon)^2$ units of Barron's theorem grow linearly in $d$, not exponentially. Other functions can have constants that grow exponentially.` };
  ix.maurey = { axes: [['the position along a line through the cube', T`the target $f$, and an average of $k$ random atoms`], [T`the number $k$ of atoms averaged`, 'the mean squared error']],
    see: T`Plot 1 compares, along one line through the cube, the target (an average of 400 atoms) with an average of $k$ atoms drawn at random. Plot 2 shows the squared error against $k$, averaged over draws, with the bound $B^2/k$.`,
    means: T`The error falls like $1/k$ in any dimension, as for a Monte Carlo average: change $d$ and plot 2 barely moves. This sampling argument is why Barron's rate has no $d$ in the exponent.` };
  ix.adaptive = { axes: [[T`the number of basis functions $n$`, 'the error, schematic']],
    see: T`The steeper line is $C_1n^{-1/2}$, the rate of learned features. The flatter one is the lower bound $\frac{C_2}d\,n^{-1/d}$ for any fixed dictionary. The mark is where they cross.`,
    means: 'In high dimension the fixed dictionary hardly improves as it grows, while learned features keep improving at the same rate. The constants move the crossing, never the slopes.' };
  play.dimension = { axes: [[T`the dimension $d$`, 'the exponent of the count: 80 means $10^{80}$']],
    see: T`The climbing curve is the number of grid cells needed for every 1-Lipschitz function, $(\sqrt d/2\varepsilon)^d$. The flat line is the number of units in Barron's theorem, the same in every dimension. The dashed level is about the number of atoms in the universe.`,
    means: 'The grid becomes physically impossible within a few dozen dimensions. Barron\u2019s count does not depend on $d$ at all, because it assumes more about the target.' };

  /* ---------- Unit 7 ---------- */
  ix.descent = { axes: [[T`the parameter $x$`, T`the loss $f(x)$, and its quadratic upper bound`]],
    see: T`The solid curve is $f$. The parabola touches it at the current point $x_k$, and it lies above $f$ when $L$ is large enough. The marks are $x_k$ and $x_{k+1}$, one step later.`,
    means: T`Where the parabola lies above $f$, any step that lowers the parabola lowers $f$, and the step $\eta=1/L$ lands at its minimum. Set $L$ below 2.35 and the parabola dips below $f$: the guarantee is lost.` };
  ix.stationary = { axes: [[T`the number of steps $K$`, T`the smallest squared gradient so far, $\min_{k<K}|f'(x_k)|^2$`]],
    see: T`The solid curve is what gradient descent achieves. The straight line is the bound $2L(f(x_0)-f^\star)/K$, of slope $-1$ on these axes.`,
    means: 'The curve stays below the bound for every $K$. But the bound only says that gradients become small: from some starts the iterate settles in a local minimum that is not the global one, and the theorem cannot tell.' };
  ix.rate1k = { axes: [[T`the step $k$`, T`the gap $f(x_k)-f^\star$`]],
    see: T`The solid curve is the gap of gradient descent on a quadratic with eigenvalues $i^{-p}$. The straight line is the bound $L\|x_0-x^\star\|^2/2k$.`,
    means: 'Without strong convexity the gap falls like a power of $k$, a straight line on these axes: each further digit of accuracy costs ten times as many steps.' };
  ix.contract = { axes: [[T`the eigenvalue $\lambda$, from $\mu$ to $L$`, T`the factor $|1-\eta\lambda|$ by which that direction shrinks in one step`]],
    see: T`The V-shaped line is the factor for your step size; *Show the best constant step* adds the one for $\eta=2/(L+\mu)$. The dashed level at 1 separates shrinking, below, from blowing up, above.`,
    means: T`The worst direction sets the speed: the flattest one ($\lambda=\mu$) when the step is small, the steepest ($\lambda=L$) when it is large. The best constant step balances the two.` };
  ix.pl = { axes: [[T`the parameter $x$`, T`the loss $f(x)=x^2+a\sin^2x$`], [T`the step $k$`, T`the gap $f(x_k)-f^\star$`]],
    see: T`Plot 1 shows the non-convex function and the start $x_0$. Plot 2 shows the gap of gradient descent from that start, with the bound from the PL inequality as a straight line.`,
    means: 'A straight line on a logarithmic vertical axis means linear convergence: a fixed factor per step. Despite the wiggles, gradient descent converges at least that fast from every start.' };
  ix.stepsize = { axes: [[T`the step size $\eta$, in units of $1/L$`, T`the loss after $K$ steps`]],
    see: T`The curve is the loss after $K$ steps of gradient descent with each step size. The dashed lines mark $1/L$, the best constant step $2/(L+\mu)$ and the stability limit $2/L$.`,
    means: T`The loss falls as the step grows, bottoms out near $2/(L+\mu)$ and then shoots up: past $2/L$ the steepest direction grows by $|1-\eta L|>1$ at every step.` };
  play.gd = { axes: [T`A map of the parameters $(x,y)$. The lines are contours of $f$, and the path joins the iterates of gradient descent from the start you click.`, [T`the step $t$`, T`the loss relative to the start, $f(p_t)/f(p_0)$`]],
    see: T`In plot 1 the path zigzags across the narrow direction of the valley and creeps along its length. In plot 2 the solid curve is the loss along the path, the dashed curve the worst case $\rho^{2t}$, and the dashed level the target $10^{-6}$.`,
    means: T`A larger condition number $\kappa$ makes the valley narrower and the descent slower. The stats give the contraction per step and the number of steps to shrink $f$ a millionfold.` };

  /* ---------- Unit 8 ---------- */
  ix.chain = { axes: [T`A bar chart of the coordinates $x_1,\dots,x_p$, from left to right: grey bars for the minimizer $x^\star$, colored bars for the iterate $x_k$.`],
    see: T`Each step of gradient descent fills in at most one more coordinate from the left, so after $k$ steps only the first $k$ colored bars are non-zero.`,
    means: T`Every first-order method has the same blind spot on this function, which is why none can beat the rate $1/k^2$ in general. The readout compares the gap with that lower bound.` };
  ix.hb = { axes: [[T`the eigenvalue $\lambda$, from $\mu$ to $L$`, 'the factor by which that direction shrinks per step, in the long run']],
    see: T`The solid curve is heavy ball: the spectral radius of its two-step recursion along each eigen-direction. *Show gradient descent* adds $|1-\eta\lambda|$ for comparison. Above the dashed level at 1 a method diverges.`,
    means: T`Tuned, heavy ball is flat at $\frac{\sqrt\kappa-1}{\sqrt\kappa+1}$ across the whole range, far below the worst factor of gradient descent. Detune $\alpha$ or $\beta$ and the flat profile breaks.` };
  ix.nesterov = { axes: [[T`the step $k$`, T`the gap $f(x_k)-f^\star$`]],
    see: T`Two solid curves, gradient descent and Nesterov's method, on the same convex quadratic. *Show the two bounds* adds the straight lines $L\|x_0-x^\star\|^2/2k$ and $2L\|x_0-x^\star\|^2/(k+1)^2$.`,
    means: T`Nesterov's curve falls with a slope of about $-2$ on these axes, gradient descent's with about $-1$. It is not monotone: momentum buys speed at the price of small bumps.` };
  ix.ode = { axes: [[T`time $t$; iterate $k$ is placed at $t=k\sqrt s$`, T`the position $X(t)$, or the iterate $x_k$`]],
    see: T`The oscillating curve solves Nesterov's differential equation, the dots are the iterates of Nesterov's method with step $s$, and the other curve is the gradient flow $e^{-ct}$.`,
    means: T`Shrink $s$ and the dots settle onto the curve. The ball overshoots and oscillates, unlike the gradient flow, and an energy argument still gives $f(X(t))-f^\star\le2\|x_0-x^\star\|^2/t^2$.` };
  ix.ema = { axes: [[T`how many steps ago, $j$`, T`the weight $(1-\beta)\beta^j$ of that gradient in the average`], [T`the step $t$`, T`the gradient $g_t$, and the velocity $v_t$`]],
    see: T`Plot 1 shows how much each past gradient counts in the velocity. Plot 2 shows noisy gradients, jagged, and their running average $v_t$, smooth.`,
    means: T`With $\beta=0.9$ the average remembers about $1/(1-\beta)=10$ steps: it smooths the noise, and it lags behind changes.` };
  play.momentum = { axes: [[T`the step $t$`, T`the loss relative to the start, $f(x_t)/f(x_0)$`]],
    see: T`One curve per method on the same quadratic; the dashed level is the target $10^{-6}$. The stats count the steps each method needs to reach it.`,
    means: T`At $\beta=0$ the three methods coincide. With the best momentum, heavy ball and Nesterov reach the target about $\sqrt\kappa$ times sooner than gradient descent.` };

  /* ---------- Unit 9 ---------- */
  ix.sgdpath = { axes: ['A map of the two parameters. The lines are contours of the training loss, and the two paths start at the same point.'],
    see: 'The smooth path is gradient descent, which uses all twelve examples at every step. The jagged path is SGD, which uses a random batch of $b$ examples. The dot is the minimizer.',
    means: 'Far from the minimizer the noisy steps still point roughly downhill. Near it the examples disagree and SGD jitters instead of settling; a larger batch or a smaller step calms it.' };
  ix.onestep = { axes: [[T`the step size $\eta$`, 'the bound on the expected change of the loss in one step: below 0 is progress']],
    see: T`The curve is the bound $-\eta\bigl(1-\tfrac{L\eta}2\bigr)\|\nabla f\|^2+\tfrac{L\eta^2}2\sigma^2$; *Show the noise-free curve* adds the one for gradient descent. The mark is the best step $\eta^\star$.`,
    means: 'Noise lifts the curve and shrinks the range of steps that guarantee progress. Near a minimum the gradient is small, and only small steps still help: that is why the step must decay.' };
  ix.floor = { axes: [[T`the step $t$`, T`the loss $f(x_t)=\tfrac12x_t^2$`]],
    see: 'The jagged curve is one run of SGD, and the smooth curve is the exact expected loss. The dashed levels are the exact floor and the larger floor given by the theorem.',
    means: T`The expected loss falls by a fixed factor per step, a straight line on this axis, then levels off at a floor proportional to $\eta\sigma^2/b$. A smaller step or a larger batch lowers the floor but slows the descent.` };
  ix.interp9 = { axes: [[T`the step $t$`, T`the squared distance $\|x_t-x^\star\|^2$ to the solution`]],
    see: 'Two curves, each averaged over several runs of SGD with batch size 1: one with labels that can be fit exactly, one with label noise of size $\\sigma$.',
    means: 'When every example can be fit exactly, the gradient noise vanishes at the solution and a constant step converges linearly: a straight line all the way down. With noisy labels the curve stops at a floor.' };
  ix.cost = { axes: [[T`the number of examples $n$`, T`the number of gradient evaluations needed for accuracy $\varepsilon$`]],
    see: T`The rising line is gradient descent, $n\kappa\ln(1/\varepsilon)$. The flat line is SGD, which does not depend on $n$. The mark is where they are equal.`,
    means: 'Beyond the crossing SGD is cheaper, by a factor that grows with $n$. For large data sets and moderate accuracy the stochastic method wins.' };
  play.sgd = { axes: [[T`the step $k$`, T`the loss $f(x_k)$`]],
    see: 'The smooth curve is the exact expected loss; *Show one run* adds a single noisy run. The dashed level is the noise floor of a constant step.',
    means: 'A constant step stops at the floor, and a decaying schedule keeps descending, slowly. In the interpolation model the noise vanishes at the minimizer and the floor disappears.' };

  /* ---------- Unit 10 ---------- */
  ix.hessian = { axes: [T`A map of the plane around a stationary point at the origin. The lines are contours of $f=\tfrac12(\lambda_1x^2+\lambda_2y^2)$, and the paths are gradient descent from four starts.`],
    see: 'With both eigenvalues positive the contours are ellipses around a minimum; with one negative they are hyperbolas around a saddle.',
    means: 'The paths are pulled in along directions of positive curvature and pushed out along directions of negative curvature. Change the signs to see a minimum, a saddle, a maximum and a degenerate point.' };
  ix.modes = { axes: [[T`the step $k$`, 'the size of each coordinate in the eigenbasis of the Hessian']],
    see: T`The falling line is the stable coordinate, shrinking by $|1-\eta\lambda_+|$ per step. The rising line is the unstable coordinate, growing from $\delta$ by $1+\eta|\lambda_-|$ per step. The dashed level marks escape.`,
    means: T`Straight lines on this axis mean growth or decay by a fixed factor per step. The escape time is about $\ln(1/\delta)/\eta|\lambda_-|$: each factor of ten closer to the stable set adds the same number of steps.` };
  ix.basins = { axes: ['A map of the plane. The two colors are the two basins of attraction: the starts from which gradient descent reaches the upper minimum or the lower one. The path is gradient descent from your start.'],
    see: 'The hollow dot is the saddle and the filled dots are the minima. The boundary between the two colors is the stable manifold of the saddle.',
    means: 'Only starts exactly on the boundary, a set of measure zero, converge to the saddle. Start a millionth above it and the path still leaves, after lingering near the saddle.' };
  ix.escape = { axes: [[T`the starting distance $\delta$ from the stable set`, 'the number of steps needed to escape the saddle']],
    see: T`The straight line is plain gradient descent, $\ln(1/\delta)/\ln(1+\eta|\lambda|)$. The other curve is perturbed gradient descent: the median over runs that add a random kick of radius $r$.`,
    means: T`For plain gradient descent the escape time grows without bound as $\delta\to0$. With kicks it levels off near the time needed to escape from distance $r$.` };
  play.saddles = { axes: [T`A map of the plane: the lines are contours of $f$, with the saddle at the origin and minima at $(0,\pm1)$. The path is gradient descent from the start you click.`, [T`the step $t$`, T`the distance $|y_t|$ from the ridge $y=0$`]],
    see: T`In plot 2 the solid curve is the path's distance from the ridge, the straight line is the prediction $|y_0|(1+\eta)^t$ from the linearization, and the dashed level marks escape.`,
    means: T`Started exactly on the ridge the path never leaves. The slightest offset is amplified by a fixed factor per step, so the escape time grows only like $\ln(1/|y_0|)$.` };

  /* ---------- Unit 11 ---------- */
  ix.uniform = { axes: [[T`the threshold $t$ of each classifier in the class`, T`its deviation $|R(t)-\hat R_n(t)|$ on one sample`]],
    see: T`The curve is the deviation of every classifier in the class on the same sample. The two marks are the classifier fixed in advance, $t_0$, and the one with the largest deviation.`,
    means: 'A trained classifier can be any of them, so a guarantee must cover the largest deviation, which is well above the deviation of a classifier fixed in advance.' };
  ix.finite = { axes: [[T`the size $N$ of a finite class`, 'the deviation that the largest error gap exceeds with probability at most $\\delta$']],
    see: T`The solid curve is the exact value for independent classifiers. The other is the union bound $\sqrt{\ln(2N/\delta)/2n}$.`,
    means: T`Both curves climb slowly: the class size enters only through $\ln N$, so a million classifiers cost $\ln10^6\approx14$ in the numerator.` };
  ix.growth = { axes: [[T`the number of points $n$`, 'the number of labelings']],
    see: T`The straight line is $2^n$, all labelings. The bending curve is the Sauer-Shelah count $\sum_{i\le d}\binom ni$, the most a class of VC-dimension $d$ can realize; *Show the bound* adds $(en/d)^d$.`,
    means: T`On a logarithmic axis $2^n$ is a straight line and a polynomial bends away below it. Past $n=d$ the class realizes a vanishing fraction of all labelings, which is what makes learning from a finite sample possible.` };
  ix.vcnet = { axes: [[T`the number of examples $n$`, 'the VC bound on the gap between risk and training error']],
    see: T`Two curves, for the VC-dimension of a ReLU network estimated as $WL\ln(W/L)$ and as $WL\ln W$, constants set to 1. The dashed level at 1 marks a bound that says nothing; the mark is your $n$.`,
    means: 'The curves drop below 1 only once $n$ is far beyond the VC-dimension. For networks with millions of weights that is many orders of magnitude more data than exists: counting parameters is the wrong measure of size.' };
  play.vc = { axes: [['the first coordinate of each point', 'the second coordinate']],
    see: T`The square holds your $n$ points. Below it, each small panel is one labeling, filled for $+1$ and hollow for $-1$; the shaded side is a half-plane that gives exactly those labels, and a crossed panel has none.`,
    means: 'The points are shattered when no panel is crossed. Three points in general position are shattered by lines, and no four points are: the VC-dimension of half-planes is 3.' };
  play.vcbound = { axes: [[T`the number of samples $n$`, 'the bound on the gap between test and training error']],
    see: T`The curve is the VC bound for VC-dimension $d$; *Show the two terms* splits it into the complexity term and the confidence term. The dashed level at 1 marks a bound that says nothing; the mark is your $n$.`,
    means: T`The bound says nothing until $n$ is a sizable multiple of $d$. Then it falls like $\sqrt{d\ln n/n}$, a slope of about $-\tfrac12$ on these axes.` };

  /* ---------- Unit 12 ---------- */
  ix.noisefit = { axes: [T`The $n$ points in a row: the upper row has random sign $+1$, the lower row $-1$. Shaded stretches are where the best union of $k$ intervals says $+1$.`, [T`the number of intervals $k$`, 'the empirical Rademacher complexity']],
    see: 'Plot 1 is one draw of random signs and the union of intervals that agrees with them most. Plot 2 averages that best agreement over many draws, against the bound from the VC-dimension $2k$.',
    means: 'The more intervals, the better the class fits pure noise; when $2k$ nears $n$ it fits almost every sign pattern. Rademacher complexity measures exactly this ability to fit noise.' };
  ix.radbound = { axes: [[T`the number of examples $n$`, 'the bound on the risk']],
    see: T`The top curve is the bound: training error, plus the complexity term $2\mathfrak R_n$, plus the confidence term; *Show the two terms* draws the last two separately. The dashed levels are the training error and 1.`,
    means: T`Both extra terms fall like $1/\sqrt n$, so the bound approaches the training error. With a large complexity constant $c$ the complexity term dominates, and the bound says nothing until $n$ is large.` };
  ix.massart = { axes: [[T`the size $N$ of a class of random sign vectors`, T`its Rademacher complexity on $n$ points`]],
    see: T`The solid curve is the estimate, averaged over draws of the signs. The other is Massart's bound $\sqrt{2\ln N/n}$.`,
    means: T`Doubling $N$ adds a constant to $\ln N$, so the complexity grows only like $\sqrt{\ln N}$: finite classes are cheap, as the union bound already said.` };
  ix.margin = { axes: [T`The plane with two classes of points, a separating line $w\cdot x+b=0$, and dashed lines at margin $\pm\gamma$ on either side of it.`],
    see: T`Points are drawn by class. Outlined points have margin below $\gamma$ and count as margin errors in $\hat R_\gamma$.`,
    means: T`A larger margin $\gamma$ shrinks the complexity term $\frac2\gamma\cdot\frac{BC}{\sqrt n}$ but turns more points into margin errors. The readout adds the two.` };
  ix.widthbound = { axes: [[T`the width $m$ of a two-layer network`, 'the bound on the gap']],
    see: T`The flat line is the norm-based bound $2B_1B_2C/\sqrt n$, the same at every width. *Show the parameter-count bound* adds the VC bound with $d=W\ln W$, which grows with the width.`,
    means: 'With the norms held fixed, width costs nothing in the norm bound, while the parameter count makes its bound say nothing almost at once.' };
  play.rademacher = { axes: [[T`the number of samples $n$`, 'the complexity']],
    see: T`The solid curve is the measured complexity of the norm-bounded linear class, and the dashed line its bound $B/\sqrt n$. The third curve is the parameter-counting bound; the dashed level marks 1.`,
    means: T`The measured complexity follows $B/\sqrt n$, a slope of $-\tfrac12$, whatever the dimension $d$. The parameter-counting bound grows with $d$: raise $d$ and compare.` };

  /* ---------- Unit 13 ---------- */
  ix.gibbs = { axes: [[T`the threshold $t$`, T`the risk $R(t)$; the posterior density is drawn rescaled`]],
    see: T`The V-shaped line is the risk of each threshold classifier, and the bell curve is the posterior $Q=N(\theta,s^2)$. The dashed level is the Gibbs risk $R(Q)$, the risk averaged over the posterior.`,
    means: T`Spreading the posterior raises the Gibbs risk wherever the risk curve bends upward, but it lowers $\mathrm{KL}(Q\|P)$ in the bound: the trade-off of PAC-Bayes in one picture.` };
  ix.klinv = { axes: [[T`the empirical risk $\hat R_n(Q)$`, T`the bound on the risk $R(Q)$`]],
    see: 'Two curves for the same complexity $c$: the kl form, solved numerically, and the square-root form. The diagonal is the line of no gap, where the risk equals the empirical risk.',
    means: T`Near zero empirical risk the kl form is much tighter: its gap is of order $c$, the square-root gap of order $\sqrt c$. Near $\tfrac12$ the two agree.` };
  ix.dv = { axes: [[T`the hypothesis $h$, a number here`, 'probability density']],
    see: T`Three densities: the prior $P$, your posterior $Q$, and the Gibbs posterior, proportional to $e^{\varphi}\,dP$.`,
    means: T`The change-of-measure inequality holds for every $Q$, with equality exactly when $Q$ is the Gibbs posterior. *Use the Gibbs posterior* closes the gap shown in the readout.` };
  ix.occam = { axes: [[T`the description length $\log_2\frac1{P(h)}$ of the hypothesis, in bits`, 'the complexity term of the bound']],
    see: T`One curve per sample size: $n/10$, $n$ and $10n$. The mark is your hypothesis.`,
    means: 'A hypothesis that the prior names in few bits gets a tight bound. The term grows like the square root of the number of bits, and more data lowers every curve.' };
  ix.flat = { axes: [[T`the noise level $\sigma$ of prior and posterior`, 'the PAC-Bayes bound']],
    see: 'One curve for the flat minimum and one for the sharp minimum, which have the same training loss. The marks are the best bound for each.',
    means: T`A small $\sigma$ makes the KL term large, a large $\sigma$ makes the noisy training loss large. The flat minimum tolerates more noise, so its best bound is much lower.` };
  play.pacbayes = { axes: [[T`the noise level $\sigma$ of prior and posterior`, 'error']],
    see: T`The bold curve is the bound; *Show the two terms* splits it into the perturbed training error, which rises with $\sigma$, and the complexity term, which falls. The dashed level at 1 marks a bound that says nothing; the mark is your $\sigma$.`,
    means: T`The bound is smallest where the two terms balance. Raise the sharpness $c$ or the distance $R$ and the best bound rises, possibly above 1.` };

  /* ---------- Unit 14 ---------- */
  ix.randomlabels = { axes: [['the number of epochs of gradient descent', 'the training error']],
    see: 'Three runs of the same model and algorithm: with the true labels, with a fraction $p$ of them randomized, and with all labels random.',
    means: 'All three reach zero training error; random labels just take longer. The same class and algorithm memorize noise, so the class alone cannot explain why the true labels generalize.' };
  ix.memorize = { axes: [[T`the projected input $z=a\cdot x$`, 'the labels, and the network'], T`The matrix $A_{ij}=\mathrm{ReLU}(z_i-b_j)$, row $i$ and column $j$: darker is larger, grey is 0.`],
    see: 'Plot 1 shows the network with $n$ units passing through all $n$ labeled points; *Mark the biases* shows where the units switch on. Plot 2 is the matrix of the linear system that gives the output weights.',
    means: T`Each bias sits between two consecutive points, so the matrix is lower triangular with a positive diagonal and can be solved for any labels: $2n+d$ weights memorize $n$ points.` };
  ix.minnorm = { axes: [T`A map of the two weights $(w_1,w_2)$: contours of the loss, the line of exact solutions, and the path of gradient descent from your start.`],
    see: 'The dot on the line is the solution of minimum norm, the point of the line closest to the origin.',
    means: T`Every gradient is a multiple of $a$, so gradient descent moves straight toward the line and keeps the part of the start that is orthogonal to $a$. *Start at 0* lands exactly on the minimum-norm solution.` };
  ix.double = { axes: [[T`the ratio $p/n$ of features to examples`, 'the limiting excess risk']],
    see: T`The curve is the excess risk of least squares for $p<n$ and of the minimum-norm interpolant for $p>n$. The dashed vertical line is the threshold $p=n$, and the dashed level the risk of predicting 0.`,
    means: T`The risk blows up at $p=n$ whenever the labels are noisy, then falls again: the second descent. Raise the noise and the peak widens.` };
  ix.stability = { axes: [['the number of passes over the data', T`the distance $\|w_t-w'_t\|$ between the two runs`]],
    see: 'One curve: two runs of SGD on samples that differ in one example, seeing the examples in the same order.',
    means: 'The runs separate when the changed example comes up, about once per pass, and the other steps pull them back together. The distance stays of the order of the step size: this stability is what bounds the generalization gap.' };
  play.descent = { axes: [[T`the width $p$, the number of random features`, 'the mean squared error'], [T`the width $p$`, 'the norm of the fitted output weights']],
    see: T`In plot 1, test error and training error against width, medians over draws of the random layer; the dashed line marks $p=n$. In plot 2, the norm of the output weights.`,
    means: T`The training error reaches zero at $p=n$, where the test error and the norm both peak; past it the test error falls again. Try random labels: the training error still reaches zero.` };

  /* ---------- Unit 1, Play ---------- */
  play.fit = { axes: [[T`the input $x$`, 'the samples, the target and the fitted polynomial'], [T`the degree $p$ of the polynomial`, 'the mean squared error']],
    see: T`Plot 1 shows the noisy samples, the target $\sin(2\pi\omega x)$ and the least-squares polynomial of degree $p$. Plot 2 shows the training and test error of the fit at every degree; the dashed line marks your degree.`,
    means: 'The training error only falls as the degree grows. The test error falls and then rises, once the polynomial starts to chase the noise; the stats split it into approximation and estimation error.' };
})();
