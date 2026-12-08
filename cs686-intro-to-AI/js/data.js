/* Course structure for CS 486/686 (Jesse Hoey's Spring 2022 offering): lectures, videos, slides, readings, extra resources.
   Everything here was read from the course page, the slide decks, the textbook site and the linked resource pages in December 2026. */
(function () {
  var B = 'https://cs.uwaterloo.ca/~jhoey/teaching/cs486/';
  var G = 'https://cs.uwaterloo.ca/~a23gao/cs486686_f21/';
  var M = 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/';
  var K = 'https://inst.eecs.berkeley.edu/~cs188/textbook/';
  var H = 'https://cs50.harvard.edu/ai/weeks/';
  var BV = 'https://ai.berkeley.edu/lecture_videos.html';
  // helpers for the "more ways to learn this" lists: [kind, title, by, url, why]
  function gv(n, title, id, list) {
    var u = id ? 'https://www.youtube.com/watch?v=' + id + '&list=' + list : 'https://www.youtube.com/playlist?list=' + list;
    return ['video', 'Lecture ' + n + ': ' + title, 'Alice Gao, CS 486/686 (Waterloo, Fall 2021)', u, 'Same course, another instructor. Short videos with in-lecture questions.'];
  }
  function gn(n, title, file) {
    return ['notes', 'Lecture notes ' + n + ': ' + title, 'Alice Gao, CS 486/686', G + 'lecture_notes/' + file + '.pdf', 'Written-out notes with worked examples.'];
  }
  function mit(slug, title, why) { return ['video', title, 'Patrick Winston, MIT 6.034', M + slug + '/', why]; }
  function sq(id, title, why) { return ['video', title, 'StatQuest', 'https://youtu.be/' + id, why]; }
  function cs188(path, title, why) { return ['notes', title, 'Berkeley CS 188 online textbook', K + path, why]; }
  function b188(what) { return ['video', 'CS 188 lecture videos: ' + what, 'Dan Klein and Pieter Abbeel, Berkeley', BV, 'Full lectures plus short step-by-step videos. Pick the titles named here from the list.']; }
  function cs50(w, title, why) { return ['video', 'Week ' + w + ': ' + title, 'Brian Yu, Harvard CS50 AI', H + w + '/', why]; }
  var SILVER = 'https://davidstarsilver.wordpress.com/teaching/';
  var SB = 'http://incompleteideas.net/book/the-book-2nd.html';
  var AISPACE = ['tool', 'AISpace2 notebooks', 'Poole, Mackworth and UBC', 'https://aispace2.github.io/AISpace2/', 'Interactive visualizations made for this textbook.'];
  var AIPY = ['tool', 'AIPython', 'Poole and Mackworth', 'https://artint.info/AIPython/', 'Readable Python for every algorithm in the book.'];

  window.C = {
    course: {
      code: 'CS 486/686', title: 'Introduction to Artificial Intelligence', prof: 'Jesse Hoey',
      page: B, outline: B + 'S22CS486Outline.pdf', projects: B + 'projects.html', offering: 'Spring 2022',
      termStart: '2027-01-11', examsStart: '2027-04-15', videoSeconds: 35789
    },
    base: B,
    book2: {
      toc: 'https://artint.info/2e/html2e/ArtInt2e.html', pre: 'https://artint.info/2e/html2e/ArtInt2e.Ch',
      ch: {
        1: ['Artificial Intelligence and Agents', 'What is Artificial Intelligence?', 'A Brief History of Artificial Intelligence', 'Agents Situated in Environments', 'Designing Agents', 'Agent Design Space', 'Prototypical Applications', 'Overview of the Book', 'Review', 'References and Further Reading', 'Exercises'],
        2: ['Agent Architectures and Hierarchical Control', 'Agents', 'Agent Systems', 'Hierarchical Control', 'Acting with Reasoning', 'Review', 'References and Further Reading', 'Exercises'],
        3: ['Searching for Solutions', 'Problem Solving as Search', 'State Spaces', 'Graph Searching', 'A Generic Searching Algorithm', 'Uninformed Search Strategies', 'Heuristic Search', 'Pruning the Search Space', 'More Sophisticated Search', 'Review', 'References and Further Reading', 'Exercises'],
        4: ['Reasoning with Constraints', 'Possible Worlds, Variables, and Constraints', 'Generate-and-Test Algorithms', 'Solving CSPs Using Search', 'Consistency Algorithms', 'Domain Splitting', 'Variable Elimination', 'Local Search', 'Population-Based Methods', 'Optimization', 'Review', 'References and Further Reading', 'Exercises'],
        5: ['Propositions and Inference', 'Propositions', 'Propositional Constraints', 'Propositional Definite Clauses', 'Knowledge Representation Issues', 'Proving by Contradiction', 'Complete Knowledge Assumption', 'Abduction', 'Causal Models', 'Review', 'References and Further Reading', 'Exercises'],
        6: ['Planning with Certainty', 'Representing States, Actions, and Goals', 'Forward Planning', 'Regression Planning', 'Planning as a CSP', 'Partial-Order Planning', 'Review', 'References and Further Reading', 'Exercises'],
        7: ['Supervised Machine Learning', 'Learning Issues', 'Supervised Learning', 'Basic Models for Supervised Learning', 'Overfitting', 'Neural Networks and Deep Learning', 'Composite Models', 'Case-Based Reasoning', 'Learning as Refining the Hypothesis Space', 'Review', 'References and Further Reading', 'Exercises'],
        8: ['Reasoning with Uncertainty', 'Probability', 'Independence', 'Belief Networks', 'Probabilistic Inference', 'Sequential Probability Models', 'Stochastic Simulation', 'Review', 'References and Further Reading', 'Exercises'],
        9: ['Planning with Uncertainty', 'Preferences and Utility', 'One-Off Decisions', 'Sequential Decisions', 'The Value of Information and Control', 'Decision Processes', 'Review', 'References and Further Reading', 'Exercises'],
        10: ['Learning with Uncertainty', 'Probabilistic Learning', 'Unsupervised Learning', 'Learning Belief Networks', 'Bayesian Learning', 'Review', 'References and Further Reading', 'Exercises'],
        12: ['Learning to Act', 'Reinforcement Learning Problem', 'Evolutionary Algorithms', 'Temporal Differences', 'Q-learning', 'Exploration and Exploitation', 'Evaluating Reinforcement Learning Algorithms', 'On-Policy Learning', 'Model-Based Reinforcement Learning', 'Reinforcement Learning with Features', 'Multiagent Reinforcement Learning', 'Review', 'References and Further Reading', 'Exercises'],
        13: ['Individuals and Relations', 'Exploiting Relational Structure', 'Symbols and Semantics', 'Datalog: A Relational Rule Language', 'Proofs and Substitutions']
      },
      sub: { '7.3.1': 'Learning Decision Trees', '7.3.2': 'Linear Regression and Classification' }
    },
    book3: {
      toc: 'https://artint.info/3e/html/ArtInt3e.html', pre: 'https://artint.info/3e/html/ArtInt3e.Ch',
      ch: { 1: 'Artificial Intelligence and Agents', 2: 'Agent Architectures and Hierarchical Control', 3: 'Searching for Solutions', 4: 'Reasoning with Constraints', 5: 'Propositions and Inference', 6: 'Deterministic Planning', 7: 'Supervised Machine Learning', 8: 'Neural Networks and Deep Learning', 9: 'Reasoning with Uncertainty', 10: 'Learning with Uncertainty', 12: 'Planning with Uncertainty', 13: 'Reinforcement Learning', 15: 'Individuals and Relations' }
    },
    parts: [
      { id: 'intro', title: 'Introduction' },
      { id: 'drep', title: 'Deterministic representation' },
      { id: 'dplan', title: 'Deterministic planning' },
      { id: 'dlearn', title: 'Deterministic(ish) learning' },
      { id: 'urep', title: 'Uncertainty: representation' },
      { id: 'ulearn', title: 'Uncertainty: learning' },
      { id: 'uplan', title: 'Uncertainty: planning' }
    ],
    lectures: [
      { id: 'l1a', n: '1a', part: 'intro', title: 'Introduction', dates: 'May 3, 2022', slides: 'lecture1a', size: '229 KB', read: ['1.1'], e3: [1],
        vids: [['H108WDzcLxY', 'Lecture', 749]], demos: [],
        more: [gv(1, 'Intro to AI and CS 486/686', 'eLpRRUihlpw', 'PLdBx38JxhMNvjtIed0ZENZ19kdPQWlZsS'), gn(1, 'Introduction to AI', 'Lecture_01_on_Introduction_to_AI_and_CS_486_686'),
          mit('lecture-1-introduction-and-scope', 'Lecture 1: Introduction and Scope', 'A different opening view of what AI is for.'), cs188('', 'Introduction: agents and rationality', 'Two pages on rational agents.')] },
      { id: 'l1b', n: '1b', part: 'intro', title: 'What is AI?', dates: 'May 5, 2022', slides: 'lecture1b', size: '18.4 MB', read: ['1.1', '1.2'], e3: [1],
        vids: [['V0flteSbu8M', 'Part 1', 1179], ['7j3m_Kl6cVw', 'Part 2', 666]], demos: [],
        more: [gn(1, 'Introduction to AI (definitions of AI)', 'Lecture_01_on_Introduction_to_AI_and_CS_486_686'),
          mit('lecture-19-architectures-gps-soar-subsumption-society-of-mind', 'Lecture 19: Architectures: GPS, SOAR, Subsumption, Society of Mind', 'History of ideas about how to build a whole intelligent system.')] },
      { id: 'l2', n: '2', part: 'drep', title: 'Agents and Abstraction', dates: 'May 5, 2022', slides: 'lecture2', size: '252 KB', read: ['1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '2.1', '2.2', '2.3'], e3: [1, 2],
        vids: [['3p40ttOtV4I', 'Part 1', 444], ['pf2f_kPieL4', 'Part 2', 655]], demos: ['dims'],
        more: [cs188('', 'Introduction: agents, environments, rationality', 'A compact second explanation of the agent view.'),
          mit('lecture-19-architectures-gps-soar-subsumption-society-of-mind', 'Lecture 19: Architectures', 'Agent architectures, including layered control.')] },
      { id: 'l3', n: '3', part: 'drep', title: 'States and Searching', dates: 'May 10 and 12, 2022', slides: 'lecture3', size: '937 KB', read: ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '3.8', '3.9'], e3: [3],
        vids: [['3TPBFu3D2RY', 'Part 1', 954], ['ULJ25454Mb0', 'Part 2', 698], ['zRNRiExm78A', 'Part 3', 1031]], demos: ['search'],
        more: [gv(2, 'Uninformed Search', 'cyG6pLKS1gM', 'PLdBx38JxhMNtyd5owYeShMBGDOuSsTvQs'), gn(2, 'Uninformed Search', 'Lecture_02_on_Uniformed_Search'),
          gv(3, 'Heuristic Search', 'fuTs_mx1Ez0', 'PLdBx38JxhMNvhaEMqiiNE_Ip9Wj1jGpI0'), gn(3, 'Heuristic Search', 'Lecture_03_on_Heuristic_Search'),
          ['post', 'Introduction to the A* Algorithm', 'Red Blob Games', 'https://www.redblobgames.com/pathfinding/a-star/introduction.html', 'The best interactive walk from breadth-first search to Dijkstra to A*.'],
          ['post', 'Amit’s A* pages: heuristics', 'Amit Patel', 'https://theory.stanford.edu/~amitp/GameProgramming/', 'How the choice of heuristic changes what A* explores.'],
          cs188('search/', 'Search', 'State spaces, uninformed search, A*, admissibility and consistency.'), b188('Uninformed Search, Informed Search, and the DFS/BFS and A* step-by-step videos'),
          cs50('0', 'Search', 'DFS, BFS, greedy, A* and minimax with code.'),
          mit('lecture-4-search-depth-first-hill-climbing-beam', 'Lecture 4: Search: Depth-First, Hill Climbing, Beam', 'Search drawn by hand on one running map.'),
          mit('lecture-5-search-optimal-branch-and-bound-a', 'Lecture 5: Search: Optimal, Branch and Bound, A*', 'Why A* needs admissibility, and consistency with an extended list.'),
          mit('lecture-6-search-games-minimax-and-alpha-beta', 'Lecture 6: Search: Games, Minimax, and Alpha-Beta', 'Minimax, which the lecture only touches on.'), AISPACE, AIPY] },
      { id: 'l4', n: '4', part: 'drep', title: 'Features and Constraints', dates: 'May 17 and 19, 2022', slides: 'lecture4', size: '809 KB', read: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8'], e3: [4],
        vids: [['l4RodxGdODU', 'Part 1', 895], ['b-_DEVJIcUo', 'Part 2', 661], ['WLzY8b38Pos', 'Part 3', 869], ['g6JkRyihl4A', 'Part 4', 534]], demos: ['csp', 'anneal'],
        more: [gv(4, 'Constraint Satisfaction Problems', 'a0mxiACQZ2c', 'PLdBx38JxhMNvYa31zG1zt04XVxZyF6fqD'), gn(4, 'Constraint Satisfaction Problems', 'Lecture_04_on_Constraint_Satisfaction_Problems'),
          gv(5, 'Local Search', 'UfBUko9na4s', 'PLdBx38JxhMNuaAiBOseEGgAsfV-eYYvpd'), gn(5, 'Local Search', 'Lecture_05_on_Local_Search'),
          cs188('csp/', 'CSPs', 'Backtracking, filtering, arc consistency, ordering heuristics, local search.'), b188('Constraint Satisfaction Problems I and II'),
          cs50('3', 'Optimization', 'Hill climbing, simulated annealing, constraint satisfaction, backtracking.'),
          mit('lecture-8-constraints-search-domain-reduction', 'Lecture 8: Constraints: Search, Domain Reduction', 'Map coloring and scheduling by domain reduction.'),
          mit('lecture-13-learning-genetic-algorithms', 'Lecture 13: Learning: Genetic Algorithms', 'Population methods: crossover, mutation, diversity.'), AISPACE] },
      { id: 'l5', n: '5', part: 'drep', title: 'Propositions and Inference', dates: 'May 24, 2022', slides: 'lecture5', size: '369 KB', read: ['5.1', '5.2', '5.3', '13.1', '13.2'], e3: [5, 15],
        vids: [['jIX3sh-Qo6Q', 'Part 1', 822], ['TU3Goqi8Hu4', 'Part 2', 679], ['k4bX_iHfyIc', 'Part 3', 1171]], demos: ['logic'],
        more: [cs50('1', 'Knowledge', 'Propositional logic, entailment, model checking, resolution, first-order logic.'),
          cs188('logic/', 'Logic', 'Syntax, semantics, CNF, resolution, forward chaining.'),
          mit('lecture-3-reasoning-goal-trees-and-rule-based-expert-systems', 'Lecture 3: Reasoning: Goal Trees and Rule-Based Expert Systems', 'Forward and backward chaining in a working rule system.'), AIPY] },
      { id: 'l6', n: '6', part: 'dplan', title: 'Planning under Certainty', dates: 'May 24 and 26, 2022', slides: 'lecture6', size: '3.0 MB', read: ['6.1', '6.2', '6.3', '6.4'], e3: [6],
        vids: [['nTJ6zPFi6-4', 'Lecture', 856]], demos: ['plan'],
        more: [['book', 'Chapter 6: Deterministic Planning (3rd edition)', 'Poole and Mackworth', 'https://artint.info/3e/html/ArtInt3e.Ch6.html', 'The newer edition of the assigned chapter.'], AIPY, AISPACE] },
      { id: 'l7a', n: '7a', part: 'dlearn', title: 'Supervised Learning I', dates: 'May 25 and 31, 2022', slides: 'lecture7a', size: '445 KB', read: ['7.1', '7.2', '7.3.1', '7.4'], e3: [7],
        vids: [['ZZ4YkwGhTlo', 'Part 1', 993], ['nafBLzSrxnM', 'Part 2', 631], ['pSLeccPRitw', 'Part 3', 1030]], demos: ['tree', 'entropy'],
        hand: [['dtexample', 'Supervised Learning: an interactive example', 'The decision tree for the discussion-board data, built step by step with information gain.'], ['biasvariance', 'Bias and Variance in Machine Learning', 'Bias, variance and data size, including the over-parameterized case.']],
        more: [gv(6, 'Machine Learning and Decision Trees', '_AOUa53Tzsg', 'PLdBx38JxhMNvRQ1uejkC4Ctvd2hKl8s-r'), gn(6, 'Introduction to Machine Learning', 'Lecture_06_on_Introduction_to_Machine_Learning'),
          gv(7, 'Decision Trees', 'AfreXh0NpzQ', 'PLdBx38JxhMNt239bsIqrbknv8vZtp3iaS'), gn(7, 'Decision Trees', 'Lecture_07_on_Decision_Trees'),
          sq('_L39rN6gz7Y', 'Decision and Classification Trees, Clearly Explained', 'Builds a tree by hand, one split at a time.'), sq('YtebGVx-Fxw', 'Entropy, Clearly Explained', 'Where the formula for entropy comes from.'),
          sq('fSytzGwwBVw', 'Machine Learning Fundamentals: Cross Validation', 'Why and how to hold data out.'), sq('EuBBz3bI-aA', 'Machine Learning Fundamentals: Bias and Variance', 'The two error sources in one picture.'),
          sq('4jRBRDbJemM', 'ROC and AUC', 'Reading an ROC curve.'),
          ['post', 'Decision Trees', 'MLU-Explain', 'https://mlu-explain.github.io/decision-tree/', 'A scroll-driven visual of entropy, information gain and overfitting.'],
          ['post', 'The Bias Variance Tradeoff', 'MLU-Explain', 'https://mlu-explain.github.io/bias-variance/', 'Interactive plots of under- and over-fitting.'],
          mit('lecture-11-learning-identification-trees-disorder', 'Lecture 11: Learning: Identification Trees, Disorder', 'Decision trees motivated from scratch, with disorder as the split measure.'),
          cs50('4', 'Learning', 'Supervised learning, loss, overfitting, regularization.')] },
      { id: 'l8a', n: '8a', part: 'urep', title: 'Reasoning under Uncertainty I', dates: 'June 2 to 14, 2022', slides: 'lecture8a', size: '7.2 MB', read: ['8.1', '8.2', '8.3', '8.4'], e3: [9],
        vids: [['byLESLQ1jiA', 'Part 1', 946], ['9uWO98AW8ow', 'Part 2', 810], ['FK9wOoGbkSw', 'Part 3', 958], ['CP3VCJuSEMM', 'Part 4', 851], ['NRQCwKCO5mw', 'Part 5', 997]], demos: ['bayes'],
        more: [gv(10, 'Introduction to Uncertainty and Probability', '6jx5x_c1w78', 'PLdBx38JxhMNvTPlnR7vpM3bZ_myZ9420I'), gn(10, 'Uncertainty and Probability', 'Lecture_10_on_Uncertainty_and_Probability'),
          gv(11, 'Independence and Bayesian Networks', 't2eOxmoRsuo', 'PLdBx38JxhMNv39o2Q3rQUkc6Lsc2AB4Vi'), gn(11, 'Independence and Bayesian Networks', 'Lecture_11_on_Independence_and_Bayesian_Networks'),
          gv(12, 'Bayesian Networks', '38lbCtB4Q1o', 'PLdBx38JxhMNsihN1q71ouR7KaQ7wV1sal'), gn(12, 'Bayesian Networks', 'Lecture_12_on_Bayesian_Networks'),
          gv(13, 'Variable Elimination Algorithm', 'dkgLUCCyrIU', 'PLdBx38JxhMNsJ4QcZ7OaIaSE1HBYNs-7u'), gn(13, 'Variable Elimination Algorithm', 'Lecture_13_on_Variable_Elimination_Algorithm'),
          ['video', 'Bayes theorem, the geometry of changing beliefs', '3Blue1Brown', 'https://www.3blue1brown.com/lessons/bayes-theorem', 'Bayes’ rule as areas of a square.'],
          ['post', 'Bayesian Inference', 'Seeing Theory (Brown University)', 'https://seeing-theory.brown.edu/bayesian-inference/index.html', 'Interactive Bayes’ rule, likelihood and prior-to-posterior updating.'],
          cs188('bayes-nets/', 'Bayes Nets', 'Representation, d-separation, exact inference, variable elimination, sampling.'), b188('Probability, Bayes’ Nets: Representation, Independence, Inference, and the D-Separation and Variable Elimination step-by-step videos'),
          ['notes', 'Bayesian networks', 'Stanford CS 228 notes', 'https://ermongroup.github.io/cs228-notes/representation/directed/', 'A more formal treatment of factorization and d-separation.'],
          ['notes', 'Variable elimination', 'Stanford CS 228 notes', 'https://ermongroup.github.io/cs228-notes/inference/ve/', 'Factors, elimination orderings and treewidth.'],
          cs50('2', 'Uncertainty', 'Probability, Bayesian networks, sampling, Markov models.'),
          mit('lecture-21-probabilistic-inference-i', 'Lecture 21: Probabilistic Inference I', 'Why joint tables explode and how belief nets fix it.'), mit('lecture-22-probabilistic-inference-ii', 'Lecture 22: Probabilistic Inference II', 'Using and learning belief nets.')] },
      { id: 'l8b', n: '8b', part: 'urep', title: 'Reasoning under Uncertainty II', dates: 'June 16 and 21, 2022', slides: 'lecture8b', size: '2.5 MB', read: ['8.5', '8.6', '8.7'], e3: [9],
        vids: [['ldu7E0r7zA8', 'Part 1', 912], ['MZz6EJgNsHE', 'Part 2', 1030], ['6X5wSFQT5Dw', 'Part 3', 477]], demos: ['hmm', 'sample'],
        hand: [['robotloc', 'Kidnapped Robot Localization', 'The 16-location corridor example worked through as a Bayesian network.']],
        more: [gv(14, 'Hidden Markov Models Part 1', 'G6gWGMYQVEk', 'PLdBx38JxhMNtL3J7ieNpUQvc7y3bKYgx-'), gn(14, 'Hidden Markov Models 1', 'Lecture_14_on_Hidden_Markov_Models_1'),
          gv(15, 'Hidden Markov Models Part 2', 'A-gTxz-CrsE', 'PLdBx38JxhMNt1X-C4rCc0XBOldXn2jhRL'), gn(15, 'Hidden Markov Models 2', 'Lecture_15_on_Hidden_Markov_Models_2'),
          cs188('hmms/', 'HMMs', 'Markov models, the forward algorithm, Viterbi, particle filtering.'), b188('Markov Models, Hidden Markov Models, Bayes’ Nets: Sampling, and the Sampling step-by-step video'),
          ['post', 'Markov Chains explained visually', 'Setosa', 'https://setosa.io/ev/markov-chains/', 'Play with transition matrices and watch the chain run.'],
          ['notes', 'Sampling-based inference', 'Stanford CS 228 notes', 'https://ermongroup.github.io/cs228-notes/inference/sampling/', 'Forward, rejection and importance sampling, then MCMC.']] },
      { id: 'l9a', n: '9a', part: 'ulearn', title: 'Bayesian Learning', dates: 'June 23, 2022', slides: 'lecture9a', size: '257 KB', read: ['10.1', '10.4'], e3: [10],
        vids: [['D5cGJVr0KcA', 'Part 1', 758], ['60TUfmENKWQ', 'Part 2', 815]], demos: ['candy', 'beta'],
        hand: [['bayesian-learning', 'Bayesian Learning Example', 'Bayesian, MAP and maximum-likelihood estimates for the candy bag, then with a Beta prior.'], ['naivebayesml', 'Maximum Likelihood and EM for Naïve Bayes', 'Derives the ML estimates and the Laplace correction.'], ['biasvariance', 'Bias and Variance in Machine Learning', 'Referenced again in this lecture.']],
        more: [['post', 'Bayesian Inference', 'Seeing Theory (Brown University)', 'https://seeing-theory.brown.edu/bayesian-inference/index.html', 'Drag the prior and watch the posterior respond to data.'],
          sq('O2L2Uv9pdDA', 'Naive Bayes', 'The classifier computed by hand, including the zero-count problem.'),
          cs188('ml/', 'Machine Learning', 'Naive Bayes, maximum likelihood, Laplace smoothing.'), b188('Machine Learning: Naive Bayes, and the Maximum Likelihood and Laplace Smoothing step-by-step videos'),
          ['book', 'Information Theory, Inference, and Learning Algorithms (free online), chapter 28', 'David MacKay', 'https://www.inference.org.uk/itila/book.html', 'The Occam’s razor figure in the slides comes from this chapter.'],
          ['video', 'Bayes theorem, the geometry of changing beliefs', '3Blue1Brown', 'https://www.3blue1brown.com/lessons/bayes-theorem', 'A refresher on the update itself.']] },
      { id: 'l9b', n: '9b', part: 'ulearn', title: 'Supervised Learning under Uncertainty', dates: 'June 28, 2022', slides: 'lecture9b', size: '1.2 MB', read: ['7.3.2', '7.5', '7.6'], e3: [7, 8],
        vids: [['imz4TyzafRw', 'Part 1', 702], ['FEGLseQzmxg', 'Part 2', 957]], demos: ['nn'],
        more: [gv(8, 'Artificial Neural Networks Part 1', 'xBZvUp4qesQ', 'PLdBx38JxhMNscviYm_y78v8TCfdzZnu_D'), gn(8, 'Neural Networks 1', 'Lecture_08_on_Neural_Networks_1'),
          gv(9, 'Artificial Neural Networks Part 2', '-Q0rW8DiDjM', 'PLdBx38JxhMNsicdzNpLWOp16MDxyRD8o5'), gn(9, 'Neural Networks 2', 'Lecture_09_on_Neural_Networks_2'),
          ['video', 'But what is a Neural Network?', '3Blue1Brown', 'https://www.3blue1brown.com/lessons/neural-networks', 'The clearest picture of layers, weights and activations.'],
          ['video', 'Backpropagation, intuitively', '3Blue1Brown', 'https://www.3blue1brown.com/lessons/backpropagation', 'What each weight update is trying to do.'],
          ['post', 'Calculus on Computational Graphs: Backpropagation', 'Chris Olah', 'https://colah.github.io/posts/2015-08-Backprop/', 'Backprop as reverse-mode differentiation on a graph.'],
          ['tool', 'A Neural Network Playground', 'TensorFlow', 'https://playground.tensorflow.org/', 'Train small networks in the browser. Try XOR and the circle.'],
          sq('sDv4f4s2SB8', 'Gradient Descent', 'Step-by-step numeric example.'), sq('yIYKR4sgzI8', 'Logistic Regression', 'From a line to a probability.'),
          sq('CqOfi41LfDw', 'Neural Networks Part 1: The Essential Main Ideas', 'A network as a flexible curve.'), sq('IN2XmBhILt4', 'Neural Networks Part 2: Backpropagation Main Ideas', 'Chain rule on one small network.'),
          sq('efR1C6CvhmE', 'Support Vector Machines', 'Margins and the kernel trick.'), sq('Q81RR3yKn30', 'Regularization Part 1: L2, Ridge Regression', 'Why a penalty reduces variance.'),
          mit('lecture-12a-neural-nets', 'Lecture 12A: Neural Nets', 'Backpropagation derived on the board.'), mit('lecture-12b-deep-neural-nets', 'Lecture 12B: Deep Neural Nets', 'Convolution, pooling, dropout.'),
          mit('lecture-16-learning-support-vector-machines', 'Lecture 16: Learning: Support Vector Machines', 'The widest-street derivation and kernels.'), mit('lecture-17-learning-boosting', 'Lecture 17: Learning: Boosting', 'How weak classifiers combine.'),
          cs50('5', 'Neural Networks', 'Perceptrons to backprop to convolution, with code.'),
          ['book', 'Deep Learning (free online)', 'Goodfellow, Bengio and Courville', 'http://www.deeplearningbook.org/', 'Listed by the course as a secondary reading.'],
          ['book', 'Chapter 8: Neural Networks and Deep Learning (3rd edition)', 'Poole and Mackworth', 'https://artint.info/3e/html/ArtInt3e.Ch8.html', 'A full chapter that the 2nd edition only had as a section.']] },
      { id: 'l9c', n: '9c', part: 'ulearn', title: 'Unsupervised Learning', dates: 'June 30, 2022', slides: 'lecture9c', size: '515 KB', read: ['10.2', '10.3', '10.5'], e3: [10],
        vids: [['YBRhj_nlqf0', 'Part 1', 755], ['LS9q1UornIM', 'Part 2', 339]], demos: ['kmeans'],
        hand: [['naivebayesml', 'Maximum Likelihood and EM for Naïve Bayes', 'The EM updates for a hidden class variable, derived in full.']],
        more: [sq('4b5d3muPQmA', 'K-Means Clustering', 'The assign-and-update loop, and choosing k.'),
          b188('Machine Learning: Kernels and Clustering'),
          ['book', 'Information Theory, Inference, and Learning Algorithms (free online), chapters 20 and 22', 'David MacKay', 'https://www.inference.org.uk/itila/book.html', 'K-means, then soft K-means, then EM as the same idea made exact.'],
          cs50('4', 'Learning', 'Includes k-means clustering.'),
          ['book', 'Chapter 10: Learning with Uncertainty (3rd edition)', 'Poole and Mackworth', 'https://artint.info/3e/html/ArtInt3e.Ch10.html', 'The newer edition of the assigned chapter.']] },
      { id: 'l10a', n: '10a', part: 'uplan', title: 'Planning under Uncertainty I', dates: 'July 5 to 7, 2022', slides: 'lecture10a', size: '365 KB', read: ['9.1', '9.2', '9.3'], e3: [12],
        vids: [['TBEDLEX9OH8', 'Part 1', 1300], ['IjFc2Qpa6jQ', 'Worked example 1', 184], ['bdUHCGfSsMo', 'Part 2', 1180], ['Z0RO6vrTAVI', 'Worked example 2', 1135]], demos: ['decide'],
        more: [gv(16, 'Decision Theory and Decision Networks', '7WAECSGv-OE', 'PLdBx38JxhMNvzLKksT773eipQN8eXBnCZ'), gn(16, 'Decision Networks 1', 'Lecture_16_on_Decision_Network_1'), gn(17, 'Decision Networks 2', 'Lecture_17_on_Decision_Network_2'),
          cs188('vpis/', 'Decision Networks and VPI', 'Decision networks and the value of perfect information.'), b188('Expectimax and Utilities, and Decision Diagrams / Value of Perfect Information'),
          ['book', 'Section 9.4: The Value of Information and Control', 'Poole and Mackworth', 'https://artint.info/2e/html2e/ArtInt2e.Ch9.S4.html', 'Not assigned, but it answers the natural next question: what is an observation worth?']] },
      { id: 'l10b', n: '10b', part: 'uplan', title: 'Planning under Uncertainty II', dates: 'July 12 to 14, 2022', slides: 'lecture10b', size: '877 KB', read: ['9.5'], e3: [12],
        vids: [['tACV4thsDdY', 'Part 1', 1897], ['onJvfm1XDig', 'Worked example 1', 405], ['G-3JJyIp4hc', 'Part 2 (optional)', 939]], demos: ['mdp'],
        more: [gn(18, 'Markov Decision Processes 1', 'Lecture_18_on_Markov_Decision_Process_1'), gv(19, 'Markov Decision Processes Part 2', '', 'PLdBx38JxhMNvwADKfTUI5uy3pmcPeLG2T'), gn(19, 'Markov Decision Processes 2', 'Lecture_19_on_Markov_Decision_Process_2'),
          cs188('mdp/', 'MDPs', 'Bellman equations, value iteration, policy iteration.'), b188('Markov Decision Processes I and II'),
          ['video', 'Lecture 2: Markov Decision Processes, and Lecture 3: Planning by Dynamic Programming', 'David Silver, UCL reinforcement learning course', SILVER, 'The standard lectures on MDPs and value iteration. Slides and videos are linked from this page.'],
          ['book', 'Reinforcement Learning: An Introduction, chapters 3 and 4 (free online)', 'Sutton and Barto', SB, 'The reference text for MDPs and dynamic programming.'],
          ['tool', 'GridWorld: Dynamic Programming demo', 'Andrej Karpathy, REINFORCEjs', 'https://cs.stanford.edu/people/karpathy/reinforcejs/gridworld_dp.html', 'Watch policy evaluation and improvement on a grid.'],
          ['post', 'POMDPs for Dummies', 'Tony Cassandra', 'https://www.pomdp.org/tutorial/', 'Belief states and α-vectors from first principles, for the optional part.']] },
      { id: 'l10c', n: '10c', part: 'uplan', title: 'Planning under Uncertainty III', dates: 'July 19, 2022', slides: 'lecture10c', size: '3.4 MB', read: ['12.1', '12.3', '12.4', '12.5', '12.6', '12.7', '12.8', '12.9'], e3: [13],
        vids: [['cFx8eZz8LOY', 'Part 1', 1000], ['0x351tWGrX4', 'Part 2', 925]], demos: ['rl'],
        more: [gv(20, 'Reinforcement Learning Part 1', '', 'PLdBx38JxhMNsYKPvtccZM3sIz4Ccs-n5A'), gn(20, 'Reinforcement Learning 1', 'Lecture_20_on_Reinforcement_Learning_1'),
          gv(21, 'Reinforcement Learning Part 2', '', 'PLdBx38JxhMNu4D2ccwL5xF8rnlEHS6I42'), gn(21, 'Reinforcement Learning 2', 'Lecture_21_on_Reinforcement_Learning_2'),
          cs188('rl/', 'RL', 'Model-based and model-free learning, TD, Q-learning, exploration, approximate Q-learning.'), b188('Reinforcement Learning I and II'),
          ['video', 'Lectures 4 to 6 and 9: Model-Free Prediction, Model-Free Control, Value Function Approximation, Exploration and Exploitation', 'David Silver, UCL reinforcement learning course', SILVER, 'TD learning, SARSA, Q-learning and function approximation in depth.'],
          ['book', 'Reinforcement Learning: An Introduction, chapters 2 and 6 (free online)', 'Sutton and Barto', SB, 'Bandits and temporal-difference learning.'],
          ['post', 'A (Long) Peek into Reinforcement Learning', 'Lilian Weng', 'https://lilianweng.github.io/posts/2018-02-19-rl-overview/', 'One long page that connects MDPs, TD, Q-learning and DQN.'],
          ['tool', 'GridWorld: Temporal Difference Learning demo', 'Andrej Karpathy, REINFORCEjs', 'https://cs.stanford.edu/people/karpathy/reinforcejs/gridworld_td.html', 'Q-learning and SARSA agents learning live.'],
          cs50('4', 'Learning', 'Includes a short treatment of Q-learning.')] }
    ],
    // Places to go when one explanation is not enough. All free.
    shelves: [
      ['course', 'CS 486/686 Fall 2021 schedule', 'Alice Gao (Waterloo)', G + 'schedule.shtml', 'Videos, slides and notes for 23 lectures of the same course.'],
      ['course', 'CS 486/686 Fall 2026', 'Kate Larson (Waterloo)', 'https://cs.uwaterloo.ca/~klarson/teaching/F26-486', 'The most recent offering. Uses the 3rd edition of the textbook.'],
      ['course', 'CS 486/686 Winter 2026', 'Pascal Poupart (Waterloo)', 'https://cs.uwaterloo.ca/~ppoupart/teaching/cs486-winter26', 'Another recent offering, with slides on its schedule page.'],
      ['course', 'CS 188 online textbook', 'UC Berkeley', K, 'Concise notes on search, CSPs, MDPs, RL, Bayes nets, HMMs, ML and logic.'],
      ['course', 'CS 188 lecture videos', 'UC Berkeley', BV, 'Full lecture recordings and step-by-step videos.'],
      ['course', 'CS50’s Introduction to Artificial Intelligence with Python', 'Harvard', 'https://cs50.harvard.edu/ai/', 'Seven long lectures with code.'],
      ['course', '6.034 Artificial Intelligence lecture videos', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/video_galleries/lecture-videos/', 'Patrick Winston at the blackboard.'],
      ['video', 'StatQuest video index', 'Josh Starmer', 'https://statquest.org/video_index.html', 'Short, concrete videos on almost every machine learning idea.'],
      ['video', 'Neural networks series', '3Blue1Brown', 'https://www.3blue1brown.com/topics/neural-networks', 'Visual explanations of networks, gradient descent and backpropagation.'],
      ['book', 'Reinforcement Learning: An Introduction', 'Sutton and Barto', SB, 'Free online. Also a listed textbook in the Fall 2026 offering.'],
      ['book', 'Artificial Intelligence: A Modern Approach', 'Russell and Norvig', 'http://aima.cs.berkeley.edu/', 'Secondary reading named on the course page.'],
      ['book', 'Deep Learning', 'Goodfellow, Bengio and Courville', 'http://www.deeplearningbook.org/', 'Secondary reading named on the course page.'],
      ['tool', 'AIPython', 'Poole and Mackworth', 'https://artint.info/AIPython/', 'Python code for the textbook’s algorithms.'],
      ['tool', 'Textbook online resources', 'Poole and Mackworth', 'http://artint.info/2e/online.html', 'Slides, code and applets that go with the 2nd edition.']
    ],
    notes: {}
  };
})();
