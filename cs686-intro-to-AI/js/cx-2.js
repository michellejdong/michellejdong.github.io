/* Concept details, part 2 (lectures 6 to 8b). Equations are [label, TeX, what it says in words, what each symbol means]. */
(function () {
  'use strict';
  var C = window.C, R = String.raw;
  function X(lid, i, o) { C.cx[lid + '_t' + i] = o; }

  /* ---------- 6 Planning under Certainty ---------- */
  X('l6', 0, { g: 'plan', w: 3, b: ['6.1'],
    f: R`Given an initial state, a goal (a set of feature values to achieve) and actions with preconditions and effects, a plan is a finite sequence \(a_1, \dots, a_k\) in which each action is possible in the state produced by the ones before it, and the final state satisfies the goal.`,
    x: R`The robot is at the coffee shop without coffee and Sam wants coffee. A plan: pick up coffee, move clockwise to the office, deliver coffee.`,
    r: ['Precondition', 'Effect', 'Forward planning', 'Regression planning', 'Achievement goal', 'Policy'] });
  X('l6', 1, { g: 'plan', w: 2, b: ['6.1'],
    x: R`"Pick up coffee" requires that the robot is at the coffee shop and is not already holding coffee: \([\mathit{cs}, \neg \mathit{rhc}]\).`,
    r: ['Effect', 'STRIPS', 'Weakest precondition'] });
  X('l6', 2, { g: 'plan', w: 2, b: ['6.1'],
    x: R`"Pick up coffee" makes \(\mathit{rhc}\) (robot has coffee) true. "Deliver coffee" makes \(\mathit{rhc}\) false and \(\mathit{swc}\) (Sam wants coffee) false.`,
    r: ['Precondition', 'STRIPS', 'Causal rule'] });
  X('l6', 3, { g: 'plan', w: 1, b: ['6.1'],
    x: R`Someone else brings Sam a coffee, or mail arrives, while the robot is carrying out its plan.`,
    r: ['Stochastic dynamics', 'Plan'] });
  X('l6', 4, { g: 'plan', w: 2, b: ['6.1'],
    f: R`In the feature-based representation, write \(X'\) for the value of feature \(X\) in the next state. A causal rule gives a condition on the current state and the action under which \(X'\) takes a particular value.`,
    x: R`\(\mathit{rhc}' \leftarrow \mathit{RLoc} = \mathit{cs} \wedge \mathit{Act} = \mathit{puc}\): the robot will have coffee if it is at the coffee shop and picks up coffee.`,
    r: ['Frame rule', 'STRIPS', 'Effect'] });
  X('l6', 5, { g: 'plan', w: 2, b: ['6.1'],
    x: R`\(\mathit{rhc}' \leftarrow \mathit{rhc} \wedge \mathit{Act} \ne \mathit{dc}\): the robot keeps holding the coffee unless it delivers it.`,
    r: ['Causal rule', 'Frame problem'] });
  X('l6', 6, { g: 'plan', w: 3, b: ['6.1'], al: ['Stanford Research Institute Problem Solver'],
    f: R`Each action has a <b>precondition</b>, a set of feature values that must hold for it to be possible, and an <b>effect</b>, a set of feature values it makes true. The STRIPS assumption: every feature not mentioned in the effect keeps its value.`,
    e: [['State after an action', R`s' = \big(s \setminus \{\text{old values of the features in } \mathrm{eff}(a)\}\big) \cup \mathrm{eff}(a)`, 'The new state is the old one with the features named in the effect overwritten and everything else copied across.', R`\(s\): state before; \(s'\): state after; \(\mathrm{eff}(a)\): effect list of action \(a\)`]],
    x: R`Pick up coffee: precondition \([\mathit{cs}, \neg\mathit{rhc}]\), effect \([\mathit{rhc}]\). Deliver coffee: precondition \([\mathit{off}, \mathit{rhc}]\), effect \([\neg\mathit{rhc}, \neg\mathit{swc}]\).`,
    r: ['Precondition', 'Effect', 'Frame problem', 'Forward planning'] });
  X('l6', 7, { g: 'plan', w: 2, b: ['6.1'],
    x: R`Picking up coffee does not change where the mail is, whether Sam wants coffee, or the color of the walls. STRIPS handles this by assuming that whatever is not listed as an effect is unchanged.`,
    r: ['STRIPS', 'Frame rule', 'Closed-world assumption'] });
  X('l6', 8, { g: 'plan', w: 3, b: ['6.2'],
    f: R`Search in the state-space graph. Nodes are states. There is an arc from \(s\) to \(s'\) for each action whose precondition holds in \(s\) and that produces \(s'\). The start node is the initial state and the goal test is the planning goal. Any search method applies; the branching factor is the number of applicable actions.`,
    x: R`From the state \(\langle \mathit{cs}, \neg\mathit{rhc}, \mathit{swc}, \neg\mathit{mw}, \neg\mathit{rhm}\rangle\) three actions apply: pick up coffee, move clockwise, move counter-clockwise.`,
    r: ['State space', 'Regression planning', 'A* search', 'Heuristic function'] });
  X('l6', 9, { g: 'plan', w: 3, b: ['6.3'],
    f: R`Search backward. Nodes are subgoals (sets of feature values), the start node is the goal, and a node is a solution when it holds in the initial state. An arc labeled \(a\) leads from subgoal \(g\) to the weakest precondition of \(g\) under \(a\). The action must achieve part of \(g\) and must not undo any of it.`,
    x: R`Goal \([\neg\mathit{swc}]\). Only "deliver coffee" achieves it, giving the subgoal \([\mathit{off}, \mathit{rhc}]\). Regressing that through "move clockwise" gives \([\mathit{cs}, \mathit{rhc}]\), and through "pick up coffee" gives \([\mathit{cs}, \neg\mathit{rhc}]\), which holds at the start.`,
    r: ['Forward planning', 'Subgoal', 'Weakest precondition', 'Top-down proof', 'Bidirectional search'] });
  X('l6', 10, { g: 'plan', w: 2, b: ['6.3'],
    x: R`\([\mathit{off}, \mathit{rhc}]\): be at the office holding coffee, whatever the other features are. One subgoal stands for many states.`,
    r: ['Regression planning', 'Weakest precondition'] });
  X('l6', 11, { g: 'plan', w: 2, b: ['6.3'], s: R`wp(a, g)`,
    f: R`For an action \(a\) and a subgoal \(g\) that does not contradict the effect of \(a\), the weakest precondition is the precondition of \(a\) together with the parts of \(g\) that \(a\) does not itself make true, provided that set is consistent.`,
    e: [['Regression through a STRIPS action', R`wp(a, g) = \mathrm{pre}(a) \,\cup\, \big(g \setminus \mathrm{eff}(a)\big)`, 'Before doing the action, its own precondition must hold, and so must every part of the subgoal that the action does not achieve by itself.', R`\(a\): the action; \(g\): the subgoal wanted afterward; \(\mathrm{pre}(a)\): its precondition list; \(\mathrm{eff}(a)\): its effect list`]],
    x: R`\(wp(\text{deliver coffee}, [\neg\mathit{swc}]) = [\mathit{off}, \mathit{rhc}]\).`,
    r: ['Regression planning', 'Subgoal', 'Precondition'] });
  X('l6', 12, { g: 'plan', w: 2, b: ['6.4'], s: R`k`,
    f: R`Fix a number of steps \(k\). Create a variable for each state feature at each time \(0, \dots, k\) and an action variable at each time \(0, \dots, k-1\). Constraints: the initial state at time 0; the goal at time \(k\); preconditions (state and action at time \(t\)); effects (action at \(t\), state at \(t+1\)); frame constraints for unchanged features; and constraints within a state. If there is no solution, increase \(k\).`,
    x: R`Horizon 2 for the delivery robot: \(\mathit{RLoc}_0, \mathit{RLoc}_1, \mathit{RLoc}_2\), the same for the other four features, and \(\mathit{Action}_0, \mathit{Action}_1\).`,
    r: ['Constraint satisfaction problem', 'Planning horizon', 'Arc consistent'] });

  /* ---------- 7a Supervised Learning I ---------- */
  X('l7a', 0, { g: 'learn', w: 3, b: ['7.2'],
    f: R`Given input features \(X_1, \dots, X_n\), a target feature \(Y\), and training examples for which both are known, produce a predictor \(\hat Y\) for new examples where only the inputs are given. Success is measured on examples that were not used in training.`,
    x: R`Discussion board: the inputs are author, thread, length and where the article is read. The target is whether the user reads or skips it.`,
    r: ['Classification', 'Regression', 'Bias (learning)', 'Overfitting', 'Unsupervised learning', 'Reinforcement learning'] });
  X('l7a', 1, { g: 'learn', w: 2, b: ['7.2'],
    x: R`Predict reads or skips. Predict which digit an image shows.`,
    r: ['Regression', 'Decision tree', 'Logistic regression', 'Naive Bayes classifier'] });
  X('l7a', 2, { g: 'learn', w: 2, b: ['7.2'],
    x: R`Predict tomorrow's temperature. Predict the price of a house.`,
    r: ['Classification', 'Linear regression', 'Sum-of-squares error'] });
  X('l7a', 3, { g: 'learn', w: 3, b: ['7.1'],
    f: R`The lecture's argument: two learners that agree on every training example can disagree on every unseen one, so data alone cannot choose between them. Some preference is needed. A <b>representation bias</b> restricts which hypotheses can be expressed. A <b>preference bias</b> orders the ones that can.`,
    x: R`Preferring smaller decision trees. Assuming the target is a linear function of the inputs.`,
    r: ['Overfitting', 'Variance (learning)', 'Occam’s razor', 'Regularization'] });
  X('l7a', 4, { g: 'learn', w: 3, b: ['7.4'],
    x: R`A tree that keeps splitting until every training example has its own leaf has zero training error and poor test error. The lecture's toy case: "burnt toast predicts a late train".`,
    r: ['Regularization', 'Cross-validation', 'Variance (learning)', 'Bias (learning)', 'Early stopping'] });
  X('l7a', 5, { g: 'learn', w: 2, b: ['7.2'], s: R`\sum_{e}\big(Y(e)-\hat Y(e)\big)^2`,
    d: R`The sum over examples of the squared difference between truth and prediction, \(\sum_e (Y(e) - \hat Y(e))^2\).`,
    e: [['Sum of squares', R`\mathrm{Error}(E, \hat Y) = \sum_{e\in E}\big(Y(e)-\hat Y(e)\big)^2`, 'Add up, over all examples, the square of how far the prediction is from the truth. Large misses count much more than small ones.', R`\(E\): the set of examples; \(Y(e)\): true target of example \(e\); \(\hat Y(e)\): predicted target`],
      ['Absolute error', R`\sum_{e\in E}\big|Y(e)-\hat Y(e)\big|`, 'The same idea without squaring: every unit of error counts equally.', ''],
      ['Worst-case error', R`\max_{e\in E}\big|Y(e)-\hat Y(e)\big|`, 'Only the single largest miss counts.', '']],
    x: R`Truths 1, 0, 1 and predictions 0.8, 0.3, 0.5: \(0.04 + 0.09 + 0.25 = 0.38\).`,
    r: ['Log loss', 'Linear regression', 'Regression'] });
  X('l7a', 6, { g: 'learn', w: 2, b: ['7.2'], al: ['negative log-likelihood', 'cross-entropy'],
    e: [['Log loss', R`-\sum_{e\in E}\Big[Y(e)\log\hat Y(e) + \big(1-Y(e)\big)\log\big(1-\hat Y(e)\big)\Big]`, 'For each example take minus the log of the probability the model gave to what actually happened, and add them up. Confident wrong answers are punished heavily.', R`\(Y(e)\in\{0,1\}\): the true class; \(\hat Y(e)\): predicted probability of class 1`],
      ['Likelihood', R`\prod_{e\in E}\hat Y(e)^{\,Y(e)}\big(1-\hat Y(e)\big)^{1-Y(e)}`, 'The probability the model assigns to the whole data set. Maximizing it is the same as minimizing the log loss.', '']],
    x: R`Predicting 0.9 for something that then happens costs \(-\log_2 0.9 = 0.15\) bits. Predicting 0.1 for it costs 3.32 bits.`,
    r: ['Likelihood', 'Entropy', 'Logistic regression', 'Sum-of-squares error'] });
  X('l7a', 7, { g: 'learn', w: 2, b: ['7.2'], s: R`\frac{TP}{TP+FP}`,
    d: R`Of the cases predicted positive, the fraction that are positive: \(\frac{TP}{TP + FP}\).`,
    e: [['Precision', R`\mathrm{precision} = \frac{TP}{TP+FP}`, 'Of everything the classifier flagged, how much was right.', R`\(TP\): true positives, flagged and really positive; \(FP\): false positives, flagged but really negative`]],
    x: R`A spam filter flags 50 messages and 45 of them are spam: precision 0.9.`,
    r: ['Recall', 'ROC curve'] });
  X('l7a', 8, { g: 'learn', w: 2, b: ['7.2'], al: ['sensitivity', 'true-positive rate'], s: R`\frac{TP}{TP+FN}`,
    d: R`Of the positive cases, the fraction predicted positive: \(\frac{TP}{TP + FN}\). Also called sensitivity.`,
    e: [['Recall', R`\mathrm{recall} = \frac{TP}{TP+FN}`, 'Of everything that really was positive, how much the classifier found.', R`\(FN\): false negatives, positive cases that were missed`],
      ['Specificity', R`\mathrm{specificity} = \frac{TN}{TN+FP}`, 'Of the real negatives, how many were correctly left alone.', R`\(TN\): true negatives`],
      ['F1 score', R`F_1 = \frac{2\cdot\mathrm{precision}\cdot\mathrm{recall}}{\mathrm{precision}+\mathrm{recall}}`, 'The harmonic mean of precision and recall: high only when both are high.', '']],
    x: R`There were 60 spam messages and 45 were flagged: recall 0.75.`,
    r: ['Precision', 'ROC curve'] });
  X('l7a', 9, { g: 'learn', w: 2, b: ['7.2'], al: ['receiver operating characteristic'],
    f: R`For a classifier that outputs a score, each threshold gives one point: the false-positive rate \(\frac{FP}{FP+TN}\) against the true-positive rate \(\frac{TP}{TP+FN}\). The curve runs from \((0,0)\), flag nothing, to \((1,1)\), flag everything. The diagonal is random guessing and the top-left corner is perfect.`,
    x: R`Lowering a spam threshold catches more spam (the point moves up) and flags more real mail (it moves right).`,
    r: ['Precision', 'Recall', 'Classification'] });
  X('l7a', 10, { g: 'trees', w: 3, b: ['7.3.1'],
    f: R`Internal nodes carry a condition on an input feature, the arcs out of a node its possible outcomes, and the leaves a prediction. To classify an example, follow the arcs that match it from the root to a leaf. Trees are learned top-down: choose a condition, split the examples, and recurse until a stopping criterion is met.`,
    x: R`Discussion board: test length first. Long: skips. Short: test thread. New: reads. Follow-up: test author. Known: reads. Unknown: skips.`,
    r: ['Entropy', 'Information gain', 'Overfitting', 'Random forest', 'Classification'] });
  X('l7a', 11, { g: 'trees', w: 3, b: ['7.3.1', '8.1'], s: R`H(X)`,
    d: R`\(H = -\sum_x P(x)\log_2 P(x)\): the expected number of bits needed to identify an outcome.`,
    e: [['Entropy', R`H(X) = -\sum_{x} P(x)\,\log_2 P(x)`, 'The average number of bits an optimal code spends per outcome: an outcome of probability \(P(x)\) gets a codeword of \(-\log_2 P(x)\) bits. It is zero when one outcome is certain and largest when all are equally likely.', R`\(X\): a random variable; \(P(x)\): probability of outcome \(x\); \(\log_2\): logarithm to base 2, so the unit is bits`]],
    x: R`A fair coin: 1 bit. Probabilities \(\tfrac12, \tfrac14, \tfrac18, \tfrac18\): \(\tfrac12\cdot 1 + \tfrac14\cdot 2 + 2\cdot\tfrac18\cdot 3 = 1.75\) bits. The 18 discussion-board examples, 9 reads and 9 skips: 1 bit.`,
    r: ['Information gain', 'Log loss', 'Decision tree'] });
  X('l7a', 12, { g: 'trees', w: 3, b: ['7.3.1'], s: R`\mathrm{Gain}(X)`,
    e: [['Information gain', R`\mathrm{Gain}(X) = H(Y) - \sum_{v} P(X{=}v)\,H(Y \mid X{=}v)`, 'How many bits of uncertainty about the target disappear, on average, once you learn the value of feature \(X\). The learner splits on the feature with the largest gain.', R`\(Y\): the target; \(X\): a candidate feature; \(P(X{=}v)\): fraction of examples with value \(v\); \(H(Y \mid X{=}v)\): entropy of the target among those examples`]],
    x: R`Discussion board, feature length: 7 long examples, all skips, entropy 0; 11 short ones, 9 reads and 2 skips, entropy 0.684. Gain \(= 1 - \tfrac{11}{18}\times 0.684 = 0.582\) bits, the largest of the four features.`,
    r: ['Entropy', 'Decision tree'] });
  X('l7a', 13, { g: 'learn', w: 2, b: ['7.4'],
    e: [['Bias-variance decomposition', R`\mathbb{E}\big[(y-\hat f(x))^2\big] = \underbrace{\big(\mathbb{E}[\hat f(x)]-f(x)\big)^2}_{\text{bias}^2} + \underbrace{\mathbb{E}\big[(\hat f(x)-\mathbb{E}[\hat f(x)])^2\big]}_{\text{variance}} + \underbrace{\sigma^2}_{\text{noise}}`, 'The expected squared error at a point splits into three parts: how far the average learned model is from the truth, how much the learned model jumps around from one training set to another, and the randomness no model can remove.', R`\(f\): the true function; \(\hat f\): the model learned from a random training set; \(y = f(x) + \varepsilon\): an observed target; \(\sigma^2\): variance of the noise \(\varepsilon\); \(\mathbb{E}\): average over training sets and noise`]],
    x: R`A degree-9 polynomial through 10 noisy points changes wildly if one point moves: high variance. A straight line barely changes: low variance, and high bias if the truth is curved.`,
    r: ['Bias (learning)', 'Noise', 'Overfitting', 'Regularization'] });
  X('l7a', 14, { g: 'learn', w: 1, b: ['7.2'],
    x: R`Two articles with identical features, one read and one skipped. No classifier can get both right.`,
    r: ['Variance (learning)', 'Overfitting'] });
  X('l7a', 15, { g: 'learn', w: 2, b: ['7.4'],
    e: [['Regularized objective', R`\min_h\ \ \mathrm{Error}(E, h) + \lambda\cdot\mathrm{complexity}(h)`, 'Choose the hypothesis that balances fitting the data against being simple. The constant sets the exchange rate between the two.', R`\(h\): a hypothesis; \(E\): the training examples; \(\lambda \ge 0\): strength of the penalty; complexity: for example the sum of the squared weights`]],
    x: R`Ridge regression adds \(\lambda\sum_i w_i^2\) to the squared error. A decision-tree learner can charge a fixed cost per leaf.`,
    r: ['Overfitting', 'Pseudocount', 'Cross-validation', 'Dropout', 'Minimum description length'] });
  X('l7a', 16, { g: 'learn', w: 2, b: ['7.4'],
    f: R`\(k\)-fold cross-validation: split the training data into \(k\) parts. For each part, train on the other \(k-1\) and measure the error on it. Average the \(k\) errors. Use this estimate to choose settings such as tree depth or \(\lambda\), then retrain on all the training data. The test set is touched once, at the very end.`,
    x: R`With 100 examples and \(k = 5\): five runs, each training on 80 examples and validating on the other 20.`,
    r: ['Overfitting', 'Regularization', 'Early stopping'] });
  X('l7a', 17, { g: 'learn', w: 1, b: ['7.1'],
    x: R`A chess program loses on move 60. Which earlier moves were to blame? Temporal-difference learning answers by passing value back one step at a time.`,
    r: ['Reinforcement learning', 'Temporal-difference error', 'Backpropagation'] });

  /* ---------- 8a Reasoning under Uncertainty I ---------- */
  X('l8a', 0, { g: 'prob', w: 3, b: ['8.1'], s: R`P(h)`,
    x: R`Before any test, the probability that a patient has a disease is its prevalence, say 0.01.`,
    r: ['Posterior probability', 'Bayes’ rule', 'Likelihood'] });
  X('l8a', 1, { g: 'prob', w: 3, b: ['8.1'], s: R`P(h \mid e)`,
    e: [['Conditional probability', R`P(h \mid e) = \frac{P(h \wedge e)}{P(e)}`, 'Keep only the possible worlds in which the evidence is true, and ask what share of their probability also has the hypothesis true.', R`\(h\): the hypothesis; \(e\): the evidence, with \(P(e) > 0\)`]],
    x: R`After a positive result from a test with 90% sensitivity and a 5% false-positive rate, the probability of the disease rises from 0.01 to about 0.15.`,
    r: ['Prior probability', 'Bayes’ rule', 'Likelihood'] });
  X('l8a', 2, { g: 'prob', w: 2, b: ['8.1'], s: R`P(e \mid h)`,
    d: R`\(P(e \mid h)\), viewed as a function of the hypothesis \(h\) with the evidence \(e\) held fixed.`,
    x: R`\(P(\text{positive} \mid \text{disease}) = 0.9\) and \(P(\text{positive} \mid \text{no disease}) = 0.05\). These do not sum to one: a likelihood is not a distribution over hypotheses.`,
    r: ['Bayes’ rule', 'Maximum likelihood (ML)', 'Log-likelihood', 'Posterior probability'] });
  X('l8a', 3, { g: 'prob', w: 3, b: ['8.1'], s: R`P(a, b) = P(a \mid b)\,P(b)`,
    d: R`\(P(a, b) = P(a \mid b)\,P(b)\).`,
    e: [['Product rule', R`P(a \wedge b) = P(a \mid b)\,P(b)`, 'The probability that both hold is the probability of one, times the probability of the other given the first.', ''],
      ['Chain rule', R`P(x_1,\dots,x_n) = \prod_{i=1}^{n} P(x_i \mid x_1,\dots,x_{i-1})`, 'Apply the product rule repeatedly: any joint distribution is a product of conditionals, one variable at a time, in whatever order you like.', R`\(x_1,\dots,x_n\): values of the variables, taken in some fixed order`]],
    x: R`\(P(\text{rain}) = 0.3\) and \(P(\text{umbrella} \mid \text{rain}) = 0.9\) give \(P(\text{rain and umbrella}) = 0.27\).`,
    r: ['Sum rule', 'Bayes’ rule', 'Bayesian network'] });
  X('l8a', 4, { g: 'prob', w: 3, b: ['8.1'], al: ['marginalization'], s: R`P(Y) = \sum_x P(x, Y)`,
    d: R`A marginal is the joint summed over the other variable: \(P(Y) = \sum_x P(X{=}x, Y)\).`,
    e: [['Marginalization', R`P(Y) = \sum_{x} P(X{=}x,\,Y) = \sum_x P(Y \mid X{=}x)\,P(X{=}x)`, 'To get the probability of \(Y\) alone, add up over every value the other variable could take. The second form is a weighted average of conditional probabilities.', R`\(x\) ranges over the domain of \(X\)`]],
    x: R`\(P(\text{positive}) = 0.9 \times 0.01 + 0.05 \times 0.99 = 0.0585\).`,
    r: ['Product rule', 'Bayes’ rule', 'Variable elimination'] });
  X('l8a', 5, { g: 'prob', w: 3, b: ['8.1'], s: R`P(h \mid e) = \frac{P(e \mid h)\,P(h)}{P(e)}`,
    d: R`\(P(h \mid e) = \dfrac{P(e \mid h)\,P(h)}{P(e)}\).`,
    e: [['Bayes’ rule', R`P(h \mid e) = \frac{P(e \mid h)\,P(h)}{P(e)}`, 'Posterior equals likelihood times prior, divided by the probability of the evidence. It turns a model of how causes produce effects into reasoning from effects back to causes.', R`\(P(h)\): prior; \(P(e \mid h)\): likelihood; \(P(e) = \sum_{h'} P(e \mid h')P(h')\): the normalizing constant; \(P(h \mid e)\): posterior`],
      ['Proportional form', R`P(h \mid e) \propto P(e \mid h)\,P(h)`, 'Multiply prior by likelihood for each hypothesis, then rescale so the results sum to one.', '']],
    x: R`\(\dfrac{0.9 \times 0.01}{0.9 \times 0.01 + 0.05 \times 0.99} = \dfrac{0.009}{0.0585} \approx 0.15\). The low prior dominates.`,
    r: ['Prior probability', 'Posterior probability', 'Likelihood', 'Product rule', 'Bayesian learning'] });
  X('l8a', 6, { g: 'prob', w: 3, b: ['8.2'], s: R`X \perp Y \mid Z`,
    d: R`\(X\) and \(Y\) are conditionally independent given \(Z\) if \(P(X \mid Y, Z) = P(X \mid Z)\).`,
    e: [['Definition', R`P(X \mid Y, Z) = P(X \mid Z)`, 'Once you know \(Z\), learning \(Y\) tells you nothing more about \(X\).', ''],
      ['Equivalent form', R`P(X, Y \mid Z) = P(X \mid Z)\,P(Y \mid Z)`, 'Given \(Z\), the joint distribution of the two factorizes.', '']],
    x: R`Two students' exam grades are dependent, since a hard exam lowers both, and independent once you know how hard the exam was.`,
    r: ['d-separation', 'Bayesian network', 'Naive Bayes classifier', 'Markov assumption'] });
  X('l8a', 7, { g: 'bn', w: 3, b: ['8.3'], al: ['belief network', 'Bayes net'],
    f: R`A directed acyclic graph with one node per random variable, and for each node the conditional distribution of that variable given its parents. Meaning: each variable is conditionally independent of its non-descendants given its parents.`,
    e: [['Factorization', R`P(X_1,\dots,X_n) = \prod_{i=1}^{n} P\big(X_i \mid \mathrm{parents}(X_i)\big)`, 'The joint distribution is a product of one small table per variable. This is the chain rule with each conditioning set cut down to the parents, which is exactly the independence assumption the graph encodes.', R`\(X_i\): the variables, ordered so that parents come first; \(\mathrm{parents}(X_i)\): the nodes with an arc into \(X_i\)`]],
    x: R`The coffee chain \(A \to C \to G \to L \to S\) needs \(1 + 2 + 2 + 2 + 2 = 9\) numbers instead of \(2^5 - 1 = 31\).`,
    r: ['Conditional probability table', 'Conditional independence', 'd-separation', 'Variable elimination', 'Decision network', 'Hidden Markov model'] });
  X('l8a', 8, { g: 'bn', w: 2, b: ['8.3'], s: R`P\big(X \mid \mathrm{parents}(X)\big)`,
    x: R`In the cancer network, \(P(B \mid M, C)\) has four rows: 0.61, 0.52, 0.78 and 0.044. A binary node with \(k\) binary parents needs \(2^k\) numbers.`,
    r: ['Bayesian network', 'Factor'] });
  X('l8a', 9, { g: 'bn', w: 2, b: ['8.3'],
    x: R`A friend jumps off a bridge. The possible causes are a fire or having gone crazy. Seeing the jump raises both. Learning that there was a fire then pushes the probability of "crazy" back down.`,
    r: ['d-separation', 'Bayesian network', 'Conditional independence'] });
  X('l8a', 10, { g: 'bn', w: 3, b: ['8.3'],
    f: R`A path is <b>blocked</b> by evidence \(Z\) if it contains a chain \(A \to B \to C\) or a fork \(A \leftarrow B \to C\) with \(B \in Z\), or a collider \(A \to B \leftarrow C\) where neither \(B\) nor any descendant of \(B\) is in \(Z\). \(X\) and \(Y\) are d-separated by \(Z\) if every path between them is blocked. Then \(X\) and \(Y\) are conditionally independent given \(Z\) in every distribution the network can represent.`,
    x: R`Chain: observing the middle node blocks the path. Common cause: observing the cause blocks it. Common effect: the path is blocked until the effect, or one of its descendants, is observed.`,
    r: ['Conditional independence', 'Explaining away', 'Markov blanket', 'Bayesian network'] });
  X('l8a', 11, { g: 'bn', w: 2, b: ['8.3'], s: R`\mathrm{MB}(X)`,
    f: R`The Markov blanket of \(X\) is its parents, its children and its children's other parents. Given these, \(X\) is conditionally independent of every other variable in the network.`,
    x: R`In the cancer network the blanket of \(C\) (cancer) is \(\{A, B, M\}\): its children \(A\) and \(B\), and \(M\), the other parent of \(B\).`,
    r: ['d-separation', 'Bayesian network'] });
  X('l8a', 12, { g: 'bn', w: 2, b: ['8.4'], s: R`f(X_1,\dots,X_k)`,
    f: R`Three operations: <b>restrict</b> a factor to an observed value of one of its variables, <b>multiply</b> two factors, and <b>sum out</b> a variable.`,
    e: [['Product', R`(f_1 \times f_2)(X, Y, Z) = f_1(X, Y)\; f_2(Y, Z)`, 'Multiply the matching rows. The result has a row for every joint assignment of all the variables involved.', ''],
      ['Summing out', R`\Big(\sum_{X} f\Big)(Y) = \sum_{x} f(X{=}x,\, Y)`, 'Add together the rows that differ only in the value of \(X\). The result no longer mentions \(X\).', '']],
    x: R`The table \(P(C \mid A)\) is a factor on \(\{A, C\}\) with 4 numbers. Multiplying it by the factor \(P(A)\) and summing out \(A\) leaves a factor on \(C\) alone: \(P(C)\).`,
    r: ['Variable elimination', 'Conditional probability table', 'Elimination ordering'] });
  X('l8a', 13, { g: 'bn', w: 3, b: ['8.4'],
    f: R`(1) Make one factor per conditional probability table. (2) Restrict the factors to the evidence. (3) For each hidden variable \(Z\), in the chosen order: multiply the factors that mention \(Z\), sum \(Z\) out, and put the result back. (4) Multiply what remains and normalize.`,
    e: [['The query', R`P(Q \mid e) \propto \sum_{Z_1}\cdots\sum_{Z_k}\ \prod_{i} f_i`, 'The answer is the product of all the tables, restricted to the evidence, summed over every hidden variable, then normalized. Variable elimination computes this by pushing each sum inward as far as it will go.', R`\(Q\): the query variable; \(e\): the evidence; \(Z_1,\dots,Z_k\): the other, hidden variables; \(f_i\): the factors, one per conditional probability table`],
      ['Pushing a sum inward', R`\sum_{z} f_1(z, \cdot)\,f_2(\cdot) = f_2(\cdot)\sum_{z} f_1(z, \cdot)`, 'A factor that does not mention \(z\) can be taken outside the sum over \(z\). This is the distributive law, and it is the whole trick.', '']],
    x: R`Coffee chain, query \(P(S)\): eliminate \(A\) to get a factor on \(C\), then \(C\), then \(G\), then \(L\). Each step multiplies two small tables. The full joint with 32 rows is never built.`,
    r: ['Factor', 'Elimination ordering', 'Sum rule', 'l4_t10', 'Polytree', 'Filtering'] });
  X('l8a', 14, { g: 'bn', w: 2, b: ['8.4'],
    f: R`The cost of variable elimination is exponential in the number of variables in the largest factor created. The smallest achievable over all orderings is the treewidth of the graph. Finding the best ordering is NP-hard, so heuristics are used: eliminate the variable with the fewest neighbors, or the one that creates the fewest new connections.`,
    x: R`A star with center \(Z\) and leaves \(X_1, \dots, X_n\): eliminating \(Z\) first creates a factor on all \(n\) leaves, with \(2^n\) rows. Eliminating the leaves first never creates a factor on more than two variables.`,
    r: ['Variable elimination', 'Factor', 'Polytree'] });
  X('l8a', 15, { g: 'bn', w: 1, b: ['8.4'],
    x: R`A chain is a polytree, and so is the lecture's cancer network. A network with \(A \to B\), \(A \to C\), \(B \to D\), \(C \to D\) is not, because \(A - B - D - C - A\) is an undirected cycle.`,
    r: ['Variable elimination', 'Elimination ordering', 'Bayesian network'] });

  /* ---------- 8b Reasoning under Uncertainty II ---------- */
  X('l8b', 0, { g: 'time', w: 2, b: ['8.5'],
    e: [['Joint distribution', R`P(S_0,\dots,S_T) = P(S_0)\prod_{t=0}^{T-1} P(S_{t+1} \mid S_t)`, 'The probability of a whole trajectory is the probability of where it starts, times the probability of each step given the one before.', R`\(S_t\): the state at time \(t\); \(P(S_0)\): initial distribution; \(P(S_{t+1} \mid S_t)\): transition model`]],
    x: R`Weather: tomorrow is sunny with probability 0.8 if today is sunny, and 0.4 if today is rainy.`,
    r: ['Markov assumption', 'Stationary model', 'Hidden Markov model', 'Markov decision process'] });
  X('l8b', 1, { g: 'time', w: 3, b: ['8.5'], s: R`P(S_{t+1} \mid S_0,\dots,S_t) = P(S_{t+1} \mid S_t)`,
    d: R`\(P(S_{t+1} \mid S_0, \dots, S_t) = P(S_{t+1} \mid S_t)\).`,
    f: R`The future is conditionally independent of the past given the present. The state must therefore contain everything about the history that matters for what happens next.`,
    x: R`A ball's position alone is not Markov, because you also need its velocity. Position and velocity together are.`,
    r: ['Markov chain', 'Conditional independence', 'Markov decision process'] });
  X('l8b', 2, { g: 'time', w: 1, b: ['8.5'],
    x: R`The same transition table is used at every step, so a model with 16 states needs one \(16 \times 16\) table however long the sequence is.`,
    r: ['Markov chain', 'Stationary policy'] });
  X('l8b', 3, { g: 'time', w: 3, b: ['8.5'], al: ['HMM'],
    e: [['Joint distribution', R`P(S_{0:T}, O_{0:T}) = P(S_0)\prod_{t=0}^{T-1}P(S_{t+1}\mid S_t)\ \prod_{t=0}^{T}P(O_t \mid S_t)`, 'A Markov chain over hidden states with one observation hanging off each state. The model is three tables: where it starts, how it moves, and what it shows.', R`\(S_t\): hidden state at time \(t\); \(O_t\): observation at time \(t\); \(S_{0:T}\): the whole sequence \(S_0,\dots,S_T\)`]],
    x: R`Robot localization: the state is which of 16 positions the robot is in. The observation is "door" or "no door" from a noisy sensor.`,
    r: ['Markov chain', 'Observation model', 'Filtering', 'Smoothing', 'Dynamic Bayesian network', 'POMDP'] });
  X('l8b', 4, { g: 'time', w: 2, b: ['8.5'], al: ['sensor model'], s: R`P(O_t \mid S_t)`,
    d: R`\(P(O_t \mid S_t)\): how the hidden state produces what is sensed. Also called the sensor model.`,
    x: R`\(P(\text{see door} \mid \text{at a door}) = 0.8\) and \(P(\text{see door} \mid \text{not at a door}) = 0.1\).`,
    r: ['Hidden Markov model', 'Likelihood', 'Sensor fusion'] });
  X('l8b', 5, { g: 'time', w: 3, b: ['8.5'], al: ['belief monitoring', 'state estimation'], s: R`P(S_t \mid o_{0:t})`,
    d: R`Computing \(P(S_t \mid o_0, \dots, o_t)\): belief about the current state from all observations so far.`,
    e: [['Forward recursion', R`P(S_{t+1} \mid o_{0:t+1}) \propto P(o_{t+1} \mid S_{t+1}) \sum_{s_t} P(S_{t+1} \mid s_t)\,P(s_t \mid o_{0:t})`, 'New belief = how well each state explains the new observation, times where the old belief says you could have moved to, rescaled to sum to one. Predict, then correct.', R`\(P(s_t \mid o_{0:t})\): the previous belief; \(P(S_{t+1} \mid s_t)\): transition model; \(P(o_{t+1} \mid S_{t+1})\): observation model; \(\propto\): equal up to a normalizing constant`]],
    x: R`Robot: a uniform prior over 16 positions, then it sees a door. The four door positions get 0.8, the other twelve 0.1. After normalizing, each door position has \(0.8 / 4.4 = 0.18\).`,
    r: ['Hidden Markov model', 'Smoothing', 'Particle filter', 'Variable elimination', 'Belief state (POMDP)'] });
  X('l8b', 6, { g: 'time', w: 1, b: ['8.5'], s: R`P(S_k \mid o_{0:T}),\ k < T`,
    e: [['Forward-backward', R`P(S_k \mid o_{0:T}) \propto \underbrace{P(S_k \mid o_{0:k})}_{\text{forward}}\ \ \underbrace{P(o_{k+1:T} \mid S_k)}_{\text{backward}}`, 'Belief about a past state combines what was known up to then with how well each state explains everything observed afterward.', R`\(k\): the past time of interest; \(T\): the latest time; \(o_{k+1:T}\): the observations after time \(k\)`]],
    x: R`After the robot later sees two more doors in a row, it can revise where it probably was three steps ago.`,
    r: ['Filtering', 'Hidden Markov model'] });
  X('l8b', 7, { g: 'time', w: 2, b: ['8.5'], al: ['DBN'],
    x: R`State = (location, battery level, door open). The network over two time slices says that the next location depends on the location and the action, the next battery level on the battery level and the action, and so on, in place of one huge transition table.`,
    r: ['Hidden Markov model', 'Bayesian network', 'Factored MDP'] });
  X('l8b', 8, { g: 'time', w: 1, b: ['8.5'],
    e: [['Independent sensors', R`P(S \mid o^1, o^2) \propto P(o^1 \mid S)\,P(o^2 \mid S)\,P(S)`, 'If the sensors are conditionally independent given the state, each one contributes its own likelihood factor.', R`\(o^1, o^2\): the readings of two sensors; \(S\): the state`]],
    x: R`A door sensor and a light sensor: multiply both likelihoods into the belief.`,
    r: ['Observation model', 'Naive Bayes classifier', 'Filtering'] });
  X('l8b', 9, { g: 'mc', w: 2, b: ['8.6'],
    x: R`Network \(A \to E\): draw \(A\) from \(P(A)\), then draw \(E\) from \(P(E \mid A)\) using the sampled value of \(A\). Repeat. The fraction of samples with \(E\) true estimates \(P(E)\).`,
    r: ['Rejection sampling', 'Likelihood weighting', 'Bayesian network'] });
  X('l8b', 10, { g: 'mc', w: 2, b: ['8.6'],
    e: [['Estimate', R`P(h \mid e) \approx \frac{\#\{\text{samples with } h \wedge e\}}{\#\{\text{samples with } e\}}`, 'Throw away every sample that disagrees with the evidence. Among those left, count how often the hypothesis holds.', R`\(\#\{\cdot\}\): number of samples with that property`]],
    x: R`\(A \to E\) with \(P(A) = 0.4\), \(P(E \mid A) = 0.1\), \(P(E \mid \neg A) = 0.3\). Then \(P(E) = 0.04 + 0.18 = 0.22\), so 78% of samples are rejected. Of those kept, a fraction \(0.04 / 0.22 = 0.182\) have \(A\) true.`,
    r: ['Forward sampling', 'Likelihood weighting', 'Hoeffding’s inequality'] });
  X('l8b', 11, { g: 'mc', w: 2, b: ['8.6'],
    e: [['Weighted estimate', R`\mathbb{E}_{P}[f(X)] = \mathbb{E}_{Q}\!\left[f(X)\,\frac{P(X)}{Q(X)}\right] \approx \frac1n\sum_{i=1}^n f(x_i)\,\frac{P(x_i)}{Q(x_i)}`, 'An average under the distribution you care about can be computed from samples of a different, easier distribution, provided each sample is weighted by how much more or less likely it is under the target.', R`\(P\): target distribution; \(Q\): proposal distribution that the samples \(x_i\) are drawn from, with \(Q(x) > 0\) wherever \(P(x) > 0\); \(P(x_i)/Q(x_i)\): the importance weight`]],
    x: R`To estimate the probability of a rare event, sample from a distribution that makes the event common, and divide each sample's contribution by how much more common you made it.`,
    r: ['Proposal distribution', 'Likelihood weighting', 'Particle filter'] });
  X('l8b', 12, { g: 'mc', w: 3, b: ['8.6'],
    e: [['Weight of a sample', R`w = \prod_{E_j \in\, \text{evidence}} P\big(E_j = e_j \mid \mathrm{parents}(E_j)\big)`, 'Sample the non-evidence variables as usual, fix the evidence variables to their observed values, and weight the sample by the probability that the evidence would have come out that way.', R`\(E_j\): an evidence variable; \(e_j\): its observed value`],
      ['Estimate', R`P(h \mid e) \approx \frac{\sum_{i:\ h \text{ true in sample } i} w_i}{\sum_i w_i}`, 'A weighted vote in place of a count.', '']],
    x: R`\(A \to E\) with evidence \(E\) true: sample \(A\). If \(A\) is true the weight is 0.1, otherwise 0.3. In expectation the estimate of \(P(A \mid E)\) is \(\frac{0.4 \times 0.1}{0.4 \times 0.1 + 0.6 \times 0.3} = 0.182\), and no sample is wasted.`,
    r: ['Importance sampling', 'Rejection sampling', 'Particle filter'] });
  X('l8b', 13, { g: 'mc', w: 1, b: ['8.6'], s: R`Q(x)`,
    x: R`For rare evidence, propose from a distribution under which the evidence is likely, then correct with weights.`,
    r: ['Importance sampling'] });
  X('l8b', 14, { g: 'mc', w: 2, b: ['8.6'], s: R`P(|s - p| > \epsilon) \le 2e^{-2n\epsilon^2}`,
    d: R`\(P(|s - p| > \epsilon) \le 2e^{-2n\epsilon^2}\) for the average \(s\) of \(n\) independent samples.`,
    e: [['The bound', R`P\big(|s - p| > \epsilon\big) \le 2\,e^{-2n\epsilon^2}`, 'The chance that a sample average misses the true probability by more than the tolerance shrinks exponentially in the number of samples.', R`\(p\): the true probability; \(s\): the fraction of \(n\) independent samples that came out true; \(\epsilon\): the error tolerance`],
      ['Samples needed', R`n \ge \frac{\ln(2/\delta)}{2\epsilon^2}`, 'Solve the bound for \(n\): the number of samples that guarantees an error below \(\epsilon\) with probability at least \(1-\delta\).', R`\(\delta\): the allowed probability of failure`]],
    x: R`\(\epsilon = 0.1\) and \(\delta = 0.05\): \(n \ge \ln 40 / 0.02 = 184.4\), so 185 samples. Tightening to \(\epsilon = 0.01\) needs 18,445.`,
    r: ['Rejection sampling', 'Forward sampling'] });
  X('l8b', 15, { g: 'mc', w: 3, b: ['8.6'],
    f: R`Represent the belief by \(n\) samples, the particles. At each step: (1) move every particle by sampling from the transition model; (2) weight it by the likelihood of the new observation; (3) resample \(n\) particles in proportion to their weights.`,
    x: R`A thousand guesses of the robot's position. When a door is seen, the guesses in front of a door get weight 0.8 and the rest 0.1. Resampling concentrates the guesses at doors.`,
    r: ['Filtering', 'Resampling', 'Likelihood weighting', 'Importance sampling'] });
  X('l8b', 16, { g: 'mc', w: 1, b: ['8.6'],
    x: R`Three particles with weights 0.7, 0.2 and 0.1: draw three with replacement. The first is likely to appear twice and the third to vanish.`,
    r: ['Particle filter'] });
})();
