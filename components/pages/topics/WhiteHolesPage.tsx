import Link from "next/link";
import TopicLayout from "@/components/topic/TopicLayout";
import DeepDive from "@/components/topic/DeepDive";
import Eq from "@/components/topic/Eq";
import WormholeTravel from "@/components/tools/WormholeTravel";
import TimeReversal from "@/components/tools/TimeReversal";
import Cards from "@/components/topic/Cards";
import Plain from "@/components/topic/Plain";
import type { Locale } from "@/context/AppContext";
import { pagePath } from "@/lib/routes";

const FAQS = {
  fr: [
    {
      q: "A-t-on déjà observé un trou blanc ?",
      a: "Non. Aucune observation n'en a révélé, et l'on ne connaît pas de processus capable d'en former un à partir d'une étoile. Les trous blancs restent une solution mathématique et une piste de recherche en gravité quantique.",
    },
    {
      q: "Un trou noir mène-t-il à un trou blanc ?",
      a: "Dans la solution mathématique d'un trou noir éternel, oui, mais le passage se referme avant que quoi que ce soit puisse le traverser. Un trou noir né d'une étoile n'a pas cette partie-là. Certains physiciens étudient l'idée qu'un trou noir se change en trou blanc à la fin de sa vie.",
    },
    {
      q: "Peut-on voyager dans un trou de ver ?",
      a: "Rien ne le permet aujourd'hui. Pour rester ouvert, il lui faudrait une matière à énergie négative, qu'on ne sait pas produire en quantité utile. Et les modèles les plus sérieux ne donnent aucun raccourci : passer par le trou de ver y prend plus de temps que par l'extérieur.",
    },
    {
      q: "Quelle différence entre un trou noir et un trou de ver ?",
      a: "Un trou noir a un horizon : on y entre sans pouvoir en ressortir. Un trou de ver traversable n'en a pas : c'est un tunnel entre deux régions de l'espace, praticable dans les deux sens.",
    },
  ],
  en: [
    {
      q: "Has a white hole ever been observed?",
      a: "No. No observation has revealed one, and no process is known that could form one from a star. White holes remain a mathematical solution and a research lead in quantum gravity.",
    },
    {
      q: "Does a black hole lead to a white hole?",
      a: "In the mathematical solution for an eternal black hole, yes, but the passage closes before anything can cross it. A black hole born from a star lacks that part. Some physicists study the idea that a black hole turns into a white hole at the end of its life.",
    },
    {
      q: "Can we travel through a wormhole?",
      a: "Nothing allows it today. To stay open it would need matter with negative energy, which nobody can make in useful amounts. And the most serious models offer no shortcut: going through the wormhole takes longer than going around.",
    },
    {
      q: "What is the difference between a black hole and a wormhole?",
      a: "A black hole has a horizon: you go in and cannot come out. A traversable wormhole has none: it is a tunnel between two regions of space, open both ways.",
    },
  ],
} as const;

function French() {
  return (
    <>
      <h2>Le trou blanc : un trou noir à l'envers</h2>
      <p>
        Les équations d'Einstein fonctionnent aussi bien si l'on inverse le sens du temps. Retournez le film d'un trou
        noir : au lieu d'un horizon qu'on ne peut que franchir vers l'intérieur, vous obtenez un horizon qu'on ne peut que
        quitter. Rien n'y entre, tout en sort. Le physicien Igor Novikov en propose l'idée en 1964.
      </p>
      <TimeReversal />
      <Plain locale="fr">
        Filmez un verre qui se brise, puis passez le film à l'envers. Aucune loi de la physique n'interdit aux morceaux de
        se recoller. Pourtant, personne ne l'a jamais vu. Un trou blanc, c'est pareil.
      </Plain>
      <p>
        Une solution mathématique n'est pas une prédiction. Un trou noir naît d'une étoile qui s'effondre ; l'inverse
        voudrait qu'un objet surgisse sans passé, puis se transforme en étoile, ce que la croissance du désordre rend
        extraordinairement improbable. Les calculs suggèrent de plus qu'un trou blanc serait instable : la moindre
        matière alentour suffirait à le changer en trou noir. Aucun n'a jamais été observé.
      </p>
      <h3>Une piste : la dernière vie des trous noirs</h3>
      <p>
        L'idée revient pourtant par la gravité quantique. En 2014, Hal Haggard et Carlo Rovelli proposent que la matière
        tombée au centre d'un trou noir finisse par rebondir et ressortir par un trou blanc. Vu de l'extérieur, le rebond
        prendrait un temps immense, car le temps y est très ralenti. C'est une hypothèse, sans confirmation à ce jour, qui
        offrirait une issue au <Link href={pagePath("paradox", "fr")}>paradoxe de l'information</Link>.
      </p>

      <h2>Le trou de ver : un tunnel dans l'espace-temps</h2>
      <Cards
        columns={3}
        items={[
          { detail: "1935", title: "Un pont", text: "Albert Einstein et Nathan Rosen remarquent qu'un trou noir éternel relie deux régions de l'espace par un pont." },
          { detail: "1962", title: "Infranchissable", text: "Robert Fuller et John Wheeler montrent que ce pont se pince si vite que même la lumière n'a pas le temps de le traverser." },
          { detail: "1988", title: "Un passage, sur le papier", text: "Michael Morris et Kip Thorne décrivent enfin un trou de ver que l'on pourrait emprunter." },
        ]}
      />
      <p>
        À quoi ressemblerait-il ? Pas à un entonnoir, comme sur les dessins, mais à une boule : son entrée se présente de
        la même façon sous tous les angles. À l'intérieur, on voit le ciel de l'autre côté, tout entier et déformé.
      </p>
      <WormholeTravel />
      <DeepDive title="La métrique derrière l'image">
        <Eq caption="Trou de ver d'Ellis : l est la distance parcourue le long du tunnel, négative d'un côté et positive de l'autre, et b₀ le rayon de la gorge.">
          ds² = −c²dt² + dl² + (b₀² + l²)(dθ² + sin²θ dφ²)
        </Eq>
        <p>
          La circonférence passe par un minimum, 2πb₀, à la gorge l = 0, puis augmente de nouveau : on débouche ailleurs.
          Le temps s'y écoule partout au même rythme et il n'y a pas d'horizon. Un rayon lumineux traverse si son
          paramètre d'impact est inférieur à b₀ ; sinon, il fait demi-tour. C'est ce qui dessine le bord de la boule.
        </p>
      </DeepDive>

      <h2>Le prix à payer : une matière exotique</h2>
      <p>
        Pour empêcher la gorge de se refermer, Morris et Thorne montrent qu'il faut une matière qui repousse au lieu
        d'attirer, avec une énergie négative. La physique quantique en autorise de toutes petites quantités, dans l'effet
        Casimir par exemple, mais rien qui permette d'ouvrir une porte.
      </p>
      <p>
        Depuis 2016, des théoriciens savent construire sur le papier des trous de ver traversables sans tricher avec les
        lois connues : celui de Ping Gao, Daniel Jafferis et Aron Wall, puis celui de Juan Maldacena, Alexey Milekhin et
        Fedor Popov. Ils ont une propriété commune qui plaît à la relativité et déçoit les romanciers : le trajet par le
        tunnel est toujours plus long que par l'extérieur.
      </p>

      <h2>Et le « trou de ver » dans un ordinateur quantique ?</h2>
      <p>
        En 2022, une expérience sur neuf qubits a été présentée comme la création d'un trou de ver. Il s'agissait de la
        simulation d'un modèle mathématique, pas d'un tunnel dans l'espace, et d'autres chercheurs ont contesté dès 2023
        que le signal observé corresponde bien à ce modèle.
      </p>
      <p>
        Le lien entre intrication et trous de ver est en revanche une idée centrale de la recherche actuelle : la
        conjecture ER = EPR suggère que deux particules intriquées sont reliées par une forme de pont. C'est le fil de{" "}
        <Link href={pagePath("home", "fr")}>l'expérience principale de ce site</Link>.
      </p>
    </>
  );
}

function English() {
  return (
    <>
      <h2>The white hole: a black hole in reverse</h2>
      <p>
        Einstein's equations work just as well if you reverse the direction of time. Play the film of a black hole
        backwards: instead of a horizon you can only cross inwards, you get one you can only leave. Nothing goes in,
        everything comes out. The physicist Igor Novikov proposed the idea in 1964.
      </p>
      <TimeReversal />
      <Plain locale="en">
        Film a glass shattering, then play it backwards. No law of physics forbids the pieces from coming back together.
        Yet nobody has ever seen it happen. A white hole is just like that.
      </Plain>
      <p>
        A mathematical solution is not a prediction. A black hole is born from a collapsing star; the reverse would need
        an object to appear with no past, then turn into a star, which the growth of disorder makes extraordinarily
        unlikely. Calculations also suggest a white hole would be unstable: the slightest matter around it would turn it
        into a black hole. None has ever been observed.
      </p>
      <h3>A lead: the last life of black holes</h3>
      <p>
        The idea nevertheless returns through quantum gravity. In 2014, Hal Haggard and Carlo Rovelli proposed that matter
        fallen to the centre of a black hole eventually bounces and comes out through a white hole. Seen from outside, the
        bounce would take an immense time, because time there is so slowed down. This is a hypothesis with no confirmation
        so far, and it would offer a way out of the{" "}
        <Link href={pagePath("paradox", "en")}>information paradox</Link>.
      </p>

      <h2>The wormhole: a tunnel through spacetime</h2>
      <Cards
        columns={3}
        items={[
          { detail: "1935", title: "A bridge", text: "Albert Einstein and Nathan Rosen notice that an eternal black hole connects two regions of space by a bridge." },
          { detail: "1962", title: "Impassable", text: "Robert Fuller and John Wheeler show that this bridge pinches off so fast that not even light has time to cross." },
          { detail: "1988", title: "A way through, on paper", text: "Michael Morris and Kip Thorne finally describe a wormhole one could travel through." },
        ]}
      />
      <p>
        What would it look like? Not a funnel, as in drawings, but a ball: its entrance looks the same from every angle.
        Inside, you see the sky of the other side, whole and distorted.
      </p>
      <WormholeTravel />
      <DeepDive title="The metric behind the picture">
        <Eq caption="Ellis wormhole: l is the distance travelled along the tunnel, negative on one side and positive on the other, and b₀ is the throat radius.">
          ds² = −c²dt² + dl² + (b₀² + l²)(dθ² + sin²θ dφ²)
        </Eq>
        <p>
          The circumference reaches a minimum, 2πb₀, at the throat l = 0, then grows again: you come out somewhere else.
          Time flows at the same rate everywhere and there is no horizon. A light ray goes through if its impact parameter
          is below b₀; otherwise it turns back. That is what draws the edge of the ball.
        </p>
      </DeepDive>

      <h2>The price: exotic matter</h2>
      <p>
        To keep the throat from closing, Morris and Thorne showed that you need matter that repels instead of attracting,
        with negative energy. Quantum physics allows tiny amounts of it, in the Casimir effect for example, but nothing
        that could open a door.
      </p>
      <p>
        Since 2016, theorists have known how to build traversable wormholes on paper without breaking known laws: that of
        Ping Gao, Daniel Jafferis and Aron Wall, then that of Juan Maldacena, Alexey Milekhin and Fedor Popov. They share a
        property that pleases relativity and disappoints novelists: the trip through the tunnel always takes longer than
        going around.
      </p>

      <h2>What about the "wormhole" in a quantum computer?</h2>
      <p>
        In 2022, an experiment on nine qubits was presented as the creation of a wormhole. It was the simulation of a
        mathematical model, not a tunnel in space, and in 2023 other researchers disputed that the observed signal matched
        that model at all.
      </p>
      <p>
        The link between entanglement and wormholes, on the other hand, is a central idea of current research: the ER = EPR
        conjecture suggests that two entangled particles are connected by a kind of bridge. That is the thread of{" "}
        <Link href={pagePath("home", "en")}>this site's main experience</Link>.
      </p>
    </>
  );
}

export default function WhiteHolesPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="whiteHoles"
      locale={locale}
      kicker={fr ? "Hypothèses" : "Hypotheses"}
      intro={
        fr
          ? "Les équations qui décrivent les trous noirs en contiennent aussi l'inverse, et des tunnels entre deux régions de l'espace. Personne n'en a jamais vu. Voici ce que la physique en dit, et à quoi ressemblerait la traversée."
          : "The equations that describe black holes also contain their opposite, and tunnels between two regions of space. Nobody has ever seen one. Here is what physics says about them, and what crossing one would look like."
      }
      readingMinutes={7}
      faqs={FAQS[locale]}
      sources={["maldacena-susskind-2013"]}
      externalSources={[
        {
          label: "Haggard & Rovelli (2015), Quantum-gravity effects outside the horizon spark black to white hole tunneling, PRD 92, 104020",
          url: "https://arxiv.org/abs/1407.0989",
        },
        {
          label: "Bianchi et al. (2018), White holes as remnants: a surprising scenario for the end of a black hole",
          url: "https://arxiv.org/abs/1802.04264",
        },
        {
          label: "Einstein & Rosen (1935), The Particle Problem in the General Theory of Relativity, Physical Review 48, 73",
          url: "https://doi.org/10.1103/PhysRev.48.73",
        },
        {
          label: "Fuller & Wheeler (1962), Causality and Multiply Connected Space-Time, Physical Review 128, 919",
          url: "https://doi.org/10.1103/PhysRev.128.919",
        },
        {
          label: "Morris & Thorne (1988), Wormholes in spacetime and their use for interstellar travel, American Journal of Physics 56, 395",
          url: "https://doi.org/10.1119/1.15620",
        },
        {
          label: "Gao, Jafferis & Wall (2017), Traversable Wormholes via a Double Trace Deformation, JHEP 12, 151",
          url: "https://arxiv.org/abs/1608.05687",
        },
        {
          label: "Maldacena, Milekhin & Popov (2018), Traversable wormholes in four dimensions",
          url: "https://arxiv.org/abs/1807.04726",
        },
        {
          label: "Kobrin, Schuster & Yao (2023), Comment on “Traversable wormhole dynamics on a quantum processor”",
          url: "https://arxiv.org/abs/2302.07897",
        },
      ]}
      related={["interstellar", "paradox", "fallingIn", "blackHoles"]}
    >
      {fr ? <French /> : <English />}
    </TopicLayout>
  );
}
