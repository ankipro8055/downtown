"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Offer } from "@/app/types";
import ReservationWidget from "./ReservationWidget";


const heroImage =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=2400&q=85&auto=format&fit=crop";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    fetch("/api/offers")
      .then(r => r.json())
      .then((data: Offer[]) => {
        const now = new Date().toISOString().slice(0, 10);
        setOffers(
          data
            .filter(o => o.active && o.validFrom <= now && o.validTo >= now)
            .sort((a, b) => a.order - b.order)
            .slice(0, 4)
        );
      })
      .catch(console.error);
  }, []);

  return (
    <section
      id="top"
      className="relative min-h-[calc(100svh-4rem)] w-full sm:min-h-[calc(100svh-5rem)] md:min-h-[calc(100svh-6rem)] lg:h-[100svh] lg:min-h-[720px]"
    >
      {/* Background image with cinematic motion */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{ animation: "ken-burns 28s ease-in-out infinite alternate" }}
        >
          <Image
            src={heroImage}
            alt="Downtown Pizza — fresh baked pizza"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-0 noise mix-blend-overlay opacity-30" />
        <div
          className="absolute -top-32 left-1/3 h-[500px] w-[500px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(201,169,97,0.18), transparent 70%)",
          }}
        />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col px-4 pb-12 pt-20 sm:px-6 sm:pb-16 sm:pt-24 md:pb-20 md:pt-28 lg:h-full lg:justify-end lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pb-24 lg:pt-32">
        <div className="lg:max-w-[540px] xl:max-w-[640px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.9, ease }}
            className="eyebrow mb-5 text-[10px] sm:mb-7 sm:text-xs"
          >
            <span>Pizza · Pasta · Burgers</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1.2, ease }}
            className="font-display text-[clamp(1.75rem,6vw,5rem)] font-medium leading-[1.1] tracking-tight text-[#f5efe6] text-shadow-cinematic break-words"
          >
            Delicious{" "}
            <span className="italic font-light text-[#e8c87a]">pizza</span>{" "}
            <br className="hidden sm:block" />
            <span className="gold-shimmer">crafted</span> with love,{" "}
            <br className="hidden sm:block" />
            served with a smile.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 1, ease }}
            className="mt-4 max-w-md text-sm font-light leading-relaxed text-white/75 sm:mt-7 sm:text-base lg:text-lg"
          >
            Fresh ingredients, bold flavours, and free home delivery.
            Pizza at duty-free rates. Welcome to{" "}
            <span className="text-[#f5efe6]">Downtown Pizza</span>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 1, ease }}
            className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3 lg:mt-9 lg:gap-4 max-sm:flex-col max-sm:w-full"
          >
            <a
              href="/delivery"
              className="btn-gold !px-4 !py-2 text-[10px] sm:!px-6 sm:!py-3 sm:text-xs lg:!px-7 lg:!py-3.5 max-sm:!min-h-[44px] max-sm:w-full"
            >
              <span className="flex items-center gap-1.5 sm:gap-2">
                Order now
                <svg
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 lg:h-3.5 lg:w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </span>
            </a>
            <a
              href="/menu"
              className="btn-ghost !px-4 !py-2 text-[10px] sm:!px-6 sm:!py-3 sm:text-xs lg:!px-7 lg:!py-3.5 max-sm:!min-h-[44px] max-sm:w-full"
            >
              Browse the menu
            </a>
            <a
              href="/experience"
              className="group inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/70 transition hover:text-[#c9a961] sm:gap-2 sm:text-[11px] max-sm:min-h-[44px] max-sm:inline-flex max-sm:items-center"
            >
              Value combos
              <span className="h-px w-5 bg-white/40 transition-all group-hover:w-8 group-hover:bg-[#c9a961] sm:w-6 sm:group-hover:w-10" />
            </a>
          </motion.div>

          {/* Bottom: Chef's Recommendation Tonight - pill on left */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 1, ease }}
            className="mt-4 flex flex-wrap items-center gap-1.5 sm:mt-5 sm:gap-2 lg:mt-12 lg:gap-3"
          >
            <div className="glass-dark group flex items-center gap-1.5 rounded-full px-2.5 py-1 sm:gap-2 sm:px-3 sm:py-1.5 lg:gap-3 lg:px-4 lg:py-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c9a961]/15 text-[7px] font-medium uppercase tracking-wider text-[#c9a961] sm:h-6 sm:w-6 sm:text-[8px] lg:h-8 lg:w-8 lg:text-[10px]">
                Hot
              </span>
              <div className="flex items-baseline gap-1 sm:gap-1.5 lg:gap-2">
                <span className="text-[7px] font-medium uppercase tracking-[0.22em] text-[#c9a961] sm:text-[8px] lg:text-[10px]">
                  Most popular tonight
                </span>
                <span className="text-[10px] text-[#f5efe6] sm:text-xs lg:text-sm">
                  Farmhouse Pizza
                </span>
              </div>
            </div>

            <div className="glass-dark flex items-center gap-1.5 rounded-full px-2.5 py-1 sm:gap-2 sm:px-3 sm:py-1.5 lg:gap-3 lg:px-4 lg:py-2.5">
              <svg
                className="h-2.5 w-2.5 text-[#c9a961] sm:h-3 sm:w-3 lg:h-3.5 lg:w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />
              </svg>
              <span className="text-[7px] font-medium uppercase tracking-[0.22em] text-white/65 sm:text-[8px] lg:text-[10px]">
                Duty Free
              </span>
            </div>
          </motion.div>
        </div>

        {/* Right: quick order widget */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6, duration: 1.1, ease }}
          className="mt-6 w-full max-w-md sm:mt-8 lg:mt-0 lg:w-[380px] xl:w-[400px]"
        >
          <div className="glass-dark rounded-lg p-4 sm:p-5 lg:p-6">
            <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961] sm:text-[10px]">
              Pizza Starts @ ₹79
            </p>
            <h3 className="mt-2 font-display text-xl text-[#f5efe6] sm:mt-3 sm:text-2xl">
              Today's Offers
            </h3>
            <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
              {offers.length === 0 ? (
                <li className="text-xs text-white/45">Check back soon for new offers!</li>
              ) : offers.map((o) => (
                <li key={o.id} className="flex items-center gap-2 text-xs text-white/70">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#c9a961]" />
                  <span className="text-pretty">{o.title}</span>
                </li>
              ))}
            </ul>
            <a
              href="/delivery"
              className="btn-gold mt-4 w-full sm:mt-5"
            >
              <span>Order Now</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 flex-col items-center gap-2 hidden sm:flex"
      >
        <span className="text-[9px] font-medium uppercase tracking-[0.32em] text-white/50">
          Scroll to discover
        </span>
        <span className="relative h-12 w-px overflow-hidden bg-white/15">
          <span
            className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#c9a961] to-transparent"
            style={{ animation: "float 2.4s ease-in-out infinite" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
