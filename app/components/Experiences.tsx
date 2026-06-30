"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { experiences } from "../lib/data";
import Reveal from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Experiences() {
  return (
    <section id="experience" className="relative bg-[#050505] py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <Reveal>
            <div className="eyebrow">Signature Experiences</div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 max-w-3xl font-display text-[clamp(1.75rem,5vw,3.75rem)] font-medium leading-[1.15] text-[#f5efe6]">
              Beyond the table.{" "}
              <span className="gold-shimmer italic font-light">Into the story.</span>
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/55">
              Six signature ways to dine with us. From the rooftop at sunset to
              the chef's table at midnight — choose your evening.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((exp, i) => (
            <Reveal key={exp.id} delay={i * 80}>
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ duration: 0.5, ease }}
                className="group relative flex h-full flex-col overflow-hidden rounded-md border border-white/8 bg-[#0a0a0a] max-w-full"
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
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-white/60">
                    {exp.description}
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/8 pt-5 text-[10px] uppercase tracking-[0.18em]">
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
                        {typeof exp.price === "number"
                          ? `₹${exp.price}`
                          : exp.price}
                      </p>
                    </div>
                  </div>

                  <a
                    href="#reserve"
                    className="mt-6 inline-flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-[#f5efe6] transition group-hover:text-[#c9a961]"
                  >
                    <span>Reserve experience</span>
                    <svg
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
