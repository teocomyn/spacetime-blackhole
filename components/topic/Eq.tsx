import type { ReactNode } from "react";

export default function Eq({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="my-10 text-center">
      <div className="font-serif text-[clamp(1.5rem,3.6vw,2.3rem)] italic tracking-wide text-white">
        {children}
      </div>
      {caption && (
        <figcaption className="mx-auto mt-3 max-w-[52ch] font-sans text-sm not-italic leading-relaxed text-text-secondary">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
