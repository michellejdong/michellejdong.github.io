/* Part VI: further topics, beyond the published outline and not tied to the instructor's research: topics that most
   courses on the theory of deep learning now touch. Infinite width and the neural tangent kernel, the implicit bias
   of gradient descent, initialization and normalization, and generative models with diffusion. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;
  App.parts.push({ id: 'further', n: 'VI', title: 'Further topics', beyond: true,
    outline: 'Not in the published outline. Topics that most courses on the theory of deep learning now touch, useful whatever this course covers',
    blurb: 'Infinite-width networks and the neural tangent kernel, the implicit bias of gradient descent, initialization and normalization, and generative models with diffusion.' });

  /* ------------------------------------------------------------------ 19 */
  App.units.push({
    id: 'ntk', n: 19, part: 'further', minutes: 80,
    title: 'Infinite width and the neural tangent kernel',
    blurb: 'Very wide networks trained by gradient descent behave like their linearization: a kernel method with a kernel fixed at initialization. That explains why training converges, and also what such training cannot do.',
    goals: [
      T`Define a kernel and kernel ridge regression, and show that random features approximate a kernel with error of order $1/\sqrt m$.`,
      'Define the neural tangent kernel and derive the dynamics of gradient flow on the squared loss in function space.',
      'Explain why the kernel of a very wide network barely moves during training, and state the convergence theorem for wide two-layer networks.',
      'Compare lazy training with feature learning, and say what each regime can and cannot do.'],
    sections: [
      { id: 'kernels', title: 'Kernels and random features', body: T`
A network trained only in its last layer is a linear model in fixed features. Kernels are the limit of such models when the features are random and infinitely many, and they are the language of this unit.

:::thm Definition | kernel
A **kernel** is a function $k(x,x')=\langle\varphi(x),\varphi(x')\rangle$ for some feature map $\varphi$ into a Hilbert space. Equivalently, $k$ is symmetric and every Gram matrix $K=\bigl(k(x_i,x_j)\bigr)_{i,j\le n}$ is positive semidefinite. **Kernel ridge regression** with $\lambda>0$ predicts
$$\underbrace{\hat f(x)}_{\text{prediction at }x}=\underbrace{k(x,X)}_{\text{similarity to the data}}\,\underbrace{(K+\lambda I)^{-1}y}_{\text{coefficients}},$$
where $k(x,X)=\bigl(k(x,x_1),\dots,k(x,x_n)\bigr)$. As $\lambda\to0$, with $K$ invertible, it becomes the interpolant $k(x,X)K^{-1}y$, the one of smallest norm in the kernel's function space.
:::

Kernel ridge regression needs only the Gram matrix, never the features, which may be infinite-dimensional. The price is an $n\times n$ linear system.

:::clip u19-kernel
Watch kernel regression build its fit from one bump per example.
:::

:::thm Proposition | random features approximate a kernel
Let $k(x,x')=\mathbb E_w\bigl[\phi(w\cdot x)\,\phi(w\cdot x')\bigr]$ for random weights $w$, and draw $w_1,\dots,w_m$ independently. Then
$$\underbrace{k_m(x,x')}_{\text{estimate}}=\underbrace{\frac1m\sum_{j=1}^m}_{\substack{\text{average over}\\\text{}m\text{ features}}}\underbrace{\phi(w_j\cdot x)\,\phi(w_j\cdot x')}_{\text{feature }j\text{ at }x\text{ and }x'}$$
satisfies $\mathbb Ek_m(x,x')=k(x,x')$ and $\mathrm{Var}\,k_m(x,x')=\frac1m\mathrm{Var}\bigl[\phi(w\cdot x)\,\phi(w\cdot x')\bigr]$, so $|k_m-k|$ is of order $1/\sqrt m$ (Rahimi and Recht, 2007).
:::

:::proof Proof
$k_m$ is an average of $m$ independent copies of $\phi(w\cdot x)\,\phi(w\cdot x')$, whose mean is $k(x,x')$. The variance of an average of $m$ independent copies is the variance of one copy divided by $m$.
:::

:::thm Example | the arc-cosine kernel
For ReLU features with $w\sim\mathcal N(0,I)$ the kernel depends only on the lengths of $x$ and $x'$ and the angle $\theta$ between them:
$$\underbrace{k(x,x')}_{\substack{\text{similarity}\\\text{of }x\text{ and }x'\text{}}}=\underbrace{\frac{\|x\|\,\|x'\|}{2\pi}}_{\text{lengths}}\underbrace{\bigl(\sin\theta+(\pi-\theta)\cos\theta\bigr)}_{\text{angle}}$$
(Cho and Saul, 2009). At $\theta=0$ it gives $\|x\|^2/2$, the second moment of $\mathrm{ReLU}(z)$ for $z\sim\mathcal N(0,\|x\|^2)$.
:::

:::fig rfkernel
Random ReLU features against the arc-cosine kernel for unit vectors: the kernel as a function of the angle, and the largest error as the number of features grows.
:::
` },
      { id: 'ntk', title: 'The neural tangent kernel', body: T`
Now let all the weights train. For a network $f(x;\theta)$ with parameters $\theta\in\mathbb R^P$, trained by gradient flow $\dot\theta=-\nabla L(\theta)$ on the squared loss $L(\theta)=\frac12\sum_i\bigl(f(x_i;\theta)-y_i\bigr)^2$, it pays to watch the outputs instead of the weights.

:::thm Definition | neural tangent kernel
The **neural tangent kernel** of $f$ at $\theta$ is $\Theta_\theta(x,x')=\nabla_\theta f(x;\theta)\cdot\nabla_\theta f(x';\theta)$: the kernel whose feature map is the gradient of the output with respect to the parameters.
:::

:::thm Proposition | training in function space
Along gradient flow, the vector of training outputs $u_i(t)=f\bigl(x_i;\theta(t)\bigr)$ satisfies
$$\underbrace{\dot u}_{\text{how the outputs move}}=-\underbrace{\Theta(t)}_{\text{tangent kernel}}\,\underbrace{(u-y)}_{\text{residual}},$$
where $\Theta(t)$ is the $n\times n$ Gram matrix of the neural tangent kernel at $\theta(t)$. If $\Theta(t)\succeq\lambda I$ for all $t$, then $\|u(t)-y\|\le e^{-\lambda t}\|u(0)-y\|$.
:::

:::proof Proof
By the chain rule $\dot u_i=\nabla_\theta f(x_i)\cdot\dot\theta=-\sum_j\nabla_\theta f(x_i)\cdot\nabla_\theta f(x_j)\,(u_j-y_j)$. Then $\frac{d}{dt}\frac12\|u-y\|^2=-(u-y)^\top\Theta(u-y)\le-\lambda\|u-y\|^2$, and Gronwall's inequality gives the rate.
:::

Training is linear in the outputs whenever the kernel does not move. With a constant kernel the solution is explicit, $u(t)=y+e^{-\Theta t}\bigl(u(0)-y\bigr)$: in the eigenbasis of $\Theta$, the part of the residual along an eigenvector with eigenvalue $\lambda_k$ decays like $e^{-\lambda_kt}$. Directions with large eigenvalues are fitted first. For the kernels of ReLU networks these are, roughly, the smooth, low-frequency directions, and rough components are fitted last: the **spectral bias** of wide networks.

:::fig ntkflow
Kernel gradient flow with the limiting kernel of a two-layer ReLU network: the fitted function at time $t$, and the residual along each eigenvector of the Gram matrix.
:::
` },
      { id: 'width', title: 'Why the kernel stays fixed', body: T`
:::thm Setting | a wide two-layer network
$f(x)=\frac1{\sqrt m}\sum_{j=1}^ma_j\,\sigma(w_j\cdot x)$, with all $a_j$ and $w_j$ drawn independently from standard Gaussians at initialization. The factor $1/\sqrt m$ is the **NTK parameterization**: it keeps $f(x)$ of order 1 at initialization, by the central limit theorem.
:::

:::thm Proposition | the kernel at initialization concentrates
At initialization
$$\underbrace{\Theta_0(x,x')}_{\substack{\text{kernel at}\\\text{initialization}}}=\underbrace{\frac1m\sum_{j=1}^m}_{\text{average over units}}\Bigl[\underbrace{\sigma(w_j\cdot x)\,\sigma(w_j\cdot x')}_{\text{from the outer weight }a_j}+\underbrace{a_j^2\,\sigma'(w_j\cdot x)\,\sigma'(w_j\cdot x')\,x\cdot x'}_{\text{from the inner weights }w_j}\Bigr],$$
an average of $m$ independent terms. It converges to the deterministic kernel $\Theta_\infty(x,x')=\mathbb E\bigl[\sigma(w\cdot x)\sigma(w\cdot x')\bigr]+\mathbb E\bigl[\sigma'(w\cdot x)\sigma'(w\cdot x')\bigr]\,x\cdot x'$, with fluctuations of order $1/\sqrt m$.
:::

:::proof Proof
Differentiate: $\partial f/\partial a_j=\sigma(w_j\cdot x)/\sqrt m$ and $\nabla_{w_j}f=a_j\,\sigma'(w_j\cdot x)\,x/\sqrt m$. Summing the products over all parameters gives the formula. The $m$ terms are independent and identically distributed, and $\mathbb Ea_j^2=1$, so the law of large numbers and the variance computation of the previous section finish the proof.
:::

The kernel also barely moves during training. Train only the first layer, with $\|x_i\|\le R$ and $|\sigma'|\le1$. Each weight affects the output through a factor $1/\sqrt m$, so $\|\dot w_j\|\le\frac{|a_j|R\sqrt n}{\sqrt m}\|u-y\|$. If the residual decays like $e^{-\lambda t}$, each $w_j$ moves by at most $\frac{|a_j|R\sqrt n}{\lambda\sqrt m}\|u(0)-y\|$ in total, and the kernel, an average over the units, changes by $O(1/\sqrt m)$. Making this argument self-consistent, so that the kernel stays above $\lambda/2$ for as long as the weights stay close to where they started, gives the following.

:::thm Theorem | gradient descent on wide networks converges
Let $\|x_i\|=1$ with no two inputs parallel, let the labels be bounded, and let $\lambda_0>0$ be the smallest eigenvalue of the matrix $H^\infty_{ij}=x_i\cdot x_j\,\mathbb P_w\bigl(w\cdot x_i\ge0,\ w\cdot x_j\ge0\bigr)$, $w\sim\mathcal N(0,I)$. Train only the first layer of a two-layer ReLU network with $a_j=\pm1$ and $w_j\sim\mathcal N(0,I)$. If $m=\Omega\bigl(n^6/(\lambda_0^4\delta^3)\bigr)$, then with probability at least $1-\delta$ gradient flow satisfies $\|u(t)-y\|^2\le e^{-\lambda_0t}\|u(0)-y\|^2$ (Du, Zhai, Póczos and Singh, 2019).
:::

The same holds for deep networks. In the limit of infinite width the neural tangent kernel at initialization is deterministic and stays constant during training, so the network follows kernel gradient flow (Jacot, Gabriel and Hongler, 2018; Lee et al., 2019).

:::fig ntkwidth
The neural tangent kernel of one random network against its infinite-width limit, and how much the kernel changes during training as the width grows.
:::
` },
      { id: 'lazy', title: 'Lazy training and feature learning', body: T`
The kernel regime has a simple description: the network behaves like its linearization around the initial parameters,
$$\underbrace{f_{\mathrm{lin}}(x;\theta)}_{\substack{\text{linearized}\\\text{network}}}=\underbrace{f(x;\theta_0)}_{\text{at initialization}}+\underbrace{\nabla_\theta f(x;\theta_0)}_{\text{fixed features}}\cdot\underbrace{(\theta-\theta_0)}_{\text{trained}},$$
a linear model in the features $\nabla_\theta f(x;\theta_0)$. Gradient flow on a linear model converges to the interpolant closest to $\theta_0$ (Unit 20), so the trained network predicts $f(x;\theta_0)+\Theta_0(x,X)\,\Theta_0^{-1}\bigl(y-u(0)\bigr)$: kernel regression with the kernel of initialization.

:::thm Theorem | lazy training
Multiply the model by a factor $\alpha$, divide the loss by $\alpha^2$, and let $f(\cdot;\theta_0)=0$. As $\alpha\to\infty$, gradient flow on $\theta$ stays uniformly close, on every bounded time interval, to gradient flow on the linearized model, and the parameters move by $O(1/\alpha)$ (Chizat, Oyallon and Bach, 2019).
:::

Width with the $1/\sqrt m$ scaling is one way to make a model lazy, and a large output scale is another. Neither has anything to do with neural networks as such, which is why lazy training also explains what wide networks in this regime cannot do: their features are frozen at initialization, so they learn exactly what the kernel learns.

:::thm Remark | feature learning
With the **mean-field** scaling $f(x)=\frac1m\sum_ja_j\sigma(w_j\cdot x)$ instead, the weights of the units move by order 1 and the features change; the infinite-width limit is then a nonlinear evolution of the distribution of $(a_j,w_j)$, not a kernel method. For some targets, such as functions of one unknown direction of a high-dimensional input, networks that learn features need far fewer samples than any fixed kernel. The scale of initialization moves a model between the two regimes (Woodworth et al., 2020).
:::

:::fig lazy
A two-layer network with output scale $\alpha$, trained on the same data as its linearization: the two fits, and how far the weights travel as $\alpha$ grows.
:::
` },
    ],
    demos: ['ntktrain'],
    takeaways: [
      T`A kernel is an inner product of features, and random features approximate it with error of order $1/\sqrt m$.`,
      T`Under gradient flow on the squared loss the training outputs obey $\dot u=-\Theta(t)(u-y)$, so a kernel bounded below by $\lambda$ makes the loss fall like $e^{-2\lambda t}$.`,
      T`With the $1/\sqrt m$ scaling the kernel at initialization concentrates and moves by $O(1/\sqrt m)$ during training, which is why very wide networks provably fit their training data.`,
      'In this lazy regime the network is its linearization: kernel regression with the kernel of initialization, with frozen features and a spectral bias toward smooth functions.',
      'Mean-field scaling or a small initialization lets the features move, the regime in which networks can beat every fixed kernel.'],
    read: [['jacot18', 'The neural tangent kernel, its limit and its constancy during training.'], ['du19', 'Global convergence of gradient descent for wide two-layer networks.'], ['lee19', 'Wide networks of any depth evolve as linear models.'],
      ['chizat19', 'Lazy training, and why it is a matter of scale rather than of networks.'], ['rahimi07', 'Random features approximate kernels.'], ['woodworth20', 'The scale of initialization moves a model between the kernel and the rich regime.'],
      ['bach', 'The chapters on kernel methods and on overparameterized models.'], ['telgarsky', 'The neural tangent kernel with complete proofs.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 20 */
  App.units.push({
    id: 'implicit', n: 20, part: 'further', minutes: 75,
    title: 'The implicit bias of gradient descent',
    blurb: 'When a model can fit the data in many ways, the algorithm decides which fit it returns. Gradient descent prefers small norms and large margins, and with depth and small initialization, sparse or low-rank solutions.',
    goals: [
      'Prove that gradient descent on underdetermined least squares returns the interpolant closest to its starting point.',
      T`State the maximum-margin limit of gradient descent on separable logistic regression, and its $1/\log t$ rate.`,
      'Show how mirror descent and steepest descent in other norms change the bias.',
      'Derive the implicit bias of a diagonal linear network and how the scale of initialization moves it between sparse and minimum-norm solutions.',
      'Explain why gradient descent with a large step can only settle in flat minima.'],
    sections: [
      { id: 'minnorm', title: 'Many minimizers, one answer', body: T`
An overparameterized model has a whole set of parameters with zero training loss, and the loss alone cannot say which of them training returns. The algorithm decides. The simplest case already shows how.

:::thm Theorem | gradient descent finds the closest interpolant
Let $X\in\mathbb R^{n\times d}$ have rank $n<d$ and $L(w)=\frac12\|Xw-y\|^2$. Gradient descent $w_{k+1}=w_k-\eta X^\top(Xw_k-y)$ with $0<\eta<2/\lambda_{\max}(XX^\top)$ converges to
$$\underbrace{w_\infty}_{\text{where it ends}}=\underbrace{w_0}_{\text{start}}+\underbrace{X^\top(XX^\top)^{-1}(y-Xw_0)}_{\text{shortest move onto }\{Xw=y\}},$$
the interpolant closest to $w_0$. From $w_0=0$ it is the minimum-norm interpolant $X^\top(XX^\top)^{-1}y$.
:::

:::proof Proof
Every step adds a vector of the form $X^\top v$, so $w_k-w_0$ stays in the row space of $X$; write $w_k=w_0+X^\top v_k$. The residual $r_k=Xw_k-y$ obeys $r_{k+1}=(I-\eta XX^\top)r_k$, which tends to 0 because the eigenvalues of $I-\eta XX^\top$ lie in $(-1,1)$. So $v_k$ converges, and the limit is the one point of $w_0+\mathrm{row}(X)$ that interpolates, given by the formula. It is the orthogonal projection of $w_0$ onto the affine set $\{Xw=y\}$, because $w_\infty-w_0$ lies in the row space, which is orthogonal to the null space of $X$, the direction of that set.
:::

Nothing in the loss prefers small norms; the preference comes from where gradient descent starts and which directions its steps can take. This is the minimum-norm interpolant of Unit 14, and for a linearized network (Unit 19) it is the kernel interpolant of smallest norm.

:::fig closest
Gradient descent on one equation in two unknowns, from a starting point you choose: where it lands on the line of solutions.
:::
` },
      { id: 'margin', title: 'Separable data: the maximum margin', body: T`
With classification losses there is often no minimizer at all. For separable data the logistic loss $L(w)=\sum_i\log\bigl(1+e^{-y_iw\cdot x_i}\bigr)$ tends to 0 along every separating direction, so gradient descent sends $\|w\|$ to infinity, and the question becomes which direction it takes.

:::thm Theorem | gradient descent converges to the maximum margin
Let the data be linearly separable, and let $\hat w=\arg\min\{\|w\|:y_iw\cdot x_i\ge1\text{ for all }i\}$, the hard-margin support vector machine. Gradient descent on the logistic loss with a small enough constant step satisfies
$$\underbrace{w_t}_{\substack{\text{weights}\\\text{at time }t\text{}}}=\underbrace{\hat w}_{\substack{\text{maximum-margin}\\\text{direction}}}\,\underbrace{\log t}_{\text{slow growth}}+\underbrace{\rho_t}_{\text{bounded}},$$
with $\rho_t$ bounded for almost every dataset. So $w_t/\|w_t\|\to\hat w/\|\hat w\|$, but only at the rate $\bigl\|\frac{w_t}{\|w_t\|}-\frac{\hat w}{\|\hat w\|}\bigr\|=O\bigl(\frac1{\log t}\bigr)$ (Soudry, Hoffer, Nacson, Gunasekar and Srebro, 2018).
:::

:::proof Proof idea
The negative gradient is $\sum_i\ell_i\,y_ix_i$ with weights $\ell_i=\bigl(1+e^{y_iw\cdot x_i}\bigr)^{-1}\approx e^{-y_iw\cdot x_i}$. As $\|w\|$ grows, the examples with the smallest margins dominate exponentially, so the direction ends up a positive combination of the support vectors, which are exactly the optimality conditions of the support vector machine.
:::

Training error reaches zero early and the loss keeps shrinking toward zero, yet the classifier keeps changing: its margin grows for a very long time. That is one reason to keep training after the training error is zero, and the margin bounds of Unit 12 improve as it does. The logarithmic rate means it never quite gets there.

:::fig maxmargin
Gradient flow, the small-step limit of gradient descent, on separable data in the plane: its separator at time $t$ against the maximum-margin separator, and the angle between them.
:::
` },
      { id: 'geometry', title: 'The geometry of the algorithm', body: T`
Change the algorithm and the answer changes, on the same loss.

:::thm Theorem | mirror descent finds the closest interpolant in its geometry
Let $\psi$ be strictly convex and differentiable, and run mirror descent $\nabla\psi(w_{k+1})=\nabla\psi(w_k)-\eta\nabla L(w_k)$ on $L(w)=\frac12\|Xw-y\|^2$ from $w_0$. If the iterates converge to an interpolant $w_\infty$, then
$$\begin{aligned}\underbrace{w_\infty}_{\text{limit}}&=\underbrace{\arg\min\bigl\{D_\psi(w,w_0):Xw=y\bigr\}}_{\text{closest interpolant, measured by }D_\psi},\\\underbrace{D_\psi(w,w_0)}_{\text{Bregman divergence}}&=\underbrace{\psi(w)}_{\text{potential}}-\underbrace{\bigl(\psi(w_0)+\nabla\psi(w_0)\cdot(w-w_0)\bigr)}_{\text{its tangent at }w_0},\end{aligned}$$
the interpolant closest to $w_0$ in Bregman divergence (Gunasekar, Lee, Soudry and Srebro, 2018).
:::

:::proof Proof
Each step changes $\nabla\psi(w)$ by a vector $-\eta X^\top r_k$, so $\nabla\psi(w_\infty)-\nabla\psi(w_0)=X^\top\nu$ for some $\nu$. Together with $Xw_\infty=y$ these are the optimality conditions of the convex problem $\min\{D_\psi(w,w_0):Xw=y\}$, whose gradient in $w$ is $\nabla\psi(w)-\nabla\psi(w_0)$. A strictly convex problem has only one solution.
:::

With $\psi=\frac12\|w\|^2$ this is gradient descent and the Euclidean projection of the first section. With the entropy $\psi(w)=\sum_iw_i\log w_i$ on positive vectors, the update is multiplicative, $w_{k+1}=w_k\odot e^{-\eta\nabla L(w_k)}$, and from a small uniform start the answer is close to the nonnegative interpolant with the smallest $\ell_1$ norm. For classification, steepest descent in a norm, such as sign gradient descent for $\ell_\infty$ or coordinate descent for $\ell_1$, converges in direction to a maximum-margin separator for the margin measured in that norm.

:::clip u20-geometry
Watch gradient descent and a diagonal linear network pick different points on the same line of solutions.
:::
` },
      { id: 'diagonal', title: 'Depth and the scale of initialization', body: T`
Depth can reparameterize a model without changing what it can express, and that alone changes the bias.

:::thm Setting | a diagonal linear network
Write the weight vector as $w=u\odot u-v\odot v$ with $u,v\in\mathbb R^d$: a linear model computed by a two-layer network with diagonal weights. Run gradient flow on $L(u,v)=\frac12\|Xw-y\|^2$ from $u_0=v_0=\alpha\mathbf 1$, so that $w_0=0$.
:::

:::thm Theorem | the scale of initialization moves the bias between $\ell_1$ and $\ell_2$
If the flow converges to an interpolant $w_\infty$, then
$$\begin{aligned}\underbrace{w_\infty}_{\text{limit of the flow}}&=\arg\min\Bigl\{\underbrace{Q_\alpha(w)=\alpha^2\sum_{i=1}^dq\Bigl(\frac{w_i}{\alpha^2}\Bigr)}_{\text{between }\ell_1\text{ and }\ell_2\text{, set by }\alpha}:Xw=y\Bigr\},\\\underbrace{q(z)}_{\text{cost per coordinate}}&=2-\sqrt{4+z^2}+z\,\mathrm{arcsinh}\frac z2.\end{aligned}$$
As $\alpha\to\infty$, $Q_\alpha(w)\approx\|w\|_2^2/(4\alpha^2)$; as $\alpha\to0$, $Q_\alpha(w)$ is dominated by $\log(1/\alpha^2)\,\|w\|_1$ (Woodworth et al., 2020).
:::

:::proof Proof
With $r=X^\top(Xw-y)$ the flow is $\dot u=-2u\odot r$ and $\dot v=2v\odot r$, so coordinatewise $u=\alpha e^{-2s}$ and $v=\alpha e^{2s}$ with $s(t)=\int_0^tr$. Hence $w=-2\alpha^2\sinh(4s)$, and $s(t)=X^\top\nu(t)$ stays in the row space of $X$. At the limit, $\mathrm{arcsinh}\bigl(w_i/(2\alpha^2)\bigr)=-4(X^\top\nu)_i$. Since $q'(z)=\mathrm{arcsinh}(z/2)$, this says $\nabla Q_\alpha(w_\infty)\in\mathrm{row}(X)$, which together with $Xw_\infty=y$ is the optimality condition of the convex problem. For the limits, $q(z)\approx z^2/4$ for small $z$ and $q(z)\approx|z|\log|z|$ for large $|z|$.
:::

A small initialization biases a diagonal network toward sparse solutions, a large one toward the minimum $\ell_2$ norm: the kernel regime of Unit 19, reached again by a large scale. For matrix factorization $W=UU^\top$ from a small start, gradient descent is biased toward low rank (Gunasekar et al., 2017), and more strongly with deeper factorizations (Arora, Cohen, Hu and Luo, 2019).

:::fig diaglin
Sparse recovery with a diagonal linear network: the interpolant reached from initialization scale $\alpha$, against the sparse truth and the minimum-$\ell_2$-norm interpolant.
:::
` },
      { id: 'flat', title: 'Step size and flat minima', body: T`
Gradient descent with a finite step cannot settle just anywhere.

:::thm Proposition | large steps cannot stay in sharp minima
Let $\theta^\star$ be a minimum of a twice continuously differentiable loss $L$, with Hessian $H$. If $\lambda_{\max}(H)>2/\eta$, then $\theta^\star$ is unstable for gradient descent with step $\eta$: arbitrarily small perturbations along the top eigenvector grow under the linearized iteration $\theta_{k+1}-\theta^\star=(I-\eta H)(\theta_k-\theta^\star)$.
:::

:::proof Proof
Along an eigenvector with eigenvalue $\lambda$ the linearized error is multiplied by $1-\eta\lambda$ at every step, and $|1-\eta\lambda|>1$ when $\lambda>2/\eta$.
:::

So among the many minimizers of an overparameterized loss, gradient descent with step $\eta$ can only converge to those whose **sharpness** $\lambda_{\max}(H)$ is at most $2/\eta$, the stability threshold of Unit 7: larger steps select flatter minima. In practice something stranger happens. During full-batch training of neural networks the sharpness rises until it reaches about $2/\eta$ and then hovers there, while the loss keeps decreasing over long times, though not monotonically (Cohen, Kaur, Li, Kolter and Talwalkar, 2021). This **edge of stability** is an empirical finding that the classical analysis of Unit 7, which keeps the step below $2/L$, does not cover. The noise of stochastic gradients adds a further pull toward flat regions.

:::fig flatmin
Gradient descent with step $\eta$ on a loss with a sharp and a flat minimum: where it ends from every starting point.
:::

:::table bias
` },
    ],
    demos: ['interpolants'],
    takeaways: [
      'When many parameter vectors fit the data, the algorithm chooses: gradient descent on least squares returns the interpolant closest to where it started.',
      T`On separable data gradient descent on the logistic loss converges in direction to the maximum-margin separator, but only at the rate $1/\log t$.`,
      'Mirror descent returns the interpolant closest in its own Bregman divergence, and steepest descent in a norm maximizes the margin in that norm.',
      T`A diagonal linear network from initialization scale $\alpha$ minimizes $Q_\alpha$, close to $\ell_1$ for small $\alpha$ and to $\ell_2$ for large $\alpha$.`,
      T`Gradient descent with step $\eta$ can only converge to minima with sharpness at most $2/\eta$, and neural networks train at the edge of that limit.`],
    read: [['soudry18', 'The maximum-margin limit on separable data.'], ['gunasekar18', 'Mirror descent, steepest descent and the geometry of the algorithm.'], ['woodworth20', 'Diagonal networks, and the kernel and rich regimes.'],
      ['vardi23', 'A short survey of implicit bias in deep learning.'], ['cohen21', 'The edge of stability.'], ['zhang16', 'The experiments that made implicit bias a question.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 21 */
  App.units.push({
    id: 'init', n: 21, part: 'further', minutes: 70,
    title: 'Initialization and normalization',
    blurb: 'Before any training, the scale of the weights decides whether signals and gradients survive a deep network. Variance-preserving initialization, the edge of chaos and normalization layers are three answers.',
    goals: [
      'Derive the variance recursion of a deep network at initialization, and the He and Glorot scales.',
      'Derive the corresponding recursion for gradients, and explain exploding and vanishing gradients at initialization.',
      'Analyze how the correlation of two inputs evolves with depth, and the transition from order to chaos.',
      'Define batch and layer normalization, and prove their scale invariance and its effect on the step size.'],
    sections: [
      { id: 'forward', title: 'Signals at initialization', body: T`
At initialization a deep network is a long composition of random maps. If each layer multiplies the size of the signal by a factor different from 1, the signal explodes or vanishes geometrically with depth, and so do the gradients. The first job of an initialization is to keep that factor at 1.

:::thm Setting | a random deep network
Layers $z^{\ell+1}=W^{\ell+1}\phi(z^\ell)+b^{\ell+1}$ of width $n$, with independent entries $W_{ij}\sim\mathcal N(0,\sigma_w^2/n)$ and $b_i\sim\mathcal N(0,\sigma_b^2)$, and a fixed input.
:::

:::thm Proposition | the variance recursion
For every unit, $\mathbb E\bigl[(z_i^{\ell+1})^2\bigr]=\sigma_w^2\,\mathbb E\bigl[\phi(z_j^\ell)^2\bigr]+\sigma_b^2$. When the width is large, the units of a layer are approximately independent $\mathcal N(0,q^\ell)$, and the variances follow
$$\underbrace{q^{\ell+1}}_{\substack{\text{variance in}\\\text{layer }\ell+1\text{}}}=\underbrace{\sigma_w^2\,\mathbb E_{z\sim\mathcal N(0,q^\ell)}\bigl[\phi(z)^2\bigr]}_{\text{from the weights}}+\underbrace{\sigma_b^2}_{\text{from the bias}}.$$
:::

:::proof Proof
Condition on layer $\ell$. Then $z_i^{\ell+1}=\sum_jW_{ij}\phi(z_j^\ell)+b_i$ is a sum of independent terms with mean 0, whose conditional variance is $\frac{\sigma_w^2}n\sum_j\phi(z_j^\ell)^2+\sigma_b^2$; taking expectations gives the identity. For large $n$ the sum is close to Gaussian by the central limit theorem, and $\frac1n\sum_j\phi(z_j^\ell)^2$ is close to its mean by the law of large numbers, which closes the recursion.
:::

:::thm Corollary | He and Glorot initialization
For ReLU, $\mathbb E[\mathrm{ReLU}(z)^2]=q/2$, so with $\sigma_b=0$ the variance is multiplied by $\sigma_w^2/2$ in every layer and stays constant exactly when $\sigma_w^2=2$, the scale of He, Zhang, Ren and Sun (2015). For tanh, whose slope at 0 is 1, small signals keep their size when $\sigma_w^2=1$. Glorot and Bengio (2010) took $\mathrm{Var}\,W_{ij}=2/(n_{\mathrm{in}}+n_{\mathrm{out}})$ to balance the forward and backward passes when the widths differ.
:::

:::clip u21-cobweb
Watch the variance map iterate to its fixed point, and the ReLU map at three weight scales.
:::
` },
      { id: 'backward', title: 'Gradients at initialization', body: T`
Backpropagation (Unit 2) runs the same kind of product backward: $\delta^\ell=\phi'(z^\ell)\odot\bigl((W^{\ell+1})^\top\delta^{\ell+1}\bigr)$.

:::thm Proposition | the gradient recursion
Treat the weights of the backward pass as independent of those of the forward pass, an approximation that becomes exact in the wide limit for many architectures. Then at a fixed point $q$ of the variance recursion the backpropagated signal satisfies
$$\underbrace{\mathbb E\|\delta^\ell\|^2}_{\substack{\text{gradient size}\\\text{at layer }\ell\text{}}}=\underbrace{\chi}_{\text{factor per layer}}\,\underbrace{\mathbb E\|\delta^{\ell+1}\|^2}_{\text{one layer up}},\qquad\chi=\sigma_w^2\,\mathbb E_{z\sim\mathcal N(0,q)}\bigl[\underbrace{\phi'(z)^2}_{\text{squared slope}}\bigr],$$
so over $L$ layers gradients are multiplied by about $\chi^L$.
:::

:::proof Proof idea
Each coordinate of $(W^{\ell+1})^\top\delta^{\ell+1}$ is a sum of $n$ independent terms with variances $\frac{\sigma_w^2}n(\delta_k^{\ell+1})^2$, so its mean square is $\frac{\sigma_w^2}n\|\delta^{\ell+1}\|^2$. Under the approximation it is independent of $\phi'(z_i^\ell)$; multiplying by $\phi'(z_i^\ell)^2$ and summing over the $n$ units gives the factor $\sigma_w^2\,\mathbb E\phi'(z)^2$.
:::

For ReLU, $\mathbb E[\mathrm{ReLU}'(z)^2]=\frac12$, so $\chi=\sigma_w^2/2$, and the He scale keeps both the signal and the gradients at a constant size. For tanh the forward and backward factors differ, the subject of the next section. Residual networks (Unit 15) add another remedy: with branches scaled by $1/\sqrt L$, or initialized at zero, a deep residual network starts close to the identity.

:::fig varprop
A deep random network at initialization: the size of the signal in every layer going forward and of the gradient going backward, against the recursions.
:::
` },
      { id: 'chaos', title: 'Order and chaos', body: T`
Size is not the only thing that has to survive depth. Two different inputs should also stay different.

:::thm Proposition | the correlation map
Let two inputs reach layer $\ell$ with variance $q^\ast$, a fixed point of the variance recursion, and correlation $c^\ell$. In the wide limit their correlation in the next layer is
$$\underbrace{c^{\ell+1}}_{\substack{\text{next}\\\text{correlation}}}=\frac1{q^\ast}\Bigl(\sigma_w^2\,\underbrace{\mathbb E\bigl[\phi(u_1)\,\phi(u_2)\bigr]}_{\text{shared signal}}+\sigma_b^2\Bigr),$$
where $(u_1,u_2)$ is Gaussian with variances $q^\ast$ and correlation $c^\ell$. The value $c=1$ is always a fixed point, and the slope of the map there is $\chi=\sigma_w^2\,\mathbb E[\phi'(z)^2]$, the same factor as for gradients (Poole et al., 2016; Schoenholz et al., 2017).
:::

So one number decides the behavior of a deep network at initialization. If $\chi<1$ the fixed point $c=1$ attracts: all inputs become nearly identical with depth. In this **ordered** phase the network is nearly constant and gradients vanish. If $\chi>1$ it repels: nearby inputs decorrelate. In this **chaotic** phase the network is very irregular and gradients explode. At the **edge of chaos**, $\chi=1$, signals and gradients survive to depths that grow without bound, and very deep networks become trainable without other devices (Schoenholz et al., 2017).

:::fig chaos
The correlation map of a deep tanh network: the map from one layer to the next, and the correlation of two inputs as they go deeper.
:::
` },
      { id: 'norm', title: 'Normalization layers', body: T`
:::thm Definition | batch and layer normalization
A normalization layer replaces each pre-activation $z$ by $\gamma\,\frac{z-\mu}{\sqrt{s^2+\epsilon}}+\beta$ with learned $\gamma$ and $\beta$. **Batch normalization** takes the mean $\mu$ and variance $s^2$ of one unit over the examples of a mini-batch (Ioffe and Szegedy, 2015); **layer normalization** takes them over the units of one example (Ba, Kiros and Hinton, 2016).
:::

Whatever the scale of the weights, the normalized pre-activations have mean 0 and variance 1, so the variance recursion is reset in every layer. The weights that feed a normalized unit acquire a symmetry with two consequences.

:::thm Proposition | scale invariance
Suppose $L(cw)=L(w)$ for every $c>0$, as for the weights feeding a normalization layer with $\epsilon=0$. Then $w\cdot\nabla L(w)=0$ and $\nabla L(cw)=\nabla L(w)/c$. A gradient step therefore increases the norm, $\|w-\eta\nabla L(w)\|^2=\|w\|^2+\eta^2\|\nabla L(w)\|^2$, and moves the direction $w/\|w\|$ like a step of size $\eta/\|w\|^2$.
:::

:::proof Proof
Differentiate $L(cw)=L(w)$ in $c$ at $c=1$ to get $w\cdot\nabla L(w)=0$, and in $w$ to get $c\,\nabla L(cw)=\nabla L(w)$. The norm identity is Pythagoras, since the cross term $w\cdot\nabla L(w)$ vanishes. With $\hat w=w/\|w\|$, the step is $w-\eta\nabla L(w)=\|w\|\bigl(\hat w-\frac{\eta}{\|w\|^2}\nabla L(\hat w)\bigr)$.
:::

The effective step adapts on its own: a step that is too large inflates $\|w\|$ and so shrinks itself. With a fixed learning rate on scale-invariant weights, gradient descent still reaches approximate stationary points at the rate of a well-tuned step (Arora, Li and Lyu, 2019). Why batch normalization helps as much as it does is still debated: the original explanation, reducing shifts in the distribution of each layer's inputs, has been questioned in favor of a smoother loss landscape (Santurkar, Tsipras, Ilyas and Madry, 2018).

:::fig scaleinv
Weights feeding a normalized unit: the loss depends only on the direction of $w$, so gradient descent spirals outward and its effective step shrinks.
:::
` },
    ],
    demos: ['deepinit'],
    takeaways: [
      T`At initialization the variance of pre-activations follows $q^{\ell+1}=\sigma_w^2\,\mathbb E[\phi(z)^2]+\sigma_b^2$; ReLU networks keep it constant with $\sigma_w^2=2$.`,
      T`Gradients are multiplied by about $\chi=\sigma_w^2\,\mathbb E[\phi'(z)^2]$ per layer, so deep networks need $\chi$ close to 1.`,
      'The same number decides whether two inputs merge with depth (the ordered phase), separate (the chaotic phase), or keep their relation (the edge of chaos).',
      'Normalization resets the scale in every layer and makes the loss invariant to the scale of the weights, so gradient steps grow the weights and shrink their own effective size.'],
    read: [['glorot10', 'Why deep networks were hard to train, and the Glorot scale.'], ['he15', 'The He scale for ReLU networks.'], ['poole16', 'Order, chaos and the correlation map.'], ['schoenholz17', 'Depth scales and the edge of chaos.'],
      ['ioffe15', 'Batch normalization.'], ['ba16', 'Layer normalization.'], ['arora19bn', 'Scale invariance and the automatic tuning of the step.'], ['santurkar18', 'What batch normalization does to the loss landscape.'],
      ['prince', 'Chapter 7 for gradients and initialization, chapter 11 for normalization in residual networks.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 22 */
  App.units.push({
    id: 'diffusion', n: 22, part: 'further', minutes: 85,
    title: 'Generative models and diffusion',
    blurb: 'Learning a distribution instead of a function: likelihoods through a change of variables, the evidence lower bound of variational autoencoders, adversarial training, and diffusion models that learn to undo noise one step at a time.',
    goals: [
      'State maximum likelihood as minimizing a KL divergence, and the change-of-variables formula behind normalizing flows.',
      'Derive the evidence lower bound and the reparameterization trick.',
      'Find the optimal discriminator of a GAN and the divergence the generator then minimizes.',
      T`Define the score, Langevin dynamics and denoising score matching, and prove Tweedie's formula.`,
      'Describe the forward noising process, the reverse-time equation and the probability flow ODE of diffusion models.'],
    sections: [
      { id: 'likelihood', title: 'Learning a distribution', body: T`
A generative model learns a distribution $p_\theta$ from samples of an unknown $p_{\mathrm{data}}$, in order to sample new data, to evaluate likelihoods, or both. The natural loss is the negative log-likelihood.

:::thm Proposition | maximum likelihood minimizes a KL divergence
$\mathbb E_{x\sim p_{\mathrm{data}}}\bigl[-\log p_\theta(x)\bigr]=\mathrm{KL}(p_{\mathrm{data}}\,\|\,p_\theta)+H(p_{\mathrm{data}})$, and the entropy $H(p_{\mathrm{data}})$ does not depend on $\theta$.
:::

:::proof Proof
$\mathrm{KL}(p\,\|\,q)=\mathbb E_p[\log p-\log q]=-H(p)-\mathbb E_p\log q$.
:::

The difficulty is to write down densities that are flexible and can still be evaluated. One way is to transform a simple distribution by a learned invertible map.

:::thm Proposition | change of variables
Let $z\sim p_Z$ and $x=g(z)$, with $g$ invertible and differentiable with a differentiable inverse. Then
$$\underbrace{\log p_X(x)}_{\text{density of the data}}=\underbrace{\log p_Z\bigl(g^{-1}(x)\bigr)}_{\text{density of the latent point}}+\underbrace{\log\bigl|\det Dg^{-1}(x)\bigr|}_{\text{change of volume}}.$$
:::

A **normalizing flow** composes many such maps, each chosen so that its inverse and its Jacobian determinant are cheap to compute, for example triangular maps, and trains them by maximum likelihood (Rezende and Mohamed, 2015).

:::fig flow1d
A Gaussian pushed through an invertible map: the map, and the density of the result by the change-of-variables formula against a histogram of samples.
:::
` },
      { id: 'vae', title: 'Variational autoencoders', body: T`
A latent-variable model draws $z\sim p(z)$ and then $x\sim p_\theta(x\mid z)$, with a decoder network for the second step. Its likelihood $p_\theta(x)=\int p_\theta(x\mid z)\,p(z)\,dz$ is an integral that cannot be computed, and neither can the posterior $p_\theta(z\mid x)$.

:::thm Theorem | the evidence lower bound
For every distribution $q(z\mid x)$,
$$\underbrace{\log p_\theta(x)}_{\text{log-likelihood}}=\underbrace{\mathbb E_q\bigl[\log p_\theta(x\mid z)\bigr]-\mathrm{KL}\bigl(q(z\mid x)\,\|\,p(z)\bigr)}_{\text{ELBO}}+\underbrace{\mathrm{KL}\bigl(q(z\mid x)\,\|\,p_\theta(z\mid x)\bigr)}_{\text{gap, at least }0},$$
so the ELBO is a lower bound on $\log p_\theta(x)$, tight exactly when $q$ is the posterior.
:::

:::proof Proof
By Bayes' rule $\log p_\theta(x)=\log\frac{p_\theta(x\mid z)\,p(z)}{p_\theta(z\mid x)}$ for every $z$, so it equals the expectation of the right side under $q$. Split the logarithm as $\log p_\theta(x\mid z)-\log\frac{q(z\mid x)}{p(z)}+\log\frac{q(z\mid x)}{p_\theta(z\mid x)}$; the three expectations are the three terms. KL divergences are nonnegative and vanish only for equal distributions.
:::

A **variational autoencoder** (Kingma and Welling, 2014) maximizes the ELBO jointly over the decoder $\theta$ and an encoder network that outputs $q_\varphi(z\mid x)=\mathcal N\bigl(\mu_\varphi(x),\mathrm{diag}\,\sigma_\varphi^2(x)\bigr)$. The first term rewards reconstruction; the second keeps the codes close to the prior. To differentiate the expectation with respect to $\varphi$ it uses the **reparameterization trick**: $z=\mu_\varphi(x)+\sigma_\varphi(x)\odot\varepsilon$ with $\varepsilon\sim\mathcal N(0,I)$, so that $\nabla_\varphi\mathbb E_q[h(z)]=\mathbb E_\varepsilon\bigl[\nabla_\varphi h(\mu_\varphi+\sigma_\varphi\odot\varepsilon)\bigr]$, an average of ordinary gradients, usually with much lower variance than the log-derivative identity of Unit 17.

:::fig elbo
A one-dimensional latent model in which everything is exact: the prior, the true posterior and your approximation $q$, and the log-likelihood against the ELBO.
:::
` },
      { id: 'gan', title: 'Adversarial training', body: T`
A generative adversarial network (Goodfellow et al., 2014) gives up on likelihoods altogether. A generator $G$ maps noise to samples; a discriminator $D(x)\in(0,1)$ is trained to tell real samples from generated ones, and the generator to fool it:
$$\min_G\max_D\ \underbrace{V(G,D)}_{\text{value of the game}}=\underbrace{\mathbb E_{x\sim p_{\mathrm{data}}}\log D(x)}_{\text{call real data real}}+\underbrace{\mathbb E_{x\sim p_G}\log\bigl(1-D(x)\bigr)}_{\text{call generated data fake}}.$$

:::thm Proposition | the optimal discriminator
For a fixed generator with density $p_G$, the best discriminator is $D^\ast(x)=\frac{p_{\mathrm{data}}(x)}{p_{\mathrm{data}}(x)+p_G(x)}$, and
$$\underbrace{V(G,D^\ast)}_{\text{against the best }D}=2\,\underbrace{\mathrm{JS}(p_{\mathrm{data}}\,\|\,p_G)}_{0\text{ only when }p_G=p_{\mathrm{data}}}-\log4,$$
where $\mathrm{JS}(p\,\|\,q)=\frac12\mathrm{KL}(p\,\|\,m)+\frac12\mathrm{KL}(q\,\|\,m)$ with $m=\frac{p+q}2$ is the Jensen-Shannon divergence. So against the best discriminator the generator minimizes a divergence that vanishes only at $p_G=p_{\mathrm{data}}$.
:::

:::proof Proof
Pointwise in $x$, $a\log D+b\log(1-D)$ with $a,b>0$ is maximized at $D=a/(a+b)$. Substituting, $V=\mathbb E_p\log\frac p{p+q}+\mathbb E_q\log\frac q{p+q}=\mathrm{KL}(p\,\|\,m)+\mathrm{KL}(q\,\|\,m)-2\log2$.
:::

Two weaknesses follow from the formula. If the two distributions have disjoint supports, the Jensen-Shannon divergence is stuck at $\log2$ and gives the generator no useful gradient; Wasserstein GANs replace it by a transport distance for that reason. And nothing in the game forces the generator to cover every mode of the data, so it may collapse onto a few.

:::fig gandisc
A generated Gaussian against a two-mode data distribution: the optimal discriminator, and the Jensen-Shannon divergence as the generator moves.
:::
` },
      { id: 'score', title: 'Scores and denoising', body: T`
:::thm Definition | score
The **score** of a density $p$ is $s(x)=\nabla_x\log p(x)$. It does not change when $p$ is multiplied by a constant, so it can be learned without ever normalizing a density.
:::

:::thm Proposition | Langevin dynamics samples from $p$
The diffusion $dX_t=\nabla\log p(X_t)\,dt+\sqrt2\,dW_t$ leaves $p$ invariant: if $X_0\sim p$ then $X_t\sim p$ for all $t$, and under mild conditions on $p$ the law of $X_t$ converges to $p$ from any start. Its Euler discretization $x_{k+1}=x_k+\eta\,s(x_k)+\sqrt{2\eta}\,\xi_k$, with $\xi_k\sim\mathcal N(0,I)$, samples approximately, with a bias that vanishes as $\eta\to0$.
:::

:::proof Proof idea
The density $\rho_t$ of $X_t$ solves the Fokker-Planck equation $\partial_t\rho=-\nabla\cdot(\rho\nabla\log p)+\Delta\rho=\nabla\cdot\bigl(\rho\nabla\log\frac\rho p\bigr)$, whose right side vanishes at $\rho=p$. Convergence comes from $\frac d{dt}\mathrm{KL}(\rho_t\,\|\,p)=-\mathbb E_{\rho_t}\bigl\|\nabla\log\frac{\rho_t}p\bigr\|^2\le0$.
:::

Langevin dynamics turns a score into samples. Learning the score itself is a regression problem, once the data are blurred with noise.

:::thm Proposition | Tweedie's formula and denoising score matching
Let $\tilde x=x+\sigma\varepsilon$ with $x\sim p$ and $\varepsilon\sim\mathcal N(0,I)$ independent, and let $p_\sigma$ be the density of $\tilde x$. Then
$$\underbrace{\mathbb E[x\mid\tilde x]}_{\text{best denoiser}}=\underbrace{\tilde x}_{\text{noisy input}}+\underbrace{\sigma^2\nabla\log p_\sigma(\tilde x)}_{\text{a step along the score}},$$
and for every function $s_\theta$,
$$\underbrace{\mathbb E\Bigl\|s_\theta(\tilde x)+\frac\varepsilon\sigma\Bigr\|^2}_{\text{predict the noise: computable}}=\underbrace{\mathbb E\bigl\|s_\theta(\tilde x)-\nabla\log p_\sigma(\tilde x)\bigr\|^2}_{\text{error in the score}}+\underbrace{C}_{\text{constant}},$$
with $C$ independent of $s_\theta$ (Vincent, 2011). So a network trained to predict the added noise learns the score of the blurred data.
:::

:::proof Proof
$\nabla p_\sigma(\tilde x)=\int p(x)\nabla_{\tilde x}\varphi_\sigma(\tilde x-x)\,dx=\int p(x)\,\varphi_\sigma(\tilde x-x)\,\frac{x-\tilde x}{\sigma^2}\,dx$, where $\varphi_\sigma$ is the density of $\mathcal N(0,\sigma^2I)$; dividing by $p_\sigma(\tilde x)$ gives Tweedie's formula. For the second identity expand both squares: they differ by terms without $s_\theta$ and by $2\,\mathbb E\bigl[s_\theta(\tilde x)\cdot\bigl(\frac\varepsilon\sigma+\nabla\log p_\sigma(\tilde x)\bigr)\bigr]$, which vanishes because $\mathbb E[\varepsilon\mid\tilde x]=\frac{\tilde x-\mathbb E[x\mid\tilde x]}\sigma=-\sigma\nabla\log p_\sigma(\tilde x)$ by Tweedie's formula.
:::

:::fig langevin
Langevin sampling of a two-mode density: where the particles are after $K$ steps, against the target.
:::

:::clip u22-langevin
Watch plain and annealed Langevin dynamics sample a density with two modes.
:::
` },
      { id: 'diffusion', title: 'Diffusion models', body: T`
Diffusion models combine these ideas: blur the data with noise at every scale, learn the score at every scale, and run the blurring backward.

:::thm Setting | the forward process
$dX_t=-\frac12\beta(t)X_t\,dt+\sqrt{\beta(t)}\,dW_t$ for $0\le t\le T$, started at the data. Given $X_0$, $X_t$ is $\mathcal N\bigl(\sqrt{\bar\alpha_t}\,X_0,(1-\bar\alpha_t)I\bigr)$ with $\bar\alpha_t=\exp\bigl(-\int_0^t\beta\bigr)$, so for large $T$ the law $p_T$ is close to $\mathcal N(0,I)$ whatever the data.
:::

:::thm Theorem | running the noise backward
Let $p_t$ be the law of $X_t$. The reverse-time process $Y_s=X_{T-s}$ solves
$$\underbrace{dY_s}_{\text{reverse step}}=\Bigl[\underbrace{\tfrac12\beta(T-s)\,Y_s}_{\text{undo the shrinking}}+\underbrace{\beta(T-s)\,\nabla\log p_{T-s}(Y_s)}_{\text{move toward the data}}\Bigr]ds+\underbrace{\sqrt{\beta(T-s)}\,d\bar W_s}_{\text{fresh noise}}$$
for a new Brownian motion $\bar W$ (Anderson, 1982), and the deterministic **probability flow ODE** $\frac{dx}{dt}=-\frac12\beta(t)\bigl[x+\nabla\log p_t(x)\bigr]$ has the same marginals $p_t$ (Song et al., 2021).
:::

So sampling needs only the scores $\nabla\log p_t$: start from $\mathcal N(0,I)$ and integrate either equation from $t=T$ back to 0. Because $X_t=\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$, denoising score matching at every noise level gives the training loss of denoising diffusion models,
$$\overbrace{\mathbb E_{t,X_0,\varepsilon}\bigl\|\underbrace{\varepsilon}_{\text{true noise}}-\varepsilon_\theta\bigl(\underbrace{\sqrt{\bar\alpha_t}X_0+\sqrt{1-\bar\alpha_t}\,\varepsilon}_{\text{noisy data at time }t},\,t\bigr)\bigr\|^2}^{\text{training loss: predict the noise}},\qquad\underbrace{\nabla\log p_t(x)}_{\text{score}}\approx\underbrace{-\frac{\varepsilon_\theta(x,t)}{\sqrt{1-\bar\alpha_t}}}_{\text{score from the predicted noise}}$$
(Ho, Jain and Abbeel, 2020). The theory now has guarantees of the kind this course proves: if the learned score is accurate in mean square at every time, the samples are close to the data distribution in total variation after a number of steps polynomial in the dimension, under mild assumptions on the data (Chen, Chewi, Li, Li, Salim and Zhang, 2023). Generating data then comes down to learning scores well, a problem of approximation and generalization like the others in this guide.

:::fig diffuse
The forward process on a two-mode distribution: the density at every noise level, and the score the reverse process has to follow.
:::

:::table generative
` },
    ],
    demos: ['sampler'],
    takeaways: [
      'Maximum likelihood minimizes the KL divergence from the data, and normalizing flows make likelihoods exact through the change-of-variables formula.',
      'The ELBO is the log-likelihood minus the KL divergence from the true posterior; variational autoencoders maximize it with the reparameterization trick.',
      'Against the optimal discriminator a GAN generator minimizes the Jensen-Shannon divergence.',
      T`The score needs no normalizing constant. Langevin dynamics turns it into samples, and predicting the added noise learns it, by Tweedie's formula and denoising score matching.`,
      'Diffusion models learn the score at every noise level and run a reverse-time SDE or the probability flow ODE from pure noise back to data.'],
    read: [['kingma14', 'The variational autoencoder and the reparameterization trick.'], ['gan14', 'Generative adversarial networks and the optimal discriminator.'], ['rezende15', 'Normalizing flows.'],
      ['vincent11', 'Denoising score matching.'], ['song19', 'Score-based generation with Langevin dynamics at many noise levels.'], ['ho20', 'Denoising diffusion probabilistic models.'], ['song21', 'The SDE view: reverse-time equations and the probability flow ODE.'],
      ['chen23', 'Convergence guarantees for diffusion models with an accurate score.'], ['weng21', 'A careful survey of diffusion models.'], ['prince', 'Chapters 15 to 18: GANs, normalizing flows, variational autoencoders and diffusion models.']],
    watch: [],
  });
})();
