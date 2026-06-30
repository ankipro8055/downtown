"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { loyaltyTiers } from "../lib/data";
import Reveal from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Loyalty() {
  const featured = loyaltyTiers.find((t) => t.featured)!;

  return (
    <section
      id="loyalty"
      className="relative overflow-hidden bg-[#0a0a0a] py-24 lg:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center top, rgba(201,169,97,0.1), transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Reveal>
              <div className="eyebrow left">Downtown Rewards</div>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-5 font-display text-[clamp(1.75rem,5vw,3.75rem)] font-medium leading-[1.15] text-[#f5efe6]">
                Rewards for those who{" "}
                <span className="gold-shimmer italic font-light">return.</span>
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60">
                Three tiers of rewards. Free food, exclusive offers, and more.
                The more you order, the more you save.
              </p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="/loyalty" className="btn-gold">
                  <span>Join rewards</span>
                </a>
                <a href="#" className="btn-ghost">
                  How it works
                </a>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-10 flex items-center gap-4">
                <div className="flex -space-x-3">
                  {[
                    "photo-1494790108377-be9c29b29330",
                    "photo-1500648767791-00dcc994a43e",
                    "photo-1438761681033-6461ffad8d80",
                    "photo-1472099645785-5658abf4ff4e",
                  ].map((id) => (
                    <div
                      key={id}
                      className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#0a0a0a]"
                    >
                      <Image
                        src={`https://images.unsplash.com/${id}?w=120&q=80&auto=format&fit=crop`}
                        alt="Member"
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="font-display text-sm text-[#f5efe6]">
                    2,400+ members
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                    Patna · India
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={200}>
            <div className="grid gap-4">
              {loyaltyTiers.map((tier, i) => (
                <motion.div
                  key={tier.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.7, ease }}
                  className={`relative overflow-hidden rounded-md border p-6 transition ${
                    tier.featured
                      ? "border-[#c9a961]/50 bg-gradient-to-br from-[#c9a961]/10 via-[#0a0a0a] to-[#0a0a0a]"
                      : "border-white/8 bg-[#0a0a0a]/60"
                  }`}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${tier.color}`}
                      >
                        <span
                          className={`font-display text-lg ${
                            tier.name === "Platinum"
                              ? "text-[#c9a961]"
                              : tier.name === "Gold"
                                ? "text-[#0a0a0a]"
                                : "text-[#0a0a0a]"
                          }`}
                        >
                          {tier.name[0]}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl text-[#f5efe6]">
                            {tier.name}
                          </h3>
                          {tier.featured && (
                            <span className="rounded-full border border-[#c9a961]/60 bg-[#c9a961]/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-[#c9a961]">
                              Most chosen
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-white/45">
                          {tier.threshold}
                        </p>
                      </div>
                    </div>
                  </div>

                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {tier.perks.map((p) => (
                      <li
                        key={p}
                        className="flex items-start gap-2 text-xs text-white/70"
                      >
                        <svg
                          className="mt-0.5 h-3 w-3 shrink-0 text-[#c9a961]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={350}>
          <div className="mt-20 glass-dark overflow-hidden rounded-lg p-8 lg:p-12">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="max-w-xl">
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#c9a961]">
                  Hidden access
                </p>
                <h3 className="mt-3 font-display text-2xl text-[#f5efe6] lg:text-3xl">
                  Already a member?{" "}
                  <span className="italic text-[#e8c87a]">
                    Enter the password.
                  </span>
                </h3>
                <p className="mt-2 text-sm text-white/55">
                  The secret menu unlocks at Gold. The cipher changes weekly.
                </p>
              </div>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex w-full items-center gap-2 rounded-full border border-white/10 bg-black/40 p-1.5 backdrop-blur max-sm:flex-col max-sm:rounded-lg max-sm:p-3"
              >
                <input
                  type="password"
                  placeholder="Season cipher"
                  className="flex-1 bg-transparent px-4 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 max-sm:w-full max-sm:px-2"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#c9a961] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a] transition hover:bg-[#e8c87a] max-sm:min-h-[44px] max-sm:w-full"
                >
                  Unlock
                </button>
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
