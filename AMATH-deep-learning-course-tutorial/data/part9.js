/* Part IX: neural network families, beyond the published outline. One unit for each major family, going deeper than
   the single sections of Unit 15: convolutional networks, recurrent networks and state space models, transformers,
   graph neural networks, and neural operators. */
(() => {
  'use strict';
  const App = window.App, T = String.raw;
  App.parts.push({ id: 'families', n: 'IX', title: 'Neural network families', beyond: true,
    outline: 'Not in the published outline. One chapter for each major family of networks: what it builds in, what it can represent, how it trains, and where it provably fails',
    blurb: 'Convolutional networks, recurrent networks and state space models, transformers, graph neural networks and neural operators, each studied in depth.' });

  /* ------------------------------------------------------------------ 30 */
  App.units.push({
    id: 'convnets', n: 30, part: 'families', minutes: 85,
    title: 'Convolutional networks',
    blurb: 'Convolution builds two facts about signals and images into a network: nearby inputs belong together, and a pattern means the same wherever it appears. This unit looks at what that buys and what it costs: filters as frequency responses, receptive fields that grow with depth but concentrate in the middle, strides that alias, stability to small deformations, other symmetry groups, and a provable gain in sample efficiency.',
    goals: [
      'Diagonalize a convolution with the discrete Fourier transform and read a filter as a frequency response.',
      'Compute the receptive field of a stack of layers with strides and dilations, and show that the effective receptive field grows only like the square root of the depth.',
      'Explain how a stride aliases high frequencies, and why blurring before subsampling restores approximate shift invariance.',
      'State what the scattering transform guarantees, and explain why the modulus of the Fourier transform is not enough.',
      'Prove that the linear maps commuting with a group action are group convolutions, and state the sample-efficiency gap between convolutional and fully connected networks.'],
    sections: [
      { id: 'fourier', title: 'Convolutions are diagonal in the Fourier basis', body: T`
Unit 15 showed that the linear maps commuting with cyclic shifts are exactly the convolutions. Their common eigenvectors explain much of what convolutional networks do.

:::clip conv-fourier
Watch a blur filter act on three waves one at a time, then on their sum.
:::

Index signals by $\mathbb Z_n$ as in Unit 15, and let $\omega=e^{2\pi i/n}$. The **discrete Fourier transform** of $x\in\mathbb C^n$ is $\hat x_k=\sum_jx_j\,\omega^{-jk}$ for $k\in\mathbb Z_n$, with inverse $x_j=\frac1n\sum_k\hat x_k\,\omega^{jk}$.

:::thm Theorem | the convolution theorem
For a filter $w$ and a signal $x$ in $\mathbb C^n$,
$$\underbrace{\widehat{w*x}_k}_{\substack{\text{output at}\\\text{frequency }k}}=\underbrace{\hat w_k}_{\substack{\text{frequency}\\\text{response}}}\ \underbrace{\hat x_k}_{\substack{\text{input at}\\\text{frequency }k}},\qquad k\in\mathbb Z_n.$$
Equivalently, the Fourier vectors $\varphi^{(k)}_j=\omega^{jk}$ are eigenvectors of every convolution, $w*\varphi^{(k)}=\hat w_k\,\varphi^{(k)}$, and the Fourier matrix diagonalizes every circulant matrix.
:::

:::proof Proof
$(w*\varphi^{(k)})_j=\sum_lw_l\,\omega^{(j-l)k}=\omega^{jk}\sum_lw_l\,\omega^{-lk}=\hat w_k\,\varphi^{(k)}_j$. Expanding $x=\frac1n\sum_k\hat x_k\varphi^{(k)}$ and using linearity gives $w*x=\frac1n\sum_k\hat w_k\hat x_k\varphi^{(k)}$, whose transform is $\hat w_k\hat x_k$.
:::

So a filter is described completely by its **frequency response** $k\mapsto\hat w_k$. A filter with positive weights summing to 1, such as $(\frac14,\frac12,\frac14)$, has $\hat w_0=1$ and $|\hat w_k|<1$ at other frequencies: it is a **low-pass** filter, which keeps slow variation and damps fast oscillation. A difference filter such as $(1,-1)$ has $\hat w_0=0$: it is **high-pass**, blind to constants and sensitive to edges. The figure under Play lets you design filters and watch their responses.

Three consequences:

- **Stacking linear filters multiplies their responses.** $L$ layers with the same filter have the response $\hat w_k^{\,L}$. Without nonlinearities a deep convolutional network is a single convolution, whose filter is the $L$-fold convolution of the layer filters.
- **A pointwise nonlinearity moves energy between frequencies.** Squaring $\cos(2\pi kj/n)$ gives $\frac12+\frac12\cos(4\pi kj/n)$: frequency $k$ becomes frequencies $0$ and $2k$. The modulus of a complex band-pass output does the same, moving its energy to low frequencies; this is the mechanism of the scattering transform in Section 30.4.
- **Training selects frequencies.** For full-width linear convolutional networks of depth $L$, gradient descent converges to a linear predictor associated with an $\ell_{2/L}$ bridge penalty on its Fourier coefficients, a penalty that for $L\ge2$ favors predictors with few active frequencies, while linear fully connected networks of any depth converge to the hard-margin support vector machine (Gunasekar, Lee, Soudry and Srebro, 2018). This is the implicit bias of Unit 20, shaped by the architecture.
` },
      { id: 'receptive', title: 'Receptive fields, theoretical and effective', body: T`
Unit 15 counted the **receptive field** of $L$ layers with filters of width $k$: each output depends on $(k-1)L+1$ inputs. Strides and dilations change the count.

:::thm Proposition | the receptive field of a stack
Let layer $\ell=1,\dots,L$ have filter width $k_\ell$, dilation $d_\ell$ (its taps are $d_\ell$ entries apart) and stride $s_\ell$. One output of layer $L$ depends on
$$\underbrace{r_L}_{\substack{\text{receptive}\\\text{field}}}=1+\sum_{\ell=1}^{L}\underbrace{(k_\ell-1)\,d_\ell}_{\substack{\text{span of}\\\text{layer }\ell}}\ \underbrace{\prod_{m<\ell}s_m}_{\substack{\text{inputs per entry}\\\text{of layer }\ell-1}}$$
consecutive inputs.
:::

:::proof Proof
Neighboring entries of layer $\ell-1$ are $J_{\ell-1}=\prod_{m<\ell}s_m$ input positions apart. An output of layer $\ell$ reads $k_\ell$ entries of layer $\ell-1$ spaced $d_\ell$ apart, which cover $(k_\ell-1)d_\ell+1$ consecutive entries, so it extends the receptive field of a single entry by $(k_\ell-1)d_\ell J_{\ell-1}$ input positions. Start from $r_0=1$ and add.
:::

Strides of 2 make the field grow geometrically with depth, at the price of aliasing (Section 30.3). **Dilated convolutions** do it without a stride: with $k_\ell=2$ and $d_\ell=2^{\ell-1}$, $r_L=2^L$, which is how WaveNet covers thousands of audio samples (van den Oord et al., 2016).

The receptive field says which inputs *can* affect an output, not how much they do. In a linear network with filter $w$ in every layer, the output is $y=w^{*L}*x$, so the influence of input $i-j$ on output $i$ is the entry $(w^{*L})_j$ of the $L$-fold convolution of the filter. For filters with nonnegative weights summing to 1 this is the distribution of a sum of $L$ independent random offsets, and the central limit theorem takes over.

:::thm Proposition | the effective receptive field grows like the square root of the depth
Let every layer use a filter $w$ on $\{0,\dots,k-1\}$ with $w_j\ge0$, $\sum_jw_j=1$, mean $\mu=\sum_jjw_j$ and variance $\sigma^2=\sum_j(j-\mu)^2w_j>0$. Then $p_L=w^{*L}$ is a probability distribution on $\{0,\dots,(k-1)L\}$ with mean $L\mu$ and variance $L\sigma^2$, and for every $c>1$
$$\underbrace{\sum_{|j-L\mu|\ge c\sigma\sqrt L}p_L(j)}_{\text{weight outside a window of width }2c\sigma\sqrt L}\le\frac1{c^2}.$$
So at least $1-1/c^2$ of the influence comes from a window whose share of the receptive field, $2c\sigma\sqrt L/\bigl((k-1)L+1\bigr)$, shrinks like $1/\sqrt L$.
:::

:::proof Proof
$p_L$ is the distribution of $J_1+\dots+J_L$ with $J_1,\dots,J_L$ independent and distributed according to $w$, since the convolution of two distributions is the distribution of the sum. Means and variances of independent variables add, and Chebyshev's inequality bounds the probability of a deviation of at least $c\sigma\sqrt L$ from the mean by $1/c^2$.
:::

Luo, Li, Urtasun and Zemel (2016) observed the same in trained networks: the **effective receptive field** is close to Gaussian and occupies only a fraction of the theoretical one. Nonlinearities, skip connections and training change its shape, but the counting behind it survives: many paths through the middle of the field, few through its edges.

:::fig receptive
The weight that input $i-j$ has on output $i$ after $L$ layers, with the theoretical receptive field and the window that holds 90% of the weight; and how both widths grow with depth.
:::
` },
      { id: 'aliasing', title: 'Strides, pooling and aliasing', body: T`
A **stride** keeps every $s$-th output. On $\mathbb Z_n$ with $s$ dividing $n$, write $(D_sx)_j=x_{sj}$ for $j\in\mathbb Z_{n/s}$.

:::thm Proposition | subsampling folds frequencies
For $x\in\mathbb C^n$ and $m=n/s$,
$$\underbrace{\widehat{D_sx}_k}_{\substack{\text{transform}\\\text{on }\mathbb Z_m}}=\frac1s\sum_{r=0}^{s-1}\underbrace{\hat x_{k+rm}}_{\substack{\text{frequencies that}\\\text{land on }k}},\qquad k\in\mathbb Z_m.$$
So the input frequencies $k,k+m,\dots,k+(s-1)m$ become indistinguishable after subsampling. $D_s$ commutes with shifts by multiples of $s$, $D_sS^s=SD_s$, but not with a shift by one sample.
:::

:::proof Proof
Insert $x_{sj}=\frac1n\sum_{q\in\mathbb Z_n}\hat x_q\,\omega^{sjq}$ into $\widehat{D_sx}_k=\sum_{j\in\mathbb Z_m}x_{sj}e^{-2\pi ijk/m}$. Since $\omega^{s}=e^{2\pi i/m}$, the sum over $j$ is $m$ when $q\equiv k\pmod m$ and $0$ otherwise, which leaves $\frac mn\sum_{q\equiv k}\hat x_q$. For the shifts, $(D_sS^sx)_j=x_{sj-s}=x_{s(j-1)}=(SD_sx)_j$.
:::

This is **aliasing**: a pattern that oscillates faster than the new sampling rate can follow reappears as a slower one. If $x$ is band-limited, with $\hat x_q=0$ unless $q$, taken in $(-\frac n2,\frac n2]$, satisfies $|q|<\frac m2$, then at most one term of the sum is nonzero, and $x$ together with all its shifts can be recovered from $D_sx$: this is the discrete sampling theorem. A strided convolution or a strided max pool ignores it. Its output can change a great deal when the input moves by one pixel, and a classifier built from such layers is invariant only to shifts by the product of its strides. Zhang (2019) restored much of the lost shift invariance by blurring before subsampling, that is, applying a low-pass filter where the stride is taken, and found that this improved accuracy and stability as well.

:::fig aliasing
A cosine of frequency $f$ on 64 samples, blurred or not, then subsampled with stride $s$: the kept samples lie on a slower cosine. The blur's frequency response shows which frequencies it lets through to be folded.
:::

Average pooling with a stride is a box filter followed by subsampling, so it aliases less than keeping single samples. Max pooling is nonlinear: it creates new frequencies before the stride folds them, so its aliasing is harder to predict.

:::table cnn-layers
` },
      { id: 'scattering', title: 'Stability to deformations: the scattering transform', body: T`
Translation invariance is not what recognition needs. A digit drawn slightly larger, or a voice slightly faster, is a small **deformation** $L_\tau x(u)=x(u-\tau(u))$ of the original, with $\tau$ a smooth displacement field. A good representation $\Phi$ should change by an amount proportional to the size of the deformation, measured by $\|\nabla\tau\|_\infty$ rather than by $\|\tau\|_\infty$, so that a translation, a constant $\tau$, costs nothing.

The modulus of the Fourier transform, $\Phi(x)=|\hat x|$, is translation-invariant but not stable. A dilation $\tau(u)=\epsilon u$ moves frequency $\xi$ by about $\epsilon|\xi|$, a large shift at high frequencies. Once it exceeds the width of a spectral peak, $|\hat x|$ and $|\widehat{L_\tau x}|$ no longer overlap, however small $\epsilon$ is.

Wavelets cure this by averaging the Fourier modulus over bands whose width grows in proportion to their frequency. Let $\psi$ be a band-pass **wavelet**, $\psi_j(u)=2^{-j}\psi(2^{-j}u)$ its dilations, and $\phi_J$ an averaging filter at scale $2^J$. The **scattering transform** cascades wavelet filters and moduli:
$$\underbrace{S_Jx}_{\text{scattering coefficients}}=\Bigl(\underbrace{x*\phi_J}_{\text{order }0},\ \underbrace{|x*\psi_{j_1}|*\phi_J}_{\text{order }1},\ \underbrace{\bigl||x*\psi_{j_1}|*\psi_{j_2}\bigr|*\phi_J}_{\text{order }2},\ \dots\Bigr).$$
It is a convolutional network whose filters are fixed wavelets, whose nonlinearity is the modulus, and whose outputs are averaged at every layer.

:::thm Theorem | Mallat 2012
With wavelets satisfying a Littlewood–Paley condition, the scattering transform is nonexpansive, $\|S_Jx-S_Jy\|\le\|x-y\|$; it becomes translation-invariant as the averaging scale $2^J$ grows; and it is Lipschitz continuous to the action of $C^2$ diffeomorphisms: $\|S_JL_\tau x-S_Jx\|$ is at most a constant, which depends on $x$ through a scattering norm, times the size of the deformation, measured by $2^{-J}\|\tau\|_\infty$, by $\|\nabla\tau\|_\infty$ up to a logarithmic factor, and by the Hessian $\|H\tau\|_\infty$ (Mallat, 2012).
:::

:::proof Why it is nonexpansive
The Littlewood–Paley condition, $|\hat\phi_J(\xi)|^2+\sum_{j<J}|\hat\psi_j(\xi)|^2\le1$ for every frequency $\xi$, makes the wavelet transform $Wx=\bigl(x*\phi_J,(x*\psi_j)_{j<J}\bigr)$ a contraction by Plancherel's theorem: $\|Wx\|^2$ is the integral of $|\hat x(\xi)|^2$ against a weight at most 1. The modulus is 1-Lipschitz, $\bigl||a|-|b|\bigr|\le|a-b|$, so the layer that outputs $x*\phi_J$ and passes the moduli $|x*\psi_j|$ on is a contraction too. Each layer applies the same contraction to what it receives, so the outputs of the first $m$ layers together with the inputs of layer $m+1$ form a contraction of $x$ for every $m$, and letting $m\to\infty$ gives the bound.
:::

The figure below dilates an oscillating burst and compares the two representations.

:::fig deform
A burst oscillating at frequency $\xi$, dilated by the factor $1+\epsilon$: its Fourier modulus moves away from the original's, while the first-order scattering coefficients change in proportion to $\epsilon$.
:::

A trained convolutional network is not guaranteed to be stable; the adversarial examples of Unit 18 are small perturbations with large effects. What scattering shows is that local filters, a contractive nonlinearity and averaging are enough to make stability possible. Mallat's construction extends from translations to compact Lie groups such as rotations.
` },
      { id: 'groups', title: 'Other symmetries, and what convolution buys', body: T`
Translations are one group among many. Rotations of an image, permutations of a set, or the rotations and reflections of a molecule call for networks that respect them. On a finite group $G$, a signal is a function $f:G\to\mathbb R$, the group acts by $(\lambda_gf)(h)=f(g^{-1}h)$, and the **group convolution** of $f$ with a filter $\psi$ is
$$\underbrace{(f\star\psi)(g)}_{\text{response at }g}=\sum_{h\in G}f(h)\,\underbrace{\psi(h^{-1}g)}_{\text{filter moved by }h}.$$

:::clip conv-groups
Watch the output of a group convolution turn with its input.
:::

:::thm Theorem | equivariant linear maps are group convolutions
A linear map $L:\mathbb R^G\to\mathbb R^G$ commutes with the action, $L\lambda_g=\lambda_gL$ for all $g\in G$, if and only if $Lf=f\star\psi$ for some $\psi$, namely $\psi=L\delta_e$.
:::

:::proof Proof
Let $\delta_h$ be the indicator of $h$, so that $\delta_h=\lambda_h\delta_e$ and $f=\sum_hf(h)\delta_h$. If $L$ commutes with the action, $Lf=\sum_hf(h)\lambda_hL\delta_e=\sum_hf(h)\lambda_h\psi$, and $(\lambda_h\psi)(g)=\psi(h^{-1}g)$, which is the group convolution. Conversely, substituting $h=gh'$, $(\lambda_gf\star\psi)(g')=\sum_hf(g^{-1}h)\psi(h^{-1}g')=\sum_{h'}f(h')\psi(h'^{-1}g^{-1}g')=(f\star\psi)(g^{-1}g')$.
:::

For $G=\mathbb Z_n$ this is the theorem of Unit 15. Cohen and Welling (2016) built **group equivariant convolutional networks** in this way for the group generated by translations, rotations by 90° and reflections of the pixel grid: the first layer lifts an image to a function on the group, the later layers are group convolutions, and pooling over rotations at the end gives invariance. Kondor and Trivedi (2018) proved the converse in general: for the action of a compact group, a layer of a feedforward network is equivariant if and only if it is a generalized convolution. Convolution is not one way of building in equivariance; under natural conditions it is the only way.

Building in a symmetry pays off in samples, and the gain can be proved.

:::thm Theorem | Li, Zhang and Arora 2021
There is a distribution of inputs in $\mathbb R^d$ and a family of labeling functions such that a simple convolutional network trained by gradient descent learns them from $O(1)$ samples, while every learning algorithm that is equivariant under orthogonal transformations of the input needs $\Omega(d^2)$ samples. Fully connected networks trained from a rotation-invariant initialization by gradient descent, Adam and similar methods are such algorithms. Even for a single fixed target the gap is $O(1)$ against $\Omega(d^2/\varepsilon)$ samples for error $\varepsilon$.
:::

The argument is a symmetrization. An algorithm that is equivariant under rotations of $\mathbb R^d$ returns the rotated predictor when trained on rotated data, so its error on a task equals its error on every rotated copy of the task: it cannot use the coordinates. A convolutional network does use them, since it treats them as positions on a grid, and the task rewards exactly that information. Du, Wang, Zhai, Balakrishnan, Salakhutdinov and Singh (2018) gave a matching upper bound from the other side: the number of samples needed to estimate a convolutional filter grows linearly with the size of the filter, its intrinsic dimension, rather than with the dimension of the input. Convolutional networks are still universal (Zhou, 2020; Unit 15): the architecture shrinks the class without losing anything in the limit, and shrinks it in the direction the data reward.
` },
    ],
    demos: ['filterlab'],
    takeaways: [
      'Convolutions are diagonal in the Fourier basis: a filter is a frequency response, and stacking linear filters multiplies their responses.',
      T`The receptive field grows linearly with depth, or exponentially with strides or dilations, but the effective receptive field of stacked averaging filters grows only like $\sqrt L$.`,
      'A stride folds high frequencies onto low ones, so strided layers are invariant only to shifts by the stride; blurring before subsampling restores much of the lost invariance.',
      'The Fourier modulus is translation-invariant but unstable to deformations; the scattering transform, a cascade of wavelet filters and moduli, is invariant, nonexpansive and stable.',
      T`The linear maps that commute with a group action are group convolutions, and building a symmetry in can cut the samples needed from order $d^2$ to a constant.`],
    read: [['gdl', 'Grids and groups: convolution as the equivariant linear layer, and group convolutions.'], ['mallat12', 'The scattering transform: invariance to translations and stability to deformations.'], ['luo16', 'The effective receptive field of trained networks.'], ['zhang19shift', 'Aliasing in strided layers, and anti-aliasing by blurring.'], ['cohen16', 'Group equivariant convolutional networks.'], ['kondor18', 'For compact groups, convolution is necessary and sufficient for equivariance.'], ['li21cnn', 'A provable sample-efficiency gap between convolutional and fully connected networks.'], ['du18cnn', 'How many samples a convolutional filter needs.'], ['zhou20', 'Universality of deep convolutional networks.'], ['gunasekar18conv', 'The implicit bias of gradient descent on linear convolutional networks.'], ['wavenet16', 'WaveNet: dilated causal convolutions for audio.'], ['prince', 'Chapter 10: convolutional networks.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 31 */
  App.units.push({
    id: 'sequence', n: 31, part: 'families', minutes: 90,
    title: 'Recurrent networks and state space models',
    blurb: 'A recurrent network is a dynamical system driven by its input. What can such a system compute, and what can it remember? This unit covers gated recurrences, Turing completeness and its fine print, linear recurrences as convolutions and the exponential cost of long memory, and the state space models built around that cost, HiPPO, S4, Mamba and the LRU, which train in parallel and run as recurrences.',
    goals: [
      'Write the GRU and LSTM updates and identify the paths along which their gradients need not vanish.',
      'Encode a stack in one number, and explain why recurrent networks with exact rational states are Turing complete while finite-precision ones are finite automata.',
      T`Prove that a linear recurrence is a causal convolution with kernel $CA^kB$, and explain the curse of memory.`,
      'Derive the HiPPO memory, and describe how S4, Mamba and the LRU build on it and how the discretization step controls what is remembered.',
      'Prove that a linear recurrence can be computed by a parallel scan in logarithmic depth.'],
    sections: [
      { id: 'gates', title: 'Gates and gradient paths', body: T`
Unit 15 found that in a plain recurrent network $h_t=\sigma(Wh_{t-1}+Ux_t+b)$ the gradient across $k$ steps behaves like $(\gamma\|W\|)^k$. Training such a network by **backpropagation through time** unrolls it into a deep network with shared weights. For a loss $\sum_t\ell_t(h_t)$,
$$\underbrace{\frac{\partial}{\partial W}\sum_{t=1}^T\ell_t}_{\text{gradient}}=\sum_{t=1}^T\ \sum_{s=1}^{t}\underbrace{\frac{\partial\ell_t}{\partial h_t}}_{\substack{\text{error}\\\text{at }t}}\ \underbrace{\frac{\partial h_t}{\partial h_s}}_{\substack{\text{carried back}\\t-s\text{ steps}}}\ \underbrace{\frac{\partial^+h_s}{\partial W}}_{\substack{\text{direct}\\\text{effect at }s}},$$
where $\partial^+$ is the derivative with $h_{s-1}$ held fixed. The terms with long lags $t-s$ vanish or explode with the products $\partial h_t/\partial h_s$. Two remedies are standard: **truncated** backpropagation keeps only lags up to a window, which caps the memory that can be learned, and **gradient clipping** rescales the gradient when its norm is too large (Pascanu, Mikolov and Bengio, 2013).

:::clip rnn-gates
Watch a gradient travel back through ten steps, with and without a gate.
:::

Gates change the products themselves. The **gated recurrent unit** (Cho et al., 2014) computes an update gate $z_t$ and a reset gate $r_t$, both in $(0,1)^m$, from $h_{t-1}$ and $x_t$, and sets
$$\underbrace{h_t}_{\text{new state}}=\underbrace{(1-z_t)\odot h_{t-1}}_{\text{keep}}+\underbrace{z_t\odot\tanh\bigl(W(r_t\odot h_{t-1})+Ux_t\bigr)}_{\text{write}}.$$

:::thm Proposition | the identity path of a gate
In the GRU, $\dfrac{\partial h_t}{\partial h_{t-1}}=\mathrm{diag}(1-z_t)+E_t$, where every term of $E_t$ contains a factor $z_t$ or a derivative of $z_t$. If along a stretch of steps the update gates are near 0 and insensitive to the state, then $\partial h_t/\partial h_s\approx\prod_{u=s+1}^t\mathrm{diag}(1-z_u)\approx I$, and the gradient travels back without decay. The memory cell of the LSTM has the same structure, with $\mathrm{diag}(f_t)$ in place of $\mathrm{diag}(1-z_t)$.
:::

:::proof Proof
Differentiate the update by the product rule. The keep term gives $\mathrm{diag}(1-z_t)$ plus $-\mathrm{diag}(h_{t-1})\,\partial z_t/\partial h_{t-1}$. The write term is multiplied by $z_t$, and differentiating the gate in it adds $\mathrm{diag}(\tilde h_t)\,\partial z_t/\partial h_{t-1}$, where $\tilde h_t$ is the tanh term. So every part of $E_t$ contains $z_t$ or $\partial z_t/\partial h_{t-1}$.
:::

A gate lets the network decide from its input when to remember and when to overwrite. Section 31.4 shows that the state space models behind recent long-sequence architectures are linear recurrences with exactly such input-dependent gates.
` },
      { id: 'computation', title: 'What a recurrent network can compute', body: T`
A recurrent network reads a sequence of any length with one fixed set of weights, so the natural comparison is with machines: finite automata, stack machines, Turing machines.

:::thm Theorem | Siegelmann and Sontag 1995
Recurrent networks with rational weights and the saturated linear activation $\sigma(t)=\min(1,\max(0,t))$ can simulate every Turing machine; multi-stack machines are simulated in real time, each machine step taking a bounded number of network steps. A fixed network of about a thousand units computes a universal partial recursive function (Siegelmann and Sontag, 1995).
:::

The proof stores unbounded memory in the digits of a rational state. Here is its central trick.

:::thm Proposition | a stack in one number
Encode a stack of bits $b_1$ (the top), $b_2,\dots,b_m$ as $q=\sum_{i=1}^m(2b_i+1)\,4^{-i}\in[0,1)$, and the empty stack as $q=0$. Then
$$\underbrace{\mathrm{top}=\sigma(4q-2)}_{\text{read}},\qquad\underbrace{q\mapsto\tfrac q4+\tfrac{2b+1}4}_{\text{push }b},\qquad\underbrace{q\mapsto4q-2\,\mathrm{top}-1}_{\text{pop}},\qquad\underbrace{\sigma(4q)=\mathbf 1[\text{nonempty}]}_{\text{test}}.$$
Each operation is an affine map followed by $\sigma$, so a recurrent network of saturated linear units performs it in one or two steps.
:::

:::proof Proof
The base-4 digits of $q$ are $2b_i+1\in\{1,3\}$. If $b_1=1$ then $q\in[\frac34,1)$ and $4q-2\in[1,2)$; if $b_1=0$ then $q\in[\frac14,\frac12)$ and $4q-2\in[-1,0)$. So $\sigma(4q-2)=b_1$. Pushing prepends the digit $2b+1$ and shifts the other digits one place; popping multiplies by 4 and removes the leading digit $2b_1+1$. A nonempty stack has $q\ge\frac14$, so $\sigma(4q)=1$, while $\sigma(0)=0$.
:::


:::clip rnn-stack
Watch three pushes, a read and a pop act on a single number.
:::

Two stacks and a finite control make a Turing machine, so the network is universal. The fine print is precision: a stack of depth $m$ occupies $2m$ bits of $q$, so the state must be exact and unbounded. With finite precision the picture changes completely.

:::thm Proposition | finite precision means finite automata
If each of the $m$ units of a recurrent network is stored with $b$ bits, the network is a finite automaton with at most $2^{bm}$ states. In particular it cannot decide, for every $n$, whether its input is $a^nb^n$.
:::

:::proof Proof
The state after each step is one of at most $N=2^{bm}$ values and is determined by the previous state and the current input: this is a deterministic finite automaton. Suppose it accepted exactly the strings $a^nb^n$. Among the states reached after reading $a^1,a^2,\dots,a^{N+1}$, two coincide, after $a^i$ and $a^j$ with $i\ne j$. Reading $b^i$ next then leads to the same state from both, so $a^jb^i$ is accepted along with $a^ib^i$, a contradiction.
:::

Turing completeness is a statement about exact arithmetic, not about trained networks. Practical networks live in between, and the useful question about them is not what they could compute with exact arithmetic but what they can remember and learn: the subject of the rest of this unit.
` },
      { id: 'memory', title: 'Linear recurrences and the curse of memory', body: T`
Drop the nonlinearity. A **linear recurrence** with state $h_t\in\mathbb R^m$ reads
$$\underbrace{h_t=Ah_{t-1}+Bx_t}_{\text{state update}},\qquad\underbrace{y_t=Ch_t}_{\text{readout}},\qquad h_0=0.$$

:::thm Proposition | a linear recurrence is a convolution
$y_t=\sum_{k=0}^{t-1}K_k\,x_{t-k}$ with the kernel $K_k=CA^kB$. If $A=V\mathrm{diag}(\lambda_1,\dots,\lambda_m)V^{-1}$, then $K_k=\sum_{i=1}^mc_i\lambda_i^k$ with $c_i=(CV)_{:,i}(V^{-1}B)_{i,:}$: a sum of $m$ damped exponentials and oscillations.
:::

:::proof Proof
By induction, $h_t=\sum_{k=0}^{t-1}A^kBx_{t-k}$. With $A^k=V\mathrm{diag}(\lambda_1^k,\dots,\lambda_m^k)V^{-1}$, $CA^kB=\sum_i(CV)_{:,i}\lambda_i^k(V^{-1}B)_{i,:}$.
:::

So a linear recurrent network is a causal convolution whose kernel must be a short sum of exponentials, and its memory is set by the eigenvalues. Stability needs $|\lambda_i|<1$, and then memory fades exponentially.

:::thm Proposition | exponential tails
If $|\lambda_i|\le\rho<1$ for all $i$, then $\sum_{k\ge T}|K_k|\le\dfrac{\rho^T}{1-\rho}\sum_i|c_i|$. So if the input at lag $T$ is to have weight $|K_T|\ge\tau$ with $\sum_i|c_i|\le M$, some eigenvalue must satisfy $|\lambda_i|\ge(\tau/M)^{1/T}\ge1-\log(M/\tau)/T$: within about $\log(M/\tau)/T$ of the unit circle.
:::

:::proof Proof
$|K_k|\le\sum_i|c_i|\rho^k$; sum the geometric series. For the second claim, $\tau\le|K_T|\le M\max_i|\lambda_i|^T$, and $(\tau/M)^{1/T}=e^{-\log(M/\tau)/T}\ge1-\log(M/\tau)/T$.
:::

A target whose memory decays slowly, such as a power law $K_k\approx k^{-\alpha}$, can be matched by sums of exponentials only with many terms or with eigenvalues close to the unit circle, where training is slow and unstable. Li, Han, E and Li (2020) made this precise as the **curse of memory**: for linear recurrent networks learning linear functionals, a target with long memory needs a number of units, and causes a slowdown of gradient-descent training, that both grow exponentially with the memory. The figure below fits target memories with sums of exponentials.

:::fig memkernel
A target memory kernel and its best least-squares fit by $m$ decaying exponentials whose time constants reach at most $\tau_{\max}$, and how the error of the fit falls as $\tau_{\max}$ grows.
:::
` },
      { id: 'ssm', title: 'State space models: HiPPO, S4, Mamba', body: T`
**State space models** start in continuous time,
$$\underbrace{\dot h(t)=Ah(t)+Bu(t)}_{\text{state}},\qquad\underbrace{y(t)=Ch(t)+Du(t)}_{\text{output}},$$
and discretize with a step $\Delta$. Holding the input constant over each step, the zero-order hold, gives the recurrence $h_t=\bar Ah_{t-1}+\bar Bu_t$ with $\bar A=e^{\Delta A}$ and $\bar B=A^{-1}(e^{\Delta A}-I)B$. The step sets the time scale: an eigenvalue $a<0$ of $A$ becomes $e^{\Delta a}$, close to 1 when $\Delta$ is small.

What matters is the choice of $A$. **HiPPO** (Gu, Dao, Ermon, Rudra and Ré, 2020) asks the state to be the best polynomial summary of the whole past: at time $t$ it should hold the coefficients of the projection of the input on $[0,t]$ onto the polynomials of degree less than $N$, with the uniform weight on $[0,t]$.

:::thm Proposition | HiPPO-LegS
Let $g_n(s)=\sqrt{2n+1}\,P_n(2s/t-1)$, with $P_n$ the Legendre polynomials, which are orthonormal for the uniform probability measure on $[0,t]$, and let $c_n(t)=\frac1t\int_0^tu(s)\,g_n(s)\,ds$. Then
$$\underbrace{\frac d{dt}c(t)}_{\text{memory update}}=-\frac1t\,\underbrace{A\,c(t)}_{\text{reshuffle}}+\frac1t\,\underbrace{B\,u(t)}_{\text{new input}},$$
where
$$A_{nk}=\begin{cases}\sqrt{(2n+1)(2k+1)}&n>k\\n+1&n=k\\0&n<k\end{cases},\qquad B_n=\sqrt{2n+1},$$
and $\sum_{n<N}c_n(t)\,g_n$ is the best approximation of $u$ on $[0,t]$ by polynomials of degree less than $N$ in mean square.
:::

:::proof Proof
Differentiate $c_n(t)=\frac1t\int_0^tu(s)g_n(s)\,ds$, remembering that $g_n$ depends on $t$:
$$\dot c_n=-\frac{c_n}t+\frac{u(t)\,g_n(t)}t+\frac1t\int_0^tu(s)\,\partial_tg_n(s)\,ds.$$
At $s=t$, $g_n(t)=\sqrt{2n+1}\,P_n(1)=B_n$. With $x=2s/t-1$, $\partial_tg_n(s)=-\frac{\sqrt{2n+1}}t(1+x)P_n'(x)$. The identity $(1+x)P_n'=nP_n+\sum_{k<n}(2k+1)P_k$, which follows by adding $P_n'=\sum_{k<n,\ n-k\text{ odd}}(2k+1)P_k$ and $xP_n'=nP_n+P_{n-1}'$, turns the last integral into $-\frac1t\bigl(nc_n+\sum_{k<n}\sqrt{(2n+1)(2k+1)}\,c_k\bigr)$. Collecting terms gives the equation. The last claim is the projection property of an orthonormal basis.
:::

Discretized, HiPPO-LegS is a linear recurrence whose memory does not fade at a fixed rate but stretches with $t$: it remembers the whole past at a resolution set by $N$. The figure below runs it on signals and rebuilds the past from the $N$ numbers of the state.

:::fig hippo
A signal read once from left to right. At the time you choose, the $N$ numbers of the HiPPO-LegS state are all that is kept, and they rebuild the whole past as a polynomial of degree less than $N$.
:::

**S4** (Gu, Goel and Ré, 2022) uses the HiPPO matrix in a time-invariant system $\dot h=Ah+Bu$ with a learned step, trained as a convolution: the whole kernel $\bar K_k=C\bar A^k\bar B$, $k<L$, is computed at once, using a normal-plus-low-rank form of $A$ and a Cauchy kernel, and applied with the fast Fourier transform. It set the state of the art on every task of the Long Range Arena benchmark, including Path-X, of length 16,384, on which all earlier models had failed, and generated about 60 times faster than a transformer.

A time-invariant model applies the same kernel to every input, so it cannot choose what to remember. **Mamba** (Gu and Dao, 2023) makes $\Delta$, $B$ and $C$ functions of the current input. With a diagonal $A$ with negative entries, a large step $\Delta_t$ gives $\bar A_t\approx0$: the state is reset to the current input. A small step gives $\bar A_t\approx I$ and $\bar B_t\approx0$: the input is ignored and the state carried forward. This is the gate of Section 31.1, obtained from a discretization. The kernel now depends on the input, so the convolution route is closed; Mamba computes the recurrence with a hardware-aware parallel scan instead, in time linear in the sequence length, with about five times the inference throughput of transformers. The figure under Play compares the two kinds of model on a memory task.

The **linear recurrent unit** (Orvieto et al., 2023) starts from the plain recurrent network and asks what it lacks. Removing the nonlinearity from the recurrence, diagonalizing it with complex eigenvalues parameterized in the form $\exp(-e^{\nu_j}+i\theta_j)$, whose moduli stay below 1 for all parameter values, and normalizing the input so that eigenvalues near the unit circle do not blow up the state, it matches deep state space models on the Long Range Arena.
` },
      { id: 'scan', title: 'Training in parallel: the scan', body: T`
A nonlinear recurrence must be computed one step after another, which leaves parallel hardware idle during training. Linear recurrences need not be, even when, as in Mamba, their coefficients change with the input.

:::clip rnn-scan
Watch eight steps of a recurrence combine in three rounds.
:::

:::thm Proposition | linear recurrences are associative scans
For the recurrence $h_t=a_t\odot h_{t-1}+b_t$ with $a_t,b_t\in\mathbb R^m$ and elementwise products, represent step $t$ by the pair $(a_t,b_t)$, meaning the map $h\mapsto a_t\odot h+b_t$. Composition of such maps is
$$\underbrace{(a_2,b_2)\bullet(a_1,b_1)}_{\text{step 1, then step 2}}=(a_2\odot a_1,\ a_2\odot b_1+b_2),$$
an associative operation, and $h_t$ is the second entry of $(a_t,b_t)\bullet\dots\bullet(a_1,b_1)$ when $h_0=0$. All the states $h_1,\dots,h_T$ can therefore be computed with $O(T)$ operations in $O(\log T)$ parallel rounds.
:::

:::proof Proof
$a_2\odot(a_1\odot h+b_1)+b_2=(a_2\odot a_1)\odot h+(a_2\odot b_1+b_2)$, and composition of maps is associative. A parallel prefix computation, or scan, evaluates all prefixes of an associative product in $O(\log T)$ rounds: a first pass combines neighbors up a balanced tree, and a second pushes the partial products back down (Blelloch's algorithm), with $O(T)$ operations in total.
:::

Dense matrices $A_t$ work too, at $O(m^3)$ operations per combination instead of $O(m)$, which is one reason state space models use diagonal or structured matrices. A nonlinear recurrence $h_t=\tanh(Wh_{t-1}+Ux_t)$ has no such family: the composition of two of its steps is not a step of the same form, so its prefixes cannot be combined in advance.

:::table sequence-models

Attention takes the opposite route: it keeps every past token and compares them all, at quadratic cost. Unit 32 shows that a linear version of attention is again a linear recurrence, with a matrix as its state.
` },
    ],
    demos: ['recall'],
    takeaways: [
      'Backpropagation through time multiplies Jacobians along the sequence; gates add a nearly identity path that the network opens and closes from its input.',
      'With exact rational states recurrent networks are Turing complete, by storing stacks in the digits of a number; with finite precision they are finite automata.',
      T`A linear recurrence is a causal convolution with kernel $CA^kB$, a sum of exponentials: long memory needs eigenvalues near the unit circle or many units, which is the curse of memory.`,
      'HiPPO makes the state the Legendre coefficients of the whole past; S4 trains such systems as convolutions; Mamba makes the step depend on the input, and the step then acts as a gate.',
      'Linear recurrences, even with input-dependent coefficients, are associative scans, which train in logarithmic parallel depth.'],
    read: [['siegelmann95', 'Recurrent networks with rational weights simulate Turing machines in real time.'], ['li20memory', 'The curse of memory for linear recurrent networks: approximation and optimization.'], ['gu20hippo', 'HiPPO: online polynomial projections as a memory.'], ['gu22s4', 'S4: structured state spaces trained as convolutions.'], ['gu23mamba', 'Mamba: selective state spaces and the parallel scan.'], ['orvieto23', 'The linear recurrent unit: what plain recurrent networks need to match state space models.'], ['cho14', 'The gated recurrent unit.'], ['lstm97', 'The LSTM.'], ['pascanu13', 'Exploding and vanishing gradients, and gradient clipping.'], ['du18cnn', 'Sample complexity of convolutional and recurrent networks.'], ['goodfellow', 'Chapter 10: sequence modeling with recurrent networks.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 32 */
  App.units.push({
    id: 'transformers', n: 32, part: 'families', minutes: 95,
    title: 'Transformers',
    blurb: 'Self-attention is a kernel smoother whose kernel is computed from the data. This unit studies transformers as mathematical objects: attention as kernel regression and as associative memory, how positions enter, why pure attention collapses with depth and what residual connections and normalization do about it, how one layer can run a step of gradient descent on the examples in its context, and what transformers of bounded depth and precision provably cannot compute.',
    goals: [
      'Read softmax attention as a Nadaraya–Watson kernel smoother and as one update of a modern Hopfield network, and explain the role of the temperature.',
      'Prove that rotary position embeddings make attention scores depend only on relative positions.',
      'Prove that pure attention contracts tokens towards each other, and explain how skip connections and the placement of layer normalization keep deep transformers trainable.',
      'Construct a linear attention layer that performs one step of gradient descent on the examples in its context, and relate in-context learning to least squares.',
      'State what log-precision transformers of fixed depth cannot compute, what chain of thought adds, and why linear attention is a recurrence.'],
    sections: [
      { id: 'kernel', title: 'Attention as kernel smoothing', body: T`
Unit 15 defined self-attention: the output for a query $q$ is $\sum_j\alpha_jv_j$ with weights $\alpha_j\propto e^{q\cdot k_j/\sqrt{d_k}}$. Statisticians knew this estimator long before transformers.

The **Nadaraya–Watson estimator** predicts the value at a point $x$ from examples $(x_j,y_j)$ by $\hat f(x)=\sum_j\kappa(x,x_j)\,y_j\big/\sum_j\kappa(x,x_j)$, an average of the $y_j$ weighted by a kernel. Attention is this estimator with the kernel $\kappa(q,k)=e^{q\cdot k/\tau}$, queries and keys in the places of $x$ and $x_j$, and values in the place of $y_j$. When the keys have a common length, $\|k_j\|=r$,
$$\underbrace{e^{q\cdot k_j/\tau}}_{\text{dot-product kernel}}=\underbrace{e^{(\|q\|^2+r^2)/(2\tau)}}_{\text{the same for every }j}\ \underbrace{e^{-\|q-k_j\|^2/(2\tau)}}_{\text{Gaussian kernel}},$$
so the softmax weights are exactly those of a Gaussian kernel of width $\sqrt\tau$. The temperature $\tau$, equal to $\sqrt{d_k}$ in the standard scaling, plays the role of a bandwidth, with the bias–variance trade-off of the preliminaries (Unit P3): a high temperature averages many values, which costs bias, and a low one copies the value of the nearest key, which costs variance. As $\tau\to0$ attention becomes a hard maximum.

:::fig attnkernel
Keys at angles around a circle, each carrying a noisy value of a smooth function; attention with a query at angle $\theta$ is a kernel smoother. Change the inverse temperature and watch it move from averaging everything to copying the nearest key.
:::

Ramsauer et al. (2021) read the same formula as memory retrieval. Store patterns $k_1,\dots,k_n$ as the columns of $K$ and update a state $\xi$ by $\xi\mapsto K\,\mathrm{softmax}(\beta K^\top\xi)$. This is the update of a **modern Hopfield network**. It can store a number of patterns exponential in the dimension, retrieves a pattern in one update when the patterns are well separated, and has three kinds of fixed points: averages over all patterns, averages over a subset, and single patterns. One update is exactly an attention layer whose query is $\xi$ and whose keys and values are the stored patterns, so attention is one step of associative memory, and the inverse temperature $\beta$ decides whether it retrieves one memory or a blend.
` },
      { id: 'positions', title: 'Positions', body: T`
Attention is permutation-equivariant (Unit 15), so order must be put in. The original transformer added fixed sinusoids to the tokens. Many current models rotate queries and keys instead.

:::thm Proposition | rotary embeddings see only relative positions
Split $q,k\in\mathbb R^d$ into $d/2$ planes and let $R_m$ rotate plane $i$ by the angle $m\theta_i$. With $q_m=R_mq$ and $k_n=R_nk$ for tokens at positions $m$ and $n$,
$$\underbrace{q_m^\top k_n}_{\text{attention score}}=q^\top R_m^\top R_n\,k=\underbrace{q^\top R_{n-m}\,k}_{\text{depends on }n-m\text{ only}}.$$
:::

:::proof Proof
Rotations of the same plane compose by adding their angles, so $R_m^\top=R_{-m}$ and $R_{-m}R_n=R_{n-m}$ in each plane, and the planes do not interact.
:::


:::clip tf-rope
Watch the score stay fixed while both positions move, then change when only one does.
:::

This is **rotary position embedding** (Su et al., 2021): absolute positions are encoded, but only relative positions reach the scores. With frequencies $\theta_i=10000^{-2i/d}$ for $i=0,\dots,\frac d2-1$, the slowly rotating planes track long distances and the fast ones short distances. Su and co-authors show that the dependence between tokens decays as their relative distance grows, and that the scheme also gives linear attention (Section 32.5) a relative position encoding.
` },
      { id: 'depth', title: 'Depth: rank collapse, residuals and normalization', body: T`
Stack attention layers with nothing else and the tokens lose their identity. Write $\mathrm{diam}(X)=\max_{i,j}\|x_i-x_j\|$ for the spread of the rows $x_i$ of $X$.

:::thm Proposition | pure attention contracts tokens together
Let $P$ be an $n\times n$ row-stochastic matrix with all entries at least $\delta>0$, and $W$ a $d\times d$ matrix. Then
$$\underbrace{\mathrm{diam}(PXW)}_{\text{spread after one layer}}\le\underbrace{(1-n\delta)}_{<1}\,\|W\|\ \mathrm{diam}(X).$$
Softmax attention whose scores lie in $[-B,B]$ has $n\delta\ge e^{-2B}$. So $L$ attention layers with value matrices of norm at most $\gamma$ shrink the spread of the tokens by $\bigl(\gamma(1-e^{-2B})\bigr)^L$; when this factor is below 1, all tokens converge to one vector and $X$ to a matrix of rank one.
:::

:::proof Proof
For rows $i$ and $j$, $(PX)_i-(PX)_j=\sum_k(P_{ik}-P_{jk})x_k$. The coefficients sum to zero, and their positive and negative parts each sum to $s=1-\sum_k\min(P_{ik},P_{jk})\le1-n\delta$. So the difference is $s$ times the difference of two convex combinations of the rows, and its norm is at most $s\,\mathrm{diam}(X)$. Multiplying on the right by $W$ multiplies norms by at most $\|W\|$. If every score lies in $[-B,B]$, every softmax weight is at least $e^{-B}/(ne^B)$.
:::


:::clip tf-collapse
Watch eight tokens pass through six layers, with and without a skip connection.
:::

Dong, Cordonnier and Loukas (2021) showed that for pure attention the collapse is in fact doubly exponential in depth, and that skip connections and the fully connected sublayers are what prevent it. With a skip connection, $X\mapsto X+PXW$, the identity keeps the differences between tokens: this is the bi-Lipschitz argument of Unit 15 applied to attention.

:::fig rankcollapse
Random tokens passed through attention layers with random weights: how far apart the tokens stay, with and without skip connections, and the tokens themselves at the depth you choose.
:::

Normalization is the other half. A transformer layer adds an attention sublayer and a fully connected sublayer to the residual stream, and applies layer normalization either inside each residual branch, before the sublayer (**Pre-LN**), or after the addition (**Post-LN**, the original design). Xiong et al. (2020) showed that at initialization a Post-LN transformer has large expected gradients for the parameters near the output, which is why it needs a learning-rate warm-up, while a Pre-LN transformer has well-behaved gradients and trains without one. Layer normalization itself (Ba, Kiros and Hinton, 2016), $x\mapsto\gamma\odot(x-\bar x)/\mathrm{sd}(x)+\beta$, divides each token by the spread of its own entries.

:::table transformer-parts
` },
      { id: 'incontext', title: 'In-context learning', body: T`
A trained language model can pick up a task from examples in its prompt, with no change to its weights: **in-context learning**. Garg, Tsipras, Liang and Valiant (2022) made it measurable with prompts $(x_1,f(x_1),\dots,x_n,f(x_n),x_q)$, where $f$ is drawn from a class of functions and the model must predict $f(x_q)$. Transformers trained from scratch on such prompts learn unseen linear functions in context with performance comparable to the optimal least-squares estimator. They keep working under distribution shifts between training prompts and test prompts, and they also learn sparse linear functions, two-layer networks and decision trees in context, matching or beating task-specific learning algorithms.

How can a forward pass learn? One answer is that it can run a learning algorithm.

:::thm Proposition | one layer of linear attention is one step of gradient descent
Put each example in a token $z_i=(x_i,y_i)\in\mathbb R^{d+1}$ and the query in $z_q=(x_q,0)$. Use linear attention, without softmax, with a residual connection:
$$\underbrace{z_q\mapsto z_q+\frac1n\sum_{i=1}^n(W_Vz_i)\,(z_i^\top W_{KQ}z_q)}_{\text{one layer}},\qquad W_{KQ}=\begin{pmatrix}I_d&0\\0&0\end{pmatrix},\quad W_Vz=\begin{pmatrix}0\\\eta\,y\end{pmatrix}.$$
The last entry of the output is $\hat y_q=\frac\eta n\sum_iy_i\,x_i^\top x_q=w_1^\top x_q$, where $w_1$ is one step of gradient descent with step size $\eta$ from $w_0=0$ on the loss $L(w)=\frac1{2n}\sum_i(w^\top x_i-y_i)^2$.
:::

:::proof Proof
$z_i^\top W_{KQ}z_q=x_i^\top x_q$, and $W_Vz_i$ has $\eta y_i$ in its last entry and zeros elsewhere, so the last entry of the output is $0+\frac\eta n\sum_iy_ix_i^\top x_q$. On the other side, $\nabla L(0)=-\frac1n\sum_iy_ix_i$, so $w_1=-\eta\nabla L(0)=\frac\eta n\sum_iy_ix_i$.
:::


:::clip tf-icl
Watch each example in the prompt add its share to the prediction.
:::

von Oswald et al. (2023) extended the construction, with more layers carrying out more steps, and found that transformers trained on linear regression prompts learn to implement gradient descent in this way. Akyürek, Schuurmans, Andreas, Ma and Zhou (2023) proved by construction that transformers can implement gradient descent and closed-form ridge regression, and found that trained in-context learners closely match the predictors of gradient descent, ridge regression and least squares, moving between them as the depth and the noise change. With $k$ steps from 0 and a small enough step size, the prediction converges to the minimum-norm least-squares fit, the implicit bias of Unit 20. The figure under Play builds such layers and stacks them.

In language models a different mechanism has been found. An **induction head** is an attention head that completes patterns of the form $[A][B]\dots[A]\to[B]$: an earlier head copies information about each token's predecessor into it, and the induction head attends from the current token to earlier tokens whose predecessor matches it, and copies what followed them. Olsson et al. (2022) found that induction heads form at the same point in training as a sharp increase in in-context learning ability, visible as a bump in the training loss, and gave evidence, causal for small attention-only models and correlational for larger ones, that they may be the mechanism behind most in-context learning in large transformers.
` },
      { id: 'limits', title: 'What transformers cannot do, and linear attention', body: T`
Universality (Yun et al., 2020; Unit 15) concerns approximation on inputs of a fixed length by a network that may grow. On sequences of every length a fixed transformer is a fixed computation, and complexity theory applies.

- Hahn (2020) proved that self-attention cannot model periodic finite-state languages, such as parity, or hierarchical structure, unless the number of layers or heads grows with the length of the input.
- Merrill and Sabharwal (2023) showed that transformers whose numbers have $O(\log n)$ bits of precision on inputs of length $n$ can be simulated by constant-depth, logspace-uniform **threshold circuits**, the class $\mathsf{TC}^0$. So, unless $\mathsf L=\mathsf P$, they cannot solve linear equalities or decide membership in arbitrary context-free grammars. Constant depth is the price of parallelism: Unit 28 compiled circuits into networks, and here a network compiles into a shallow circuit.
- **Chain of thought**, letting the model write intermediate tokens before it answers, adds sequential steps. Merrill and Sabharwal (2024) showed that a logarithmic number of steps adds little, a linear number lets transformers recognize every regular language, and a polynomial number makes them recognize exactly the problems in $\mathsf P$.

The quadratic cost of attention has a classic way out: replace the exponential kernel by a product of feature maps, $e^{q\cdot k}\approx\phi(q)^\top\phi(k)$.

:::thm Proposition | causal linear attention is a recurrence
With $\mathrm{sim}(q,k)=\phi(q)^\top\phi(k)$ for a feature map $\phi:\mathbb R^{d_k}\to[0,\infty)^r$, causal attention $y_t=\sum_{s\le t}\mathrm{sim}(q_t,k_s)\,v_s\big/\sum_{s\le t}\mathrm{sim}(q_t,k_s)$ satisfies
$$\underbrace{S_t=S_{t-1}+\phi(k_t)\,v_t^\top}_{r\times d_v\text{ matrix state}},\qquad\underbrace{z_t=z_{t-1}+\phi(k_t)}_{\text{normalizer}},\qquad y_t=\frac{S_t^\top\phi(q_t)}{z_t^\top\phi(q_t)},$$
so each new token costs $O(rd_v)$ operations, whatever the length of the sequence.
:::

:::proof Proof
$\sum_{s\le t}\phi(q_t)^\top\phi(k_s)\,v_s^\top=\phi(q_t)^\top\sum_{s\le t}\phi(k_s)v_s^\top=\phi(q_t)^\top S_t$, and in the same way the denominator is $\phi(q_t)^\top z_t$.
:::

Katharopoulos, Vyas, Pappas and Fleuret (2020) built transformers with this **linear attention**, linear rather than quadratic in the sequence length and, in autoregressive generation of very long sequences, up to 4,000 times faster. The state $S_t$ is a running sum: a linear recurrence with $a_t=1$ in the notation of Section 31.5, which never forgets. Adding a decay or an input-dependent gate to it gives models of the Mamba family. Attention and state space models meet in the linear recurrence.
` },
    ],
    demos: ['incontext'],
    takeaways: [
      'Softmax attention is a Nadaraya–Watson kernel smoother with a kernel computed from the data; the temperature is its bandwidth, and one attention step is one update of a modern Hopfield network.',
      'Rotary embeddings rotate queries and keys by their positions, so attention scores depend only on relative positions.',
      'Pure attention averages tokens together and collapses to rank one with depth; skip connections, fully connected sublayers and the placement of layer normalization keep deep transformers expressive and trainable.',
      'One layer of linear attention can perform one step of gradient descent on the examples in its context; trained transformers learn linear functions in context about as well as least squares.',
      T`Log-precision transformers of fixed depth lie in $\mathsf{TC}^0$ and so cannot solve some inherently sequential problems; chain of thought adds steps, and linear attention turns attention into a recurrence.`],
    read: [['vaswani17', 'The transformer.'], ['ramsauer21', 'Attention as the update rule of a modern Hopfield network.'], ['su21', 'Rotary position embedding.'], ['dong21', 'Pure attention loses rank doubly exponentially with depth.'], ['xiong20', 'Pre-LN and Post-LN transformers at initialization.'], ['garg22', 'In-context learning of simple function classes.'], ['vonoswald23', 'Transformers learn in context by gradient descent.'], ['akyurek23', 'Which learning algorithm in-context learning implements.'], ['olsson22', 'Induction heads.'], ['hahn20', 'Limits of self-attention on finite-state and hierarchical languages.'], ['merrill23', 'Log-precision transformers are constant-depth threshold circuits.'], ['merrill24', 'What chain of thought adds.'], ['katharopoulos20', 'Linear attention as a recurrent network.'], ['yun20', 'Universal approximation on inputs of a fixed length.'], ['ba16', 'Layer normalization.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 33 */
  App.units.push({
    id: 'graphs', n: 33, part: 'families', minutes: 85,
    title: 'Graph neural networks',
    blurb: 'Message passing networks compute on graphs by repeatedly aggregating information from neighbors. This unit studies what they can tell apart (the Weisfeiler–Leman hierarchy, and how random features break it), what they do to signals (graph convolutions are low-pass filters, so depth smooths node features together), and what they cannot carry (long-range information is squashed through bottlenecks).',
    goals: [
      'Compare sum, mean and max aggregation by which multisets of neighbors they can tell apart, and prove that sum aggregation can be injective.',
      'Explain the Weisfeiler–Leman limit on regular graphs, and how higher-order networks and random node features go beyond it.',
      'Derive graph convolutions from the graph Fourier transform: spectral filters, Chebyshev polynomials and the GCN layer.',
      'Prove that repeated GCN propagation drives node features to a fixed subspace at a geometric rate, and describe remedies such as teleportation.',
      'Bound the sensitivity of one node to another by an entry of a power of the propagation matrix, and explain oversquashing and rewiring.'],
    sections: [
      { id: 'aggregation', title: 'Message passing and aggregation', body: T`
Gilmer, Schoenholz, Riley, Vinyals and Dahl (2017) gave the general form that Unit 15 used. In each round, every node $v$ collects messages $\psi(h_v,h_u,e_{uv})$ from its neighbors $u$, combines them with a symmetric aggregation, and updates its state; a readout over all nodes gives an output for the graph. They called this a **message passing neural network** and showed that it covers many earlier graph networks.

The aggregation sees a **multiset**, a set with multiplicities: the neighbors' states, with repetitions. Which multisets it can tell apart bounds what the network can tell apart.

:::thm Proposition | sum can be injective, mean and max cannot
1. For a countable set $\mathcal X$ and an integer $N\ge2$ there is $f:\mathcal X\to\mathbb R$ such that $S\mapsto\sum_{x\in S}f(x)$ is injective on the multisets of elements of $\mathcal X$ with fewer than $N$ elements.
2. Whatever map $\varphi$ is applied to the elements first, the mean of $\varphi$ is the same on $\{a,b\}$ and $\{a,a,b,b\}$, and the maximum is the same on $\{a,b\}$ and $\{a,a,b\}$.
:::

:::proof Proof
1. Enumerate $\mathcal X=\{x_1,x_2,\dots\}$ and set $f(x_k)=N^{-k}$. A multiset in which $x_k$ appears $m_k<N$ times has the sum $\sum_km_kN^{-k}$, a number whose base-$N$ digits are the $m_k$, and a finite base-$N$ expansion is unique. 2. The mean depends only on the proportions of the elements and the maximum only on which elements occur.
:::

This lemma is behind the GIN architecture of Xu, Hu, Leskovec and Jegelka (2019): with sum aggregation followed by a multilayer perceptron, which can approximate such an injective map, message passing is exactly as strong as the Weisfeiler–Leman test of Unit 15. Mean aggregation still sees the distribution of the neighbors' states, which is enough when degrees carry no information, and max aggregation sees which kinds of neighbor occur, which makes it robust to noise and duplicated neighbors.

:::fig aggregate
Two nodes whose neighbors come in two kinds, in numbers you choose. Each aggregation turns a neighborhood into one vector; when the two vectors coincide, no later layer can tell the two nodes apart.
:::
` },
      { id: 'power', title: 'Expressive power beyond Weisfeiler–Leman', body: T`
The test of Unit 15 is blind to anything that counting the colors of neighbors cannot see.

:::thm Proposition | regular graphs look alike
If $G$ and $H$ are $d$-regular graphs with the same number of nodes, color refinement gives every node of both graphs the same color in every round, so no message passing network distinguishes them.
:::

:::proof Proof
Initially all nodes share one color. If after some round all nodes share one color, every node sees the multiset of $d$ copies of that color, so all nodes again receive the same new color.
:::

The triangular prism and the complete bipartite graph $K_{3,3}$ are both 3-regular with 6 nodes. The prism has two triangles and $K_{3,3}$ has none; $K_{3,3}$ is bipartite and the prism is not; yet message passing networks give them the same output. A 6-cycle and two disjoint triangles, both 2-regular, show that connectivity is out of reach as well.


:::clip gnn-wl
Watch two rounds of color refinement on two different 3-regular graphs.
:::

There are three ways past the limit.

- **Higher-order networks.** The $k$-dimensional Weisfeiler–Leman test colors $k$-tuples of nodes instead of nodes, and higher dimensions distinguish more graphs. Morris et al. (2019) built $k$-GNNs that pass messages between subsets of $k$ nodes, following these tests, at a cost that grows like $n^k$ on graphs with $n$ nodes.
- **Random node features.** Abboud, Ceylan, Grohe and Lukasiewicz (2021) showed that message passing networks whose nodes receive random initial features are universal: they can approximate every function on graphs with a given number of nodes, with high probability over the random features. Random features make all nodes distinguishable, at the price of an output that is invariant only in distribution.
- **Positional and structural features.** Eigenvectors of the Laplacian, counts of small subgraphs or distances to chosen anchor nodes can be added to the node features before message passing.
` },
      { id: 'spectral', title: 'Spectral graph convolutions', body: T`
A graph has no translation group, so there is no convolution theorem to borrow, but the eigenvectors of the graph Laplacian can stand in for the Fourier basis (Bruna, Zaremba, Szlam and LeCun, 2014). Let $A$ be the adjacency matrix of an undirected graph, $D$ the diagonal matrix of its degrees, and
$$\underbrace{\mathcal L=I-D^{-1/2}AD^{-1/2}}_{\text{normalized graph Laplacian}}=U\Lambda U^\top,\qquad0=\lambda_1\le\dots\le\lambda_n\le2.$$
The eigenvalues are the **graph frequencies**: $x^\top\mathcal Lx=\frac12\sum_{u,v}A_{uv}\bigl(x_u/\sqrt{d_u}-x_v/\sqrt{d_v}\bigr)^2$ is small for signals that vary little across edges. A **spectral filter** multiplies frequency $\lambda$ by $g(\lambda)$, $x\mapsto Ug(\Lambda)U^\top x$: the analogue of the convolution theorem of Unit 30.

An arbitrary $g$ costs an eigendecomposition and acts on the whole graph at once. Polynomials fix both problems.

:::thm Proposition | polynomial filters are local
For a polynomial $g$ of degree $K$, $g(\mathcal L)_{uv}=0$ whenever the distance between $u$ and $v$ in the graph exceeds $K$. So $x\mapsto g(\mathcal L)x$ combines each node's $K$-hop neighborhood, with $K+1$ parameters, at the cost of $K$ multiplications by a sparse matrix.
:::

:::proof Proof
$\mathcal L_{uv}\ne0$ only if $u=v$ or $u$ and $v$ are adjacent. By induction, $(\mathcal L^k)_{uv}=\sum_w(\mathcal L^{k-1})_{uw}\mathcal L_{wv}$ vanishes unless $v$ is within distance $k$ of $u$.
:::


:::clip gnn-spectral
Watch a signal on a path graph split into two frequencies, then pass a low-pass filter.
:::

Defferrard, Bresson and Vandergheynst (2016) used Chebyshev polynomials of the rescaled Laplacian, $\sum_{k\le K}\theta_kT_k(\tilde{\mathcal L})$, which are stable to evaluate by their three-term recurrence. Kipf and Welling (2017) kept only $K=1$, tied the two coefficients and added a self-loop at every node, $\tilde A=A+I$ with degrees $\tilde D$, to obtain the **graph convolutional network**:
$$\underbrace{H^{(\ell+1)}}_{\substack{\text{next}\\\text{layer}}}=\sigma\bigl(\underbrace{\hat AH^{(\ell)}W_\ell}_{\substack{\text{propagate, then}\\\text{mix channels}}}\bigr),\qquad\hat A=\tilde D^{-1/2}\tilde A\tilde D^{-1/2},$$
at a cost linear in the number of edges.

:::thm Proposition | the GCN layer is a low-pass filter
$\hat A=I-\tilde{\mathcal L}$, where $\tilde{\mathcal L}$ is the normalized Laplacian of the graph with self-loops. The eigenvalues of $\hat A$ lie in $(-1,1]$, the eigenvalue 1 belongs to the vectors $\tilde D^{1/2}\mathbf 1_C$ for the connected components $C$, and $\hat A$ multiplies a signal at graph frequency $\lambda$ by $1-\lambda$.
:::

:::proof Proof
The identity is the definition of $\tilde{\mathcal L}$. A normalized Laplacian has its eigenvalues in $[0,2]$, the eigenvalue $0$ exactly for the vectors $\tilde D^{1/2}\mathbf 1_C$, and the eigenvalue $2$ only if a component is bipartite. A self-loop is an odd cycle, so no component of the graph with self-loops is bipartite, and all eigenvalues of $\tilde{\mathcal L}$ lie in $[0,2)$. So $1-\lambda\in(-1,1]$.
:::

Wu et al. (2019) dropped the nonlinearities altogether. Their **simplified graph convolution** computes $\hat Y=\mathrm{softmax}(\hat A^KX\Theta)$: a fixed low-pass filter followed by a linear classifier. Li, Han and Wu (2018) had identified graph convolution as a special form of Laplacian smoothing, which they saw as the key to why it works, and also as the source of a problem.
` },
      { id: 'oversmoothing', title: 'Oversmoothing', body: T`
A low-pass filter applied again and again removes everything but the lowest frequency.

:::thm Proposition | repeated propagation converges geometrically
Let the graph be connected, and let $\lambda<1$ be the largest modulus of an eigenvalue of $\hat A$ other than 1. For every $X$,
$$\underbrace{\bigl\|\hat A^KX-\Pi X\bigr\|_F}_{\text{distance to the limit}}\le\lambda^K\,\bigl\|X-\Pi X\bigr\|_F,\qquad\Pi=\frac{\tilde D^{1/2}\mathbf 1\mathbf 1^\top\tilde D^{1/2}}{\mathbf 1^\top\tilde D\mathbf 1},$$
so every feature converges to a multiple of $\tilde D^{1/2}\mathbf 1$, and after many rounds a node's features depend on the graph only through its degree. The **Dirichlet energy** $E(X)=\mathrm{tr}(X^\top\tilde{\mathcal L}X)$, which measures how much features vary across edges, satisfies $E(\hat A^KX)\le\lambda^{2K}E(X)$.
:::

:::proof Proof
Expand $X$ in an orthonormal eigenbasis $u_1,\dots,u_n$ of $\hat A$ with $u_1=\tilde D^{1/2}\mathbf 1/\|\tilde D^{1/2}\mathbf 1\|$. The component along $u_1$ is $\Pi X$ and is unchanged; each other component is multiplied by $\mu^K$ with $|\mu|\le\lambda$. For the energy, $E(X)=\sum_i(1-\mu_i)\|c_i\|^2$, where $c_i$ is the component along $u_i$ and $\mu_i$ its eigenvalue, so $E(\hat A^KX)=\sum_i(1-\mu_i)\,\mu_i^{2K}\|c_i\|^2$, in which the term with $\mu_1=1$ vanishes.
:::


:::clip gnn-smooth
Watch two groups of nodes lose their difference, layer by layer.
:::

With many layers the smoothing wins and the features of different classes become indistinguishable: **oversmoothing**. Oono and Suzuki (2020) proved a nonlinear version. For graph convolutional networks with ReLU, the distance of the features to the subspace that carries only information about connected components and degrees shrinks exponentially with depth when the largest singular values of the weight matrices are small compared with $1/\lambda$: deep GCNs lose expressive power exponentially.

The remedies keep a path back to the input. **Personalized PageRank propagation** (Gasteiger, Bojchevski and Günnemann, 2019) iterates $X_{k+1}=(1-\alpha)\hat AX_k+\alpha X_0$, which converges to $\alpha\bigl(I-(1-\alpha)\hat A\bigr)^{-1}X_0$ rather than to the degree vector. The teleport probability $\alpha$ keeps each node's own features in the mix, so the neighborhood the model uses can be made large without washing them out. Residual connections and normalization play the same role in deep message passing networks. The figure under Play trains a linear classifier on propagated features and shows accuracy rise with $K$, then collapse, and the teleport rescue it.
` },
      { id: 'oversquashing', title: 'Oversquashing and bottlenecks', body: T`
The opposite failure concerns information that must travel far. After $r$ rounds a node's state depends on its whole $r$-hop neighborhood, which in a tree or an expander grows exponentially with $r$, yet it is stored in a vector of fixed size. Alon and Yahav (2021) called this **oversquashing**, showed that it limits graph neural networks on tasks that depend on long-range interactions, and found GCN and GIN more susceptible to it than architectures with attention or gating such as GAT and GGNN.

The Jacobian makes it quantitative.

:::thm Proposition | sensitivity is bounded by paths
Let $h^{(\ell+1)}=\sigma\bigl(\hat Ah^{(\ell)}W_\ell\bigr)$ with $|\sigma'|\le1$, $\|W_\ell\|\le w$ and $h^{(0)}=X$, the state of node $v$ being row $v$. For all nodes $u$ and $v$,
$$\underbrace{\Bigl\|\frac{\partial h^{(r)}_v}{\partial x_u}\Bigr\|}_{\substack{\text{effect of node }u\\\text{on node }v}}\le\underbrace{w^r}_{\text{weights}}\ \underbrace{(\hat A^r)_{vu}}_{\substack{\text{weighted paths}\\\text{of length }r}}.$$
:::

:::proof Proof
By the chain rule, $\partial h^{(\ell+1)}_v/\partial x_u$ is $\sum_j\hat A_{vj}\,\partial h^{(\ell)}_j/\partial x_u$ followed by multiplication by $W_\ell$ and by a diagonal matrix of derivatives $\sigma'$. Its norm is therefore at most $w\sum_j\hat A_{vj}\|\partial h^{(\ell)}_j/\partial x_u\|$, all entries of $\hat A$ being nonnegative. Induct on $\ell$, starting from $\partial h^{(0)}_j/\partial x_u=I$ if $j=u$ and $0$ otherwise.
:::

The entry $(\hat A^r)_{vu}$ adds up, over all walks of length $r$ from $u$ to $v$, the products of the normalized edge weights $1/\sqrt{\tilde d_a\tilde d_b}$ along them. Where few walks connect two large regions, at a **bottleneck**, it is tiny, and no choice of weights makes the network sensitive across it. Topping, Di Giovanni, Chamberlain, Dong and Bronstein (2022) tied this to geometry: edges of strongly negative curvature, measured by their balanced Forman curvature, are responsible, and adding edges where the curvature is most negative, **curvature-based rewiring**, relieves the bottleneck. Other remedies change the graph that messages travel on: a virtual node joined to every node, or attention between all pairs of nodes as in graph transformers, at a cost quadratic in the number of nodes.

:::fig squash
Graphs with and without bottlenecks: the bound $(\hat A^r)_{vu}$ on the influence of a source node $u$ over every node $v$ after $r$ rounds, and how its influence on the farthest node decays with $r$, with and without one added shortcut edge.
:::

:::table gnn-limits
` },
    ],
    demos: ['smooth'],
    takeaways: [
      'Sum aggregation can be injective on multisets; mean sees only proportions and max only which elements occur.',
      'Message passing cannot distinguish regular graphs of the same size; higher-order networks, random node features and structural features go beyond the Weisfeiler–Leman limit.',
      T`Spectral filters multiply graph frequencies, polynomial filters are local, and the GCN layer multiplies frequency $\lambda$ by $1-\lambda$: a low-pass filter.`,
      T`Repeated propagation converges geometrically to features that depend only on the degrees, and the Dirichlet energy decays like $\lambda^{2K}$: oversmoothing. Teleportation and residual paths prevent it.`,
      T`The influence of one node on another after $r$ rounds is bounded by the $r$-step propagation weight between them, so bottlenecks squash long-range information; rewiring relieves them.`],
    read: [['gilmer17', 'Message passing neural networks.'], ['xu19', 'Sum aggregation and the Weisfeiler–Leman limit.'], ['morris19', 'Higher-order graph neural networks.'], ['abboud21', 'Random node initialization makes message passing universal.'], ['bruna14', 'Spectral networks on graphs.'], ['defferrard16', 'Chebyshev polynomial filters.'], ['kipf17', 'The graph convolutional network.'], ['wu19sgc', 'Simplified graph convolution: a fixed low-pass filter and a linear classifier.'], ['li18gcn', 'Graph convolution as Laplacian smoothing, and oversmoothing.'], ['oono20', 'Graph neural networks lose expressive power exponentially with depth.'], ['gasteiger19', 'Propagation by personalized PageRank.'], ['alon21', 'The bottleneck of graph neural networks: oversquashing.'], ['topping22', 'Oversquashing, curvature and rewiring.'], ['gdl', 'Graphs as a domain of geometric deep learning.']],
    watch: [],
  });

  /* ------------------------------------------------------------------ 34 */
  App.units.push({
    id: 'operators', n: 34, part: 'families', minutes: 85,
    title: 'Neural operators',
    blurb: 'Neural operators learn maps between function spaces, such as the map from the data of a PDE to its solution, from pairs of functions sampled at any resolution. This unit covers the universal approximation theorem for operators and the DeepONet built on it, the Fourier neural operator and why it transfers across resolutions, error bounds and the curse of parametric complexity, and how physics enters the training.',
    goals: [
      'State the universal approximation theorem for operators of Chen and Chen, and explain why branch and trunk networks appear in it.',
      'Bound the error of every DeepONet from below by the eigenvalues of the second-moment operator of the outputs.',
      'Explain the Fourier neural operator, why its parameters do not depend on the grid, and why it represents constant-coefficient linear PDEs exactly.',
      'State the error estimates for DeepONets and Fourier neural operators, and the curse of parametric complexity for operators defined only by regularity.',
      'Compare PINNs, DeepONets, Fourier neural operators and physics-informed neural operators by what they learn and what they need.'],
    sections: [
      { id: 'learning', title: 'Learning operators', body: T`
Many scientific problems ask for the same computation again and again with different inputs: the flow for a new initial condition, the pressure for a new permeability field, the response of a structure to a new load. A PINN (Unit 16) solves one instance, and a classical solver solves one instance per run. **Operator learning** learns the solution map itself,
$$\underbrace{\mathcal G}_{\text{operator}}:\underbrace{u}_{\text{input function}}\mapsto\underbrace{\mathcal G(u)}_{\text{output function}},$$
from examples $(u_i,\mathcal G(u_i))$. Examples are the map from the initial condition $u$ of the heat equation $\partial_tv=\nu\,\partial_{xx}v$ to the solution $v(\cdot,T)$, or from the coefficient $a$ of $-\nabla\cdot(a\nabla v)=f$ (Darcy flow) to $v$. Once trained, evaluating the model replaces a solve.

The data are functions sampled on grids or meshes, possibly different ones. A network that takes the samples on a fixed grid as its input vector is tied to that grid. A **neural operator** should instead define a map between functions, whose versions on finer and finer grids converge to it. Kovachki et al. (2023) call this **discretization invariance**, and build neural operators as compositions of integral operators with learned kernels and pointwise nonlinearities, $v\mapsto\sigma\bigl(Wv+\int\kappa_\theta(\cdot,y)v(y)\,dy\bigr)$, which share their parameters across discretizations and approximate every continuous operator.

The first universality theorem for operators is much older.

:::thm Theorem | Chen and Chen 1995
Let $\sigma$ be continuous and not a polynomial, $K_1$ a compact subset of a Banach space, $K_2\subset\mathbb R^d$ compact, $V\subset C(K_1)$ compact, and $\mathcal G:V\to C(K_2)$ continuous. For every $\varepsilon>0$ there are integers $n,p,m$, points $x_1,\dots,x_m\in K_1$ and constants $c^k_i,\xi^k_{ij},\theta^k_i,\zeta_k\in\mathbb R$ and $w_k\in\mathbb R^d$ such that, for all $u\in V$ and $y\in K_2$,
$$\Bigl|\mathcal G(u)(y)-\sum_{k=1}^p\underbrace{\sum_{i=1}^nc^k_i\,\sigma\Bigl(\sum_{j=1}^m\xi^k_{ij}u(x_j)+\theta^k_i\Bigr)}_{\text{branch: reads }u\text{ at the sensors }x_j}\ \underbrace{\sigma(w_k\cdot y+\zeta_k)}_{\text{trunk: reads }y}\Bigr|<\varepsilon.$$
:::

:::proof Proof idea
Three compactness arguments. A compact set of continuous functions is uniformly equicontinuous, so the values of $u$ at finitely many sensors determine $u$ up to a small error, uniformly on $V$. The image $\mathcal G(V)$ is compact in $C(K_2)$, so it lies within $\varepsilon$ of a finite-dimensional space of functions of $y$, which one-hidden-layer networks approximate: the trunk. The coefficients of $\mathcal G(u)$ in that space are continuous functions of the sensor values, which one-hidden-layer networks approximate too: the branch.
:::

:::clip op-deeponet
Watch a DeepONet assemble its prediction from coefficients and basis functions.
:::
` },
      { id: 'deeponet', title: 'DeepONet and the limits of a linear decoder', body: T`
Lu, Jin, Pang, Zhang and Karniadakis (2021) turned the theorem into an architecture, the **deep operator network** or DeepONet:
$$\underbrace{\mathcal G_\theta(u)(y)}_{\text{prediction}}=\sum_{k=1}^p\underbrace{b_k\bigl(u(x_1),\dots,u(x_m)\bigr)}_{\text{branch net}}\ \underbrace{t_k(y)}_{\text{trunk net}}+b_0,$$
with deep networks in both parts. Trained on relatively small data sets, DeepONets learned explicit operators such as integrals and fractional Laplacians and implicit ones such as the solution operators of deterministic and stochastic differential equations, with much smaller generalization error than fully connected networks; the approximation error depends on the number of sensors and on the class of input functions.

Whatever the branch net computes, the prediction without the bias $b_0$ lies in the span of the $p$ trunk functions. That alone bounds the error from below.

:::thm Proposition | the reconstruction bound
Let $u$ be random with $\mathbb E\|\mathcal G(u)\|^2<\infty$ in $L^2$, and let $\lambda_1\ge\lambda_2\ge\dots$ be the eigenvalues of the second-moment operator $\Sigma=\mathbb E\bigl[\mathcal G(u)\otimes\mathcal G(u)\bigr]$ of the outputs. Every model whose predictions lie in a fixed $p$-dimensional space, such as a DeepONet with $p$ trunk functions and no bias, satisfies
$$\underbrace{\mathbb E\bigl\|\mathcal G(u)-\mathcal G_\theta(u)\bigr\|^2}_{\substack{\text{mean squared}\\\text{error}}}\ \ge\ \underbrace{\sum_{k>p}\lambda_k}_{\substack{\text{energy outside the best}\\p\text{-dimensional space}}},$$
with equality when the trunk spans the top $p$ eigenfunctions and the branch outputs the coefficients of $\mathcal G(u)$ on them.
:::

:::proof Proof
Let $P$ be the orthogonal projection onto the space $V_p$ of the predictions. For each $u$ the closest point of $V_p$ to $\mathcal G(u)$ is $P\mathcal G(u)$, so the error is at least $\mathbb E\|\mathcal G(u)-P\mathcal G(u)\|^2=\mathrm{tr}\,\Sigma-\mathrm{tr}(P\Sigma)$. By Ky Fan's maximum principle, $\mathrm{tr}(P\Sigma)\le\lambda_1+\dots+\lambda_p$ for every projection of rank $p$, with equality for the projection onto the top $p$ eigenfunctions.
:::

Lanthaler, Mishra and Karniadakis (2022) split the error of a DeepONet into an encoding error, from reading $u$ at finitely many sensors, an approximation error, from the branch net, and a reconstruction error, from the span of the trunk; they bounded each from above and below in terms of the decay of such eigenvalues, and extended universality to measurable operators on non-compact spaces. Smoothing operators have rapidly decaying output spectra and need few trunk functions. Operators that move features around without smoothing them, such as transport, have slowly decaying spectra and need many.

:::fig branchtrunk
Random input functions, three operators, and the best output that any DeepONet with $p$ trunk functions can give, its projection on the top $p$ principal components of the outputs; on the right, the error that remains against $p$.
:::
` },
      { id: 'fno', title: 'The Fourier neural operator', body: T`
Li et al. (2021) took the integral operator of a neural operator to be a convolution, $\int\kappa(x-y)\,v(y)\,dy$, and parameterized it directly in frequency space, where convolution is multiplication. A **Fourier layer** on functions with $c$ channels on the torus is
$$\underbrace{v_{\ell+1}(x)}_{\text{next layer}}=\sigma\Bigl(\underbrace{Wv_\ell(x)}_{\text{pointwise}}+\underbrace{\mathcal F^{-1}\bigl(R_\ell\cdot\mathcal Fv_\ell\bigr)(x)}_{\text{global convolution}}\Bigr),$$
where $\mathcal F$ is the Fourier transform, $R_\ell(k)\in\mathbb C^{c\times c}$ is learned for the frequencies $|k|\le k_{\max}$ and set to zero above them, and $W\in\mathbb R^{c\times c}$. A lifting map before the first layer and a projection after the last complete the **Fourier neural operator**. On a grid, $\mathcal F$ is the fast Fourier transform.

Because $R_\ell$ is indexed by frequencies rather than by grid points, the same parameters act on every grid fine enough to resolve frequency $k_{\max}$. The model can be trained at one resolution and evaluated at another, which Li and co-authors call zero-shot super-resolution. They tested it on Burgers' equation, Darcy flow and the Navier–Stokes equations, describing it as the first machine learning method to model turbulent flows with zero-shot super-resolution, and reported speedups of up to three orders of magnitude over traditional solvers.

For linear equations with constant coefficients, a single Fourier layer is already exact.

:::thm Proposition | the heat flow is one Fourier layer
On the circle $[0,1)$, the solution of $\partial_tv=\nu\,\partial_{xx}v$ with $v(\cdot,0)=u$ has Fourier coefficients $\hat v_k(T)=e^{-4\pi^2\nu k^2T}\hat u_k$. So the linear Fourier layer with $R(k)=e^{-4\pi^2\nu k^2T}$ for $|k|\le k_{\max}$ represents the solution operator at every resolution, with error
$$\underbrace{\bigl\|v(\cdot,T)-\mathcal F^{-1}(R\cdot\hat u)\bigr\|_{L^2}}_{\text{truncation error}}\le e^{-4\pi^2\nu(k_{\max}+1)^2T}\,\|u\|_{L^2}.$$
:::

:::proof Proof
Each Fourier mode $e^{2\pi ikx}$ solves the equation multiplied by $e^{-4\pi^2\nu k^2T}$. By Parseval's identity the error is the norm of the discarded modes, each multiplied by at most $e^{-4\pi^2\nu(k_{\max}+1)^2T}$.
:::

Kovachki, Lanthaler and Mishra (2021) proved that Fourier neural operators approximate every continuous operator, and showed, for an elliptic equation of Darcy type and for the incompressible Navier–Stokes equations, that the size of the network needed for error $\varepsilon$ grows only sub-(log)-linearly in $1/\varepsilon$. One caveat comes from Unit 30: a pointwise nonlinearity on a grid creates frequencies above what the grid resolves, which fold back by aliasing, so evaluation at a new resolution is exact only up to such errors.

:::fig resolution
The same spectral layer, and the same small local filter, applied to one input sampled on grids of 16, 64 and 256 points. The spectral layer gives one function at every resolution; the output of the local filter changes with the grid, because its width is counted in grid points.
:::
` },
      { id: 'complexity', title: 'Error estimates and the curse of parametric complexity', body: T`
How large must a neural operator be? For functions of $d$ variables, Part II found rates such as $\varepsilon^{-d/s}$ parameters for smoothness $s$ (Unit 4). An operator has infinitely many input variables, and regularity alone is not enough.

A heuristic shows why. Restrict the inputs to $u=\sum_ja_je_j$ with orthonormal $e_j$ and $|a_j|\le j^{-s}$, a compact set in $L^2$ when $s>\frac12$. Every 1-Lipschitz function of the coefficients is a 1-Lipschitz functional of $u$. At accuracy $\varepsilon$ the first $d\approx\varepsilon^{-1/s}$ coefficients matter, and Lipschitz functions of $d$ variables need a number of parameters comparable to the number of cells of side $\varepsilon$ in the box $\prod_{j\le d}[-j^{-s},j^{-s}]$ (Unit 6), which is exponential in a power of $1/\varepsilon$.


:::clip op-curse
Watch the number of cells grow as inputs need more numbers.
:::

Lanthaler and Stuart (2023) made this a theorem, the **curse of parametric complexity**: for classes of operators characterized only by $C^r$ or Lipschitz regularity, operator learning suffers an infinite-dimensional analogue of the curse of dimensionality, and the result applies to neural operators including PCA-Net, DeepONet and the Fourier neural operator. They also showed how structure escapes it: for solution operators of Hamilton–Jacobi equations, an architecture built on the characteristics of the underlying Hamiltonian system, HJ-Net, provably beats the curse.

Escapes also appear in the error estimates for particular equations. Lanthaler, Mishra and Karniadakis (2022) argued that approximating arbitrary Lipschitz operators to accuracy $\varepsilon$ needs DeepONets of size exponential in $1/\varepsilon$, and showed that for a forced nonlinear ODE, an elliptic PDE with variable coefficients and nonlinear parabolic and hyperbolic PDEs the size grows only algebraically. Kovachki, Lanthaler and Mishra found sub-(log)-linear growth for Fourier neural operators on Darcy flow and Navier–Stokes (Section 34.3). This is the lesson of Unit 29 in infinite dimensions: smoothness alone does not pay for a small network; a short description of the operator, here a PDE whose structure the architecture can mimic, does.
` },
      { id: 'physics', title: 'Physics in the loss, and choosing a method', body: T`
A PINN (Unit 16) needs no solution data: it minimizes the residual of the equation. A neural operator needs pairs of solutions, which are expensive to generate. **Physics-informed neural operators** (Li et al., 2021) combine the two: a Fourier neural operator is trained on data, possibly at a coarse resolution, with the PDE residual enforced at a finer resolution, so that the learned operator respects the equation where data are missing. They approximated the solution operators of several families of PDEs accurately, kept their accuracy under zero-shot super-resolution, and could be trained from the equation alone, without data, in cases where PINNs fail, such as multi-scale Kolmogorov flows.

:::clip op-pinn
Watch a physics-informed network fit an equation with no solution data.
:::

:::table operator-learners

The theory of operator learning is young. Boullé and Townsend (2023) survey it from the point of view of numerical linear algebra: which problems and PDEs suit it, how the architectures relate to classical numerical methods, how to use numerical solvers to create training data, and how to optimize. Among the open questions are the number of samples that operators of practical interest require, the effect of discretization and aliasing on the guarantees, and when a learned operator can be trusted on inputs unlike its training data.

The figure under Play learns the heat equation's solution operator from data as a Fourier multiplier, and tests it at resolutions it never saw.
` },
    ],
    demos: ['opfit'],
    takeaways: [
      'Operator learning learns the solution map of a family of problems from input–output pairs; discretization invariance means the model is a map between functions, not between grids.',
      'Chen and Chen: one-hidden-layer branch and trunk networks approximate every continuous operator on a compact set; DeepONet makes both parts deep.',
      T`A model whose outputs lie in a $p$-dimensional space has error at least the output energy outside the top $p$ principal components: smoothing operators compress well, transport does not.`,
      'A Fourier layer learns a multiplier on the low frequencies, so its parameters do not depend on the grid; the heat flow is exactly one such layer.',
      'Operators defined only by regularity suffer a curse of parametric complexity; structure, from the PDE or from physics in the loss, is what makes neural operators small.'],
    read: [['chen95', 'The universal approximation theorem for operators.'], ['lu21deeponet', 'DeepONet: branch and trunk networks.'], ['li21fno', 'The Fourier neural operator and zero-shot super-resolution.'], ['kovachki23', 'Neural operators: integral kernels, discretization invariance and universality.'], ['kovachki21fno', 'Universal approximation and error bounds for Fourier neural operators.'], ['lanthaler22', 'Error estimates for DeepONets: encoding, approximation and reconstruction.'], ['lanthaler23', 'The curse of parametric complexity, and HJ-Net.'], ['li21pino', 'Physics-informed neural operators.'], ['boulle23', 'A mathematical guide to operator learning.'], ['raissi19', 'Physics-informed neural networks, for comparison.']],
    watch: [],
  });
})();
