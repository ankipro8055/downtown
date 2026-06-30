"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import { loyaltyTiers } from "@/app/lib/data";
import Reveal from "@/app/components/Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

export default function LoyaltyPage() {
  const { state } = useApp();
  const u = state.user;
  const progress = Math.min(100, (u.loyaltyPoints / 5000) * 100);

  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Downtown Rewards</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            A club for those who{" "}
            <span className="gold-shimmer italic font-light">return.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Three tiers of rewards. Free food, exclusive offers, and birthday treats.
            The more you order, the more you save.
          </p>
        </Reveal>
      </section>

      {/* NFT-style membership card */}
      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <Reveal delay={150}>
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div
              className="relative aspect-[1.6/1] w-full overflow-hidden rounded-xl"
              style={{
                background:
                  "linear-gradient(135deg, #1a1208 0%, #050505 50%, #2a1a08 100%)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-50"
                style={{
                  background:
                    "radial-gradient(ellipse at 20% 30%, rgba(201,169,97,0.4), transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(176,141,62,0.3), transparent 50%)",
                }}
              />
              <svg
                className="absolute inset-0 h-full w-full opacity-30"
                viewBox="0 0 100 60"
                preserveAspectRatio="none"
              >
                <defs>
                  <pattern id="dots" width="2" height="2" patternUnits="userSpaceOnUse">
                    <circle cx="0.4" cy="0.4" r="0.3" fill="#c9a961" opacity="0.4" />
                  </pattern>
                </defs>
                <rect width="100" height="60" fill="url(#dots)" />
              </svg>
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(120deg, transparent 30%, rgba(232,200,122,0.15) 50%, transparent 70%)",
                }}
              />

              <div className="relative flex h-full flex-col justify-between overflow-hidden p-6 lg:p-8">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-[#c9a961]/10 blur-lg rounded" />
                      <img src="/logo.png" alt="Downtown Pizza" className="relative h-12 w-auto max-w-[130px] object-contain drop-shadow-[0_0_8px_rgba(201,169,97,0.3)]" />
                    </div>
                    <div>
                      <p className="text-[9px] font-medium uppercase tracking-[0.32em] text-[#c9a961]">
                        Downtown Rewards
                      </p>
                      <p className="text-[8px] uppercase tracking-[0.22em] text-white/45">
                        Member since {new Date(u.memberSince).getFullYear()}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#c9a961]/60 bg-[#c9a961]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#c9a961]">
                    {u.loyaltyTier}
                  </span>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">Member</p>
                  <p className="mt-1 font-display text-2xl text-[#f5efe6] lg:text-3xl">
                    {u.name}
                  </p>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/45">Card</p>
                    <p className="mt-0.5 font-mono text-sm tracking-widest text-[#c9a961]">
                      DT · {u.id.toUpperCase()} · {u.loyaltyPoints.toString().padStart(4, "0")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/45">Valid</p>
                    <p className="mt-0.5 font-mono text-sm text-[#c9a961]">12 / 28</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                Your status
              </p>
              <h2 className="mt-3 font-display text-3xl text-[#f5efe6]">
                {u.loyaltyTier} · {u.loyaltyPoints.toLocaleString()} points
              </h2>
              <p className="mt-2 text-sm text-white/55">
                {(5000 - u.loyaltyPoints).toLocaleString()} points to Platinum.
              </p>
              <div className="mt-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/45">
                  <span>Regular</span>
                  <span>Gold</span>
                  <span>Platinum</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.4, ease }}
                    className="h-full bg-gradient-to-r from-[#e8c87a] via-[#c9a961] to-[#b08d3e]"
                  />
                </div>
              </div>
              <div className="mt-7 grid max-w-full grid-cols-3 gap-3">
                <Stat label="Visits" value={u.visits} />
                <Stat label="Spend" value={`₹${u.totalSpend.toLocaleString()}`} />
                <Stat label="Points" value={u.loyaltyPoints.toLocaleString()} gold />
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Tiers */}
      <section className="mx-auto mt-20 max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <h2 className="font-display text-3xl text-[#f5efe6]">The three tiers</h2>
        </Reveal>
        <div className="mt-8 grid max-w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loyaltyTiers.map((tier, i) => (
            <Reveal key={tier.name} delay={i * 120}>
              <div
                className={`relative h-full overflow-hidden rounded-lg border p-7 ${
                  tier.featured
                    ? "border-[#c9a961]/50 bg-gradient-to-br from-[#c9a961]/10 via-[#0a0a0a] to-[#0a0a0a]"
                    : "border-white/8 bg-[#0a0a0a]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${tier.color}`}
                  >
                    <span
                      className={`font-display text-xl ${
                        tier.name === "Platinum" ? "text-[#c9a961]" : "text-[#0a0a0a]"
                      }`}
                    >
                      {tier.name[0]}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl text-[#f5efe6]">{tier.name}</h3>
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

                <ul className="mt-6 space-y-2.5">
                  {tier.perks.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-white/75">
                      <svg className="mt-0.5 h-3 w-3 shrink-0 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Secret access */}
      <section className="mx-auto mt-20 max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="glass-dark overflow-hidden rounded-lg p-8 lg:p-12">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="max-w-xl">
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#c9a961]">
                  Hidden access
                </p>
                <h3 className="mt-3 font-display text-2xl text-[#f5efe6] lg:text-3xl">
                  Already a member?{" "}
                  <span className="italic text-[#e8c87a]">Enter the password.</span>
                </h3>
                <p className="mt-2 text-sm text-white/55">
                  The secret menu unlocks at Gold. The cipher changes weekly.
                </p>
              </div>
              <Link href="/vip" className="btn-gold shrink-0">
                <span>Open secret menu</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

function Stat({ label, value, gold }: { label: string; value: string | number; gold?: boolean }) {
  return (
    <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-4">
      <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className={`mt-1.5 font-display text-xl ${gold ? "text-[#c9a961]" : "text-[#f5efe6]"}`}>
        {value}
      </p>
    </div>
  );
}
