/* Quiz questions and problems for Part IX (units 30 to 34), in the format of data/quiz.js. */
(() => {
  'use strict';
  const T = String.raw;
  Object.assign(window.App.quiz, {
    convnets: {
      mcq: [
        { t: T`A frequency response`,
          q: T`The filter $w=(\frac14,\frac12,\frac14)$ with taps at $-1,0,1$ has frequency response $\hat w(\xi)=\frac12+\frac12\cos\xi$. What does it do to constants, $\xi=0$, and to the fastest oscillation, $\xi=\pi$?`,
          opts: [T`keeps constants and removes $\xi=\pi$ entirely`, T`keeps both unchanged`, T`removes constants and keeps $\xi=\pi$`, T`halves both`],
          a: 0,
          why: T`$\hat w(0)=1$ and $\hat w(\pi)=\frac12-\frac12=0$: a low-pass filter. Stacked $L$ times its response is $\bigl(\frac{1+\cos\xi}2\bigr)^L=\cos^{2L}(\xi/2)$.` },
        { t: T`Counting a receptive field`,
          q: T`Three layers with filters of width 3 and no dilation; the first has stride 2 and the others stride 1. How many inputs does one output of the third layer depend on?`,
          opts: [T`11`, T`7`, T`9`, T`15`],
          a: 0,
          why: T`$r=1+2\cdot1+2\cdot2+2\cdot2=11$: the stride of the first layer doubles the span of every later layer.` },
        { t: T`The effective width`,
          q: T`For $L$ layers of the averaging filter of width $k$, the window that carries most of the influence on one output grows like`,
          opts: [T`$\sqrt L$`, T`$L$`, T`$\log L$`, T`$2^L$`],
          a: 0,
          why: T`The weights are the distribution of a sum of $L$ independent offsets, with standard deviation $\sqrt{L(k^2-1)/12}$. The receptive field itself grows like $L$, so the share that matters shrinks like $1/\sqrt L$.` },
        { t: T`Aliasing`,
          q: T`A cosine of frequency 27 (cycles per 64 samples) is subsampled with stride 2. On the 32 remaining samples it looks like a cosine of frequency`,
          opts: [T`5`, T`27`, T`13.5`, T`54`],
          a: 0,
          why: T`On $\mathbb Z_{32}$ the frequencies $27$ and $27-32=-5$ coincide, and a cosine cannot tell $-5$ from $5$. Frequencies above the new Nyquist frequency 16 fold back.` },
        { t: T`Why not the Fourier modulus`,
          q: T`$|\hat x|$ is invariant to translations. Why is it still a poor representation for recognizing slightly deformed signals?`,
          opts: [T`a small dilation moves high frequencies by large amounts, so the moduli stop overlapping`, T`it is not invariant to translations after all`, T`it is a linear function of the signal`, T`it discards the low frequencies of the signal`],
          a: 0,
          why: T`A dilation by $1+\epsilon$ moves frequency $\xi$ by about $\epsilon|\xi|$. Wavelets average over bands whose width grows with the frequency, which makes the scattering coefficients Lipschitz to deformations.` }],
      problems: [
        { t: T`Subsampling folds frequencies`,
          q: T`On $\mathbb Z_n$ with $n=sm$, let $(D_sx)_j=x_{sj}$. (a) Prove that $\widehat{D_sx}_k=\frac1s\sum_{r=0}^{s-1}\hat x_{k+rm}$. (b) For $n=8$ and $s=2$, which input frequencies $q\in\{0,\dots,7\}$ land on output frequency 1? (c) Show that $D_sS^s=SD_s$, and find a signal $x$ such that $D_sSx$ is not a shift of $D_sx$.`,
          sol: T`(a) Write $x_{sj}=\frac1n\sum_q\hat x_q\,\omega^{sjq}$ with $\omega=e^{2\pi i/n}$. Then
$$\widehat{D_sx}_k=\sum_{j\in\mathbb Z_m}x_{sj}e^{-2\pi ijk/m}=\frac1n\sum_q\hat x_q\sum_{j\in\mathbb Z_m}e^{2\pi ij(q-k)/m},$$
and the inner sum is $m$ if $q\equiv k\pmod m$ and $0$ otherwise. So the transform is $\frac mn\sum_{q\equiv k}\hat x_q=\frac1s\sum_r\hat x_{k+rm}$.

(b) $m=4$, so $q=1$ and $q=5$.

(c) $(D_sS^sx)_j=x_{sj-s}=x_{s(j-1)}=(SD_sx)_j$. For $x=\delta_0$, $D_s\delta_0=\delta_0$ on $\mathbb Z_m$, while $S\delta_0=\delta_1$ and $D_s\delta_1=0$ when $s\ge2$. No shift of $\delta_0$ is zero.` },
        { t: T`Effective receptive field of the binomial filter`,
          q: T`Every layer applies $w=(\frac12,\frac12)$ with taps at 0 and 1. (a) Show that after $L$ layers input $i-j$ has weight $\binom Lj2^{-L}$ on output $i$. (b) With Chebyshev's inequality, give a window around $j=L/2$ that carries at least 90% of the weight, and compare its width with the receptive field for $L=100$. (c) Now use dilations $1,2,4,\dots,2^{L-1}$ in the $L$ layers. Show that the weights become uniform on $2^L$ inputs.`,
          sol: T`(a) Convolving with $w$ maps $a_j$ to $\frac12(a_j+a_{j-1})$, which is Pascal's rule; equivalently the weights are the distribution of a sum of $L$ fair bits.

(b) The mean is $L/2$ and the variance $L/4$. Chebyshev's inequality with $c=\sqrt{10}$ puts at most $\frac1{10}$ of the weight at distance $\sqrt{10}\cdot\frac{\sqrt L}2$ or more from the mean. For $L=100$ the half-width is about 15.8, so a window of about 32 inputs out of a receptive field of 101 carries 90% of the weight. The normal approximation gives the sharper half-width $1.645\cdot5\approx8.2$, about 17 inputs.

(c) Layer $\ell$ adds $0$ or $2^{\ell-1}$ to the offset, each with weight $\frac12$. The offset is then a uniformly random integer in $\{0,\dots,2^L-1\}$ written in binary, so each of the $2^L$ inputs in the receptive field has weight $2^{-L}$: the effective receptive field is the whole field.` }],
    },
    sequence: {
      mcq: [
        { t: T`A linear recurrence`,
          q: T`For $h_t=Ah_{t-1}+Bx_t$, $y_t=Ch_t$ and $h_0=0$, the output is`,
          opts: [T`$y_t=\sum_{k=0}^{t-1}CA^kB\,x_{t-k}$`, T`$y_t=CA^tB\,x_t$`, T`$y_t=C(I-A)^{-1}B\,x_t$`, T`$y_t=\sum_kCA^{-k}B\,x_{t-k}$`],
          a: 0,
          why: T`Unrolling gives $h_t=\sum_kA^kBx_{t-k}$: a causal convolution with the kernel $CA^kB$, a sum of exponentials in $k$.` },
        { t: T`Memory and eigenvalues`,
          q: T`A linear recurrence with $\sum_i|c_i|\le1$ must give weight at least $10^{-3}$ to the input 1000 steps back. How close to 1 must its largest eigenvalue modulus be, roughly?`,
          opts: [T`at least $0.993$`, T`at least $0.5$`, T`at least $0.9$`, T`at least $0.99999$`],
          a: 0,
          why: T`$\rho^{1000}\ge10^{-3}$ means $\rho\ge10^{-3/1000}=e^{-0.0069}\approx0.993$: within about $\log(1000)/1000$ of the unit circle.` },
        { t: T`Finite precision`,
          q: T`A recurrent network whose 50 units are each stored in 16 bits`,
          opts: [T`is a finite automaton, and cannot recognize $\{a^nb^n:n\ge1\}$`, T`is Turing complete`, T`can recognize $\{a^nb^n:n\ge1\}$ if it is trained well`, T`can count to any number`],
          a: 0,
          why: T`It has at most $2^{800}$ states. Turing completeness (Siegelmann and Sontag) needs exact rational states whose digits store unbounded stacks.` },
        { t: T`The step as a gate`,
          q: T`In a selective state space model with a diagonal $A$ with negative entries and $\bar A_t=e^{\Delta_tA}$, a very small step $\Delta_t$ means that`,
          opts: [T`the current input is ignored and the state is carried forward`, T`the state is reset to the current input`, T`the state grows without bound`, T`the output ignores the state`],
          a: 0,
          why: T`$\bar A_t\approx I$ and $\bar B_t\approx\Delta_tB\approx0$. A large step gives $\bar A_t\approx0$, so the state is overwritten by the current input.` },
        { t: T`Why scans work`,
          q: T`Why can Mamba be trained in parallel along the sequence, while a tanh recurrent network cannot?`,
          opts: [T`its steps are affine maps of the state, whose compositions are again affine, so prefixes combine by an associative scan`, T`it has no state`, T`it uses attention between all tokens`, T`it is time-invariant, so it is a convolution`],
          a: 0,
          why: T`Steps $h\mapsto a_t\odot h+b_t$ compose to maps of the same form. Mamba is not time-invariant, so the convolution route of S4 is closed, but the scan works for input-dependent coefficients too.` }],
      problems: [
        { t: T`A stack in one number`,
          q: T`Encode a stack of bits $b_1$ (the top), …, $b_m$ as $q=\sum_i(2b_i+1)4^{-i}$, and let $\sigma(t)=\min(1,\max(0,t))$. (a) Encode the stack $1,0,1$, top first, and compute $\sigma(4q-2)$. (b) Push 0, then pop twice, writing $q$ after each operation. (c) Why are the digits 1 and 3 used, rather than 0 and 1?`,
          sol: T`(a) $q=\frac34+\frac1{16}+\frac3{64}=\frac{55}{64}$, and $4q-2=\frac{23}{16}\ge1$, so $\sigma(4q-2)=1=b_1$.

(b) Push 0: $q=\frac{55}{256}+\frac14=\frac{119}{256}$, whose top is $\sigma(\frac{119}{64}-2)=0$. Pop: $q=4\cdot\frac{119}{256}-1=\frac{55}{64}$, the original stack. Pop again, with top 1: $q=4\cdot\frac{55}{64}-3=\frac7{16}=\frac14+\frac3{16}$, the stack $0,1$.

(c) With digits 0 and 1, the stacks $(0)$, $(0,0)$ and the empty stack would all be $q=0$. Digits 1 and 3 keep a nonempty stack at $q\ge\frac14$ and leave a gap between $[\frac14,\frac12)$ (top 0) and $[\frac34,1)$ (top 1), so a single saturated linear unit reads the top exactly.` },
        { t: T`The parallel scan`,
          q: T`For $h_t=a_th_{t-1}+b_t$ with scalars and $h_0=0$: (a) check that $(a_2,b_2)\bullet(a_1,b_1)=(a_2a_1,\ a_2b_1+b_2)$ is associative. (b) For $T=4$, $a_t=\frac12$ and $b_t=1$, compute $h_4$ by combining $(a_2,b_2)\bullet(a_1,b_1)$ and $(a_4,b_4)\bullet(a_3,b_3)$ in parallel and then combining the results. (c) Show that the composition of two steps $h\mapsto\tanh(wh+u_t)$ with $w\ne0$ is not, in general, a step of the same form.`,
          sol: T`(a) Both ways of bracketing three steps give $(a_3a_2a_1,\ a_3a_2b_1+a_3b_2+b_3)$.

(b) $(\frac12,1)\bullet(\frac12,1)=(\frac14,\frac32)$ for each pair, and $(\frac14,\frac32)\bullet(\frac14,\frac32)=(\frac1{16},\frac38+\frac32)=(\frac1{16},\frac{15}8)$. Applied to $h_0=0$ this gives $h_4=\frac{15}8$, as the sequential values $1,\frac32,\frac74,\frac{15}8$ confirm.

(c) A step $\tanh(w'h+u')$ with $w'\ne0$ tends to $\pm1$ as $h\to\pm\infty$. The composition $\tanh\bigl(w\tanh(wh+u_1)+u_2\bigr)$ tends to $\tanh(u_2\pm w)$, which lie strictly between $-1$ and $1$. So it is not of that form, and nonlinear steps cannot be combined in advance.` }],
    },
    transformers: {
      mcq: [
        { t: T`The temperature`,
          q: T`For keys of equal length, attention with temperature $\tau\to0$ becomes`,
          opts: [T`the value of the key closest to the query: a hard maximum`, T`the average of all the values`, T`zero`, T`the value of a random key`],
          a: 0,
          why: T`With equal key lengths, $e^{q\cdot k_j/\tau}\propto e^{-\|q-k_j\|^2/(2\tau)}$: a Gaussian kernel of width $\sqrt\tau$. A small width copies the nearest neighbor and a large one averages everything.` },
        { t: T`Rotary embeddings`,
          q: T`With rotary embeddings $q_m=R_mq$ and $k_n=R_nk$, the score $q_m^\top k_n$ depends on`,
          opts: [T`$q$, $k$ and $n-m$ only`, T`$m$ and $n$ separately`, T`$n-m$ only, not on $q$ and $k$`, T`$m+n$`],
          a: 0,
          why: T`$R_m^\top R_n=R_{n-m}$, because rotations in each plane add their angles.` },
        { t: T`Rank collapse`,
          q: T`Stacking pure attention layers, without skip connections or fully connected sublayers, tends to`,
          opts: [T`make all tokens converge to the same vector`, T`make the tokens orthogonal`, T`leave the tokens unchanged`, T`make the attention weights one-hot`],
          a: 0,
          why: T`Each layer averages the tokens with positive weights, which shrinks their spread by a factor $1-n\delta$; Dong, Cordonnier and Loukas show that for pure attention the collapse to rank one is doubly exponential in depth.` },
        { t: T`Gradient descent in a layer`,
          q: T`The linear attention layer of Section 32.4 predicts $\hat y_q=\frac\eta n\sum_iy_ix_i^\top x_q$. This is`,
          opts: [T`the prediction after one gradient step from $w=0$ on the squared loss`, T`the least-squares prediction`, T`the ridge regression prediction`, T`the nearest-neighbor prediction`],
          a: 0,
          why: T`$\nabla L(0)=-\frac1n\sum_iy_ix_i$, so $w_1=\frac\eta n\sum_iy_ix_i$. More layers can take more steps, which approach the minimum-norm least-squares fit.` },
        { t: T`Threshold circuits`,
          q: T`Log-precision transformers of fixed depth can be simulated by logspace-uniform constant-depth threshold circuits. Unless $\mathsf L=\mathsf P$, it follows that they cannot`,
          opts: [T`solve linear equalities or decide membership in every context-free grammar`, T`add up their inputs`, T`compare two tokens`, T`copy their input`],
          a: 0,
          why: T`Both problems are P-complete, and logspace-uniform $\mathsf{TC}^0$ lies inside $\mathsf L$, so solving them would put $\mathsf P$ inside $\mathsf L$ (Merrill and Sabharwal). Sums, comparisons and copying are in $\mathsf{TC}^0$.` }],
      problems: [
        { t: T`Attention contracts`,
          q: T`Let $P$ be row-stochastic with all entries at least $\delta$, and let $x_k$ be the rows of $X$. (a) Show that $\|(PX)_i-(PX)_j\|\le(1-n\delta)\,\mathrm{diam}(X)$. (b) If every score lies in $[-B,B]$, show that every softmax weight is at least $e^{-2B}/n$. (c) With a skip connection, $X\mapsto X+PX$, show that $\mathrm{diam}(X+PX)\ge n\delta\,\mathrm{diam}(X)$, and that for $n=2$ with $P$ uniform the difference between the two tokens does not change.`,
          sol: T`(a) $(PX)_i-(PX)_j=\sum_k(P_{ik}-P_{jk})x_k$. The coefficients sum to 0; their positive and negative parts each sum to $s=1-\sum_k\min(P_{ik},P_{jk})\le1-n\delta$. So the difference is $s$ times the difference of two convex combinations of rows, and its norm is at most $s\,\mathrm{diam}(X)$.

(b) A weight is $e^{s_{ij}}/\sum_le^{s_{il}}\ge e^{-B}/(ne^{B})$.

(c) Take $i,j$ with $\|x_i-x_j\|=\mathrm{diam}(X)$. Then $\|(x_i+(PX)_i)-(x_j+(PX)_j)\|\ge\|x_i-x_j\|-\|(PX)_i-(PX)_j\|\ge\bigl(1-(1-n\delta)\bigr)\mathrm{diam}(X)$. For $n=2$ and $P$ uniform, $(PX)_1=(PX)_2$, so the difference $x_1-x_2$ is unchanged: the skip connection preserves what attention averages away.` },
        { t: T`In-context gradient descent in one dimension`,
          q: T`Take $x_i,y_i\in\mathbb R$ and $L(w)=\frac1{2n}\sum_i(wx_i-y_i)^2$, with $\bar s=\frac1n\sum_ix_i^2$ and the least-squares slope $\hat w=\sum_ix_iy_i/\sum_ix_i^2$. (a) Show that the one-layer prediction is $\hat y_q=\eta\bar s\,\hat w\,x_q$. (b) Show that $k$ steps of gradient descent from 0 give $w_k=\bigl(1-(1-\eta\bar s)^k\bigr)\hat w$, and find the steps $\eta$ for which $w_k\to\hat w$. (c) Which $\eta$ makes one step exact, and why can one layer not do this in higher dimensions with a scalar step?`,
          sol: T`(a) $\frac\eta n\sum_iy_ix_ix_q=\eta\bar s\cdot\frac{\sum_ix_iy_i}{\sum_ix_i^2}\,x_q$.

(b) $L'(w)=\bar s(w-\hat w)$, so $w_{k+1}-\hat w=(1-\eta\bar s)(w_k-\hat w)$ and $w_k-\hat w=(1-\eta\bar s)^k(0-\hat w)$. This converges exactly when $|1-\eta\bar s|<1$, that is $0<\eta<2/\bar s$.

(c) $\eta=1/\bar s$, a Newton step. In $d$ dimensions the curvature is the matrix $\hat\Sigma=\frac1n\sum_ix_ix_i^\top$, and one exact step needs $\hat\Sigma^{-1}$, which depends on the prompt; a scalar step can only be right in every direction when $\hat\Sigma$ is a multiple of the identity.` }],
    },
    graphs: {
      mcq: [
        { t: T`Which aggregation`,
          q: T`Which aggregation distinguishes the neighbor multisets $\{a,b\}$ and $\{a,a,b,b\}$?`,
          opts: [T`sum`, T`mean`, T`max`, T`none of these three`],
          a: 0,
          why: T`The sum doubles, while the mean sees the same proportions and the maximum the same set. Sum followed by a multilayer perceptron gives message passing the full power of the Weisfeiler–Leman test.` },
        { t: T`Regular graphs`,
          q: T`A message passing network is given the triangular prism and $K_{3,3}$, both 3-regular with 6 nodes. Its outputs are`,
          opts: [T`equal, whatever its weights`, T`different if it has enough layers`, T`different if it uses sum aggregation`, T`equal only with mean aggregation`],
          a: 0,
          why: T`Color refinement never separates the nodes of regular graphs of the same degree, and message passing is no stronger. Random node features or higher-order networks are needed.` },
        { t: T`The GCN spectrum`,
          q: T`The GCN propagation matrix $\hat A=\tilde D^{-1/2}(A+I)\tilde D^{-1/2}$ multiplies a signal at graph frequency $\lambda$ (of the graph with self-loops) by`,
          opts: [T`$1-\lambda$`, T`$\lambda$`, T`$e^{-\lambda}$`, T`$1/(1+\lambda)$`],
          a: 0,
          why: T`$\hat A=I-\tilde{\mathcal L}$, with eigenvalues in $(-1,1]$, so repeated application keeps only the lowest frequency: a low-pass filter.` },
        { t: T`The rate of oversmoothing`,
          q: T`On a connected graph, $\|\hat A^KX-\Pi X\|_F\le\lambda^K\|X-\Pi X\|_F$, where $\lambda$ is`,
          opts: [T`the largest modulus of an eigenvalue of $\hat A$ other than 1`, T`the largest eigenvalue of $\hat A$`, T`the smallest degree`, T`the number of edges`],
          a: 0,
          why: T`The eigenvalue 1 belongs to $\tilde D^{1/2}\mathbf 1$, and every other component shrinks by its eigenvalue at each step.` },
        { t: T`Oversquashing`,
          q: T`For $h^{(\ell+1)}=\sigma(\hat Ah^{(\ell)}W_\ell)$ with $|\sigma'|\le1$ and $\|W_\ell\|\le w$, the sensitivity $\|\partial h^{(r)}_v/\partial x_u\|$ is at most`,
          opts: [T`$w^r(\hat A^r)_{vu}$`, T`$w^r$`, T`$(\hat A^r)_{uu}$`, T`$r\,w$`],
          a: 0,
          why: T`The chain rule sums over walks of length $r$ from $u$ to $v$, each weighted by products of entries of $\hat A$. At a bottleneck $(\hat A^r)_{vu}$ is tiny.` }],
      problems: [
        { t: T`An injective sum`,
          q: T`Let $\mathcal X=\{x_1,x_2,x_3\}$, $N=4$ and $f(x_k)=4^{-k}$. (a) Compute $\sum f$ over the multisets $\{x_1,x_1,x_3\}$ and $\{x_2,x_2,x_2\}$. (b) Show that whatever $\varphi$ is used, the mean of $\varphi$ is the same on $\{x_1,x_2\}$ and $\{x_1,x_1,x_2,x_2\}$. (c) Show that the sum is no longer injective once multiplicities may reach $N$.`,
          sol: T`(a) $\frac24+\frac1{64}=\frac{33}{64}$ and $\frac3{16}=\frac{12}{64}$: different, as the base-4 digits $(2,0,1)$ and $(0,3,0)$ are.

(b) Both means are $\frac12\bigl(\varphi(x_1)+\varphi(x_2)\bigr)$.

(c) $N$ copies of $x_2$ give $N\cdot N^{-2}=N^{-1}$, the same as one copy of $x_1$: a digit cannot hold the value $N$.` },
        { t: T`Oversmoothing on a cycle`,
          q: T`Let $G$ be the cycle with $n$ nodes and a self-loop at each, so every degree is 3 and $\hat A=\frac13(A+I)$. (a) Show that the eigenvalues of $\hat A$ are $\mu_k=\frac13\bigl(1+2\cos(2\pi k/n)\bigr)$, $k=0,\dots,n-1$. (b) For $n=10$, find $\lambda=\max_{k\ne0}|\mu_k|$ and the number of rounds after which the distance to the limit has shrunk by a factor of 100. (c) How does that number grow with $n$?`,
          sol: T`(a) $\hat A$ is circulant, so the Fourier vectors are its eigenvectors, and $A$ has eigenvalues $2\cos(2\pi k/n)$.

(b) $\mu_1=\frac13(1+2\cos36^\circ)\approx0.873$, while $\mu_5=-\frac13$ and $\mu_4\approx-0.21$, so $\lambda\approx0.873$. We need $0.873^K\le0.01$, that is $K\ge\ln100/0.136\approx34$ rounds.

(c) $1-\mu_1=\frac23\bigl(1-\cos(2\pi/n)\bigr)\approx\frac{4\pi^2}{3n^2}$, so $K\approx\ln100\cdot\frac{3n^2}{4\pi^2}\approx0.35\,n^2$: on a long cycle, smoothing is slow, and information is also slow to travel.` }],
    },
    operators: {
      mcq: [
        { t: T`Branch and trunk`,
          q: T`In the universal approximation theorem for operators, the sum $\sum_kb_k(u)\,t_k(y)$ separates`,
          opts: [T`a branch that reads the input function at sensors from a trunk that reads the output location`, T`the input function into its Fourier modes`, T`the operator into a linear and a nonlinear part`, T`the training data from the test data`],
          a: 0,
          why: T`The coefficients $b_k$ depend on $u$ only through its values $u(x_1),\dots,u(x_m)$, and the functions $t_k$ depend only on $y$. DeepONet keeps this structure with deep networks.` },
        { t: T`The reconstruction bound`,
          q: T`A DeepONet with $p$ trunk functions and no bias is trained on outputs whose second-moment operator has eigenvalues $\lambda_k=2^{-k}$, $k\ge1$. Its mean squared error is at least`,
          opts: [T`$\sum_{k>p}2^{-k}=2^{-p}$`, T`$2^{-p-1}$`, T`$0$, for a large enough branch net`, T`$p\,2^{-p}$`],
          a: 0,
          why: T`Every prediction lies in a $p$-dimensional space, and the best such space captures $\lambda_1+\dots+\lambda_p$. No branch net can do better.` },
        { t: T`New resolutions`,
          q: T`Why can a trained Fourier neural operator be evaluated on a finer grid than it was trained on?`,
          opts: [T`its parameters are indexed by Fourier modes, not by grid points`, T`it interpolates its input onto the training grid first`, T`it is retrained on the new grid`, T`its kernels are local in grid units`],
          a: 0,
          why: T`The multipliers $R(k)$ act on frequencies, which mean the same on every grid that resolves them. A kernel of fixed width in grid units would change its physical width with the grid.` },
        { t: T`The heat flow`,
          q: T`The heat equation $\partial_tv=\nu\,\partial_{xx}v$ on the circle $[0,1)$, run for time $T$, multiplies the Fourier mode $e^{2\pi ikx}$ by`,
          opts: [T`$e^{-4\pi^2\nu k^2T}$`, T`$e^{-\nu kT}$`, T`$\cos(2\pi kT)$`, T`$1/(1+\nu k^2T)$`],
          a: 0,
          why: T`$\partial_{xx}e^{2\pi ikx}=-4\pi^2k^2e^{2\pi ikx}$. A single Fourier layer with this multiplier represents the solution operator at every resolution.` },
        { t: T`Parametric complexity`,
          q: T`Lanthaler and Stuart showed that, for operators characterized only by $C^r$ or Lipschitz regularity,`,
          opts: [T`neural operators suffer a curse of parametric complexity, an infinite-dimensional analogue of the curse of dimensionality`, T`a single Fourier layer is enough`, T`DeepONets need only polynomially many parameters`, T`regularity makes the parameter count independent of the accuracy`],
          a: 0,
          why: T`Regularity alone does not make operators cheap to learn. Structure does: HJ-Net for Hamilton–Jacobi equations, and the algebraic or sub-(log)-linear sizes proved for particular PDEs.` }],
      problems: [
        { t: T`The reconstruction bound in finite dimensions`,
          q: T`Let $Z$ be a random vector in $\mathbb R^N$, an output function on a grid, with second moment $\Sigma=\mathbb E[ZZ^\top]$ and eigenvalues $\lambda_1\ge\dots\ge\lambda_N$. (a) For a fixed $p$-dimensional subspace $V$ with orthogonal projection $P$, show that $\min_f\mathbb E\|Z-f(Z)\|^2$ over maps $f$ into $V$ is $\mathrm{tr}\,\Sigma-\mathrm{tr}(P\Sigma)$. (b) Use Ky Fan's inequality $\mathrm{tr}(P\Sigma)\le\lambda_1+\dots+\lambda_p$ to obtain the bound for DeepONets, and say when it is attained. (c) For a Brownian motion on $[0,1]$, the antiderivative of white noise, the eigenvalues are $\lambda_k=\bigl((k-\frac12)\pi\bigr)^{-2}$ and their sum is $\frac12$. About how many trunk functions give a relative mean squared error of 1%?`,
          sol: T`(a) For each value of $Z$ the closest point of $V$ is $PZ$, so the minimum is $\mathbb E\|Z-PZ\|^2=\mathbb E\|Z\|^2-\mathbb E\|PZ\|^2=\mathrm{tr}\,\Sigma-\mathrm{tr}(P\Sigma)$.

(b) The error is at least $\mathrm{tr}\,\Sigma-(\lambda_1+\dots+\lambda_p)=\sum_{k>p}\lambda_k$, with equality when $V$ is spanned by the top $p$ eigenvectors (principal component analysis) and $f=P$.

(c) $\sum_{k>p}\bigl((k-\frac12)\pi\bigr)^{-2}\approx\frac1{\pi^2}\int_p^\infty\frac{dx}{x^2}=\frac1{\pi^2p}$, so the relative error is about $\frac2{\pi^2p}$, and $p\approx\frac{200}{\pi^2}\approx21$. The error falls only like $1/p$: rough outputs compress badly.` },
        { t: T`Spectral layers and stencils across resolutions`,
          q: T`(a) A Fourier layer with multiplier $R(k)$ for $|k|\le k_{\max}$ is applied to the samples of $u$ on grids of $n$ points. If $u$ has no modes above $k_{\max}$, show that the output samples come from the same function for every $n>2k_{\max}$. (b) The 3-point filter $(a,1-2a,a)$ in grid units has response $1-2a\bigl(1-\cos(2\pi k/n)\bigr)$ at mode $k$. What happens to this response, for fixed $k$, as $n$ doubles? (c) Which of the two represents the heat flow to a fixed time $T$ at every resolution?`,
          sol: T`(a) On a grid of $n>2k_{\max}$ points the DFT of the samples is $n\hat u_k$ for $|k|\le k_{\max}$ and 0 otherwise, so multiplying by $R$ and inverting gives the samples of $\sum_{|k|\le k_{\max}}R(k)\hat u_ke^{2\pi ikx}$, the same function for every such $n$.

(b) For fixed $k$, $1-\cos(2\pi k/n)\approx2\pi^2k^2/n^2$, so the deviation from 1 shrinks by a factor of 4: on a finer grid the same filter smooths much less, and it would have to be relearned.

(c) The Fourier layer with $R(k)=e^{-4\pi^2\nu k^2T}$. The stencil matches the heat flow only on the grid it was tuned for.` }],
    },
  });
})();
