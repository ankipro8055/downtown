"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { menu, type Dish } from "../lib/data";
import Reveal from "./Reveal";
import DishImage from "./DishImage";

type Mood = "all" | "veg-pizza" | "nonveg-pizza" | "pasta" | "burgers" | "chicken" | "appetizers" | "wraps" | "beverages";
type Dietary = "all" | "vegan" | "spicy" | "protein" | "budget";

const moods: { id: Mood; label: string }[] = [
  { id: "all", label: "All" },
  { id: "veg-pizza", label: "Veg Pizza" },
  { id: "nonveg-pizza", label: "Non-Veg Pizza" },
  { id: "pasta", label: "Pasta" },
  { id: "burgers", label: "Burgers" },
  { id: "chicken", label: "Chicken" },
  { id: "appetizers", label: "Appetizers" },
  { id: "wraps", label: "Wraps" },
  { id: "beverages", label: "Beverages" },
];

const diets: { id: Dietary; label: string }[] = [
  { id: "all", label: "All" },
  { id: "vegan", label: "Veg" },
  { id: "spicy", label: "Spicy" },
  { id: "protein", label: "Non-Veg" },
  { id: "budget", label: "Under ₹150" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function MenuShowcase() {
  const [mood, setMood] = useState<Mood>("all");
  const [diet, setDiet] = useState<Dietary>("all");
  const [active, setActive] = useState<Dish | null>(null);

  const filtered = useMemo(() => {
    return menu.filter((d) => {
      if (mood !== "all" && d.category !== mood) return false;
      if (diet === "vegan" && !d.tags.includes("vegan")) return false;
      if (diet === "spicy" && !d.tags.includes("spicy")) return false;
      if (diet === "protein" && !d.tags.includes("protein")) return false;
      if (diet === "budget" && d.price > 150) return false;
      return true;
    });
  }, [mood, diet]);

  return (
    <section id="menu" className="relative bg-[#050505] py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(201,169,97,0.4), transparent)",
        }}
      />

      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <Reveal>
            <div className="eyebrow">Our Menu</div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.75rem,5vw,3.75rem)] font-medium leading-[1.15] text-[#f5efe6]">
              Fresh ingredients.{" "}
              <span className="gold-shimmer italic font-light">
                Bold flavours.
              </span>{" "}
              Affordable prices.
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/55">
              Pizzas, pasta, burgers, wraps, and more — all made fresh. Pick your category and find your favourite.
            </p>
          </Reveal>
        </div>

        <Reveal delay={250}>
          <div className="mt-12 flex flex-col items-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl glass p-2 sm:flex-nowrap sm:gap-2">
              {moods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMood(m.id)}
                  className={`relative rounded-full px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                    mood === m.id
                      ? "text-[#0a0a0a]"
                      : "text-white/65 hover:text-[#f5efe6]"
                  }`}
                >
                  {mood === m.id && (
                    <motion.span
                      layoutId="mood-pill"
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e]"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/45">
              {diets.map((d, i) => (
                <span key={d.id} className="flex items-center gap-2">
                  <button
                    onClick={() => setDiet(d.id)}
                    className={`transition ${
                      diet === d.id
                        ? "text-[#c9a961]"
                        : "hover:text-[#f5efe6]"
                    }`}
                  >
                    {d.label}
                  </button>
                  {i < diets.length - 1 && (
                    <span className="text-white/15">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((dish, idx) => (
              <motion.button
                key={dish.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.05,
                  ease,
                }}
                onClick={() => setActive(dish)}
                className="group relative flex flex-col overflow-hidden rounded-md text-left transition max-w-full"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <DishImage
                    dish={dish}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                  {dish.signature && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#c9a961]/50 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
                      <svg
                        className="h-2.5 w-2.5"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />
                      </svg>
                      Signature
                    </span>
                  )}

                  {dish.popular && !dish.signature && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
                      Popular tonight
                    </span>
                  )}

                  <span className="absolute right-3 top-3 rounded-full bg-[#c9a961] px-3 py-1 font-display text-sm text-[#0a0a0a]">
                    ₹{dish.price}
                  </span>
                </div>

                <div className="flex-1 border-x border-b border-white/8 bg-gradient-to-b from-white/[0.02] to-transparent p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg text-[#f5efe6] group-hover:text-[#e8c87a] transition">
                      {dish.name}
                    </h3>
                    {dish.price && (
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/35">
                        ₹{dish.price}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                    {dish.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {dish.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-white/50"
                      >
                        {tag}
                      </span>
                    ))}
                    {dish.popular && (
                      <span className="ml-auto text-[9px] uppercase tracking-[0.18em] text-[#c9a961]/80">
                        ★ Popular
                      </span>
                    )}
                  </div>
                </div>

                <span className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-[#c9a961]/0 transition group-hover:ring-[#c9a961]/30" />
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-sm text-white/45">
            No matches. Try a different combination.
          </p>
        )}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 sm:items-center"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ duration: 0.5, ease }}
              onClick={(e) => e.stopPropagation()}
              className="glass-dark relative w-full max-w-2xl overflow-hidden rounded-lg"
            >
              <div className="relative aspect-[16/9] w-full">
                <DishImage
                  dish={active}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
                <button
                  onClick={() => setActive(null)}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur-md"
                  aria-label="Close"
                >
                  <svg
                    className="h-4 w-4 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                      {active.category}
                    </p>
                    <h3 className="mt-2 font-display text-2xl sm:text-3xl text-[#f5efe6] break-words">
                      {active.name}
                    </h3>
                  </div>
                  <span className="font-display text-2xl text-[#c9a961]">
                    ₹{active.price}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white/70">
                  {active.description}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
                  {active.subcategory && (
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">
                        Category
                      </p>
                      <p className="mt-1 capitalize text-[#f5efe6]">{active.subcategory}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">
                      Tags
                    </p>
                    <p className="mt-1 text-[#f5efe6]">
                      {active.tags.map(t => t).join(", ") || "Classic"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">
                      Chef's note
                    </p>
                    <p className="mt-1 italic text-[#c9a961]">
                      "Freshly made, always."
                    </p>
                  </div>
                </div>

                <a
                  href="/delivery"
                  onClick={() => setActive(null)}
                  className="btn-gold mt-7 w-full"
                >
                  <span>Order now</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
