/* Quiz questions and problems for Part VII (units 23 to 26), in the format of data/quiz.js. */
(() => {
  'use strict';
  const T = String.raw;
  Object.assign(window.App.quiz, {
    meanfield: {
      mcq: [
        { t: T`How far a unit moves`,
          q: T`A two-layer network $m^{-\alpha}\sum_ja_j\sigma(w_j\cdot x)$ is trained with a step size chosen so that its output changes at a rate independent of $m$. In the NTK scaling $\alpha=\frac12$, each unit moves during a fixed amount of training by order`,
          opts: [T`$m^{-1/2}$`, T`$m^{-1}$`, T`$1$`, T`$m^{1/2}$`],
          a: 0,
          why: T`The step size is $\eta m^{2\alpha-1}$ and the gradient with respect to one unit is $m^{-\alpha}$ times order 1, so each unit moves by $\eta m^{\alpha-1}$: $m^{-1/2}$ for $\alpha=\frac12$, order 1 for the mean-field $\alpha=1$.` },
        { t: T`Convex in what?`,
          q: T`For the squared loss, the risk of a two-layer network $f_\rho(x)=\int a\,\sigma(w\cdot x)\,d\rho(a,w)$ is a convex function of`,
          opts: [T`the distribution $\rho$ of its units`, T`its hidden weights $w_j$`, T`all its weights jointly`, T`its width $m$`],
          a: 0,
          why: T`$f_\rho$ is linear in $\rho$ and the squared loss is convex in the prediction, so the risk is convex along mixtures of distributions. In the weights it is not convex: permuting units gives distinct minimizers with non-minimizers between them (Unit 2).` },
        { t: T`What moves a unit`,
          q: T`In the mean-field limit with potential $V(\theta;\rho)=\mathbb E[(f_\rho(X)-Y)\varphi(\theta;X)]$, gradient descent moves a unit at $\theta$ with velocity`,
          opts: [T`$-\nabla_\theta V(\theta;\rho_t)$`, T`$-\nabla_\theta\varphi(\theta;x)$ at a random input`, T`$-V(\theta;\rho_t)\,\theta$`, T`$-\nabla_\rho R(\rho_t)$, the same for every unit`],
          a: 0,
          why: T`The gradient of the risk with respect to one of $m$ units is $\frac1m\nabla_\theta V(\theta_j;\rho_m)$, and the step size $\eta m$ cancels the $\frac1m$. Every unit descends the same potential, which depends on all units through the residual: the Wasserstein gradient flow.` },
        { t: T`The dynamical dichotomy`,
          q: T`According to Yang and Hu (2021), a stable, nontrivial abc-parametrization of a wide multilayer perceptron trained by SGD`,
          opts: [T`either learns features or has a kernel limit, but not both`, T`always learns features in every layer`, T`always has a kernel limit`, T`learns features exactly when it is the NTK parametrization`],
          a: 0,
          why: T`That is the dichotomy. The standard and NTK parametrizations fall on the kernel side; the maximal update parametrization, μP, is the one in which every layer learns features maximally.` },
        { t: T`Tuning on a small model`,
          q: T`In the standard parametrization of a two-layer network, as the width grows the learning rate that trains fastest`,
          opts: [T`shrinks, roughly in proportion to $1/m$ in the example of the figure`, T`stays the same, so it can be tuned on a small model`, T`grows like $m$`, T`does not exist, since training always diverges`],
          a: 0,
          why: T`The output layer's update changes the output by a sum of $m$ terms of the same sign, so the stable step shrinks with $m$. In μP the best learning rate converges as $m$ grows, which is what makes hyperparameter transfer possible.` }],
      problems: [
        { t: T`The first variation and the particle gradient`,
          q: T`Let $R(\rho)=\frac12\mathbb E(f_\rho(X)-Y)^2$ with $f_\rho=\int\varphi(\theta;\cdot)\,d\rho(\theta)$, and $V(\theta;\rho)=\mathbb E[(f_\rho(X)-Y)\varphi(\theta;X)]$. (a) Show that $\frac{d}{ds}R\bigl(\rho+s(\delta_\theta-\rho)\bigr)\big|_{s=0}=V(\theta;\rho)-\int V\,d\rho$. (b) For $\rho_m=\frac1m\sum_j\delta_{\theta_j}$, show that $\nabla_{\theta_j}R(\rho_m)=\frac1m\nabla_\theta V(\theta_j;\rho_m)$.`,
          sol: T`(a) $f_{\rho+s(\delta_\theta-\rho)}=f_\rho+s\bigl(\varphi(\theta;\cdot)-f_\rho\bigr)$, so
$$\frac{d}{ds}R\Big|_{s=0}=\mathbb E\bigl[(f_\rho(X)-Y)\bigl(\varphi(\theta;X)-f_\rho(X)\bigr)\bigr]=\underbrace{V(\theta;\rho)}_{\text{add mass at }\theta}-\underbrace{\mathbb E[(f_\rho-Y)f_\rho]}_{\int V\,d\rho},$$
because $\int V(\theta';\rho)\,d\rho(\theta')=\mathbb E\bigl[(f_\rho-Y)\int\varphi(\theta';X)\,d\rho(\theta')\bigr]=\mathbb E[(f_\rho-Y)f_\rho]$.

(b) $f_{\rho_m}=\frac1m\sum_j\varphi(\theta_j;\cdot)$, so $\nabla_{\theta_j}R=\mathbb E\bigl[(f_{\rho_m}(X)-Y)\frac1m\nabla_\theta\varphi(\theta_j;X)\bigr]=\frac1m\nabla_\theta V(\theta_j;\rho_m)$, differentiating under the expectation.` },
        { t: T`The output at initialization`,
          q: T`Let $a_j$ be independent with mean 0 and variance 1, independent of the $w_j$, which are independent with distribution $\mathcal N(0,I)$. For a fixed input $x$, compute the mean and variance of $f_m(x)=m^{-\alpha}\sum_ja_j\sigma(w_j\cdot x)$, and describe the limits as $m\to\infty$ for $\alpha=\frac12$ and $\alpha=1$.`,
          sol: T`The terms are independent with mean $\mathbb E a\,\mathbb E\sigma(w\cdot x)=0$, so $\mathbb Ef_m(x)=0$ and
$$\underbrace{\mathrm{Var}\,f_m(x)}_{\text{spread at init}}=m^{1-2\alpha}\,\underbrace{\mathbb E\,\sigma(w\cdot x)^2}_{q(x)}.$$
For $\alpha=\frac12$ the variance stays $q(x)$ and, by the central limit theorem, $f_m(x)$ tends to a Gaussian: jointly over inputs, a Gaussian process (Unit 19). For $\alpha=1$ the variance is $q(x)/m\to0$: the mean-field network starts at the deterministic function $\int a\,\sigma(w\cdot x)\,d\rho_0=0$, and everything it computes later is learned.` }] },
    rmt: {
      mcq: [
        { t: T`The edges of the bulk`,
          q: T`With $d/n=0.25$ and isotropic Gaussian data, the eigenvalues of the sample covariance spread, in the limit, over the interval`,
          opts: [T`$[0.25,\,2.25]$`, T`$[0.75,\,1.25]$`, T`$[0,\,4]$`, T`$\{1\}$`],
          a: 0,
          why: T`The edges are $(1\pm\sqrt\gamma)^2=(1\pm0.5)^2$, that is 0.25 and 2.25, although every population eigenvalue is 1.` },
        { t: T`The atom at zero`,
          q: T`With $d/n=4$, the fraction of eigenvalues of the sample covariance that are exactly 0 is`,
          opts: [T`$3/4$`, T`$1/4$`, T`$0$`, T`$1/2$`],
          a: 0,
          why: T`$\hat\Sigma$ has rank at most $n=d/4$, so at least $d-n$ of its $d$ eigenvalues vanish: a fraction $1-1/\gamma=3/4$.` },
        { t: T`When PCA can see a spike`,
          q: T`With $d/n=0.36$ and covariance $I+\beta vv^\top$, the top sample eigenvalue separates from the bulk in the limit exactly when`,
          opts: [T`$\beta>0.6$`, T`$\beta>0.36$`, T`$\beta>1$`, T`$\beta>0$`],
          a: 0,
          why: T`The BBP threshold is $\beta=\sqrt\gamma=0.6$. Below it the top eigenvalue sticks to the edge $(1+\sqrt\gamma)^2$ and the top eigenvector is asymptotically orthogonal to $v$.` },
        { t: T`How much of the spike`,
          q: T`With $d/n=0.25$ and a spike of strength $\beta=1$, the squared overlap $\langle\hat v,v\rangle^2$ tends to`,
          opts: [T`$0.6$`, T`$1$`, T`$0.75$`, T`$0.25$`],
          a: 0,
          why: T`$\frac{1-\gamma/\beta^2}{1+\gamma/\beta}=\frac{0.75}{1.25}=0.6$: well above the threshold $0.5$, yet the top eigenvector carries only 60% of the direction.` },
        { t: T`Which spectrum is benign`,
          q: T`For which covariance can the minimum-norm interpolant of $n$ noisy samples have excess risk close to 0?`,
          opts: [T`a few strong directions, plus many more than $n$ weak directions of small total variance`, T`isotropic, with $d=2n$`, T`isotropic, with $d=n$`, T`isotropic, with $d<n$`],
          a: 0,
          why: T`Benign overfitting needs $k^\star\ll n$ strong directions and a tail with $R_{k^\star}\gg n$ and $r_0\ll n$. With isotropic data the interpolant pays $\sigma^2/(\gamma-1)$ or more, and with $d<n$ it does not interpolate at all.` }],
      problems: [
        { t: T`Ridgeless least squares below the threshold`,
          q: T`Let $X\in\mathbb R^{n\times d}$ have independent $\mathcal N(0,1)$ entries with $d<n-1$, and $y=X\beta+\varepsilon$ with noise of variance $\sigma^2$. (a) Show that least squares has $\mathbb E[\|\hat\beta-\beta\|^2\mid X]=\sigma^2\,\mathrm{tr}(X^\top X)^{-1}$. (b) Using $\mathbb E(X^\top X)^{-1}=\frac1{n-d-1}I$, find the excess risk for isotropic test points, and its limit when $d/n\to\gamma<1$.`,
          sol: T`(a) $\hat\beta-\beta=(X^\top X)^{-1}X^\top\varepsilon$, so
$$\mathbb E[\|\hat\beta-\beta\|^2\mid X]=\sigma^2\,\mathrm{tr}\bigl((X^\top X)^{-1}X^\top X(X^\top X)^{-1}\bigr)=\sigma^2\,\mathrm{tr}(X^\top X)^{-1}.$$

(b) For isotropic test points the excess risk is $\|\hat\beta-\beta\|^2$, with expectation
$$\underbrace{\sigma^2\frac d{n-d-1}}_{\text{exact}}\ \to\ \underbrace{\sigma^2\frac{\gamma}{1-\gamma}}_{\text{the ridgeless formula}},$$
which blows up as $\gamma\to1$: the smallest eigenvalues of $X^\top X/n$ approach $(1-\sqrt\gamma)^2\to0$.` },
        { t: T`The best ridge penalty is a posterior mean`,
          q: T`Let $\beta\sim\mathcal N(0,\frac{r^2}dI)$ independent of $X$ and of the noise $\varepsilon\sim\mathcal N(0,\sigma^2I)$, and $y=X\beta+\varepsilon$ with $n$ rows. (a) Show that the posterior mean of $\beta$ is ridge regression $(X^\top X/n+\lambda I)^{-1}X^\top y/n$ with $\lambda=\frac{d\sigma^2}{nr^2}$. (b) Why does this penalty minimize $\mathbb E\|\hat\beta-\beta\|^2$ over all estimators, and how does it match $\lambda^\star=\gamma\sigma^2/r^2$?`,
          sol: T`(a) The log-posterior is $-\frac1{2\sigma^2}\|y-X\beta\|^2-\frac d{2r^2}\|\beta\|^2$ plus a constant, a concave quadratic whose maximizer, also the posterior mean for a Gaussian posterior, solves
$$\Bigl(X^\top X+\frac{d\sigma^2}{r^2}I\Bigr)\beta=X^\top y\iff\Bigl(\frac{X^\top X}n+\underbrace{\frac{d\sigma^2}{nr^2}}_{\lambda}I\Bigr)\beta=\frac{X^\top y}n.$$

(b) The posterior mean minimizes the expected squared error among all functions of the data, since $\mathbb E\|g(X,y)-\beta\|^2$ is minimized pointwise by $g=\mathbb E[\beta\mid X,y]$. With $d/n\to\gamma$, $\lambda=\frac dn\frac{\sigma^2}{r^2}\to\gamma\sigma^2/r^2=\lambda^\star$, as in the theorem (as in Unit P2, a Gaussian prior gives ridge).` }] },
    adaptive: {
      mcq: [
        { t: T`A diagonal preconditioner and a rotated valley`,
          q: T`The Hessian $H$ has eigenvalues 1 and 100 with eigenvectors along the diagonals $(1,1)$ and $(1,-1)$. With $P=\mathrm{diag}(H)$, the condition number of $P^{-1/2}HP^{-1/2}$ is`,
          opts: [T`$100$`, T`$1$`, T`$10$`, T`$50.5$`],
          a: 0,
          why: T`Both diagonal entries of $H$ are $50.5$, so $P=50.5\,I$ only rescales $H$ and leaves its condition number at 100. A diagonal preconditioner fixes ill-conditioning only along the coordinate axes.` },
        { t: T`One AdaGrad step`,
          q: T`A coordinate receives the gradients 3 and then 4. AdaGrad's second step on it moves the coordinate by`,
          opts: [T`$0.8\,\eta$`, T`$4\,\eta$`, T`$\eta$`, T`$\eta/7$`],
          a: 0,
          why: T`After the second gradient $G=3^2+4^2=25$, so the step is $\eta\cdot4/\sqrt{25}=0.8\,\eta$.` },
        { t: T`Adam without averaging`,
          q: T`With $\beta_1=\beta_2=0$ and $\varepsilon=0$, the Adam update is`,
          opts: [T`sign descent, $x-\eta\,\mathrm{sign}(g)$`, T`gradient descent, $x-\eta g$`, T`AdaGrad`, T`Newton's method on the diagonal`],
          a: 0,
          why: T`Then $\hat m_t=g_t$ and $\sqrt{\hat v_t}=|g_t|$ coordinatewise, so each coordinate moves by exactly $\eta$ against the sign of its gradient.` },
        { t: T`Why decouple weight decay`,
          q: T`With Adam, adding $\frac\lambda2\|x\|^2$ to the loss differs from AdamW's weight decay because`,
          opts: [T`the penalty's gradient $\lambda x$ is divided by $\sqrt{\hat v_t}$, so weights with large gradients are decayed less`, T`the penalty is not differentiable`, T`AdamW uses no momentum`, T`there is no difference`],
          a: 0,
          why: T`Inside Adam every gradient component is normalized, including the penalty's, which changes its strength coordinate by coordinate. AdamW subtracts $\eta\lambda x$ directly, so all weights decay at the same rate.` },
        { t: T`The critical batch size`,
          q: T`In the noisy quadratic model, past the critical batch size`,
          opts: [T`doubling the batch no longer halves the number of steps to a given loss`, T`training diverges`, T`the noise floor grows`, T`a constant step size reaches zero loss`],
          a: 0,
          why: T`Below it, larger batches cut the noise and let a larger step be used, so steps fall in proportion. Above it the deterministic contraction $(1-\eta h_i)$ limits progress and extra batch size is wasted.` }],
      problems: [
        { t: T`The telescoping lemma behind AdaGrad`,
          q: T`Let $a_1,\dots,a_T\ge0$ with $A_t=\sum_{s\le t}a_s>0$. (a) Prove $\sum_{t=1}^Ta_t/\sqrt{A_t}\le2\sqrt{A_T}$. (b) For one coordinate of AdaGrad with $G_t=\sum_{s\le t}g_s^2$, deduce that $\sum_t\eta g_t^2/\sqrt{G_t}\le2\eta\sqrt{G_T}$, and say why this grows slower than $T$ when gradients are sparse.`,
          sol: T`(a) For each $t$, with $A_0=0$,
$$\sqrt{A_t}-\sqrt{A_{t-1}}=\frac{a_t}{\sqrt{A_t}+\sqrt{A_{t-1}}}\ \ge\ \underbrace{\frac{a_t}{2\sqrt{A_t}}}_{\text{one term of the sum}},$$
and summing telescopes to $\sum_ta_t/\sqrt{A_t}\le2\sqrt{A_T}$.

(b) Take $a_t=g_t^2$. The sum of the squared steps' contributions is at most $2\eta\sqrt{\sum_tg_t^2}$. If the coordinate receives a nonzero gradient of size at most $G$ in only $k\ll T$ rounds, this is at most $2\eta G\sqrt k$, not $2\eta G\sqrt T$: rare features pay only for the rounds in which they appear.` },
        { t: T`The noise floor`,
          q: T`In one direction of the noisy quadratic model, $x_{t+1}=(1-\eta h)x_t-\eta\xi_t$ with $\xi_t$ independent, mean 0, variance $h/B$. (a) Find the fixed point of $\mathbb Ex_t^2$ and the floor of the loss $\frac12h\,\mathbb Ex^2$. (b) Compare halving $\eta$ with doubling $B$: what does each do to the floor and to the speed of contraction?`,
          sol: T`(a) $\mathbb Ex_{t+1}^2=(1-\eta h)^2\mathbb Ex_t^2+\eta^2h/B$, with fixed point
$$\mathbb Ex^2=\frac{\eta^2h/B}{1-(1-\eta h)^2}=\frac{\eta}{B(2-\eta h)},\qquad\underbrace{\tfrac12h\,\mathbb Ex^2=\frac{\eta h}{2B(2-\eta h)}}_{\text{floor}}\approx\frac{\eta h}{4B}.$$

(b) Both roughly halve the floor. Halving $\eta$ also changes the contraction factor from $(1-\eta h)^2$ to $(1-\eta h/2)^2$, so approaching the floor takes about twice as many steps. Doubling $B$ leaves the contraction alone: same number of steps, half the floor. That is why larger batches help, until the floor no longer matters and only contraction does: the critical batch size.` }] },
    scaling: {
      mcq: [
        { t: T`Reading a small exponent`,
          q: T`If the reducible loss scales like $N^{-0.076}$, multiplying the number of parameters by 10 multiplies the reducible loss by about`,
          opts: [T`$0.84$`, T`$0.076$`, T`$0.5$`, T`$0.99$`],
          a: 0,
          why: T`$10^{-0.076}=e^{-0.076\ln10}\approx e^{-0.175}\approx0.84$: a 16% reduction per factor of ten, the same at every scale.` },
        { t: T`Equal exponents`,
          q: T`For $L=E+AN^{-\alpha}+BD^{-\beta}$ with $\alpha=\beta$ and compute $C=6ND$, the compute-optimal number of parameters grows like`,
          opts: [T`$C^{1/2}$`, T`$C$`, T`$C^{0.73}$`, T`$C^{\alpha}$`],
          a: 0,
          why: T`$N_{\mathrm{opt}}\propto C^{\beta/(\alpha+\beta)}=C^{1/2}$, and the tokens grow like $C^{1/2}$ too, a fixed number of tokens per parameter.` },
        { t: T`Counting compute`,
          q: T`With $C\approx6ND$, doubling both the model size and the number of training tokens multiplies the training compute by`,
          opts: [T`4`, T`2`, T`6`, T`12`],
          a: 0,
          why: T`$C$ is proportional to the product $ND$, so doubling each multiplies it by $2\times2=4$.` },
        { t: T`A straight line through curved data`,
          q: T`The true law is $L=E+AN^{-\alpha}$ with $E>0$. A straight line is fitted to $\log L$ against $\log N$ over small models and extended to much larger ones. It predicts`,
          opts: [T`too low a loss, because the line is steeper than the curve far out`, T`too high a loss`, T`the right loss, since a power law is a straight line`, T`a loss below zero`],
          a: 0,
          why: T`$\log L$ is concave in $\log N$: the curve flattens as it nears $E$. A chord over small $N$ is steeper than the curve's slope far out, so the line falls below the true loss.` },
        { t: T`The best number of features`,
          q: T`In the model with signal power $k^{-(1+a)}$ on feature $k$ and $n$ samples, the best number of features grows like`,
          opts: [T`$n^{1/(1+a)}$`, T`$n$`, T`$n^{a}$`, T`$\log n$`],
          a: 0,
          why: T`Balancing the left-out tail $\frac caN^{-a}$ against the estimation error $\sigma^2N/n$ gives $cN^{-a-1}=\sigma^2/n$, so $N\propto n^{1/(1+a)}$, and the loss falls like $n^{-a/(1+a)}$.` }],
      problems: [
        { t: T`The compute-optimal split`,
          q: T`Minimize $L(N,D)=E+AN^{-\alpha}+BD^{-\beta}$ subject to $6ND=C$. (a) Derive $N_{\mathrm{opt}}$ and $D_{\mathrm{opt}}$. (b) Find the number of tokens per parameter at the optimum, and show it does not depend on $C$ exactly when $\alpha=\beta$.`,
          sol: T`(a) With $D=C/(6N)$, $L=E+AN^{-\alpha}+B(C/6)^{-\beta}N^{\beta}$, convex in $\log N$. Setting the derivative to zero,
$$\alpha AN^{-\alpha}=\beta B\Bigl(\frac C6\Bigr)^{-\beta}N^{\beta}\iff N_{\mathrm{opt}}=G\Bigl(\frac C6\Bigr)^{\frac\beta{\alpha+\beta}},\quad G=\Bigl(\frac{\alpha A}{\beta B}\Bigr)^{\frac1{\alpha+\beta}},$$
and $D_{\mathrm{opt}}=\frac{C/6}{N_{\mathrm{opt}}}=G^{-1}(C/6)^{\frac\alpha{\alpha+\beta}}$.

(b) $\frac{D_{\mathrm{opt}}}{N_{\mathrm{opt}}}=G^{-2}\Bigl(\frac C6\Bigr)^{\frac{\alpha-\beta}{\alpha+\beta}}$, which is independent of $C$ exactly when $\alpha=\beta$. With $\alpha<\beta$ the ratio falls as compute grows: parameters should grow faster than data.` },
        { t: T`A power law from a spectrum`,
          q: T`Use the approximation $L(N)\approx\frac caN^{-a}+\sigma^2\frac Nn$ for the excess loss of least squares on the first $N$ features. (a) Find the minimizing $N^\star$ and the minimal loss. (b) For $a=1$, by what factor does the minimal loss fall when $n$ grows by 100?`,
          sol: T`(a) $L'(N)=-cN^{-a-1}+\sigma^2/n=0$ gives $N^\star=(cn/\sigma^2)^{1/(1+a)}$. There $\frac caN^{\star-a}=\frac1a\cdot cN^{\star-a-1}N^\star=\frac1a\frac{\sigma^2N^\star}n$, so
$$\underbrace{L(N^\star)}_{\text{best loss}}=\Bigl(1+\frac1a\Bigr)\frac{\sigma^2N^\star}n=\Bigl(1+\frac1a\Bigr)c^{\frac1{1+a}}\Bigl(\frac{\sigma^2}n\Bigr)^{\frac a{1+a}}.$$

(b) For $a=1$ the loss scales like $n^{-1/2}$, so 100 times more samples divide it by 10, while the best number of features grows by a factor of 10.` }] },
  });
})();
