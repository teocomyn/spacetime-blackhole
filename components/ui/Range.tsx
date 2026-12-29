"use client";

import { useId } from "react";

interface Props {
  label: string;
  /** Valeur lisible, affichée à droite et lue par les lecteurs d'écran. */
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  className?: string;
}

/** Curseur de réglage des scènes 3D. */
export default function Range({ label, display, value, min, max, step, onChange, className = "" }: Props) {
  const id = useId();
  return (
    <div className={`pointer-events-auto ${className}`}>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="text-white/80">
          {label}
        </label>
        <span aria-hidden="true" className="font-semibold tabular-nums text-white">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(event) => onChange(Number(event.target.value))}
        className="scene-range mt-1 w-full"
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  );
}
