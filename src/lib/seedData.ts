import type {
  AnalyticsSnapshot,
  Article,
  Author,
  Category,
  Source,
  TechnologyDecision,
} from '../types.ts';

export const EDITORIAL_IMAGES = {
  aiSovereignty: '/src/assets/images/hero_ai_sovereignty_1797707834458.jpg',
  africaHub: '/src/assets/images/africa_tech_lagos_1797707833734.jpg',
  quantumLab: '/src/assets/images/quantum_chip_lab_1797707832741.jpg',
  euRegulation: '/src/assets/images/eu_tech_regulation_1797707834177.jpg',
  roboticsLab: '/src/assets/images/smart_robotics_factory_1797707833327.jpg',
  siliconWafer: '/src/assets/images/semiconductor_wafer_1797707834020.jpg',
} as const;

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'ia',
    name: 'Intelligence artificielle',
    slug: 'intelligence-artificielle',
    description:
      'Nouveaux modèles de fondation, assistants génératifs, robotique intelligente, déploiement en entreprise et encadrement de l’IA.',
    order: 1,
  },
  {
    id: 'actualites-tech',
    name: 'Actualités Tech',
    slug: 'actualites-tech',
    description:
      'Matériel, smartphones, processeurs, logiciels, systèmes d’exploitation, télécommunications et objets connectés.',
    order: 2,
  },
  {
    id: 'entreprises-tech',
    name: 'Entreprises Tech',
    slug: 'entreprises-tech',
    description:
      'Stratégies, investissements, fusions et acquisitions autour d’OpenAI, Google, Microsoft, Apple, Meta, Amazon, NVIDIA, Samsung et des startups.',
    order: 3,
  },
  {
    id: 'decisions-regulations',
    name: 'Décisions & Régulations',
    slug: 'decisions-regulations',
    description:
      'Lois sur l’IA, réglementations européennes et américaines, cybersécurité, concurrence, fiscalité numérique et décisions de justice.',
    order: 4,
  },
  {
    id: 'afrique-tech',
    name: 'Afrique Tech',
    slug: 'afrique-tech',
    description:
      'Startups africaines, fintech, infrastructures cloud, souveraineté numérique, IA locale et écosystèmes d’innovation du continent.',
    order: 5,
  },
  {
    id: 'science-innovation',
    name: 'Science & Innovation',
    slug: 'science-innovation',
    description:
      'Informatique quantique, robotique de précision, énergie, biotechnologies, exploration spatiale et recherche fondamentale.',
    order: 6,
  },
];

export const INITIAL_AUTHORS: Author[] = [
  {
    id: 'redaction-strong',
    name: 'Rédaction STRONG MEDIATECH',
    roleTitle: 'Équipe éditoriale principale',
    bio: 'La rédaction couvre l’actualité technologique mondiale, la régulation numérique et l’innovation africaine avec une exigence de vérification systématique des sources.',
    specialty: 'Enquêtes & Veille stratégique',
    initials: 'SM',
  },
  {
    id: 'nadia-benali',
    name: 'Nadia Benali',
    roleTitle: 'Rédactrice en chef IA & Régulation',
    bio: 'Journaliste spécialisée en gouvernance de l’intelligence artificielle, droit numérique européen et politiques publiques technologiques.',
    specialty: 'IA & Régulations internationales',
    initials: 'NB',
  },
  {
    id: 'samuel-diop',
    name: 'Samuel Diop',
    roleTitle: 'Correspondant Afrique Tech',
    bio: 'Suit depuis Dakar et Nairobi le financement des startups africaines, la fintech, les infrastructures fibre/data centers et l’IA appliquée aux services publics.',
    specialty: 'Afrique Tech & Fintech',
    initials: 'SD',
  },
  {
    id: 'claire-delacroix',
    name: 'Claire Delacroix',
    roleTitle: 'Journaliste Science & Semi-conducteurs',
    bio: 'Ingénieure de formation, elle décrypte les architectures de puces, la photonique, la robotique industrielle et l’informatique quantique.',
    specialty: 'Hardware, Quantique & Robotique',
    initials: 'CD',
  },
];

export const DEMO_ARTICLES: Article[] = [
  {
    id: 'demo-souverainete-ia-calcul-2026',
    slug: 'souverainete-ia-centres-calcul-2026',
    title: 'Infrastructures de calcul : pourquoi la course à la souveraineté IA redessine la carte énergétique',
    subtitle:
      'Face à la concentration des capacités GPU chez quelques géants mondiaux, gouvernements et consortiums industriels investissent dans des centres de calcul régionaux sobres et interconnectés.',
    categoryId: 'ia',
    categoryName: 'Intelligence artificielle',
    tags: ['IA', 'Infrastructures', 'Énergie', 'Cloud souverain'],
    coverImage: EDITORIAL_IMAGES.aiSovereignty,
    imageCaption: 'Fig. 1 — Architecture type d’un centre de calcul haute densité dédié à l’entraînement de modèles (illustration éditoriale de démonstration).',
    authorId: 'nadia-benali',
    authorName: 'Nadia Benali',
    summary:
      'Article de démonstration illustrant le format éditorial d’enquête de STRONG MEDIATECH sur la montée en puissance des clusters d’IA régionaux et les arbitrages énergétiques associés.',
    keyTakeaways: [
      'L’accès au calcul haute densité devient un enjeu de politique industrielle au même titre que les télécommunications.',
      'Les opérateurs privilégient désormais des architectures hybrides mêlant entraînement centralisé et inférence locale à faible latence.',
      'Les exigences de transparence énergétique et de refroidissement liquide transforment le cahier des charges des nouveaux data centers.',
      'Plusieurs acteurs européens et africains misent sur la mutualisation publique-privée pour réduire la dépendance aux fournisseurs uniques.',
    ],
    impactAnalysis:
      'Les entreprises tech, éditeurs de modèles et intégrateurs doivent anticiper une hausse des coûts d’approvisionnement électrique et une diversification obligatoire de leurs fournisseurs cloud. Les pôles régionaux offrant une énergie décarbonée stable bénéficient d’un avantage compétitif durable.',
    bodyParagraphs: [
      {
        heading: 'La fin de l’abondance invisible du calcul',
        body: 'Pendant une décennie, le développement logiciel reposait sur une promesse implicite : la puissance de calcul était élastique, abondante et largement indifférente à sa localisation géographique. L’essor rapide des modèles multimodaux et des agents d’entreprise a bouleversé cet équilibre. Chaque déploiement à grande échelle suppose désormais une planification matérielle pluriannuelle, des contrats énergétiques dédiés et une maîtrise fine des interconnexions réseau.',
      },
      {
        heading: 'Vers des architectures d’inférence distribuées',
        body: 'Plutôt que de concentrer l’ensemble des requêtes sur quelques mégacentres intercontinentaux, les directions techniques réévaluent le rôle de l’inférence de proximité. Les modèles spécialisés, plus compacts et mieux quantifiés, permettent de traiter une part croissante des charges métiers sur des serveurs régionaux, réduisant à la fois la latence perçue par les utilisateurs et l’empreinte bande passante.',
      },
      {
        heading: 'L’énergie et l’eau comme nouveaux facteurs limitants',
        body: 'Au-delà de la disponibilité des semi-conducteurs, l’instruction des permis de construire pour de nouveaux sites repose sur deux critères décisifs : la capacité de raccordement au réseau électrique et la gestion circulaire de la chaleur fatale. Les opérateurs qui documentent précisément leurs indicateurs de performance énergétique obtiennent plus facilement l’adhésion des collectivités locales.',
      },
    ],
    sources: [
      { name: 'Agence internationale de l’énergie — Rapports Data Centres', url: 'https://www.iea.org/' },
      { name: 'Commission européenne — Stratégie IA & Calcul', url: 'https://digital-strategy.ec.europa.eu/' },
    ],
    readTimeMinutes: 6,
    status: 'published',
    isFeatured: true,
    isDecisionRelated: true,
    isDemo: true,
    viewsCount: 18420,
    publishedAt: '2026-12-19T08:30:00.000Z',
    updatedAt: '2026-12-19T08:30:00.000Z',
  },
  {
    id: 'demo-afrique-tech-fintech-ia-hubs',
    slug: 'afrique-tech-hubs-fintech-ia-locale',
    title: 'Afrique Tech : comment les hubs de Lagos, Nairobi et Kigali passent de la fintech aux services d’IA appliquée',
    subtitle:
      'Une nouvelle génération d’ingénieurs développe des outils multilingues pour l’agriculture, la santé et les paiements transfrontaliers, adaptés aux contraintes réelles du continent.',
    categoryId: 'afrique-tech',
    categoryName: 'Afrique Tech',
    tags: ['Afrique Tech', 'Startups', 'Fintech', 'IA locale'],
    coverImage: EDITORIAL_IMAGES.africaHub,
    imageCaption: 'Fig. 2 — Espace collaboratif d’ingénierie logicielle au crépuscule (illustration éditoriale de démonstration).',
    authorId: 'samuel-diop',
    authorName: 'Samuel Diop',
    summary:
      'Article de démonstration présentant la couverture éditoriale Afrique Tech : mutation des startups fintech vers l’infrastructure IA multilingue et l’interopérabilité des paiements.',
    keyTakeaways: [
      'Les écosystèmes africains réorientent leurs efforts vers des modèles légers capables de fonctionner sur des réseaux mobiles intermittents.',
      'La demande pour le traitement automatique des langues africaines ouvre un champ d’innovation encore sous-exploité par les géants mondiaux.',
      'Les investisseurs privilégient désormais les startups rentables dotées de revenus B2B récurrents et d’une conformité réglementaire solide.',
    ],
    bodyParagraphs: [
      {
        heading: 'Au-delà du paiement mobile, la couche d’intelligence métier',
        body: 'Après une vague de croissance portée par la démocratisation du paiement mobile et des portefeuilles numériques, les startups africaines investissent un étage supérieur de la chaîne de valeur. Scoring de crédit alternatif, détection de fraude en temps réel, automatisation du service client en plusieurs langues locales : les usages pragmatiques prennent le pas sur les effets d’annonce.',
      },
      {
        heading: 'Des modèles conçus pour la sobriété réseau',
        body: 'Les contraintes d’infrastructure stimulent une ingénierie particulièrement inventive. Optimisation hors ligne, interfaces vocales fluides et hébergement hybride permettent de déployer des outils numériques utiles aussi bien dans les métropoles côtières que dans les zones rurales faiblement couvertes.',
      },
      {
        heading: 'Un besoin critique d’infrastructures locales',
        body: 'Pour transformer cet élan en filière pérenne, les fondateurs rappellent trois priorités : l’interconnexion de câbles sous-marins et terrestres résilients, la formation continue en ingénierie des données et l’harmonisation des cadres réglementaires sur la protection des données personnelles entre pays voisins.',
      },
    ],
    sources: [
      { name: 'Disrupt Africa — Écosystème startups', url: 'https://disruptafrica.com/' },
      { name: 'Union africaine — Stratégie de transformation numérique', url: 'https://au.int/' },
    ],
    readTimeMinutes: 5,
    status: 'published',
    isFeatured: true,
    isDecisionRelated: false,
    isDemo: true,
    viewsCount: 15290,
    publishedAt: '2026-12-19T07:15:00.000Z',
    updatedAt: '2026-12-19T07:15:00.000Z',
  },
  {
    id: 'demo-reglementation-europeenne-ia-conformite',
    slug: 'reglementation-ia-europe-obligations-conformite',
    title: 'Régulation de l’IA : ce que les nouvelles obligations de transparence changent concrètement pour les éditeurs',
    subtitle:
      'Documentation des jeux de données, traçabilité des modèles à usage général et gouvernance des risques deviennent des prérequis opérationnels pour accéder au marché européen.',
    categoryId: 'decisions-regulations',
    categoryName: 'Décisions & Régulations',
    tags: ['Régulation', 'Europe', 'AI Act', 'Conformité'],
    coverImage: EDITORIAL_IMAGES.euRegulation,
    imageCaption: 'Fig. 3 — Architecture institutionnelle européenne (illustration éditoriale de démonstration).',
    authorId: 'nadia-benali',
    authorName: 'Nadia Benali',
    summary:
      'Synthèse de démonstration expliquant la distinction entre principes réglementaires annoncés, textes adoptés et obligations effectivement applicables aux entreprises technologiques.',
    keyTakeaways: [
      'La classification par niveau de risque impose des obligations proportionnelles selon le secteur d’usage (santé, crédit, recrutement, industrie).',
      'Les fournisseurs de modèles généraux doivent documenter leurs méthodes d’évaluation et résumer les sources de données d’entraînement.',
      'Une gouvernance interne claire devient un levier commercial pour rassurer les grands comptes acheteurs.',
    ],
    impactAnalysis:
      'Les équipes produit et juridiques doivent cartographier l’ensemble des fonctionnalités intégrant de l’IA, vérifier la traçabilité contractuelle avec leurs fournisseurs d’API et préparer des procédures d’audit humain sur les décisions sensibles.',
    bodyParagraphs: [
      {
        heading: 'Passer de la charte éthique à la preuve documentaire',
        body: 'Le temps des déclarations de principes laisse place à une logique d’ingénierie de la conformité. Les autorités de régulation attendent désormais des preuves vérifiables : registres de versions, jeux de tests de robustesse, journaux d’incidents et mécanismes de supervision humaine clairement assignés.',
      },
      {
        heading: 'Une opportunité de différenciation pour les acteurs responsables',
        body: 'Si la mise en conformité représente un coût initial non négligeable pour les jeunes pousses, elle clarifie également les règles du jeu. Les fournisseurs capables de démontrer une maîtrise rigoureuse des données personnelles et des droits d’auteur accélèrent leurs cycles de vente auprès des banques, hôpitaux et administrations.',
      },
    ],
    sources: [
      { name: 'EUR-Lex — Textes législatifs de l’Union européenne', url: 'https://eur-lex.europa.eu/' },
      { name: 'CNIL — Recommandations Intelligence Artificielle', url: 'https://www.cnil.fr/' },
    ],
    readTimeMinutes: 5,
    status: 'published',
    isFeatured: true,
    isDecisionRelated: true,
    isDemo: true,
    viewsCount: 13840,
    publishedAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
  {
    id: 'demo-quantique-correction-erreurs-lab',
    slug: 'informatique-quantique-correction-erreurs',
    title: 'Informatique quantique : la correction d’erreurs franchit un nouveau palier expérimental',
    subtitle:
      'Au lieu de simplement empiler les qubits physiques, les laboratoires concentrent leurs efforts sur la stabilité logique et l’intégration cryogénique à grande échelle.',
    categoryId: 'science-innovation',
    categoryName: 'Science & Innovation',
    tags: ['Quantique', 'Recherche', 'Physique', 'DeepTech'],
    coverImage: EDITORIAL_IMAGES.quantumLab,
    imageCaption: 'Fig. 4 — Cryostat de laboratoire supraconducteur (illustration éditoriale de démonstration).',
    authorId: 'claire-delacroix',
    authorName: 'Claire Delacroix',
    summary:
      'Article de démonstration dédié aux avancées scientifiques en informatique quantique et aux défis d’ingénierie encore à résoudre avant l’usage industriel courant.',
    keyTakeaways: [
      'La qualité des qubits logiques compte désormais davantage que le nombre brut de qubits physiques annoncés.',
      'La co-conception entre matériel supraconducteur et décodeurs classiques temps réel réduit la propagation d’erreurs.',
      'Les applications industrielles matures restent progressives, d’abord centrées sur la chimie des matériaux et l’optimisation.',
    ],
    bodyParagraphs: [
      {
        heading: 'La bataille de la fiabilité logique',
        body: 'Un processeur quantique ne se mesure plus uniquement à son compteur marketing. Tant que le taux d’erreur par porte logique dépasse un seuil critique, les calculs profonds se dégradent en bruit exploitable uniquement par des expériences académiques. Les codes de correction de surface et les architectures modulaires offrent aujourd’hui des pistes crédibles pour franchir ce cap.',
      },
      {
        heading: 'Se préparer dès maintenant à la cryptographie post-quantique',
        body: 'Même si les ordinateurs quantiques tolérants aux fautes à grande échelle demeurent en phase de maturation, les responsables cybersécurité planifient déjà la migration des protocoles de chiffrement afin de protéger les données sensibles à longue durée de vie.',
      },
    ],
    sources: [
      { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/' },
      { name: 'NIST — Post-Quantum Cryptography', url: 'https://csrc.nist.gov/' },
    ],
    readTimeMinutes: 6,
    status: 'published',
    isFeatured: false,
    isDecisionRelated: false,
    isDemo: true,
    viewsCount: 11260,
    publishedAt: '2026-12-18T14:20:00.000Z',
    updatedAt: '2026-12-18T14:20:00.000Z',
  },
  {
    id: 'demo-robotique-industrie-ia-embarquee',
    slug: 'robotique-intelligente-usines-ia-embarquee',
    title: 'Robotique intelligente : l’IA embarquée transforme la flexibilité des lignes de production',
    subtitle:
      'Vision par ordinateur, capteurs haptiques et modèles de planification permettent aux robots collaboratifs d’exécuter des tâches variées sans reprogrammation lourde.',
    categoryId: 'ia',
    categoryName: 'Intelligence artificielle',
    tags: ['Robotique', 'Industrie', 'IA embarquée'],
    coverImage: EDITORIAL_IMAGES.roboticsLab,
    imageCaption: 'Fig. 5 — Bras robotisé articulé en banc d’essai (illustration éditoriale de démonstration).',
    authorId: 'claire-delacroix',
    authorName: 'Claire Delacroix',
    summary:
      'Article de démonstration sur la convergence entre modèles multimodaux et robotique industrielle de précision.',
    keyTakeaways: [
      'La simulation photoréaliste accélère l’apprentissage des gestes complexes avant tout déploiement physique.',
      'La sécurité opérationnelle auprès des opérateurs humains demeure le principal critère d’homologation.',
      'Les PME industrielles s’intéressent à des cellules robotisées modulaires plus rapides à amortir.',
    ],
    bodyParagraphs: [
      {
        heading: 'Des robots capables de s’adapter à l’imprévu',
        body: 'Les automates classiques excellaient dans les gestes parfaitement répétitifs, mais échouaient face à la moindre variation d’éclairage ou de positionnement. L’intégration de la vision multimodale et de l’apprentissage par renforcement change la donne pour l’assemblage de précision, le contrôle qualité et la logistique interne.',
      },
      {
        heading: 'La priorité à la sécurité certifiée',
        body: 'En atelier, l’imprévisibilité d’un modèle statistique ne peut jamais primer sur la sécurité physique. Les constructeurs couplent donc les modules d’IA à des contrôleurs déterministes limitant strictement le couple, la vitesse et l’enveloppe de mouvement.',
      },
    ],
    sources: [
      { name: 'IEEE Spectrum — Robotics', url: 'https://spectrum.ieee.org/' },
    ],
    readTimeMinutes: 4,
    status: 'published',
    isFeatured: false,
    isDecisionRelated: false,
    isDemo: true,
    viewsCount: 9840,
    publishedAt: '2026-12-17T16:40:00.000Z',
    updatedAt: '2026-12-17T16:40:00.000Z',
  },
  {
    id: 'demo-semi-conducteurs-fonderies-geopolitique',
    slug: 'semi-conducteurs-course-gravure-chaines-approvisionnement',
    title: 'Semi-conducteurs : la bataille des procédés de gravure avancés et de l’encapsulation 3D',
    subtitle:
      'Pour contourner les limites physiques de la miniaturisation, les fondeurs et concepteurs de puces misent sur les chiplets et l’interconnexion optique.',
    categoryId: 'entreprises-tech',
    categoryName: 'Entreprises Tech',
    tags: ['Semi-conducteurs', 'NVIDIA', 'Apple', 'Hardware'],
    coverImage: EDITORIAL_IMAGES.siliconWafer,
    imageCaption: 'Fig. 6 — Inspection d’une tranche de silicium en salle propre (illustration éditoriale de démonstration).',
    authorId: 'claire-delacroix',
    authorName: 'Claire Delacroix',
    summary:
      'Analyse de démonstration consacrée aux choix industriels des géants des semi-conducteurs face à la hausse des coûts de lithographie avancée.',
    keyTakeaways: [
      'L’encapsulation avancée (packaging 2.5D/3D) devient aussi stratégique que la finesse de gravure en nanomètres.',
      'La diversification géographique des sites de fabrication vise à sécuriser l’approvisionnement des secteurs automobile, cloud et télécoms.',
      'La bande passante mémoire constitue désormais le principal goulot d’étranglement des accélérateurs d’IA.',
    ],
    bodyParagraphs: [
      {
        heading: 'Au-delà de la loi de Moore, l’ère des chiplets',
        body: 'Produire une puce monolithique toujours plus vaste accroît le coût des défauts sur le silicium. En assemblant des modules spécialisés — calcul, mémoire haute bande passante, entrées-sorties — sur un même substrat, les industriels améliorent les rendements et accélèrent le rythme des générations matérielles.',
      },
      {
        heading: 'Un écosystème interdépendant à l’échelle mondiale',
        body: 'Conception logicielle, optique de précision, chimie ultra-pure et usines de test forment une chaîne de valeur mondialisée difficile à reproduire intégralement dans une seule région. Les alliances stratégiques entre concepteurs et fondeurs dessinent l’équilibre technologique de la décennie.',
      },
    ],
    sources: [
      { name: 'Bloomberg Technology', url: 'https://www.bloomberg.com/technology' },
      { name: 'TechCrunch — Hardware & AI', url: 'https://techcrunch.com/' },
    ],
    readTimeMinutes: 5,
    status: 'published',
    isFeatured: false,
    isDecisionRelated: false,
    isDemo: true,
    viewsCount: 12110,
    publishedAt: '2026-12-17T10:15:00.000Z',
    updatedAt: '2026-12-17T10:15:00.000Z',
  },
  {
    id: 'demo-actualites-smartphones-efficacite-energetique',
    slug: 'smartphones-processeurs-efficacite-energetique-ia-locale',
    title: 'Smartphones et PC : la priorité bascule vers l’efficacité énergétique des NPU intégrés',
    subtitle:
      'Les constructeurs revoient l’équilibre entre fréquence de pointe et autonomie réelle afin d’exécuter des tâches de transcription et de photo directement sur l’appareil.',
    categoryId: 'actualites-tech',
    categoryName: 'Actualités Tech',
    tags: ['Smartphones', 'Processeurs', 'NPU', 'Logiciels'],
    coverImage: EDITORIAL_IMAGES.siliconWafer,
    imageCaption: 'Fig. 7 — Architecture microélectronique (illustration éditoriale de démonstration).',
    authorId: 'redaction-strong',
    authorName: 'Rédaction STRONG MEDIATECH',
    summary:
      'Note éditoriale de démonstration sur l’intégration matérielle des moteurs neuronaux (NPU) dans les terminaux mobiles et ordinateurs portables.',
    keyTakeaways: [
      'L’exécution locale des fonctions de synthèse et de traduction renforce la confidentialité et supprime la latence serveur.',
      'La mémoire vive unifiée devient un critère déterminant pour les futures mises à jour logicielles.',
      'Les utilisateurs jugent la pertinence des assistants sur l’autonomie préservée plutôt que sur la fiche technique brute.',
    ],
    bodyParagraphs: [
      {
        heading: 'Des usages discrets mais quotidiens',
        body: 'Si les démonstrations de scène mettent l’accent sur la génération d’images, les gains les plus appréciés au quotidien restent la réduction du bruit vocal, la recherche sémantique hors ligne dans ses fichiers et le tri intelligent de documents sans transfert vers des serveurs distants.',
      },
    ],
    sources: [{ name: 'The Verge', url: 'https://www.theverge.com/' }],
    readTimeMinutes: 4,
    status: 'published',
    isFeatured: false,
    isDecisionRelated: false,
    isDemo: true,
    viewsCount: 8420,
    publishedAt: '2026-12-16T11:00:00.000Z',
    updatedAt: '2026-12-16T11:00:00.000Z',
  },
];

export const DEMO_DECISIONS: TechnologyDecision[] = [
  {
    id: 'dec-demo-ai-act-calendrier',
    title: 'Mise en application échelonnée des règles de gouvernance des modèles d’IA à usage général',
    organization: 'Union européenne / Bureau de l’IA',
    region: 'Union européenne',
    decisionType: 'Réglementation IA',
    announcedAt: '2024-07-12',
    effectiveDate: '2025–2027 (par paliers)',
    summary:
      'Fiche de démonstration distinguant clairement l’adoption juridique du règlement européen sur l’IA et ses échéances progressives de mise en conformité technique.',
    affectedEntities:
      'Fournisseurs de modèles fondationnels, intégrateurs B2B, établissements financiers, santé et services publics opérant dans l’UE.',
    consequences:
      'Obligation de documentation technique, résumés des données d’entraînement, étiquetage des contenus synthétiques et gestion formelle des risques systémiques.',
    officialSourceName: 'EUR-Lex — Journal officiel de l’UE',
    officialSourceUrl: 'https://eur-lex.europa.eu/',
    status: 'en vigueur',
    isDemo: true,
    updatedAt: '2026-12-19T08:00:00.000Z',
  },
  {
    id: 'dec-demo-ua-strategie-ia',
    title: 'Stratégie continentale de l’intelligence artificielle pour la transformation numérique en Afrique',
    organization: 'Union africaine',
    region: 'Afrique',
    decisionType: 'Politique publique',
    announcedAt: '2024-08-09',
    effectiveDate: 'Déploiement national progressif',
    summary:
      'Cadre stratégique continental (exemple de démonstration) visant à accompagner les États membres dans le développement d’une IA inclusive, souveraine et éthique.',
    affectedEntities:
      'Ministères du numérique, régulateurs télécoms, universités, startups IA et opérateurs de centres de données africains.',
    consequences:
      'Encouragement à la mutualisation d’infrastructures cloud, valorisation des langues locales et harmonisation des règles de protection des données.',
    officialSourceName: 'Union africaine — Portail officiel',
    officialSourceUrl: 'https://au.int/',
    status: 'adoptée',
    isDemo: true,
    updatedAt: '2026-12-18T15:00:00.000Z',
  },
  {
    id: 'dec-demo-interop-messageries',
    title: 'Obligations d’interopérabilité et d’ouverture des boutiques d’applications sur plateformes structurantes',
    organization: 'Autorités de la concurrence',
    region: 'Europe & Royaume-Uni',
    decisionType: 'Concurrence & Antitrust',
    announcedAt: '2024-03-07',
    effectiveDate: 'Contrôles continus en cours',
    summary:
      'Fiche de démonstration illustrant le suivi des injonctions d’ouverture de systèmes d’exploitation mobiles et d’API système vis-à-vis des développeurs tiers.',
    affectedEntities:
      'Grands écosystèmes mobiles, éditeurs d’applications indépendants, fournisseurs de moteurs de paiement et navigateurs alternatifs.',
    consequences:
      'Possibilité de distribution alternative sous garanties de sécurité et révision des conditions tarifaires des plateformes dominantes.',
    officialSourceName: 'Commission européenne — Concurrence',
    officialSourceUrl: 'https://competition-policy.ec.europa.eu/',
    status: 'en vigueur',
    isDemo: true,
    updatedAt: '2026-12-17T09:30:00.000Z',
  },
  {
    id: 'dec-demo-fiscalite-numerique',
    title: 'Projet d’harmonisation de la fiscalité des services numériques et de la cybersécurité cloud',
    organization: 'Comité ministériel du numérique (exemple)',
    region: 'International',
    decisionType: 'Fiscalité & Cybersécurité',
    announcedAt: '2026-11-15',
    effectiveDate: 'À définir (en discussion)',
    summary:
      'Exemple pédagogique illustrant la distinction entre une annonce politique ou proposition en concertation et une loi adoptée ou entrée en vigueur.',
    affectedEntities:
      'Opérateurs cloud internationaux, plateformes publicitaires et éditeurs SaaS.',
    consequences:
      'Pourrait modifier les obligations de déclaration fiscale locale et renforcer les audits de résilience cyber si un accord final est ratifié.',
    officialSourceName: 'OCDE — Fiscalité numérique',
    officialSourceUrl: 'https://www.oecd.org/',
    status: 'annoncée',
    isDemo: true,
    updatedAt: '2026-12-16T10:00:00.000Z',
  },
  {
    id: 'dec-demo-recours-donnees',
    title: 'Contestation judiciaire concernant l’utilisation de corpus éditoriaux publics pour l’entraînement IA',
    organization: 'Juridictions civiles (exemple)',
    region: 'États-Unis & Europe',
    decisionType: 'Décision judiciaire',
    announcedAt: '2026-09-22',
    effectiveDate: 'Procédure d’appel en cours',
    summary:
      'Fiche de démonstration illustrant le suivi des contentieux liés au droit d’auteur et au moissonnage automatisé de contenus de presse.',
    affectedEntities:
      'Éditeurs de presse, créateurs de contenus, laboratoires d’IA générative et agrégateurs.',
    consequences:
      'Orientation vers des accords de licence explicites, mention obligatoire des sources et respect des directives de blocage technique.',
    officialSourceName: 'Portail des décisions de justice (démonstration)',
    officialSourceUrl: 'https://www.courdecassation.fr/',
    status: 'contestée',
    isDemo: true,
    updatedAt: '2026-12-15T12:00:00.000Z',
  },
];

export const INITIAL_SOURCES: Source[] = [
  {
    id: 'src-techcrunch',
    name: 'TechCrunch',
    url: 'https://techcrunch.com/feed/',
    categoryId: 'entreprises-tech',
    sourceType: 'rss',
    active: true,
    fetchIntervalMinutes: 30,
    itemsCollected: 0,
  },
  {
    id: 'src-theverge',
    name: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
    categoryId: 'actualites-tech',
    sourceType: 'rss',
    active: true,
    fetchIntervalMinutes: 30,
    itemsCollected: 0,
  },
  {
    id: 'src-mit-tr',
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    categoryId: 'science-innovation',
    sourceType: 'rss',
    active: true,
    fetchIntervalMinutes: 60,
    itemsCollected: 0,
  },
  {
    id: 'src-arstechnica',
    name: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    categoryId: 'actualites-tech',
    sourceType: 'rss',
    active: true,
    fetchIntervalMinutes: 60,
    itemsCollected: 0,
  },
  {
    id: 'src-disrupt-africa',
    name: 'Disrupt Africa',
    url: 'https://disruptafrica.com/feed/',
    categoryId: 'afrique-tech',
    sourceType: 'rss',
    active: true,
    fetchIntervalMinutes: 60,
    itemsCollected: 0,
  },
];

export const INITIAL_ANALYTICS: AnalyticsSnapshot[] = [
  { id: '2026-12-13', date: '13 déc.', readers: 2420, pageviews: 6840, aiReads: 2150, africaReads: 980 },
  { id: '2026-12-14', date: '14 déc.', readers: 2890, pageviews: 7910, aiReads: 2680, africaReads: 1210 },
  { id: '2026-12-15', date: '15 déc.', readers: 3150, pageviews: 8420, aiReads: 2940, africaReads: 1380 },
  { id: '2026-12-16', date: '16 déc.', readers: 2980, pageviews: 8100, aiReads: 2790, africaReads: 1290 },
  { id: '2026-12-17', date: '17 déc.', readers: 3640, pageviews: 10240, aiReads: 3420, africaReads: 1620 },
  { id: '2026-12-18', date: '18 déc.', readers: 4180, pageviews: 11890, aiReads: 4050, africaReads: 1890 },
  { id: '2026-12-19', date: '19 déc.', readers: 4620, pageviews: 13260, aiReads: 4510, africaReads: 2140 },
];

export function formatFrenchDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatFrenchDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140) || 'article';
}
