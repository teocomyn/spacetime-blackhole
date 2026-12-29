"use client";

import type { ReactNode } from "react";
import { useTilt } from "@/hooks/useTilt";

export type CardItem = {
  title: string;
  /** Petite ligne au-dessus du titre : un ordre de grandeur, une date. */
  detail?: string;
  text: ReactNode;
  figure?: ReactNode;
};

/** Cartes d'une même série, sur une largeur plus grande que le texte. */
export default function Cards({ items, columns = 2 }: { items: readonly CardItem[]; columns?: 2 | 3 | 4 }) {
  const tilt = useTilt(6);
  const grid = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <ul className={`breakout not-prose grid gap-3 sm:gap-4 ${grid}`}>
      {items.map((item) => (
        <li key={item.title} className="reveal-3d">
          <div {...tilt} className="tilt flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c12]">
            {item.figure}
            <div className="flex-1 p-5 sm:p-6">
              {item.detail && <p className="text-sm text-white/60">{item.detail}</p>}
              <h3 className="mt-1 font-sans text-2xl font-light tracking-[-0.02em] text-white">{item.title}</h3>
              <div className="mt-3 text-[0.95rem] leading-relaxed text-text-secondary">{item.text}</div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
