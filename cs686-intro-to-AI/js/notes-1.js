/* Study notes, lectures 1a to 5. Written for this site as explanations of the lecture topics; they follow the order of
   the Spring 2022 slides and reuse the lecture's running examples (delivery robot, scheduling problem, weather knowledge base). */
(function () {
  var N = window.C.notes, R = String.raw;

  N.l1a = {
    assigned: 'Poole and Mackworth 1.1',
    sum: 'The course is about building and understanding computational agents that act intelligently. This lecture fixes the definition of AI used all term, shows how the lectures are organized, and covers logistics.',
    goals: ['State the definition of AI the course uses and its four tests for acting intelligently.', 'Place each later lecture in the course map: represent and reason, plan, learn; first with certainty, then without.', 'Know how the Spring 2022 offering was assessed, so you can compare it with the Winter 2027 outline.'],
    keys: ['AI here means the synthesis (building) and analysis (understanding) of computational agents that act intelligently.',
      'Acting intelligently has four parts: actions fit the circumstances and goals, the agent adapts when either changes, it learns from experience, and it chooses well given limited perception and computation.',
      'Three themes run through the course: representing and reasoning, learning, and planning.',
      'Each theme appears twice. First the world is assumed certain (search, constraints, logic, STRIPS planning, decision trees). Then uncertainty is added (Bayesian networks, Bayesian learning, MDPs, reinforcement learning).',
      'Spring 2022 assessment: four assignments, a midterm and a cumulative final. CS 686 students also write a project.'],
    body: R`
<h3>The definition to remember</h3>
<p>The textbook defines the field by what it builds: <b>computational agents that act intelligently</b>. Two words matter. <i>Agent</i> means something that acts in an environment. <i>Computational</i> means its decisions can be explained as computation, so they could run on a machine. The field both builds such agents (synthesis) and studies agents that already exist, including people and animals (analysis).</p>
<div class="def"><b>An agent acts intelligently when</b>
<ol><li>what it does is appropriate for its circumstances and its goals, including long-term consequences;</li>
<li>it is flexible when the environment or the goals change;</li>
<li>it learns from experience;</li>
<li>it makes appropriate choices given its perceptual and computational limits.</li></ol></div>
<p>The fourth point is easy to skip and important later. No agent sees everything or has unlimited time to think, so "the best action" always means the best action it can find with what it has. The course returns to this as <i>bounded rationality</i>.</p>

<h3>How the term is organized</h3>
<p>The slide deck groups the lectures under seven headings. Read as a table, they are two rows by three columns:</p>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Represent and reason</th><th>Plan</th><th>Learn</th></tr></thead>
<tbody><tr><th>World is certain</th><td>Search (3), constraints (4), logic (5)</td><td>Deterministic planning (6)</td><td>Supervised learning, decision trees (7a)</td></tr>
<tr><th>World is uncertain</th><td>Probability, Bayesian networks (8a); time, sampling (8b)</td><td>Utility and decisions (10a), MDPs (10b), reinforcement learning (10c)</td><td>Bayesian learning (9a), regression and neural networks (9b), EM (9c)</td></tr></tbody></table></div>
<p>This is the single most useful picture of the course. When a new algorithm appears, ask which cell it belongs to and what the same job looked like in the other row. Value iteration (10b) is dynamic programming from the search lecture (3) with probabilities added. Variable elimination in Bayesian networks (8a) is the same algorithm as variable elimination for constraints (4), with sums and products in place of joins and projections.</p>

<h3>Assessment in the Spring 2022 offering</h3>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>CS 486</th><th>CS 686</th></tr></thead>
<tbody><tr><td>Four assignments, done individually</td><td>40%</td><td>25%</td></tr><tr><td>Midterm, 1.5 hours</td><td>15%</td><td>10%</td></tr>
<tr><td>Final, 2.5 hours, cumulative with emphasis on later material</td><td>45% (must pass)</td><td>35%</td></tr><tr><td>Project</td><td>Optional, up to 5% bonus</td><td>30%, proposal due before the midterm</td></tr></tbody></table></div>
<p class="note">These numbers are from the 2022 page. The Winter 2027 outline will have its own.</p>

<h3>Where current work appears</h3>
<p>The lecture lists the main venues, useful if you take the project: the conferences AAAI, IJCAI, NeurIPS and ICML, and the journals <i>Artificial Intelligence</i>, JAIR and JMLR.</p>`,
    quiz: [
      { q: 'In the course definition, what is the difference between synthesis and analysis?', o: ['Synthesis is hardware, analysis is software', 'Synthesis is building agents, analysis is understanding agents', 'Synthesis is learning, analysis is planning', 'They mean the same thing'], a: 1, w: 'The field both builds computational agents and studies how existing ones, natural or artificial, work.' },
      { q: 'Which of these is NOT one of the four tests for acting intelligently?', o: ['It learns from experience', 'It is flexible to changing goals', 'It always finds the optimal action', 'Its actions suit its circumstances'], a: 2, w: 'The fourth test is the opposite of this: appropriate choices given perceptual and computational limits. Optimality is not required.' },
      { q: 'Bayesian networks belong in which cell of the course map?', o: ['Certain world, plan', 'Uncertain world, represent and reason', 'Uncertain world, learn', 'Certain world, learn'], a: 1, w: 'They are a representation of uncertain knowledge and a way to reason with it. Learning their parameters comes later, in 9a and 9c.' },
      { q: 'In the Spring 2022 scheme, what did CS 686 students do that CS 486 students did not have to?', o: ['A second midterm', 'A project worth 30%', 'Weekly quizzes', 'An oral exam'], a: 1, w: 'The project was required for graduate students and an optional bonus for undergraduates.' }
    ],
    terms: [['Computational agent', 'Something that acts in an environment and whose decisions can be explained as computation.'], ['Acting intelligently', 'Acting appropriately for the circumstances and goals, adapting to change, learning from experience, and choosing well within perceptual and computational limits.'], ['Synthesis and analysis', 'The two halves of AI as a field: building intelligent agents, and understanding agents that exist.']]
  };

  N.l1b = {
    assigned: 'Poole and Mackworth 1.1 to 1.2',
    sum: 'A tour of what people have meant by AI: the Turing test and early chatbots, game-playing milestones from checkers to Go and poker, robots and self-driving cars. It ends by asking whether emotion is part of intelligence.',
    goals: ['Explain the Turing test and why ELIZA is a warning about it.', 'Order the main game-playing milestones and say which technique each one used.', 'Apply the four tests from lecture 1a to a system such as a chess engine or a self-driving car.'],
    keys: ['AI has a scientific goal (understand what makes intelligent behavior possible) and an engineering goal (build useful artifacts).',
      'The Turing test judges intelligence by conversation alone. ELIZA (1966) showed that reflecting a user’s words back can pass for understanding.',
      'Micro-worlds such as SHRDLU’s blocks world worked because the world was tiny. The methods did not scale.',
      'Games are benchmarks with growing search spaces: checkers about 5×10²⁰ positions, chess beyond 10¹⁰⁰ in its game tree, Go beyond 10³⁶⁰.',
      'The winning techniques map onto this course: heuristic search (Chinook, Deep Blue), neural networks with reinforcement learning (TD-Gammon, Atari, AlphaGo), and game-theoretic reasoning under hidden information (poker).',
      'Narrow systems pass the first test of intelligence and usually fail the second: they are not flexible outside their domain.',
      'The lecture argues that emotion may be needed for intelligence, as a fast heuristic for social decisions.'],
    body: R`
<h3>Two goals</h3>
<p>The <b>scientific goal</b> is to understand the principles that make intelligent behavior possible, in natural or artificial systems. You test hypotheses by building agents and seeing what they do. The <b>engineering goal</b> is to design useful intelligent artifacts. The lecture's analogy is flight: we learned to fly by understanding aerodynamics, not by copying birds.</p>

<h3>Can machines think? The behavioral answer</h3>
<p>Turing (1950) replaced the question with a test. An interrogator exchanges typed messages with a hidden person and a hidden machine and must say which is which. If the interrogator cannot tell, the machine passes.</p>
<p>ELIZA (Weizenbaum, 1966) is the cautionary example. It played a therapist by matching patterns and turning the user's own statements into questions. It understood nothing and people still confided in it. Later contest programs such as Jabberwacky did well with replies that were often nonsense. The lesson: a conversation test also measures how willing the judge is to read meaning into text.</p>
<p>SHRDLU (Winograd, around 1970) really did understand its instructions, such as moving one block onto another and answering questions about why it did so. It could do that because its world held only blocks. This is the <b>micro-world</b> strategy, and its failure to scale shaped the field.</p>

<h3>Games as a measuring stick</h3>
<div class="timeline">
<div><b>1950s</b><span>Samuel's checkers program learns from self-play.</span></div>
<div><b>1966</b><span>ELIZA.</span></div>
<div><b>about 1970</b><span>SHRDLU. Shakey, the first mobile robot to plan its own actions (it ran the STRIPS planner from lecture 6).</span></div>
<div><b>1992</b><span>TD-Gammon: a neural network trained by reinforcement learning reaches near-expert backgammon.</span></div>
<div><b>1990s</b><span>Chinook (Alberta) wins the checkers world title with heuristic search. Checkers is later solved outright.</span></div>
<div><b>1997</b><span>Deep Blue beats Kasparov at chess with deep heuristic search.</span></div>
<div><b>2005</b><span>Stanley (Stanford) wins the DARPA Grand Challenge for driverless cars.</span></div>
<div><b>2013</b><span>Deep reinforcement learning plays Atari games from raw pixels.</span></div>
<div><b>2015</b><span>Cepheus essentially solves heads-up limit hold'em poker, a game with hidden information.</span></div>
<div><b>2016 to 2017</b><span>AlphaGo beats Lee Sedol 4 to 1, then Ke Jie 3 to 0. AlphaZero learns chess and Go from self-play alone.</span></div>
<div><b>2019</b><span>StarCraft II at grandmaster level: many units, a partly hidden map, about 10⁸ possible actions at each step.</span></div>
</div>
<p>Two things change along this line. The search spaces grow, from about \(5\times10^{20}\) positions in checkers to game trees beyond \(10^{100}\) nodes in chess and \(10^{360}\) in Go. And the method shifts from search guided by hand-written evaluation to search guided by <i>learned</i> evaluation. Lectures 3, 9b and 10c are the three ingredients.</p>
<p>Poker and StarCraft matter for a different reason: the player cannot see the whole state. That is the partially observable case of lectures 8b and 10b.</p>

<h3>Is it intelligent?</h3>
<p>Run the four tests on Deep Blue. Appropriate actions for its goal: yes. Flexible when the goal or environment changes: no, it cannot play checkers. Learns from experience: barely. Good choices under limits: yes, that is what its search was tuned for. The self-driving example in the lecture makes the same point about flexibility: a car that drives well in one city may be too timid or too assertive in another.</p>

<h3>Emotion and intelligence</h3>
<p>The last part reflects the lecturer's own research area. Damasio's patients with frontal-lobe damage (the classic case is Phineas Gage) kept their reasoning and language but made poor decisions. His explanation is that they lost the "somatic markers", the gut feelings that prune options before deliberate reasoning starts. Picard's <i>Affective Computing</i> (1997) proposed that machines should recognize and express emotion. The lecture's claim is that emotions work as heuristics that encode social knowledge, and that an agent with limited time to think may need something like them.</p>`,
    quiz: [
      { q: 'What does the Turing test measure directly?', o: ['Whether a machine has internal understanding', 'Whether a judge can tell a machine from a person by conversation', 'How fast a machine computes', 'Whether a machine can learn'], a: 1, w: 'It is a behavioral test. That is its strength (no need to define thinking) and its weakness (ELIZA).' },
      { q: 'Why did SHRDLU not lead to general language understanding?', o: ['It was too slow', 'It relied on a tiny, fully specified blocks world', 'It used neural networks', 'It had no parser'], a: 1, w: 'Micro-world methods depended on the world being small enough to describe completely.' },
      { q: 'Which system combined a neural network with reinforcement learning as early as 1992?', o: ['Deep Blue', 'Chinook', 'TD-Gammon', 'Stanley'], a: 2, w: 'Tesauro’s backgammon player learned its evaluation function by temporal-difference learning, the subject of lecture 10c.' },
      { q: 'Which of the four tests does a champion chess engine most clearly fail?', o: ['Appropriate action for its goal', 'Flexibility to changing environments and goals', 'Good choices under computational limits', 'None of them'], a: 1, w: 'It does one thing. Change the game and it has nothing to offer.' },
      { q: 'What makes poker a different kind of problem from chess?', o: ['Its game tree is larger', 'Players cannot see the full state', 'It has more than two outcomes', 'It cannot be simulated'], a: 1, w: 'Hidden cards make it a game of imperfect information, so the player must reason about what it does not know.' }
    ],
    terms: [['Turing test', 'A test of machine intelligence in which a judge tries to tell a hidden machine from a hidden person by typed conversation.'], ['ELIZA', 'A 1966 program that imitated a therapist with pattern matching, showing that shallow tricks can look like understanding.'], ['Micro-world', 'A deliberately tiny domain, such as blocks on a table, in which early AI programs could reason completely.'], ['Zero-sum game', 'A two-player game in which one player’s gain is exactly the other’s loss.'], ['Imperfect information', 'A setting in which the agent cannot observe the whole state, as in poker.'], ['Affective computing', 'Computing that recognizes, expresses or models emotion.'], ['Somatic marker', 'Damasio’s term for a bodily feeling that biases a decision before deliberate reasoning.']]
  };

  N.l2 = {
    assigned: 'Poole and Mackworth 1.3 to 1.10 and 2.1 to 2.3',
    sum: 'An agent is anything that acts in an environment. Designing one means choosing a representation of its world, and the dimensions of complexity are the menu of choices. Every later lecture is one setting of those dimensions.',
    goals: ['Name the inputs to an agent and write an agent as a pair of functions over a belief state.', 'Say what makes a good knowledge representation.', 'List the dimensions of complexity and place a given problem on each of them.'],
    keys: ['Agent plus environment equals world. The agent is given abilities, goals or preferences, prior knowledge, observations and past experience, and it produces actions.',
      'In AI you specify what should be computed and how the world works. The agent works out the steps.',
      'A good representation is rich enough to express the problem, close to the problem, efficient to compute with, and can be acquired from people, data and experience. The lecture adds: explainable to people.',
      'The physical symbol system hypothesis says symbol manipulation is sufficient and necessary for general intelligence. Searle’s Chinese room disputes the sufficient half.',
      'Dimensions of complexity: modularity, representation, planning horizon, sensing uncertainty, effect uncertainty, preference, number of agents, learning, computational limits. The book adds a tenth, interaction.',
      'Representations climb from explicit states to features to individuals and relations. Thirty binary features describe 2³⁰, about a billion, states.',
      'A solution can be optimal, satisficing, approximately optimal, or probable.'],
    body: R`
<h3>The agent and its inputs</h3>
<figure class="fig"><svg viewBox="0 0 520 190" role="img" aria-label="An agent receives abilities, goals, prior knowledge, observations and past experiences, and sends actions to the environment, which returns observations.">
<rect x="210" y="20" width="120" height="56" rx="8" class="box hi"/><text x="270" y="53" class="lbl mid">Agent</text>
<rect x="210" y="124" width="120" height="46" rx="8" class="box"/><text x="270" y="152" class="lbl mid">Environment</text>
<path d="M300 76 V124" class="arr"/><text x="308" y="104" class="sm">actions</text>
<path d="M240 124 V76" class="arr"/><text x="232" y="104" class="sm end">observations</text>
<g class="sm"><text x="150" y="28" class="end">abilities</text><text x="150" y="46" class="end">goals or preferences</text><text x="150" y="64" class="end">prior knowledge</text><text x="150" y="82" class="end">past experiences</text></g>
<path d="M156 24 H206 M156 42 H206 M156 60 H206 M156 78 Q185 78 206 66" class="arr thin"/>
</svg><figcaption>What an agent is given and what it produces.</figcaption></figure>
<p>Inside, the agent keeps a <b>belief state</b>: whatever it remembers that might matter later. Section 2.2 of the book writes the agent as two functions,</p>
\[ s_{t+1} = \mathit{remember}(s_t, \mathit{percept}_t), \qquad \mathit{command}_t = \mathit{do}(s_t, \mathit{percept}_t). \]
<p>Everything in the course is a way of filling in those two functions. In lecture 8b the belief state is a probability distribution and <i>remember</i> is Bayes' rule.</p>
<p>Section 2.3 adds <b>hierarchical control</b>. A real robot is built in layers. Each layer treats the one below as its body: it receives abstracted percepts from below and sends commands down. Lower layers run fast on raw signals (keep the wheels straight), upper layers run slowly on abstract ones (go to the mail room).</p>

<h3>Representation: say what, not how</h3>
<p>Ordinary programming fixes the computation. In AI the designer writes down <i>what</i> has to be true of an answer and <i>how the world works</i>, in a knowledge base, and the agent finds the computation. That is only possible if the representation is well chosen.</p>
<div class="def"><b>A good representation is</b> rich enough to express what is needed to solve the problem; as close to the problem as possible (compact, natural, easy to maintain); amenable to efficient computation; and learnable or elicitable from people, data and past experience. The lecture adds a fifth property that is not in the book: a person can understand why the agent did what it did.</div>
<p>There is always a <b>level of abstraction</b> to choose. A high-level model ("the robot is in room 123") is easy to reason with and may miss what matters. A low-level one (motor voltages) is accurate and hard to plan in. Most agents use several levels at once.</p>
<p><b>Is symbol manipulation enough?</b> Newell and Simon's physical symbol system hypothesis (1976) says a system that manipulates symbols has the necessary and sufficient means for general intelligent action. If true, AI on a computer is possible in principle. Searle's Chinese room is the standard objection: a person who follows rules for shuffling Chinese characters can produce fluent answers and understand none of them. The lecture's reply is to ask what the person in the room <i>would</i> do to work out meaning: look for correlations between symbols and what happens next. Understanding, in this view, comes from the link to a world outside the room.</p>

<h3>The dimensions of complexity</h3>
<p>Research moves by making simplifying assumptions and relaxing them one at a time. Each assumption is a dimension.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Dimension</th><th>Simple</th><th>Complex</th><th>Where the course relaxes it</th></tr></thead><tbody>
<tr><td>Modularity</td><td>flat</td><td>modular, hierarchical</td><td>2 (hierarchical control)</td></tr>
<tr><td>Representation</td><td>explicit states</td><td>features, then individuals and relations</td><td>3 states, 4 to 6 features, 5 relations</td></tr>
<tr><td>Planning horizon</td><td>static, finite</td><td>indefinite, infinite</td><td>3 and 6 indefinite, 10b infinite</td></tr>
<tr><td>Sensing uncertainty</td><td>fully observable</td><td>partially observable</td><td>8b HMMs, 10b POMDPs</td></tr>
<tr><td>Effect uncertainty</td><td>deterministic</td><td>stochastic</td><td>10b MDPs</td></tr>
<tr><td>Preference</td><td>goals</td><td>complex preferences, utility</td><td>10a</td></tr>
<tr><td>Number of agents</td><td>single</td><td>multiple</td><td>3 (minimax), briefly</td></tr>
<tr><td>Learning</td><td>knowledge is given</td><td>knowledge is learned</td><td>7a, 9a to 9c, 10c</td></tr>
<tr><td>Computational limits</td><td>perfect rationality</td><td>bounded rationality</td><td>throughout (heuristics, sampling, local search)</td></tr>
</tbody></table></div>
<p>The book has a tenth dimension, interaction: does the agent reason offline, before acting, or online, while acting?</p>
<p><b>Why features beat states.</b> The delivery robot's world can be listed as states \(s_1, s_2, \dots\) or described by features: where the robot is, where the user is, whether it holds coffee. Thirty yes-or-no features describe \(2^{30} = 1{,}073{,}741{,}824\) states. An algorithm that works on features can be exponentially faster than one that enumerates states. With individuals and relations you can go further and reason about objects without naming each one, even when there are infinitely many.</p>

<h3>What counts as solving it</h3>
<ul><li><b>Optimal</b>: the best by some measure of quality.</li><li><b>Satisficing</b>: good enough.</li><li><b>Approximately optimal</b>: within a known distance of the best.</li><li><b>Probable</b>: likely, but not certain, to be a solution.</li></ul>
<p>Goals come in kinds too. An <b>achievement goal</b> is a condition to reach (Sam has coffee). A <b>maintenance goal</b> is a condition to keep (never get wet). <b>Complex preferences</b> trade these against each other, and need numbers: an ordinal ranking says which outcome is better, a cardinal utility says by how much. The robot cannot deliver mail and coffee at once, and a wet robot cannot deliver mail at all, so its goals interact.</p>`,
    quiz: [
      { q: 'An agent’s belief state is best described as', o: ['its list of goals', 'what it remembers that can affect future actions', 'the true state of the environment', 'its set of abilities'], a: 1, w: 'It is internal memory. It may be wrong about the world, which is why it is called belief.' },
      { q: 'A problem has 30 binary features. How many explicit states is that?', o: ['60', '900', 'About a thousand', 'About a billion'], a: 3, w: '2 to the power 30 is 1,073,741,824. This gap is why feature-based methods matter.' },
      { q: 'A robot that must never run out of battery has', o: ['an achievement goal', 'a maintenance goal', 'an ordinal preference', 'no goal'], a: 1, w: 'A maintenance goal is a condition to keep true in every state, not one to reach once.' },
      { q: 'Moving from an MDP to a POMDP relaxes which dimension?', o: ['Effect uncertainty', 'Sensing uncertainty', 'Number of agents', 'Modularity'], a: 1, w: 'An MDP already has stochastic effects. The POMDP adds that the state cannot be observed directly.' },
      { q: 'What does the Chinese room argument target?', o: ['The claim that symbol manipulation suffices for understanding', 'The claim that computers are fast enough', 'The Turing test’s time limit', 'The use of probability in AI'], a: 0, w: 'Searle accepts that the room behaves correctly and denies that it understands.' }
    ],
    terms: [['Agent', 'Something that acts in an environment.'], ['Belief state', 'The agent’s internal state: what it remembers that can affect its future actions.'], ['Knowledge base', 'The agent’s stored representation of what it knows about the world.'], ['Level of abstraction', 'How much detail a model keeps. High levels are easier to reason with, low levels more accurate.'], ['Physical symbol system hypothesis', 'Newell and Simon’s claim that symbol manipulation is necessary and sufficient for general intelligent action.'], ['Chinese room', 'Searle’s thought experiment arguing that following symbol rules is not understanding.'], ['Planning horizon', 'How far ahead the agent looks: static, finite, indefinite or infinite.'], ['Fully observable', 'The agent can tell the state of the world from its observations.'], ['Partially observable', 'Several states are consistent with what the agent observes.'], ['Deterministic dynamics', 'The next state is fixed by the current state and the action.'], ['Stochastic dynamics', 'The next state is drawn from a distribution that depends on the current state and action.'], ['Achievement goal', 'A condition the agent should make true.'], ['Maintenance goal', 'A condition the agent should keep true.'], ['Satisficing solution', 'One that is good enough, with no claim to be best.'], ['Bounded rationality', 'Choosing the best action the agent can find within its limits on perception, memory and time.'], ['Hierarchical control', 'A layered agent design in which each layer treats the layer below as its body.']]
  };

  N.l3 = {
    assigned: 'Poole and Mackworth chapter 3, all of it',
    sum: 'Many problems become: find a path in a graph from a start node to a goal node. One generic algorithm covers every method. It keeps a frontier of paths and repeatedly extends one of them. Which path it picks is the strategy: last added gives depth-first, first added gives breadth-first, lowest cost-so-far plus estimated cost-to-go gives A*.',
    goals: ['Turn a problem description into a state-space graph with a start, a goal test and arc costs.', 'Run depth-first, breadth-first, lowest-cost-first, greedy best-first and A* by hand and state what each guarantees.', 'Say when A* is optimal, and what extra condition multiple-path pruning needs.'],
    keys: ['A search problem is a directed graph with arc costs, a start node and a goal test. A solution is a path, and its cost is the sum of its arc costs.',
      'Generic search: take a path off the frontier; if it ends at a goal, return it; otherwise add its one-arc extensions. The selection rule is the whole difference between strategies.',
      'Depth-first uses a stack: linear space, but it can run forever. Breadth-first uses a queue: finds a fewest-arcs path, but space is exponential.',
      'Lowest-cost-first orders the frontier by cost so far. A* orders by f(p) = cost(p) + h(p).',
      'A heuristic is admissible if it never overestimates the remaining cost. A* with an admissible heuristic returns an optimal path, provided branching is finite and arc costs are bounded above zero.',
      'Multiple-path pruning keeps A* optimal only if the heuristic is also consistent: h(n) ≤ cost(n, n′) + h(n′).',
      'Iterative deepening gets breadth-first’s guarantee in depth-first’s space, for a constant-factor cost in time.'],
    body: R`
<h3>From a problem to a graph</h3>
<div class="def"><b>A state-space problem</b> has a set of states; a start state; for each state, the actions available and the state each leads to; a goal test; and a cost for each action. As a graph: states are <b>nodes</b>, actions are <b>arcs</b>, and a solution is a <b>path</b> from the start to a node that passes the goal test.</div>
<p>The lecture's two examples show the range. The delivery robot's graph has one node per location in a building and arc costs equal to distance. The coin-collecting game has states that are tuples (x, y, fuel, which coins are held), so the graph is far too big to draw and is generated on demand. A search algorithm never needs the whole graph, only a function that returns the neighbors of a node.</p>

<h3>The one algorithm</h3>
<pre class="algo">frontier := { ⟨s⟩ : s is a start node }
while frontier is not empty:
    select and remove a path ⟨n0, ..., nk⟩ from frontier
    if goal(nk): return ⟨n0, ..., nk⟩
    for every neighbor n of nk:
        add ⟨n0, ..., nk, n⟩ to frontier
return failure</pre>
<p>Two details matter. The frontier holds <i>paths</i>, not just nodes. And the goal test happens when a path is <i>selected</i>, not when it is added. That second point is what makes the optimality proofs work.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Strategy</th><th>Selects from the frontier</th><th>Guaranteed to find a solution?</th><th>Space</th><th>Time</th></tr></thead><tbody>
<tr><td>Depth-first</td><td>last added (stack)</td><td>No</td><td>linear</td><td>exponential</td></tr>
<tr><td>Breadth-first</td><td>first added (queue)</td><td>Yes, with fewest arcs</td><td>exponential</td><td>exponential</td></tr>
<tr><td>Lowest-cost-first</td><td>minimum cost(p)</td><td>Yes, with least cost</td><td>exponential</td><td>exponential</td></tr>
<tr><td>Greedy best-first</td><td>minimum h(p), over the whole frontier</td><td>No</td><td>exponential</td><td>exponential</td></tr>
<tr><td>Heuristic depth-first</td><td>minimum h among the newest neighbors</td><td>No</td><td>linear</td><td>exponential</td></tr>
<tr><td>A*</td><td>minimum cost(p) + h(p)</td><td>Yes, with least cost</td><td>exponential</td><td>exponential</td></tr>
</tbody></table></div>
<p>"Guaranteed" assumes a finite branching factor and, for the cost-based methods, arc costs bounded below by some \(\epsilon > 0\). With branching factor \(b\) and a shallowest solution \(n\) arcs deep, breadth-first keeps on the order of \(b^n\) paths. Depth-first keeps only the current path and the siblings along it, about \(b \cdot m\) for depth \(m\).</p>

<h3>Heuristics and A*</h3>
<div class="def"><b>A heuristic</b> \(h(n)\) is a cheap estimate of the cost of the cheapest path from \(n\) to a goal. It is <b>admissible</b> if it never overestimates: \(h(n) \le\) the true remaining cost, for every \(n\).</div>
<p>Straight-line distance is admissible for route finding. Manhattan distance is admissible on a grid with four-way moves. A general recipe: solve a <b>relaxed</b> problem with some rules removed. In the sliding-tile puzzle, let tiles move onto occupied squares and you get the sum of Manhattan distances. Let tiles jump anywhere and you get the number of misplaced tiles.</p>
<p>A* scores a path by \(f(p) = \mathrm{cost}(p) + h(p)\): what it has cost so far plus the estimate of what remains. Lowest-cost-first is A* with \(h = 0\). Greedy best-first is A* that ignores cost so far.</p>
<div class="def"><b>Admissibility of A*.</b> If the branching factor is finite, every arc cost is at least some \(\epsilon > 0\), and \(h\) is admissible, then the first solution A* returns is a least-cost solution.</div>
<p><i>Why.</i> Suppose A* selects a path \(p\) that ends at a goal. Then \(f(p) = \mathrm{cost}(p)\) because \(h\) is zero at a goal. Every other path \(p'\) on the frontier has \(f(p') \ge f(p)\). Any solution that extends \(p'\) costs at least \(\mathrm{cost}(p') + h(p') = f(p')\), since \(h\) does not overestimate. So no solution still to be found is cheaper than \(p\). It halts because path costs grow by at least \(\epsilon\) per arc, so only finitely many paths have \(f\) below the cost of the solution.</p>

<div class="ex"><h4>Worked example: greedy best-first versus A*</h4>
<p>The lecture uses a five-node graph S, A, B, C, G on which greedy search returns S-A-C-G and A* returns the cheaper S-A-B-C-G. The arc costs and heuristic values below are illustrative, chosen to reproduce that behavior. Compare them with the slide.</p>
<p>Arcs: S→A 1, A→B 2, A→C 5, B→C 1, C→G 3. Heuristic: h(S)=6, h(A)=5, h(B)=4, h(C)=3, h(G)=0.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Step</th><th>Greedy selects (by h)</th><th>A* selects (by f = cost + h)</th></tr></thead><tbody>
<tr><td>1</td><td>S</td><td>S, f = 0 + 6 = 6</td></tr>
<tr><td>2</td><td>S-A (h = 5)</td><td>S-A, f = 1 + 5 = 6</td></tr>
<tr><td>3</td><td>S-A-C (h = 3 beats B's 4)</td><td>S-A-B, f = 3 + 4 = 7 (beats S-A-C at 6 + 3 = 9)</td></tr>
<tr><td>4</td><td>S-A-C-G, cost 9</td><td>S-A-B-C, f = 4 + 3 = 7</td></tr>
<tr><td>5</td><td></td><td>S-A-B-C-G, f = 7 + 0 = 7, cost 7</td></tr></tbody></table></div>
<p>Greedy is drawn to C because C looks close to the goal, and never notices that the route to C through B was cheaper.</p></div>

<h3>Pruning the search</h3>
<p><b>Cycle checking</b> drops a path whose last node already appears earlier on the same path. For depth-first search this costs almost nothing and removes the infinite loops on finite graphs.</p>
<p><b>Multiple-path pruning</b> keeps a set of nodes already expanded (the closed list) and drops any path that ends at one of them. It subsumes cycle checking and needs memory for every expanded node. The risk is throwing away a cheaper path because a dearer one arrived first. Lowest-cost-first is safe. A* is safe if the heuristic satisfies the <b>monotone restriction</b>, also called consistency:</p>
\[ h(n) \le \mathrm{cost}(n, n') + h(n') \quad \text{for every arc } \langle n, n' \rangle. \]
<p>Then \(f\) never decreases along a path, so the first path A* selects to any node is a cheapest one. Consistency implies admissibility (apply it along a path to the goal) but not the other way round.</p>
<div class="phys"><b>If you think in physics.</b> A consistent heuristic is a potential. Define reduced costs \(c'(n,n') = c(n,n') + h(n') - h(n) \ge 0\). The cost of any start-to-goal path changes by the same constant \(h(\text{goal}) - h(\text{start})\), so optimal paths are unchanged, and A* is exactly lowest-cost-first (Dijkstra) run on the reduced costs. Consistency is the statement that no arc is negative in the new gauge.</div>

<h3>More sophisticated search</h3>
<ul>
<li><b>Iterative deepening.</b> Run depth-first search with a depth bound of 0, then 1, then 2, starting over each time. Space stays linear and the first solution found is a shallowest one. Repeating the shallow levels costs little because the deepest level dominates: the overhead over breadth-first is a constant factor of about \(b/(b-1)\).</li>
<li><b>Direction.</b> Search backward from the goal if the backward branching factor is smaller. <b>Bidirectional search</b> runs from both ends and costs about \(2b^{k/2}\) instead of \(b^k\), provided the two frontiers can be made to meet.</li>
<li><b>Island-driven search.</b> Pick intermediate nodes the path must pass through and solve the \(m\) pieces separately, for about \(m\,b^{k/m}\).</li>
<li><b>Dynamic programming.</b> Work backward from the goal and store, for each node, the exact cost to go:
\[ \mathit{cost\_to\_goal}(n) = \begin{cases} 0 & \text{if } n \text{ is a goal} \\ \min_{\langle n,m\rangle} \big[\mathrm{cost}(n,m) + \mathit{cost\_to\_goal}(m)\big] & \text{otherwise.} \end{cases} \]
This gives a <i>policy</i>, a best next move from every node, at the price of storing the whole graph. It is the perfect heuristic, and it is the equation that becomes the Bellman equation in lecture 10b.</li>
<li><b>Minimax.</b> In a two-player zero-sum game the opponent picks the arcs at alternate levels. Back up values from the leaves, taking the maximum at your levels and the minimum at theirs.</li>
</ul>
<div class="trap"><b>Common slips.</b> Testing for the goal when a path is generated instead of when it is selected (breaks optimality for lowest-cost-first and A*). Calling breadth-first "optimal" without saying it minimizes the number of arcs, not the cost. Forgetting that an admissible heuristic alone does not make A* with a closed list optimal.</div>`,
    quiz: [
      { q: 'Which frontier data structure turns the generic algorithm into depth-first search?', o: ['A queue', 'A stack', 'A priority queue ordered by cost', 'A priority queue ordered by h'], a: 1, w: 'Depth-first always extends the most recently added path, which is last-in, first-out.' },
      { q: 'Breadth-first search finds a path that is optimal in what sense?', o: ['Least total arc cost', 'Fewest arcs', 'Smallest heuristic value', 'It is not optimal in any sense'], a: 1, w: 'It finds the shallowest goal. That is least cost only if all arcs cost the same.' },
      { q: 'A* is guaranteed to return a least-cost path when the heuristic', o: ['is always zero or one', 'never overestimates the true remaining cost', 'never underestimates the true remaining cost', 'equals the cost so far'], a: 1, w: 'That is admissibility. Finite branching and arc costs bounded above zero are also assumed.' },
      { q: 'You add multiple-path pruning to A*. What extra property of h keeps it optimal?', o: ['h(n) ≤ cost(n, n′) + h(n′) on every arc', 'h(n) ≥ cost(n, n′) on every arc', 'h is the same at every node', 'h is at least the number of arcs to the goal'], a: 0, w: 'Consistency makes f non-decreasing along paths, so the first path to reach a node is a cheapest one.' },
      { q: 'Why is iterative deepening used instead of breadth-first search?', o: ['It expands fewer nodes', 'It needs only linear space', 'It finds lower-cost paths', 'It needs no goal test'], a: 1, w: 'It repeats work, expanding more nodes, but stores only one path at a time.' },
      { q: 'Greedy best-first search can fail to find the cheapest path because it', o: ['ignores the heuristic', 'ignores the cost already paid', 'uses a stack', 'never tests for the goal'], a: 1, w: 'It orders the frontier by h alone, so an expensive route to a promising-looking node beats a cheap one.' }
    ],
    terms: [['State space', 'The graph whose nodes are states and whose arcs are actions.'], ['Frontier', 'The set of paths the search has generated and not yet extended.'], ['Branching factor', 'The number of arcs leaving a node.'], ['Depth-first search', 'Extends the most recently added path. Linear space, may not halt.'], ['Breadth-first search', 'Extends the earliest added path. Finds a fewest-arcs solution, exponential space.'], ['Lowest-cost-first search', 'Extends the frontier path with the smallest cost so far. The same idea as Dijkstra’s algorithm.'], ['Heuristic function', 'h(n): a cheap estimate of the cost from n to the nearest goal.'], ['Admissible heuristic', 'One that never overestimates the true remaining cost.'], ['Greedy best-first search', 'Extends the frontier path whose end node has the smallest h.'], ['A* search', 'Extends the frontier path with the smallest f(p) = cost(p) + h(p).'], ['Consistent heuristic', 'Also monotone: h(n) ≤ cost(n, n′) + h(n′) for every arc. Implies admissible.'], ['Cycle checking', 'Dropping a path that revisits a node already on it.'], ['Multiple-path pruning', 'Dropping any path to a node that has already been expanded.'], ['Iterative deepening', 'Repeated depth-bounded depth-first search with a growing bound.'], ['Bidirectional search', 'Searching forward from the start and backward from the goal until the frontiers meet.'], ['Dynamic programming', 'Computing and storing the exact cost to the goal from every node, working backward.'], ['Minimax', 'Backing up game values by maximizing at your moves and minimizing at the opponent’s.'], ['Relaxed problem', 'A version of a problem with some rules removed. Its exact solution cost is an admissible heuristic.']]
  };

  N.l4 = {
    assigned: 'Poole and Mackworth 4.1 to 4.8 (skip 4.9)',
    sum: 'When a state is a set of variables tied together by constraints, you can do much better than blind search. Check each constraint as early as possible (backtracking), remove values that can never be part of a solution (arc consistency), eliminate variables one at a time, or give up completeness and repair a full assignment by local search.',
    goals: ['Pose a problem as variables, domains and constraints.', 'Run arc consistency (AC-3) by hand and interpret its three possible outcomes.', 'Explain greedy descent, random restart, random walk and simulated annealing, and when each helps.'],
    keys: ['A CSP has variables, a domain for each, and constraints. A solution is a total assignment that satisfies every constraint.',
      'Generate-and-test tries all assignments: the product of the domain sizes. Backtracking assigns one variable at a time and rejects a partial assignment as soon as a constraint fails.',
      'An arc ⟨X, c⟩ is arc consistent if every value of X has a supporting value in the other variable of c. AC-3 prunes unsupported values until nothing changes.',
      'After arc consistency: an empty domain means no solution; all domains singleton means that is the solution; otherwise split a domain and recurse.',
      'Variable elimination removes one variable at a time by joining its constraints and projecting it out. Cost is exponential in the size of the largest intermediate constraint.',
      'Local search keeps a complete assignment and changes one variable at a time to reduce the number of violated constraints. It needs randomness to escape local minima.',
      'Simulated annealing accepts a worsening step with probability e^(−Δ/T) and lowers T over time.',
      'Compare randomized algorithms by their runtime distributions, not by a mean or median.'],
    body: R`
<h3>Variables, domains, constraints</h3>
<div class="def"><b>A constraint satisfaction problem (CSP)</b> is a set of variables, a domain of possible values for each, and a set of constraints. A constraint has a scope (the variables it involves) and says which combinations of values are allowed. A <b>solution</b> is an assignment of a value to every variable that satisfies all the constraints. If the constraints come with costs instead of yes or no, it is an optimization problem.</div>
<p>The same problem can be posed in different ways. In a crossword, the variables can be the word slots with words as values (constraints: crossing letters agree), or the squares with letters as values (constraints: each slot spells a word). The first has only binary constraints. The second has constraints over many variables. The course works with unary and binary constraints.</p>
<div class="ex"><h4>The running example</h4>
<p>A delivery robot must schedule activities a to e, each at time 1, 2, 3 or 4. Variables A, B, C, D, E with domain {1, 2, 3, 4} and constraints</p>
\[ B \ne 3,\; C \ne 2,\; A \ne B,\; B \ne C,\; C < D,\; A = D,\; E < A,\; E < B,\; E < C,\; E < D,\; B \ne D. \]
<p>Try it in the demo below. It has exactly one solution.</p></div>

<h3>Exact methods</h3>
<p><b>Generate and test</b> enumerates every total assignment and checks it. Here that is \(4^5 = 1024\) candidates, and it rediscovers the same failure over and over: every assignment with A = 1, B = 1 fails on \(A \ne B\) whatever the other three are.</p>
<p><b>Backtracking</b> fixes an order of variables and does depth-first search over <i>partial</i> assignments. A constraint is checked as soon as all its variables are assigned, and a failure prunes the whole subtree. A = 1, B = 1 is rejected once, not 64 times. The order matters a great deal, and finding the best order is as hard as the problem. The practical aim is to fail high in the tree.</p>
<p><b>Consistency</b> goes one step further and removes values before searching at all. C = 4 can be deleted immediately: no value of D is bigger than 4, so \(C < D\) can never hold.</p>
<div class="def"><b>Arc consistency.</b> Draw the constraint network: a node for each variable, a node for each constraint, and an arc \(\langle X, c\rangle\) for each variable X in the scope of c. The arc \(\langle X, c(X,Y)\rangle\) is <b>arc consistent</b> if for every value \(x\) in the domain of X there is some value \(y\) in the domain of Y with \(c(x,y)\) true. A network is arc consistent when all its arcs are.</div>
<pre class="algo">AC-3 (Mackworth, 1977)
make every domain consistent with its unary constraints
to_do := all arcs ⟨X, c⟩
while to_do is not empty:
    remove an arc ⟨X, c⟩ from to_do
    delete every value of X that has no support in c
    if dom(X) changed:
        add back every arc ⟨Z, c'⟩ with Z ≠ X, where c' involves X and c' ≠ c</pre>
<p>When it stops there are three cases. Some domain is <b>empty</b>: no solution. Every domain has <b>one value</b>: that is the unique solution. Otherwise some domain has several values left and arc consistency alone cannot decide. Then use <b>domain splitting</b>: cut one domain in two, solve each half recursively, and after each split put back only the arcs that the split could have affected. Backtracking search is the special case where the split is into single values. For binary constraints AC-3 runs in time \(O(c\,d^3)\) with \(c\) constraints and domains of size \(d\).</p>
<p><b>Variable elimination</b> is the other exact method. To eliminate X, join all constraints that mention X into one relation, project X out of it, and add the result as a new constraint on X's neighbors. Repeat until one variable is left. The cost is set by the size of the largest relation created, which depends on the elimination order. The same algorithm, with multiplication and summation in place of join and projection, does inference in Bayesian networks in lecture 8a.</p>

<h3>Local search</h3>
<p>Give up the guarantee of finding a solution and work with complete assignments. Start with every variable assigned at random. Score an assignment by its number of <b>conflicts</b> (violated constraints). Repeatedly change one variable's value to reduce the score. Stop at zero.</p>
<p>Variants differ in how much work they do to choose a step: the best variable-value pair overall; a variable in the most conflicts, then its best value; any variable in a conflict, then its best value; or a random variable and value, accepted if it does not make things worse. Cheaper steps are worse steps, and you can take more of them.</p>
<p><b>Greedy descent</b> gets stuck. A <b>local minimum</b> has no improving neighbor and is not a solution. A <b>plateau</b> has neighbors that are equally good. Two kinds of randomness help:</p>
<ul><li><b>Random restart</b>: start again from a new random assignment. It is a big jump and helps when the landscape has many separated basins.</li><li><b>Random walk</b>: sometimes take a random step instead of the best one. It is a small jump and helps escape a shallow local minimum.</li></ul>
<p><b>Simulated annealing</b> blends them with a temperature. Pick a variable and a new value at random. If the new assignment \(n'\) is no worse than the current \(n\), take it. If it is worse, take it with probability</p>
\[ P(\text{accept}) = e^{-(h(n') - h(n))/T}. \]
<p>Start with \(T\) high, so the search wanders, and lower it, so the search settles.</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>Temperature</th><th>1 worse</th><th>2 worse</th><th>3 worse</th></tr></thead><tbody>
<tr><td>10</td><td>0.90</td><td>0.82</td><td>0.74</td></tr><tr><td>1</td><td>0.37</td><td>0.14</td><td>0.05</td></tr><tr><td>0.25</td><td>0.018</td><td>0.0003</td><td>0.000006</td></tr><tr><td>0.1</td><td>0.00005</td><td>2 × 10⁻⁹</td><td>9 × 10⁻¹⁴</td></tr></tbody></table></div>
<div class="phys"><b>If you think in physics.</b> This is the Metropolis algorithm with the number of conflicts as the energy. At fixed \(T\) the chain samples the Boltzmann distribution \(\propto e^{-h/T}\), and cooling slowly concentrates it on the ground states, which are the solutions when a solution exists.</div>
<p>A <b>tabu list</b> stops the search from undoing its last \(k\) changes, which prevents short cycles.</p>

<h3>Populations</h3>
<p><b>Beam search</b> keeps \(k\) assignments and at each step keeps the best \(k\) of all their neighbors. <b>Stochastic beam search</b> chooses the next \(k\) at random, with probability proportional to \(e^{-h/T}\), which keeps the population diverse. <b>Genetic algorithms</b> add <b>crossover</b>: pick two fit parents, cut both assignments at a random position and swap the tails, then mutate a few values. Crossover only helps if variables that work well together sit near each other in the ordering.</p>

<h3>Comparing randomized algorithms</h3>
<p>Suppose one algorithm solves 30% of runs very fast and never finishes the rest, another solves 60% moderately fast, and a third solves 100% slowly. Which is best? Mean and median runtime both give misleading answers. The first algorithm with a restart policy may beat the others. Plot the <b>runtime distribution</b> instead: the fraction of runs solved within \(t\) steps, against \(t\) on a log scale. It shows where restarts pay off.</p>
<div class="trap"><b>Common slips.</b> Checking arc consistency in only one direction: the arcs \(\langle X, c\rangle\) and \(\langle Y, c\rangle\) are separate and both must be processed. Concluding there is a solution because no domain is empty: arc consistency is necessary, not sufficient. Forgetting to re-queue arcs after a domain shrinks.</div>`,
    quiz: [
      { q: 'After AC-3 finishes, every domain has at least two values. What can you conclude?', o: ['The CSP has a solution', 'The CSP has no solution', 'Nothing yet: split a domain or search', 'The CSP has exactly two solutions'], a: 2, w: 'Arc consistency can leave values that are supported pairwise and cannot be combined. You must split or search.' },
      { q: 'Variables X and Y both have domain {1, 2, 3} with the constraint X < Y. After arc consistency the domains are', o: ['X {1, 2}, Y {2, 3}', 'X {1}, Y {3}', 'X {1, 2, 3}, Y {1, 2, 3}', 'X {1, 2}, Y {1, 2, 3}'], a: 0, w: 'X = 3 has no larger Y, and Y = 1 has no smaller X. Everything else has support.' },
      { q: 'Why is backtracking better than generate-and-test?', o: ['It uses less memory', 'It rejects a partial assignment as soon as a constraint fails', 'It always assigns variables in the best order', 'It is randomized'], a: 1, w: 'One failed check prunes every completion of that partial assignment.' },
      { q: 'In simulated annealing at temperature T, a move that adds 2 conflicts is accepted with probability', o: ['2/T', 'e^(−2/T)', '1 − 2T', 'e^(−2T)'], a: 1, w: 'High T makes this close to 1. Low T makes it close to 0.' },
      { q: 'Which technique is the bigger jump in the search space?', o: ['Random walk', 'Random restart', 'They are the same', 'Tabu list'], a: 1, w: 'A restart reassigns every variable. A random-walk step changes one.' },
      { q: 'Why can the mean runtime mislead when comparing stochastic local search algorithms?', o: ['Runtimes are always equal', 'Some runs may never finish, and distributions can have very different shapes', 'The mean is hard to compute', 'Local search is deterministic'], a: 1, w: 'A heavy tail or unfinished runs dominate the mean. The runtime distribution shows the full picture.' }
    ],
    terms: [['Constraint satisfaction problem', 'Variables, domains, and constraints. A solution assigns every variable a value satisfying all constraints.'], ['Domain', 'The set of values a variable may take.'], ['Constraint', 'A condition on a subset of the variables, its scope, saying which value combinations are allowed.'], ['Generate-and-test', 'Enumerate every total assignment and check each one.'], ['Backtracking search', 'Depth-first search over partial assignments that prunes as soon as a constraint is violated.'], ['Constraint network', 'A graph with a node for each variable and each constraint, and an arc between a constraint and each variable in its scope.'], ['Domain consistent', 'A variable whose domain contains no value that violates its unary constraints.'], ['Arc consistent', 'An arc ⟨X, c⟩ is arc consistent if each value of X has some compatible value for the other variable in c.'], ['AC-3', 'The standard arc consistency algorithm: process a queue of arcs, pruning unsupported values and re-queuing affected arcs.'], ['Domain splitting', 'Dividing a domain into parts and solving each resulting CSP, with arc consistency after each split.'], ['Variable elimination (CSP)', 'Removing variables one at a time by joining their constraints and projecting the variable out.'], ['Local search', 'Search over total assignments that moves between neighbors to improve an evaluation function.'], ['Conflict', 'A violated constraint. The number of conflicts is the usual evaluation function for CSP local search.'], ['Greedy descent', 'Always moving to a neighbor with the best evaluation. Also called hill climbing.'], ['Local minimum', 'An assignment that no single change improves and that is not a solution.'], ['Random restart', 'Beginning local search again from a new random assignment.'], ['Random walk', 'Occasionally taking a random step instead of an improving one.'], ['Simulated annealing', 'Local search that accepts worsening steps with probability e^(−Δ/T), with T lowered over time.'], ['Tabu list', 'A short memory of recent changes that may not be undone.'], ['Beam search', 'Local search with k assignments in parallel, keeping the best k neighbors each step.'], ['Genetic algorithm', 'A population method that combines pairs of assignments by crossover and applies random mutation.'], ['Runtime distribution', 'The fraction of runs of a randomized algorithm that finish within a given time, plotted against time.']]
  };

  N.l5 = {
    assigned: 'Poole and Mackworth 5.1 to 5.3 and 13.1 to 13.2',
    sum: 'Declarative problem solving: state what is true in a knowledge base and let a proof procedure derive what follows. Semantics defines what follows (true in every model). A proof procedure computes it. Soundness and completeness say the two agree. For rule-like knowledge the procedures are bottom-up and top-down proof; for arbitrary formulas, conversion to clauses and resolution.',
    goals: ['Decide whether a statement is a logical consequence of a knowledge base using models.', 'Run the bottom-up and top-down proof procedures on a definite-clause knowledge base.', 'Convert a formula to conjunctive normal form and prove a conclusion by resolution refutation.'],
    keys: ['A logic has a syntax, a semantics and a proof procedure.',
      'An interpretation assigns true or false to each atom. A model of a knowledge base is an interpretation in which every statement in it is true.',
      'KB ⊨ g (g is a logical consequence) exactly when g is true in every model of KB.',
      'KB ⊢ g means the proof procedure derives g. Sound: everything derived is entailed. Complete: everything entailed is derived.',
      'Modus ponens and modus tollens are valid. Concluding A from A → B and B is not.',
      'For definite clauses (h ← b₁ ∧ … ∧ bₘ), the bottom-up procedure is sound and complete and computes the minimal model.',
      'Top-down proof works backward from the query. Which atom to work on next does not affect whether a proof exists; which clause to use does, so it needs search.',
      'Resolution refutation: add the negated conclusion, convert to clauses, and derive the empty clause.'],
    body: R`
<h3>Two ways to solve a problem</h3>
<p>The <b>procedural</b> way: work out an algorithm and program it. The knowledge is "how to". The <b>declarative</b> way: write down what is known in a knowledge base (KB), then ask what follows. The knowledge is "what is true", and the same KB answers many different questions. Propositional logic, Prolog and relational databases all work like this.</p>
<div class="def"><b>A logic has three parts.</b> <b>Syntax</b>: what counts as a sentence. <b>Semantics</b>: what sentences mean, which defines when one follows from others. <b>Proof procedure</b>: a mechanical way to derive sentences.</div>

<h3>Semantics: what follows</h3>
<p>Sentences are built from atoms with \(\neg, \wedge, \vee, \rightarrow, \leftrightarrow\). The one that surprises people is implication: \(A \rightarrow B\) is false only when A is true and B is false, so it is equivalent to \(\neg A \vee B\). "If it rains, I carry an umbrella" says nothing about dry days.</p>
<div class="scroll"><table class="tbl num"><thead><tr><th>A</th><th>B</th><th>A → B</th><th>¬A ∨ B</th><th>A ↔ B</th></tr></thead><tbody><tr><td>T</td><td>T</td><td>T</td><td>T</td><td>T</td></tr><tr><td>T</td><td>F</td><td>F</td><td>F</td><td>F</td></tr><tr><td>F</td><td>T</td><td>T</td><td>T</td><td>F</td></tr><tr><td>F</td><td>F</td><td>T</td><td>T</td><td>T</td></tr></tbody></table></div>
<div class="def">An <b>interpretation</b> assigns a truth value to every atom. A <b>model</b> of a set of sentences is an interpretation in which all of them are true. A set with no model is <b>inconsistent</b>. A sentence \(g\) is a <b>logical consequence</b> of KB, written \(\mathit{KB} \models g\), if \(g\) is true in every model of KB.</div>
<p>An argument is valid when its conclusion is a logical consequence of its premises. Equivalently: there is no interpretation that makes the premises true and the conclusion false.</p>
<ul><li><b>Modus ponens</b>: from \(A \rightarrow B\) and \(A\), conclude \(B\). Valid.</li><li><b>Modus tollens</b>: from \(A \rightarrow B\) and \(\neg B\), conclude \(\neg A\). Valid.</li><li>From \(A \rightarrow B\) and \(B\), conclude \(A\). <b>Not valid</b> (the lecture calls it modus bogus). Wet grass does not prove rain.</li></ul>
<div class="ex"><h4>Worked example: the hockey argument</h4>
<p>P: I play hockey. C: I score. H: the goalie is good. Premises: \(P \rightarrow (\neg H \rightarrow C)\) and \(P \rightarrow \neg H\). Conclusion: \(P \rightarrow C\).</p>
<p>Check the models. If P is false, both premises and the conclusion are true. If P is true, the second premise forces H false, then the first forces C true, so the conclusion holds. Every model of the premises satisfies the conclusion, so the argument is valid.</p></div>
<p>One odd corollary: inconsistent premises entail everything. "Elvis is dead. Elvis is not dead. Therefore Jerry is alive" is valid, because no interpretation makes both premises true.</p>

<h3>Proof: computing what follows</h3>
<p>\(\mathit{KB} \vdash g\) means \(g\) can be derived from KB by the proof procedure. Two properties connect derivation to truth:</p>
<ul><li><b>Sound</b>: if \(\mathit{KB} \vdash g\) then \(\mathit{KB} \models g\). It proves only true things.</li><li><b>Complete</b>: if \(\mathit{KB} \models g\) then \(\mathit{KB} \vdash g\). It can prove every true thing.</li></ul>
<p>Truth tables are sound and complete and take \(2^n\) rows. The procedures below do better on the cases that matter.</p>
<p><b>Definite clauses.</b> Much practical knowledge is rules: a <b>definite clause</b> is \(h \leftarrow b_1 \wedge \dots \wedge b_m\), with one atom as head and a conjunction of atoms as body. A fact is a clause with an empty body. The lecture's knowledge base:</p>
<pre class="algo">rain   ← clouds ∧ wind.
clouds ← humid ∧ cyclone.
clouds ← near_sea ∧ cyclone.
wind   ← cyclone.
near_sea.
cyclone.</pre>
<p><b>Bottom-up proof</b> (forward chaining) starts from the facts. Keep a set \(C\) of derived atoms, initially empty. Whenever some clause has every body atom in \(C\) and its head not in \(C\), add the head. Stop when nothing can be added. Here \(C\) grows: {near_sea, cyclone}, then wind, then clouds (by the third clause), then rain. The atom humid is never derived.</p>
<p>It is sound, because each step is modus ponens, and complete: the final \(C\) is itself a model of KB, the <b>minimal model</b>, so anything not in \(C\) is false in some model and is not a consequence. It runs in time linear in the size of the KB.</p>
<p><b>Top-down proof</b> starts from the query and works backward. Write the query as an answer clause, \(\mathit{yes} \leftarrow \mathit{rain}\). Repeatedly pick an atom in the body and replace it with the body of a clause that has that atom as its head:</p>
<pre class="algo">yes ← rain
yes ← clouds ∧ wind
yes ← near_sea ∧ cyclone ∧ wind      (using the third clause for clouds)
yes ← cyclone ∧ wind
yes ← wind
yes ← cyclone
yes ←                                  proved</pre>
<p>There are two kinds of choice. <i>Which atom to select</i> is <b>don't-care</b> nondeterminism: any order works, some are faster. <i>Which clause to use</i> is <b>don't-know</b> nondeterminism: the second clause for clouds leads to humid and fails, so the procedure must be able to back up. Top-down proof is a search problem, and everything in lecture 3 applies.</p>
<p><b>Closed and open worlds.</b> Under the closed-world assumption the KB is taken to be complete, so anything that cannot be proved is false (negation as failure). Under the open-world assumption, failing to prove something tells you nothing.</p>

<h3>Resolution for arbitrary formulas</h3>
<p>Convert everything to <b>conjunctive normal form</b> (CNF), a conjunction of clauses, each a disjunction of literals:</p>
<ol><li>Replace \(A \leftrightarrow B\) with \((A \rightarrow B) \wedge (B \rightarrow A)\).</li><li>Replace \(A \rightarrow B\) with \(\neg A \vee B\).</li><li>Push negations inward with De Morgan's laws.</li><li>Remove double negations.</li><li>Distribute \(\vee\) over \(\wedge\).</li></ol>
<p>The <b>resolution rule</b>: from clauses \(\{A, B\}\) and \(\{C, \neg B\}\) derive \(\{A, C\}\). Resolving \(\{B\}\) with \(\{\neg B\}\) gives the empty clause \(\bot\), a contradiction.</p>
<p><b>Resolution refutation</b> proves \(\mathit{KB} \models g\) by contradiction: add \(\neg g\) to KB, convert to clauses, and resolve until \(\bot\) appears. If no new clause can be derived and \(\bot\) has not appeared, \(g\) does not follow.</p>
<div class="ex"><h4>Worked example: the hockey argument by resolution</h4>
<p>Premises and the negated conclusion \(\neg(P \rightarrow C) \equiv P \wedge \neg C\) give four clauses:</p>
\[ \{\neg P, H, C\},\quad \{\neg P, \neg H\},\quad \{P\},\quad \{\neg C\}. \]
<p>Resolve \(\{P\}\) with \(\{\neg P, H, C\}\) to get \(\{H, C\}\). Resolve that with \(\{\neg C\}\) to get \(\{H\}\). Resolve \(\{P\}\) with \(\{\neg P, \neg H\}\) to get \(\{\neg H\}\). Resolve \(\{H\}\) with \(\{\neg H\}\) to get \(\bot\). The argument is valid.</p></div>
<p><b>CSPs as clauses.</b> A variable Y with values 1 to k becomes k atoms \(y_1, \dots, y_k\), with one clause \(y_1 \vee \dots \vee y_k\) (at least one value) and a clause \(\neg y_i \vee \neg y_j\) for each pair (at most one). A constraint such as \(Y \ne Z\) becomes \(\neg y_i \vee \neg z_i\) for each \(i\). Any CSP solver is then a satisfiability solver and the other way round.</p>

<h3>Beyond propositions</h3>
<p>Sections 13.1 and 13.2 add <b>individuals and relations</b>. Instead of an atom for every fact, write \(\mathit{part\_of}(c, a)\) and rules with variables, such as "a person has a condition if they have a symptom of it". One rule then covers every person and every condition. The proof procedures carry over, with the extra step of matching variables to individuals.</p>
<div class="ex"><h4>The MIU puzzle</h4>
<p>Start from the string MI. Rules: (1) xI becomes xIU; (2) Mx becomes Mxx; (3) replace III with U; (4) delete UU. Can you derive MU? Searching bottom-up or top-down never ends. The answer is no, and you see it by stepping outside the system: count the I's. You start with one. Rule 2 doubles the count, rule 3 subtracts three, the others leave it alone. A number that is not divisible by 3 stays that way under doubling and under subtracting 3, and MU has zero I's. A proof procedure can be sound and still unable to tell you that something is unprovable.</p></div>
<div class="trap"><b>Common slips.</b> Reading \(A \rightarrow B\) as "A causes B" or assuming it says something when A is false. Mixing up \(\models\) (about truth in all models) with \(\vdash\) (about what a procedure outputs). In refutation, negating the premises instead of the conclusion.</div>`,
    quiz: [
      { q: 'KB ⊨ g means', o: ['g is true in at least one model of KB', 'g is true in every model of KB', 'the proof procedure derives g', 'g is an atom in KB'], a: 1, w: 'Entailment is defined semantically, over all models. Derivation by a procedure is the separate symbol ⊢.' },
      { q: 'A proof procedure that never derives anything false, but misses some true consequences, is', o: ['sound but not complete', 'complete but not sound', 'both', 'neither'], a: 0, w: 'Sound means everything derived is entailed. Complete means everything entailed is derived.' },
      { q: 'From "if it rains the grass is wet" and "the grass is wet", concluding "it rained" is', o: ['modus ponens', 'modus tollens', 'invalid', 'resolution'], a: 2, w: 'It affirms the consequent. A sprinkler is a model where the premises hold and the conclusion fails.' },
      { q: 'In top-down proof, which choice may need backtracking?', o: ['Which atom in the answer clause to select', 'Which clause to resolve the selected atom with', 'Both equally', 'Neither'], a: 1, w: 'Atom selection is don’t-care. Clause choice is don’t-know: a wrong clause leads to a dead end.' },
      { q: 'To prove KB ⊨ g by resolution refutation you add', o: ['g to KB', '¬g to KB', '¬KB to g', 'nothing'], a: 1, w: 'If KB together with not g is contradictory, then g is true in every model of KB.' },
      { q: 'Resolving the clauses {¬P, Q} and {P, R} gives', o: ['{Q, R}', '{¬P, P}', '{Q}', 'the empty clause'], a: 0, w: 'P and not P cancel, and the remaining literals are joined.' }
    ],
    terms: [['Knowledge base', 'A set of sentences the agent takes to be true.'], ['Interpretation', 'An assignment of true or false to every atom.'], ['Model', 'An interpretation in which every sentence of a given set is true.'], ['Logical consequence', 'g follows from KB, written KB ⊨ g, if g is true in every model of KB.'], ['Inconsistent', 'Having no model. An inconsistent set entails every sentence.'], ['Soundness', 'Every sentence the proof procedure derives is a logical consequence.'], ['Completeness', 'Every logical consequence can be derived by the proof procedure.'], ['Modus ponens', 'From A → B and A, infer B.'], ['Modus tollens', 'From A → B and not B, infer not A.'], ['Definite clause', 'A rule h ← b₁ ∧ … ∧ bₘ with one atom as head and a conjunction of atoms as body.'], ['Bottom-up proof', 'Forward chaining: repeatedly add the head of any clause whose body is already derived.'], ['Minimal model', 'The set of atoms derived by the bottom-up procedure. It is the smallest model of a definite-clause KB.'], ['Top-down proof', 'Backward chaining: start from the query and replace atoms by clause bodies until nothing is left.'], ['Don’t-know nondeterminism', 'A choice that affects whether a proof is found, so alternatives must be searched.'], ['Closed-world assumption', 'Treating whatever cannot be proved as false.'], ['Conjunctive normal form', 'A conjunction of clauses, each a disjunction of literals.'], ['Resolution', 'The rule that from {A, B} and {C, ¬B} derives {A, C}.'], ['Resolution refutation', 'Proving g by adding ¬g to the KB and deriving the empty clause.']]
  };
})();
