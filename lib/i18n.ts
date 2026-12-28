import type { Locale } from "@/context/AppContext";
import type { SimMode } from "@/lib/types";

type Dictionary = {
  skipLink: string;
  navAria: string;
  reduceEffects: string;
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
    emergenceLabel: string;
    text1Title: string;
    text1Desc: string;
    text2Title: string;
    text2Desc: string;
    text3Title: string;
    text3Line1: string;
    text3Line2: string;
  };
  simulation: {
    loading: string;
    disclaimer: string;
    panelTitle: string;
    collapse: string;
    expand: string;
    modes: Record<
      SimMode,
      { label: string; desc: string; aria: string }
    >;
    entanglement: string;
    mass: string;
    epr: string;
    rebuild: string;
    links: string;
  };
  timeline: {
    title: string;
    subtitle: string;
  };
  unknowns: {
    title: string;
    subtitle: string;
  };
  bibliography: {
    title: string;
    subtitle: string;
  };
  glossary: {
    title: string;
    subtitle: string;
  };
  finale: {
    aria: string;
    label: string;
    line1: string;
    line2: string;
    body: string;
    cta: string;
    ambientOn: string;
    ambientOff: string;
  };
  footer: {
    epilogue: string;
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
        "C'est pourtant indispensable pour décrire le cœur d'un trou noir ou le Big Bang. Comment quantifier l'acteur qui est aussi la scène ?",
      explosion: "Les équations explosent.",
      text4: "On obtient des infinis. Incontrôlables.",
      grLabel: "Relativité générale",
      grYear: "1915",
      grSub: "Continu, lisse, déformable",
      grHint: "Votre curseur a une masse : promenez-la sur le tissu.",
      grHintTouch: "Glissez le doigt : il a une masse et creuse le tissu.",
      grNote: "Analogie : la vraie courbure touche l'espace et le temps, pas une nappe.",
      qmLabel: "Mécanique quantique",
      qmYear: "1926",
      qmSub: "Discret, probabiliste, granulaire",
      qmNote: "Nuage calculé : où trouver l'électron d'un atome d'hydrogène (état 4f).",
      measure: "Mesurer la particule",
      measureHint: "L'onde se réduira à un seul point, tiré au sort.",
      measureOne: "1 mesure. Recommencez : le point tombera ailleurs.",
      measureMany: "{n} mesures. Chaque point est dû au hasard ; ensemble, ils redessinent le nuage.",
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
      emergenceLabel: "[ émergence ]",
      text1Title: "Et si la question elle-même était mal posée ?",
      text1Desc:
        "On cherche à \"marier\" la gravité et la mécanique quantique. Mais c'est comme demander comment marier la température et les atomes.",
      text2Title: "La température n'est pas fondamentale.",
      text2Desc:
        "Elle n'existe pas au niveau microscopique. C'est une illusion statistique qui émerge de l'agitation d'un très grand nombre de molécules.",
      text3Title: "L'espace-temps est la même chose.",
      text3Line1: "Pas une scène fixe. Pas un ingrédient fondamental de l'univers.",
      text3Line2: "Une illusion macroscopique qui émerge de l'information quantique.",
    },
    simulation: {
      loading: "Chargement de la simulation WebGL…",
      disclaimer:
        "Visualisation conceptuelle, métaphore pédagogique, pas une simulation numérique des équations de la physique.",
      panelTitle: "Tableau de contrôle",
      collapse: "Masquer les contrôles",
      expand: "Afficher les contrôles",
      modes: {
        entanglement: {
          label: "Réseau d'intrication",
          desc: "L'espace-temps émerge des liens d'intrication quantique entre qubits. La distance devient l'inverse de l'intrication.",
          aria: "Mode réseau d'intrication",
        },
        blackhole: {
          label: "Trou noir (effondrement)",
          desc: "Quand l'intrication se concentre excessivement, la géométrie s'effondre. Un trou noir se forme et déchire l'espace-temps.",
          aria: "Mode trou noir",
        },
        wormhole: {
          label: "ER = EPR (Trou de ver)",
          desc: "Deux régions très intriquées mais éloignées créent un pont d'Einstein-Rosen, un raccourci dans l'espace-temps émergent.",
          aria: "Mode trou de ver ER=EPR",
        },
        decoherence: {
          label: "Décohérence",
          desc: "Si l'intrication se brise, l'espace-temps se déconnecte. Sans intrication → pas de géométrie → pas de gravité.",
          aria: "Mode décohérence",
        },
      },
      entanglement: "Intrication globale",
      mass: "Masse du trou noir",
      epr: "Intrication EPR",
      rebuild: "Reconstruire l'espace-temps",
      links: "Liens",
    },
    timeline: {
      title: "Un changement de paradigme",
      subtitle: "Cinquante ans d'indices convergents",
    },
    unknowns: {
      title: "Ce que l'on ne sait pas",
      subtitle:
        "Beaucoup de physiciens pensent que la direction est la bonne. Mais connaître la direction n'est pas la même chose que trouver le chemin.",
    },
    bibliography: {
      title: "Pour aller plus loin",
      subtitle: "Articles fondateurs et lectures recommandées",
    },
    glossary: {
      title: "Glossaire",
      subtitle: "Termes clés de la physique holographique",
    },
    finale: {
      aria: "Singularité, immersion trou noir",
      label: "[ singularité ]",
      line1: "Au-delà de l'horizon,",
      line2: "l'information ne disparaît pas.",
      body: "Les trous noirs ne sont pas des puits sans fond. Ils encodent tout ce qui tombe en eux sur leur surface, une projection holographique où l'espace-temps émerge de l'intrication.",
      cta: "Explorer les horizons",
      ambientOn: "Activer l'ambiance",
      ambientOff: "Couper l'ambiance",
    },
    footer: {
      epilogue: "[ épilogue ]",
      line1: "L'espace-temps n'est pas",
      line1b: "le contenant.",
      line2: "C'est le contenu.",
      quote: "Et peut-être qu'un jour, les trous noirs éclaireront nos chemins.",
      replaySim: "Rejouer la simulation",
      backTop: "Remonter au début",
      credits:
        "BASÉ SUR LES TRAVAUX DE: MALDACENA, PENROSE, HAWKING, RYU, TAKAYANAGI, VERLINDE, SUSSKIND",
      madeByPrefix: "Réalisé par",
      source: "CODE SOURCE",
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
      emergenceLabel: "[ emergence ]",
      text1Title: "What if the question itself is wrong?",
      text1Desc:
        "We try to \"marry\" gravity and quantum mechanics. But that's like asking how to marry temperature and atoms.",
      text2Title: "Temperature is not fundamental.",
      text2Desc:
        "It does not exist at the microscopic level. It is a statistical illusion that emerges from the motion of countless molecules.",
      text3Title: "Spacetime is the same.",
      text3Line1: "Not a fixed stage. Not a fundamental ingredient of the universe.",
      text3Line2: "A macroscopic illusion emerging from quantum information.",
    },
    simulation: {
      loading: "Loading WebGL simulation…",
      disclaimer:
        "Conceptual visualization, a pedagogical metaphor, not a numerical simulation of physics equations.",
      panelTitle: "Control panel",
      collapse: "Hide controls",
      expand: "Show controls",
      modes: {
        entanglement: {
          label: "Entanglement network",
          desc: "Spacetime emerges from quantum entanglement links between qubits. Distance becomes the inverse of entanglement.",
          aria: "Entanglement network mode",
        },
        blackhole: {
          label: "Black hole (collapse)",
          desc: "When entanglement concentrates too much, geometry collapses. A black hole forms and tears spacetime apart.",
          aria: "Black hole mode",
        },
        wormhole: {
          label: "ER = EPR (Wormhole)",
          desc: "Two highly entangled but distant regions create an Einstein-Rosen bridge, a shortcut in emergent spacetime.",
          aria: "ER=EPR wormhole mode",
        },
        decoherence: {
          label: "Decoherence",
          desc: "If entanglement breaks, spacetime disconnects. No entanglement → no geometry → no gravity.",
          aria: "Decoherence mode",
        },
      },
      entanglement: "Global entanglement",
      mass: "Black hole mass",
      epr: "EPR entanglement",
      rebuild: "Rebuild spacetime",
      links: "Links",
    },
    timeline: {
      title: "A paradigm shift",
      subtitle: "Fifty years of converging clues",
    },
    unknowns: {
      title: "What we don't know",
      subtitle:
        "Many physicists believe the direction is right. But knowing the direction is not the same as finding the path.",
    },
    bibliography: {
      title: "Further reading",
      subtitle: "Foundational papers and recommended sources",
    },
    glossary: {
      title: "Glossary",
      subtitle: "Key terms in holographic physics",
    },
    finale: {
      aria: "Singularity, black hole immersion",
      label: "[ singularity ]",
      line1: "Beyond the horizon,",
      line2: "information is not lost.",
      body: "Black holes are not bottomless pits. They encode everything that falls in on their surface, a holographic projection where spacetime emerges from entanglement.",
      cta: "Explore the horizons",
      ambientOn: "Enable ambience",
      ambientOff: "Disable ambience",
    },
    footer: {
      epilogue: "[ epilogue ]",
      line1: "Spacetime is not",
      line1b: "the container.",
      line2: "It is the content.",
      quote: "And perhaps one day, black holes will light our way.",
      replaySim: "Replay simulation",
      backTop: "Back to top",
      credits:
        "BASED ON WORK BY: MALDACENA, PENROSE, HAWKING, RYU, TAKAYANAGI, VERLINDE, SUSSKIND",
      madeByPrefix: "Built by",
      source: "SOURCE CODE",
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
