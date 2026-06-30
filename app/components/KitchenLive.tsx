"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { liveKitchen } from "../lib/data";
import Reveal from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

export default function KitchenLive() {
  return (
    <section id="live" className="relative overflow-hidden bg-[#0a0a0a] py-24 lg:py-32">
      <div
        className="pointer-events-none absolute -left-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(224,122,60,0.18), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <div className="eyebrow left">Kitchen Live</div>
            <h2 className="mt-5 max-w-xl font-display text-[clamp(1.5rem,4.5vw,3.5rem)] font-medium leading-[1.15] text-[#f5efe6]">
              Watch the kitchen,{" "}
              <span className="gold-shimmer italic font-light">in real time.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
              A continuous window into our pass, our ovens, and our pastry
              bench. Theatre you can taste.
            </p>
          </Reveal>

          <Reveal delay={150}>
            <div className="flex items-center gap-3 glass-dark rounded-full px-5 py-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/75">
                3 cameras · streaming now
              </span>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {liveKitchen.map((item, i) => (
            <Reveal key={item.title} delay={i * 120}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.4, ease }}
                className="group relative overflow-hidden rounded-md"
              >
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-rose-500/90 px-3 py-1.5 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white">
                      {item.time}
                    </span>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/40 backdrop-blur-md">
                      <svg
                        className="ml-1 h-5 w-5 text-white"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
                    {item.chef}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg text-[#f5efe6]">
                    {item.title}
                  </h3>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
