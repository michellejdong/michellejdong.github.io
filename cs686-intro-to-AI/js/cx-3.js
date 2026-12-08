/* Concept details, part 3 (lectures 9a to 10c). Equations are [label, TeX, what it says in words, what each symbol means]. */
(function () {
  'use strict';
  var C = window.C, R = String.raw;
  function X(lid, i, o) { C.cx[lid + '_t' + i] = o; }

  /* ---------- 9a Bayesian Learning ---------- */
  X('l9a', 0, { g: 'bayes', w: 3, b: ['10.4', '10.1'],
    e: [['Posterior over hypotheses', R`P(h \mid d) = \frac{P(d \mid h)\,P(h)}{\sum_{h'}P(d \mid h')\,P(h')}`, 'Bayes’ rule with hypotheses in the role of causes and the data in the role of evidence.', R`\(h\): a hypothesis (a candidate model); \(d\): the observed data; \(P(h)\): prior; \(P(d \mid h)\): likelihood`],
      ['Prediction', R`P(X \mid d) = \sum_{h} P(X \mid h)\,P(h \mid d)`, 'Do not pick a winner. Let every hypothesis predict, and average the predictions, weighting each by how believable its hypothesis is after the data.', R`\(X\): the next observation`]],
    x: R`Candy: the prior over bags with 0%, 25%, 50%, 75% and 100% lime is \((0.1, 0.2, 0.4, 0.2, 0.1)\). After one lime the posterior is \((0, 0.1, 0.4, 0.3, 0.2)\) and the probability that the next candy is lime is 0.65.`,
    r: ['Maximum a posteriori (MAP)', 'Maximum likelihood (ML)', 'Bayes’ rule', 'Beta distribution', 'Occam’s razor'] });
  X('l9a', 1, { g: 'bayes', w: 3, b: ['10.1'], al: ['MAP'], s: R`h_{\mathrm{MAP}}`,
    d: R`The hypothesis that maximizes \(P(h)\,P(d \mid h)\).`,
    e: [['Most probable hypothesis', R`h_{\mathrm{MAP}} = \arg\max_h P(h \mid d) = \arg\max_h P(h)\,P(d \mid h)`, 'Pick the single most probable hypothesis after seeing the data. The denominator of Bayes’ rule does not depend on the hypothesis, so it can be dropped.', R`\(\arg\max_h\): the \(h\) at which the expression is largest`],
      ['In logarithms', R`h_{\mathrm{MAP}} = \arg\min_h\big[-\log P(d \mid h) - \log P(h)\big]`, 'Equivalently, minimize the cost of describing the data given the hypothesis plus the cost of describing the hypothesis.', '']],
    x: R`Candy after three limes: prior times likelihood is \((0,\ 0.003,\ 0.05,\ 0.084,\ 0.1)\), so the most probable hypothesis is the all-lime bag.`,
    r: ['Maximum likelihood (ML)', 'Bayesian learning', 'Minimum description length', 'Regularization'] });
  X('l9a', 2, { g: 'bayes', w: 3, b: ['10.1'], al: ['ML'], s: R`h_{\mathrm{ML}}`,
    d: R`The hypothesis that maximizes \(P(d \mid h)\).`,
    e: [['Best-fitting hypothesis', R`h_{\mathrm{ML}} = \arg\max_h P(d \mid h)`, 'Pick the hypothesis under which the observed data was most probable. It is the maximum a posteriori choice under a uniform prior.', ''],
      ['A binary outcome', R`\hat\theta_{\mathrm{ML}} = \frac{n_1}{n_1 + n_0}`, 'For a yes-or-no outcome the best-fitting probability is the observed frequency.', R`\(n_1, n_0\): the number of times the outcome was true and false; \(\theta\): the unknown probability of true`]],
    x: R`Three heads in three tosses: maximum likelihood says \(P(\text{heads}) = 1\) and that tails is impossible. That is the overfitting a prior fixes.`,
    r: ['Maximum a posteriori (MAP)', 'Log-likelihood', 'Likelihood', 'Overfitting', 'Laplace correction'] });
  X('l9a', 3, { g: 'bayes', w: 2, b: ['10.1'], s: R`\log P(d \mid h)`,
    e: [['Independent data', R`\log P(d \mid h) = \sum_{j=1}^{N}\log P(d_j \mid h)`, 'A product of many small probabilities becomes a sum of logarithms, which is numerically stable and easy to differentiate. The maximizer is unchanged because the logarithm is increasing.', R`\(d_1,\dots,d_N\): the data points, assumed independent given \(h\)`]],
    x: R`A coin: \(\log P(d \mid \theta) = n_1 \log\theta + n_0\log(1-\theta)\). Setting the derivative to zero gives \(\theta = n_1/(n_1+n_0)\).`,
    r: ['Maximum likelihood (ML)', 'Log loss', 'Likelihood'] });
  X('l9a', 4, { g: 'bayes', w: 3, b: ['10.4'], s: R`\mathrm{Beta}(a, b)`,
    d: R`A distribution on \([0, 1]\) proportional to \(\theta^{a-1}(1-\theta)^{b-1}\). The conjugate prior for a binary probability.`,
    e: [['Density', R`\mathrm{Beta}(\theta;\, a, b) \propto \theta^{\,a-1}(1-\theta)^{\,b-1}`, 'A family of bumps on the interval from 0 to 1. A larger \(a\) pushes the mass toward 1, a larger \(b\) toward 0, and a larger \(a+b\) makes the bump narrower.', R`\(\theta\): the unknown probability; \(a, b > 0\): shape parameters, which act as counts of imagined successes and failures`],
      ['Conjugate update', R`\mathrm{Beta}(a, b)\ \ \xrightarrow{\ n_1 \text{ successes},\ n_0 \text{ failures}\ }\ \ \mathrm{Beta}(a+n_1,\ b+n_0)`, 'Observing data adds the real counts to the imagined ones. The posterior is in the same family as the prior.', ''],
      ['Mean', R`\mathbb{E}[\theta] = \frac{a}{a+b}`, 'The predicted probability of the next success.', '']],
    x: R`Prior \(\mathrm{Beta}(2, 2)\), then 3 cherries and 1 lime: posterior \(\mathrm{Beta}(5, 3)\), and the predicted probability of cherry is \(5/8\).`,
    r: ['Pseudocount', 'Laplace correction', 'Bayesian learning', 'Maximum a posteriori (MAP)'] });
  X('l9a', 5, { g: 'bayes', w: 2, b: ['7.4', '10.4'],
    x: R`Start each count at 1 instead of 0. After three heads in three tosses the estimate is \(\frac{3+1}{3+2} = 0.8\) and not 1.`,
    r: ['Laplace correction', 'Beta distribution', 'Regularization'] });
  X('l9a', 6, { g: 'bayes', w: 3, b: ['10.1'],
    e: [['Classification rule', R`P(C \mid x_1,\dots,x_n) \propto P(C)\prod_{i=1}^{n}P(x_i \mid C)`, 'Score each class by its prior times the probability of each observed feature value under that class. Pick the highest, or normalize to get probabilities.', R`\(C\): the class; \(x_i\): the observed value of feature \(X_i\); the product form is the assumption that the features are independent given the class`]],
    x: R`A spam filter compares \(P(\text{spam})\,P(\text{"free"} \mid \text{spam})\,P(\text{"meeting"} \mid \text{spam})\) with the same product for not-spam.`,
    r: ['Conditional independence', 'Laplace correction', 'Bayesian network', 'Maximum likelihood (ML)', 'Sensor fusion', 'Expectation-maximization (EM)'] });
  X('l9a', 7, { g: 'bayes', w: 2, b: ['10.1'],
    e: [['Smoothed estimate', R`P(X{=}v \mid C{=}c) = \frac{\mathrm{count}(v, c) + 1}{\mathrm{count}(c) + |\mathrm{dom}(X)|}`, 'Pretend every value was seen once more than it was. No probability is ever exactly zero, so a single unseen word cannot veto a class.', R`\(\mathrm{count}(v,c)\): examples of class \(c\) with \(X = v\); \(\mathrm{count}(c)\): examples of class \(c\); \(|\mathrm{dom}(X)|\): number of values \(X\) can take`]],
    x: R`A word never seen in 100 spam messages gets \(\frac{0 + 1}{100 + 2} \approx 0.01\) in place of 0.`,
    r: ['Pseudocount', 'Naive Bayes classifier', 'Beta distribution', 'Maximum likelihood (ML)'] });
  X('l9a', 8, { g: 'bayes', w: 2, b: ['10.4'],
    e: [['Marginal likelihood', R`P(d \mid M) = \int P(d \mid \theta, M)\,P(\theta \mid M)\,d\theta`, 'A model is scored by how probable it made the data, averaged over its own parameter settings. A flexible model spreads its bets over many possible data sets, so it gives less to any one of them.', R`\(M\): a model class; \(\theta\): its parameters; \(P(\theta \mid M)\): the prior over those parameters`]],
    x: R`A straight line and a degree-9 polynomial both fit five nearly collinear points. The polynomial could have fitted almost anything else too, so the line's success counts for more and it gets the higher score.`,
    r: ['Minimum description length', 'Overfitting', 'Bias (learning)', 'Maximum a posteriori (MAP)'] });
  X('l9a', 9, { g: 'bayes', w: 2, b: ['10.1'], al: ['MDL'],
    e: [['Description length', R`-\log_2 P(h \mid d) = -\log_2 P(d \mid h) - \log_2 P(h) + \text{constant}`, 'Maximizing the posterior is the same as minimizing a total code length: the bits needed to state the hypothesis plus the bits needed to state the data once the hypothesis is known.', R`\(-\log_2 P(h)\): bits to encode the hypothesis; \(-\log_2 P(d \mid h)\): bits to encode the data given it`]],
    x: R`A bigger decision tree costs more bits to describe and leaves fewer exceptions to list. The best tree minimizes the sum.`,
    r: ['Maximum a posteriori (MAP)', 'Occam’s razor', 'Entropy', 'Regularization'] });

  /* ---------- 9b Supervised Learning under Uncertainty ---------- */
  X('l9b', 0, { g: 'nn', w: 3, b: ['7.3.2'],
    e: [['Model', R`\hat Y^{\,\overline w}(e) = \sum_{i=0}^{n} w_i\,X_i(e), \qquad X_0(e) = 1`, 'The prediction is a weighted sum of the input features. The invented feature \(X_0 = 1\) lets \(w_0\) act as the intercept.', R`\(w_i\): the weights to be learned; \(X_i(e)\): the value of input feature \(i\) on example \(e\)`],
      ['Error', R`\mathrm{Error}(E, \overline w) = \sum_{e\in E}\Big(Y(e) - \sum_i w_i X_i(e)\Big)^2`, 'The sum of squared differences between truth and prediction. As a function of the weights it is bowl-shaped, with one minimum.', R`\(E\): the training examples; \(Y(e)\): the true target`],
      ['Closed form', R`\overline w = (X^{\top}X)^{-1}X^{\top}y`, 'Setting the gradient to zero gives a set of linear equations that can be solved directly.', R`\(X\): matrix with one row per example and one column per feature; \(y\): the vector of targets`]],
    x: R`The points \((0,1), (1,3), (2,5)\): the best line is \(\hat y = 1 + 2x\), with zero error.`,
    r: ['Gradient descent', 'Sum-of-squares error', 'Logistic regression', 'Regression'] });
  X('l9b', 1, { g: 'nn', w: 3, b: ['7.3.2'],
    e: [['Update', R`w_i \leftarrow w_i - \eta\,\frac{\partial\,\mathrm{Error}}{\partial w_i}`, 'Change each weight a little in the direction that reduces the error fastest.', R`\(\eta > 0\): the learning rate (step size); \(\partial \mathrm{Error}/\partial w_i\): the slope of the error with respect to weight \(i\)`],
      ['For linear regression', R`w_i \leftarrow w_i + \eta\,\delta\,X_i(e), \qquad \delta = Y(e) - \hat Y(e)`, 'If the prediction was too low, so that \(\delta > 0\), raise the weights on the inputs that were positive, in proportion to the input.', R`\(\delta\): the prediction error on example \(e\)`]],
    x: R`Error \(= w^2\) with \(\eta = 0.1\), starting at \(w = 5\): the gradient is 10, so \(w\) becomes 4, then 3.2, then 2.56.`,
    r: ['Learning rate', 'Stochastic gradient descent', 'Backpropagation', 'Linear regression'] });
  X('l9b', 2, { g: 'nn', w: 2, b: ['7.3.2'], s: R`\eta`,
    x: R`On \(\mathrm{Error} = w^2\): \(\eta = 0.1\) shrinks \(w\) by 20% a step. \(\eta = 1\) bounces between \(w\) and \(-w\) forever. \(\eta = 1.1\) diverges.`,
    r: ['Gradient descent', 'Stochastic gradient descent'] });
  X('l9b', 3, { g: 'nn', w: 2, b: ['7.3.2'], al: ['SGD', 'incremental gradient descent'],
    x: R`With a million examples, batch gradient descent makes one update per pass through the data. Stochastic gradient descent makes a million small, noisy ones.`,
    r: ['Gradient descent', 'Learning rate', 'Experience replay', 'Backpropagation'] });
  X('l9b', 4, { g: 'nn', w: 2, b: ['7.5'], s: R`f`,
    x: R`Step: 1 if \(z \ge 0\) and 0 otherwise. Sigmoid: \(1/(1+e^{-z})\). Rectified linear: \(\max(0, z)\).`,
    r: ['Sigmoid', 'ReLU', 'Hidden layer', 'Logistic regression'] });
  X('l9b', 5, { g: 'nn', w: 3, b: ['7.3.2'], al: ['logistic function'], s: R`\sigma(x) = \frac{1}{1+e^{-x}}`,
    d: R`\(f(x) = \dfrac{1}{1 + e^{-x}}\), with \(f' = f(1 - f)\). Also called the logistic function.`,
    e: [['Sigmoid', R`\sigma(x) = \frac{1}{1+e^{-x}}`, 'Squashes any real number into the interval from 0 to 1. Large negative inputs go to 0, large positive inputs to 1, and 0 goes to one half.', ''],
      ['Derivative', R`\sigma'(x) = \sigma(x)\,\big(1-\sigma(x)\big)`, 'The slope can be computed from the output alone. It is largest, one quarter, at \(x = 0\), and nearly zero when the unit is saturated.', '']],
    x: R`\(\sigma(0) = 0.5\), \(\sigma(2) = 0.88\), \(\sigma(-2) = 0.12\).`,
    r: ['Logistic regression', 'Activation function', 'Softmax exploration', 'Backpropagation'] });
  X('l9b', 6, { g: 'nn', w: 3, b: ['7.3.2'],
    e: [['Model', R`\hat Y(e) = \sigma\Big(\sum_i w_i X_i(e)\Big)`, 'A linear score passed through a sigmoid and read as the probability of the positive class.', R`\(\sigma\): the sigmoid function; \(w_i\): weights; \(X_i(e)\): input features`],
      ['Update with log loss', R`w_i \leftarrow w_i + \eta\,\big(Y(e) - \hat Y(e)\big)\,X_i(e)`, 'The same form as for linear regression: under log loss the derivative of the sigmoid cancels.', R`\(Y(e) \in \{0, 1\}\): the true class; \(\eta\): learning rate`]],
    x: R`The lecture's fit to the discussion-board data: \(\mathit{Reads} = \sigma(-8 + 7\,\mathit{Short} + 3\,\mathit{New} + 3\,\mathit{Known})\). A short, new thread by a known author scores \(\sigma(5) = 0.993\).`,
    r: ['Sigmoid', 'Linearly separable', 'Log loss', 'Gradient descent', 'Linear regression'] });
  X('l9b', 7, { g: 'nn', w: 2, b: ['7.3.2'],
    x: R`AND and OR are linearly separable. Exclusive-or is not: no single line puts \((0,1)\) and \((1,0)\) on one side and \((0,0)\) and \((1,1)\) on the other.`,
    r: ['Logistic regression', 'Kernel trick', 'Hidden layer', 'Support vector machine'] });
  X('l9b', 8, { g: 'nn', w: 2, b: ['7.6'],
    e: [['Kernel', R`K(x, w) = \phi(x)\cdot\phi(w)`, 'A kernel computes a dot product in a richer feature space directly from the original vectors, without ever building the features.', R`\(\phi\): the map into the richer feature space; \(x, w\): original input vectors`],
      ['Quadratic example', R`\phi(x_1, x_2) = (x_1^2,\ \sqrt2\,x_1x_2,\ x_2^2)\ \ \Rightarrow\ \ \phi(x)\cdot\phi(w) = (x\cdot w)^2`, 'Three new features, and their dot product is just the square of the old dot product.', '']],
    x: R`Data that follows an exclusive-or pattern becomes separable once the feature \(x_1x_2\) is available.`,
    r: ['Support vector machine', 'Linearly separable'] });
  X('l9b', 9, { g: 'nn', w: 2, b: ['7.6'], al: ['SVM'],
    e: [['Maximum margin', R`\min_{w,\,b}\ \|w\|^2 \quad\text{subject to}\quad c_i\,(w\cdot x_i - b) \ge 1\ \ \text{for all } i`, 'Among all separating hyperplanes, choose the one farthest from the nearest points. The gap between the two margin lines is \(2/\|w\|\), so a small \(\|w\|\) means a wide margin.', R`\(x_i\): training points; \(c_i \in \{-1, +1\}\): their classes; \(w, b\): the normal vector and offset of the hyperplane`]],
    x: R`Only the points on the margin, the support vectors, determine the boundary. Moving any other point slightly changes nothing.`,
    r: ['Kernel trick', 'Linearly separable', 'Regularization'] });
  X('l9b', 10, { g: 'nn', w: 2, b: ['7.5'],
    x: R`For exclusive-or, two hidden units can compute the OR and the AND of the inputs. The output unit then computes "OR and not AND".`,
    r: ['Activation function', 'Backpropagation', 'Linearly separable', 'Kernel trick'] });
  X('l9b', 11, { g: 'nn', w: 1, b: ['7.5'], al: ['rectified linear unit'], s: R`\max(0, z)`,
    d: R`The rectified linear unit, \(\max(0, z)\).`,
    x: R`Its gradient is 1 for positive inputs, so it does not shrink the error signal the way a saturated sigmoid does.`,
    r: ['Activation function', 'Sigmoid'] });
  X('l9b', 12, { g: 'nn', w: 3, b: ['7.5'],
    e: [['Chain rule for one weight', R`\frac{\partial E}{\partial w_{ji}} = \frac{\partial E}{\partial o_j}\cdot\frac{\partial o_j}{\partial z_j}\cdot\frac{\partial z_j}{\partial w_{ji}} = \delta_j\, v_i`, 'The effect of a weight on the error is a product of three local slopes: error with respect to the unit’s output, output with respect to its summed input, and summed input with respect to the weight, which is just the value coming in.', R`\(w_{ji}\): weight from unit \(i\) to unit \(j\); \(z_j = \sum_i w_{ji}v_i\): summed input of unit \(j\); \(o_j = f(z_j)\): its output; \(v_i\): the value arriving from unit \(i\); \(\delta_j = \partial E/\partial z_j\)`],
      ['Passing the error back', R`\delta_i = f'(z_i)\sum_{j} w_{ji}\,\delta_j`, 'A hidden unit’s error signal is the weighted sum of the error signals of the units it feeds, times its own slope.', '']],
    x: R`One forward pass computes all the values and one backward pass computes all the gradients: about twice the cost of a prediction, however many weights there are.`,
    r: ['Gradient descent', 'Stochastic gradient descent', 'Hidden layer', 'Sigmoid', 'Credit assignment problem'] });
  X('l9b', 13, { g: 'nn', w: 1, b: ['7.5'],
    x: R`With a dropout rate of 0.5, each training step uses a random half of the hidden units. At test time all are used, with their outputs scaled down.`,
    r: ['Regularization', 'Overfitting', 'Early stopping'] });
  X('l9b', 14, { g: 'nn', w: 1, b: ['7.5'],
    x: R`Training error keeps falling for 200 passes while validation error bottoms out at pass 40. Use the weights from pass 40.`,
    r: ['Overfitting', 'Cross-validation', 'Dropout'] });
  X('l9b', 15, { g: 'nn', w: 1, b: ['7.6'],
    x: R`A hundred trees, each trained on a random resample of the data and allowed to consider a random subset of the features at each split. The forest predicts by majority vote.`,
    r: ['Decision tree', 'Boosting', 'Variance (learning)'] });
  X('l9b', 16, { g: 'nn', w: 1, b: ['7.6'],
    x: R`After the first small tree, the examples it got wrong are given more weight, so the second tree concentrates on them. The final prediction is a weighted vote.`,
    r: ['Random forest', 'Decision tree', 'Bias (learning)'] });

  /* ---------- 9c Unsupervised Learning ---------- */
  X('l9c', 0, { g: 'em', w: 2, b: ['10.2'], al: ['hidden variable'],
    x: R`The cluster an email belongs to. The disease behind a set of symptoms.`,
    r: ['Expectation-maximization (EM)', 'Hidden Markov model', 'Soft clustering'] });
  X('l9c', 1, { g: 'em', w: 1, b: ['10.2'],
    x: R`A lab value is missing because the machine was down that day: missing at random. It is missing because the doctor orders the test only for sick patients: not at random, and the absence itself is informative.`,
    r: ['Survivorship bias', 'Expectation-maximization (EM)'] });
  X('l9c', 2, { g: 'em', w: 1, b: [],
    x: R`Wald's bombers: the planes that returned had holes in the wings and tail, so the armor should go on the engines, where the returning planes had none. The planes hit there did not come back.`,
    r: ['Missing at random'] });
  X('l9c', 3, { g: 'em', w: 2, b: ['10.2'],
    x: R`Grouping news articles by topic when no article carries a topic label.`,
    r: ['k-means', 'Expectation-maximization (EM)', 'Supervised learning', 'Soft clustering'] });
  X('l9c', 4, { g: 'em', w: 3, b: ['10.2'],
    e: [['Objective', R`\min_{c,\ \mu}\ \sum_{e}\ \big\|x_e - \mu_{c(e)}\big\|^2`, 'Choose cluster centers and an assignment of points to centers so that the total squared distance from each point to its center is as small as possible.', R`\(x_e\): the feature vector of example \(e\); \(c(e)\): the cluster it is assigned to; \(\mu_k\): the mean (center) of cluster \(k\)`],
      ['The two alternating steps', R`c(e) \leftarrow \arg\min_k \|x_e - \mu_k\|^2, \qquad \mu_k \leftarrow \frac{1}{|\{e: c(e)=k\}|}\sum_{e:\ c(e)=k} x_e`, 'Assign each point to its nearest center, then move each center to the mean of its points. Neither step can increase the objective, so the procedure converges.', '']],
    x: R`Points 1, 2, 9, 10 with starting means 1 and 2. Assign \(\{1\}\) and \(\{2, 9, 10\}\); the means become 1 and 7. Assign \(\{1, 2\}\) and \(\{9, 10\}\); the means become 1.5 and 9.5. Nothing changes after that.`,
    r: ['Expectation-maximization (EM)', 'Soft clustering', 'Unsupervised learning', 'Local minimum'] });
  X('l9c', 5, { g: 'em', w: 3, b: ['10.2'], al: ['EM'],
    e: [['Expectation step', R`P(Z \mid e, h_i)`, 'With the current parameters, work out how probable each way of filling in the missing data is.', R`\(Z\): the hidden variables; \(e\): the observed data; \(h_i\): the current parameters`],
      ['Maximization step', R`h_{i+1} = \arg\max_h \sum_{Z} P(Z \mid e, h_i)\,\log P(e, Z \mid h)`, 'Choose the parameters that would be best if the data were completed in those proportions. For tables of probabilities this is just counting, with fractional counts.', ''],
      ['Guarantee', R`P(e \mid h_{i+1}) \ge P(e \mid h_i)`, 'The likelihood of the observed data never goes down, so the procedure converges, though possibly to a local maximum.', '']],
    x: R`Two coins of unknown bias, and for each batch of tosses you see the number of heads and not which coin was used. Guess the biases. Compute, for each batch, the probability that it came from each coin. Re-estimate the biases from those weighted counts. Repeat.`,
    r: ['E step', 'M step', 'k-means', 'Latent variable', 'Maximum likelihood (ML)', 'Naive Bayes classifier', 'Local minimum'] });
  X('l9c', 6, { g: 'em', w: 2, b: ['10.2'], al: ['expectation step'], s: R`P(Z \mid e, h_i)`,
    x: R`Naive Bayes with a hidden class of three values: an example gets weights such as 0.4, 0.1 and 0.5 for the three classes.`,
    r: ['Expectation-maximization (EM)', 'M step', 'Augmented data', 'Bayes’ rule'] });
  X('l9c', 7, { g: 'em', w: 2, b: ['10.2'], al: ['maximization step'],
    x: R`Re-estimate \(P(\text{class})\) and \(P(\text{feature} \mid \text{class})\) from the weighted counts, exactly as in the fully observed case.`,
    r: ['Expectation-maximization (EM)', 'E step', 'Expected count', 'Maximum likelihood (ML)'] });
  X('l9c', 8, { g: 'em', w: 1, b: ['10.2'],
    x: R`An example with a hidden three-valued class becomes three rows, one per class, with weights 0.4, 0.1 and 0.5.`,
    r: ['E step', 'Expected count'] });
  X('l9c', 9, { g: 'em', w: 2, b: ['10.2'],
    e: [['Expected count', R`\mathbb{E}\big[N(C{=}c,\, X{=}v)\big] = \sum_{e:\ X(e)=v} P(C{=}c \mid e, h_i)`, 'Each example that has \(X = v\) contributes its posterior probability of belonging to class \(c\), in place of a whole 1.', R`\(N(\cdot)\): a count; \(C\): the hidden class; \(h_i\): the current parameters`]],
    x: R`Two examples with weights 0.4 and 0.9 for class 1 give that class an expected count of 1.3.`,
    r: ['M step', 'Augmented data', 'Pseudocount'] });
  X('l9c', 10, { g: 'em', w: 1, b: ['10.2'],
    x: R`k-means says "this point is in cluster 2". Expectation-maximization says "cluster 1 with probability 0.3, cluster 2 with probability 0.7".`,
    r: ['k-means', 'Expectation-maximization (EM)', 'Latent variable'] });
  X('l9c', 11, { g: 'em', w: 2, b: ['10.3'],
    f: R`Two families of methods. Search over graphs, scoring each by \(\log P(d \mid \text{model}) + \log P(\text{model})\), where the prior penalizes extra arcs. Or run statistical independence tests on the data and build a graph consistent with the results.`,
    x: R`If the data show \(A\) and \(B\) independent, and dependent once \(C\) is known, the structure \(A \to C \leftarrow B\) explains it.`,
    r: ['Bayesian network', 'Minimum description length', 'Occam’s razor', 'd-separation'] });

  /* ---------- 10a Planning under Uncertainty I ---------- */
  X('l10a', 0, { g: 'util', w: 2, b: ['9.1'], s: R`[p_1 : o_1,\ \dots,\ p_k : o_k]`,
    x: R`\([0.5 : \$100,\ 0.5 : \$0]\): a coin flip for a hundred dollars.`,
    r: ['Utility', 'Expected utility'] });
  X('l10a', 1, { g: 'util', w: 3, b: ['9.1'], s: R`u(o)`,
    f: R`Theorem (von Neumann and Morgenstern): if an agent's preferences over lotteries are complete, transitive, monotone, continuous, substitutable and decomposable, there is a real-valued function \(u\) on outcomes such that \(o_1\) is weakly preferred to \(o_2\) exactly when \(u(o_1) \ge u(o_2)\), and the utility of a lottery is its expected utility. \(u\) is unique up to a positive linear transformation.`,
    e: [['Utility of a lottery', R`u\big([p_1 : o_1, \dots, p_k : o_k]\big) = \sum_{i=1}^{k} p_i\,u(o_i)`, 'A gamble is worth the probability-weighted average of what its outcomes are worth. This is a consequence of the axioms, not an extra assumption.', R`\(o_i\): outcomes; \(p_i\): their probabilities, which sum to one; \(u\): the utility function`]],
    x: R`If \(u(\$0) = 0\), \(u(\$100) = 1\), and you are indifferent between a sure $40 and the coin flip, then \(u(\$40) = 0.5\): you are risk-averse.`,
    r: ['Lottery', 'Expected utility', 'Maximum expected utility', 'Prospect theory'] });
  X('l10a', 2, { g: 'util', w: 3, b: ['9.2'], s: R`\mathbb{E}(u \mid d)`,
    e: [['Expected utility of a decision', R`\mathbb{E}(u \mid d) = \sum_{\omega} P(\omega \mid d)\,u(\omega)`, 'Weigh the utility of every way the world could turn out by how likely the decision makes it.', R`\(d\): the decision; \(\omega\): a possible world, a complete outcome; \(P(\omega \mid d)\): its probability if you choose \(d\)`]],
    x: R`Delivery robot, short route without pads: \(0.8 \times 100 + 0.2 \times 3 = 80.6\).`,
    r: ['Maximum expected utility', 'Utility', 'Decision network'] });
  X('l10a', 3, { g: 'util', w: 3, b: ['9.2'],
    e: [['Optimal decision', R`d^* = \arg\max_d\ \mathbb{E}(u \mid d)`, 'Compute the expected utility of each option and take the best.', R`\(d^*\): the best decision`]],
    x: R`Robot: long route with pads 74.55, long route 79.2, short route with pads 83, short route 80.6. Take the short route wearing pads.`,
    r: ['Expected utility', 'Policy', 'Bounded rationality'] });
  X('l10a', 4, { g: 'util', w: 1, b: ['9.1'],
    x: R`Most people prefer a sure $500 to a coin flip for $1,000, and prefer a coin flip to lose $1,000 over a sure loss of $500. Losses also loom larger than gains of the same size.`,
    r: ['Utility', 'Ultimatum game', 'Maximum expected utility'] });
  X('l10a', 5, { g: 'util', w: 1, b: [],
    x: R`Player 1 proposes how to split $10. Player 2 accepts, or both get nothing. A money-maximizer would accept $1. People typically offer about $4 and reject very low offers.`,
    r: ['Prospect theory', 'Utility'] });
  X('l10a', 6, { g: 'util', w: 2, b: ['9.2'],
    x: R`Whether to wear pads. Which route to take. In a diagram it is drawn as a rectangle.`,
    r: ['Decision network', 'Decision function'] });
  X('l10a', 7, { g: 'util', w: 3, b: ['9.2', '9.3'], al: ['influence diagram'],
    f: R`Chance nodes (ovals) with conditional probability tables, decision nodes (rectangles) whose parents are what is known when the decision is made, and a utility node (diamond) whose parents determine the utility. It is solved by variable elimination: sum out the chance variables and maximize out the decision variables.`,
    x: R`Umbrella: Weather is a parent of Forecast, Forecast is a parent of the decision Umbrella, and Weather and Umbrella are the parents of the utility node.`,
    r: ['Bayesian network', 'Information arc', 'Policy', 'Variable elimination', 'Value of information'] });
  X('l10a', 8, { g: 'util', w: 2, b: ['9.3'],
    x: R`Forecast to Umbrella: you see the forecast before choosing. There is no arc from Weather to Umbrella, because you do not see the weather itself.`,
    r: ['Decision network', 'Decision function', 'Value of information'] });
  X('l10a', 9, { g: 'util', w: 2, b: ['9.3'], s: R`\delta_D`,
    x: R`Umbrella: sunny forecast, leave it; cloudy, leave it; rainy, take it. With three forecasts and two choices there are \(2^3 = 8\) possible decision functions.`,
    r: ['Policy', 'Information arc', 'Decision network'] });
  X('l10a', 10, { g: 'util', w: 3, b: ['9.3'], s: R`\pi`,
    e: [['Expected utility of a policy', R`\mathbb{E}(u \mid \pi) = \sum_{\omega \models \pi} P(\omega)\,u(\omega)`, 'Add up probability times utility over the possible worlds in which every decision takes the value the policy prescribes.', R`\(\pi\): the policy; \(\omega \models \pi\): world \(\omega\) is consistent with the policy`]],
    x: R`The umbrella policy "take it only if the forecast is rainy" has expected utility 77.`,
    r: ['Decision function', 'Stationary policy', 'Maximum expected utility', 'Dynamic programming'] });
  X('l10a', 11, { g: 'util', w: 2, b: ['9.4'],
    e: [['Value of observing X', R`\mathrm{VOI}(X) = \mathbb{E}\big(u \mid \text{best policy when } X \text{ is observed}\big) - \mathbb{E}\big(u \mid \text{best policy without } X\big)\ \ge\ 0`, 'How much better you can expect to do if you get to see \(X\) before deciding. It is never negative, because you could always ignore what you saw.', R`\(X\): the variable that could be observed`]],
    x: R`Umbrella: without the forecast the best you can do is leave it at home, worth 70. With the forecast, 77. The forecast is worth 7.`,
    r: ['Decision network', 'Information arc', 'Expected utility'] });

  /* ---------- 10b Planning under Uncertainty II ---------- */
  X('l10b', 0, { g: 'mdp', w: 3, b: ['9.5'], al: ['MDP'], s: R`\langle S, A, P, R, \gamma\rangle`,
    f: R`A set of states \(S\), a set of actions \(A\), a transition model \(P(s' \mid s, a)\), a reward function \(R(s, a, s')\), and usually a discount factor \(\gamma\). It is fully observable: the agent sees the state. It is Markov: the next state and reward depend only on the current state and action. A solution is a policy.`,
    x: R`Grid world: 100 states and 4 actions. The intended move happens with probability 0.7. Special cells pay \(+10\), \(+3\), \(-5\) and \(-10\), and bumping a wall costs 1.`,
    r: ['Transition model', 'Discount factor', 'Value function', 'Bellman equation', 'Value iteration', 'POMDP', 'Markov chain', 'Reinforcement learning'] });
  X('l10b', 1, { g: 'mdp', w: 2, b: ['9.5'], al: ['dynamics'], s: R`P(s' \mid s, a)`,
    d: R`\(P(s' \mid s, a)\): the distribution over next states for each state and action. Also called the dynamics.`,
    x: R`Five-state example, action \(a\) in state 1: go to state 2 with probability 0.5 and to state 4 with probability 0.5.`,
    r: ['Markov decision process', 'Stochastic dynamics', 'Model-based reinforcement learning'] });
  X('l10b', 2, { g: 'mdp', w: 3, b: ['9.5'], s: R`\gamma`,
    d: R`\(\gamma \in [0, 1)\): how much a reward one step later is worth relative to one now.`,
    e: [['Bound on the return', R`\sum_{t=0}^{\infty}\gamma^{t}\, r_{\max} = \frac{r_{\max}}{1-\gamma}`, 'With discounting, even an endless stream of the largest possible reward has a finite total. It is a geometric series.', R`\(r_{\max}\): the largest one-step reward; \(\gamma\): the discount factor`]],
    x: R`With \(\gamma = 0.9\), a reward ten steps away counts 0.35 of its face value, and a reward of 1 forever is worth 10. The quantity \(1/(1-\gamma)\) acts as an effective horizon.`,
    r: ['Discounted return', 'Planning horizon', 'Value function'] });
  X('l10b', 3, { g: 'mdp', w: 3, b: ['9.5'], s: R`G_t`,
    d: R`\(r_1 + \gamma r_2 + \gamma^2 r_3 + \cdots\)`,
    e: [['Return', R`G_t = r_{t+1} + \gamma\,r_{t+2} + \gamma^2 r_{t+3} + \cdots = r_{t+1} + \gamma\,G_{t+1}`, 'The total reward from now on, with each later reward shrunk by one more factor of \(\gamma\). The second form, return equals first reward plus discounted return from the next step, is what every Bellman equation is built on.', R`\(r_{t+1}\): the reward received after step \(t\); \(G_t\): the return from time \(t\)`]],
    x: R`Rewards 2, 0, 5 with \(\gamma = 0.9\): \(2 + 0 + 0.81 \times 5 = 6.05\).`,
    r: ['Discount factor', 'Value function', 'Bellman equation'] });
  X('l10b', 4, { g: 'mdp', w: 2, b: ['9.5'], s: R`\pi : S \to A`,
    x: R`"In state 0 do \(a\), in state 1 do \(b\)", whatever the time. For infinite-horizon discounted problems some stationary policy is optimal.`,
    r: ['Policy', 'Value function', 'Stationary model'] });
  X('l10b', 5, { g: 'mdp', w: 3, b: ['9.5'], s: R`V^{\pi}(s)`,
    d: R`\(V^\pi(s)\): the expected discounted return from following policy \(\pi\) from state \(s\).`,
    e: [['Definition', R`V^{\pi}(s) = \mathbb{E}\big[\,G_t \mid S_t = s,\ \pi\,\big]`, 'How good it is to be in state \(s\) if you then act according to the policy forever.', R`\(G_t\): the discounted return from time \(t\); \(\pi\): the policy being followed`],
      ['Policy evaluation', R`V^{\pi}(s) = \sum_{s'} P\big(s' \mid s, \pi(s)\big)\big[R(s, \pi(s), s') + \gamma\,V^{\pi}(s')\big]`, 'The value of a state is the expected immediate reward plus the discounted expected value of where you land. One linear equation per state.', R`\(\pi(s)\): the action the policy takes in \(s\); \(s'\): the next state`]],
    x: R`Five-state example, where a state's reward is collected in it: \(V^*(2) = -2 + 0.9\,(0.8 \times 2 + 0.2 \times 0) = -0.56\).`,
    r: ['Q-function', 'Bellman equation', 'Discounted return', 'Policy iteration'] });
  X('l10b', 6, { g: 'mdp', w: 3, b: ['9.5'], al: ['action-value function'], s: R`Q^{\pi}(s, a)`,
    d: R`\(Q^\pi(s, a)\): the expected return from doing \(a\) in \(s\) and then following \(\pi\).`,
    e: [['Definition', R`Q^{\pi}(s, a) = \sum_{s'} P(s' \mid s, a)\big[R(s, a, s') + \gamma\,V^{\pi}(s')\big]`, 'The value of taking action \(a\) now and following the policy afterward.', ''],
      ['Link to the value function', R`V^{\pi}(s) = Q^{\pi}\big(s, \pi(s)\big), \qquad V^{*}(s) = \max_a Q^{*}(s, a)`, 'The value of a state is the Q-value of the action actually chosen there. For the optimal policy that is the best action.', '']],
    x: R`A state with reward 0 and \(\gamma = 0.9\). Action \(a\) leads surely to a state worth 2, so its value is 1.8. Action \(b\) leads to states worth 4 and \(-2\) with equal probability, so its value is 0.9. Choose \(a\).`,
    r: ['Value function', 'Bellman equation', 'Q-learning'] });
  X('l10b', 7, { g: 'mdp', w: 3, b: ['9.5'],
    e: [['Optimality equation', R`V^{*}(s) = \max_{a}\sum_{s'} P(s' \mid s, a)\big[R(s, a, s') + \gamma\,V^{*}(s')\big]`, 'The best value of a state is obtained by taking the best action now and behaving optimally afterward. It is one equation per state, and the optimal value function is the unique solution.', R`\(V^*\): the optimal value function; \(a\): an action; \(s'\): the next state; \(P\): transition model; \(R\): reward; \(\gamma\): discount factor`],
      ['Optimal policy', R`\pi^{*}(s) = \arg\max_a \sum_{s'}P(s' \mid s, a)\big[R(s,a,s') + \gamma\,V^{*}(s')\big]`, 'Once the optimal values are known, acting greedily with respect to them is optimal.', '']],
    x: R`Five-state example, state 1: action \(a\) gives \(2 + 0.9\,(0.5 \times (-0.56)) = 1.75\) and action \(b\) gives \(2 + 0.9\,(0.3 \times (-0.56)) = 1.85\). So \(V^*(1) = 1.85\) and the best action is \(b\).`,
    r: ['Value function', 'Q-function', 'Value iteration', 'Dynamic programming', 'Q-learning'] });
  X('l10b', 8, { g: 'mdp', w: 3, b: ['9.5'],
    e: [['Update', R`V_{k+1}(s) \leftarrow \max_{a}\sum_{s'} P(s' \mid s, a)\big[R(s, a, s') + \gamma\,V_{k}(s')\big]`, 'Turn the Bellman equation into an assignment and apply it to every state, again and again. \(V_k\) is the best you can do with \(k\) steps to go.', R`\(V_k\): the estimate after \(k\) sweeps`],
      ['Contraction', R`\|V_{k+1} - V^*\|_\infty \le \gamma\,\|V_k - V^*\|_\infty`, 'Each sweep shrinks the worst error by a factor of \(\gamma\), so the values converge from any starting point.', R`\(\|\cdot\|_\infty\): the largest absolute difference over all states`],
      ['Stopping rule', R`\|V_{k+1} - V_k\|_\infty < \frac{\epsilon\,(1-\gamma)}{\gamma}\ \ \Rightarrow\ \ \|V_{k+1} - V^*\|_\infty < \epsilon`, 'When two successive sweeps differ by less than this threshold, the current values are within \(\epsilon\) of optimal.', '']],
    x: R`Five-state example starting from \(V_0 = (0, 2, -2, 2, 0)\): one sweep gives \(V_1 = (1.8,\ 1.46,\ -0.56,\ 2,\ 0)\). The limit is \(V^* = (1.66,\ 1.85,\ -0.56,\ 2,\ 0)\).`,
    r: ['Bellman equation', 'Asynchronous value iteration', 'Policy iteration', 'Dynamic programming'] });
  X('l10b', 9, { g: 'mdp', w: 2, b: ['9.5'],
    x: R`Update the states in whatever order is convenient and use the newest values at once. Storing a value for each state-action pair in place of each state makes every update one line, and leads directly to Q-learning.`,
    r: ['Value iteration', 'Q-learning', 'Q-function'] });
  X('l10b', 10, { g: 'mdp', w: 2, b: ['9.5'],
    f: R`Start with any policy. <b>Evaluate</b> it by solving the linear equations for \(V^\pi\). <b>Improve</b> it: \(\pi'(s) = \arg\max_a Q^\pi(s, a)\). Repeat until the policy stops changing. Each new policy is at least as good as the last and there are finitely many policies, so it ends with an optimal one.`,
    r: ['Value iteration', 'Value function', 'Q-function'] });
  X('l10b', 11, { g: 'mdp', w: 1, b: ['9.5'],
    x: R`The lecture's student robot: the state is (tired, passed the test, knows the material, had a good time). The next value of each feature depends on a few features and the action.`,
    r: ['Dynamic Bayesian network', 'Markov decision process'] });
  X('l10b', 12, { g: 'mdp', w: 2, b: ['9.5'], al: ['partially observable Markov decision process'], s: R`\langle S, A, T, R, O, \Omega\rangle`,
    f: R`A Markov decision process together with a set of observations \(O\) and an observation model \(\Omega(o \mid s', a)\). The agent cannot see the state, so it keeps a belief state, and its policy maps beliefs, or histories of observations, to actions.`,
    x: R`The tiger problem: a tiger is behind one of two doors. Listening gives a noisy hint and opening the wrong door is very costly. The optimal policy listens until the belief is lopsided enough.`,
    r: ['Markov decision process', 'Belief state (POMDP)', 'Hidden Markov model', 'Partially observable', 'Filtering'] });
  X('l10b', 13, { g: 'mdp', w: 2, b: ['9.5'], s: R`b(s)`,
    e: [['Belief update', R`b'(s') \propto \Omega(o \mid s', a)\sum_{s} P(s' \mid s, a)\,b(s)`, 'The same predict-then-correct step as filtering in a hidden Markov model, with the action included in the prediction.', R`\(b\): the old belief; \(a\): the action taken; \(o\): the observation received; \(b'\): the new belief; \(\Omega\): the observation model`]],
    x: R`Tiger: start at \((0.5, 0.5)\). Hear the tiger on the left with a hint that is right 85% of the time: \((0.85, 0.15)\). Hear left again: \((0.97, 0.03)\).`,
    r: ['Filtering', 'POMDP', 'Belief state'] });
  X('l10b', 14, { g: 'mdp', w: 1, b: [], al: ['MCTS'],
    f: R`Four phases, repeated many times. <b>Selection</b>: walk down the tree choosing children by a rule such as an upper confidence bound. <b>Expansion</b>: add a new node. <b>Simulation</b>: play out at random to the end. <b>Backpropagation</b>: update the statistics on the path that was followed.`,
    e: [['Upper confidence bound', R`\mathrm{UCB}(s, a) = \bar Q(s, a) + c\,\sqrt{\frac{\ln N(s)}{N(s, a)}}`, 'Pick the action with the best average so far plus a bonus that is large for actions tried rarely. The bonus shrinks as an action is tried more.', R`\(\bar Q(s,a)\): the average return of action \(a\) from \(s\) so far; \(N(s)\): visits to \(s\); \(N(s,a)\): times \(a\) was tried there; \(c\): an exploration constant`]],
    r: ['Minimax', 'Bandit problem', 'Exploration-exploitation trade-off', 'POMDP'] });

  /* ---------- 10c Planning under Uncertainty III ---------- */
  X('l10c', 0, { g: 'rl', w: 3, b: ['12.1'],
    x: R`A robot learns to walk by trying movements and receiving a reward for the distance covered. Nobody tells it the physics.`,
    r: ['Markov decision process', 'Experience', 'Q-learning', 'Exploration-exploitation trade-off', 'Supervised learning', 'Credit assignment problem'] });
  X('l10c', 1, { g: 'rl', w: 2, b: ['12.1'], s: R`\langle s, a, r, s'\rangle`,
    x: R`\(\langle\)at the cliff edge, step right, \(-100\), back at the start\(\rangle\).`,
    r: ['Reinforcement learning', 'Experience replay', 'Q-learning'] });
  X('l10c', 2, { g: 'rl', w: 3, b: ['12.5'],
    x: R`Your usual restaurant is good: exploit. The new one might be better or worse: explore. If you never explore you never find out.`,
    r: ['Bandit problem', 'ε-greedy', 'Softmax exploration', 'Optimism in the face of uncertainty'] });
  X('l10c', 3, { g: 'rl', w: 2, b: ['12.5'],
    e: [['Value estimate as a running average', R`Q_{k}(a) = Q_{k-1}(a) + \frac{1}{k}\big(r_k - Q_{k-1}(a)\big)`, 'Keep, for each option, the average reward it has paid so far, updated one reward at a time.', R`\(r_k\): the \(k\)-th reward received from option \(a\); \(Q_k(a)\): the average after \(k\) rewards`]],
    x: R`Three slot machines pay with unknown probabilities 0.2, 0.5 and 0.6. How should you split a thousand pulls?`,
    r: ['Exploration-exploitation trade-off', 'ε-greedy', 'Temporal-difference error', 'Monte Carlo tree search'] });
  X('l10c', 4, { g: 'rl', w: 3, b: ['12.3'], al: ['TD error'], s: R`\delta`,
    e: [['Running average', R`A_k = A_{k-1} + \alpha_k\,(v_k - A_{k-1})`, 'New estimate = old estimate + step size × (new sample − old estimate). With step size \(1/k\) this is exactly the average of the first \(k\) samples. With a constant step size, recent samples count more.', R`\(A_k\): the estimate after \(k\) samples; \(v_k\): the \(k\)-th sample; \(\alpha_k\): the step size`],
      ['The error in Q-learning', R`\delta = r + \gamma\max_{a'}Q(s', a') - Q(s, a)`, 'The difference between a one-step look-ahead estimate of a value and the current estimate of it.', R`\(r\): the reward just received; \(s'\): the state reached; \(\gamma\): discount factor`]],
    x: R`Estimate 2, new sample 4.6, step size 0.5: the error is 2.6 and the new estimate is 3.3.`,
    r: ['Q-learning', 'SARSA', 'Bandit problem', 'Credit assignment problem'] });
  X('l10c', 5, { g: 'rl', w: 3, b: ['12.4'],
    f: R`Off-policy: it estimates \(Q^*\) whatever exploration policy produces the experiences. It converges to \(Q^*\) if every state-action pair is tried infinitely often and the step sizes shrink suitably (\(\sum\alpha = \infty\), \(\sum\alpha^2 < \infty\)).`,
    e: [['Update', R`Q[s, a] \leftarrow Q[s, a] + \alpha\Big(r + \gamma\max_{a'}Q[s', a'] - Q[s, a]\Big)`, 'After each experience, nudge the table entry toward "the reward just received plus the discounted value of the best action available next".', R`\(\langle s, a, r, s'\rangle\): the experience; \(\alpha\): step size; \(\gamma\): discount factor; \(\max_{a'} Q[s', a']\): the current estimate of the value of the next state`]],
    x: R`\(\alpha = 0.5\), \(\gamma = 0.9\), \(Q[s,a] = 2\), reward 1, best next value 4: \(2 + 0.5\,(1 + 3.6 - 2) = 3.3\).`,
    r: ['SARSA', 'Temporal-difference error', 'Bellman equation', 'Off-policy learning', 'Deep Q-Network', 'Asynchronous value iteration'] });
  X('l10c', 6, { g: 'rl', w: 3, b: ['12.7'], al: ['state-action-reward-state-action'],
    e: [['Update', R`Q[s, a] \leftarrow Q[s, a] + \alpha\Big(r + \gamma\,Q[s', a'] - Q[s, a]\Big)`, 'Like Q-learning, except that the target uses the action the agent actually takes next, exploration included.', R`\(a'\): the next action really chosen in \(s'\). The five items \(s, a, r, s', a'\) give the method its name`]],
    x: R`Cliff walk: Q-learning learns the shortest path along the cliff edge and falls off while exploring. SARSA learns the safer path one row back, because its values include the cost of its own random steps.`,
    r: ['Q-learning', 'On-policy learning', 'ε-greedy'] });
  X('l10c', 7, { g: 'rl', w: 2, b: ['12.7'],
    x: R`Q-learning can learn the optimal policy from data produced by a purely random agent, or from another agent's logs.`,
    r: ['On-policy learning', 'Q-learning', 'Experience replay'] });
  X('l10c', 8, { g: 'rl', w: 2, b: ['12.7'],
    x: R`SARSA with 10% random actions learns how good each action is for an agent that will go on taking 10% random actions.`,
    r: ['Off-policy learning', 'SARSA'] });
  X('l10c', 9, { g: 'rl', w: 2, b: ['12.5'], s: R`\varepsilon`,
    d: R`Taking a random action with probability \(\varepsilon\) and the greedy action otherwise.`,
    e: [['Policy', R`\pi(a \mid s) = \begin{cases}1-\varepsilon+\dfrac{\varepsilon}{|A|} & \text{if } a = \arg\max_{a'}Q[s, a']\\[6pt] \dfrac{\varepsilon}{|A|} & \text{otherwise}\end{cases}`, 'Mostly take the action that currently looks best, and with a small probability pick uniformly at random among all actions.', R`\(\varepsilon\): the exploration probability; \(|A|\): the number of actions`]],
    x: R`\(\varepsilon = 0.1\) with 4 actions: the greedy action is taken 92.5% of the time and each other action 2.5%.`,
    r: ['Softmax exploration', 'Exploration-exploitation trade-off', 'Random walk', 'SARSA'] });
  X('l10c', 10, { g: 'rl', w: 2, b: ['12.5'], al: ['Boltzmann exploration'], s: R`\tau`,
    d: R`Choosing actions with probability proportional to \(e^{Q[s,a]/\tau}\).`,
    e: [['Policy', R`\pi(a \mid s) = \frac{e^{Q[s, a]/\tau}}{\sum_{a'} e^{Q[s, a']/\tau}}`, 'Better-looking actions are chosen more often, in proportion to an exponential of their value. The temperature sets how sharply.', R`\(\tau > 0\): the temperature. High \(\tau\): nearly uniform. \(\tau \to 0\): greedy`]],
    x: R`Values 1 and 2: at \(\tau = 1\) the probabilities are 0.27 and 0.73. At \(\tau = 0.1\) they are 0.00005 and 0.99995. At \(\tau = 10\), 0.475 and 0.525.`,
    r: ['ε-greedy', 'Simulated annealing', 'Sigmoid'] });
  X('l10c', 11, { g: 'rl', w: 1, b: ['12.5'],
    x: R`Set every initial value to 100 when real returns are at most 10. Every untried action looks great, so the agent tries each one until experience pulls its value down.`,
    r: ['Exploration-exploitation trade-off', 'Monte Carlo tree search', 'ε-greedy'] });
  X('l10c', 12, { g: 'rl', w: 2, b: ['12.8'],
    x: R`Count transitions to estimate \(P(s' \mid s, a) \approx N(s,a,s')/N(s,a)\) and average the rewards. Between real steps, run a few updates of asynchronous value iteration on the learned model.`,
    r: ['Transition model', 'Asynchronous value iteration', 'Q-learning', 'Reinforcement learning'] });
  X('l10c', 13, { g: 'rl', w: 2, b: ['12.9'],
    e: [['Linear form', R`Q_{\overline w}(s, a) = \sum_i w_i\,F_i(s, a)`, 'Describe each state-action pair by features and learn one weight per feature. Similar pairs share what is learned.', R`\(F_i(s,a)\): feature \(i\) of the pair; \(w_i\): its weight`],
      ['Weight update', R`w_i \leftarrow w_i + \eta\,\delta\,F_i(s, a)`, 'Gradient descent on the squared temporal-difference error: the same form as the linear regression update, with the temporal-difference error in place of the prediction error.', R`\(\delta\): the temporal-difference error; \(\eta\): learning rate`]],
    x: R`For a grid game: features such as "distance to the nearest prize" and "is a monster adjacent", in place of one table entry for each of billions of states.`,
    r: ['Linear regression', 'Deep Q-Network', 'Temporal-difference error', 'Gradient descent'] });
  X('l10c', 14, { g: 'rl', w: 2, b: [],
    x: R`Keep the last million experiences in a buffer and train on random batches of 32. Consecutive game frames are highly correlated. Random draws are not.`,
    r: ['Deep Q-Network', 'Stochastic gradient descent', 'Off-policy learning', 'Experience'] });
  X('l10c', 15, { g: 'rl', w: 1, b: [],
    x: R`Compute the training targets with a frozen copy of the network, and refresh the copy every 10,000 steps, so the target does not move with every update.`,
    r: ['Deep Q-Network', 'Function approximation'] });
  X('l10c', 16, { g: 'rl', w: 2, b: [], al: ['DQN'],
    e: [['Loss', R`L(w) = \Big(r + \gamma\max_{a'}Q_{w^-}(s', a') - Q_w(s, a)\Big)^2`, 'The squared temporal-difference error, with the target computed by the frozen target network.', R`\(w\): the weights being trained; \(w^-\): the weights of the target network; \((s,a,r,s')\): an experience drawn from the replay buffer`]],
    x: R`Mnih and colleagues (2015): one network, fed raw screen pixels, learned to play dozens of Atari 2600 games, many at human level or better.`,
    r: ['Q-learning', 'Experience replay', 'Target network', 'Function approximation', 'Hidden layer'] });
})();
