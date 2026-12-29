import Link from "next/link";
import TopicLayout from "@/components/topic/TopicLayout";
import DeepDive from "@/components/topic/DeepDive";
import Eq from "@/components/topic/Eq";
import EarlyGiants from "@/components/tools/EarlyGiants";
import Cards from "@/components/topic/Cards";
import CosmicYear from "@/components/topic/CosmicYear";
import Plain from "@/components/topic/Plain";
import type { Locale } from "@/context/AppContext";
import { pagePath } from "@/lib/routes";

const FAQS = {
  fr: [
    {
      q: "James Webb a-t-il photographié un trou noir ?",
      a: "Non. James Webb voit le gaz chauffé autour des trous noirs, pas leur silhouette. Les seules images d'ombres de trous noirs, M87* et Sgr A*, viennent de l'Event Horizon Telescope, un réseau de radiotélescopes.",
    },
    {
      q: "Quel est le trou noir le plus lointain connu ?",
      a: "Parmi ceux dont la signature est claire dans un spectre, CAPERS-LRD-z9 est vu tel qu'il était environ 520 millions d'années après le Big Bang. Des candidats encore plus lointains existent, comme GN-z11 et UHZ1, avec des indices différents. Ce classement change vite.",
    },
    {
      q: "Que sont les petits points rouges ?",
      a: "Des sources minuscules et très rouges, découvertes en grand nombre par James Webb dans l'Univers jeune. L'hypothèse dominante est celle de trous noirs en pleine croissance, enveloppés de gaz dense, mais leur nature exacte n'est pas tranchée.",
    },
    {
      q: "Ces découvertes remettent-elles en cause le Big Bang ?",
      a: "Non. Elles questionnent la façon dont les premières galaxies et les premiers trous noirs ont grandi, pas l'expansion de l'Univers ni son âge.",
    },
  ],
  en: [
    {
      q: "Has James Webb photographed a black hole?",
      a: "No. James Webb sees the hot gas around black holes, not their silhouette. The only images of black hole shadows, M87* and Sgr A*, come from the Event Horizon Telescope, a network of radio telescopes.",
    },
    {
      q: "What is the most distant known black hole?",
      a: "Among those with a clear signature in a spectrum, CAPERS-LRD-z9 is seen as it was about 520 million years after the Big Bang. Even more distant candidates exist, such as GN-z11 and UHZ1, with different kinds of evidence. This ranking changes fast.",
    },
    {
      q: "What are the little red dots?",
      a: "Tiny, very red sources found in large numbers by James Webb in the young Universe. The leading hypothesis is growing black holes wrapped in dense gas, but their exact nature is not settled.",
    },
    {
      q: "Do these discoveries challenge the Big Bang?",
      a: "No. They question how the first galaxies and black holes grew, not the expansion of the Universe or its age.",
    },
  ],
} as const;

function French() {
  return (
    <>
      <h2>Regarder les premiers trous noirs</h2>
      <p>
        La lumière des objets lointains met des milliards d'années à nous parvenir et s'étire en route vers l'infrarouge.
        James Webb, en service depuis 2022, est fait pour la capter. Il remonte ainsi à moins de 500 millions d'années
        après le Big Bang, quand l'Univers avait moins de 4 % de son âge actuel. Il y a trouvé des trous noirs, déjà là,
        et déjà lourds.
      </p>
      <p>
        Il ne les voit pas directement. Il analyse la lumière du gaz qui tourne autour : plus ce gaz va vite, plus ses
        raies sont élargies, et plus le trou noir est massif.
      </p>

      <CosmicYear locale="fr" />

      <h2>Le problème : trop lourds, trop tôt</h2>
      <p>
        Un trou noir né d'une étoile pèse d'abord une centaine de masses solaires au mieux. Il grossit en avalant du gaz,
        mais pas à n'importe quel rythme : le gaz qui tombe brille, et cette lumière finit par repousser le reste. Même
        en mangeant sans arrêt à cette limite, il n'aurait pas eu le temps d'atteindre les masses observées.
      </p>
      <Plain locale="fr">
        C'est comme feuilleter un album de famille et découvrir, sur la photo de maternelle, un enfant de deux mètres.
        Personne ne doute de la photo. C'est la façon dont il a grandi qui intrigue.
      </Plain>
      <EarlyGiants />
      <DeepDive title="D'où viennent les courbes">
        <Eq caption="Croissance à la limite d'Eddington. ε est la part de masse convertie en lumière, ici 10 %.">
          M(t) = M₀ e<sup>(t − t₀) / τ</sup> , τ = 450 Ma × ε / (1 − ε) ≈ 50 Ma
        </Eq>
        <p>
          On fait partir les deux germes 200 millions d'années après le Big Bang, un choix raisonnable pour les premières
          étoiles. En partant de 100 masses solaires, on atteint environ 11 000 masses solaires à l'époque de GN-z11, et
          environ 60 000 à celle de CAPERS-LRD-z9 : de cent à six cents fois trop peu.
        </p>
      </DeepDive>

      <h2>Trois façons de s'en sortir</h2>
      <Cards
        columns={3}
        items={[
          { detail: "Partir de plus haut", title: "Des germes lourds", text: "D'immenses nuages de gaz se seraient effondrés d'un bloc en trous noirs de 10 000 à 100 000 masses solaires, sans passer par l'étape étoile. UHZ1 est souvent cité en faveur de cette idée." },
          { detail: "Manger plus vite", title: "Des repas au-dessus de la limite", text: "Par épisodes, un trou noir peut avaler plus que la limite théorique. GN-z11 semble justement le faire, à environ cinq fois ce seuil." },
          { detail: "Revoir la balance", title: "Des masses surestimées", text: "La méthode de pesée a été étalonnée sur des galaxies proches. Si le gaz est dense et enveloppant, elle peut se tromper d'un facteur important." },
        ]}
      />
      <p>
        Un premier recoupement direct est tombé pour Abell2744-QSO1, vu 760 millions d'années après le Big Bang : la
        rotation du gaz autour de lui donne environ 50 millions de masses solaires, plus du double de toutes les étoiles
        de sa galaxie. Dans les galaxies actuelles, le trou noir central n'en représente qu'une fraction de pour cent. Ici,
        le trou noir a l'air d'être arrivé avant sa galaxie.
      </p>

      <h2>Les petits points rouges</h2>
      <p>
        James Webb a aussi révélé une population que personne n'attendait : des points compacts et rouges, nombreux à
        partir de 600 millions d'années après le Big Bang, et presque disparus un milliard d'années plus tard. Leur gaz va
        vite, comme autour d'un trou noir, mais ils n'émettent presque pas de rayons X.
      </p>
      <p>
        En août 2026, la revue Nature a publié l'étude de l'un d'eux, MoM-BH*-1. L'équipe y voit une « étoile à trou
        noir » : un trou noir d'environ 100 000 masses solaires au cœur d'une enveloppe de gaz si dense qu'elle brille
        comme la surface d'une étoile. D'autres équipes défendent des explications différentes, par exemple de véritables
        étoiles supermassives. Le débat est ouvert.
      </p>

      <h2>Ce que l'on attend maintenant</h2>
      <p>
        Trancher demandera de peser directement d'autres trous noirs précoces et de capter leurs fusions. Ce sera le
        travail de LISA, le détecteur spatial d'
        <Link href={pagePath("waves", "fr")}>ondes gravitationnelles</Link> prévu pour les années 2030. En attendant, vous
        pouvez comparer ces géants à <Link href={pagePath("scale", "fr")}>ceux d'aujourd'hui</Link>.
      </p>
    </>
  );
}

function English() {
  return (
    <>
      <h2>Looking at the first black holes</h2>
      <p>
        Light from distant objects takes billions of years to reach us and stretches into the infrared on the way. James
        Webb, in service since 2022, is built to catch it. It looks back to less than 500 million years after the Big Bang,
        when the Universe was under 4% of its current age. There it found black holes, already present, and already heavy.
      </p>
      <p>
        It does not see them directly. It analyses the light of the gas orbiting them: the faster the gas, the broader its
        spectral lines, and the more massive the black hole.
      </p>

      <CosmicYear locale="en" />

      <h2>The problem: too heavy, too soon</h2>
      <p>
        A black hole born from a star starts at a hundred solar masses at best. It grows by swallowing gas, but not at any
        rate: infalling gas shines, and that light eventually pushes the rest away. Even feeding non-stop at that limit, it
        would not have had time to reach the masses observed.
      </p>
      <Plain locale="en">
        It is like leafing through a family album and finding, in the nursery school photo, a child two metres tall.
        Nobody doubts the photo. How the child grew is the puzzle.
      </Plain>
      <EarlyGiants />
      <DeepDive title="Where the curves come from">
        <Eq caption="Growth at the Eddington limit. ε is the share of mass turned into light, here 10%.">
          M(t) = M₀ e<sup>(t − t₀) / τ</sup> , τ = 450 Myr × ε / (1 − ε) ≈ 50 Myr
        </Eq>
        <p>
          Both seeds start 200 million years after the Big Bang, a reasonable choice for the first stars. Starting from 100
          solar masses, you reach about 11,000 solar masses by the time of GN-z11, and about 60,000 by that of
          CAPERS-LRD-z9: one hundred to six hundred times too little.
        </p>
      </DeepDive>

      <h2>Three ways out</h2>
      <Cards
        columns={3}
        items={[
          { detail: "Start higher", title: "Heavy seeds", text: "Huge gas clouds would have collapsed in one go into black holes of 10,000 to 100,000 solar masses, skipping the star stage. UHZ1 is often cited in support of this idea." },
          { detail: "Eat faster", title: "Meals above the limit", text: "In bursts, a black hole can swallow more than the theoretical limit. GN-z11 seems to be doing just that, at about five times the threshold." },
          { detail: "Check the scales", title: "Overestimated masses", text: "The weighing method was calibrated on nearby galaxies. If the gas is dense and all-enclosing, it can be off by a large factor." },
        ]}
      />
      <p>
        A first direct cross-check came for Abell2744-QSO1, seen 760 million years after the Big Bang: the rotation of the
        gas around it gives about 50 million solar masses, more than twice all the stars in its galaxy. In today's galaxies,
        the central black hole is only a fraction of a percent. Here, the black hole seems to have arrived before its galaxy.
      </p>

      <h2>The little red dots</h2>
      <p>
        James Webb also revealed a population nobody expected: compact red dots, numerous from 600 million years after the
        Big Bang, and almost gone a billion years later. Their gas moves fast, as around a black hole, but they emit hardly
        any X-rays.
      </p>
      <p>
        In August 2026, the journal Nature published the study of one of them, MoM-BH*-1. The team sees it as a "black hole
        star": a black hole of about 100,000 solar masses at the heart of an envelope of gas so dense that it shines like
        the surface of a star. Other teams argue for different explanations, such as genuine supermassive stars. The debate
        is open.
      </p>

      <h2>What comes next</h2>
      <p>
        Settling this will take direct weighing of more early black holes, and catching their mergers. That will be the job
        of LISA, the space-based <Link href={pagePath("waves", "en")}>gravitational wave</Link> detector planned for the
        2030s. Meanwhile, you can compare these giants with <Link href={pagePath("scale", "en")}>today's</Link>.
      </p>
    </>
  );
}

export default function WebbPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="webb"
      locale={locale}
      kicker={fr ? "Actualité" : "Latest"}
      intro={
        fr
          ? "En regardant l'Univers jeune, le télescope James Webb a trouvé des trous noirs là où la théorie n'en attendait pas de si gros. Voici ce qu'il a vu, pourquoi cela dérange et ce qui reste incertain."
          : "Looking at the young Universe, the James Webb telescope found black holes where theory did not expect such big ones. Here is what it saw, why it is unsettling, and what remains uncertain."
      }
      readingMinutes={6}
      faqs={FAQS[locale]}
      externalSources={[
        {
          label: "Taylor et al. (2025), CAPERS-LRD-z9: a gas-enshrouded little red dot hosting a broad-line AGN at z = 9.288, ApJL 989, L7",
          url: "https://arxiv.org/abs/2505.04609",
        },
        {
          label: "Maiolino et al. (2024), A small and vigorous black hole in the early Universe (GN-z11), Nature",
          url: "https://arxiv.org/abs/2305.12492",
        },
        {
          label: "Bogdán et al. (2024), Evidence for heavy-seed origin of early supermassive black holes from a z ≈ 10 X-ray quasar (UHZ1), Nature Astronomy",
          url: "https://arxiv.org/abs/2305.15458",
        },
        {
          label: "Goulding et al. (2023), UNCOVER: spectroscopic confirmation of UHZ1 at z = 10.073",
          url: "https://arxiv.org/abs/2308.02750",
        },
        {
          label: "Direct black hole mass measurement in a little red dot, Abell2744-QSO1, at z = 7.04, Nature (2026)",
          url: "https://doi.org/10.1038/s41586-026-10579-4",
        },
        {
          label: "Naidu et al. (2026), the “black hole star” MoM-BH*-1, Nature",
          url: "https://doi.org/10.1038/s41586-026-10846-4",
        },
        {
          label: "MIT News (2026), Astronomers discover a brand new type of astrophysical object, a black hole star",
          url: "https://news.mit.edu/2026/astronomers-discover-brand-new-type-astrophysical-object-black-hole-star-0812",
        },
      ]}
      related={["blackHoles", "waves", "scale", "quiz"]}
    >
      {fr ? <French /> : <English />}
    </TopicLayout>
  );
}
