"use client";

import { testimonials, restaurant } from "../lib/data";
import Reveal from "./Reveal";

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-[#050505] py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,169,97,0.05), transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <Reveal>
            <div className="eyebrow">In the Press</div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.5rem,4.5vw,3.5rem)] font-medium leading-[1.15] text-[#f5efe6]">
              <span className="gold-shimmer italic font-light">"A room</span>{" "}
              you'll remember."
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.author} delay={i * 120}>
              <figure className="group relative h-full overflow-hidden rounded-md border border-white/8 bg-[#0a0a0a] p-7">
                <svg
                  className="absolute -top-2 left-5 h-12 w-12 text-[#c9a961]/20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" />
                </svg>
                <blockquote className="relative font-display text-lg leading-relaxed text-[#f5efe6] break-words">
                  "{t.quote}"
                </blockquote>
                <figcaption className="mt-6 border-t border-white/8 pt-5">
                  <p className="text-sm text-[#f5efe6]">{t.author}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#c9a961]">
                    {t.role}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal delay={300}>
          <div className="mt-20 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 border-y border-white/8 py-8">
            <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/40">
              As featured in
            </span>
            {[
              "The Observer",
              "Eater",
              "Michelin Guide",
              "The Guardian",
              "Condé Nast",
              "World's 50 Best",
            ].map((p) => (
              <span
                key={p}
                className="font-display text-base tracking-wider text-white/35 transition hover:text-[#c9a961]"
              >
                {p}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
