/* Part III, Optimization: units 7 to 10. Same markup as part1.js. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;

  /* ------------------------------------------------------------------ 7 */
  App.units.push({
    id: 'gd', n: 7, part: 'opt', minutes: 65,
    title: 'Gradient descent',
    blurb: 'The descent lemma, and the three rates it gives: stationary points, 1/k for convex functions, linear under a PL inequality.',
    goals: [
      'Prove the descent lemma and the $1/K$ bound on the squared gradient for smooth non-convex functions.',
      'State and prove the rates of gradient descent: $1/k$ for convex functions, linear for strongly convex or PL functions.',
      'Analyze gradient descent on a quadratic exactly: the stability threshold $2/L$ and the role of the condition number.',
      'Explain why the PL inequality, not strong convexity, is the right condition for network losses.'],
    sections: [
      { id: 'descent', title: 'Smoothness and the descent lemma', body: T`
Gradient descent on a differentiable $f:\mathbb R^p\to\mathbb R$ iterates

$$\underbrace{x_{k+1}}_{\text{next point}}=\underbrace{x_k}_{\text{current point}}-\underbrace{\eta}_{\text{step size}}\,\underbrace{\nabla f(x_k)}_{\text{direction of steepest increase}}$$

with a step size (learning rate) $\eta>0$. One assumption makes it analyzable.

:::thm Definition | smoothness
$f$ is **$L$-smooth** if its gradient is $L$-Lipschitz: $\|\nabla f(x)-\nabla f(y)\|\le L\,\|x-y\|$ for all $x,y$. For twice differentiable $f$ this says that every eigenvalue of every Hessian lies in $[-L,L]$.
:::

:::thm Lemma | descent lemma
If $f$ is $L$-smooth then for all $x,y$

$$\underbrace{f(y)}_{\substack{\text{value}\\\text{at }y\text{}}}\le\overbrace{\underbrace{f(x)+\langle\nabla f(x),y-x\rangle}_{\text{tangent plane}}+\underbrace{\tfrac L2\|y-x\|^2}_{\text{curvature term}}}^{\text{a quadratic upper bound}},$$

and therefore one gradient step satisfies

$$\underbrace{f(x_{k+1})}_{\text{new value}}\le\underbrace{f(x_k)}_{\text{old value}}-\overbrace{\underbrace{\eta\bigl(1-\tfrac{L\eta}2\bigr)}_{>0\text{ when }\eta<2/L}\|\nabla f(x_k)\|^2}^{\text{guaranteed decrease}}.$$
:::

:::proof Proof
Write $f(y)-f(x)-\langle\nabla f(x),y-x\rangle=\int_0^1\langle\nabla f(x+t(y-x))-\nabla f(x),\,y-x\rangle\,dt$ and bound the integrand by $Lt\,\|y-x\|^2$. Then put $y=x-\eta\nabla f(x)$.
:::

:::fig descent
Move the current point and the step. The function lies below the parabola, so the step that minimizes the parabola, $\eta=1/L$, is guaranteed to lower the loss. Set $L$ below 2.35, the true constant, and the parabola stops being an upper bound.
:::

So for any $\eta<2/L$ the loss decreases at every step, by an amount proportional to the squared gradient, and $\eta=1/L$ maximizes the guaranteed decrease, $\|\nabla f\|^2/2L$. No convexity is used. Summing the decreases gives the first theorem.

:::thm Theorem | gradient descent finds stationary points
Let $f$ be $L$-smooth and bounded below by $f^\star$, and $\eta=1/L$. Then

$$\underbrace{\min_{k<K}\|\nabla f(x_k)\|^2}_{\text{smallest gradient so far}}\le\underbrace{\frac{2L\,\bigl(f(x_0)-f^\star\bigr)}K}_{\text{rate }1/K}.$$
:::

:::fig stationary
Gradient descent with step size $\eta$ ($1/L$ at the start) on a wavy non-convex function, against the bound of the theorem.
:::

That is all one can say in general for a non-convex loss: gradients become small. Whether the stationary point reached is a minimum is the question of Unit 10.
` },
      { id: 'convex', title: 'Convex functions: the rate 1/k', body: T`
:::thm Theorem | convex and smooth
Let $f$ be convex and $L$-smooth with a minimizer $x^\star$, and $\eta=1/L$. Then

$$\underbrace{f(x_k)-f^\star}_{\text{gap after }k\text{ steps}}\le\underbrace{\frac{L\,\|x_0-x^\star\|^2}{2k}}_{\text{rate }1/k}.$$
:::

:::proof Proof idea
Convexity gives $f(x_k)-f^\star\le\langle\nabla f(x_k),x_k-x^\star\rangle$. Combined with the descent lemma,

$$\underbrace{f(x_{k+1})-f^\star}_{\text{gap after the step}}\le\tfrac L2\bigl(\underbrace{\|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2}_{\text{telescopes when summed over }k}\bigr),$$

which telescopes. The details are a problem under Prove.
:::

Accuracy $\varepsilon$ takes about $L\|x_0-x^\star\|^2/2\varepsilon$ steps. This is **sublinear** convergence: each further digit of accuracy costs ten times as many steps.

:::fig rate1k
Gradient descent on a convex quadratic whose eigenvalues decay to nearly zero, so that only the sublinear bound applies.
:::
` },
      { id: 'strong', title: 'Strong convexity: linear convergence', body: T`
:::thm Definition | strong convexity and condition number
$f$ is **$\mu$-strongly convex** if $f(y)\ge f(x)+\langle\nabla f(x),y-x\rangle+\tfrac\mu2\|y-x\|^2$ for all $x,y$. For twice differentiable $f$ this says that every Hessian eigenvalue is at least $\mu$. The ratio $\kappa=L/\mu$ is the **condition number**.
:::

:::thm Theorem | strongly convex and smooth
If $f$ is $\mu$-strongly convex and $L$-smooth and $\eta=1/L$, then

$$\underbrace{f(x_k)-f^\star}_{\text{gap now}}\le\underbrace{\Bigl(1-\frac1\kappa\Bigr)^k}_{\text{linear rate, }\kappa=L/\mu}\underbrace{\bigl(f(x_0)-f^\star\bigr)}_{\text{gap at the start}}.$$
:::

The error shrinks by a constant factor per step: **linear** convergence, a straight line on a logarithmic axis. Accuracy $\varepsilon$ takes about $\kappa\ln(1/\varepsilon)$ steps, so each further digit costs the same number of steps.

On a quadratic everything is explicit, and the figure under Play shows it. For $f(x)=\tfrac12x^\top Hx$ with eigenvalues between $\mu$ and $L$, the component of $x_k$ along an eigenvector with eigenvalue $\lambda$ is multiplied by $1-\eta\lambda$ at each step. So:

- convergence requires $|1-\eta\lambda|<1$ for every eigenvalue, that is, $\eta<2/L$;
- with $\eta=1/L$ the slowest direction contracts by $1-1/\kappa$ per step;
- the best constant step is $\eta=2/(L+\mu)$, with contraction $(\kappa-1)/(\kappa+1)$.

:::fig contract
On a quadratic the error along an eigenvector with eigenvalue $\lambda$ is multiplied by $1-\eta\lambda$ at each step. Move the step and watch the worst direction.
:::

In a narrow valley (large $\kappa$) the step is limited by the steep direction, and progress along the flat direction is slow. This is the problem that momentum addresses in Unit 8.
` },
      { id: 'pl', title: 'Linear convergence without convexity', body: T`
Network losses are not convex and their minimizers are not isolated (Unit 2), so strong convexity never holds. A weaker condition is enough.

:::thm Definition | Polyak-Łojasiewicz inequality
$f$ satisfies the **PL inequality** with constant $\mu>0$ if $\tfrac12\|\nabla f(x)\|^2\ge\mu\,\bigl(f(x)-f^\star\bigr)$ for all $x$.
:::

It says that the gradient is large wherever the loss is far from optimal. It requires neither convexity nor a unique minimizer, but it does imply that every stationary point is a global minimizer. Strong convexity with constant $\mu$ implies PL with the same constant.

:::thm Theorem | gradient descent under PL
If $f$ is $L$-smooth and satisfies the PL inequality with constant $\mu$, then gradient descent with $\eta=1/L$ satisfies

$$\underbrace{f(x_k)-f^\star}_{\text{gap now}}\le\underbrace{\Bigl(1-\frac\mu L\Bigr)^k}_{\text{no convexity needed}}\underbrace{\bigl(f(x_0)-f^\star\bigr)}_{\text{gap at the start}}.$$
:::

:::proof Proof
By the descent lemma and then PL, $f(x_{k+1})\le f(x_k)-\tfrac1{2L}\|\nabla f(x_k)\|^2\le f(x_k)-\tfrac\mu L\bigl(f(x_k)-f^\star\bigr)$. Subtract $f^\star$ from both sides.
:::

:::fig pl
The non-convex function $x^2+a\sin^2x$ satisfies the PL inequality; $a=3$ is the standard example of Karimi, Nutini and Schmidt (2016). Gradient descent on it converges linearly from any start.
:::

Two lines, and it is the template for most convergence proofs for wide networks: show that the training loss satisfies a PL-type inequality in a neighborhood of the initialization, and that gradient descent stays in that neighborhood.

:::note Example
Least squares $f(w)=\tfrac12\|Aw-b\|^2$ satisfies PL with $\mu$ the smallest *non-zero* eigenvalue of $A^\top A$, even when $A$ has a kernel and the minimizers form a whole subspace. Strong convexity fails; linear convergence holds. This is a problem under Prove.
:::

:::table conditions
` },
      { id: 'step', title: 'What the theory says about the step size', body: T`
The results of this unit fit in three lines.

- For any $\eta<2/L$ the loss decreases at every step.
- $\eta=1/L$ gives the best guaranteed decrease, and all the rates above.
- On a quadratic, steps beyond $2/L$ diverge.

:::fig stepsize
The loss after $K$ steps as a function of the step size, for a quadratic with condition number $\kappa$. The dashed lines mark $1/L$, the best constant step $2/(L+\mu)$ and the stability limit $2/L$.
:::

For a network, $L$ is not known, and the loss is not globally smooth: the largest Hessian eigenvalue changes along the trajectory. Practitioners tune $\eta$, and the largest stable step is governed by the sharpest direction currently seen.

:::note Beyond the theory
Empirically, full-batch gradient descent on networks often runs with the largest Hessian eigenvalue hovering just above $2/\eta$, a regime called the edge of stability (Cohen, Kaur, Li, Kolter and Talwalkar, 2021). The loss still falls over long time scales although it does not fall at every step. The classical analysis above does not cover this regime.
:::

:::clip u7-steps
Watch gradient descent with four step sizes on one quadratic.
:::
` },
    ],
    demos: ['gd'],
    takeaways: [
      '$L$-smooth: a step of size $1/L$ decreases $f$ by at least $\\|\\nabla f\\|^2/2L$.',
      'Non-convex: $\\min_{k<K}\\|\\nabla f(x_k)\\|^2\\le2L(f(x_0)-f^\\star)/K$. Convex: $f(x_k)-f^\\star\\le L\\|x_0-x^\\star\\|^2/2k$. Strongly convex or PL: $(1-\\mu/L)^k$.',
      'On a quadratic the mode with eigenvalue $\\lambda$ contracts by $|1-\\eta\\lambda|$: stable exactly when $\\eta<2/L$, and $\\kappa$ sets the speed.',
      'The PL inequality gives linear rates without convexity.'],
    read: [['gg', 'The sections on gradient descent: convex, strongly convex and PL, one proof each.'], ['bubeck', 'The chapter on dimension-free convex optimization.'], ['karimi', 'A short paper on the PL inequality. Read it in full.'], ['boyd', 'Chapter 9, for background on unconstrained minimization.'], ['telgarsky', 'The optimization part.'], ['pz', 'The part on optimization.'], ['jentzen', 'Gradient methods with every detail written out.'], ['nesterov', 'Chapter 2. Through a library.'], ['goodfellow', 'Section 4.3 and chapter 8, for practice.'], ['prince', 'Chapter 6: fitting models.'], ['hegde', 'Chapter 4: an optimization primer.']],
    watch: [['voberman1', 'Algorithms and convergence results in one tutorial.'], ['vhazan1', 'Optimization for machine learning, first lecture.'], ['vgood8', 'What is done in practice.']],
  });

  /* ------------------------------------------------------------------ 8 */
  App.units.push({
    id: 'momentum', n: 8, part: 'opt', minutes: 60,
    title: 'Acceleration',
    blurb: 'Gradient descent is not the best first-order method. Momentum closes the gap, and a differential equation explains why.',
    goals: [
      'State the lower bounds for first-order methods and identify the gap left by gradient descent.',
      'Analyze heavy ball on a quadratic through its characteristic roots and derive the best parameters.',
      'State Nesterov\'s method and its rates for convex and strongly convex functions.',
      'Derive the $1/t^2$ rate of the limiting differential equation from its energy.'],
    sections: [
      { id: 'lower', title: 'Is gradient descent the best possible?', body: T`
Gradient descent needs about $\kappa\ln(1/\varepsilon)$ steps on strongly convex problems and about $1/\varepsilon$ on merely convex ones. Could another method that only uses gradients do better?

Call an algorithm a **first-order method** if each iterate lies in $x_0+\mathrm{span}\{\nabla f(x_0),\dots,\nabla f(x_{k-1})\}$. It may combine all past gradients however it likes.

:::thm Theorem | lower bounds for first-order methods
For every first-order method and every $k\le(p-1)/2$ there is a convex $L$-smooth function on $\mathbb R^p$ with

$$\underbrace{f(x_k)-f^\star}_{\text{gap of any such method}}\ge\underbrace{\frac{3L\,\|x_0-x^\star\|^2}{32\,(k+1)^2}}_{\text{no first-order method beats }1/k^2}.$$

In the $\mu$-strongly convex case there is, in large enough dimension, a function with

$$\underbrace{\|x_k-x^\star\|^2}_{\substack{\text{distance after}\\\text{}k\text{ steps}}}\ge\underbrace{\Bigl(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\Bigr)^{2k}}_{\text{the rate depends on }\sqrt\kappa}\underbrace{\|x_0-x^\star\|^2}_{\text{at the start}}.$$
:::

These are due to Nemirovski and Yudin and to Nesterov. The hard function is a quadratic whose Hessian is tridiagonal, a chain: each gradient evaluation can carry information only one coordinate further.

:::fig chain
Gradient descent on the chain quadratic $\tfrac L4\bigl(\tfrac12[x_1^2+\sum_i(x_i-x_{i+1})^2+x_p^2]-x_1\bigr)$ in $p$ dimensions (41 at the start), from $x_0=0$. Every first-order method has the same blind spot.
:::

So the best conceivable performance is $1/k^2$, or $\sqrt\kappa\ln(1/\varepsilon)$ steps. Gradient descent misses both, by a factor $k$ in one case and $\sqrt\kappa$ in the other. Methods that close the gap are called **accelerated**.

:::table rates
` },
      { id: 'heavy', title: 'Heavy ball', body: T`
Polyak (1964) added inertia:

$$\underbrace{x_{k+1}}_{\substack{\text{next}\\\text{point}}}=x_k-\underbrace{\alpha\,\nabla f(x_k)}_{\text{gradient step}}+\underbrace{\beta\,(x_k-x_{k-1})}_{\text{momentum: repeat the last move}}.$$

The extra term keeps moving in the direction of the last step, like a ball with mass rolling through a valley. Oscillations across the valley cancel; progress along it accumulates.

:::thm Theorem | heavy ball on quadratics
Let $f$ be a quadratic with Hessian eigenvalues in $[\mu,L]$. With

$$\underbrace{\alpha=\frac4{(\sqrt L+\sqrt\mu)^2}}_{\text{step size}},\qquad\underbrace{\beta=\Bigl(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\Bigr)^2}_{\text{momentum}},$$

the distance to the minimizer contracts asymptotically by the factor $\dfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\approx1-\dfrac2{\sqrt\kappa}$ per step.
:::

:::proof Proof idea
In each eigen-direction the iteration is a two-term linear recurrence, $x_{k+1}=(1+\beta-\alpha\lambda)\,x_k-\beta\,x_{k-1}$. Its characteristic roots are complex, of modulus $\sqrt\beta$, exactly when $(1-\sqrt\beta)^2\le\alpha\lambda\le(1+\sqrt\beta)^2$. The stated $\alpha$ and $\beta$ are the choice that puts every $\lambda\in[\mu,L]$ in that range with $\beta$ as small as possible.
:::

So $\kappa\ln(1/\varepsilon)$ becomes $\sqrt\kappa\ln(1/\varepsilon)$: for $\kappa=10^4$, a hundred times fewer steps. The figure lets you tune $\beta$. Note what happens with too little and with too much.

:::note Caution
The guarantee is for quadratics. For general strongly convex smooth functions, heavy ball with these parameters can fail to converge; Lessard, Recht and Packard (2016) give a one-dimensional counterexample.
:::

:::fig hb
On each eigen-direction of a quadratic the heavy-ball iteration is a linear recursion of order two. Detune $\beta$ to see the flat profile break.
:::
` },
      { id: 'nesterov', title: 'Nesterov\'s accelerated gradient', body: T`
Nesterov (1983) evaluates the gradient at a look-ahead point:

$$\underbrace{y_k=x_k+\beta_k\,(x_k-x_{k-1})}_{\text{look ahead}},\qquad\underbrace{x_{k+1}=y_k-\tfrac1L\nabla f(y_k)}_{\text{gradient step from there}}.$$

:::thm Theorem | Nesterov
Let $f$ be convex and $L$-smooth. With $\beta_k=\dfrac{k-1}{k+2}$,

$$\underbrace{f(x_k)-f^\star}_{\text{gap after }k\text{ steps}}\le\underbrace{\frac{2L\,\|x_0-x^\star\|^2}{(k+1)^2}}_{\text{rate }1/k^2\text{, the best possible}}.$$

If $f$ is also $\mu$-strongly convex, the constant choice $\beta=\dfrac{\sqrt\kappa-1}{\sqrt\kappa+1}$ gives $f(x_k)-f^\star\le C\,\bigl(1-1/\sqrt\kappa\bigr)^k$ with $C=\tfrac{L+\mu}2\|x_0-x^\star\|^2$.
:::

Both rates match the lower bounds up to constants, for all convex smooth functions and not only for quadratics. That is the sense in which Nesterov's method is optimal.

:::fig nesterov
The convex quadratic of Unit 7, now with Nesterov's method as well.
:::

The original proof is famously unintuitive. The continuous-time view below is the most transparent explanation known.
` },
      { id: 'ode', title: 'Acceleration as a differential equation', body: T`
Let the step size tend to zero. Gradient descent becomes the **gradient flow** $\dot X=-\nabla f(X)$, along which $f(X(t))-f^\star\le\|x_0-x^\star\|^2/2t$ for convex $f$.

:::thm Theorem | Su, Boyd and Candès
The continuous-time limit of Nesterov's method with $\beta_k=\frac{k-1}{k+2}$ is

$$\underbrace{\ddot X}_{\text{acceleration}}+\underbrace{\frac3t\,\dot X}_{\text{friction that fades}}+\underbrace{\nabla f(X)}_{\text{force}}=0,\qquad X(0)=x_0,\quad\dot X(0)=0,$$

and for convex $f$ its solution satisfies $f(X(t))-f^\star\le\dfrac{2\,\|x_0-x^\star\|^2}{t^2}$.
:::

:::proof Proof idea
The energy

$$\underbrace{\mathcal E(t)}_{\text{energy}}=\underbrace{t^2\bigl(f(X)-f^\star\bigr)}_{\text{weighted gap}}+\underbrace{2\,\bigl\|X+\tfrac t2\dot X-x^\star\bigr\|^2}_{\text{weighted distance}}$$

is non-increasing along solutions: differentiate, substitute the equation, and use convexity. The computation is a problem under Prove. Then $t^2\bigl(f(X(t))-f^\star\bigr)\le\mathcal E(0)=2\|x_0-x^\star\|^2$.
:::

This is a second-order equation with friction: a ball with mass in the potential $f$, with a damping $3/t$ that fades over time. Gradient flow is the massless, heavily damped limit. The vanishing damping is what turns $1/t$ into $1/t^2$.

:::fig ode
Nesterov's method on $f(x)=cx^2/2$ ($c=1$ at the start) with step $s$, iterate $k$ drawn at time $t=k\sqrt s$, against the solution of the differential equation and the gradient flow.
:::

:::clip u8-ode
Watch the accelerated ODE swing to the minimum, below its 1/t² bound.
:::
` },
      { id: 'practice', title: 'Momentum in practice', body: T`
SGD with momentum and Adam, the default optimizers for networks, both carry a velocity term, and a momentum of 0.9 is a common default. The theory above explains the benefit on ill-conditioned deterministic problems. Two cautions carry over to Unit 9.

- With noisy gradients the worst-case advantage of acceleration disappears: the noise, not the conditioning, limits the rate.
- Momentum averages gradients over about $1/(1-\beta)$ steps, so part of its practical effect is to smooth the noise.

:::fig ema
With $v_t=\beta v_{t-1}+(1-\beta)g_t$, the gradient from $j$ steps ago has weight $(1-\beta)\beta^j$. The gradients here are 1 plus noise of size $\sigma$.
:::

:::table methods
` },
    ],
    demos: ['momentum'],
    takeaways: [
      'Lower bounds for first-order methods: $1/k^2$ for convex functions, $((\\sqrt\\kappa-1)/(\\sqrt\\kappa+1))^{2k}$ for strongly convex ones. Gradient descent attains $1/k$ and $(1-1/\\kappa)^k$.',
      'Heavy ball, tuned, on quadratics: rate $(\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)$. No guarantee beyond quadratics.',
      'Nesterov: $2L\\|x_0-x^\\star\\|^2/(k+1)^2$ and $(1-1/\\sqrt\\kappa)^k$. Optimal.',
      'In continuous time: $\\ddot X+\\tfrac3t\\dot X+\\nabla f(X)=0$, with an energy that never increases.'],
    read: [['bubeck', 'The sections on lower bounds and on Nesterov\'s accelerated gradient.'], ['sbc', 'A short paper worth reading in full.'], ['nesterov', 'Chapter 2: lower bounds and optimal methods. Through a library.']],
    watch: [['voberman1', 'Acceleration and its link to differential equations.'], ['voberman2', 'The second half of the tutorial.'], ['vjordan', 'Acceleration from a continuous-time point of view.']],
  });

  /* ------------------------------------------------------------------ 9 */
  App.units.push({
    id: 'sgd', n: 9, part: 'opt', minutes: 60,
    title: 'Stochastic gradient descent',
    blurb: 'Cheap noisy gradients: progress of order the step, damage of order the step squared.',
    goals: [
      'Derive the one-step inequality for SGD and identify the progress term and the noise term.',
      'Prove the $1/\\sqrt T$ bound in the non-convex case and the linear rate with a noise floor under PL.',
      'Explain how step size, batch size and step decay move the floor.',
      'State what interpolation changes, and why the range of stable steps is smaller than for gradient descent.'],
    sections: [
      { id: 'algorithm', title: 'The algorithm', body: T`
The training loss is an average with one term per example, $f(x)=\frac1n\sum_{i=1}^nf_i(x)$. A full gradient costs $n$ backpropagations. **Stochastic gradient descent** uses one term, or a small batch, drawn at random:

$$\underbrace{x_{t+1}}_{\substack{\text{next}\\\text{point}}}=x_t-\underbrace{\eta_t}_{\text{step}}\,\underbrace{g_t}_{\substack{\text{noisy}\\\text{gradient}}},\qquad g_t=\underbrace{\frac1b\sum_{i\in B_t}\nabla f_i(x_t)}_{\text{mini-batch average}},$$

with $B_t$ a random set of $b$ indices. The key property is that $g_t$ is **unbiased**: $\mathbb E[g_t\mid x_t]=\nabla f(x_t)$. Its fluctuation is measured by a variance bound

$$\mathbb E\bigl[\underbrace{\|g_t-\nabla f(x_t)\|^2}_{\text{gradient noise}}\mid x_t\bigr]\le\underbrace{\sigma^2}_{\text{variance bound}}.$$

Averaging a batch of $b$ independent samples divides the variance by $b$.

:::fig sgdpath
Least squares with twelve examples in two parameters. SGD uses a random batch of $b$ examples per step; gradient descent uses all twelve.
:::
` },
      { id: 'one-step', title: 'One step, in expectation', body: T`
Apply the descent lemma to the random step and take the conditional expectation. Since $\mathbb E\|g_t\|^2=\|\nabla f(x_t)\|^2+\text{variance}$,

$$\underbrace{\mathbb E\bigl[f(x_{t+1})\mid x_t\bigr]}_{\text{expected next value}}\le\underbrace{f(x_t)}_{\text{current value}}\underbrace{-\,\eta\bigl(1-\tfrac{L\eta}2\bigr)\|\nabla f(x_t)\|^2}_{\text{progress, of order }\eta}+\underbrace{\tfrac{L\eta^2}2\,\sigma^2}_{\text{damage by noise, of order }\eta^2}.$$

Compared with gradient descent there is one new term, of order $\eta^2\sigma^2$: the noise pushes the loss *up* a little at every step. Everything about SGD follows from balancing the two terms, progress of order $\eta$ against damage of order $\eta^2$.

:::fig onestep
The right-hand side of the one-step inequality, as a function of $\eta$.
:::

:::thm Theorem | SGD on a smooth non-convex function
Let $f$ be $L$-smooth and bounded below by $f^\star$, with gradient noise of variance at most $\sigma^2$, and let $\eta\le1/L$ be constant. Then

$$\underbrace{\frac1T\sum_{t=0}^{T-1}\mathbb E\,\|\nabla f(x_t)\|^2}_{\text{average squared gradient}}\le\underbrace{\frac{2\,\bigl(f(x_0)-f^\star\bigr)}{\eta\,T}}_{\text{forgetting the start}}+\underbrace{L\,\eta\,\sigma^2}_{\text{noise floor}}.$$

With $\eta$ of order $1/\sqrt T$ the right side is of order $1/\sqrt T$.
:::

Compare with $1/T$ for gradient descent in Unit 7: the noise costs a square root.
` },
      { id: 'floor', title: 'The noise floor', body: T`
:::thm Theorem | SGD under the PL inequality, constant step
If moreover $f$ satisfies the PL inequality with constant $\mu$, then for constant $\eta\le1/L$

$$\underbrace{\mathbb E\,f(x_t)-f^\star}_{\text{expected gap}}\le\underbrace{(1-\eta\mu)^t\bigl(f(x_0)-f^\star\bigr)}_{\text{linear decay}}+\underbrace{\frac{L\,\eta\,\sigma^2}{2\mu}}_{\text{noise floor}}.$$
:::

:::proof Proof
For $\eta\le1/L$ the one-step inequality gives $\mathbb E f(x_{t+1})\le\mathbb E f(x_t)-\tfrac\eta2\,\mathbb E\|\nabla f(x_t)\|^2+\tfrac{L\eta^2}2\sigma^2$. By PL, $\tfrac12\|\nabla f\|^2\ge\mu(f-f^\star)$, so the error satisfies $e_{t+1}\le(1-\eta\mu)\,e_t+\tfrac{L\eta^2}2\sigma^2$. Unroll the recursion and sum the geometric series.
:::

:::fig floor
SGD with a constant step on the one-dimensional model below: one run, the exact expected loss, and the floor.
:::

Fast linear convergence, but only down to a **floor** proportional to $\eta\sigma^2$. A larger step gets there sooner and stops higher. There are three ways to lower the floor: shrink $\eta$, enlarge the batch, or decay the step. With $\eta_t$ of order $1/(\mu t)$ the floor is removed and $\mathbb E f(x_t)-f^\star=O(1/t)$, which is the best possible with noisy gradients.

The one-dimensional model in the figure makes the constants exact. For $f(x)=\tfrac12x^2$ with noise of variance $\sigma^2/b$,

$$\underbrace{\mathbb E\,x_{t+1}^2}_{\text{next spread}}=\underbrace{(1-\eta)^2\,\mathbb E\,x_t^2}_{\text{contraction}}+\underbrace{\frac{\eta^2\sigma^2}b}_{\text{fresh noise}},\qquad\text{so}\qquad\underbrace{\mathbb E\,f(x_t)}_{\text{expected loss}}\longrightarrow\underbrace{\frac{\eta\,\sigma^2}{2b\,(2-\eta)}}_{\text{the floor}}.$$

:::clip u9-floor
Watch SGD with a constant step, a decreasing step, and under interpolation.
:::
` },
      { id: 'interpolation', title: 'Interpolation: when the floor disappears', body: T`
The bound $\sigma^2$ on the noise was assumed uniform in $x$. In modern practice something better is true. An overparameterized network can fit every training example, so at a minimizer $x^\star$ *every* $f_i$ is minimized: $\nabla f_i(x^\star)=0$ for all $i$. The stochastic gradient then has no noise at $x^\star$, and the noise shrinks as the iterate approaches it.

:::thm Theorem | SGD with noise measured at the minimizer
Let $f=\frac1n\sum_if_i$ be $\mu$-strongly convex with each $f_i$ convex and $L_{\max}$-smooth, and let $\sigma_\star^2=\frac1n\sum_i\|\nabla f_i(x^\star)\|^2$. SGD with batch size 1 and constant step $\eta\le1/(2L_{\max})$ satisfies

$$\underbrace{\mathbb E\,\|x_t-x^\star\|^2}_{\text{expected distance}}\le\underbrace{(1-\eta\mu)^t\,\|x_0-x^\star\|^2}_{\text{linear decay}}+\underbrace{\frac{2\,\eta\,\sigma_\star^2}\mu}_{\text{only the noise at the minimizer}}.$$

Under interpolation $\sigma_\star=0$: linear convergence to the minimizer with a constant step.
:::

:::fig interp9
Least squares with 20 examples in 5 dimensions, SGD with batch size 1 and a constant step, averaged over several runs (eight at the start). The second run has label noise of size $\sigma$.
:::

This form is due to Gower and co-authors (2019); see the handbook of Garrigos and Gower. It is one reason constant-step SGD works so well on large networks: there the noise is *multiplicative*, not additive.

The price is a smaller range of stable steps than for gradient descent. In the interpolation model of the figure the expected squared error is multiplied by $1-2\eta+3\eta^2$ per step at batch size 1. That is below 1 only for $\eta<2/3$, while gradient descent on the same function is stable for all $\eta<2$.
` },
      { id: 'cost', title: 'Why not just use gradient descent?', body: T`
Count gradient evaluations to reach accuracy $\varepsilon$ on a strongly convex problem with $n$ examples.

- **Gradient descent:** about $n\,\kappa\ln(1/\varepsilon)$, since every step touches all $n$ examples.
- **SGD with decaying steps:** of order $L\sigma^2/(\mu^2\varepsilon)$, independent of $n$.

:::fig cost
The two counts above with $\mu=1$ and the other constants dropped, as functions of the number of examples.
:::

When $n$ is large and the target accuracy is moderate, SGD wins. And the target accuracy should be moderate: the generalization error of Part IV is at best of order $1/\sqrt n$, so there is little point in optimizing the training loss far below that (an argument of Bottou and Bousquet, developed in the survey of Bottou, Curtis and Nocedal).

:::table sgd-variants
` },
    ],
    demos: ['sgd'],
    takeaways: [
      'With an unbiased gradient of variance $\\sigma^2$, one step makes progress $\\eta\\|\\nabla f\\|^2$ and does damage $L\\eta^2\\sigma^2/2$.',
      'Non-convex: the average squared gradient is at most $2(f(x_0)-f^\\star)/(\\eta T)+L\\eta\\sigma^2$.',
      'Under PL: decay like $(1-\\eta\\mu)^t$ down to a floor $L\\eta\\sigma^2/2\\mu$. A batch of $b$ divides $\\sigma^2$ by $b$; steps of order $1/t$ remove the floor.',
      'Under interpolation there is no noise at the minimizer, and constant-step SGD converges linearly.'],
    read: [['gg', 'The SGD sections: one proof per set of assumptions.'], ['bottou', 'The survey on SGD at scale.'], ['bubeck', 'The chapter on stochastic methods.'], ['ssbd', 'Chapter 14.'], ['karimi', 'The stochastic case under PL.'], ['belkin21', 'Interpolation and why it helps SGD.'], ['goodfellow', 'Section 5.9 and chapter 8, for practice.'], ['bach', 'The chapter on optimization for machine learning.']],
    watch: [['voberman2', 'The stochastic half of the tutorial.'], ['vhazan1', 'First of two lectures.'], ['vhazan2', 'Second of two lectures.'], ['vgood8', 'What is done in practice.']],
  });

  /* ------------------------------------------------------------------ 10 */
  App.units.push({
    id: 'saddles', n: 10, part: 'opt', minutes: 55,
    title: 'Saddle points',
    blurb: 'Gradient descent almost never converges to a strict saddle, and a little noise makes the escape fast.',
    goals: [
      'Classify stationary points by the Hessian and define a strict saddle.',
      'Analyze gradient descent on a quadratic saddle and compute the escape time.',
      'State the theorem of Lee, Simchowitz, Jordan and Recht and explain each step of the stable-manifold argument.',
      'Explain what perturbations add, and state the complexity of perturbed gradient descent.'],
    sections: [
      { id: 'kinds', title: 'Stationary points of a non-convex function', body: T`
Unit 7 showed that gradient descent drives the gradient to zero. A point with $\nabla f(x)=0$ is **stationary**, and what kind it is depends on the Hessian $\nabla^2f(x)$.

- All eigenvalues positive: a strict local minimum.
- Some eigenvalue negative: there is a direction along which the loss decreases. Any stationary point with $\lambda_{\min}(\nabla^2f)<0$ is called a **strict saddle** (local maxima included).
- Smallest eigenvalue zero: degenerate. The Hessian does not decide.

:::table stationary

:::fig hessian
A stationary point at the origin with Hessian eigenvalues $\lambda_1$ and $\lambda_2$. Change their signs.
:::

The loss of a network has a great many saddles. For instance, the symmetries of Unit 2 produce them wherever two units coincide or a unit is switched off. A method that stalled at saddles would be useless. The question of this unit: does gradient descent get stuck at them?
` },
      { id: 'linear', title: 'The linear picture', body: T`
Near a stationary point at the origin the loss is approximately its quadratic model $f(x)\approx\tfrac12x^\top Hx$, and gradient descent is linear: $x_{k+1}=(I-\eta H)\,x_k$. In the eigenbasis of $H$:

- along an eigenvector with $\lambda>0$ the component shrinks by the factor $1-\eta\lambda$;
- along one with $\lambda<0$ it *grows* by the factor $1+\eta|\lambda|$ per step.

So the iterates converge to the saddle only if the starting point has exactly zero component along every negative direction. Those points form a subspace of lower dimension, a set of measure zero. Starting at distance $\delta$ from that subspace, the escape takes about

$$\underbrace{k}_{\text{steps to escape}}\approx\frac{\ln(1/\delta)}{\ln(1+\eta|\lambda|)}\approx\frac{\overbrace{\ln(1/\delta)}^{\text{log of the starting distance}}}{\underbrace{\eta\,|\lambda|}_{\text{growth per step}}}$$

steps: logarithmic in $1/\delta$, but unbounded as $\delta\to0$. The figure shows both facts.

:::fig modes
Move the starting distance $\delta$ from the stable set and the rates $\eta|\lambda_-|$ and $\eta\lambda_+$: the escape time grows like $\ln(1/\delta)$.
:::
` },
      { id: 'manifold', title: 'Gradient descent almost never converges to a strict saddle', body: T`
:::thm Theorem | Lee, Simchowitz, Jordan and Recht 2016
Let $f$ be twice continuously differentiable and $L$-smooth, and let $\eta<1/L$. The set of starting points from which gradient descent converges to a strict saddle has Lebesgue measure zero.
:::

:::proof Proof idea
Let $g(x)=x-\eta\nabla f(x)$ be one step of gradient descent.

1. For $\eta<1/L$ the map $g$ is a diffeomorphism onto its image: it is injective, and its derivative $I-\eta\nabla^2f$ is invertible everywhere.
2. At a strict saddle $x^\star$ the derivative $I-\eta\nabla^2f(x^\star)$ has an eigenvalue larger than 1. The stable manifold theorem then says that the points near $x^\star$ whose iterates stay near $x^\star$ lie on a manifold of dimension less than $p$, which has measure zero.
3. A starting point whose iterates converge to $x^\star$ must enter that local set after finitely many steps, so it lies in the union over $k$ of the preimages under $g^k$ of the local set. The preimage of a null set under a diffeomorphism is null, and a countable union of null sets is null.
4. A covering argument reduces uncountably many saddles to countably many local sets.
:::

Consequence: with a random initialization drawn from any distribution with a density, gradient descent converges to a strict saddle with probability zero. If the iterates converge and all saddles are strict, the limit is a local minimizer.

:::fig basins
A function with two minima and a saddle between them, $f=\tfrac12x^2+\tfrac14u^4-\tfrac12u^2$ with $u=y-a\sin1.5x$ ($a=0.6$ at the start), and gradient descent with step $\eta$ (0.1 at the start).
:::
` },
      { id: 'speed', title: 'Almost never is not quickly', body: T`
The theorem says nothing about time. Gradient descent can pass near many saddles and spend a long plateau at each. Du, Jin, Lee, Jordan, Póczos and Singh (2017) construct smooth functions on which it needs a number of steps exponential in the dimension to get past a chain of saddles, from standard random initializations. A little randomness removes the problem.

:::thm Theorem | Jin, Ge, Netrapalli, Kakade and Jordan 2017
Let $f$ be $L$-smooth with a $\rho$-Lipschitz Hessian. Perturbed gradient descent, which adds a small random perturbation whenever the gradient is small, finds with high probability a point with

$$\underbrace{\|\nabla f(x)\|\le\varepsilon}_{\text{nearly stationary}}\qquad\text{and}\qquad\underbrace{\lambda_{\min}\bigl(\nabla^2f(x)\bigr)\ge-\sqrt{\rho\,\varepsilon}}_{\text{almost no direction of descent}}$$

within a number of iterations of order $\dfrac{L\,(f(x_0)-f^\star)}{\varepsilon^2}$, times a power of the logarithm of the dimension and of $1/\varepsilon$.
:::

:::fig escape
Gradient descent near the strict saddle of the quadratic model, started at distance $\delta$ from the stable set, with and without perturbations of radius $r$.
:::

The count is the same as in Unit 7 for plain stationary points, up to logarithmic factors. Second-order guarantees come almost for free, and the dimension enters only through a logarithm. Earlier, Ge, Huang, Jin and Yuan (2015) had shown that the noise of SGD itself is enough for a polynomial-time guarantee. In the figure, start exactly on the ridge and switch the perturbations on.

:::table saddle-escape
` },
      { id: 'landscape', title: 'When are local minima good enough?', body: T`
Avoiding saddles leaves local minima. For several non-convex problems it is a theorem that every local minimum is global and every saddle is strict, so the results above imply that perturbed gradient descent solves them. Examples include matrix completion, phase retrieval and orthogonal tensor decomposition.

:::clip u10-landscape
Watch gradient descent find a global minimum from five starts.
:::

For networks the picture is partial.

- Deep *linear* networks have no spurious local minima (Kawaguchi, 2016), though with two or more hidden layers some of their saddles are not strict.
- Nonlinear networks can have spurious local minima in general. Overparameterization makes the landscape more benign: wide networks satisfy PL-type inequalities near their initialization (Unit 7), which is how most global convergence proofs for them go.

:::table landscape
` },
    ],
    demos: ['saddles'],
    takeaways: [
      'A strict saddle has a negative Hessian eigenvalue. Gradient descent is repelled along that direction by a factor $1+\\eta|\\lambda|$ per step.',
      'Escape from distance $\\delta$ takes about $\\ln(1/\\delta)/(\\eta|\\lambda|)$ steps.',
      'For $\\eta<1/L$ the starting points that converge to strict saddles form a set of measure zero.',
      'Perturbed gradient descent reaches approximate second-order stationary points in about $1/\\varepsilon^2$ steps, with only logarithmic dependence on dimension.'],
    read: [['lee16', 'The stable-manifold argument. Short.'], ['lee17', 'The extension to other first-order methods.'], ['ge15', 'Noise and the strict saddle property.'], ['jin17', 'Perturbed gradient descent.'], ['ma', 'The chapter on non-convex optimization.'], ['hegde', 'Chapters 4 and 5.']],
    watch: [['vjordan', 'Includes a segment on avoiding saddle points.']],
  });
})();
