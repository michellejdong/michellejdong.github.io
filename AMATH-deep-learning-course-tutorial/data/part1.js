/* Part I, Foundations: units 1 and 2. Text is plain markup: $math$, **bold**, *italic*, [links](url), and blocks
   opened by ":::thm Kind | name", ":::proof Label" or ":::note Label" and closed by ":::". */
(() => {
  'use strict';
  const App = window.App, T = String.raw;

  App.parts = [
    { id: 'found', n: 'I', title: 'Foundations', outline: 'Introduction to learning with neural networks', blurb: 'The learning problem, what a network is, and the three errors that organize everything after.' },
    { id: 'approx', n: 'II', title: 'Approximation', outline: 'Density, approximation degree, lower and upper bounds, benefits of depth, the curse of dimensionality', blurb: 'How well can a network of a given size represent the function we want?' },
    { id: 'opt', n: 'III', title: 'Optimization', outline: 'Gradient descent, accelerated gradient descent, stochastic gradient descent, convergence analysis, avoidance of saddle points', blurb: 'Does training find good weights, and how fast?' },
    { id: 'gen', n: 'IV', title: 'Generalization', outline: 'Generalization bounds, VC-dimension, Rademacher complexity, PAC-Bayes bounds, rethinking the generalization of deep neural networks', blurb: 'Why does a network that fits the training data predict well on new data?' },
  ];

  /* ------------------------------------------------------------------ 1 */
  App.units.push({
    id: 'learning', n: 1, part: 'found', minutes: 50,
    title: 'The learning problem',
    blurb: 'Risk, empirical risk, and the three errors that organize the course.',
    goals: [
      'Set up supervised learning: distribution, loss, risk, empirical risk, empirical risk minimization.',
      'Show that the conditional mean minimizes the squared risk.',
      'Split the excess risk into approximation, generalization and optimization errors, and say which part of the course treats each.',
      'State Hoeffding\'s inequality and use it to size a test set.'],
    sections: [
      { id: 'risk', title: 'Data, loss and risk', body: T`
Supervised learning starts from pairs $(x,y)$: an input $x\in\mathcal X$ (an image, a sentence, a point of $\mathbb R^d$) and an output $y\in\mathcal Y$ (a label, a number). The one modeling assumption of the whole course is that the pairs are random. There is a probability distribution $\mathcal D$ on $\mathcal X\times\mathcal Y$, unknown to us, and every pair we will ever see, in training or afterward, is an independent draw from it.

A **predictor** is a function $f$ on $\mathcal X$. A **loss** $\ell(\hat y,y)\ge0$ says how bad the prediction $\hat y$ is when the truth is $y$. Two losses to keep in mind: the squared loss $\ell(\hat y,y)=(\hat y-y)^2$ for regression, and the 0-1 loss $\ell(\hat y,y)=\mathbf 1[\hat y\ne y]$ for classification.

:::table losses

:::thm Definition | risk
The **risk** of a predictor $f$ is its expected loss on a fresh pair,

$$\underbrace{R(f)}_{\text{risk of }f}=\underbrace{\mathbb E_{(X,Y)\sim\mathcal D}}_{\text{average over new data}}\,\underbrace{\ell(f(X),Y)}_{\text{loss on one example}}.$$

The **Bayes risk** $R^\star=\inf_fR(f)$ is the infimum over all measurable predictors.
:::

For the 0-1 loss the risk is the probability of a mistake. For the squared loss the best predictor can be written down.

:::thm Proposition | the regression function
For the squared loss, $R(f)=\mathbb E\,\bigl(f(X)-f^\star(X)\bigr)^2+R^\star$, where $f^\star(x)=\mathbb E[Y\mid X=x]$. So $f^\star$ attains the Bayes risk, and the excess risk of $f$ is its squared $L^2$ distance to $f^\star$.
:::

:::proof Proof idea
Expand $(f-Y)^2=(f-f^\star)^2+2(f-f^\star)(f^\star-Y)+(f^\star-Y)^2$ and condition on $X$: the cross term has conditional mean zero. The full argument is a problem under Prove.
:::

:::fig risk
Move the line. Its risk is the Bayes risk $\sigma^2$ plus its squared $L^2$ distance to $f^\star$, so the risk is smallest when the line is closest to $f^\star$. *Best line* finds that line, and it still misses $f^\star$.
:::

The risk is the quantity we care about and cannot compute, because $\mathcal D$ is unknown.
` },
      { id: 'erm', title: 'Empirical risk minimization', body: T`
What we have instead is a **sample** $S=((x_1,y_1),\dots,(x_n,y_n))$ of $n$ independent draws from $\mathcal D$.

:::thm Definition | empirical risk
The **empirical risk** of $f$ on $S$ is its average loss on the sample,

$$\underbrace{\hat R_n(f)}_{\substack{\text{training}\\\text{error of }f\text{}}}=\underbrace{\frac1n\sum_{i=1}^n}_{\text{average over the sample}}\underbrace{\ell(f(x_i),y_i)}_{\text{loss on example }i}.$$

**Empirical risk minimization** (ERM) over a class $\mathcal F$ of predictors returns some $\hat f_{\mathrm{ERM}}\in\arg\min_{f\in\mathcal F}\hat R_n(f)$.
:::

For one predictor $f$ fixed before seeing the data, $\hat R_n(f)$ is an average of independent copies of $\ell(f(X),Y)$. It is unbiased, $\mathbb E\,\hat R_n(f)=R(f)$, and it concentrates around $R(f)$ at rate $1/\sqrt n$.

The trouble is that the predictor we care about is chosen *after* seeing the data, and chosen precisely to make the empirical risk small. So its training error is biased downward:

$$\underbrace{\mathbb E\,\hat R_n(\hat f_{\mathrm{ERM}})}_{\text{expected training error}}\le\underbrace{\inf_{f\in\mathcal F}R(f)}_{\text{best in the class}}\le\underbrace{\mathbb E\,R(\hat f_{\mathrm{ERM}})}_{\text{expected test error}}.$$

The distance between the two ends is the generalization gap, and it grows with the richness of $\mathcal F$. In the figure under Play, a polynomial of degree 14 fitted to 15 points has training error essentially zero and a test error larger than 1.

:::fig erm
Threshold classifiers $x\mapsto\mathbf 1[x\ge t]$ on data whose labels are flipped with probability $\eta$ (0.2 at the start) around the true threshold $t^\star$. The step curve is the empirical risk on one sample and ERM takes its lowest point. Averaged over many samples its training error sits below $\eta$ and its risk above, as in the inequality. Small samples make the gap wide.
:::

:::note In this course
$\mathcal F$ is the set of functions computed by a neural network of a fixed architecture as its weights vary, and training is a variant of gradient descent on $\hat R_n$. Gradient descent need not find an exact minimizer, which is the third source of error below.
:::
` },
      { id: 'three', title: 'The three errors', body: T`
Let $\hat f\in\mathcal F$ be what training actually returns. Add and subtract:

$$\underbrace{R(\hat f)-R^\star}_{\text{excess risk}}=\underbrace{R(\hat f)-R(\hat f_{\mathrm{ERM}})}_{\text{optimization}}+\underbrace{R(\hat f_{\mathrm{ERM}})-\inf_{f\in\mathcal F}R(f)}_{\text{generalization}}+\underbrace{\inf_{f\in\mathcal F}R(f)-R^\star}_{\text{approximation}}.$$

- The **approximation error** depends only on the class: how close can a network of this architecture come to the best possible predictor? It falls as the network grows. This is Part II.
- The **generalization error**, also called estimation error, is the price of minimizing the empirical risk instead of the true one. Classically it grows with the size of the class and falls with $n$. This is Part IV.
- The **optimization error** is what the algorithm loses against an exact empirical minimizer. This is Part III.

:::table risks

The middle term is controlled by a uniform deviation.

:::thm Lemma | uniform deviations control ERM
For every class $\mathcal F$ and every sample,

$$\underbrace{R(\hat f_{\mathrm{ERM}})-\inf_{f\in\mathcal F}R(f)}_{\text{generalization error}}\;\le\;2\underbrace{\sup_{f\in\mathcal F}\bigl|R(f)-\hat R_n(f)\bigr|}_{\text{largest deviation over the class}}.$$
:::

:::proof Proof
Fix $f\in\mathcal F$ and write $\hat f=\hat f_{\mathrm{ERM}}$. Then

$$\underbrace{R(\hat f)-R(f)}_{\substack{\text{excess over}\\\text{a fixed }f\text{}}}=\underbrace{\bigl[R(\hat f)-\hat R_n(\hat f)\bigr]}_{\le\text{ the largest deviation}}+\underbrace{\bigl[\hat R_n(\hat f)-\hat R_n(f)\bigr]}_{\le0\text{ for ERM}}+\underbrace{\bigl[\hat R_n(f)-R(f)\bigr]}_{\le\text{ the largest deviation}}.$$

The middle bracket is at most 0 by the definition of ERM, and each of the other two is at most the supremum. Take the infimum over $f$.
:::

So Part IV is about one quantity: how large can $\sup_{f\in\mathcal F}|R(f)-\hat R_n(f)|$ be?

The classical picture is a trade-off. A larger class lowers the approximation error and raises the generalization error, so the test error is U-shaped as a function of model size, with a best size in the middle. Deep learning is the regime where this picture fails in an interesting way: networks with far more parameters than data points are trained to zero training error and still predict well. The last unit comes back to this.

:::fig tradeoff
The classical trade-off. Schematic, not data: approximation error $k^{-\alpha}$ and generalization error $c\sqrt{k/n}$ for a class of size $k$, with $\alpha=c=1$ at the start. Move $n$ and watch the best size move; a larger $\alpha$, an easier target, makes it grow more slowly.
:::
` },
      { id: 'hoeffding', title: 'One inequality to carry everywhere', body: T`
:::thm Theorem | Hoeffding's inequality
Let $Z_1,\dots,Z_n$ be independent random variables with values in $[0,1]$ and let $\bar Z=\frac1n\sum_iZ_i$. Then for every $t>0$,

$$\overbrace{\mathbb P\bigl(\underbrace{|\bar Z-\mathbb E\bar Z|}_{\text{deviation}}\ge t\bigr)}^{\text{chance of a deviation of at least }t}\le\underbrace{2e^{-2nt^2}}_{\text{exponentially small in }n}.$$
:::

Apply it to $Z_i=\ell(f(x_i),y_i)$ for a fixed $f$ and a loss with values in $[0,1]$. Setting the right side equal to $\delta$ and solving for $t$,

$$\underbrace{|R(f)-\hat R_n(f)|}_{\text{gap for one fixed }f}\le\underbrace{\sqrt{\frac{\ln(2/\delta)}{2n}}}_{\text{shrinks like }1/\sqrt n}\qquad\text{with probability at least }1-\delta.$$

:::fig hoeffding
The exact probability for a coin with mean $p$, computed from the binomial distribution, against Hoeffding's bound. Both fall exponentially in $n$; the bound needs only that the variables lie in $[0,1]$.
:::

Three things to read off:

- The error of a test-set estimate falls like $1/\sqrt n$.
- The confidence level enters only through a logarithm.
- The statement is about one $f$ fixed in advance. To cover a whole class at once we will pay for the size of the class: by a union bound when the class is finite, and by subtler measures of size (VC-dimension, Rademacher complexity) when it is not.

:::note Example
A classifier is evaluated on $n=10{,}000$ fresh points. With probability at least 0.95 its test error is within $\sqrt{\ln(40)/20000}\approx0.014$ of its true risk.
:::

:::table concentration
` },
      { id: 'map', title: 'A map of the course', body: T`
Each later part answers one question about one of the three errors.

:::clip u1-errors
Watch the excess risk split into the three errors that organize the course.
:::

- **Approximation** (units 3 to 6). How small can $\inf_{\mathcal F}R-R^\star$ be for a network with $N$ units? Typical theorem: networks with $N$ units approximate $s$-smooth functions of $d$ variables to accuracy $N^{-s/d}$, and nothing with $N$ continuously chosen parameters does better.
- **Optimization** (units 7 to 10). Does gradient descent on $\hat R_n$ come near a minimizer, and after how many steps? Typical theorem: for an $L$-smooth function satisfying the Polyak-Łojasiewicz inequality, the loss shrinks by a factor $1-\mu/L$ per step.
- **Generalization** (units 11 to 14). How far can $\hat R_n$ be from $R$ on the predictor we end up with? Typical theorem: with probability $1-\delta$, the gap is at most twice the Rademacher complexity of the class plus $\sqrt{\ln(1/\delta)/2n}$.

:::table parts

Every unit has the same five stages. **Learn** gives the definitions and theorems with proof ideas. **Play** is a figure you can operate, with missions that are ticked off when you find the phenomenon. **Prove** has longer problems with worked solutions. **Quiz** checks the main points. **Sources** says what to read and watch next.
` },
    ],
    demos: ['fit'],
    takeaways: [
      'Risk is expected loss on fresh data; empirical risk is average loss on the sample. Only the second can be computed.',
      'The training error of a fitted model is biased downward, more so for richer classes.',
      'Excess risk = optimization + generalization + approximation. The course takes them one at a time.',
      'For one predictor fixed in advance, $|R-\\hat R_n|\\le\\sqrt{\\ln(2/\\delta)/2n}$ with probability $1-\\delta$.'],
    read: [['higham', 'Start here. About thirty pages.'], ['pz', 'The introduction: the same three errors.'], ['ssbd', 'Chapters 2 and 3: the formal learning problem.'], ['mohri', 'Chapter 2.'], ['prince', 'Chapters 2 and 8: supervised learning and measuring performance.'], ['goodfellow', 'Chapter 5: machine learning basics.'], ['berner', 'A map of the whole field.'], ['vershynin', 'For Hoeffding\'s inequality and its relatives.']],
    watch: [['vcs229m', 'Lecture 1: supervised learning and empirical risk minimization.'], ['vbendavid', 'The first lectures: the formal model of learning.']],
  });

  /* ------------------------------------------------------------------ 2 */
  App.units.push({
    id: 'networks', n: 2, part: 'found', minutes: 60,
    title: 'Neural networks',
    blurb: 'What a network is, what ReLU networks compute, and how gradients are obtained.',
    goals: [
      'Define a feedforward network and count its parameters.',
      'Describe the functions ReLU networks compute, and build simple ones by hand.',
      'Combine networks by composition and parallelization, keeping track of depth and width.',
      'Derive backpropagation and state its cost.',
      'Explain the permutation and rescaling symmetries and what they imply for the loss.'],
    sections: [
      { id: 'def', title: 'Feedforward networks', body: T`
:::thm Definition | feedforward network
Fix a number of layers $L\ge1$, widths $d_0,d_1,\dots,d_L$ and an **activation** $\sigma:\mathbb R\to\mathbb R$. A feedforward network with this architecture is a map

$$\underbrace{\Phi}_{\substack{\text{the}\\\text{network}}}=\underbrace{A_L}_{\text{affine output}}\circ\underbrace{\sigma}_{\text{activation}}\circ A_{L-1}\circ\cdots\circ\sigma\circ\underbrace{A_1}_{\text{affine input}},\qquad\underbrace{A_\ell(z)}_{\substack{\text{affine}\\\text{map }\ell\text{}}}=\underbrace{W_\ell}_{\text{weights}}z+\underbrace{b_\ell}_{\text{biases}},$$

with weight matrices $W_\ell\in\mathbb R^{d_\ell\times d_{\ell-1}}$ and biases $b_\ell\in\mathbb R^{d_\ell}$, where $\sigma$ acts on each coordinate. It has $L-1$ **hidden layers**, its **width** is the largest $d_\ell$, and its parameters $\theta=(W_\ell,b_\ell)_{\ell\le L}$ number $\sum_{\ell=1}^Ld_\ell\,(d_{\ell-1}+1)$.
:::

The input dimension is $d_0$ and the output dimension $d_L$; no activation follows the last affine map. A **shallow** network has one hidden layer. With scalar output it reads

$$\underbrace{\Phi(x)}_{\text{output}}=\underbrace{c}_{\text{bias}}+\sum_{i=1}^N\underbrace{a_i}_{\text{outer weight}}\,\sigma\bigl(\underbrace{w_i\cdot x+b_i}_{\text{input of unit }i}\bigr).$$

Each term is a **unit** (or neuron), and the number $N$ of units is the measure of size used in Part II.

Common activations are the rectified linear unit $\mathrm{ReLU}(t)=\max(t,0)$, the logistic sigmoid $1/(1+e^{-t})$ and the hyperbolic tangent. Most of this guide is stated for ReLU, the default in practice. Many others are in use: piecewise linear ones such as the leaky ReLU and the hard tanh, smooth versions of ReLU such as softplus, ELU, GELU, Swish and Mish, gated units such as SwiGLU in the feed-forward layers of large language models, and splines in Kolmogorov-Arnold networks. The gallery below draws each one with its slope, and the table of activations in Unit 3 compares them.

:::fig activations
Choose an activation to draw it with its slope. Its parameters appear when it has them: the slope of a leaky ReLU, the scale of an ELU, the power of a ReLU, the sharpness of a Swish gate. The line under the plot gives the value at 0, the Lipschitz constant, how smooth the function is, the simplest structure it is definable in (Unit 27 explains what that means and why it matters for learning), and whether shallow networks with it are dense in $C(K)$.
:::

Keep three things apart: the **architecture** (the numbers $L$, $d_\ell$ and the activation), the **parameters** $\theta$, and the **realization** $\Phi_\theta$, which is a function. The map $\theta\mapsto\Phi_\theta$ is far from injective, as the last section shows. The class $\mathcal F$ of Unit 1 is its image.

:::note Example
Inputs in $\mathbb R^{10}$, two hidden layers of width 20, scalar output: $20\cdot11+20\cdot21+1\cdot21=661$ parameters.
:::

:::fig params
Set the input dimension, the depth, the width and the output dimension, with or without biases. Wide layers are drawn with a few units; how many is under Other settings. Ten inputs and two hidden layers of width 20 give the 661 parameters of the example.
:::
` },
      { id: 'cpwl', title: 'What a ReLU network computes', body: T`
:::thm Proposition | piecewise linear functions
Every ReLU network computes a continuous piecewise linear function: the input space splits into finitely many convex polyhedral pieces, and on each piece the network is affine.
:::

The converse also holds. Every continuous piecewise linear function on $\mathbb R^d$ is computed by a ReLU network with at most $\lceil\log_2(d+1)\rceil$ hidden layers (Arora, Basu, Mianjy and Mukherjee, 2018).

In one dimension this is concrete. A shallow network $c+\sum_{i\le N}a_i\,\mathrm{ReLU}(w_ix+b_i)$ has a kink at each point $-b_i/w_i$ where a unit switches on or off, and the slope jumps by $a_i|w_i|$ there. So $N$ units give at most $N$ kinks and $N+1$ linear pieces. Conversely, a continuous piecewise linear function with $N$ pieces on an interval is a shallow network with $N$ units.

A few small identities do a lot of work later. Each holds for all real numbers, and each costs only a few units. The first three:

$$\begin{aligned}\underbrace{|x|}_{\text{2 units}}&=\underbrace{\mathrm{ReLU}(x)}_{\text{positive part}}+\underbrace{\mathrm{ReLU}(-x)}_{\text{negative part}},\\\underbrace{x}_{\text{2 units}}&=\underbrace{\mathrm{ReLU}(x)}_{\text{positive part}}-\underbrace{\mathrm{ReLU}(-x)}_{\text{negative part}},\\\underbrace{\max(x,y)}_{\text{3 units}}&=\underbrace{x}_{\text{passed through}}+\underbrace{\mathrm{ReLU}(y-x)}_{\text{how much }y\text{ exceeds }x}.\end{aligned}$$

The second lets a ReLU layer pass a value through unchanged, so networks of different depths can be combined; it costs two units, and so does $|x|$, while $\max(x,y)$ costs three. Six more follow from the same ideas:

$$\begin{aligned}\underbrace{\min(x,y)}_{\text{3 units}}&=x-\underbrace{\mathrm{ReLU}(x-y)}_{\text{how much }x\text{ exceeds }y},\\\underbrace{\max(x,y)}_{\text{symmetric form}}&=\tfrac12\bigl(\underbrace{x+y}_{\text{sum}}+\underbrace{|x-y|}_{\text{gap}}\bigr),\\\underbrace{\mathrm{ReLU}(cx)}_{\text{scaled input}}&=\underbrace{c\,\mathrm{ReLU}(x)}_{\text{scaled output}}\quad\text{for every }c\ge0,\\\underbrace{\mathrm{clip}_{[0,1]}(x)}_{\text{ramp, 2 units}}&=\underbrace{\mathrm{ReLU}(x)}_{\text{rise}}-\underbrace{\mathrm{ReLU}(x-1)}_{\text{flat after 1}},\\\underbrace{\Delta(x)}_{\text{hat, 3 units}}&=\underbrace{2\,\mathrm{ReLU}(x)}_{\text{up}}-\underbrace{4\,\mathrm{ReLU}\bigl(x-\tfrac12\bigr)}_{\text{down at }\frac12}+\underbrace{2\,\mathrm{ReLU}(x-1)}_{\text{flat after 1}},\\\underbrace{xy}_{\text{product}}&=\tfrac12\bigl(\underbrace{(x+y)^2-x^2-y^2}_{\text{three squares}}\bigr).\end{aligned}$$

The minimum costs three units, the clipped ramp two, and the hat $\Delta$ three: it is 0 outside $[0,1]$ and 1 at $\frac12$.

Where they come back:

- **Maximum and minimum.** A tree of pairwise maxima computes the maximum of $d$ numbers with $\lceil\log_2d\rceil$ hidden layers. Every continuous piecewise linear function is a combination of maxima of affine functions, which is where the logarithmic depth in the converse above comes from.
- **Positive homogeneity** is the rescaling symmetry of Section 2.5: the size of the weights into and out of a unit is not a property of the function, which matters for flat minima in Unit 13.
- **The hat** is the building block of piecewise linear interpolation, behind the rates of Unit 4. On $[0,1]$ it is the tent map of Unit 5, whose compositions make the sawtooth.
- **Products from squares.** Once a network can approximate $x\mapsto x^2$ (Unit 5), the last identity gives products from three squarings, then monomials and polynomials; Section 2.3 shows how the costs add up.

Try the first identities under Play, then build a hat function from three units.

:::fig relus
Choose an identity. Each dashed curve is one ReLU unit times its outer weight, and the solid curve is their sum. Three units make a hat, the building block of piecewise linear interpolation.
:::

In dimension $d$ the kink of a unit is a hyperplane $\{w\cdot x+b=0\}$. A shallow network with $N$ units is affine on each cell of an arrangement of $N$ hyperplanes, of which there are at most $\sum_{j\le d}\binom Nj$: polynomially many in $N$. Deep networks can have far more pieces, which is the starting point of Unit 5.

:::fig regions
A shallow network with two inputs. Each line is the kink $\{w_i\cdot x+b_i=0\}$ of one unit, and the network is affine on each colored region. *New units* draws other lines.
:::
` },
      { id: 'calculus', title: 'Building networks from networks', body: T`
Proofs in Part II assemble large networks from small ones, with three operations.

- **Composition.** If $\Phi_1$ has $L_1$ layers and $\Phi_2$ has $L_2$, then $\Phi_2\circ\Phi_1$ is a network with $L_1+L_2-1$ layers: merge the last affine map of $\Phi_1$ with the first of $\Phi_2$. Hidden layers add up; the width is the larger of the two.
- **Parallelization.** Networks with the same number of layers can be stacked side by side to compute $x\mapsto(\Phi_1(x),\Phi_2(x))$. Widths add.
- **Linear combination.** Follow a parallelization by a linear map: $a_1\Phi_1+a_2\Phi_2$ is a network of the same depth.

:::fig compose
$\Phi_1$ is the tent and $\Phi_2$ a clipped ramp, each with one hidden layer of two units. Combine them and read the layers and units off the bookkeeping rules.
:::

When depths differ, pad the shallower network with identity layers, using $x=\mathrm{ReLU}(x)-\mathrm{ReLU}(-x)$ at a cost of two units per coordinate per layer.

:::note Why this matters
Size bounds in approximation theory come from this bookkeeping. If squaring costs $O(\log(1/\varepsilon))$ units, then so does multiplication (three squarings in parallel), then monomials (multiplications composed) and polynomials (linear combinations) have costs you can add up. Unit 5 does exactly this.
:::
` },
      { id: 'backprop', title: 'Training: the gradient by backpropagation', body: T`
Training minimizes the empirical risk $\hat R_n(\theta)=\frac1n\sum_i\ell(\Phi_\theta(x_i),y_i)$ by gradient methods (Part III), so we need the gradient of the loss on one example with respect to all parameters. Write the forward pass as

$$\underbrace{a_0=x}_{\text{input}},\qquad\underbrace{z_\ell=W_\ell a_{\ell-1}+b_\ell}_{\text{pre-activation}},\qquad\underbrace{a_\ell=\sigma(z_\ell)}_{\text{activation}}\ \ (\ell<L),\qquad\underbrace{\Phi_\theta(x)=z_L}_{\text{output}}.$$

:::thm Proposition | backpropagation
Let $\delta_\ell$ denote the gradient of the loss with respect to $z_\ell$. Then $\delta_L$ is the gradient of $\ell(\cdot,y)$ at the output $z_L$, and going backward through the layers

$$\underbrace{\delta_\ell}_{\substack{\text{error at}\\\text{layer }\ell\text{}}}=\underbrace{\bigl(W_{\ell+1}^\top\delta_{\ell+1}\bigr)}_{\text{error sent back from layer }\ell+1}\odot\underbrace{\sigma'(z_\ell)}_{\text{local slope}},\qquad\underbrace{\frac{\partial\ell}{\partial W_\ell}}_{\substack{\text{weight}\\\text{gradient}}}=\delta_\ell\,\underbrace{a_{\ell-1}^\top}_{\text{input of layer }\ell},\qquad\underbrace{\frac{\partial\ell}{\partial b_\ell}}_{\substack{\text{bias}\\\text{gradient}}}=\delta_\ell.$$
:::

:::fig backprop
One input, two ReLU units and the loss $\tfrac12(\hat y-y)^2$ for a target $y$. Boxes show forward values with the error signals $\delta$ below them; the first-layer edges carry the gradients $\delta_i\,x$. Push a unit below zero and its gradient vanishes. *Take a gradient step* moves $w_1$ and $w_2$ by $-\eta$ times their gradients.
:::

This is the chain rule applied from the output backward, reusing the stored $z_\ell$ and $a_\ell$. One forward pass and one backward pass give the entire gradient, at a cost within a small constant factor of evaluating the network once, whatever the number of parameters. Differentiating one parameter at a time would cost a forward pass per parameter.

The pattern in the formula for $W_\ell$ is general: the error signal arriving at a layer, in an outer product with that layer's input.

:::note ReLU at zero
ReLU is not differentiable at 0. Implementations use the value 0 there. Along a training run the set of parameters where this choice matters has measure zero.
:::

:::clip u2-backprop
Watch one forward and one backward pass through a small network, with its numbers.
:::
` },
      { id: 'symmetry', title: 'Symmetries, and why the loss is not convex', body: T`
Different parameters can give the same function.

- **Permutations.** Reordering the units of a hidden layer, together with the matching rows and columns of the neighboring weight matrices, changes nothing. A hidden layer of width $m$ gives $m!$ copies of every parameter vector.
- **Rescaling.** Because $\mathrm{ReLU}(ct)=c\,\mathrm{ReLU}(t)$ for $c>0$, multiplying the incoming weights and bias of a unit by $c$ and its outgoing weights by $1/c$ changes nothing.

Three consequences are used later.

1. The training loss is not a convex function of $\theta$. If $\theta$ and a permuted copy $\theta'$ are both minimizers, convexity would make every point of the segment between them a minimizer, and the midpoint is in general a different and worse network.
2. Minimizers are never isolated, and the Hessian at a minimizer is singular along the rescaling directions. So strong convexity fails even locally; Part III works with weaker conditions.
3. The norm of the weights and the curvature of the loss are not properties of the function: rescaling changes both without changing a single prediction. Complexity measures built on them (Part IV) must be handled with care.

:::fig symmetry
A two-unit network that fits its target exactly, and three paths that start there. Swapping the units gives the same function, but the segment between the two copies leaves the minimum. Rescaling one unit by $c$ gives a whole curve of minimizers; the straight segment to the rescaled copy does not stay on it.
:::

:::thm Proposition | why a nonlinearity is needed
If $\sigma$ is the identity, or any affine map, every network computes an affine function of $x$, whatever its depth and width.
:::

So the nonlinearity is what makes size matter. Which nonlinearities are enough to approximate everything is the question of the next unit.
` },
    ],
    demos: ['relu'],
    takeaways: [
      'A network alternates affine maps with a coordinatewise nonlinearity; a layer from width $m$ to width $n$ has $n(m+1)$ parameters.',
      'ReLU networks compute exactly the continuous piecewise linear functions. In one dimension, $N$ shallow units give at most $N+1$ pieces.',
      'Composition adds depths; parallelization adds widths.',
      'Backpropagation returns the whole gradient for a small constant times the cost of one evaluation.',
      'Permutation and rescaling symmetries make the training loss non-convex, with minimizers that are never isolated.'],
    read: [['higham', 'Networks, loss and backpropagation in applied-mathematics notation.'], ['pz', 'The chapter on feedforward networks.'], ['prince', 'Chapters 3, 4 and 7: shallow networks, deep networks, gradients and initialization.'], ['goodfellow', 'Chapter 6: deep feedforward networks.'], ['hanin', 'A short primer written for mathematicians.'], ['jentzen', 'Rigorous definitions of every architecture. Use as a reference.'], ['feng', 'What practitioners actually build, for mathematicians.']],
    watch: [['v3b1b', 'Four short videos. The best first pass for intuition.'], ['vgood6', 'A lecture on chapter 6 by one of the book\'s authors.']],
  });
})();
