"use client";

import Image from "next/image";
import Reveal from "@/app/components/Reveal";

const timeline = [
  { year: "2015", title: "The Beginning", text: "A small pizza cart in Patna. Fresh dough, hand-tossed, wood-fired." },
  { year: "2018", title: "Downtown Pizza", text: "Opened our first restaurant at Pragati Tower. Instant hit among locals." },
  { year: "2021", title: "Expansion", text: "Launched free home delivery. Became a household name in Patna." },
  { year: "2024", title: "The Legacy", text: "Thousands of happy customers. Still the same handmade quality." },
];

export default function ChefPage() {
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Our Story</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Pizza crafted with{" "}
            <span className="italic font-light text-[#e8c87a]">love</span>{" "}
            since 2015.
          </h1>
        </Reveal>
          <Reveal delay={200}>
              <blockquote className="border-l-2 border-[#c9a961] pl-5">
                <p className="font-display text-2xl italic leading-snug text-[#f5efe6]">
                  "Good pizza is about simplicity — fresh dough, quality toppings,
                  and the perfect bake every single time."
                </p>
                <footer className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#c9a961]">
                  — Downtown Pizza Team
                </footer>
              </blockquote>
            </Reveal>

            <Reveal delay={200}>
              <ol className="mt-12 w-full max-w-full space-y-6">
                {timeline.map((t) => (
                  <li
                    key={t.year}
                    className="grid grid-cols-[80px_1fr] items-start gap-4 border-t border-white/8 pt-5 first:border-t-0 first:pt-0"
                  >
                    <span className="font-display text-2xl text-[#c9a961]">{t.year}</span>
                    <div>
                      <h4 className="font-display text-base text-[#f5efe6]">{t.title}</h4>
                      <p className="mt-1 text-sm text-white/55">{t.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-12 grid grid-cols-2 gap-4">
                {[
                  { num: "10+", label: "Years of service" },
                  { num: "50K+", label: "Happy customers" },
                  { num: "100+", label: "Menu items" },
                  { num: "4.8", label: "Zomato rating" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border border-white/8 bg-[#0a0a0a] p-4">
                    <p className="font-display text-3xl text-[#c9a961]">{s.num}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/45">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="relative">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm">
                <Image
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=1400&q=80&auto=format&fit=crop"
                  alt="Chef Marcus Hale"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  style={{ animation: "ken-burns 24s ease-in-out infinite alternate" }}
                />
              </div>
              <div className="absolute -bottom-6 -right-6 hidden h-44 w-44 lg:block">
                <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#c9a961]/40">
                  <Image
                    src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80&auto=format&fit=crop"
                    alt="A dish in the fire"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal delay={120}>
              <blockquote className="border-l-2 border-[#c9a961] pl-5">
                <p className="font-display text-2xl italic leading-snug text-[#f5efe6]">
                  "Fire is the oldest language we have. The dish is just what
                  happens when the conversation is honest."
                </p>
                <footer className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#c9a961]">
                  — Marcus Hale
                </footer>
              </blockquote>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-12 grid grid-cols-2 gap-4">
                {[
                  { num: "2", label: "Michelin Stars" },
                  { num: "22", label: "Years cooking" },
                  { num: "8", label: "Cookbooks" },
                  { num: "1.2K", label: "Recipes" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border border-white/8 bg-[#0a0a0a] p-4">
                    <p className="font-display text-3xl text-[#c9a961]">{s.num}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/45">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
