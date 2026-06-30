"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Reveal from "@/app/components/Reveal";

const rooms = [
  {
    name: "The Vault",
    capacity: 14,
    image: "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=1400&q=80&auto=format&fit=crop",
    features: ["Private bar", "Curated wine wall", "AV for presentations", "Dedicated chef"],
    price: "₹2,400",
  },
  {
    name: "The Library",
    capacity: 8,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=80&auto=format&fit=crop",
    features: ["Fireplace", "Antique books", "Private kitchen window", "Sommelier host"],
    price: "₹1,800",
  },
  {
    name: "The Garden Cabin",
    capacity: 20,
    image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1400&q=80&auto=format&fit=crop",
    features: ["Conservatory", "Live music option", "Champagne reception", "Late licence"],
    price: "₹3,600",
  },
];

export default function PrivateDiningPage() {
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Private Dining</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            For moments that{" "}
            <span className="gold-shimmer italic font-light">deserve more.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Three private rooms. A dedicated team. A chef who will design
            a menu around your story.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <div className="space-y-10">
          {rooms.map((r, i) => (
            <Reveal key={r.name} delay={i * 100}>
              <motion.div
                whileHover={{ y: -4 }}
                className="group grid overflow-hidden rounded-lg border border-white/8 bg-[#0a0a0a] lg:grid-cols-[1.1fr_1fr]"
              >
                <div className="relative aspect-[4/3] lg:aspect-auto">
                  <Image
                    src={r.image}
                    alt={r.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center p-8 lg:p-12">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Up to {r.capacity} guests
                  </p>
                  <h3 className="mt-2 font-display text-3xl text-[#f5efe6]">{r.name}</h3>
                  <ul className="mt-5 grid max-w-full grid-cols-2 gap-2">
                    {r.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-white/65">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-[#c9a961]" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex items-center justify-between">
                    <span className="font-display text-2xl text-[#c9a961]">{r.price}</span>
                    <Link href="/reserve" className="btn-gold">
                      <span>Enquire</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="rounded-lg border border-white/10 bg-gradient-to-br from-[#c9a961]/10 to-[#0a0a0a] p-8 lg:p-12">
            <h3 className="font-display text-3xl text-[#f5efe6]">Buyouts & full venue</h3>
            <p className="mt-3 max-w-xl text-sm text-white/65">
              For weddings, brand launches, or once-in-a-lifetime dinners,
              the entire house is yours. Up to 120 guests. Up to 1 AM licence.
            </p>
            <Link href="/contact" className="btn-gold mt-6">
              <span>Speak with our events team</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
