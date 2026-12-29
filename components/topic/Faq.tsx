import type { Faq as FaqItem } from "@/lib/seo";

export default function Faq({ title, items }: { title: string; items: readonly FaqItem[] }) {
  return (
    <section aria-labelledby="faq-title" className="mt-28">
      <h2 id="faq-title" className="mb-6 font-sans text-[clamp(1.9rem,3.6vw,2.9rem)] font-light tracking-[-0.03em] text-white">
        {title}
      </h2>
      <div className="border-t border-white/15">
        {items.map((item) => (
          <details
            key={item.q}
            className="group border-b border-white/15"
          >
            <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 py-4 font-sans text-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan [&::-webkit-details-marker]:hidden">
              <span className="flex-1">{item.q}</span>
              <span aria-hidden="true" className="text-2xl font-light text-white/70 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="max-w-[62ch] pb-6 font-sans text-base leading-relaxed text-text-secondary">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
