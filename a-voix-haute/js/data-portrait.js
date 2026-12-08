/* À voix haute — Mon portrait: the generic scaffolding. Personal answers live only in the owner's private data. */
(function () {
  'use strict';
  const D = window.AVH.data;

  D.FICHE = [
    ['nom', 'Je m’appelle', 'votre prénom, votre nom'],
    ['metier', 'Ce que je fais', 'étudiante en…, ingénieure, enseignante…'],
    ['lieu', 'Où je vis et travaille', 'la ville, l’établissement'],
    ['origine', 'D’où je viens', 'la ville ou le pays où vous avez grandi'],
    ['parcours', 'Mon parcours', 'études, diplômes, étapes importantes'],
    ['recherche', 'Mon travail en une phrase', 'ce que vous cherchez, fabriquez ou enseignez'],
    ['enseignement', 'Ce que j’ai transmis', 'cours donnés, associations, encadrement'],
    ['langues', 'Mes langues', 'langues parlées et niveau'],
    ['passions', 'Ce que j’aime en dehors du travail', 'sports, arts, musique, lectures'],
    ['projets', 'Mes projets', 'examens, séjours, objectifs'],
    ['pourquoi', 'Pourquoi le français', 'votre raison, en une phrase'],
    ['projets_recherche', 'Mes projets de recherche ou de travail', 'ce que vous faites en ce moment, ce que vous avez terminé'],
    ['directions', 'Mes directions de recherche', 'vos thèmes, votre méthode, ce que vous aimeriez explorer'],
    ['cours', 'Les cours que je suis ou que j’ai suivis', 'cours, formations, programmes'],
    ['instruments', 'Mes instruments et la musique', 'ce que vous jouez, ce que vous écoutez'],
    ['villes', 'Les villes où j’ai vécu', 'lesquelles, quand, ce que vous en gardez'],
    ['reves', 'Mes objectifs et mes rêves', 'pour cette année, pour plus tard'],
    ['personne', 'Qui je suis', 'votre caractère, vos valeurs, ce à quoi vous tenez'],
    ['francais', 'Mon histoire avec le français', 'depuis quand, comment, ce qui est difficile'],
    ['sejours', 'Mes séjours en France et ailleurs', 'où, quand, avec qui']
  ];

  /* Subjects for a presentation, beyond the occasion: each with a tip for the tutor and frames to fill in aloud. */
  D.THEMES = [
    { id: 'projets', fr: 'Mes projets de recherche', tip: 'What she is working on now, what she has finished, how the projects connect. Concrete nouns, few adjectives.',
      frames: [['B1', 'Je travaille sur …, c’est-à-dire … .'], ['B2', 'Mon projet actuel consiste à … ; pour l’instant, j’ai montré que … .'], ['C1', 'Ce travail prolonge …, que j’avais commencé à … .']] },
    { id: 'directions', fr: 'Mes directions de recherche', tip: 'Her themes, her method, where she wants to go next.',
      frames: [['B1', 'Je m’intéresse surtout à … et à … .'], ['B2', 'Ma méthode : je commence par …, puis je … .'], ['C1', 'Quelle que soit la question, je procède de la même manière : … .']] },
    { id: 'cours', fr: 'Les cours que je suis ou que j’ai suivis', tip: 'Courses taken and being taken: passé composé for finished ones, présent or futur proche for the others.',
      frames: [['A2', 'Ce semestre, je suis un cours de … .'], ['B1', 'L’année dernière, j’ai suivi … ; ce que j’en retiens, c’est … .'], ['B2', 'Je me forme à …, avec des cours de … .']] },
    { id: 'instruments', fr: 'Mes instruments et la musique', tip: 'Instruments played or tried, music she listens to, what she would like to do.',
      frames: [['A2', 'Je joue du … et de la … .'], ['B1', 'J’ai commencé … à l’âge de … ; aujourd’hui, je joue surtout … .'], ['B2', 'Ce que j’aime dans cette musique, c’est la façon dont … .']] },
    { id: 'villes', fr: 'Les villes où j’ai vécu', tip: 'Each city in one or two sentences, then what she looks for in a place.',
      frames: [['A2', 'J’ai grandi à …, puis j’ai habité à … .'], ['B1', 'Ce qui me manque de …, c’est … ; ce que j’aime à …, c’est … .'], ['C1', 'C’est à … que je ressemble le plus : j’ai besoin de … .']] },
    { id: 'reves', fr: 'Mes objectifs et mes rêves', tip: 'Near goals first, then long-term dreams; conditional for what is imagined.',
      frames: [['A2', 'Cette année, je veux … .'], ['B1', 'Je rêve de … ; un jour, j’aimerais … .'], ['B2', 'Si tout était possible, je … .'], ['C1', 'Je souhaite, plus simplement, … , sans jamais cesser de … .']] },
    { id: 'loisirs', fr: 'Mes loisirs', tip: 'What she does outside work: faire du / de la, jouer de, danser la; how often, since when.',
      frames: [['A2', 'Je fais du … deux fois par semaine.'], ['B1', 'Ce que j’aime dans …, c’est … .'], ['B2', 'Je pratique … depuis … , ce qui m’aide à … .']] },
    { id: 'personne', fr: 'Qui je suis', tip: 'Character and values, each backed by something she has actually done.',
      frames: [['A2', 'Je suis quelqu’un de … et de … .'], ['B1', 'Mes amis diraient que je suis … ; moi, je dirais plutôt … .'], ['B2', 'Ce à quoi je tiens le plus, c’est … .'], ['C1', 'Si je devais me décrire en quelques traits, je commencerais par celui-ci : … .']] },
    { id: 'francais', fr: 'Mon histoire avec le français', tip: 'How she learns, what is easy, what is hard, her method, her exams.',
      frames: [['A2', 'J’apprends le français depuis … .'], ['B1', 'Ce qui est difficile pour moi, c’est … ; ce qui m’aide, c’est … .'], ['B2', 'J’ai une méthode : je …, on me …, et je … .']] },
    { id: 'langues', fr: 'Mes langues', tip: 'Which languages, how well, where she uses each; languages she has explored.',
      frames: [['A2', 'Je parle … et … ; j’apprends … .'], ['B1', 'À la maison, on parle … ; au travail, je parle … .'], ['B2', 'Je parle … couramment et je me débrouille en … .']] },
    { id: 'france', fr: 'Mes séjours en France', tip: 'Two stays: une fois…, une autre fois…; passé composé for events, imparfait for what it was like.',
      frames: [['A2', 'Je suis allée … fois en France.'], ['B1', 'Une fois, j’ai visité … ; une autre fois, j’ai … .'], ['B2', 'Ce qui m’a le plus marquée, c’est … .']] }
  ];

  D.OCCASIONS = [
    { id: 'jury', fr: 'Devant un jury d’examen', reg: 'courant soigné, « vous »', tip: 'TCF tâche 1, entretien du DELF : sans notes, sans s’arrêter.' },
    { id: 'conf', fr: 'À une conférence ou un séminaire', reg: 'professionnel, « vous »', tip: 'Nom, établissement, sujet, puis la question que vous vous posez.' },
    { id: 'labo', fr: 'En arrivant dans une nouvelle équipe', reg: 'professionnel détendu, « vous » puis « tu »', tip: 'Ce sur quoi vous travaillez, et ce que vous aimeriez apprendre d’eux.' },
    { id: 'entretien', fr: 'En entretien : bourse, poste, programme', reg: 'formel, « vous »', tip: 'Parcours, projet, pourquoi eux : la structure vous, moi, nous.' },
    { id: 'soiree', fr: 'À une soirée, entre amis', reg: 'familier, « tu »', tip: 'Court, drôle si possible, et une question à la fin.' },
    { id: 'cours', fr: 'Au premier cours : danse, yoga, langue', reg: 'courant, « tu » ou « vous »', tip: 'Votre niveau, depuis quand, ce que vous cherchez.' },
    { id: 'rdv', fr: 'À un premier rendez-vous', reg: 'familier, « tu »', tip: 'Ce que vous aimez plutôt que ce que vous faites.' },
    { id: 'voisins', fr: 'Avec des voisins ou des hôtes', reg: 'courant, « vous »', tip: 'D’où vous venez, pour combien de temps, ce qui vous plaît ici.' },
    { id: 'tel', fr: 'Au téléphone, pour une démarche', reg: 'formel, « vous »', tip: 'Qui vous êtes en une phrase, puis la raison de l’appel.' },
    { id: 'bio', fr: 'Par écrit : une bio de quelques lignes', reg: 'écrit, à la troisième personne', tip: 'Pour un programme, un site, une affiche.' }
  ];
  D.LONGUEURS = [['20 secondes', 45], ['1 minute', 130], ['3 minutes', 380]];

  D.CHARPENTES = [
    ['A2', 'Je m’appelle …, j’habite à … et je suis … .'], ['A2', 'J’aime … et … ; le week-end, je fais du … .'],
    ['B1', 'Cela fait … ans que je vis à …, où je prépare … .'], ['B1', 'Je travaille sur …, c’est-à-dire que j’essaie de comprendre … .'],
    ['B1', 'Ce qui me passionne, c’est … ; c’est pour cela que j’ai choisi … .'], ['B2', 'Après avoir étudié … à …, j’ai rejoint …, où je me consacre à … .'],
    ['B2', 'Bien que mon domaine soit très théorique, je tiens à … .'], ['B2', 'En dehors de mon travail, je … depuis …, ce qui m’aide à … .'],
    ['C1', 'Si je devais résumer mon parcours en une phrase, je dirais que … .'], ['C1', 'Ce qui relie ces activités, si différentes soient-elles, c’est … .'],
    ['C1', 'Je m’intéresse tout particulièrement à …, dans la mesure où … .'], ['C1', 'C’est en … que j’ai compris à quel point … .']
  ];

  D.RELANCES = [
    ['Et pourquoi le français ?', 'J’ai commencé parce que… ; aujourd’hui, ce qui me motive, c’est… .'],
    ['En quoi consiste votre travail, concrètement ?', 'Concrètement, j’essaie de comprendre… ; pour cela, je… .'],
    ['À quoi ça sert ?', 'À court terme, cela permet de… ; à plus long terme, on espère… .'],
    ['Qu’est-ce qui vous a amenée ici ?', 'Après…, j’ai eu l’occasion de… ; c’est ce qui m’a décidée à… .'],
    ['Comment avez-vous choisi votre domaine ?', 'Au départ, je voulais… ; puis j’ai découvert…, et je n’ai plus changé d’avis.'],
    ['Que faites-vous quand vous ne travaillez pas ?', 'Je fais du… depuis… ; ce que j’aime là-dedans, c’est… .'],
    ['Vous enseignez aussi ?', 'Oui, j’ai enseigné… ; ce que j’en retiens, c’est que… .'],
    ['Qu’est-ce qui vous plaît dans votre ville ?', 'Ce qui me plaît, c’est… ; en revanche, … me manque.'],
    ['Quelle est votre plus grande difficulté en français ?', 'Ce qui me pose le plus de problèmes, c’est… ; pour y remédier, je… .'],
    ['Où vous voyez-vous dans cinq ans ?', 'J’aimerais… ; idéalement, je… ; mais je reste ouverte à… .'],
    ['Parlez-moi d’un projet dont vous êtes fière.', 'Il y a… ans, j’ai… ; le plus difficile a été de… ; j’en suis fière parce que… .'],
    ['Si vous n’aviez pas fait ce métier, qu’auriez-vous fait ?', 'Si je n’avais pas choisi…, je serais sans doute devenue…, parce que… .']
  ];

  D.CANDIDATURES = [
    { id: 'lettre', fr: 'Lettre de motivation', en: 'Programme, summer school, research stay, grant', words: [250, 350],
      fields: [['dest', 'À qui écrivez-vous ?', 'Madame la Directrice du programme…'], ['prog', 'Pour quel programme ou quel poste ?', ''], ['vous', 'Pourquoi eux ? (deux raisons précises)', ''], ['moi', 'Ce que vous apportez (deux preuves)', ''], ['nous', 'Ce que vous ferez ensemble', '']],
      plan: ['Vous : pourquoi ce programme, avec un détail qui montre que vous le connaissez.', 'Moi : deux éléments de votre parcours, chacun avec une preuve.', 'Nous : ce que vous ferez là-bas, et ce que cela rendra possible.', 'Formule de politesse complète.'] },
    { id: 'email', fr: 'Premier e-mail à une professeure ou à un chercheur', en: 'First contact, asking for a meeting or a visit', words: [90, 150],
      fields: [['dest', 'À qui écrivez-vous ?', 'Madame la Professeure…'], ['lien', 'Comment connaissez-vous son travail ?', 'un article, un exposé, un cours'], ['demande', 'Que demandez-vous exactement ?', 'un entretien de vingt minutes, une visite…'], ['dispo', 'Vos disponibilités', '']],
      plan: ['Un objet précis.', 'Qui vous êtes, en une phrase.', 'Le lien avec son travail, en une phrase précise.', 'La demande, modeste et claire.', 'Remerciement et formule courte.'] },
    { id: 'bio', fr: 'Bio à la troisième personne', en: 'For a programme, a website, a poster: 25, 60 and 120 words', words: [25, 120],
      fields: [['public', 'Pour quel public ?', 'un colloque, un studio, une association'], ['accent', 'Sur quoi insister ?', 'la recherche, l’enseignement, la pratique']],
      plan: ['Nom, fonction, établissement.', 'Domaine et question centrale.', 'Parcours en deux étapes.', 'Un engagement ou une pratique hors recherche.'] },
    { id: 'resume', fr: 'Résumé de votre travail pour le grand public', en: 'About 150 words, no jargon', words: [130, 170],
      fields: [['sujet', 'Votre sujet', ''], ['image', 'Une image ou une comparaison', 'comme si…']],
      plan: ['Une question que tout le monde peut se poser.', 'Ce que l’on sait, ce que l’on ignore.', 'Ce que vous faites, avec une image.', 'Ce que cela pourrait changer.'] },
    { id: 'merci', fr: 'Message de remerciement après un entretien', en: 'Short, warm, precise', words: [60, 100],
      fields: [['dest', 'À qui ?', ''], ['moment', 'Un moment précis de l’échange', '']],
      plan: ['Remerciement daté.', 'Un point précis qui vous a marquée.', 'Votre intérêt confirmé.', 'Formule.'] }
  ];

  D.FORMULES = [
    ['Appeler', 'Madame la Professeure, · Monsieur le Directeur, · Madame, Monsieur,', 'Formal: title, then a comma. Never « Chère Madame Dupont » with the surname in a first formal letter.'],
    ['Ouvrir', 'Je me permets de vous écrire au sujet de… · Je vous écris afin de…', 'States the purpose at once.'],
    ['Se présenter', 'Actuellement … à …, je travaille sur…', 'An apposition before the subject is a mark of written French.'],
    ['Demander', 'Je souhaiterais savoir si… · Serait-il possible de… ? · Je vous serais reconnaissante de bien vouloir…', 'Conditional for every request.'],
    ['Joindre', 'Vous trouverez ci-joint mon curriculum vitæ ainsi que…', '« ci-joint » does not agree when it comes before the noun.'],
    ['Remercier', 'Je vous remercie par avance de l’attention que vous porterez à ma demande.', '« remercier de » or « pour » + noun.'],
    ['Rester disponible', 'Je reste à votre disposition pour tout renseignement complémentaire.', ''],
    ['Clore, très formel', 'Dans l’attente de votre réponse, je vous prie d’agréer, Madame la Professeure, l’expression de mes salutations distinguées.', 'Repeat exactly the title used at the top.'],
    ['Clore, e-mail', 'Bien cordialement, · Cordialement, · Respectueusement,', 'From warmest to most distant.']
  ];

  D.CV = [
    ['Formation', 'Education'], ['Expérience de recherche', 'Research experience'], ['Enseignement', 'Teaching'], ['Publications et prépublications', 'Publications and preprints'],
    ['Communications', 'Talks'], ['Bourses et distinctions', 'Grants and awards'], ['Responsabilités collectives', 'Service and leadership'], ['Compétences', 'Skills'],
    ['Langues', 'Languages'], ['Centres d’intérêt', 'Interests']
  ];

  D.MT180 = ['Une accroche : une question ou une image que tout le monde comprend.', 'Le problème : ce que l’on ne sait pas encore.', 'Ce que je fais, sans une seule formule.', 'Ce que cela change, pour la science ou pour nous.', 'Une chute qui revient à l’image du début.'];
})();
