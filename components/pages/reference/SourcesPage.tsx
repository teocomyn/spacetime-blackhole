import TopicLayout from "@/components/topic/TopicLayout";
import MediaBadge from "@/components/topic/MediaBadge";
import type { Locale } from "@/context/AppContext";
import { BIBLIOGRAPHY, OBSERVATION_SOURCES } from "@/lib/content";
import { ISSUES_URL } from "@/lib/ui";

export default function SourcesPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="sources"
      locale={locale}
      kicker={fr ? "Méthode" : "Method"}
      intro={
        fr
          ? "Ce site vulgarise, mais ne simplifie pas au point de déformer. Voici d'où viennent les chiffres, comment ils sont vérifiés et ce qui, à l'écran, est réel ou illustré."
          : "This site popularises without simplifying to the point of distortion. Here is where the numbers come from, how they are checked, and what on screen is real or illustrated."
      }
      related={["glossary", "teachers", "blackHoles", "paradox"]}
    >
      <h2>{fr ? "Comment les faits sont vérifiés" : "How facts are checked"}</h2>
      <ul>
        <li>
          {fr
            ? "Chaque chiffre d'observation renvoie à un article publié ou à une source institutionnelle (NASA, ESO, collaborations EHT, LIGO et Virgo, satellite Gaia)."
            : "Every observational figure points to a published paper or an institutional source (NASA, ESO, the EHT, LIGO and Virgo collaborations, the Gaia satellite)."}
        </li>
        <li>
          {fr
            ? "Les valeurs calculées (rayons, températures, durées) utilisent les constantes CODATA 2018 et sont contrôlées sur des cas connus, comme les 2,95 km de rayon d'un trou noir d'une masse solaire."
            : "Computed values (radii, temperatures, durations) use CODATA 2018 constants and are checked against known cases, such as the 2.95 km radius of a one-solar-mass black hole."}
        </li>
        <li>
          {fr
            ? "Quand une valeur est incertaine ou débattue, elle est présentée avec sa fourchette, et les hypothèses sont formulées au conditionnel."
            : "When a value is uncertain or debated, it is given with its range, and hypotheses are phrased as such."}
        </li>
      </ul>

      <h2>{fr ? "Réel, calculé ou illustré" : "Real, computed or illustrated"}</h2>
      <div className="not-prose my-6 space-y-4 text-sm leading-relaxed text-text-secondary">
        <p className="flex flex-wrap items-center gap-3">
          <MediaBadge kind="real" locale={locale} />
          {fr
            ? "Les images de M87* et de Sgr A* sont celles de l'Event Horizon Telescope, publiées par l'ESO sous licence CC BY 4.0 (crédit : EHT Collaboration), affichées sans modification."
            : "The images of M87* and Sgr A* are the Event Horizon Telescope's, published by ESO under CC BY 4.0 (credit: EHT Collaboration), shown unmodified."}
        </p>
        <p className="flex flex-wrap items-center gap-3">
          <MediaBadge kind="artistic" locale={locale} />
          {fr
            ? "Le tissu de l'espace, les molécules, le pont entre deux régions et l'horizon couvert de bits sont des illustrations animées : elles rendent une idée visible, sans être des images réelles ni des simulations exactes. Les trous noirs entourés d'un disque, eux, sont calculés rayon par rayon."
            : "The fabric of space, the molecules, the bridge between two regions and the horizon covered in bits are animated illustrations: they make an idea visible, without being real images or exact simulations. The black holes surrounded by a disc, however, are computed ray by ray."}
        </p>
        <p className="flex flex-wrap items-center gap-3">
          <MediaBadge kind="synthesized" locale={locale} />
          {fr
            ? "Le « chirp » de GW150914 est calculé dans votre navigateur à partir d'un modèle simplifié. Les enregistrements officiels sont disponibles auprès du Gravitational Wave Open Science Center."
            : "The GW150914 chirp is computed in your browser from a simplified model. Official recordings are available from the Gravitational Wave Open Science Center."}
        </p>
        <p>
          {fr
            ? "Les trous noirs en 3D suivent la trajectoire réelle des rayons lumineux, autour d'un trou noir sans rotation (Schwarzschild) ou en rotation (Kerr) ; les couleurs, le contraste et la texture du disque sont stylisés, et les jets sont une illustration. Pour deux trous noirs qui fusionnent, les déviations sont simplement additionnées, une approximation. Le trou de ver est celui d'Ellis, une solution mathématique. Le réseau de liens que l'on coupe dans le laboratoire est une métaphore pédagogique, pas un calcul physique."
            : "The 3D black holes follow the real paths of light rays, around a non-spinning (Schwarzschild) or spinning (Kerr) black hole; the disk's colours, contrast and texture are stylised, and the jets are an illustration. For two merging black holes, the deflections are simply added up, an approximation. The wormhole is the Ellis one, a mathematical solution. The network of links you cut in the lab is a teaching metaphor, not a physics calculation."}
        </p>
      </div>

      <h2>{fr ? "Relecture scientifique" : "Scientific review"}</h2>
      <p>
        {fr
          ? "Ce site est un projet de vulgarisation indépendant. Il n'a pas encore été relu par un physicien professionnel. Si vous êtes chercheuse ou chercheur et souhaitez le relire, ou si vous repérez une erreur, "
          : "This site is an independent popular-science project. It has not yet been reviewed by a professional physicist. If you are a researcher willing to review it, or if you spot a mistake, "}
        <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
          {fr ? "ouvrez un ticket sur GitHub" : "open an issue on GitHub"}
        </a>
        {fr ? " : chaque correction sera vérifiée et créditée sur cette page." : ": every correction will be checked and credited on this page."}
      </p>

      <h2>{fr ? "Articles fondateurs" : "Foundational papers"}</h2>
      <ul className="not-prose breakout border-t border-white/15">
        {[...BIBLIOGRAPHY].sort((a, b) => Number(a.year) - Number(b.year)).map((item) => (
          <li key={item.id} className="border-b border-white/15">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid gap-x-8 gap-y-1 py-6 transition-colors hover:bg-white/[0.04] sm:grid-cols-[7rem_1fr] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              <span className="font-sans text-3xl font-extralight tracking-[-0.04em] text-white/70">{item.year}</span>
              <span>
                <span className="block font-sans text-xl font-light leading-snug tracking-[-0.015em] text-white">{item.title}</span>
                <span className="mt-1 block text-sm text-text-muted">
                  {item.authors}, {item.venue}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <h2>{fr ? "Observations et données" : "Observations and data"}</h2>
      <ul className="not-prose breakout border-t border-white/15">
        {Object.values(OBSERVATION_SOURCES).map((item) => (
          <li key={item.url} className="border-b border-white/15">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block py-4 text-base text-white/85 transition-colors hover:bg-white/[0.04] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>

      <h2>{fr ? "Crédits techniques" : "Technical credits"}</h2>
      <p>
        {fr
          ? "Police Inter (SIL Open Font License), rendu 3D écrit pour ce site en WebGL2, sans bibliothèque 3D, quelques animations avec Framer Motion. Le code source est public sur GitHub."
          : "Inter typeface (SIL Open Font License), 3D rendering written for this site in WebGL2, with no 3D library, and a few animations with Framer Motion. The source code is public on GitHub."}
      </p>
    </TopicLayout>
  );
}
