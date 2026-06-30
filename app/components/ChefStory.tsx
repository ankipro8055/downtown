"use client";

import Image from "next/image";
import Reveal from "./Reveal";

const timeline = [
  {
    year: "2015",
    title: "First Kitchen",
    text: "A small pizza cart in Patna. Fresh dough, hand-tossed, wood-fired.",
  },
  {
    year: "2018",
    title: "Downtown Pizza",
    text: "Opened our first restaurant at Pragati Tower. Instant hit among locals.",
  },
  {
    year: "2021",
    title: "Free Delivery",
    text: "Launched free home delivery. Became a household name in Patna.",
  },
  {
    year: "2024",
    title: "Growing Strong",
    text: "Thousands of happy customers. Still the same handmade quality.",
  },
];

export default function ChefStory() {
  return (
    <section id="chef" className="relative overflow-hidden bg-[#0a0a0a] py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 80% 20%, rgba(201,169,97,0.08), transparent 50%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-24 lg:px-10">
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
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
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

            <div className="absolute -left-4 top-10 hidden -rotate-90 lg:block">
              <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9a961]">
                Chef · Patron
              </span>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <div className="eyebrow left">The Chef</div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 font-display text-[clamp(1.75rem,5vw,3.75rem)] font-medium leading-[1.15] text-[#f5efe6]">
              Pizza crafted with{" "}
              <span className="italic font-light text-[#e8c87a]">
                love
              </span>{" "}
              since 2015.
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 text-base leading-relaxed text-white/65">
              What started as a small pizza cart in Patna has grown into one of the city's
              most loved pizza destinations. We use fresh ingredients, hand-tossed dough,
              and our signature sauce to create pizzas that keep our customers coming back.
            </p>
          </Reveal>
          <Reveal delay={260}>
            <blockquote className="mt-8 border-l-2 border-[#c9a961] pl-5">
              <p className="font-display text-xl italic leading-snug text-[#f5efe6]">
                "Good pizza is about simplicity — fresh dough, quality toppings,
                and the perfect bake every single time."
              </p>
              <footer className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#c9a961]">
                — Downtown Pizza Team
              </footer>
            </blockquote>
          </Reveal>

          <Reveal delay={320}>
            <ol className="mt-12 space-y-6">
              {timeline.map((t, i) => (
                <li
                  key={t.year}
                  className="grid grid-cols-[80px_1fr] items-start gap-4 border-t border-white/8 pt-5 first:border-t-0 first:pt-0"
                >
                  <span className="font-display text-2xl text-[#c9a961]">
                    {t.year}
                  </span>
                  <div className="min-w-0 break-words">
                    <h4 className="font-display text-base text-[#f5efe6]">
                      {t.title}
                    </h4>
                    <p className="mt-1 text-sm text-white/55">{t.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
