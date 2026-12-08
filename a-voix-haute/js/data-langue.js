/* À voix haute — language data: branches, feature families, time markers, workshop seeds */
(function () {
  'use strict';
  const D = window.AVH.data;

  D.LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  /* The ten branches of the cheatsheet. mono = the monogram printed on the branch tile. */
  D.BRANCH_ORDER = ['gn', 'pro', 'conj', 'temps', 'cons', 'phrase', 'prep', 'expr', 'oral', 'riches', 'c2'];
  D.BRANCHES = {
    gn: { fr: 'Le nom et son groupe', en: 'Gender, articles, adjectives, numbers', mono: 'N' },
    pro: { fr: 'Les pronoms', en: 'Subjects, objects, y, en, relatives', mono: 'Pr' },
    conj: { fr: 'La conjugaison', en: 'Every tense, six persons', mono: 'Cj' },
    temps: { fr: 'Le temps et les modes', en: 'Timeline, markers, choosing the tense', mono: 'T' },
    cons: { fr: 'Le verbe et ses constructions', en: 'Reflexives, verb + à / de, passive, modals', mono: 'V+' },
    phrase: { fr: 'La phrase', en: 'Word order, negation, questions, logic, long sentences', mono: 'Ph' },
    prep: { fr: 'Prépositions et adverbes', en: 'Place, time, à / de / en, adverbs', mono: 'à' },
    expr: { fr: 'Expressions', en: 'Yourself, opinions, idioms, today’s spoken French', mono: 'Ex' },
    oral: { fr: 'Oral et écrit d’examen', en: 'Toolbox, skeletons, letters, essays', mono: 'O' },
    riches: { fr: 'Phrases riches', en: 'Model sentences from A2 to C1', mono: 'R+' },
    c2: { fr: 'Supplément C2', en: 'Literary tenses, high register, rhetoric, allusions', mono: 'C2' }
  };

  /* Feature families: every tag on a sentence is sorted into these, so sentences can be compared and filtered. */
  D.FEATURES = [
    { id: 'pres', fr: 'présent', fam: 'pres', pg: 10, re: /\bprésent\b/ },
    { id: 'pc', fr: 'passé composé', fam: 'past', pg: 12, re: /passé composé|accord avec cod|accord du participe/ },
    { id: 'impf', fr: 'imparfait', fam: 'past', pg: 13, re: /imparfait/ },
    { id: 'pqp', fr: 'plus-que-parfait', fam: 'past', pg: 13, re: /plus-que-parfait/ },
    { id: 'fut', fr: 'futur', fam: 'fut', pg: 14, re: /futur/ },
    { id: 'cond', fr: 'conditionnel', fam: 'cond', pg: 15, re: /conditionnel|politesse|souhaiterais|devrais/ },
    { id: 'subj', fr: 'subjonctif', fam: 'subj', pg: 16, re: /subjonctif|ne explétif|il faut que|quel(?:le)? que soit/ },
    { id: 'imper', fr: 'impératif', fam: 'imp', pg: 17, re: /impératif/ },
    { id: 'inf', fr: 'infinitif, participes, gérondif', fam: 'nf', pg: 17, re: /infinitif|gérondif|participe présent|tout en|après avoir|sans \+/ },
    { id: 'lit', fr: 'passé simple et tours littéraires', fam: 'lit', pg: 18, re: /passé simple|littéraire/ },
    { id: 'pass', fr: 'passif, on, se faire', pg: 27, re: /passif|se faire|faire \+ infinitif|laisser \+ infinitif|^on$|\bon \(/ },
    { id: 'pron', fr: 'pronoms objets, y, en', pg: 7, re: /^(en|y)( \(|$)|\bcod\b|\bcoi\b|double pronom|^en \+ nombre|tonique|pronom (?!relatif)/ },
    { id: 'rel', fr: 'relatifs', pg: 8, re: /relative|relatif|\bdont\b|lequel|laquelle|auquel|duquel|ce qui|ce que|ce dont|celui|celle|^où$|^qui$|^que$/ },
    { id: 'neg', fr: 'négation', pg: 30, re: /négation|ne…|ne supprimé|personne ne|rien ne|aucun|ni…|ne faire que|pas du tout|pas encore/ },
    { id: 'quest', fr: 'interrogation', pg: 31, re: /question|interrog|inversion|est-ce que|^quel/ },
    { id: 'si', fr: 'hypothèse et condition', pg: 23, re: /^si \+|si \+ |hypoth|au cas où|à condition|pour peu que|à supposer|sauf si/ },
    { id: 'cause', fr: 'cause, conséquence, but', pg: 32, re: /parce que|puisque|comme \(cause\)|^car$|grâce à|à cause de|^donc$|^alors$|si bien que|tellement|pour que|afin|c'est pourquoi|du coup|d'où|cause|conséquence|^but|d'autant/ },
    { id: 'conc', fr: 'opposition et concession', pg: 33, re: /bien que|quoique|pourtant|cependant|^mais|alors que|tandis que|même si|malgré|en revanche|quand même|concession|opposition|autant… autant|aussi… que \+|si… que \+|toutefois|cela dit|avoir beau|loin de/ },
    { id: 'rapp', fr: 'discours rapporté', pg: 22, re: /discours rapporté|question indirecte|dire que|concordance|futur dans le passé/ },
    { id: 'comp', fr: 'comparaison', pg: 3, re: /compar|superlatif|plus… que|moins… que|aussi… que$|meilleur|mieux|autant que/ },
    { id: 'temps', fr: 'marqueurs de temps', pg: 20, re: /depuis|il y a|pendant|dans \+ durée|en \+ durée|jusqu|dès que|^quand|lorsque|avant de|après|ça fait|fréquence|^date|heure|déjà|une fois que|d'ici|lors de|au cours de/ },
    { id: 'prep', fr: 'prépositions et lieu', pg: 36, re: /^à \+|^de \+|^en \+ (?!nombre|durée)|chez|au sein de|préposition|lieu|près de|verbe \+|au lieu de|quant à|au sujet de|penser à|contribuer à|insister sur/ },
    { id: 'accord', fr: 'accords, genre, nombre', pg: 1, re: /accord|genre|pluriel|féminin|masculin/ },
    { id: 'det', fr: 'articles et déterminants', pg: 2, re: /article|partitif|défini|possessif|démonstratif|de après négation|beaucoup de|quantité|^tout|chaque|la plupart/ },
    { id: 'pronom', fr: 'verbes pronominaux', pg: 25, re: /pronominal|réciproque|réfléchi|^se /, },
    { id: 'modal', fr: 'modaux et périphrases', pg: 28, re: /devoir|pouvoir|vouloir|savoir \+|falloir|il faudrait|venir de|être en train|futur proche|passé récent|finir par|se mettre à|oser/ },
    { id: 'relief', fr: 'mise en relief, incises', pg: 29, re: /c'est… qu|ce qui… c'est|ce que… c'est|ce n'est qu|mise en relief|dislocation|incise|apposition|nominalisation/ },
    { id: 'expr', fr: 'expressions et idiomes', pg: 40, re: /idiome|expression|avoir (envie|besoin|peur|l'impression)|faire du|tenir à|valoir|ça te dit|faux ami/ },
    { id: 'opin', fr: 'opinion et sentiment', pg: 41, re: /opinion|penser que|croire que|trouver|à mon avis|selon|il me semble|d'accord|sentiment|ravi|content|peur que|étonn|nuance|convaincu/ },
    { id: 'oral', fr: 'outils de l’oral et de l’écrit', pg: 44, re: /exposé|transition|annonce|conclusion|reformul|gagner du temps|débat|jeu de rôle|ouverture|problématique|synthèse|formule|e-mail|lettre|partie «|objection|convaincre|faire répéter|hésitation/ },
    { id: 'parle', fr: 'français parlé', pg: 43, re: /familier|réductions? orales?|petits mots|verlan|argot|texto|du coup|genre|kiffer|trop \(|mais bon|^mec|hyper/ },
    { id: 'reg', fr: 'registre soutenu', pg: 42, re: /soutenu|registre|force est|il convient|permettez/ }
  ];

  /* Time and mood markers found inside sentences: [pattern, tense id it usually calls, gloss] */
  D.MARKERS = [
    [/\b(avant-hier|hier soir|hier matin|hier)\b/i, 'PC', 'yesterday: a finished moment, so passé composé (or imparfait for the background)'],
    [/\b(la semaine dernière|le mois dernier|l['’]année dernière|l['’]an dernier|l['’]été dernier)\b/i, 'PC', 'last week / month / year: finished time'],
    [/\bil y a (un|une|deux|trois|quatre|cinq|six|dix|vingt|quelques|plusieurs|\d+) [\p{L}]+/iu, 'PC', '… ago: a point in the past'],
    [/\b(soudain|tout à coup|à ce moment-là|ce jour-là)\b/i, 'PC', 'a sudden or single event'],
    [/\ben (1\d{3}|20\d{2})\b/i, 'PC', 'a date: a completed fact (passé composé, or passé simple in books)'],
    [/\b(autrefois|à cette époque(-là)?|à l['’]époque|quand j['’]étais|quand il était|quand elle était)\b/i, 'I', 'a period in the past: imparfait'],
    [/\b(tous les (jours|matins|soirs|étés|ans|week-ends|mois)|chaque (jour|matin|soir|année|semaine|fois)|d['’]habitude|de temps en temps)\b/i, 'I', 'a habit: présent now, imparfait in the past'],
    [/\b(pendant que|tandis que)\b/i, 'I', 'two things at once: imparfait for the one that lasts'],
    [/\b(la veille|auparavant|plus tôt|l['’]avant-veille)\b/i, 'PQP', 'before another past moment: plus-que-parfait'],
    [/\b(maintenant|en ce moment|actuellement|de nos jours|aujourd['’]hui|désormais)\b/i, 'P', 'now: présent'],
    [/\bdepuis\b/i, 'P', 'since / for, and still true: présent (imparfait if the story is in the past)'],
    [/\bça fait [^,.;]+? que\b/i, 'P', 'it has been … that: présent for what is still going on'],
    [/\b(après-demain|demain matin|demain soir|demain)\b/i, 'F', 'tomorrow: futur simple or futur proche'],
    [/\b(la semaine prochaine|le mois prochain|l['’]année prochaine|l['’]an prochain|bientôt|plus tard|un de ces jours)\b/i, 'F', 'later: futur'],
    [/\bdans (un|une|deux|trois|quatre|cinq|six|dix|quelques|\d+) (ans?|jours?|semaines?|mois|heures?|minutes?|instants?)\b/i, 'F', 'in … from now: futur'],
    [/\b(tout à l['’]heure|ce soir|ce week-end|tout de suite)\b/i, 'FP', 'very soon: futur proche (aller + infinitif)'],
    [/\b(dès que|aussitôt que|une fois que|quand)\b(?=[^.;:!?]*\b\w+(rai|ras|ra|rons|rez|ront)\b)/i, 'F', 'after quand / dès que, French uses the future where English uses the present'],
    [/\bd['’]ici\b/i, 'FA', 'by then: futur antérieur for what will be finished'],
    [/\b(à ta place|à votre place|à sa place|au cas où)\b/i, 'C', 'calls the conditionnel'],
    [/\bsi (j['’]|tu |il |elle |on |nous |vous |ils |elles |l['’]on )?[\p{L}'’ ]*?(ais|ait|ions|iez|aient)\b/iu, 'C', 'si + imparfait: the other verb goes in the conditionnel'],
    [/\b(il faut que|il faudrait que|il fallait que|(?<!si )bien qu['’e]|quoiqu['’e]|pour que|afin que|avant que|jusqu['’]à ce que|à condition que|sans que|pourvu que|à moins que|pour peu que|à supposer que|il se peut que|il est (possible|essentiel|important|nécessaire|indifférent|rare) que|il vaut mieux que|il arrive que)\b/i, 'S', 'calls the subjonctif'],
    [/\b(je veux que|je voudrais que|j['’]aimerais que|je souhaite que|je doute que|je crains que|j['’]ai (bien )?peur que|je ne pense pas que|je ne crois pas que|je suis (ravie?|contente?|heureuse|heureux|triste|surprise?|déçue?) que|ça m['’]étonne que)\b/i, 'S', 'wish, doubt or feeling + que: subjonctif']
  ];

  /* ---- Atelier · Pivoter: one sentence, many turns ---- */
  D.PIVOTS = [
    { lv: 'A2', base: 'Je prends le train.', ops: [
      ['Hier… (passé composé)', 'Hier, j\'ai pris le train.'], ['Avant, tous les matins… (imparfait)', 'Avant, je prenais le train tous les matins.'],
      ['Demain… (futur simple)', 'Demain, je prendrai le train.'], ['À la forme négative', 'Je ne prends pas le train.'],
      ['Avec « nous »', 'Nous prenons le train.'], ['Question avec inversion et « vous »', 'Prenez-vous le train ?']] },
    { lv: 'A2', base: 'Je me lève à sept heures.', ops: [
      ['Hier… (passé composé, au féminin)', 'Hier, je me suis levée à sept heures.'], ['Demain, je vais…', 'Demain, je vais me lever à sept heures.'],
      ['À la forme négative', 'Je ne me lève pas à sept heures.'], ['Impératif, à « tu »', 'Lève-toi à sept heures !'],
      ['Impératif négatif, à « tu »', 'Ne te lève pas à sept heures !'], ['Avec « nous », au passé composé (féminin)', 'Nous nous sommes levées à sept heures.']] },
    { lv: 'A2', base: 'Elle vient à la réunion.', ops: [
      ['Il faut que… (subjonctif)', 'Il faut qu\'elle vienne à la réunion.'], ['Hier… (passé composé)', 'Hier, elle est venue à la réunion.'],
      ['Remplacez « à la réunion » par un pronom', 'Elle y vient.'], ['Si elle pouvait… (conditionnel)', 'Si elle pouvait, elle viendrait à la réunion.'],
      ['Avec « ils »', 'Ils viennent à la réunion.']] },
    { lv: 'B1', base: 'Tu donnes le livre à Marie.', ops: [
      ['Un pronom pour « le livre »', 'Tu le donnes à Marie.'], ['Un pronom pour « à Marie »', 'Tu lui donnes le livre.'],
      ['Deux pronoms', 'Tu le lui donnes.'], ['Deux pronoms, à l\'impératif', 'Donne-le-lui.'],
      ['Deux pronoms, au passé composé', 'Tu le lui as donné.'], ['Deux pronoms, passé composé négatif', 'Tu ne le lui as pas donné.']] },
    { lv: 'B1', base: 'Le directeur signe le contrat.', ops: [
      ['À la voix passive', 'Le contrat est signé par le directeur.'], ['Passif, au passé composé', 'Le contrat a été signé par le directeur.'],
      ['Passif, au futur', 'Le contrat sera signé par le directeur.'], ['Avec « on », sans le directeur', 'On signe le contrat.'],
      ['Passif, avec « devoir »', 'Le contrat doit être signé par le directeur.']] },
    { lv: 'B1', base: 'Il a dit : « … »', ops: [
      ['« Je suis fatigué. »', 'Il a dit qu\'il était fatigué.'], ['« Je viendrai demain. »', 'Il a dit qu\'il viendrait le lendemain.'],
      ['« J\'ai fini. »', 'Il a dit qu\'il avait fini.'], ['« Est-ce que tu viens ? »', 'Il m\'a demandé si je venais.'],
      ['« Qu\'est-ce que tu fais ? »', 'Il m\'a demandé ce que je faisais.'], ['« Attends-moi ! »', 'Il m\'a dit de l\'attendre.']] },
    { lv: 'B1', base: 'J\'ai lu un article.', ops: [
      ['+ Cet article parle de la mémoire. (qui)', 'J\'ai lu un article qui parle de la mémoire.'], ['+ Tu m\'avais recommandé cet article. (que)', 'J\'ai lu l\'article que tu m\'avais recommandé.'],
      ['+ Tu m\'avais parlé de cet article. (dont)', 'J\'ai lu l\'article dont tu m\'avais parlé.'], ['+ Je pensais à cet article. (auquel)', 'J\'ai lu l\'article auquel je pensais.'],
      ['+ J\'ai trouvé cette idée dans cet article. (où)', 'J\'ai lu l\'article où j\'ai trouvé cette idée.']] },
    { lv: 'B1', base: 'Vous m\'envoyez le document.', ops: [
      ['Question polie, au conditionnel', 'Pourriez-vous m\'envoyer le document ?'], ['Familier, avec « tu »', 'Tu m\'envoies le document ?'],
      ['Impératif poli', 'Envoyez-moi le document, s\'il vous plaît.'], ['Un pronom pour « le document »', 'Vous me l\'envoyez.'],
      ['Très formel, à l\'écrit', 'Je vous saurais gré de bien vouloir m\'envoyer le document.']] },
    { lv: 'B2', base: 'J\'ai le temps, donc je viens.', ops: [
      ['Si + présent', 'Si j\'ai le temps, je viendrai.'], ['Si + imparfait', 'Si j\'avais le temps, je viendrais.'],
      ['Si + plus-que-parfait (au féminin)', 'Si j\'avais eu le temps, je serais venue.'], ['Avec « au cas où »', 'Au cas où j\'aurais le temps, je viendrais.'],
      ['Avec « à condition de »', 'Je viendrai à condition d\'avoir le temps.']] },
    { lv: 'B2', base: 'Il pleut, mais nous sortons.', ops: [
      ['Avec « bien que »', 'Bien qu\'il pleuve, nous sortons.'], ['Avec « malgré »', 'Malgré la pluie, nous sortons.'],
      ['Avec « même si »', 'Même s\'il pleut, nous sortons.'], ['Avec « pourtant »', 'Il pleut ; pourtant, nous sortons.'],
      ['Avec « avoir beau »', 'Il a beau pleuvoir, nous sortons.']] },
    { lv: 'B2', base: 'Elle travaille beaucoup parce qu\'elle veut réussir.', ops: [
      ['Avec « pour » + infinitif', 'Elle travaille beaucoup pour réussir.'], ['Avec « comme » en tête de phrase', 'Comme elle veut réussir, elle travaille beaucoup.'],
      ['Avec « afin de »', 'Elle travaille beaucoup afin de réussir.'], ['C\'est en… que (gérondif, futur)', 'C\'est en travaillant beaucoup qu\'elle réussira.'],
      ['Conséquence avec « tellement… que »', 'Elle travaille tellement qu\'elle va réussir.']] },
    { lv: 'B2', base: 'Tu viens.', ops: [
      ['Il est important que…', 'Il est important que tu viennes.'], ['Je suis contente que…', 'Je suis contente que tu viennes.'],
      ['Je pense que… (indicatif !)', 'Je pense que tu viens.'], ['Je ne pense pas que…', 'Je ne pense pas que tu viennes.'],
      ['Je suis contente que… hier (subjonctif passé, féminin)', 'Je suis contente que tu sois venue hier.']] },
    { lv: 'C1', base: 'On a annulé le concert à cause de la pluie.', ops: [
      ['À la voix passive', 'Le concert a été annulé à cause de la pluie.'], ['Avec un nom : « L\'annulation… »', 'L\'annulation du concert est due à la pluie.'],
      ['Avec « en raison de »', 'Le concert a été annulé en raison de la pluie.'], ['Commencez par « Il a plu, si bien que… »', 'Il a plu, si bien que le concert a été annulé.'],
      ['Au conditionnel de l\'information incertaine', 'Le concert aurait été annulé à cause de la pluie.']] }
  ];

  /* ---- Atelier · Agrandir: a kernel that grows step by step ---- */
  D.LADDERS = [
    { t: 'Je lis.', steps: [
      ['+ quoi ?', 'Je lis un article.'], ['+ quand ?', 'Ce matin, je lis un article.'], ['+ une relative', 'Ce matin, je lis un article qui parle de la mémoire.'],
      ['+ une cause', 'Ce matin, je lis un article qui parle de la mémoire, parce que je prépare un exposé.'],
      ['+ une concession', 'Ce matin, bien que je sois fatiguée, je lis un article qui parle de la mémoire, parce que je prépare un exposé.'],
      ['→ tout au passé', 'Hier matin, bien que j\'aie été fatiguée, j\'ai lu un article qui parlait de la mémoire, parce que je préparais un exposé.']] },
    { t: 'Elle danse.', steps: [
      ['+ où ?', 'Elle danse à l\'Opéra.'], ['+ depuis quand ?', 'Elle danse à l\'Opéra depuis dix ans.'], ['+ un commentaire avec « ce qui »', 'Elle danse à l\'Opéra depuis dix ans, ce qui demande une discipline de fer.'],
      ['+ votre sentiment (subjonctif)', 'Je trouve admirable qu\'elle danse à l\'Opéra depuis dix ans, ce qui demande une discipline de fer.'],
      ['→ une hypothèse sur le passé', 'Si elle n\'avait pas commencé si jeune, elle ne danserait pas à l\'Opéra aujourd\'hui.']] },
    { t: 'Le train part.', steps: [
      ['+ l\'heure', 'Le train part à huit heures.'], ['+ la destination', 'Le train part à huit heures pour Lyon.'], ['+ une condition', 'S\'il n\'y a pas de grève, le train part à huit heures pour Lyon.'],
      ['→ rapporté : « On m\'a dit que… »', 'On m\'a dit que, s\'il n\'y avait pas de grève, le train partirait à huit heures pour Lyon.'],
      ['+ une conséquence', 'On m\'a dit que, s\'il n\'y avait pas de grève, le train partirait à huit heures pour Lyon, si bien que j\'ai réservé un taxi.']] },
    { t: 'Je pense.', steps: [
      ['+ ce que vous pensez', 'Je pense que cette méthode est utile.'], ['+ une nuance', 'Je pense que cette méthode est utile, du moins pour les débutants.'],
      ['+ une concession', 'Même si elle demande du temps, je pense que cette méthode est utile, du moins pour les débutants.'],
      ['+ une preuve', 'Même si elle demande du temps, je pense que cette méthode est utile, du moins pour les débutants : il suffit de voir leurs progrès.'],
      ['→ en registre soutenu', 'Quoiqu\'elle demande du temps, cette méthode me paraît utile, du moins pour les débutants, comme en témoignent leurs progrès.']] },
    { t: 'Nous cherchons.', steps: [
      ['+ quoi ?', 'Nous cherchons une théorie.'], ['+ une relative au subjonctif', 'Nous cherchons une théorie qui soit à la fois simple et générale.'],
      ['+ un but', 'Nous cherchons une théorie qui soit à la fois simple et générale, afin de relier deux domaines.'],
      ['+ une relative sur « domaines »', 'Nous cherchons une théorie qui soit à la fois simple et générale, afin de relier deux domaines que tout semblait séparer.'],
      ['→ avec un doute', 'Il se pourrait que nous cherchions une théorie trop simple pour relier deux domaines que tout semblait séparer.']] },
    { t: 'Il a plu.', steps: [
      ['+ combien de temps ?', 'Il a plu toute la nuit.'], ['+ une conséquence', 'Il a plu toute la nuit, donc la route est fermée.'], ['→ avec un nom', 'À cause de la pluie de cette nuit, la route est fermée.'],
      ['→ au passif, avec un agent', 'La route a été fermée par la mairie à cause de la pluie de cette nuit.'],
      ['→ comme dans un journal', 'Selon la mairie, la route resterait fermée jusqu\'à demain à cause de la pluie de cette nuit.']] }
  ];

  /* ---- Atelier · Déplier: long sentences in layers. [text, depth] with 0 = the kernel ---- */
  D.UNFOLD = [
    { lv: 'B2', parts: [['Bien que cette solution soit séduisante,', 1], ['elle ne tient pas compte des coûts,', 0], ['ce qui la rend difficile à défendre.', 1]] },
    { lv: 'B2', parts: [['Le projet', 0], ['auquel nous avons participé', 1], ['a été récompensé,', 0], ['alors que personne n\'y croyait au départ.', 1]] },
    { lv: 'B2', parts: [['Les députés,', 0], ['emportés par un élan', 1], ['que nul n\'avait prévu,', 2], ['ont renoncé à des privilèges', 0], ['vieux de plusieurs siècles.', 1]] },
    { lv: 'C1', parts: [['Aussi séduisante que soit cette hypothèse,', 1], ['elle se heurte à une objection', 0], ['que ses défenseurs n\'ont,', 1], ['à ma connaissance,', 2], ['jamais vraiment réfutée.', 1]] },
    { lv: 'C1', parts: [['Loin de résoudre le problème,', 1], ['la multiplication des outils numériques n\'a fait que le déplacer,', 0], ['quand elle ne l\'a pas aggravé.', 1]] },
    { lv: 'C1', parts: [['Pour peu que l\'on prenne le temps de l\'écouter,', 1], ['on s\'aperçoit', 0], ['que son raisonnement,', 1], ['quoique déroutant,', 2], ['est d\'une grande cohérence.', 1]] },
    { lv: 'C1', parts: [['Ce n\'est qu\'en confrontant ces deux lectures', 1], ['que l\'on mesure', 0], ['à quel point la question,', 1], ['loin d\'être tranchée,', 2], ['demeure ouverte.', 1]] },
    { lv: 'C1', parts: [['Je crains', 0], ['que l\'on n\'ait sous-estimé les conséquences d\'une décision', 1], ['qui,', 2], ['à en croire ses partisans,', 3], ['ne devait rien changer.', 2]] }
  ];

  /* ---- Atelier · Paires: two words one sound apart ---- */
  D.PAIRS = [
    ['tu', 'tout', 'u · ou'], ['vu', 'vous', 'u · ou'], ['rue', 'roue', 'u · ou'], ['dessus', 'dessous', 'u · ou'],
    ['bon', 'banc', 'on · an'], ['vent', 'vont', 'an · on'], ['vin', 'vent', 'in · an'], ['plein', 'plan', 'in · an'],
    ['deux', 'doux', 'eu · ou'], ['peur', 'père', 'eu · è'], ['jeune', 'jaune', 'eu · o'], ['cheveux', 'chevaux', 'eu · o'],
    ['poisson', 'poison', 'ss · s'], ['ils ont', 'ils sont', 'z · s'], ['nous avons', 'nous savons', 'z · s'], ['je dis', 'j\'ai dit', 'e · é']
  ];

  /* ---- Atelier · Sprint ---- */
  D.SPRINT_VERBS = ['être', 'avoir', 'aller', 'faire', 'dire', 'pouvoir', 'vouloir', 'devoir', 'savoir', 'venir', 'prendre', 'voir', 'mettre', 'partir', 'sortir', 'finir', 'parler', 'aimer', 'croire', 'comprendre', 'connaître', 'lire', 'écrire', 'vivre', 'tenir', 'attendre', 'répondre', 'ouvrir', 'recevoir', 'boire', 'dormir', 'choisir', 'réussir', 'apprendre', 'devenir', 'suivre', 'rendre', 'sentir', 'plaire', 'envoyer', 'appeler', 'acheter', 'payer', 'essayer', 'commencer', 'manger', 'se lever', 'se souvenir', 's\'asseoir', 'se rendre'];
  D.SPRINT_SETS = {
    A2: ['P', 'PC', 'FP'], B1: ['P', 'PC', 'I', 'F', 'Y'], B2: ['PC', 'I', 'PQP', 'F', 'C', 'S'], C1: ['PQP', 'FA', 'C', 'CP', 'S', 'SP', 'J'], C2: ['FA', 'CP', 'SP', 'J', 'T']
  };
})();
