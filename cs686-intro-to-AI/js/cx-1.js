/* Concept details, part 1 (lectures 1a to 5). Each entry extends the term with the same key in the lecture notes:
   g topic, w weight 1-3, b textbook sections (2nd ed.), s symbol (TeX), d short definition with typeset math,
   f formal statement, e equations [[label, TeX]], x a small example, r related terms (by name or key), al other names. */
(function () {
  'use strict';
  var C = window.C, R = String.raw;
  C.cx = C.cx || {};
  C.topics = [
    ['ai', 'What AI is', 'intro'], ['agents', 'Agents and the design space', 'drep'], ['search', 'Graph search', 'drep'], ['csp', 'Constraint satisfaction', 'drep'],
    ['local', 'Local and population search', 'drep'], ['logic', 'Logic and proof', 'drep'], ['plan', 'Deterministic planning', 'dplan'], ['learn', 'Learning from examples', 'dlearn'],
    ['trees', 'Decision trees and information', 'dlearn'], ['prob', 'Probability', 'urep'], ['bn', 'Bayesian networks', 'urep'], ['time', 'Models over time', 'urep'], ['mc', 'Sampling', 'urep'],
    ['bayes', 'Bayesian learning', 'ulearn'], ['nn', 'Linear models and neural networks', 'ulearn'], ['em', 'Unsupervised learning and EM', 'ulearn'],
    ['util', 'Utility and decisions', 'uplan'], ['mdp', 'Markov decision processes', 'uplan'], ['rl', 'Reinforcement learning', 'uplan']
  ];
  function X(lid, i, o) { C.cx[lid + '_t' + i] = o; }

  /* ---------- 1a Introduction ---------- */
  X('l1a', 0, { g: 'ai', w: 3, b: ['1.1'],
    f: R`An <b>agent</b> is something that acts in an environment. It is <b>computational</b> when its decisions can be explained in terms of computation: each decision can be broken down into primitive operations that a physical device could carry out.`,
    x: R`A thermostat, a chess program, a delivery robot and a person are all agents. The first three are plainly computational. The working hypothesis of AI is that the reasoning of the fourth is too.`,
    r: ['Agent', 'Acting intelligently', 'Physical symbol system hypothesis'] });
  X('l1a', 1, { g: 'ai', w: 3, b: ['1.1'],
    f: R`An agent acts intelligently when (1) what it does is appropriate for its circumstances and its goals, (2) it is flexible to changing environments and changing goals, (3) it learns from experience, and (4) it makes appropriate choices given its perceptual and computational limitations.`,
    x: R`A route planner that finds the shortest path but cannot cope with a closed road meets the first criterion and fails the second.`,
    r: ['Computational agent', 'Bounded rationality', 'Turing test'] });
  X('l1a', 2, { g: 'ai', w: 1, b: ['1.1'],
    f: R`The scientific goal is to understand the principles that make intelligent behavior possible in natural or artificial systems (analysis). The engineering goal is to design and build useful intelligent artifacts (synthesis).`,
    r: ['Computational agent'] });

  /* ---------- 1b What is AI? ---------- */
  X('l1b', 0, { g: 'ai', w: 2, b: ['1.1'], al: ['imitation game'],
    f: R`Turing's imitation game (1950): an interrogator converses by text with a hidden person and a hidden machine. The machine passes if the interrogator cannot reliably tell which is which. It is a purely behavioral test: it says nothing about how the behavior is produced.`,
    x: R`ELIZA fooled some users for a few exchanges by turning their statements into questions. Sustained probing exposes it.`,
    r: ['ELIZA', 'Chinese room', 'Acting intelligently'] });
  X('l1b', 1, { g: 'ai', w: 1, b: ['1.2'],
    x: R`User: "I am unhappy." ELIZA: "Why do you say you are unhappy?" A keyword pattern and a canned transformation, with no model of meaning.`,
    r: ['Turing test', 'Micro-world'] });
  X('l1b', 2, { g: 'ai', w: 1, b: ['1.2'],
    x: R`SHRDLU (Winograd) answered questions and moved blocks in a simulated table-top world. Its methods did not scale beyond that world.`,
    r: ['ELIZA', 'Level of abstraction'] });
  X('l1b', 3, { g: 'ai', w: 1, b: [], s: R`u_1(o) + u_2(o) = 0`,
    f: R`A two-player game in which the utilities satisfy \(u_1(o) + u_2(o) = 0\) for every outcome \(o\). One number per outcome then describes both players, which is what makes minimax work.`,
    x: R`Chess scored \(+1\) for a win, \(0\) for a draw and \(-1\) for a loss.`,
    r: ['Minimax', 'Imperfect information'] });
  X('l1b', 4, { g: 'ai', w: 1, b: [],
    x: R`In poker you do not see the other hands, so one observation is consistent with many states. Chess and Go are perfect-information games.`,
    r: ['Partially observable', 'Zero-sum game', 'POMDP'] });
  X('l1b', 5, { g: 'ai', w: 1, b: [],
    x: R`A tutoring system that detects frustration from a student's face and slows down.`,
    r: ['Somatic marker'] });
  X('l1b', 6, { g: 'ai', w: 1, b: [],
    x: R`Damasio's patients with damage to emotion-related brain areas scored normally on reasoning tests yet made poor real-life decisions.`,
    r: ['Affective computing', 'Bounded rationality'] });

  /* ---------- 2 Agents and Abstraction ---------- */
  X('l2', 0, { g: 'agents', w: 3, b: ['1.3', '2.1', '2.2'],
    f: R`An agent takes in prior knowledge, past experience, goals or preferences, and observations, and produces actions. Inside, a <b>belief state</b> \(s_t\) summarizes the history of percepts \(p_t\), and a command function picks the action \(c_t\).`,
    e: [['Belief-state update', R`s_{t+1} = \mathrm{remember}(s_t, p_t)`], ['Command', R`c_t = \mathrm{command}(s_t, p_t)`]],
    x: R`Delivery robot: it knows the building map (prior knowledge), has learned which corridors are slow (experience), must deliver coffee (goal), sees an obstacle (observation) and turns left (action).`,
    r: ['Belief state', 'Computational agent', 'Hierarchical control'] });
  X('l2', 1, { g: 'agents', w: 2, b: ['2.2'], s: R`s_t`,
    f: R`The state \(s_t\) of the agent's memory at time \(t\). It is updated from the previous belief state and the current percept, \(s_{t+1} = \mathrm{remember}(s_t, p_t)\), so it is everything the agent retains of its history.`,
    x: R`A thermostat's belief state is one bit (heater on or off). A robot's might be a probability distribution over where it is.`,
    r: ['Agent', 'Belief state (POMDP)', 'Filtering'] });
  X('l2', 2, { g: 'agents', w: 2, b: ['1.4', '2.4'], s: R`KB`,
    f: R`The stored, usually symbolic, representation of what the agent knows. It is built offline from prior knowledge and from learning, and used online together with observations to decide what to do.`,
    x: R`For a diagnostic assistant: rules linking diseases to symptoms, plus this patient's test results.`,
    r: ['l5_t0', 'Level of abstraction', 'Agent'] });
  X('l2', 3, { g: 'agents', w: 2, b: ['1.4'],
    x: R`For the delivery robot, a high level is "go to the lab" and a low level is "set the left wheel motor to 3 volts". Planning at the high level is tractable. Executing needs the low level.`,
    r: ['Hierarchical control', 'Knowledge base', 'Relaxed problem'] });
  X('l2', 4, { g: 'agents', w: 1, b: ['1.4'],
    f: R`Newell and Simon (1976): a physical symbol system has the necessary and sufficient means for general intelligent action. A symbol is a physical pattern that can be manipulated. The system creates, copies, modifies and destroys symbols.`,
    r: ['Chinese room', 'Computational agent'] });
  X('l2', 5, { g: 'agents', w: 1, b: [],
    x: R`A person who knows no Chinese follows a rule book to answer Chinese questions. The answers are fluent, and Searle says nobody in the room understands. The best-known reply is that the whole system, not the person, does the understanding.`,
    r: ['Physical symbol system hypothesis', 'Turing test'] });
  X('l2', 6, { g: 'agents', w: 2, b: ['1.5'],
    f: R`Static: the future is not considered. Finite: a fixed number of steps. Indefinite: a finite but unknown number of steps. Infinite: it goes on forever, so rewards must be discounted or averaged.`,
    x: R`One move of tic-tac-toe ahead is finite horizon. "Deliver coffee, however many steps it takes" is indefinite.`,
    r: ['Discount factor', 'l6_t12', 'Markov decision process'] });
  X('l2', 7, { g: 'agents', w: 2, b: ['1.5'],
    x: R`Chess: the board is the whole state.`,
    r: ['Partially observable', 'Markov decision process'] });
  X('l2', 8, { g: 'agents', w: 2, b: ['1.5'],
    x: R`A robot with a noisy door sensor: many locations fit "I see a door".`,
    r: ['Fully observable', 'Hidden Markov model', 'POMDP', 'Belief state (POMDP)'] });
  X('l2', 9, { g: 'agents', w: 2, b: ['1.5'], s: R`s' = f(s, a)`,
    f: R`The next state is a function of the current state and the action: \(s' = f(s, a)\).`,
    x: R`In the planning lecture, "pick up coffee" in the coffee shop always results in the robot holding coffee.`,
    r: ['Stochastic dynamics', 'State space', 'STRIPS'] });
  X('l2', 10, { g: 'agents', w: 2, b: ['1.5'], s: R`P(s' \mid s, a)`,
    f: R`The next state is a random variable with distribution \(P(s' \mid s, a)\).`,
    x: R`The grid-world robot moves the intended way with probability 0.7 and each other way with probability 0.1.`,
    r: ['Deterministic dynamics', 'Transition model', 'Markov decision process'] });
  X('l2', 11, { g: 'agents', w: 1, b: ['1.5'],
    x: R`"Sam has coffee."`, r: ['Maintenance goal', 'Utility', 'Plan'] });
  X('l2', 12, { g: 'agents', w: 1, b: ['1.5'],
    x: R`"Never run out of battery." "Stay out of the stairwell."`, r: ['Achievement goal'] });
  X('l2', 13, { g: 'agents', w: 1, b: ['1.4'],
    f: R`Four kinds of solution: <b>optimal</b> (best by the quality measure), <b>satisficing</b> (good enough), <b>approximately optimal</b> (within a stated bound of the best), and <b>probable</b> (likely to be a solution).`,
    x: R`"Any route under ten minutes" asks for a satisficing solution. "The shortest route" asks for an optimal one.`,
    r: ['Bounded rationality'] });
  X('l2', 14, { g: 'agents', w: 2, b: ['1.5'],
    x: R`A chess program with one minute per move plays the best move it can find in a minute, not the best move.`,
    r: ['Satisficing solution', 'Acting intelligently'] });
  X('l2', 15, { g: 'agents', w: 2, b: ['2.3'],
    x: R`Delivery robot: the top layer plans a sequence of rooms, the middle layer steers toward the next target position, and the bottom layer avoids obstacles and drives the motors. Each layer sees the one below as a simpler virtual body.`,
    r: ['Agent', 'Level of abstraction'] });

  /* ---------- 3 States and Searching ---------- */
  X('l3', 0, { g: 'search', w: 3, b: ['3.2', '3.3'],
    f: R`A state-space problem has a set of states, a start state, the actions available in each state, the state each action leads to, a goal test and a cost per action. As a directed graph: nodes are states, arcs are actions, and a solution is a path from the start node to a goal node.`,
    e: [['Cost of a path', R`\mathrm{cost}(\langle n_0,\dots,n_k\rangle)=\sum_{i=1}^{k}\mathrm{cost}(\langle n_{i-1},n_i\rangle)`]],
    x: R`Delivery robot: nodes are locations, arcs are corridors, cost is distance. Coin game: a state is the tuple (x, y, fuel, coins held).`,
    r: ['Frontier', 'Branching factor', 'Forward planning'] });
  X('l3', 1, { g: 'search', w: 3, b: ['3.4'],
    f: R`At every step the frontier separates the explored nodes from the unexplored ones: every path from the start to an unexplored node passes through the end of some frontier path. The search strategy is exactly the rule for which frontier path to extend next.`,
    x: R`Start \(S\) with neighbors \(A\) and \(B\): after \(\langle S\rangle\) is expanded the frontier is \(\{\langle S, A\rangle, \langle S, B\rangle\}\).`,
    r: ['Depth-first search', 'Breadth-first search', 'A* search', 'State space'] });
  X('l3', 2, { g: 'search', w: 2, b: ['3.3'], s: R`b`,
    f: R`The forward branching factor of a node is its number of outgoing arcs; the backward branching factor is its number of incoming arcs. With a uniform forward branching factor \(b\) there are \(b^n\) paths of \(n\) arcs from a node.`,
    e: [['Paths of n arcs', R`b^{\,n}`]],
    x: R`\(b = 2\) gives 1,024 paths of length 10. \(b = 3\) gives 59,049.`,
    r: ['Breadth-first search', 'Iterative deepening', 'Bidirectional search'] });
  X('l3', 3, { g: 'search', w: 3, b: ['3.5'], al: ['DFS'],
    f: R`The frontier is a stack (last in, first out). With maximum path length \(m\) and branching factor \(b\) it needs space \(O(bm)\) and time \(O(b^m)\). It may not halt on infinite graphs or graphs with cycles, and the solution found need not be the shortest.`,
    e: [['Space', R`O(b\,m)`], ['Time', R`O(b^{m})`]],
    x: R`On a tree with children taken left to right, it goes all the way down the leftmost branch before trying anything else.`,
    r: ['Breadth-first search', 'Cycle checking', 'Iterative deepening', 'Backtracking search'] });
  X('l3', 4, { g: 'search', w: 3, b: ['3.5'], al: ['BFS'],
    f: R`The frontier is a queue (first in, first out). It finds a solution with the fewest arcs. If the shallowest solution has \(n\) arcs, time and space are both \(O(b^n)\).`,
    e: [['Time and space', R`O(b^{n})`]],
    x: R`From \(S\) it tries every path of one arc, then every path of two arcs, and so on.`,
    r: ['Depth-first search', 'Lowest-cost-first search', 'Multiple-path pruning', 'Iterative deepening'] });
  X('l3', 5, { g: 'search', w: 2, b: ['3.5'], al: ['uniform-cost search', 'Dijkstra'], s: R`\mathrm{cost}(p)`,
    f: R`The frontier is a priority queue ordered by \(\mathrm{cost}(p)\). If arc costs are at least some \(\epsilon > 0\) and the branching factor is finite, the first path to a goal that it selects is a least-cost path.`,
    x: R`With arcs \(S\!\to\!A\) of cost 1, \(S\!\to\!B\) of cost 4 and \(A\!\to\!B\) of cost 2, it selects \(\langle S, A\rangle\) (cost 1), then \(\langle S, A, B\rangle\) (cost 3), before \(\langle S, B\rangle\) (cost 4).`,
    r: ['A* search', 'Breadth-first search', 'Dynamic programming'] });
  X('l3', 6, { g: 'search', w: 3, b: ['3.6'], s: R`h(n)`,
    d: R`\(h(n)\): a cheap estimate of the cost from \(n\) to the nearest goal.`,
    f: R`A function \(h\) from nodes to non-negative reals, where \(h(n)\) estimates the cost of a least-cost path from \(n\) to a goal. For a path \(p\), \(h(p)\) means \(h\) of its last node. It must use only information that is easy to compute for a node.`,
    x: R`Straight-line distance to the goal for route finding. Manhattan distance on a grid. The number of misplaced tiles in the 8-puzzle.`,
    r: ['Admissible heuristic', 'Consistent heuristic', 'Greedy best-first search', 'A* search', 'Relaxed problem'] });
  X('l3', 7, { g: 'search', w: 3, b: ['3.6'], s: R`h(n) \le h^*(n)`,
    f: R`\(h\) is admissible if \(0 \le h(n) \le h^*(n)\) for every node \(n\), where \(h^*(n)\) is the cost of a least-cost path from \(n\) to a goal.`,
    e: [['Admissibility', R`0 \le h(n) \le h^*(n)\quad\text{for all } n`]],
    x: R`Straight-line distance never exceeds road distance, so it is admissible. Twice the straight-line distance is not.`,
    r: ['Consistent heuristic', 'A* search', 'Relaxed problem'] });
  X('l3', 8, { g: 'search', w: 2, b: ['3.6'], s: R`h(p)`,
    f: R`The frontier is a priority queue ordered by \(h\) alone. It ignores the cost already paid, so it is neither optimal nor guaranteed to halt.`,
    x: R`On the lecture's \(S, A, B, C, G\) graph it returns \(S\!-\!A\!-\!C\!-\!G\), which is not the cheapest path.`,
    r: ['A* search', 'Heuristic function', 'Lowest-cost-first search'] });
  X('l3', 9, { g: 'search', w: 3, b: ['3.6'], s: R`f(p) = \mathrm{cost}(p) + h(p)`,
    d: R`Extends the frontier path with the smallest \(f(p) = \mathrm{cost}(p) + h(p)\).`,
    f: R`The frontier is a priority queue ordered by \(f(p) = \mathrm{cost}(p) + h(p)\): the cost so far plus the estimated cost to go, which estimates the total cost of the best solution through \(p\). A* is admissible (its first solution is optimal) if the branching factor is finite, arc costs are bounded below by some \(\epsilon > 0\), and \(h\) is admissible.`,
    e: [['Evaluation function', R`f(p) = \mathrm{cost}(p) + h(p)`]],
    x: R`Start \(S\) with \(h(S) = 6\): \(f(\langle S\rangle) = 0 + 6 = 6\). After moving to \(A\) at cost 1 with \(h(A) = 5\): \(f = 1 + 5 = 6\).`,
    r: ['Admissible heuristic', 'Consistent heuristic', 'Multiple-path pruning', 'Lowest-cost-first search', 'Greedy best-first search'] });
  X('l3', 10, { g: 'search', w: 2, b: ['3.7'], al: ['monotone restriction', 'monotone heuristic'], s: R`h(n) \le \mathrm{cost}(n, n') + h(n')`,
    d: R`Also called monotone: \(h(n) \le \mathrm{cost}(n, n') + h(n')\) for every arc. Implies admissible.`,
    f: R`\(h\) satisfies the monotone restriction if \(h(n) \le \mathrm{cost}(n, n') + h(n')\) for every arc \(\langle n, n'\rangle\), with \(h = 0\) at goals. Then \(f\) never decreases along a path, so the first time A* expands a node it has already found a least-cost path to it, and multiple-path pruning is safe.`,
    e: [['Monotone restriction', R`h(n) \le \mathrm{cost}(n,n') + h(n')`], ['Consequence', R`f(\langle\dots,n,n'\rangle) \ge f(\langle\dots,n\rangle)`]],
    x: R`Straight-line distance is consistent: by the triangle inequality, going to \(n'\) and then straight to the goal cannot beat going straight to the goal.`,
    r: ['Admissible heuristic', 'A* search', 'Multiple-path pruning'] });
  X('l3', 11, { g: 'search', w: 2, b: ['3.7'],
    f: R`Prune a path \(\langle n_0,\dots,n_k, n\rangle\) if \(n \in \{n_0,\dots,n_k\}\). It guarantees termination on finite graphs. In depth-first methods the check can be done in constant time with a hash of the current path.`,
    x: R`\(\langle S, A, B, A\rangle\) is dropped because \(A\) is already on it.`,
    r: ['Multiple-path pruning', 'Depth-first search'] });
  X('l3', 12, { g: 'search', w: 3, b: ['3.7'],
    f: R`Keep a closed list of expanded nodes. When a path to a node on the closed list is selected, discard it. This subsumes cycle checking. It preserves optimality for lowest-cost-first search. For A* it needs a consistent heuristic (or the search must re-open a node when a cheaper path to it turns up).`,
    x: R`If \(\langle S, A, C\rangle\) was expanded and later \(\langle S, B, C\rangle\) comes off the frontier, the second one is dropped.`,
    r: ['Cycle checking', 'Consistent heuristic', 'A* search', 'Breadth-first search'] });
  X('l3', 13, { g: 'search', w: 2, b: ['3.5'],
    f: R`Run depth-bounded depth-first search with bound \(0, 1, 2, \dots\) until a solution is found. It finds a fewest-arcs solution in linear space. With the solution at depth \(k\), the deepest level is generated once, the one above twice, and so on, for about \(b^k \left(\tfrac{b}{b-1}\right)^2\) nodes against breadth-first search's \(b^k\,\tfrac{b}{b-1}\).`,
    e: [['Overhead over breadth-first', R`\frac{b}{b-1}`]],
    x: R`With \(b = 2\) it does about twice the work of breadth-first search. With \(b = 10\) only about 11% more.`,
    r: ['Depth-first search', 'Breadth-first search', 'Branching factor'] });
  X('l3', 14, { g: 'search', w: 1, b: ['3.8'],
    f: R`Search forward from the start and backward from the goal at once, and stop when the frontiers meet. With solution depth \(k\) this costs about \(2b^{k/2}\) instead of \(b^k\). It needs an explicit goal node and an inverse neighbor function, and one direction must keep its whole frontier so the meeting can be detected.`,
    e: [['Saving', R`2\,b^{k/2} \ll b^{k}`]],
    x: R`\(b = 10,\ k = 6\): about 2,000 paths instead of 1,000,000.`,
    r: ['Branching factor', 'Breadth-first search', 'Regression planning'] });
  X('l3', 15, { g: 'search', w: 2, b: ['3.8'], s: R`\mathrm{dist}(n)`,
    f: R`\(\mathrm{dist}(n) = 0\) if \(n\) is a goal, and otherwise the minimum over arcs out of \(n\) of the arc cost plus \(\mathrm{dist}\) of the node reached. Computed backward from the goal and stored, it gives a <b>policy</b>: from \(n\), go to the neighbor that achieves the minimum. Time and space are linear in the size of the graph.`,
    e: [['Cost to goal', R`\mathrm{dist}(n) = \min_{\langle n,m\rangle\in A}\big[\mathrm{cost}(\langle n,m\rangle)+\mathrm{dist}(m)\big]`]],
    x: R`This is the Bellman equation with no probabilities and a min in place of the max.`,
    r: ['Bellman equation', 'Value iteration', 'Lowest-cost-first search', 'Policy'] });
  X('l3', 16, { g: 'search', w: 1, b: [], s: R`v(n)`,
    f: R`For a two-player zero-sum game tree, the value of a node is its utility at a leaf, the maximum of its children's values where MAX moves, and the minimum where MIN moves.`,
    e: [['Backed-up value', R`v(n)=\begin{cases}\mathrm{utility}(n) & n \text{ is a leaf}\\ \max_{c} v(c) & \text{MAX to move}\\ \min_{c} v(c) & \text{MIN to move}\end{cases}`]],
    x: R`MAX chooses between a MIN node with leaves \(\{3, 5\}\) (value 3) and one with leaves \(\{2, 9\}\) (value 2). MAX picks the first, for a value of 3.`,
    r: ['Zero-sum game', 'Dynamic programming', 'Monte Carlo tree search'] });
  X('l3', 17, { g: 'search', w: 2, b: ['3.6'],
    f: R`If problem \(P'\) is obtained from \(P\) by removing restrictions on the actions, every solution of \(P\) is also a solution of \(P'\). So the optimal cost in \(P'\) is a lower bound on the optimal cost in \(P\): an admissible, and in fact consistent, heuristic.`,
    x: R`8-puzzle: let tiles slide onto occupied squares and you get Manhattan distance. Let tiles jump anywhere and you get the number of misplaced tiles.`,
    r: ['Admissible heuristic', 'Heuristic function'] });

  /* ---------- 4 Features and Constraints ---------- */
  X('l4', 0, { g: 'csp', w: 3, b: ['4.1'], al: ['CSP'], s: R`\langle V, \mathrm{dom}, C\rangle`,
    f: R`A set of variables \(V\), a domain \(\mathrm{dom}(X)\) for each \(X \in V\), and a set \(C\) of hard constraints, each a relation on a subset of the variables (its scope). A total assignment, or possible world, is a <b>model</b> if it satisfies every constraint. The tasks: decide whether a model exists, find one, find all, count them, or find the best one under soft constraints.`,
    x: R`The lecture's example: \(A, B, C, D, E \in \{1,2,3,4\}\) with \(B \ne 3\), \(C \ne 2\), \(A \ne B\), \(B \ne C\), \(C < D\), \(A = D\), \(E < A\), \(E < B\), \(E < C\), \(E < D\), \(B \ne D\). The only solution is \(A{=}4, B{=}2, C{=}3, D{=}4, E{=}1\).`,
    r: ['Domain', 'Constraint', 'Backtracking search', 'Arc consistent', 'l6_t12', 'Conjunctive normal form'] });
  X('l4', 1, { g: 'csp', w: 2, b: ['4.1'], s: R`\mathrm{dom}(X)`,
    e: [['Number of total assignments', R`\prod_{X\in V} |\mathrm{dom}(X)|`]],
    x: R`\(\mathrm{dom}(A) = \{1,2,3,4\}\). Five such variables give \(4^5 = 1024\) total assignments.`,
    r: ['Constraint satisfaction problem', 'Domain consistent', 'Domain splitting'] });
  X('l4', 2, { g: 'csp', w: 2, b: ['4.1'],
    f: R`A constraint \(c\) has a scope \(S \subseteq V\) and a relation: the set of assignments to \(S\) that it allows. Unary constraints involve one variable (\(B \ne 3\)), binary ones two (\(A \ne B\)). A constraint may be given by a formula or by a table of allowed tuples.`,
    x: R`\(C < D\) with domains \(\{1,\dots,4\}\) allows \((1,2), (1,3), (1,4), (2,3), (2,4), (3,4)\).`,
    r: ['Constraint satisfaction problem', 'Constraint network', 'Conflict'] });
  X('l4', 3, { g: 'csp', w: 1, b: ['4.2'],
    f: R`Enumerate the assignment space \(D = \mathrm{dom}(X_1)\times\dots\times\mathrm{dom}(X_n)\) and test each total assignment against the constraints. The worst case is \(|D| \cdot |C|\) checks.`,
    x: R`Up to \(4^5 = 1024\) assignments, each tested against 11 constraints, in the lecture's example.`,
    r: ['Backtracking search', 'Constraint satisfaction problem'] });
  X('l4', 4, { g: 'csp', w: 3, b: ['4.3'],
    f: R`Depth-first search in the graph whose nodes are partial assignments and whose arcs assign one more variable. A constraint is checked as soon as every variable in its scope has a value, and a node that violates a constraint is not extended, which prunes its whole subtree.`,
    x: R`In the lecture's example, as soon as \(A = 1, B = 1\) is set, \(A \ne B\) fails and all \(4^3 = 64\) completions are skipped.`,
    r: ['Depth-first search', 'Generate-and-test', 'Arc consistent', 'Domain splitting'] });
  X('l4', 5, { g: 'csp', w: 2, b: ['4.4'],
    x: R`For the constraint \(A < B\): variable nodes \(A\) and \(B\), a constraint node "\(A < B\)", and the two arcs \(\langle A, A{<}B\rangle\) and \(\langle B, A{<}B\rangle\).`,
    r: ['Arc consistent', 'AC-3', 'Constraint'] });
  X('l4', 6, { g: 'csp', w: 1, b: ['4.4'],
    f: R`Variable \(X\) is domain consistent if every value in \(\mathrm{dom}(X)\) satisfies every unary constraint on \(X\).`,
    x: R`\(B \ne 3\) reduces \(\mathrm{dom}(B)\) from \(\{1,2,3,4\}\) to \(\{1,2,4\}\).`,
    r: ['Arc consistent', 'Domain'] });
  X('l4', 7, { g: 'csp', w: 3, b: ['4.4'], s: R`\langle X, c\rangle`,
    d: R`An arc \(\langle X, c\rangle\) is arc consistent if each value of \(X\) has some compatible value for the other variable in \(c\).`,
    f: R`Arc \(\langle X, c\rangle\), where \(c\) has scope \(\{X, Y_1,\dots,Y_k\}\), is arc consistent if for every \(x \in \mathrm{dom}(X)\) there are values \(y_i \in \mathrm{dom}(Y_i)\) such that \(c(x, y_1,\dots,y_k)\) holds. A network is arc consistent if all its arcs are.`,
    e: [['Binary case', R`\forall x\in \mathrm{dom}(X)\ \ \exists y\in \mathrm{dom}(Y):\ c(x,y)`]],
    x: R`With \(\mathrm{dom}(A) = \mathrm{dom}(B) = \{1,2,3\}\) and \(A < B\): the arc \(\langle A, A{<}B\rangle\) is not arc consistent, because \(A = 3\) has no partner. Remove 3 from \(\mathrm{dom}(A)\).`,
    r: ['AC-3', 'Domain consistent', 'Domain splitting'] });
  X('l4', 8, { g: 'csp', w: 3, b: ['4.4'],
    f: R`Keep a to-do set of arcs, initially all of them. Take out an arc \(\langle X, c\rangle\) and delete the values of \(X\) that have no support. If any were deleted, put back every arc \(\langle Z, c'\rangle\) with \(c' \ne c\) and \(X\) in the scope of \(c'\). Stop when the set is empty. Then: an empty domain means no solution; all singleton domains give the solution; otherwise split a domain or search. For binary constraints the cost is \(O(c\,d^3)\) with \(c\) constraints and domain size \(d\).`,
    e: [['Complexity', R`O(c\,d^{3})`]],
    x: R`On the lecture's scheduling problem, AC-3 alone reduces every domain to one value: \(A{=}4, B{=}2, C{=}3, D{=}4, E{=}1\).`,
    r: ['Arc consistent', 'Domain splitting', 'Constraint network'] });
  X('l4', 9, { g: 'csp', w: 2, b: ['4.5'],
    x: R`If \(\mathrm{dom}(X) = \{1,2,3,4\}\) survives arc consistency, solve one CSP with \(X \in \{1,2\}\) and another with \(X \in \{3,4\}\), running AC-3 again on each.`,
    r: ['AC-3', 'Backtracking search'] });
  X('l4', 10, { g: 'csp', w: 2, b: ['4.6'],
    f: R`To eliminate \(X\): join all the constraints that mention \(X\) into one relation, project \(X\) out of it, and replace those constraints by the result. Repeat until one variable is left, then recover the eliminated values in reverse order. The cost is exponential in the size of the largest relation created, which depends on the elimination order.`,
    x: R`Eliminating \(C\) from \(r_1(A, C)\) and \(r_2(C, E)\) gives a new constraint \(r_3(A, E)\): the pairs that share some value of \(C\).`,
    r: ['l8a_t13', 'Elimination ordering', 'AC-3'] });
  X('l4', 11, { g: 'local', w: 3, b: ['4.7'],
    f: R`States are total assignments. Choose a neighbor relation (usually: change the value of one variable) and an evaluation function to minimize, then move from neighbor to neighbor. It uses constant space and is not complete: it cannot show that no solution exists.`,
    x: R`Eight queens: start with one queen per column at random. Each step moves one queen within its column.`,
    r: ['Conflict', 'Greedy descent', 'Simulated annealing', 'Random restart'] });
  X('l4', 12, { g: 'local', w: 2, b: ['4.7'],
    x: R`The assignment \(A{=}1, B{=}1, C{=}2\) under the constraints \(A \ne B\), \(B \ne C\), \(C \ne 2\) has two conflicts.`,
    r: ['Local search', 'Greedy descent', 'Constraint'] });
  X('l4', 13, { g: 'local', w: 2, b: ['4.7'], al: ['hill climbing', 'iterative best improvement'],
    f: R`Move to a neighbor that minimizes the evaluation function, even when it is no better than the current assignment. Variants choose the variable and value together, or in two stages (the variable in the most conflicts, then its best value), or pick any variable that is in a conflict.`,
    x: R`From an assignment with 3 conflicts whose neighbors have 4, 2, 2 and 5, it moves to one with 2.`,
    r: ['Local minimum', 'Random restart', 'Random walk', 'Local search'] });
  X('l4', 14, { g: 'local', w: 2, b: ['4.7'],
    f: R`An assignment \(n\) with \(h(n) > 0\) such that \(h(n') \ge h(n)\) for every neighbor \(n'\). A plateau is a connected set of assignments with equal evaluation.`,
    x: R`One conflict is left, and every single change creates at least one new conflict.`,
    r: ['Greedy descent', 'Random restart', 'Simulated annealing'] });
  X('l4', 15, { g: 'local', w: 2, b: ['4.7'],
    x: R`Run greedy descent 100 times from random starting assignments and keep the first run that reaches zero conflicts.`,
    r: ['Random walk', 'Local minimum', 'Runtime distribution'] });
  X('l4', 16, { g: 'local', w: 2, b: ['4.7'],
    x: R`With probability 0.1 set a random variable to a random value. Otherwise take the greedy step.`,
    r: ['Random restart', 'Simulated annealing', 'ε-greedy'] });
  X('l4', 17, { g: 'local', w: 3, b: ['4.7'], s: R`e^{-\Delta/T}`,
    d: R`Local search that accepts worsening steps with probability \(e^{-\Delta/T}\), with \(T\) lowered over time.`,
    f: R`Pick a random neighbor \(n'\) of \(n\). If \(h(n') \le h(n)\), accept it. Otherwise accept it with probability \(e^{-(h(n')-h(n))/T}\). The temperature \(T\) is reduced over time (the annealing schedule). At high \(T\) it behaves like a random walk; as \(T \to 0\) it becomes greedy descent.`,
    e: [['Acceptance probability', R`P(\text{accept}) = \min\!\big(1,\ e^{-(h(n')-h(n))/T}\big)`]],
    x: R`A step that is worse by 1 is accepted with probability 0.90 at \(T = 10\), 0.37 at \(T = 1\) and 0.00005 at \(T = 0.1\).`,
    r: ['Random walk', 'Local minimum', 'Softmax exploration'] });
  X('l4', 18, { g: 'local', w: 1, b: ['4.7'],
    x: R`With a tabu tenure of 3, a variable changed at step 10 cannot change again until step 14, so the search cannot step straight back.`,
    r: ['Greedy descent', 'Local minimum'] });
  X('l4', 19, { g: 'local', w: 2, b: ['4.8'],
    f: R`Keep \(k\) assignments. Generate all their neighbors and keep the best \(k\). <b>Stochastic</b> beam search chooses the next \(k\) at random with probability proportional to \(e^{-h(n)/T}\), which keeps the population diverse.`,
    x: R`\(k = 1\) is greedy descent. Unlimited \(k\) is breadth-first search.`,
    r: ['Genetic algorithm', 'Greedy descent'] });
  X('l4', 20, { g: 'local', w: 2, b: ['4.8'],
    x: R`Parents \(1\,2\,3\,|\,4\,5\) and \(5\,4\,3\,|\,2\,1\), crossed after position 3, give children \(1\,2\,3\,2\,1\) and \(5\,4\,3\,4\,5\). A random position is then occasionally mutated.`,
    r: ['Beam search', 'Local search'] });
  X('l4', 21, { g: 'local', w: 1, b: ['4.7'], s: R`F(t)`,
    f: R`For a randomized algorithm on one instance, \(F(t)\) is the fraction of runs that have found a solution within \(t\) steps: an empirical cumulative distribution. It shows what a mean or median hides, including whether restarting helps.`,
    x: R`An algorithm that solves 30% of runs within 10 steps and never solves the rest beats, with a restart every 10 steps, one that always takes 1,000 steps.`,
    r: ['Random restart', 'Local search'] });

  /* ---------- 5 Propositions and Inference ---------- */
  X('l5', 0, { g: 'logic', w: 2, b: ['5.1'], s: R`KB`,
    f: R`A set of sentences (axioms) in a formal language that the designer, or the agent, asserts to be true in the intended interpretation.`,
    x: R`Weather KB: \(\mathit{rain} \leftarrow \mathit{clouds} \wedge \mathit{wind}\). \(\mathit{clouds} \leftarrow \mathit{humid} \wedge \mathit{cyclone}\). \(\mathit{wind} \leftarrow \mathit{cyclone}\). \(\mathit{cyclone}\).`,
    r: ['Definite clause', 'Model', 'Logical consequence', 'l2_t2'] });
  X('l5', 1, { g: 'logic', w: 2, b: ['5.1'], s: R`I`,
    f: R`A function from atoms to \(\{\text{true}, \text{false}\}\). With \(n\) atoms there are \(2^n\) interpretations. The truth of a compound sentence follows from the truth tables of the connectives.`,
    x: R`Atoms \(p, q\) have four interpretations. In the one with \(p\) true and \(q\) false, the sentence \(p \rightarrow q\) is false.`,
    r: ['Model', 'Logical consequence'] });
  X('l5', 2, { g: 'logic', w: 3, b: ['5.1'],
    f: R`An interpretation \(I\) is a model of \(KB\) if every sentence of \(KB\) is true in \(I\).`,
    x: R`\(KB = \{p,\ p \rightarrow q\}\). Of the four interpretations, only "\(p\) true, \(q\) true" is a model.`,
    r: ['Interpretation', 'Logical consequence', 'Minimal model', 'Inconsistent'] });
  X('l5', 3, { g: 'logic', w: 3, b: ['5.1'], al: ['entailment'], s: R`KB \models g`,
    d: R`\(g\) follows from \(KB\), written \(KB \models g\), if \(g\) is true in every model of \(KB\).`,
    f: R`\(KB \models g\) if and only if there is no interpretation in which \(KB\) is true and \(g\) is false. It is a semantic notion, about truth in models, and makes no reference to any procedure.`,
    e: [['Entailment', R`KB \models g \iff \text{every model of } KB \text{ is a model of } g`]],
    x: R`\(\{p,\ p \rightarrow q\} \models q\). But \(\{q,\ p \rightarrow q\} \not\models p\): the interpretation with \(p\) false and \(q\) true is a model of the premises in which \(p\) is false.`,
    r: ['Model', 'Soundness', 'Completeness', 'Modus ponens'] });
  X('l5', 4, { g: 'logic', w: 2, b: ['5.1'], al: ['unsatisfiable'],
    f: R`\(KB\) is inconsistent if it has no model. Then \(KB \models g\) for every \(g\), vacuously.`,
    x: R`\(\{p, \neg p\}\) has no model, so it entails "Elvis is alive".`,
    r: ['Model', 'Resolution refutation'] });
  X('l5', 5, { g: 'logic', w: 3, b: ['5.3'], s: R`KB \vdash g \;\Rightarrow\; KB \models g`,
    f: R`A proof procedure is sound if whenever it derives \(g\) from \(KB\) (written \(KB \vdash g\)), \(g\) is a logical consequence: \(KB \models g\).`,
    x: R`"From \(A \rightarrow B\) and \(B\), infer \(A\)" is unsound: it derives things that do not follow.`,
    r: ['Completeness', 'Logical consequence', 'Bottom-up proof'] });
  X('l5', 6, { g: 'logic', w: 3, b: ['5.3'], s: R`KB \models g \;\Rightarrow\; KB \vdash g`,
    f: R`A proof procedure is complete if whenever \(KB \models g\), it can derive \(g\): \(KB \vdash g\).`,
    x: R`A procedure that derives nothing at all is sound and not complete.`,
    r: ['Soundness', 'Logical consequence'] });
  X('l5', 7, { g: 'logic', w: 2, b: ['5.3'], s: R`\dfrac{A \rightarrow B \qquad A}{B}`,
    d: R`From \(A \rightarrow B\) and \(A\), infer \(B\).`,
    x: R`If it rains, the grass is wet. It rains. So the grass is wet.`,
    r: ['Modus tollens', 'Bottom-up proof', 'Resolution'] });
  X('l5', 8, { g: 'logic', w: 2, b: ['5.3'], s: R`\dfrac{A \rightarrow B \qquad \neg B}{\neg A}`,
    d: R`From \(A \rightarrow B\) and \(\neg B\), infer \(\neg A\).`,
    x: R`If it rains, the grass is wet. The grass is not wet. So it did not rain.`,
    r: ['Modus ponens', 'Resolution'] });
  X('l5', 9, { g: 'logic', w: 3, b: ['5.3'], s: R`h \leftarrow b_1 \wedge \dots \wedge b_m`,
    d: R`A rule \(h \leftarrow b_1 \wedge \dots \wedge b_m\) with one atom as head and a conjunction of atoms as body.`,
    f: R`A fact (atomic clause) is the case \(m = 0\). The rule is equivalent to the disjunction \(h \vee \neg b_1 \vee \dots \vee \neg b_m\), which has exactly one positive literal. There is no negation and no disjunction in the head, and that restriction is what makes proof efficient.`,
    x: R`\(\mathit{rain} \leftarrow \mathit{clouds} \wedge \mathit{wind}\).`,
    r: ['Bottom-up proof', 'Top-down proof', 'Minimal model', 'Conjunctive normal form'] });
  X('l5', 10, { g: 'logic', w: 3, b: ['5.3'], al: ['forward chaining'],
    f: R`Start with \(C = \{\}\). Repeat: select a clause \(h \leftarrow b_1 \wedge \dots \wedge b_m\) in \(KB\) with every \(b_i \in C\) and \(h \notin C\), and add \(h\) to \(C\). Stop when no clause qualifies. For definite clauses it is sound and complete, and it runs in time linear in the size of \(KB\). The final \(C\) is the minimal model.`,
    x: R`Weather KB: \(\mathit{cyclone}\) and \(\mathit{near\_sea}\) are facts, so it derives \(\mathit{wind}\), then \(\mathit{clouds}\), then \(\mathit{rain}\).`,
    r: ['Minimal model', 'Top-down proof', 'Definite clause', 'Soundness'] });
  X('l5', 11, { g: 'logic', w: 2, b: ['5.3'],
    f: R`Let \(C\) be the fixed point of the bottom-up procedure and \(I\) the interpretation that makes exactly the atoms in \(C\) true. Then \(I\) is a model of \(KB\), and every model of \(KB\) makes all of \(C\) true. So \(KB \models a\) if and only if \(a \in C\).`,
    x: R`For \(\{a \leftarrow b.\ \ b.\ \ c \leftarrow d.\}\) the minimal model makes \(a, b\) true and \(c, d\) false.`,
    r: ['Bottom-up proof', 'Model', 'Closed-world assumption'] });
  X('l5', 12, { g: 'logic', w: 3, b: ['5.3'], al: ['backward chaining', 'SLD resolution'],
    f: R`An answer clause has the form \(\mathit{yes} \leftarrow a_1 \wedge \dots \wedge a_m\). One step selects an atom \(a_i\), chooses a clause \(a_i \leftarrow b_1 \wedge \dots \wedge b_p\) from \(KB\), and replaces \(a_i\) by that body. The query succeeds when the answer clause becomes \(\mathit{yes} \leftarrow\). It is a search, because the choice of clause can be wrong.`,
    x: R`\(\mathit{yes} \leftarrow \mathit{rain}\) becomes \(\mathit{yes} \leftarrow \mathit{clouds} \wedge \mathit{wind}\), then \(\mathit{yes} \leftarrow \mathit{humid} \wedge \mathit{cyclone} \wedge \mathit{wind}\), and so on.`,
    r: ['Bottom-up proof', 'Don’t-know nondeterminism', 'Regression planning'] });
  X('l5', 13, { g: 'logic', w: 1, b: ['5.3'],
    f: R`<b>Don't-care</b> nondeterminism: any choice leads to a solution if one exists, as with which atom to select. <b>Don't-know</b> nondeterminism: a wrong choice may fail, so the alternatives must be searched, as with which clause to use.`,
    x: R`\(\mathit{clouds}\) has two clauses. Trying \(\mathit{humid} \wedge \mathit{cyclone}\) may fail where \(\mathit{near\_sea} \wedge \mathit{cyclone}\) succeeds.`,
    r: ['Top-down proof', 'Backtracking search'] });
  X('l5', 14, { g: 'logic', w: 2, b: ['5.6'], al: ['complete knowledge assumption', 'negation as failure'],
    x: R`A flight database lists no flight from A to B. Under the closed-world assumption there is none. Under the open-world assumption it is unknown.`,
    r: ['Minimal model', 'Frame problem'] });
  X('l5', 15, { g: 'logic', w: 2, b: ['5.2'], al: ['CNF'], s: R`\textstyle\bigwedge_i \bigvee_j \ell_{ij}`,
    f: R`A sentence of the form \((\ell_{11} \vee \dots) \wedge (\ell_{21} \vee \dots) \wedge \dots\) in which each \(\ell\) is an atom or a negated atom. To convert: eliminate \(\leftrightarrow\) and \(\rightarrow\), push \(\neg\) inward with De Morgan's laws, then distribute \(\vee\) over \(\wedge\).`,
    x: R`\(p \rightarrow (q \wedge r)\) becomes \((\neg p \vee q) \wedge (\neg p \vee r)\).`,
    r: ['Resolution', 'Definite clause', 'Resolution refutation'] });
  X('l5', 16, { g: 'logic', w: 3, b: ['5.5'], s: R`\dfrac{A \vee B \qquad C \vee \neg B}{A \vee C}`,
    d: R`The rule that from \(\{A, B\}\) and \(\{C, \neg B\}\) derives \(\{A, C\}\).`,
    f: R`From the clauses \(A \vee B\) and \(C \vee \neg B\), derive the resolvent \(A \vee C\), where \(A\) and \(C\) stand for disjunctions of literals. The rule is sound. Modus ponens and modus tollens are special cases.`,
    x: R`\(\{\neg P, Q\}\) and \(\{P, R\}\) resolve on \(P\) to give \(\{Q, R\}\).`,
    r: ['Resolution refutation', 'Conjunctive normal form', 'Modus ponens'] });
  X('l5', 17, { g: 'logic', w: 3, b: ['5.5'], al: ['proof by contradiction'],
    f: R`To show \(KB \models g\): convert \(KB \wedge \neg g\) to conjunctive normal form and apply resolution until the empty clause \(\{\}\) appears. Resolution is refutation-complete: if \(KB \wedge \neg g\) has no model, the empty clause can be derived.`,
    x: R`\(KB = \{p,\ \neg p \vee q\}\), query \(q\). Add \(\neg q\). Resolving \(\neg q\) with \(\neg p \vee q\) gives \(\neg p\). Resolving that with \(p\) gives \(\{\}\).`,
    r: ['Resolution', 'Inconsistent', 'Logical consequence'] });
})();
