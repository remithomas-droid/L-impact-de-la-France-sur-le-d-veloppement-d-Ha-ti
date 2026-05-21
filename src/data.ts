export interface HistoricalSection {
  id: string;
  title: string;
  shortTitle: string;
  icon: string;
  period: string;
  summary: string;
  category: 'tort' | 'justice' | 'impact' | 'contexte';
  impactLevel: 'negative' | 'positive' | 'neutral' | 'mixed';
  details: {
    subtitle: string;
    paragraphs: string[];
    bullets: string[];
    keyStats: { value: string; label: string }[];
  };
}

export interface HistoricalFigure {
  name: string;
  role: string;
  period: string;
  bio: string;
  side: 'haiti' | 'france' | 'neutral';
  impact: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface RevisionSlide {
  id: number;
  title: string;
  duration: string; // duration in seconds/minutes
  objective: string;
  talkingPoints: string[];
  keyKeywords: string[];
}

export const HISTORICAL_SECTIONS: HistoricalSection[] = [
  {
    id: "colonial-system",
    title: "1. Saint-Domingue : La 'Perle des Antilles' et l'Esclavage",
    shortTitle: "Période Coloniale",
    icon: "Anchor",
    period: "1697 — 1791",
    summary: "Sous domination française, Saint-Domingue devient la colonie la plus riche du monde grâce à l'exploitation brutale de centaines de milliers d'esclaves d'Afrique, régie par le sinistre Code Noir.",
    category: "contexte",
    impactLevel: "negative",
    details: {
      subtitle: "La violence structurelle de la colonisation sucrière",
      paragraphs: [
        "En 1697, par le traité de Ryswick, la France obtient officiellement la partie occidentale de l'île d'Hispaniola, qu'elle renomme Saint-Domingue. Grâce à son sol fertile, la colonie se spécialise dans la production intensive de sucre, de café et d'indigo, exportés vers l'Europe.",
        "Cette incroyable richesse économique repose sur un système d'une violence extrême. Les colons français organisent la déportation massive d'hommes, de femmes et d'enfants depuis l'Afrique de l'Ouest. Le taux de mortalité dans les plantations est terrifiant (les esclaves meurent souvent en moins de 10 ans de travail forcé).",
        "Pour encadrer cette exploitation légalement, la monarchie française applique le Code Noir rédigé en 1685. Ce texte considère juridiquement l'esclave comme un 'meuble', exclut ses droits civiques et codifie des punitions corporelles atroces (fouet, mutilations, exécutions) en cas de désobéissance ou de tentative de fuite."
      ],
      bullets: [
        "Le Code Noir de 1685 : Déshumanisation légale de l'esclave.",
        "Régime démographique insoutenable : Plus de 80% de la population de l'île est esclave.",
        "Richesses coloniales confisquées : Tous les bénéfices enrichissent les ports de Nantes, Bordeaux et La Rochelle."
      ],
      keyStats: [
        { value: "500 000", label: "Esclaves noirs maltraités à la veille de la Révolution" },
        { value: "1/3", label: "Du commerce mondial du sucre et du café produit par l'île" },
        { value: "1685", label: "Promulgation du Code Noir sous Louis XIV" }
      ]
    }
  },
  {
    id: "revolution-independence",
    title: "2. La Révolution Haïtienne et l'Indépendance Sanglante",
    shortTitle: "Révolution & Indépendance",
    icon: "Swords",
    period: "1791 — 1804",
    summary: "Inspirés par la Révolution française, les esclaves se soulèvent. Malgré une tentative de reconquête sanguinaire ordonnée par Napoléon Bonaparte, Haïti brise ses chaînes et proclame la première République noire libre.",
    category: "tort",
    impactLevel: "mixed",
    details: {
      subtitle: "Le combat universel pour la liberté face à la trahison de la métropole",
      paragraphs: [
        "En août 1791, la révolte éclate lors de la célèbre cérémonie vaudou de Bois-Caïman. Sous l'impulsion de chefs comme Toussaint Louverture, l'armée des esclaves réclame l'application des principes fondamentaux de la Déclaration des Droits de l'Homme : liberté et égalité pour tous.",
        "Sous pression, la Convention française abolit l'esclavage en 1794. Cependant, en 1802, Napoléon Bonaparte veut restaurer l'ordre colonial et l'esclavage. Il envoie un corps expéditionnaire de 20 000 soldats dirigé par le général Leclerc. Toussaint Louverture est capturé par ruse, déporté en France, et meurt de froid et de faim au Fort de Joux (Jura) en 1803.",
        "Malgré cette perte, la lutte s'intensifie sous la direction de Jean-Jacques Dessalines. Les forces haïtiennes remportent la victoire décisive de Vertières le 18 novembre 1803 contre l'armée française. Le 1er janvier 1804, Haïti déclare officiellement son indépendance, effaçant le nom colonial de Saint-Domingue au profit du nom autochtone taïno : Haïti."
      ],
      bullets: [
        "1794 : Première abolition de l'esclavage par la France sous la pression révolutionnaire.",
        "1802 : Trahison de la France sous Napoléon avec le rétablissement de l'esclavage.",
        "Bataille de Vertières : Victoire historique écrasante de l'armée indigène.",
        "Mort de Toussaint Louverture au Fort de Joux : Un traitement infamant du héros."
      ],
      keyStats: [
        { value: "1804", label: "Date de proclamation de l'indépendance unique au monde" },
        { value: "1er", label: "État noir indépendant issu de la révolte d'esclaves" },
        { value: "20k +", label: "Soldats français envoyés par Napoléon pour rétablir l'esclavage" }
      ]
    }
  },
  {
    id: "double-debt",
    title: "3. La Dette de l'Indépendance : Le Rançonnement d'Haïti",
    shortTitle: "Dette de 1825",
    icon: "Coins",
    period: "1825 — 1947",
    summary: "Sous la menace d'une flotte militaire, la France force Haïti à s'endetter sur plusieurs générations pour payer de colossales 'indemnités' aux anciens colons esclavagistes en échange de la reconnaissance de son indépendance.",
    category: "tort",
    impactLevel: "negative",
    details: {
      subtitle: "La diplomatie des canonnières de Charles X et ses ravages économiques",
      paragraphs: [
        "Pendant 20 ans, la France boycotte et refuse de reconnaître l'existence de la jeune République haïtienne, paralysant ses relations commerciales internationales. En 1825, le roi Charles X décide d'employer la hardiesse diplomatique : il envoie une flotte de 14 navires de guerre lourdement armés encercler Port-au-Prince.",
        "Sous la menace directe d'un bombardement et d'une invasion, le président haïtien Boyer capitule. Charles X impose une ordonnance royale exigeant le paiement d'une indemnité astronomique de 150 millions de francs-or pour compenser les anciens colons de la perte de leurs propriétés (y compris de leurs esclaves !).",
        "Cette somme équivaut à 10 ou 15 fois le budget annuel total d'Haïti. Pour la payer, l'État haïtien est contraint d'emprunter à des taux usuraires auprès de banques françaises (notamment le Crédit Industriel et Commercial), créant la 'double dette'. Haïti passera plus d'un siècle, jusqu'en 1947, à rembourser cette rançon colossale, ce qui a complètement vidé ses coffres et l'a empêchée d'investir dans l'éducation, la santé, les routes ou l'industrie."
      ],
      bullets: [
        "Ordonnance de Charles X de 1825 : L'indépendance achetée au prix fort sous la menace des armes.",
        "Inversion morale : Les esclaves libérés doivent rembourser leurs anciens tortionnaires.",
        "Obstacle durable : Tout l'argent fiscal haïtien a servi à payer les intérêts français au détriment des infrastructures locales.",
        "Paiement final : Remboursement achevé seulement en 1947."
      ],
      keyStats: [
        { value: "150M", label: "De francs-or réclamés (ramenés ensuite à 90 millions)" },
        { value: "122 ans", label: "De remboursement d'une dette injuste (1825-1947)" },
        { value: "21 Mill.", label: "De dollars or (valeur estimée réclamée à l'époque)" }
      ]
    }
  },
  {
    id: "institutions-culture",
    title: "4. Langue, Lois et Coopération : Les Influences Partagées",
    shortTitle: "Institutions & Langue",
    icon: "BookOpen",
    period: "1804 — Présent",
    summary: "Bien que l'impact soit historiquement douloureux, la France a laissé une trace institutionnelle et linguistique profonde. Haïti est membre fondateur de la Francophonie, et sa structure juridique s'inspire du modèle de l'État républicain français.",
    category: "impact",
    impactLevel: "neutral",
    details: {
      subtitle: "Un héritage culturel ambivalent et la coopération moderne",
      paragraphs: [
        "Après l'indépendance, la noblesse et l'élite dirigeante haïtienne ont largement conservé la langue française comme langue officielle pour l'administration et l'enseignement (le créole haïtien étant la langue nationale partagée par 100% de la population).",
        "La constitution et les codes législatifs de la République d'Haïti ont été calqués en grande partie sur l'organisation administrative napoléonienne et le Code Civil français. Cet héritage juridique a structuré l'appareil étatique haïtien à travers l'histoire.",
        "Aujourd'hui, les relations bilatérales passent par l'aide publique au développement (soutien à l'éducation, bourses universitaires, projets humanitaires) et les échanges culturels. Cependant, le poids de l'histoire et les déséquilibres économiques continuent d'influencer le dialogue franco-haïtien moderne."
      ],
      bullets: [
        "La Francophonie : Haïti en est un pilier dans les Caraïbes.",
        "Modèle législatif : Administration et justice calquées sur le modèle français.",
        "Coopération contemporaine : Actions de l'Agence Française de Développement (AFD) mais jugées insuffisantes face aux besoins."
      ],
      keyStats: [
        { value: "2", label: "Langues officielles : Créole haïtien et Français" },
        { value: "1970", label: "Haïti devient membre fondateur de l'OIF (Francophonie)" },
        { value: "AFD", label: "Projets de développement en cours pour l'éducation" }
      ]
    }
  },
  {
    id: "justice-memory",
    title: "5. Les Actes de Justice : Reconnaissance Moderne et Mémoires",
    shortTitle: "Actes de Justice",
    icon: "Scale",
    period: "1998 — Présent",
    summary: "Au cours des dernières décennies, la France a commencé à faire face à ses torts historiques en promulguant l'abolition définitive et des lois mémorielles. Cependant, la question du remboursement financier de la dette d'indépendance reste un sujet de débat brûlant.",
    category: "justice",
    impactLevel: "positive",
    details: {
      subtitle: "Du pardon symbolique aux demandes concrètes de réparations",
      paragraphs: [
        "En 1848, sous l'impulsion de Victor Schœlcher, la France décrète l'abolition définitive de l'esclavage dans l'ensemble de ses colonies. Plus d'un siècle plus tard, en 2001, le Parlement français vote la Loi Taubira, qui qualifie l'esclavage et la traite négrière transatlantique de 'crimes contre l'humanité'. C'est une avancée morale historique.",
        "En 2015, lors d'un déplacement à Haïti, le président François Hollande a déclaré : 'Quand je viendrai en Haïti, j'acquitterai la dette que nous avons'. Cette formule a suscité d'immenses espoirs de restitution financière des 90 millions de francs-or. Mais l'Élysée a rapidement précisé qu'il s'agissait d'un 'acquittement moral' de la dette historique, excluant tout remboursement monétaire direct.",
        "De nombreux historiens, avocats et politiciens estiment aujourd'hui que pour rendre une véritable justice, la France devrait restituer les sommes extorquées en 1825 (estimées à plus de 21 milliards d'euros actuels), arguant que cette escroquerie d'État est l'une des causes fondamentales de l'étranglement financier continu d'Haïti jusqu'au XXIe siècle."
      ],
      bullets: [
        "1848 : Abolition définitive de l'esclavage (2ème République).",
        "Loi Taubira de 2001 : L'esclavage reconnu comme crime contre l'humanité.",
        "Le débat sur la restitution : Le refus répété de la France d'engager un remboursement monétaire.",
        "Journée nationale des mémoires : Célébrée chaque 10 mai en France."
      ],
      keyStats: [
        { value: "2001", label: "Adoption de la Loi mémorielle Taubira" },
        { value: "10 mai", label: "Journée nationale de commémoration des traites et de l'esclavage" },
        { value: "21 Md", label: "D'euros de valeur estimée moderne pour réclamer réparations" }
      ]
    }
  }
];

export const HISTORICAL_FIGURES: HistoricalFigure[] = [
  {
    name: "Toussaint Louverture",
    role: "Général, Chef defile révolutionnaire haïtien",
    period: "1743 — 1803",
    bio: "Né esclave à Saint-Domingue, il s'instruit, libère son peuple et devient un génie militaire hors du commun. Nommé Gouverneur général de l'île en 1801, il organise l'autonomie de la colonie et rédige une constitution abolissant définitivement l'esclavage. Trahi par Napoléon en 1802, il meurt emprisonné dans les montagnes glacées du Jura.",
    side: "haiti",
    impact: "Symbolise l'émancipation universelle, le courage de la lutte de libération et la tragédie de la ruse impériale française."
  },
  {
    name: "Jean-Jacques Dessalines",
    role: "Père de la patrie haïtienne, Général de l'armée indigène",
    period: "1758 — 1806",
    bio: "Lieutenant de Toussaint Louverture, il prend la tête de la révolution après son arrestation. Redoutable stratège, il mène la guerre avec une détermination implacable ('Koupe tèt, boule kay' : Couper les têtes, brûler les maisons) et conduit l'armée indigène à la victoire finale de Vertières. Il proclame l'indépendance de la République d'Haïti en 1804.",
    side: "haiti",
    impact: "Celui qui a définitivement chassé l'autorité coloniale française et fondé la nation souveraine souveraine d'Haïti."
  },
  {
    name: "Victor Schœlcher",
    role: "Homme politique français, Député républicain",
    period: "1804 — 1893",
    bio: "Profondément humaniste, il se consacre à la lutte contre l'esclavage après des voyages de constat dans les colonies des Antilles. En 1848, en tant que sous-secrétaire d'État aux colonies, il rédige le décret d'abolition définitive de l'esclavage en France, mettant fin au statut d'infamie légitime de millions de personnes.",
    side: "france",
    impact: "Incarne la rédemption et la justice morale de la République française face au crime colonial de l'esclavage."
  },
  {
    name: "Charles X",
    role: "Roi de France (Restauration bourbonienne)",
    period: "1757 — 1836",
    bio: "Succédant à son frère Louis XVIII, il est un monarque ultra-royaliste. Refusant d'accepter la perte d'une des colonies les plus rentables du royaume, il signe la fameuse Ordonnance royale de 1825. Il utilise la politique de la canonnière pour soumettre Haïti à verser 150 millions de francs sous peine de blocus et d'invasion armée.",
    side: "france",
    impact: "Représente le torpillage économique organisé d'Haïti par la France, imposant une dette préjudiciable au pays pour fêter sa propre tyrannie passée."
  },
  {
    name: "Napoléon Bonaparte",
    role: "Premier Consul, Empereur des Français",
    period: "1769 — 1821",
    bio: "Grand administrateur et militaire de l'histoire de France, il a pourtant commis une faute morale et stratégique désastreuse en 1802 en signant le rétablissement de l'esclavage (qui avait été aboli par la Révolution). Il lança des flottes militaires massives pour écraser la liberté haïtienne, provoquant des massacres d'une inhumanité dramatique.",
    side: "france",
    impact: "Un des plus grands tuteurs de violence envers Haïti, responsable de la déportation de Louverture et du martyre de dizaines de milliers de personnes."
  },
  {
    name: "Christiane Taubira",
    role: "Garde des Sceaux, Députée française de Guyane",
    period: "Née en 1952",
    bio: "Femme d'État française, elle dépose et défend ardemment à l'Assemblée nationale en 2001 la proposition de loi reconnaissant l'esclavage en tant que crime contre l'humanité. Cette loi novatrice en Europe inscrit le devoir de mémoire et impose d'intégrer cette histoire dans l'enseignement public.",
    side: "neutral",
    impact: "Architecte de la justice réparatrice morale moderne et de la reconnaissance républicaine française contemporaine."
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "En quelle année l'indépendance de la République d'Haïti a-t-elle été proclamée ?",
    options: ["1789", "1794", "1804", "1825"],
    correctAnswer: 2,
    explanation: "Haïti a proclamé son indépendance le 1er janvier 1804, à la suite de la victoire décisive de Vertières en novembre 1803 contre l'armée française de Napoléon Bonaparte."
  },
  {
    id: 2,
    question: "Quelle décision dramatique de Napoléon Bonaparte en 1802 a remis le feu aux poudres à Saint-Domingue ?",
    options: [
      "La restitution de l'île à l'Espagne",
      "Le rétablissement légal de l'esclavage",
      "L'exécution immédiate de tous les colons",
      "L'annexion d'Haïti par les États-Unis"
    ],
    correctAnswer: 1,
    explanation: "En 1802, Napoléon signe le décret de rétablissement de l'esclavage (précédemment aboli en 1794), provoquant la révolte unie menant à l'indépendance d'Haïti."
  },
  {
    id: 3,
    question: "Quel nom portait cette colonie française avant de redevenir Haïti en 1804 ?",
    options: ["La Martinique", "Saint-Domingue", "Port-au-Prince", "Guadeloupe"],
    correctAnswer: 1,
    explanation: "Sous la colonisation française, l'île s'appelait Saint-Domingue, renommée ensuite par les révolutionnaires avec son nom amérindien indigène d'origine : Haïti."
  },
  {
    id: 4,
    question: "Quel est le montant astronomique réclamé par le Roi Charles X en 1825 pour reconnaître l'indépendance d'Haïti ?",
    options: ["10 millions de francs-or", "90 000 euros actuels", "150 millions de francs-or", "1 milliard d'écus"],
    correctAnswer: 2,
    explanation: "Le roi de France exigea 150 millions de francs-or (équivalant à plusieurs milliards d'euros modernes) pour dédommager les colons négriers. La dette fut abaissée plus tard à 90 millions."
  },
  {
    id: 5,
    question: "En quelle année Haïti a-t-elle enfin fini de rembourser cette double dette coloniale ?",
    options: ["1850", "1914", "1947", "2010"],
    correctAnswer: 2,
    explanation: "Il a fallu 122 ans de prélèvements fiscaux à Haïti (jusqu'en 1947) pour rembourser l'intégralité du capital et des lourds intérêts prélevés par les banques de Paris."
  },
  {
    id: 6,
    question: "Où le célèbre dirigeant révolutionnaire Toussaint Louverture a-t-il perdu la vie après son arrestation ?",
    options: [
      "Dans une cellule sombre à Port-au-Prince",
      "En prison au Fort de Joux, sous le froid climat du Jura français",
      "À Sainte-Hélène avec Napoléon",
      "Dans les cales d'un navire négrier"
    ],
    correctAnswer: 1,
    explanation: "Capturé par ruse, Toussaint Louverture fut déporté en métropole et enfermé au fort de Joux où il mourut de pneumonie au cours du froid hiver de 1803."
  },
  {
    id: 7,
    question: "Quelle loi mémorielle française votée en 2001 qualifie l'esclavage de crime contre l'humanité ?",
    options: ["La loi Schœlcher", "La loi Jospin", "La loi Taubira", "La loi Veil"],
    correctAnswer: 2,
    explanation: "La Loi Taubira adoptée en mai 2001 par la République française apporte une reconnaissance forte, morale et indispensable des torts du trafic transatlantique d'esclaves."
  },
  {
    id: 8,
    question: "Quelle fut la position de François Hollande en 2015 concernant la dette financière d'Haïti ?",
    options: [
      "Il remboursa intégralement les 90 millions de francs-or",
      "Il refusa de se déplacer en Haïti",
      "Il accepta un acquittement moral, mais exclut tout remboursement matériel",
      "Il accusa Haïti de devoir du matériel de guerre"
    ],
    correctAnswer: 2,
    explanation: "Hollande prononça la fameuse phrase 'j'acquitterai la dette que nous avons', mais son administration précisa qu'elle n'était que morale, empêchant toute réparation d'ordre financier."
  },
  {
    id: 9,
    question: "Quelle est la bataille légendaire du 18 novembre 1803 concluant à la victoire des esclaves face aux forces françaises ?",
    options: ["Bataille de Waterloo", "Bataille de Vertières", "Bataille d'Austerlitz", "Bataille de Bois-Caïman"],
    correctAnswer: 1,
    explanation: "La bataille de Vertières est l'ultime et victorieux combat mené par l'armée indigène de Dessalines contre l'expédition coloniale française, contraignant cette dernière à évacuer l'île."
  },
  {
    id: 10,
    question: "Qu'est-ce que le Code Noir ?",
    options: [
      "Un dictionnaire de tactiques militaires de Napoléon",
      "Un recueil de poèmes révolutionnaires haïtiens",
      "Un texte de loi de 1685 réglementant la vie et le châtiment des esclaves",
      "Un accord commercial d'exportation de sucre"
    ],
    correctAnswer: 2,
    explanation: "Promulgué en 1685 par Louis XIV, le Code Noir codifie la condition légale infâme d'objet des personnes réduites en esclavage dans les colonies françaises."
  }
];

export const REVISION_SLIDES: RevisionSlide[] = [
  {
    id: 1,
    title: "Introduction et Problématique",
    duration: "1 min",
    objective: "Poser le sujet, définir le cadre historique et annoncer le plan de l'oral.",
    talkingPoints: [
      "Saluer le jury chaleureusement, se présenter en élève de 3ème.",
      "Présenter le sujet : L'impact de la France sur le développement d'Haïti, ancienne colonie de Saint-Domingue.",
      "Formuler la problématique : 'Dans quelle mesure la colonisation puis la domination financière française ont-elles affecté le destin d'Haïti positivement ou négativement, et quels actes de justice ont été entrepris aujourd'hui ?'",
      "Annoncer le plan structuré en 3 parties : 1) Les torts majeurs de la colonisation et le rançonnement de 1825. 2) Les influences institutionnelles d'un pays francophone. 3) La rédemption progressive par les lois mémorielles et le débat irrésolu sur les réparations financières."
    ],
    keyKeywords: ["Développement d'Haïti", "Saint-Domingue", "Problématique", "Torts historiques", "Actes de justice"]
  },
  {
    id: 2,
    title: "Partie 1 : Les Torts coloniaux et financiers (Le négatif)",
    duration: "2 min",
    objective: "Expliquer l'impact dramatique de l'esclavage colonial et de la dette de l'indépendance de 1825.",
    talkingPoints: [
      "Le système esclavagiste inhumain : Saint-Domingue tirait ses richesses d'esclaves importés d'Afrique, réglementé par l'abominable Code Noir (1685) qui réduisait l'humain à l'état de meuble.",
      "La violence de Toussaint Louverture trahi par Napoléon en 1802. Mort tragique de Louverture au fort de Joux en France.",
      "La double dette tragique de 1825 : le Roi Charles X encercle Port-au-Prince avec ses navires de guerre (politique de la canonnière). Boyer capitule.",
      "Haïti est forcé de payer 150 millions de francs-or de compensations aux colons, payables par emprunts forcés auprès de banques françaises.",
      "Le remboursement de cette gigantesque indemnité s'achève en 1947. Cela a totalement ruiné l'économie haïtienne et a rendu impossible le financement des écoles, routes et infrastructures."
    ],
    keyKeywords: ["Code Noir", "Toussaint Louverture", "Diplomatie des canonnières", "Charles X", "90 millions de francs-or", "Destruction économique"]
  },
  {
    id: 3,
    title: "Partie 2 : Influences institutionnelles et culturelles (Le nuancé)",
    duration: "1 min",
    objective: "Montrer les traces juridiques et linguistiques communes, pour nuancer le propos de l'exposé.",
    talkingPoints: [
      "Partager la langue française : Le français reste la langue officielle commune à côté du créole, permettant à Haïti de rayonner au niveau mondial, notamment au sein de la Francophonie dont elle est fondatrice.",
      "La structure de l'État : Après l'indépendance nationale, l'administration, le gouvernement républicain et le système de lois d'Haïti se sont largement s'inspirés du code civil français.",
      "La coopération bilatérale moderne entre les deux nations, l'aide éducative et humanitaire délivrée par des agences comme l'AFD (Agence Française de Développement) aujourd'hui."
    ],
    keyKeywords: ["Francophonie", "Langue française", "Code Civil républicain", "Relations bilatérales", "Agence Française de Développement"]
  },
  {
    id: 4,
    title: "Partie 3 : Actes de Justice et Mémoire républicaine",
    duration: "1 min",
    objective: "Exposer les jalons modernes de justice ainsi que le grand débat d'actualité entourant les réparations financières.",
    talkingPoints: [
      "Reconnaissance morale : mentionner l'abolition républicaine de l'esclavage de 1848 menée par Victor Schœlcher.",
      "La Loi Taubira (2001) : la France est l'un des premiers pays au monde à qualifier légalement l'esclavage de 'crime contre l'humanité'.",
      "Le tournant décevant de 2015 : François Hollande déclare acquitter la dette en Haïti. Mais l'Élysée rétropédale, stipulant qu'il s'agit uniquement d'une 'dette spirituelle et morale'.",
      "Le grand débat d'actualité : de nombreux défenseurs haïtiens et internationaux de renom réclament une restitution financière concrète de la rançon extorquée de 1825 (estimée à plus de 21 milliards d'euros)."
    ],
    keyKeywords: ["Loi Taubira (2001)", "Crime contre l'humanité", "Victor Schœlcher (1848)", "Dette morale vs financière", "Restitution de 1825"]
  },
  {
    id: 5,
    title: "Conclusion de l'oral",
    duration: "1 min",
    objective: "Faire le bilan de la question, résumer la réponse globale et remercier le jury.",
    talkingPoints: [
      "Répondre clairement à la problématique de l'oral : Au bilan global, l'impact de la France a été lourdement négatif en raison de l'exploitation économique totale engendrée par l'esclavage suivie par le blocus de la dette de 1825.",
      "Toutefois, la France moderne a initié des gestes de mémoires salutaires (Loi Taubira, abolition de l'esclavage) et partage une culture forte.",
      "Terminer par une phrase d'ouverture marquante : 'Tant que la rancœur économique de 1825 ne sera pas matériellement réparée, la justice historique restera incomplète. C'est l'un des plus grands combats de l'intégration moderne d'Haïti.'",
      "Remercier courtoisement les membres du jury pour leur écoute attentive et déclarer être disponible pour répondre aux questions d'évaluation."
    ],
    keyKeywords: ["Bilan négatif", "Destin contrarié", "Justice incomplète", "Ouverture éthique", "Remerciements jury"]
  }
];
