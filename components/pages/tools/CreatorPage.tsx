import Link from "next/link";
import TopicLayout from "@/components/topic/TopicLayout";
import DeepDive from "@/components/topic/DeepDive";
import Eq from "@/components/topic/Eq";
import BlackHoleCreator from "@/components/tools/BlackHoleCreator";
import type { Locale } from "@/context/AppContext";
import { pagePath } from "@/lib/routes";

const FAQS = {
  fr: [
    {
      q: "Cette image est-elle réaliste ?",
      a: "La trajectoire de la lumière l'est : chaque pixel suit un rayon courbé par un trou noir en rotation, selon la solution de Kerr. Le disque est un modèle simplifié, plat et opaque par endroits, dont vous choisissez la couleur. Les jets sont une illustration.",
    },
    {
      q: "Pourquoi le disque est-il plus brillant d'un côté ?",
      a: "Le gaz tourne à une fraction importante de la vitesse de la lumière. Du côté qui vient vers nous, sa lumière est renforcée et bleuie ; de l'autre, elle est affaiblie et rougie. C'est l'effet Doppler relativiste.",
    },
    {
      q: "Que change la rotation du trou noir ?",
      a: "Elle entraîne l'espace avec elle. L'horizon rétrécit, le disque peut s'approcher beaucoup plus près et l'ombre se décale et s'aplatit d'un côté. Le maximum réglable ici est 99,8 % : c'est la limite calculée par Kip Thorne pour un trou noir nourri par un disque.",
    },
    {
      q: "Puis-je utiliser les images que je crée ?",
      a: "Oui, librement, y compris en classe ou dans un exposé. Mentionner l'adresse du site aide d'autres curieux à le trouver.",
    },
  ],
  en: [
    {
      q: "Is this image realistic?",
      a: "The path of light is: each pixel follows a ray bent by a spinning black hole, using the Kerr solution. The disk is a simplified model, flat and partly opaque, whose colour you choose. The jets are an illustration.",
    },
    {
      q: "Why is one side of the disk brighter?",
      a: "The gas orbits at a large fraction of the speed of light. On the side moving towards us its light is boosted and bluer; on the other side it is dimmed and redder. This is the relativistic Doppler effect.",
    },
    {
      q: "What does the black hole's spin change?",
      a: "It drags space along with it. The horizon shrinks, the disk can come much closer, and the shadow shifts and flattens on one side. The maximum here is 99.8%: the limit computed by Kip Thorne for a black hole fed by a disk.",
    },
    {
      q: "Can I use the images I create?",
      a: "Yes, freely, including in class or in a presentation. Mentioning the site's address helps other curious people find it.",
    },
  ],
} as const;

export default function CreatorPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="creator"
      locale={locale}
      kicker={fr ? "[ créer ]" : "[ create ]"}
      intro={
        fr
          ? "Choisissez une masse, faites-le tourner, allumez son disque. Votre trou noir est calculé en direct, rayon par rayon, et tient dans un lien à partager."
          : "Pick a mass, make it spin, light up its disk. Your black hole is computed live, ray by ray, and fits in a link you can share."
      }
      faqs={FAQS[locale]}
      externalSources={[
        {
          label: "Kerr (1963), Gravitational Field of a Spinning Mass, Physical Review Letters 11, 237",
          url: "https://doi.org/10.1103/PhysRevLett.11.237",
        },
        {
          label: "Bardeen, Press & Teukolsky (1972), Rotating Black Holes, The Astrophysical Journal 178, 347",
          url: "https://doi.org/10.1086/151796",
        },
        {
          label: "Thorne (1974), Disk-Accretion onto a Black Hole. II, The Astrophysical Journal 191, 507",
          url: "https://doi.org/10.1086/152991",
        },
      ]}
      related={["interstellar", "calculator", "fallingIn", "teachers"]}
      wide
    >
      <BlackHoleCreator />
      <h2>{fr ? "Ce que vous voyez" : "What you are looking at"}</h2>
      <p>
        {fr
          ? "Votre carte graphique remonte le trajet de la lumière, pixel par pixel, dans l'espace-temps courbé par le trou noir. L'arche au-dessus du disque est sa face arrière, dont la lumière passe par-dessus le trou noir avant d'arriver jusqu'à vous. Le fin cercle lumineux au bord de l'ombre est fait de lumière qui a tourné autour avant de s'échapper."
          : "Your graphics card traces light backwards, pixel by pixel, through the spacetime curved by the black hole. The arch above the disk is its far side, whose light passes over the black hole before reaching you. The thin bright circle at the edge of the shadow is made of light that circled around before escaping."}
      </p>
      <p>
        {fr
          ? "La masse ne change pas l'image : à distance égale en rayons, un trou noir de 10 masses solaires et un autre de 10 milliards se ressemblent trait pour trait. Elle change en revanche la taille, les durées et la température, affichées sous l'image."
          : "Mass does not change the picture: at the same distance measured in radii, a 10-solar-mass black hole and a 10-billion one look exactly alike. It does change the size, the durations and the temperature shown below the image."}
      </p>
      <DeepDive title={fr ? "Les formules" : "The formulas"}>
        <Eq caption={fr ? "Rayon de l'horizon, a étant la rotation entre 0 et 1" : "Horizon radius, with a the spin between 0 and 1"}>
          r<sub>+</sub> = (GM / c²) (1 + √(1 − a²))
        </Eq>
        <Eq caption={fr ? "Durée d'une orbite circulaire de rayon r (en unités GM/c²), vue de loin" : "Duration of a circular orbit of radius r (in units of GM/c²), seen from far away"}>
          T = 2π (GM / c³) (r<sup>3/2</sup> + a)
        </Eq>
        <Eq caption={fr ? "Temps écoulé au loin pour une durée vécue sur cette orbite" : "Time elapsed far away per unit of time lived on that orbit"}>
          Δt / Δτ = (1 + a r<sup>−3/2</sup>) / √(1 − 3/r + 2a r<sup>−3/2</sup>)
        </Eq>
        <p>
          {fr
            ? "La dernière orbite stable passe de 6 rayons gravitationnels sans rotation à 1,24 pour une rotation de 99,8 %. Le bord intérieur du disque suit cette limite. L'image adoucit le contraste réel entre les deux côtés du disque, bien plus fort que ce qu'un écran peut montrer."
            : "The last stable orbit goes from 6 gravitational radii with no spin to 1.24 at 99.8% spin. The disk's inner edge follows this limit. The picture softens the real contrast between the two sides of the disk, far stronger than a screen can show."}
        </p>
      </DeepDive>
      <p>
        {fr ? "Pour un trou noir sans rotation et plus de grandeurs, utilisez le " : "For a non-spinning black hole and more quantities, use the "}
        <Link href={pagePath("calculator", locale)}>{fr ? "calculateur" : "calculator"}</Link>.
      </p>
    </TopicLayout>
  );
}
