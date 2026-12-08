/* Study notes, lectures 9b to 10c. */
(function () {
  var N = window.C.notes, R = String.raw;

  N.l9b = {
    assigned: 'Poole and Mackworth 7.3.2, 7.5 and 7.6',
    sum: 'Predict with a function that has adjustable weights, and set the weights by reducing error on the training data. A linear function has an exact answer. Everything else uses gradient descent. Squash the linear function through a sigmoid and you have a classifier, which can only draw straight boundaries. The two ways past that are kernels, which compute in a richer feature space, and neural networks, which learn the features.',
    goals: ['Derive the gradient-descent update for linear regression and for a sigmoid unit.', 'Explain linear separability and why XOR needs more than one linear unit.', 'Trace a forward and a backward pass through a small network.'],
    keys: ['Linear regression predicts Σ wᵢXᵢ (with X₀ = 1) and minimizes the sum of squared errors. It has a closed-form solution.',
      'Gradient descent: move each weight a small step against the gradient of the error. Step size is the learning rate η.',
      'Incremental updates use one example at a time, stochastic picks examples at random, batch uses many per step.',
      'A linear classifier applies an activation function to the linear sum. The sigmoid 1/(1+e⁻ˣ) is smooth, with derivative f(1−f).',
      'A linear classifier separates classes with a hyperplane. XOR is not linearly separable.',
      'The kernel trick replaces dot products with a kernel K(x, w) = φ(x)·φ(w), so you work in a high-dimensional space without constructing it. A support vector machine finds the widest-margin boundary there.',
      'A neural network stacks layers of units o = f(Σ w v). Without the nonlinearity f, the stack collapses to one linear map.',
      'Backpropagation is the chain rule applied layer by layer from the output back, giving every weight’s gradient in one pass.',
      'Ensembles combine models: random forests average many trees to cut variance; boosting trains each new model on what the previous ones got wrong.'],
    body: R`
<h3>Linear regression</h3>
<p>Predict a number as a weighted sum of the inputs. Add a constant feature \(X_0 = 1\) so the offset is just another weight:</p>
\[ \hat Y_w(e) = \sum_{i=0}^{n} w_i\,X_i(e), \qquad \mathrm{Error}(E, w) = \sum_{e \in E} \big(Y(e) - \hat Y_w(e)\big)^2. \]
<p>The error is a quadratic bowl in the weights, so its minimum can be written down. Stack the examples as rows of a matrix \(X\) and the targets as a vector \(y\). Setting the gradient to zero gives the normal equations,</p>
\[ w = (X^{\top}X)^{-1}X^{\top}y. \]
<p>(The slide writes the same thing with examples as columns.) This is the only model in the lecture with an exact solution.</p>

<h3>Gradient descent</h3>
<p>For anything else, start somewhere and walk downhill:</p>
\[ w_i \leftarrow w_i - \eta\,\frac{\partial\,\mathrm{Error}}{\partial w_i}. \]
<p>For squared error on a linear model the derivative is \(-2\sum_e \delta(e)\,X_i(e)\) with \(\delta(e) = Y(e) - \hat Y(e)\). Fold the 2 into \(\eta\):</p>
<pre class="algo">initialize w0 ... wn randomly
repeat until a stopping criterion holds:
    for each example e:
        δ := Y(e) − Σi wi·Xi(e)
        for each i:  wi := wi + η·δ·Xi(e)</pre>
<p>Updating after every example is <b>incremental</b> gradient descent. Choosing the examples at random makes it <b>stochastic</b> (SGD). Accumulating over a batch before updating is <b>batch</b> gradient descent; with the batch equal to the whole data set it is ordinary gradient descent. Small batches are noisy and cheap, and in practice they get further per unit of computation. Too large a learning rate overshoots and diverges. Too small a one crawls.</p>

<h3>From regression to classification</h3>
<p>For a yes-or-no target, the prediction should lie between 0 and 1. Pass the linear sum through a squashing <b>activation function</b> \(f\): \(\hat Y_w(e) = f\big(\sum_i w_i X_i(e)\big)\). A step function gives a hard decision and has no useful derivative. The <b>sigmoid</b> (logistic function) is the smooth version:</p>
\[ f(x) = \frac{1}{1+e^{-x}}, \qquad f'(x) = f(x)\,\big(1 - f(x)\big). \]
<p>The chain rule adds one factor to the update: \(w_i \leftarrow w_i + \eta\,\delta\,f'\big(\textstyle\sum_j w_j X_j\big)\,X_i\). (If you minimize log loss instead of squared error, the \(f'\) cancels and the update is the same as for linear regression. The book shows both.)</p>
<div class="ex"><h4>Worked example</h4>
<p>Trained on the discussion-board data from lecture 7a, the lecture reports a model close to</p>
\[ \mathit{Reads}(e) = f\big(-8 + 7\,\mathit{Short}(e) + 3\,\mathit{New}(e) + 3\,\mathit{Known}(e)\big). \]
<p>A short, new article by a known author scores \(f(5) = 0.99\). A short follow-up by an unknown author scores \(f(-1) = 0.27\). A long article scores at most \(f(-2) = 0.12\). Compare with the decision tree: the same three features matter, combined by adding instead of branching.</p></div>
<p><b>Linear separability.</b> The prediction crosses 0.5 exactly where \(\sum_i w_i X_i = 0\), which is a hyperplane. A linear classifier can be right on every example only if some hyperplane has all of one class on each side. AND and OR are linearly separable. <b>XOR</b> is not: no line puts (0,1) and (1,0) on one side and (0,0) and (1,1) on the other.</p>

<h3>Fix one: a richer space (kernels and SVMs)</h3>
<p>Data that no line separates may be separable after a nonlinear change of coordinates. Points inside and outside an ellipse are not linearly separable in \((x_1, x_2)\). Map them with</p>
\[ \phi(x_1, x_2) = \big(x_1^2,\; \sqrt2\,x_1x_2,\; x_2^2\big) \]
<p>and the ellipse becomes a plane. The <b>kernel trick</b> is that you never have to compute \(\phi\). Many algorithms use the data only through dot products, and here</p>
\[ \phi(x)\cdot\phi(w) = x_1^2w_1^2 + 2x_1x_2w_1w_2 + x_2^2w_2^2 = (x\cdot w)^2 = K(x, w). \]
<p>Mercer's theorem says which functions \(K\) are dot products in some feature space.</p>
<p>A <b>support vector machine</b> chooses, among all separating hyperplanes, the one with the widest margin. With labels \(c_i = \pm1\):</p>
\[ \min_{w,b}\; \lVert w\rVert^2 \quad\text{subject to}\quad c_i\,(w\cdot x_i - b) \ge 1 \;\text{ for all } i. \]
<p>It is a quadratic program with a single global optimum. Only the points on the margin, the support vectors, determine the answer, and the data enters only through dot products, so any kernel can be used.</p>

<h3>Fix two: learn the features (neural networks)</h3>
<p>A unit computes \(o_j = f\big(\sum_i w_{ji}\,v_i\big)\), where the \(v_i\) are its inputs and \(v_0 = 1\). A network arranges units in layers: inputs, one or more <b>hidden layers</b>, outputs. Each hidden unit is a learned feature.</p>
<figure class="fig"><svg viewBox="0 0 460 170" role="img" aria-label="A network with two inputs, two hidden units and one output, fully connected between layers.">
<g class="node"><circle cx="70" cy="50" r="17"/><text x="70" y="55" class="lbl mid">x₁</text><circle cx="70" cy="120" r="17"/><text x="70" y="125" class="lbl mid">x₂</text>
<circle cx="230" cy="50" r="17"/><text x="230" y="55" class="lbl mid">h₁</text><circle cx="230" cy="120" r="17"/><text x="230" y="125" class="lbl mid">h₂</text>
<circle cx="390" cy="85" r="17"/><text x="390" y="90" class="lbl mid">ŷ</text></g>
<path d="M87 50 H209 M87 120 H209 M85 58 L213 112 M85 112 L213 58 M246 56 L372 80 M246 114 L372 90" class="arr"/>
<text x="70" y="158" class="sm mid">inputs</text><text x="230" y="158" class="sm mid">hidden layer</text><text x="390" y="158" class="sm mid">output</text>
</svg><figcaption>Two hidden units are enough for XOR: one can learn OR, the other AND, and the output computes "OR and not AND".</figcaption></figure>
<p><b>Why the nonlinearity.</b> A linear function of a linear function is linear. Without \(f\), any depth of network is one matrix, with the limits of a linear classifier. Common choices: step (the integrate-and-fire picture of a neuron), sigmoid, and the rectified linear unit \(\max(0, z)\).</p>
<p><b>Backpropagation</b> is stochastic gradient descent in which the gradient is computed efficiently. For one example:</p>
<pre class="algo">forward pass:   compute every layer's output from its input, in order
at the output:  error[j] := Y[j] − output[j]
for each layer, from the last back to the first:
    for each weight wji:   wji := wji + η · input[i] · error[j]
    pass the error back through the linear part:      error_in[i] := Σj wji · error[j]
    pass it back through the activation function:     error_in[i] := f′(·) · error_in[i]</pre>
<p>Every step is the chain rule. The derivative of the error with respect to a weight deep in the network is a sum over all paths from that weight to the output of products of weights and activation derivatives. Working backward computes all of those sums at once, reusing the shared parts, at about the cost of one forward pass.</p>
<p><b>Keeping networks from overfitting.</b> They have many weights, so variance is the danger: penalize large weights, augment the data, stop training when validation error rises (early stopping), randomly drop units during training (dropout), and tie weights together. Weight tying is what makes <b>convolutional networks</b> (the same small filter at every image position) and <b>recurrent networks</b> (the same weights at every time step) work.</p>
<div class="phys"><b>If you think in physics.</b> The sigmoid is the Fermi function: the occupation probability of a two-state system with energy gap \(-\sum_i w_iX_i\) at temperature 1. Its many-class version, the softmax, is the Boltzmann distribution. Gradient descent is overdamped relaxation in the loss landscape, and the minibatch noise in SGD behaves like a temperature that scales with the learning rate.</div>

<h3>Composite models</h3>
<p>Combine many predictors (<b>ensemble learning</b>). A <b>random forest</b> trains many decision trees on different samples of the data and different subsets of features, and averages or takes a vote. Averaging models whose errors are not perfectly correlated reduces variance. <b>Boosting</b> trains learners in sequence, each concentrating on the examples the earlier ones handled badly, and combines them. That mainly reduces bias.</p>
<div class="trap"><b>Common slips.</b> Sign errors in the update: with \(\delta = Y - \hat Y\) the weight moves by \(+\eta\,\delta\,X_i\). Forgetting the bias input. Expecting a network without hidden units, or without nonlinearities, to learn XOR.</div>`,
    quiz: [
      { q: 'In the update wᵢ := wᵢ + η·δ·Xᵢ(e) for linear regression, δ is', o: ['the learning rate', 'the true value minus the prediction', 'the prediction minus the true value', 'the gradient of the sigmoid'], a: 1, w: 'If the prediction is too low, δ is positive and the weight on a positive input increases.' },
      { q: 'What is f′(0) for the sigmoid f(x) = 1/(1 + e⁻ˣ)?', o: ['0', '0.25', '0.5', '1'], a: 1, w: 'f(0) = 0.5 and f′ = f(1 − f) = 0.25. This is its steepest point.' },
      { q: 'Why can a single linear unit not compute XOR?', o: ['It has too few weights', 'No single line separates the two classes', 'XOR is not a function', 'The sigmoid cannot output 0'], a: 1, w: 'The positive cases (0,1) and (1,0) lie on opposite corners. Any line that separates one from the negatives fails on the other.' },
      { q: 'For φ(x₁, x₂) = (x₁², √2 x₁x₂, x₂²), the dot product φ(x)·φ(w) equals', o: ['x·w', '(x·w)²', '|x|² + |w|²', '2(x·w)'], a: 1, w: 'This is the kernel trick: the dot product in feature space is computed from the original vectors.' },
      { q: 'A network has several layers and no activation functions. It can represent', o: ['any function', 'only linear functions of the input', 'only XOR', 'only step functions'], a: 1, w: 'A composition of linear maps is a linear map.' },
      { q: 'What does backpropagation compute?', o: ['The best network architecture', 'The gradient of the error with respect to every weight', 'The optimal learning rate', 'The test error'], a: 1, w: 'It is an efficient application of the chain rule, from the output layer back to the input.' },
      { q: 'A random forest mainly reduces', o: ['bias', 'variance', 'noise', 'the number of features'], a: 1, w: 'Averaging many high-variance trees whose errors differ cancels much of the variance.' }
    ],
    terms: [['Linear regression', 'Fitting a linear function of the inputs to a numeric target by minimizing squared error.'], ['Gradient descent', 'Iteratively moving parameters against the gradient of the error.'], ['Learning rate', 'The step size η in gradient descent.'], ['Stochastic gradient descent', 'Gradient descent using one randomly chosen example, or a small batch, per update.'], ['Activation function', 'The function applied to a unit’s weighted sum: step, sigmoid, ReLU and others.'], ['Sigmoid', 'f(x) = 1/(1 + e⁻ˣ), with f′ = f(1 − f). Also called the logistic function.'], ['Logistic regression', 'A linear classifier with a sigmoid output, read as a probability.'], ['Linearly separable', 'Classes that can be divided by a hyperplane.'], ['Kernel trick', 'Using a kernel function in place of dot products to work implicitly in a high-dimensional feature space.'], ['Support vector machine', 'A classifier that finds the maximum-margin separating hyperplane, usually with a kernel.'], ['Hidden layer', 'A layer of units between input and output whose values are learned features.'], ['ReLU', 'The rectified linear unit, max(0, z).'], ['Backpropagation', 'Computing the error gradient for every weight by applying the chain rule backward through the network.'], ['Dropout', 'Randomly removing units during training to reduce overfitting.'], ['Early stopping', 'Ending training when validation error stops improving.'], ['Random forest', 'An ensemble of decision trees trained on varied data and features, combined by averaging or voting.'], ['Boosting', 'Training models in sequence, each focusing on the errors of the previous ones.']]
  };

  N.l9c = {
    assigned: 'Poole and Mackworth 10.2, 10.3 and 10.5',
    sum: 'When some variables are never observed, or values are missing, you cannot learn by counting. Expectation-maximization gets around this by alternating two easy steps: use the current model to fill in what is missing, in expectation, then re-estimate the model from the completed data. k-means is the version with hard assignments. The lecture ends with learning the structure of a Bayesian network.',
    goals: ['Explain why ignoring missing data is only safe when it is missing at random.', 'Run k-means by hand and state what it does and does not guarantee.', 'Describe the E step and the M step for a naive Bayes model with a hidden class.'],
    keys: ['Latent variables are never observed. Missing values are sometimes not observed. Both make learning unsupervised.',
      'Dropping incomplete records is only valid if the data is missing at random. Usually the reason a value is missing is informative.',
      'The likelihood with hidden variables has a sum inside the log, so it does not split into independent counts.',
      'k-means: assign each example to the nearest mean, recompute each mean from its examples, repeat until nothing changes.',
      'EM: the E step computes P(hidden | observed, current parameters). The M step re-estimates parameters from the expected counts.',
      'Each EM iteration cannot lower the likelihood. It converges to a local maximum, which depends on the starting point.',
      'k-means is EM with every example assigned wholly to its most probable class.',
      'Structure learning scores candidate networks by fit plus a penalty on size, or uses independence tests.'],
    body: R`
<h3>Incomplete data</h3>
<p>Lecture 9a learned a Bayesian network by counting: each table entry is the fraction of matching cases. That needs every variable recorded in every case. Real data fails this in two ways. A <b>latent</b> (hidden) variable is never observed, such as the cluster a customer belongs to or the disease behind a set of symptoms. A <b>missing value</b> is a variable that is recorded in some cases and not others.</p>
<p>Two tempting fixes do not work in general. <i>Leave out the hidden variable</i>: the remaining variables become densely dependent on each other and the number of parameters explodes. <i>Leave out the incomplete records</i>: this biases the result unless the data is <b>missing at random</b>.</p>
<p>The lecture's clinical-trial examples make the point. A patient's outcome may be missing because they died, because the side effects made them quit, because they got better and stopped coming, or because they were away visiting a relative. Only the last is unrelated to what you are trying to measure. The classic case is Abraham Wald's bombers: the planes that returned had bullet holes in the wings and tail, and the right place for extra armor was where the returning planes had none, because planes hit there did not come back. This is <b>survivorship bias</b>. The rule: model why data is missing.</p>

<h3>Why the direct approach fails</h3>
<p>With hidden variables \(Z\), the likelihood of the observed data sums over them:</p>
\[ h_{\mathrm{ML}} = \arg\max_h \sum_{Z} \prod_i P\big(X_i \mid \mathit{parents}(X_i), h\big). \]
<p>With complete data, taking the log turned the product into a sum of separate terms, one per table, each solved by counting. Here the log of a sum does not come apart, and the parameters are coupled.</p>

<h3>k-means</h3>
<p>The simplest case: put examples into \(k\) classes when no class labels are given.</p>
<pre class="algo">choose k initial means
repeat until the assignments stop changing:
    assign each example to the class whose mean is closest
    set each class's mean to the average of the examples assigned to it</pre>
<p>Each of the two steps can only reduce the total squared distance from examples to their class means, so the algorithm must stop. It stops at a local optimum that depends on the initial means, so it is usual to run it several times from random starts. It also needs \(k\) given. More classes always fit better, so the fit alone cannot choose \(k\).</p>

<h3>Expectation-maximization</h3>
<p>k-means makes a hard decision about each example's class. EM keeps the uncertainty.</p>
<div class="def">Start with a guess at the parameters \(h_0\). Repeat:
<br><b>E step.</b> For each example, compute the distribution of the hidden variables given what was observed and the current parameters: \(P(Z \mid h_i, e)\).
<br><b>M step.</b> Choose new parameters that maximize the expected complete-data log-likelihood:
\[ h_{i+1} = \arg\max_h \sum_Z P(Z \mid h_i, e)\,\log P(e, Z \mid h). \]</div>
<p>The M step is easy because \(\log P(e, Z \mid h)\) is the complete-data case: it splits into a sum over tables, and each table is re-estimated by counting. The counts are now <i>expected</i> counts, fractions of examples.</p>
<p><b>Why it works.</b> For any distribution \(q\) over \(Z\), Jensen's inequality gives a lower bound on the quantity we care about:</p>
\[ \log P(e \mid h) = \log \sum_Z q(Z)\,\frac{P(e, Z \mid h)}{q(Z)} \;\ge\; \sum_Z q(Z)\,\log \frac{P(e, Z \mid h)}{q(Z)}. \]
<p>The E step picks \(q(Z) = P(Z \mid h_i, e)\), which makes the bound tight at the current parameters. The M step raises the bound. So the likelihood never goes down: \(P(e \mid h_{i+1}) \ge P(e \mid h_i)\). Like k-means, it finds a local maximum.</p>
<div class="phys"><b>If you think in physics.</b> The right-hand side is minus a variational free energy: an average energy \(-\langle \log P(e, Z \mid h)\rangle_q\) minus the entropy of \(q\). EM is coordinate descent on that free energy, first in \(q\) and then in \(h\). k-means is the zero-temperature limit, where \(q\) collapses onto the single most probable assignment.</div>

<div class="ex"><h4>Worked example: naive Bayes with a hidden class</h4>
<p>A class variable C with three values and four observed features \(X_1, \dots, X_4\). C is never observed. This is soft clustering.</p>
<p><b>E step.</b> Take one example, say \(X_1 = t, X_2 = f, X_3 = t, X_4 = t\). With the current parameters compute \(P(C \mid x) \propto P(C)\prod_i P(x_i \mid C)\). Suppose it comes out as 0.4, 0.1, 0.5. Replace the example by three weighted copies, one for each class, with those weights. Do this for every example. The result is an <b>augmented data set</b> in which C is filled in, fractionally.</p>
<p><b>M step.</b> Count as if the augmented data were real. \(P(C = c)\) is the total weight of copies with class \(c\) divided by the number of examples. \(P(X_i = v \mid C = c)\) is the weight of copies with class \(c\) and \(X_i = v\), divided by the weight of copies with class \(c\). Add pseudocounts if you want a prior. Then go back to the E step.</p>
<p>The lecturer's handout derives these updates in full.</p></div>
<p><b>General Bayesian networks.</b> The same loop works for any network. The E step needs, for each case, the posterior over the hidden variables given the observed ones, which is an inference problem solved by variable elimination. The M step sets each table entry to a ratio of expected counts:</p>
\[ P(V = v \mid \mathit{pa} = \mathbf{u}) = \frac{\text{expected number of cases with } V = v \text{ and } \mathit{pa} = \mathbf{u}}{\text{expected number of cases with } \mathit{pa} = \mathbf{u}}. \]

<h3>Learning the structure</h3>
<p>So far the graph was given. To learn it, treat the graph as a hypothesis and apply Bayes' rule: \(P(\text{model} \mid \text{data}) \propto P(\text{data} \mid \text{model})\,P(\text{model})\). A network with more arcs always fits the training data at least as well, so the prior has to penalize size, for example by description length. Then search over graphs for the best score.</p>
<p>The other approach uses <b>independence tests</b>: make X a parent of Y only if the data shows they are dependent given the other parents. The catch is the XOR problem again. Two variables can each look irrelevant to a third on their own and determine it together, so testing one candidate parent at a time can miss both. The ideal is to search over orderings of the variables, which is expensive.</p>
<div class="trap"><b>Common slips.</b> Believing EM finds the global maximum. Using hard assignments in the E step and calling it EM. Comparing models with different numbers of clusters by training likelihood alone.</div>`,
    quiz: [
      { q: 'A study drops every patient record with a missing follow-up measurement. When is that harmless?', o: ['Always', 'When the missingness is unrelated to the values being studied', 'When fewer than half are missing', 'Never'], a: 1, w: 'That is the missing-at-random condition. If sicker patients drop out more, the remaining data is biased.' },
      { q: 'Returning bombers have holes mostly in the wings. Where should armor go, and why?', o: ['Wings, because that is where planes are hit', 'Where the returning planes have no holes, because planes hit there did not return', 'Evenly everywhere', 'Nowhere'], a: 1, w: 'The sample contains only survivors. The missing planes are the informative ones.' },
      { q: 'In k-means, after assigning examples to the nearest mean, the next step is', o: ['pick a new k', 'recompute each mean as the average of its assigned examples', 'delete the farthest examples', 'compute the likelihood'], a: 1, w: 'Assign, then update. Both steps reduce the total squared distance.' },
      { q: 'What does the E step of EM compute?', o: ['New parameters', 'The distribution of the hidden variables given the data and current parameters', 'The number of clusters', 'The gradient of the likelihood'], a: 1, w: 'It fills in the hidden values in expectation. The M step then re-estimates the parameters.' },
      { q: 'Which statement about EM is true?', o: ['It always finds the global maximum likelihood', 'The likelihood never decreases from one iteration to the next', 'It needs complete data', 'It requires a learning rate'], a: 1, w: 'Each iteration raises a lower bound that touches the likelihood at the current parameters. It can still stop at a local maximum.' },
      { q: 'How does k-means relate to EM?', o: ['They are unrelated', 'k-means is EM with each example assigned entirely to its most probable class', 'EM is k-means with k = 2', 'k-means uses soft assignments'], a: 1, w: 'Replace the posterior over classes with a hard choice and EM becomes k-means.' }
    ],
    terms: [['Latent variable', 'A variable in the model that is never observed. Also called a hidden variable.'], ['Missing at random', 'The reason a value is missing is unrelated to the value itself.'], ['Survivorship bias', 'Error from analyzing only the cases that made it through a selection process.'], ['Unsupervised learning', 'Learning without target values, for example finding classes in unlabeled data.'], ['k-means', 'Clustering by alternately assigning examples to the nearest mean and recomputing the means.'], ['Expectation-maximization (EM)', 'Maximizing likelihood with hidden variables by alternating an expectation step and a maximization step.'], ['E step', 'Computing the distribution of the hidden variables given the data and the current parameters.'], ['M step', 'Re-estimating the parameters to maximize the expected complete-data log-likelihood.'], ['Augmented data', 'The data set with each incomplete example replaced by weighted copies, one per value of the hidden variables.'], ['Expected count', 'A count in which each example contributes its posterior probability, not 0 or 1.'], ['Soft clustering', 'Clustering in which each example has a probability of belonging to each class.'], ['Structure learning', 'Learning which arcs a Bayesian network should have.']]
  };

  N.l10a = {
    assigned: 'Poole and Mackworth 9.1 to 9.3',
    sum: 'To act under uncertainty an agent has to weigh how good each outcome is against how likely it is. If its preferences obey a few consistency rules, they can be summarized by a utility function, and the rational choice is the one with the highest expected utility. Decision networks add decisions and utilities to Bayesian networks, and the same variable elimination solves them, with a max wherever the agent gets to choose.',
    goals: ['State the axioms of preference and what the utility theorem concludes from them.', 'Compute the expected utility of each option in a one-off decision and pick the best.', 'Solve a small decision network for its optimal policy by eliminating chance variables and maximizing over decisions.'],
    keys: ['Preferences are over outcomes and over lotteries, which are probability distributions over outcomes.',
      'If preferences are complete, transitive, monotonic, continuous, decomposable and substitutable, there is a utility function such that preferred outcomes have higher utility, and the utility of a lottery is its expected utility.',
      'A rational agent chooses the action with maximum expected utility.',
      'People depart from this in systematic ways: risk-averse for gains, risk-seeking for losses (prospect theory), and they reject unfair offers at a cost (the ultimatum game).',
      'A decision network has chance nodes (ovals), decision nodes (rectangles) and a utility node (diamond). Arcs into a decision show what is known when it is made.',
      'A policy gives, for every decision, a choice for each combination of the values it can observe.',
      'To solve: sum out chance variables, then for the last decision take the max over its options for each observation. The argmax is the decision function.'],
    body: R`
<h3>Preferences</h3>
<p>Actions lead to outcomes, and the agent cares which. Write \(o_1 \succeq o_2\) when \(o_1\) is at least as desirable as \(o_2\), \(o_1 \sim o_2\) for indifference, and \(o_1 \succ o_2\) for strict preference. Because actions have uncertain results, the agent must also compare <b>lotteries</b>:</p>
\[ [\,p_1 : o_1,\; p_2 : o_2,\; \dots,\; p_k : o_k\,], \qquad p_i \ge 0,\; \sum_i p_i = 1. \]
<p>A lottery is itself an outcome, so lotteries can be nested.</p>
<div class="def"><b>Axioms of rational preference.</b>
<br><b>Completeness.</b> For any two outcomes, \(o_1 \succeq o_2\) or \(o_2 \succeq o_1\).
<br><b>Transitivity.</b> If \(o_1 \succeq o_2\) and \(o_2 \succeq o_3\) then \(o_1 \succeq o_3\).
<br><b>Monotonicity.</b> If \(o_1 \succ o_2\) and \(p > q\) then \([p : o_1, 1-p : o_2] \succ [q : o_1, 1-q : o_2]\).
<br><b>Continuity.</b> If \(o_1 \succ o_2 \succ o_3\) there is a \(p\) with \(o_2 \sim [p : o_1, 1-p : o_3]\).
<br><b>Decomposability.</b> Only the final probabilities of outcomes matter, not how a lottery is staged. ("No fun in gambling.")
<br><b>Substitutability.</b> If \(o_1 \sim o_2\), swapping one for the other inside a lottery changes nothing.</div>
<p>Each is hard to argue with. An agent with intransitive preferences, for instance, can be led round a cycle of trades, paying a little each time.</p>
<div class="def"><b>Utility theorem.</b> If preferences satisfy the axioms, there is a function \(u\) from outcomes to numbers with \(o_1 \succeq o_2\) exactly when \(u(o_1) \ge u(o_2)\), and
\[ u\big([\,p_1 : o_1, \dots, p_k : o_k\,]\big) = \sum_i p_i\,u(o_i). \]</div>
<p>The second line is the strong claim. Nothing about averaging was assumed, and expected value comes out. So a <b>rational agent maximizes expected utility</b>. Continuity is how you measure utility: give the best outcome 1 and the worst 0, and the utility of anything in between is the \(p\) at which you are indifferent between it and the best-worst gamble.</p>

<h3>People are not expected-utility maximizers</h3>
<p>Most people take $1,000,000 for sure over a coin flip for $2,000,000. Most people also prefer a coin flip between losing nothing and losing $200 over a sure loss of $100. The first is risk-averse and the second risk-seeking. Tversky and Kahneman's <b>prospect theory</b> describes this with a value curve that flattens for gains and is steeper, and curved the other way, for losses. Note the first choice is consistent with expected utility if utility is concave in money. What breaks the theory is the switch at the reference point.</p>
<p>In the <b>ultimatum game</b> player A splits $10 and B can accept the split or refuse, in which case both get nothing. The money-maximizing prediction is that A offers a cent and B accepts. In experiments offers average around $4 and low offers are refused. People's utilities include fairness.</p>

<h3>One-off decisions</h3>
<p>A <b>decision variable</b> is like a random variable, except the agent sets its value. For a single decision \(D\):</p>
\[ E(u \mid D = d) = \sum_{\omega} P(\omega \mid D = d)\,u(\omega), \qquad d^{*} = \arg\max_d E(u \mid D = d). \]
<div class="ex"><h4>Worked example: the delivery robot</h4>
<p>The robot chooses a route (short or long) and whether to wear pads. An accident has probability 0.2 on the short route and 0.01 on the long one. Utilities:</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>Route</th><th>Pads</th><th>u if accident</th><th>u if no accident</th><th>Expected utility</th></tr></thead><tbody>
<tr><td>long</td><td>yes</td><td>30</td><td>75</td><td>0.01(30) + 0.99(75) = 74.55</td></tr>
<tr><td>long</td><td>no</td><td>0</td><td>80</td><td>0.01(0) + 0.99(80) = 79.2</td></tr>
<tr><td>short</td><td>yes</td><td>35</td><td>95</td><td>0.2(35) + 0.8(95) = 83</td></tr>
<tr><td>short</td><td>no</td><td>3</td><td>100</td><td>0.2(3) + 0.8(100) = 80.6</td></tr></tbody></table></div>
<p>The best choice is the short route with pads. Pads are not worth their weight on the long route, where accidents are rare, and are worth it on the short one. Move the accident probability in the demo and watch the best choice change.</p></div>

<h3>Decision networks</h3>
<p>A <b>decision network</b> is a Bayesian network with two more kinds of node. <b>Chance nodes</b> (ovals) are random variables with tables as before. <b>Decision nodes</b> (rectangles) are chosen by the agent, and the arcs into a decision node show the information available when it is made. The <b>utility node</b> (diamond) has a table giving utility for each combination of its parents.</p>
<figure class="fig"><svg viewBox="0 0 500 150" role="img" aria-label="Umbrella decision network. Weather points to Forecast and to Utility. Forecast points to the Umbrella decision. Umbrella points to Utility.">
<g class="node"><ellipse cx="80" cy="36" rx="52" ry="20"/><text x="80" y="41" class="lbl mid">Weather</text><ellipse cx="250" cy="36" rx="52" ry="20"/><text x="250" y="41" class="lbl mid">Forecast</text></g>
<g class="node dec"><rect x="368" y="16" width="104" height="40" rx="3"/><text x="420" y="41" class="lbl mid">Umbrella</text></g>
<g class="node util"><path d="M250 96 L302 120 L250 144 L198 120 Z"/><text x="250" y="125" class="lbl mid">Utility</text></g>
<path d="M132 36 H194 M302 36 H364 M100 55 L208 108 M420 56 L296 110" class="arr"/>
</svg><figcaption>The agent sees the forecast, not the weather, before deciding.</figcaption></figure>
<p>For a single decision with nothing observed, the solution is variable elimination with one change at the end: make a factor for each table and one for the utility, multiply, sum out every chance variable, and you are left with a factor on the decision giving the expected utility of each option. Take the largest.</p>

<h3>Sequential decisions and policies</h3>
<p>An agent rarely commits to a whole plan up front. It acts, observes, and acts again, and some actions are worth taking only for the information they bring (a diagnostic test). With decisions \(D_1, \dots, D_n\), each with parents whose values are known when it is made:</p>
<div class="def">A <b>policy</b> is a <b>decision function</b> \(\delta_i\) for each decision, mapping each assignment of the parents of \(D_i\) to a value of \(D_i\). Its expected utility is \(\sum_{\omega \models \delta} u(\omega)\,P(\omega)\), summing over the worlds in which every decision has the value the policy prescribes. An <b>optimal policy</b> maximizes this.</div>
<p>A decision with \(b\) options and parents with \(m\) joint values has \(b^m\) decision functions, so enumeration is hopeless. Variable elimination finds the optimum directly:</p>
<pre class="algo">make a factor for each table and for the utility
while there are decision nodes left:
    sum out every chance variable that is not a parent of a remaining decision
    pick the decision D that appears in a factor with only (some of) its parents
    replace that factor by its max over D; record the argmax as D's decision function
sum out the remaining chance variables: the result is the expected utility of the optimal policy</pre>
<div class="ex"><h4>Worked example: the umbrella</h4>
<p>\(P(\text{rain}) = 0.3\). The forecast is sunny, cloudy or rainy with probabilities 0.7, 0.2, 0.1 when it will not rain and 0.15, 0.25, 0.6 when it will. Utilities: no rain and leave it 100, no rain and take it 20, rain and take it 70, rain and leave it 0.</p>
<p>Sum out Weather from the product of the three factors. That leaves a factor on (Forecast, Umbrella):</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>Forecast</th><th>take</th><th>leave</th><th>best</th></tr></thead><tbody>
<tr><td>sunny</td><td>0.49(20) + 0.045(70) = 12.95</td><td>0.49(100) = 49.0</td><td>leave</td></tr>
<tr><td>cloudy</td><td>0.14(20) + 0.075(70) = 8.05</td><td>0.14(100) = 14.0</td><td>leave</td></tr>
<tr><td>rainy</td><td>0.07(20) + 0.18(70) = 14.0</td><td>0.07(100) = 7.0</td><td>take</td></tr></tbody></table></div>
<p>Maximizing over Umbrella in each row gives the decision function (take it only when the forecast is rainy), and summing the row maxima gives the value of the optimal policy: \(49 + 14 + 14 = 77\).</p>
<p>What is the forecast worth? Without it the best you can do is always leave the umbrella, for \(0.7 \times 100 = 70\). The forecast raises expected utility by 7. That difference is the <b>value of information</b> (section 9.4, not assigned but worth reading).</p></div>
<div class="trap"><b>Common slips.</b> Summing out a variable the agent observes before deciding: parents of a decision must stay in the factor until that decision is maximized. Averaging over a decision instead of maximizing. Comparing dollar amounts where utilities are needed.</div>`,
    quiz: [
      { q: 'The utility theorem says that if preferences satisfy the axioms, the utility of a lottery is', o: ['the utility of its most likely outcome', 'the probability-weighted average of the utilities of its outcomes', 'the utility of its worst outcome', 'undefined'], a: 1, w: 'Linearity in probabilities is the conclusion, not an assumption.' },
      { q: 'Which axiom lets you measure the utility of a middle outcome as an indifference probability?', o: ['Transitivity', 'Continuity', 'Completeness', 'Substitutability'], a: 1, w: 'Continuity guarantees some p at which the middle outcome is as good as a gamble between a better and a worse one.' },
      { q: 'An action gives utility 100 with probability 0.8 and 3 with probability 0.2. Its expected utility is', o: ['51.5', '80.6', '103', '82.4'], a: 1, w: '0.8 × 100 + 0.2 × 3.' },
      { q: 'In a decision network, an arc from a chance node into a decision node means', o: ['the chance node causes the decision', 'the value of the chance node is known when the decision is made', 'the decision changes the chance node', 'the utility depends on both'], a: 1, w: 'Arcs into decisions are information arcs.' },
      { q: 'A decision has two options and observes one variable with three values. How many decision functions are there?', o: ['3', '6', '8', '9'], a: 2, w: 'One of two options for each of three observations: 2³.' },
      { q: 'When solving a decision network by variable elimination, what do you do with a decision variable?', o: ['Sum it out', 'Maximize over it and record the argmax', 'Normalize it', 'Restrict it to true'], a: 1, w: 'The agent chooses, so the operation is max. The argmax for each observation is the decision function.' }
    ],
    terms: [['Lottery', 'A probability distribution over outcomes.'], ['Utility', 'A number assigned to each outcome so that preferred outcomes have higher numbers and lotteries are valued by expectation.'], ['Expected utility', 'The probability-weighted average utility of the possible outcomes of an action.'], ['Maximum expected utility', 'The principle that a rational agent chooses the action whose expected utility is highest.'], ['Prospect theory', 'Tversky and Kahneman’s descriptive theory in which people are risk-averse for gains and risk-seeking for losses relative to a reference point.'], ['Ultimatum game', 'A two-player game in which people regularly reject low offers, contrary to money-maximizing predictions.'], ['Decision variable', 'A variable whose value the agent chooses.'], ['Decision network', 'A Bayesian network extended with decision nodes and a utility node. Also called an influence diagram.'], ['Information arc', 'An arc into a decision node, showing a variable whose value is known when the decision is made.'], ['Decision function', 'A mapping from each assignment of a decision’s parents to a choice for that decision.'], ['Policy', 'A decision function for every decision.'], ['Value of information', 'The increase in expected utility from observing a variable before deciding.']]
  };

  N.l10b = {
    assigned: 'Poole and Mackworth 9.5',
    sum: 'Now the agent acts again and again, its actions have uncertain effects, and rewards arrive along the way. This is a Markov decision process. Its solution is not a plan but a policy: what to do in every state. The Bellman equations characterize the optimal values, and value iteration computes them by repeated backups. If the state is hidden as well, the problem becomes a POMDP and the agent plans over beliefs.',
    goals: ['Define an MDP and explain discounting.', 'Write the Bellman equations for a policy and for the optimal policy.', 'Run value iteration by hand on a small MDP and extract the policy.'],
    keys: ['An MDP has states S, actions A, a transition model P(s′ | s, a) and a reward R(s, a, s′). The next state depends only on the current state and action.',
      'Discounted return: r₁ + γr₂ + γ²r₃ + … with 0 ≤ γ < 1. It keeps infinite sums finite and prefers sooner rewards.',
      'A stationary policy maps each state to an action. For a discounted infinite-horizon MDP some stationary policy is optimal.',
      'Qπ(s, a) is the value of doing a in s and then following π. Vπ(s) = Qπ(s, π(s)).',
      'Bellman optimality: Q*(s, a) = Σ P(s′ | s, a)[R + γV*(s′)], V*(s) = maxₐ Q*(s, a), π*(s) = argmaxₐ Q*(s, a).',
      'Value iteration applies the Bellman update to every state until the values stop changing. The error shrinks by a factor γ each sweep.',
      'Asynchronous value iteration updates states one at a time in any order and still converges.',
      'In a POMDP the agent cannot see the state. It keeps a belief state, a distribution over states, and a policy maps beliefs to actions.'],
    body: R`
<h3>Agents as processes</h3>
<p>Lecture 10a handled a fixed, short sequence of decisions. Here the agent keeps going. The <b>horizon</b> is finite (a fixed number of steps), indefinite (until some stopping condition) or infinite (forever). The setting: the agent gets rewards and punishments over time and wants as much total reward as it can get; its actions have noisy effects; it is given a probabilistic model of those effects; and it can observe the state.</p>
<div class="def">A <b>Markov decision process (MDP)</b> consists of a set of states \(S\); a set of actions \(A\); <b>dynamics</b> \(P(s' \mid s, a)\), the probability of reaching \(s'\) by doing \(a\) in \(s\); and a <b>reward</b> \(R(s, a, s')\). The <b>Markov property</b> is
\[ P(S_{t+1} \mid S_0, A_0, \dots, S_t, A_t) = P(S_{t+1} \mid S_t, A_t), \]
and the dynamics and rewards are <b>stationary</b>: the same at every step.</div>
<p>An MDP is a Markov chain with a choice at every step and a reward for every transition. The lecture's example is a 10 by 10 grid. The robot moves up, down, left or right. It goes the way it intended with probability 0.7 and each of the other three ways with probability 0.1. Bumping into the outer wall costs 1. Four cells give rewards of +10, +3, −5 and −10.</p>

<h3>From rewards to value</h3>
<p>The agent receives a sequence \(r_1, r_2, r_3, \dots\) and needs one number to compare sequences. The total can be infinite. The average ignores when rewards arrive. The standard choice is the <b>discounted return</b>:</p>
\[ V = r_1 + \gamma\,r_2 + \gamma^2 r_3 + \cdots = \sum_{i=1}^{\infty} \gamma^{\,i-1} r_i, \qquad 0 \le \gamma < 1. \]
<p>If every reward is at most \(r_{\max}\), then \(V \le r_{\max}/(1-\gamma)\), so the sum is finite. One reading of \(\gamma\): at each step the process ends with probability \(1 - \gamma\). The effective horizon is about \(1/(1-\gamma)\) steps.</p>

<h3>Policies and their values</h3>
<div class="def">A <b>stationary policy</b> is a function \(\pi : S \to A\). For a fully observable MDP with stationary dynamics and an infinite or indefinite horizon, there is always an optimal policy that is stationary.</div>
<p>That is a real simplification: the best action depends only on where you are, not on how you got there or what time it is. Define two value functions for a policy \(\pi\):</p>
\[ Q^{\pi}(s, a) = \sum_{s'} P(s' \mid s, a)\,\big[\,R(s, a, s') + \gamma\,V^{\pi}(s')\,\big], \qquad V^{\pi}(s) = Q^{\pi}\big(s, \pi(s)\big). \]
<p>\(Q^{\pi}(s,a)\) is the expected return from doing \(a\) in \(s\) and following \(\pi\) afterward. \(V^{\pi}(s)\) is the expected return from following \(\pi\) from \(s\). For a fixed policy these are linear equations in the unknowns \(V^{\pi}(s)\).</p>
<p>For the optimal policy, replace "follow \(\pi\)" with "act optimally":</p>
\[ Q^{*}(s, a) = \sum_{s'} P(s' \mid s, a)\,\big[\,R(s, a, s') + \gamma\,V^{*}(s')\,\big], \qquad V^{*}(s) = \max_a Q^{*}(s, a), \qquad \pi^{*}(s) = \arg\max_a Q^{*}(s, a). \]
<p>These are the <b>Bellman optimality equations</b>. The max makes them nonlinear. They are the dynamic-programming equation from lecture 3 with an expectation over next states and a discount.</p>

<h3>Value iteration</h3>
<p>Turn the equation into an update. Let \(V_k\) be the value with \(k\) steps to go.</p>
<pre class="algo">V0(s) := anything, for every s
repeat for k = 0, 1, 2, ...:
    for every state s and action a:
        Q(s, a) := Σs' P(s' | s, a) · [ R(s, a, s') + γ · Vk(s') ]
    for every state s:
        Vk+1(s) := max over a of Q(s, a)
        π(s)    := argmax over a of Q(s, a)
until the largest change |Vk+1(s) − Vk(s)| is below a threshold</pre>
<p>It converges from any starting values, because one sweep is a contraction: \(\max_s |V_{k+1}(s) - V^{*}(s)| \le \gamma\,\max_s |V_k(s) - V^{*}(s)|\). Stopping when the largest change falls below \(\epsilon(1-\gamma)/\gamma\) guarantees the values are within \(\epsilon\) of optimal. The greedy policy usually becomes optimal long before the values settle.</p>

<div class="ex"><h4>Worked example: five states, two actions</h4>
<p>States 0 to 4 with rewards \(R = (0, 2, -2, 2, 0)\) received in the state, \(\gamma = 0.9\). States 3 and 4 are terminal. In this example the update is \(Q(s,a) = R(s) + \gamma\sum_{s'}P(s' \mid s, a)\,V(s')\).</p>
<div class="scroll"><table class="tbl"><thead><tr><th>From</th><th>Action a leads to</th><th>Action b leads to</th></tr></thead><tbody>
<tr><td>0</td><td>1 (prob. 1)</td><td>2 (0.25), 3 (0.75)</td></tr><tr><td>1</td><td>2 (0.5), 4 (0.5)</td><td>2 (0.3), 4 (0.7)</td></tr><tr><td>2</td><td>3 (0.8), 4 (0.2)</td><td>3 (0.5), 4 (0.5)</td></tr></tbody></table></div>
<p>Start with \(V_0 = R\). First sweep:</p>
\[ Q_1(0, a) = 0 + 0.9(2) = 1.8, \qquad Q_1(0, b) = 0 + 0.9\big(0.25(-2) + 0.75(2)\big) = 0.9 \]
\[ Q_1(1, a) = 2 + 0.9\big(0.5(-2)\big) = 1.1, \qquad Q_1(1, b) = 2 + 0.9\big(0.3(-2)\big) = 1.46 \]
\[ Q_1(2, a) = -2 + 0.9\big(0.8(2)\big) = -0.56, \qquad Q_1(2, b) = -2 + 0.9\big(0.5(2)\big) = -1.1 \]
<p>So \(V_1 = (1.8,\, 1.46,\, -0.56,\, 2,\, 0)\) and the greedy policy is a, b, a. The second sweep uses \(V_1\): state 0 falls to \(0.9 \times 1.46 = 1.31\) because state 1 turned out to be worth less than its immediate reward suggested, and state 1 rises to 1.85. After the third sweep nothing changes: \(V^{*} = (1.66,\, 1.85,\, -0.56,\, 2,\, 0)\) and \(\pi^{*} = (a, b, a)\).</p>
<p>Look at state 1. Both actions risk landing in state 2, which is bad. Action b takes that risk with probability 0.3 instead of 0.5, so it wins even though neither action reaches the good state 3 directly.</p></div>
<p><b>Asynchronous value iteration</b> drops the sweep. Pick any state, apply the update in place, repeat. It converges as long as every state keeps being updated, and it can concentrate effort where values are changing. You may store \(V(s)\), or store \(Q(s, a)\) directly:</p>
\[ Q(s, a) \leftarrow \sum_{s'} P(s' \mid s, a)\,\big[\,R(s, a, s') + \gamma \max_{a'} Q(s', a')\,\big]. \]
<p>Keep this form in mind. Q-learning in the next lecture is this update with the sum over \(s'\) replaced by one sampled next state.</p>
<p>The book also covers <b>policy iteration</b>: evaluate the current policy exactly by solving its linear equations, improve it by acting greedily on those values, and repeat until the policy stops changing.</p>
<div class="phys"><b>If you think in physics.</b> The Bellman equation is the discrete-time Hamilton-Jacobi-Bellman equation, the stochastic control version of the principle of least action. Value iteration is fixed-point iteration of a contraction in the sup norm, so convergence is the Banach fixed-point theorem with rate \(\gamma\), and \(1/(1-\gamma)\) is a correlation time for how far ahead rewards matter.</div>

<h3>Bigger state spaces</h3>
<p>A <b>factored MDP</b> describes the state by variables and the dynamics by a dynamic Bayesian network, one table per variable per action. The lecture's studentbot has four variables (tired, passed the test, how much it knows, having a good time), 48 states, and actions study, sleep, party and take the test, with +20 for passing and +2 for a good time. The table for each variable is small even though the full transition matrix is 48 by 48 per action. The trade-off the policy has to find is short-term fun against the long-term reward.</p>

<h3>When the state is hidden: POMDPs</h3>
<p>A <b>partially observable MDP</b> adds observations \(O\) and an observation model \(\Omega(o \mid s', a)\). The agent no longer knows the state, so the current observation is not enough to act on. What it can maintain is a <b>belief state</b> \(b\), a distribution over states, updated by the filtering rule from lecture 8b:</p>
\[ b'(s') \;\propto\; \Omega(o \mid s', a)\sum_s P(s' \mid s, a)\,b(s). \]
<p>The belief is a sufficient summary of the whole history, so a POMDP is an MDP whose states are beliefs, and a policy maps beliefs to actions. The standard example is the tiger problem: a tiger is behind one of two doors, and the agent can open a door or pay a little to listen, which gives a noisy hint. The optimal policy listens until the belief is lopsided enough, then opens.</p>
<p class="note">The rest of the lecture is marked optional. The value function over beliefs is piecewise linear and convex, represented by a set of \(\alpha\)-vectors; point-based value iteration backs up values at a sample of beliefs only. The alternative is forward search: Monte Carlo tree search builds a tree from the current belief by repeating selection, expansion, simulation (a random rollout) and backpropagation of the result.</p>
<div class="trap"><b>Common slips.</b> Mixing reward conventions: \(R(s)\), \(R(s,a)\) and \(R(s,a,s')\) put the reward in different places in the update, so check which one a problem uses. Updating \(V\) in place during a synchronous sweep. Reading a policy off values that have not been backed up through the transition probabilities.</div>`,
    quiz: [
      { q: 'With γ = 0.9 and a reward of 1 at every step forever, the discounted return is', o: ['1', '9', '10', 'infinite'], a: 2, w: '1/(1 − 0.9) = 10.' },
      { q: 'What does a solution to an MDP specify?', o: ['A sequence of actions from the start state', 'An action for every state', 'A probability for every state', 'A reward for every action'], a: 1, w: 'A policy. A fixed sequence fails because the outcomes of actions are random.' },
      { q: 'V*(s) relates to Q*(s, a) by', o: ['V*(s) = Σₐ Q*(s, a)', 'V*(s) = maxₐ Q*(s, a)', 'V*(s) = minₐ Q*(s, a)', 'V*(s) = Q*(s, a) for every a'], a: 1, w: 'Acting optimally means taking the best action.' },
      { q: 'State s has reward 0. Action a leads to a state worth 2 with certainty. Action b leads to a state worth 4 with probability 0.5 and one worth −2 otherwise. With γ = 0.9 and reward received in the state, which is better?', o: ['a, with Q = 1.8', 'b, with Q = 1.8', 'b, with Q = 0.9', 'They tie at 1.8'], a: 0, w: 'Q(a) = 0.9 × 2 = 1.8. Q(b) = 0.9 × (0.5 × 4 + 0.5 × −2) = 0.9.' },
      { q: 'Why does value iteration converge?', o: ['The rewards are bounded by 1', 'Each sweep shrinks the distance to V* by a factor of γ', 'The policy never changes', 'It solves a linear system'], a: 1, w: 'The Bellman update is a contraction with modulus γ in the max norm.' },
      { q: 'In a POMDP, a policy maps', o: ['states to actions', 'observations to actions', 'belief states to actions', 'actions to rewards'], a: 2, w: 'The agent does not know the state, and a single observation is not a sufficient summary. The belief is.' }
    ],
    terms: [['Markov decision process', 'States, actions, transition probabilities P(s′ | s, a) and rewards R(s, a, s′), with the Markov property.'], ['Transition model', 'P(s′ | s, a): the distribution over next states for each state and action. Also called the dynamics.'], ['Discount factor', 'γ in [0, 1): how much a reward one step later is worth relative to one now.'], ['Discounted return', 'r₁ + γr₂ + γ²r₃ + …'], ['Stationary policy', 'A mapping from states to actions that does not depend on time.'], ['Value function', 'Vπ(s): the expected discounted return from following policy π from state s.'], ['Q-function', 'Qπ(s, a): the expected return from doing a in s and then following π.'], ['Bellman equation', 'The recursive relation between the value of a state and the values of its successors.'], ['Value iteration', 'Repeatedly applying the Bellman optimality update to all states until the values converge.'], ['Asynchronous value iteration', 'Applying the Bellman update to one state at a time, in any order.'], ['Policy iteration', 'Alternating exact evaluation of the current policy with greedy improvement.'], ['Factored MDP', 'An MDP whose state is a set of variables, with dynamics given by a dynamic Bayesian network.'], ['POMDP', 'A partially observable MDP: the agent receives observations that depend on a hidden state.'], ['Belief state (POMDP)', 'A probability distribution over the hidden states, updated by filtering.'], ['Monte Carlo tree search', 'Forward search that grows a tree using selection, expansion, random simulation and backpropagation of results.']]
  };

  N.l10c = {
    assigned: 'Poole and Mackworth 12.1 and 12.3 to 12.9',
    sum: 'Reinforcement learning is an MDP in which the agent is not told the transition probabilities or the rewards. It has to learn what to do from experience, and it has to choose its own experiences. Q-learning replaces the expectation in value iteration with samples. The lecture covers how to explore, the difference between off-policy and on-policy learning, learning a model, and what changes when the Q-function is approximated by a neural network.',
    goals: ['Derive the temporal-difference update from a running average.', 'Write the Q-learning and SARSA updates and say exactly how they differ.', 'Describe ε-greedy, softmax and optimistic exploration, and why approximating Q with a network needs experience replay and a target network.'],
    keys: ['The agent knows the states and actions, observes its state and reward, and is not given P(s′ | s, a) or R.',
      'Three difficulties: credit assignment, the effect of an action depending on later actions, and exploring versus exploiting.',
      'Temporal-difference update: estimate := estimate + α(new sample − estimate).',
      'Q-learning: Q[s, a] := Q[s, a] + α(r + γ maxₐ′ Q[s′, a′] − Q[s, a]). It learns the optimal Q whatever policy it follows, if every state-action pair is tried infinitely often.',
      'SARSA uses the action actually taken next: … + α(r + γQ[s′, a′] − Q[s, a]). It learns the value of the policy it is following, exploration included.',
      'Exploration: ε-greedy, softmax with a temperature, optimistic initial values, upper confidence bounds.',
      'Model-based RL learns the transition counts and rewards, then plans with them. It uses experience more efficiently and computes more.',
      'With function approximation the update becomes a gradient step on the weights. Nonlinear approximators can diverge; experience replay and a target network stabilize them (DQN).'],
    body: R`
<h3>The problem</h3>
<p>Take the MDP of lecture 10b and remove the model. The agent knows which states and actions exist. At each step it sees its state, chooses an action, and receives a reward and a new state. Its goal is still to maximize discounted return. All it has to learn from is its stream of <b>experiences</b> \(\langle s, a, r, s' \rangle\).</p>
<p>Why this is hard:</p>
<ul><li><b>Credit assignment.</b> A reward may be the result of an action taken long before.</li><li>The long-term effect of an action depends on what the agent does afterward.</li><li><b>Explore or exploit.</b> Should it do what currently looks best, or try something else in case it is better? The simplest version is the <b>bandit problem</b>: several slot machines with unknown payout rates, and a limited number of pulls.</li></ul>
<p>Three families of method: search directly in the space of policies; <b>model-based</b> RL, which learns \(P(s' \mid s, a)\) and \(R\) and solves the resulting MDP; and <b>model-free</b> RL, which learns \(Q^{*}\) directly and never builds a model.</p>

<h3>Temporal differences</h3>
<p>Everything rests on one piece of algebra. The average of the first \(k\) values \(v_1, \dots, v_k\) is</p>
\[ A_k = \frac{v_1 + \cdots + v_k}{k} = \frac{k-1}{k}A_{k-1} + \frac1k v_k = A_{k-1} + \alpha_k\,(v_k - A_{k-1}), \qquad \alpha_k = \frac1k. \]
<p>The new estimate is the old one moved a fraction \(\alpha\) toward the new sample. The term \(v_k - A_{k-1}\) is the <b>temporal-difference error</b>. With \(\alpha = 1/k\) this is the exact average. With a constant \(\alpha\) recent samples count more, which is what you want when the thing being estimated is itself changing.</p>

<h3>Q-learning</h3>
<p>Asynchronous value iteration updated \(Q(s,a)\) to the <i>expected</i> value of \(R + \gamma \max_{a'} Q(s', a')\) over next states. Without the model the agent cannot take that expectation. It can sample it: do \(a\) in \(s\), see what \(r\) and \(s'\) come back. Feed that sample to the running-average update:</p>
\[ Q[s, a] \leftarrow Q[s, a] + \alpha\,\Big( r + \gamma \max_{a'} Q[s', a'] - Q[s, a] \Big). \]
<pre class="algo">initialize Q[s, a] arbitrarily
observe the current state s
repeat forever:
    choose an action a and carry it out
    observe the reward r and the new state s'
    Q[s, a] := Q[s, a] + α · ( r + γ · max over a' of Q[s', a'] − Q[s, a] )
    s := s'</pre>
<p>Q-learning converges to \(Q^{*}\) whatever the agent does, as long as it tries every action in every state infinitely often and \(\alpha\) decreases suitably. Nothing in the update depends on how \(a\) was chosen. That leaves the question of how to choose it.</p>

<h3>Exploring</h3>
<ul><li><b>\(\epsilon\)-greedy.</b> With probability \(\epsilon\) take a random action, otherwise the one with the highest \(Q[s, a]\). Simple, and it explores bad actions as often as promising ones.</li>
<li><b>Softmax.</b> Choose action \(a\) with probability
\[ P(a \mid s) = \frac{e^{Q[s,a]/\tau}}{\sum_{a'} e^{Q[s,a']/\tau}}. \]
The temperature \(\tau\) sets how greedy it is: as \(\tau \to \infty\) all actions are equally likely, and as \(\tau \to 0\) it always takes the best.</li>
<li><b>Optimism in the face of uncertainty.</b> Initialize every \(Q\) value too high. Anything untried looks good, so a greedy agent tries it, and the estimate comes down to earth.</li>
<li><b>Upper confidence bounds.</b> Keep counts \(N[s, a]\). Choose the action maximizing \(Q[s, a]\) plus a bonus that is large when \(a\) has been tried rarely in \(s\) and shrinks as it is tried more, for example \(c\sqrt{\ln N[s] / N[s, a]}\).</li></ul>
<div class="phys"><b>If you think in physics.</b> The softmax policy is a Boltzmann distribution over actions with energies \(-Q[s,a]\) and temperature \(\tau\). Lowering \(\tau\) during learning is annealing: explore widely while the estimates are poor, then freeze into the greedy policy.</div>

<h3>Off-policy and on-policy</h3>
<p>Q-learning is <b>off-policy</b>: it learns the value of the optimal policy while following some other, exploring policy. That can be a poor guide if the agent will keep exploring, because the optimal policy may walk along the edge of a cliff where a random step is fatal.</p>
<p><b>SARSA</b> is <b>on-policy</b>: it learns the value of the policy it is actually following. Its experience is \(\langle s, a, r, s', a' \rangle\), including the next action chosen, and its update uses that action in place of the max:</p>
\[ Q[s, a] \leftarrow Q[s, a] + \alpha\,\big( r + \gamma\,Q[s', a'] - Q[s, a] \big). \]
<p>With the same exploration SARSA learns to keep away from the cliff, because the values it learns include the cost of the occasional random step. Compare the two in the demo.</p>

<h3>Learning a model</h3>
<p>Q-learning uses each experience once and discards it. When experience is expensive (a physical robot) and computation is cheap, it pays to learn the MDP and plan in it. Keep counts \(T[s, a, s']\) and a reward estimate \(R[s, a]\). After each real step, update them, then do several asynchronous value-iteration updates on states and actions of your choice, using the estimated probabilities \(T[s,a,s'] / \sum_{s''} T[s,a,s'']\). One real experience can change many \(Q\) values.</p>

<h3>Large state spaces</h3>
<p>A table with an entry for every state and action is impossible for Go (about \(3^{361}\) board configurations) or for Atari from pixels (an image of 210 by 160 by 3 numbers). Represent \(Q\) by a function with weights \(w\) of features of the state and action. Linear: \(Q_w(s, a) = \sum_i w_i\,F_i(s, a)\). Nonlinear: a neural network.</p>
<p>The update becomes a gradient step, the same shape as in lecture 9b. Treat \(r + \gamma\,Q_w(s', a')\) as the target and \(Q_w(s, a)\) as the prediction:</p>
\[ \delta = r + \gamma\,Q_w(s', a') - Q_w(s, a), \qquad w_i \leftarrow w_i + \alpha\,\delta\,\frac{\partial Q_w(s, a)}{\partial w_i}. \]
<p>For the linear case the derivative is just \(F_i(s, a)\). Now a single update changes the estimate for many states at once, which is the point (generalization) and the danger. With a nonlinear approximator, changing \(Q\) at one state-action pair moves it at similar ones, including the pair the target was computed from, and learning can oscillate or diverge.</p>
<p>The <b>Deep Q-Network</b> (Mnih and colleagues, 2015) made this stable with two devices:</p>
<ul><li><b>Experience replay.</b> Store experiences in a buffer and train on random mini-batches from it. This breaks the correlation between consecutive updates and reuses data.</li><li><b>A target network.</b> Compute the targets with a separate copy of the weights that is refreshed only every so many steps, so the target does not shift with every update.</li></ul>
<p>With these, one network learned to play dozens of Atari games from pixels and score alone.</p>
<p><b>Bayesian RL</b> closes the loop with lecture 9a. Put a prior on the unknown model parameters and treat them as part of the hidden state. The problem becomes a POMDP whose belief includes what the agent knows about the dynamics. Its optimal policy trades off exploration and exploitation exactly. It is intractable in general, and a useful statement of what the heuristics above approximate.</p>
<div class="trap"><b>Common slips.</b> Using the max in SARSA or the taken action in Q-learning. Forgetting that Q-learning's guarantee needs every state-action pair to be visited forever, so a purely greedy agent has no guarantee. Evaluating an exploring agent by the policy it would follow if it stopped exploring.</div>`,
    quiz: [
      { q: 'What is the agent NOT given in reinforcement learning that it had in an MDP?', o: ['The set of actions', 'The transition probabilities and the reward function', 'The current state', 'The discount factor'], a: 1, w: 'It must learn about the dynamics and rewards from experience.' },
      { q: 'With α = 0.5 and γ = 0.9, Q[s, a] = 2. The agent does a in s, receives r = 1 and reaches s′ where the best Q value is 4. Q-learning sets Q[s, a] to', o: ['2.3', '3.3', '4.6', '5.0'], a: 1, w: '2 + 0.5 × (1 + 0.9 × 4 − 2) = 2 + 0.5 × 2.6 = 3.3.' },
      { q: 'The only difference between the SARSA and Q-learning updates is that SARSA uses', o: ['a larger learning rate', 'Q[s′, a′] for the action actually taken next, not the max over actions', 'no discount', 'the average reward'], a: 1, w: 'That makes SARSA on-policy: it evaluates the behavior it is really following.' },
      { q: 'In softmax exploration, a very high temperature τ makes the agent', o: ['always pick the best action', 'pick actions almost uniformly at random', 'stop learning', 'pick the worst action'], a: 1, w: 'Dividing by a large τ flattens the differences between Q values.' },
      { q: 'Why does initializing Q values optimistically cause exploration?', o: ['It increases the learning rate', 'Untried actions look better than tried ones, so a greedy agent tries them', 'It makes rewards larger', 'It randomizes the policy'], a: 1, w: 'Each try pulls the estimate down toward the truth, so the agent moves on to the next untried action.' },
      { q: 'What is experience replay for in a Deep Q-Network?', o: ['Saving memory', 'Breaking correlations between consecutive training samples and reusing data', 'Choosing actions', 'Computing the reward'], a: 1, w: 'Consecutive experiences are highly correlated. Sampling the buffer at random makes updates behave more like independent samples.' },
      { q: 'When is model-based RL the better choice?', o: ['When experience is cheap and computation is expensive', 'When experience is expensive and computation is cheap', 'When there are no rewards', 'Never'], a: 1, w: 'It squeezes more out of each real step by planning with the learned model in between.' }
    ],
    terms: [['Reinforcement learning', 'Learning to act from rewards, without being given the transition or reward model.'], ['Experience', 'One step of interaction: state, action, reward, next state.'], ['Exploration-exploitation trade-off', 'Choosing between the action that currently looks best and actions that might turn out better.'], ['Bandit problem', 'Repeatedly choosing among options with unknown payoffs. Exploration and exploitation with no state.'], ['Temporal-difference error', 'The difference between a new sample of a value and the current estimate of it.'], ['Q-learning', 'Off-policy TD learning of Q*: the target is r + γ max over next actions of Q.'], ['SARSA', 'On-policy TD learning: the target is r + γ Q for the next action actually chosen.'], ['Off-policy learning', 'Learning the value of one policy, usually the optimal one, while following another.'], ['On-policy learning', 'Learning the value of the policy being followed.'], ['ε-greedy', 'Taking a random action with probability ε and the greedy action otherwise.'], ['Softmax exploration', 'Choosing actions with probability proportional to e^(Q/τ).'], ['Optimism in the face of uncertainty', 'Treating untried actions as good, for example by high initial Q values, to drive exploration.'], ['Model-based reinforcement learning', 'Learning the transition and reward model from experience and planning with it.'], ['Function approximation', 'Representing Q or V by a parameterized function of features instead of a table.'], ['Experience replay', 'Storing past experiences and training on random samples of them.'], ['Target network', 'A slowly updated copy of the Q-network used to compute training targets.'], ['Deep Q-Network', 'Q-learning with a neural network, experience replay and a target network.']]
  };
})();
