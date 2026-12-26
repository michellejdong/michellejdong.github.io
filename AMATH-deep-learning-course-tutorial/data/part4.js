/* Part IV, Generalization: units 11 to 14. Same markup as part1.js. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;

  /* ------------------------------------------------------------------ 11 */
  App.units.push({
    id: 'vc', n: 11, part: 'gen', minutes: 65,
    title: 'Uniform convergence and VC-dimension',
    blurb: 'Bounding the gap for a whole class at once: finite classes, shattering, and why counting parameters fails for networks.',
    goals: [
      'Explain why uniform convergence is needed and prove the bound for a finite class.',
      'Define growth function, shattering and VC-dimension, and compute the VC-dimension of half-spaces.',
      'State the Sauer-Shelah lemma and the VC generalization bound, and outline the symmetrization proof.',
      'State the VC-dimension of ReLU networks and explain why the resulting bound says nothing about modern networks.'],
    sections: [
      { id: 'why', title: 'Why uniform convergence', body: T`
Recall Unit 1. For a predictor fixed in advance, Hoeffding's inequality gives $|R(f)-\hat R_n(f)|$ of order $1/\sqrt n$. But the trained predictor depends on the sample. The standard remedy is to bound the deviation for *all* predictors of the class at once:

$$\underbrace{\sup_{f\in\mathcal F}\bigl|R(f)-\hat R_n(f)\bigr|}_{\text{worst deviation over the class}}\le\underbrace{\varepsilon(n,\mathcal F,\delta)}_{\text{the bound we want}}\qquad\text{with probability at least }1-\delta.$$

Then whatever the algorithm returns satisfies $R(\hat f)\le\hat R_n(\hat f)+\varepsilon$, and for empirical risk minimization $R(\hat f_{\mathrm{ERM}})\le\inf_{\mathcal F}R+2\varepsilon$ by the lemma of Unit 1. The whole question is how $\varepsilon$ depends on the size of $\mathcal F$.

:::fig uniform
Threshold classifiers on data with label noise $\eta$ (20% at the start). The curve is the deviation of every classifier in the class on one sample; the marks are one classifier chosen in advance and the worst one.
:::

Throughout this unit: binary classification with labels $\pm1$, the 0-1 loss, and a class $\mathcal H$ of classifiers.
` },
      { id: 'finite', title: 'Finite classes', body: T`
:::thm Theorem | finite class
Let $|\mathcal H|=N$. With probability at least $1-\delta$, for all $h\in\mathcal H$ simultaneously,

$$\underbrace{|R(h)-\hat R_n(h)|}_{\text{gap, for every }h}\le\underbrace{\sqrt{\frac{\overbrace{\ln N}^{\text{class size}}+\overbrace{\ln(2/\delta)}^{\text{confidence}}}{2n}}}_{\text{order }1/\sqrt n}.$$
:::

:::proof Proof
Apply Hoeffding's inequality to each $h$ with failure probability $\delta/N$, then the union bound over the $N$ classifiers.
:::

A guarantee of this shape is called a **PAC bound**, for *probably approximately correct* (Valiant, 1984). *Probably*: it holds with probability at least $1-\delta$ over the sample, and a few unlucky samples are allowed. *Approximately correct*: on that event every empirical risk is within $\varepsilon=\sqrt{\ln(2N/\delta)/2n}$ of the true risk. Every bound in Units 11 to 13 has this form, and the PAC-Bayes bounds of Unit 13 carry the name.

The size of the class enters through its logarithm. A class of a million classifiers costs $\ln10^6\approx14$, not $10^6$, and a sample of size of order $\ln N/\varepsilon^2$ is enough. One way to read $\ln N$: the number of bits needed to name a member of the class.

:::fig finite
Classifiers whose errors on the sample are independent fair coins. The exact quantile of the largest deviation, from the binomial distribution, against the union bound.
:::
` },
      { id: 'shatter', title: 'Shattering and the VC-dimension', body: T`
A network class is infinite, so $\ln N$ is useless as it stands. But on a finite sample an infinite class can only *behave* in finitely many ways.

:::thm Definition | growth function, shattering, VC-dimension
For points $x_1,\dots,x_n$, the **restriction** of $\mathcal H$ to them is the set of label vectors $\{(h(x_1),\dots,h(x_n)):h\in\mathcal H\}\subseteq\{\pm1\}^n$. The **growth function** $\Pi_{\mathcal H}(n)$ is the largest size of a restriction over all choices of $n$ points. A set of points is **shattered** if its restriction is all of $\{\pm1\}^n$. The **VC-dimension** $\mathrm{VC}(\mathcal H)$ is the size of the largest shattered set, or infinity if arbitrarily large sets are shattered.
:::

To show $\mathrm{VC}(\mathcal H)\ge d$, exhibit *one* set of $d$ points that is shattered. To show $\mathrm{VC}(\mathcal H)<d$, show that *no* set of $d$ points is.

:::thm Lemma | Sauer-Shelah
If $\mathrm{VC}(\mathcal H)=d<\infty$ then for all $n\ge d$

$$\underbrace{\Pi_{\mathcal H}(n)}_{\text{labelings realized}}\le\underbrace{\sum_{i=0}^d\binom ni}_{\substack{\text{subsets of size}\\\text{at most }d\text{}}}\le\underbrace{\Bigl(\frac{en}d\Bigr)^d}_{\text{polynomial in }n}.$$
:::

A dichotomy: the growth function is either $2^n$ for every $n$, or polynomial of degree $d$. Past the VC-dimension a class realizes only a vanishing fraction of all labelings.

:::fig growth
The Sauer-Shelah bound against all $2^n$ labelings. Set the VC-dimension.
:::

:::note Example: lines in the plane
Half-planes shatter three points in general position but no set of four. If four points are in convex position, the labeling that separates the two diagonals fails; if one point is inside the triangle of the others, labeling it against the other three fails. So the VC-dimension is 3. In general, half-spaces in $\mathbb R^d$ have VC-dimension $d+1$ (a problem under Prove). The first figure under Play lets you count labelings as you move the points.
:::

:::clip u11-shatter
Watch a line produce all eight labelings of three points.
:::
` },
      { id: 'bound', title: 'The VC bound', body: T`
:::thm Theorem | Vapnik and Chervonenkis
Let $\mathrm{VC}(\mathcal H)=d$. With probability at least $1-\delta$, for all $h\in\mathcal H$,

$$\underbrace{R(h)}_{\text{risk}}\le\underbrace{\hat R_n(h)}_{\text{training error}}+\underbrace{\sqrt{\frac{2d\ln(en/d)}n}}_{\text{complexity: the VC-dimension }d}+\underbrace{\sqrt{\frac{\ln(1/\delta)}{2n}}}_{\text{confidence}}.$$
:::

:::proof Proof idea
**Symmetrization.** Replace the unknown $R(h)$ by the empirical risk on a second, independent ghost sample of size $n$; this costs a constant factor. Now only the behavior of $h$ on $2n$ points matters, and there are at most $\Pi_{\mathcal H}(2n)$ behaviors.

**Union bound** over those behaviors, with a Hoeffding-type bound for each.

**Sauer-Shelah** turns $\ln\Pi_{\mathcal H}(2n)$ into $d\ln(n/d)$ up to constants.

The constants in the form stated come out of the Rademacher route of the next unit.
:::

So the gap is of order $\sqrt{d\ln(n/d)/n}$: useful when $n$ is much larger than $d$, vacuous when it is not. Conversely, a class of infinite VC-dimension cannot be learned from any finite sample in the worst case over distributions. This equivalence between finite VC-dimension and learnability is the fundamental theorem of statistical learning.
` },
      { id: 'networks', title: 'VC-dimension of neural networks', body: T`
:::thm Theorem | Bartlett, Harvey, Liaw and Mehrabian
For ReLU networks with $W$ weights and $L$ layers, classifying by the sign of the output, the VC-dimension is at most $C\,WL\ln W$. There are such networks with VC-dimension at least $c\,WL\ln(W/L)$. Here $c$ and $C$ are absolute constants.
:::

So the VC-dimension of a network is at least of the order of its number of weights, and it grows with depth. The piece counting of Unit 5 is behind the lower bound: deep networks can oscillate more, and so shatter more.

For a modern network $W$ is in the millions or billions and $n$ is much smaller than $W$. The VC bound is then vacuous, often by orders of magnitude. The second figure under Play makes that concrete.

:::fig vcnet
The bound of the previous section with the VC-dimension of a ReLU network, between $WL\ln(W/L)$ and $WL\ln W$, constants set to 1. The button loads ResNet-50 (about 25.6 million weights, 50 layers) and the 1.28 million training images of ImageNet.
:::

What should one conclude? Not that the theory is wrong: the bound is a correct statement about the worst distribution and the worst classifier in the class. Rather, parameter counting is the wrong measure of size for networks as they are actually trained. The next two units replace counts by norms and by distances from a prior. The last unit asks whether any measure of the class alone can work.
` },
    ],
    demos: ['vc', 'vcbound'],
    takeaways: [
      'Finite class of size $N$: the gap is at most $\\sqrt{\\ln(2N/\\delta)/2n}$ for all members at once.',
      'VC-dimension $d$: at most $(en/d)^d$ behaviors on $n$ points, and a gap of order $\\sqrt{d\\ln(n/d)/n}$.',
      'Half-spaces in $\\mathbb R^d$ have VC-dimension $d+1$.',
      'ReLU networks: VC-dimension of order $WL\\log W$. With more weights than samples the bound says nothing.'],
    read: [['ssbd', 'Chapters 2 to 6: PAC learning, uniform convergence, VC-dimension.'], ['mohri', 'Chapters 2 and 3.'], ['ma', 'The chapters on uniform convergence.'], ['liang', 'Uniform convergence at lecture pace.'], ['bhlm', 'The VC-dimension of ReLU networks.'], ['ab', 'The classic reference. Through a library.'], ['telgarsky', 'The generalization part.'], ['pz', 'The part on generalization.']],
    watch: [['vbendavid', 'Lecture 7 introduces the VC-dimension.'], ['vcs229m', 'Lectures 2 and 3: uniform convergence and finite classes.'], ['vabu', 'A slower first pass.'], ['vgen1', 'First of the boot-camp lectures on generalization.'], ['vfrei', 'Classical tools aimed at deep networks.'], ['vhitch', 'A tutorial overview.']],
  });

  /* ------------------------------------------------------------------ 12 */
  App.units.push({
    id: 'rademacher', n: 12, part: 'gen', minutes: 65,
    title: 'Rademacher complexity',
    blurb: 'Measure a class by how well it fits random signs. For linear classes and networks the answer depends on norms, not on counts.',
    goals: [
      'Define empirical Rademacher complexity and interpret it as the ability to fit noise.',
      'State the generalization bound and explain the roles of McDiarmid\'s inequality and symmetrization.',
      'Use the calculus: scaling, convex hulls, contraction, finite classes.',
      'Prove the bound $BC/\\sqrt n$ for norm-bounded linear functions and extend it to a two-layer network.'],
    sections: [
      { id: 'definition', title: 'Measuring a class by how well it fits noise', body: T`
:::thm Definition | Rademacher complexity
Let $\mathcal F$ be a class of real functions and $S=(z_1,\dots,z_n)$ a sample. Let $\sigma_1,\dots,\sigma_n$ be independent uniform random signs. The **empirical Rademacher complexity** of $\mathcal F$ on $S$ is

$$\underbrace{\hat{\mathfrak R}_S(\mathcal F)}_{\substack{\text{empirical}\\\text{Rademacher}\\\text{complexity}}}=\underbrace{\mathbb E_\sigma\,\sup_{f\in\mathcal F}}_{\substack{\text{best fit,}\\\text{on average}}}\,\underbrace{\frac1n\sum_{i=1}^n\sigma_i\,f(z_i)}_{\text{correlation with random signs}},$$

and the **Rademacher complexity** is its average over samples, $\mathfrak R_n(\mathcal F)=\mathbb E_S\,\hat{\mathfrak R}_S(\mathcal F)$.
:::

Read the supremum as a game. Someone labels the sample with coin flips, and the class tries to correlate with those labels. A class of $\pm1$-valued functions that can match every pattern of signs scores 1. A single function scores 0. Unlike the VC-dimension, the definition involves the actual data and the actual scale of the functions.

:::fig noisefit
Random signs on $n$ evenly spaced points, and the union of $k$ intervals that correlates best with them, found by dynamic programming. The chart averages the best correlation over many draws.
:::

:::clip u12-noise
Watch how well thresholds fit random signs as the sample grows.
:::
` },
      { id: 'bound', title: 'The generalization bound', body: T`
:::thm Theorem | Rademacher bound
Let $\mathcal F$ be a class of functions with values in $[0,1]$. With probability at least $1-\delta$ over the sample, for all $f\in\mathcal F$,

$$\underbrace{\mathbb E\,f(Z)}_{\text{true mean}}\le\underbrace{\frac1n\sum_{i=1}^nf(z_i)}_{\text{empirical mean}}+\underbrace{2\,\mathfrak R_n(\mathcal F)}_{\text{complexity}}+\underbrace{\sqrt{\frac{\ln(1/\delta)}{2n}}}_{\text{confidence}}.$$

The same holds with $\mathfrak R_n$ replaced by the empirical $\hat{\mathfrak R}_S$ and the last term by $3\sqrt{\ln(2/\delta)/2n}$.
:::

Apply it with $f(z)=\ell(h(x),y)$, the loss of a predictor $h$ on the pair $z=(x,y)$: then $\mathbb E f$ is the risk and the average is the empirical risk.

:::fig radbound
The three terms of the bound for a class with $\mathfrak R_n=c/\sqrt n$, against the number of examples.
:::

:::proof Proof idea
Let $\Phi(S)=\sup_f\bigl(\mathbb E f-\frac1n\sum_if(z_i)\bigr)$.

**Concentration.** Changing one sample point changes $\Phi$ by at most $1/n$, so McDiarmid's bounded-differences inequality gives $\Phi\le\mathbb E\,\Phi+\sqrt{\ln(1/\delta)/2n}$ with probability $1-\delta$.

**Symmetrization.** Write $\mathbb E f$ as the expected average over an independent ghost sample $S'$ and pull the supremum inside the expectation. Swapping $z_i$ with $z_i'$ does not change the joint distribution, and a random swap is a random sign. This gives $\mathbb E\,\Phi\le2\,\mathfrak R_n(\mathcal F)$.
:::

The second version of the theorem matters: $\hat{\mathfrak R}_S$ is computed on the sample you have. The bound is **data-dependent**.
` },
      { id: 'calculus', title: 'A small calculus', body: T`
Rademacher complexities are estimated with a handful of rules.

- **Scaling and translation.** $\hat{\mathfrak R}_S(c\,\mathcal F+g)=|c|\,\hat{\mathfrak R}_S(\mathcal F)$ for a constant $c$ and a fixed function $g$.
- **Convex hull.** $\hat{\mathfrak R}_S(\mathrm{conv}\,\mathcal F)=\hat{\mathfrak R}_S(\mathcal F)$. Averaging functions adds no capacity.
- **Contraction** (Talagrand). If $\phi:\mathbb R\to\mathbb R$ is $\rho$-Lipschitz then $\hat{\mathfrak R}_S(\phi\circ\mathcal F)\le\rho\,\hat{\mathfrak R}_S(\mathcal F)$.
- **Finite classes** (Massart). If the functions take values in $[-1,1]$ and realize at most $N$ distinct vectors of values on $S$, then $\hat{\mathfrak R}_S(\mathcal F)\le\sqrt{2\ln N/n}$.

:::fig massart
$N$ random vectors of signs as a finite class on $n$ points. The estimate averages over several draws of the Rademacher signs (50 at the start).
:::

The last rule together with the Sauer-Shelah lemma recovers VC theory: a class of $\pm1$ classifiers with VC-dimension $d$ has $\hat{\mathfrak R}_S\le\sqrt{2d\ln(en/d)/n}$, and the theorem above then gives exactly the VC bound of Unit 11. So Rademacher complexity is never worse than counting. The next section shows it can be much better.

:::table complexity-links
` },
      { id: 'linear', title: 'Linear classes: norms instead of counts', body: T`
:::thm Theorem | norm-bounded linear functions
Let $\mathcal F=\{x\mapsto\langle w,x\rangle:\|w\|_2\le B\}$ and suppose $\|x_i\|_2\le C$ for all $i$. Then

$$\underbrace{\hat{\mathfrak R}_S(\mathcal F)}_{\text{complexity}}\le\underbrace{\frac{BC}{\sqrt n}}_{\text{norms, not the dimension}}.$$
:::

:::proof Proof
By Cauchy-Schwarz, with equality when $w$ is aligned with the sum,

$$\underbrace{\sup_{\|w\|\le B}\frac1n\sum_i\sigma_i\langle w,x_i\rangle}_{\text{best correlation with the signs}}=\frac Bn\,\underbrace{\Bigl\|\sum_i\sigma_ix_i\Bigr\|}_{\text{random walk, about }C\sqrt n}.$$

By Jensen's inequality $\mathbb E\,\|\sum_i\sigma_ix_i\|\le\bigl(\mathbb E\,\|\sum_i\sigma_ix_i\|^2\bigr)^{1/2}=\bigl(\sum_i\|x_i\|^2\bigr)^{1/2}\le C\sqrt n$. The cross terms vanish because the signs are independent with mean zero.
:::

**The dimension of $x$ does not appear.** As classifiers these functions have VC-dimension equal to the dimension, yet their complexity is controlled by the norm bound $B$, whatever the dimension is, even infinite. This is the first rigorous instance of the idea that carries the rest of the course: *the size of the weights, not their number, can control generalization*. The figure under Play measures it.

For classification the scale is set by a margin. Replace the 0-1 loss by the ramp loss at margin $\gamma$, which is $1/\gamma$-Lipschitz. Contraction then gives, with probability $1-\delta$ and for all $f\in\mathcal F$,

$$\underbrace{R(f)}_{\text{risk}}\le\underbrace{\hat R_\gamma(f)}_{\text{margin errors}}+\underbrace{\frac2\gamma\,\mathfrak R_n(\mathcal F)}_{\text{complexity}}+\underbrace{\sqrt{\frac{\ln(1/\delta)}{2n}}}_{\text{confidence}},$$

where $\hat R_\gamma(f)$ is the fraction of training points with margin $y_if(x_i)$ below $\gamma$. What matters is the ratio of norm to margin. This is the theory behind support vector machines.

:::fig margin
Two classes in the plane and the classifier $x\mapsto\langle w,x\rangle+b$ with the best offset for the chosen direction. The dashed lines mark normalized margin $\pm\gamma$; outlined points have margin below $\gamma$.
:::
` },
      { id: 'networks', title: 'Networks', body: T`
Peel a network one layer at a time with the rules above.

:::thm Theorem | a two-layer network
Let $\sigma$ be 1-Lipschitz with $\sigma(0)=0$. Consider the networks $f(x)=\sum_{j=1}^ma_j\,\sigma(\langle w_j,x\rangle)$ with $\|a\|_1\le B_2$ and $\|w_j\|_2\le B_1$ for all $j$, on data with $\|x_i\|_2\le C$. Their empirical Rademacher complexity is at most

$$\frac{2\,\overbrace{B_1B_2}^{\text{weight norms}}\,\overbrace{C}^{\text{input norm}}}{\underbrace{\sqrt n}_{n\text{ examples}}},$$

whatever the width $m$.
:::

:::proof Proof idea
The supremum over the outer weights $a$ picks out the best single unit, at the price of the factor $B_2$ and of an absolute value. Removing the absolute value costs the factor 2. Contraction removes $\sigma$, and what is left is the linear class of the previous section. The details are a problem under Prove.
:::

:::fig widthbound
A two-layer network: the norm-based bound of the theorem against the VC bound with $d=W\ln W$, as the width grows with the norms held fixed.
:::

For deep networks the same peeling gives bounds in terms of products of norms of the weight matrices, divided by a margin:

- Neyshabur, Tomioka and Srebro (2015): products of Frobenius norms, with a factor exponential in the depth.
- Bartlett, Foster and Telgarsky (2017): products of spectral norms, times a correction built from other matrix norms.
- Golowich, Rakhlin and Shamir (2018): the dependence on depth reduced to a square root or removed, under further norm constraints.

These bounds do not involve the number of parameters, and they fall when the labels are easier to fit with small weights. But evaluated on trained networks they are still numerically large, and some of them grow with the sample size. Unit 14 returns to this.
` },
    ],
    demos: ['rademacher'],
    takeaways: [
      'Rademacher complexity is the expected best correlation of the class with random signs on the sample.',
      'With probability $1-\\delta$: risk $\\le$ empirical risk $+\\,2\\mathfrak R_n(\\mathcal F)+\\sqrt{\\ln(1/\\delta)/2n}$.',
      'Rules: scaling, convex hull, contraction by Lipschitz maps, Massart for finite classes.',
      'Linear functions with $\\|w\\|\\le B$ on data with $\\|x\\|\\le C$: at most $BC/\\sqrt n$, in any dimension. Two-layer networks: $2B_1B_2C/\\sqrt n$, at any width.'],
    read: [['mohri', 'Chapter 3: the cleanest statement of the bounds used here.'], ['ssbd', 'Chapter 26.'], ['ma', 'The chapters on Rademacher complexity and on bounds for deep networks.'], ['bm', 'The paper the theory comes from.'], ['nts', 'Norm-based capacity control.'], ['bft', 'Spectrally normalized margin bounds.'], ['grs', 'Size-independent bounds.'], ['liang', 'Lecture notes with every proof.'], ['bach', 'Generalization bounds with full proofs.'], ['vershynin', 'For McDiarmid, symmetrization and contraction.']],
    watch: [['vgen1', 'Generalization I.'], ['vgen2', 'Generalization II.'], ['vfrei', 'Statistical learning theory aimed at networks.'], ['vcs229m', 'The lectures on Rademacher complexity.']],
  });

  /* ------------------------------------------------------------------ 13 */
  App.units.push({
    id: 'pacbayes', n: 13, part: 'gen', minutes: 55,
    title: 'PAC-Bayes bounds',
    blurb: 'Pay for the distance between a posterior and a prior, not for the size of the class. The first bounds that say something about real networks.',
    goals: [
      'Set up priors, posteriors and the randomized (Gibbs) predictor.',
      'State a PAC-Bayes bound and say exactly what may depend on the data.',
      'Outline the proof by change of measure.',
      'Work out the special cases: a point mass on a countable class, and Gaussians around the trained weights.',
      'Explain the trade-off behind non-vacuous bounds and its link to flat minima.'],
    sections: [
      { id: 'setup', title: 'Randomized predictors', body: T`
Every bound so far was uniform over a class. PAC-Bayes bounds are about a *distribution* over predictors. The name joins two traditions. **PAC** stands for *probably approximately correct*: like the bounds of Units 11 and 12, the guarantee holds with probability at least $1-\delta$ over the sample (probably) and puts the risk within a small margin of the empirical risk (approximately correct). **Bayes** refers to the prior and posterior, words borrowed from Bayesian statistics, although nothing here requires the prior to be believed (McAllester, 1999).

- A **prior** $P$ is a distribution on the hypothesis class fixed before seeing the data.
- A **posterior** $Q$ is any distribution on the class, chosen after seeing the data in any way whatever. Despite the name it need not come from Bayes' rule.
- The **Gibbs predictor** draws a fresh $h\sim Q$ for each prediction. Its risk and empirical risk are averages:

$$\begin{gathered}\underbrace{R(Q)=\mathbb E_{h\sim Q}\,R(h)}_{\text{average risk of the random predictor}},\\\underbrace{\hat R_n(Q)=\mathbb E_{h\sim Q}\,\hat R_n(h)}_{\text{its average training error}}.\end{gathered}$$

For a network, think of $Q$ as a Gaussian centered at the trained weights: the network with noise added to its weights.

:::fig gibbs
The threshold classifiers of Unit 1, on labels flipped with probability $\eta$, with a Gaussian posterior over the threshold. The Gibbs predictor draws a fresh threshold for each prediction.
:::
` },
      { id: 'bound', title: 'The bound', body: T`
:::thm Theorem | McAllester's bound, in Maurer's form
Let the loss take values in $[0,1]$ and let $P$ be a prior that does not depend on the sample. With probability at least $1-\delta$ over a sample of size $n\ge8$, simultaneously for all posteriors $Q$,

$$\underbrace{R(Q)}_{\text{risk of }Q}\le\underbrace{\hat R_n(Q)}_{\text{training error}}+\underbrace{\sqrt{\frac{\overbrace{\mathrm{KL}(Q\,\|\,P)}^{\text{distance from the prior}}+\overbrace{\ln(2\sqrt n/\delta)}^{\text{confidence}}}{2n}}}_{\text{complexity of }Q}.$$
:::

Here $\mathrm{KL}(Q\,\|\,P)=\mathbb E_{h\sim Q}\ln\frac{dQ}{dP}(h)$ is the Kullback-Leibler divergence. The price is paid not for the size of the class but for how far the posterior has moved from the prior. The class may be infinite, with infinite VC-dimension; the bound can still be small.

A sharper form compares the two risks through the binary relative entropy $\mathrm{kl}(q\,\|\,p)=q\ln\frac qp+(1-q)\ln\frac{1-q}{1-p}$:

$$\underbrace{\mathrm{kl}\bigl(\hat R_n(Q)\,\|\,R(Q)\bigr)}_{\text{gap, as a divergence}}\le\underbrace{\frac{\mathrm{KL}(Q\,\|\,P)+\ln(2\sqrt n/\delta)}n}_{\text{order }1/n}.$$

By Pinsker's inequality $\mathrm{kl}(q\,\|\,p)\ge2(q-p)^2$ this implies the first form. When the empirical risk is close to 0 it is much tighter: the gap is then of order $\mathrm{KL}/n$ instead of $\sqrt{\mathrm{KL}/n}$.

:::fig klinv
Both forms of the bound as functions of the empirical risk of the posterior. The kl form is solved numerically for the largest risk it allows.
:::
` },
      { id: 'proof', title: 'Why it holds: change of measure', body: T`
:::thm Lemma | change of measure
For any measurable function $\phi$ and any distributions with $Q$ absolutely continuous with respect to $P$,

$$\underbrace{\mathbb E_{h\sim Q}\,\phi(h)}_{\text{any posterior}}\le\underbrace{\mathrm{KL}(Q\,\|\,P)}_{\text{cost of leaving }P}+\underbrace{\ln\mathbb E_{h\sim P}\,e^{\phi(h)}}_{\text{the prior only}}.$$
:::

:::fig dv
The change-of-measure inequality for a Gaussian prior $P=N(0,s_P^2)$ ($s_P=1$ at the start), a Gaussian $Q$ and the linear function $\varphi(h)=\lambda h$, where both sides are explicit.
:::

:::proof Proof idea of the theorem
Take $\phi(h)=n\,\mathrm{kl}\bigl(\hat R_n(h)\,\|\,R(h)\bigr)$.

1. For each fixed $h$, $\mathbb E_S\,e^{\phi(h)}\le2\sqrt n$. This is Maurer's lemma, a sharpening of Hoeffding's inequality.
2. Because $P$ does not depend on $S$, the two expectations can be exchanged: $\mathbb E_S\,\mathbb E_P\,e^\phi\le2\sqrt n$. By Markov's inequality, $\mathbb E_P\,e^\phi\le2\sqrt n/\delta$ with probability at least $1-\delta$.
3. On that event the lemma gives $\mathbb E_Q\,\phi\le\mathrm{KL}(Q\,\|\,P)+\ln(2\sqrt n/\delta)$ for every $Q$ at once.
4. Jensen's inequality, with the convexity of kl, moves the expectation over $Q$ inside.
:::

The randomness of the sample is used only in step 2, under the prior, which is why the prior must be independent of the sample. Step 3 is a deterministic inequality valid for every $Q$, which is why the posterior may depend on the sample in any way.
` },
      { id: 'cases', title: 'Three special cases', body: T`
**A point mass on a countable class.** For $Q=\delta_h$ the divergence is $\mathrm{KL}=\ln(1/P(h))$, and the bound reads

$$\underbrace{R(h)}_{\text{risk}}\le\underbrace{\hat R_n(h)}_{\substack{\text{training}\\\text{error}}}+\sqrt{\frac{\overbrace{\ln(1/P(h))}^{\text{bits to describe }h}+\ln(2\sqrt n/\delta)}{2n}}.$$

Hypotheses to which the prior gave more mass get a tighter bound: $\ln(1/P(h))$ is a description length. With the uniform prior on $N$ hypotheses this is the finite-class bound of Unit 11, up to the logarithmic term.

:::fig occam
The complexity term of the point-mass bound against the number of bits the prior needs to name the hypothesis.
:::

**No learning.** For $Q=P$ the divergence is 0, and the bound is Hoeffding's inequality for a predictor chosen without the data, up to the logarithmic term.

**Gaussians.** For $P=N(w_0,\sigma^2I)$ and $Q=N(w,\sigma^2I)$,

$$\underbrace{\mathrm{KL}(Q\,\|\,P)}_{\text{complexity term}}=\frac{\overbrace{\|w-w_0\|^2}^{\text{distance from initialization}}}{\underbrace{2\sigma^2}_{\text{noise level}}}.$$

The complexity is the squared distance traveled from the center of the prior, in units of the noise level. The number of parameters does not appear.

:::table pacbayes-cases
` },
      { id: 'nonvacuous', title: 'Flat minima and non-vacuous bounds', body: T`
The Gaussian case contains a trade-off, the one in the figure under Play. To make the divergence small, take $\sigma$ large. But the bound is about the *noisy* network $w+\xi$, and its training error $\hat R_n(Q)$ grows with $\sigma$: slowly if the loss is flat around $w$, quickly if it is sharp. So the bound is good when the solution sits in a flat region and close to the prior.

:::fig flat
Two minima with the same training loss, one flat and one sharp. For each noise level the posterior is $N(w^\star,\sigma^2)$ and the prior $N(0,\sigma^2)$.
:::

Dziugaite and Roy (2017) turned this into a computation. Start from the weights found by SGD, center the prior at the random initialization, and then optimize the bound itself over the posterior mean and a separate noise level for every weight. For networks with many more weights than training examples, on a two-class version of MNIST, they obtained bounds on the test error well below 1. The bounds are still far above the actual test errors, but they were the first non-vacuous guarantees in a regime where VC-type bounds exceed 1 by orders of magnitude. With random labels the same procedure returned a vacuous bound, as it should.

Two cautions.

- The guarantee is for the randomized network, not the deterministic one. Passing to the deterministic network needs a margin argument (Neyshabur, Bhojanapalli and Srebro, 2018).
- Flatness measured in weight space is not invariant under the rescaling symmetry of Unit 2, so the slogan that flat minima generalize cannot be taken literally (Dinh, Pascanu, Bengio and Bengio, 2017). The PAC-Bayes statement is precise because the prior fixes the scale.

:::table complexity

:::clip u13-posterior
Watch the price of a posterior at a sharp minimum and at a flat one.
:::
` },
    ],
    demos: ['pacbayes'],
    takeaways: [
      'Prior $P$ fixed before the data; posterior $Q$ chosen freely after; the bound is for the randomized predictor.',
      '$R(Q)\\le\\hat R_n(Q)+\\sqrt{(\\mathrm{KL}(Q\\|P)+\\ln(2\\sqrt n/\\delta))/2n}$ for all $Q$ at once.',
      'Gaussians: $\\mathrm{KL}=\\|w-w_0\\|^2/2\\sigma^2$. Distance from the prior in units of noise, not a parameter count.',
      'Large noise shrinks the divergence but raises the training error unless the minimum is flat. Optimizing this trade-off gave the first non-vacuous bounds for networks.'],
    read: [['alquier', 'The gentlest complete introduction.'], ['guedj', 'A short primer.'], ['dr', 'The non-vacuous bounds.'], ['ssbd', 'Chapter 31.'], ['pz', 'For the place of these bounds in the larger picture.']],
    watch: [['vpacbayes', 'The ICML 2019 tutorial.'], ['vhitch', 'A tutorial overview that ends with PAC-Bayes.']],
  });

  /* ------------------------------------------------------------------ 14 */
  App.units.push({
    id: 'rethinking', n: 14, part: 'gen', minutes: 70,
    title: 'Rethinking generalization',
    blurb: 'Networks fit random labels, so the class alone cannot explain why they generalize. What the algorithm chooses, and double descent.',
    goals: [
      'Describe the random-label experiments and say precisely which kind of bound they defeat.',
      'Prove that a two-layer ReLU network with $2n+d$ weights fits any labels on $n$ points.',
      'Show that gradient descent on underdetermined least squares finds the minimum-norm interpolant, and explain implicit regularization.',
      'Describe double descent and benign overfitting, and find the peak at the interpolation threshold.',
      'Explain why uniform convergence may be the wrong tool, and name the alternatives.'],
    sections: [
      { id: 'experiment', title: 'The experiment', body: T`
Zhang, Bengio, Hardt, Recht and Vinyals (2017) took standard image classifiers with their standard training procedures and changed only the data.

- **Random labels.** Replace every training label by a uniformly random one. On CIFAR-10 the networks still reach zero training error.
- **Random pixels.** Replace the images by noise. They are still fitted.
- **Training is not much harder.** Fitting random labels takes longer only by a modest factor.
- **Explicit regularization is not the explanation.** With weight decay, dropout and data augmentation switched off, the networks still generalize well on the true labels. With them switched on, the networks still fit random labels.

On random labels the test error is of course at chance.

:::fig randomlabels
A small version of the experiment: 60 points in the plane labeled by a circle, random ReLU features and gradient descent on the squared loss, computed exactly through the eigendecomposition of the kernel matrix. The three runs use the true labels, a fraction $p$ of them randomized, and all of them random.
:::
` },
      { id: 'rules-out', title: 'What it rules out', body: T`
The same class and the same algorithm generalize on true labels and cannot generalize on random ones. A bound of the form

$$\text{gap}\le\frac{\text{complexity of the class}}{\sqrt n}$$

that depends only on the class returns the same number in both cases. In the random case the gap is essentially maximal, so that number is vacuous. In the language of Unit 12: the class, restricted to the training inputs, fits random signs, so its empirical Rademacher complexity is close to 1.

Any explanation must therefore involve the **data** (true labels are fitted faster, and by solutions of smaller norm) or the **algorithm** (which of the many interpolating networks training selects), or both.

Memorizing is also cheap in parameters.

:::thm Theorem | finite-sample expressivity
There is a two-layer ReLU network with $2n+d$ weights that can represent any function on a sample of $n$ points in $d$ dimensions.
:::

:::proof Proof idea
Choose a direction $a\in\mathbb R^d$ for which the numbers $z_i=\langle a,x_i\rangle$ are distinct, and order the points so that $z_1<\dots<z_n$. Choose biases interlaced with them, $b_1<z_1<b_2<z_2<\dots<b_n<z_n$. The matrix $A_{ij}=\mathrm{ReLU}(z_i-b_j)$ is lower triangular with a positive diagonal, hence invertible, so output weights $c$ with $Ac=y$ fit any labels $y$. The weights: $d$ for $a$, $n$ biases and $n$ output weights.
:::

:::fig memorize
The construction of the proof in one dimension, with each bias a fraction $\theta$ of the way between two consecutive points. Left: the fitted network. Right: the matrix $\mathrm{ReLU}(z_i-b_j)$, zero above the diagonal.
:::
` },
      { id: 'implicit', title: 'The algorithm chooses', body: T`
When many predictors fit the data, which one training returns is decided by the algorithm.

:::thm Proposition | gradient descent finds the minimum-norm interpolant
Let $Xw=y$ be an underdetermined linear system whose rows are linearly independent. Run gradient descent or SGD on $\tfrac12\|Xw-y\|^2$ from $w_0=0$. If it converges to a solution of the system, the limit is $w^\dagger=X^\top(XX^\top)^{-1}y$, the solution of smallest Euclidean norm.
:::

:::proof Proof idea
Every gradient is a combination of the rows of $X$, so the iterates never leave the row space. The only interpolating solution in the row space is $w^\dagger$, and every other solution adds an orthogonal component, which increases the norm. Worked in full under Prove.
:::

:::fig minnorm
One equation, two unknowns. Move the starting point; *Start at 0* gives the minimum-norm solution.
:::

Nothing in the loss prefers $w^\dagger$ over the other interpolants. The algorithm and its starting point do. This is **implicit regularization**.

For classification the analogous statement is that on linearly separable data, gradient descent on the logistic loss converges *in direction* to the maximum-margin separator (Soudry, Hoffer, Nacson, Gunasekar and Srebro, 2018). For homogeneous networks there are related statements about margins (Lyu and Li, 2020).

Note the link back to Unit 12: solutions of small norm are exactly those for which norm-based bounds are favorable.
` },
      { id: 'double', title: 'Double descent and benign overfitting', body: T`
Belkin, Hsu, Ma and Mandal (2019) proposed a picture that contains the classical one. Plot the test error against the size of the model.

1. **Classical regime.** For small models the curve is the familiar U: bias falls, variance rises.
2. **Interpolation threshold.** Where the model becomes just large enough to fit the training data exactly, the test error peaks. There is essentially one interpolating solution, and forcing it through noisy labels takes enormous coefficients.
3. **Second descent.** Beyond the threshold there are many interpolating solutions and training returns one of small norm. The test error falls again, sometimes below the bottom of the U.

:::fig double
The limiting excess risk of minimum-norm least squares with $p$ isotropic Gaussian features and $n$ examples, as $n$ and $p$ grow with $p/n$ fixed (Hastie, Montanari, Rosset and Tibshirani, 2022). The figure under Play computes a finite example.
:::

The figure under Play shows all three with random ReLU features: the peak at $p=n$, the norm of the fitted weights peaking at the same place, and training error exactly zero from $p=n$ on, for random labels as well. Whether the second descent beats the classical minimum depends on the noise level. Try both.

**Benign overfitting.** Bartlett, Long, Lugosi and Tsigler (2020) characterize when the minimum-norm interpolant in linear regression has nearly optimal risk although it fits noisy labels exactly. The covariance of the features must have many directions of small variance, in which the noise can be absorbed without affecting predictions.

:::table regimes
` },
      { id: 'beyond', title: 'Where uniform convergence fails, and what replaces it', body: T`
One might hope to rescue uniform convergence by shrinking the class to the predictors the algorithm actually produces. Nagarajan and Kolter (2019) give examples, including overparameterized linear classifiers and networks trained by gradient descent, where *every* two-sided uniform convergence bound is vacuous even after that restriction, although the algorithm generalizes well.

Lines of work that bring in the algorithm and the data:

- **Algorithmic stability.** If changing one training example changes the output only a little, the gap is small (Bousquet and Elisseeff, 2002). SGD run for few passes is stable in this sense (Hardt, Recht and Singer, 2016).
- **PAC-Bayes** with posteriors found by training and priors that depend on the data distribution (Unit 13).
- **Infinite-width limits.** In the neural tangent regime a wide network trained by gradient descent behaves like kernel regression, to which results on minimum-norm interpolation apply (Jacot, Gabriel and Hongler, 2018).
- **Norm and margin bounds evaluated on trained networks** (Unit 12).

:::fig stability
Least squares with 50 examples; the second sample replaces one of them. Both runs of SGD see the examples in the same order.
:::

None is yet a complete explanation. That is where the course outline ends and the research literature begins.

:::table nn-bounds

:::table bounds-live
` },
      { id: 'paper', title: 'Read one paper closely', body: T`
If you read one paper of this course end to end, make it Zhang et al. A past student of the course publicly described a final project that was a critical analysis of its 2021 version. Questions to answer as you read:

:::clip u14-random
Watch a schematic of the experiment before you read the paper.
:::

1. Which exact experiment shows that the hypothesis class has enough capacity to memorize the data, and why does that defeat every bound that is uniform over the class?
2. What changes, and what does not, when the explicit regularizers are switched off?
3. State and prove the finite-sample expressivity result for two-layer ReLU networks.
4. In the section on linear models, why does SGD pick the minimum-norm solution?
5. Which later results answer the paper, and which of its challenges remain open? Start with Belkin et al., Nagarajan and Kolter, and Dziugaite and Roy.
` },
    ],
    demos: ['descent'],
    takeaways: [
      'Standard networks fit random labels. So bounds that depend on the class alone are vacuous for them.',
      'A two-layer ReLU network with $2n+d$ weights memorizes any $n$ labeled points.',
      'Gradient descent from zero on least squares reaches the minimum-norm interpolant: the algorithm chooses.',
      'Test error can peak where the model first interpolates and fall again beyond. Whether it ends below the classical minimum depends on the noise.',
      'An explanation of generalization has to combine the data, the algorithm and the architecture. It is not finished.'],
    read: [['zhang16', 'Read it end to end.'], ['zhang21', 'The 2021 version, in Communications of the ACM.'], ['belkin18', 'Double descent.'], ['nk', 'Limits of uniform convergence.'], ['bmr', 'A survey of benign overfitting and implicit regularization.'], ['belkin21', 'Interpolation as the organizing idea.'], ['ma', 'The chapter on theoretical mysteries in deep learning.'], ['prince', 'Chapter 20: why does deep learning work?'], ['loureiro', 'The chapters on double descent, benign overfitting and implicit bias.'], ['arora', 'A book draft from a Princeton seminar on the theory of deep learning.'], ['berner', 'The survey, for the open problems.'], ['li946', 'What to take next at Waterloo.'], ['rybh', 'For after the course.']],
    watch: [['vbelkin', 'Interpolation and double descent, 50 minutes.'], ['vbartlett', 'Benign overfitting, 48 minutes.'], ['vgen3', 'Generalization III.'], ['vcs229m', 'The later lectures, on implicit regularization.'], ['vsummer', 'Summer-school videos for what comes next.']],
  });
})();
