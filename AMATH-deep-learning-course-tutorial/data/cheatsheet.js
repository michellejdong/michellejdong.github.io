/* The cheat sheet: the outline on two printed pages, and the Preliminaries and each part beyond the outline on one page each. Groups by part, then blocks of short items.
   Items are markup ($...$, **bold**); refs is a list of "@unit/section" references shown under each block.
   Notation follows the notes. */
(() => {
  'use strict';
  const T = String.raw;
  window.App.cheatsheet = [
    { part: 'found', title: 'Part I. Foundations', blocks: [
      { id: 'risk', title: 'Risk and the three errors', refs: '@learning/risk @learning/erm @learning/three', items: [
        T`$R(f)=\mathbb E\,\ell(f(X),Y)$, $\hat R_n(f)=\frac1n\sum_i\ell(f(x_i),y_i)$, $R^\star=\inf_fR(f)$.`,
        T`Squared loss: $R(f)=\|f-f^\star\|^2_{L^2}+R^\star$, with $f^\star(x)=\mathbb E[Y\mid X=x]$.`,
        T`Excess risk $R(\hat f)-R^\star$ = optimization + generalization + approximation error, with generalization $R(\hat f_{\mathrm{ERM}})-\inf_{\mathcal F}R$ and approximation $\inf_{\mathcal F}R-R^\star$.`,
        T`ERM lemma: $R(\hat f_{\mathrm{ERM}})-\inf_{\mathcal F}R\le2\sup_{\mathcal F}|R-\hat R_n|$.`,
        T`Training error is biased down: $\mathbb E\,\hat R_n(\hat f_{\mathrm{ERM}})\le\inf_{\mathcal F}R\le\mathbb E\,R(\hat f_{\mathrm{ERM}})$.`] },
      { id: 'hoeffding', title: 'Hoeffding\u2019s inequality', refs: '@learning/hoeffding', items: [
        T`$Z_1,\dots,Z_n$ independent in $[0,1]$: $\mathbb P\bigl(|\bar Z-\mathbb E\bar Z|\ge t\bigr)\le2e^{-2nt^2}$.`,
        T`One $f$ fixed in advance: $|R(f)-\hat R_n(f)|\le\sqrt{\ln(2/\delta)/2n}$ with probability $1-\delta$.`,
        T`The error falls like $1/\sqrt n$; the confidence enters through $\ln(1/\delta)$.`] },
      { id: 'nets', title: 'Networks', refs: '@networks/def @networks/cpwl @networks/calculus', items: [
        T`$\Phi=A_L\circ\sigma\circ\cdots\circ\sigma\circ A_1$, $A_\ell(z)=W_\ell z+b_\ell$: $L-1$ hidden layers, $\sum_\ell d_\ell(d_{\ell-1}+1)$ parameters.`,
        T`Shallow: $\Phi(x)=c+\sum_{i=1}^Na_i\,\sigma(w_i\cdot x+b_i)$, with $N$ units.`,
        T`ReLU networks are continuous piecewise linear. One input: $N$ units give at most $N+1$ pieces. $d$ inputs: at most $\sum_{j\le d}\binom Nj$ regions.`,
        T`$|x|=\mathrm{ReLU}(x)+\mathrm{ReLU}(-x)$, $x=\mathrm{ReLU}(x)-\mathrm{ReLU}(-x)$, $\max(x,y)=x+\mathrm{ReLU}(y-x)$.`,
        T`Composition: $L_1+L_2-1$ layers. In parallel: widths add. A linear combination keeps the depth.`] },
      { id: 'backprop', title: 'Backpropagation and symmetries', refs: '@networks/backprop @networks/symmetry', items: [
        T`$z_\ell=W_\ell a_{\ell-1}+b_\ell$, $a_\ell=\sigma(z_\ell)$; $\delta_\ell=(W_{\ell+1}^\top\delta_{\ell+1})\odot\sigma'(z_\ell)$, $\frac{\partial\ell}{\partial W_\ell}=\delta_\ell a_{\ell-1}^\top$, $\frac{\partial\ell}{\partial b_\ell}=\delta_\ell$.`,
        'One forward and one backward pass give the whole gradient.',
        T`Permuting units ($m!$ copies) and rescaling ($\mathrm{ReLU}(ct)=c\,\mathrm{ReLU}(t)$, $c>0$) leave $\Phi$ unchanged: the loss is not convex, minimizers are not isolated, the Hessian is singular.`,
        T`An affine $\sigma$ makes every network affine.`] } ] },

    { part: 'approx', title: 'Part II. Approximation', blocks: [
      { id: 'density', title: 'Density', refs: '@density/theorem @density/one-d @density/many-d @density/limits', items: [
        T`$\sigma$ continuous: shallow networks are dense in $C(K)$ for every compact $K$ $\iff$ $\sigma$ is not a polynomial (Leshno, Lin, Pinkus, Schocken).`,
        T`ReLU on $[0,1]$: $g_N(x)=f(0)+\sum_j(s_j-s_{j-1})\,\mathrm{ReLU}(x-j/N)$, $\|f-g_N\|_\infty\le\omega_f(1/N)$.`,
        T`Proof: ridge functions are dense (Stone-Weierstrass on $e^{w\cdot x}$); then $\frac{d^k}{d\lambda^k}\sigma(\lambda t+\theta)|_{\lambda=0}=t^k\sigma^{(k)}(\theta)$.`,
        T`Deep and narrow: ReLU width $d+1$ is enough, width $d$ is not (Hanin, Sellke).`,
        'Density gives no size, no algorithm and no statistics.'] },
      { id: 'rates', title: 'Rates', refs: '@rates/upper @rates/lower @rates/reading', items: [
        T`Interpolation on $N$ pieces: $L/2N$ for $L$-Lipschitz $f$, $\|f''\|_\infty/8N^2$ if $f''$ is bounded.`,
        T`Mhaskar: $CN^{-s/d}$ on the unit ball of $W^{s,\infty}([0,1]^d)$, for $\sigma$ smooth and not a polynomial.`,
        T`DeVore, Howard, Micchelli: parameters continuous in $f$ give error $\ge cN^{-s/d}$, so $N\gtrsim\varepsilon^{-d/s}$.`,
        T`Shallow, any weights: no faster than $N^{-s/(d-1)}$ in $L^2$. Deep, discontinuous weights: about $W^{-2s/d}$.`,
        T`Error $CN^{-r}$ is a line of slope $-r$ on log-log axes; one more digit costs a factor $10^{1/r}$ in size.`] },
      { id: 'depth', title: 'Depth', refs: '@depth/pieces @depth/sawtooth @depth/squaring @depth/high-d', items: [
        T`$L$ hidden layers of width $m$, one input: at most $(m+1)^L$ pieces.`,
        T`$\Delta(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\tfrac12)$; $\Delta^{\circ k}$ has $2^k$ pieces from $2k$ units, while one hidden layer needs $2^k-1$.`,
        T`$\bigl|x^2-x+\sum_{s=1}^m4^{-s}\Delta^{\circ s}(x)\bigr|\le4^{-(m+1)}$: $O(\log\frac1\varepsilon)$ units, against about $\varepsilon^{-1/2}$ in one layer.`,
        T`$xy=\frac12\bigl((x+y)^2-x^2-y^2\bigr)$, then polynomials, then Taylor: depth $O(\log\frac1\varepsilon)$, $O(\varepsilon^{-d/s}\log\frac1\varepsilon)$ weights (Yarotsky).`,
        T`A radial function: width polynomial in $d$ with two hidden layers, exponential in $d$ with one (Eldan, Shamir).`] },
      { id: 'curse', title: 'Dimension and Barron', refs: '@dimension/numbers @dimension/packing @dimension/barron @dimension/maurey @dimension/price', items: [
        T`$\varepsilon^{-d/s}$ with $s=1$, $\varepsilon=0.1$: $10^2$ for $d=2$, $10^{10}$ for $d=10$, $10^{100}$ for $d=100$.`,
        T`Packing: $2^M$ 1-Lipschitz functions $2\varepsilon$ apart, $M=\lfloor1/(2\varepsilon)\rfloor^d$.`,
        T`Barron: $C_f=\int\|\omega\|\,|\hat f(\omega)|\,d\omega$, $\int_{B_r}(f-f_n)^2d\mu\le(2rC_f)^2/n$, so $n=(2rC_f/\varepsilon)^2$.`,
        T`Maurey: $f\in\overline{\mathrm{conv}}\,G$, $\|g\|\le B$: an average of $n$ elements is within $\sqrt{c/n}$, any $c>B^2$.`,
        T`$C_f\approx\sqrt d$ for a Gaussian. Fixed features: worst case at least of order $(C/d)\,n^{-1/d}$.`] } ] },

    { part: 'opt', title: 'Part III. Optimization', blocks: [
      { id: 'conditions', title: 'Conditions', refs: '@gd/descent @gd/strong @gd/pl', items: [
        T`$L$-smooth: $\|\nabla f(x)-\nabla f(y)\|\le L\|x-y\|$; Hessian eigenvalues in $[-L,L]$.`,
        T`Descent lemma: $f(y)\le f(x)+\langle\nabla f(x),y-x\rangle+\frac L2\|y-x\|^2$; a step lowers $f$ by at least $\eta(1-\frac{L\eta}2)\|\nabla f\|^2$.`,
        T`$\mu$-strongly convex: $f(y)\ge f(x)+\langle\nabla f(x),y-x\rangle+\frac\mu2\|y-x\|^2$; condition number $\kappa=L/\mu$.`,
        T`PL: $\frac12\|\nabla f\|^2\ge\mu(f-f^\star)$. Strongly convex $\Rightarrow$ PL $\Rightarrow$ every stationary point is a global minimum.`,
        T`Least squares is PL with $\mu$ the smallest non-zero eigenvalue of $A^\top A$.`] },
      { id: 'gd', title: T`Gradient descent with $\eta=1/L$`, refs: '@gd/descent @gd/convex @gd/strong @gd/pl', items: [
        T`Non-convex: $\min_{k<K}\|\nabla f(x_k)\|^2\le2L(f(x_0)-f^\star)/K$.`,
        T`Convex: $f(x_k)-f^\star\le L\|x_0-x^\star\|^2/2k$.`,
        T`Strongly convex: $(1-\frac1\kappa)^k(f(x_0)-f^\star)$. PL: $(1-\frac\mu L)^k(f(x_0)-f^\star)$.`,
        T`Quadratics: factor $|1-\eta\lambda|$ per eigen-direction; stable iff $\eta<2/L$; best constant $\eta=\frac2{L+\mu}$, factor $\frac{\kappa-1}{\kappa+1}$.`] },
      { id: 'accel', title: 'Acceleration', refs: '@momentum/lower @momentum/heavy @momentum/nesterov @momentum/ode', items: [
        T`Any first-order method: $f(x_k)-f^\star\ge\frac{3L\|x_0-x^\star\|^2}{32(k+1)^2}$, and $\bigl(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^{2k}$ in the strongly convex case.`,
        T`Heavy ball: $x_{k+1}=x_k-\alpha\nabla f(x_k)+\beta(x_k-x_{k-1})$, $\alpha=\frac4{(\sqrt L+\sqrt\mu)^2}$, $\beta=\bigl(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^2$; factor $\frac{\sqrt\kappa-1}{\sqrt\kappa+1}$ on quadratics only.`,
        T`Nesterov: $y_k=x_k+\beta_k(x_k-x_{k-1})$, $x_{k+1}=y_k-\frac1L\nabla f(y_k)$. With $\beta_k=\frac{k-1}{k+2}$: $\frac{2L\|x_0-x^\star\|^2}{(k+1)^2}$. With $\beta=\frac{\sqrt\kappa-1}{\sqrt\kappa+1}$: $C(1-\frac1{\sqrt\kappa})^k$.`,
        T`$\ddot X+\frac3t\dot X+\nabla f(X)=0$ gives $\frac{2\|x_0-x^\star\|^2}{t^2}$; the gradient flow gives $\frac{\|x_0-x^\star\|^2}{2t}$.`,
        T`Momentum $\beta$ averages about $1/(1-\beta)$ past gradients.`] },
      { id: 'sgd', title: 'Stochastic gradient descent', refs: '@sgd/algorithm @sgd/one-step @sgd/floor @sgd/interpolation @sgd/cost', items: [
        T`$x_{t+1}=x_t-\eta_tg_t$, $g_t=\frac1b\sum_{i\in B_t}\nabla f_i(x_t)$, $\mathbb E[g_t\mid x_t]=\nabla f(x_t)$, variance $\le\sigma^2$; a batch of $b$ divides the variance by $b$.`,
        T`Non-convex, $\eta\le\frac1L$: $\frac1T\sum_t\mathbb E\|\nabla f(x_t)\|^2\le\frac{2(f(x_0)-f^\star)}{\eta T}+L\eta\sigma^2$, which is $O(1/\sqrt T)$ for $\eta\sim1/\sqrt T$.`,
        T`PL: $\mathbb Ef(x_t)-f^\star\le(1-\eta\mu)^t(f(x_0)-f^\star)+\frac{L\eta\sigma^2}{2\mu}$; a step $\eta_t\sim\frac1{\mu t}$ gives $O(1/t)$.`,
        T`Interpolation: $\mathbb E\|x_t-x^\star\|^2\le(1-\eta\mu)^t\|x_0-x^\star\|^2+\frac{2\eta\sigma_\star^2}\mu$ for $\eta\le\frac1{2L_{\max}}$; linear when $\sigma_\star=0$.`,
        T`To accuracy $\varepsilon$: gradient descent $n\kappa\ln\frac1\varepsilon$ gradients, SGD of order $\frac{L\sigma^2}{\mu^2\varepsilon}$, whatever $n$.`] },
      { id: 'saddles', title: 'Saddle points', refs: '@saddles/kinds @saddles/manifold @saddles/speed @saddles/landscape', items: [
        T`At $\nabla f=0$: all Hessian eigenvalues $>0$, strict minimum; some $<0$, strict saddle (maxima included); smallest $=0$, degenerate.`,
        T`$f\in C^2$, $L$-smooth, $\eta<\frac1L$: the starts that converge to a strict saddle have measure zero (Lee et al.).`,
        T`Escape from distance $\delta$ takes about $\ln(1/\delta)/\ln(1+\eta|\lambda_-|)$ steps; chains of saddles can take exponential time (Du et al.).`,
        T`Perturbed GD with a $\rho$-Lipschitz Hessian: $\|\nabla f\|\le\varepsilon$, $\lambda_{\min}\ge-\sqrt{\rho\varepsilon}$ in $\tilde O\bigl(L(f(x_0)-f^\star)/\varepsilon^2\bigr)$ steps (Jin et al.).`,
        'No spurious local minima: matrix completion, phase retrieval, orthogonal tensor decomposition, deep linear networks.'] } ] },

    { part: 'gen', title: 'Part IV. Generalization', blocks: [
      { id: 'vc', title: 'Finite classes and VC-dimension', refs: '@vc/finite @vc/shatter @vc/bound @vc/networks', items: [
        T`$|\mathcal H|=N$: $|R(h)-\hat R_n(h)|\le\sqrt{\ln(2N/\delta)/2n}$ for all $h$ at once.`,
        T`Shattered: all $2^n$ labelings realized. VC-dimension: the largest shattered set. Half-spaces in $\mathbb R^d$: $d+1$.`,
        T`Sauer-Shelah: $\Pi_{\mathcal H}(n)\le\sum_{i\le d}\binom ni\le(en/d)^d$ for $n\ge d$.`,
        T`$R(h)\le\hat R_n(h)+\sqrt{\frac{2d\ln(en/d)}n}+\sqrt{\frac{\ln(1/\delta)}{2n}}$.`,
        T`ReLU networks: $c\,WL\ln(W/L)\le\mathrm{VC}\le C\,WL\ln W$. Vacuous once $W$ exceeds $n$.`] },
      { id: 'rademacher', title: 'Rademacher complexity', refs: '@rademacher/definition @rademacher/bound @rademacher/calculus @rademacher/linear @rademacher/networks', items: [
        T`$\hat{\mathfrak R}_S(\mathcal F)=\mathbb E_\sigma\sup_f\frac1n\sum_i\sigma_if(z_i)$, $\mathfrak R_n=\mathbb E_S\hat{\mathfrak R}_S$.`,
        T`Values in $[0,1]$: $\mathbb Ef\le\frac1n\sum_if(z_i)+2\mathfrak R_n+\sqrt{\ln(1/\delta)/2n}$; empirically, $2\hat{\mathfrak R}_S+3\sqrt{\ln(2/\delta)/2n}$.`,
        T`$\hat{\mathfrak R}_S(c\mathcal F+g)=|c|\hat{\mathfrak R}_S(\mathcal F)$; convex hulls are free; a $\rho$-Lipschitz $\phi$ costs $\rho$; Massart: $\sqrt{2\ln N/n}$.`,
        T`$\|w\|_2\le B$, $\|x\|_2\le C$: $BC/\sqrt n$. Margin: $R\le\hat R_\gamma+\frac2\gamma\mathfrak R_n+\sqrt{\ln(1/\delta)/2n}$.`,
        T`Two layers, $\|a\|_1\le B_2$, $\|w_j\|_2\le B_1$: $2B_1B_2C/\sqrt n$ at any width. Deep: products of layer norms.`] },
      { id: 'pacbayes', title: 'PAC-Bayes', refs: '@pacbayes/setup @pacbayes/bound @pacbayes/proof @pacbayes/cases @pacbayes/nonvacuous', items: [
        T`Prior $P$ fixed before the data, any posterior $Q$, the Gibbs predictor $h\sim Q$, and $R(Q)=\mathbb E_{h\sim Q}R(h)$.`,
        T`Loss in $[0,1]$, $n\ge8$, all $Q$: $R(Q)\le\hat R_n(Q)+\sqrt{\frac{\mathrm{KL}(Q\|P)+\ln(2\sqrt n/\delta)}{2n}}$.`,
        T`kl form: $\mathrm{kl}(\hat R_n(Q)\|R(Q))\le\frac{\mathrm{KL}+\ln(2\sqrt n/\delta)}n$, tighter near 0. Pinsker: $\mathrm{kl}(q\|p)\ge2(q-p)^2$.`,
        T`Change of measure: $\mathbb E_Q\phi\le\mathrm{KL}(Q\|P)+\ln\mathbb E_Pe^\phi$.`,
        T`$\mathrm{KL}$: $\ln\frac1{P(h)}$ for a point mass; 0 for $Q=P$; $\frac{\|w-w_0\|^2}{2\sigma^2}$ for Gaussians $N(w,\sigma^2I)$, $N(w_0,\sigma^2I)$.`] },
      { id: 'rethinking', title: 'Rethinking generalization', refs: '@rethinking/experiment @rethinking/rules-out @rethinking/implicit @rethinking/double @rethinking/beyond', items: [
        'Standard networks fit random labels and random pixels (Zhang et al.), so bounds that depend only on the class are vacuous.',
        T`Two layers of ReLU with $2n+d$ weights fit any labels on $n$ points.`,
        T`GD or SGD from $0$ on $\frac12\|Xw-y\|^2$ converges to $w^\dagger=X^\top(XX^\top)^{-1}y$, the minimum-norm solution. Logistic loss on separable data: the max-margin direction.`,
        T`Minimum-norm least squares, $\gamma=p/n$: $\frac{\sigma^2\gamma}{1-\gamma}$ below the threshold, $\|\beta\|^2(1-\frac1\gamma)+\frac{\sigma^2}{\gamma-1}$ above it.`,
        'Beyond uniform convergence: stability, PAC-Bayes with trained posteriors, the neural tangent kernel, norm and margin bounds.'] } ] },

    { part: 'across', title: 'Across the course', blocks: [
      { id: 'which', title: 'Which tool, when', refs: '', items: [
        'One predictor chosen before the data: **Hoeffding**.',
        T`A finite class: the **union bound**, at a cost of $\ln N$.`,
        'Classifiers of finite VC-dimension: the **VC bound**.',
        'Real-valued classes with norm or margin control: **Rademacher** and contraction.',
        'A randomized predictor, or a distance from initialization: **PAC-Bayes**.',
        T`Convex and smooth: gradient descent, $1/k$; Nesterov, $1/k^2$.`,
        T`Strongly convex or PL: linear rates; acceleration turns $\kappa$ into $\sqrt\kappa$.`,
        'Many examples or noisy gradients: SGD. A constant step stops at a floor; a decaying step does not.',
        'Strict saddles: add small random perturbations.',
        T`Smooth target, low dimension: $N^{-s/d}$. High dimension: assume more structure (Barron, composition).`] },
      { id: 'numbers', title: 'Numbers to know', refs: '', items: [
        T`$\ln2\approx0.69$, $\ln10\approx2.30$, $\ln10^6\approx13.8$, $e\approx2.72$.`,
        T`$\sqrt{\ln(2/\delta)/2n}$ at $\delta=0.05$: $0.043$ for $n=10^3$, $0.014$ for $n=10^4$, $0.0043$ for $n=10^5$.`,
        'ResNet-50: about 25.6 million weights and 50 layers. ImageNet: 1.28 million training images.',
        T`Atoms in the observable universe: about $10^{80}$.`,
        T`$\kappa=10^4$: acceleration needs about 100 times fewer steps.`] },
      { id: 'pitfalls', title: 'Common mistakes', refs: '', items: [
        'Hoeffding covers a predictor fixed before the data, not the trained one.',
        'Rates hide constants and describe a limit: a worse rate can win at practical sizes.',
        'Density says nothing about size, training or statistics.',
        'Depth separations are about representation, not about what training finds.',
        'Heavy ball is guaranteed on quadratics only; Nesterov on all convex smooth functions.',
        'Avoiding saddles almost surely does not mean avoiding them quickly.',
        'A vacuous VC bound is correct, only uninformative: counting parameters is the wrong measure.',
        'PAC-Bayes bounds the randomized network, and flatness changes under rescaling.'] },
      { id: 'proofs', title: 'Proof techniques', refs: '', items: [
        'Telescoping a one-step inequality: convex gradient descent.',
        'The descent lemma plus PL, unrolled: linear rates and the SGD floor.',
        'A union bound over a finite class, or over the behaviors on the sample.',
        'Symmetrization: a ghost sample, then random signs.',
        'Bounded differences (McDiarmid): a supremum concentrates.',
        'Peeling layers with contraction: norm bounds for networks.',
        T`The probabilistic method: a random average of $n$ elements (Maurey).`,
        'Packing with bumps of random signs: lower bounds.',
        'Change of measure (PAC-Bayes), an energy function (Nesterov\u2019s ODE), the stable manifold theorem (saddles).'] } ] },
    { part: 'prelim', title: 'Preliminaries', blocks: [
      { id: 'prob', title: 'Probability', refs: '@probability/spaces @probability/expectation @probability/conditioning @probability/gaussians @probability/tails', items: [
        T`$(\Omega,\mathcal F,\mathbb P)$: $\mathcal F$ contains $\Omega$, is closed under complements and countable unions. $\sigma(X)$ holds what $X$ reveals; $Y$ is $\sigma(X)$-measurable iff $Y=g(X)$.`,
        T`$\mathrm{Var}\,\bar X=\sigma^2/n$ for uncorrelated terms. $\mathbb E[Y\mid X]$ is the best predictor in mean square: $\mathbb E(Y-g(X))^2=\mathbb E(\mathbb E[Y\mid X]-g(X))^2+\mathbb E(Y-\mathbb E[Y\mid X])^2$.`,
        T`Gaussian vector: $AX+b\sim\mathcal N(A\mu+b,A\Sigma A^\top)$; uncorrelated components are independent. CLT: $\sqrt n(\bar X-\mu)/\sigma\to\mathcal N(0,1)$ in distribution.`,
        T`Markov $\mathbb P(X\ge t)\le\mathbb EX/t$; Chebyshev $\mathrm{Var}X/t^2$; Hoeffding $2e^{-2nt^2}$ for averages in $[0,1]$; union bound $\mathbb P(\bigcup A_i)\le\sum\mathbb P(A_i)$.`] },
      { id: 'linmod', title: 'Linear models and likelihood', refs: '@linear/ls @linear/mle @linear/logistic @linear/softmax @linear/features', items: [
        T`Least squares: $X^\top X\hat w=X^\top y$, $X\hat w$ the projection of $y$ onto the column space. Gaussian noise makes it the maximum likelihood estimate.`,
        T`Logistic loss $\log(1+e^{-y\,w\cdot x})$ is convex with Hessian $\frac1n\sum\sigma_i(1-\sigma_i)x_ix_i^\top$; on separable data it has no minimizer and $\|w_t\|\to\infty$.`,
        T`Softmax $p_k=e^{z_k}/\sum_je^{z_j}$; cross-entropy gradient $p-e_y$. Gaussian prior $\mathcal N(0,\tau^2I)$ and noise $\sigma^2$: MAP is ridge with $\lambda=\sigma^2/\tau^2$.`] },
      { id: 'bvsel', title: 'Bias, variance and model choice', refs: '@biasvar/fit @biasvar/decomp @biasvar/ridge @biasvar/cv @biasvar/early', items: [
        T`$\mathbb E(\hat f(x)-y)^2=\sigma^2+\mathrm{bias}^2+\mathrm{variance}$. Nested classes: training error falls with size, test error is U-shaped (classically).`,
        T`Ridge keeps $\frac{d_j^2}{d_j^2+\lambda}$ of each singular direction, $\mathrm{df}(\lambda)=\sum_j\frac{d_j^2}{d_j^2+\lambda}$. Lasso, orthonormal design: $\mathrm{sign}(z_j)(|z_j|-\lambda)_+$.`,
        T`$k$-fold CV averages held-out errors over $k$ splits. Leave-one-out for ridge: $(y_i-\hat y_i)/(1-S_{ii})$, no refits.`,
        T`Gradient descent for $t$ steps keeps $1-(1-\eta d^2)^t\approx\frac{d^2}{d^2+1/(\eta t)}$: early stopping is ridge with $\lambda\approx1/(\eta t)$.`] },
      { id: 'classic', title: 'Classical methods', refs: '@classical/knn @classical/trees @classical/bagging @classical/boosting', items: [
        T`Bayes classifier $\mathbf 1[\eta(x)\ge\frac12]$, risk $\mathbb E\min(\eta,1-\eta)$. One nearest neighbor, $n\to\infty$: $R^\star\le R\le2R^\star(1-R^\star)$.`,
        T`Trees split greedily by impurity: the Gini decrease is $2\pi(1-\pi)(p_L-p_R)^2$. Averaging $B$ predictors with correlation $\rho$: variance $\rho\sigma^2+(1-\rho)\sigma^2/B$.`,
        T`AdaBoost with weighted errors $\varepsilon_t=\frac12-\gamma_t$: training error $\le\prod_t2\sqrt{\varepsilon_t(1-\varepsilon_t)}\le e^{-2\sum_t\gamma_t^2}$.`] },
      { id: 'unsup', title: 'Unsupervised learning', refs: '@unsupervised/pca @unsupervised/kmeans @unsupervised/mixtures @unsupervised/autoencoders', items: [
        T`PCA: the top eigenvectors of $\hat\Sigma$ span the best $k$-dimensional subspace, with mean squared error $\lambda_{k+1}+\dots+\lambda_d$ (Eckart and Young: $\sum_{j>k}\sigma_j^2$ for $X$).`,
        T`Lloyd: assign to the nearest center, move centers to means; $W$ never increases, local minima only (NP-hard); k-means++ starts within $O(\log k)$ in expectation.`,
        T`EM: responsibilities $r_{ij}\propto\pi_j\mathcal N(x_i;\mu_j,\Sigma_j)$, then weighted fits. $\log p=\mathrm{ELBO}+\mathrm{KL}$, so the likelihood never decreases.`,
        T`A linear autoencoder of width $k$ learns the projection onto the top $k$ principal components; $E,D$ only up to an invertible matrix.`] },
    ] },
    { part: 'beyond', title: 'Part V. Beyond the outline', blocks: [
      { id: 'arch', title: 'Architectures', refs: '@architectures/symmetry @architectures/conv @architectures/resnet @architectures/rnn @architectures/attention @architectures/gnn', items: [
        T`Equivariant: $f(g\cdot x)=g\cdot f(x)$. Invariant: $f(g\cdot x)=f(x)$.`,
        T`$(w*x)_i=\sum_jw_jx_{i-j}$. A linear $L$ has $LS=SL$ if and only if $Lx=w*x$, with $w=Le_0$.`,
        T`Residual blocks with $K$-Lipschitz branches: $(1-K)^{m-\ell}\|u-v\|\le\|x_m(u)-x_m(v)\|\le(1+K)^{m-\ell}\|u-v\|$.`,
        T`Recurrent, $|\sigma'|\le\gamma$: $\|\partial h_T/\partial h_t\|\le(\gamma\|W\|)^{T-t}$. The LSTM cell path multiplies by the forget gates only.`,
        T`$\mathrm{Attn}(X)=\mathrm{softmax}(QK^\top/\sqrt{d_k})V$, $\mathrm{Attn}(PX)=P\,\mathrm{Attn}(X)$, $\mathrm{Var}(q\cdot k)=d_k$.`,
        'Message passing is at most as strong as the 1-WL test; sum aggregation with a multilayer perceptron (GIN) reaches it.'] },
      { id: 'dyn', title: 'Dynamics and certificates', refs: '@dynamics/flows @dynamics/lyapunov @dynamics/pinn @dynamics/zubov @dynamics/safety', items: [
        T`Euler $x_{k+1}=x_k+hf(x_k)$ is a residual block: $\|x_k-x(t_k)\|\le\frac{hM}{2K}(e^{Kt_k}-1)$.`,
        T`Lyapunov: $V>0$ and $\dot V=\nabla V\cdot f<0$ away from 0 give asymptotic stability; a compact $\{V\le c\}$ with $\dot V<0$ on it, except at 0, lies in $\mathcal D$.`,
        T`$A$ is Hurwitz if and only if $A^\top P+PA=-Q$ has a solution $P\succ0$ for $Q\succ0$; then $\dot V=-x^\top Qx$.`,
        T`For $u'=-au$, $a>0$: $|v'+av|\le\varepsilon$ and $|v(0)-u(0)|\le\varepsilon_0$ give $|v-u|\le\varepsilon_0+\varepsilon/a$.`,
        T`Zubov: $\dot W=-\Psi(1-W)$, $W(0)=0$, $W\to1$ at the boundary give $\mathcal D=\{W<1\}$; $W=1-e^{-V}$ with $V=\int_0^\infty\Psi(\varphi_t)\,dt$.`,
        T`Barrier: $\nabla h\cdot f\ge-\kappa h$ keeps $\{h\ge0\}$ invariant.`] },
      { id: 'rl', title: 'Reinforcement learning', refs: '@rl/mdp @rl/bellman @rl/pg @rl/approx @rl/lqr', items: [
        T`$V^\pi(s)=\mathbb E\sum_t\gamma^tr(s_t,a_t)$; $(TV)(s)=\max_a\bigl[r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V(s')\bigr]$.`,
        T`$\|TV-TU\|_\infty\le\gamma\|V-U\|_\infty$, so $\|V_k-V^\star\|_\infty\le\gamma^k\|V_0-V^\star\|_\infty$. Greedy for $V$ within $\varepsilon$ of $V^\star$: loses at most $2\gamma\varepsilon/(1-\gamma)$.`,
        T`$\nabla\mathbb E_{p_\theta}f=\mathbb E[f\,\nabla\ln p_\theta]$; $\nabla J=\mathbb E\sum_t\gamma^t\nabla\ln\pi_\theta(a_t\mid s_t)\,Q^{\pi_\theta}(s_t,a_t)$. A baseline adds no bias.`,
        T`Fitting errors $\varepsilon$: $\limsup_k\|V_k-V^\star\|_\infty\le\varepsilon/(1-\gamma)$. Approximation, bootstrapping and off-policy data together can diverge.`,
        T`Regulator: $P=Q+A^\top PA-A^\top PB(R+B^\top PB)^{-1}B^\top PA$, $u=-Kx$ with $K=(R+B^\top PB)^{-1}B^\top PA$.`] },
      { id: 'verify', title: 'Verification', refs: '@verify/adversarial @verify/lipschitz @verify/ibp @verify/exact', items: [
        T`Linear $f=w^\top x+b$: the smallest $\|\delta\|_p$ that flips it is $f(x)/\|w\|_q$, $\frac1p+\frac1q=1$.`,
        T`Margin $m(x)$ and every $f_y-f_j$ $L$-Lipschitz: robust on $\|\delta\|<m(x)/L$. $\mathrm{Lip}_2(f)\le\prod_\ell\|W_\ell\|_2$.`,
        T`Intervals: center $Wc+b$, radius $|W|r$, then the activation on the bounds. Sound, looser with depth.`,
        T`ReLU with $l<0<u$: $y\ge0$, $y\ge z$, $y\le ua$, $y\le z-l(1-a)$, $a\in\{0,1\}$. Verification is NP-complete.`] }] },
    { part: 'further', title: 'Part VI. Further topics', blocks: [
      { id: 'wide', title: 'Wide networks and kernels', refs: '@ntk/kernels @ntk/ntk @ntk/width @ntk/lazy', items: [
        T`Kernel ridge regression: $\hat f(x)=k(x,X)(K+\lambda I)^{-1}y$. Random features $k_m=\frac1m\sum_j\phi(w_j\cdot x)\phi(w_j\cdot x')$ are off by $O(1/\sqrt m)$.`,
        T`$\Theta(x,x')=\nabla_\theta f(x)\cdot\nabla_\theta f(x')$; gradient flow gives $\dot u=-\Theta(u-y)$, and $\Theta\succeq\lambda I$ gives $\|u(t)-y\|\le e^{-\lambda t}\|u(0)-y\|$.`,
        T`Constant kernel: the residual along an eigenvector decays like $e^{-\lambda_kt}$, so the smooth part of a target is fitted first.`,
        T`$\frac1{\sqrt m}$ scaling: $\Theta_0=\Theta_\infty+O(1/\sqrt m)$ and weights move by $O(1/\sqrt m)$; $m=\Omega(n^6/\lambda_0^4\delta^3)$ gives $\|u(t)-y\|^2\le e^{-\lambda_0t}\|u(0)-y\|^2$.`,
        T`Lazy: output scale $\alpha\to\infty$ keeps $f$ near $f(\theta_0)+\nabla f(\theta_0)\cdot(\theta-\theta_0)$, a kernel method. The $\frac1m$ mean-field scaling learns features.`] },
      { id: 'bias', title: 'Implicit bias', refs: '@implicit/minnorm @implicit/margin @implicit/geometry @implicit/diagonal @implicit/flat', items: [
        T`Least squares with $\mathrm{rank}\,X=n<d$: gradient descent returns $w_0+X^\top(XX^\top)^{-1}(y-Xw_0)$, the interpolant closest to $w_0$.`,
        T`Separable data, logistic loss: $w_t=\hat w\log t+\rho_t$, so the direction tends to the hard-margin SVM, with error $O(1/\log t)$.`,
        T`Mirror descent: $\arg\min\{D_\psi(w,w_0):Xw=y\}$. Diagonal network $u\odot u-v\odot v$ from $\alpha\mathbf 1$: like $\ell_1$ for small $\alpha$, $\ell_2$ for large $\alpha$.`,
        T`Step $\eta$: a minimum with $\lambda_{\max}(\nabla^2L)>2/\eta$ is unstable. Full-batch training runs with sharpness near $2/\eta$.`] },
      { id: 'initnorm', title: 'Initialization and normalization', refs: '@init/forward @init/backward @init/chaos @init/norm', items: [
        T`$q^{\ell+1}=\sigma_w^2\,\mathbb E[\phi(z)^2]+\sigma_b^2$ and $\chi=\sigma_w^2\,\mathbb E[\phi'(z)^2]$. ReLU: factor $\sigma_w^2/2$, so He: $\mathrm{Var}\,W_{ij}=2/n_{\mathrm{in}}$.`,
        T`Correlations: $c=1$ is a fixed point with slope $\chi$. $\chi<1$ ordered (inputs merge, gradients vanish), $\chi>1$ chaotic, $\chi=1$ the edge of chaos.`,
        T`Normalization: $\gamma\frac{z-\mu}{\sqrt{s^2+\epsilon}}+\beta$, over a batch (batch norm) or over the units of a layer (layer norm).`,
        T`$L(cw)=L(w)$: $w\cdot\nabla L=0$, $\|w_{k+1}\|^2=\|w_k\|^2+\eta^2\|\nabla L\|^2$, effective step $\eta/\|w\|^2$.`] },
      { id: 'gen', title: 'Generative models', refs: '@diffusion/likelihood @diffusion/vae @diffusion/gan @diffusion/score @diffusion/diffusion', items: [
        T`$\mathbb E[-\log p_\theta]=\mathrm{KL}(p_{\mathrm{data}}\,\|\,p_\theta)+H(p_{\mathrm{data}})$. Flows: $\log p_X(x)=\log p_Z(g^{-1}(x))+\log|\det Dg^{-1}(x)|$.`,
        T`$\log p(x)=\mathrm{ELBO}+\mathrm{KL}(q\,\|\,p(z\mid x))$; reparameterize $z=\mu+\sigma\odot\varepsilon$.`,
        T`GAN: $D^\ast=\frac{p_{\mathrm{data}}}{p_{\mathrm{data}}+p_G}$ and $V(G,D^\ast)=2\,\mathrm{JS}-\log4$.`,
        T`Tweedie: $\mathbb E[x\mid\tilde x]=\tilde x+\sigma^2\nabla\log p_\sigma(\tilde x)$; regressing $-\varepsilon/\sigma$ on $\tilde x$ learns the score. Langevin: $x+\eta\nabla\log p(x)+\sqrt{2\eta}\,\xi$.`,
        T`Diffusion: $X_t\mid X_0\sim\mathcal N(\sqrt{\bar\alpha_t}X_0,1-\bar\alpha_t)$. Sample from $t=T$ to 0 with $\frac{dx}{dt}=-\frac12\beta[x+\nabla\log p_t(x)]$ or the reverse SDE.`] },
    ] },
    { part: 'advanced', title: 'Part VII. Advanced topics', blocks: [
      { id: 'meanf', title: 'Mean-field networks', refs: '@meanfield/scalings @meanfield/particles @meanfield/convexity @meanfield/mup @meanfield/features', items: [
        T`$f_m=m^{-\alpha}\sum_ja_j\sigma(w_j\cdot x)$ with step $\eta m^{2\alpha-1}$: units move by $\eta m^{\alpha-1}$, so $m^{-1/2}$ for NTK ($\alpha=\frac12$) and order 1 for mean field ($\alpha=1$).`,
        T`Mean field: $f_\rho=\int\varphi(\theta;\cdot)\,d\rho$, $\partial_t\rho_t=\nabla_\theta\cdot(\rho_t\nabla_\theta V)$ with $V(\theta;\rho)=\mathbb E[(f_\rho(X)-Y)\varphi(\theta;X)]$.`,
        T`The risk is convex in $\rho$. 2-homogeneous units spread over all directions: if the flow converges, it is to a global minimizer.`,
        T`Stable wide limits learn features or are kernels, not both; μP learns features in every layer, and learning rates transfer across widths.`,
        T`Degree-$k$ targets: about $d^{\,k}$ samples for rotation-invariant kernels; one hidden direction: $d$, $d\log d$ or $d^{\,k^\star-1}$ for SGD.`] },
      { id: 'rmtx', title: 'Random matrices', refs: '@rmt/mp @rmt/spike @rmt/ridge @rmt/benign', items: [
        T`$d/n\to\gamma$: eigenvalues of $\hat\Sigma$ follow Marchenko–Pastur on $[(1-\sqrt\gamma)^2,(1+\sqrt\gamma)^2]$, plus an atom $1-1/\gamma$ at 0 if $\gamma>1$.`,
        T`Spike $I+\beta vv^\top$: visible only if $\beta>\sqrt\gamma$; then $\lambda_{\max}\to(1+\beta)(1+\gamma/\beta)$ and $\langle\hat v,v\rangle^2\to\frac{1-\gamma/\beta^2}{1+\gamma/\beta}$.`,
        T`Ridgeless: $\sigma^2\frac{\gamma}{1-\gamma}$ for $\gamma<1$, $r^2(1-\frac1\gamma)+\frac{\sigma^2}{\gamma-1}$ for $\gamma>1$; the peak at $\gamma=1$ disappears at $\lambda^\star=\gamma\sigma^2/r^2$.`,
        T`Benign overfitting iff $r_0/n$, $k^\star/n$ and $n/R_{k^\star}$ tend to 0, with $k^\star=\min\{k:r_k\ge bn\}$: many weak directions absorb the noise.`] },
      { id: 'adapt', title: 'Adaptive optimizers', refs: '@adaptive/precond @adaptive/adagrad @adaptive/adam @adaptive/schedules', items: [
        T`Preconditioned GD on a quadratic: rate $\frac{\kappa_P-1}{\kappa_P+1}$ with $\kappa_P$ the condition number of $P^{-1/2}HP^{-1/2}$.`,
        T`AdaGrad regret $\le\sqrt2\,D_\infty\sum_i\bigl(\sum_tg_{t,i}^2\bigr)^{1/2}$: small when gradients are sparse.`,
        T`Adam: $m_t,v_t$ moving averages of $g_t,g_t^2$, step $\eta\,\hat m_t/(\sqrt{\hat v_t}+\varepsilon)$; invariant to diagonal rescaling; $\beta_1=\beta_2=0$ is sign descent.`,
        T`Adam can fail on convex online problems (AMSGrad fixes it); AdamW decouples weight decay as $-\eta\lambda x_t$.`,
        T`Noisy quadratic: SGD floor $\frac12\sum_i\frac{\eta h_i}{B(2-\eta h_i)}\approx\frac{\eta}{4B}\sum_ih_i$; schedules lower it, batches help up to a critical size.`] },
      { id: 'scal', title: 'Scaling laws', refs: '@scaling/laws @scaling/compute @scaling/theory @scaling/practice', items: [
        T`$L(N,D)=E+AN^{-\alpha}+BD^{-\beta}$; training compute $C\approx6ND$.`,
        T`Compute-optimal: $N_{\mathrm{opt}}\propto C^{\beta/(\alpha+\beta)}$, $D_{\mathrm{opt}}\propto C^{\alpha/(\alpha+\beta)}$, with $\alpha AN^{-\alpha}=\beta BD^{-\beta}$ at the optimum.`,
        T`Power-law spectrum $k^{-(1+a)}$: least squares on the best number of features has loss $\propto n^{-a/(1+a)}$.`,
        T`A data manifold of dimension $d$ cut into $N$ linear pieces: squared error of order $N^{-4/d}$.`,
        'Extrapolate with care: the irreducible term, tuning at each scale and the data mix all move the fit.'] },
    ] },
    { part: 'algorithmic', title: 'Part VIII. Algorithmic approximation', blocks: [
      { id: 'tame', title: 'Definable networks', refs: '@definable/structures @definable/tame @definable/activations @definable/learnability @definable/training', items: [
        T`O-minimal: definable subsets of $\mathbb R$ are finite unions of points and intervals. Semialgebraic sets, $\mathbb R_{\exp}$, $\mathbb R_{\mathrm{an},\exp}$, Pfaffian structures; never $\sin$ on $\mathbb R$.`,
        T`Definable functions are piecewise monotone and $C^p$ with finitely many pieces, uniformly over definable families.`,
        T`Pfaffian chain $\partial_jf_i=P_{ij}(x,f_1,\dots,f_i)$: sigmoid and tanh $(1,2,1)$, softplus $(2,2,1)$, GELU $(2,2,2)$, Swish $(2,4,2)$. ReLU-type: semialgebraic.`,
        T`$\theta=\pi(1+\sum_i\frac{1-y_i}210^i)$: $\mathrm{sign}\sin(\theta10^{-i})=y_i$, infinite VC-dimension. Definable classes: finite VC-dimension; sigmoid networks $O((Wk)^2)$.`,
        T`Kurdyka–Łojasiewicz: $\psi'(f-f^\star)\|\nabla f\|\ge1$; bounded gradient flows of definable losses have finite length and converge.`] },
      { id: 'circ', title: 'Circuits as networks', refs: '@circuits/basics @circuits/gates @circuits/minplus @circuits/numerics @circuits/surgery', items: [
        T`Most Boolean functions of $n$ bits need circuits of size of order $2^n/n$. Formulas cannot reuse: $x^{2^k}$ costs $2^k-1$ products, a circuit $k$.`,
        T`$x\wedge y=\mathrm{ReLU}(x+y-1)$, $x\oplus y=x+y-2\mathrm{ReLU}(x+y-1)$, $\min(a,b)=a-\mathrm{ReLU}(a-b)$: exact. Products: $O(\log(1/\varepsilon))$ units.`,
        T`Compilation: $N$ gates, depth $D$ give $O(N\ell)$ units and $O(D\ell)$ layers, $\ell=\log(DML^D/\varepsilon)$; $L^D$ is the error amplification.`,
        T`Bellman–Ford: $d_t(v)=\min(d_{t-1}(v),\min_ud_{t-1}(u)+w_{uv})$; exact, $O(k^3\log k)$ units. 0-1 principle: check $2^n$ inputs of a sorting network.`,
        T`Power iteration: error $|\lambda_2/\lambda_1|^{2T}$; Newton: $O(\log\log(1/\varepsilon))$ steps. Networks polynomial in $\log(1/\varepsilon)$.`] },
      { id: 'regul', title: 'Regularity and complexity', refs: '@regularity/universal @regularity/continuous @regularity/besov @regularity/analytic @regularity/complexity', items: [
        T`Fixed-size definable networks are not universal (finite VC); superexpressive activations such as $\{\sin,\arcsin\}$ are untame.`,
        T`Hölder-$\alpha$, width $N$, depth $L$: error $O\bigl((N^2L^2\ln N)^{-\alpha/d}\bigr)$; depth at most doubles the exponent.`,
        T`Knots $(i/n)^p$ with $p\ge2/\alpha$: $\|x^\alpha-g_n\|_\infty=O(n^{-2})$, against $n^{-\alpha}$ on equal pieces. Besov balls: deep nets minimax, linear methods not.`,
        T`Holomorphic on a polyellipse: error $\exp(-bN^{1/(d+1)})$, so $(\log(1/\varepsilon))^{d+1}$ parameters.`,
        T`Brownian path: $\mathbb P(\min_j\|B-c_j\|\le\varepsilon)\le2^b\,\frac4\pi e^{-\pi^2/(8\varepsilon^2)}$, about $\varepsilon^{-2}$ bits; $\sqrt x$, as rough, needs $O(\varepsilon^{-1/2})$ units.`] },
    ] },
    { part: 'families', title: 'Part IX. Neural network families', blocks: [
      { id: 'cnnx', title: 'Convolutional networks', refs: '@convnets/fourier @convnets/receptive @convnets/aliasing @convnets/scattering @convnets/groups', items: [
        T`$\widehat{w*x}_k=\hat w_k\hat x_k$: filters are frequency responses; $L$ stacked linear layers have response $\hat w_k^L$.`,
        T`Receptive field $1+\sum_\ell(k_\ell-1)d_\ell\prod_{m<\ell}s_m$; for averaging filters 90% of the weight lies within about $2\times1.645\,\sigma\sqrt L$.`,
        T`Stride $s$: $\widehat{D_sx}_k=\frac1s\sum_r\hat x_{k+rn/s}$, invariance only to shifts by $s$; blur before subsampling.`,
        T`Scattering $|x*\psi_{j_1}|*\phi_J,\dots$: nonexpansive, invariant at large scales, Lipschitz to $C^2$ deformations; $|\hat x|$ is not stable.`,
        T`$L\lambda_g=\lambda_gL$ iff $L$ is a group convolution. Convolutional nets: $O(1)$ samples where orthogonally equivariant learners need $\Omega(d^2)$.`] },
      { id: 'seqx', title: 'Recurrences and state spaces', refs: '@sequence/gates @sequence/computation @sequence/memory @sequence/ssm @sequence/scan', items: [
        T`GRU: $h_t=(1-z_t)\odot h_{t-1}+z_t\odot\tilde h_t$; $\partial h_t/\partial h_{t-1}\approx\mathrm{diag}(1-z_t)$, an identity path.`,
        T`Stack $q=\sum_i(2b_i+1)4^{-i}$, top $\sigma(4q-2)$: exact rational states give Turing completeness; $b$ bits per unit give a finite automaton.`,
        T`$y_t=\sum_kCA^kBx_{t-k}$, $K_k=\sum_ic_i\lambda_i^k$; weight $\tau$ at lag $T$ needs $|\lambda|\ge(\tau/M)^{1/T}$: the curse of memory.`,
        T`Zero-order hold $\bar A=e^{\Delta A}$; HiPPO-LegS $\dot c=-\frac1tAc+\frac1tBu$; Mamba: input-dependent $\Delta_t$ as a gate.`,
        T`Scan: $(a_2,b_2)\bullet(a_1,b_1)=(a_2a_1,a_2b_1+b_2)$, associative: $O(T)$ work, $O(\log T)$ depth.`] },
      { id: 'trfx', title: 'Transformers', refs: '@transformers/kernel @transformers/positions @transformers/depth @transformers/incontext @transformers/limits', items: [
        T`Attention is Nadaraya–Watson: for keys of equal length $e^{q\cdot k/\tau}\propto e^{-\|q-k\|^2/(2\tau)}$; one modern Hopfield update.`,
        T`RoPE: $(R_mq)^\top(R_nk)=q^\top R_{n-m}k$, so scores depend on relative positions only.`,
        T`$\mathrm{diam}(PXW)\le(1-n\delta)\|W\|\mathrm{diam}(X)$: pure attention collapses to rank one; skips and MLPs prevent it. Pre-LN trains without warm-up.`,
        T`One linear attention layer: $\hat y_q=\frac\eta n\sum_iy_ix_i^\top x_q$, one gradient step from 0; trained transformers match least squares in context.`,
        T`Log-precision, fixed depth: $\mathsf{TC}^0$. Chain of thought: linear steps give regular languages, polynomial steps $\mathsf P$. Linear attention: $S_t=S_{t-1}+\phi(k_t)v_t^\top$.`] },
      { id: 'gnnx', title: 'Graph neural networks', refs: '@graphs/aggregation @graphs/power @graphs/spectral @graphs/oversmoothing @graphs/oversquashing', items: [
        T`$f(x_k)=N^{-k}$: sums are injective on multisets of size below $N$; mean sees proportions, max sees sets.`,
        T`Regular graphs of equal size look alike to every message passing network; random node features make it universal.`,
        T`$\mathcal L=I-D^{-1/2}AD^{-1/2}$; degree-$K$ polynomial filters are $K$-hop local; $\hat A=I-\tilde{\mathcal L}$ multiplies $\lambda$ by $1-\lambda$.`,
        T`$\|\hat A^KX-\Pi X\|\le\lambda^K\|X-\Pi X\|$, $E(\hat A^KX)\le\lambda^{2K}E(X)$: oversmoothing. Teleport $X\leftarrow(1-\alpha)\hat AX+\alpha X_0$.`,
        T`$\|\partial h^{(r)}_v/\partial x_u\|\le w^r(\hat A^r)_{vu}$: oversquashing at bottlenecks; rewire where curvature is most negative.`] },
      { id: 'opx', title: 'Neural operators', refs: '@operators/learning @operators/deeponet @operators/fno @operators/complexity @operators/physics', items: [
        T`Chen and Chen: $|\mathcal G(u)(y)-\sum_kb_k(u(x_1),\dots,u(x_m))t_k(y)|<\varepsilon$ on compact sets; DeepONet makes branch and trunk deep.`,
        T`Reconstruction bound: error $\ge\sum_{k>p}\lambda_k$ for outputs in a $p$-dimensional space; equality for principal components.`,
        T`Fourier layer $\sigma(Wv+\mathcal F^{-1}(R\cdot\mathcal Fv))$, $R(k)=0$ for $|k|>k_{\max}$: parameters indexed by modes, so resolution-free.`,
        T`Heat flow: $\hat v_k=e^{-4\pi^2\nu k^2T}\hat u_k$, one Fourier layer; truncation error $\le e^{-4\pi^2\nu(k_{\max}+1)^2T}\|u\|$.`,
        T`Regularity alone: curse of parametric complexity (Lanthaler and Stuart). Structure escapes it: HJ-Net, algebraic DeepONet rates, PINO.`] },
    ] },
  ];
})();
