/* Quiz bank: multiple-choice checks and worked problems for each unit. Same markup as the unit text.
   mcq: { t: title, q: question, opts: four options, a: index of the correct one, why: explanation }.
   problems: { t: title, q: statement, sol: worked solution }. */
(() => {
  'use strict';
  const T = String.raw;
  window.App.quiz = {
    learning: {
      mcq: [
        { t: T`The three errors`,
          q: T`Let $\hat f$ be the network that training returns, $\hat f_{\mathrm{ERM}}$ an exact minimizer of the empirical risk over the network class $\mathcal F$, and $R^\star$ the smallest risk of any measurable function. Then

$$R(\hat f)-R^\star=\underbrace{R(\hat f)-R(\hat f_{\mathrm{ERM}})}_{(1)}+\underbrace{R(\hat f_{\mathrm{ERM}})-\inf_{f\in\mathcal F}R(f)}_{(2)}+\underbrace{\inf_{f\in\mathcal F}R(f)-R^\star}_{(3)}.$$

Which names belong to terms (1), (2) and (3), in that order?`,
          opts: [T`approximation, optimization, generalization`,
            T`optimization, generalization, approximation`,
            T`generalization, approximation, optimization`,
            T`bias, variance, noise`],
          a: 1,
          why: T`Term (3) depends only on the class $\mathcal F$: approximation, Part II. Term (2) is the price of minimizing the empirical risk instead of the true one: generalization (also called estimation), Part IV. Term (1) is what the training algorithm loses against an exact empirical minimizer: optimization, Part III. The course takes the three terms one at a time.` },
        { t: T`Training error is optimistic`,
          q: T`Let $\hat f_{\mathrm{ERM}}$ minimize the empirical risk $\hat R_n$ over $\mathcal F$, computed on $n$ i.i.d. samples. Which statement is always true?`,
          opts: [T`$\mathbb E\,\hat R_n(\hat f_{\mathrm{ERM}})\le\inf_{f\in\mathcal F}R(f)\le\mathbb E\,R(\hat f_{\mathrm{ERM}})$`,
            T`$R(\hat f_{\mathrm{ERM}})\le R(f)$ for every $f\in\mathcal F$`,
            T`$\mathbb E\,\hat R_n(\hat f_{\mathrm{ERM}})=\mathbb E\,R(\hat f_{\mathrm{ERM}})$`,
            T`$\hat R_n(\hat f_{\mathrm{ERM}})=0$`],
          a: 0,
          why: T`For each fixed $f\in\mathcal F$, $\hat R_n(\hat f_{\mathrm{ERM}})\le\hat R_n(f)$ and $\mathbb E\,\hat R_n(f)=R(f)$; take the infimum over $f$ for the left inequality. The right one holds because $\hat f_{\mathrm{ERM}}\in\mathcal F$. So the training error of the fitted model is biased downward and its true risk upward, relative to the best in the class. Part IV is about bounding the gap between the two ends.` },
        { t: T`The best predictor under squared loss`,
          q: T`For the squared loss, the risk $R(f)=\mathbb E\,(f(X)-Y)^2$ is minimized over all measurable $f$ by`,
          opts: [T`the conditional mean $\mathbb E[Y\mid X=x]$`,
            T`the conditional median of $Y$ given $X=x$`,
            T`the most probable value of $Y$ given $X=x$`,
            T`any $f$ with zero training error`],
          a: 0,
          why: T`$R(f)=\mathbb E\,(f(X)-f^\star(X))^2+R^\star$ with $f^\star(x)=\mathbb E[Y\mid X=x]$, because the cross term vanishes after conditioning on $X$. The conditional median is the answer for the absolute loss, and the most probable label for the 0-1 loss. Zero training error says nothing about the risk.` },
        { t: T`Sizing a test set`,
          q: T`A fixed classifier is evaluated on $n$ fresh samples with the 0-1 loss. By Hoeffding's inequality, how large must $n$ be for the test error to be within $0.01$ of the true risk with probability at least $0.95$?`,
          opts: [T`about 185`,
            T`about 1,850`,
            T`about 18,500`,
            T`about 185,000`],
          a: 2,
          why: T`Solve $2e^{-2nt^2}\le\delta$ for $n$: $n\ge\ln(2/\delta)/(2t^2)=\ln(40)/(2\cdot10^{-4})\approx18{,}445$. Halving the tolerance $t$ multiplies $n$ by four. Raising the confidence from 0.95 to 0.999 multiplies it only by $\ln(2000)/\ln(40)\approx2.1$.` },
      ],
      problems: [
        { t: T`The regression function minimizes the squared risk`,
          q: T`Let $f^\star(x)=\mathbb E[Y\mid X=x]$ and assume $\mathbb E\,Y^2<\infty$. Show that for every $f$ with $\mathbb E\,f(X)^2<\infty$,

$$R(f)=\mathbb E\,\bigl(f(X)-f^\star(X)\bigr)^2+R(f^\star),$$

and identify $R(f^\star)$.`,
          sol: T`Write $f(X)-Y=\bigl(f(X)-f^\star(X)\bigr)+\bigl(f^\star(X)-Y\bigr)$ and expand the square, with all functions evaluated at $X$:

$$\underbrace{R(f)}_{\text{risk of }f}=\underbrace{\mathbb E\,(f-f^\star)^2}_{\text{distance to }f^\star}+\underbrace{2\,\mathbb E\,\bigl[(f-f^\star)(f^\star-Y)\bigr]}_{\text{cross term, vanishes}}+\underbrace{\mathbb E\,(f^\star-Y)^2}_{\text{noise, }R(f^\star)}.$$

Condition on $X$ in the middle term. The factor $f(X)-f^\star(X)$ is a function of $X$, and $\mathbb E[f^\star(X)-Y\mid X]=0$ by the definition of $f^\star$, so the term vanishes.

The last term is $R(f^\star)=\mathbb E\,\mathrm{Var}(Y\mid X)$, the noise level, which no predictor can remove. So $f^\star$ minimizes the risk, $R^\star=R(f^\star)$, and the excess risk of $f$ is its squared distance to $f^\star$ in $L^2$ of the distribution of $X$.

This identity is why Part II measures approximation errors in $L^2$ or uniform norms: an approximation bound for $f^\star$ is a bound on excess risk.` },
      ],
    },
    networks: {
      mcq: [
        { t: T`Counting parameters`,
          q: T`A fully connected network takes inputs in $\mathbb R^{10}$, has two hidden layers of width 20 and one scalar output. Every layer has a bias. How many trainable parameters does it have?`,
          opts: [T`620`,
            T`641`,
            T`661`,
            T`1200`],
          a: 2,
          why: T`Weights: $10\cdot20+20\cdot20+20\cdot1=620$. Biases: $20+20+1=41$. Total 661. A layer from width $m$ to width $n$ contributes $n(m+1)$ parameters.` },
        { t: T`What a ReLU network computes`,
          q: T`Which property holds for every function computed by a ReLU network with an affine output layer?`,
          opts: [T`It is continuous and piecewise affine.`,
            T`It is convex.`,
            T`It is bounded.`,
            T`It is differentiable everywhere.`],
          a: 0,
          why: T`Compositions of affine maps with $x\mapsto\max(x,0)$ are continuous and affine on each of finitely many polyhedral pieces. They need not be convex ($x\mapsto-\mathrm{ReLU}(x)$ is concave), bounded or smooth. The converse also holds: every continuous piecewise affine function $\mathbb R^d\to\mathbb R$ is a ReLU network with at most $\lceil\log_2(d+1)\rceil$ hidden layers (Arora, Basu, Mianjy and Mukherjee, 2018).` },
        { t: T`The cost of a gradient`,
          q: T`For a network with $P$ parameters and a scalar loss, reverse-mode differentiation (backpropagation) returns the whole gradient at a cost of about`,
          opts: [T`$P$ forward passes`,
            T`a small constant multiple of one forward pass, whatever $P$ is`,
            T`$P^2$ arithmetic operations`,
            T`one forward pass per layer`],
          a: 1,
          why: T`Reverse mode applies the chain rule from the output backward and reuses the stored intermediate values, so its cost is a small constant times the cost of evaluating the function. Forward mode and finite differences need on the order of $P$ passes. This is what makes the gradient methods of Part III usable at scale.` },
        { t: T`Why nonlinearity`,
          q: T`Replace every activation by the identity. What can a network of depth $L$ then represent?`,
          opts: [T`All polynomials of degree at most $L$`,
            T`All continuous functions, if it is wide enough`,
            T`Only constant functions`,
            T`Only affine maps, whatever the depth`],
          a: 3,
          why: T`A composition of affine maps is affine, so depth adds no expressive power here. It does change the optimization landscape, which is why deep linear networks are a standard toy model in Part III.` },
      ],
      problems: [
        { t: T`Backpropagation by hand`,
          q: T`Let $f(x)=a^\top\sigma(Wx)$ with $W\in\mathbb R^{m\times d}$, $a\in\mathbb R^m$ and $\sigma$ applied entrywise, and let $\ell=\tfrac12(f(x)-y)^2$. Compute $\nabla_a\ell$ and $\nabla_W\ell$.`,
          sol: T`Write $z=Wx$, $h=\sigma(z)$ and $r=f(x)-y$. Then $\nabla_a\ell=r\,h$.

For $W$: $\partial\ell/\partial z_j=r\,a_j\,\sigma'(z_j)$ and $z_j=\sum_kW_{jk}x_k$, so

$$\underbrace{\nabla_W\ell}_{\substack{\text{gradient}\\\text{for }W\text{}}}=\bigl(\underbrace{r\,a}_{\text{error arriving}}\odot\underbrace{\sigma'(z)}_{\text{local derivative}}\bigr)\,\underbrace{x^\top}_{\text{layer input}},$$

an $m\times d$ matrix of rank one. The pattern is general: the error signal arriving at a layer, times the local derivative, in an outer product with that layer's input.` },
        { t: T`Softmax and cross-entropy`,
          q: T`For logits $z\in\mathbb R^K$ let $p=\mathrm{softmax}(z)$ and $\ell=-\log p_y$. Show that $\nabla_z\ell=p-e_y$, and say what this implies about minimizers on perfectly separable data.`,
          sol: T`$\ell=-z_y+\log\sum_ke^{z_k}$, so $\partial\ell/\partial z_j=-\mathbf 1[j=y]+e^{z_j}/\sum_ke^{z_k}=p_j-\mathbf 1[j=y]$.

The gradient is bounded ($\|p-e_y\|_1=2(1-p_y)\le2$) and vanishes only in the limit $p_y\to1$, which no finite $z$ attains. On separable data the loss therefore has infimum $0$ but no minimizer, and the weights grow without bound during training. Which direction they grow in is the starting point of the implicit-bias results that come up in Unit 14.` },
        { t: T`The rescaling symmetry of ReLU networks`,
          q: T`Let $f_\theta(x)=W_2\,\mathrm{ReLU}(W_1x)$ with $m$ hidden units.

(i) Show that for every diagonal matrix $D$ with positive diagonal, the parameters $(DW_1,\;W_2D^{-1})$ compute the same function.

(ii) Deduce that a minimizer of a training loss is never isolated and that the Hessian there is singular.

(iii) Why is this awkward for complexity measures built on parameter norms or on the flatness of a minimum?`,
          sol: T`(i) $\mathrm{ReLU}(cz)=c\,\mathrm{ReLU}(z)$ for $c>0$. Applied row by row, $\mathrm{ReLU}(DW_1x)=D\,\mathrm{ReLU}(W_1x)$, so $W_2D^{-1}D\,\mathrm{ReLU}(W_1x)=f_\theta(x)$.

(ii) The loss depends on $\theta$ only through $f_\theta$, so it is constant along the $m$-parameter family $D\mapsto(DW_1,W_2D^{-1})$ through any point. A minimizer therefore sits on a continuum of minimizers. The gradient vanishes along the whole family; differentiating that identity shows that the tangent directions of the family lie in the kernel of the Hessian. Training losses of ReLU networks are thus never strongly convex near a minimizer, which is why Part III leans on weaker conditions such as the Polyak-Łojasiewicz inequality.

(iii) Along the family $\|W_1\|$ can be made as large as you like, and the curvature of the loss in parameter space as sharp as you like, without changing the function or its test error. A complexity measure that is not invariant under this rescaling cannot explain generalization on its own (Dinh, Pascanu, Bengio and Bengio, "Sharp minima can generalize for deep nets", 2017).` },
      ],
    },
    density: {
      mcq: [
        { t: T`Density`,
          q: T`Let $\sigma$ be continuous. The one-hidden-layer networks $\sum_{i\le N}a_i\,\sigma(w_i\cdot x+b_i)$, with $N$ free, are dense in $C(K)$ for every compact $K\subset\mathbb R^d$ exactly when`,
          opts: [T`$\sigma$ is bounded and monotone`,
            T`$\sigma$ is infinitely differentiable`,
            T`$\sigma$ is not a polynomial`,
            T`$\sigma$ is not an odd function`],
          a: 2,
          why: T`This is the theorem of Leshno, Lin, Pinkus and Schocken (1993); see the Density section of Pinkus (1999). If $\sigma$ is a polynomial of degree $m$, every network is a polynomial of degree at most $m$, and those form a closed proper subspace (see the problem *Polynomial activations fail*). The converse is the hard direction. Sigmoidal activations (Cybenko, Hornik) and ReLU are special cases.` },
        { t: T`How Cybenko's proof goes`,
          q: T`Cybenko's 1989 proof of density for sigmoidal activations rests on`,
          opts: [T`Stone-Weierstrass, because the networks form an algebra`,
            T`the Baire category theorem`,
            T`an explicit construction with an error bound`,
            T`Hahn-Banach and the Riesz representation theorem`],
          a: 3,
          why: T`If the closure of the span were not all of $C(K)$, Hahn-Banach would give a non-zero bounded linear functional vanishing on it. By Riesz it is integration against a non-zero finite signed measure $\mu$ with $\int\sigma(w\cdot x+b)\,d\mu(x)=0$ for all $w,b$. Cybenko shows that continuous sigmoidal functions are "discriminatory", which forces $\mu=0$. The argument is not constructive and gives no rate; rates are the subject of Unit 4. One-hidden-layer networks are not closed under multiplication, so Stone-Weierstrass does not apply directly.` },
        { t: T`What density does not give`,
          q: T`For a continuous target on a compact set, the universal approximation theorem guarantees`,
          opts: [T`a network whose size is polynomial in $1/\varepsilon$`,
            T`that gradient descent finds the approximating weights`,
            T`that every accuracy $\varepsilon>0$ is reached by some finite network, with no bound on its size`,
            T`that a network fitted to finitely many samples predicts well elsewhere`],
          a: 2,
          why: T`Density is a statement about existence: for each $\varepsilon$ some $N$ works. How $N$ grows as $\varepsilon\to0$ is the question of rates (Unit 4), finding the weights is optimization (Part III), and learning them from samples is generalization (Part IV). The theorem is the starting point of the theory, not a guarantee about practice.` },
        { t: T`Counting units`,
          q: T`Let $f$ be $L$-Lipschitz on $[0,1]$. Piecewise linear interpolation shows that uniform accuracy $\varepsilon$ is reached by a shallow ReLU network with a number of units of order`,
          opts: [T`$L/\varepsilon$`,
            T`$L/\varepsilon^2$`,
            T`$\log(L/\varepsilon)$`,
            T`$2^{L/\varepsilon}$`],
          a: 0,
          why: T`The interpolant on $N$ equal pieces is a network with $N$ units and its error is at most $\omega_f(1/N)\le L/N$, so $N=\lceil L/\varepsilon\rceil$ suffices. For a target that is merely continuous the count is governed by its modulus of continuity and can be much larger. In dimension $d$ the same idea needs about $(L/\varepsilon)^d$ pieces, which is the curse of dimensionality of Unit 6.` },
      ],
      problems: [
        { t: T`Density in one dimension, by hand`,
          q: T`Show directly that one-hidden-layer ReLU networks are dense in $C([0,1])$, and count the units needed for accuracy $\varepsilon$ in terms of the modulus of continuity $\omega_f$.`,
          sol: T`Let $x_j=j/n$ and let $g$ be the piecewise linear interpolant of $f$ at these points. On each grid interval $g$ lies between the endpoint values of $f$, so $\|f-g\|_\infty\le\omega_f(1/n)$, which tends to 0 because $f$ is uniformly continuous.

Let $s_j$ be the slope of $g$ on $[x_j,x_{j+1}]$ and put $s_{-1}=0$. Then

$$\underbrace{g(x)}_{\text{interpolant}}=f(0)+\sum_{j=0}^{n-1}\underbrace{(s_j-s_{j-1})}_{\text{change of slope}}\,\underbrace{\mathrm{ReLU}(x-x_j)}_{\text{kink at }x_j}\qquad\text{on }[0,1],$$

because for $x\in[x_k,x_{k+1}]$ the right-hand side has slope $\sum_{j\le k}(s_j-s_{j-1})=s_k$ and the right value at $0$. That is a network with $n$ ReLU units and an output bias. Accuracy $\varepsilon$ needs $n$ with $\omega_f(1/n)\le\varepsilon$. If $f$ is $L$-Lipschitz then $n=\lceil L/\varepsilon\rceil$ units suffice.` },
        { t: T`Polynomial activations fail`,
          q: T`Let $\sigma$ be a polynomial of degree $m$. Show that one-hidden-layer networks with activation $\sigma$ are not dense in $C([0,1])$, however many units they have.`,
          sol: T`Each unit $x\mapsto\sigma(wx+b)$ is a polynomial in $x$ of degree at most $m$, so every network lies in $\mathcal P_m$, the polynomials of degree at most $m$. $\mathcal P_m$ is finite-dimensional, hence closed in $C([0,1])$, and it is a proper subspace: $x^{m+1}$ is at positive distance from it. So the closure of the networks is contained in $\mathcal P_m\ne C([0,1])$. The same argument works on any compact set with non-empty interior in $\mathbb R^d$. Deeper networks with a polynomial activation are still polynomials of bounded degree, so fixed depth does not help either.` },
      ],
    },
    rates: {
      mcq: [
        { t: T`The curse of dimensionality`,
          q: T`Take the unit ball of the Sobolev space $W^{s,\infty}((0,1)^d)$, the functions with $s$ bounded derivatives. A method uses $N$ parameters that depend continuously on the target function and reaches uniform error $\varepsilon$ on the whole ball. Then $N$ is at least of order`,
          opts: [T`$\varepsilon^{-s/d}$`,
            T`$\varepsilon^{-d/s}$`,
            T`$d\,\log(1/\varepsilon)$`,
            T`$\varepsilon^{-2}$, whatever the dimension`],
          a: 1,
          why: T`This is the lower bound of DeVore, Howard and Micchelli (1989). Shallow networks with smooth activations match it (Mhaskar, 1996), and deep ReLU networks match it up to a logarithm (Yarotsky, 2017). The exponent $d/s$ is the curse: at fixed smoothness each extra digit of accuracy costs a factor exponential in $d$. Without the continuity requirement very deep ReLU networks can halve the exponent, but it still grows linearly in $d$ (Yarotsky, 2017, 2018). Escaping the curse needs a smaller target class: Barron functions (Unit 6), compositional structure, or data on a low-dimensional set.` },
        { t: T`Reading a rate`,
          q: T`A method reaches error $0.1$ with $N=100$ units and $0.025$ with $N=200$. If the error behaves like $CN^{-r}$, then $r$ is`,
          opts: [T`$1/2$`,
            T`$1$`,
            T`$2$`,
            T`$4$`],
          a: 2,
          why: T`Doubling $N$ divided the error by 4, and $2^r=4$ gives $r=2$. On logarithmic axes the two points lie on a line of slope $-2$. This is the rate of piecewise linear interpolation for a target with two bounded derivatives.` },
        { t: T`Interpolation error`,
          q: T`Let $f$ have a bounded second derivative on $[0,1]$ and let $g_N$ be its piecewise linear interpolant on $N$ equal pieces. Then $\|f-g_N\|_\infty$ is at most`,
          opts: [T`$\|f'\|_\infty/N$`,
            T`$\|f''\|_\infty/(2N)$`,
            T`$\|f''\|_\infty/N^3$`,
            T`$\|f''\|_\infty/(8N^2)$`],
          a: 3,
          why: T`On an interval of length $h$ the error of linear interpolation is at most $\tfrac{h^2}8\max|f''|$ (the problem under Prove), and $h=1/N$. The bound is attained by $f(x)=x^2$. So a shallow ReLU network with $N$ units reaches $O(N^{-2})$ on such targets, and no better in general.` },
        { t: T`The price of accuracy`,
          q: T`For the rate $N^{-s/d}$ with $s=1$ and $d=8$, by what factor must $N$ grow to halve the error?`,
          opts: [T`2`,
            T`16`,
            T`256`,
            T`65,536`],
          a: 2,
          why: T`Halving $N^{-1/8}$ needs $N$ multiplied by $2^8=256$. In general the factor is $2^{d/s}$: exponential in the dimension, and reduced by smoothness.` },
      ],
      problems: [
        { t: T`The rate $N^{-2}$`,
          q: T`Let $f$ be twice continuously differentiable on $[a,b]$ and let $p$ be the linear function with $p(a)=f(a)$ and $p(b)=f(b)$.

(i) Show that $|f(x)-p(x)|\le\dfrac{(b-a)^2}8\max_{[a,b]}|f''|$ for all $x\in[a,b]$.

(ii) Deduce the bound $\|f''\|_\infty/(8N^2)$ for interpolation on $N$ equal pieces of $[0,1]$, and the number of ReLU units needed for accuracy $\varepsilon$.`,
          sol: T`(i) Fix $x\in(a,b)$ and choose the constant $c$ so that $g(t)=f(t)-p(t)-c\,(t-a)(t-b)$ vanishes at $t=x$. Then $g$ vanishes at the three points $a<x<b$. By Rolle's theorem $g'$ vanishes at two points and $g''$ at some $\xi\in(a,b)$. Since $p''=0$ and the second derivative of $(t-a)(t-b)$ is 2, this says $f''(\xi)=2c$, so

$$\underbrace{f(x)-p(x)}_{\text{error at }x}=\underbrace{\tfrac12\,f''(\xi)}_{\text{curvature}}\,\underbrace{(x-a)(x-b)}_{\text{0 at both ends}}.$$

The product $|(x-a)(x-b)|$ is largest at the midpoint, where it equals $(b-a)^2/4$.

(ii) Apply (i) on each piece, of length $1/N$. By the proposition of Unit 3 the interpolant is a shallow ReLU network with $N$ units, so accuracy $\varepsilon$ needs about $\bigl(\|f''\|_\infty/8\varepsilon\bigr)^{1/2}$ units: of order $\varepsilon^{-1/2}$, against $\varepsilon^{-1}$ for a target that is only Lipschitz.

For $f(x)=x^2$ the bound is an equality. That is the starting point of the squaring construction in Unit 5.` },
      ],
    },
    depth: {
      mcq: [
        { t: T`The sawtooth`,
          q: T`On $[0,1]$ let $\Delta(x)=2\,\mathrm{ReLU}(x)-4\,\mathrm{ReLU}(x-\tfrac12)$, the tent map: it rises from 0 to 1 on the first half and falls back to 0 on the second. How many linear pieces does the $k$-fold composition $\Delta^{\circ k}$ have on $[0,1]$?`,
          opts: [T`$k+1$`,
            T`$2k$`,
            T`$k^2$`,
            T`$2^k$`],
          a: 3,
          why: T`$\Delta$ maps each half of the interval affinely onto the whole interval, so each further composition doubles the number of pieces. $\Delta^{\circ k}$ has $2^k$ pieces with slopes $\pm2^k$, and a ReLU network with $k$ hidden layers of width 2 computes it. A one-hidden-layer ReLU network with $N$ units has at most $N+1$ pieces (see the problem *A first depth separation*). Exponentially many oscillations from linearly many units is the mechanism behind depth separation (Telgarsky, 2016).` },
        { t: T`Pieces: depth against width`,
          q: T`A ReLU network $\mathbb R\to\mathbb R$ has $L$ hidden layers of width $m$. The number of linear pieces of the function it computes is at most of order`,
          opts: [T`$L\,m$`,
            T`$(2m)^L$`,
            T`$m^2L$`,
            T`$2^m\,L$`],
          a: 1,
          why: T`A sum of $m$ functions with $t$ pieces each has at most $mt$ pieces, and applying ReLU at most doubles that. So each layer multiplies the count by at most $2m$ (Telgarsky's counting lemma). The count can grow exponentially in the depth but only polynomially in the width.` },
        { t: T`The building block of Yarotsky's bound`,
          q: T`Deep ReLU networks approximate smooth functions with far fewer units than piecewise-linear interpolation suggests. The key step is that a ReLU network with $O(\log(1/\varepsilon))$ layers and units approximates, to accuracy $\varepsilon$ on the unit interval,`,
          opts: [T`$x\mapsto x^2$`,
            T`$x\mapsto e^x$`,
            T`$x\mapsto\sin(2\pi x)$`,
            T`the indicator function of a subinterval`],
          a: 0,
          why: T`With $\Delta$ the tent map, $x^2=x-\sum_{s\ge1}4^{-s}\Delta^{\circ s}(x)$ on the unit interval. Stopping after $m$ terms leaves error $4^{-(m+1)}$ and costs $O(m)$ layers (see the problem *Squaring with tents*). Squaring gives multiplication through $xy=\tfrac12\bigl((x+y)^2-x^2-y^2\bigr)$, multiplication gives polynomials, and local Taylor polynomials give smooth functions.` },
      ],
      problems: [
        { t: T`A first depth separation`,
          q: T`Show that a one-hidden-layer ReLU network that equals $\Delta^{\circ k}$ on $[0,1]$ needs at least $2^k-1$ units, while $2k$ units suffice with $k$ hidden layers.`,
          sol: T`A one-hidden-layer network $x\mapsto c+\sum_{i=1}^Na_i\,\mathrm{ReLU}(w_ix+b_i)$ is continuous and piecewise linear, and each unit contributes at most one kink (at $-b_i/w_i$ when $w_i\ne0$). So it has at most $N$ kinks and at most $N+1$ linear pieces.

$\Delta^{\circ k}$ has exactly $2^k$ pieces on $[0,1]$, with slopes alternating between $+2^k$ and $-2^k$, so all $2^k-1$ interior breakpoints are genuine kinks. Equality on $[0,1]$ forces $N\ge2^k-1$.

For the deep network: $\Delta$ is a single hidden layer with two units, and it maps $[0,1]$ into itself. Composing $k$ copies and merging each affine output map into the next layer's affine input map gives $k$ hidden layers of width 2.

Telgarsky (2016) proves the robust version: such a deep, narrow network cannot even be approximated in $L^1$ to within an absolute constant by networks that are much shallower unless they are exponentially large.` },
        { t: T`Squaring with tents`,
          q: T`Let $f_m(x)=x-\sum_{s=1}^m4^{-s}\Delta^{\circ s}(x)$. Show that $f_m$ is the piecewise linear interpolant of $x^2$ on the grid $\{j2^{-m}\}$, deduce $\sup_{[0,1]}|x^2-f_m|\le4^{-(m+1)}$, and explain how this gives approximate multiplication.`,
          sol: T`Let $I_m$ be the piecewise linear interpolant of $x^2$ on the grid of mesh $2^{-m}$; $I_0(x)=x=f_0(x)$. On a grid interval of length $h$ with midpoint $c$, the chord of $x^2$ exceeds $x^2$ at $c$ by $h^2/4$. Passing from mesh $h=2^{-(m-1)}$ to mesh $h/2$ therefore lowers the interpolant at each midpoint by $h^2/4=4^{-m}$ and leaves it unchanged at the old grid points. So $I_{m-1}-I_m$ is a sawtooth with $2^{m-1}$ teeth of height $4^{-m}$, which is exactly $4^{-m}\Delta^{\circ m}$. By induction $I_m=f_m$.

The interpolation error for a function with $|g''|\le2$ on mesh $h$ is at most $h^2/4$, so with $h=2^{-m}$ the error is at most $4^{-(m+1)}$.

$f_m$ is a ReLU network with $O(m)$ layers and units: compute $\Delta^{\circ s}$ layer by layer and carry the running sum along. Accuracy $\varepsilon$ needs $m$ of order $\log(1/\varepsilon)$. Since $xy=\tfrac12\bigl((x+y)^2-x^2-y^2\bigr)$, three squarings give a network of the same size that multiplies two bounded inputs to accuracy of order $\varepsilon$.` },
      ],
    },
    dimension: {
      mcq: [
        { t: T`Barron's theorem`,
          q: T`Let $f:\mathbb R^d\to\mathbb R$ have Fourier transform $\hat f$ with $C_f=\int\|\omega\|\,|\hat f(\omega)|\,d\omega<\infty$. Barron (1993) shows that one-hidden-layer sigmoidal networks with $n$ units approximate $f$ on the ball of radius $r$, in $L^2(\mu)$ for any probability measure $\mu$ on that ball, with squared error at most`,
          opts: [T`$(2rC_f)^2/n$, with no dimension in the exponent`,
            T`a constant times $n^{-2/d}$`,
            T`a constant times $n^{-1/d}$`,
            T`a constant times $e^{-n}$`],
          a: 0,
          why: T`Up to a constant, $f$ lies in the closed convex hull of single units $x\mapsto c\,\sigma(w\cdot x+b)$ with $|c|\le2rC_f$. Draw $n$ of them at random from the representing measure and average: the squared error is a variance divided by $n$ (Maurey's argument). Two caveats. First, $C_f$ can itself grow exponentially with $d$ for harmless-looking functions. Second, the rate needs inner weights that adapt to $f$: Barron also proves that with any fixed set of $n$ basis functions the worst-case error over the same class is at least of order $(C/d)\,n^{-1/d}$.` },
        { t: T`Maurey's lemma`,
          q: T`Let $f$ be a convex combination of elements of norm at most $B$ in a Hilbert space. Averaging $n$ of them, chosen suitably, approximates $f$ to within`,
          opts: [T`$B/\sqrt n$`,
            T`$B/n$`,
            T`$B\,n^{-1/d}$, where $d$ is the dimension of the space`,
            T`$B\,2^{-n}$`],
          a: 0,
          why: T`Draw the $n$ elements independently according to the weights of the convex combination. Their average has mean $f$, and its expected squared distance to $f$ is at most $B^2/n$, so some draw is at least that good. No dimension enters. This is the engine of Barron's theorem.` },
        { t: T`The curse in numbers`,
          q: T`With the count $\varepsilon^{-d/s}$, how many parameters does accuracy $\varepsilon=0.1$ require for Lipschitz targets ($s=1$) in dimension $d=20$?`,
          opts: [T`200`,
            T`$10^2$`,
            T`$20^{10}$`,
            T`$10^{20}$`],
          a: 3,
          why: T`$(1/0.1)^{20}=10^{20}$. At this accuracy each extra dimension multiplies the count by 10. With two derivatives ($s=2$) the count would be $10^{10}$: smoothness divides the exponent.` },
      ],
      problems: [
        { t: T`Counting cells: the curse in its simplest form`,
          q: T`Let $\mathcal F$ be the 1-Lipschitz functions on $[0,1]^d$ (Euclidean norm).

(i) Show that a piecewise-constant approximant on a uniform grid reaches uniform error $\varepsilon$ with about $(\sqrt d/(2\varepsilon))^d$ cells.

(ii) Show that no scheme can do fundamentally better, by exhibiting $2^M$ functions in $\mathcal F$ that are pairwise $2\varepsilon$ apart in the uniform norm, with $M$ of order $(2\varepsilon)^{-d}$.`,
          sol: T`(i) Use cubes of side $h$ and the value of $f$ at each center. Every point is within $h\sqrt d/2$ of its cube's center, so the error is at most $h\sqrt d/2$. Taking $h=2\varepsilon/\sqrt d$ gives $(1/h)^d=(\sqrt d/(2\varepsilon))^d$ cells.

(ii) Place centers $c$ on a grid of spacing $2\varepsilon$; there are $M=\lfloor1/(2\varepsilon)\rfloor^d$ of them. Let $\phi_c(x)=\max(0,\varepsilon-\|x-c\|)$, a 1-Lipschitz bump of height $\varepsilon$ supported in the ball of radius $\varepsilon$ about $c$. For signs $s\in\{\pm1\}^M$ put $f_s=\sum_cs_c\phi_c$. The supports have disjoint interiors, and each bump vanishes on the boundary of its support, so $f_s$ is 1-Lipschitz: for $x,y$ in different bumps, $|f_s(x)-f_s(y)|\le\mathrm{dist}(x,\partial)+\mathrm{dist}(y,\partial)\le\|x-y\|$. If $s\ne s'$ they differ at some center $c$, where $|f_s(c)-f_{s'}(c)|=2\varepsilon$.

Any scheme that pins down each member of $\mathcal F$ to uniform accuracy better than $\varepsilon$ must tell these $2^M$ functions apart, so it carries at least $M$ bits. The amount of information needed grows like $\varepsilon^{-d}$: that is the metric entropy of the Lipschitz class, and it is the curse of dimensionality.` },
      ],
    },
    gd: {
      mcq: [
        { t: T`Step size on a quadratic`,
          q: T`Gradient descent $x_{k+1}=x_k-\eta f'(x_k)$ on $f(x)=\tfrac L2x^2$ converges to 0 from every starting point exactly when`,
          opts: [T`$0<\eta<1/L$`,
            T`$0<\eta\le1/L$`,
            T`$0<\eta<2/L$`,
            T`$\eta>0$`],
          a: 2,
          why: T`$x_{k+1}=(1-\eta L)x_k$, which converges exactly when $|1-\eta L|<1$. For $1/L<\eta<2/L$ it converges while overshooting, with alternating sign. In several dimensions the same computation along each eigenvector of the Hessian gives $\eta<2/\lambda_{\max}$: the sharpest direction limits the step.` },
        { t: T`The descent lemma`,
          q: T`Let $f$ have an $L$-Lipschitz gradient, with no convexity assumed. One gradient step $x^+=x-\tfrac1L\nabla f(x)$ guarantees`,
          opts: [T`$f(x^+)\le f(x)-\tfrac1L\|\nabla f(x)\|^2$`,
            T`$f(x^+)\le f(x)-\tfrac1{2L}\|\nabla f(x)\|^2$`,
            T`$f(x^+)\le\tfrac12f(x)$`,
            T`nothing, unless $f$ is convex`],
          a: 1,
          why: T`$L$-smoothness gives $f(y)\le f(x)+\langle\nabla f(x),y-x\rangle+\tfrac L2\|y-x\|^2$. Put $y=x-\nabla f(x)/L$. Summing over steps, $\min_{j<k}\|\nabla f(x_j)\|^2\le2L\,(f(x_0)-\inf f)/k$: gradient descent finds approximate stationary points of any smooth function that is bounded below.` },
        { t: T`Polyak-Łojasiewicz`,
          q: T`Let $f$ be $L$-smooth with $\tfrac12\|\nabla f(x)\|^2\ge\mu\,(f(x)-f^\star)$ for all $x$. Which statement is true?`,
          opts: [T`$f$ must be convex`,
            T`$f$ has a unique minimizer`,
            T`Gradient descent converges, but only at rate $O(1/k)$`,
            T`Gradient descent with $\eta=1/L$ converges linearly, $f(x_k)-f^\star\le(1-\mu/L)^k(f(x_0)-f^\star)$, and $f$ need not be convex`],
          a: 3,
          why: T`Combine the descent lemma with the inequality (see the problem *Linear convergence without convexity*). The PL condition allows non-convex functions, for example $x^2+3\sin^2x$, and whole manifolds of minimizers, for example least squares with more unknowns than equations. It says only that every stationary point is a global minimizer, with a quantitative margin. That fits over-parameterized models far better than strong convexity does (Karimi, Nutini and Schmidt, 2016).` },
        { t: T`Counting steps`,
          q: T`Let $f$ be $\mu$-strongly convex and $L$-smooth with $\kappa=L/\mu=100$. About how many steps of gradient descent with $\eta=1/L$ does the guarantee $(1-1/\kappa)^k$ need to reduce $f-f^\star$ by a factor $10^6$?`,
          opts: [T`14`,
            T`140`,
            T`1,400`,
            T`1,000,000`],
          a: 2,
          why: T`$(1-1/\kappa)^k\le e^{-k/\kappa}$, so $k=\kappa\ln(10^6)\approx100\times13.8\approx1{,}400$ steps suffice. Each further factor of 10 costs another $\kappa\ln10\approx230$ steps: that is linear convergence. An accelerated method needs about $\sqrt\kappa\,\ln(10^6)\approx140$.` },
      ],
      problems: [
        { t: T`The $O(1/k)$ rate`,
          q: T`Let $f$ be convex and $L$-smooth with minimizer $x^\star$. Prove that gradient descent with $\eta=1/L$ satisfies $f(x_k)-f^\star\le\dfrac{L\|x_0-x^\star\|^2}{2k}$.`,
          sol: T`By the descent lemma and then convexity, $f(x_k)\le f^\star+\langle\nabla f(x_k),x_k-x^\star\rangle$, so

$$\begin{aligned}\underbrace{f(x_{k+1})-f^\star}_{\text{gap after the step}}&\le\underbrace{\langle\nabla f(x_k),x_k-x^\star\rangle}_{\text{convexity}}-\underbrace{\tfrac1{2L}\|\nabla f(x_k)\|^2}_{\text{descent lemma}}\\&=\tfrac L2\Bigl(\underbrace{\|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2}_{\text{telescopes when summed}}\Bigr).\end{aligned}$$

The last equality is the expansion of $\|x_k-x^\star-\tfrac1L\nabla f(x_k)\|^2$. Summing from $0$ to $k-1$ telescopes:

$$\underbrace{\sum_{j=1}^k\bigl(f(x_j)-f^\star\bigr)}_{\text{gaps after each step}}\le\underbrace{\tfrac L2\|x_0-x^\star\|^2}_{\text{only the first distance is left}}.$$

The values $f(x_j)$ decrease, so the last one is at most the average, which gives the claim.` },
        { t: T`Linear convergence without convexity`,
          q: T`(i) Let $f$ be $L$-smooth and satisfy the PL inequality $\tfrac12\|\nabla f(x)\|^2\ge\mu\,(f(x)-f^\star)$. Prove that gradient descent with $\eta=1/L$ satisfies $f(x_k)-f^\star\le(1-\mu/L)^k\,(f(x_0)-f^\star)$. (ii) Show that $f(w)=\tfrac12\|Aw-b\|^2$ satisfies the PL inequality with $\mu$ equal to the smallest non-zero eigenvalue of $A^\top A$, even when $A$ has a non-trivial kernel.`,
          sol: T`(i) $f(x_{k+1})-f^\star\le f(x_k)-f^\star-\tfrac1{2L}\|\nabla f(x_k)\|^2\le(1-\tfrac\mu L)(f(x_k)-f^\star)$.

(ii) Split $b=b_R+b_\perp$ with $b_R$ in the range of $A$ and $b_\perp$ orthogonal to it. Then $f^\star=\tfrac12\|b_\perp\|^2$ and $f(w)-f^\star=\tfrac12\|v\|^2$ with $v=Aw-b_R$ in the range of $A$. Since $A^\top b_\perp=0$, $\nabla f(w)=A^\top v$. On the range of $A$, $\|A^\top v\|^2\ge\sigma_+^2\|v\|^2$, where $\sigma_+$ is the smallest non-zero singular value of $A$. Hence $\tfrac12\|\nabla f(w)\|^2\ge\sigma_+^2\,(f(w)-f^\star)$.

So gradient descent on an under-determined least-squares problem converges linearly although the problem is not strongly convex and has a whole affine space of minimizers. The same mechanism, with $A$ replaced by the Jacobian of a wide network, drives the convergence proofs for over-parameterized networks.` },
      ],
    },
    momentum: {
      mcq: [
        { t: T`Rates for smooth convex functions`,
          q: T`For $L$-smooth convex $f$, which pair of worst-case guarantees on $f(x_k)-f^\star$ is correct?`,
          opts: [T`Gradient descent $O(1/k)$; Nesterov's method $O(1/k^2)$, which no first-order method can beat in general`,
            T`Gradient descent $O(1/\sqrt k)$; Nesterov's method $O(1/k)$`,
            T`Both $O(1/k)$; acceleration only improves the constant`,
            T`Gradient descent $O(1/k^2)$; Nesterov's method linear`],
          a: 0,
          why: T`Gradient descent with $\eta=1/L$: $f(x_k)-f^\star\le\frac{L\|x_0-x^\star\|^2}{2k}$ (proved in Unit 7). Nesterov's accelerated method: $f(x_k)-f^\star\le\frac{2L\|x_0-x^\star\|^2}{(k+1)^2}$. Nesterov's lower bound says that any method whose iterates stay in the span of past gradients has worst-case error at least $\frac{3L\|x_0-x^\star\|^2}{32(k+1)^2}$ while $k\le(d-1)/2$. The $1/\sqrt k$ rate belongs to non-smooth convex problems.` },
        { t: T`The condition number`,
          q: T`Let $f$ be $\mu$-strongly convex and $L$-smooth, $\kappa=L/\mu$. The number of iterations to reach accuracy $\varepsilon$ is of order`,
          opts: [T`$\kappa\log(1/\varepsilon)$ for both gradient descent and Nesterov's method`,
            T`$\kappa/\varepsilon$ for gradient descent and $\sqrt\kappa/\varepsilon$ for Nesterov's method`,
            T`$\sqrt\kappa\log(1/\varepsilon)$ for gradient descent and $\log(1/\varepsilon)$ for Nesterov's method`,
            T`$\kappa\log(1/\varepsilon)$ for gradient descent and $\sqrt\kappa\log(1/\varepsilon)$ for Nesterov's method`],
          a: 3,
          why: T`Gradient descent contracts the error by a factor $1-1/\kappa$ per step, Nesterov's method by about $1-1/\sqrt\kappa$, and the second matches the lower bound for first-order methods. For badly conditioned problems the square root is the whole point of acceleration.` },
        { t: T`Acceleration as a differential equation`,
          q: T`Su, Boyd and Candès show that as the step size tends to 0, Nesterov's method for convex $f$ follows the ODE`,
          opts: [T`$\dot X+\nabla f(X)=0$`,
            T`$\ddot X+\nabla f(X)=0$`,
            T`$\ddot X+\frac3t\dot X+\nabla f(X)=0$`,
            T`$\ddot X+3\dot X+\nabla f(X)=0$`],
          a: 2,
          why: T`The first option is gradient flow, the limit of plain gradient descent. Nesterov's method is second order in time with a friction coefficient $3/t$ that fades. Along its solutions $f(X(t))-f^\star\le2\|x_0-x^\star\|^2/t^2$, the continuous counterpart of the $1/k^2$ rate, proved with the energy $t^2(f(X)-f^\star)+2\|X+\tfrac t2\dot X-x^\star\|^2$. Constant friction, as in the last option, is the right model for the strongly convex case instead.` },
      ],
      problems: [
        { t: T`An energy for the accelerated flow`,
          q: T`Let $f$ be convex and differentiable with minimizer $x^\star$, and let $X$ solve $\ddot X+\tfrac3t\dot X+\nabla f(X)=0$ with $X(0)=x_0$ and $\dot X(0)=0$. Put

$$\underbrace{\mathcal E(t)}_{\text{energy}}=\underbrace{t^2\bigl(f(X)-f^\star\bigr)}_{\text{weighted gap}}+2\,\bigl\|\underbrace{X+\tfrac t2\dot X}_{\text{look-ahead point}}-x^\star\bigr\|^2.$$

Show that $\mathcal E$ is non-increasing and deduce $f(X(t))-f^\star\le2\,\|x_0-x^\star\|^2/t^2$.`,
          sol: T`Differentiate:

$$\dot{\mathcal E}=\underbrace{2t\bigl(f(X)-f^\star\bigr)+t^2\langle\nabla f(X),\dot X\rangle}_{\text{derivative of the first term}}+\underbrace{4\,\bigl\langle X+\tfrac t2\dot X-x^\star,\ \tfrac32\dot X+\tfrac t2\ddot X\bigr\rangle}_{\text{derivative of the second term}}.$$

By the equation, $\tfrac32\dot X+\tfrac t2\ddot X=\tfrac t2\bigl(\ddot X+\tfrac3t\dot X\bigr)=-\tfrac t2\nabla f(X)$. The last term is therefore $-2t\,\langle X-x^\star,\nabla f(X)\rangle-t^2\langle\dot X,\nabla f(X)\rangle$, and the terms in $t^2$ cancel:

$$\underbrace{\dot{\mathcal E}}_{\text{rate of change}}=2t\,\Bigl(\underbrace{f(X)-f^\star-\langle\nabla f(X),X-x^\star\rangle}_{\le0\text{ by convexity}}\Bigr)\le0,$$

because convexity gives $f^\star\ge f(X)+\langle\nabla f(X),x^\star-X\rangle$.

Hence $t^2\bigl(f(X(t))-f^\star\bigr)\le\mathcal E(t)\le\mathcal E(0)=2\,\|x_0-x^\star\|^2$.

Su, Boyd and Candès show that 3 is the smallest damping constant for which the rate $1/t^2$ holds for all convex $f$. A discrete analog of $\mathcal E$ is the potential used in the usual proof of Nesterov's theorem.` },
      ],
    },
    sgd: {
      mcq: [
        { t: T`SGD on a smooth non-convex objective`,
          q: T`Let $f$ be $L$-smooth and bounded below by $f^\star$. SGD uses unbiased gradient estimates with variance at most $\sigma^2$ and a constant step $\eta\le1/L$ for $T$ steps. The standard guarantee is`,
          opts: [T`convergence to a global minimizer at rate $O(1/T)$`,
            T`$\frac1T\sum_{t<T}\mathbb E\|\nabla f(x_t)\|^2\le\frac{2(f(x_0)-f^\star)}{\eta T}+L\eta\sigma^2$`,
            T`$\mathbb E\|\nabla f(x_T)\|^2\le(1-\eta L)^T\|\nabla f(x_0)\|^2$`,
            T`none: SGD can diverge for every constant step`],
          a: 1,
          why: T`Take expectations in the descent lemma: $\mathbb Ef(x_{t+1})\le\mathbb Ef(x_t)-\eta(1-\tfrac{L\eta}2)\mathbb E\|\nabla f(x_t)\|^2+\tfrac{L\eta^2}2\sigma^2$, then sum. The first term on the right of the answer decays; the second is a noise floor proportional to the step. Choosing $\eta\propto1/\sqrt T$ balances them and gives $O(1/\sqrt T)$. If the noise vanishes at the solution, as it does when the model interpolates the data, the floor disappears (see the problem *SGD when the model interpolates*).` },
        { t: T`Batch size and the floor`,
          q: T`SGD with a constant step $\eta$ on a strongly convex problem with additive gradient noise settles at an expected loss proportional to $\eta\sigma^2$. Keeping $\eta$ fixed and doubling the batch size`,
          opts: [T`divides the floor by four`,
            T`leaves the floor unchanged`,
            T`doubles the floor`,
            T`halves the floor`],
          a: 3,
          why: T`Averaging $b$ independent stochastic gradients divides the variance $\sigma^2$ by $b$, and the floor is linear in the variance. The transient rate $(1-\eta\mu)^t$ per step is unchanged, but each step now costs twice as many gradient evaluations. Halving $\eta$ instead also halves the floor, at the price of a transient twice as long.` },
        { t: T`Interpolation`,
          q: T`Suppose every per-example loss $f_i$ is convex and smooth and all of them are minimized at the same point $x^\star$, and that their average is strongly convex. Then SGD with a small enough constant step`,
          opts: [T`converges linearly to $x^\star$`,
            T`stalls at a noise floor proportional to the step`,
            T`diverges, because the step is not decayed`,
            T`behaves exactly like full gradient descent`],
          a: 0,
          why: T`All stochastic gradients vanish at $x^\star$, so the gradient noise is proportional to the distance from it and shrinks along the way: $\mathbb E\,\|x_t-x^\star\|^2\le(1-\eta\mu)^t\,\|x_0-x^\star\|^2$. It is still not gradient descent. The stable range of steps is smaller, and the constants are governed by the smoothness of the worst single example.` },
      ],
      problems: [
        { t: T`SGD when the model interpolates`,
          q: T`Let $f(w)=\frac1{2n}\sum_{i=1}^n(x_i^\top w-y_i)^2$ with $y_i=x_i^\top w^\star$ for all $i$, and let $\Sigma=\frac1n\sum_ix_ix_i^\top$ be positive definite with smallest eigenvalue $\lambda$. SGD samples one index uniformly per step and uses the constant step $\eta\le1/\max_i\|x_i\|^2$. Show that $\mathbb E\|w_t-w^\star\|^2\le(1-\eta\lambda)^t\|w_0-w^\star\|^2$.`,
          sol: T`With $e=w-w^\star$, one step on sample $i$ is $e^+=(I-\eta x_ix_i^\top)e$, so

$$\underbrace{\|e^+\|^2}_{\text{after the step}}=\underbrace{\|e\|^2}_{\text{before}}-\eta\,\underbrace{(2-\eta\|x_i\|^2)}_{\ge1}\,(x_i^\top e)^2\le\|e\|^2-\eta\,(x_i^\top e)^2.$$

Averaging over $i$, $\mathbb E\|e^+\|^2\le\|e\|^2-\eta\,e^\top\Sigma e\le(1-\eta\lambda)\|e\|^2$. Iterate.

There is no noise floor, although the step is constant: every stochastic gradient vanishes at $w^\star$, so the variance tends to zero with the error. This is the simplest model of why SGD with a constant step trains over-parameterized networks to zero loss. When $d>n$ the matrix $\Sigma$ is singular, but the same proof works on the span of the data with $\lambda$ the smallest non-zero eigenvalue, provided $w_0$ lies in that span (see the problem *Which interpolant does gradient descent find?* in Unit 14).` },
      ],
    },
    saddles: {
      mcq: [
        { t: T`Strict saddles`,
          q: T`A strict saddle is a critical point whose Hessian has a strictly negative eigenvalue. For $f\in C^2$ with $L$-Lipschitz gradient and step $\eta<1/L$, gradient descent started from a random point with a density`,
          opts: [T`always escapes every saddle within polynomially many steps`,
            T`converges to a strict saddle with probability zero`,
            T`converges to a global minimizer with probability one`,
            T`converges to a strict saddle with positive probability`],
          a: 1,
          why: T`This is the theorem of Lee, Simchowitz, Jordan and Recht (2016). For $\eta<1/L$ the map $x\mapsto x-\eta\nabla f(x)$ is a diffeomorphism, and the stable manifold theorem shows that the initial points attracted to strict saddles form a set of measure zero. The statement carries no rate: gradient descent can take exponentially long to get past a chain of saddles (Du et al., 2017). Adding small random perturbations fixes that, giving approximate second-order stationary points in a number of steps that depends only polylogarithmically on the dimension (Jin et al., 2017).` },
        { t: T`Classifying a stationary point`,
          q: T`At a stationary point of $f:\mathbb R^3\to\mathbb R$ the Hessian has eigenvalues $2$, $0.5$ and $-0.1$. The point is`,
          opts: [T`a local minimum`,
            T`a local maximum`,
            T`degenerate: the Hessian does not decide`,
            T`a strict saddle`],
          a: 3,
          why: T`One eigenvalue is negative, so the loss decreases along its eigenvector and the point is not a local minimum. Two are positive, so it is not a local maximum. A strict saddle is exactly a stationary point with $\lambda_{\min}<0$. Gradient descent with step $\eta$ is repelled along that direction by the factor $1+0.1\,\eta$ per step: slowly, because the negative curvature is small.` },
        { t: T`Why the step is below $1/L$`,
          q: T`The theorem that gradient descent almost never converges to strict saddles assumes $\eta<1/L$. The role of this assumption is to make`,
          opts: [T`the loss decrease at every step`,
            T`the map $x\mapsto x-\eta\nabla f(x)$ a diffeomorphism, so that preimages of null sets are null`,
            T`the iterates bounded`,
            T`every saddle strict`],
          a: 1,
          why: T`The local stable manifold of a strict saddle has measure zero. The global set of bad starting points is a countable union of its preimages under the gradient step, and those are null only if the step map is invertible with a smooth inverse. Its derivative $I-\eta\nabla^2f$ has eigenvalues in $(0,2)$ when $\eta<1/L$. The loss already decreases for every $\eta<2/L$, which is a weaker requirement.` },
        { t: T`The cost of second-order guarantees`,
          q: T`Perturbed gradient descent finds a point with small gradient and almost no negative curvature. Compared with the $O(1/\varepsilon^2)$ iterations gradient descent needs for a small gradient alone, its iteration count is`,
          opts: [T`the same up to factors polylogarithmic in the dimension and in $1/\varepsilon$`,
            T`larger by a factor of the dimension`,
            T`larger by a factor exponential in the dimension`,
            T`smaller, because noise accelerates convergence`],
          a: 0,
          why: T`This is the theorem of Jin, Ge, Netrapalli, Kakade and Jordan (2017). A small random perturbation near a stationary point lands, with high probability, far enough from the thin stable region that the negative curvature expels the iterate in logarithmically many steps. Without perturbations gradient descent can take exponentially long (Du and co-authors, 2017).` },
      ],
      problems: [
        { t: T`Why gradient descent leaves a strict saddle`,
          q: T`Let $f(x)=\tfrac12x^\top Hx$ with $H=\mathrm{diag}(\lambda_1,\dots,\lambda_d)$, no zero eigenvalues and $\lambda_d<0$. Describe the gradient descent iterates for $\eta<1/\max_i|\lambda_i|$, the set of starting points that converge to the saddle, and the time needed to escape.`,
          sol: T`$x_{k+1}=(I-\eta H)x_k$, so coordinate $i$ evolves as $(1-\eta\lambda_i)^kx_0^{(i)}$. Coordinates with $\lambda_i>0$ shrink geometrically; coordinates with $\lambda_i<0$ grow like $(1+\eta|\lambda_i|)^k$.

The iterates converge to $0$ exactly when $x_0^{(i)}=0$ for every $i$ with $\lambda_i<0$. That set is a proper linear subspace, the stable manifold of the saddle, and it has measure zero. This is the linear model of the general theorem of Lee, Simchowitz, Jordan and Recht.

If the starting point has size $\delta$ along the most negative direction, leaving a neighborhood of radius $r$ takes about $\log(r/\delta)\,/\,(\eta|\lambda_d|)$ steps. Escape is fast unless the start is extremely close to the stable manifold or the negative curvature is tiny. Those two cases are why the measure-zero statement gives no rate, and why perturbed gradient descent adds a little noise near stationary points.` },
        { t: T`The gradient step is a diffeomorphism`,
          q: T`Let $f$ be twice continuously differentiable and $L$-smooth, and let $g(x)=x-\eta\nabla f(x)$ with $0<\eta<1/L$.

(i) Show that $g$ is injective.

(ii) Show that its derivative is invertible at every point.

(iii) Explain where the proof that gradient descent avoids strict saddles uses each fact.`,
          sol: T`(i) If $g(x)=g(y)$ then $x-y=\eta\,\bigl(\nabla f(x)-\nabla f(y)\bigr)$, so $\|x-y\|\le\eta L\,\|x-y\|$. Since $\eta L<1$ this forces $x=y$.

(ii) $Dg(x)=I-\eta\nabla^2f(x)$. The eigenvalues of the Hessian lie in $[-L,L]$, so those of $Dg(x)$ lie in $[1-\eta L,\,1+\eta L]\subset(0,2)$, and none is zero.

(iii) By (ii) and the inverse function theorem $g$ is a local diffeomorphism, and with (i) it is a diffeomorphism onto its image, which is open. Hence the preimage of a null set $N$ is null: $g^{-1}(N)$ is the image of a subset of $N$ under the smooth map $g^{-1}$, and smooth maps send null sets to null sets.

The proof applies this to the local stable manifold $N$ of a strict saddle, then to $g^{-1}(N)$, and so on. The points that reach $N$ after $k$ steps form the null set $g^{-k}(N)$, and the union over $k$ is null.

At the saddle itself, (ii) shows that $Dg$ has the eigenvalue $1-\eta\lambda_{\min}>1$, which is what makes the stable manifold lower-dimensional.` },
      ],
    },
    vc: {
      mcq: [
        { t: T`A finite class`,
          q: T`Let $\mathcal H$ be finite with $|\mathcal H|=N$ and the loss take values in the unit interval. With probability at least $1-\delta$ over $n$ i.i.d. samples, $|R(h)-\hat R_n(h)|$ is, for all $h\in\mathcal H$ at once, at most`,
          opts: [T`$\dfrac{\log(2N/\delta)}{n}$`,
            T`$\sqrt{\dfrac{\log(2N/\delta)}{2n}}$`,
            T`$\sqrt{\dfrac{N}{n}}$`,
            T`$\sqrt{\dfrac{\log(1/\delta)}{2n}}$, whatever $N$ is`],
          a: 1,
          why: T`Hoeffding's inequality gives $\mathbb P(|R(h)-\hat R_n(h)|>t)\le2e^{-2nt^2}$ for each fixed $h$. A union bound over the $N$ hypotheses gives $2Ne^{-2nt^2}$; set it equal to $\delta$. The price of uniformity over the class is only logarithmic in its size, which is the first hint that the right notion of size is not the number of parameters.` },
        { t: T`Halfspaces`,
          q: T`The VC-dimension of the halfspaces $x\mapsto\mathrm{sign}(w\cdot x+b)$ in $\mathbb R^d$ is`,
          opts: [T`$d$`,
            T`$d+1$`,
            T`$2d$`,
            T`infinite`],
          a: 1,
          why: T`The $d+1$ points $0,e_1,\dots,e_d$ are shattered, and by Radon's theorem no set of $d+2$ points is (see the problem *The VC-dimension of halfspaces*). Without the bias $b$ the answer is $d$. For this class the VC-dimension equals the number of parameters, which is a coincidence one should not generalize: $x\mapsto\mathrm{sign}(\sin(\theta x))$ has one parameter and infinite VC-dimension.` },
        { t: T`VC-dimension of ReLU networks`,
          q: T`For ReLU networks with $W$ weights and $L$ layers, the VC-dimension is`,
          opts: [T`of order $W$, whatever the depth`,
            T`of order $W^2L^2$`,
            T`at most of order $WL\log W$, and at least of order $WL\log(W/L)$ for suitable architectures`,
            T`infinite as soon as there are two hidden layers`],
          a: 2,
          why: T`These are the nearly matching bounds of Bartlett, Harvey, Liaw and Mehrabian (2019). The resulting bound on the gap between test and training error is about $\sqrt{WL\log W/n}$, which says nothing once the number of weights exceeds the number of samples. That is the usual regime in deep learning, and it is why the course goes on to norm-based and PAC-Bayes bounds.` },
      ],
      problems: [
        { t: T`Uniform convergence controls ERM`,
          q: T`Let $f^\star$ minimize $R$ over $\mathcal F$ and let $\hat f$ minimize $\hat R_n$ over $\mathcal F$. Show that $R(\hat f)-R(f^\star)\le2\sup_{f\in\mathcal F}|R(f)-\hat R_n(f)|$.`,
          sol: T`$$\underbrace{R(\hat f)-R(f^\star)}_{\text{excess risk}}=\underbrace{R(\hat f)-\hat R_n(\hat f)}_{\le\,\sup}+\underbrace{\hat R_n(\hat f)-\hat R_n(f^\star)}_{\le\,0}+\underbrace{\hat R_n(f^\star)-R(f^\star)}_{\le\,\sup}.$$

The middle term is non-positive because $\hat f$ minimizes the empirical risk. This three-line argument is why every classical generalization bound is a bound on a supremum of deviations over the class, and it is also exactly the step that the random-label experiment calls into question: the supremum is over all of $\mathcal F$, including members that training never produces.` },
        { t: T`The VC-dimension of halfspaces`,
          q: T`Prove that halfspaces $x\mapsto\mathrm{sign}(w\cdot x+b)$ in $\mathbb R^d$ (with $\mathrm{sign}(t)=-1$ for $t\le0$) have VC-dimension $d+1$.`,
          sol: T`*Lower bound.* Take the points $0,e_1,\dots,e_d$ with arbitrary labels $y_0,y_1,\dots,y_d\in\{\pm1\}$. Put $b=y_0/2$ and $w_i=y_i-y_0/2$. Then $w\cdot0+b=y_0/2$ has the sign of $y_0$, and $w\cdot e_i+b=y_i$. All $2^{d+1}$ labellings are realized.

*Upper bound.* By Radon's theorem any $d+2$ points in $\mathbb R^d$ split into two sets $A$ and $B$ whose convex hulls intersect. If the points were shattered, some halfspace would label $A$ positive and $B$ negative. Then $\mathrm{conv}(A)$ lies in the open halfspace $\{w\cdot x+b>0\}$ and $\mathrm{conv}(B)$ in its complement, both of which are convex, so the hulls would be disjoint. Contradiction.` },
      ],
    },
    rademacher: {
      mcq: [
        { t: T`Rademacher complexity of a linear class`,
          q: T`Let $\mathcal F=\{x\mapsto\langle w,x\rangle:\|w\|_2\le B\}$ and let the sample satisfy $\|x_i\|_2\le C$. The empirical Rademacher complexity $\mathbb E_\sigma\sup_{f\in\mathcal F}\frac1n\sum_i\sigma_if(x_i)$ is at most`,
          opts: [T`$BC/\sqrt n$`,
            T`$BC\,d/n$`,
            T`$\sqrt{d/n}$`,
            T`$BC/n$`],
          a: 0,
          why: T`The supremum is attained in closed form: $\frac Bn\,\mathbb E\bigl\|\sum_i\sigma_ix_i\bigr\|\le\frac Bn\sqrt{\sum_i\|x_i\|^2}\le BC/\sqrt n$, using Jensen's inequality and the independence of the signs. The dimension does not appear: the norms of the weights and of the data control the complexity, not the parameter count. Norm-based bounds for networks push this idea through the layers (see the problem *A norm-based bound for a two-layer network*).` },
        { t: T`Where the terms come from`,
          q: T`For a class $\mathcal F$ of functions with values in the unit interval, with probability at least $1-\delta$, every $f\in\mathcal F$ satisfies

$$\mathbb Ef\le\frac1n\sum_if(z_i)+2\,\mathfrak R_n(\mathcal F)+\sqrt{\frac{\log(1/\delta)}{2n}}.$$

The factor 2 and the last term come from, in that order,`,
          opts: [T`the contraction lemma and Chebyshev's inequality`,
            T`Hoeffding's inequality and a union bound`,
            T`Jensen's inequality and Markov's inequality`,
            T`symmetrization with a ghost sample, and McDiarmid's bounded-differences inequality`],
          a: 3,
          why: T`Changing one sample point moves $\sup_f(\mathbb Ef-\frac1n\sum_if(z_i))$ by at most $1/n$, so McDiarmid's inequality concentrates it around its mean with deviation $\sqrt{\log(1/\delta)/(2n)}$. The mean is bounded by introducing an independent ghost sample and random signs, which produces $2\,\mathfrak R_n(\mathcal F)$ (Bartlett and Mendelson, 2002).` },
        { t: T`Contraction`,
          q: T`Let $\phi:\mathbb R\to\mathbb R$ be $\rho$-Lipschitz. Talagrand's contraction lemma says that the empirical Rademacher complexity of $\phi\circ\mathcal F=\{\phi\circ f:f\in\mathcal F\}$ is at most`,
          opts: [T`$\hat{\mathfrak R}_S(\mathcal F)/\rho$`,
            T`$\rho\,\hat{\mathfrak R}_S(\mathcal F)$`,
            T`$\hat{\mathfrak R}_S(\mathcal F)+\rho$`,
            T`$\rho^2\,\hat{\mathfrak R}_S(\mathcal F)$`],
          a: 1,
          why: T`Composing with a Lipschitz function cannot increase the ability to correlate with random signs by more than the Lipschitz constant. Two uses: it removes a 1-Lipschitz activation when peeling a layer off a network, and it turns a bound for real-valued predictors into a bound for a $1/\gamma$-Lipschitz margin loss, which is where the factor $1/\gamma$ in margin bounds comes from.` },
      ],
      problems: [
        { t: T`A norm-based bound for a two-layer network`,
          q: T`Let $\sigma$ be 1-Lipschitz with $\sigma(0)=0$, and let $\mathcal G$ be the networks $x\mapsto\sum_ja_j\,\sigma(w_j\cdot x)$ with $\|a\|_1\le A$ and $\|w_j\|_2\le B$ for all $j$, of any width. For data with $\|x_i\|_2\le C$ show that the empirical Rademacher complexity of $\mathcal G$ is at most $2ABC/\sqrt n$.`,
          sol: T`Write $\hat{\mathfrak R}(\cdot)$ for empirical Rademacher complexity and $\mathcal F_B$ for the linear class $\{x\mapsto\langle w,x\rangle:\|w\|_2\le B\}$.

First take the supremum over $a$. For fixed inner weights, $\sum_ja_j\bigl(\frac1n\sum_i\sigma_i\sigma(w_j\cdot x_i)\bigr)\le A\max_j\bigl|\frac1n\sum_i\sigma_i\sigma(w_j\cdot x_i)\bigr|$, so

$$\underbrace{\hat{\mathfrak R}(\mathcal G)}_{\substack{\text{complexity of}\\\text{the networks}}}\le A\;\underbrace{\mathbb E_\sigma\sup_{\|w\|\le B}\Bigl|\frac1n\sum_i\sigma_i\,\sigma(w\cdot x_i)\Bigr|}_{\text{one neuron fitting random signs}}.$$

Next remove the absolute value. Since $w=0$ gives the zero function, both $\sup_w\frac1n\sum_i\sigma_i\sigma(w\cdot x_i)$ and the same expression with $-\sigma_i$ are non-negative, and $\sup|\cdot|$ is at most their sum. The two have the same expectation because the signs are symmetric, which costs a factor 2.

Finally the contraction lemma (Ledoux and Talagrand) says that composing with a 1-Lipschitz function does not increase Rademacher complexity: $\hat{\mathfrak R}(\sigma\circ\mathcal F_B)\le\hat{\mathfrak R}(\mathcal F_B)\le BC/\sqrt n$.

Altogether $\hat{\mathfrak R}(\mathcal G)\le2ABC/\sqrt n$. Neither the width nor the input dimension appears; only norms do. This is the prototype of the norm-based bounds of Bartlett and Mendelson (2002), Neyshabur, Tomioka and Srebro (2015), and their deep versions.` },
      ],
    },
    pacbayes: {
      mcq: [
        { t: T`PAC-Bayes`,
          q: T`A standard PAC-Bayes bound reads: for a prior $P$ and any $\delta$, with probability at least $1-\delta$ over the sample, for every distribution $Q$ on hypotheses,

$$\mathbb E_{h\sim Q}R(h)\le\mathbb E_{h\sim Q}\hat R_n(h)+\sqrt{\frac{\mathrm{KL}(Q\,\|\,P)+\log(2\sqrt n/\delta)}{2n}}.$$

Which statement about $P$ and $Q$ is right?`,
          opts: [T`$Q$ may depend on the training sample in any way; $P$ must be fixed without looking at it`,
            T`Both $P$ and $Q$ may depend on the training sample`,
            T`Neither may depend on the training sample`,
            T`The bound needs a finite hypothesis class`],
          a: 0,
          why: T`The bound holds for all $Q$ simultaneously, so the learner may choose $Q$ after seeing the data, for instance a Gaussian centered at the trained weights. The prior enters through a change of measure and must be independent of the sample (it may depend on the data distribution, or on a separate held-out split). The bound is about the randomized predictor that draws $h\sim Q$, and it is only as good as $\mathrm{KL}(Q\|P)$ is small. Dziugaite and Roy (2017) optimized $Q$ directly and obtained the first non-vacuous bounds for networks with far more weights than samples.` },
        { t: T`KL between Gaussians`,
          q: T`For $P=N(0,\sigma^2I)$ and $Q=N(w,\sigma^2I)$ on $\mathbb R^p$, the divergence $\mathrm{KL}(Q\,\|\,P)$ equals`,
          opts: [T`$\|w\|/\sigma$`,
            T`$\|w\|^2/(2\sigma^2)$`,
            T`$p\ln\sigma$`,
            T`$0$, because the covariances agree`],
          a: 1,
          why: T`$\ln\frac{dQ}{dP}(h)=\frac{\|h\|^2-\|h-w\|^2}{2\sigma^2}=\frac{2\langle h,w\rangle-\|w\|^2}{2\sigma^2}$, and under $Q$ the mean of $h$ is $w$, which gives $\|w\|^2/2\sigma^2$. The dimension $p$ does not appear: the complexity term of the bound is a distance from the prior measured in units of the noise, not a parameter count.` },
        { t: T`The trade-off in the noise level`,
          q: T`In a PAC-Bayes bound with $P=N(w_0,\sigma^2I)$ and $Q=N(w,\sigma^2I)$, increasing $\sigma$`,
          opts: [T`lowers both the divergence and the training error of the noisy network`,
            T`raises both`,
            T`changes neither, because the bound holds for all $Q$`,
            T`lowers the divergence and raises the training error of the noisy network`],
          a: 3,
          why: T`The divergence is $\|w-w_0\|^2/2\sigma^2$, which falls as $\sigma$ grows. But the bound is about the network with weights $w+\xi$, and more noise does more damage to its training error unless the loss is flat around $w$. The best $\sigma$ balances the two. Since the prior may not depend on the sample, $\sigma$ is chosen from a grid fixed in advance, at the price of a union bound.` },
      ],
      problems: [
        { t: T`Two special cases of PAC-Bayes`,
          q: T`Use the bound $\mathbb E_{h\sim Q}R(h)\le\mathbb E_{h\sim Q}\hat R_n(h)+\sqrt{\bigl(\mathrm{KL}(Q\,\|\,P)+\log(2\sqrt n/\delta)\bigr)/(2n)}$, which holds for all $Q$ at once with probability at least $1-\delta$.

(i) Let $\mathcal H$ be countable and $P$ a prior on it. Take $Q$ to be the point mass at $h$ and read off the "Occam" bound.

(ii) Let the hypotheses be weight vectors, $P=\mathcal N(0,\sigma^2I)$ and $Q=\mathcal N(w,\sigma^2I)$. Compute the KL term and interpret the bound.`,
          sol: T`(i) $\mathrm{KL}(\delta_h\|P)=\log(1/P(h))$, so with probability at least $1-\delta$, for all $h$ at once,

$$\underbrace{R(h)}_{\text{risk}}\le\hat R_n(h)+\sqrt{\frac{\overbrace{\log(1/P(h))}^{\text{description length}}+\log(2\sqrt n/\delta)}{2n}}.$$

Hypotheses to which the prior gave more mass get a tighter bound: $\log(1/P(h))$ is a description length. With a uniform prior on a finite class this is the finite-class bound of Unit 11 up to the logarithmic term.

(ii) For Gaussians with equal covariance, $\mathrm{KL}(Q\|P)=\|w\|^2/(2\sigma^2)$. The bound then controls the risk of the *noisy* network with weights $w+\xi$, $\xi\sim\mathcal N(0,\sigma^2I)$, by its training error plus $\sqrt{(\|w\|^2/(2\sigma^2)+\log(2\sqrt n/\delta))/(2n)}$. A large $\sigma$ shrinks the KL term but hurts the training error of the noisy network, unless the loss is flat around $w$. So the bound is good when the trained weights are close to the center of the prior, measured in units of the noise the loss can tolerate. Centering the prior at the random initialization instead of at $0$, and optimizing the noise level in each direction, is how non-vacuous bounds for real networks were first obtained.` },
      ],
    },
    rethinking: {
      mcq: [
        { t: T`Random labels`,
          q: T`Zhang, Bengio, Hardt, Recht and Vinyals trained standard image classifiers after replacing the training labels by uniformly random ones. What did they find, and what follows?`,
          opts: [T`The networks could not fit the random labels, so their capacity is small`,
            T`Weight decay and dropout prevented the fit, so explicit regularization explains generalization`,
            T`The networks fitted the random labels and also had low test error on them`,
            T`The same networks, with the same training procedure, still reached essentially zero training error; so bounds that depend only on the hypothesis class cannot explain why they generalize on real labels`],
          a: 3,
          why: T`A class rich enough to fit random labels on the training inputs has Rademacher complexity close to its maximum on those inputs, so any bound that is uniform over the class is vacuous, whatever the true labels are. The same class generalizes well on real labels, so the explanation must involve the data and the training algorithm. The paper also shows that explicit regularization is neither necessary nor sufficient, and that a two-layer ReLU network with $2n+d$ weights can fit any labeling of $n$ points in $d$ dimensions.` },
        { t: T`Past the interpolation threshold`,
          q: T`In the "double descent" picture of Belkin, Hsu, Ma and Mandal, what happens to the test error as the model grows beyond the size at which the training error first reaches zero?`,
          opts: [T`It increases without bound`,
            T`It stays at its peak`,
            T`It can fall again, sometimes below the best value reached by smaller models`,
            T`It is undefined, because the model overfits`],
          a: 2,
          why: T`The classical U-shaped curve is the first descent and the rise toward the interpolation threshold, where the fit is forced and unstable. Beyond it there are many interpolating solutions and the training method picks a particular one, typically of small norm, which can generalize well. "Benign overfitting" (Bartlett, Long, Lugosi and Tsigler) makes this precise for linear regression. Which interpolant the algorithm selects is the question of implicit regularization (see the problem *Which interpolant does gradient descent find?*).` },
        { t: T`Memorizing with few weights`,
          q: T`Zhang et al. prove that a two-layer ReLU network can represent any function on a sample of $n$ points in $d$ dimensions using`,
          opts: [T`$2n+d$ weights`,
            T`$n\,d$ weights`,
            T`$2^n$ weights`,
            T`$d+1$ weights, the VC-dimension of a half-space`],
          a: 0,
          why: T`Project the points onto a generic direction ($d$ weights), place $n$ thresholds between the sorted projections ($n$ biases), and solve a triangular linear system for the $n$ output weights. So memorizing needs only about two parameters per data point, far fewer than modern networks have. Capacity is not what separates networks that generalize from networks that do not.` },
      ],
      problems: [
        { t: T`Which interpolant does gradient descent find?`,
          q: T`Let $X\in\mathbb R^{n\times d}$ have linearly independent rows with $n<d$, so that $Xw=y$ has infinitely many solutions. Run gradient descent or SGD on $\frac12\|Xw-y\|^2$ from $w_0=0$ and suppose it converges to an interpolating solution. Show that the limit is $w^\dagger=X^\top(XX^\top)^{-1}y$, the solution of minimum Euclidean norm.`,
          sol: T`Every full or stochastic gradient is a linear combination of the rows $x_i$ of $X$, so all iterates, and their limit $w$, stay in the row space: $w=X^\top\alpha$ for some $\alpha$. Interpolation gives $XX^\top\alpha=y$, and $XX^\top$ is invertible, so $\alpha=(XX^\top)^{-1}y$ and $w=w^\dagger$.

Minimum norm: any other solution is $w^\dagger+v$ with $Xv=0$, so $v$ is orthogonal to the row space and $\|w^\dagger+v\|^2=\|w^\dagger\|^2+\|v\|^2$.

Nothing in the loss prefers $w^\dagger$ over the other interpolants; the algorithm and its starting point do. This is the simplest example of implicit regularization, the one Zhang et al. use at the end of their paper, and it is what makes the second descent possible. Note that the minimum-norm interpolant is also the object for which the norm-based bounds of Unit 12 are most favorable.` },
      ],
    },
  };
})();
