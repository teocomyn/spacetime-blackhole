import MediaBadge from "@/components/topic/MediaBadge";
import type { Locale } from "@/context/AppContext";

/** Vignette d'un trou noir connu, calculée par le moteur du site avec les réglages du laboratoire. */
export default function HoleFigure({ name, locale }: { name: string; locale: Locale }) {
  return (
    <div className="relative aspect-[16/10] bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/renders/trous/${name}.webp`} alt="" width={800} height={500} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      <MediaBadge kind="rendered" locale={locale} className="absolute bottom-3 left-3" />
    </div>
  );
}

/** Disque noir cerclé de lumière, pour comparer des familles. `size` : diamètre en pourcentage du cadre, `top` : hauteur du centre. */
export function FamilyFigure({ size, top = 50, ghost = false }: { size: number; top?: number; ghost?: boolean }) {
  return (
    <div aria-hidden="true" className="relative aspect-[4/3] overflow-hidden bg-black">
      <span
        className={`absolute left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-black ${
          ghost ? "border border-dashed border-white/60" : "shadow-[0_0_0_1.5px_#ffd9a3,0_0_26px_5px_rgb(255_150_60/0.6),0_0_90px_24px_rgb(255_110_30/0.28)]"
        }`}
        style={{ width: `${size}%`, top: `${top}%` }}
      />
    </div>
  );
}
