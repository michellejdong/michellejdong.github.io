/* Part V: topics beyond the published outline. They are a projection, not part of the course as published: other
   architectures, networks as dynamical systems, reinforcement learning, and verification, chosen because the
   instructor, Jun Liu, works on stability, Lyapunov functions, learning-based control and formal verification. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;
  App.parts.push({ id: 'beyond', n: 'V', title: 'Beyond the outline', beyond: true,
    outline: 'Not in the published outline. Topics chosen as likely from the instructor\'s research on stability, learning-based control and verification',
    blurb: 'Other architectures, networks as dynamical systems, reinforcement learning, and proving properties of trained networks.' });

  /* ------------------------------------------------------------------ 15 */
  App.units.push({
    id: 'architectures', n: 15, part: 'beyond', minutes: 75,
    title: 'Architectures and their symmetries',
    blurb: 'Convolutional, residual, recurrent, attention and graph networks. Each builds a structure of the data into the function class, and each changes what approximation and training look like.',
    goals: [
      'Define equivariance and invariance, and explain how equivariant layers followed by pooling give an invariant network.',
      'Prove that a linear map commutes with all cyclic shifts if and only if it is a convolution.',
      'Bound how a residual network and a recurrent network stretch distances and gradients, and explain exploding and vanishing gradients.',
      T`Prove that self-attention without positional information is permutation-equivariant, and explain the scaling by $\sqrt{d_k}$.`,
      'Describe message passing on graphs and state its limit, the Weisfeiler-Leman test.'],
    sections: [
      { id: 'symmetry', title: 'Symmetry as prior knowledge', body: T`
Parts I to IV studied the fully connected network, which treats its input as a list of numbers in no particular order. Most data have structure. Shifting an image does not change what it shows, the elements of a set have no order, and relabeling the nodes of a graph gives the same graph. An architecture can build such facts in.

:::thm Definition | equivariance and invariance
Let a group $G$ act on inputs, $x\mapsto g\cdot x$, and on outputs, $y\mapsto g\cdot y$. A map $f$ is **equivariant** if $f(g\cdot x)=g\cdot f(x)$ for all $g$ and $x$, and **invariant** if $f(g\cdot x)=f(x)$.
:::

Compositions of equivariant maps are equivariant, and an equivariant map followed by an invariant one is invariant. So a network built from equivariant layers and ending with an invariant pooling, such as a sum or a maximum over positions, is invariant by construction. Nothing has to be learned from data for that: the symmetry holds exactly, for every value of the weights.

There are two gains. The class is smaller, so by Part IV it costs less to learn. And weight sharing means far fewer parameters, so each one is estimated from many more examples. The price is that a wrong symmetry is built in just as firmly as a right one.

:::clip u15-equiv
Watch a convolution and a dense layer respond as the input slides along.
:::

:::table architectures
` },
      { id: 'conv', title: 'Convolution', body: T`
Index a signal of length $n$ cyclically, by $\mathbb Z_n$, and let $S$ be the shift, $(Sx)_i=x_{i-1}$.

:::thm Definition | convolution
The **convolution** of a filter $w\in\mathbb R^n$ with a signal $x\in\mathbb R^n$ is $(w*x)_i=\sum_{j}w_j\,x_{i-j}$, indices taken mod $n$. A filter of width $k$ has $w_j=0$ for $j\ge k$, so it has $k$ parameters, where a dense linear map has $n^2$.
:::

:::thm Theorem | shift-commuting maps are convolutions
A linear map $L:\mathbb R^n\to\mathbb R^n$ satisfies $LS=SL$ if and only if $Lx=w*x$ for some $w\in\mathbb R^n$, namely $w=Le_0$.
:::

:::proof Proof
A convolution commutes with $S$: $(w*Sx)_i=\sum_jw_j\,x_{i-1-j}=(w*x)_{i-1}=(S(w*x))_i$. Conversely, the basis vectors are shifts of one another, $e_j=S^je_0$. So $Le_j=LS^je_0=S^jLe_0=S^jw$: column $j$ of $L$ is $w$ shifted by $j$, that is $L_{ij}=w_{i-j}$, which is the convolution. In matrix terms, $L$ is circulant.
:::

:::fig conv
Pick a signal and a filter, then shift the input. The output shifts by the same amount, because the layer commutes with shifts.
:::

A convolutional layer maps $C_{\mathrm{in}}$ channels to $C_{\mathrm{out}}$ channels by $x\mapsto\sigma(\sum_cw_{c'c}*x_c+b_{c'})$, with $k\,C_{\mathrm{in}}C_{\mathrm{out}}+C_{\mathrm{out}}$ parameters, whatever the length of the signal. A pointwise $\sigma$ commutes with shifts, so the layer is shift-equivariant, and global pooling at the end makes the network shift-invariant. After $L$ layers of width $k$ each output depends on $(k-1)L+1$ consecutive inputs, its **receptive field**. Strides and pooling make the receptive field grow exponentially in depth.

:::thm Remark | convolutional networks are universal
Restricting the weights does not cost expressiveness in the limit: deep convolutional ReLU networks approximate any continuous function on a compact set as the depth grows (Zhou, 2020). In practice exact equivariance holds only approximately: zero padding at the borders and pooling with strides both break it slightly.
:::
` },
      { id: 'resnet', title: 'Residual networks', body: T`
A **residual network** (He, Zhang, Ren and Sun, 2016) adds each layer's output to its input:

$$\underbrace{x_{\ell+1}}_{\substack{\text{next}\\\text{state}}}=\underbrace{x_\ell}_{\text{skip}}+\underbrace{F_\ell(x_\ell)}_{\text{residual branch}},\qquad \ell=0,\dots,L-1,$$

where each residual branch $F_\ell$ is a small network. A plain deep network multiplies $L$ layer Jacobians, so distances and gradients can grow or shrink like $\lambda^L$. The identity path changes that.

:::thm Proposition | residual networks are bi-Lipschitz
If every $F_\ell$ is $K$-Lipschitz, the map $x_\ell\mapsto x_m$ ($\ell<m$) satisfies
$$\underbrace{(1-K)^{m-\ell}}_{\substack{\text{at least }1-K\text{}\\\text{per block}}}\,\|u-v\|\le\underbrace{\|x_m(u)-x_m(v)\|}_{\substack{\text{distance after}\\\text{the blocks}}}\le\underbrace{(1+K)^{m-\ell}}_{\text{at most }1+K\text{ per block}}\,\|u-v\|,$$
the lower bound when $K<1$. With $K=c/L$ and $L\ge2c$, both factors lie between $e^{-2c}$ and $e^c$ for every depth.
:::

:::proof Proof
One block gives $\|x_{\ell+1}(u)-x_{\ell+1}(v)\|\le\|x_\ell(u)-x_\ell(v)\|+\|F_\ell(x_\ell(u))-F_\ell(x_\ell(v))\|\le(1+K)\|x_\ell(u)-x_\ell(v)\|$, and the reverse triangle inequality gives the factor $1-K$. Induct. For the last claim, $(1+c/L)^L\le e^c$, and $\ln(1-t)\ge-2t$ for $t\le\frac12$ gives $(1-c/L)^L\ge e^{-2c}$.
:::

So a deep residual network with small branches neither collapses nor blows up distances, and its Jacobian $\partial x_m/\partial x_\ell=\prod(I+\partial F/\partial x)$ keeps the identity's direct path for the gradient. With $K<1$ the map is also invertible.

:::fig resjac
Gradient norms passed back through $L$ random layers, with and without the skip connection.
:::

The update $x+hF(x)$ with $h=1/L$ is one step of Euler's method for the differential equation $\dot x=F(x,t)$. Unit 16 takes that reading seriously.
` },
      { id: 'rnn', title: 'Recurrent networks and long sequences', body: T`
A **recurrent network** reads a sequence $x_1,\dots,x_T$ with one set of weights reused at every step:

$$\underbrace{h_t}_{\text{new state}}=\sigma(\underbrace{Wh_{t-1}}_{\text{memory}}+\underbrace{Ux_t}_{\text{new input}}+b).$$

Training uses backpropagation through time, and the gradient of a loss at time $T$ with respect to the state at time $t$ contains

$$\underbrace{\frac{\partial h_T}{\partial h_t}}_{\substack{\text{effect of }h_t\text{}\\\text{on }h_T\text{}}}=\underbrace{\prod_{s=t+1}^{T}D_sW}_{T-t\text{ factors}},\qquad\underbrace{D_s}_{\substack{\text{slopes at}\\\text{step }s\text{}}}=\mathrm{diag}\bigl(\sigma'(Wh_{s-1}+Ux_s+b)\bigr).$$

:::thm Proposition | vanishing and exploding gradients
If $|\sigma'|\le\gamma$ then $\bigl\|\partial h_T/\partial h_t\bigr\|\le(\gamma\|W\|)^{T-t}$, so with $\gamma\|W\|<1$ the gradient over a lag of $k$ steps decays like $(\gamma\|W\|)^k$. For the linear recurrence, $\partial h_T/\partial h_t=W^{T-t}$, which grows like $\rho(W)^{T-t}$ along an eigenvector of an eigenvalue of modulus $\rho(W)>1$.
:::

:::proof Proof
$\|D_sW\|\le\|D_s\|\,\|W\|\le\gamma\|W\|$, and norms of products are at most the products of norms. For the linear case, $W^kv=\lambda^kv$.
:::

This is Pascanu, Mikolov and Bengio (2013): a plain recurrent network either forgets what happened $k$ steps ago at an exponential rate or is unstable. The **LSTM** (Hochreiter and Schmidhuber, 1997) adds a memory cell with an additive update,

$$\begin{gathered}\underbrace{c_t}_{\text{memory cell}}=\underbrace{f_t\odot c_{t-1}}_{\text{keep}}+\underbrace{i_t\odot g_t}_{\text{write}},\\\underbrace{h_t}_{\text{output}}=\underbrace{o_t}_{\text{read}}\odot\tanh(c_t),\end{gathered}$$

where the forget gate $f_t$, input gate $i_t$ and output gate $o_t$ take values in $(0,1)$ and are computed from $h_{t-1}$ and $x_t$. Along the cell, $\partial c_T/\partial c_t$ contains $\prod_s\mathrm{diag}(f_s)$. When the network keeps the forget gate near 1 that product stays near 1, so remembering over long lags becomes something the network can learn rather than something the architecture forbids.

:::fig rnngrad
The norm of $\partial h_T/\partial h_t$ in a random tanh network as the lag grows, against the LSTM cell path $f^{\,\text{lag}}$.
:::

A recurrent network is a discrete-time dynamical system driven by its inputs. Vanishing gradients are stability of that system, exploding gradients its instability: the subject of Unit 16.
` },
      { id: 'attention', title: 'Attention and transformers', body: T`
Write a sequence of $n$ tokens as the rows of $X\in\mathbb R^{n\times d}$.

:::thm Definition | self-attention
With $Q=XW_Q$, $K=XW_K$ and $V=XW_V$, **self-attention** is
$$\underbrace{\mathrm{Attn}(X)}_{\substack{\text{each row: a}\\\text{mix of values}}}=\underbrace{\mathrm{softmax}\Bigl(\frac{QK^\top}{\sqrt{d_k}}\Bigr)}_{\text{weights: queries against keys}}\underbrace{V}_{\text{values}},$$
the softmax taken in each row. Row $i$ of the output is $\sum_j\alpha_{ij}v_j$ with $\alpha_{ij}=e^{q_i\cdot k_j/\sqrt{d_k}}\big/\sum_le^{q_i\cdot k_l/\sqrt{d_k}}$.
:::

Each output is an average of the values, with weights computed from the data themselves. A **transformer** (Vaswani et al., 2017) alternates attention, usually several heads in parallel, with a small fully connected network applied to each token, and puts a residual connection around each.

:::thm Proposition | self-attention is permutation-equivariant
For every permutation matrix $P$, $\mathrm{Attn}(PX)=P\,\mathrm{Attn}(X)$.
:::

:::proof Proof
$Q$, $K$ and $V$ become $PQ$, $PK$ and $PV$, so the score matrix $A=QK^\top/\sqrt{d_k}$ becomes $PAP^\top$. A row-wise softmax commutes with permuting rows and columns together: $\mathrm{softmax}(PAP^\top)=P\,\mathrm{softmax}(A)\,P^\top$. Multiplying by $PV$ gives $P\,\mathrm{softmax}(A)\,P^\top PV=P\,\mathrm{Attn}(X)$.
:::

So without extra information a transformer sees a set, not a sequence: "dog bites man" and "man bites dog" contain the same tokens. **Positional encodings**, vectors that depend on the position and are added to the tokens, break the symmetry on purpose.

:::thm Remark | why scores are divided by $\sqrt{d_k}$
If the coordinates of $q$ and $k$ are independent with mean 0 and variance 1, then $q\cdot k$ has mean 0 and variance $d_k$. Dividing by $\sqrt{d_k}$ keeps the scores of order 1. Without it the softmax would saturate to a near one-hot vector as $d_k$ grows, and its gradient would vanish.
:::

:::fig attention
One query, seven keys. Turn the query and the scale of the scores, and watch the weights sharpen into a hard maximum or flatten into a plain average.
:::

Transformers with positional encodings are universal approximators of continuous sequence-to-sequence functions on compact sets (Yun et al., 2020). Attention costs $n^2$ scores per layer, which is why long sequences are expensive.
` },
      { id: 'gnn', title: 'Graph neural networks and their limit', body: T`
A **message-passing** network on a graph updates a vector $h_v$ at every node from its neighbors $N(v)$:

$$\underbrace{h_v^{(\ell+1)}}_{\substack{\text{new state}\\\text{of }v\text{}}}=\underbrace{\phi}_{\text{update}}\Bigl(\underbrace{h_v^{(\ell)}}_{\text{own state}},\ \underbrace{\textstyle\bigoplus_{u\in N(v)}\psi\bigl(h_u^{(\ell)}\bigr)}_{\text{messages from the neighbors}}\Bigr),$$

where $\bigoplus$ is a sum, mean or maximum, so the order of the neighbors does not matter. A final sum or mean over the nodes gives one output for the graph. Relabeling the nodes permutes the $h_v$ and leaves that output unchanged.

:::thm Definition | Weisfeiler-Leman test
**Color refinement**, the 1-dimensional Weisfeiler-Leman test, gives all nodes the same color and then repeatedly replaces the color of each node by the pair (its color, the multiset of its neighbors' colors), renamed to a new color. Two graphs are distinguished if their color histograms differ after some round.
:::

:::thm Theorem | message passing is at most as strong as Weisfeiler-Leman
If 1-WL does not distinguish two graphs, every message-passing network gives them the same output. With injective aggregation and update, for example a sum followed by a multilayer perceptron (the GIN architecture), message passing distinguishes exactly the graphs that 1-WL distinguishes (Xu, Hu, Leskovec and Jegelka, 2019; Morris et al., 2019).
:::

:::proof Proof idea
By induction on the layers, two nodes with the same WL color after $\ell$ rounds have the same vector $h^{(\ell)}$, because $h^{(\ell+1)}_v$ is computed from exactly the data that determine the next color. Equal color histograms then give equal readouts. For the converse, an injective update keeps every distinction the colors make.
:::

:::fig wl
Run color refinement on pairs of graphs. A 6-cycle and two triangles are never told apart: every node always sees two neighbors of its own color.
:::

So no message-passing network can tell a 6-cycle from two disjoint triangles, although one graph is connected and the other is not. Mean aggregation is weaker still, since the mean of $\{a,a\}$ equals the mean of $\{a\}$. Stronger architectures pass messages between pairs or triples of nodes and cost correspondingly more.
` },
    ],
    demos: ['gradtime'],
    takeaways: [
      'An architecture is a choice of symmetry. Equivariant layers and an invariant pooling give a network that respects it exactly, for every value of the weights.',
      'The linear maps that commute with all shifts are exactly the convolutions.',
      'Skip connections keep a deep network bi-Lipschitz, and a residual network is the Euler method for an ODE.',
      T`In a recurrent network gradients across $k$ steps behave like $(\gamma\|W\|)^k$; the LSTM cell gives them a path along which they need not vanish.`,
      'Self-attention is a data-dependent average and is permutation-equivariant; order enters only through positional encodings.',
      'Message-passing networks cannot separate graphs that the Weisfeiler-Leman test cannot.'],
    read: [['gdl', 'The unifying view of this unit: grids, groups, graphs and the symmetries they carry.'], ['prince', 'Chapters 10 to 13: convolutional, residual and graph networks, and transformers.'], ['goodfellow', 'Chapters 9 and 10: convolutional and recurrent networks.'],
      ['he16', 'Residual networks.'], ['pascanu13', 'Exploding and vanishing gradients in recurrent networks.'], ['lstm97', 'The LSTM.'], ['vaswani17', 'The transformer.'], ['yun20', 'Transformers are universal approximators.'], ['xu19', 'How powerful are graph neural networks?'], ['morris19', 'The same limit, and higher-order networks beyond it.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 16 */
  App.units.push({
    id: 'dynamics', n: 16, part: 'beyond', minutes: 85,
    title: 'Networks as dynamical systems',
    blurb: 'Residual networks are discretized flows, and Lyapunov functions certify stability. Networks can in turn learn such certificates by solving a differential equation, a topic of the instructor\'s own research.',
    goals: [
      'Read a residual network as the Euler method for an ODE, bound the discretization error, and show why a flow on the line cannot reverse order.',
      'State and use Lyapunov\'s theorem, including the Lyapunov equation of a linear system, and recognize the Lyapunov functions behind the rates of Part III.',
      'Set up a physics-informed loss and show that for a stable equation a small residual means a small error.',
      'Derive a solution of Zubov\'s equation for the domain of attraction, and describe how neural Lyapunov functions are learned and then verified.',
      'State the barrier condition that keeps a controlled system inside a safe set.'],
    sections: [
      { id: 'flows', title: 'Residual networks as flows', body: T`
Write the depth as time. A residual network with $L$ blocks and step $h=T/L$,

$$\underbrace{x_{k+1}}_{\text{next state}}=x_k+\underbrace{h}_{\text{step}}\,\underbrace{f(x_k,\theta_k)}_{\text{velocity}},$$

is **Euler's method** for the differential equation $\dot x=f(x,\theta(t))$ on $[0,T]$ (E, 2017; Haber and Ruthotto, 2017). A **neural ODE** (Chen, Rubanova, Bettencourt and Duvenaud, 2018) takes the limit seriously: the model is the time-$T$ flow map $x(0)\mapsto x(T)$ of a learned vector field, computed by any ODE solver, and its gradient is obtained by solving a second, adjoint ODE backward in time.

:::thm Proposition | error of Euler's method
Let $f$ be $K$-Lipschitz in $x$ and let the exact solution satisfy $\|\ddot x\|\le M$. Then the Euler iterates satisfy
$$\underbrace{\|x_k-x(t_k)\|}_{\text{error at step }k}\le\underbrace{\frac{hM}{2K}}_{\text{of order }h}\underbrace{\bigl(e^{Kt_k}-1\bigr)}_{\text{amplification over time}}.$$
:::

:::proof Proof
Taylor's theorem gives a local error of at most $Mh^2/2$ per step, and one step multiplies an existing error by at most $1+hK$. So $e_{k+1}\le(1+hK)e_k+Mh^2/2$, and summing the geometric series with $(1+hK)^k\le e^{Kt_k}$ gives the bound.
:::

So a deep residual network whose blocks change slowly with depth is close to a flow, with an error proportional to the step. Flows have a property that discrete networks need not.

:::clip u16-euler
Watch Euler steps with 8, 16, 32 and 64 blocks approach the flow.
:::

:::thm Proposition | flows on the line preserve order
For $\dot x=f(x,t)$ on $\mathbb R$ with $f$ Lipschitz in $x$, if $x(0)<y(0)$ then $x(t)<y(t)$ for all $t$. In particular no flow on $\mathbb R$ maps $x$ to $-x$.
:::

:::proof Proof
If the two solutions met at some time, both would solve the same initial value problem from that point, so by uniqueness they would coincide at all times, including $t=0$. They never meet, so by continuity their order never changes.
:::

:::fig flow
Euler steps of one vector field from nine starting points. Small steps follow the flow; a large step can carry one trajectory past another.
:::

In higher dimensions the flow map is a homeomorphism, so it cannot change the topology of a data set, for example pull an inner disk out of the ring around it. Adding dimensions removes the obstruction (Dupont, Doucet and Teh, 2019). A residual network with large steps is not bound by this, since $x\mapsto x+hf(x)$ need not be one-to-one when $hK\ge1$.
` },
      { id: 'lyapunov', title: 'Stability and Lyapunov functions', body: T`
:::thm Setting | an equilibrium
$\dot x=f(x)$ on $\mathbb R^n$ with $f$ locally Lipschitz and $f(0)=0$; $\varphi_t(x)$ is the solution from $x$.
:::

The origin is **stable** if solutions that start close stay close: for every $\varepsilon>0$ there is $\delta>0$ with $\|x\|<\delta\Rightarrow\|\varphi_t(x)\|<\varepsilon$ for all $t\ge0$. It is **asymptotically stable** if it is stable and nearby solutions converge to it. Its **domain of attraction** is $\mathcal D=\{x:\varphi_t(x)\to0\}$.

:::thm Theorem | Lyapunov's theorem
Let $V$ be $C^1$ on a neighborhood $U$ of 0, with $V(0)=0$ and $V(x)>0$ for $x\ne0$, and write $\dot V(x)=\nabla V(x)\cdot f(x)$. If $\dot V\le0$ on $U$, the origin is stable; if $\dot V(x)<0$ for $x\ne0$, it is asymptotically stable. If moreover a sublevel set $\Omega_c=\{x\in U:V(x)\le c\}$ is compact and $\dot V<0$ on $\Omega_c\setminus\{0\}$, then $\Omega_c\subset\mathcal D$.
:::

:::proof Proof idea
$V$ does not increase along solutions, so sublevel sets are forward invariant, which gives stability. On the compact set $\Omega_c$ minus a small ball around 0, $\dot V\le-m<0$, so a solution can stay outside the ball only for a time at most $c/m$. Shrinking the ball gives convergence.
:::

$V$ is an energy that the system can only lose. For linear systems it can be computed.

:::thm Theorem | the Lyapunov equation
The matrix $A$ is Hurwitz (every eigenvalue has negative real part) if and only if for some, equivalently every, $Q\succ0$ the equation $A^\top P+PA=-Q$ has a solution $P\succ0$. Then $V(x)=x^\top Px$ satisfies $\dot V=-x^\top Qx$ along $\dot x=Ax$.
:::

:::fig lyaplin
A linear system in the plane, its trajectories, and the level sets of the quadratic Lyapunov function solving $A^\top P+PA=-I$.
:::

For a nonlinear $f$ whose linearization $A=Df(0)$ is Hurwitz, the same $V(x)=x^\top Px$ proves local asymptotic stability, and its largest sublevel set on which $\dot V<0$ is an ellipse inside $\mathcal D$.

Part III used Lyapunov functions without the name. For gradient flow $\dot x=-\nabla f(x)$, $V=f-f^\star$ has $\dot V=-\|\nabla f\|^2\le0$, and the descent lemma is the discrete version. Under the PL inequality $\dot V\le-2\mu V$, so $V$ decays like $e^{-2\mu t}$. The energy that gave Nesterov's ODE its $1/t^2$ rate in Unit 8 is a Lyapunov function too.
` },
      { id: 'pinn', title: 'Physics-informed neural networks', body: T`
To solve a differential equation $\mathcal N[u]=0$ on a domain $\Omega$ with boundary or initial conditions $\mathcal B[u]=0$, a **physics-informed neural network** (Lagaris, Likas and Fotiadis, 1998; Raissi, Perdikaris and Karniadakis, 2019) takes a network $u_\theta$ and minimizes the residual at collocation points:

$$\underbrace{L(\theta)}_{\text{loss}}=\underbrace{\frac1{N_r}\sum_{i=1}^{N_r}\bigl|\mathcal N[u_\theta](x_i)\bigr|^2}_{\substack{\text{residual of}\\\text{the equation}}}+\underbrace{\frac{\lambda}{N_b}\sum_{j=1}^{N_b}\bigl|\mathcal B[u_\theta](y_j)\bigr|^2}_{\text{boundary conditions}}.$$

The derivatives of $u_\theta$ with respect to its input are computed by automatic differentiation. No mesh is needed, and the same code works in many dimensions. All three parts of the course reappear: whether a network can make the residual small (approximation, now including derivatives), whether training finds such a network (optimization, often badly conditioned because derivatives amplify high frequencies), and whether a small residual at the collocation points means a small residual everywhere (generalization). A further question is new: does a small residual mean a small error?

:::thm Proposition | residuals control errors for stable equations
Let $u'=-au$ with $a>0$ on $[0,T]$. If $|v'+av|\le\varepsilon$ on $[0,T]$ and $|v(0)-u(0)|\le\varepsilon_0$, then for all $t$
$$\underbrace{|v(t)-u(t)|}_{\text{error at time }t}\le\underbrace{\varepsilon_0e^{-at}}_{\text{initial error, forgotten}}+\underbrace{\frac\varepsilon a\bigl(1-e^{-at}\bigr)}_{\text{accumulated residual}}\le\varepsilon_0+\frac\varepsilon a.$$
:::

:::proof Proof
The error $e=v-u$ solves $e'+ae=r$ with $|r|\le\varepsilon$, so $e(t)=e^{-at}e(0)+\int_0^te^{-a(t-s)}r(s)\,ds$. Bound the integrand by $\varepsilon e^{-a(t-s)}$.
:::

For $a<0$ the same formula has a factor $e^{|a|t}$: an unstable equation turns a tiny residual into a large error. Stability, in the sense of the previous section, is what makes the residual a trustworthy measure of accuracy.

:::fig pinn
A physics-informed fit of $u'=-au$, $u(0)=1$, with a sum of tanh units whose output weights solve the least-squares problem for the residual exactly. Make $a$ negative to see the error grow while the residual stays small.
:::
` },
      { id: 'zubov', title: 'Learning Lyapunov functions: Zubov\'s equation', body: T`
Lyapunov's theorem certifies a region of attraction, but finding $V$ is the hard part, and quadratic functions give only ellipses. Zubov's equation characterizes the whole domain of attraction by a partial differential equation, which a network can be trained to solve.

:::thm Theorem | Zubov's theorem
Let the origin be asymptotically stable with domain of attraction $\mathcal D$, and let $\Omega$ be an open set containing 0. Then $\Omega=\mathcal D$ if and only if there are a continuous $W:\Omega\to[0,1)$ and a continuous $\Psi$, positive definite on $\Omega$, with $W(0)=0$, $0<W<1$ on $\Omega\setminus\{0\}$, $W(x)\to1$ as $x$ approaches the boundary of $\Omega$, and
$$\underbrace{\dot W(x)}_{\nabla W(x)\cdot f(x)}=\underbrace{-\Psi(x)\bigl(1-W(x)\bigr)}_{\text{negative away from }0}\qquad\text{on }\Omega,$$
the derivative taken along solutions. Then $\mathcal D=\{W<1\}$.
:::

One solution can be written down.

:::thm Proposition | a solution of Zubov's equation
Suppose $V(x)=\int_0^\infty\Psi(\varphi_t(x))\,dt$ is finite on $\mathcal D$. Then $W=1-e^{-V}$ satisfies Zubov's equation on $\mathcal D$.
:::

:::proof Proof
Along a solution, $V(\varphi_s(x))=\int_s^\infty\Psi(\varphi_t(x))\,dt$, so $\dot V=-\Psi$. Then $\dot W=e^{-V}\dot V=-\Psi e^{-V}=-\Psi(1-W)$.
:::

:::thm Example | the exact solution in one dimension
For $\dot x=-x+x^3$ the origin is asymptotically stable with $\mathcal D=(-1,1)$. With $\Psi(x)=x^2$, the solution through $x$ satisfies $\varphi_t(x)^2=x^2e^{-2t}/(1-x^2+x^2e^{-2t})$, so $V(x)=-\frac12\ln(1-x^2)$ and
$$\underbrace{W(x)}_{\text{Zubov's function}}=1-\underbrace{\sqrt{1-x^2}}_{\text{0 at }x=\pm1}.$$
Check: $W'(x)f(x)=\frac{x}{\sqrt{1-x^2}}\cdot\bigl(-x(1-x^2)\bigr)=-x^2\sqrt{1-x^2}=-\Psi(x)\bigl(1-W(x)\bigr)$, and $W\to1$ at $\pm1$.
:::

**Learning and verifying.** Liu, Meng, Fitzsimmons and Zhou (2023) train a network $W_\theta$ to make the Zubov residual $\nabla W_\theta(x_i)\cdot f(x_i)+\Psi(x_i)\bigl(1-W_\theta(x_i)\bigr)$ small at collocation points, a physics-informed network as in the previous section. A trained network is only approximately right, so they then *verify* it. They check with satisfiability modulo theories (SMT) solvers, programs that decide logical statements about real numbers, that $\dot W_\theta<0$ on a sublevel set $\{W_\theta\le c\}$ outside a small neighborhood of 0, where a quadratic Lyapunov function from the linearization takes over. By Lyapunov's theorem the verified sublevel set lies inside $\mathcal D$. In their examples these certified regions come close to the true domain of attraction and exceed those of sums-of-squares polynomial certificates. Their tool LyZNet (2024) packages the method. The network proposes a certificate; a logic-based solver checks it.

:::fig zubov
Fit $W$ to Zubov's equation for $\dot x=-x+x^3$ with tanh units, then certify the largest sublevel set on which $\dot W<0$, and compare it with the true domain $(-1,1)$.
:::
` },
      { id: 'safety', title: 'Certificates for learned controllers', body: T`
A controller chooses an input $u=\pi(x)$ for a system $\dot x=f(x,u)$. When $\pi$ is a network, trained for example by the reinforcement learning of Unit 17, nothing in its training guarantees that the closed loop $\dot x=f(x,\pi(x))$ is stable or safe. Certificates do.

- A **control Lyapunov function** is a $V$ as in Lyapunov's theorem for which some input decreases it: $\inf_u\nabla V(x)\cdot f(x,u)<0$ for $x\ne0$. Any controller that achieves the decrease stabilizes the system.
- A **barrier function** certifies that the state never leaves a safe set.

:::thm Proposition | barrier functions keep the state in the safe set
Let $S=\{x:h(x)\ge0\}$ with $h$ continuously differentiable. If along the closed loop $\nabla h(x)\cdot f(x,\pi(x))\ge-\kappa\,h(x)$ for some $\kappa>0$, then every solution that starts in $S$ stays in $S$.
:::

:::proof Proof
Along a solution $\dot h\ge-\kappa h$, so $\frac d{dt}\bigl(e^{\kappa t}h\bigr)\ge0$ and $h(t)\ge e^{-\kappa t}h(0)\ge0$.
:::

The condition is linear in $u$ for control-affine systems, so a nominal controller can be corrected at each instant by the smallest change that satisfies it: a safety filter (Ames et al., 2019).

:::fig barrier
A point is steered toward a goal behind a round obstacle. The barrier filter changes the command only when the barrier condition would fail.
:::

Learned controllers and learned certificates can be trained together, with a solver returning counterexamples where a condition fails (Chang, Roohi and Gao, 2019). The University of Waterloo described the instructor's group's work in these terms: networks learn mathematical proofs of stability and safety, and sometimes design the controllers too, while a separate logic-based system checks those proofs. Unit 18 is about the checking.
` },
    ],
    demos: ['roa'],
    takeaways: [
      'A residual network is the Euler method for an ODE; small steps stay close to the flow, and flows cannot reverse order on the line.',
      'A Lyapunov function is an energy the system can only lose. A compact sublevel set on which it strictly decreases lies in the domain of attraction.',
      'Linear systems are stable exactly when the Lyapunov equation has a positive definite solution, and the rates of Part III were Lyapunov arguments.',
      'A physics-informed network minimizes the residual of the equation; for stable equations a small residual means a small error.',
      T`Zubov's equation characterizes the whole domain of attraction, and $W=1-e^{-\int_0^\infty\Psi}$ solves it. Networks trained on it propose certificates that solvers then verify.`,
      T`A barrier condition $\dot h\ge-\kappa h$ keeps the state in the safe set $\{h\ge0\}$.`],
    read: [['liu23', 'The instructor\'s paper on learning and verifying neural Lyapunov functions with Zubov\'s equation.'], ['lyznet', 'The tool that implements it.'], ['uwnews', 'A short account of the instructor\'s research for a general audience.'],
      ['e17', 'Machine learning via dynamical systems.'], ['haber17', 'Stable architectures from the ODE view.'], ['chen18', 'Neural ODEs.'], ['dupont19', 'What flows cannot represent, and augmented neural ODEs.'], ['raissi19', 'Physics-informed neural networks.'], ['chang19', 'Learning a controller and its Lyapunov function together.'], ['ames19', 'Control barrier functions.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 17 */
  App.units.push({
    id: 'rl', n: 17, part: 'beyond', minutes: 80,
    title: 'Reinforcement learning and optimal control',
    blurb: 'Learning to act from rewards. The Bellman operator is a contraction, policy gradients follow from one identity, function approximation can make learning diverge, and the linear-quadratic regulator connects it all to control.',
    goals: [
      T`Write the Bellman equations of a Markov decision process and prove that the Bellman operator is a $\gamma$-contraction.`,
      'Bound the error of value iteration after $k$ steps and the loss of a greedy policy.',
      'Derive the policy gradient from the log-derivative identity, and explain baselines.',
      'Show how errors propagate in approximate value iteration, and give an example where off-policy learning with features diverges.',
      'Solve the linear-quadratic regulator by the Riccati recursion, and see it as value iteration.'],
    sections: [
      { id: 'mdp', title: 'Markov decision processes', body: T`
Supervised learning gets labeled examples. In **reinforcement learning** an agent acts, and only a reward says how well.

:::thm Setting | a Markov decision process
Finite sets of states $\mathcal S$ and actions $\mathcal A$, transition probabilities $P(s'\mid s,a)$, rewards $r(s,a)\in[0,R_{\max}]$ and a discount factor $\gamma\in[0,1)$. A policy $\pi(a\mid s)$ gives the probability of each action in each state.
:::

:::clip u17-mdp
Watch one episode of a five-state decision process and its discounted return.
:::

:::thm Definition | value functions
The **value** of $\pi$ is $V^\pi(s)=\mathbb E\bigl[\sum_{t\ge0}\gamma^tr(s_t,a_t)\bigm|s_0=s\bigr]$ with $a_t\sim\pi(\cdot\mid s_t)$ and $s_{t+1}\sim P(\cdot\mid s_t,a_t)$. The **action value** $Q^\pi(s,a)$ is the same expectation with the first action fixed to $a$. The optimal value is $V^\star(s)=\sup_\pi V^\pi(s)$.
:::

Values lie in $[0,R_{\max}/(1-\gamma)]$, and $1/(1-\gamma)$ acts as an effective horizon. Planning means computing $V^\star$ and an optimal policy when $P$ and $r$ are known. Reinforcement learning means doing it from sampled transitions when they are not. Three things make it harder than supervised learning: the data depend on the policy being learned, so they are not an independent sample; a reward may arrive long after the action that earned it; and the agent must trade exploring against exploiting what it knows. In **deep reinforcement learning** $Q$, $V$ or $\pi$ is a network, as in DQN playing Atari games from pixels (Mnih et al., 2015).
` },
      { id: 'bellman', title: 'The Bellman equation is a contraction', body: T`
Define the **Bellman operators** on functions $V:\mathcal S\to\mathbb R$:

$$\begin{aligned}\underbrace{(T^\pi V)(s)}_{\text{value under }\pi}&=\underbrace{\sum_a\pi(a\mid s)}_{\text{average over actions}}\Bigl[\underbrace{r(s,a)}_{\text{reward now}}+\underbrace{\gamma\sum_{s'}P(s'\mid s,a)V(s')}_{\text{discounted value next}}\Bigr],\\\underbrace{(TV)(s)}_{\text{best value}}&=\underbrace{\max_a}_{\text{best action}}\Bigl[r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V(s')\Bigr].\end{aligned}$$

$V^\pi$ satisfies $V^\pi=T^\pi V^\pi$, by conditioning on the first step.

:::thm Theorem | the Bellman operator is a contraction
$T$ and $T^\pi$ are $\gamma$-contractions in the sup norm: $\|TV-TU\|_\infty\le\gamma\|V-U\|_\infty$. Hence $T$ has a unique fixed point, which is $V^\star$, and **value iteration** $V_{k+1}=TV_k$ satisfies
$$\underbrace{\|V_k-V^\star\|_\infty}_{\text{error after }k\text{ sweeps}}\le\underbrace{\gamma^k}_{\text{a factor }\gamma\text{ per sweep}}\underbrace{\|V_0-V^\star\|_\infty}_{\text{initial error}}.$$
A policy that is greedy with respect to $V^\star$ is optimal.
:::

:::proof Proof
For any functions $g,h$ on $\mathcal A$, $|\max_ag(a)-\max_ah(a)|\le\max_a|g(a)-h(a)|$. Here $g-h=\gamma\sum_{s'}P(s'\mid s,a)\bigl(V(s')-U(s')\bigr)$, which is at most $\gamma\|V-U\|_\infty$ in absolute value because the $P(\cdot\mid s,a)$ are probabilities. The Banach fixed-point theorem gives the unique fixed point and the geometric rate. That the fixed point is $V^\star$ and its greedy policy optimal takes a short extra argument.
:::

:::thm Proposition | loss of a greedy policy
If $\|V-V^\star\|_\infty\le\varepsilon$ and $\pi$ is greedy with respect to $V$, then $V^\pi\ge V^\star-\frac{2\gamma\varepsilon}{1-\gamma}$ in every state (Singh and Yee, 1994).
:::

So reaching accuracy $\varepsilon$ from $V_0=0$ takes about $\frac1{1-\gamma}\ln\frac{R_{\max}}{(1-\gamma)\varepsilon}$ iterations: the effective horizon again. Value iteration is the fixed-point iteration of Part III's optimization in a new guise, and the contraction factor plays the role of $1-\mu/L$.

:::fig valueiter
Value iteration on a small grid. Raise the number of iterations and the discount, and compare the error with $\gamma^k$.
:::
` },
      { id: 'pg', title: 'Policy gradients', body: T`
Instead of values, parameterize the policy, $\pi_\theta$, and climb the expected return $J(\theta)=\mathbb E\bigl[\sum_t\gamma^tr_t\bigr]$.

:::thm Lemma | the log-derivative identity
For a distribution $p_\theta$ and a function $f$ that does not depend on $\theta$,
$$\underbrace{\nabla_\theta\,\mathbb E_{a\sim p_\theta}f(a)}_{\substack{\text{gradient of the}\\\text{expected value}}}=\mathbb E_{a\sim p_\theta}\bigl[\underbrace{f(a)}_{\text{how good}}\,\underbrace{\nabla_\theta\ln p_\theta(a)}_{\text{make it likelier}}\bigr].$$
:::

:::proof Proof
$\nabla\sum_ap_\theta(a)f(a)=\sum_a\nabla p_\theta(a)\,f(a)=\sum_ap_\theta(a)\,\nabla\ln p_\theta(a)\,f(a)$. For densities replace the sum by an integral.
:::

:::thm Theorem | the policy gradient theorem
$$\underbrace{\nabla J(\theta)}_{\substack{\text{gradient of the}\\\text{expected return}}}=\mathbb E\Bigl[\sum_t\underbrace{\gamma^t}_{\text{discount}}\,\underbrace{\nabla_\theta\ln\pi_\theta(a_t\mid s_t)}_{\text{make action }a_t\text{ likelier}}\,\underbrace{Q^{\pi_\theta}(s_t,a_t)}_{\text{as much as it was worth}}\Bigr].$$
(Williams, 1992; Sutton, McAllester, Singh and Mansour, 2000.)
:::

:::proof Proof idea
Apply the lemma to the distribution of whole trajectories. Its logarithm is a sum of $\ln\pi_\theta(a_t\mid s_t)$ and of transition terms that do not depend on $\theta$, so the model of the environment is never needed. Rewards earned before time $t$ do not depend on $a_t$, and dropping them leaves the reward-to-go, whose expectation is $Q$.
:::

**REINFORCE** replaces $Q$ by the return observed after time $t$: an unbiased but noisy estimate, so policy gradient is stochastic gradient ascent, Unit 9 again, with a high-variance gradient. Subtracting a **baseline** $b(s_t)$ from the return changes nothing in expectation, because $\mathbb E_{a\sim\pi}\nabla\ln\pi(a\mid s)=\nabla\sum_a\pi(a\mid s)=0$, and a good baseline, such as an estimate of $V^\pi$, reduces the variance a great deal.

:::fig bandit
Policy gradient on a three-armed bandit: exact gradient ascent, and REINFORCE from samples with and without a baseline.
:::
` },
      { id: 'approx', title: 'Function approximation and the deadly triad', body: T`
With many states, $V$ or $Q$ is a network fitted to targets, as in fitted value iteration or DQN: $V_{k+1}$ is trained on examples of $TV_k$.

:::thm Proposition | errors in approximate value iteration
If every fit has error $\|V_{k+1}-TV_k\|_\infty\le\varepsilon$, then $\limsup_k\|V_k-V^\star\|_\infty\le\frac\varepsilon{1-\gamma}$, and in the limit the greedy policies lose at most $\frac{2\gamma\varepsilon}{(1-\gamma)^2}$.
:::

:::proof Proof
$\|V_{k+1}-V^\star\|\le\|V_{k+1}-TV_k\|+\|TV_k-TV^\star\|\le\varepsilon+\gamma\|V_k-V^\star\|$. Unroll and sum the geometric series, then apply the bound for greedy policies.
:::

The catch is the sup norm. A network is fitted in a weighted least-squares sense, and the composition of a least-squares projection with $T$ need not be a contraction at all.

:::thm Example | off-policy learning can diverge
Two states have features 1 and 2, so a linear value function gives them values $w$ and $2w$. The first state moves to the second with reward 0. Semi-gradient temporal-difference learning that updates only on this transition, as off-policy data may, sets $w\leftarrow w+\alpha(\gamma\cdot2w-w)=\bigl(1+\alpha(2\gamma-1)\bigr)w$, which diverges whenever $\gamma>\frac12$ (Sutton and Barto, Section 11.2). If the second state's own transitions, ending with reward 0, are also used, as they would be when following the policy, the updates converge for small step sizes.
:::

:::fig triad
The weight $w$ of the two-state example under off-policy and on-policy updates.
:::

Sutton and Barto call the combination of function approximation, bootstrapping (targets built from the current estimate) and off-policy data the **deadly triad**: any two are safe, all three can diverge. DQN's target network, which freezes the targets for many updates, turns training back into approximate value iteration.
` },
      { id: 'lqr', title: 'Optimal control: the linear-quadratic regulator', body: T`
Control theory has its own version of the problem, with continuous states and known dynamics.

:::thm Setting | the linear-quadratic regulator
Dynamics $x_{t+1}=Ax_t+Bu_t$ and cost $\sum_{t\ge0}\bigl(x_t^\top Qx_t+u_t^\top Ru_t\bigr)$ with $Q\succeq0$ and $R\succ0$.
:::

:::thm Theorem | the Riccati equation
If $(A,B)$ is stabilizable and $(A,Q^{1/2})$ is detectable, the optimal cost from $x$ is $x^\top Px$, where $P\succeq0$ is the unique stabilizing solution of
$$\underbrace{P}_{\text{cost matrix}}=\underbrace{Q}_{\text{state cost}}+\underbrace{A^\top PA}_{\text{cost to go}}-\underbrace{A^\top PB\,(R+B^\top PB)^{-1}B^\top PA}_{\text{saved by the best control}},$$
and the optimal control is $u=-Kx$ with $K=(R+B^\top PB)^{-1}B^\top PA$. The recursion that applies the right-hand side to $P_k$, starting from $P_0=0$, converges to $P$.
:::

The Riccati recursion is value iteration: applying the Bellman operator to the quadratic $x^\top P_kx$ gives the quadratic $x^\top P_{k+1}x$. And the optimal value is a Lyapunov function for the closed loop: from the Bellman equation, $V(x_{t+1})-V(x_t)=-x_t^\top(Q+K^\top RK)x_t\le0$ with $V(x)=x^\top Px$. The value function of reinforcement learning certifies the stability of Unit 16.

:::fig riccati
The scalar regulator: the Riccati iterates, the optimal gain, and the cost of every stabilizing gain.
:::

Model-free methods apply here too. The cost of the gain $K$ is not convex in $K$, but it satisfies a gradient-domination inequality, a cousin of the PL inequality of Unit 7, so policy gradient on $K$ converges to the optimal gain from any stabilizing start (Fazel, Ge, Kakade and Mesbahi, 2018).

For nonlinear dynamics $\dot x=f(x)+g(x)u$ in continuous time, with cost $\int_0^\infty\bigl(q(x)+u^\top Ru\bigr)\,dt$, the Bellman equation becomes the Hamilton-Jacobi-Bellman partial differential equation, which is nonlinear and rarely solvable in closed form. Policy iteration splits it into linear equations. Evaluating a controller $u=\kappa(x)$ means solving
$$\underbrace{\nabla V(x)^\top\bigl(f(x)+g(x)\kappa(x)\bigr)}_{\text{change of }V\text{ along the closed loop}}+\underbrace{q(x)+\kappa(x)^\top R\,\kappa(x)}_{\text{running cost}}=0,\qquad V(0)=0,$$
a cousin of the Lyapunov equation, and the improved controller is $\kappa(x)=-\tfrac12R^{-1}g(x)^\top\nabla V(x)$. The instructor's group solves each linear equation with a network trained on its residual, as in Unit 16, proves that the iteration converges, and formally verifies the stability of the controllers it produces (Meng, Zhou, Mukherjee, Fitzsimmons, Song and Liu, 2024). His book with Milad Farsi develops model-based reinforcement learning from this control point of view.
` },
    ],
    demos: ['gridworld'],
    takeaways: [
      'A Markov decision process is learned from rewards, from data that depend on the policy itself.',
      T`The Bellman operator is a $\gamma$-contraction in the sup norm, so value iteration converges like $\gamma^k$; a greedy policy loses at most $2\gamma\varepsilon/(1-\gamma)$.`,
      T`The policy gradient follows from $\nabla\mathbb E f=\mathbb E[f\nabla\ln p]$; baselines cut the variance without bias.`,
      T`Fitting errors add up to at most $\varepsilon/(1-\gamma)$ in sup norm, but least-squares fitting with bootstrapped targets and off-policy data can diverge.`,
      'For the linear-quadratic regulator value iteration is the Riccati recursion, and the optimal value is a Lyapunov function.'],
    read: [['sutton', 'The textbook. Chapters 3 and 4 for the Bellman equations, 11 for the deadly triad, 13 for policy gradients.'], ['rltheory', 'The theory of this unit with complete proofs.'], ['bertsekasrl', 'Reinforcement learning from the control side.'],
      ['recht', 'A control theorist\'s tour, centered on the linear-quadratic regulator.'], ['mnih15', 'DQN.'], ['fazel18', 'Policy gradient converges for the regulator.'],
      ['farsi22', 'The instructor\'s book with Milad Farsi: reinforcement learning from the control side.'], ['meng24', 'The instructor\'s group on policy iteration with physics-informed networks and verified controllers.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 18 */
  App.units.push({
    id: 'verify', n: 18, part: 'beyond', minutes: 70,
    title: 'Robustness and verification',
    blurb: 'Tiny changes to an input can flip a network\'s answer. Lipschitz bounds, interval arithmetic and exact solvers prove when they cannot, and the same tools check learned controllers and Lyapunov functions.',
    goals: [
      'Compute the smallest perturbation that changes a linear classifier, and explain why high dimension makes adversarial examples easy.',
      'Certify a prediction with a margin and a Lipschitz bound, and bound the Lipschitz constant of a network.',
      'Propagate boxes through a network with interval arithmetic, and prove the result is sound.',
      'Encode a ReLU exactly with mixed-integer constraints, and explain why complete verification is NP-hard.',
      'State what a verifier must check for a learned controller and its certificate.'],
    sections: [
      { id: 'adversarial', title: 'Adversarial examples', body: T`
Networks with excellent test accuracy can be fooled by perturbations too small to see (Szegedy et al., 2014). The **fast gradient sign method** (Goodfellow, Shlens and Szegedy, 2015) takes one step

$$\underbrace{x'}_{\text{adversarial input}}=\underbrace{x}_{\text{original}}+\underbrace{\varepsilon}_{\text{budget}}\,\underbrace{\mathrm{sign}\bigl(\nabla_x\ell(f(x),y)\bigr)}_{\text{direction that raises the loss}},$$

the steepest ascent of the loss in the $\ell_\infty$ ball of radius $\varepsilon$. The **robust error** at radius $\varepsilon$ is the probability that some $\delta$ with $\|\delta\|\le\varepsilon$ makes $f(x+\delta)$ wrong.

:::thm Proposition | the closest adversarial example of a linear classifier
Let $f(x)=w^\top x+b$ with $f(x)>0$. The smallest $\|\delta\|_p$ with $f(x+\delta)\le0$ is $f(x)/\|w\|_q$, where $\frac1p+\frac1q=1$.
:::

:::proof Proof
Hölder's inequality gives $|w^\top\delta|\le\|w\|_q\|\delta\|_p$, so changing $f$ by $f(x)$ needs $\|\delta\|_p\ge f(x)/\|w\|_q$. Equality holds for the vector that attains Hölder's bound, scaled to the right length.
:::

For $p=\infty$ the distance is $f(x)/\|w\|_1$, and $\|w\|_1$ can be $\sqrt d$ times $\|w\|_2$. In high dimension a change of $\varepsilon$ in every coordinate, invisible in each, adds up to a change of $\varepsilon\|w\|_1$ in the output. That is the linear explanation of Goodfellow et al.

:::fig advlin
A linear classifier in the plane, a point, and the closest point across the boundary in the $\ell_1$, $\ell_2$ and $\ell_\infty$ norms.
:::

**Adversarial training** (Madry et al., 2018) minimizes the worst-case loss $\mathbb E\max_{\|\delta\|\le\varepsilon}\ell(f_\theta(x+\delta),y)$, a min-max problem whose inner maximum is approximated by a few projected gradient steps. It makes attacks harder but proves nothing. The rest of the unit is about proofs.
` },
      { id: 'lipschitz', title: 'Lipschitz certificates', body: T`
:::thm Proposition | a margin and a Lipschitz constant certify a radius
Let $f:\mathbb R^d\to\mathbb R^K$ predict $y$ at $x$ with margin $m(x)=f_y(x)-\max_{j\ne y}f_j(x)>0$, and let every difference $f_y-f_j$ be $L$-Lipschitz in a norm $\|\cdot\|$. Then the prediction is $y$ at every $x+\delta$ with $\|\delta\|<m(x)/L$.
:::

:::proof Proof
$f_y(x+\delta)-f_j(x+\delta)\ge f_y(x)-f_j(x)-L\|\delta\|\ge m(x)-L\|\delta\|>0$ for every $j\ne y$.
:::

:::thm Proposition | the layer-wise Lipschitz bound
For $f=W_L\sigma(W_{L-1}\cdots\sigma(W_1x))$ with a 1-Lipschitz activation (ReLU or tanh), $\mathrm{Lip}_2(f)\le\prod_{\ell=1}^L\|W_\ell\|_2$.
:::

:::proof Proof
Lipschitz constants multiply under composition, a linear map has constant $\|W\|_2$, and $\sigma$ has constant 1.
:::

The product ignores which units are active and how the layers align, so it can be far too large. Computing the exact constant is NP-hard even for networks with two layers (Scaman and Virmaux, 2018). Layers whose spectral norms are kept at 1 during training make the bound meaningful, and margin training then gives certified radii directly (Tsuzuku, Sato and Sugiyama, 2018). The same product of spectral norms appeared in the margin bounds of Unit 12: robustness and generalization measure the network with the same quantity.

:::fig lipbound
A one-hidden-layer network on the line: its exact Lipschitz constant, the product bound, and the certified interval around a point that each gives.
:::
` },
      { id: 'ibp', title: 'Interval bound propagation', body: T`
Represent a box $[l,u]\subset\mathbb R^d$ by its center $c=\frac{u+l}2$ and radius $r=\frac{u-l}2$. **Interval bound propagation** pushes the box through the network:

- through $z=Wx+b$: the box with center $Wc+b$ and radius $|W|\,r$, where $|W|$ takes absolute values entrywise;
- through the ReLU: $[\max(l,0),\max(u,0)]$, because the ReLU is monotone.

:::thm Proposition | interval bounds are sound
For every $x$ in the input box, $f(x)$ lies in the output box computed this way.
:::

:::proof Proof
For one linear layer, $|W(x-c)|\le|W|\,|x-c|\le|W|\,r$ coordinatewise. A monotone function maps $[l,u]$ into $[\sigma(l),\sigma(u)]$. Compose.
:::

Each step is exact for the box it receives, but the image of a box is not a box. Each layer replaces the image by its bounding box, forgetting how coordinates depend on each other, and the slack compounds with depth: the **wrapping effect** of interval arithmetic. Still, if the lower bound of the margin $f_y-f_j$ over the box is positive for every $j$, the prediction is certified on the whole box. Training with these bounds in the loss produces networks for which they are tight enough to certify (Gowal et al., 2018). Interval arithmetic and SMT solvers are also the tools used to check the neural Lyapunov functions of Unit 16.

:::fig ibp
A box of inputs pushed through a small ReLU network: sampled images of the box against the boxes interval arithmetic computes, layer by layer.
:::
` },
      { id: 'exact', title: 'Exact verification and its cost', body: T`
A ReLU network is piecewise affine (Unit 2), so a question such as "is $g(x)>0$ for every $x$ in the box?" can be answered exactly.

:::thm Proposition | a mixed-integer encoding of the ReLU
Suppose $l\le z\le u$ with $l<0<u$. Then $y=\max(0,z)$ if and only if there is $a\in\{0,1\}$ with
$$\underbrace{y\ge0,\quad y\ge z}_{y\ \ge\ \mathrm{ReLU}(z)},\quad\underbrace{y\le u\,a,\quad y\le z-l(1-a)}_{a=1:\ y=z;\quad a=0:\ y=0}.$$
:::

:::proof Proof
If $a=1$ the constraints give $y=z$ and $z\ge0$. If $a=0$ they give $y=0$ and $z\le0$. So the feasible $y$ is $\max(0,z)$ whatever the sign of $z$, and $z=0$ is allowed by both.
:::

Encoding every ReLU this way, with bounds $l,u$ from interval propagation, turns verification into a mixed-integer linear program that is solved exactly (Tjeng, Xiao and Tedrake, 2019). Only the **unstable** units, those with $l<0<u$, need a binary variable; the others are linear on the whole box.

:::thm Theorem | verification is NP-complete
Deciding whether a ReLU network satisfies a linear property on a polytope of inputs is NP-complete (Katz, Barrett, Dill, Julian and Kochenderfer, 2017).
:::

So complete verifiers take exponential time in the worst case, about $2^k$ for $k$ unstable units. Practical verifiers combine cheap sound bounds, intervals or linear relaxations, with branching on the unstable units, and stop as soon as the bounds settle the question. For smooth activations such as tanh, as in neural Lyapunov functions, SMT solvers over the real numbers play the role of the mixed-integer program.

:::fig unstable
A random ReLU network and a box of radius $\varepsilon$ around a point: the number of unstable units, and so the size of the exact search, as the box grows.
:::

:::table verifiers
` },
      { id: 'closedloop', title: 'Verifying learned systems', body: T`
Units 16 to 18 meet here. A learned controller $\pi_\theta$ and a learned certificate $V_\theta$ or $h_\theta$ are worth something only after a check of statements such as

$$\forall x\in\underbrace{\{V_\theta\le c\}}_{\text{candidate region}},\ \|x\|\ge r:\qquad\underbrace{\nabla V_\theta(x)\cdot f\bigl(x,\pi_\theta(x)\bigr)<0}_{V_\theta\text{ decreases along the closed loop}},$$

which says that the closed loop loses energy everywhere on the certified region. This is the same kind of question as robustness, a statement about every point of a region, and it is answered by the same tools. Sound bounds, from intervals or linear relaxations, prove it on pieces of the region. Complete solvers, mixed-integer programs for ReLU networks and SMT solvers for smooth ones, decide it or return a counterexample, a point where the condition fails. Counterexample-guided training adds those points to the training set and repeats.

:::clip u18-lyap
Watch trajectories cross the level sets of a Lyapunov function inward.
:::

Two cautions. A proof is about the model $f$, not the physical system, so uncertainty in the dynamics, delays and measurement errors call for robust versions of the conditions. And the proof covers the region that was checked, with the tolerance the solver uses, and nothing outside it.
` },
    ],
    demos: ['attack'],
    takeaways: [
      T`For a linear classifier the distance to the boundary in $\ell_p$ is $f(x)/\|w\|_q$; in high dimension $\ell_\infty$ perturbations are cheap.`,
      'A margin $m$ and a Lipschitz constant $L$ certify a radius $m/L$; the product of spectral norms bounds $L$ but can be far too large.',
      'Interval bound propagation is sound and cheap, and loosens with depth.',
      'A ReLU is exactly a few linear constraints with one binary variable, so verification is a mixed-integer program, and it is NP-complete.',
      'Learned controllers and learned Lyapunov or barrier functions are checked by the same sound bounds and complete solvers.'],
    read: [['albarghouthi', 'A short book that covers this unit, from adversarial examples to complete verification.'], ['szegedy14', 'Adversarial examples discovered.'], ['goodfellow15', 'The fast gradient sign method and the linear explanation.'],
      ['madry18', 'Adversarial training as a min-max problem.'], ['tsuzuku18', 'Lipschitz margins.'], ['scaman18', 'Lipschitz constants of networks are hard to compute.'], ['gowal18', 'Interval bound propagation for training.'], ['tjeng19', 'Exact verification by mixed-integer programming.'], ['katz17', 'Reluplex, and NP-completeness.']],
    watch: [],
  });
})();
