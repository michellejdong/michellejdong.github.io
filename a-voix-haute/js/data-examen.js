/* À voix haute — exam hall: formats, original practice subjects, official links */
(function () {
  'use strict';
  const D = window.AVH.data;

  D.EXAMS = [
    { id: 'delf-b2', name: 'DELF B2', sub: 'Diplôme, valable à vie', pass: 'Réussite : 50 points sur 100, et au moins 5 sur 25 à chaque épreuve.',
      parts: [
        ['Compréhension de l’oral', 'environ 30 min', '25', 'Deux écoutes pour le document long, questions à choix multiples.'],
        ['Compréhension des écrits', '1 h', '25', 'Un texte informatif et un texte argumentatif.'],
        ['Production écrite', '1 h', '25', 'Un texte argumenté de 250 mots au moins : lettre formelle, article, contribution à un débat.'],
        ['Production orale', '20 min, après 30 min de préparation', '25', 'Défendre un point de vue à partir d’un court document, puis débattre avec le jury.']
      ],
      oral: { label: 'Point de vue, puis débat', prep: 1800, talk: 600, fmt: 'DELF B2 · production orale',
        how: 'Dégagez le thème du document, annoncez votre position, donnez deux ou trois arguments avec des exemples, répondez à une objection, concluez. Puis le jury discute avec vous.',
        criteria: ['Défendre un point de vue : arguments, exemples, structure', 'Débat : réagir, nuancer, préciser', 'Lexique : étendue et précision', 'Morphosyntaxe : phrases complexes, correction', 'Prononciation et intonation'] },
      ecrit: { label: 'Texte argumenté', time: 3600, min: 250, fmt: 'DELF B2 · production écrite',
        criteria: ['Respect de la consigne et du type de texte', 'Capacité à argumenter et à illustrer', 'Cohérence et enchaînements', 'Lexique', 'Morphosyntaxe et orthographe'] },
      links: [['Présentation officielle et épreuves (France Éducation international)', 'https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2'], ['Exemples de sujets officiels', 'https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2/exemples-sujets'], ['S’entraîner', 'https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2/entrainement'], ['Sujets d’exemple et conseils (delfdalf.ch)', 'https://www.delfdalf.ch/']] },
    { id: 'dalf-c1', name: 'DALF C1', sub: 'Diplôme, valable à vie', pass: 'Réussite : 50 points sur 100, et au moins 5 sur 25 à chaque épreuve.',
      parts: [
        ['Compréhension de l’oral', '40 min', '25', 'Un document long d’environ huit minutes, écouté deux fois, puis de courts extraits radio écoutés une fois.'],
        ['Compréhension des écrits', '50 min', '25', 'Un texte d’idées long, littéraire ou journalistique.'],
        ['Production écrite', '2 h 30', '25', 'Une synthèse de plusieurs documents en 220 à 240 mots, puis un essai argumenté de 250 mots au moins.'],
        ['Production orale', '30 min, après 1 h de préparation', '25', 'Un exposé de 8 à 10 minutes à partir de plusieurs documents, puis un entretien de 15 à 20 minutes.']
      ],
      oral: { label: 'Exposé, puis entretien', prep: 3600, talk: 600, fmt: 'DALF C1 · production orale',
        how: 'Ne résumez pas les documents : servez-vous-en. Accroche, problématique, annonce du plan, deux ou trois parties, conclusion, ouverture.',
        criteria: ['Exposé : problématique, plan, usage des documents', 'Entretien : défendre, préciser, nuancer', 'Lexique', 'Morphosyntaxe', 'Maîtrise du système phonologique'] },
      ecrit: { label: 'Essai argumenté', time: 5400, min: 250, fmt: 'DALF C1 · essai argumenté',
        criteria: ['Respect de la consigne', 'Argumentation : problématique, progression, exemples', 'Cohérence et cohésion', 'Lexique', 'Morphosyntaxe et orthographe'] },
      synth: { label: 'Synthèse (format réduit)', time: 1800, min: 80, max: 110, fmt: 'DALF C1 · synthèse, format d’entraînement',
        criteria: ['Reformulation avec vos propres mots', 'Organisation par idées, pas document par document', 'Neutralité : ni « je », ni opinion', 'Longueur respectée', 'Correction de la langue'] },
      links: [['Présentation officielle (France Éducation international)', 'https://www.france-education-international.fr/article/dalf-c1'], ['Exemples de sujets officiels', 'https://france-education-international.fr/diplome/dalf/exemples-sujets'], ['Conseils officiels', 'https://www.france-education-international.fr/article/dalf-c1-conseils'], ['Ressources DELF, DALF, TCF', 'https://www.france-education-international.fr/diplome/ressources-dilf-delf-dalf-tcf']] },
    { id: 'dalf-c2', name: 'DALF C2', sub: 'Diplôme, valable à vie', pass: 'Réussite : 50 points sur 100, et au moins 10 sur 50 à chaque épreuve.',
      parts: [
        ['Compréhension et production orales', '30 min, après 1 h de préparation', '50', 'Le compte rendu d’un document sonore écouté deux fois, un développement personnel sur la question qu’il pose, puis un débat avec le jury.'],
        ['Compréhension et production écrites', '3 h 30', '50', 'À partir d’un dossier d’environ 2 000 mots, un texte structuré de 700 mots au moins : article, éditorial, rapport ou discours.']
      ],
      oral: { label: 'Compte rendu, développement, débat', prep: 3600, talk: 1200, fmt: 'DALF C2 · compréhension et production orales',
        how: 'Trois temps. Le compte rendu : ce que dit le document, dans l’ordre des idées et avec vos mots, sans avis personnel. Le développement : une problématique, un plan, votre position. Le débat : le jury conteste, vous défendez, vous nuancez, vous concédez. Ici, la voix du site lit un texte court à la place de l’enregistrement.',
        criteria: ['Compte rendu : fidélité, sélection, reformulation', 'Développement personnel : problématique, plan, exemples', 'Débat : défendre, nuancer, concéder', 'Lexique : étendue et précision', 'Morphosyntaxe et maîtrise phonologique'] },
      ecrit: { label: 'Texte structuré à partir d’un dossier, format réduit', time: 3600, min: 300, fmt: 'DALF C2 · production écrite, format d’entraînement',
        note: 'À l’examen : un dossier d’environ 2 000 mots, un texte de 700 mots au moins, 3 h 30. Ici : deux textes courts, 300 mots au moins, une heure, pour le geste.',
        criteria: ['Respect de la consigne et du genre demandé', 'Traitement du dossier : sélection et reformulation', 'Argumentation et structure', 'Lexique : étendue, précision, nuance', 'Morphosyntaxe, orthographe, style'] },
      links: [['Présentation officielle (France Éducation international)', 'https://www.france-education-international.fr/article/dalf-c2'], ['Exemples de sujets officiels', 'https://www.france-education-international.fr/diplome/dalf/dalf-c2-exemples-de-sujets']] },
    { id: 'tef', name: 'TEF', sub: 'Test de la CCI Paris Île-de-France, plusieurs versions', pass: 'Pas de réussite ni d’échec : un niveau par épreuve. Vérifiez quelle version on vous demande (TEF, TEF Canada, TEF Québec, TEF IRN).',
      parts: [
        ['Compréhension écrite', '60 min', '40 questions', 'Questions à choix multiples.'],
        ['Compréhension orale', '40 min', '40 questions', 'Questions à choix multiples, une seule écoute pour la plupart.'],
        ['Expression écrite', '60 min', '2 tâches', 'Section A : continuer un article (80 mots au moins). Section B : donner et justifier son point de vue (200 mots au moins).'],
        ['Expression orale', '15 min', '2 tâches', 'Section A, 5 minutes : obtenir des informations dans une situation formelle. Section B, 10 minutes : convaincre un ami.']
      ],
      oral: { label: 'Sections A et B', prep: 60, talk: 300, fmt: 'TEF · expression orale',
        how: 'Section A : vous téléphonez après avoir lu une annonce ; posez une dizaine de questions précises, avec « vous ». Section B : vous présentez une idée à un ami et vous répondez à chacune de ses objections, avec « tu ».',
        criteria: ['Section A : questions variées, précises, registre formel', 'Section B : arguments, réponses aux objections, registre familier', 'Lexique', 'Syntaxe', 'Prononciation et fluidité'] },
      ecrit: { label: 'Section B : point de vue', time: 2400, min: 200, fmt: 'TEF · expression écrite, section B',
        criteria: ['Point de vue clair', 'Arguments et exemples', 'Organisation', 'Lexique', 'Syntaxe et orthographe'] },
      links: [['Présentation du TEF Canada (Le français des affaires)', 'https://www.lefrancaisdesaffaires.fr/en/candidate/test-evaluation-francais/tef-canada/presentation/']] },
    { id: 'tcf', name: 'TCF', sub: 'Test de France Éducation international, résultat valable deux ans', pass: 'Pas de réussite ni d’échec : un niveau par épreuve. Le format ci-dessous est celui du TCF Canada.',
      parts: [
        ['Compréhension orale', '35 min', '39 questions', 'Questions à choix multiples, difficulté croissante.'],
        ['Compréhension écrite', '60 min', '39 questions', 'Questions à choix multiples, difficulté croissante.'],
        ['Expression écrite', '60 min', '3 tâches', 'Un message court, un article ou une lettre, puis la comparaison de deux points de vue avec votre avis.'],
        ['Expression orale', '12 min', '3 tâches', 'Tâche 1 : entretien sur vous, 2 minutes. Tâche 2 : obtenir des informations, 5 min 30 dont 2 de préparation. Tâche 3 : donner son point de vue, 4 min 30.']
      ],
      oral: { label: 'Trois tâches', prep: 120, talk: 270, fmt: 'TCF · expression orale',
        how: 'Tâche 1 : parlez de vous sans vous arrêter. Tâche 2 : c’est vous qui posez les questions. Tâche 3 : une opinion, des raisons, des exemples, sans préparation.',
        criteria: ['Tâche 1 : se présenter avec aisance', 'Tâche 2 : poser des questions variées et réagir', 'Tâche 3 : point de vue construit', 'Lexique et syntaxe', 'Prononciation et fluidité'] },
      ecrit: { label: 'Tâche 3 : deux points de vue', time: 1500, min: 120, max: 180, fmt: 'TCF · expression écrite, tâche 3',
        criteria: ['Les deux points de vue sont présentés', 'Votre avis est clair et justifié', 'Organisation', 'Lexique', 'Syntaxe et orthographe'] },
      links: [['TCF tout public (France Éducation international)', 'https://www.france-education-international.fr/test/tcf-tout-public'], ['TCF Canada', 'https://www.france-education-international.fr/test/tcf-canada']] }
  ];

  /* Original practice subjects written for this site, in the format of each exam. */
  D.SUJETS = {
    'delf-b2': {
      oral: [
        { t: 'Le télétravail, une liberté ?', doc: 'Depuis quelques années, de nombreuses entreprises autorisent leurs salariés à travailler chez eux deux ou trois jours par semaine. Pour certains, c’est un gain de temps et de liberté ; pour d’autres, la frontière entre vie professionnelle et vie privée disparaît, et l’on finit par travailler davantage, seul devant son écran.' },
        { t: 'Faut-il noter les élèves ?', doc: 'Plusieurs écoles expérimentent des classes sans notes : les élèves reçoivent des commentaires et des objectifs au lieu de chiffres. Leurs défenseurs affirment que les enfants ont moins peur de l’erreur. Leurs adversaires répondent que, sans notes, ni les familles ni les élèves ne savent vraiment où ils en sont.' },
        { t: 'Voyager moins pour voyager mieux', doc: 'Face au réchauffement climatique, certains voyageurs décident de ne plus prendre l’avion et redécouvrent le train ou les vacances près de chez eux. Ils disent voyager moins loin, mais plus lentement et plus intensément. D’autres estiment que renoncer à découvrir le monde est un luxe réservé à ceux qui l’ont déjà vu.' },
        { t: 'Apprendre une langue avec une machine', doc: 'Les applications et les assistants conversationnels promettent d’apprendre une langue en quelques minutes par jour, sans professeur. Ils sont disponibles à toute heure et ne jugent jamais. Mais peut-on vraiment apprendre à parler sans personne à qui parler, et une machine peut-elle corriger ce qu’elle ne comprend pas toujours ?' },
        { t: 'La ville sans voitures', doc: 'De plus en plus de centres-villes ferment leurs rues aux voitures pour laisser la place aux piétons et aux vélos. L’air y est plus pur et les terrasses se multiplient. Les commerçants, eux, craignent de perdre leurs clients, et les habitants des banlieues se sentent tenus à l’écart d’une ville devenue trop chère.' },
        { t: 'Le sport au bureau', doc: 'Certaines entreprises offrent à leurs employés des cours de sport pendant les heures de travail, convaincues qu’un salarié en forme est plus efficace. L’idée séduit, mais elle pose une question : jusqu’où un employeur peut-il s’occuper du corps et de la santé de ceux qui travaillent pour lui ?' }
      ],
      ecrit: [
        'Votre université envisage de remplacer tous les cours du vendredi par des cours en ligne. Au nom des étudiants, vous écrivez au président de l’université pour donner votre opinion et faire des propositions.',
        'Un magazine francophone invite ses lecteurs à répondre à la question : « Peut-on se passer de son téléphone pendant une semaine ? » Vous envoyez votre contribution.',
        'La mairie de votre ville veut fermer la bibliothèque de quartier pour faire des économies. Vous écrivez au maire pour exprimer votre désaccord et proposer des solutions.',
        'Sur un forum consacré aux études à l’étranger, vous racontez votre expérience et vous donnez votre avis : partir étudier loin de chez soi, est-ce toujours une chance ?'
      ]
    },
    'dalf-c1': {
      oral: [
        { t: 'La vitesse', docs: [
          'Nous n’avons jamais disposé d’autant d’outils pour gagner du temps, et nous n’avons jamais eu autant le sentiment d’en manquer. Chaque minute économisée est aussitôt occupée par une nouvelle tâche, si bien que l’accélération, loin de nous libérer, nous oblige à courir davantage. Ralentir n’est plus un repos : c’est devenu une décision.',
          'On présente souvent la lenteur comme un idéal, mais elle a un coût. Celui qui peut se permettre de prendre son temps est rarement celui qui a deux emplois et trois heures de transport par jour. Avant de célébrer la lenteur, demandons-nous qui en a les moyens.'] },
        { t: 'Mémoire et numérique', docs: [
          'Pourquoi retenir ce que l’on peut retrouver en deux secondes ? Depuis que nos téléphones se souviennent à notre place, la mémoire semble être devenue une compétence inutile. Pourtant, comprendre suppose de relier des connaissances entre elles, et l’on ne relie que ce que l’on possède déjà.',
          'Chaque nouvelle technique de mémoire a suscité les mêmes craintes : on reprochait déjà à l’écriture d’affaiblir l’esprit. Or l’écriture n’a pas détruit la mémoire ; elle l’a déplacée. La question n’est donc pas de savoir si nous perdons quelque chose, mais ce que nous choisissons de garder.'] },
        { t: 'Vulgariser la science', docs: [
          'Expliquer simplement une idée difficile, c’est toujours la trahir un peu : on remplace les équations par des images, et les images mentent. Mais une société où seuls les spécialistes comprennent la science est une société où les citoyens ne peuvent plus décider.',
          'Le succès des vidéos de vulgarisation est réel, mais trompeur : on en sort avec le sentiment d’avoir compris, rarement avec la capacité de refaire le raisonnement. Le plaisir de comprendre n’est pas encore le savoir.'] },
        { t: 'Langues et identité', docs: [
          'Parler une autre langue, ce n’est pas seulement changer de mots : c’est découvrir que l’on peut être quelqu’un d’un peu différent, plus direct ici, plus prudent là. Beaucoup de personnes bilingues disent ne pas avoir tout à fait le même caractère d’une langue à l’autre.',
          'On célèbre le plurilinguisme, mais toutes les langues ne se valent pas sur le marché du travail. L’enfant qui parle anglais à la maison est félicité ; celui qui parle une langue de l’immigration s’entend dire qu’il devrait d’abord maîtriser le français.'] }
      ],
      ecrit: [
        'L’accélération de nos vies est-elle une fatalité ? Vous rédigez un essai argumenté pour la revue d’une association étudiante.',
        'Faut-il encore apprendre par cœur à l’ère du numérique ? Vous écrivez une tribune pour un journal universitaire.',
        'Les scientifiques ont-ils le devoir d’expliquer leurs recherches au grand public ? Vous donnez votre point de vue dans un texte argumenté.',
        'Apprendre une langue, est-ce devenir quelqu’un d’autre ? Vous rédigez un essai nourri d’exemples précis.'
      ]
    },
    'dalf-c2': {
      oral: [
        { t: 'Les langues qui s’éteignent', q: 'Faut-il chercher à sauver les langues qui disparaissent ?', audio: 'Toutes les deux semaines, dit-on, une langue s’éteint quelque part dans le monde. Le chiffre est invérifiable, et au fond il importe peu : ce qui frappe, c’est le calme avec lequel nous l’accueillons. Nous nous mobilisons pour une espèce menacée, pour une cathédrale qui brûle ; pour une langue, presque jamais. C’est qu’une langue ne meurt pas d’un coup. Elle se retire. On cesse d’abord de l’écrire, puis de la parler au travail, puis à table ; un jour, les grands-parents la parlent encore, et les petits-enfants la comprennent sans plus pouvoir répondre. Personne n’a rien décidé, et pourtant tout est joué. Faut-il s’en émouvoir ? Certains répondent que non : les langues ont toujours changé, et l’on ne force personne à en adopter une autre ; si les parents choisissent pour leurs enfants la langue de l’école et de l’emploi, c’est qu’ils les aiment. L’argument est sérieux. Mais il oublie que ce choix se fait rarement librement : on abandonne une langue quand on a appris à en avoir honte. Ce que l’on perd alors n’est pas seulement un vocabulaire. Ce sont des chansons, des plaisanteries, une manière de nommer les vents ou les liens de parenté, tout ce qu’aucune traduction ne retient. Sauver une langue ne consiste donc pas à l’enfermer dans un dictionnaire, mais à donner à ceux qui la parlent une raison de continuer.' },
        { t: 'La machine et l’auteur', q: 'Une œuvre produite par une machine peut-elle être une œuvre d’art ?', audio: 'On a longtemps cru que la création était le dernier refuge de l’humain. Les machines calculeraient, classeraient, traduiraient peut-être ; elles n’écriraient jamais un poème. Or les voici qui en écrivent, qui composent des chansons, et qui peignent des tableaux qu’un jury, parfois, récompense. Faut-il en conclure que nous nous étions trompés sur les machines, ou sur la création ? Regardons-y de plus près. Ce que produit la machine est une combinaison, souvent habile, de ce qui a déjà été fait. Mais n’est-ce pas ainsi que travaillent aussi les artistes ? Aucun musicien ne part de rien ; chacun hérite de formes, de gammes, de modèles qu’il imite avant de s’en écarter. La différence, s’il y en a une, n’est donc pas dans le procédé. Elle est peut-être ailleurs : dans le fait que l’artiste a quelque chose à perdre. Celui qui écrit s’expose ; il signe, il répond de ce qu’il a fait, et il arrive qu’on lui en veuille. La machine, elle, ne risque rien, ne regrette rien et recommencera sans se lasser. On peut admirer ce qu’elle produit ; il est plus difficile de savoir à qui s’adresse alors notre admiration. Reste une question très concrète, que les débats sur le génie font oublier : de quoi vivront ceux dont les œuvres ont servi à instruire ces machines, et à qui personne n’a rien demandé ?' },
        { t: 'Le doute et la science', q: 'Peut-on faire confiance à la science tout en doutant de ses résultats ?', audio: 'Jamais la science n’a été aussi présente dans nos vies, et jamais, semble-t-il, on ne lui a autant demandé ce qu’elle ne peut pas donner : des certitudes immédiates. Pendant une épidémie, face au climat, devant chaque nouvelle technologie, on attend des chercheurs qu’ils tranchent, vite et d’une seule voix. Qu’ils hésitent, qu’ils se contredisent, qu’ils corrigent ce qu’ils disaient la veille, et l’on y voit la preuve qu’ils ne savent rien. C’est prendre pour une faiblesse ce qui fait la force de la démarche. Un résultat scientifique n’est pas une vérité révélée ; c’est une affirmation que d’autres ont tenté de réfuter sans y parvenir, et qui tiendra jusqu’à ce que quelqu’un y parvienne. Le doute n’y est pas un accident, mais une méthode. Encore faut-il distinguer deux doutes. Celui du chercheur est exigeant : il réclame des mesures, des contre-épreuves, des publications que d’autres pourront vérifier. Celui du sceptique de salon ne coûte rien : il lui suffit de dire « on ne sait jamais » pour se dispenser de lire. Le premier fait avancer la connaissance ; le second n’en retient que l’incertitude, et s’en sert pour ne rien changer. Apprendre à distinguer l’un de l’autre devrait être le premier objet d’une éducation scientifique : non pas enseigner des résultats, que l’on oubliera, mais faire comprendre comment on les obtient, et à quelles conditions on a le droit d’en douter.' }
      ],
      ecrit: [
        { t: 'Vous écrivez pour un magazine de culture scientifique. À partir des deux documents, rédigez un article qui présente le débat sur l’ouverture des données de la recherche, puis qui prend position.', docs: [
          'Une expérience que personne ne peut refaire n’est qu’un témoignage. En publiant leurs données et leurs programmes en même temps que leurs articles, les chercheurs permettent à d’autres de vérifier, de corriger et de prolonger leur travail. La science ouverte n’est pas un supplément d’âme : c’est la condition pour que l’argent public produise un savoir public.',
          'Ouvrir ses données a un prix que l’on tait volontiers : des semaines de documentation, des serveurs, des compétences que les petites équipes n’ont pas. Celles qui en ont les moyens réutilisent alors, sans les avoir payés, les résultats de celles qui n’en ont pas. Sans financement ni reconnaissance, l’ouverture risque de devenir un impôt sur les plus fragiles.'] },
        { t: 'Vous prononcez le discours d’ouverture d’un colloque étudiant intitulé « Apprendre à l’ère des machines ». À partir des deux documents, rédigez ce discours.', docs: [
          'Un étudiant qui confie sa dissertation à une machine ne triche pas seulement : il se prive de la seule chose que l’exercice devait lui apprendre, c’est-à-dire la lenteur d’une pensée qui se cherche. On n’apprend pas à nager en regardant quelqu’un d’autre traverser le bassin.',
          'Interdire ces outils reviendrait à interdire la calculatrice ou le dictionnaire. Ceux qui sauront les interroger, vérifier leurs réponses et reconnaître leurs erreurs auront un avantage décisif. L’école ferait mieux d’enseigner cet usage critique plutôt que de feindre de croire que ses élèves s’en passeront.'] }
      ]
    },
    tef: {
      oral: [
        { t: 'Section A · Cours de danse', sec: 'A', doc: 'Cours de salsa et de bachata pour adultes, tous niveaux. Premier cours d’essai. Inscriptions ouvertes. Renseignements par téléphone.' },
        { t: 'Section A · Colocation', sec: 'A', doc: 'Chambre meublée à louer dans un grand appartement près de l’université. Libre le mois prochain. Appelez pour visiter.' },
        { t: 'Section A · Studio de yoga', sec: 'A', doc: 'Studio de yoga recherche une enseignante pour deux cours par semaine. Expérience souhaitée. Contactez-nous.' },
        { t: 'Section A · Week-end en montagne', sec: 'A', doc: 'Sortie en groupe : deux jours de randonnée, transport compris. Places limitées. Informations et réservations par téléphone.' },
        { t: 'Section B · Échange linguistique', sec: 'B', doc: 'Chaque mercredi soir, un café organise un échange de conversation français-anglais. Convainquez un ami d’y aller avec vous : il a peur de faire des fautes.' },
        { t: 'Section B · Bénévolat', sec: 'B', doc: 'Une association cherche des bénévoles pour donner des cours de sciences à des lycéens. Convainquez une amie de s’engager avec vous : elle dit qu’elle n’a pas le temps.' },
        { t: 'Section B · Cours de musculation', sec: 'B', doc: 'Votre salle de sport propose un cours collectif de musculation pour débutants. Convainquez un ami de vous accompagner : il pense que ce n’est pas pour lui.' }
      ],
      ecrit: [
        '« Les examens ne servent à rien : on oublie tout une semaine après. » Vous avez lu cette phrase dans un journal. Vous écrivez au journal pour donner votre point de vue, avec au moins trois arguments.',
        '« On ne peut pas avoir une vraie amitié avec quelqu’un qu’on ne voit qu’en ligne. » Réagissez dans une lettre au journal qui a publié cette opinion.',
        '« Il faudrait interdire les voitures dans tous les centres-villes. » Écrivez au journal pour dire si vous êtes d’accord, et pourquoi.'
      ]
    },
    tcf: {
      oral: [
        { t: 'Tâche 1 · Parler de soi', sec: '1', doc: 'Présentez-vous. Parlez de votre travail ou de vos études, de vos loisirs, de la ville où vous habitez et de vos projets pour les prochaines années.' },
        { t: 'Tâche 2 · La nouvelle voisine', sec: '2', doc: 'Je suis votre nouvelle voisine et j’habite le quartier depuis dix ans. Vous venez d’arriver : posez-moi des questions pour connaître le quartier.' },
        { t: 'Tâche 2 · L’école de langues', sec: '2', doc: 'Je travaille dans une école de langues. Vous voulez vous inscrire à un cours du soir : posez-moi toutes les questions utiles.' },
        { t: 'Tâche 2 · Retour de voyage', sec: '2', doc: 'Je reviens de trois semaines au Québec. Vous aimeriez y aller l’été prochain : posez-moi des questions.' },
        { t: 'Tâche 3 · Les langues', sec: '3', doc: 'Pensez-vous qu’il soit nécessaire de parler plusieurs langues aujourd’hui ?' },
        { t: 'Tâche 3 · Les diplômes', sec: '3', doc: 'Selon vous, peut-on réussir sa vie sans diplôme ?' },
        { t: 'Tâche 3 · Les réseaux sociaux', sec: '3', doc: 'Les réseaux sociaux rapprochent-ils vraiment les gens ?' },
        { t: 'Tâche 3 · La famille', sec: '3', doc: 'Faut-il vivre près de sa famille pour être heureux ?' }
      ],
      ecrit: [
        'Document 1 : « Le travail à distance permet de mieux organiser sa vie et d’éviter des heures de transport. » Document 2 : « À distance, on perd les échanges informels qui font avancer une équipe. » Comparez ces deux points de vue, puis donnez le vôtre.',
        'Document 1 : « Les enfants devraient apprendre à coder dès l’école primaire. » Document 2 : « Avant les écrans, les enfants ont besoin d’apprendre à lire, à écrire et à jouer ensemble. » Comparez ces deux points de vue, puis donnez le vôtre.'
      ]
    }
  };

  D.PACE = [
    ['B1', '350 à 400 heures'], ['B2', '500 à 600 heures'], ['C1', '700 à 800 heures'], ['C2', '1 000 à 1 200 heures']
  ];
})();
