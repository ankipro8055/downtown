"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { chefPick } from "../lib/data";
import Reveal from "./Reveal";
import DishImage from "./DishImage";

const ease = [0.22, 1, 0.36, 1] as const;

export default function ChefPick() {
  const chefPickDish = {
    id: "chef-pick-dish",
    name: chefPick.title,
    image: chefPick.image,
    category: "veg-pizza",
  };

  return (
    <section className="relative overflow-hidden bg-[#0a0a0a] py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at 20% 30%, rgba(201,169,97,0.06), transparent 50%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm">
              <DishImage
                dish={chefPickDish}
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.9, ease }}
                className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 backdrop-blur-md"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c9a961] opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#c9a961]" />
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#f5efe6]">
                  Tonight only
                </span>
              </motion.div>

              <div className="absolute bottom-5 left-5 right-5 glass-dark rounded-md p-4">
                <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Origin
                </p>
                <p className="mt-1 text-xs text-white/80">{chefPick.origin}</p>
              </div>
            </div>

            <div className="absolute -right-3 -top-3 h-20 w-20 -rotate-12 lg:-right-4 lg:-top-4 lg:h-24 lg:w-24">
              <div className="flex h-full w-full items-center justify-center rounded-full border border-[#c9a961]/30 bg-black/60 backdrop-blur-md">
                <span className="text-center font-display text-[8px] uppercase tracking-[0.2em] text-[#c9a961] lg:text-[10px]">
                  Chef's <br />
                  Choice
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={150} className="order-1 lg:order-2">
            <div className="eyebrow mb-6 left">Tonight's Recommendation</div>
            <h2 className="font-display text-[clamp(1.75rem,5vw,4rem)] font-medium leading-[1.15] text-[#f5efe6]">
              The truffle, the butter,{" "}
              <span className="gold-shimmer italic font-light">the hush</span>{" "}
              before the first bite.
            </h2>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-white/65">
              {chefPick.description}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 max-w-md">
              <Stat label="Prep" value={chefPick.prepTime} />
              <Stat label="Calories" value={`${chefPick.calories} kcal`} />
              <Stat label="Pairing" value="Smoked Citrus Tea" />
              <Stat label="Price" value={`₹${chefPick.price}`} gold />
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#menu" className="btn-gold">
                <span>View the full menu</span>
              </a>
              <a
                href="#reserve"
                className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-white/70 transition hover:text-[#c9a961]"
              >
                Reserve for tonight
                <span className="h-px w-6 bg-white/40 transition-all group-hover:w-10 group-hover:bg-[#c9a961]" />
              </a>
            </div>

            <div className="mt-12 glass rounded-md p-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                AI Suggestion · Based on your preferences
              </p>
              <p className="mt-2 font-display text-lg italic text-[#f5efe6]">
                "Try the Truffle Butter Ravioli with our Smoked Citrus Tea —
                a luminous pairing for cool evenings."
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  gold = false,
}: {
  label: string;
  value: string;
  gold?: boolean;
}) {
  return (
    <div className="border-t border-white/10 pt-3">
      <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-white/45">
        {label}
      </p>
      <p
        className={`mt-1.5 font-display text-lg ${
          gold ? "text-[#c9a961]" : "text-[#f5efe6]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
