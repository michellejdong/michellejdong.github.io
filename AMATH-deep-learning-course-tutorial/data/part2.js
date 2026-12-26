/* Part II, Approximation: units 3 to 6. Same markup as part1.js. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;

  /* ------------------------------------------------------------------ 3 */
  App.units.push({
    id: 'density', n: 3, part: 'approx', minutes: 60,
    title: 'Universal approximation',
    blurb: 'One hidden layer can approximate any continuous function, exactly when the activation is not a polynomial.',
    goals: [
      'State the universal approximation theorem precisely: the function space, the norm, and the condition on the activation.',
      'Prove density for ReLU on an interval by piecewise linear interpolation, and count the units.',
      'Sketch the general proof: reduction to ridge functions, then to one dimension, then the derivative trick.',
      'Explain why polynomial activations fail and what the theorem leaves open.'],
    sections: [
      { id: 'question', title: 'The question', body: T`
For a fixed activation $\sigma$ let

$$\underbrace{\mathcal N(\sigma)}_{\substack{\text{all shallow}\\\text{networks}}}=\mathrm{span}\,\bigl\{\underbrace{x\mapsto\sigma(w\cdot x+b)}_{\text{one hidden unit}}\;:\;w\in\mathbb R^d,\ b\in\mathbb R\bigr\}$$

be the set of all shallow networks with scalar output, of any width. The first question of approximation theory is whether size alone is enough:

*Given a continuous function $f$ on a compact set $K\subset\mathbb R^d$ and a tolerance $\varepsilon>0$, is there some $g\in\mathcal N(\sigma)$ with $\sup_{x\in K}|f(x)-g(x)|<\varepsilon$?*

If the answer is yes for every $f$ and every $\varepsilon$, then $\mathcal N(\sigma)$ is **dense** in $C(K)$, the space of continuous functions on $K$ with the uniform norm $\|f\|_\infty=\sup_K|f|$. In the language of Unit 1: the approximation error can be driven to zero by growing the network.

:::fig steps
A sigmoid $\sigma(k(x-m))$ is a soft step at $m$. Scaled by the rise of the target between grid points and added up, $N$ of them make a staircase. More units and steeper units bring the error to 0, as density promises.
:::
` },
      { id: 'theorem', title: 'The theorem', body: T`
:::thm Theorem | universal approximation
Let $\sigma:\mathbb R\to\mathbb R$ be continuous. Then $\mathcal N(\sigma)$ is dense in $C(K)$ for every compact $K\subset\mathbb R^d$ and every $d$ if and only if $\sigma$ is not a polynomial.
:::

:::fig acts
Least-squares fits by $N$ units with random inner weights, for four activations. Only the polynomial activations stall: their networks span a fixed finite-dimensional space.
:::

Cybenko (1989) and Hornik, Stinchcombe and White (1989) proved density for sigmoidal activations, and Hornik (1991) for bounded non-constant ones. The statement above, due to Leshno, Lin, Pinkus and Schocken (1993), is the sharp one, and it covers ReLU.

Two proofs are worth knowing.

**Cybenko's** is by contradiction. If the closure of $\mathcal N(\sigma)$ were not all of $C(K)$, the Hahn-Banach theorem would give a non-zero bounded linear functional vanishing on it. By the Riesz representation theorem that functional is integration against a non-zero signed measure $\mu$, so $\int\sigma(w\cdot x+b)\,d\mu(x)=0$ for all $w$ and $b$. For sigmoidal $\sigma$ one then shows that this forces $\mu=0$. The proof is short and gives no construction.

**The proof behind the sharp theorem** is constructive in spirit. It is sketched in the next two sections.

:::table activations
` },
      { id: 'one-d', title: 'One dimension, by hand', body: T`
For ReLU on an interval the theorem is elementary.

:::thm Proposition | ReLU networks on an interval
Let $f\in C([0,1])$ and let $g_N$ be its piecewise linear interpolant on the grid $\{j/N\}$. Then $g_N$ is a shallow ReLU network with $N$ units, and

$$\underbrace{\|f-g_N\|_\infty}_{\text{worst error}}\le\underbrace{\omega_f(1/N)}_{\text{oscillation within one cell}}\longrightarrow0,\qquad\underbrace{\omega_f(h)}_{\substack{\text{modulus of}\\\text{continuity}}}=\underbrace{\sup_{|x-y|\le h}|f(x)-f(y)|}_{\substack{\text{largest change}\\\text{over a distance }h\text{}}}.$$
:::

:::proof Proof
On each grid interval $g_N$ lies between the values of $f$ at the two endpoints, so $|f(x)-g_N(x)|\le\omega_f(1/N)$. The modulus of continuity $\omega_f(h)$ tends to 0 with $h$ because a continuous function on a compact interval is uniformly continuous.

Let $s_j$ be the slope of $g_N$ on the $j$-th interval and put $s_{-1}=0$. Then

$$\underbrace{g_N(x)}_{\text{the interpolant}}=\underbrace{f(0)}_{\text{start value}}+\sum_{j=0}^{N-1}\underbrace{(s_j-s_{j-1})}_{\text{change of slope}}\,\underbrace{\mathrm{ReLU}(x-j/N)}_{\text{kink at }j/N}\qquad\text{on }[0,1],$$

because the right side has the right value at 0 and slope $s_k$ on the $k$-th interval.
:::

:::fig interp
Choose a target and a number of units. The error is at most the largest oscillation of the target within one piece, $\omega_f(1/N)$.
:::

This is the picture to keep: each unit contributes one kink, and with enough kinks you can follow any continuous curve. The figure under Play lets you count how many units a target needs. A nearly discontinuous target needs many.
` },
      { id: 'many-d', title: 'From one dimension to many', body: T`
The general proof has two steps.

**Step 1: ridge functions are enough.** A **ridge function** is $x\mapsto g(w\cdot x)$ with $g$ a function of one variable; it varies in a single direction. The span of all ridge functions with continuous $g$ is dense in $C(K)$. One way to see it: the functions $e^{w\cdot x}$ are ridge functions, and their span is an algebra (a product of exponentials is an exponential) that contains the constants and separates points, so the Stone-Weierstrass theorem applies.

:::fig ridge
A ridge function $g(w\cdot x)$ changes in one direction only. Average the same profile over $K$ directions: with a bump profile the bands overlap only near the center.
:::

**Step 2: one dimension.** It remains to approximate each univariate $g(t)$, uniformly on bounded intervals, by combinations of $\sigma(\lambda t+\theta)$. Suppose first that $\sigma$ is smooth. Difference quotients of network functions are network functions, so derivatives with respect to the weight $\lambda$ lie in the closure of $\mathcal N(\sigma)$:

$$\underbrace{\frac{d^k}{d\lambda^k}\,\sigma(\lambda t+\theta)\Big|_{\lambda=0}}_{\text{a limit of shallow networks}}=\underbrace{t^k}_{\text{monomial}}\,\underbrace{\sigma^{(k)}(\theta)}_{\text{nonzero for some }\theta}.$$

Since $\sigma$ is not a polynomial, for each $k$ there is a $\theta_k$ with $\sigma^{(k)}(\theta_k)\ne0$. So every monomial $t^k$ lies in the closure, hence every polynomial, hence every continuous $g$ by the Weierstrass approximation theorem.

:::fig dquot
A difference quotient in the inner weight is itself a network. As $\lambda\to0$ it converges to $t^k\sigma^{(k)}(\theta)$, uniformly on bounded intervals: the identity behind Step 2.
:::

If $\sigma$ is only continuous, smooth it first: a convolution $\sigma*\varphi$ with a smooth bump $\varphi$ lies in the closure of $\mathcal N(\sigma)$, is smooth, and for a suitable $\varphi$ is still not a polynomial.

:::note Why polynomials are excluded
If $\sigma$ is a polynomial of degree $m$, every element of $\mathcal N(\sigma)$ is a polynomial of degree at most $m$ in $x$. Those form a finite-dimensional subspace of $C(K)$, which is closed and not everything. More units never help. The figure shows it: with a quadratic activation the error does not move as $N$ grows.
:::
` },
      { id: 'limits', title: 'What the theorem does not say', body: T`
- **No size.** Density says that some $N$ works, not how large it is. For a nearly discontinuous target, or in high dimension, the required $N$ can be astronomical. Units 4 and 6 quantify this.
- **No algorithm.** Good weights exist; nothing says gradient descent finds them. That is Part III.
- **No statistics.** The weights that approximate $f$ well depend on all of $f$. From $n$ noisy samples we see only a little of it. That is Part IV.
- **Width, not depth.** The theorem is about one wide hidden layer. Deep, narrow networks are universal too: ReLU networks of width $d+1$ and unbounded depth are dense in $C([0,1]^d)$, and width $d$ is not enough (Hanin and Sellke, 2017). What depth buys beyond universality is the subject of Unit 5.

:::clip u3-size
Watch two targets approximated by more and more units.
:::
` },
    ],
    demos: ['density'],
    takeaways: [
      'One hidden layer is dense in $C(K)$ exactly when the activation is not a polynomial.',
      'In one dimension with ReLU, $N$ units interpolate on $N$ pieces with error at most $\\omega_f(1/N)$.',
      'General proof: ridge functions by Stone-Weierstrass, then monomials from derivatives in the weight.',
      'Density is qualitative: no rate, no algorithm, no statistics.'],
    read: [['pinkus', 'The section Density. The outline wording follows this survey.'], ['leshno', 'The sharp theorem. Through a library.'], ['cybenko', 'The Hahn-Banach proof. Through a library.'], ['hornik', 'Bounded non-constant activations. Through a library.'], ['pz', 'The chapter on universal approximation.'], ['telgarsky', 'The approximation part.'], ['hegde', 'Chapter 2: universal approximators.'], ['loureiro', 'The chapter on universal approximation.']],
    watch: [['vtelgarsky', 'A tutorial on what networks can represent.'], ['vbootcamp', 'The other boot-camp tutorials.']],
  });

  /* ------------------------------------------------------------------ 4 */
  App.units.push({
    id: 'rates', n: 4, part: 'approx', minutes: 55,
    title: 'Rates of approximation',
    blurb: 'How fast the error falls with the number of units, and why it cannot fall faster.',
    goals: [
      'Define the best approximation error of a function and the worst-case error over a class.',
      'Prove the rates $1/N$ and $1/N^2$ for piecewise linear interpolation.',
      'State the upper bound $N^{-s/d}$ and the matching lower bound for continuous parameter selection.',
      'Read a rate off a plot with logarithmic axes and turn a rate into a parameter count.'],
    sections: [
      { id: 'degree', title: 'From density to degree', body: T`
Density is a statement about $N\to\infty$. The quantitative question fixes a budget. For a target $f$, a norm, and the set $\mathcal N_N$ of networks with $N$ units, put

$$\underbrace{E_N(f)}_{\substack{\text{error of}\\\text{the best}}}=\underbrace{\inf_{g\in\mathcal N_N}}_{\text{best network with }N\text{ units}}\underbrace{\|f-g\|}_{\text{its error}}.$$

A single function can be easy by accident (it might *be* a small network), so rates are stated for classes of targets. For a set $\mathcal K$,

$$\underbrace{E_N(\mathcal K)}_{\text{rate for the class}}=\underbrace{\sup_{f\in\mathcal K}}_{\text{hardest target}}\underbrace{E_N(f)}_{\text{best error for }f}$$

is the worst case over the class. The standard classes are balls of smoothness spaces: the unit ball of $W^{s,\infty}([0,1]^d)$ consists of the functions whose partial derivatives up to order $s$ are bounded by 1.

An **upper bound** $E_N(\mathcal K)\le CN^{-r}$ is a construction. A **lower bound** $E_N(\mathcal K)\ge cN^{-r}$ says that no choice of weights does better. When the two match, $r$ is the **degree of approximation**.

:::fig lipworst
Rates are worst cases. Among $L$-Lipschitz targets ($L=1$ at the start), the interpolant on $N$ pieces does worst on the zigzag that vanishes on its grid: its error is exactly $L/(2N)$.
:::
` },
      { id: 'upper', title: 'Upper bounds', body: T`
Start in one dimension with ReLU, where the interpolant of Unit 3 does the work.

:::thm Proposition | piecewise linear interpolation
Let $g_N$ be the piecewise linear interpolant of $f$ on $N$ equal pieces of $[0,1]$. If $f$ is $L$-Lipschitz then $\|f-g_N\|_\infty\le\dfrac L{2N}$. If $f''$ exists and is bounded then $\|f-g_N\|_\infty\le\dfrac{\|f''\|_\infty}{8N^2}$.
:::

So $N$ ReLU units give error $O(N^{-1})$ for Lipschitz targets and $O(N^{-2})$ for targets with two derivatives. The second bound is proved under Prove. More smoothness than that does not help a shallow ReLU network in one dimension: a piecewise linear function with $N$ pieces cannot approximate $x^2$ better than order $N^{-2}$.

:::fig bound2
Interpolating $\sin(ax)$ on $N$ pieces. The Lipschitz bound has slope $-1$ and the second-derivative bound slope $-2$; the actual error follows the better one once $N$ is past the oscillations.
:::

In dimension $d$ with smoothness $s$ the benchmark rate is $N^{-s/d}$.

:::thm Theorem | Mhaskar 1996
Let $\sigma$ be infinitely differentiable on some interval and not a polynomial there (the logistic sigmoid, for example). There is a constant $C$ such that shallow networks with $N$ units approximate every $f$ in the unit ball of $W^{s,\infty}([0,1]^d)$ to uniform error at most $C\,N^{-s/d}$.
:::

:::proof Proof idea
By the derivative trick of Unit 3, networks with a smooth activation reproduce polynomials: a polynomial of degree $k$ in $d$ variables is approximated arbitrarily well by a network with a number of units of order $k^d$, the number of its coefficients. Polynomials of degree $k$ approximate $s$-smooth functions to accuracy of order $k^{-s}$ (Jackson's theorem). Setting $N\approx k^d$ gives $N^{-s/d}$.
:::

:::clip u4-interp
Watch the error fall as the number of pieces doubles, for a smooth target and a kinked one.
:::
` },
      { id: 'lower', title: 'Lower bounds', body: T`
Could cleverer weights beat $N^{-s/d}$? Under one natural restriction, no.

:::thm Theorem | DeVore, Howard and Micchelli 1989
Take any scheme that encodes each $f$ in the unit ball of $W^{s,\infty}([0,1]^d)$ by $N$ real parameters depending continuously on $f$, and decodes the parameters by any map. Its worst-case uniform error is at least $c\,N^{-s/d}$.
:::

So with weights that depend continuously on the target, $N^{-s/d}$ cannot be improved, by networks or by anything else with $N$ parameters. Turned around, accuracy $\varepsilon$ needs

$$\underbrace{N}_{\text{parameters}}\gtrsim\underbrace{\varepsilon^{-d/s}}_{\text{exponent grows with }d}.$$

:::fig lowerbumps
The idea behind lower bounds, in one dimension. Bumps of height $M^{-s}$ with arbitrary signs $\xi_j$ all belong to the smoothness class, and a network with too few units cannot follow them.
:::

Two refinements complete the picture.

- **Shallow networks, any weights.** A shallow network is a sum of $N$ ridge functions, and sums of ridge functions cannot approximate the unit ball of the Sobolev space of smoothness $s$ in $L^2$ faster than $N^{-s/(d-1)}$ (Maiorov, 1999; see Pinkus's survey). So dropping continuity gains little for one hidden layer.
- **Deep networks, discontinuous weights.** Deep ReLU networks whose weights depend discontinuously on the target can reach about $W^{-2s/d}$ in the number $W$ of weights (Yarotsky, 2018; Yarotsky and Zhevnerchuk, 2020). The VC-dimension bounds of Unit 11 show that nothing better is possible. The exponent is doubled, not removed.
` },
      { id: 'reading', title: 'Reading a rate', body: T`
If the error behaves like $CN^{-r}$ then

$$\underbrace{\log(\text{error})}_{\text{vertical axis}}=\underbrace{\log C}_{\text{intercept}}-\underbrace{r}_{\text{rate, the slope}}\,\underbrace{\log N}_{\text{horizontal axis}},$$

a straight line of slope $-r$ on logarithmic axes. This is how rates are read off experiments, and it is the first mission under Play. Two consequences are worth feeling in numbers.

:::fig slopes
On logarithmic axes a rate is a slope. Set the rate, the constant and a target error to see the size it costs.
:::

- Doubling $N$ divides the error by $2^r$. With $r=2$ that is a factor 4. With $r=1/2$ you need four times the units to halve the error.
- One more decimal digit of accuracy multiplies the size by $10^{1/r}$. With $r=s/d$, $s=2$ and $d=10$ that is a factor $10^5$ per digit.
` },
      { id: 'currency', title: 'Smoothness helps, dimension hurts', body: T`
The exponent $s/d$ says both things at once. Each extra derivative of the target buys a faster rate. Each extra input dimension slows it, and for fixed $s$ the cost $\varepsilon^{-d/s}$ is exponential in $d$. This is the curse of dimensionality, taken up in Unit 6. Before that, Unit 5 asks what changes when the units are arranged in depth instead of in one wide layer.

:::fig sd
The cost $\varepsilon^{-d/s}$ on a logarithmic scale: a straight line in $d$ whose slope is $\log_{10}(1/\varepsilon)/s$.
:::

:::note A caution about constants
Rates hide constants, which can depend badly on $d$ and $s$, and they describe the limit $N\to\infty$. A method with a worse rate can win at the sizes you can afford.
:::

:::table approx-ladder
` },
    ],
    demos: ['rates'],
    takeaways: [
      'Rates are worst case over a smoothness class: $E_N(\\mathcal K)$ of order $N^{-s/d}$.',
      'ReLU in one dimension: Lipschitz targets give $1/N$, two derivatives give $1/N^2$.',
      'DeVore, Howard and Micchelli: $N$ continuously chosen parameters cannot beat $N^{-s/d}$.',
      'Accuracy $\\varepsilon$ costs about $\\varepsilon^{-d/s}$ parameters.'],
    read: [['pinkus', 'The section Degree of approximation.'], ['dhp', 'The modern survey of rates for ReLU networks.'], ['pz', 'The chapters on ReLU networks.'], ['yarotsky', 'Upper and lower bounds for deep ReLU networks.']],
    watch: [['vdevore', 'Rates and approximation classes.'], ['vtelgarsky', 'The second half covers quantitative results.']],
  });

  /* ------------------------------------------------------------------ 5 */
  App.units.push({
    id: 'depth', n: 5, part: 'approx', minutes: 60,
    title: 'Benefits of depth',
    blurb: 'Composition makes oscillation cheap, and oscillation makes squaring, multiplication and smooth functions cheap.',
    goals: [
      'Bound the number of linear pieces of a one-dimensional ReLU network in terms of depth and width.',
      'Construct the sawtooth and prove the first depth separation.',
      'Derive the squaring network and its error, and explain how it leads to rates for smooth functions.',
      'State what the theorem of Eldan and Shamir shows and why composition is the mechanism.'],
    sections: [
      { id: 'pieces', title: 'Counting pieces', body: T`
In one dimension a ReLU network is a piecewise linear function, and the number of pieces measures how complicated it can be.

:::thm Lemma | counting pieces
A ReLU network $\mathbb R\to\mathbb R$ with $L$ hidden layers of width at most $m$ computes a function with at most $(m+1)^L\le(2m)^L$ linear pieces.
:::

:::proof Proof
Let $p_\ell$ be the number of intervals on which all outputs of hidden layer $\ell$ are simultaneously affine in $x$; $p_0=1$. Inside one such interval every pre-activation of layer $\ell+1$ is affine in $x$, so each of the $m$ units of that layer creates at most one new breakpoint there, where its pre-activation crosses zero. Hence $p_{\ell+1}\le(m+1)\,p_\ell$, and $p_L\le(m+1)^L$. The affine output layer creates no new breakpoints.
:::

So the number of pieces can grow exponentially with depth but only polynomially with width. For one hidden layer the bound is $m+1$, as in Unit 2.

:::fig pieces
A network with random weights and one input. Count its pieces against the bound $(m+1)^L$ of the lemma.
:::

:::clip u5-pieces
Watch the same budget of units spent on width and on depth.
:::
` },
      { id: 'sawtooth', title: 'The sawtooth', body: T`
The bound is attained, up to constants, by a very simple function. On $[0,1]$ let

$$\underbrace{\Delta(x)}_{\text{tent map}}=\underbrace{2\,\mathrm{ReLU}(x)}_{\text{up with slope }2}\underbrace{-\,4\,\mathrm{ReLU}\bigl(x-\tfrac12\bigr)}_{\text{turns down at }\frac12}$$

be the **tent map**: up from 0 to 1 on the first half, back down to 0 on the second. Because $\Delta$ maps each half of $[0,1]$ linearly onto all of $[0,1]$, composing it with itself doubles the number of teeth. The $k$-fold composition $\Delta^{\circ k}$ has $2^{k-1}$ teeth and $2^k$ linear pieces, with slopes $\pm2^k$.

:::fig sawtooth
Each composition doubles the number of pieces while adding only two units.
:::

:::thm Theorem | depth separation in one dimension
$\Delta^{\circ k}$ is computed by a ReLU network with $k$ hidden layers of width 2, that is, by $2k$ units. A network with one hidden layer that equals $\Delta^{\circ k}$ on $[0,1]$ needs at least $2^k-1$ units. More generally, a network with $L$ hidden layers of width $m$ can equal it only if $(m+1)^L\ge2^k$.
:::

:::proof Proof
Composition adds hidden layers (Unit 2), which gives the construction. For the lower bounds count pieces: $\Delta^{\circ k}$ has $2^k$ genuine pieces, and the lemma limits a network with $L$ layers of width $m$ to $(m+1)^L$.
:::

Telgarsky (2016) proves the robust version. A function with few pieces must miss most of the teeth, and each missed tooth costs a fixed amount of $L^1$ error, so networks much shallower than $k$ layers stay at a distance bounded below by an absolute constant from $\Delta^{\circ k}$ unless they are exponentially wide.
` },
      { id: 'squaring', title: 'From sawtooths to squaring', body: T`
Oscillation looks like a party trick. Yarotsky (2017) turned it into a tool for approximating *smooth* functions.

:::thm Proposition | squaring
For $x\in[0,1]$ and every $m\ge0$,

$$\Bigl|\,\underbrace{x^2}_{\text{target}}-\overbrace{\Bigl(x-\sum_{s=1}^m\underbrace{4^{-s}\,\Delta^{\circ s}(x)}_{\text{corrections}}\Bigr)}^{\text{network with }m\text{ levels}}\Bigr|\le\underbrace{4^{-(m+1)}}_{\frac14\text{ per level}}.$$

The function in brackets is a ReLU network with $m$ hidden layers and $O(m)$ units.
:::

:::proof Proof idea
Let $I_m$ be the piecewise linear interpolant of $x^2$ on the grid of mesh $2^{-m}$. Refining the grid from mesh $h$ to mesh $h/2$ lowers the interpolant at each new midpoint by $h^2/4$, so $I_{m-1}-I_m$ is a sawtooth of height $4^{-m}$ with $2^{m-1}$ teeth, which is $4^{-m}\Delta^{\circ m}$. The interpolation error on mesh $2^{-m}$ is $4^{-(m+1)}$.
:::

:::fig squaring
Each sawtooth subtracted divides the error by four. The right panel shows the error on its own scale.
:::

So accuracy $\varepsilon$ for $x^2$ costs $O(\log(1/\varepsilon))$ units in depth, against about $\varepsilon^{-1/2}$ units in one hidden layer. Exponential savings, for the most ordinary smooth function there is. From there the construction climbs a ladder:

1. **Multiplication** from squaring, through $xy=\tfrac12\bigl((x+y)^2-x^2-y^2\bigr)$.
2. **Polynomials** from multiplications, composed and combined linearly.
3. **Smooth functions** from local Taylor polynomials, glued together with a piecewise linear partition of unity.

:::fig mult
The error of $2f_m(\tfrac{x+y}2)-\tfrac12f_m(x)-\tfrac12f_m(y)$ as an approximation of $xy$ over the unit square.
:::

:::thm Theorem | Yarotsky 2017
For every $f$ in the unit ball of $W^{s,\infty}([0,1]^d)$ and every $\varepsilon\in(0,1)$ there is a ReLU network with depth $O(\log(1/\varepsilon))$ and $O\bigl(\varepsilon^{-d/s}\log(1/\varepsilon)\bigr)$ weights that approximates $f$ to uniform error $\varepsilon$.
:::

Compare with a shallow ReLU network, which saturates at $N^{-2}$ in one dimension however smooth the target is. Depth lets ReLU networks exploit any amount of smoothness, at the price of a logarithm.
` },
      { id: 'high-d', title: 'Higher dimension', body: T`
:::thm Theorem | Eldan and Shamir 2016
There is a bounded radial function on $\mathbb R^d$ that a network with two hidden layers and width polynomial in $d$ approximates well, while every network with one hidden layer needs width exponential in $d$ to approximate it to within a fixed constant, in $L^2$ of a suitable probability measure.
:::

The mechanism differs from the sawtooth. A radial function $x\mapsto g(\|x\|)$ is a composition: first compute $\|x\|^2=\sum_ix_i^2$, a sum of one-dimensional functions that one layer handles easily, then apply a function of one variable, which takes one more layer. A single hidden layer has to build the same function out of ridge functions, and in high dimension that is expensive.

:::fig radial
A radial function and a ridge function in the plane.
:::

The general principle, developed by Poggio and co-authors: when the target is a *composition* of functions of few variables each, a deep network that mirrors the composition needs a number of units governed by the small dimension of the constituents, not by the full input dimension.
` },
      { id: 'caveats', title: 'What these results do and do not say', body: T`
- They are about **representation**. The weights exist. Whether gradient descent finds sawtooth-like solutions is a separate question, and highly oscillating constructions are fragile.
- A depth separation exhibits *some* function that depth makes cheap. For a generic smooth function the gain from depth is modest: a logarithm, or with more elaborate constructions a factor 2 in the exponent (Unit 4).
- More pieces is not better by itself. In Part IV the same piece counting gives *lower bounds on the VC-dimension*: the capacity to oscillate is also the capacity to overfit.

:::table depth-width
` },
    ],
    demos: ['depth'],
    takeaways: [
      'A one-dimensional ReLU network with $L$ hidden layers of width $m$ has at most $(m+1)^L$ pieces.',
      'The sawtooth $\\Delta^{\\circ k}$ costs $2k$ units in depth and at least $2^k-1$ units in one layer.',
      '$x^2$ to accuracy $\\varepsilon$ with $O(\\log(1/\\varepsilon))$ units; then products, polynomials and smooth functions.',
      'Yarotsky: $\\varepsilon^{-d/s}\\log(1/\\varepsilon)$ weights at depth $\\log(1/\\varepsilon)$.'],
    read: [['telgarsky16', 'The sawtooth argument, in a short paper.'], ['yarotsky', 'Squaring, multiplication and the rates that follow.'], ['eldan', 'The separation between one and two hidden layers.'], ['poggio', 'Compositional functions.'], ['pz', 'The chapter on deep ReLU networks.'], ['telgarsky', 'The sections on the benefits of depth.'], ['hegde', 'Chapter 3: the role of depth.'], ['dhp', 'Depth in the modern survey.']],
    watch: [['vtelgarsky', 'By the author of the sawtooth result.'], ['vdevore', 'Deep ReLU networks as nonlinear approximation.']],
  });

  /* ------------------------------------------------------------------ 6 */
  App.units.push({
    id: 'dimension', n: 6, part: 'approx', minutes: 55,
    title: 'The curse of dimensionality',
    blurb: 'Why smoothness alone is hopeless in high dimension, and what Barron\'s theorem assumes instead.',
    goals: [
      'Compute the parameter count $\\varepsilon^{-d/s}$ and explain it by a packing argument.',
      'State Barron\'s theorem with its hypothesis, its norm and its constant.',
      'Prove Maurey\'s lemma.',
      'Explain why Barron\'s rate needs inner weights that adapt to the target, and name other assumptions that avoid the curse.'],
    sections: [
      { id: 'numbers', title: 'The curse, in numbers', body: T`
Unit 4 ended with the cost $\varepsilon^{-d/s}$. Put numbers in, with $s=1$ (Lipschitz targets) and $\varepsilon=0.1$:

- $d=2$: about $10^2$ parameters.
- $d=10$: about $10^{10}$.
- $d=100$: about $10^{100}$, more than the roughly $10^{80}$ atoms in the observable universe.

An image has thousands to millions of input coordinates. If all we knew about the target were that it is Lipschitz, learning it would be hopeless for *every* method. This is the **curse of dimensionality**.

:::fig curse
$\varepsilon^{-d/s}$ parameters as a power of ten. The dashed line is about the number of atoms in the observable universe.
:::
` },
      { id: 'packing', title: 'Where the exponent comes from', body: T`
The lower bound is a counting argument, worth seeing once in the simplest case.

:::thm Proposition | counting bumps
Let $\mathcal F$ be the 1-Lipschitz functions on $[0,1]^d$ and $0<\varepsilon\le\tfrac12$. There are $2^M$ functions in $\mathcal F$, with $M=\lfloor1/(2\varepsilon)\rfloor^d$, any two of which differ by $2\varepsilon$ at some point.
:::

:::proof Proof
Place centers $c$ on a grid of spacing $2\varepsilon$ and at each one a bump $\phi_c(x)=\max(0,\varepsilon-\|x-c\|)$. It is 1-Lipschitz, has height $\varepsilon$ and vanishes outside the ball of radius $\varepsilon$ about $c$. For each choice of signs $s\in\{\pm1\}^M$ the function $\sum_cs_c\,\phi_c$ is 1-Lipschitz, because the bumps have disjoint supports and vanish on their boundaries. Two different sign patterns differ by $2\varepsilon$ at some center.
:::

:::fig bumps
The packing behind the lower bound, drawn in two dimensions: cones of radius $\varepsilon$ on a grid of spacing $2\varepsilon$, colored by sign.
:::

A scheme that approximates every member of $\mathcal F$ to accuracy better than $\varepsilon$ must tell these $2^M$ functions apart, so it carries at least $M\approx(2\varepsilon)^{-d}$ bits. No cleverness in the approximating family changes this: the class itself is too big. A matching upper bound is a piecewise constant function on a grid with $(\sqrt d/2\varepsilon)^d$ cells, which is the count plotted under Play.

For smoothness $s$ the same construction with smooth bumps of width $h$ and height $h^s$ gives $\varepsilon^{-d/s}$.
` },
      { id: 'barron', title: 'Barron\'s theorem', body: T`
The way out is to assume more about the target than smoothness. The classical result:

:::thm Theorem | Barron 1993
Let $f:\mathbb R^d\to\mathbb R$ have a Fourier representation $f(x)=\int e^{i\omega\cdot x}\hat f(\omega)\,d\omega$ with

$$\underbrace{C_f}_{\substack{\text{Barron}\\\text{constant}}}=\int_{\mathbb R^d}\underbrace{\|\omega\|}_{\text{frequency}}\,\underbrace{|\hat f(\omega)|}_{\text{Fourier amplitude}}\,d\omega<\infty.$$

Let $\sigma$ be sigmoidal, $r>0$, and $\mu$ any probability measure on the ball $B_r=\{\|x\|\le r\}$. Then for every $n$ there is a shallow network $f_n$ with $n$ units and

$$\underbrace{\int_{B_r}\bigl(f(x)-f_n(x)\bigr)^2\,d\mu(x)}_{\text{mean squared error on the ball}}\le\underbrace{\frac{(2rC_f)^2}n}_{\text{rate }1/n\text{, whatever }d}.$$
:::

The rate $n^{-1/2}$ in $L^2$ norm has **no dimension in the exponent**. Accuracy $\varepsilon$ costs $n=(2rC_f/\varepsilon)^2$ units in any dimension.

:::fig barron
For a Gaussian the Barron constant is the mean length of a standard normal vector, which is close to $\sqrt d$.
:::
` },
      { id: 'maurey', title: 'Why: Maurey\'s sampling argument', body: T`
:::thm Lemma | Maurey
Let $G$ be a subset of a Hilbert space with $\|g\|\le B$ for all $g\in G$, and let $f$ lie in the closure of the convex hull of $G$. Then for every $n$ and every $c>B^2$ there are $g_1,\dots,g_n\in G$ with

$$\overbrace{\Bigl\|f-\underbrace{\frac1n\sum_{i=1}^ng_i}_{\text{average of }n\text{ elements}}\Bigr\|^2}^{\text{squared error}}\le\underbrace{\frac cn}_{\text{rate }1/n}.$$
:::

:::proof Proof
Suppose first that $f=\sum_j\lambda_jh_j$ is a finite convex combination of elements $h_j$ of $G$. Draw $g_1,\dots,g_n$ independently, each equal to $h_j$ with probability $\lambda_j$. Then $\mathbb E\,g_i=f$, and by independence

$$\underbrace{\mathbb E\,\Bigl\|f-\frac1n\sum_ig_i\Bigr\|^2}_{\text{expected squared error}}=\underbrace{\frac1n\,\mathbb E\,\|g_1-f\|^2}_{\text{variance of one draw, over }n}=\frac1n\bigl(\mathbb E\,\|g_1\|^2-\|f\|^2\bigr)\le\underbrace{\frac{B^2}n}_{\text{as }\|g\|\le B}.$$

Some outcome is at most the average. A general $f$ in the closure is within any prescribed distance of such a combination, which accounts for the slack between $B^2$ and $c$.
:::

This is the probabilistic method. A random $n$-term average has the right mean and a variance of order $1/n$, in any dimension, exactly like a Monte Carlo integral.

:::fig maurey
Maurey's argument as an experiment. The target is the average of 400 atoms; average $k$ of them drawn at random and measure the error.
:::

Barron's contribution is to show that the Fourier condition places $f$, minus a constant, in the closed convex hull of the functions $\gamma\,\sigma(w\cdot x+b)$ with $|\gamma|\le2rC_f$. Write $f(x)-f(0)$ as an integral over frequencies of the terms $e^{i\omega\cdot x}-1$. Each is a function of the single variable $\omega\cdot x$ with bounded variation on the ball, hence a mixture of step functions, hence a limit of sigmoids.

:::clip u6-maurey
Watch random vertices average out to a point inside their hull.
:::
` },
      { id: 'price', title: 'What the theorem buys, and what it costs', body: T`
- **The class is small.** In high dimension $C_f<\infty$ is a strong condition; roughly, it asks for square-integrable derivatives up to order about $d/2+2$. So there is no contradiction with Unit 4: with $s\approx d/2$ the classical rate $N^{-s/d}$ is also about $N^{-1/2}$. What is new is that the condition is a single integral and the constant is explicit.
- **The constant can hide the dimension.** $C_f$ grows only like $\sqrt d$ for a Gaussian, and can grow exponentially in $d$ for other harmless-looking functions.
- **Adaptivity is essential.** The inner weights $(w_i,b_i)$ depend on $f$. Barron also proves that if the $n$ basis functions are fixed in advance (polynomials, splines, any fixed dictionary), the worst-case error over the same class is at least of order $(C/d)\,n^{-1/d}$. This is the cleanest known sense in which networks that *learn their features* beat methods with fixed features.
- **Other escapes.** Compositional structure (Unit 5), data that lie on a low-dimensional set, and invariances built into the architecture are further assumptions under which the curse is avoided.

:::fig adaptive
Barron's comparison, schematic: the $n^{-1/2}$ rate of learned features against the lower bound for any fixed dictionary. The constants $C_1$ and $C_2$ start at 1; changing them moves the crossing, not the exponents.
:::

:::table approx-results
` },
    ],
    demos: ['dimension'],
    takeaways: [
      'For classes defined by smoothness alone, the cost $\\varepsilon^{-d/s}$ applies to every method: the class is too big.',
      'Barron: if $C_f=\\int\\|\\omega\\||\\hat f(\\omega)|d\\omega$ is finite, $n$ units give squared $L^2$ error $(2rC_f)^2/n$.',
      'Maurey: sample $n$ terms from a convex combination; the variance falls like $1/n$ in any dimension.',
      'Fixed bases cannot match this. Adaptive inner weights are what networks add.'],
    read: [['barron', 'The original paper. Through a library.'], ['loureiro', 'The chapters on the curse of dimensionality and on approximation, ending with Barron\'s theorem.'], ['poggio', 'When depth avoids the curse.'], ['pz', 'The chapter on high-dimensional approximation.'], ['dhp', 'Approximation classes in the modern survey.']],
    watch: [['vstats385', 'Guest lectures on why deep learning might avoid the curse.'], ['vtelgarsky', 'For Barron-type arguments.']],
  });
})();
