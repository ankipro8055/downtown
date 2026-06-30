"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import Reveal from "@/app/components/Reveal";

const CIPHER = "downtown-2024";

const vipDishes = [
  {
    id: "v1",
    name: "Signature Non-Veg Supreme",
    description: "Loaded with chicken tikka, peri peri chicken, kebabs, and extra cheese — a meat lover's dream.",
    price: 799,
    image: "https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=1200&q=80&auto=format&fit=crop",
    pairing: "Cold Coffee",
  },
  {
    id: "v2",
    name: "Loaded Cheesy Pasta",
    description: "White sauce pasta loaded with chicken, mushrooms, and three types of cheese, baked to perfection.",
    price: 299,
    image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=1200&q=80&auto=format&fit=crop",
    pairing: "Oreo Shake",
  },
  {
    id: "v3",
    name: "Peri Peri Chicken Feast",
    description: "Whole chicken wings platter with peri peri fries, garlic bread, and dip. Limited to 10 orders per day.",
    price: 599,
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=1200&q=80&auto=format&fit=crop",
    pairing: "Cold Coffee",
  },
  {
    id: "v4",
    name: "Chocolate Overload",
    description: "Sizzling brownie topped with choco lava cake, ice cream, and chocolate sauce — pure indulgence.",
    price: 249,
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200&q=80&auto=format&fit=crop",
    pairing: "Blueberry Shake",
  },
];

export default function VIPPage() {
  const { state } = useApp();
  const [pw, setPw] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  const isMember = state.user.loyaltyTier === "gold" || state.user.loyaltyTier === "platinum";
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.toLowerCase().trim() === CIPHER) {
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(201,169,97,0.4), transparent)",
        }}
      />

      <AnimatePresence mode="wait">
        {!unlocked ? (
          <motion.section
            key="gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center px-4 text-center sm:px-6"
          >
            <Reveal>
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#c9a961]/50 bg-[#c9a961]/10">
                <svg className="h-8 w-8 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9a961]">
                Members Only
              </p>
            </Reveal>
            <Reveal delay={200}>
              <h1 className="mt-3 font-display text-4xl text-[#f5efe6]">The Secret Menu</h1>
            </Reveal>
            <Reveal delay={260}>
              <p className="mt-3 text-sm text-white/55">
                {isMember
                  ? "Enter this season's cipher to unlock the off-menu collection."
                  : "Gold and Platinum members only. Earn your way in via Downtown Rewards."}
              </p>
            </Reveal>

            {isMember ? (
              <Reveal delay={340}>
                  <form onSubmit={handleSubmit} className="mt-7 w-full max-w-full">
                  <div
                    className={`flex items-center gap-2 rounded-full border p-1.5 transition ${
                      error ? "border-rose-400" : "border-white/15"
                    }`}
                  >
                    <input
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      placeholder="Season cipher"
                      className="flex-1 bg-transparent px-4 text-sm text-[#f5efe6] outline-none placeholder:text-white/30"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-[#c9a961] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a] transition hover:bg-[#e8c87a]"
                    >
                      Unlock
                    </button>
                  </div>
                  {error && (
                    <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-rose-300">
                      Wrong cipher. Try the hint from this week's newsletter.
                    </p>
                  )}
                  <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-white/30">
                    Hint: a small word for a warm season
                  </p>
                </form>
              </Reveal>
            ) : (
              <Reveal delay={340}>
                <Link href="/loyalty" className="btn-gold mt-6">
                  <span>View club benefits</span>
                </Link>
              </Reveal>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-[1400px] px-6 lg:px-10"
          >
            <div className="text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9a961]">
                Unlocked · Off-menu
              </p>
              <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
                The Secret Menu
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/65">
                Exclusive dishes available only to our Gold and Platinum members.
                Sourced specially, prepared with extra love.
              </p>
            </div>

            <div className="mt-16 grid max-w-full grid-cols-1 gap-7 md:grid-cols-2">
              {vipDishes.map((d, i) => (
                <Reveal key={d.id} delay={i * 100}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    className="group relative overflow-hidden rounded-md"
                  >
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={d.image}
                        alt={d.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full border border-[#c9a961]/50 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
                        Off-menu
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-[#c9a961] px-3 py-1 font-display text-sm text-[#0a0a0a]">
                        ₹{d.price}
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="font-display text-2xl text-[#f5efe6]">{d.name}</h3>
                      <p className="mt-2 text-sm text-white/75">{d.description}</p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-[#c9a961]">
                        Pairing · {d.pairing}
                      </p>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>

            <div className="mt-14 text-center">
              <Link href="/delivery" className="btn-gold">
                <span>Order now</span>
              </Link>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
