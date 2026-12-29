import type { Locale } from "@/context/AppContext";
import type { SimMode } from "@/lib/types";

type Dictionary = {
  skipLink: string;
  navAria: string;
  reduceEffects: string;
  effectsFull: string;
  effectsReduced: string;
  langToggle: string;
  hero: {
    credit: string;
    title: string;
    subtitle1: string;
    subtitle2: string;
    scroll: string;
    videoLabel: string;
  };
  problem: {
    staticTitle: string;
    staticSummary: string;
    text1: string;
    sceneTitle: string;
    sceneDesc: string;
    actorTitle: string;
    actorDesc: string;
    text3Title: string;
    text3Desc: string;
    explosion: string;
    text4: string;
    grLabel: string;
    grYear: string;
    grSub: string;
    grHint: string;
    grHintTouch: string;
    grNote: string;
    qmLabel: string;
    qmYear: string;
    qmSub: string;
    qmNote: string;
    measure: string;
    measureHint: string;
    measureOne: string;
    measureMany: string;
    /** Repères d'échelle, du plus grand au plus petit. */
    scales: { atom: string; proton: string; limit: string; unknown: string; planck: string };
  };
  intuition: {
    staticTitle: string;
    intro: string;
    heatLabel: string;
    heatTitle: string;
    heatDesc: string;
    heatHint: string;
    heatHintTouch: string;
    cold: string;
    hot: string;
    moleculeLabel: string;
    moleculeTitle: string;
    moleculeDesc: string;
    moleculeNote: string;
    airTemperature: string;
    speed: string;
    question: string;
    linkLabel: string;
    linkTitle: string;
    linkDesc: string;
    linkNote: string;
    fabricLabel: string;
    fabricTitle: string;
    fabricDesc: string;
    fabricHint: string;
    fabricHintTouch: string;
    weavers: string;
    weaversSub: string;
  };
  simulation: {
    kicker: string;
    title: string;
    modes: Record<SimMode, { label: string; aria: string; question: string; desc: string; note: string }>;
    entanglement: string;
    mass: string;
    suns: string;
    epr: string;
    cut: string;
    rebuild: string;
    whole: string;
    torn: string;
    dust: string;
    horizon: string;
    bridgeOpen: string;
    bridgeThin: string;
    bridgeBroken: string;
  };
  timeline: {
    clear: string;
    title: string;
    subtitle: string;
  };
  unknowns: {
    known: string;
    missing: string;
    title: string;
    subtitle: string;
  };
  finale: {
    opening: string;
    openingSub: string;
    surfaceLabel: string;
    surfaceTitle: string;
    surfaceDesc: string;
    surfaceNote: string;
    throwLabel: string;
    throwTitle: string;
    throwDesc: string;
    throwInput: string;
    throwGo: string;
    throwAgain: string;
    throwRead: string;
    throwNote: string;
    you: string;
    leak: string;
    leakSub: string;
    closing: string;
    closingSub: string;
    cta: string;
    ambientOn: string;
    ambientOff: string;
  };
  footer: {
    line1: string;
    line1b: string;
    line2: string;
    quote: string;
    replaySim: string;
    backTop: string;
    credits: string;
    madeByPrefix: string;
    source: string;
  };
  error: {
    title: string;
    desc: string;
    retry: string;
  };
};

export const translations: Record<Locale, Dictionary> = {
  fr: {
    skipLink: "Aller au contenu principal",
    navAria: "Navigation des sections",
    reduceEffects: "Réduire les effets",
    effectsFull: "Effets complets",
    effectsReduced: "Effets réduits",
    langToggle: "English",
    hero: {
      credit: "Développé par Teo Comyn",
      title: "L'ESPACE N'EXISTE PAS",
      subtitle1: "L'univers n'est pas fait de matière dans l'espace-temps.",
      subtitle2: "L'espace-temps est la façon dont l'information s'organise.",
      scroll: "Descendre pour comprendre",
      videoLabel: "Vidéo d'ambiance cosmologique en arrière-plan",
    },
    problem: {
      staticTitle: "Le conflit entre relativité générale et mécanique quantique",
      staticSummary:
        "La relativité générale décrit un espace-temps lisse et continu. La mécanique quantique décrit un monde discret et probabiliste. Les combiner au cœur d'un trou noir ou du Big Bang produit des infinis incontrôlables.",
      text1: "Depuis un siècle, la physique possède deux théories extraordinairement précises.",
      sceneTitle: "La scène",
      sceneDesc:
        "Pour la relativité générale, l'espace-temps est un tissu lisse et continu. La masse le courbe, et cette courbure guide tout ce qui bouge.",
      actorTitle: "L'acteur",
      actorDesc:
        "Pour la mécanique quantique, tout est grain et hasard. Avant la mesure, une particule n'a pas de position précise, seulement des probabilités.",
      text3Title: "Mais quand on essaie de les combiner…",
      text3Desc:
        "C'est pourtant indispensable pour décrire le cœur d'un trou noir ou le Big Bang. Comment quantifier l'acteur qui est aussi la scène ?",
      explosion: "Les équations explosent.",
      text4: "On obtient des infinis. Incontrôlables.",
      grLabel: "Relativité générale",
      grYear: "1915",
      grSub: "Continu, lisse, déformable",
      grHint: "Votre curseur a une masse : promenez-la sur le tissu.",
      grHintTouch: "Glissez le doigt : il a une masse et creuse le tissu.",
      grNote: "Analogie : la vraie courbure touche l'espace et le temps, pas une nappe.",
      qmLabel: "Mécanique quantique",
      qmYear: "1926",
      qmSub: "Discret, probabiliste, granulaire",
      qmNote: "Nuage calculé : où trouver l'électron d'un atome d'hydrogène (état 4f).",
      measure: "Mesurer la particule",
      measureHint: "L'onde se réduira à un seul point, tiré au sort.",
      measureOne: "1 mesure. Recommencez : le point tombera ailleurs.",
      measureMany: "{n} mesures. Chaque point est dû au hasard ; ensemble, ils redessinent le nuage.",
      scales: {
        atom: "un atome",
        proton: "un proton",
        limit: "la limite de nos accélérateurs",
        unknown: "personne n'a jamais vu si petit",
        planck: "la longueur de Planck",
      },
    },
    intuition: {
      staticTitle: "L'émergence de l'espace-temps",
      intro: "Et si on posait la mauvaise question ?",
      heatLabel: "L'air, vu par une caméra thermique",
      heatTitle: "La chaleur",
      heatDesc: "La température semble lisse, continue, présente partout. On la mesure, on la sent sur la peau. Difficile d'imaginer plus réel. Approchons-nous.",
      heatHint: "Passez la souris : votre main réchauffe l'air.",
      heatHintTouch: "Glissez le doigt : votre main réchauffe l'air.",
      cold: "Froid",
      hot: "Chaud",
      moleculeLabel: "Un milliard de fois plus près",
      moleculeTitle: "L'agitation",
      moleculeDesc: "La température a disparu. Il ne reste que des molécules qui filent et se croisent. Une molécule seule n'est ni chaude ni froide : elle a une vitesse, c'est tout. La température, c'est l'agitation moyenne de la foule.",
      moleculeNote: "Tailles et vitesses ne sont pas à l'échelle. Un centimètre cube d'air contient environ 25 milliards de milliards de molécules.",
      airTemperature: "Température de l'air",
      speed: "Vitesse moyenne d'une molécule : {ms} m/s, soit {kmh} km/h.",
      question: "Et si l'espace fonctionnait de la même façon ?",
      linkLabel: "Intrication quantique",
      linkTitle: "Les liens",
      linkDesc: "Remplacez les molécules par des particules quantiques. Certaines sont intriquées : elles partagent un seul et même état, même très loin l'une de l'autre. Ici, il n'y a encore ni haut, ni bas, ni distance. Seulement qui est relié à qui.",
      linkNote: "L'idée vient de calculs faits dans des univers modèles (Ryu et Takayanagi 2006, Van Raamsdonk 2010). Pour le nôtre, c'est une piste, pas une certitude.",
      fabricLabel: "Vu de loin",
      fabricTitle: "L'espace",
      fabricDesc: "Dépliez ce réseau et un tissu apparaît. Très intriqué voudrait dire proche. Peu intriqué, lointain. La distance ne serait qu'une façon de compter les liens.",
      fabricHint: "Passez la souris : le tissu plie, comme dans la scène d'Einstein.",
      fabricHintTouch: "Glissez le doigt : le tissu plie, comme dans la scène d'Einstein.",
      weavers: "L'espace ne serait pas le décor. Il serait tissé par les acteurs.",
      weaversSub: "Comme la température : bien réel, mesurable, mais pas fondamental.",
    },
    simulation: {
      kicker: "Laboratoire",
      title: "À vous de déchirer l'espace.",
      modes: {
        entanglement: {
          label: "Couper les liens",
          aria: "Tissu de l'espace tenu par des liens d'intrication",
          question: "Que reste-t-il de l'espace sans intrication ?",
          desc: "Chaque fil est un lien d'intrication. Retirez-en quelques-uns : le tissu tient bon. Continuez : il se morcelle, et chaque morceau part à la dérive. Entre eux, le mot « distance » n'aurait plus de sens.",
          note: "Modèle simplifié : un réseau dont on retire des liens au hasard. En 2010, Mark Van Raamsdonk a montré, dans un univers modèle, que retirer l'intrication coupe l'espace en deux.",
        },
        blackhole: {
          label: "Ajouter de la masse",
          aria: "Trou noir. Faites glisser pour tourner autour, ou utilisez les flèches du clavier.",
          question: "Et si on serre trop de matière au même endroit ?",
          desc: "Tassez assez de matière dans assez peu de place et l'espace se referme sur elle. La frontière s'appelle l'horizon : passé cette limite, même la lumière ne ressort plus. Deux fois plus de masse, horizon deux fois plus grand.",
          note: "Image calculée : chaque pixel suit un rayon de lumière dévié, pour un trou noir sans rotation vu depuis 1 000 km. Faites glisser pour tourner autour.",
        },
        wormhole: {
          label: "Relier deux régions",
          aria: "Pont entre deux régions de l'espace. Faites glisser pour tourner autour, ou utilisez les flèches du clavier.",
          question: "Et si l'intrication creusait un passage ?",
          desc: "Voici deux régions de l'espace, très intriquées entre elles. En 2013, Juan Maldacena et Leonard Susskind ont proposé que ce lien soit un trou de ver. Baissez l'intrication : le pont s'allonge, s'amincit, puis cède.",
          note: "ER = EPR est une conjecture, pas un résultat établi. Et ce pont-là ne se traverse pas : il se pince avant que la lumière ait fini de passer.",
        },
      },
      entanglement: "Liens encore en place",
      mass: "Masse du trou noir",
      suns: "{n} soleils",
      epr: "Intrication entre les deux régions",
      cut: "Tout couper",
      rebuild: "Retisser l'espace",
      whole: "{n} du réseau tient d'un seul bloc : c'est encore un espace.",
      torn: "Le plus gros morceau ne contient plus que {n} du réseau.",
      dust: "Il n'y a plus d'espace. Seulement des points sans voisins.",
      horizon: "Son horizon mesure {km} km de rayon.",
      bridgeOpen: "Le pont est ouvert.",
      bridgeThin: "Le pont s'étire et s'amincit.",
      bridgeBroken: "Le pont a cédé : deux espaces séparés.",
    },
    timeline: {
      clear: "En clair",
      title: "Un changement de paradigme",
      subtitle: "Cinquante ans d'indices convergents",
    },
    unknowns: {
      known: "Ce qu'on sait",
      missing: "Ce qui manque",
      title: "Ce que l'on ne sait pas",
      subtitle:
        "Beaucoup de physiciens pensent que la direction est la bonne. Mais connaître la direction n'est pas la même chose que trouver le chemin.",
    },
    finale: {
      opening: "Que devient ce qui tombe dans un trou noir ?",
      openingSub: "Suivez la chute jusqu'à l'horizon, la limite sans retour.",
      surfaceLabel: "La surface",
      surfaceTitle: "Une peau de bits.",
      surfaceDesc: "Un carton deux fois plus grand dans chaque sens contient huit fois plus de livres : tout dépend du volume. Pas pour un trou noir. D'après les calculs, ce qu'il peut retenir dépend de sa surface, comme si tout ce qui tombe dedans s'écrivait sur la peau.",
      surfaceNote: "Pour une masse solaire : environ 1,5 × 10⁷⁷ bits. Vue d'artiste : en vrai, on ne verrait qu'une ombre.",
      throwLabel: "À vous",
      throwTitle: "Jetez-y votre nom.",
      throwDesc: "Écrivez un mot, puis lâchez-le. Ses lettres tombent, se mélangent et se répandent sur tout l'horizon, qui grandit pour leur faire de la place.",
      throwInput: "Votre prénom, ou un autre mot",
      throwGo: "Lâcher",
      throwAgain: "Recommencer",
      throwRead: "« {word} » pèse {bits} bits. L'horizon devrait gagner au moins {area} m².",
      throwNote: "À l'écran, la croissance est énormément exagérée. Votre mot ne quitte pas votre navigateur.",
      you: "Vous",
      leak: "Puis le trou noir s'évapore.",
      leakSub: "En 1974, Stephen Hawking montre qu'un trou noir perd peu à peu sa masse en rayonnant. D'après ses calculs, ce rayonnement ne dirait rien de ce qui est tombé. Votre nom serait effacé pour toujours, ce que la physique quantique interdit.",
      closing: "Rien ne serait perdu. Seulement brouillé.",
      closingSub: "Depuis 2019, de nouveaux calculs indiquent que l'information ressortirait, dispersée dans le rayonnement. Comme un livre brûlé : en théorie, la fumée et les cendres contiennent encore tout le texte. Comment elle sort, personne ne le sait.",
      cta: "Le paradoxe, pas à pas",
      ambientOn: "Activer le son",
      ambientOff: "Couper le son",
    },
    footer: {
      line1: "L'espace-temps n'est pas",
      line1b: "le contenant.",
      line2: "C'est le contenu.",
      quote: "Et peut-être qu'un jour, les trous noirs éclaireront nos chemins.",
      replaySim: "Revenir au laboratoire",
      backTop: "Remonter au début",
      credits: "D'après les travaux de Maldacena, Penrose, Hawking, Ryu, Takayanagi, Verlinde, Susskind et bien d'autres.",
      madeByPrefix: "Réalisé par",
      source: "Code source",
    },
    error: {
      title: "Une erreur est survenue",
      desc: "Cette partie de l'expérience n'a pas pu se charger. Réessayez, ou rechargez la page.",
      retry: "Réessayer",
    },
  },
  en: {
    skipLink: "Skip to main content",
    navAria: "Section navigation",
    reduceEffects: "Reduce effects",
    effectsFull: "Full effects",
    effectsReduced: "Reduced effects",
    langToggle: "Français",
    hero: {
      credit: "Built by Teo Comyn",
      title: "SPACE DOES NOT EXIST",
      subtitle1: "The universe is not matter inside spacetime.",
      subtitle2: "Spacetime is how quantum information organizes itself.",
      scroll: "Scroll to understand",
      videoLabel: "Cosmological ambient background video",
    },
    problem: {
      staticTitle: "The conflict between general relativity and quantum mechanics",
      staticSummary:
        "General relativity describes smooth, continuous spacetime. Quantum mechanics describes a discrete, probabilistic world. Combining them at a black hole core or the Big Bang yields uncontrollable infinities.",
      text1: "For a century, physics has possessed two extraordinarily precise theories.",
      sceneTitle: "The stage",
      sceneDesc:
        "For general relativity, spacetime is a smooth, continuous fabric. Mass curves it, and that curvature guides everything that moves.",
      actorTitle: "The actor",
      actorDesc:
        "For quantum mechanics, everything is grain and chance. Before it is measured, a particle has no precise position, only probabilities.",
      text3Title: "But when we try to combine them…",
      text3Desc:
        "Yet this is essential to describe a black hole's core or the Big Bang. How do you quantize the actor that is also the stage?",
      explosion: "The equations blow up.",
      text4: "We get infinities. Uncontrollable ones.",
      grLabel: "General relativity",
      grYear: "1915",
      grSub: "Continuous, smooth, deformable",
      grHint: "Your cursor has mass: move it across the fabric.",
      grHintTouch: "Drag your finger: it has mass and dents the fabric.",
      grNote: "An analogy: real curvature affects space and time, not a sheet.",
      qmLabel: "Quantum mechanics",
      qmYear: "1926",
      qmSub: "Discrete, probabilistic, granular",
      qmNote: "Computed cloud: where to find the electron of a hydrogen atom (4f state).",
      measure: "Measure the particle",
      measureHint: "The wave will shrink to a single point, drawn at random.",
      measureOne: "1 measurement. Try again: the point will land elsewhere.",
      measureMany: "{n} measurements. Each point is random; together they redraw the cloud.",
      scales: {
        atom: "an atom",
        proton: "a proton",
        limit: "the limit of our accelerators",
        unknown: "no one has ever seen this small",
        planck: "the Planck length",
      },
    },
    intuition: {
      staticTitle: "Emergent spacetime",
      intro: "What if we were asking the wrong question?",
      heatLabel: "Air, seen by a thermal camera",
      heatTitle: "Heat",
      heatDesc: "Temperature looks smooth, continuous, present everywhere. We measure it, we feel it on our skin. It is hard to imagine anything more real. Let's get closer.",
      heatHint: "Move your mouse: your hand warms the air.",
      heatHintTouch: "Drag your finger: your hand warms the air.",
      cold: "Cold",
      hot: "Hot",
      moleculeLabel: "A billion times closer",
      moleculeTitle: "Motion",
      moleculeDesc: "Temperature is gone. All that is left are molecules racing past each other. A single molecule is neither hot nor cold: it has a speed, nothing more. Temperature is the average agitation of the crowd.",
      moleculeNote: "Sizes and speeds are not to scale. One cubic centimetre of air holds about 25 billion billion molecules.",
      airTemperature: "Air temperature",
      speed: "Average speed of a molecule: {ms} m/s, or {kmh} km/h.",
      question: "What if space worked the same way?",
      linkLabel: "Quantum entanglement",
      linkTitle: "Links",
      linkDesc: "Replace the molecules with quantum particles. Some of them are entangled: they share one single state, even when far apart. Here there is no up, no down and no distance yet. Only who is linked to whom.",
      linkNote: "The idea comes from calculations in model universes (Ryu and Takayanagi 2006, Van Raamsdonk 2010). For ours, it is a lead, not a certainty.",
      fabricLabel: "Seen from afar",
      fabricTitle: "Space",
      fabricDesc: "Unfold this network and a fabric appears. Strongly entangled would mean close. Weakly entangled, far away. Distance would only be a way of counting links.",
      fabricHint: "Move your mouse: the fabric bends, as in Einstein's scene.",
      fabricHintTouch: "Drag your finger: the fabric bends, as in Einstein's scene.",
      weavers: "Space would not be the stage. It would be woven by the actors.",
      weaversSub: "Like temperature: real, measurable, but not fundamental.",
    },
    simulation: {
      kicker: "Laboratory",
      title: "Your turn to tear space apart.",
      modes: {
        entanglement: {
          label: "Cut the links",
          aria: "Fabric of space held by entanglement links",
          question: "What is left of space without entanglement?",
          desc: "Every thread is an entanglement link. Remove a few: the fabric holds. Keep going: it falls to pieces, and each piece drifts away. Between them, the word “distance” would no longer mean anything.",
          note: "Simplified model: a network with links removed at random. In 2010, Mark Van Raamsdonk showed, in a model universe, that removing entanglement cuts space in two.",
        },
        blackhole: {
          label: "Add mass",
          aria: "Black hole. Drag to orbit around it, or use the arrow keys.",
          question: "What if we squeeze too much matter into one place?",
          desc: "Pack enough matter into a small enough place and space closes around it. The boundary is called the horizon: past that limit, not even light gets out. Twice the mass, a horizon twice as large.",
          note: "Computed image: each pixel follows a bent ray of light, for a non-rotating black hole seen from 1,000 km. Drag to orbit around it.",
        },
        wormhole: {
          label: "Link two regions",
          aria: "Bridge between two regions of space. Drag to orbit around it, or use the arrow keys.",
          question: "What if entanglement opened a passage?",
          desc: "Here are two regions of space, strongly entangled with each other. In 2013, Juan Maldacena and Leonard Susskind proposed that this link is a wormhole. Lower the entanglement: the bridge gets longer, thinner, then gives way.",
          note: "ER = EPR is a conjecture, not an established result. And this bridge cannot be crossed: it pinches off before light can get through.",
        },
      },
      entanglement: "Links still in place",
      mass: "Black hole mass",
      suns: "{n} suns",
      epr: "Entanglement between the two regions",
      cut: "Cut everything",
      rebuild: "Weave space again",
      whole: "{n} of the network holds in one piece: this is still a space.",
      torn: "The largest piece now holds only {n} of the network.",
      dust: "There is no space left. Only points without neighbours.",
      horizon: "Its horizon is {km} km in radius.",
      bridgeOpen: "The bridge is open.",
      bridgeThin: "The bridge stretches and thins out.",
      bridgeBroken: "The bridge has given way: two separate spaces.",
    },
    timeline: {
      clear: "In plain words",
      title: "A paradigm shift",
      subtitle: "Fifty years of converging clues",
    },
    unknowns: {
      known: "What we know",
      missing: "What is missing",
      title: "What we don't know",
      subtitle:
        "Many physicists believe the direction is right. But knowing the direction is not the same as finding the path.",
    },
    finale: {
      opening: "What happens to whatever falls into a black hole?",
      openingSub: "Follow the fall to the horizon, the point of no return.",
      surfaceLabel: "The surface",
      surfaceTitle: "A skin of bits.",
      surfaceDesc: "A box twice as large in every direction holds eight times as many books: it all depends on volume. Not for a black hole. According to the calculations, what it can hold depends on its surface, as if everything that falls in were written on its skin.",
      surfaceNote: "For one solar mass: about 1.5 × 10⁷⁷ bits. Artist's view: in reality, you would only see a shadow.",
      throwLabel: "Your turn",
      throwTitle: "Throw your name in.",
      throwDesc: "Write a word, then let it go. Its letters fall, mix together and spread over the whole horizon, which grows to make room for them.",
      throwInput: "Your first name, or any other word",
      throwGo: "Let go",
      throwAgain: "Start again",
      throwRead: "“{word}” weighs {bits} bits. The horizon should gain at least {area} m².",
      throwNote: "The growth on screen is hugely exaggerated. Your word never leaves your browser.",
      you: "You",
      leak: "Then the black hole evaporates.",
      leakSub: "In 1974, Stephen Hawking shows that a black hole slowly loses its mass by radiating. According to his calculations, that radiation would say nothing about what fell in. Your name would be erased forever, which quantum physics forbids.",
      closing: "Nothing would be lost. Only scrambled.",
      closingSub: "Since 2019, new calculations indicate that the information would come back out, scattered in the radiation. Like a burnt book: in theory, the smoke and ashes still hold the whole text. How it gets out, nobody knows.",
      cta: "The paradox, step by step",
      ambientOn: "Turn sound on",
      ambientOff: "Turn sound off",
    },
    footer: {
      line1: "Spacetime is not",
      line1b: "the container.",
      line2: "It is the content.",
      quote: "And perhaps one day, black holes will light our way.",
      replaySim: "Back to the lab",
      backTop: "Back to top",
      credits: "Based on the work of Maldacena, Penrose, Hawking, Ryu, Takayanagi, Verlinde, Susskind and many others.",
      madeByPrefix: "Built by",
      source: "Source code",
    },
    error: {
      title: "Something went wrong",
      desc: "This part of the experience failed to load. Try again, or reload the page.",
      retry: "Try again",
    },
  },
};

export function useTranslation(locale: Locale) {
  return translations[locale];
}
