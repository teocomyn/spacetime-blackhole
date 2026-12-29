import Link from "next/link";
import type { ReactNode } from "react";
import TopicLayout from "@/components/topic/TopicLayout";
import DeepDive from "@/components/topic/DeepDive";
import Eq from "@/components/topic/Eq";
import FilmComparison from "@/components/tools/FilmComparison";
import MillerClock from "@/components/tools/MillerClock";
import Plain from "@/components/topic/Plain";
import type { Locale } from "@/context/AppContext";
import { OBSERVATION_SOURCES } from "@/lib/content";
import { pagePath } from "@/lib/routes";

const FAQS = {
  fr: [
    {
      q: "Le trou noir d'Interstellar existe-t-il ?",
      a: "Non, Gargantua est fictif. Mais des trous noirs de sa masse, 100 millions de soleils, sont courants au centre des galaxies. Celui de la Voie lactée, Sgr A*, est environ 23 fois plus léger.",
    },
    {
      q: "Est-ce que 1 heure peut vraiment valoir 7 ans ?",
      a: "Oui en théorie, à condition que le trou noir tourne à un cheveu de la vitesse maximale et que la planète frôle l'horizon. Aucun trou noir réel n'est connu pour tourner aussi vite.",
    },
    {
      q: "Pourquoi l'image de M87* ne ressemble-t-elle pas à Gargantua ?",
      a: "L'image de 2019 montre des ondes radio, vues presque dans l'axe du disque et avec une netteté tout juste suffisante pour distinguer l'anneau. Gargantua est vu par la tranche, en lumière visible et en haute définition. La même physique décrit les deux.",
    },
  ],
  en: [
    {
      q: "Does the black hole in Interstellar exist?",
      a: "No, Gargantua is fictional. But black holes of its mass, 100 million Suns, are common at the centres of galaxies. The Milky Way's own, Sgr A*, is about 23 times lighter.",
    },
    {
      q: "Can 1 hour really equal 7 years?",
      a: "Yes in theory, provided the black hole spins a hair below the maximum rate and the planet skims the horizon. No real black hole is known to spin that fast.",
    },
    {
      q: "Why does the M87* image not look like Gargantua?",
      a: "The 2019 image shows radio waves, seen almost along the disk's axis and just sharp enough to make out the ring. Gargantua is seen edge-on, in visible light and high definition. The same physics describes both.",
    },
  ],
} as const;

const VERDICTS = {
  fr: { true: "Vrai", changed: "Arrangé", limit: "Possible, à l'extrême", fiction: "Fiction" },
  en: { true: "True", changed: "Adjusted", limit: "Possible, at the extreme", fiction: "Fiction" },
} as const;
const TONES = { true: "text-accent-cyan", changed: "text-[#ffb347]", limit: "text-[#8ab4ff]", fiction: "text-white/60" } as const;
type Verdict = keyof typeof TONES;

const CLAIMS: { id: string; verdict: Verdict; fr: string; en: string }[] = [
  { id: "gargantua", verdict: "true", fr: "L'apparence de Gargantua", en: "What Gargantua looks like" },
  { id: "disk", verdict: "changed", fr: "La couleur et la lumière du disque", en: "The disk's colour and brightness" },
  { id: "time", verdict: "limit", fr: "Une heure pour sept ans", en: "One hour for seven years" },
  { id: "planet", verdict: "limit", fr: "Une planète si près du gouffre", en: "A planet so close to the abyss" },
  { id: "tesseract", verdict: "fiction", fr: "Le trou de ver et le tesseract", en: "The wormhole and the tesseract" },
];

/** Les cinq verdicts d'un coup d'œil, chacun menant à son explication. */
function Verdicts({ locale }: { locale: Locale }) {
  return (
    <ol className="breakout not-prose !mt-16 border-t border-white/15">
      {CLAIMS.map((claim) => (
        <li key={claim.id} className="border-b border-white/15">
          <a
            href={`#${claim.id}`}
            className="group flex flex-col gap-1 py-5 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-3"
          >
            <span className="font-sans text-[clamp(1.4rem,3.2vw,2.5rem)] font-light leading-tight tracking-[-0.03em] text-white transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transform-none">
              {claim[locale]}
            </span>
            <span className={`shrink-0 text-lg font-medium ${TONES[claim.verdict]}`}>{VERDICTS[locale][claim.verdict]}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

function Claim({ id, locale, children }: { id: string; locale: Locale; children: ReactNode }) {
  const claim = CLAIMS.find((item) => item.id === id);
  if (!claim) return null;
  return (
    <section className="prose-space">
      <h2 id={id}>
        <span className={`mb-3 block text-lg font-medium leading-tight tracking-normal ${TONES[claim.verdict]}`}>{VERDICTS[locale][claim.verdict]}</span>
        {claim[locale]}
      </h2>
      {children}
    </section>
  );
}

function French() {
  return (
    <>
      <Verdicts locale="fr" />

      <Claim id="gargantua" locale="fr">
        <p>
          Le halo qui passe au-dessus et au-dessous du trou noir n'est pas une invention de graphiste. C'est la face
          arrière du disque : sa lumière, courbée par la gravité, contourne le trou noir avant d'atteindre la caméra. Pour
          l'obtenir, le studio Double Negative et le physicien Kip Thorne ont écrit un programme qui suit des faisceaux
          de lumière autour d'un trou noir en rotation. Ils en ont tiré un article scientifique, paru en 2015.
        </p>
        <p>
          Le rendu de ce site applique le même principe, un rayon par pixel, dans votre navigateur. Vous pouvez{" "}
          <Link href={`${pagePath("creator", "fr")}?m=1e8&a=0.6&i=6&t=4500&v=0`}>ouvrir un trou noir réglé comme celui du film</Link>{" "}
          et tourner autour.
        </p>
      </Claim>

      <Claim id="disk" locale="fr">
        <p>
          Dans le film, le disque a la même teinte partout. En réalité, un côté fonce vers nous à plus de la moitié de la
          vitesse de la lumière : il paraîtrait bien plus brillant et plus bleu, l'autre plus sombre et plus rouge. Les
          auteurs l'ont calculé, puis retiré, pour que l'image reste lisible et belle. Déplacez le curseur pour voir la
          différence.
        </p>
        <FilmComparison />
        <p>
          Deux autres choix figurent dans leur article. La rotation utilisée pour les images est modérée, 60 % du
          maximum, un choix visuel, alors que l'histoire en exige une bien plus forte. À pleine vitesse, l'ombre se
          décalerait et s'aplatirait d'un côté. Et un reflet d'objectif a été ajouté, comme si la scène était filmée avec une vraie
          caméra.
        </p>
      </Claim>

      <Claim id="time" locale="fr">
        <p>
          Sur la planète de Miller, une heure dure sept ans pour le reste de l'Univers. Le temps ralentit bel et bien près
          d'un trou noir, mais un tel écart, d'un facteur 61 000, demande des conditions extrêmes. Autour d'un trou noir
          sans rotation, la meilleure orbite stable ne donne qu'un facteur 1,4. À 99,8 % de la rotation maximale, on
          atteint 11.
        </p>
        <MillerClock />
        <Plain locale="fr">
          Plus on descend près d'un trou noir, plus le temps s'écoule lentement. Ce n'est pas une impression : au retour,
          vos enfants pourraient être plus âgés que vous.
        </Plain>
        <p>
          Pour arriver à sept ans, notre calcul donne une rotation inférieure au maximum d'environ un cent-millième de
          milliardième seulement. Rien ne l'interdit dans les équations, mais on ne connaît aucun mécanisme naturel qui
          pousse un trou noir jusque-là.
        </p>
        <DeepDive title="Le calcul">
          <Eq caption="Temps écoulé au loin pour une unité de temps vécue sur l'orbite circulaire de rayon r (en unités GM/c²) ; a est la rotation, entre 0 et 1.">
            Δt / Δτ = (1 + a r<sup>−3/2</sup>) / √(1 − 3/r + 2a r<sup>−3/2</sup>)
          </Eq>
          <p>
            On se place sur la dernière orbite stable, qui se rapproche de l'horizon quand a tend vers 1. Sept ans font
            61 362 heures. L'égalité est atteinte pour 1 − a ≈ 1,3 × 10⁻¹⁴. À titre de comparaison, un disque de gaz ne
            peut guère accélérer un trou noir au-delà de a = 0,998, car le rayonnement qu'il avale le freine.
          </p>
        </DeepDive>
      </Claim>

      <Claim id="planet" locale="fr">
        <p>
          C'est le point le plus débattu. Plus un trou noir est lourd, plus les marées sont douces près de son horizon :
          c'est pourquoi Kip Thorne donne à Gargantua 100 millions de masses solaires. Même ainsi, la planète serait
          fortement étirée, et des physiciens doutent qu'elle y résiste. Les vagues géantes du film s'inspirent de ces
          marées. Quant à la chaleur, un disque de quasar ordinaire brûlerait tout : celui de Gargantua est supposé
          exceptionnellement froid et calme.
        </p>
      </Claim>

      <Claim id="tesseract" locale="fr">
        <p>
          Le trou de ver placé près de Saturne est une solution connue des équations d'Einstein, mais il faudrait, pour le
          garder ouvert, une matière à énergie négative que personne ne sait produire en quantité utile. Son apparence,
          une boule qui montre un autre ciel, est en revanche bien calculée :{" "}
          <Link href={pagePath("whiteHoles", "fr")}>traversez-en un ici</Link>.
        </p>
        <p>
          Le tesseract, au cœur de Gargantua, est une licence assumée. Personne ne sait ce qui se passe au centre d'un
          trou noir. Ce que la relativité prévoit jusque-là est raconté dans{" "}
          <Link href={pagePath("fallingIn", "fr")}>tomber dans un trou noir</Link>.
        </p>
      </Claim>
    </>
  );
}

function English() {
  return (
    <>
      <Verdicts locale="en" />

      <Claim id="gargantua" locale="en">
        <p>
          The halo that passes above and below the black hole is not an artist's invention. It is the far side of the
          disk: its light, bent by gravity, goes around the black hole before reaching the camera. To get it right, the
          studio Double Negative and the physicist Kip Thorne wrote a program that follows beams of light around a
          spinning black hole. It led to a scientific paper, published in 2015.
        </p>
        <p>
          This site uses the same principle, one ray per pixel, inside your browser. You can{" "}
          <Link href={`${pagePath("creator", "en")}?m=1e8&a=0.6&i=6&t=4500&v=0`}>open a black hole set up like the film's</Link>{" "}
          and orbit around it.
        </p>
      </Claim>

      <Claim id="disk" locale="en">
        <p>
          In the film, the disk has the same hue everywhere. In reality one side rushes towards us at more than half the
          speed of light: it would look much brighter and bluer, the other side darker and redder. The authors computed
          this, then removed it, to keep the image readable and beautiful. Move the slider to see the difference.
        </p>
        <FilmComparison />
        <p>
          Two other choices appear in their paper. The spin used for the images is moderate, 60% of the maximum, a visual
          choice, although the story requires a much faster one. At full speed the shadow would shift and flatten on one
          side. And lens flare was added, as if the scene were shot with a real camera.
        </p>
      </Claim>

      <Claim id="time" locale="en">
        <p>
          On Miller's planet, one hour lasts seven years for the rest of the Universe. Time does slow down near a black
          hole, but such a gap, a factor of 61,000, takes extreme conditions. Around a non-spinning black hole, the best
          stable orbit only gives a factor of 1.4. At 99.8% of the maximum spin, it reaches 11.
        </p>
        <MillerClock />
        <Plain locale="en">
          The deeper you go near a black hole, the slower time runs. It is not just an impression: on your return, your
          children could be older than you.
        </Plain>
        <p>
          To get to seven years, our calculation gives a spin below the maximum by only about one part in a hundred
          trillion. Nothing in the equations forbids it, but no natural mechanism is known to push a black hole that far.
        </p>
        <DeepDive title="The calculation">
          <Eq caption="Time elapsed far away per unit of time lived on the circular orbit of radius r (in units of GM/c²); a is the spin, between 0 and 1.">
            Δt / Δτ = (1 + a r<sup>−3/2</sup>) / √(1 − 3/r + 2a r<sup>−3/2</sup>)
          </Eq>
          <p>
            We take the last stable orbit, which moves towards the horizon as a approaches 1. Seven years are 61,362
            hours. The two sides match for 1 − a ≈ 1.3 × 10⁻¹⁴. By comparison, a gas disk can hardly spin a black hole up
            beyond a = 0.998, because the radiation it swallows slows it down.
          </p>
        </DeepDive>
      </Claim>

      <Claim id="planet" locale="en">
        <p>
          This is the most debated point. The heavier a black hole, the gentler the tides near its horizon: that is why
          Kip Thorne gives Gargantua 100 million solar masses. Even so, the planet would be strongly stretched, and some
          physicists doubt it would survive. The film's giant waves are inspired by those tides. As for heat, an ordinary
          quasar disk would burn everything: Gargantua's is assumed to be exceptionally cool and quiet.
        </p>
      </Claim>

      <Claim id="tesseract" locale="en">
        <p>
          The wormhole near Saturn is a known solution of Einstein's equations, but keeping it open would take matter with
          negative energy that nobody knows how to make in useful amounts. Its appearance, a ball showing another sky, is
          correctly computed though: <Link href={pagePath("whiteHoles", "en")}>cross one here</Link>.
        </p>
        <p>
          The tesseract, at the heart of Gargantua, is openly artistic licence. Nobody knows what happens at the centre of
          a black hole. What relativity predicts up to that point is told in{" "}
          <Link href={pagePath("fallingIn", "en")}>falling into a black hole</Link>.
        </p>
      </Claim>
    </>
  );
}

export default function InterstellarPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="interstellar"
      locale={locale}
      kicker={fr ? "Cinéma" : "Cinema"}
      intro={
        fr
          ? "Interstellar a donné au grand public sa première image crédible d'un trou noir. Un futur prix Nobel y a veillé. Voici ce qui est exact, ce qui a été arrangé pour l'écran et ce qui relève de la fiction."
          : "Interstellar gave the public its first credible picture of a black hole, with a future Nobel laureate watching over it. Here is what is accurate, what was adjusted for the screen, and what is fiction."
      }
      readingMinutes={6}
      faqs={FAQS[locale]}
      externalSources={[
        OBSERVATION_SOURCES.interstellarPaper,
        {
          label: "Space.com, excerpt of Kip Thorne's book The Science of Interstellar (2014)",
          url: "https://space.com/28077-science-of-interstellar-book-excerpt.html",
        },
        {
          label: "American Institute of Physics, Inside Science: were critics too harsh with Interstellar's science?",
          url: "https://www.aip.org/inside-science/were-online-critics-too-harsh-with-interstellars-science",
        },
        {
          label: "Schnittman (2019), Life on Miller's Planet: The Habitable Zone Around Supermassive Black Holes",
          url: "https://arxiv.org/abs/1910.00940",
        },
        {
          label: "Bardeen, Press & Teukolsky (1972), Rotating Black Holes, The Astrophysical Journal 178, 347",
          url: "https://doi.org/10.1086/151796",
        },
      ]}
      related={["creator", "whiteHoles", "fallingIn", "blackHoles"]}
    >
      {fr ? <French /> : <English />}
    </TopicLayout>
  );
}
