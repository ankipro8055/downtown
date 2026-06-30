"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { experiences } from "@/app/lib/data";
import Reveal from "@/app/components/Reveal";

export default function ExperiencePage() {
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Value Combos</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Great food.{" "}
            <span className="gold-shimmer italic font-light">Better value.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Specially curated combos for every occasion. Great food at unbeatable prices.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <div className="grid max-w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((exp, i) => (
            <Reveal key={exp.id} delay={i * 80}>
              <motion.article
                whileHover={{ y: -8 }}
                className="group relative flex h-full flex-col overflow-hidden rounded-md border border-white/8 bg-[#0a0a0a]"
              >
                <div className="relative aspect-[5/4] w-full overflow-hidden">
                  <Image
                    src={exp.image}
                    alt={exp.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-[#c9a961]/40 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
                    {exp.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl text-[#f5efe6] group-hover:text-[#e8c87a] transition">
                    {exp.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-white/60">{exp.description}</p>
                  <div className="mt-6 grid max-w-full grid-cols-3 gap-2 border-t border-white/8 pt-5 text-[10px] uppercase tracking-[0.18em]">
                    <div>
                      <p className="text-white/40">Duration</p>
                      <p className="mt-1 text-[#f5efe6]">{exp.duration}</p>
                    </div>
                    <div>
                      <p className="text-white/40">Guests</p>
                      <p className="mt-1 text-[#f5efe6]">{exp.guests}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/40">From</p>
                      <p className="mt-1 font-display text-[#c9a961]">
                        {typeof exp.price === "number" ? `₹${exp.price}` : exp.price}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/reserve"
                    className="mt-6 inline-flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-[#f5efe6] transition group-hover:text-[#c9a961]"
                  >
                    <span>Order combo</span>
                    <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
