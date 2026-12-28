import { Fragment } from "react";

type Token = string | { sub: string } | { over: string; under: string };

// Équations d'Einstein et de Schrödinger, découpées en signes pour pouvoir voler en éclats.
const EQUATIONS: Record<"einstein" | "schrodinger", Token[]> = {
  einstein: ["G", { sub: "μν" }, "+", "Λ", "g", { sub: "μν" }, "=", { over: "8πG", under: "c⁴" }, "T", { sub: "μν" }],
  schrodinger: ["i", "ħ", { over: "∂", under: "∂t" }, "|", "ψ", "⟩", "=", "Ĥ", "|", "ψ", "⟩"],
};
const UPRIGHT = new Set(["+", "=", "|", "⟩", "Λ"]);

export default function Equation({ name, className = "" }: { name: keyof typeof EQUATIONS; className?: string }) {
  return (
    <span className={`equation ${className}`} aria-hidden="true">
      {EQUATIONS[name].map((token, i) => {
        if (typeof token === "string") {
          const spaced = token === "+" || token === "=";
          return (
            <span key={i} data-glyph className={`${UPRIGHT.has(token) ? "not-italic" : ""} ${spaced ? "mx-[0.32em]" : ""}`}>
              {token}
            </span>
          );
        }
        if ("sub" in token) {
          return (
            <span key={i} data-glyph className="relative top-[0.42em] pr-[0.08em] text-[0.58em]">
              {token.sub}
            </span>
          );
        }
        return (
          <Fragment key={i}>
            <span data-glyph className="mx-[0.12em] flex-col items-center text-[0.72em] leading-[1.15]">
              <span className="border-b border-current px-[0.2em]">{token.over}</span>
              <span className="px-[0.2em]">{token.under}</span>
            </span>
          </Fragment>
        );
      })}
    </span>
  );
}
