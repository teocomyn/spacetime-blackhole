type Localized = { fr: string; en: string };

export type QuizLevel = 1 | 2 | 3;

export type QuizQuestion = {
  id: string;
  level: QuizLevel;
  question: Localized;
  choices: Localized[];
  answer: number;
  explanation: Localized;
};

export const QUIZ: QuizQuestion[] = [
  {
    id: "horizon",
    level: 1,
    question: {
      fr: "Qu'est-ce qui définit l'horizon des événements d'un trou noir ?",
      en: "What defines a black hole's event horizon?",
    },
    choices: [
      { fr: "Une surface solide très dense", en: "A very dense solid surface" },
      { fr: "La frontière au-delà de laquelle même la lumière ne peut plus ressortir", en: "The boundary beyond which not even light can escape" },
      { fr: "Le bord du disque de gaz lumineux", en: "The edge of the glowing gas disk" },
    ],
    answer: 1,
    explanation: {
      fr: "L'horizon n'est pas une surface matérielle : c'est une frontière dans l'espace-temps. Une fois franchie, toutes les trajectoires mènent vers l'intérieur, lumière comprise.",
      en: "The horizon is not a material surface: it is a boundary in spacetime. Once crossed, every path leads inward, light included.",
    },
  },
  {
    id: "sun-orbit",
    level: 1,
    question: {
      fr: "Si le Soleil était remplacé par un trou noir de même masse, que deviendrait l'orbite de la Terre ?",
      en: "If the Sun were replaced by a black hole of the same mass, what would happen to Earth's orbit?",
    },
    choices: [
      { fr: "La Terre serait aspirée", en: "Earth would be sucked in" },
      { fr: "La Terre serait éjectée", en: "Earth would be flung away" },
      { fr: "Elle resterait identique", en: "It would stay the same" },
    ],
    answer: 2,
    explanation: {
      fr: "À distance, la gravité ne dépend que de la masse. Un trou noir n'« aspire » pas plus qu'une étoile de même masse : la Terre continuerait de tourner, mais dans le froid et le noir.",
      en: "From a distance, gravity depends only on mass. A black hole does not \"suck\" more than a star of the same mass: Earth would keep orbiting, in cold and darkness.",
    },
  },
  {
    id: "earth-size",
    level: 1,
    question: {
      fr: "Quelle taille ferait la Terre si on la comprimait en trou noir ?",
      en: "How big would Earth be if it were squeezed into a black hole?",
    },
    choices: [
      { fr: "Celle d'une bille (environ 1,8 cm de diamètre)", en: "A marble (about 1.8 cm across)" },
      { fr: "Celle d'un ballon de football", en: "A football" },
      { fr: "Celle d'une ville", en: "A city" },
    ],
    answer: 0,
    explanation: {
      fr: "Le rayon de Schwarzschild vaut 2GM/c². Pour la masse de la Terre, il est d'environ 8,9 mm, soit un diamètre de 1,8 cm.",
      en: "The Schwarzschild radius is 2GM/c². For Earth's mass it is about 8.9 mm, so a diameter of 1.8 cm.",
    },
  },
  {
    id: "hawking-who",
    level: 1,
    question: {
      fr: "Qui a montré, en 1974, que les trous noirs émettent un rayonnement ?",
      en: "Who showed, in 1974, that black holes emit radiation?",
    },
    choices: [
      { fr: "Stephen Hawking", en: "Stephen Hawking" },
      { fr: "Albert Einstein", en: "Albert Einstein" },
      { fr: "Karl Schwarzschild", en: "Karl Schwarzschild" },
    ],
    answer: 0,
    explanation: {
      fr: "En appliquant la mécanique quantique près de l'horizon, Hawking a montré qu'un trou noir rayonne comme un corps chaud. Einstein est mort en 1955 et Schwarzschild en 1916.",
      en: "By applying quantum mechanics near the horizon, Hawking showed that a black hole radiates like a hot body. Einstein died in 1955 and Schwarzschild in 1916.",
    },
  },
  {
    id: "temperature",
    level: 2,
    question: {
      fr: "Plus un trou noir est massif, plus sa température de Hawking est…",
      en: "The more massive a black hole, the more its Hawking temperature is…",
    },
    choices: [
      { fr: "élevée", en: "high" },
      { fr: "la même, quelle que soit la masse", en: "the same whatever the mass" },
      { fr: "basse", en: "low" },
    ],
    answer: 2,
    explanation: {
      fr: "La température est inversement proportionnelle à la masse. Un trou noir de la masse du Soleil est à environ 60 milliardièmes de kelvin ; seuls de minuscules trous noirs seraient chauds.",
      en: "Temperature is inversely proportional to mass. A Sun-mass black hole sits at about 60 billionths of a kelvin; only tiny black holes would be hot.",
    },
  },
  {
    id: "first-image",
    level: 1,
    question: {
      fr: "Quel est le premier trou noir dont on a obtenu une image ?",
      en: "Which black hole was the first ever imaged?",
    },
    choices: [
      { fr: "Sgr A*, au centre de notre galaxie", en: "Sgr A*, at the centre of our galaxy" },
      { fr: "M87*, au cœur de la galaxie M87", en: "M87*, at the heart of the galaxy M87" },
      { fr: "Cygnus X-1", en: "Cygnus X-1" },
    ],
    answer: 1,
    explanation: {
      fr: "L'Event Horizon Telescope a publié l'image de M87* en avril 2019, puis celle de Sgr A* en mai 2022.",
      en: "The Event Horizon Telescope released the image of M87* in April 2019, then Sgr A* in May 2022.",
    },
  },
  {
    id: "first-gw",
    level: 1,
    question: {
      fr: "Qu'a détecté LIGO le 14 septembre 2015 ?",
      en: "What did LIGO detect on 14 September 2015?",
    },
    choices: [
      { fr: "L'explosion d'une supernova", en: "A supernova explosion" },
      { fr: "Le rayonnement de Hawking d'un trou noir", en: "Hawking radiation from a black hole" },
      { fr: "Les ondes gravitationnelles de deux trous noirs qui fusionnent", en: "Gravitational waves from two merging black holes" },
    ],
    answer: 2,
    explanation: {
      fr: "Le signal GW150914 venait de deux trous noirs d'environ 36 et 29 masses solaires. C'était la première détection directe d'ondes gravitationnelles, récompensée par le prix Nobel 2017.",
      en: "The GW150914 signal came from two black holes of about 36 and 29 solar masses. It was the first direct detection of gravitational waves, recognised by the 2017 Nobel Prize.",
    },
  },
  {
    id: "fall-supermassive",
    level: 2,
    question: {
      fr: "En tombant dans un trou noir supermassif, que ressentez-vous au moment de franchir l'horizon ?",
      en: "Falling into a supermassive black hole, what do you feel as you cross the horizon?",
    },
    choices: [
      { fr: "Rien de particulier", en: "Nothing special" },
      { fr: "Un mur de feu", en: "A wall of fire" },
      { fr: "Vous êtes étiré en spaghetti", en: "You are stretched like spaghetti" },
    ],
    answer: 0,
    explanation: {
      fr: "Pour un trou noir de plusieurs millions de masses solaires, les forces de marée à l'horizon sont faibles. Vous le traversez sans rien remarquer localement ; la spaghettification vient plus tard, près du centre.",
      en: "For a black hole of millions of solar masses, tidal forces at the horizon are weak. You cross it without noticing anything locally; spaghettification comes later, near the centre.",
    },
  },
  {
    id: "entropy",
    level: 2,
    question: {
      fr: "L'entropie d'un trou noir (l'information qu'il peut contenir) est proportionnelle à…",
      en: "A black hole's entropy (the information it can hold) is proportional to…",
    },
    choices: [
      { fr: "son volume", en: "its volume" },
      { fr: "sa température", en: "its temperature" },
      { fr: "l'aire de son horizon", en: "the area of its horizon" },
    ],
    answer: 2,
    explanation: {
      fr: "C'est la formule S = A/4 de Bekenstein et Hawking. Que l'information se mesure à la surface et non au volume a inspiré le principe holographique.",
      en: "This is the Bekenstein-Hawking formula S = A/4. The fact that information scales with surface rather than volume inspired the holographic principle.",
    },
  },
  {
    id: "nearest",
    level: 1,
    question: {
      fr: "À quelle distance se trouve le trou noir connu le plus proche de la Terre ?",
      en: "How far away is the nearest known black hole?",
    },
    choices: [
      { fr: "Environ 4 années-lumière", en: "About 4 light-years" },
      { fr: "Environ 1 560 années-lumière", en: "About 1,560 light-years" },
      { fr: "Environ 27 000 années-lumière", en: "About 27,000 light-years" },
    ],
    answer: 1,
    explanation: {
      fr: "Gaia BH1, découvert en 2022 grâce au satellite Gaia, tourne autour d'une étoile semblable au Soleil dans la constellation d'Ophiuchus. Sgr A*, au centre de la Galaxie, est bien plus loin.",
      en: "Gaia BH1, found in 2022 with the Gaia satellite, orbits a Sun-like star in the constellation Ophiuchus. Sgr A*, at the centre of the Galaxy, is much farther away.",
    },
  },
  {
    id: "sgr-a",
    level: 1,
    question: {
      fr: "Qu'y a-t-il au centre de notre galaxie, la Voie lactée ?",
      en: "What lies at the centre of our galaxy, the Milky Way?",
    },
    choices: [
      { fr: "Une étoile géante", en: "A giant star" },
      { fr: "Un trou noir de 4,3 millions de masses solaires", en: "A black hole of 4.3 million solar masses" },
      { fr: "Rien de particulier", en: "Nothing special" },
    ],
    answer: 1,
    explanation: {
      fr: "Il s'appelle Sgr A*. On connaît sa masse grâce aux étoiles qui tournent autour de lui, une découverte récompensée par le prix Nobel 2020.",
      en: "It is called Sgr A*. We know its mass from the stars that orbit it, a discovery recognised by the 2020 Nobel Prize.",
    },
  },
  {
    id: "doppler",
    level: 2,
    question: {
      fr: "Pourquoi un côté du disque de gaz paraît-il plus brillant que l'autre ?",
      en: "Why does one side of the gas disk look brighter than the other?",
    },
    choices: [
      { fr: "Le gaz y tourne vers nous, et sa lumière est renforcée", en: "The gas there moves towards us, and its light is boosted" },
      { fr: "Il y a plus de gaz de ce côté", en: "There is more gas on that side" },
      { fr: "L'autre côté est caché par le trou noir", en: "The other side is hidden by the black hole" },
    ],
    answer: 0,
    explanation: {
      fr: "C'est l'effet Doppler relativiste. Le gaz tourne à une fraction importante de la vitesse de la lumière : le côté qui approche brille plus et tire vers le bleu.",
      en: "This is the relativistic Doppler effect. The gas orbits at a large fraction of the speed of light: the approaching side shines brighter and shifts towards blue.",
    },
  },
  {
    id: "film",
    level: 2,
    question: {
      fr: "Qu'ont retiré les auteurs d'Interstellar de leur image de trou noir ?",
      en: "What did the makers of Interstellar remove from their black hole image?",
    },
    choices: [
      { fr: "L'arche de lumière au-dessus du disque", en: "The arch of light above the disk" },
      { fr: "L'ombre centrale", en: "The central shadow" },
      { fr: "La différence de couleur et d'éclat entre les deux côtés du disque", en: "The difference in colour and brightness between the two sides of the disk" },
    ],
    answer: 2,
    explanation: {
      fr: "Ils l'avaient calculée, puis l'ont retirée pour garder une image lisible. L'arche, elle, est bien réelle : c'est l'arrière du disque, vu par-dessus le trou noir.",
      en: "They had computed it, then removed it to keep the image readable. The arch is real: it is the back of the disk, seen over the top of the black hole.",
    },
  },
  {
    id: "shadow",
    level: 2,
    question: {
      fr: "Vue de loin, l'ombre d'un trou noir est…",
      en: "Seen from afar, a black hole's shadow is…",
    },
    choices: [
      { fr: "exactement de la taille de l'horizon", en: "exactly the size of the horizon" },
      { fr: "environ 2,6 fois plus large que l'horizon", en: "about 2.6 times wider than the horizon" },
      { fr: "plus petite que l'horizon", en: "smaller than the horizon" },
    ],
    answer: 1,
    explanation: {
      fr: "La lumière qui passe trop près est capturée ou déviée. Sans rotation, le bord de l'ombre se trouve à 2,6 rayons de l'horizon : c'est ce qui a rendu possible l'image de M87*.",
      en: "Light passing too close is captured or bent. With no spin, the shadow's edge sits at 2.6 horizon radii: that is what made the M87* image possible.",
    },
  },
  {
    id: "gw-count",
    level: 2,
    question: {
      fr: "Combien de signaux d'ondes gravitationnelles compte le catalogue de décembre 2026 ?",
      en: "How many gravitational wave signals does the December 2026 catalogue contain?",
    },
    choices: [
      { fr: "Environ une dizaine", en: "About ten" },
      { fr: "Environ une centaine", en: "About one hundred" },
      { fr: "490", en: "490" },
    ],
    answer: 2,
    explanation: {
      fr: "Presque tous viennent de fusions de trous noirs, captées par LIGO, Virgo et KAGRA depuis 2015.",
      en: "Almost all come from black hole mergers, caught by LIGO, Virgo and KAGRA since 2015.",
    },
  },
  {
    id: "red-dots",
    level: 2,
    question: {
      fr: "Quel télescope a révélé les « petits points rouges » de l'Univers jeune ?",
      en: "Which telescope revealed the \"little red dots\" of the young Universe?",
    },
    choices: [
      { fr: "James Webb", en: "James Webb" },
      { fr: "Hubble", en: "Hubble" },
      { fr: "L'Event Horizon Telescope", en: "The Event Horizon Telescope" },
    ],
    answer: 0,
    explanation: {
      fr: "Sa vision infrarouge capte la lumière étirée des premières galaxies. Beaucoup de ces points pourraient abriter des trous noirs en pleine croissance ; leur nature exacte reste débattue.",
      en: "Its infrared vision catches the stretched light of the first galaxies. Many of these dots may host growing black holes; their exact nature is still debated.",
    },
  },
  {
    id: "isco",
    level: 3,
    question: {
      fr: "Quand un trou noir tourne très vite, la dernière orbite stable de la matière…",
      en: "When a black hole spins very fast, the last stable orbit of matter…",
    },
    choices: [
      { fr: "s'éloigne de l'horizon", en: "moves away from the horizon" },
      { fr: "ne change pas", en: "does not change" },
      { fr: "se rapproche de l'horizon", en: "moves closer to the horizon" },
    ],
    answer: 2,
    explanation: {
      fr: "Pour une orbite dans le sens de la rotation, elle passe de 6 GM/c² sans rotation à 1,24 GM/c² pour une rotation de 99,8 %. Le disque y devient plus chaud et plus lumineux.",
      en: "For an orbit in the direction of the spin, it goes from 6 GM/c² with no spin to 1.24 GM/c² at 99.8% spin. The disk gets hotter and brighter there.",
    },
  },
  {
    id: "area",
    level: 3,
    question: {
      fr: "Quelle loi de Stephen Hawking le signal GW250114 a-t-il permis de tester ?",
      en: "Which of Stephen Hawking's laws did the GW250114 signal test?",
    },
    choices: [
      { fr: "L'aire totale des horizons ne peut pas diminuer", en: "The total area of horizons cannot decrease" },
      { fr: "Les trous noirs s'évaporent", en: "Black holes evaporate" },
      { fr: "L'information est détruite", en: "Information is destroyed" },
    ],
    answer: 0,
    explanation: {
      fr: "Avant la fusion, les deux horizons totalisaient environ 240 000 km² ; le trou noir final en mesure environ 400 000. Le rayonnement de Hawking, lui, reste bien trop faible pour être mesuré.",
      en: "Before the merger the two horizons added up to about 240,000 km²; the final black hole has about 400,000. Hawking radiation itself remains far too faint to measure.",
    },
  },
  {
    id: "page",
    level: 3,
    question: {
      fr: "Que montre la courbe de Page si l'information est préservée ?",
      en: "What does the Page curve show if information is preserved?",
    },
    choices: [
      { fr: "L'entropie du rayonnement augmente sans fin", en: "The entropy of the radiation grows forever" },
      { fr: "L'entropie du rayonnement monte, puis redescend jusqu'à zéro", en: "The entropy of the radiation rises, then falls back to zero" },
      { fr: "L'entropie du rayonnement est toujours nulle", en: "The entropy of the radiation is always zero" },
    ],
    answer: 1,
    explanation: {
      fr: "Don Page l'a montré en 1993. En 2019, des calculs utilisant des « îlots » cachés derrière l'horizon ont retrouvé cette redescente dans des modèles simplifiés.",
      en: "Don Page showed it in 1993. In 2019, calculations using \"islands\" hidden behind the horizon recovered this fall in simplified models.",
    },
  },
  {
    id: "bridge",
    level: 3,
    question: {
      fr: "Pourquoi ne peut-on pas traverser le pont d'Einstein-Rosen d'un trou noir éternel ?",
      en: "Why can't you cross the Einstein-Rosen bridge of an eternal black hole?",
    },
    choices: [
      { fr: "Il est trop étroit pour un être humain", en: "It is too narrow for a human" },
      { fr: "Il se referme avant que même la lumière puisse le parcourir", en: "It closes before even light can travel through it" },
      { fr: "Il est rempli de matière brûlante", en: "It is filled with burning matter" },
    ],
    answer: 1,
    explanation: {
      fr: "Robert Fuller et John Wheeler l'ont montré en 1962. Un trou de ver traversable demanderait une matière à énergie négative pour rester ouvert.",
      en: "Robert Fuller and John Wheeler showed it in 1962. A traversable wormhole would need matter with negative energy to stay open.",
    },
  },
  {
    id: "evaporation",
    level: 3,
    question: {
      fr: "Si la masse d'un trou noir est multipliée par 10, sa durée d'évaporation est multipliée par…",
      en: "If a black hole's mass is multiplied by 10, its evaporation time is multiplied by…",
    },
    choices: [
      { fr: "10", en: "10" },
      { fr: "100", en: "100" },
      { fr: "1 000", en: "1,000" },
    ],
    answer: 2,
    explanation: {
      fr: "La durée varie comme le cube de la masse. Pour une masse solaire, elle dépasse déjà 10⁶⁷ ans, bien plus que l'âge de l'Univers.",
      en: "The time scales as the cube of the mass. For one solar mass it already exceeds 10⁶⁷ years, far more than the age of the Universe.",
    },
  },
  {
    id: "density",
    level: 3,
    question: {
      fr: "La densité moyenne de M87* (masse divisée par le volume de l'horizon) est…",
      en: "The mean density of M87* (mass divided by the volume of the horizon) is…",
    },
    choices: [
      { fr: "inférieure à celle de l'air", en: "lower than that of air" },
      { fr: "comparable à celle du plomb", en: "similar to that of lead" },
      { fr: "celle d'un noyau atomique", en: "that of an atomic nucleus" },
    ],
    answer: 0,
    explanation: {
      fr: "Le rayon croît comme la masse, donc la densité moyenne chute comme l'inverse de son carré : environ 0,4 kg/m³ pour 6,5 milliards de masses solaires, contre 1,2 pour l'air.",
      en: "The radius grows with the mass, so the mean density falls as the inverse of its square: about 0.4 kg/m³ for 6.5 billion solar masses, against 1.2 for air.",
    },
  },
  {
    id: "seeds",
    level: 3,
    question: {
      fr: "Pourquoi certains trous noirs vus par James Webb posent-ils problème ?",
      en: "Why are some black holes seen by James Webb a problem?",
    },
    choices: [
      { fr: "Ils sont trop proches de nous", en: "They are too close to us" },
      { fr: "Ils n'ont pas eu le temps d'atteindre une telle masse à partir d'une étoile", en: "They have not had time to reach such a mass starting from a star" },
      { fr: "Ils ne déforment pas la lumière", en: "They do not bend light" },
    ],
    answer: 1,
    explanation: {
      fr: "La lumière du gaz qui tombe freine la croissance. Il faut donc des germes plus lourds, des épisodes de croissance plus rapides, ou des masses surestimées.",
      en: "The light of infalling gas slows growth. So you need heavier seeds, bursts of faster growth, or masses that were overestimated.",
    },
  },
  {
    id: "exotic",
    level: 3,
    question: {
      fr: "Que faut-il pour garder ouvert un trou de ver traversable ?",
      en: "What does it take to keep a traversable wormhole open?",
    },
    choices: [
      { fr: "Une très grande vitesse", en: "A very high speed" },
      { fr: "Une matière à énergie négative", en: "Matter with negative energy" },
      { fr: "Un champ magnétique", en: "A magnetic field" },
    ],
    answer: 1,
    explanation: {
      fr: "Michael Morris et Kip Thorne l'ont établi en 1988. La physique quantique en autorise d'infimes quantités, très loin de ce qu'il faudrait pour un passage.",
      en: "Michael Morris and Kip Thorne established it in 1988. Quantum physics allows minute amounts of it, very far from what a passage would take.",
    },
  },
];
