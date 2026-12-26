/* At the frontier. App.frontier[unit] lists two or three ways the ideas of a unit are used in current research; it is
   shown at the end of the unit's notes and its papers are listed in the unit's Sources stage. App.lineageFrontier[lineage]
   says where a lineage of the Generations page is heading after its last generation. Each item is
   { h: heading, t: text (markup as in the notes), refs: [library ids] }. The papers are in data/library.js under
   "at the frontier"; every claim was checked against the papers on December 25 and 26, 2026. */
(() => {
  'use strict';
  const T = String.raw, App = window.App;
  const F = App.frontier = App.frontier || {}, G = App.lineageFrontier = App.lineageFrontier || {};
  const I = (h, t, ...refs) => ({ h, t, refs });

  /* ---------- Preliminaries ---------- */
  F.probability = [
    I('Guarantees for generated text', T`Conformal prediction needs one assumption from this unit, that the data are exchangeable, and turns it into a coverage guarantee for any black-box model. Quach et al. use it to decide when to stop sampling answers from a language model, so that the set of answers contains an acceptable one with a probability chosen in advance.`, 'quach24'),
    I('Diffusion models run on conditional expectations', T`A diffusion model's denoiser is trained by least squares, so it learns the conditional expectation $\mathbb E[x_0\mid x_t]$, and Tweedie's formula turns that into the score that drives sampling ([Unit 22](#u-diffusion)). Chen et al. prove that the samples are then about as accurate as the learned score.`, 'chen23'),
  ];
  F.linear = [
    I('Language models are fitted by maximum likelihood', T`Pretraining a language model minimizes the softmax cross-entropy of this unit over a vocabulary of tens or hundreds of thousands of tokens: it is maximum likelihood for next-token prediction. The scaling laws of [Unit 26](#u-scaling) are power laws in exactly this loss.`, 'kaplan20'),
    I('Linear probes read what a network represents', T`A logistic regression fitted to a network's internal activations, a *linear probe*, tests whether a concept is linearly encoded there. Park, Choe and Veitch make the idea that concepts are directions precise, and connect it both to probing and to steering a model's outputs.`, 'park24lrh'),
  ];
  F.biasvar = [
    I('Past the U-shaped curve', T`The bias–variance trade-off predicts a U-shaped test error, yet large networks fit their training data exactly and still generalize. Past the interpolation threshold the test error can fall again, *double descent*, and the analysis of ridgeless regression in [Unit 24](#u-rmt) says when fitting noise is harmless.`, 'belkin18', 'hastie22'),
    I('Choosing a model size by extrapolation', T`At the scale of language models nobody cross-validates over model sizes. Hoffmann et al. fitted power laws to more than 400 smaller runs and chose the size of Chinchilla by extrapolating them; a later replication shows how delicate such fits are.`, 'hoffmann22', 'besiroglu24'),
  ];
  F.classical = [
    I('Trees still win on tables', T`On medium-sized tabular datasets, around 10,000 samples, gradient-boosted trees and random forests still beat deep networks, and Grinsztajn, Oyallon and Varoquaux trace why. The methods of this unit remain the baseline any new tabular model must beat.`, 'grinsztajn22'),
    I('A pretrained transformer as the learner', T`TabPFN is a transformer trained on 100 million synthetic datasets. Given a new table, it predicts in a single forward pass by in-context learning, updating no weights, and it outperforms earlier methods on datasets of up to 10,000 samples.`, 'hollmann25'),
  ];
  F.unsupervised = [
    I('Dictionary learning inside language models', T`A sparse autoencoder, an autoencoder with a sparsity penalty on its code, splits a network's activations into many more directions than it has neurons. Bricken et al. decompose a layer of 512 neurons into more than 4,000 features, many of which a person can interpret.`, 'bricken23'),
    I('Generators that work in a learned latent space', T`Many large image generators do not work on pixels: an autoencoder first compresses each image, and the generative model is trained in its latent space, as in DiT. Such a compression is a nonlinear cousin of the principal components of this unit.`, 'peebles23'),
  ];

  /* ---------- Part I ---------- */
  F.learning = [
    I('The three errors, measured at scale', T`Scaling laws fit the test loss of language models as $E+A/N^{\alpha}+B/D^{\beta}$: an irreducible term, a term that falls with the number of parameters $N$ (approximation), and one that falls with the number of training tokens $D$ (estimation and optimization together). The fit tells a lab how to split a compute budget between the two.`, 'hoffmann22'),
    I('Lowering the risk after training', T`A trained model can also be made more accurate by letting it compute longer when it answers. Snell et al. find that spending inference compute adaptively is more than 4 times as efficient as best-of-$N$ sampling, and at equal FLOPs can beat a model 14 times larger on problems the small model solves some of the time.`, 'snell25'),
  ];
  F.networks = [
    I('Backpropagation within a memory budget', T`Backpropagation keeps every activation of the forward pass. Gradient checkpointing stores only about $\sqrt n$ of them for $n$ layers and recomputes the rest during the backward pass; it took a 1,000-layer residual network from 48 GB to 7 GB of memory for about 30% more time.`, 'chen16ckpt'),
    I('Networks of networks, routed', T`In a mixture of experts, a small router sends each token through a few of many feed-forward blocks, so the parameter count grows without the cost per token. DeepSeek-V3 has 671 billion parameters, activates 37 billion of them per token, and was trained with FP8 mixed precision.`, 'deepseekv3'),
  ];

  /* ---------- Part II ---------- */
  F.density = [
    I('Universal approximation for operators', T`Neural operators learn maps between function spaces, for example from the coefficients of a PDE to its solution, and come with universal approximation theorems in the spirit of this unit. They serve as fast surrogates for simulations ([Unit 34](#u-operators)).`, 'kovachki23'),
    I('An architecture from the Kolmogorov–Arnold theorem', T`The Kolmogorov–Arnold theorem writes every continuous function of several variables with sums and compositions of continuous functions of one variable. KANs follow it: they learn one-dimensional spline functions on the edges of the network instead of fixing an activation on its nodes.`, 'liu24kan'),
  ];
  F.rates = [
    I('Rates become scaling exponents', T`A rate such as $N^{-s/d}$ is a scaling law in the number of parameters $N$. Bahri et al. explain the exponents seen in practice the same way: in the resolution-limited regime the loss falls with a power set by the intrinsic dimension of the data rather than its raw dimension.`, 'bahri24'),
    I('A curse for operators', T`The counting behind lower bounds bites harder for operators. Lanthaler and Stuart show a *curse of parametric complexity*: for general smooth operators the number of parameters must grow faster than any power of $1/\varepsilon$, so operator learning has to use extra structure, as their HJ-Net does for Hamilton–Jacobi equations.`, 'lanthaler23'),
  ];
  F.depth = [
    I('How much of the depth is used?', T`Depth separation shows that some functions need depth. In trained language models, Gromov et al. find that up to about half of the layers can be removed with little loss on question-answering benchmarks, so a trained network need not use its depth evenly.`, 'gromov24'),
    I('Depth for reasoning, written out', T`A transformer of fixed depth is a shallow circuit, which limits how long a computation it can carry out in one pass. Writing intermediate steps adds depth: Merrill and Sabharwal show that a chain of thought of polynomial length lets transformers solve exactly the problems in P.`, 'merrill24'),
  ];
  F.dimension = [
    I('Real data has low intrinsic dimension', T`The curse is about the dimension of the data, not the number of pixels. Pope et al. estimate that image datasets have a low intrinsic dimension, and find that lower dimension means easier learning and better generalization.`, 'pope21'),
    I('Scaling exponents from the dimension', T`Sharma and Kaplan argue that the exponent of neural scaling laws is set by the intrinsic dimension $d$ of the data manifold, about $4/d$, the same trade-off between smoothness and dimension as in this unit.`, 'sharma22'),
  ];

  /* ---------- Part III ---------- */
  F.gd = [
    I('Training at the edge of stability', T`The descent lemma asks for a step size below $2/L$. Real networks break that rule and still train: the sharpness rises until it hovers near $2/\eta$, and the loss keeps falling, though not monotonically. Explaining why is an active question of optimization theory.`, 'cohen21'),
    I('One run for many training lengths', T`How the step size should change during training is settled in practice by schedules. Hägele et al. show that a constant learning rate followed by a short cooldown matches a cosine schedule, so one run can be stopped at many lengths, which makes scaling-law experiments much cheaper.`, 'hagele24'),
  ];
  F.momentum = [
    I('Momentum, orthogonalized', T`Muon takes the momentum of this unit and, for each weight matrix, replaces the update by the nearest orthogonal matrix, computed with a few Newton–Schulz iterations. Liu et al. add weight decay and per-parameter update scaling and report about twice the computational efficiency of AdamW in compute-optimal training of language models.`, 'liu25muon'),
    I('Averaging in place of a schedule', T`Schedule-free methods replace the decaying learning-rate schedule by a mix of momentum and iterate averaging, so the length of training need not be fixed in advance. Schedule-Free AdamW won the self-tuning ruleset of the AlgoPerf training-algorithms competition.`, 'defazio24', 'kasimbeg25'),
  ];
  F.sgd = [
    I('How large can a batch be?', T`The gradient noise of this unit decides how much a larger batch helps: past a *critical batch size*, doubling the batch no longer halves the number of steps. Zhang et al. find that this critical size grows mainly with the amount of training data, not with the size of the model.`, 'zhang25cbs', 'mccandlish18'),
    I('Scaling rules from stochastic differential equations', T`Modeling SGD by a stochastic differential equation explains the linear rule for scaling the learning rate with the batch size. Malladi et al. derive the corresponding equations for RMSprop and Adam, and from them a square-root rule for changing the batch size of adaptive methods.`, 'malladi22'),
  ];
  F.saddles = [
    I('Learning in stages, saddle to saddle', T`Training often sits on a plateau near a saddle and then drops. For targets that depend on a few coordinates of a $d$-dimensional input, Abbe, Boix-Adserà and Misiakiewicz conjecture, and prove in a class of cases, that SGD picks up the relevant directions in saddle-to-saddle stages and needs time of order $d^{\max(\mathrm{Leap},2)}$, where the leap measures how hierarchical the target is.`, 'abbe23'),
    I('Minima that can be averaged', T`Fine-tuned models that start from the same pretrained weights often end in a single low-error basin, so their weights can be averaged. Such *model soups* gain accuracy at no extra inference cost; a soup of ViT-G models reached 90.94% top-1 accuracy on ImageNet.`, 'wortsman22'),
  ];

  /* ---------- Part IV ---------- */
  F.vc = [
    I('PAC bounds for every definable architecture', T`Kratsios et al. prove a finite agnostic PAC sample complexity, in the sense of this unit, for every fixed feedforward architecture whose layers are definable in an o-minimal structure, attention, pooling and normalization included, with no bound on the weights ([Unit 27](#u-definable)).`, 'kratsios26a'),
    I('Why counting cannot be the whole story', T`Nagarajan and Kolter construct overparameterized models trained by gradient descent for which every two-sided uniform convergence bound is nearly vacuous although the models generalize, and observe bounds that grow with the size of the dataset. Current theory therefore looks for bounds that depend on the algorithm and on the network it returns.`, 'nk'),
  ];
  F.rademacher = [
    I('Norm-based bounds for attention', T`Edelman, Goel, Kakade and Zhang prove a covering-number bound for attention that gives norm-based generalization bounds for transformers: a bounded-norm attention head can learn a sparse function of a context of length $T$ with a sample complexity that grows only like $\log T$.`, 'edelman22'),
    I('Testing 40 complexity measures', T`Jiang et al. trained thousands of networks and compared more than 40 complexity measures with the generalization gaps actually observed. Many norm-based measures, including the product of spectral norms behind well-known bounds, tracked the gap poorly or even negatively, while measures based on sharpness did best.`, 'jiang20'),
  ];
  F.pacbayes = [
    I('Bounds that explain by compression', T`Lotfi et al. use a PAC-Bayes prior that favors short descriptions, train networks in a random low-dimensional subspace and quantize the weights. Their bounds were the tightest of their time on image tasks, and they show that large models compress far more than expected.`, 'lotfi22pb'),
    I('Non-vacuous bounds for language models', T`The same idea scales up. With a low-rank compression called SubLoRA, Lotfi et al. prove the first non-vacuous generalization bounds for pretrained language models, with up to 849 million parameters, and find that larger models are more compressible and get better bounds.`, 'lotfi24'),
  ];
  F.rethinking = [
    I('Generalization long after memorization', T`Networks trained on small algorithmic tasks, such as division modulo 97, can sit at chance on validation data long after fitting the training set and then jump to perfect accuracy. This *grokking* is a clean test for any theory of generalization; [Unit 20](#u-implicit) gives a proof of one mechanism.`, 'power22'),
    I('Memorization grows with scale', T`Large language models memorize too: Carlini et al. find that the amount of training data a model emits verbatim grows log-linearly with model size, with how often an example is duplicated, and with the length of the prompt. Fitting the training data and generalizing are not exclusive, as this unit argues.`, 'carlini23'),
  ];

  /* ---------- Part V ---------- */
  F.architectures = [
    I('Equivariant networks for atoms', T`Machine-learned force fields must respect rotations and the relabeling of identical atoms. MACE builds these symmetries into message passing with higher-order messages: four-body messages need only two layers and reached state-of-the-art accuracy on molecular benchmarks.`, 'batatia22'),
    I('Attention and recurrence in one model', T`Jamba interleaves transformer layers with Mamba state space layers and adds mixture-of-experts blocks, for higher throughput and a smaller memory footprint than a pure transformer; it gives strong results on contexts of up to 256,000 tokens.`, 'lieber24'),
  ];
  F.dynamics = [
    I('Continuous flows, trained without simulation', T`A residual network is a discretized flow, and a continuous normalizing flow carries noise to data along an ODE. Flow matching trains the ODE's vector field by regression, without solving the ODE during training; Stable Diffusion 3 uses straight paths of this kind (rectified flow) with a transformer.`, 'lipman23', 'esser24'),
    I('Certified stability for learned controllers', T`Learning Lyapunov functions and certifying them is the instructor's own research: networks trained on Zubov's equation and checked with SMT solvers in the LyZNet tool, and nonlinear optimal controllers computed by physics-informed policy iteration with formally verified stability.`, 'liu23', 'lyznet', 'meng24'),
  ];
  F.rl = [
    I('Aligning language models', T`Reinforcement learning from human feedback fits a reward model to human rankings and then improves the language model with a policy-gradient method. Labelers preferred the resulting 1.3-billion-parameter InstructGPT to the 175-billion-parameter GPT-3; DPO later solved the same KL-regularized problem in closed form, leaving a classification loss on pairs of answers.`, 'ouyang22', 'rafailov23'),
    I('Reasoning learned from rewards', T`DeepSeek-R1 learned long chains of reasoning by large-scale reinforcement learning with rule-based rewards, such as whether a math answer is correct. Its algorithm, GRPO, is a policy gradient whose baseline, as in this unit, is estimated from a group of answers to the same question instead of a learned critic.`, 'deepseekr1', 'shao24'),
  ];
  F.verify = [
    I('A verifier that keeps winning', T`α,β-CROWN combines the bound propagation of this unit with branch and bound on ReLU splits, on GPUs, and has won the international verification competition VNN-COMP every year from 2021 to 2025. Its newest cutting planes, inferred during the branch-and-bound search, verify more instances on large networks.`, 'abcrown', 'zhou24biccos'),
    I('Certificates at ImageNet scale', T`Averaging a classifier over Gaussian noise gives a classifier that is certifiably robust in the $\ell_2$ norm, with a radius computed from the probabilities of its two most likely classes. Cohen, Rosenfeld and Kolter certify 49% top-1 accuracy on ImageNet within radius 0.5, at a scale where exact verification is out of reach.`, 'cohen19rs'),
  ];

  /* ---------- Part VI ---------- */
  F.ntk = [
    I('Which training examples made this prediction?', T`TRAK traces a model's predictions back to its training examples with the *after kernel*, the neural tangent kernel of the trained network, compressed by random projections. With a handful of trained models it matches attribution methods that need thousands.`, 'park23trak'),
    I('Where the kernel picture stops', T`In high dimension, random-feature and neural tangent models fit only low-degree polynomials of the input with a given amount of data, while trained networks can do better. Much current theory, such as [Unit 23](#u-meanfield), studies how training leaves the kernel regime.`, 'ghorbani21'),
  ];
  F.implicit = [
    I('Grokking, proved', T`Lyu et al. prove that with a large initialization and a small weight decay, training first behaves like a kernel method that overfits and much later switches sharply to a min-norm or max-margin solution that generalizes. The implicit bias changes during training, and grokking results.`, 'lyu24grok'),
    I('Flatness as a training objective', T`If flat minima generalize better, one can look for them directly. Sharpness-Aware Minimization minimizes the largest loss in a small ball around the weights, a min–max problem handled with gradient steps at about twice the cost, and improved accuracy across many benchmarks.`, 'foret21'),
  ];
  F.init = [
    I('A phase diagram for transformers at initialization', T`The order-and-chaos analysis of this unit extends to transformers. Giorlandino and Goldt show that, depending on the strength of the residual connections and the scale of the query and key weights, self-attention either maps all tokens to the same representation (rank collapse), concentrates its attention too sharply (entropy collapse), or stays trainable.`, 'giorlandino26'),
    I('Transformers without normalization layers', T`Layer normalization in trained transformers often acts like an S-shaped squashing curve. Replacing it by the elementwise $\mathrm{DyT}(x)=\tanh(\alpha x)$, with a learned $\alpha$, matches or beats normalized transformers, mostly without retuning, from vision to language models.`, 'zhu25dyt'),
  ];
  F.diffusion = [
    I('Diffusion for molecules', T`AlphaFold 3 predicts the joint structure of proteins, nucleic acids, small molecules and ions with a diffusion module that generates atom positions. RFdiffusion fine-tunes a structure-prediction network to denoise protein backbones and designs binders and symmetric assemblies that were confirmed in the lab.`, 'abramson24', 'watson23'),
    I('Diffusion for the weather', T`GenCast is a diffusion model that produces ensembles of global weather forecasts up to 15 days ahead. It had greater skill than ECMWF's ENS, the leading operational ensemble, on 97.2% of 1,320 targets.`, 'price25'),
    I('Diffusion for text', T`LLaDA replaces next-token prediction by a masked diffusion process: a transformer learns to fill in masked tokens at every level of masking. An 8-billion-parameter LLaDA trained from scratch is competitive with LLaMA3 8B in in-context learning.`, 'nie25'),
  ];

  /* ---------- Part VII ---------- */
  F.meanfield = [
    I('Hyperparameters that transfer across depth', T`μP lets a learning rate tuned on a narrow network work on a wide one. Depth-μP extends this to depth by dividing each residual block, and its update, by the square root of the depth, so hyperparameters also transfer from shallow to deep networks.`, 'yang24depth'),
    I('Which parameterization, really?', T`Everett et al. trained tens of thousands of models, up to 27 billion parameters, across optimizers and parameterizations. With the right per-layer learning rates every parameterization transferred, standard parameterization with their prescription beat μP, and Adam's $\epsilon$ had to be scaled too.`, 'everett24'),
  ];
  F.rmt = [
    I('Spectra of trained weights', T`The eigenvalues of trained weight matrices leave the Marchenko–Pastur law of random ones and develop heavy, power-law tails. Martin, Peng and Mahoney use power-law fits to these spectra to compare the quality of hundreds of pretrained models without any training or test data.`, 'martin21'),
    I('A solvable model of scaling laws', T`If the data covariance has a power-law spectrum, a linear random-feature model has a test loss that is a power law in both the number of features and the number of samples. Maloney, Roberts and Sully solve such a model with the random-matrix tools of this unit.`, 'maloney22'),
  ];
  F.adaptive = [
    I('Whole-matrix preconditioning wins a benchmark', T`AlgoPerf times training algorithms on fixed hardware across many workloads. Its externally tuned ruleset was won by Distributed Shampoo, 28% faster than the baseline; Shampoo's preconditioner is a Kronecker product of two small matrices, an approximation to full-matrix AdaGrad, where Adam's is diagonal.`, 'kasimbeg25'),
    I('Adam in a better basis', T`Vyas et al. show that Shampoo is Adafactor run in the eigenbasis of Shampoo's preconditioner. Running Adam in that slowly changing basis instead, their SOAP cut iterations by over 40% and wall-clock time by over 35% compared with AdamW when pretraining language models with large batches.`, 'vyas25'),
  ];
  F.scaling = [
    I('Paying for inference', T`Compute-optimal training ignores what a model costs to use. Counting inference too, Sardana et al. find that when demand is large it pays to train smaller models on more tokens than the Chinchilla rule suggests.`, 'sardana24'),
    I('When the data run out', T`Muennighoff et al. find that repeating data for up to about four epochs is almost as good as fresh data, and fit a scaling law for how much repeated tokens are worth after that.`, 'muennighoff23'),
    I('Precision as a scaling variable', T`Kumar et al. add numerical precision to scaling laws: training in lower precision reduces a model's effective parameter count, and quantizing after training hurts more the more data the model saw, so that past some point more pretraining data makes the quantized model worse.`, 'kumar25'),
  ];

  /* ---------- Part VIII ---------- */
  F.definable = [
    I('What backpropagation really computes', T`On a nonsmooth network, backpropagation does not return a Clarke subgradient in general. Bolte and Pauwels model its output by *conservative fields*, which exist for definable networks, and prove that SGD as it is implemented in practice converges in values.`, 'bolte20'),
    I('Tame geometry as a research program', T`Bareilles et al. survey how o-minimality organizes deep learning theory, from definable networks to the convergence of the methods that train them: a good place to start research on this unit.`, 'bareilles25'),
  ];
  F.circuits = [
    I('Compiling programs into transformers', T`RASP is a programming language whose primitives are attention and feed-forward steps, so a RASP program bounds the layers and heads a transformer needs. Tracr compiles RASP programs into actual transformer weights with a known mechanism, a ground truth for testing interpretability tools.`, 'weiss21', 'lindner23'),
    I('Finding the algorithm in a trained model', T`Interpretability runs the compilation backwards. Wang et al. find a circuit of about two dozen attention heads, in seven classes, that carries out a language task in GPT-2 small, the largest reverse-engineering of a natural behavior of a language model at the time.`, 'wang23ioi'),
  ];
  F.regularity = [
    I('Besov rates for generative models', T`The Besov-space rates of this unit now apply to generative models. Oko, Akiyama and Suzuki prove that diffusion models estimate a density at nearly the minimax rate over Besov spaces, and that they adapt to data of low intrinsic dimension, with a rate set by that dimension instead of the ambient one.`, 'oko23'),
    I('Prediction is compression', T`A model that predicts well compresses well, which ties learning to the algorithmic complexity at the end of this unit. Delétang et al. turn Chinchilla 70B, trained mostly on text, into a compressor that shrinks ImageNet patches to 43.4% of their size, against 58.5% for PNG.`, 'deletang24'),
  ];

  /* ---------- Part IX ---------- */
  F.convnets = [
    I('Convolutions catch up', T`ConvNeXt modernizes a ResNet step by step with design choices from vision transformers while keeping pure convolutions, and competes with Swin transformers: 87.8% top-1 accuracy on ImageNet and better results on detection and segmentation.`, 'liu22convnext'),
    I('Transformers replace the U-Net', T`Diffusion models were built on convolutional U-Nets. DiT replaces the U-Net by a transformer on latent patches; its sample quality improves steadily with forward-pass compute and reached an FID of 2.27 on ImageNet at 256×256.`, 'peebles23'),
  ];
  F.sequence = [
    I('State space models and attention are one family', T`Dao and Gu show that structured state space models and a family of attention variants are two ways of multiplying by the same semiseparable matrices. The duality gives Mamba-2, whose core layer is 2 to 8 times faster than Mamba's while staying competitive with transformers on language modeling.`, 'dao24'),
    I('The LSTM, scaled up', T`xLSTM revisits the gates of this unit: exponential gating, together with a matrix memory whose update can be computed in parallel, makes LSTM-based models competitive with transformers and state space models in performance and scaling.`, 'beck24'),
  ];
  F.transformers = [
    I('Depth without collapse', T`Noci et al. show that rank collapse at initialization, all tokens looking alike, makes the gradients of the queries and keys vanish, and that scaling the residual branches with depth prevents it, the same lesson as the depth section of this unit.`, 'noci22'),
    I('Reading a production transformer', T`Attribution graphs trace the intermediate steps a large transformer takes from a prompt to its answer. Lindsey et al. use them on Claude 3.5 Haiku to follow multi-step reasoning, planning in poems, arithmetic and refusals.`, 'lindsey25'),
  ];
  F.graphs = [
    I('Message passing forecasts the weather', T`GraphCast is a graph neural network that passes messages on a multi-scale mesh over the globe. Trained on decades of reanalysis data, it beat ECMWF's deterministic forecast HRES on 90% of 1,380 verification targets.`, 'lam23'),
    I('Graph networks that discover materials', T`GNoME trains graph networks at scale, with active learning, to predict whether a crystal is stable. It found 2.2 million new crystal structures, about 380,000 of them stable, an order-of-magnitude expansion of the stable materials known.`, 'merchant23'),
  ];
  F.operators = [
    I('Neural operators forecast the weather', T`FourCastNet mixes tokens with adaptive Fourier neural operators inside a vision transformer and forecasts global weather at 0.25° resolution, producing a week-long forecast in under 2 seconds, orders of magnitude faster than numerical weather prediction.`, 'pathak22'),
    I('Surrogates for simulation and design', T`Azizzadenesheli et al. review how neural operators augment or replace numerical simulators in fluid dynamics, weather and materials while running four to five orders of magnitude faster, and how, being differentiable, they solve inverse design problems directly.`, 'azizzadenesheli24'),
    I('The same task at foundation-model scale', T`Aurora, a 1.3-billion-parameter model pretrained on over a million hours of Earth-system data, is fine-tuned to forecast air quality, ocean waves, tropical cyclone tracks and high-resolution weather, beating operational forecasts at a far lower computational cost.`, 'bodnar25'),
  ];

  /* ---------- the lineages of the Generations page ---------- */
  G.classifiers = [
    I('In-context learning becomes the classifier', T`TabPFN, the newest method on this map, updates no weights at test time: a transformer pretrained on synthetic datasets reads the training table as its context. Why in-context learning works, for instance whether transformers carry out least squares or gradient descent inside, is open research.`, 'hollmann25', 'garg22', 'vonoswald23'),
    I('Trees are not finished', T`On medium-sized tables, ensembles of trees still beat deep networks, so this lineage branches rather than ends.`, 'grinsztajn22'),
    I('Linear readouts of large models', T`Many classifiers today are a linear layer on top of a large pretrained model, which works when concepts are linear directions in its representation.`, 'park24lrh'),
  ];
  G.optimizers = [
    I('Non-diagonal preconditioning in practice', T`Distributed Shampoo won the externally tuned ruleset of AlgoPerf, and SOAP, Adam run in Shampoo's eigenbasis, is simpler and faster still: the whole-matrix generation is moving into practice.`, 'kasimbeg25', 'vyas25'),
    I('Muon at scale', T`Muon has been scaled to a 16-billion-parameter mixture-of-experts model trained on 5.7 trillion tokens, at about twice the efficiency of AdamW.`, 'liu25muon'),
    I('No schedule to choose', T`Schedule-free methods, and constant learning rates with a short cooldown, remove the need to fix the length of training in advance.`, 'defazio24', 'hagele24'),
  ];
  G.networks = [
    I('Hybrids and dualities', T`State space models and attention turn out to be two views of one family (Mamba-2), and models such as Jamba interleave both kinds of layer.`, 'dao24', 'lieber24'),
    I('Experts by the hundreds of billions', T`Mixture-of-experts transformers such as DeepSeek-V3, with 671 billion parameters but 37 billion per token, decouple the parameter count from the cost per token.`, 'deepseekv3'),
    I('Old families, new forms', T`Modernized convolutions (ConvNeXt) and recurrences (xLSTM) compete with transformers again, while transformers have replaced the U-Net inside diffusion models (DiT).`, 'liu22convnext', 'beck24', 'peebles23'),
  ];
  G.generative = [
    I('Straight paths at scale', T`Flow matching with straight paths, rectified flow, drives large image models such as Stable Diffusion 3.`, 'esser24'),
    I('Diffusion for science', T`Diffusion now predicts biomolecular structures (AlphaFold 3), designs proteins (RFdiffusion) and forecasts weather ensembles (GenCast).`, 'abramson24', 'watson23', 'price25'),
    I('Diffusion for language, and its theory', T`Masked diffusion language models such as LLaDA challenge next-token prediction, and theory shows that diffusion models estimate distributions at nearly minimax rates.`, 'nie25', 'oko23'),
  ];
  G.ingredients = [
    I('Normalization optional', T`An elementwise $\tanh(\alpha x)$, DyT, can replace layer normalization in transformers.`, 'zhu25dyt'),
    I('Transfer across depth and parameterizations', T`Depth-μP extends hyperparameter transfer to depth, and a large study finds that every parameterization can transfer with the right per-layer learning rates.`, 'yang24depth', 'everett24'),
    I('Fewer bits', T`Training with 8-bit floating point works at the largest scales (DeepSeek-V3), and scaling laws for precision say how many bits are worth paying for.`, 'deepseekv3', 'kumar25'),
  ];
  G.generalization = [
    I('Bounds for language models', T`Compression bounds are non-vacuous even for pretrained language models with hundreds of millions of parameters.`, 'lotfi22pb', 'lotfi24'),
    I('Memorization and grokking', T`Theory now has to account for models that memorize more as they grow, and that can generalize long after fitting their data.`, 'carlini23', 'power22', 'lyu24grok'),
    I('Compute at test time', T`Accuracy now also depends on how much a model computes while answering, a resource that classical bounds do not see.`, 'snell25'),
  ];
  G.approximation = [
    I('Architectures from approximation theorems', T`KANs build the Kolmogorov–Arnold representation theorem into an architecture.`, 'liu24kan'),
    I('Operators and their curse', T`Universal approximation now holds for operators between function spaces, together with a curse of parametric complexity that only extra structure lifts.`, 'kovachki23', 'lanthaler23'),
    I('From smoothness to algorithms', T`Rates measured by algorithmic complexity rather than smoothness, and the equivalence of prediction and compression, point toward a theory of what networks learn to compute.`, 'kratsios26b', 'deletang24'),
  ];
  G.rl = [
    I('Rewards that can be checked', T`Reasoning models such as DeepSeek-R1 are trained with rule-based rewards and GRPO, a policy gradient without a critic.`, 'deepseekr1', 'shao24'),
    I('Preferences without a reward model', T`DPO turns preference learning into a classification loss, while RLHF with PPO remains the reference point.`, 'rafailov23', 'ouyang22'),
    I('Thinking longer', T`How to spend compute at test time, searching and checking answers, has become a design question of its own.`, 'snell25'),
  ];
})();
