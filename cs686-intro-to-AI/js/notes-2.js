/* Study notes, lectures 6 to 9a. */
(function () {
  var N = window.C.notes, R = String.raw;

  N.l6 = {
    assigned: 'Poole and Mackworth 6.1 to 6.4',
    sum: 'Planning is finding a sequence of actions that achieves a goal, given a model of what each action needs and what it changes. The lecture gives three ways to write that model down (explicit states, feature rules, STRIPS) and three ways to search for a plan (forward from the start, backward from the goal, or as a constraint satisfaction problem).',
    goals: ['Write an action in STRIPS form and explain the frame assumption.', 'Run forward planning and regression planning on the delivery-robot domain.', 'Set up a planning problem as a CSP for a given horizon and name its six kinds of constraint.'],
    keys: ['Assumptions for this lecture: one agent, deterministic actions, full observability, no outside events, discrete time, and goals that are conditions on states.',
      'An action is a partial function from states to states. Its precondition says where it can be done and its effect says what changes.',
      'An explicit state-space table needs a row for every state and action. Features make it compact.',
      'STRIPS lists, for each action, a precondition and an effect. Every feature not named in the effect keeps its value.',
      'Forward planning searches the state space from the initial state. Any search method from lecture 3 applies and a good heuristic is essential.',
      'Regression planning searches backward. A node is a subgoal, and an arc is an action that achieves part of it. The neighbor is what must hold before that action.',
      'Planning as a CSP fixes a horizon k, creates state variables for times 0 to k and action variables for times 0 to k−1, and adds constraints. If there is no solution, increase k.'],
    body: R`
<h3>What is being assumed</h3>
<p>Planning in general is deciding what to do given abilities, goals and the state of the world. This lecture takes the simplest setting on every dimension from lecture 2: a single agent, deterministic effects, no <b>exogenous events</b> (nothing changes unless the agent changes it), a fully observable state, time in discrete steps, and a goal that is a condition to achieve. Lectures 10a to 10c take the assumptions away one by one.</p>

<h3>The delivery robot</h3>
<p>The robot moves around four locations in a ring: coffee shop (cs), Sam's office (off), lab, mail room (mr). Going clockwise the order is cs, off, lab, mr. The state has five features:</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Feature</th><th>Meaning</th><th>Values</th></tr></thead><tbody>
<tr><td>RLoc</td><td>robot's location</td><td>cs, off, lab, mr</td></tr><tr><td>RHC</td><td>robot has coffee</td><td>true, false</td></tr><tr><td>SWC</td><td>Sam wants coffee</td><td>true, false</td></tr><tr><td>MW</td><td>mail is waiting</td><td>true, false</td></tr><tr><td>RHM</td><td>robot has mail</td><td>true, false</td></tr></tbody></table></div>
<p>That is \(4 \times 2^4 = 64\) states. The actions are mc and mcc (move clockwise and counterclockwise), puc (pick up coffee), dc (deliver coffee), pum (pick up mail) and dm (deliver mail).</p>

<h3>Three ways to describe actions</h3>
<p><b>Explicit state space.</b> A table of triples: in state \(s\), action \(a\) leads to state \(s'\). It is simple and it does not scale: one more yes-or-no feature doubles the table.</p>
<p><b>Feature-based.</b> For each action, a precondition. For each feature, rules for its value in the next state, written with a prime. A <b>causal rule</b> says when a feature gets a new value. A <b>frame rule</b> says when it keeps the old one. For example, with \(\mathit{Act}\) the action taken:</p>
\[ \mathit{RHC}' = \mathit{true} \leftarrow \mathit{Act} = \mathit{puc} \qquad\qquad \mathit{RHC}' = \mathit{true} \leftarrow \mathit{RHC} = \mathit{true} \wedge \mathit{Act} \ne \mathit{dc} \]
<p>The first is causal, the second is a frame rule.</p>
<p><b>STRIPS.</b> Organize by action instead of by feature. Each action has a precondition and a list of effects.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Action</th><th>Precondition</th><th>Effect</th></tr></thead><tbody>
<tr><td>puc</td><td>RLoc = cs, ¬RHC</td><td>RHC</td></tr><tr><td>dc</td><td>RLoc = off, RHC</td><td>¬RHC, ¬SWC</td></tr><tr><td>pum</td><td>RLoc = mr, MW</td><td>RHM, ¬MW</td></tr><tr><td>dm</td><td>RLoc = off, RHM</td><td>¬RHM</td></tr><tr><td>mc from cs</td><td>RLoc = cs</td><td>RLoc = off</td></tr></tbody></table></div>
<p>and similarly for the other moves. The <b>STRIPS assumption</b> is that any feature not mentioned in an action's effects is unchanged. This sidesteps the <b>frame problem</b>: you do not have to list all the things an action leaves alone. STRIPS was the planner for Shakey, the robot from lecture 1b.</p>

<h3>Forward planning</h3>
<p>Search the state-space graph from the initial state. A node is a state, the neighbors are the states reachable by one applicable action, and a plan is a path to any state that satisfies the goal. Every method from lecture 3 works. The branching factor is the number of applicable actions, which is small here and enormous in real domains, so the heuristic carries the weight. A standard way to get an admissible one is to plan in a relaxed problem, for example ignoring preconditions or ignoring the effects that delete things.</p>
<div class="ex"><h4>Worked example</h4>
<p>Start: robot in the lab, no coffee, Sam wants coffee, no mail. Goal: ¬SWC. A shortest plan has five steps: mc (lab to mr), mc (mr to cs), puc, mc (cs to off), dc. Going counterclockwise through Sam's office is also five steps. The demo below finds these by breadth-first search.</p></div>

<h3>Regression planning</h3>
<p>Search backward from the goal. A node is a <b>subgoal</b>: a set of feature-value assignments that must be made true. The start node is the goal. A node is solved when it is true in the initial state.</p>
<p>An action \(a\) gives an arc out of subgoal \(g\) when \(a\) achieves at least one assignment in \(g\) and does not make any assignment in \(g\) false. The neighbor is the <b>weakest precondition</b>, what must hold before \(a\) so that \(g\) holds after:</p>
\[ g' = (g \setminus \mathit{effects}(a)) \cup \mathit{preconditions}(a), \]
<p>provided \(g'\) is consistent (no feature is given two values).</p>
<div class="ex"><h4>Worked example</h4>
<p>Goal: [¬SWC]. Only dc achieves it. Regressing through dc gives [off, RHC].</p>
<p>From [off, RHC]: puc achieves RHC and would give [off, cs, ¬RHC], which is inconsistent, so that arc is pruned. Moving clockwise from cs achieves off and gives [cs, RHC].</p>
<p>From [cs, RHC]: puc gives [cs, ¬RHC]. If the robot starts at the coffee shop without coffee, this holds in the initial state. Reading the actions in reverse order of discovery gives the plan: puc, mc, dc.</p></div>
<p>Forward search can wander through states that have nothing to do with the goal. Regression only considers actions relevant to the goal, but its nodes are sets of states and it can generate subgoals that are unreachable. Which is better depends on the branching factors in each direction, the same point as in lecture 3.</p>

<h3>Planning as a CSP</h3>
<p>Pick a number of steps \(k\), the <b>horizon</b>. Make a copy of each state feature for each time \(0, \dots, k\) and an action variable for each time \(0, \dots, k-1\). Then the constraints are:</p>
<ul><li><b>State constraints</b> among features at the same time step.</li><li><b>Precondition constraints</b> between the state at \(t\) and the action at \(t\): which actions are possible.</li><li><b>Effect constraints</b> among the state at \(t\), the action at \(t\) and the state at \(t+1\).</li><li><b>Frame constraints</b>: a feature not affected by the action at \(t\) has the same value at \(t+1\).</li><li><b>Initial-state constraints</b> on the variables at time 0.</li><li><b>Goal constraints</b> on the variables at time \(k\).</li></ul>
<p>For the robot with \(k = 2\) the variables are \(\mathit{RLoc}_i, \mathit{RHC}_i, \mathit{SWC}_i, \mathit{MW}_i, \mathit{RHM}_i\) for \(i = 0, 1, 2\) and \(\mathit{Action}_0, \mathit{Action}_1\). Solve it with the methods of lecture 4. If it has no solution, try \(k+1\). Arc consistency does useful work here because it propagates from the start and from the goal at the same time.</p>
<div class="trap"><b>Common slips.</b> In regression, forgetting to check that the action does not undo another part of the subgoal. Treating a subgoal as a single state: it stands for every state that satisfies it. In the CSP view, leaving out frame constraints, which lets features change for no reason.</div>`,
    quiz: [
      { q: 'In STRIPS, what happens to a feature that an action’s effect list does not mention?', o: ['It becomes false', 'It becomes unknown', 'It keeps its value', 'It is deleted from the state'], a: 2, w: 'That is the STRIPS assumption, which avoids writing a frame rule for every unaffected feature.' },
      { q: 'A node in the regression planner’s search graph is', o: ['a single world state', 'a subgoal: a set of assignments to achieve', 'an action', 'a complete plan'], a: 1, w: 'Each subgoal stands for all states in which those assignments hold.' },
      { q: 'Regressing subgoal [off, RHC] through puc (precondition [cs, ¬RHC], effect [RHC]) gives', o: ['[off, cs, ¬RHC], which is inconsistent', '[cs, ¬RHC]', '[off]', '[RHC]'], a: 0, w: 'Remove RHC, add the precondition: the robot would have to be at off and at cs at once. The arc is pruned.' },
      { q: 'In planning as a CSP with horizon k, how many action variables are there?', o: ['k + 1', 'k', 'k − 1', 'one per feature'], a: 1, w: 'Actions happen between consecutive states, at times 0 to k − 1.' },
      { q: 'Which constraint type says "if nothing touches this feature, it stays the same"?', o: ['State', 'Precondition', 'Effect', 'Frame'], a: 3, w: 'Frame constraints carry unaffected values from one time step to the next.' }
    ],
    terms: [['Plan', 'A sequence of actions that takes the agent from the initial state to a state satisfying the goal.'], ['Precondition', 'What must be true for an action to be possible.'], ['Effect', 'What an action makes true.'], ['Exogenous event', 'A change in the world not caused by the agent. Assumed absent in deterministic planning.'], ['Causal rule', 'A rule saying when a feature takes a new value in the next state.'], ['Frame rule', 'A rule saying when a feature keeps its value.'], ['STRIPS', 'An action representation with a precondition and an effect list for each action; unmentioned features persist.'], ['Frame problem', 'The difficulty of stating everything an action does not change.'], ['Forward planning', 'Searching the state-space graph from the initial state toward the goal.'], ['Regression planning', 'Searching backward from the goal through subgoals.'], ['Subgoal', 'A set of feature-value assignments to be achieved.'], ['Weakest precondition', 'The least that must hold before an action so that a given subgoal holds afterward.'], ['Planning horizon (CSP planning)', 'The fixed number of time steps the CSP encodes.']]
  };

  N.l7a = {
    assigned: 'Poole and Mackworth 7.1 to 7.3.1 and 7.4',
    sum: 'Learning means getting better at a task from experience. In supervised learning the experience is examples with known answers, and the job is to predict answers for examples not seen before. That is impossible without a bias. The lecture covers how to measure a predictor, how to grow a decision tree by information gain, and why fitting the training data too well makes predictions worse.',
    goals: ['Explain why a learner needs a bias, using the P and N agents.', 'Compute entropy and information gain and use them to build a decision tree.', 'Describe overfitting in terms of bias, variance and noise, and say how cross-validation detects it.'],
    keys: ['A learning problem has a task, data, and a measure of improvement. Success is measured on examples the learner has not seen.',
      'Two learners can both be perfect on the training data and disagree on everything else. Choosing between them takes a bias: a preference among hypotheses.',
      'Supervised learning predicts target features from input features. Discrete targets make it classification, continuous ones regression.',
      'Error measures: absolute error, sum of squares, worst case, and for probabilistic predictions the likelihood or log loss. Precision and recall separate the two kinds of mistake.',
      'A decision tree tests one feature at each internal node. The learner picks a feature, splits the examples, and recurses.',
      'Entropy H = −Σ p log₂ p measures the bits needed to identify the class. Information gain is the drop in expected entropy after a split.',
      'Test error has three sources: bias (model too simple or search too weak), variance (too little data for the model’s flexibility), and noise.',
      'Hold out validation data to choose model complexity. Never tune on the test set.'],
    body: R`
<h3>What learning is</h3>
<p>An agent learns when it improves its behavior from experience: it can do more, do it more accurately, or do it faster. Every learning problem has a <b>task</b>, <b>data</b> to learn from, and a <b>measure of improvement</b>.</p>
<p>The kinds of learning differ in the feedback. In <b>supervised</b> learning each training example comes with the right answer. In <b>unsupervised</b> learning there are no answers and the learner looks for structure (lecture 9c). In <b>reinforcement</b> learning the feedback is a reward that may arrive long after the actions that earned it, which is the <b>credit assignment</b> problem (lecture 10c).</p>

<h3>Why bias is unavoidable</h3>
<p>Take two agents learning a yes-or-no concept. P says: the only negative cases are the ones I have seen, and everything else is positive. N says: the only positive cases are the ones I have seen, and everything else is negative. Both are perfect on the training data. They disagree on <i>every</i> new case. The data cannot choose between them.</p>
<div class="def">A <b>bias</b> is any preference for one hypothesis over another beyond fit to the data. Without one, no prediction about an unseen example is justified. Which bias works is an empirical question about the domain.</div>
<p>With a representation and a bias fixed, <b>learning is search</b>: look through the space of hypotheses for the one that fits best. A learning algorithm is a search space, an evaluation function and a search method.</p>

<h3>The supervised setup</h3>
<p>There are input features \(X_1, \dots, X_n\) and target features \(Y\). Training examples give both, and test examples give only inputs. Keep the two sets apart. Data is never clean: values are recorded wrongly, the features do not determine the target, some are missing. <b>Overfitting</b> is when the learner models a pattern that is in the training data by chance and is not in the world.</p>
<p><b>Measuring a predictor.</b> Write \(Y(e)\) for the true value on example \(e\) and \(\hat Y(e)\) for the prediction.</p>
<ul><li>Absolute error \(\sum_e |Y(e) - \hat Y(e)|\), sum-of-squares error \(\sum_e (Y(e) - \hat Y(e))^2\), worst-case error \(\max_e |Y(e) - \hat Y(e)|\).</li>
<li>If the prediction is a probability and \(Y \in \{0,1\}\): the likelihood \(\prod_e \hat Y(e)^{Y(e)}(1-\hat Y(e))^{1-Y(e)}\), to maximize, or its negative log, the <b>log loss</b>, to minimize.</li></ul>
<p>The two kinds of error rarely cost the same. Telling a healthy patient they are ill is different from missing an illness. With TP, FP, TN, FN for true and false positives and negatives:</p>
\[ \text{recall} = \frac{TP}{TP+FN}, \quad \text{precision} = \frac{TP}{TP+FP}, \quad \text{specificity} = \frac{TN}{TN+FP}, \quad F_1 = \frac{2\cdot\text{precision}\cdot\text{recall}}{\text{precision}+\text{recall}}. \]
<p>An <b>ROC curve</b> plots the true-positive rate against the false-positive rate as you vary the threshold. Agent P (always yes) sits at the top right, N (always no) at the bottom left, and a perfect predictor at the top left.</p>

<h3>Decision trees</h3>
<p>A decision tree classifies an example by asking about one feature at each internal node and following the branch for its value until it reaches a leaf, which holds a prediction. The bias is toward small trees.</p>
<pre class="algo">DecisionTreeLearner(features X, target Y, examples E):
    if a stopping criterion holds:
        return a leaf with a point estimate of Y over E
    choose a feature Xi from X
    for each value v of Xi:
        Ev := examples in E with Xi = v
        Tv := DecisionTreeLearner(X without Xi, Y, Ev)
    return a node that tests Xi, with subtree Tv on branch v</pre>
<p>Stop when no features are left, when all examples agree, or when a split would not help enough. The leaf's estimate can be the majority class or the fraction of each class, \(P(Y = y_i) = N_i/N\).</p>
<p><b>Which feature?</b> Finding the smallest tree is intractable, so the learner is greedy: pick the split that looks best now. "Best" is measured by information.</p>
<div class="def"><b>Entropy.</b> To identify one of several outcomes with probabilities \(p_i\), an optimal code uses \(-\log_2 p_i\) bits for outcome \(i\), so the expected number of bits is
\[ H = -\sum_i p_i \log_2 p_i. \]
With outcomes a, b, c, d at probabilities ½, ¼, ⅛, ⅛ a fixed code needs 2 bits each. The code 0, 10, 110, 111 averages \(\tfrac12\cdot1 + \tfrac14\cdot2 + \tfrac18\cdot3 + \tfrac18\cdot3 = 1.75\) bits, which is the entropy.</div>
<div class="def"><b>Information gain.</b> If examples \(E\) are split by feature \(X_i\) into subsets \(E_v\),
\[ \mathrm{Gain}(X_i) = H(E) - \sum_v \frac{|E_v|}{|E|}\, H(E_v). \]
Choose the feature with the largest gain. The Gini index is a common alternative measure that behaves similarly.</div>

<div class="ex"><h4>Worked example: the discussion-board data</h4>
<p>Eighteen articles, each described by author (known or unknown), thread (new or follow-up), length (long or short) and where it was read (home or work), with the user's action: reads or skips. Nine were read and nine skipped, so \(H(E) = 1\) bit.</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>Split on</th><th>Subsets (reads : skips)</th><th>Expected entropy after</th><th>Gain</th></tr></thead><tbody>
<tr><td>length</td><td>long 0 : 7, short 9 : 2</td><td>0.418</td><td>0.582</td></tr><tr><td>thread</td><td>new 7 : 3, follow-up 2 : 6</td><td>0.850</td><td>0.150</td></tr><tr><td>author</td><td>known 6 : 6, unknown 3 : 3</td><td>1.000</td><td>0</td></tr><tr><td>where read</td><td>home 4 : 4, work 5 : 5</td><td>1.000</td><td>0</td></tr></tbody></table></div>
<p>Split on length. All seven long articles were skipped, so that branch is a leaf. Among the eleven short ones (entropy 0.684), thread has the largest gain, about 0.32: all seven new threads were read. The four short follow-ups split perfectly on author. The finished tree:</p>
<pre class="algo">length = long  → skips
length = short → thread = new       → reads
                 thread = follow-up → author = known   → reads
                                      author = unknown → skips</pre>
<p>Both unlabeled examples in the lecture (e19: unknown, follow-up, long, work; e20: unknown, follow-up, short, home) come out as skips. Build this tree yourself in the demo below, then compare with the lecturer's handout.</p></div>

<h3>Overfitting</h3>
<p>The lecture's toy data records bad weather, burnt toast and whether the train was late. With a handful of examples the best split is burnt toast. That is a coincidence, and the tree now predicts trains from toast. More data moves the split to weather, and it can still be a coincidence.</p>
<p>Test error comes from three places:</p>
<ul><li><b>Bias</b>: the model cannot represent the truth (representation bias) or the search did not find a good fit (search bias).</li><li><b>Variance</b>: with limited data, the fitted model depends on which sample you happened to get.</li><li><b>Noise</b>: randomness and unrecorded features, which no model removes.</li></ul>
<p>A flexible model with little data has low bias and high variance. A rigid model with lots of data has high bias and low variance. The ways to control variance are <b>regularization</b> (penalize complexity, or stop growing early), <b>pseudocounts</b> (blend in prior expectations, lecture 9a), and <b>cross-validation</b>.</p>
<div class="def"><b>Cross-validation.</b> Split the training data into training and <b>validation</b> parts. Fit on one, measure error on the other, and choose the model complexity that does best on validation data. In <i>k</i>-fold cross-validation the data is cut into \(k\) parts and each takes a turn as the validation set. The test set is used once, at the end.</div>
<div class="trap"><b>Common slips.</b> Using \(\log_{10}\) or \(\ln\) and comparing with numbers in bits. Forgetting the weights \(|E_v|/|E|\) in the expected entropy. Reporting training error as if it measured anything about new data.</div>`,
    quiz: [
      { q: 'Agents P and N both fit the training data perfectly. What does that show?', o: ['Both will generalize well', 'Fit to training data alone cannot decide between hypotheses', 'The data is noisy', 'N is biased and P is not'], a: 1, w: 'They disagree on every unseen example, so some preference beyond the data is needed.' },
      { q: 'What is the entropy of a set with 8 examples of one class and 8 of another?', o: ['0 bits', '0.5 bits', '1 bit', '2 bits'], a: 2, w: '−½ log₂ ½ − ½ log₂ ½ = 1.' },
      { q: 'A feature splits the examples so that every subset has the same class proportions as the whole set. Its information gain is', o: ['maximal', 'zero', 'negative', 'undefined'], a: 1, w: 'The expected entropy after the split equals the entropy before. That is what happens with author at the root of the discussion-board example.' },
      { q: 'A test for a rare disease flags 100 people; 20 really have it. 5 people with the disease were missed. Precision and recall are', o: ['0.20 and 0.80', '0.80 and 0.20', '0.25 and 0.75', '0.20 and 0.25'], a: 0, w: 'Precision = 20/100. Recall = 20/(20 + 5).' },
      { q: 'A deep tree gets 100% on training data and 60% on validation data. A shallow tree gets 80% and 78%. The deep tree’s problem is mainly', o: ['bias', 'variance', 'noise', 'too few features'], a: 1, w: 'It has fit accidents of the sample. The large gap between training and validation accuracy is the sign of overfitting.' },
      { q: 'What is the validation set for?', o: ['Fitting the model’s parameters', 'Choosing among models or settings without touching the test set', 'Reporting final performance', 'Increasing the training set'], a: 1, w: 'It stands in for unseen data while you make choices. The test set is kept for the final estimate.' }
    ],
    terms: [['Supervised learning', 'Learning to predict target features from input features, given examples with known targets.'], ['Classification', 'Supervised learning with a discrete target.'], ['Regression', 'Supervised learning with a continuous target.'], ['Bias (learning)', 'A preference for some hypotheses over others beyond their fit to the data.'], ['Overfitting', 'Modeling patterns that appear in the training data by chance and do not hold in general.'], ['Sum-of-squares error', 'The sum over examples of the squared difference between truth and prediction.'], ['Log loss', 'The negative log-likelihood of the data under the predicted probabilities.'], ['Precision', 'Of the cases predicted positive, the fraction that are positive: TP / (TP + FP).'], ['Recall', 'Of the positive cases, the fraction predicted positive: TP / (TP + FN). Also called sensitivity.'], ['ROC curve', 'True-positive rate plotted against false-positive rate as the decision threshold varies.'], ['Decision tree', 'A tree that tests one feature at each internal node and predicts at each leaf.'], ['Entropy', 'H = −Σ p log₂ p: the expected number of bits needed to identify an outcome.'], ['Information gain', 'The reduction in expected entropy of the target from splitting on a feature.'], ['Variance (learning)', 'Error caused by the fitted model’s sensitivity to the particular training sample.'], ['Noise', 'Error from inherent randomness or unmodeled features.'], ['Regularization', 'Penalizing model complexity to reduce variance.'], ['Cross-validation', 'Holding out part of the training data to estimate error on unseen data and choose model settings.'], ['Credit assignment problem', 'Working out which earlier actions were responsible for a later reward.']]
  };

  N.l8a = {
    assigned: 'Poole and Mackworth 8.1 to 8.4',
    sum: 'An agent that cannot be sure should represent how unsure it is and act on that. Probability is the measure of belief, conditioning is how belief changes with evidence, and conditional independence is what makes it tractable. A Bayesian network draws those independencies as a graph, and variable elimination computes any conditional probability from it.',
    goals: ['Use the product rule, the sum rule and Bayes’ rule to move between joint, marginal and conditional probabilities.', 'Read the factorization and the independencies off a Bayesian network, including explaining away.', 'Carry out variable elimination: restrict, multiply, sum out, normalize.'],
    keys: ['Bayesian view: a probability is an agent’s degree of belief given what it knows, not a property of the world.',
      'Product rule: P(a, b) = P(a | b) P(b). Sum rule: P(Y) = Σₓ P(X = x, Y). Bayes’ rule follows from the product rule written both ways.',
      'A full joint over n binary variables needs 2ⁿ − 1 numbers. Independence cuts that down.',
      'A Bayesian network is a DAG with a conditional probability table for each variable given its parents. The joint is the product of the tables.',
      'Each variable is independent of its non-descendants given its parents.',
      'Chain and common cause: observing the middle variable blocks the path. Common effect: observing it (or a descendant) opens the path. That is explaining away.',
      'Variable elimination sums out the hidden variables one at a time, multiplying only the factors that mention the variable being removed.',
      'Cost is exponential in the size of the largest factor created. Finding the best elimination order is NP-hard, and so is exact inference in general.'],
    body: R`
<h3>Probability as belief</h3>
<p>A <b>frequentist</b> reads probability as a long-run frequency, a fact about the world. A <b>Bayesian</b> reads it as a degree of belief, a fact about what an agent knows. Flip a coin and cover it: the outcome is settled, and your belief in heads is still one half. AI takes the Bayesian view because an agent has to act on what it knows now.</p>
<p>A probability of 0 or 1 means certainty. Values in between measure ignorance. They do not mean a statement is partly true.</p>
<div class="def"><b>Axioms.</b> \(P(a) \ge 0\). The probabilities of a variable's values sum to 1. If \(a\) and \(b\) cannot both hold, \(P(a \vee b) = P(a) + P(b)\).</div>

<h3>Three rules that do all the work</h3>
\[ \textbf{Product rule:}\quad P(a, b) = P(a \mid b)\,P(b) = P(b \mid a)\,P(a) \]
\[ \textbf{Sum rule:}\quad P(Y) = \sum_x P(X = x,\, Y) \]
\[ \textbf{Bayes' rule:}\quad P(h \mid e) = \frac{P(e \mid h)\,P(h)}{P(e)} = \frac{P(e \mid h)\,P(h)}{\sum_{h'} P(e \mid h')\,P(h')} \]
<p>In Bayes' rule \(P(h)\) is the <b>prior</b>, \(P(e \mid h)\) the <b>likelihood</b> and \(P(h \mid e)\) the <b>posterior</b>. The reason it matters: causal knowledge, such as \(P(\text{symptom} \mid \text{disease})\), is what people and data supply. Diagnosis needs the reverse, \(P(\text{disease} \mid \text{symptom})\).</p>
<p>The <b>expected value</b> of a function \(V\) of \(X\) is \(E(V) = \sum_x P(x)\,V(x)\). When \(V\) is a utility this is what a decision maker maximizes (lecture 10a).</p>

<h3>Independence</h3>
<div class="def">\(X\) and \(Y\) are <b>independent</b> if \(P(X, Y) = P(X)\,P(Y)\), or equivalently \(P(X \mid Y) = P(X)\). They are <b>conditionally independent given \(Z\)</b> if \(P(X, Y \mid Z) = P(X \mid Z)\,P(Y \mid Z)\), or equivalently \(P(X \mid Y, Z) = P(X \mid Z)\).</div>
<p>Neither implies the other. The lecture's dartboard shows why independence saves so much: a board with 4 rings and 8 sectors has 32 regions and needs 31 numbers. If ring and sector are independent, \(3 + 7 = 10\) numbers are enough. For \(n\) binary variables the gap is \(2^n - 1\) against \(n\). Full independence is rare. Conditional independence is everywhere.</p>

<h3>Bayesian networks</h3>
<div class="def">A <b>Bayesian network</b> (belief network) is a directed acyclic graph with a node for each variable, and for each variable a table \(P(X_i \mid \mathit{parents}(X_i))\). It represents the joint distribution
\[ P(X_1, \dots, X_n) = \prod_{i} P(X_i \mid \mathit{parents}(X_i)). \]
Equivalently: each variable is conditionally independent of its non-descendants given its parents.</div>
<div class="ex"><h4>The coffee chain</h4>
<p>A: the alarm fails. C: no coffee. G: the lecturer is grumpy. L: the lecture goes badly. S: students are sad. The network is the chain A → C → G → L → S, so</p>
\[ P(S, L, G, C, A) = P(S \mid L)\,P(L \mid G)\,P(G \mid C)\,P(C \mid A)\,P(A). \]
<p>That takes \(1 + 2 + 2 + 2 + 2 = 9\) numbers instead of 31. With the lecture's tables, \(P(A) = 0.3\), \(P(C \mid A) = 0.8\), \(P(C \mid \neg A) = 0.15\), \(P(G \mid C) = 1.0\), \(P(G \mid \neg C) = 0.2\), \(P(L \mid G) = 0.7\), \(P(L \mid \neg G) = 0.2\), \(P(S \mid L) = 0.9\), \(P(S \mid \neg L) = 0.3\).</p></div>
<figure class="fig"><svg viewBox="0 0 520 210" role="img" aria-label="The cancer diagnosis network: Malfunction and Cancer point to Test B. Cancer points to Test A. Test B points to Report, which points to Database.">
<g class="node"><ellipse cx="110" cy="34" rx="62" ry="20"/><text x="110" y="39" class="lbl mid">Malfunction</text></g>
<g class="node"><ellipse cx="310" cy="34" rx="48" ry="20"/><text x="310" y="39" class="lbl mid">Cancer</text></g>
<g class="node"><ellipse cx="210" cy="104" rx="42" ry="20"/><text x="210" y="109" class="lbl mid">Test B</text></g>
<g class="node"><ellipse cx="410" cy="104" rx="42" ry="20"/><text x="410" y="109" class="lbl mid">Test A</text></g>
<g class="node"><ellipse cx="210" cy="174" rx="42" ry="20"/><text x="210" y="179" class="lbl mid">Report</text></g>
<g class="node"><ellipse cx="380" cy="174" rx="52" ry="20"/><text x="380" y="179" class="lbl mid">Database</text></g>
<path d="M138 52 L186 88 M286 52 L236 88 M336 52 L386 88 M210 124 V154 M252 174 H328" class="arr"/>
</svg><figcaption>The lecture's diagnosis network. Twelve numbers specify it; the full joint over six variables would need 63.</figcaption></figure>
<p><b>Building one.</b> Choose the variables (what you will observe, what you want to know, and anything that simplifies the relationships). Choose their values. Draw an arc for each direct influence. Fill in each table. Arcs often follow causation, and they do not have to: the joint distribution is the same whichever way an arc points, but the causal direction usually gives smaller, easier tables.</p>

<h3>Reading independence from the graph</h3>
<figure class="fig"><svg viewBox="0 0 540 120" role="img" aria-label="Three structures. Chain: X to Z to Y. Common cause: Z to X and Z to Y. Common effect: X to Z and Y to Z.">
<g class="node"><circle cx="30" cy="40" r="15"/><text x="30" y="45" class="lbl mid">X</text><circle cx="90" cy="40" r="15"/><text x="90" y="45" class="lbl mid">Z</text><circle cx="150" cy="40" r="15"/><text x="150" y="45" class="lbl mid">Y</text></g>
<path d="M45 40 H73 M105 40 H133" class="arr"/><text x="90" y="88" class="sm mid">Chain</text><text x="90" y="106" class="sm mid">blocked if Z is observed</text>
<g class="node"><circle cx="270" cy="22" r="15"/><text x="270" y="27" class="lbl mid">Z</text><circle cx="225" cy="58" r="15"/><text x="225" y="63" class="lbl mid">X</text><circle cx="315" cy="58" r="15"/><text x="315" y="63" class="lbl mid">Y</text></g>
<path d="M258 32 L238 47 M282 32 L302 47" class="arr"/><text x="270" y="88" class="sm mid">Common cause</text><text x="270" y="106" class="sm mid">blocked if Z is observed</text>
<g class="node"><circle cx="405" cy="22" r="15"/><text x="405" y="27" class="lbl mid">X</text><circle cx="495" cy="22" r="15"/><text x="495" y="27" class="lbl mid">Y</text><circle cx="450" cy="58" r="15"/><text x="450" y="63" class="lbl mid">Z</text></g>
<path d="M417 32 L438 47 M483 32 L462 47" class="arr"/><text x="450" y="88" class="sm mid">Common effect</text><text x="450" y="106" class="sm mid">blocked unless Z is observed</text>
</svg></figure>
<ul><li><b>Chain.</b> Test B → Report → Database. Once you have read the report, the database entry tells you nothing more about the test.</li>
<li><b>Common cause.</b> Test A ← Cancer → Test B. The two tests are correlated, and independent once you know whether there is cancer.</li>
<li><b>Common effect.</b> Malfunction → Test B ← Cancer. The two causes are independent until you observe the effect. A positive Test B makes both more likely. If you then learn the machine malfunctioned, cancer becomes <i>less</i> likely again. One cause <b>explains away</b> the other.</li></ul>
<div class="def"><b>d-separation.</b> \(X\) and \(Y\) are independent given evidence \(E\) if every undirected path between them is blocked. A path is blocked if it contains a chain or common-cause node that is in \(E\), or a common-effect node such that neither it nor any of its descendants is in \(E\).</div>
<p>The <b>Markov blanket</b> of a variable is its parents, its children and its children's other parents. Given its blanket, a variable is independent of everything else in the network.</p>
<div class="ex"><h4>Explaining away with numbers</h4>
<p>From the lecture: the bridge is on fire (F, prior 0.1), all your friends are crazy (C, prior 0.0001), and they all jump (J). \(P(J \mid F, C)\) is 0.95 with both causes, 0.99 with either one alone, and 0.01 with neither. Given that they jumped,</p>
\[ P(F \mid J) = \frac{0.1\,(0.0001\cdot0.95 + 0.9999\cdot0.99)}{P(J)} = \frac{0.0990}{0.1080} \approx 0.92. \]
<p>The fire explains the jump. If you then learn there is no fire, the probability that your friends are crazy rises from 0.0001 to about 0.01. If you learn there is a fire, it stays at about 0.0001. Try it in the demo.</p></div>

<h3>Inference by variable elimination</h3>
<p>The task: compute \(P(Z \mid Y_1 = v_1, \dots)\) for a query variable \(Z\) and some evidence. By definition it is \(P(Z, \text{evidence})\) normalized over \(Z\), and \(P(Z, \text{evidence})\) is the joint with every other variable summed out:</p>
\[ P(Z, \mathbf{y}) = \sum_{Z_k} \cdots \sum_{Z_1} \prod_i P(X_i \mid \mathit{parents}(X_i)). \]
<p>Doing this literally costs \(2^n\). The saving comes from \(ab + ac = a(b + c)\): pull out of each sum every term that does not involve the variable being summed.</p>
<div class="def">A <b>factor</b> is a table from assignments of some variables to numbers. Three operations: <b>restrict</b> a factor by fixing a variable to its observed value; <b>multiply</b> two factors, giving a factor on the union of their variables; <b>sum out</b> a variable, giving a factor on the rest.</div>
<pre class="algo">To compute P(Z | evidence):
1. Make a factor from each conditional probability table.
2. Restrict each factor to the observed values.
3. For each hidden variable H, in some elimination order:
       multiply all factors that contain H
       sum H out of the product
       put the result back with the other factors
4. Multiply the remaining factors. This is a factor on Z.
5. Normalize: divide by its sum over Z.</pre>
<div class="ex"><h4>Worked example: P(S) in the coffee chain</h4>
<p>No evidence, query S, eliminate A, C, G, L in that order. Each step multiplies two small factors and sums out one variable:</p>
\[ P(C) = 0.8(0.3) + 0.15(0.7) = 0.345 \]
\[ P(G) = 1.0(0.345) + 0.2(0.655) = 0.476 \]
\[ P(L) = 0.7(0.476) + 0.2(0.524) = 0.438 \]
\[ P(S) = 0.9(0.438) + 0.3(0.562) = 0.563 \]
<p>No factor ever had more than two variables. Going the other way with Bayes' rule, \(P(A \mid S) = 0.3 \times 0.672 / 0.563 = 0.36\): seeing sad students raises the belief that the alarm failed from 0.30 to 0.36.</p></div>
<p><b>Cost.</b> Variable elimination is linear in the number of variables and exponential in the number of variables in the largest factor it creates. The order decides that. In a <b>polytree</b> (no undirected cycles), eliminating from the leaves inward never creates a factor bigger than an original table. Eliminating a hub first joins all its neighbors into one huge factor. Finding the best order is NP-hard, and exact inference in general networks is NP-hard too, which is why lecture 8b turns to sampling.</p>
<p><b>Pruning.</b> A variable that is not an ancestor of the query or of any evidence can be dropped before starting: its factor sums to 1.</p>
<div class="phys"><b>If you think in physics.</b> A Bayesian network is a tensor network with one tensor per table, and variable elimination is contracting it one index at a time. The elimination order is the contraction order, and the largest intermediate tensor is what the treewidth bounds. The normalizer \(P(\text{evidence})\) plays the role of a partition function: easy to write, hard to compute, and the reason everything else needs normalizing.</div>
<div class="trap"><b>Common slips.</b> Treating \(P(a \mid b)\) and \(P(b \mid a)\) as the same number. Assuming that conditioning always removes dependence: at a common effect it creates it. Forgetting to normalize at the end.</div>`,
    quiz: [
      { q: 'A disease has prior 0.01. A test is positive with probability 0.9 if you have it and 0.05 if you do not. What is P(disease | positive), roughly?', o: ['0.90', '0.50', '0.15', '0.01'], a: 2, w: '0.9 × 0.01 / (0.9 × 0.01 + 0.05 × 0.99) = 0.009 / 0.0585 ≈ 0.15. The low prior dominates.' },
      { q: 'How many numbers specify a Bayesian network over five binary variables arranged in a chain?', o: ['5', '9', '10', '31'], a: 1, w: 'One for the root and two for each of the other four: 1 + 2 + 2 + 2 + 2.' },
      { q: 'In X → Z ← Y, with nothing observed, X and Y are', o: ['independent', 'dependent', 'identical', 'mutually exclusive'], a: 0, w: 'A common effect blocks the path until it, or a descendant, is observed.' },
      { q: 'In the diagnosis network, which evidence makes Malfunction and Cancer dependent?', o: ['Observing Test A', 'Observing Database', 'Observing nothing', 'None can'], a: 1, w: 'Database is a descendant of the common effect Test B, so observing it opens the path.' },
      { q: 'In variable elimination, when you eliminate variable H you multiply', o: ['all factors', 'only the factors that contain H', 'only the factors that do not contain H', 'only the query’s factor'], a: 1, w: 'Factors without H can be pulled outside the sum. That distributive step is the whole algorithm.' },
      { q: 'What determines the cost of variable elimination?', o: ['The number of evidence variables', 'The size of the largest factor created, which depends on the order', 'The number of arcs only', 'The number of query values'], a: 1, w: 'It is exponential in the number of variables in the biggest intermediate factor.' }
    ],
    terms: [['Prior probability', 'The probability of a hypothesis before the evidence is taken into account.'], ['Posterior probability', 'The probability of a hypothesis given the evidence.'], ['Likelihood', 'P(evidence | hypothesis), viewed as a function of the hypothesis.'], ['Product rule', 'P(a, b) = P(a | b) P(b).'], ['Sum rule', 'A marginal is the joint summed over the other variable: P(Y) = Σₓ P(x, Y).'], ['Bayes’ rule', 'P(h | e) = P(e | h) P(h) / P(e).'], ['Conditional independence', 'X and Y are conditionally independent given Z if P(X | Y, Z) = P(X | Z).'], ['Bayesian network', 'A DAG over variables with a conditional probability table for each variable given its parents. Also called a belief network.'], ['Conditional probability table', 'The table P(X | parents(X)) attached to a node of a Bayesian network.'], ['Explaining away', 'At a common effect, evidence for one cause lowers the probability of the other causes.'], ['d-separation', 'The graph test for conditional independence: every path between two variables is blocked by the evidence.'], ['Markov blanket', 'A node’s parents, children and children’s other parents. Given these, the node is independent of the rest.'], ['Factor', 'A function from assignments of a set of variables to non-negative numbers.'], ['Variable elimination', 'Exact inference by summing out hidden variables one at a time, multiplying only the factors that mention each.'], ['Elimination ordering', 'The order in which hidden variables are summed out. It determines the size of intermediate factors.'], ['Polytree', 'A directed graph with no undirected cycles. Inference in a polytree is efficient.']]
  };

  N.l8b = {
    assigned: 'Poole and Mackworth 8.5 to 8.9',
    sum: 'Two extensions of Bayesian networks. First, time: a Markov chain repeats one transition model at every step, and a hidden Markov model adds noisy observations, so an agent can track a state it never sees. Second, approximation: when exact inference is too expensive, draw samples and count.',
    goals: ['State the Markov assumption and write the filtering update for a hidden Markov model.', 'Run the localization example by hand for a few steps.', 'Explain forward, rejection and importance sampling, and the predict-weight-resample cycle of a particle filter.'],
    keys: ['Markov assumption: the next state depends only on the current state.',
      'A hidden Markov model has a transition model P(Sₜ₊₁ | Sₜ) and an observation model P(Oₜ | Sₜ). The states are never observed.',
      'Filtering computes P(Sₜ | o₁..oₜ) recursively: predict with the transition model, weight by the likelihood of the new observation, normalize.',
      'Smoothing estimates a past state using later observations too, by combining a forward and a backward pass.',
      'Sampling estimates a probability by a fraction of samples. Hoeffding’s bound says how many samples a given accuracy needs.',
      'Rejection sampling discards samples that contradict the evidence. It wastes most samples when the evidence is unlikely.',
      'Importance sampling keeps every sample and weights it by how well it explains the evidence.',
      'Particle filtering is importance sampling over time with resampling, so the samples stay where the probability is.'],
    body: R`
<h3>Probability over time</h3>
<p>To model a process, make a copy of the state variable for each time step. A <b>Markov chain</b> assumes</p>
\[ P(S_{t+1} \mid S_1, \dots, S_t) = P(S_{t+1} \mid S_t). \]
<p>The state has to carry everything about the past that matters for the future. If the transition probabilities are the same at every step the chain is <b>stationary</b>, and one table describes the whole process.</p>
<div class="def">A <b>hidden Markov model (HMM)</b> adds an observation \(O_t\) at each step that depends only on the current state. It is specified by an initial distribution \(P(S_0)\), a transition model \(P(S_{t+1} \mid S_t)\) and an observation model \(P(O_t \mid S_t)\).</div>
<figure class="fig"><svg viewBox="0 0 520 130" role="img" aria-label="A hidden Markov model: states S0, S1, S2, S3 in a chain, each with an observation below it.">
<g class="node"><circle cx="70" cy="30" r="18"/><text x="70" y="35" class="lbl mid">S₀</text><circle cx="190" cy="30" r="18"/><text x="190" y="35" class="lbl mid">S₁</text><circle cx="310" cy="30" r="18"/><text x="310" y="35" class="lbl mid">S₂</text><circle cx="430" cy="30" r="18"/><text x="430" y="35" class="lbl mid">S₃</text></g>
<g class="node obs"><rect x="52" y="86" width="36" height="32" rx="4"/><text x="70" y="107" class="lbl mid">O₀</text><rect x="172" y="86" width="36" height="32" rx="4"/><text x="190" y="107" class="lbl mid">O₁</text><rect x="292" y="86" width="36" height="32" rx="4"/><text x="310" y="107" class="lbl mid">O₂</text><rect x="412" y="86" width="36" height="32" rx="4"/><text x="430" y="107" class="lbl mid">O₃</text></g>
<path d="M88 30 H168 M208 30 H288 M328 30 H408 M70 48 V82 M190 48 V82 M310 48 V82 M430 48 V82" class="arr"/>
</svg><figcaption>States (circles) are hidden. Observations (squares) are what the agent sees.</figcaption></figure>
<p>The best-known use is speech recognition: the states are phonemes, the observations are audio features, and the transition model captures how sounds follow each other.</p>

<h3>Filtering: tracking the hidden state</h3>
<p><b>Filtering</b> (belief monitoring) asks for \(P(S_t \mid o_0, \dots, o_t)\), the belief about the present given everything seen so far. Write \(\alpha_t(s)\) for it. Then</p>
\[ \alpha_t(s) \;\propto\; \underbrace{P(o_t \mid s)}_{\text{weight by evidence}} \;\; \underbrace{\sum_{s'} P(s \mid s')\,\alpha_{t-1}(s')}_{\text{predict}}. \]
<p>Each step costs \(O(|S|^2)\) and uses only the previous belief. This is the <i>remember</i> function from lecture 2 made concrete: the belief state is a distribution, and Bayes' rule updates it.</p>
<p><b>Smoothing</b> asks about a past state given all the observations, \(P(S_k \mid o_0, \dots, o_T)\) with \(k < T\). A backward pass computes \(\beta_k(s) = P(o_{k+1}, \dots, o_T \mid S_k = s)\) by</p>
\[ \beta_k(s) = \sum_{s'} P(o_{k+1} \mid s')\,P(s' \mid s)\,\beta_{k+1}(s'), \]
<p>and the smoothed estimate is \(\propto \alpha_k(s)\,\beta_k(s)\). Hindsight helps: later observations can rule out states that looked plausible at the time.</p>

<div class="ex"><h4>Worked example: the kidnapped robot</h4>
<p>A robot is in a circular corridor with 16 locations, numbered 0 to 15. There are doors at 2, 4, 7 and 11. It starts with no idea where it is.</p>
<ul><li><b>Sensor.</b> \(P(\text{see door} \mid \text{at a door}) = 0.8\). \(P(\text{see door} \mid \text{not at a door}) = 0.1\).</li>
<li><b>Motion.</b> On "go right" from location \(l\): stay with probability 0.1, reach \(l+1\) with 0.8, reach \(l+2\) with 0.074, and land at each of the other 13 locations with 0.002. Arithmetic is modulo 16.</li></ul>
<p>Start uniform, \(1/16\) each. The robot sees a door: multiply door locations by 0.8 and the rest by 0.1, then normalize. Each door location now has probability \(0.8/4.4 = 0.18\) and each other location \(0.1/4.4 = 0.023\). It goes right: the belief shifts one place and smears. It sees no door, goes right again, and sees a door. The lecture's answer after that sequence is \(P(\mathit{Loc} = 4) = 0.42\). Location 4 is the only door that is two steps right of another door, so it is the only place that explains door, no door, door. Reproduce the number in the demo.</p></div>
<p>A <b>dynamic Bayesian network</b> generalizes this: any Bayesian network over the state features, repeated at each time step. <b>Sensor fusion</b> falls out for free. With a door sensor and a light sensor, multiply in both likelihoods, and each sensor is weighted automatically by how reliable it is.</p>
<div class="phys"><b>If you think in physics.</b> The forward recursion is a transfer-matrix calculation. Each step applies the matrix \(T_{ss'} = P(o_t \mid s)\,P(s \mid s')\) to the vector \(\alpha_{t-1}\), and the product of the normalizers is the likelihood of the whole observation sequence.</div>

<h3>Stochastic simulation</h3>
<p>Exact inference is exponential in the worst case. The alternative: generate samples from the distribution and estimate a probability by the fraction of samples in which the event holds.</p>
<p><b>Sampling one variable.</b> Order its values, form the cumulative distribution, draw a uniform random number in [0, 1], and return the value whose cumulative interval contains it.</p>
<p><b>How many samples?</b> Hoeffding's inequality: if \(s\) is the average of \(n\) samples and \(p\) the true probability,</p>
\[ P(|s - p| > \epsilon) \le 2e^{-2n\epsilon^2}, \qquad\text{so}\qquad n \ge \frac{\ln(2/\delta)}{2\epsilon^2} \]
<p>samples give error at most \(\epsilon\) with probability at least \(1 - \delta\). For \(\epsilon = 0.1\) and \(\delta = 0.05\) that is about 185 samples. For \(\epsilon = 0.01\) it is 18,445. Ten times the accuracy costs a hundred times the samples.</p>
<p><b>Forward sampling.</b> Sample each variable of a Bayesian network given its already-sampled parents, parents before children. Each complete sample is a draw from the joint.</p>
<p><b>Rejection sampling.</b> To condition on evidence, throw away the samples that disagree with it. What remains is distributed according to the posterior. The trouble is waste: if the evidence has probability 0.001, 999 samples in 1000 are discarded.</p>
<div class="ex"><h4>Worked example</h4>
<p>Network A → E with \(P(A) = 0.4\), \(P(E \mid A) = 0.1\), \(P(E \mid \neg A) = 0.3\). Out of \(N\) forward samples, about \(0.04N\) have A and E both true and \(0.18N\) have E true with A false. Keeping only samples with E true,</p>
\[ P(A \mid E) \approx \frac{0.04N}{0.04N + 0.18N} = 0.182. \]
<p>78% of the samples were rejected.</p></div>
<p><b>Importance sampling</b> (likelihood weighting) does not sample the evidence variables. It fixes them to their observed values and gives each sample a weight equal to the probability of the evidence given that sample's values for its parents. In the example, a sample with A true gets weight 0.1 and one with A false gets 0.3, and \(P(A \mid E) \approx W_{A} / (W_{A} + W_{\neg A})\), again 0.182, with nothing thrown away.</p>
<p>More generally you may sample from any <b>proposal distribution</b> \(q\) and correct by weighting each sample with \(P/q\). A good proposal puts samples where the posterior is large. A poor one gives a few samples huge weights and the rest almost none.</p>

<h3>Particle filtering</h3>
<p>Importance sampling for an HMM, run forward in time. Keep a population of samples (particles), each a guess at the current state. At each step:</p>
<ol><li><b>Predict.</b> Move each particle by sampling from the transition model.</li><li><b>Weight.</b> Give each particle the weight \(P(o_t \mid \text{its state})\).</li><li><b>Resample.</b> Draw a new population from the old one with probability proportional to weight.</li></ol>
<p>Without resampling the weights degenerate: after a few steps one particle carries nearly all the weight and the rest are wasted computation. Resampling copies the particles that fit the evidence and drops the ones that do not.</p>
<div class="trap"><b>Common slips.</b> Applying the observation weight before the motion step when the observation was made after moving. Forgetting to normalize after weighting. Counting rejected samples in the denominator when estimating a conditional probability.</div>`,
    quiz: [
      { q: 'The Markov assumption says the next state depends on', o: ['the entire history', 'the current state only', 'the current observation only', 'nothing'], a: 1, w: 'Given the present state, the future is independent of the past.' },
      { q: 'In the filtering update, the two steps in order are', o: ['weight by the observation, then normalize the prior', 'predict with the transition model, then weight by the new observation', 'sample, then reject', 'smooth, then predict'], a: 1, w: 'Push the previous belief through the dynamics, multiply by the likelihood of what was observed, normalize.' },
      { q: 'A robot is equally likely to be in any of 16 places, 4 with doors. Its sensor reports a door (0.8 at a door, 0.1 elsewhere). The probability it is at one particular door is now', o: ['0.25', '0.18', '0.80', '0.0625'], a: 1, w: '0.8 / (4 × 0.8 + 12 × 0.1) = 0.8 / 4.4.' },
      { q: 'Why does rejection sampling become inefficient?', o: ['It needs the normalizing constant', 'Unlikely evidence means most samples are thrown away', 'It only works for chains', 'It is biased'], a: 1, w: 'The accepted fraction is P(evidence). Rare evidence leaves almost nothing to count.' },
      { q: 'To halve the error bound ε in Hoeffding’s inequality at the same confidence, the number of samples must', o: ['double', 'quadruple', 'stay the same', 'increase tenfold'], a: 1, w: 'n is proportional to 1/ε².' },
      { q: 'What is resampling for in a particle filter?', o: ['To add noise', 'To stop the weights concentrating on a few particles', 'To compute the transition model', 'To reduce the number of states'], a: 1, w: 'It replaces low-weight particles with copies of high-weight ones, keeping the population useful.' }
    ],
    terms: [['Markov chain', 'A sequence of states in which each depends only on the one before.'], ['Markov assumption', 'P(Sₜ₊₁ | S₁..Sₜ) = P(Sₜ₊₁ | Sₜ).'], ['Stationary model', 'A model whose transition probabilities are the same at every time step.'], ['Hidden Markov model', 'A Markov chain whose states are unobserved, with an observation at each step that depends on the current state.'], ['Observation model', 'P(Oₜ | Sₜ): how the hidden state produces what is sensed. Also called the sensor model.'], ['Filtering', 'Computing P(Sₜ | o₁..oₜ): belief about the current state from all observations so far.'], ['Smoothing', 'Computing the distribution of a past state given observations before and after it.'], ['Dynamic Bayesian network', 'A Bayesian network over state features repeated at every time step.'], ['Sensor fusion', 'Combining several sensors by multiplying their likelihoods.'], ['Forward sampling', 'Sampling each variable of a Bayesian network in turn given its sampled parents.'], ['Rejection sampling', 'Forward sampling, discarding any sample that contradicts the evidence.'], ['Importance sampling', 'Sampling from a proposal distribution and weighting each sample by target probability over proposal probability.'], ['Likelihood weighting', 'Importance sampling in which evidence variables are fixed and each sample is weighted by the probability of the evidence.'], ['Proposal distribution', 'The distribution samples are actually drawn from in importance sampling.'], ['Hoeffding’s inequality', 'P(|s − p| > ε) ≤ 2e^(−2nε²) for the average s of n samples.'], ['Particle filter', 'Filtering by a population of weighted samples that is moved, weighted and resampled at each step.'], ['Resampling', 'Drawing a new set of particles in proportion to their weights.']]
  };

  N.l9a = {
    assigned: 'Poole and Mackworth 10.1 and 10.4',
    sum: 'Learning as probabilistic inference. Keep a probability for every hypothesis, update it with Bayes’ rule as data arrives, and predict by averaging over hypotheses. MAP and maximum likelihood are the two shortcuts that pick one hypothesis. The same ideas give the naive Bayes classifier, parameter learning for Bayesian networks, and a principled version of Occam’s razor.',
    goals: ['Compute a posterior over hypotheses and a Bayesian prediction for the candy example.', 'Explain how MAP and maximum likelihood differ from full Bayesian learning and when all three agree.', 'Estimate naive Bayes parameters with and without the Laplace correction.'],
    keys: ['Bayesian learning: P(h | d) ∝ P(d | h) P(h). Predict with P(X | d) = Σₕ P(X | h) P(h | d).',
      'Given the prior, Bayesian prediction is optimal, and it does not overfit. Its cost is the sum over hypotheses.',
      'MAP uses only the most probable hypothesis: argmax P(h) P(d | h). Maximum likelihood drops the prior: argmax P(d | h).',
      'With more data the three predictions converge. With little data maximum likelihood overfits.',
      'Take logs: products of probabilities become sums, and the maximizer does not change.',
      'A Beta(a, b) prior on a probability θ becomes Beta(a + n, b + k) after n successes and k failures. The prior acts as pseudocounts.',
      'Naive Bayes assumes the features are independent given the class. Its maximum-likelihood parameters are relative frequencies.',
      'The Laplace correction adds one to each count so that an unseen value never gets probability zero.'],
    body: R`
<h3>Learning without choosing</h3>
<p>Supervised learning in lecture 7a searched for one good hypothesis. Bayesian learning does not choose. It treats "which hypothesis is right" as one more uncertain variable. With data \(d\) and hypotheses \(h_i\):</p>
\[ P(h_i \mid d) \;\propto\; P(d \mid h_i)\,P(h_i), \qquad P(X \mid d) = \sum_i P(X \mid h_i)\,P(h_i \mid d). \]
<p>The first formula is learning: prior times likelihood gives posterior. The second is prediction: every hypothesis votes, weighted by its posterior.</p>
<div class="ex"><h4>Worked example: the candy bag</h4>
<p>Candy comes in five kinds of bag: \(h_1\) all cherry, \(h_2\) 75% cherry, \(h_3\) half and half, \(h_4\) 25% cherry, \(h_5\) all lime. The prior is (0.1, 0.2, 0.4, 0.2, 0.1). You draw candies from one bag and they keep coming up lime.</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>Limes seen</th><th>P(h₁)</th><th>P(h₂)</th><th>P(h₃)</th><th>P(h₄)</th><th>P(h₅)</th><th>Bayes: P(next is lime)</th><th>MAP predicts</th></tr></thead><tbody>
<tr><td>0</td><td>0.10</td><td>0.20</td><td>0.40</td><td>0.20</td><td>0.10</td><td>0.50</td><td>0.50 (h₃)</td></tr>
<tr><td>1</td><td>0</td><td>0.10</td><td>0.40</td><td>0.30</td><td>0.20</td><td>0.65</td><td>0.50 (h₃)</td></tr>
<tr><td>2</td><td>0</td><td>0.04</td><td>0.31</td><td>0.35</td><td>0.31</td><td>0.73</td><td>0.75 (h₄)</td></tr>
<tr><td>3</td><td>0</td><td>0.01</td><td>0.21</td><td>0.36</td><td>0.42</td><td>0.80</td><td>1.00 (h₅)</td></tr></tbody></table></div>
<p>The first row to the second: multiply each prior by its probability of lime (0, 0.25, 0.5, 0.75, 1) to get (0, 0.05, 0.2, 0.15, 0.1), which sums to 0.5, and divide. The Bayesian prediction climbs smoothly. The MAP prediction jumps as the most probable bag changes. Maximum likelihood says \(h_5\), and predicts lime with certainty, after a single candy.</p></div>

<h3>Properties, and two shortcuts</h3>
<p>Bayesian prediction is <b>optimal</b>: given the prior, no other method is right more often on average. It also does <b>not overfit</b>, because a flexible hypothesis has to spread its probability over many possible data sets, so its likelihood for the one observed is lower. The price is the sum over hypotheses, which is intractable when the space is large or continuous.</p>
<div class="def"><b>Maximum a posteriori (MAP).</b> Predict with the single most probable hypothesis:
\[ h_{\mathrm{MAP}} = \arg\max_h P(h)\,P(d \mid h) = \arg\max_h \Big[\log P(h) + \sum_j \log P(d_j \mid h)\Big]. \]
<b>Maximum likelihood (ML).</b> Assume a uniform prior, which leaves
\[ h_{\mathrm{ML}} = \arg\max_h \sum_j \log P(d_j \mid h). \]</div>
<p>The log turns a product over data points into a sum, which is easier to optimize and does not underflow. MAP is less accurate than full Bayes because it bets everything on one hypothesis. ML also ignores the prior, so it overfits with little data. All three converge as data grows, because the likelihood swamps the prior and the posterior concentrates.</p>
<p>In the MAP objective, \(\log P(h)\) is a penalty on unlikely hypotheses. A prior that prefers simple hypotheses is the same thing as the regularization of lecture 7a.</p>

<h3>A continuum of hypotheses</h3>
<p>Let \(\theta\) be the unknown fraction of cherry candies, any number in [0, 1]. The probability of a particular sequence with \(n\) cherries and \(k\) limes is \(\theta^n(1-\theta)^k\). Maximizing gives \(\theta_{\mathrm{ML}} = n/(n+k)\), the observed fraction.</p>
<div class="def">The <b>Beta distribution</b> is the convenient prior for a probability:
\[ \mathrm{Beta}(\theta; a, b) \propto \theta^{a-1}(1-\theta)^{b-1}. \]
After \(n\) cherries and \(k\) limes the posterior is \(\mathrm{Beta}(a+n,\, b+k)\). Its mean, which is the Bayesian prediction for the next candy, is
\[ P(\text{cherry} \mid d) = \frac{a+n}{a+b+n+k}. \]</div>
<p>So the prior behaves like \(a\) imaginary cherries and \(b\) imaginary limes seen before any data: <b>pseudocounts</b>. Beta(1, 1) is uniform. Larger \(a + b\) means a more stubborn prior. Explore the shapes in the demo.</p>

<h3>The naive Bayes classifier</h3>
<p>To classify, apply Bayes' rule to the class: \(P(C \mid X_1, \dots, X_n) \propto P(X_1, \dots, X_n \mid C)\,P(C)\). The likelihood has too many entries to estimate. The <b>naive Bayes</b> assumption is that the features are conditionally independent given the class:</p>
\[ P(C \mid X_1, \dots, X_n) \;\propto\; P(C)\prod_i P(X_i \mid C). \]
<p>As a Bayesian network it is a class node with an arrow to every feature. For the discussion-board data: one prior \(P(\text{reads})\) and, for each feature, \(P(\text{feature} \mid \text{reads})\) and \(P(\text{feature} \mid \text{skips})\).</p>
<p>The maximum-likelihood estimates are relative frequencies: \(P(\text{reads})\) is the fraction of articles read, and \(P(\text{known} \mid \text{reads})\) is the fraction of read articles with a known author.</p>
<p><b>The zero problem.</b> If no read article in the training set was long, then \(P(\text{long} \mid \text{reads}) = 0\) and any long article gets probability zero of being read, whatever its other features say. The <b>Laplace correction</b> adds one to every count:</p>
\[ P(X_i = v \mid C = c) = \frac{\mathrm{count}(X_i = v,\, C = c) + 1}{\mathrm{count}(C = c) + |\mathrm{dom}(X_i)|}. \]
<p>For a binary feature the denominator gains 2. This is the posterior mean under a Beta(1, 1) prior: pseudocounts again.</p>
<p><b>Learning any Bayesian network</b> from complete data works the same way: each table entry \(P(V = v \mid \mathit{parents} = \mathbf{u})\) is the fraction of the cases with parents \(\mathbf{u}\) in which \(V = v\), with pseudocounts if you want a prior.</p>

<h3>Occam's razor, derived</h3>
<p>A complicated model can fit many different data sets. Its total probability still has to sum to 1 across all of them, so it gives each one less. A simple model that happens to fit the observed data gave that data more probability, and wins the comparison. Simplicity is rewarded by the likelihood itself.</p>
<p>The <b>minimum description length</b> principle is the same statement in bits. Take the negative log of Bayes' rule:</p>
\[ -\log P(h \mid d) = \underbrace{-\log P(d \mid h)}_{\text{bits to encode the data given the model}} \; \underbrace{-\,\log P(h)}_{\text{bits to encode the model}} + \text{const}. \]
<p>The MAP hypothesis is the one that gives the shortest total message.</p>
<div class="phys"><b>If you think in physics.</b> Read \(-\log P(d \mid h) - \log P(h)\) as an energy over hypotheses. The posterior is the Boltzmann distribution at temperature 1, MAP is its ground state, and the evidence \(P(d)\) that Bayesian model comparison uses is the partition function. Occam's razor is the entropy term: a model with many nearly equivalent settings pays for the volume of parameter space it has to rule out.</div>
<div class="trap"><b>Common slips.</b> Predicting with the MAP hypothesis and calling it the Bayesian prediction. Forgetting to normalize the posterior. Applying the Laplace correction to the numerator and not the denominator.</div>`,
    quiz: [
      { q: 'Full Bayesian prediction differs from MAP prediction in that it', o: ['ignores the prior', 'averages over all hypotheses weighted by their posterior', 'uses only the most likely hypothesis', 'needs no data'], a: 1, w: 'MAP commits to one hypothesis. Bayes lets every hypothesis vote.' },
      { q: 'In the candy example with prior (0.1, 0.2, 0.4, 0.2, 0.1), what is the posterior of h₅ (all lime) after one lime?', o: ['0.10', '0.20', '0.50', '1.00'], a: 1, w: '0.1 × 1 divided by the total 0.5.' },
      { q: 'Maximum likelihood is MAP with', o: ['a uniform prior', 'no data', 'a Beta(2, 2) prior', 'the log removed'], a: 0, w: 'If every hypothesis has the same prior, the prior drops out of the argmax.' },
      { q: 'With a Beta(2, 2) prior, you see 3 cherries and 1 lime. The predicted probability of cherry is', o: ['3/4', '5/8', '1/2', '2/3'], a: 1, w: 'Posterior Beta(5, 3), mean 5/8. The prior acted as two cherries and two limes.' },
      { q: 'A binary feature was true in 0 of 4 training examples of a class. With the Laplace correction its estimated probability is', o: ['0', '1/6', '1/4', '1/5'], a: 1, w: '(0 + 1) / (4 + 2).' },
      { q: 'Why does Bayesian model comparison favor simpler models that fit?', o: ['Simple models are given higher priors by rule', 'Flexible models spread probability over many data sets, so each gets less', 'Simple models have more parameters', 'It does not'], a: 1, w: 'This is the automatic Occam’s razor in the marginal likelihood.' }
    ],
    terms: [['Bayesian learning', 'Maintaining a posterior distribution over hypotheses and predicting by averaging over it.'], ['Maximum a posteriori (MAP)', 'The hypothesis that maximizes P(h) P(d | h).'], ['Maximum likelihood (ML)', 'The hypothesis that maximizes P(d | h).'], ['Log-likelihood', 'The log of the probability of the data under a hypothesis. Sums over independent data points.'], ['Beta distribution', 'A distribution on [0, 1] proportional to θ^(a−1) (1−θ)^(b−1). The conjugate prior for a binary probability.'], ['Pseudocount', 'An imaginary observation added to the real counts to express prior belief.'], ['Naive Bayes classifier', 'A classifier that assumes the features are conditionally independent given the class.'], ['Laplace correction', 'Adding one to every count so that no estimated probability is zero.'], ['Occam’s razor', 'Prefer the simplest hypothesis that fits. In Bayesian terms, flexible models are penalized by lower marginal likelihood.'], ['Minimum description length', 'Choose the hypothesis that minimizes bits to encode the model plus bits to encode the data given the model.']]
  };
})();
