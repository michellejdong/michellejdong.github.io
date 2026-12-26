/* Part VII: advanced topics, beyond the published outline. Four units that go further than Parts V and VI but stay
   general: mean-field networks and feature learning, random matrices and benign overfitting, adaptive optimizers,
   and scaling laws. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;
  App.parts.push({ id: 'advanced', n: 'VII', title: 'Advanced topics', beyond: true,
    outline: 'Not in the published outline. Advanced but general topics that build on Parts I to VI',
    blurb: 'Mean-field networks and feature learning, random matrices and benign overfitting, adaptive optimizers and their schedules, and scaling laws.' });

  /* ------------------------------------------------------------------ 23 */
  App.units.push({
    id: 'meanfield', n: 23, part: 'advanced', minutes: 80,
    title: 'Mean-field networks and feature learning',
    blurb: 'Scale a wide network so that its units move: gradient descent becomes a flow of a distribution of units, and the risk is convex in that distribution. The parametrization decides whether a wide network learns features, and whether a learning rate tuned on a small model works on a large one.',
    goals: [
      'Write a two-layer network as an average over its units and compare the NTK and mean-field scalings.',
      'Derive the particle dynamics of gradient descent and state its limit, a Wasserstein gradient flow.',
      'Explain why the risk is convex in the distribution of units and what the global convergence theorem assumes.',
      'State the dynamical dichotomy and describe the maximal update parametrization and hyperparameter transfer.',
      'Give an example where learned features need polynomially fewer samples than any fixed kernel.'],
    sections: [
      { id: 'scalings', title: 'Two ways to make a network wide', body: T`
Unit 19 scaled a wide two-layer network by $1/\sqrt m$ and found that its units barely move: training is a kernel method. Here is the family of scalings that contains it:
$$\underbrace{f_m(x)}_{\text{network}}=\underbrace{\frac1{m^{\alpha}}}_{\text{output scale}}\sum_{j=1}^m\underbrace{a_j\,\sigma(w_j\cdot x)}_{\varphi(\theta_j;\,x),\ \theta_j=(a_j,w_j)}.$$
For $\alpha=\frac12$ the output is of order 1 at initialization by the central limit theorem. For $\alpha=1$ it is an average,
$$f_m(x)=\int\varphi(\theta;x)\,d\rho_m(\theta),\qquad\underbrace{\rho_m=\frac1m\sum_{j=1}^m\delta_{\theta_j}}_{\text{empirical distribution of the units}},$$
which tends to 0 at a random initialization with mean-zero output weights, and to $\int\varphi\,d\rho$ for any limiting distribution $\rho$ of units. This is the **mean-field** scaling. A network is then a point $\rho$ in the space of probability distributions on parameters, the same object as the integral representations of Barron (Unit 6).

How far do the units move? Suppose the step size is chosen so that the output changes at a rate that does not depend on $m$.

:::thm Proposition | how far the units move
With the output scale $m^{-\alpha}$ and gradients of the loss of order 1, the step size $\eta\,m^{2\alpha-1}$ makes the output change by order $\eta$ per step, whatever $m$ is. Each unit then moves by order $\eta\,m^{\alpha-1}$ per step: by $m^{-1/2}$ in the NTK scaling, so that the features freeze as $m\to\infty$, and by order 1 in the mean-field scaling, so that they keep moving.
:::

:::proof Proof
The gradient of the loss with respect to $\theta_j$ is $m^{-\alpha}$ times a quantity of order 1, so one step moves $\theta_j$ by $\eta m^{2\alpha-1}\cdot m^{-\alpha}=\eta m^{\alpha-1}$ times order 1. The output changes by $\sum_jm^{-\alpha}\nabla_\theta\varphi(\theta_j;x)\cdot\Delta\theta_j$, a sum of $m$ terms each of order $m^{-\alpha}\cdot\eta m^{\alpha-1}=\eta/m$, that is of order $\eta$.
:::

This is a scaling argument, and the figure checks it: train the same data at widths from 16 to 1024 and measure how far the units travel.

:::fig scalings
How far the units of a two-layer network move during training, against its width, in the NTK scaling $1/\sqrt m$ and the mean-field scaling $1/m$, with step sizes that keep the output changing at the same rate.
:::
` },
      { id: 'particles', title: 'Units as interacting particles', body: T`
Write the population risk as a function of the distribution of units,
$$\underbrace{R(\rho)}_{\text{risk}}=\frac12\,\mathbb E\bigl(f_\rho(X)-Y\bigr)^2,\qquad f_\rho(x)=\int\varphi(\theta;x)\,d\rho(\theta).$$
Its **first variation**, the change in risk from adding a little mass at $\theta$, is
$$\underbrace{V(\theta;\rho)}_{\text{potential}}=\mathbb E\bigl[\underbrace{(f_\rho(X)-Y)}_{\text{residual}}\,\varphi(\theta;X)\bigr].$$
The gradient of the risk with respect to one unit is $\frac1m\nabla_\theta V(\theta_j;\rho_m)$. So gradient descent with step size $\eta m$ moves each unit down the potential,
$$\theta_j\leftarrow\theta_j-\eta\,\nabla_\theta V(\theta_j;\rho_m),$$
and the potential depends on all the units through $\rho_m$. The units are interacting particles: each sees the others only through the residual.

:::thm Theorem | the mean-field limit
Let $\varphi$ be smooth with bounded derivatives (a smooth activation, bounded data), start the units independently from a distribution $\rho_0$, and let the step size tend to 0 with time $t=k\eta$. As $m\to\infty$ the empirical distribution $\rho_m(t)$ converges to the solution of
$$\underbrace{\partial_t\rho_t}_{\text{change of the distribution}}=\underbrace{\nabla_\theta\cdot\bigl(\rho_t\,\nabla_\theta V(\theta;\rho_t)\bigr)}_{\text{mass flows down the potential}},$$
the **Wasserstein gradient flow** of $R$, and $R(\rho_m(t))\to R(\rho_t)$ uniformly on bounded time intervals (Mei, Montanari and Nguyen, 2018; Chizat and Bach, 2018; Rotskoff and Vanden-Eijnden, 2018; Sirignano and Spiliopoulos, 2020).
:::

The equation says that each bit of mass moves with velocity $-\nabla_\theta V$, which is what the particles do. At finite width the distance to the limit is of order $1/\sqrt m$, the fluctuation of an average of $m$ independent units. Noisy SGD adds a diffusion term, and then the flow minimizes $R(\rho)$ plus a multiple of the negative entropy of $\rho$, a strictly convex problem with a unique minimizer (Mei, Montanari and Nguyen, 2018).

:::clip u23-particles
Watch a cloud of particles flow toward three targets as the risk falls.
:::

The figure under Play draws every unit of a small network before and after training, in both scalings: in one the units stay where they started, in the other they travel to where the target bends.
` },
      { id: 'convexity', title: 'Convex in the right coordinates', body: T`
The loss of a network is not convex in its weights (Unit 2). It is convex in the distribution of its units.

:::thm Proposition | the risk is convex in the distribution
For the squared loss, $R\bigl((1-s)\rho+s\rho'\bigr)\le(1-s)R(\rho)+sR(\rho')$ for all distributions $\rho,\rho'$ and $s\in[0,1]$. If the output weight $a$ can take any real value, a minimizer $\rho^\star$ satisfies
$$\underbrace{\mathbb E\bigl[(f_{\rho^\star}(X)-Y)\,\sigma(w\cdot X)\bigr]=0}_{\text{the residual is orthogonal to every possible unit}}\quad\text{for every }w,$$
so if the units $\sigma(w\cdot x)$ span a dense set of functions (Unit 3), the residual is zero.
:::

:::proof Proof
$f_\rho$ is linear in $\rho$ and $u\mapsto\frac12(u-y)^2$ is convex, so $R$ is convex along segments of distributions. At a minimizer, moving a little mass to a unit with output weight $a$ changes the risk at the rate $V(\theta)-\int V\,d\rho^\star$, with $V(\theta)=a\,\mathbb E[(f_{\rho^\star}(X)-Y)\sigma(w\cdot X)]$ linear in $a$. If the expectation were not zero, a large $a$ of the right sign would make the rate negative.
:::

Convexity in $\rho$ does not make gradient descent easy: the flow moves mass continuously and cannot teleport it to where it is needed. The global convergence theorem needs mass in every direction from the start.

:::thm Theorem | global convergence
Let the units be 2-homogeneous in their parameters, like $\varphi(\theta;x)=a\,\mathrm{ReLU}(w\cdot x)$, and let the initial distribution be spread over all directions: its support separates the origin from infinity, as a sphere centred at the origin does. If the Wasserstein gradient flow $\rho_t$ converges as $t\to\infty$, its limit minimizes $R$ (Chizat and Bach, 2018).
:::

The theorem does not say that the flow converges, or how fast, and it is a statement about infinite width. It is still the cleanest explanation of why wide networks whose features move find global minima: the network is a convex problem in disguise, and the spread of the initial units keeps gradient descent from missing a direction.
` },
      { id: 'mup', title: 'The maximal update parametrization', body: T`
In a deep network the same question arises for every layer: as the width grows, which layers' features move, and does training stay stable? Yang and Hu (2021) consider all **abc-parametrizations** of a multilayer perceptron: each weight matrix is a width power $m^{-a_\ell}$ times trainable weights initialized at standard deviation $m^{-b_\ell}$, trained with learning rate $\eta\,m^{-c}$.

:::thm Theorem | dynamical dichotomy
Among the abc-parametrizations of a multilayer perceptron trained by SGD, every parametrization whose infinite-width limit is stable and nontrivial either learns features or is described by a kernel, not both. The standard and NTK parametrizations give kernel limits. The **maximal update parametrization** (μP) gives the limit in which every layer's features change by order 1 (Yang and Hu, 2021).
:::

For a two-layer network μP is the mean-field scaling. For deeper networks it initializes the output layer smaller than usual, at variance $1/m^2$ instead of $1/m$, and scales the learning rates of the input and output layers with the width so that every layer's update is as large as stability allows.

The practical consequence is **hyperparameter transfer**. In the standard parametrization the best learning rate shrinks as the width grows, so a learning rate tuned on a small model is wrong for a large one. In μP the best learning rate converges as the width grows, so it can be tuned on a narrow model and copied (Yang et al., 2022).

:::fig mup
Training loss after ten steps against the learning rate, at three widths, in the standard, NTK and maximal update parametrizations, and how much the first layer's weights change.
:::

:::table widenets
` },
      { id: 'features', title: 'What learned features buy', body: T`
Kernel methods with a kernel fixed in advance, including networks in the lazy regime, cannot adapt their features to the target. For some targets that costs a polynomial factor in samples.

Take inputs $x\sim\mathcal N(0,I_d)$ and a target that depends on one unknown direction $u$: $y=g(u\cdot x)+\text{noise}$, a **single-index model**. Expand $g$ in Hermite polynomials; its **information exponent** $k^\star$ is the index of its first nonzero Hermite coefficient, and its degree $k$ the index of the last.

:::thm Theorem | kernels against learned features
1. With $n\le d^{\,\ell+1-\delta}$ samples, kernel ridge regression with a rotation-invariant kernel, including the NTK and random features with many features, fits only the part of the target of degree at most $\ell$: a target of degree $k$ needs about $d^{\,k}$ samples (Ghorbani, Mei, Misiakiewicz and Montanari, 2021, for inputs on the sphere).
2. Online SGD on a single neuron $\sigma(w\cdot x)$ with matching link recovers $u$ from about $d^{\,k^\star-1}$ samples when $k^\star\ge3$, $d\log d$ when $k^\star=2$ and $d$ when $k^\star=1$ (Ben Arous, Gheissari and Jagannath, 2021). Once $u$ is found, fitting $g$ is a problem in one dimension.
:::

For $g=\mathrm{He}_1+\mathrm{He}_4$, say, a fixed kernel needs about $d^{\,4}$ samples, while a method that learns the direction needs about $d$. Separations of this kind live in the mean-field and μP regimes and cannot happen in the lazy one, which is why the parametrization matters for more than speed.
` },
    ],
    demos: ['particles'],
    takeaways: [
      'With output scale 1/m the units move by order 1 during training, and the network is an average over a distribution of units: the mean-field scaling.',
      T`Gradient descent on the units is a particle system; as $m\to\infty$ it becomes the Wasserstein gradient flow of a risk that is convex in the distribution.`,
      'Homogeneous units spread over all directions converge, if they converge at all, to a global minimizer; the theory does not yet give rates.',
      'Every stable wide parametrization learns features or is a kernel method, not both; μP learns features in every layer and lets learning rates transfer across widths.',
      'Learned features can need polynomially fewer samples than any fixed kernel, for example on functions of one hidden direction.'],
    read: [['mei18', 'The mean-field limit as a Wasserstein gradient flow, with noise as entropy.'], ['chizat18', 'Global convergence for homogeneous units spread over all directions.'], ['rotskoff18', 'Units as interacting particles, with the fluctuations at finite width.'], ['sirignano20', 'A law of large numbers for the units during training.'], ['chizat19', 'Lazy training, the regime this unit leaves.'], ['yanghu21', 'abc-parametrizations, the dynamical dichotomy and μP.'], ['yang22', 'Hyperparameter transfer with μP in practice.'], ['ghorbani21', 'What rotation-invariant kernels can and cannot learn in high dimension.'], ['benarous21', 'The information exponent and the sample complexity of online SGD.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 24 */
  App.units.push({
    id: 'rmt', n: 24, part: 'advanced', minutes: 80,
    title: 'Random matrices, PCA in high dimensions and benign overfitting',
    blurb: 'When the dimension grows with the number of samples, sample covariances stop converging to the truth. The Marchenko–Pastur law describes their spectrum, and it predicts when PCA can see a signal, where the peak of double descent comes from and how ridge removes it, and when fitting noise exactly does no harm.',
    goals: [
      'State the Marchenko–Pastur law and explain why a sample covariance is far from the truth when d/n is not small.',
      'Use the BBP transition to say when the top principal component carries information about a spike, and how much.',
      'Compute the limiting risk of ridge and ridgeless regression with isotropic features, and the best ridge penalty.',
      'State the effective-rank conditions for benign overfitting and explain the tail of the spectrum as an implicit ridge penalty.'],
    sections: [
      { id: 'mp', title: 'The Marchenko–Pastur law', body: T`
Let $x_1,\dots,x_n\in\mathbb R^d$ be independent $\mathcal N(0,I_d)$ and $\hat\Sigma=\frac1n\sum_ix_ix_i^\top$. For fixed $d$, $\hat\Sigma\to I$ as $n\to\infty$. Machine learning lives where $d$ grows with $n$.

:::thm Theorem | Marchenko and Pastur, 1967
As $n,d\to\infty$ with $d/n\to\gamma\in(0,\infty)$, the empirical distribution of the eigenvalues of $\hat\Sigma$ converges almost surely to the law $\mu_\gamma$ with density
$$\underbrace{p_\gamma(\lambda)}_{\text{density of eigenvalues}}=\frac{\sqrt{(\lambda_+-\lambda)(\lambda-\lambda_-)}}{2\pi\gamma\lambda}\ \text{ on }[\lambda_-,\lambda_+],\qquad\underbrace{\lambda_\pm=(1\pm\sqrt\gamma)^2}_{\text{edges of the bulk}},$$
together with an atom of mass $1-1/\gamma$ at 0 when $\gamma>1$. The entries need only be independent with mean 0 and variance 1.
:::

Every population eigenvalue is 1, yet the sample eigenvalues spread over $[(1-\sqrt\gamma)^2,(1+\sqrt\gamma)^2]$: for $\gamma=0.1$, ten samples per dimension, that is $[0.47,1.73]$, and the condition number of $\hat\Sigma$ is about 3.7. As $\gamma\to1$ the smallest eigenvalues approach 0. Under a fourth-moment condition the extreme eigenvalues converge to the edges too (Bai and Yin, 1993).

:::proof Proof of the first two moments
The mean eigenvalue is $\frac1d\,\mathbb E\,\mathrm{tr}\,\hat\Sigma=\frac1{dn}\sum_i\mathbb E\|x_i\|^2=1$. For the second moment,
$$\begin{aligned}\frac1d\,\mathbb E\,\mathrm{tr}\,\hat\Sigma^2&=\frac1{dn^2}\sum_{i,j}\mathbb E(x_i\cdot x_j)^2=\frac1{dn^2}\Bigl(\underbrace{n(d^2+2d)}_{i=j}+\underbrace{n(n-1)d}_{i\ne j}\Bigr)\\&=\frac{d+2}n+\frac{n-1}n\ \to\ 1+\gamma,\end{aligned}$$
so the eigenvalues have mean 1 and variance $\gamma$ in the limit: they do not concentrate unless $\gamma\to0$. The moment method computes all moments this way and identifies them as those of $\mu_\gamma$.
:::

:::fig mp
The eigenvalues of one sample covariance of Gaussian data against the Marchenko–Pastur density, for a ratio $d/n$ of your choice.
:::
` },
      { id: 'spike', title: 'PCA in high dimensions: the BBP transition', body: T`
Now plant a signal: $x\sim\mathcal N(0,\Sigma)$ with $\Sigma=I+\beta vv^\top$, one direction $v$ with extra variance $\beta$. Principal component analysis (Unit P5) estimates $v$ by the top eigenvector $\hat v$ of $\hat\Sigma$. In high dimensions it can fail completely.

:::thm Theorem | the BBP transition
As $n,d\to\infty$ with $d/n\to\gamma$, the largest eigenvalue of $\hat\Sigma$ converges to
$$\underbrace{\lambda_{\max}}_{\text{top sample eigenvalue}}\to\begin{cases}(1+\sqrt\gamma)^2,&\beta\le\sqrt\gamma\quad\text{(stuck at the edge of the bulk)},\\[2pt](1+\beta)\Bigl(1+\dfrac\gamma\beta\Bigr),&\beta>\sqrt\gamma\quad\text{(separates from it)},\end{cases}$$
and the top eigenvector satisfies $\langle\hat v,v\rangle^2\to0$ below the threshold and
$$\underbrace{\langle\hat v,v\rangle^2}_{\text{share of the signal}}\to\frac{1-\gamma/\beta^2}{1+\gamma/\beta}\qquad\text{above it}$$
(Baik, Ben Arous and Péché, 2005, for complex Gaussian data; Baik and Silverstein, 2006, and Paul, 2007, for real data and the eigenvector).
:::

:::clip u24-bbp
Watch the top eigenvalue leave the bulk once the signal passes the threshold.
:::

Three lessons. Below $\beta=\sqrt{d/n}$, PCA sees nothing: the spike hides in the bulk, however long one looks at one sample. Above it, the eigenvalue overstates the signal, $(1+\beta)(1+\gamma/\beta)>1+\beta$, which is why high-dimensional covariance estimators shrink sample eigenvalues. And even well above it, the top eigenvector carries only part of the signal. The figure under Play explores all three.
` },
      { id: 'ridge', title: 'Ridge, ridgeless and the peak', body: T`
Unit 14 showed the double descent curve of minimum-norm least squares. The Marchenko–Pastur law explains it, and shows how ridge regularization removes the peak.

Take $y=x\cdot\beta+\varepsilon$ with $x\sim\mathcal N(0,I_d)$, $\|\beta\|^2=r^2$, noise variance $\sigma^2$, and ridge regression $\hat\beta_\lambda=(X^\top X/n+\lambda I)^{-1}X^\top y/n$. As $\lambda\to0^+$ this is the minimum-norm least squares solution (Unit 20). Write $m(z)=\int\frac{d\mu_\gamma(s)}{s-z}$ for the Stieltjes transform of the Marchenko–Pastur law; for $\lambda>0$,
$$m(-\lambda)=\frac{\sqrt{(1-\gamma+\lambda)^2+4\gamma\lambda}-(1-\gamma+\lambda)}{2\gamma\lambda}.$$

:::thm Theorem | ridge in high dimensions
If $\beta$ is drawn uniformly from the sphere of radius $r$ and $n,d\to\infty$ with $d/n\to\gamma$, the excess risk $\mathbb E[(x\cdot\hat\beta_\lambda-x\cdot\beta)^2\mid X]$ converges to
$$\underbrace{R_\lambda(\gamma)}_{\text{excess risk}}=\underbrace{r^2\lambda^2\,m'(-\lambda)}_{\text{bias}}+\underbrace{\sigma^2\gamma\bigl(m(-\lambda)-\lambda\,m'(-\lambda)\bigr)}_{\text{variance}}.$$
As $\lambda\to0$ this gives $\sigma^2\frac{\gamma}{1-\gamma}$ for $\gamma<1$ and $r^2\bigl(1-\frac1\gamma\bigr)+\frac{\sigma^2}{\gamma-1}$ for $\gamma>1$, and $\lambda^\star=\gamma\sigma^2/r^2$ minimizes the risk at every $\gamma$ (Dobriban and Wager, 2018; Hastie, Montanari, Rosset and Tibshirani, 2022).
:::

:::proof Where the formula comes from
Conditionally on $X$, $\hat\beta_\lambda-\beta=-\lambda(\hat\Sigma+\lambda I)^{-1}\beta+(\hat\Sigma+\lambda I)^{-1}X^\top\varepsilon/n$, and the excess risk is $\|\hat\beta_\lambda-\beta\|^2$ for isotropic $x$. The bias term is $\lambda^2\beta^\top(\hat\Sigma+\lambda I)^{-2}\beta$, which for a random direction of $\beta$ is close to $r^2\lambda^2\frac1d\mathrm{tr}(\hat\Sigma+\lambda I)^{-2}\to r^2\lambda^2m'(-\lambda)$. The variance term is
$$\frac{\sigma^2}n\mathrm{tr}\bigl(\hat\Sigma(\hat\Sigma+\lambda I)^{-2}\bigr)=\sigma^2\frac dn\cdot\frac1d\mathrm{tr}\bigl((\hat\Sigma+\lambda I)^{-1}-\lambda(\hat\Sigma+\lambda I)^{-2}\bigr)\to\sigma^2\gamma\bigl(m(-\lambda)-\lambda m'(-\lambda)\bigr).$$
Both traces are integrals against the spectrum of $\hat\Sigma$, which converges to $\mu_\gamma$.
:::

At $\lambda\to0$ and $\gamma\to1$ the variance blows up because the smallest eigenvalues of $\hat\Sigma$ go to 0 and the inverse amplifies the noise along them. A penalty of order $\gamma\sigma^2/r^2$ keeps the inverse bounded, and the optimally tuned risk is increasing in $\gamma$, with no peak.

:::fig ridgeless
The limiting excess risk of ridge regression against $d/n$, for a penalty of your choice and for the best penalty, with averages over simulated data sets.
:::
` },
      { id: 'benign', title: 'When fitting noise is harmless', body: T`
With isotropic features the minimum-norm interpolant pays for the noise: its excess risk at $\gamma>1$ stays at least $\sigma^2/(\gamma-1)$. Benign overfitting needs anisotropy. Let $\lambda_1\ge\lambda_2\ge\dots$ be the eigenvalues of the covariance $\Sigma$ and define two **effective ranks** of its tail,
$$\underbrace{r_k(\Sigma)=\frac{\sum_{i>k}\lambda_i}{\lambda_{k+1}}}_{\text{tail mass over its top}},\qquad\underbrace{R_k(\Sigma)=\frac{\bigl(\sum_{i>k}\lambda_i\bigr)^2}{\sum_{i>k}\lambda_i^2}}_{\text{how evenly the tail is spread}}.$$

:::thm Theorem | benign overfitting
Let $x\sim\mathcal N(0,\Sigma)$, noise of variance $\sigma^2$, and $k^\star=\min\{k\ge0:r_k(\Sigma)\ge bn\}$ for a universal constant $b$. With high probability the minimum-norm interpolant satisfies, up to constants and logarithmic factors in the confidence,
$$\underbrace{R(\hat\beta)}_{\text{excess risk}}\lesssim\underbrace{\|\beta\|^2\|\Sigma\|\Bigl(\sqrt{\tfrac{r_0(\Sigma)}n}+\tfrac{r_0(\Sigma)}n\Bigr)}_{\text{bias}}+\underbrace{\sigma^2\Bigl(\frac{k^\star}n+\frac n{R_{k^\star}(\Sigma)}\Bigr)}_{\text{variance}},$$
and the variance term is also a lower bound. Interpolation is benign, with risk tending to 0, exactly when $r_0(\Sigma)/n$, $k^\star/n$ and $n/R_{k^\star}(\Sigma)$ all tend to 0 (Bartlett, Long, Lugosi and Tsigler, 2020).
:::

The conditions ask for a few strong directions, fewer than $n$, that carry the signal, and a tail of many weak directions, many more than $n$, spread evenly. The interpolant uses the weak directions to fit the noise. Because each has little variance, a test point barely moves along them, so the fitted noise does not reach the predictions.

A two-level example makes this concrete: $s$ directions of variance 1 carry the signal and $D$ directions of variance $\varepsilon$ form the tail. Then $k^\star=s$ and $R_s=D$ when $D\ge bn$, so the variance is about $\sigma^2(s/n+n/D)$, small once $s\ll n\ll D$. The tail also acts on the strong directions like a ridge penalty $\lambda_{\mathrm{eff}}=\frac1n\sum_{i>k^\star}\lambda_i=D\varepsilon/n$ (Tsigler and Bartlett, 2023): when $D\varepsilon\gg n$ it shrinks the signal away, which is the bias term.

:::fig benign
Minimum-norm interpolation with a few strong directions and a long tail of weak ones: excess risk against the size of the tail, with the variance prediction and the implicit ridge.
:::
` },
    ],
    demos: ['spike'],
    takeaways: [
      'When d/n does not go to 0 the sample covariance does not converge to the population one: its eigenvalues spread over the Marchenko–Pastur law.',
      T`A spike of strength $\beta$ is visible to PCA only above $\beta=\sqrt{d/n}$, and even then the top eigenvector carries only part of the signal.`,
      'The ridgeless peak at d = n comes from the smallest sample eigenvalues going to 0; a well-tuned ridge penalty removes it.',
      'Interpolating noisy data is harmless when many weak directions absorb the noise without moving the predictions: the effective-rank conditions, with the tail acting as an implicit ridge penalty.'],
    read: [['vershynin', 'Concentration of random matrices and covariance estimation, chapters 4 and 5.'], ['bbp05', 'The phase transition of the top eigenvalue.'], ['dobriban18', 'Ridge regression in the proportional limit, with the optimal penalty.'], ['hastie22', 'Ridgeless and ridge regression, linear and nonlinear features.'], ['bartlett20', 'The effective-rank characterization of benign overfitting.'], ['tsigler23', 'Benign overfitting in ridge regression, and the tail as an implicit penalty.'], ['bmr', 'A survey of the statistical view, chapters on interpolation.']],
    watch: [],
  });
  /* ------------------------------------------------------------------ 25 */
  App.units.push({
    id: 'adaptive', n: 25, part: 'advanced', minutes: 75,
    title: 'Adaptive optimizers and schedules',
    blurb: 'Most networks are trained with Adam rather than plain gradient descent. Per-coordinate step sizes help when coordinates have different scales or sparse gradients. This unit gives their guarantees, a known failure and its fix, the right way to add weight decay, and why schedules and batch sizes matter.',
    goals: [
      'Explain preconditioning, and why a diagonal preconditioner helps exactly when the bad scaling is aligned with the coordinates.',
      'State the regret bound of AdaGrad and say when it beats gradient descent.',
      'Write Adam with bias correction, explain its invariance and its relation to sign descent, and reproduce the counterexample to its convergence.',
      'Distinguish decoupled weight decay from an L2 penalty under Adam.',
      'Use the noisy quadratic model to explain learning-rate schedules and the critical batch size.'],
    sections: [
      { id: 'precond', title: 'Preconditioning', body: T`
Gradient descent on an ill-conditioned problem zigzags: its rate on a quadratic is $\frac{\kappa-1}{\kappa+1}$, with $\kappa$ the condition number (Unit 6). A **preconditioner** $P\succ0$ changes the geometry,
$$\underbrace{x_{k+1}}_{\text{next iterate}}=x_k-\eta\,\underbrace{P^{-1}}_{\text{preconditioner}}\nabla f(x_k).$$

:::thm Proposition | preconditioned gradient descent on a quadratic
Let $f(x)=\frac12x^\top Hx$ with $H\succ0$, and let $\mu_P\le L_P$ be the extreme eigenvalues of $P^{-1/2}HP^{-1/2}$ and $\kappa_P=L_P/\mu_P$. With $\eta=2/(\mu_P+L_P)$,
$$\underbrace{\|x_k\|_P}_{\text{error in the norm }\sqrt{x^\top Px}}\le\Bigl(\frac{\kappa_P-1}{\kappa_P+1}\Bigr)^k\|x_0\|_P.$$
:::

:::proof Proof
Set $y=P^{1/2}x$. The iteration becomes $y_{k+1}=(I-\eta A)y_k$ with $A=P^{-1/2}HP^{-1/2}$, whose eigenvalues $1-\eta\lambda$ lie in $\bigl[-\frac{\kappa_P-1}{\kappa_P+1},\frac{\kappa_P-1}{\kappa_P+1}\bigr]$ for this $\eta$. And $\|y\|_2=\|x\|_P$.
:::

Newton's method takes $P=H$ and $\kappa_P=1$, at the cost of forming and inverting $H$. A **diagonal** preconditioner is cheap, and it is perfect when $H$ is diagonal, for example when input features have very different scales. It does nothing for ill-conditioning along a rotated direction: for $H$ with eigenvalues 1 and 100 along the diagonals of the plane, $\mathrm{diag}(H)=50.5\,I$ and $\kappa_P$ is still 100. The adaptive methods below estimate a diagonal preconditioner from the gradients themselves.

:::fig precond
Paths of gradient descent, diagonally preconditioned gradient descent and Adam on a quadratic valley whose condition number and orientation you choose, and the loss along the way.
:::
` },
      { id: 'adagrad', title: 'AdaGrad', body: T`
In **online convex optimization** convex losses $f_1,f_2,\dots$ arrive one at a time; the algorithm commits to $x_t$ before seeing $f_t$, and its **regret** is $\sum_{t=1}^T f_t(x_t)-\min_x\sum_{t=1}^Tf_t(x)$. Average regret going to 0 gives convergence for stochastic convex problems: the average iterate is within regret$/T$ of optimal in expectation. **AdaGrad** divides each coordinate by the root of its accumulated squared gradients,
$$\underbrace{G_{t,i}=\sum_{s\le t}g_{s,i}^2}_{\text{history of coordinate }i},\qquad x_{t+1,i}=\Pi\Bigl(x_{t,i}-\eta\,\frac{g_{t,i}}{\sqrt{G_{t,i}}}\Bigr),$$
with $\Pi$ the projection onto the feasible set.

:::thm Theorem | the regret of AdaGrad
For convex $f_t$ and a feasible set of $\ell_\infty$-diameter $D_\infty$, diagonal AdaGrad with $\eta=D_\infty/\sqrt2$ has
$$\underbrace{\sum_{t=1}^T\bigl(f_t(x_t)-f_t(x^\star)\bigr)}_{\text{regret}}\le\sqrt2\,D_\infty\sum_{i=1}^d\underbrace{\Bigl(\sum_{t=1}^Tg_{t,i}^2\Bigr)^{1/2}}_{\text{size of coordinate }i\text{'s gradients}}$$
(Duchi, Hazan and Singer, 2011).
:::

The key step is a telescoping inequality: for $a_t\ge0$ with partial sums $A_t$, $\sum_{t\le T}a_t/\sqrt{A_t}\le2\sqrt{A_T}$, because $\sqrt{A_t}-\sqrt{A_{t-1}}=\frac{a_t}{\sqrt{A_t}+\sqrt{A_{t-1}}}\ge\frac{a_t}{2\sqrt{A_t}}$. It shows that the sum of the normalized squared steps grows like the root of the accumulated squared gradients, not like $T$.

Compare online gradient descent with the best fixed step: $D_2G_2\sqrt T$, with $D_2$ the Euclidean diameter and $G_2$ a bound on $\|g_t\|_2$. On a box $D_2=\sqrt d\,D_\infty$ and, by Cauchy and Schwarz, $\sum_i(\sum_tg_{t,i}^2)^{1/2}\le\sqrt d\,(\sum_t\|g_t\|^2)^{1/2}\le\sqrt{dT}\,G_2$. So AdaGrad is never worse than gradient descent with a tuned step, up to the constant, and much better when most coordinates rarely see a gradient, as with sparse features. Its weakness is the other side of the same sum: steps only shrink, which is too cautious for non-convex training.

:::clip u25-adagrad
Watch AdaGrad's step sizes for a frequent and a rare coordinate.
:::
` },
      { id: 'adam', title: 'RMSProp and Adam', body: T`
**RMSProp** replaces AdaGrad's sum by an exponential moving average, so that the normalization forgets old gradients. **Adam** adds momentum and corrects both averages for their start at 0 (Kingma and Ba, 2015):
$$\begin{gathered}\underbrace{m_t=\beta_1m_{t-1}+(1-\beta_1)g_t}_{\text{momentum}},\qquad\underbrace{v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2}_{\text{squared-gradient average}},\\\underbrace{\hat m_t=\frac{m_t}{1-\beta_1^t},\quad\hat v_t=\frac{v_t}{1-\beta_2^t}}_{\text{bias correction}},\qquad x_{t+1}=x_t-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon},\end{gathered}$$
coordinate by coordinate, with defaults $\beta_1=0.9$, $\beta_2=0.999$ and $\varepsilon=10^{-8}$. If the gradients have a stationary distribution, $\mathbb Ev_t=(1-\beta_2^t)\,\mathbb Eg^2$, which the correction divides out.

:::thm Proposition | what Adam is invariant to
If every gradient is multiplied coordinatewise by a fixed positive diagonal matrix $C$, so that $g_t\to Cg_t$, the iterates of Adam with $\varepsilon=0$ do not change. With $\beta_1=\beta_2=0$ Adam is **sign descent**, $x_{t+1}=x_t-\eta\,\mathrm{sign}(g_t)$.
:::

:::proof Proof
Both $\hat m_t$ and $\sqrt{\hat v_t}$ are multiplied by $C$, so their ratio is unchanged. With $\beta_1=\beta_2=0$, $\hat m_t/\sqrt{\hat v_t}=g_t/|g_t|$ coordinatewise.
:::

Each coordinate therefore moves by at most about $\eta$ per step whatever the size of its gradient: Adam is a sign-like method with momentum. That makes it robust to badly scaled layers, and it is also the source of its one famous failure.

:::thm Theorem | Adam need not converge
On $\mathcal F=[-1,1]$ let $f_t(x)=Cx$ when $t\equiv1\pmod 3$ and $f_t(x)=-x$ otherwise, with $C>2$. The best fixed point is $x^\star=-1$, since the losses add up to $(C-2)x$ every three rounds. Adam with $\beta_1=0$, $\beta_2=1/(1+C^2)$ and steps $\eta/\sqrt t$ converges to $x=+1$, so its average regret does not tend to 0 (Reddi, Kale and Kumar, 2018).
:::

The large gradient arrives once every three steps, and the short memory of $v_t$ forgets it in between, so the step taken on it is normalized by about $C$ while the two small gradients are each normalized by about 1. Every cycle moves the iterate up, against the average gradient. **AMSGrad** normalizes by the running maximum of $v_t$, so the normalization never shrinks and the steps keep their long memory; it converges on this example.

**Weight decay.** Adding $\frac\lambda2\|x\|^2$ to the loss puts $\lambda x$ into the gradient, and Adam then divides it by $\sqrt{\hat v_t}$: weights with large gradients are barely decayed. **AdamW** applies the decay outside the normalization, $x_{t+1}=x_t-\eta\bigl(\hat m_t/(\sqrt{\hat v_t}+\varepsilon)+\lambda x_t\bigr)$, so all weights decay at the same rate (Loshchilov and Hutter, 2019). For plain gradient descent the two are the same.

:::fig adamfail
The counterexample of Reddi, Kale and Kumar: the iterates of Adam, AMSGrad and online gradient descent on the losses $Cx,-x,-x,\dots$, and their average regret.
:::
` },
      { id: 'schedules', title: 'Schedules, noise and batch size', body: T`
Stochastic gradients add noise, and the noise sets how far a constant step size can go. The **noisy quadratic model** makes this exact (Zhang et al., 2019): take $f(x)=\frac12\sum_ih_ix_i^2$ and stochastic gradients $g_i=h_ix_i+\xi_i$ with independent noise of variance $h_i/B$, as from a mini-batch of size $B$.

:::thm Proposition | the noisy quadratic model
With SGD at a constant step $\eta<2/h_i$, the second moment in direction $i$ evolves as
$$\underbrace{\mathbb Ex_{t+1,i}^2}_{\text{next}}=\underbrace{(1-\eta h_i)^2\,\mathbb Ex_{t,i}^2}_{\text{contraction}}+\underbrace{\frac{\eta^2h_i}B}_{\text{noise}},$$
so the expected loss tends to the floor $\frac12\sum_i\frac{\eta\,h_i}{B(2-\eta h_i)}$, about $\frac{\eta}{4B}\sum_ih_i$ for small $\eta$.
:::

:::proof Proof
$x_{t+1,i}=(1-\eta h_i)x_{t,i}-\eta\xi_{t,i}$ with $\xi_{t,i}$ independent of $x_{t,i}$, mean 0 and variance $h_i/B$; square and take expectations. The fixed point is $\frac{\eta^2h_i/B}{1-(1-\eta h_i)^2}=\frac{\eta}{B(2-\eta h_i)}$, and direction $i$ contributes $\frac12h_i$ times it to the loss.
:::

Two consequences shape practice.

- **Schedules.** A constant step stops at a floor proportional to $\eta/B$. Decaying the step, by steps, linearly or along a cosine, lowers the floor while keeping the fast start. A short **warmup**, starting small and ramping up, protects the first steps, when the curvature is largest and Adam's estimate $\hat v_t$ is based on few gradients.
- **Batch size.** Doubling $B$ halves the noise, like halving $\eta$ but without slowing the contraction, so steps to a given loss fall in proportion, and the step size can grow with the batch (the linear scaling rule; Goyal et al., 2017). Once the noise is negligible the contraction $(1-\eta h_i)$ is the bottleneck and larger batches stop helping: the **critical batch size** (McCandlish et al., 2018). Preconditioning speeds up the contraction in the flat directions, which raises the critical batch size, one reason Adam scales to larger batches than SGD (Zhang et al., 2019).

:::clip u25-schedule
Watch the expected loss of SGD through warmup, a plateau and a step decay.
:::

Matrix preconditioners such as Shampoo (Gupta, Koren and Singer, 2018) go further than a diagonal, at more cost per step.

:::table optimizers
` },
    ],
    demos: ['nqm'],
    takeaways: [
      'A preconditioner changes the condition number that governs gradient descent; a diagonal one helps exactly when the bad scaling is aligned with the coordinates.',
      'The regret of AdaGrad depends on the sizes of the per-coordinate gradients, which can be far smaller than for gradient descent when gradients are sparse.',
      'Adam is invariant to the scale of each coordinate and close to sign descent; its short memory can make it fail on convex problems, which AMSGrad fixes, and weight decay must be decoupled from its normalization.',
      'With noisy gradients a constant step has a floor proportional to step size over batch size: schedules lower it, and batch size stops helping past a critical size.'],
    read: [['duchi11', 'AdaGrad and its regret bounds.'], ['kingma15', 'Adam, with bias correction.'], ['reddi18', 'The counterexample and AMSGrad.'], ['loshchilov19', 'Decoupled weight decay.'], ['zhang19nqm', 'The noisy quadratic model, batch sizes and preconditioning.'], ['mccandlish18', 'The critical batch size from the gradient noise scale.'], ['goyal17', 'The linear scaling rule and warmup, in practice.'], ['bottou', 'A survey of optimization methods for large-scale learning.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 26 */
  App.units.push({
    id: 'scaling', n: 26, part: 'advanced', minutes: 70,
    title: 'Scaling laws',
    blurb: 'Test loss falls as a power of model size, data and compute over many orders of magnitude. What the empirical laws say, how to spend a compute budget, where power laws come from in theory, and the limits of extrapolation.',
    goals: [
      'State the empirical scaling laws in model size, data and compute, and read them on a log-log plot together with the irreducible loss.',
      'Derive the compute-optimal allocation of parameters and data from a two-term power law.',
      'Derive power laws from a target with a power-law spectrum and from approximation on a low-dimensional data manifold.',
      'Fit a scaling law to small runs, extrapolate it, and say what can go wrong.'],
    sections: [
      { id: 'laws', title: 'Power laws in size, data and compute', body: T`
Kaplan et al. (2020) trained language models over more than six orders of magnitude of size and found the test loss to follow power laws: in the number of parameters $N$ when data is not limiting, $L(N)\approx(N_c/N)^{\alpha_N}$ with $\alpha_N\approx0.076$; in the number of tokens $D$ for large models, $L(D)\approx(D_c/D)^{\alpha_D}$ with $\alpha_D\approx0.095$; and in compute. A transformer uses about $C\approx6ND$ floating-point operations to train, two for the forward pass and four for the backward pass per parameter and token.

:::thm Definition | a scaling law
A **scaling law** in parameters and data is a fit of the form
$$\underbrace{L(N,D)}_{\text{test loss}}=\underbrace{E}_{\text{irreducible}}+\underbrace{\frac A{N^\alpha}}_{\text{finite model}}+\underbrace{\frac B{D^\beta}}_{\text{finite data}},$$
with $E$ the loss that no model reaches, such as the entropy of the text itself (Hoffmann et al., 2022).
:::

A power law is a straight line on log-log axes whose slope is minus the exponent, but only for the reducible part $L-E$. The exponents are small: with $\alpha_N=0.076$, ten times more parameters multiply the reducible loss by $10^{-0.076}\approx0.84$. Each factor of ten buys a modest gain, and the same gain again for the next factor of ten. That predictability, more than the size of each step, is what made the laws useful.
` },
      { id: 'compute', title: 'Spending a compute budget', body: T`
With a fixed budget $C=6ND$, more parameters mean fewer tokens. The scaling law says how to split it.

:::thm Proposition | compute-optimal allocation
Minimizing $E+AN^{-\alpha}+BD^{-\beta}$ subject to $6ND=C$ gives
$$\underbrace{N_{\mathrm{opt}}=G\Bigl(\frac C6\Bigr)^{\frac{\beta}{\alpha+\beta}}}_{\text{parameters}},\qquad\underbrace{D_{\mathrm{opt}}=G^{-1}\Bigl(\frac C6\Bigr)^{\frac{\alpha}{\alpha+\beta}}}_{\text{tokens}},\qquad G=\Bigl(\frac{\alpha A}{\beta B}\Bigr)^{\frac1{\alpha+\beta}},$$
and at the optimum the two reducible terms satisfy $\alpha AN^{-\alpha}=\beta BD^{-\beta}$.
:::

:::proof Proof
Substitute $D=C/(6N)$: $L(N)=E+AN^{-\alpha}+B(C/6)^{-\beta}N^{\beta}$, which is convex in $\log N$. Setting the derivative to zero gives $\alpha AN^{-\alpha}=\beta B(C/6)^{-\beta}N^{\beta}=\beta BD^{-\beta}$, so $N^{\alpha+\beta}=\frac{\alpha A}{\beta B}(C/6)^{\beta}$, and $D=(C/6)/N$.
:::

When $\alpha\approx\beta$, parameters and tokens should grow together, each like $C^{1/2}$. Hoffmann et al. (2022) found this, about 20 tokens per parameter, and trained Chinchilla, 70 billion parameters on 1.4 trillion tokens, which beat larger models trained on less data. Kaplan et al. had found $N_{\mathrm{opt}}\propto C^{0.73}$; Pearce and Song (2024) trace most of the difference to counting non-embedding parameters at small scale. The constants are less certain than the shape: Besiroglu et al. (2024) refitted the data of Hoffmann et al. and found the published parametric fit inconsistent with their other two methods, while their own refit agrees with them.

:::clip u26-frontier
Watch loss curves for five model sizes and the compute frontier beneath them.
:::

Training compute is not the only cost. A model that will serve many requests should be smaller and trained longer than compute-optimal, since inference cost grows with $N$ (Sardana et al., 2024). When unique data runs out, repeating it for up to about four epochs costs almost nothing, and the value of further repetition decays (Muennighoff et al., 2023).

:::fig isoflop
Loss at fixed compute against model size, for budgets from $10^{18}$ to $10^{24}$ operations, and the compute-optimal sizes and token counts that the minima trace.
:::
` },
      { id: 'theory', title: 'Where power laws come from', body: T`
Power laws appear whenever a quantity is a sum over a spectrum that decays like a power. The simplest model makes this exact.

Let the features be independent standard Gaussians, ordered so that the target puts signal power $s_k=c\,k^{-(1+a)}$ on feature $k$, with $a>0$, and let the noise have variance $\sigma^2$. A model that uses the first $N$ features, fitted by least squares on $n>N+1$ samples, leaves out the tail $\tau(N)=\sum_{k>N}s_k\approx\frac caN^{-a}$.

:::thm Proposition | a power law from a power-law spectrum
The expected excess test loss of least squares on the first $N$ features is exactly
$$\underbrace{L(N,n)}_{\text{excess loss}}=\underbrace{\tau(N)}_{\text{features left out}}+\underbrace{\bigl(\sigma^2+\tau(N)\bigr)\frac{N}{n-N-1}}_{\text{estimation}}.$$
For $N\ll n$, the best $N$ is about $(cn/\sigma^2)^{1/(1+a)}$, and the loss there is about $\bigl(1+\frac1a\bigr)c^{\frac1{1+a}}\bigl(\frac{\sigma^2}n\bigr)^{\frac a{1+a}}$: a power law in $n$, with exponent set by the spectrum.
:::

:::proof Proof
The features left out are independent of the ones kept, so they act as extra noise of variance $\tau(N)$. Least squares with $N$ standard Gaussian features and noise variance $\sigma'^2$ has excess loss $\sigma'^2\,\mathbb E\,\mathrm{tr}(X^\top X)^{-1}=\sigma'^2\frac N{n-N-1}$, the mean of an inverse Wishart matrix. With $\tau(N)\approx\frac caN^{-a}$ and $N\ll n$, $L\approx\frac caN^{-a}+\sigma^2N/n$; the derivative vanishes at $cN^{-a-1}=\sigma^2/n$, and there $\frac caN^{-a}=\frac1a\sigma^2N/n$.
:::

Two other mechanisms give the exponents of trained networks.

- **The dimension of the data.** If a network carves a data manifold of intrinsic dimension $d$ into $N$ pieces of diameter about $N^{-1/d}$ and fits each by a linear function, the squared error in each piece is of order its diameter to the fourth, so $L\propto N^{-4/d}$: the rates of Unit 4 with smoothness 2. Sharma and Kaplan (2022) measured intrinsic dimensions and found exponents close to $4/d$.
- **Variance and resolution.** With one resource abundant, the loss approaches its limit like $1/N$ or $1/D$ when the limitation is noise in a well-specified fit, and with an exponent set by the data's spectrum when it is resolution (Bahri et al., 2024; Maloney, Roberts and Sully, 2022).

A target computed by a short algorithm can need far fewer parameters than its smoothness suggests, which is the subject of Unit 28.
` },
      { id: 'practice', title: 'Fitting and extrapolating', body: T`
A scaling law is used by fitting it to small runs and reading off what a large run would do. The irreducible loss makes this delicate: $\log L$ against $\log N$ is a straight line only for $L-E$. A straight line fitted to $\log L$ over small models is steeper than the true law far out, because the curve flattens as it approaches $E$, so it predicts too low a loss for large models. Fitting $E$ as well removes this bias but needs runs that span a wide range.

:::fig powerlaw
A scaling law with an irreducible loss, noisy measurements on small models, and two extrapolations to models a hundred times larger: a straight line on log-log axes, and a fit that includes the irreducible loss.
:::

What the laws assume and what they do not say:

- **Tuning at every scale.** Each point must be a well-tuned run. A learning rate tuned at small scale and reused at large scale puts the large run off the curve, unless the parametrization transfers it (Unit 23).
- **The same data distribution.** Data quality shifts the constants, and selecting data cleverly can even beat the power law in data (Sorscher et al., 2022).
- **Loss, not abilities.** Abilities measured by accuracy on a task can appear suddenly while the loss falls smoothly. Much of this apparent emergence comes from the choice of a discontinuous metric (Schaeffer, Miranda and Koyejo, 2023).
` },
    ],
    demos: ['budget'],
    takeaways: [
      'Loss falls as a power of size, data and compute, plus an irreducible term; small exponents mean each factor of ten buys a modest, predictable gain.',
      T`Minimizing $E+AN^{-\alpha}+BD^{-\beta}$ at fixed compute gives $N_{\mathrm{opt}}\propto C^{\beta/(\alpha+\beta)}$; with similar exponents parameters and data should grow together.`,
      'Power laws arise when the target has a power-law spectrum, or when a model carves a low-dimensional data manifold into ever finer pieces.',
      'Extrapolation depends on the irreducible loss, on tuning at every scale and on the data staying the same; fitted constants are less certain than the shape.'],
    read: [['kaplan20', 'The original power laws in size, data and compute.'], ['hoffmann22', 'Compute-optimal training and Chinchilla.'], ['besiroglu24', 'A replication of the parametric fit, and its uncertainty.'], ['pearce24', 'Why the Kaplan and Chinchilla exponents differ.'], ['sharma22', 'Exponents from the dimension of the data manifold.'], ['bahri24', 'Variance-limited and resolution-limited regimes.'], ['maloney22', 'A solvable random-feature model of scaling laws.'], ['muennighoff23', 'Scaling with repeated data.'], ['sardana24', 'Scaling laws that account for inference.']],
    watch: [],
  });
})();
