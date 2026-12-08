/* Extras attached to the notes: one takeaway per section (k), the slide pages that go with each section (s),
   exam-style practice with worked answers (tasks), plain-words notes for the equations of part 1, acronyms, and exam settings. */
(function () {
  'use strict';
  var C = window.C, R = String.raw;

  /* What each part-1 equation says in words, and what its symbols mean: key#index -> [words, legend] */
  C.eqNote = {
    'l2_t0#0': ['The agent’s new memory is computed from its old memory and what it has just perceived.', R`\(s_t\): belief state at time \(t\); \(p_t\): the percept received at time \(t\)`],
    'l2_t0#1': ['What the agent does now depends only on what it remembers and what it currently perceives.', R`\(c_t\): the command (action) issued at time \(t\)`],
    'l3_t0#0': ['The cost of a path is the sum of the costs of its arcs.', R`\(\langle n_0,\dots,n_k\rangle\): a path through nodes \(n_0\) to \(n_k\); \(\mathrm{cost}(\langle n_{i-1},n_i\rangle)\): cost of one arc`],
    'l3_t2#0': ['The number of paths grows exponentially with their length, which is why blind search runs out of time or memory.', R`\(b\): branching factor; \(n\): number of arcs in the path`],
    'l3_t3#0': ['Depth-first search remembers only the current path and the untried siblings along it.', R`\(b\): branching factor; \(m\): length of the longest path explored`],
    'l3_t3#1': ['In the worst case it explores every path up to the maximum length.', R`\(b\): branching factor; \(m\): length of the longest path`],
    'l3_t4#0': ['Breadth-first search must generate, and keep, every path up to the depth of the shallowest solution.', R`\(b\): branching factor; \(n\): number of arcs in the shallowest solution`],
    'l3_t7#0': ['The estimate is never negative and never more than the true remaining cost.', R`\(h(n)\): heuristic value of node \(n\); \(h^*(n)\): cost of a cheapest path from \(n\) to a goal`],
    'l3_t9#0': ['Rank a path by what it has cost so far plus what the heuristic says is still to come: an estimate of the cost of the best complete solution that goes through this path.', R`\(p\): a path on the frontier; \(\mathrm{cost}(p)\): sum of its arc costs; \(h(p)\): heuristic value of its last node; \(f(p)\): its priority, lowest first`],
    'l3_t10#0': ['One step along an arc can lower the heuristic by at most the cost of that arc. It is a triangle inequality for the estimate.', R`\(n, n'\): the two ends of an arc; \(\mathrm{cost}(n,n')\): the cost of that arc`],
    'l3_t10#1': ['Extending a path never lowers its \(f\)-value, so paths come off the frontier in non-decreasing order of \(f\).', R`\(f\): cost so far plus heuristic`],
    'l3_t13#0': ['Redoing the shallow levels costs only a constant factor more than breadth-first search, and the factor is close to 1 when the branching factor is large.', R`\(b\): branching factor`],
    'l3_t14#0': ['Two searches of half the depth are exponentially cheaper than one search of the full depth.', R`\(b\): branching factor; \(k\): number of arcs in the solution`],
    'l3_t15#0': ['The cheapest cost from a node to the goal is the best, over its outgoing arcs, of the arc’s cost plus the cheapest cost from where the arc leads.', R`\(\mathrm{dist}(n)\): cost of a cheapest path from \(n\) to a goal; \(A\): the set of arcs; \(\langle n,m\rangle\): an arc from \(n\) to \(m\)`],
    'l3_t16#0': ['Each player is assumed to pick the move that is best for them: MAX takes the largest child value and MIN the smallest.', R`\(v(n)\): backed-up value of node \(n\); \(c\): a child of \(n\)`],
    'l4_t1#0': ['Multiply the domain sizes: this is the size of the space that generate-and-test would have to enumerate.', R`\(V\): the set of variables; \(|\mathrm{dom}(X)|\): the number of values in the domain of \(X\)`],
    'l4_t7#0': ['Every value still in the domain of \(X\) has at least one partner value of \(Y\) that satisfies the constraint.', R`\(c(x,y)\): the constraint holds for the pair; \(\mathrm{dom}\): current domain`],
    'l4_t8#0': ['Each of the \(c\) constraints can be re-examined at most about \(d\) times per end, and each examination costs up to \(d^2\) pair checks.', R`\(c\): number of binary constraints; \(d\): size of the largest domain`],
    'l4_t17#0': ['Improving steps are always taken. A worsening step is taken with a probability that falls off exponentially with how much worse it is, and more steeply at low temperature.', R`\(h(n)\): evaluation of the current assignment; \(h(n')\): evaluation of the proposed neighbor; \(T\): temperature`],
    'l5_t3#0': ['A conclusion follows from the premises when there is no way to make the premises true and the conclusion false.', R`\(KB\): the knowledge base; \(g\): the sentence in question; a model of a set of sentences is an interpretation in which all of them are true`]
  };

  /* Acronyms and what they stand for. Full names are shown the first times one appears on any page. */
  C.acr = { CSP: 'constraint satisfaction problem', CSPs: 'constraint satisfaction problems', BFS: 'breadth-first search', DFS: 'depth-first search', KB: 'knowledge base', CNF: 'conjunctive normal form',
    HMM: 'hidden Markov model', HMMs: 'hidden Markov models', DBN: 'dynamic Bayesian network', DBNs: 'dynamic Bayesian networks', MAP: 'maximum a posteriori', MDL: 'minimum description length',
    EM: 'expectation-maximization', SGD: 'stochastic gradient descent', SVM: 'support vector machine', SVMs: 'support vector machines', ReLU: 'rectified linear unit', CNN: 'convolutional neural network', CNNs: 'convolutional neural networks', RNN: 'recurrent neural network', RNNs: 'recurrent neural networks',
    MDP: 'Markov decision process', MDPs: 'Markov decision processes', POMDP: 'partially observable Markov decision process', POMDPs: 'partially observable Markov decision processes', MCTS: 'Monte Carlo tree search', UCB: 'upper confidence bound',
    TD: 'temporal difference', DQN: 'deep Q-network', ROC: 'receiver operating characteristic', CPT: 'conditional probability table', CPTs: 'conditional probability tables', DAG: 'directed acyclic graph',
    STRIPS: 'Stanford Research Institute Problem Solver', SARSA: 'state, action, reward, state, action', GSAT: 'greedy satisfiability', SLD: 'selective linear definite-clause', VE: 'variable elimination', MEU: 'maximum expected utility', VOI: 'value of information', MLE: 'maximum likelihood estimate', RL: 'reinforcement learning', GA: 'genetic algorithm' };

  /* Exams. The Spring 2022 midterm came just after lecture 7a, so that is the default cut. The reader can change both. */
  C.exams = { mid: { name: 'Midterm', upto: 'l7a', days: 10, s22: 'June 8, 2022, one and a half hours, written' }, fin: { name: 'Final exam', upto: 'l10c', days: 14, s22: 'August 8, 2022, two and a half hours, written, covering the whole term' } };

  C.enrich = {
    l1a: { s: [[[10, 11]], [[7, 7]], [[3, 4]], [[9, 9]]], k: [
      R`Artificial intelligence studies <b>computational agents that act intelligently</b>: appropriately for their goals and circumstances, flexibly, learning from experience, and within their limits.`,
      R`The whole course is a two-by-three table: represent and reason, plan, and learn, first in a certain world and then in an uncertain one.`,
      R`In Spring 2022 graduate students were marked on four assignments (25%), a midterm (10%), a final exam (35%) and a project (30%). Check the Winter 2027 outline for the current numbers.`,
      R`New work appears at the conferences AAAI, IJCAI, NeurIPS and ICML and in the journals Artificial Intelligence, JAIR and JMLR. That is where to look for a project topic.`],
      tasks: [{ q: R`Give the four parts of "acting intelligently", and for each one name a system that satisfies it and one that does not.`, a: R`<b>Appropriate for its circumstances and goals</b>: a chess engine choosing a strong move; a random-move player does not. <b>Flexible to changing environments and goals</b>: a person replanning around a closed road; a chess engine asked to play checkers is not. <b>Learns from experience</b>: a spam filter retrained on your mail; a hand-written rule list does not. <b>Appropriate choices given perceptual and computational limits</b>: a robot that acts on a quick plan when time is short; a planner that searches for the optimum while the deadline passes does not.` }] },
    l1b: { s: [[[2, 3]], [[4, 8]], [[9, 18]], [[19, 27]], [[28, 35]]], k: [
      R`The field has two goals: the scientific one of understanding what makes intelligent behavior possible, and the engineering one of building useful intelligent systems.`,
      R`The Turing test replaces "can machines think?" with a behavioral test. ELIZA shows how far shallow tricks can go before they are found out.`,
      R`Games mark progress because their search spaces grow, from checkers (about \(5\times10^{20}\) positions) to chess to Go (beyond \(10^{360}\)), and each step needed new ideas and not only faster machines.`,
      R`Run the four criteria on any famous system. Most are superb at one narrow goal and fail on flexibility and learning.`,
      R`Evidence from patients such as Phineas Gage suggests that emotion is part of good decision making, not its opposite.`],
      tasks: [{ q: R`Why is passing the Turing test neither necessary nor sufficient for intelligence in the sense of lecture 1a?`, a: R`<b>Not sufficient</b>: the test measures conversational imitation. A program can use tricks, as ELIZA did, without acting appropriately for goals, adapting or learning. <b>Not necessary</b>: an agent can meet all four criteria (a rover that explores, adapts and learns) and still be unable to pass for a person in conversation.` }] },
    l2: { s: [[[2, 2]], [[3, 11]], [[12, 19], [21, 23]], [[20, 20]]], k: [
      R`An agent turns what it knows, has experienced, wants and observes into actions, and keeps a belief state that summarizes its past.`,
      R`State <i>what</i> is true and what is wanted, in a knowledge base, and let the agent work out <i>how</i>. The representation you choose decides what is easy to compute.`,
      R`Every method in the course is a point in a space of simplifying assumptions: flat or hierarchical, states or features or relations, certain or uncertain, goals or preferences, one agent or many.`,
      R`A solution may be optimal, satisficing, approximately optimal or probable. Decide which you need before choosing a method.`],
      tasks: [{ q: R`Place chess, poker and a household thermostat along four dimensions: what the agent can observe, how actions turn out, how many agents there are, and the planning horizon.`, a: R`<b>Chess</b>: fully observable, deterministic, two agents with opposed goals, indefinite horizon. <b>Poker</b>: partially observable (hidden cards), stochastic (the deal), several agents, indefinite horizon. <b>Thermostat</b>: it observes the one thing it needs (temperature), its effect on the room is uncertain, single agent, and no look-ahead at all: a static, purely reactive controller.` }] },
    l3: { s: [[[2, 9]], [[10, 23]], [[24, 41]], [[42, 45]], [[46, 53]]], k: [
      R`A search problem is a directed graph with arc costs, a start node and a goal test. A solution is a path, and the algorithm only ever needs a function that returns the neighbors of a node.`,
      R`One generic algorithm covers every method: keep a frontier of paths, take one off, test it, add its extensions. The rule for which path to take <i>is</i> the search strategy.`,
      R`A* orders the frontier by \(f(p) = \mathrm{cost}(p) + h(p)\). If \(h\) never overestimates, the first solution it selects is a cheapest one.`,
      R`Cycle checking is cheap and makes depth-first search stop on finite graphs. Multiple-path pruning keeps A* optimal only when the heuristic is consistent.`,
      R`When breadth-first search runs out of memory: trade time for space (iterative deepening), search from both ends, or store exact costs to the goal (dynamic programming).`],
      tasks: [
        { q: R`A graph has arcs \(S \to A\) (cost 2), \(S \to B\) (5), \(A \to B\) (2), \(A \to G\) (7), \(B \to G\) (3), with \(h(S) = 6\), \(h(A) = 4\), \(h(B) = 3\), \(h(G) = 0\). (a) Is \(h\) admissible? Is it consistent? (b) Trace A* without pruning. (c) What does greedy best-first search return?`,
          a: R`(a) True costs to the goal: \(h^*(B) = 3\), \(h^*(A) = \min(7,\ 2+3) = 5\), \(h^*(S) = \min(2+5,\ 5+3) = 7\). Every \(h\) is at most \(h^*\), so it is admissible. Checking each arc, \(6 \le 2+4\), \(6 \le 5+3\), \(4 \le 2+3\), \(4 \le 7+0\), \(3 \le 3+0\): consistent too.<br>(b) Select \(\langle S\rangle\) with \(f = 6\). Add \(\langle S,A\rangle\) with \(f = 2+4 = 6\) and \(\langle S,B\rangle\) with \(f = 5+3 = 8\). Select \(\langle S,A\rangle\). Add \(\langle S,A,B\rangle\) with \(f = 4+3 = 7\) and \(\langle S,A,G\rangle\) with \(f = 9\). Select \(\langle S,A,B\rangle\). Add \(\langle S,A,B,G\rangle\) with \(f = 7\). Select it: it ends at the goal, cost 7, which is optimal.<br>(c) Greedy looks only at \(h\): after \(S\) it selects \(\langle S,B\rangle\) (\(h = 3\)) over \(\langle S,A\rangle\) (\(h = 4\)), then \(\langle S,B,G\rangle\). It returns \(S, B, G\) with cost 8, which is not the cheapest.` },
        { q: R`A tree has branching factor 3 and its shallowest goal at depth 4. Roughly how many paths does the frontier hold at its largest for breadth-first search and for depth-first search limited to depth 4? How much more work is iterative deepening than breadth-first search?`,
          a: R`Breadth-first: all paths of length 4, about \(3^4 = 81\). Depth-first: the current path's untried siblings, about \((b-1)\,m + 1 = 2 \times 4 + 1 = 9\). Iterative deepening has depth-first's memory and does about \(\frac{b}{b-1} = 1.5\) times the work of breadth-first search.` }] },
    l4: { s: [[[2, 10]], [[11, 28]], [[29, 41]], [[42, 46]], [[47, 49]]], k: [
      R`A constraint satisfaction problem is a set of variables, a domain for each, and constraints on which combinations are allowed. Solving it means giving every variable a value without violating any constraint.`,
      R`Backtracking checks each constraint as soon as its variables are assigned. Arc consistency removes values that cannot be part of any solution, before and during the search.`,
      R`Local search works on complete assignments and repairs conflicts. It needs randomness (restarts, random steps or annealing) to escape local minima, and it can never prove that no solution exists.`,
      R`Keeping a population (beam search, genetic algorithms) lets parallel searches share what they find.`,
      R`Compare randomized algorithms by their whole runtime distribution, not by a mean or a median.`],
      tasks: [
        { q: R`Variables \(X, Y, Z\) each have domain \(\{1, 2, 3\}\), with constraints \(X < Y\) and \(Y < Z\). Make the network arc consistent. Show each deletion.`,
          a: R`Arc \(\langle X, X{<}Y\rangle\): \(X = 3\) has no larger \(Y\); delete it, leaving \(X \in \{1,2\}\). Arc \(\langle Y, X{<}Y\rangle\): \(Y = 1\) has no smaller \(X\); \(Y \in \{2,3\}\). Arc \(\langle Y, Y{<}Z\rangle\): \(Y = 3\) has no larger \(Z\); \(Y \in \{2\}\). The domain of \(Y\) changed, so re-check \(\langle X, X{<}Y\rangle\): \(X = 2\) no longer has support; \(X \in \{1\}\). Arc \(\langle Z, Y{<}Z\rangle\): \(Z\) must exceed 2; \(Z \in \{3\}\). Every domain is a single value, so \(X{=}1, Y{=}2, Z{=}3\) is the unique solution, found with no search.` },
        { q: R`In simulated annealing the current assignment has 3 conflicts and the proposed neighbor has 5. What is the probability of accepting the move at temperature \(T = 2\)? At \(T = 0.5\)? What happens at the two extremes of \(T\)?`,
          a: R`The move is worse by \(\Delta = 2\). At \(T = 2\): \(e^{-2/2} = e^{-1} \approx 0.37\). At \(T = 0.5\): \(e^{-4} \approx 0.018\). As \(T \to \infty\) every move is accepted (a random walk). As \(T \to 0\) no worsening move is accepted (greedy descent).` }] },
    l5: { s: [[[2, 4]], [[5, 21]], [[22, 39]], [[40, 52]], [[53, 55]]], k: [
      R`Write down what is true and ask what follows, in place of writing down a procedure.`,
      R`\(KB \models g\) means \(g\) is true in every model of \(KB\). It is a statement about truth, and it is the standard a correct answer has to meet.`,
      R`A proof procedure should be sound (it derives only consequences) and complete (it derives all of them). For definite clauses, both bottom-up and top-down proof are.`,
      R`Any propositional question can be settled by refutation: add the negated query, convert to clauses, and resolve until the empty clause appears.`,
      R`Individuals, relations and variables let one rule stand for many propositions.`],
      tasks: [
        { q: R`\(KB\): \(a \leftarrow b \wedge c.\ \ b \leftarrow d.\ \ c \leftarrow d.\ \ d.\ \ e \leftarrow f.\) Run the bottom-up procedure. What is the minimal model? Is \(e\) a logical consequence? Then prove \(a\) top-down.`,
          a: R`Bottom-up: \(d\) is a fact, so derive \(b\) and \(c\), then \(a\). Nothing else can be added. The minimal model makes \(a, b, c, d\) true and \(e, f\) false, so \(e\) is not a consequence. Top-down: \(\mathit{yes} \leftarrow a\); then \(\mathit{yes} \leftarrow b \wedge c\); then \(\mathit{yes} \leftarrow d \wedge c\); then \(\mathit{yes} \leftarrow c\); then \(\mathit{yes} \leftarrow d\); then \(\mathit{yes} \leftarrow\). Proved.` },
        { q: R`Show by resolution refutation that \(\{p \rightarrow q,\ q \rightarrow r,\ p\}\) entails \(r\).`,
          a: R`Clauses: \(\{\neg p, q\}\), \(\{\neg q, r\}\), \(\{p\}\), and the negated query \(\{\neg r\}\). Resolve \(\{\neg r\}\) with \(\{\neg q, r\}\) to get \(\{\neg q\}\). Resolve that with \(\{\neg p, q\}\) to get \(\{\neg p\}\). Resolve that with \(\{p\}\) to get the empty clause. The premises together with \(\neg r\) are inconsistent, so \(r\) follows.` }] },
    l6: { s: [[[2, 3]], [[4, 4]], [[5, 9]], [[10, 12]], [[13, 14]], [[15, 17]]], k: [
      R`Classical planning assumes one agent, deterministic actions, a fully observable world and a goal to achieve.`,
      R`The delivery robot's state is five features: where it is, whether it has coffee, whether Sam wants coffee, whether mail is waiting, and whether it has mail. That makes \(4 \times 2^4 = 64\) states.`,
      R`The STRIPS representation gives each action a precondition list and an effect list, and assumes everything else stays the same.`,
      R`Forward planning is graph search from the initial state. Its branching factor is the number of applicable actions, so it needs a good heuristic.`,
      R`Regression planning searches backward from the goal through subgoals, and only considers actions that achieve something the goal needs.`,
      R`With a fixed horizon, planning becomes a constraint satisfaction problem over copies of the state at each time step.`],
      tasks: [{ q: R`The robot is in the lab without coffee, and Sam wants coffee. Going clockwise the locations are coffee shop, office, lab, mail room. Find a shortest plan for the goal \([\neg\mathit{swc}]\), and say what forward planning and regression planning would each consider first.`,
        a: R`A shortest plan has five actions, for example: move clockwise to the mail room, move clockwise to the coffee shop, pick up coffee, move clockwise to the office, deliver coffee. (Going counter-clockwise through the office to the coffee shop is equally short.) Forward planning starts from the lab and considers every applicable action: the two moves. Regression planning starts from \([\neg\mathit{swc}]\) and considers only the one action that achieves it, deliver coffee, which gives the subgoal \([\mathit{off}, \mathit{rhc}]\).` }] },
    l7a: { s: [[[2, 7]], [[8, 9]], [[10, 20]], [[21, 43]], [[44, 49]]], k: [
      R`Learning is getting better at a task from experience, and it is judged on cases the learner has not seen.`,
      R`Without a bias, a preference among hypotheses that fit the data equally well, a learner cannot generalize at all.`,
      R`Choose the error measure to match what mistakes cost: squared error, absolute error, log loss, or precision and recall.`,
      R`A decision tree is grown greedily: at each node, split on the feature with the largest information gain, the biggest expected drop in entropy.`,
      R`A model can fit the training data too well. Hold data out, penalize complexity, and prefer simpler models.`],
      tasks: [
        { q: R`A node holds 8 examples, 4 positive and 4 negative. Feature \(A\) splits them into \(\{3+, 1-\}\) and \(\{1+, 3-\}\). Feature \(B\) splits them into \(\{4+, 2-\}\) and \(\{0+, 2-\}\). Which feature has the larger information gain?`,
          a: R`The node's entropy is 1 bit. For \(A\), each child has entropy \(H(\tfrac34, \tfrac14) = 0.811\), so the gain is \(1 - 0.811 = 0.189\). For \(B\), the first child has entropy \(H(\tfrac23, \tfrac13) = 0.918\) and holds 6 of the 8 examples, and the second is pure, so the expected entropy is \(\tfrac68 \times 0.918 = 0.689\) and the gain is \(0.311\). Split on \(B\).` },
        { q: R`Of 100 emails, 30 are spam. A filter flags 25, of which 20 are spam. Compute its precision, recall, specificity and false-positive rate.`,
          a: R`True positives 20, false positives 5, false negatives 10, true negatives 65. Precision \(= 20/25 = 0.80\). Recall \(= 20/30 = 0.67\). Specificity \(= 65/70 = 0.93\). False-positive rate \(= 5/70 = 0.07\).` }] },
    l8a: { s: [[[2, 12]], [[16, 19], [42, 43]], [[13, 15], [20, 20], [24, 26]], [[21, 23], [27, 31]], [[32, 41]], [[44, 75]]], k: [
      R`Probability measures an agent's degree of belief. Evidence changes beliefs by conditioning.`,
      R`The product rule, the sum rule and Bayes' rule are all there is. Everything later in the course is these three, applied cleverly.`,
      R`Conditional independence is what makes large models possible: it lets a joint distribution be stored as a few small tables.`,
      R`A Bayesian network is a directed acyclic graph plus one conditional probability table per node. The joint distribution is the product of the tables.`,
      R`Evidence in the middle of a chain, or at a common cause, blocks dependence. Evidence at a common effect creates it.`,
      R`Variable elimination answers a query by summing out the hidden variables one at a time, multiplying only the tables that mention each.`],
      tasks: [
        { q: R`A disease has prior probability 0.02. A test detects it with probability 0.95 and gives a false positive with probability 0.10. What is the probability of disease after one positive test? After two independent positive tests?`,
          a: R`One test: \(\dfrac{0.95 \times 0.02}{0.95 \times 0.02 + 0.10 \times 0.98} = \dfrac{0.019}{0.117} = 0.16\). Two tests: \(\dfrac{0.02 \times 0.95^2}{0.02 \times 0.95^2 + 0.98 \times 0.10^2} = \dfrac{0.01805}{0.02785} = 0.65\).` },
        { q: R`In the chain \(A \to B \to C\): \(P(a) = 0.3\); \(P(b \mid a) = 0.8\), \(P(b \mid \neg a) = 0.1\); \(P(c \mid b) = 0.9\), \(P(c \mid \neg b) = 0.2\). Compute \(P(c)\) by eliminating \(A\) and then \(B\). Then compute \(P(a \mid c)\).`,
          a: R`Eliminate \(A\): \(P(b) = 0.3 \times 0.8 + 0.7 \times 0.1 = 0.31\). Eliminate \(B\): \(P(c) = 0.31 \times 0.9 + 0.69 \times 0.2 = 0.417\). For the second part, \(P(c \mid a) = 0.8 \times 0.9 + 0.2 \times 0.2 = 0.76\), so \(P(a \mid c) = \dfrac{0.76 \times 0.3}{0.417} = 0.55\).` },
        { q: R`A network has arcs \(A \to C\), \(B \to C\), \(C \to D\) and \(A \to E\). Which of these hold? (i) \(A\) is independent of \(B\). (ii) \(A\) is independent of \(B\) given \(D\). (iii) \(E\) is independent of \(B\) given \(C\). (iv) \(E\) is independent of \(D\) given \(A\).`,
          a: R`(i) True: the only path meets head-to-head at \(C\), and neither \(C\) nor its descendant \(D\) is observed. (ii) False: \(D\) is a descendant of the common effect \(C\), so observing it opens the path. (iii) False: the path \(E \leftarrow A \to C \leftarrow B\) is open at \(A\) (a common cause that is not observed) and at \(C\) (a common effect that is observed). (iv) True: \(A\) is a common cause on the only path, and it is observed.` }] },
    l8b: { s: [[[2, 5], [9, 9]], [[6, 8], [10, 15]], [[16, 35]], [[36, 44]]], k: [
      R`A Markov chain assumes the next state depends only on the current one. A hidden Markov model adds a noisy observation of each state.`,
      R`Filtering keeps a belief over the current state: predict with the transition model, weight by the observation, normalize.`,
      R`When exact inference is too expensive, sample. The error of a sample average falls like \(1/\sqrt{n}\), whatever the size of the network.`,
      R`A particle filter is likelihood weighting run forward in time, with resampling to keep the particles where the probability is.`],
      tasks: [
        { q: R`A two-state model: it rains today with probability 0.7 if it rained yesterday and 0.3 otherwise, and \(P(\text{rain}_0) = 0.5\). You see an umbrella with probability 0.9 on a rainy day and 0.2 on a dry day. You see an umbrella on day 1 and again on day 2. What is \(P(\text{rain}_2)\) given both observations?`,
          a: R`Day 1. Predict: \(0.5 \times 0.7 + 0.5 \times 0.3 = 0.5\). Weight by the observation: rain \(0.5 \times 0.9 = 0.45\), dry \(0.5 \times 0.2 = 0.10\). Normalize: \(0.818\) and \(0.182\). Day 2. Predict: \(0.818 \times 0.7 + 0.182 \times 0.3 = 0.627\). Weight: rain \(0.627 \times 0.9 = 0.565\), dry \(0.373 \times 0.2 = 0.075\). Normalize: \(P(\text{rain}_2) = 0.883\).` },
        { q: R`Using Hoeffding's inequality, how many samples guarantee an estimate within 0.05 of the true probability with 99% confidence?`,
          a: R`\(n \ge \dfrac{\ln(2/\delta)}{2\epsilon^2} = \dfrac{\ln 200}{2 \times 0.0025} = \dfrac{5.30}{0.005} = 1059.7\), so 1,060 samples.` }] },
    l9a: { s: [[[2, 10]], [[11, 15]], [[16, 17]], [[18, 22]], [[23, 27]]], k: [
      R`Bayesian learning does not pick a hypothesis. It keeps a posterior over all of them and predicts with the weighted average.`,
      R`Picking the single most probable hypothesis, or the best-fitting one, is cheaper. The price is overfitting when data is scarce.`,
      R`A Beta prior on an unknown probability works as imagined counts: data adds to them, and the posterior stays in the same family.`,
      R`Naive Bayes assumes the features are independent given the class, which reduces learning to counting.`,
      R`Averaging over a model's parameters automatically penalizes flexible models: Occam's razor falls out of probability theory.`],
      tasks: [
        { q: R`In the candy example the prior over the five bags (0%, 25%, 50%, 75%, 100% lime) is \((0.1, 0.2, 0.4, 0.2, 0.1)\). Two limes are drawn. Give the posterior and the probability that the third candy is lime.`,
          a: R`Prior times likelihood: \(0\), \(0.2 \times 0.0625 = 0.0125\), \(0.4 \times 0.25 = 0.1\), \(0.2 \times 0.5625 = 0.1125\), \(0.1 \times 1 = 0.1\). The sum is 0.325, so the posterior is \((0,\ 0.038,\ 0.308,\ 0.346,\ 0.308)\). Prediction: \(0.038 \times 0.25 + 0.308 \times 0.5 + 0.346 \times 0.75 + 0.308 \times 1 = 0.73\).` },
        { q: R`Ten emails: 4 spam and 6 not. The word "free" is in 3 spam and 1 non-spam email. The word "meeting" is in 0 spam and 3 non-spam emails. Classify an email that contains both words, using naive Bayes with the Laplace correction on the word probabilities.`,
          a: R`\(P(\text{free} \mid \text{spam}) = \frac{3+1}{4+2} = 0.667\) and \(P(\text{meeting} \mid \text{spam}) = \frac{0+1}{4+2} = 0.167\). For non-spam: \(\frac{1+1}{6+2} = 0.25\) and \(\frac{3+1}{6+2} = 0.5\). Scores: spam \(0.4 \times 0.667 \times 0.167 = 0.044\), non-spam \(0.6 \times 0.25 \times 0.5 = 0.075\). Normalized: 0.37 against 0.63, so not spam. Without the correction the spam score would be exactly zero, because "meeting" never appeared in spam.` }] },
    l9b: { s: [[[2, 5]], [[6, 7]], [[8, 13]], [[14, 20]], [[21, 30]], [[31, 31]]], k: [
      R`Linear regression fits a weighted sum of the inputs by minimizing squared error, and has a closed-form solution.`,
      R`Gradient descent improves the weights step by step, using all the examples, one example, or a small batch at a time.`,
      R`Passing the linear sum through a sigmoid gives a probability. The decision boundary is still a straight line.`,
      R`A kernel lets a linear method work in a much richer feature space without building it. A support vector machine picks the separating boundary with the widest margin.`,
      R`A neural network learns its own features in hidden layers. Backpropagation is the chain rule, organized so that all the gradients cost about one extra pass.`,
      R`Averaging many varied models reduces variance. Training them in sequence on each other's mistakes reduces bias.`],
      tasks: [
        { q: R`Linear regression with weights \(w_0 = 0\), \(w_1 = 1\) and learning rate \(\eta = 0.1\). One example arrives with \(x = 2\) and \(y = 5\). Apply one incremental gradient descent step.`,
          a: R`Prediction \(= 0 + 1 \times 2 = 2\), so the error is \(\delta = 5 - 2 = 3\). \(w_0 \leftarrow 0 + 0.1 \times 3 \times 1 = 0.3\) and \(w_1 \leftarrow 1 + 0.1 \times 3 \times 2 = 1.6\). The new prediction is \(0.3 + 3.2 = 3.5\), closer to 5.` },
        { q: R`Show that exclusive-or of two binary inputs is not linearly separable, and that it becomes separable when the feature \(x_1 x_2\) is added.`,
          a: R`Suppose \(w_0 + w_1x_1 + w_2x_2\) is positive at \((1,0)\) and \((0,1)\) and negative at \((0,0)\) and \((1,1)\). Adding the two positive conditions gives \(2w_0 + w_1 + w_2 > 0\). Subtracting the \((1,1)\) condition, \(w_0 + w_1 + w_2 < 0\), gives \(w_0 > 0\), which contradicts the \((0,0)\) condition \(w_0 < 0\). With the extra feature, \(x_1 + x_2 - 2x_1x_2 - 0.5\) is \(+0.5\) at the two true cases and \(-0.5\) at the two false ones.` }] },
    l9c: { s: [[[2, 7]], [[8, 8]], [[10, 10]], [[9, 9], [11, 17]], [[18, 19]]], k: [
      R`Real data has variables that are never observed and values that are missing, and <i>why</i> a value is missing matters.`,
      R`With hidden variables the likelihood has a sum inside the logarithm, so it no longer splits into independent counting problems.`,
      R`k-means alternates two steps, assign each example to the nearest mean and recompute the means. Each step can only lower the total squared distance.`,
      R`Expectation-maximization fills in the hidden values with probabilities, re-estimates the parameters from the resulting expected counts, and repeats. The likelihood never goes down.`,
      R`The graph itself can be learned, by scoring candidate structures with a penalty for size, or by testing for independence.`],
      tasks: [{ q: R`Two coins: coin A lands heads with probability 0.6 and coin B with probability 0.4 (your current estimates). A coin is chosen with equal probability and tossed three times, giving three heads. Carry out the expectation step for this batch.`,
        a: R`\(P(\text{HHH} \mid A) = 0.6^3 = 0.216\) and \(P(\text{HHH} \mid B) = 0.4^3 = 0.064\). The posterior that the coin was A is \(\dfrac{0.216}{0.216 + 0.064} = 0.77\). So this batch contributes \(3 \times 0.77 = 2.31\) expected heads to coin A and \(0.69\) to coin B. The maximization step would then re-estimate each coin's bias from all such expected counts.` }] },
    l10a: { s: [[[3, 9]], [[10, 14]], [[15, 19]], [[20, 23]], [[24, 33]]], k: [
      R`If preferences over lotteries obey six rationality axioms, they can be summarized by a utility function, and a lottery is worth its expected utility.`,
      R`People systematically depart from expected-utility maximization: they treat gains and losses differently, and they care about fairness.`,
      R`For a single decision, compute the expected utility of each option and take the largest.`,
      R`A decision network adds decision nodes and a utility node to a Bayesian network. The arcs into a decision show what is known when it is made.`,
      R`A policy says what to do for every possible observation. The best one is found by eliminating variables, maximizing at the decisions.`],
      tasks: [
        { q: R`Your utility for money is \(u(x) = \sqrt{x}\). What is the expected utility of a coin flip between $100 and $0? What sure amount is worth the same to you, and what does that say about your attitude to risk?`,
          a: R`Expected utility \(= 0.5 \times 10 + 0.5 \times 0 = 5\). The sure amount with utility 5 is $25. The gamble's expected money value is $50, and you would trade it for $25: you are risk-averse, which is what a concave utility function means.` },
        { q: R`Delivery robot: an accident has probability 0.2 on the short route and 0.01 on the long one. Utilities: long, accident, pads 30; long, no accident, pads 75; long, accident, no pads 0; long, no accident, no pads 80; short, accident, pads 35; short, no accident, pads 95; short, accident, no pads 3; short, no accident, no pads 100. Which decision is best?`,
          a: R`Long with pads: \(0.01 \times 30 + 0.99 \times 75 = 74.55\). Long without: \(0.99 \times 80 = 79.2\). Short with pads: \(0.2 \times 35 + 0.8 \times 95 = 83\). Short without: \(0.2 \times 3 + 0.8 \times 100 = 80.6\). Take the short route wearing pads.` }] },
    l10b: { s: [[[2, 10]], [[11, 11]], [[12, 14]], [[15, 23]], [[24, 30]], [[31, 44]]], k: [
      R`A Markov decision process is states, actions, a transition model and rewards. The agent sees the state, and the answer is a policy, not a plan.`,
      R`Discounting by \(\gamma\) at each step turns an endless stream of rewards into a finite number and prefers rewards that come sooner.`,
      R`The value of a state under a policy is the expected immediate reward plus the discounted value of the next state.`,
      R`Value iteration applies the Bellman update to every state until nothing changes. Each sweep shrinks the error by a factor of \(\gamma\).`,
      R`Describing the state by features keeps the model small even when the number of states is huge.`,
      R`When the state is hidden, plan over beliefs: probability distributions over states, updated like a filter.`],
      tasks: [
        { q: R`Two states and \(\gamma = 0.5\). In state \(A\): "stay" pays 1 and remains in \(A\); "go" pays 0 and moves to \(B\). In state \(B\): "stay" pays 3 and remains in \(B\). Find \(V^*\) and the optimal policy.`,
          a: R`\(V^*(B) = 3 + 0.5\,V^*(B)\), so \(V^*(B) = 6\). In \(A\): going is worth \(0 + 0.5 \times 6 = 3\). Staying forever is worth \(1/(1 - 0.5) = 2\), and staying once before going is worth \(1 + 0.5 \times 3 = 2.5\). So \(V^*(A) = 3\) and the optimal policy goes to \(B\) at once.` },
        { q: R`With \(\gamma = 0.9\), how small must the change between two sweeps of value iteration be to guarantee the values are within 0.01 of optimal? If the initial error is at most 10, how many sweeps reduce it below 0.01?`,
          a: R`Stop when the largest change is below \(\dfrac{\epsilon(1-\gamma)}{\gamma} = \dfrac{0.01 \times 0.1}{0.9} = 0.0011\). The error after \(k\) sweeps is at most \(0.9^k \times 10\), which is below 0.01 once \(k > \dfrac{\ln 0.001}{\ln 0.9} = 65.6\): 66 sweeps.` }] },
    l10c: { s: [[[2, 6]], [[7, 8]], [[9, 11]], [[12, 17]], [[21, 22]], [[18, 20]], [[23, 35]]], k: [
      R`Reinforcement learning is a Markov decision process with the model taken away. The agent has to learn what to do from the rewards it experiences.`,
      R`A running average can be updated one sample at a time: new estimate = old estimate + step size × (sample − old estimate).`,
      R`Q-learning applies that update to a sampled Bellman target, \(r + \gamma\max_{a'}Q[s', a']\), and needs no model.`,
      R`An agent must sometimes try actions that look worse, or it will never discover that they are better.`,
      R`Q-learning learns the value of the best policy while exploring. SARSA learns the value of the policy it actually follows, exploration included.`,
      R`If experience is expensive, learn the transition and reward model from it and plan with that.`,
      R`For large problems, represent the value function by a function with parameters. Deep Q-networks add experience replay and a target network to keep the learning stable.`],
      tasks: [
        { q: R`\(Q[s, a] = 1\), the reward is 2, \(\gamma = 0.9\) and the step size is 0.5. In the next state, \(Q[s', \mathit{left}] = 4\) and \(Q[s', \mathit{right}] = 0\), and the exploring agent happens to choose \(\mathit{right}\). Give the new \(Q[s, a]\) under Q-learning and under SARSA.`,
          a: R`Q-learning uses the best next action: target \(2 + 0.9 \times 4 = 5.6\), new value \(1 + 0.5\,(5.6 - 1) = 3.3\). SARSA uses the action actually taken: target \(2 + 0.9 \times 0 = 2\), new value \(1 + 0.5\,(2 - 1) = 1.5\).` },
        { q: R`An agent has values \(Q = (1, 2, 3)\) for three actions. Give the action probabilities under softmax exploration with temperature 1, and under \(\varepsilon\)-greedy with \(\varepsilon = 0.3\).`,
          a: R`Softmax: \(e^1 = 2.72\), \(e^2 = 7.39\), \(e^3 = 20.09\), sum 30.19, so the probabilities are \(0.09, 0.24, 0.67\). \(\varepsilon\)-greedy: the best action gets \(0.7 + 0.3/3 = 0.8\) and each of the others \(0.1\).` }] }
  };
})();
