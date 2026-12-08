/* À voix haute — the eight worlds and the science shelves */
(function () {
  'use strict';
  const D = window.AVH.data;

  D.WORLDS = [
    { id: 'histoire', fr: 'Histoire', en: 'France, Europe and the world, told in the past tenses', line: 'Raconter : passé composé, imparfait, passé simple',
      topics: ['La Commune de Paris', 'La décolonisation', 'La révolution industrielle', 'La Renaissance', 'L’Empire romain', 'La guerre de Cent Ans', 'L’affaire Dreyfus', 'La Première Guerre mondiale', 'Le Front populaire', 'La guerre d’Algérie', 'Les croisades', 'Marco Polo'] },
    { id: 'idees', fr: 'Idées', en: 'French, German and Greek philosophy; French feminists', line: 'Argumenter : concession, hypothèse, subjonctif',
      topics: ['Sartre et la liberté', 'Simone Weil et l’attention', 'Hegel et la dialectique', 'Aristote et l’amitié', 'Épicure et le plaisir', 'Kant et le devoir', 'Spinoza et la joie', 'Bergson et le temps', 'Hannah Arendt', 'Michel Foucault', 'Monique Wittig', 'Hélène Cixous', 'Socrate et le dialogue', 'Montesquieu et la séparation des pouvoirs'] },
    { id: 'sciences', fr: 'Sciences', en: 'Physics, mathematics, computing and AI, said aloud', line: 'Expliquer : définir, démontrer, vulgariser',
      topics: ['Sophie Germain', 'Marie Curie', 'Fourier et la chaleur', 'Le dernier théorème de Fermat', 'La mécanique quantique', 'Le modèle standard', 'Les trous noirs', 'L’entropie', 'La théorie des catégories', 'Les nœuds', 'La cohomologie', 'L’homologie', 'L’apprentissage par renforcement', 'L’interprétabilité des réseaux de neurones', 'La cryptographie', 'Le théorème de Gödel'] },
    { id: 'scene', fr: 'Scène et musique', en: 'Musicals, song and pop, theatre, ballet, making music', line: 'Écouter, raconter, dire un texte',
      topics: ['Le Roi Soleil', 'Mozart, l’opéra rock', 'Roméo et Juliette, de la haine à l’amour', '1789 : Les Amants de la Bastille', 'Broadway en version française', 'Le Festival d’Avignon', 'Marius Petipa, un Français à Saint-Pétersbourg', 'Le tango', 'Le jazz à Paris', 'L’opéra', 'La Comédie-Française', 'Jouer du piano'],
      vocab: [['une gamme', 'a scale'], ['un accord', 'a chord'], ['une mesure', 'a bar'], ['la clé de sol', 'the treble clef'], ['un dièse', 'a sharp'], ['un bémol', 'a flat'], ['majeur, mineur', 'major, minor'], ['une partition', 'a score'], ['un couplet', 'a verse'], ['un refrain', 'a chorus'], ['un pont', 'a bridge'], ['enregistrer', 'to record'], ['mixer', 'to mix'], ['un clavier', 'a keyboard'], ['un orgue', 'an organ'], ['do, ré, mi, fa, sol, la, si', 'C, D, E, F, G, A, B']] },
    { id: 'lettres', fr: 'Lettres et langues', en: 'Literature, poems, linguistics, phonetics, comparing languages', line: 'Lire à voix haute, comparer, analyser',
      topics: ['Madame de La Fayette', 'Colette', 'Marguerite Duras', 'Annie Ernaux', 'Apollinaire', 'Les familles de langues', 'Les créoles', 'La traduction', 'L’étymologie', 'Les langues régionales de France', 'L’orthographe française', 'Le latin dans le français'] },
    { id: 'culture', fr: 'Culture et art de vivre', en: 'Arts, fashion, food, festivals, Paris and the regions', line: 'Décrire, comparer, recommander',
      topics: ['La Bretagne', 'L’Alsace', 'La baguette', 'Les marchés', 'Le Festival de Cannes', 'Le Pays basque', 'La Belgique francophone', 'La Suisse romande', 'La haute couture', 'La bande dessinée', 'Le Tour de France', 'Noël en France'] },
    { id: 'societe', fr: 'Société et quotidien', en: 'School and university, daily life, dating, travel, debates', line: 'Vivre en français : demander, répondre, débattre',
      topics: ['Le système de santé', 'Les grandes écoles', 'Étudier en France', 'Les réseaux sociaux', 'Ouvrir un compte en banque', 'Le télétravail', 'Les trente-cinq heures', 'Le bénévolat', 'Voter en France', 'Le premier rendez-vous', 'La colocation', 'Les transports à Paris'] },
    { id: 'corps', fr: 'Corps et santé', en: 'Yoga, strength training, nutrition, mental health, sexuality', line: 'Guider, conseiller, nuancer',
      topics: ['Courir', 'Le Pilates', 'Être végétarienne en France', 'Le sucre', 'Vieillir', 'Les protéines', 'La respiration', 'Les étirements', 'La fin de vie', 'La douleur', 'Le dos', 'L’hydratation'] }
  ];

  /* How to say formulas aloud: [written, spoken] */
  D.DIRE_MATHS = [
    ['a + b = c', 'a plus b égale c'], ['a − b', 'a moins b'], ['a × b', 'a fois b'], ['a / b', 'a sur b'],
    ['x²', 'x au carré'], ['x³', 'x au cube'], ['xⁿ', 'x puissance n'], ['√x', 'racine carrée de x'],
    ['f(x)', 'f de x'], ['f : E → F', 'f de E dans F'], ['x ∈ E', 'x appartient à E'], ['A ⊂ B', 'A est inclus dans B'],
    ['A ∩ B', 'A inter B'], ['A ∪ B', 'A union B'], ['∀x', 'pour tout x'], ['∃x', 'il existe x'],
    ['P ⇒ Q', 'P implique Q'], ['P ⇔ Q', 'P si et seulement si Q'], ['x → ∞', 'x tend vers l’infini'], ['lim f(x), x → a', 'la limite de f de x quand x tend vers a'],
    ['∑ᵢ₌₁ⁿ aᵢ', 'la somme pour i allant de un à n des a indice i'], ['∫ₐᵇ f(x) dx', 'l’intégrale de a à b de f de x d x'],
    ['df/dx', 'd f sur d x'], ['∂f/∂x', 'd rond f sur d rond x'], ['f′, f″', 'f prime, f seconde'],
    ['a ≤ b', 'a inférieur ou égal à b'], ['a < b', 'a strictement inférieur à b'], ['a ≠ b', 'a différent de b'], ['a ≈ b', 'a à peu près égal à b'],
    ['|x|', 'valeur absolue de x'], ['‖v‖', 'norme de v'], ['n!', 'factorielle n'], ['A⁻¹', 'A moins un, l’inverse de A'], ['xᵢ', 'x indice i'],
    ['V ⊗ W', 'V tenseur W'], ['V ⊕ W', 'V somme directe W'], ['G/H', 'G sur H, le quotient de G par H'], ['[X, Y]', 'le crochet de X et Y'],
    ['ψ, φ, ℏ', 'psi, phi, h barre'], ['3,14', 'trois virgule quatorze'], ['10⁻³', 'dix puissance moins trois']
  ];
  D.PREUVE = [
    ['Soit E un espace vectoriel.', 'Let E be a vector space.'], ['Supposons que f soit continue.', 'Assume that f is continuous. (subjunctive after supposons que)'],
    ['On a alors l’égalité suivante.', 'We then have the following equality.'], ['Il s’ensuit que la suite converge.', 'It follows that the sequence converges.'],
    ['On en déduit que le noyau est trivial.', 'We deduce that the kernel is trivial.'], ['Il suffit de montrer que l’application est injective.', 'It is enough to show that the map is injective.'],
    ['Raisonnons par l’absurde.', 'Let us argue by contradiction.'], ['On procède par récurrence sur n.', 'We proceed by induction on n.'],
    ['Sans perte de généralité, on peut supposer n positif.', 'Without loss of generality we may assume n positive.'], ['D’après le théorème précédent, la limite existe.', 'By the previous theorem, the limit exists.'],
    ['Or cette fonction n’est pas bornée, d’où la contradiction.', 'But this function is not bounded, hence the contradiction.'], ['Ce qu’il fallait démontrer.', 'Which was to be proved (CQFD).']
  ];

  /* Field shelves: terms and three seminar sentences to say */
  D.FIELDS = [
    { id: 'qft', fr: 'Théorie quantique des champs', en: 'Quantum field theory',
      terms: [['un champ', 'a field'], ['une théorie de jauge', 'a gauge theory'], ['le lagrangien', 'the Lagrangian'], ['l’intégrale de chemin', 'the path integral'], ['un propagateur', 'a propagator'], ['un diagramme de Feynman', 'a Feynman diagram'], ['la renormalisation', 'renormalisation'], ['une constante de couplage', 'a coupling constant'], ['la brisure spontanée de symétrie', 'spontaneous symmetry breaking'], ['le vide', 'the vacuum'], ['l’état fondamental', 'the ground state'], ['une fonction de corrélation', 'a correlation function'], ['une anomalie', 'an anomaly'], ['une théorie topologique des champs', 'a topological field theory']],
      say: ['On considère un champ scalaire sur l’espace-temps de Minkowski.', 'L’intégrale de chemin se calcule en sommant sur toutes les configurations du champ.', 'Après renormalisation, la constante de couplage dépend de l’échelle d’énergie.'] },
    { id: 'stat', fr: 'Théorie statistique des champs', en: 'Statistical field theory',
      terms: [['la fonction de partition', 'the partition function'], ['une transition de phase', 'a phase transition'], ['le point critique', 'the critical point'], ['un exposant critique', 'a critical exponent'], ['un paramètre d’ordre', 'an order parameter'], ['le champ moyen', 'mean field'], ['le modèle d’Ising', 'the Ising model'], ['un réseau', 'a lattice'], ['une loi d’échelle', 'a scaling law'], ['une classe d’universalité', 'a universality class'], ['la longueur de corrélation', 'the correlation length'], ['le groupe de renormalisation', 'the renormalisation group']],
      say: ['Au voisinage du point critique, la longueur de corrélation diverge.', 'Deux systèmes très différents peuvent appartenir à la même classe d’universalité.', 'Le groupe de renormalisation décrit comment la théorie change quand on change d’échelle.'] },
    { id: 'cordes', fr: 'Théorie des cordes', en: 'String theory',
      terms: [['une corde', 'a string'], ['une brane', 'a brane'], ['la surface d’univers', 'the worldsheet'], ['la ligne d’univers', 'the worldline'], ['l’espace-temps', 'spacetime'], ['la supersymétrie', 'supersymmetry'], ['une dualité', 'a duality'], ['la symétrie miroir', 'mirror symmetry'], ['la compactification', 'compactification'], ['une théorie conforme des champs', 'a conformal field theory'], ['une variété de Calabi-Yau', 'a Calabi–Yau manifold'], ['un trou noir', 'a black hole']],
      say: ['La corde balaie une surface d’univers à deux dimensions.', 'La symétrie miroir échange deux variétés de Calabi-Yau.', 'On compactifie la théorie sur une variété de dimension six.'] },
    { id: 'geodiff', fr: 'Géométrie différentielle', en: 'Differential geometry',
      terms: [['une variété lisse', 'a smooth manifold'], ['l’espace tangent', 'the tangent space'], ['une métrique', 'a metric'], ['la courbure', 'curvature'], ['une connexion', 'a connection'], ['une géodésique', 'a geodesic'], ['une forme différentielle', 'a differential form'], ['la dérivée extérieure', 'the exterior derivative'], ['un fibré vectoriel', 'a vector bundle'], ['un fibré principal', 'a principal bundle'], ['une fibre', 'a fibre'], ['une section', 'a section'], ['une carte', 'a chart'], ['un voisinage', 'a neighbourhood']],
      say: ['Soit M une variété lisse de dimension n, munie d’une métrique riemannienne.', 'La courbure mesure le défaut de commutation des dérivées covariantes.', 'Une connexion sur un fibré principal permet de transporter parallèlement les fibres.'] },
    { id: 'sympl', fr: 'Géométrie symplectique et complexe', en: 'Symplectic and complex geometry',
      terms: [['une forme symplectique', 'a symplectic form'], ['une sous-variété lagrangienne', 'a Lagrangian submanifold'], ['l’application moment', 'the moment map'], ['le crochet de Poisson', 'the Poisson bracket'], ['une structure complexe', 'a complex structure'], ['une variété kählérienne', 'a Kähler manifold'], ['holomorphe', 'holomorphic'], ['méromorphe', 'meromorphic'], ['un fibré en droites', 'a line bundle'], ['une surface de Riemann', 'a Riemann surface'], ['fermée', 'closed'], ['non dégénérée', 'non-degenerate']],
      say: ['Une forme symplectique est une deux-forme fermée et non dégénérée.', 'L’application moment envoie la variété dans le dual de l’algèbre de Lie.', 'Toute variété kählérienne est à la fois complexe et symplectique.'] },
    { id: 'geoalg', fr: 'Géométrie algébrique', en: 'Algebraic geometry',
      terms: [['une variété algébrique', 'an algebraic variety'], ['un schéma', 'a scheme'], ['un faisceau', 'a sheaf'], ['un champ algébrique', 'an algebraic stack'], ['un diviseur', 'a divisor'], ['un espace de modules', 'a moduli space'], ['une courbe elliptique', 'an elliptic curve'], ['le genre', 'the genus'], ['un anneau', 'a ring'], ['un idéal', 'an ideal'], ['un morphisme', 'a morphism'], ['une catégorie dérivée', 'a derived category'], ['un foncteur', 'a functor'], ['lisse, singulier', 'smooth, singular']],
      say: ['Un schéma s’obtient en recollant des spectres d’anneaux.', 'Un faisceau cohérent sur une variété projective a une cohomologie de dimension finie.', 'L’espace de modules des courbes de genre g est un champ algébrique.'] },
    { id: 'topo', fr: 'Topologie algébrique', en: 'Algebraic topology',
      terms: [['un ouvert, un fermé', 'an open set, a closed set'], ['connexe', 'connected'], ['simplement connexe', 'simply connected'], ['compact', 'compact'], ['le groupe fondamental', 'the fundamental group'], ['un revêtement', 'a covering space'], ['l’homologie', 'homology'], ['la cohomologie', 'cohomology'], ['l’homotopie', 'homotopy'], ['une suite exacte', 'an exact sequence'], ['une suite spectrale', 'a spectral sequence'], ['un nœud', 'a knot'], ['un entrelacs', 'a link'], ['une tresse', 'a braid']],
      say: ['Le groupe fondamental du cercle est isomorphe au groupe des entiers.', 'Une suite exacte longue relie l’homologie de l’espace à celle de ses parties.', 'Deux espaces homotopiquement équivalents ont la même cohomologie.'] },
    { id: 'lie', fr: 'Algèbres de Lie et représentations', en: 'Lie algebras and representation theory',
      terms: [['une algèbre de Lie', 'a Lie algebra'], ['un groupe de Lie', 'a Lie group'], ['une représentation', 'a representation'], ['irréductible', 'irreducible'], ['un poids', 'a weight'], ['le plus haut poids', 'the highest weight'], ['une racine', 'a root'], ['un système de racines', 'a root system'], ['un caractère', 'a character'], ['le produit tensoriel', 'the tensor product'], ['un module', 'a module'], ['une valeur propre', 'an eigenvalue'], ['un vecteur propre', 'an eigenvector'], ['le noyau, l’image', 'the kernel, the image']],
      say: ['Toute représentation de dimension finie d’une algèbre de Lie semi-simple est complètement réductible.', 'Les représentations irréductibles sont classées par leur plus haut poids.', 'Le système de racines détermine l’algèbre de Lie à isomorphisme près.'] },
    { id: 'nombres', fr: 'Théorie des nombres et algèbre', en: 'Number theory and algebra',
      terms: [['un nombre premier', 'a prime number'], ['un entier', 'an integer'], ['un rationnel', 'a rational number'], ['un corps', 'a field'], ['un corps de nombres', 'a number field'], ['un groupe', 'a group'], ['un sous-groupe distingué', 'a normal subgroup'], ['le groupe de Galois', 'the Galois group'], ['une forme modulaire', 'a modular form'], ['une conjecture', 'a conjecture'], ['un théorème, un lemme', 'a theorem, a lemma'], ['une démonstration', 'a proof'], ['un énoncé', 'a statement'], ['un polynôme', 'a polynomial']],
      say: ['Il existe une infinité de nombres premiers.', 'Un corps de nombres est une extension finie du corps des rationnels.', 'Le groupe de Galois agit sur les racines du polynôme.'] },
    { id: 'ia', fr: 'IA et apprentissage automatique', en: 'AI and machine learning',
      terms: [['l’apprentissage automatique', 'machine learning'], ['l’apprentissage profond', 'deep learning'], ['un réseau de neurones', 'a neural network'], ['une couche', 'a layer'], ['un poids, un biais', 'a weight, a bias'], ['la fonction de perte', 'the loss function'], ['la descente de gradient', 'gradient descent'], ['la rétropropagation', 'backpropagation'], ['l’entraînement', 'training'], ['un jeu de données', 'a dataset'], ['le surapprentissage', 'overfitting'], ['un grand modèle de langage', 'a large language model'], ['un jeton', 'a token'], ['une requête', 'a prompt'], ['l’apprentissage par renforcement', 'reinforcement learning'], ['l’alignement', 'alignment'], ['l’interprétabilité', 'interpretability']],
      say: ['On entraîne le modèle en minimisant une fonction de perte par descente de gradient.', 'Le modèle généralise mal lorsqu’il y a surapprentissage.', 'Le mécanisme d’attention pondère chaque jeton en fonction du contexte.'] },
    { id: 'info', fr: 'Informatique', en: 'Computer science',
      terms: [['un algorithme', 'an algorithm'], ['une structure de données', 'a data structure'], ['un tableau', 'an array'], ['une liste chaînée', 'a linked list'], ['une pile, une file', 'a stack, a queue'], ['un graphe, un arbre', 'a graph, a tree'], ['une table de hachage', 'a hash table'], ['la complexité', 'complexity'], ['un compilateur', 'a compiler'], ['un système d’exploitation', 'an operating system'], ['un logiciel', 'a piece of software'], ['un fichier, un dossier', 'a file, a folder'], ['une base de données', 'a database'], ['déboguer', 'to debug'], ['le chiffrement', 'encryption'], ['un mot de passe', 'a password']],
      say: ['Cet algorithme a une complexité en n log n dans le pire des cas.', 'Une table de hachage permet de retrouver une valeur en temps constant en moyenne.', 'Le programme plante parce qu’un pointeur n’est pas initialisé.'] }
  ];
})();
