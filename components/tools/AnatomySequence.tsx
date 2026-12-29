"use client";

import dynamic from "next/dynamic";
import { Panel, PanelHeading, PanelNote, PanelText } from "@/components/cinematic/Panel";
import Sequence, { Statement } from "@/components/cinematic/Sequence";
import { useApp } from "@/context/AppContext";

const AnatomyScene = dynamic(() => import("@/components/blackhole/AnatomyScene"), { ssr: false });

const CUES = {
  opening: [-0.1, 0, 0.07, 0.11],
  disk: [0.15, 0.19, 0.28, 0.31],
  ring: [0.34, 0.38, 0.47, 0.5],
  horizon: [0.53, 0.57, 0.65, 0.68],
  jets: [0.71, 0.75, 0.82, 0.85],
  centre: [0.9, 0.94, 2, 3],
} as const;

const TEXT = {
  fr: {
    opening: "Un trou noir, pièce par pièce.",
    openingSub: "Descendez : chaque partie s'éclaire à son tour.",
    parts: [
      { cue: "disk", side: "left", tone: "text-[#ffb347]", label: "Le disque", title: "Le feu.", text: "Le gaz attiré ne tombe pas tout droit. Il tourne de plus en plus vite, se frotte à lui-même et chauffe jusqu'à émettre des rayons X. C'est lui que l'on voit briller, jamais le trou noir.", note: "Le côté qui fonce vers nous paraît plus brillant que l'autre." },
      { cue: "ring", side: "right", tone: "text-white", label: "L'anneau de photons", title: "La lumière en orbite.", text: "Tout près, la gravité courbe tellement la lumière qu'elle peut tourner autour du trou noir. Ce cercle très fin est fait de rayons qui ont contourné le trou noir avant de nous parvenir.", note: "Cela se produit à 1,5 fois le rayon de l'horizon, pour un trou noir sans rotation." },
      { cue: "horizon", side: "left", tone: "text-accent-blue", label: "L'horizon", title: "Le point de non‑retour.", text: "Il n'y a rien à toucher ici, ni sol ni mur. C'est une limite : juste avant, une fusée assez puissante peut repartir. Juste après, il faudrait dépasser la vitesse de la lumière.", note: "La tache noire paraît environ 2,6 fois plus large que l'horizon : elle comprend aussi la lumière capturée juste autour." },
      { cue: "jets", side: "right", tone: "text-[#8ab4ff]", label: "Les jets", title: "Ce qui s'échappe.", text: "Une partie du gaz n'entre jamais. Certains trous noirs la projettent par leurs deux pôles, à une vitesse proche de celle de la lumière, sur des milliers d'années-lumière.", note: "Les jets sont dessinés, pas calculés. Tous les trous noirs n'en ont pas." },
    ],
    centre: "Et au centre ?",
    centreSub: "La relativité y prévoit une densité infinie : la singularité. Roger Penrose a montré en 1965 qu'elle est inévitable dans un effondrement. C'est surtout le signe que la théorie s'arrête là, et qu'il en faut une autre.",
  },
  en: {
    opening: "A black hole, piece by piece.",
    openingSub: "Scroll down: each part lights up in turn.",
    parts: [
      { cue: "disk", side: "left", tone: "text-[#ffb347]", label: "The disk", title: "Fire.", text: "Infalling gas does not drop straight in. It swirls faster and faster, rubs against itself and heats up until it emits X-rays. That gas is what you see shining, never the black hole.", note: "The side rushing towards us looks brighter than the other." },
      { cue: "ring", side: "right", tone: "text-white", label: "The photon ring", title: "Light in orbit.", text: "Very close in, gravity bends light so much that it can circle the black hole. This thin ring is made of rays that went around the black hole before reaching us.", note: "This happens at 1.5 times the horizon radius, for a black hole that does not spin." },
      { cue: "horizon", side: "left", tone: "text-accent-blue", label: "The horizon", title: "The point of no return.", text: "There is nothing to touch here, no ground and no wall. It is a limit: just before it, a powerful enough rocket can still leave. Just after it, you would have to outrun light.", note: "The dark patch looks about 2.6 times wider than the horizon: it also includes the light captured just around it." },
      { cue: "jets", side: "right", tone: "text-[#8ab4ff]", label: "The jets", title: "What gets away.", text: "Some of the gas never goes in. Certain black holes fire it out from both poles at close to the speed of light, across thousands of light-years.", note: "The jets are drawn, not computed. Not every black hole has them." },
    ],
    centre: "And at the centre?",
    centreSub: "Relativity predicts infinite density there: the singularity. In 1965 Roger Penrose showed that it is unavoidable in a collapse. Above all, it is a sign that the theory stops there and another one is needed.",
  },
} as const;

export default function AnatomySequence() {
  const { locale } = useApp();
  const t = TEXT[locale];
  return (
    <Sequence
      screens={6.5}
      cues={CUES}
      Scene={AnatomyScene}
      still="blackHoles"
      kind="computed"
      text={
        <dl className="grid gap-8 sm:grid-cols-2">
          {t.parts.map((part) => (
            <div key={part.cue}>
              <dt className="font-sans text-2xl font-light text-white">{part.label}</dt>
              <dd className="mt-2 leading-relaxed text-text-secondary">
                {part.text} {part.note}
              </dd>
            </div>
          ))}
          <div>
            <dt className="font-sans text-2xl font-light text-white">{t.centre}</dt>
            <dd className="mt-2 leading-relaxed text-text-secondary">{t.centreSub}</dd>
          </div>
        </dl>
      }
    >
      <Statement cue="opening" title={t.opening}>
        {t.openingSub}
      </Statement>
      {t.parts.map((part) => (
        <Panel key={part.cue} cue={part.cue} side={part.side}>
          <div aria-hidden="true">
            <PanelHeading label={part.label} title={part.title} tone={part.tone} />
            <PanelText>{part.text}</PanelText>
            <div className="mt-3">
              <PanelNote>{part.note}</PanelNote>
            </div>
          </div>
        </Panel>
      ))}
      <Statement cue="centre" title={t.centre} place="center">
        {t.centreSub}
      </Statement>
    </Sequence>
  );
}
