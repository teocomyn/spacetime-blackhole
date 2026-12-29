import Link from "next/link";
import TopicLayout from "@/components/topic/TopicLayout";
import DeepDive from "@/components/topic/DeepDive";
import Eq from "@/components/topic/Eq";
import EhtImage from "@/components/topic/EhtImage";
import AnatomySequence from "@/components/tools/AnatomySequence";
import Cards from "@/components/topic/Cards";
import HoleFigure, { FamilyFigure } from "@/components/topic/HoleFigure";
import Plain from "@/components/topic/Plain";
import type { Locale } from "@/context/AppContext";
import { OBSERVATION_SOURCES } from "@/lib/content";
import { HOLE_PRESETS, serializeHole, DEFAULT_HOLE } from "@/lib/holeConfig";
import { pagePath } from "@/lib/routes";

const FAQS = {
  fr: [
    {
      q: "Un trou noir peut-il avaler la Terre ?",
      a: "Non. Le trou noir connu le plus proche, Gaia BH1, se trouve à environ 1 560 années-lumière. Et à distance, un trou noir attire exactement comme une étoile de même masse : il n'« aspire » rien au-delà de son voisinage immédiat.",
    },
    {
      q: "Le Soleil deviendra-t-il un trou noir ?",
      a: "Non. Il est bien trop léger. Dans environ cinq milliards d'années, il deviendra une géante rouge puis une naine blanche. Il faut une étoile d'au moins une vingtaine de masses solaires, environ, pour finir en trou noir.",
    },
    {
      q: "Quelle est la taille d'un trou noir ?",
      a: "Le rayon de son horizon est proportionnel à sa masse : environ 3 km par masse solaire. Un trou noir de 10 masses solaires mesure 30 km de rayon ; M87* en mesure environ 128 fois la distance Terre-Soleil.",
    },
    {
      q: "Que montrent les images de l'Event Horizon Telescope ?",
      a: "Un anneau de lumière émis par du gaz très chaud, dont les rayons sont courbés autour du trou noir, et une zone centrale sombre : l'ombre. L'horizon lui-même est invisible, mais la taille de l'anneau correspond à ce que prédit la relativité générale.",
    },
  ],
  en: [
    {
      q: "Could a black hole swallow Earth?",
      a: "No. The nearest known black hole, Gaia BH1, is about 1,560 light-years away. And from a distance a black hole pulls exactly like a star of the same mass: it does not \"suck in\" anything beyond its immediate surroundings.",
    },
    {
      q: "Will the Sun become a black hole?",
      a: "No. It is far too light. In about five billion years it will become a red giant, then a white dwarf. A star needs roughly twenty solar masses or more to end as a black hole.",
    },
    {
      q: "How big is a black hole?",
      a: "Its horizon radius is proportional to its mass: about 3 km per solar mass. A 10-solar-mass black hole is 30 km in radius; M87* is about 128 times the Earth-Sun distance.",
    },
    {
      q: "What do the Event Horizon Telescope images show?",
      a: "A ring of light emitted by very hot gas whose rays are bent around the black hole, and a dark central region: the shadow. The horizon itself is invisible, but the ring's size matches what general relativity predicts.",
    },
  ],
} as const;

/** Lien vers le laboratoire, réglé sur ce trou noir. */
function Open3d({ preset, locale }: { preset: string; locale: Locale }) {
  const config = HOLE_PRESETS.find((item) => item.id === preset)?.config;
  return (
    <p className="mt-4">
      <Link
        href={`${pagePath("creator", locale)}?${serializeHole({ ...DEFAULT_HOLE, ...config })}`}
        className="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
      >
        {locale === "fr" ? "L'ouvrir en 3D" : "Open it in 3D"}
      </Link>
    </p>
  );
}

function French() {
  return (
    <>
      <h2>Une définition simple</h2>
      <p>
        Un trou noir est une région de l'espace où la matière est si concentrée que rien ne peut en ressortir, pas même
        la lumière. Sa frontière s'appelle l'<strong>horizon des événements</strong>. Ce n'est pas une surface solide :
        c'est une limite de non-retour, au-delà de laquelle toutes les trajectoires mènent vers l'intérieur.
      </p>
      <p>
        N'importe quelle masse peut devenir un trou noir si on la comprime assez. La Terre devrait tenir dans une bille
        d'environ 1,8 cm de diamètre ; le Soleil, dans une boule de 6 km.
      </p>
      <Plain locale="fr">
        Imaginez une rivière qui accélère vers une cascade. Passé un certain point, même le meilleur nageur ne va plus assez
        vite pour revenir. L'horizon est ce point, et le nageur, c'est la lumière.
      </Plain>
      <AnatomySequence />
      <DeepDive title="Le rayon de Schwarzschild">
        <Eq caption="G est la constante de gravitation, M la masse et c la vitesse de la lumière.">
          r<sub>s</sub> = 2GM / c²
        </Eq>
        <p>
          Karl Schwarzschild a trouvé cette solution des équations d'Einstein en 1916, quelques semaines après leur
          publication. Le rayon de l'horizon croît proportionnellement à la masse : environ 2,95 km par masse solaire.
          Testez d'autres masses avec le <Link href={pagePath("calculator", "fr")}>calculateur</Link>.
        </p>
      </DeepDive>

      <h2>Comment naît un trou noir</h2>
      <p>
        La plupart des trous noirs que nous connaissons sont des cadavres d'étoiles. Une étoile massive brûle son
        combustible pendant quelques millions d'années ; quand son cœur ne produit plus assez d'énergie pour résister
        à son propre poids, il s'effondre en une fraction de seconde. Selon la masse et la composition de l'étoile,
        l'effondrement laisse une étoile à neutrons ou un trou noir, avec ou sans explosion de supernova.
      </p>
      <p>
        Le seuil n'est pas net : les modèles suggèrent qu'il faut une étoile de départ d'environ 20 à 25 masses solaires
        au moins, mais la rotation, la composition chimique et la présence d'une étoile compagne changent l'issue. Les
        plus petits trous noirs connus pèsent environ 3 masses solaires, et la frontière avec les étoiles à neutrons
        reste débattue.
      </p>
      <p>
        Les trous noirs grossissent ensuite en avalant du gaz ou en fusionnant entre eux, ce que les détecteurs d'ondes
        gravitationnelles observent depuis 2015. L'origine des trous noirs supermassifs, déjà présents moins d'un
        milliard d'années après le Big Bang, reste une question ouverte.
      </p>

      <h2>Quatre familles</h2>
      <Cards
        columns={4}
        items={[
          { figure: <FamilyFigure size={9} ghost />, detail: "Jamais observés", title: "Primordiaux", text: "Hypothétiques, ils se seraient formés juste après le Big Bang. Aucun n'a été détecté à ce jour." },
          { figure: <FamilyFigure size={16} />, detail: "De 3 à 100 masses solaires", title: "Stellaires", text: "Les restes d'étoiles massives, comme Cygnus X-1 ou Gaia BH1. De 18 à 600 km de diamètre." },
          { figure: <FamilyFigure size={38} />, detail: "De 100 à 100 000 masses solaires", title: "Intermédiaires", text: "Longtemps introuvables, ils sont désormais attestés, par exemple par la fusion GW190521, qui en a produit un d'environ 142 masses solaires." },
          { figure: <FamilyFigure size={190} top={150} />, detail: "Jusqu'à des dizaines de milliards", title: "Supermassifs", text: "Au centre de presque toutes les grandes galaxies. Celui de Holm 15A, mesuré par le mouvement de ses étoiles, atteint environ 40 milliards de masses solaires." },
        ]}
      />
      <p>Les cercles donnent l'ordre des tailles, pas l'échelle : à l'échelle, on ne verrait que le dernier.</p>
      <DeepDive title="Et si le trou noir tourne ?">
        <p>
          Les trous noirs réels tournent presque tous sur eux-mêmes. Ils sont alors décrits par la solution de Kerr
          (1963) : l'horizon rétrécit, la dernière orbite stable se rapproche, et une région appelée ergosphère entraîne
          l'espace-temps dans sa rotation. Les chiffres de ce site concernent le cas le plus simple, sans rotation.
        </p>
      </DeepDive>

      <h2>Les trous noirs que l'on connaît</h2>
      <Cards
        columns={3}
        items={[
          {
            figure: <HoleFigure name="cygnus-x1" locale="fr" />,
            detail: "21 masses solaires, à 7 200 années-lumière",
            title: "Cygnus X-1",
            text: (
              <>
                Repéré par ses rayons X, il est devenu dans les années 1970 le premier objet largement accepté comme trou
                noir.
                <Open3d preset="cygnus" locale="fr" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="gaia-bh1" locale="fr" />,
            detail: "9,6 masses solaires, à environ 1 560 années-lumière",
            title: "Gaia BH1",
            text: (
              <>
                Découvert en 2022 grâce au satellite Gaia, dans la constellation d'Ophiuchus. C'est le trou noir connu le
                plus proche de nous.
                <Open3d preset="gaia" locale="fr" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="gaia-bh3" locale="fr" />,
            detail: "33 masses solaires, à environ 1 930 années-lumière",
            title: "Gaia BH3",
            text: "Annoncé en 2024, c'est le plus massif des trous noirs stellaires connus dans la Voie lactée.",
          },
        ]}
      />
      <Cards
        items={[
          {
            figure: <HoleFigure name="sgr-a" locale="fr" />,
            detail: "4,3 millions de masses solaires, à 27 000 années-lumière",
            title: "Sgr A*",
            text: (
              <>
                Le trou noir du centre de notre galaxie. Sa masse est mesurée grâce aux étoiles qui tournent autour, un
                travail récompensé par le prix Nobel 2020 (Reinhard Genzel et Andrea Ghez, avec Roger Penrose).
                <Open3d preset="sgr-a" locale="fr" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="m87" locale="fr" />,
            detail: "6,5 milliards de masses solaires, à 55 millions d'années-lumière",
            title: "M87*",
            text: (
              <>
                Le premier trou noir photographié, en 2019. Il projette un jet long de plusieurs milliers d'années-lumière.
                <Open3d preset="m87" locale="fr" />
              </>
            ),
          },
        ]}
      />

      <h2>Et en vrai ?</h2>
      <p>
        Les vignettes ci-dessus sont calculées. Voici de vraies images, celles des deux seuls trous noirs dont l'ombre a été
        photographiée, par l'Event Horizon Telescope.
      </p>
      <div className="breakout not-prose grid items-start gap-4 sm:grid-cols-2">
        <EhtImage which="m87" locale="fr" />
        <EhtImage which="sgrA" locale="fr" />
      </div>

      <h2>Comment voit-on un objet invisible ?</h2>
      <p>Un trou noir n'émet rien, mais il trahit sa présence de quatre façons.</p>
      <Cards
        columns={4}
        items={[
          { title: "Par les étoiles", text: "Elles tournent autour de quelque chose que l'on ne voit pas. Leur vitesse donne sa masse." },
          { title: "Par la chaleur", text: "Le gaz qu'il attire chauffe et brille, jusqu'aux rayons X." },
          { title: "Par les ondes", text: <>En fusionnant, deux trous noirs font vibrer l'espace : ce sont les <Link href={pagePath("waves", "fr")}>ondes gravitationnelles</Link>.</> },
          { title: "Par son ombre", text: "Il découpe un disque noir dans la lumière du gaz qui l'entoure." },
        ]}
      />
      <p>
        Pour obtenir les images ci-dessus, l'Event Horizon Telescope a combiné des radiotélescopes répartis sur toute la
        planète, observant à 1,3 mm de longueur d'onde, comme un télescope virtuel de la taille de la Terre.
      </p>
      <p>
        Et si vous vous demandez ce qui arriverait en tombant dedans, la réponse est{" "}
        <Link href={pagePath("fallingIn", "fr")}>sur cette page</Link>.
      </p>
    </>
  );
}

function English() {
  return (
    <>
      <h2>A simple definition</h2>
      <p>
        A black hole is a region of space where matter is so concentrated that nothing can get out, not even light. Its
        boundary is called the <strong>event horizon</strong>. It is not a solid surface: it is a point of no return,
        beyond which every path leads inward.
      </p>
      <p>
        Any mass can become a black hole if it is squeezed enough. Earth would have to fit in a marble about 1.8 cm
        across; the Sun, in a ball 6 km across.
      </p>
      <Plain locale="en">
        Picture a river speeding up towards a waterfall. Past a certain point, even the best swimmer is no longer fast enough
        to turn back. The horizon is that point, and the swimmer is light.
      </Plain>
      <AnatomySequence />
      <DeepDive title="The Schwarzschild radius">
        <Eq caption="G is the gravitational constant, M the mass and c the speed of light.">
          r<sub>s</sub> = 2GM / c²
        </Eq>
        <p>
          Karl Schwarzschild found this solution of Einstein's equations in 1916, a few weeks after they were published.
          The horizon radius grows in proportion to the mass: about 2.95 km per solar mass. Try other masses with the{" "}
          <Link href={pagePath("calculator", "en")}>calculator</Link>.
        </p>
      </DeepDive>

      <h2>How black holes form</h2>
      <p>
        Most known black holes are dead stars. A massive star burns its fuel for a few million years; when its core no
        longer produces enough energy to hold up its own weight, it collapses in a fraction of a second. Depending on
        the star's mass and composition, the collapse leaves a neutron star or a black hole, with or without a supernova.
      </p>
      <p>
        The threshold is not sharp: models suggest a starting mass of roughly 20 to 25 solar masses or more, but
        rotation, chemical composition and a companion star change the outcome. The lightest known black holes weigh
        about 3 solar masses, and the boundary with neutron stars is still debated.
      </p>
      <p>
        Black holes then grow by swallowing gas or merging with each other, which gravitational wave detectors have
        observed since 2015. How supermassive black holes formed, already present less than a billion years after the
        Big Bang, remains an open question.
      </p>

      <h2>Four families</h2>
      <Cards
        columns={4}
        items={[
          { figure: <FamilyFigure size={9} ghost />, detail: "Never observed", title: "Primordial", text: "Hypothetical, formed just after the Big Bang. None has been detected so far." },
          { figure: <FamilyFigure size={16} />, detail: "3 to 100 solar masses", title: "Stellar", text: "The remains of massive stars, such as Cygnus X-1 or Gaia BH1. From 18 to 600 km across." },
          { figure: <FamilyFigure size={38} />, detail: "100 to 100,000 solar masses", title: "Intermediate", text: "Long missing, they are now attested, for example by the GW190521 merger, which produced one of about 142 solar masses." },
          { figure: <FamilyFigure size={190} top={150} />, detail: "Up to tens of billions", title: "Supermassive", text: "At the centre of almost every large galaxy. The one in Holm 15A, measured from the motion of its stars, reaches about 40 billion solar masses." },
        ]}
      />
      <p>The circles show the order of sizes, not the scale: drawn to scale, only the last one would be visible.</p>
      <DeepDive title="What if the black hole spins?">
        <p>
          Real black holes almost all spin. They are then described by the Kerr solution (1963): the horizon shrinks,
          the innermost stable orbit moves closer, and a region called the ergosphere drags spacetime around with it.
          The numbers on this site are for the simplest, non-rotating case.
        </p>
      </DeepDive>

      <h2>The black holes we know</h2>
      <Cards
        columns={3}
        items={[
          {
            figure: <HoleFigure name="cygnus-x1" locale="en" />,
            detail: "21 solar masses, 7,200 light-years away",
            title: "Cygnus X-1",
            text: (
              <>
                Spotted through its X-rays, it became in the 1970s the first object widely accepted as a black hole.
                <Open3d preset="cygnus" locale="en" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="gaia-bh1" locale="en" />,
            detail: "9.6 solar masses, about 1,560 light-years away",
            title: "Gaia BH1",
            text: (
              <>
                Found in 2022 with the Gaia satellite, in the constellation Ophiuchus. It is the nearest known black hole.
                <Open3d preset="gaia" locale="en" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="gaia-bh3" locale="en" />,
            detail: "33 solar masses, about 1,930 light-years away",
            title: "Gaia BH3",
            text: "Announced in 2024, it is the most massive stellar black hole known in the Milky Way.",
          },
        ]}
      />
      <Cards
        items={[
          {
            figure: <HoleFigure name="sgr-a" locale="en" />,
            detail: "4.3 million solar masses, 27,000 light-years away",
            title: "Sgr A*",
            text: (
              <>
                The black hole at the centre of our galaxy. Its mass comes from the stars orbiting it, work recognised by the
                2020 Nobel Prize (Reinhard Genzel and Andrea Ghez, together with Roger Penrose).
                <Open3d preset="sgr-a" locale="en" />
              </>
            ),
          },
          {
            figure: <HoleFigure name="m87" locale="en" />,
            detail: "6.5 billion solar masses, 55 million light-years away",
            title: "M87*",
            text: (
              <>
                The first black hole ever imaged, in 2019. It launches a jet several thousand light-years long.
                <Open3d preset="m87" locale="en" />
              </>
            ),
          },
        ]}
      />

      <h2>And for real?</h2>
      <p>
        The pictures above are computed. Here are real images, of the only two black holes whose shadow has been photographed,
        by the Event Horizon Telescope.
      </p>
      <div className="breakout not-prose grid items-start gap-4 sm:grid-cols-2">
        <EhtImage which="m87" locale="en" />
        <EhtImage which="sgrA" locale="en" />
      </div>

      <h2>How do you see something invisible?</h2>
      <p>A black hole emits nothing, but it gives itself away in four ways.</p>
      <Cards
        columns={4}
        items={[
          { title: "Through stars", text: "They orbit something nobody can see. Their speed gives its mass." },
          { title: "Through heat", text: "The gas it attracts heats up and shines, all the way to X-rays." },
          { title: "Through waves", text: <>When two black holes merge, they make space vibrate: these are <Link href={pagePath("waves", "en")}>gravitational waves</Link>.</> },
          { title: "Through its shadow", text: "It cuts a dark disc out of the light of the gas around it." },
        ]}
      />
      <p>
        To get the images above, the Event Horizon Telescope combined radio telescopes across the planet, observing at a
        wavelength of 1.3 mm, like a virtual telescope the size of Earth.
      </p>
      <p>
        And if you are wondering what would happen if you fell in, the answer is{" "}
        <Link href={pagePath("fallingIn", "en")}>on this page</Link>.
      </p>
    </>
  );
}

export default function BlackHolesPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="blackHoles"
      locale={locale}
      kicker={fr ? "Comprendre" : "Understand"}
      intro={
        fr
          ? "Longtemps une curiosité mathématique, les trous noirs sont aujourd'hui photographiés, pesés et entendus. Voici ce qu'ils sont, comment ils naissent et ceux que l'on connaît."
          : "Long a mathematical curiosity, black holes are now photographed, weighed and heard. Here is what they are, how they form and the ones we know."
      }
      readingMinutes={8}
      faqs={FAQS[locale]}
      sources={["penrose-1965"]}
      externalSources={[
        OBSERVATION_SOURCES.nasaTypes,
        OBSERVATION_SOURCES.eht2019,
        OBSERVATION_SOURCES.eht2022,
        OBSERVATION_SOURCES.gravity2022,
        OBSERVATION_SOURCES.cygnusX1,
        OBSERVATION_SOURCES.gaiaBh1,
        OBSERVATION_SOURCES.gaiaBh3,
        OBSERVATION_SOURCES.gw190521,
        OBSERVATION_SOURCES.holm15a,
        OBSERVATION_SOURCES.esoCopyright,
      ]}
      related={["fallingIn", "hawking", "waves", "scale"]}
    >
      {fr ? <French /> : <English />}
    </TopicLayout>
  );
}
