/* Key ideas. App.keyIdeas[unit][section] is the one sentence to remember from that section: it is highlighted under
   the section's title and listed in the unit's outline. App.lineageKeys[lineage] holds three key ideas for each
   lineage of the Generations page. The study pet uses both for its quick reviews. Markup as in the notes. */
(() => {
  'use strict';
  const T = String.raw, App = window.App;
  const K = App.keyIdeas = App.keyIdeas || {};

  /* ---------- Preliminaries ---------- */
  K.probability = {
    spaces: T`A probability space fixes which events have probabilities; σ-algebras are needed because on an infinite set not every subset can be given a consistent probability.`,
    expectation: T`Expectation is the average under $\mathbb P$; variances of independent variables add, so the average of $n$ of them has variance $\sigma^2/n$.`,
    conditioning: T`Conditioning on a random variable gives a random variable: $\mathbb E[Y\mid X]$ is the best prediction of $Y$ from $X$ in squared error.`,
    gaussians: T`Gaussians stay Gaussian under affine maps and are fixed by their mean and covariance, and the central limit theorem makes averages nearly Gaussian, with spread $\sigma/\sqrt n$.`,
    tails: T`Markov's inequality bounds a tail by a mean and Chebyshev's by a variance; together they give the weak law of large numbers: averages settle at their mean.`,
  };
  K.linear = {
    ls: T`Least squares is solved by the normal equations $X^\top(y-X\hat w)=0$: the residual is orthogonal to every column, and dependent columns give infinitely many solutions.`,
    mle: T`Maximum likelihood minimizes the negative log-likelihood, which is an empirical risk; with Gaussian noise it is exactly least squares.`,
    logistic: T`Logistic regression models $\mathbb P(y=1\mid x)=\sigma(w\cdot x)$; its loss is convex with gradient $\sum_i(\sigma(w\cdot x_i)-y_i)\,x_i$, but on separable data no minimizer exists.`,
    softmax: T`Softmax turns $K$ logits into probabilities, and the gradient of the cross-entropy with respect to the logits is the predicted probabilities minus the one-hot label.`,
    features: T`A classification network is softmax regression on learned features, and a Gaussian prior on the weights turns maximum likelihood into ridge regression, weight decay.`,
  };
  K.biasvar = {
    fit: T`Training error can only fall as the class grows, while test error falls and then rises: a richer class fits the sample better, not necessarily the truth.`,
    decomp: T`Expected squared error is bias squared plus variance plus noise: the bias is the error of the average model, the variance how much the model moves with the sample.`,
    ridge: T`Ridge shrinks each singular direction by $d_j^2/(d_j^2+\lambda)$, taming the directions the data barely determine; the lasso sets coefficients exactly to zero.`,
    cv: T`Cross-validation estimates the test error by holding out each fold in turn, and it is how penalties, degrees and depths are chosen.`,
    early: T`Early stopping regularizes like ridge: gradient descent from zero fits the strong directions first, and stopping after $t$ steps acts like a penalty of about $1/(\eta t)$.`,
  };
  K.classical = {
    knn: T`The Bayes classifier predicts the more likely label and has the smallest possible error; nearest neighbors approximate it by a local vote.`,
    trees: T`A decision tree splits the input space greedily, each time by the question that reduces impurity most; deep trees have low bias and high variance.`,
    bagging: T`Averaging $B$ predictors whose errors have correlation $\rho$ leaves variance $\rho\sigma^2+(1-\rho)\sigma^2/B$; random forests lower $\rho$ by sampling features at each split.`,
    boosting: T`Boosting adds weak learners one at a time, each aimed at the previous mistakes; if each beats a coin by $\gamma$, AdaBoost's training error falls like $e^{-2\gamma^2T}$.`,
    choose: T`No method wins everywhere: match the method to the structure, size and noise of the data, and compare candidates by validation.`,
  };
  K.unsupervised = {
    pca: T`The principal components are the top eigenvectors of the covariance: the directions of largest variance, and the best $k$-dimensional subspace for reconstruction.`,
    kmeans: T`Lloyd's algorithm alternates assigning points to the nearest center and moving each center to its points' mean; it never increases the objective but can stop at a local minimum.`,
    mixtures: T`EM fits a Gaussian mixture by alternating soft assignments and weighted means; it is coordinate ascent on the ELBO and never lowers the likelihood.`,
    autoencoders: T`A linear autoencoder trained with squared error learns the principal subspace; nonlinear autoencoders can learn curved low-dimensional structure.`,
  };

  /* ---------- Parts I to IV ---------- */
  K.learning = {
    risk: T`The risk is the expected loss on fresh data from the unknown distribution: the quantity we care about, and the one we cannot compute.`,
    erm: T`Empirical risk minimization returns the predictor with the smallest average loss on the sample; for a predictor fixed in advance that average is unbiased, but for the minimizer it is optimistic.`,
    three: T`Excess risk splits into approximation, generalization and optimization errors, and the generalization part is controlled by uniform deviations between risk and empirical risk.`,
    hoeffding: T`Hoeffding's inequality: an average of $n$ independent terms in $[0,1]$ is within $\sqrt{\ln(2/\delta)/2n}$ of its mean with probability at least $1-\delta$.`,
    map: T`Each part of the course answers one question about one of the three errors: how well networks approximate, how training optimizes, and why they generalize.`,
  };
  K.networks = {
    def: T`A feedforward network alternates affine maps with a fixed activation; its parameters are the weights and biases of all its layers.`,
    cpwl: T`A ReLU network computes a continuous piecewise linear function, and every continuous piecewise linear function is computed by some ReLU network.`,
    calculus: T`Networks can be composed, run in parallel and summed, with sizes that add up; the constructions of Part II are built from these three operations.`,
    backprop: T`Backpropagation computes the whole gradient with one forward and one backward pass, at a small constant multiple of the cost of evaluating the network.`,
    symmetry: T`Permuting hidden units or rescaling ReLU layers leaves the function unchanged, so minimizers come in families and the training loss cannot be convex.`,
  };
  K.density = {
    question: T`Universal approximation asks whether shallow networks of growing width can approximate every continuous function on a compact set, uniformly.`,
    theorem: T`Shallow networks with a continuous activation are dense in $C(K)$ exactly when the activation is not a polynomial.`,
    'one-d': T`In one dimension $N$ ReLU units can be the piecewise linear interpolant on $N$ intervals, which converges uniformly to any continuous target.`,
    'many-d': T`The proof in many dimensions reduces to one: sums of ridge functions $g(w\cdot x)$ are dense, and each ridge is a one-dimensional problem.`,
    limits: T`Density says nothing about how many units are needed, how to find the weights or how well the result generalizes; it only says the class is rich enough.`,
  };
  K.rates = {
    degree: T`The approximation degree is the worst error over a class of targets at a given number of parameters; upper bounds are constructions, lower bounds are impossibility results.`,
    upper: T`Piecewise linear interpolation with $N$ ReLU units has error $O(N^{-1})$ for Lipschitz targets and $O(N^{-2})$ for targets with two bounded derivatives.`,
    lower: T`With weights that depend continuously on the target, no scheme beats the rate $N^{-s/d}$ for functions with $s$ derivatives in $d$ dimensions.`,
    reading: T`On logarithmic axes an error $CN^{-r}$ is a straight line: the rate is the slope and the constant is the height.`,
    currency: T`Accuracy $\varepsilon$ costs about $\varepsilon^{-d/s}$ parameters: every derivative of smoothness helps, every dimension hurts.`,
  };
  K.depth = {
    pieces: T`The number of linear pieces of a one-dimensional ReLU network can grow exponentially with depth but only linearly with width.`,
    sawtooth: T`Composing the tent map with itself doubles its teeth at each layer: depth $L$ gives $2^L$ pieces with $O(L)$ units, which a shallow network can only match with exponentially many.`,
    squaring: T`Subtracting scaled sawtooths gives $x^2$ to accuracy $4^{-m}$ with $O(m)$ layers, and from squares come products and polynomials.`,
    'high-d': T`Eldan and Shamir: some radial functions in $\mathbb R^d$ need exponentially many units with two layers but only polynomially many with three.`,
    caveats: T`Depth separations concern which functions weights can represent, not whether training finds those weights or whether the targets we meet need them.`,
  };
  K.dimension = {
    numbers: T`With $\varepsilon^{-d/s}$ parameters, accuracy 0.1 for a Lipschitz target in $d$ dimensions costs about $10^d$ parameters: hopeless for images.`,
    packing: T`The curse comes from counting: about $(1/\varepsilon)^d$ disjoint bumps fit in the cube, and any accurate class must tell them all apart.`,
    barron: T`Barron: if the target's Fourier transform has a finite first moment $C_f$, shallow networks with $N$ units reach error about $C_f/\sqrt N$ in any dimension.`,
    maurey: T`Maurey's argument: the average of $N$ random elements of a convex hull approximates any point of it with error about $1/\sqrt N$, whatever the dimension.`,
    price: T`Barron's class is small and its constant can grow with the dimension: dimension-free rates trade smoothness for other structure.`,
  };
  K.gd = {
    descent: T`For an $L$-smooth function a gradient step with $\eta\le1/L$ lowers the loss by at least $\frac\eta2\|\nabla f\|^2$: the descent lemma.`,
    convex: T`For convex $L$-smooth functions gradient descent with $\eta=1/L$ gives $f(x_k)-f^\star\le L\|x_0-x^\star\|^2/(2k)$: the rate $1/k$.`,
    strong: T`With strong convexity the error shrinks by a factor $1-\mu/L$ per step: linear convergence, at a speed set by the condition number $\kappa=L/\mu$.`,
    pl: T`The Polyak–Łojasiewicz inequality, a large gradient wherever the loss is far from its minimum, gives linear convergence without convexity.`,
    step: T`Any step below $2/L$ lowers the loss; $1/L$ is safe, larger steps up to $2/L$ can be faster, and beyond $2/L$ gradient descent diverges on some quadratic.`,
  };
  K.momentum = {
    lower: T`No first-order method can beat about $\sqrt\kappa\ln(1/\varepsilon)$ steps on strongly convex problems, or the rate $1/k^2$ on convex ones, so gradient descent leaves room.`,
    heavy: T`Heavy ball adds inertia, $\beta(x_k-x_{k-1})$; on quadratics, with tuned constants, it needs about $\sqrt\kappa$ instead of $\kappa$ steps per digit of accuracy.`,
    nesterov: T`Nesterov's method takes the gradient at a look-ahead point and reaches the optimal rates: $O(1/k^2)$ for convex and $(1-1/\sqrt\kappa)^k$ for strongly convex functions.`,
    ode: T`As the step shrinks, Nesterov's method becomes the damped oscillator $\ddot X+\frac3t\dot X+\nabla f(X)=0$, whose friction fades like $3/t$.`,
    practice: T`With noisy gradients the advantage of acceleration largely disappears; in practice momentum is an exponential average of gradients that smooths the noise.`,
  };
  K.sgd = {
    algorithm: T`SGD steps along the gradient of a random minibatch: an unbiased estimate of the full gradient whose variance falls like $1/b$ with the batch size $b$.`,
    'one-step': T`In expectation an SGD step lowers the loss as a gradient step would, minus a noise term of order $\eta^2L\sigma^2$.`,
    floor: T`With a constant step, SGD converges linearly only down to a noise floor of order $\eta L\sigma^2/\mu$; decreasing steps remove the floor, more slowly.`,
    interpolation: T`When the model interpolates, the gradient noise vanishes at the minimizer, and SGD with a constant step converges linearly all the way.`,
    cost: T`In one pass over the data SGD takes $n$ steps where gradient descent takes one, which wins whenever moderate accuracy is enough.`,
  };
  K.saddles = {
    kinds: T`A stationary point is a minimum, a maximum or a saddle according to the signs of the Hessian's eigenvalues; a strict saddle has a negative one.`,
    linear: T`Near a saddle, the component along a negative-curvature direction grows by $1+\eta|\lambda|$ per step, so gradient descent escapes unless it starts exactly on the stable manifold.`,
    manifold: T`From a random start, gradient descent with $\eta<1/L$ converges to a strict saddle with probability zero.`,
    speed: T`Escaping can still be slow; perturbed gradient descent finds an approximate second-order point in about as many steps as it takes to find a small gradient.`,
    landscape: T`For several non-convex problems every local minimum is global; for networks this is known only in special cases, such as deep linear networks.`,
  };
  K.vc = {
    why: T`The algorithm looks at the data, so the bound must hold for every predictor of the class at once: uniform convergence.`,
    finite: T`For a finite class of $N$ predictors, a union bound gives a gap of about $\sqrt{\ln(N/\delta)/n}$ between risk and training error, uniformly over the class.`,
    shatter: T`The VC-dimension is the largest number of points the class can label in every possible way; it takes the place of $\ln N$ for infinite classes.`,
    bound: T`With VC-dimension $d$ the gap between risk and training error is of order $\sqrt{d\ln n/n}$ for every hypothesis, by symmetrization and a union bound.`,
    networks: T`A ReLU network with $W$ weights and $L$ layers has VC-dimension of order $WL\log W$, far more than the number of training examples for modern networks.`,
  };
  K.rademacher = {
    definition: T`Rademacher complexity measures how well a class can correlate with random signs on the sample: how well it fits pure noise.`,
    bound: T`With probability $1-\delta$ every function's risk is at most its empirical risk plus twice the Rademacher complexity plus $\sqrt{\ln(1/\delta)/2n}$.`,
    calculus: T`Rademacher complexities obey a small calculus: scaling, sums, convex hulls that cost nothing, and Lipschitz compositions that contract.`,
    linear: T`For linear functions with $\|w\|\le B$ on data with $\|x\|\le C$ the complexity is at most $BC/\sqrt n$, whatever the dimension.`,
    networks: T`For two-layer networks the complexity is controlled by norms of the weights, not by the width.`,
  };
  K.pacbayes = {
    setup: T`PAC-Bayes bounds a randomized predictor: a posterior $Q$ over weights, compared with a prior $P$ chosen before seeing the data.`,
    bound: T`With probability $1-\delta$, for all posteriors at once, the expected risk exceeds the expected training error by about $\sqrt{(\mathrm{KL}(Q\|P)+\ln(n/\delta))/2n}$.`,
    proof: T`The proof is a change of measure, $\mathbb E_Q\phi\le\mathrm{KL}(Q\|P)+\ln\mathbb E_Pe^\phi$, which turns a bound under the prior into one under any posterior.`,
    cases: T`A point mass gives Occam's razor, tighter bounds for hypotheses the prior favors; Gaussians around trained weights give a divergence that rewards small and robust weights.`,
    nonvacuous: T`Flat minima tolerate wide posteriors, which keep the divergence small; optimizing the bound gave the first non-vacuous bounds for deep networks.`,
  };
  K.rethinking = {
    experiment: T`Standard networks fit random labels and random pixels perfectly, with the same architecture and training that generalize on true labels.`,
    'rules-out': T`Any bound that depends only on the class and the sample size must be vacuous for such networks, so explanations must involve the data and the algorithm.`,
    implicit: T`When many predictors fit the data the algorithm chooses: gradient descent from zero on least squares finds the minimum-norm interpolant.`,
    double: T`Test error can fall again past the interpolation threshold: double descent, and benign overfitting when the noise spreads over many unimportant directions.`,
    beyond: T`Stability, compression, PAC-Bayes and margins bring the algorithm and the data into bounds where uniform convergence fails.`,
    paper: T`Read Zhang et al. (2017) end to end: what was run, what it shows, and what it does not.`,
  };

  /* ---------- Parts V and VI ---------- */
  K.architectures = {
    symmetry: T`Building a known symmetry of the task into the network, as equivariance or invariance, keeps only the functions that respect it, so less data is needed.`,
    conv: T`A linear map that commutes with every cyclic shift is a convolution: translation equivariance and weight sharing are the same thing.`,
    resnet: T`A residual network adds each block to its input, $x+F_\ell(x)$; with small branches it is bi-Lipschitz, so signals and gradients keep their size through depth.`,
    rnn: T`A recurrent network reuses one set of weights at every step, and gradients across $k$ steps scale like $(\gamma\|W\|)^k$: they vanish or explode.`,
    attention: T`Self-attention mixes every token with every other through weights computed from the tokens themselves, and it is equivariant to reordering the tokens.`,
    gnn: T`Message passing updates each node from the multiset of its neighbors' states, and is at most as powerful as the Weisfeiler–Leman test.`,
  };
  K.dynamics = {
    flows: T`A residual network is Euler's method for an ODE $\dot x=f(x,\theta(t))$; as depth grows with smaller steps, it approaches the flow of that ODE.`,
    lyapunov: T`A Lyapunov function, positive with a negative derivative along trajectories, certifies stability without solving the equation.`,
    pinn: T`A physics-informed network minimizes the residual of the equation at sampled points; for stable equations a small residual guarantees a small error.`,
    zubov: T`Zubov's equation characterizes the whole region of attraction by a PDE, which a network can be trained to solve.`,
    safety: T`Control Lyapunov and barrier functions certify a learned controller: one proves convergence, the other that the state never leaves the safe set.`,
  };
  K.rl = {
    mdp: T`A Markov decision process has states, actions, transition probabilities, rewards and a discount; the goal is a policy with the largest expected discounted return.`,
    bellman: T`The Bellman operator is a $\gamma$-contraction in the sup norm, so value iteration converges geometrically to the unique optimal value.`,
    pg: T`The log-derivative identity turns the gradient of the expected return into an expectation that can be sampled, $\nabla J=\mathbb E[\nabla\log\pi_\theta\cdot\text{return}]$.`,
    approx: T`Fitting values with errors $\varepsilon$ costs at most $\varepsilon/(1-\gamma)$ in the limit, but bootstrapping, off-policy data and function approximation together can diverge: the deadly triad.`,
    lqr: T`For linear dynamics and quadratic cost the optimal controller is linear, $u=-Kx$, with $K$ from the Riccati equation: control solved in closed form.`,
  };
  K.verify = {
    adversarial: T`Small crafted perturbations can flip a network's prediction; for a linear classifier the smallest one is the distance to the decision boundary.`,
    lipschitz: T`A margin $m(x)$ and a Lipschitz constant $L$ of the score differences certify that no perturbation with $\|\delta\|<m(x)/L$ changes the prediction.`,
    ibp: T`Interval bound propagation pushes a box of inputs through the network layer by layer; its bounds are sound but grow looser with depth.`,
    exact: T`Exact verification of a ReLU network can be written as a mixed-integer program: exact, but NP-hard in general.`,
    closedloop: T`Verifying a learned controller means proving a property of the closed loop, such as a Lyapunov decrease, over a whole region; the proof is about the model, not the real system.`,
  };
  K.ntk = {
    kernels: T`Training only the last layer of a network is a kernel method with the random features of the layers below; with infinitely many features the kernel is fixed.`,
    ntk: T`The neural tangent kernel $\Theta(x,x')=\nabla_\theta f(x)\cdot\nabla_\theta f(x')$ says how a gradient step on one input moves the output on another.`,
    width: T`In a wide network each weight moves by about $1/\sqrt m$, so the kernel at initialization concentrates and stays nearly fixed during training.`,
    lazy: T`Lazy training behaves like its linearization and learns no features; feature learning needs scalings in which the weights move appreciably.`,
  };
  K.implicit = {
    minnorm: T`On underdetermined least squares, gradient descent from $w_0$ converges to the interpolant closest to $w_0$: the minimum-norm one when it starts at zero.`,
    margin: T`On separable data with the logistic loss the weights grow without bound, but their direction converges to the maximum-margin separator, slowly, like $1/\log t$.`,
    geometry: T`Mirror descent finds the interpolant closest in its own Bregman divergence: the algorithm's geometry decides which minimizer you get.`,
    diagonal: T`In a diagonal linear network $w=u\odot u-v\odot v$, small initialization pushes gradient descent toward sparse solutions and large initialization toward minimum $\ell_2$ norm.`,
    flat: T`Gradient descent with step $\eta$ cannot stay in minima sharper than $2/\eta$, so larger steps select flatter minima.`,
  };
  K.init = {
    forward: T`At initialization the variance of the signal follows a one-dimensional map from layer to layer; it must settle at a fixed point that is neither zero nor infinite.`,
    backward: T`Gradients obey a similar recursion backward, multiplied by about $\sigma_w^2\,\mathbb E\phi'(z)^2$ per layer; at criticality that factor is 1.`,
    chaos: T`Correlations between inputs evolve too: in the ordered phase inputs become alike, in the chaotic phase they decorrelate, and training works best at the edge between.`,
    norm: T`Normalization layers fix each pre-activation's mean and variance whatever the scale of the weights, removing much of the sensitivity to initialization.`,
  };
  K.diffusion = {
    likelihood: T`Maximum likelihood minimizes $\mathrm{KL}(p_{\mathrm{data}}\|p_\theta)$; the difficulty is computing $p_\theta$, normalizing constant included.`,
    vae: T`A variational autoencoder maximizes the evidence lower bound: reconstruction quality minus the divergence of the encoder's distribution from the prior.`,
    gan: T`A GAN trains a generator against a discriminator; against the optimal discriminator the generator minimizes the Jensen–Shannon divergence.`,
    score: T`The score $\nabla\log p$ needs no normalizing constant, Langevin dynamics driven by it samples from $p$, and denoising teaches it.`,
    diffusion: T`A diffusion model learns the score of the data blurred by noise at every level, then runs the noising process backward to turn noise into samples.`,
  };

  /* ---------- Parts VII and VIII ---------- */
  K.meanfield = {
    scalings: T`Scaling a wide two-layer network by $1/\sqrt m$ keeps it in the lazy kernel regime; scaling by $1/m$ lets every unit move by order one, the mean-field regime, where features are learned.`,
    particles: T`In the mean-field limit the units are particles whose distribution follows a Wasserstein gradient flow of the risk.`,
    convexity: T`The risk is convex in the distribution of the units, though not in their parameters, which is why global convergence can be proved in the mean-field limit.`,
    mup: T`The maximal update parametrization scales initialization and step sizes with width so that every layer learns features at any width, and good hyperparameters carry over from small models to large ones.`,
    features: T`Learned features can beat every fixed kernel: for targets that depend on a few directions of a high-dimensional input, kernels need far more samples than a trained network.`,
  };
  K.rmt = {
    mp: T`When $d/n\to\gamma$, the eigenvalues of a sample covariance spread over the Marchenko–Pastur interval $[(1-\sqrt\gamma)^2,(1+\sqrt\gamma)^2]$ even though the true covariance is the identity.`,
    spike: T`A planted direction of strength $\beta$ shows up as an outlier eigenvalue only when $\beta>\sqrt\gamma$; below that threshold PCA sees nothing of it: the BBP transition.`,
    ridge: T`In high dimensions the risk of ridge regression has an exact limit; without regularization it peaks at $d=n$, and the best ridge removes the peak.`,
    benign: T`Fitting noise is harmless when the covariance has many small directions to absorb it: the minimum-norm interpolant then generalizes, which is benign overfitting.`,
  };
  K.adaptive = {
    precond: T`Preconditioning rescales the problem so that its condition number shrinks; on a quadratic, gradient descent with preconditioner $P$ runs at the rate set by the spectrum of $PH$.`,
    adagrad: T`AdaGrad divides each coordinate's step by the root of its summed squared gradients, which gives regret bounds that adapt to sparse or uneven gradients.`,
    adam: T`Adam combines momentum with RMSProp's per-coordinate scaling by recent gradient size, which makes it invariant to rescaling each coordinate's gradients.`,
    schedules: T`Gradient noise sets how close SGD gets to the minimum, so lowering the step late in training, or raising the batch size, reaches a lower loss.`,
  };
  K.scaling = {
    laws: T`Test loss falls as a power law in parameters, data and compute over many orders of magnitude, down to an irreducible loss.`,
    compute: T`With compute $C\approx6ND$ fixed, the loss is smallest when parameters and data grow together; in the Chinchilla fit, roughly in proportion, about 20 tokens per parameter.`,
    theory: T`Power laws arise when a task is a sum of many parts whose importance itself follows a power law, such as a covariance spectrum that decays like one.`,
    practice: T`Scaling laws are fitted on small runs and extrapolated, so the form of the fit, its irreducible term and the noise in small runs decide how far it can be trusted.`,
  };
  K.definable = {
    structures: T`In an o-minimal structure every definable subset of the line is a finite union of points and intervals: geometry without wild sets.`,
    tame: T`Definable functions of one variable are piecewise monotone and continuous with finitely many pieces, and definable sets split into finitely many cells.`,
    activations: T`Every common activation, from ReLU and the sigmoid to GELU and SiLU, is definable in an o-minimal structure, so networks built from them are tame.`,
    learnability: T`Classes of definable networks have finite VC-dimension and are learnable, while a single sine unit with one parameter has infinite VC-dimension.`,
    training: T`Tame losses satisfy the Kurdyka–Łojasiewicz inequality, so bounded gradient trajectories converge to a single critical point.`,
  };
  K.circuits = {
    basics: T`A circuit is a directed acyclic graph of gates; its size counts gates and its depth the longest path, and a network is a circuit whose gates are units.`,
    gates: T`Each gate of the usual bases is a small ReLU network, so a circuit compiles into a network of comparable size and depth.`,
    minplus: T`ReLU networks compute min-plus formulas exactly, so shortest paths and sorting become exact networks of polynomial size.`,
    numerics: T`Iterative numerical algorithms are deep circuits with one layer per iteration, so their accuracy against iterations becomes a network's accuracy against depth.`,
    surgery: T`Compilation theorems say that network size follows algorithmic complexity: a function computable with few operations is approximated by a small network.`,
  };
  K.regularity = {
    universal: T`Universality needs the size to grow with the accuracy: definable networks of a fixed size cannot approximate every continuous function.`,
    continuous: T`For merely continuous or Hölder targets depth improves the exponent: deep ReLU networks reach rates that shallow ones cannot.`,
    besov: T`Free knots adapt to singularities: packing knots near the singularity of $x^\alpha$ restores the rate that uniform knots lose, which Besov spaces measure.`,
    analytic: T`Analytic functions are approximated by deep ReLU networks with error decaying exponentially in a root of the size, as for polynomials.`,
    complexity: T`Smoothness is not the right measure: $\sqrt x$ is rough at 0 but compresses well, a Brownian path is incompressible, and network size tracks this algorithmic complexity.`,
  };

  /* ---------- Part IX, the network families ---------- */
  K.convnets = {
    fourier: T`Every convolution is diagonal in the Fourier basis: it multiplies frequency $k$ by $\hat w_k$, so a filter is described by its frequency response, and stacking filters multiplies their responses.`,
    receptive: T`Strides and dilations make the receptive field grow geometrically with depth, but the effective receptive field of a stack is close to a Gaussian whose width grows only like $\sqrt L$.`,
    aliasing: T`Subsampling folds high frequencies onto low ones; blurring before the stride, as average pooling does, removes what would fold.`,
    scattering: T`Recognition needs stability to small deformations, which the Fourier modulus lacks; the wavelet scattering transform is nonexpansive, nearly translation-invariant and stable to deformations.`,
    groups: T`A linear map that commutes with a group's action is a group convolution, and building a symmetry into the network can provably save training samples.`,
  };
  K.sequence = {
    gates: T`A gate opens an identity path through time: where the update gate is near 0 the step's Jacobian is near the identity, so gradients survive many steps instead of shrinking like $(\gamma\|W\|)^k$.`,
    computation: T`With exact rational weights a recurrent network can simulate any Turing machine, storing a stack in the digits of one number; with $b$ bits per unit it is only a finite automaton.`,
    memory: T`A linear recurrence is a causal convolution whose kernel is a sum of $m$ exponentials, so its memory fades exponentially and slowly decaying memory needs many states: the curse of memory.`,
    ssm: T`State space models choose the state matrix so the state remembers well: HiPPO keeps a polynomial summary of the whole past, S4 trains it as a long convolution, and Mamba lets the input decide what to keep.`,
    scan: T`Steps of a linear recurrence compose associatively, so a parallel scan computes all states in $O(\log T)$ rounds, which a nonlinear recurrence cannot do.`,
  };
  K.transformers = {
    kernel: T`Softmax attention is kernel smoothing: each output is a weighted average of the values, with weights from an exponential kernel between the query and the keys.`,
    positions: T`Attention ignores order, so positions must be put in; rotary embeddings rotate queries and keys so that the scores depend only on relative positions.`,
    depth: T`Pure attention averages tokens and collapses them together exponentially fast with depth; residual connections and normalization keep them apart.`,
    incontext: T`A transformer can learn from its prompt without changing its weights: one layer of linear attention carries out one step of gradient descent on the examples in its context.`,
    limits: T`Self-attention of fixed depth has proven limits, such as parity; replacing the softmax by a feature map turns causal attention into a linear-time recurrence.`,
  };
  K.graphs = {
    aggregation: T`A message-passing layer sees a multiset of neighbor states; summing can be injective on multisets, while the mean and the max cannot, which is why GIN sums.`,
    power: T`Message passing is no stronger than the Weisfeiler–Leman test, so it cannot tell apart two regular graphs of the same degree and size; higher-order networks, subgraphs and positional encodings go further.`,
    spectral: T`Spectral filters act on the eigenvalues of the graph Laplacian; a polynomial filter of degree $K$ only reaches $K$ hops, and the GCN layer is a low-pass filter.`,
    oversmoothing: T`Repeated propagation converges geometrically to the top eigenvector, so a deep graph network makes all node features alike unless it keeps a path back to the input.`,
    oversquashing: T`Information from $r$ hops away passes through few paths: a node's sensitivity to a distant input is bounded by the walks between them, so bottlenecks block long-range signals.`,
  };
  K.operators = {
    learning: T`Operator learning approximates maps between functions, and Chen and Chen (1995) showed that a branch network times a trunk network approximates any continuous operator on a compact set.`,
    deeponet: T`A DeepONet's output lies in the span of its $p$ trunk functions, so its error is at least the variance in the directions it leaves out: the limit of a linear decoder.`,
    fno: T`The Fourier neural operator learns multipliers on Fourier modes, so the same weights work at every resolution; for the heat equation a single Fourier layer is exact.`,
    complexity: T`For general Lipschitz operators the size needed can grow exponentially in a power of $1/\epsilon$, the curse of parametric complexity, so good rates need structure in the operator.`,
    physics: T`A physics-informed network needs no solution data, only the residual of the equation at sampled points; choosing a method trades data, resolution and the structure of the problem.`,
  };

  /* ---------- the Generations page: three key ideas per lineage ---------- */
  App.lineageKeys = {
    classifiers: [
      T`A classifier is a boundary, and each generation shaped it differently: a line (Fisher, logistic regression, the perceptron), a maximal margin in a kernel space, boxes and votes (trees, forests, boosting), then features learned by a network.`,
      T`The big jumps came from letting the data shape the features: hidden layers in 1986, then deep convolutional networks once GPUs and large labeled datasets arrived in 2012.`,
      T`Pretraining moved the work before the task: CLIP classifies by matching an image to written labels, and TabPFN predicts from the table in its context, with no training on the new task.`],
    optimizers: [
      T`Every optimizer here is gradient descent with a better step: momentum averages past gradients, adaptive methods rescale each coordinate, and curvature methods precondition with an estimate of the Hessian.`,
      T`Adam combined momentum with per-coordinate scaling; the next generation repaired its convergence proof (AMSGrad) and its weight decay (AdamW).`,
      T`The newest methods precondition whole weight matrices (Shampoo, Muon), use cheap curvature (Sophia) or keep only signs (Lion), to train large models with fewer steps or less memory.`],
    networks: [
      T`Each architecture wires an assumption about the data into the network: locality and translation for images, order for sequences, relations for graphs.`,
      T`Very deep networks needed clear paths for the gradient: gates in LSTMs, skip connections in ResNets, and the residual stream of transformers.`,
      T`Attention replaced fixed wiring by mixing that depends on the data; state space models and mixtures of experts trade some of its flexibility for linear cost or sparse compute.`],
    generative: [
      T`Every generative model needs a way to match samples to data without the normalizing constant: an energy, a variational bound, a discriminator, an exact change of variables, or the score.`,
      T`GANs gave sharp samples but unstable training; diffusion models learn the score at every noise level with a simple regression loss, and train stably.`,
      T`Latent diffusion, consistency models and flow matching attack the cost of sampling: a smaller space to denoise in, one-step generation, and straighter paths.`],
    ingredients: [
      T`Activations, initializations and normalizations serve one goal: keep signals and gradients at a healthy scale through many layers.`,
      T`An initialization is matched to an activation: variance $1/n$ for tanh-like units, $2/n$ for ReLU; normalization layers then hold the scale during training.`,
      T`Today's defaults (pre-normalization, RMSNorm, SwiGLU, $\mu$P) let very deep and very wide models train stably, and let hyperparameters transfer across sizes.`],
    generalization: [
      T`Classical bounds count capacity (VC dimension, Rademacher complexity) and predict that huge networks overfit; networks that fit random labels showed such bounds cannot explain deep learning.`,
      T`The newer explanations depend on the data and on training: margins and norms, PAC-Bayes bounds around the trained weights, and the implicit bias of gradient descent.`,
      T`Double descent and benign overfitting show that fitting noisy data exactly can still predict well, and scaling laws measure how the test loss falls with model and data size.`],
    approximation: [
      T`Existence came first: polynomials, then networks with any non-polynomial activation, approximate every continuous function on a compact set.`,
      T`Rates came next: a target with $s$ derivatives in $d$ dimensions needs about $\epsilon^{-d/s}$ parameters, the curse of dimensionality, while Barron's class of functions escapes it.`,
      T`Depth changes the count: deep ReLU networks need exponentially fewer units for some functions, and special activations or algorithmic structure can do better still.`],
    rl: [
      T`Reinforcement learning estimates how good states and actions are: dynamic programming does it with a model, temporal-difference learning and Q-learning from samples.`,
      T`Neural networks let values and policies scale (TD-Gammon, DQN, AlphaGo), and stabilized updates (target networks, PPO) made them trainable.`,
      T`Planning with a learned model (MuZero) and learning from human preferences (RLHF, DPO) are the newest steps; DPO turns preference learning into a supervised loss.`],
  };
})();
