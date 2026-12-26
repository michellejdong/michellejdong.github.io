/* Quiz questions and problems for Part VI (units 19 to 22), in the format of data/quiz.js. */
(() => {
  'use strict';
  const T = String.raw;
  Object.assign(window.App.quiz, {
    ntk: {
      mcq: [
        { t: T`How many random features`,
          q: T`You approximate a kernel by $m$ random features. To halve the typical error of $k_m(x,x')$ you need`,
          opts: [T`twice as many features`,
            T`four times as many features`,
            T`$\sqrt2$ times as many features`,
            T`$m^2$ features`],
          a: 1,
          why: T`$k_m$ is an average of $m$ independent terms with mean $k(x,x')$, so its variance is the variance of one term divided by $m$ and its typical error is of order $1/\sqrt m$. Halving $1/\sqrt m$ takes four times as many terms.` },
        { t: T`Training in function space`,
          q: T`Gradient flow on the squared loss with a constant kernel Gram matrix $\Theta$, with eigenvalues $\lambda_1\ge\dots\ge\lambda_n>0$. Along the eigenvector with eigenvalue $\lambda_k$, the residual $u(t)-y$ at time $t$ is`,
          opts: [T`$e^{-t/\lambda_k}$ times its initial value`,
            T`$e^{-\lambda_kt}$ times its initial value`,
            T`unchanged until the directions with larger eigenvalues are fitted`,
            T`$(1-\lambda_k)^t$ times its initial value`],
          a: 1,
          why: T`$\dot u=-\Theta(u-y)$ gives $u(t)-y=e^{-\Theta t}(u(0)-y)$, and $e^{-\Theta t}$ multiplies the component along $v_k$ by $e^{-\lambda_kt}$. All components decay at once, each at its own rate, so the directions with large eigenvalues are fitted first.` },
        { t: T`Why the kernel stays fixed`,
          q: T`In the NTK parameterization $f(x)=\frac1{\sqrt m}\sum_{j=1}^ma_j\sigma(w_j\cdot x)$, gradient flow fits the data in a time that does not depend on $m$. How far does each first-layer weight vector $w_j$ move?`,
          opts: [T`By order 1, as in any network`,
            T`By order $1/m$`,
            T`By order $1/\sqrt m$`,
            T`By order $\sqrt m$`],
          a: 2,
          why: T`$\nabla_{w_j}f=a_j\sigma'(w_j\cdot x)\,x/\sqrt m$, so each weight moves at speed $O(1/\sqrt m)$ times the residual, which decays exponentially. Integrated over time, each $w_j$ moves by $O(1/\sqrt m)$, and the kernel, an average over the units, changes by about as much.` },
        { t: T`Lazy training`,
          q: T`Multiply a model by $\alpha$, divide the squared loss by $\alpha^2$, and start with $f(\cdot;\theta_0)=0$. As $\alpha\to\infty$, gradient flow`,
          opts: [T`diverges, because the outputs are multiplied by $\alpha$`,
            T`stays close to gradient flow on the linearized model, and the parameters move by $O(1/\alpha)$`,
            T`stops, because the loss is divided by $\alpha^2$`,
            T`learns features faster, because the gradients are larger`],
          a: 1,
          why: T`The outputs move at a speed set by the tangent kernel, which does not depend on $\alpha$ under this scaling, while a change of the outputs of order 1 needs a parameter change of order $1/\alpha$. So the parameters stay near $\theta_0$, where the model equals its linearization (Chizat, Oyallon and Bach).` },
        { t: T`What lazy networks cannot do`,
          q: T`A very wide network trained in the lazy regime`,
          opts: [T`learns features adapted to the data`,
            T`cannot fit its training data`,
            T`learns what kernel regression with its kernel at initialization learns`,
            T`has a kernel that changes by order 1 during training`],
          a: 2,
          why: T`In the lazy regime the network is its linearization, a linear model in the fixed features $\nabla_\theta f(x;\theta_0)$, and gradient flow returns the kernel interpolant with the kernel at initialization. It fits the data, but it cannot learn new features: for some targets that costs many more samples than a network that does.` },
      ],
      problems: [
        { t: T`Kernel gradient flow and early stopping`,
          q: T`Let $K$ be a symmetric positive definite $n\times n$ matrix and $\dot u=-K(u-y)$ with $u(0)=0$. (a) Solve for $u(t)$. (b) Show that $\|u(t)-y\|\le e^{-\lambda_{\min}t}\|y\|$. (c) The prediction at a new point is $f_t(x)=k(x,X)\beta_t$ with $\beta_t=K^{-1}(I-e^{-Kt})y$. Compare $\beta_t$ with the coefficients $(K+\lambda I)^{-1}y$ of kernel ridge regression, eigenvector by eigenvector, and explain why stopping at time $t$ acts like a ridge penalty $\lambda\approx1/t$.`,
          sol: T`(a) The residual $r=u-y$ satisfies $\dot r=-Kr$, so $r(t)=e^{-Kt}r(0)=-e^{-Kt}y$ and $u(t)=(I-e^{-Kt})y$.

(b) $\|e^{-Kt}y\|\le\|e^{-Kt}\|\,\|y\|=e^{-\lambda_{\min}t}\|y\|$, since $e^{-Kt}$ is symmetric with eigenvalues $e^{-\lambda_kt}$.

(c) Along an eigenvector $v_k$ with $c_k=v_k\cdot y$, gradient flow gives the coefficient $\frac{1-e^{-\lambda_kt}}{\lambda_k}c_k$ and ridge regression $\frac1{\lambda_k+\lambda}c_k$. For $\lambda_k\gg1/t$ the first is about $c_k/\lambda_k$; for $\lambda_k\ll1/t$ it is about $t\,c_k$. Ridge regression behaves the same way with $\lambda$ in place of $1/t$: about $c_k/\lambda_k$ when $\lambda_k\gg\lambda$, about $c_k/\lambda$ when $\lambda_k\ll\lambda$. Both keep the directions with large eigenvalues and damp the others, so early stopping regularizes like ridge regression with $\lambda\approx1/t$.` },
        { t: T`The tangent kernel of a two-layer network`,
          q: T`Let $f(x)=\frac1{\sqrt m}\sum_{j=1}^ma_j\sigma(w_j\cdot x)$ with parameters $\theta=(a_1,\dots,a_m,w_1,\dots,w_m)$. (a) Compute $\nabla_\theta f(x)$ and the neural tangent kernel $\Theta(x,x')$. (b) With $a_j\sim\mathcal N(0,1)$ and $w_j\sim\mathcal N(0,I)$ independent, compute $\mathbb E\,\Theta(x,x')$ and the variance of $\Theta(x,x')$ in terms of one unit. (c) If only the second layer is trained, what is the kernel, and what model is the network then?`,
          sol: T`(a) $\partial f/\partial a_j=\sigma(w_j\cdot x)/\sqrt m$ and $\nabla_{w_j}f=a_j\sigma'(w_j\cdot x)\,x/\sqrt m$. Summing the products over all parameters,
$$\underbrace{\Theta(x,x')}_{\text{tangent kernel}}=\frac1m\sum_{j=1}^m\Bigl[\underbrace{\sigma(w_j\cdot x)\sigma(w_j\cdot x')}_{\text{from the outer weights }a_j}+\underbrace{a_j^2\sigma'(w_j\cdot x)\sigma'(w_j\cdot x')\,x\cdot x'}_{\text{from the inner weights }w_j}\Bigr].$$

(b) The $m$ terms are independent and identically distributed, so $\mathbb E\Theta=\mathbb E[\sigma(w\cdot x)\sigma(w\cdot x')]+\mathbb E[a^2]\,\mathbb E[\sigma'(w\cdot x)\sigma'(w\cdot x')]\,x\cdot x'$ with $\mathbb Ea^2=1$, the limiting kernel $\Theta_\infty$, and $\mathrm{Var}\,\Theta=\frac1m\mathrm{Var}(\text{one term})$. The kernel concentrates around $\Theta_\infty$ with fluctuations of order $1/\sqrt m$.

(c) With $w_j$ fixed only the first part remains: $k(x,x')=\frac1m\sum_j\sigma(w_j\cdot x)\sigma(w_j\cdot x')$, the random-features kernel. The network is then linear in its trained parameters, a random features model, and training it is kernel regression with $k$; no feature is learned at any width.` },
      ],
    },
    implicit: {
      mcq: [
        { t: T`Where gradient descent lands`,
          q: T`Gradient descent with a small enough step on $\frac12\|Xw-y\|^2$, with $X\in\mathbb R^{n\times d}$ of rank $n<d$, started at $w_0$, converges to`,
          opts: [T`the minimum-norm interpolant, whatever $w_0$ is`,
            T`the interpolant closest to $w_0$`,
            T`an interpolant that depends on the step size`,
            T`the sparsest interpolant`],
          a: 1,
          why: T`Every step adds a vector $X^\top v$, so $w_k-w_0$ stays in the row space of $X$. The only interpolant of the form $w_0+X^\top v$ is the orthogonal projection of $w_0$ onto $\{Xw=y\}$, the interpolant closest to $w_0$. It is the minimum-norm interpolant only when $w_0$ has no component outside the row space, for instance $w_0=0$.` },
        { t: T`Separable data`,
          q: T`Gradient descent with a small constant step on the logistic loss of linearly separable data. As $t\to\infty$`,
          opts: [T`$w_t$ converges to the support vector machine $\hat w$`,
            T`$\|w_t\|$ stays bounded and $w_t$ converges to a minimizer`,
            T`$\|w_t\|$ grows like $\log t$ and $w_t/\|w_t\|$ converges to $\hat w/\|\hat w\|$`,
            T`$w_t$ converges to 0`],
          a: 2,
          why: T`The logistic loss has no minimizer on separable data; it tends to 0 along every separating direction, so $\|w_t\|\to\infty$. Soudry et al. showed $w_t=\hat w\log t+\rho_t$ with $\rho_t$ bounded, so the direction converges to the maximum-margin separator, at the slow rate $O(1/\log t)$.` },
        { t: T`Mirror descent`,
          q: T`Mirror descent $\nabla\psi(w_{k+1})=\nabla\psi(w_k)-\eta\nabla L(w_k)$ with $\psi(w)=\frac12\|w\|^2$ is`,
          opts: [T`Newton's method`,
            T`gradient descent`,
            T`coordinate descent`,
            T`the multiplicative update $w_{k+1}=w_k\odot e^{-\eta\nabla L(w_k)}$`],
          a: 1,
          why: T`$\nabla\psi(w)=w$, so the update reads $w_{k+1}=w_k-\eta\nabla L(w_k)$. The multiplicative update is mirror descent with the entropy $\psi(w)=\sum_iw_i\log w_i$, whose gradient is $\log w+1$.` },
        { t: T`Small initialization`,
          q: T`A diagonal linear network $w=u\odot u-v\odot v$ is trained by gradient flow from $u=v=\alpha\mathbf 1$ on an underdetermined least-squares problem. For very small $\alpha$ it converges to`,
          opts: [T`an interpolant of nearly minimal $\ell_1$ norm`,
            T`the minimum $\ell_2$-norm interpolant`,
            T`the interpolant with the fewest nonzero entries, exactly`,
            T`no interpolant: the flow stays at 0`],
          a: 0,
          why: T`The limit minimizes $Q_\alpha(w)=\alpha^2\sum_iq(w_i/\alpha^2)$ among interpolants, and as $\alpha\to0$, $Q_\alpha$ is dominated by $\log(1/\alpha^2)\,\|w\|_1$. Large $\alpha$ gives $\|w\|_2^2/(4\alpha^2)$ instead. The exact sparsest solution is a combinatorial problem that no such bias solves in general; the $\ell_1$ minimizer coincides with it under conditions of compressed sensing.` },
        { t: T`The step size and sharpness`,
          q: T`Gradient descent with step $\eta=0.1$ cannot converge to a minimum at which the largest eigenvalue of the Hessian is`,
          opts: [T`above 0.2`,
            T`above 10`,
            T`above 20`,
            T`below 20`],
          a: 2,
          why: T`Near the minimum the error along an eigenvector with eigenvalue $\lambda$ is multiplied by $1-\eta\lambda$ per step, which exceeds 1 in size when $\lambda>2/\eta=20$. So with this step only minima of sharpness at most 20 can attract gradient descent: larger steps select flatter minima.` },
      ],
      problems: [
        { t: T`The minimum-norm interpolant`,
          q: T`Let $X\in\mathbb R^{n\times d}$ have rank $n<d$ and $w^\ast=X^\top(XX^\top)^{-1}y$. (a) Show that $w^\ast$ is the only interpolant in the row space of $X$. (b) Show that every interpolant $w$ satisfies $\|w\|^2=\|w^\ast\|^2+\|w-w^\ast\|^2$. (c) Conclude that gradient descent started at 0 returns the interpolant of minimum norm.`,
          sol: T`(a) $Xw^\ast=XX^\top(XX^\top)^{-1}y=y$, and $w^\ast=X^\top v$ with $v=(XX^\top)^{-1}y$ lies in the row space. If $X^\top v_1$ and $X^\top v_2$ both interpolate, then $XX^\top(v_1-v_2)=0$, so $v_1=v_2$, because $XX^\top$ is invertible.

(b) For an interpolant $w$, $X(w-w^\ast)=0$: the difference lies in the null space of $X$, which is orthogonal to the row space. Pythagoras gives $\|w\|^2=\|w^\ast\|^2+\|w-w^\ast\|^2$.

(c) From $w_0=0$ every iterate is in the row space, so the limit, an interpolant in the row space, is $w^\ast$ by (a), and by (b) it has the smallest norm of all interpolants.` },
        { t: T`Two minima and one step size`,
          q: T`(a) For $L(\theta)=\frac\lambda2\theta^2$, for which $\eta>0$ does gradient descent converge to 0? (b) A loss has two minima with curvatures $\lambda_1>\lambda_2$. For which steps can gradient descent converge to each of them? (c) In full-batch training of neural networks the sharpness often rises until it reaches $2/\eta$. Use (a) to explain why it cannot settle above that value.`,
          sol: T`(a) $\theta_{k+1}=(1-\eta\lambda)\theta_k$, which tends to 0 for every start exactly when $|1-\eta\lambda|<1$, that is $0<\eta<2/\lambda$.

(b) Linearizing at each minimum, the sharp one can attract gradient descent only for $\eta<2/\lambda_1$ and the flat one only for $\eta<2/\lambda_2$. For $2/\lambda_1<\eta<2/\lambda_2$ only the flat minimum is stable: every run that comes near the sharp one is pushed away, along its top eigenvector.

(c) If the sharpness exceeded $2/\eta$ at some point of the path, the component of the error along the top eigenvector would be multiplied by more than 1 in size at every step, and the iterate would be pushed out of that sharp region until the curvature it sees drops to about $2/\eta$ again. Sitting at the threshold, the top component oscillates with factor about $-1$, which is why the loss decreases only on average, not monotonically, at the edge of stability.` },
      ],
    },
    init: {
      mcq: [
        { t: T`Signals in a ReLU network`,
          q: T`A deep ReLU network without biases has weights $W_{ij}\sim\mathcal N(0,\sigma_w^2/n)$. In the wide limit, over $L$ layers the variance of the pre-activations is multiplied by`,
          opts: [T`$\sigma_w^{2L}$`,
            T`$(\sigma_w^2/2)^L$`,
            T`$(2\sigma_w^2)^L$`,
            T`$1/L$`],
          a: 1,
          why: T`The variance recursion gives $q^{\ell+1}=\sigma_w^2\,\mathbb E[\mathrm{ReLU}(z)^2]=\sigma_w^2q^\ell/2$, because ReLU keeps exactly half of the second moment of a symmetric variable. The factor per layer is $\sigma_w^2/2$, and $\sigma_w^2=2$ makes it 1: the He scale.` },
        { t: T`He initialization`,
          q: T`He initialization for a ReLU layer with $n_{\mathrm{in}}$ inputs and $n_{\mathrm{out}}$ outputs draws the weights with variance`,
          opts: [T`$1/n_{\mathrm{in}}$`,
            T`$2/n_{\mathrm{in}}$`,
            T`$2/(n_{\mathrm{in}}+n_{\mathrm{out}})$`,
            T`$1/\sqrt{n_{\mathrm{in}}}$`],
          a: 1,
          why: T`$\mathrm{Var}\,W_{ij}=\sigma_w^2/n_{\mathrm{in}}$ with $\sigma_w^2=2$, the value that keeps the variance of a ReLU network constant from layer to layer. $2/(n_{\mathrm{in}}+n_{\mathrm{out}})$ is the Glorot scale, which balances the forward and backward passes for activations with slope 1 at 0.` },
        { t: T`Chaos`,
          q: T`For a deep random network, $\chi=\sigma_w^2\,\mathbb E[\phi'(z)^2]>1$ at the fixed point of the variance recursion means that`,
          opts: [T`all inputs end up with nearly the same representation, and gradients vanish`,
            T`nearby inputs are pulled apart with depth, and gradients explode`,
            T`the signal vanishes with depth`,
            T`the network computes a linear function`],
          a: 1,
          why: T`$\chi$ is the slope of the correlation map at $c=1$ and also the factor by which gradients grow per layer. $\chi>1$ makes $c=1$ repelling, so two nearby inputs decorrelate with depth: the chaotic phase. In the ordered phase, $\chi<1$, inputs merge and gradients vanish.` },
        { t: T`Layer normalization`,
          q: T`Layer normalization computes the mean and the variance that it divides by`,
          opts: [T`over the examples of a mini-batch, separately for each unit`,
            T`over the units of a layer, separately for each example`,
            T`over the whole training set, once before training`,
            T`over the layers of the network, separately for each unit`],
          a: 1,
          why: T`Layer normalization uses the statistics of one example across the units of a layer, so it does not depend on the batch and works the same in training and at test time. Batch normalization uses the statistics of one unit across the examples of a mini-batch.` },
        { t: T`Scale-invariant weights`,
          q: T`A loss satisfies $L(cw)=L(w)$ for all $c>0$. After one gradient step $w-\eta\nabla L(w)$ with $\nabla L(w)\ne0$, the norm of $w$`,
          opts: [T`decreases`,
            T`stays the same`,
            T`increases`,
            T`can change either way, depending on $\eta$`],
          a: 2,
          why: T`Differentiating $L(cw)=L(w)$ in $c$ at $c=1$ gives $w\cdot\nabla L(w)=0$, so the step is orthogonal to $w$ and $\|w-\eta\nabla L(w)\|^2=\|w\|^2+\eta^2\|\nabla L(w)\|^2>\|w\|^2$. The growing norm in turn shrinks the effective step $\eta/\|w\|^2$ on the direction.` },
      ],
      problems: [
        { t: T`The He scale`,
          q: T`Let $z\sim\mathcal N(0,q)$. (a) Compute $\mathbb E[\mathrm{ReLU}(z)^2]$ and $\mathbb E[\mathrm{ReLU}'(z)^2]$. (b) Write the variance recursion and the factor $\chi$ for a ReLU network with $W_{ij}\sim\mathcal N(0,\sigma_w^2/n)$ and biases $b_i\sim\mathcal N(0,\sigma_b^2)$. (c) Show that $\sigma_w^2=2$, $\sigma_b=0$ keeps both the signal and the gradients at a constant size, and say what happens over 50 layers with $\sigma_w^2=1.8$.`,
          sol: T`(a) By symmetry of $z$, $\mathbb E[\mathrm{ReLU}(z)^2]=\mathbb E[z^2\mathbf 1_{z>0}]=\frac12\mathbb Ez^2=\frac q2$, and $\mathbb E[\mathrm{ReLU}'(z)^2]=\mathbb P(z>0)=\frac12$.

(b) $q^{\ell+1}=\sigma_w^2\frac{q^\ell}2+\sigma_b^2$ and $\chi=\frac{\sigma_w^2}2$, which does not depend on $q$ for ReLU.

(c) With $\sigma_w^2=2$ and $\sigma_b=0$, $q^{\ell+1}=q^\ell$ and $\chi=1$: neither the signal nor the gradients change size with depth. With $\sigma_w^2=1.8$ the factor per layer is $0.9$ for the variance, so over 50 layers the variance is multiplied by $0.9^{50}\approx0.005$, and the squared gradients by the same amount: a 10% error in the scale costs more than two orders of magnitude at depth 50.` },
        { t: T`Normalization and the effective step`,
          q: T`Let $L(cw)=L(w)$ for all $c>0$ and $w\ne0$. (a) Show that $\nabla L(cw)=\nabla L(w)/c$. (b) Show that one gradient step changes the direction $\hat w=w/\|w\|$ like a step of size $\eta/\|w\|^2$ on the unit sphere. (c) Explain why weight decay, $w\leftarrow(1-\eta\lambda)w-\eta\nabla L(w)$, matters for such weights although it does not change the function the network computes.`,
          sol: T`(a) Differentiate $L(cw)=L(w)$ with respect to $w$: $c\,\nabla L(cw)=\nabla L(w)$.

(b) By (a) with $c=1/\|w\|$, $\nabla L(w)=\nabla L(\hat w)/\|w\|$, so $w-\eta\nabla L(w)=\|w\|\bigl(\hat w-\frac\eta{\|w\|^2}\nabla L(\hat w)\bigr)$. Since $L$ depends only on the direction, the new direction is that of $\hat w-\frac\eta{\|w\|^2}\nabla L(\hat w)$: a gradient step of size $\eta/\|w\|^2$ from the point $\hat w$ of the sphere.

(c) Without weight decay every step increases $\|w\|$, so the effective step $\eta/\|w\|^2$ keeps shrinking and training slows down. Weight decay shrinks $\|w\|$ at every step without changing $L$, so the two effects balance at a norm where the effective step stays roughly constant. For scale-invariant weights weight decay therefore acts as a control of the effective learning rate, not as a regularizer of the function.` },
      ],
    },
    diffusion: {
      mcq: [
        { t: T`Maximum likelihood`,
          q: T`Minimizing $\mathbb E_{x\sim p_{\mathrm{data}}}[-\log p_\theta(x)]$ over $\theta$ is the same as minimizing`,
          opts: [T`$\mathrm{KL}(p_{\mathrm{data}}\,\|\,p_\theta)$`,
            T`$\mathrm{KL}(p_\theta\,\|\,p_{\mathrm{data}})$`,
            T`the Jensen-Shannon divergence`,
            T`the total variation distance`],
          a: 0,
          why: T`$\mathbb E_{p_{\mathrm{data}}}[-\log p_\theta]=\mathrm{KL}(p_{\mathrm{data}}\,\|\,p_\theta)+H(p_{\mathrm{data}})$, and the entropy does not depend on $\theta$. The other direction of KL, $\mathrm{KL}(p_\theta\,\|\,p_{\mathrm{data}})$, would need the density of the data.` },
        { t: T`When the ELBO is tight`,
          q: T`For a latent-variable model and an approximation $q(z\mid x)$, the ELBO equals $\log p_\theta(x)$ exactly when`,
          opts: [T`$q(z\mid x)$ equals the prior $p(z)$`,
            T`$q(z\mid x)$ equals the posterior $p_\theta(z\mid x)$`,
            T`the decoder is linear`,
            T`never: the ELBO is always strictly smaller`],
          a: 1,
          why: T`$\log p_\theta(x)-\mathrm{ELBO}=\mathrm{KL}(q(z\mid x)\,\|\,p_\theta(z\mid x))$, which vanishes exactly when $q$ is the posterior. With $q$ equal to the prior the bound is usually loose, because the prior ignores $x$.` },
        { t: T`What the generator minimizes`,
          q: T`Against the optimal discriminator, the generator of a GAN minimizes`,
          opts: [T`$\mathrm{KL}(p_{\mathrm{data}}\,\|\,p_G)$`,
            T`$2\,\mathrm{JS}(p_{\mathrm{data}}\,\|\,p_G)-\log4$`,
            T`the ELBO`,
            T`the squared distance between the means of $p_{\mathrm{data}}$ and $p_G$`],
          a: 1,
          why: T`The best discriminator is $D^\ast=p_{\mathrm{data}}/(p_{\mathrm{data}}+p_G)$, and substituting it gives $V(G,D^\ast)=\mathrm{KL}(p_{\mathrm{data}}\,\|\,m)+\mathrm{KL}(p_G\,\|\,m)-\log4=2\,\mathrm{JS}-\log4$ with $m$ the average of the two densities.` },
        { t: T`Tweedie's formula`,
          q: T`Let $\tilde x=x+\sigma\varepsilon$ with $\varepsilon\sim\mathcal N(0,I)$ independent of $x$, and let $p_\sigma$ be the density of $\tilde x$. Then $\mathbb E[x\mid\tilde x]$ equals`,
          opts: [T`$\tilde x$`,
            T`$\tilde x+\sigma^2\nabla\log p_\sigma(\tilde x)$`,
            T`$\tilde x-\sigma\nabla\log p_\sigma(\tilde x)$`,
            T`$\nabla\log p_\sigma(\tilde x)$`],
          a: 1,
          why: T`Differentiating $p_\sigma(\tilde x)=\int p(x)\varphi_\sigma(\tilde x-x)\,dx$ gives $\nabla p_\sigma=\int p(x)\varphi_\sigma(\tilde x-x)\frac{x-\tilde x}{\sigma^2}dx$; dividing by $p_\sigma$ gives $\frac{\mathbb E[x\mid\tilde x]-\tilde x}{\sigma^2}=\nabla\log p_\sigma(\tilde x)$. The best denoiser moves $\tilde x$ along the score.` },
        { t: T`Langevin without noise`,
          q: T`Drop the noise from Langevin dynamics: $x_{k+1}=x_k+\eta\nabla\log p(x_k)$. With a small step the iterates`,
          opts: [T`still sample from $p$`,
            T`sample from $p$ with a larger variance`,
            T`climb to a local maximum of $p$, so all samples collapse onto the modes`,
            T`diverge`],
          a: 2,
          why: T`Without noise the update is gradient ascent on $\log p$, which converges to stationary points, usually local maxima. The noise term $\sqrt{2\eta}\,\xi_k$ is what makes the stationary distribution $p$ itself: it balances the drift toward the modes.` },
      ],
      problems: [
        { t: T`Denoising Gaussian data`,
          q: T`Let $x\sim\mathcal N(0,s^2)$ on the line and $\tilde x=x+\sigma\varepsilon$ with $\varepsilon\sim\mathcal N(0,1)$ independent. (a) Find the density $p_\sigma$ of $\tilde x$ and its score. (b) Use Tweedie's formula to compute $\mathbb E[x\mid\tilde x]$, and check it against the conditional mean of two jointly Gaussian variables. (c) What function does a model $s_\theta$ trained on $\mathbb E\,(s_\theta(\tilde x)+\varepsilon/\sigma)^2$ learn?`,
          sol: T`(a) $\tilde x\sim\mathcal N(0,s^2+\sigma^2)$, so $p_\sigma(\tilde x)\propto e^{-\tilde x^2/(2(s^2+\sigma^2))}$ and $\nabla\log p_\sigma(\tilde x)=-\frac{\tilde x}{s^2+\sigma^2}$.

(b) Tweedie: $\mathbb E[x\mid\tilde x]=\tilde x-\frac{\sigma^2\tilde x}{s^2+\sigma^2}=\frac{s^2}{s^2+\sigma^2}\tilde x$. For jointly Gaussian $(x,\tilde x)$ with mean 0, $\mathbb E[x\mid\tilde x]=\frac{\mathrm{Cov}(x,\tilde x)}{\mathrm{Var}\,\tilde x}\tilde x=\frac{s^2}{s^2+\sigma^2}\tilde x$, the same: the classical shrinkage of a noisy measurement toward the prior mean.

(c) By denoising score matching the loss differs from $\mathbb E(s_\theta(\tilde x)-\nabla\log p_\sigma(\tilde x))^2$ by a constant, so its minimizer is the score $s(\tilde x)=-\tilde x/(s^2+\sigma^2)$, a straight line through the origin. A network trained to predict the noise learns $-\sigma\,s(\tilde x)=\frac{\sigma\tilde x}{s^2+\sigma^2}$.` },
        { t: T`The forward process forgets the data`,
          q: T`Let $dX_t=-\frac12X_t\,dt+dW_t$ on the line. (a) Show that the mean $m(t)$ and the variance $v(t)$ of $X_t$ satisfy $\dot m=-\frac12m$ and $\dot v=-v+1$, and solve them for $X_0=x_0$ fixed. (b) If $X_0\sim\mathcal N(\mu,s^2)$, what is the law $p_t$ of $X_t$? (c) Compute $\mathrm{KL}(p_t\,\|\,\mathcal N(0,1))$ for large $t$, and say how large $T$ must be for it to fall below $10^{-3}\mu^2$.`,
          sol: T`(a) Taking expectations, $\dot m=-\frac12m$. By Itô's formula $d(X^2)=(-X^2+1)\,dt+2X\,dW$, so $\frac d{dt}\mathbb EX^2=-\mathbb EX^2+1$, and with $v=\mathbb EX^2-m^2$, $\dot v=-\mathbb EX^2+1+m^2=-v+1$. So $m(t)=e^{-t/2}x_0$ and $v(t)=1-e^{-t}$.

(b) $X_t=e^{-t/2}X_0+\sqrt{1-e^{-t}}\,\varepsilon$ is Gaussian with mean $e^{-t/2}\mu$ and variance $e^{-t}s^2+1-e^{-t}=1+e^{-t}(s^2-1)$.

(c) $\mathrm{KL}(\mathcal N(m,v)\,\|\,\mathcal N(0,1))=\frac12(v+m^2-1-\log v)$. With $m^2=e^{-t}\mu^2$ and $v=1+e^{-t}(s^2-1)$, and $v-1-\log v\approx\frac12(v-1)^2$, this is $\frac12\mu^2e^{-t}+\frac14(s^2-1)^2e^{-2t}+\dots$, dominated by $\frac12\mu^2e^{-t}$. It falls below $10^{-3}\mu^2$ once $e^{-t}<2\times10^{-3}$, that is $T>\log500\approx6.2$: the forward process forgets the data exponentially fast, which is why sampling can start from $\mathcal N(0,1)$.` },
      ],
    },
  });
})();
