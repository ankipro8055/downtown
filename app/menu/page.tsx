"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { menu, type Dish } from "@/app/lib/data";
import { useApp } from "@/app/providers/AppProvider";
import Reveal from "@/app/components/Reveal";
import DishImage from "@/app/components/DishImage";

type Mood = "all" | "veg-pizza" | "nonveg-pizza" | "pasta" | "burgers" | "chicken" | "appetizers" | "wraps" | "beverages";
type Dietary = "all" | "vegan" | "spicy" | "protein" | "budget";

const moods: { id: Mood; label: string; emoji: string }[] = [
  { id: "all", label: "All", emoji: "✦" },
  { id: "veg-pizza", label: "Veg Pizza", emoji: "🍕" },
  { id: "nonveg-pizza", label: "Non-Veg Pizza", emoji: "🍗" },
  { id: "pasta", label: "Pasta", emoji: "🍝" },
  { id: "burgers", label: "Burgers", emoji: "🍔" },
  { id: "chicken", label: "Chicken", emoji: "🐔" },
  { id: "appetizers", label: "Appetizers", emoji: "🍟" },
  { id: "wraps", label: "Wraps", emoji: "🌯" },
  { id: "beverages", label: "Beverages", emoji: "🥤" },
];

const diets: { id: Dietary; label: string }[] = [
  { id: "all", label: "All" },
  { id: "vegan", label: "Veg" },
  { id: "spicy", label: "Spicy" },
  { id: "protein", label: "Non-Veg" },
  { id: "budget", label: "Under ₹150" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function MenuPage() {
  const { addToCart } = useApp();
  const [mood, setMood] = useState<Mood>("all");
  const [diet, setDiet] = useState<Dietary>("all");
  const [active, setActive] = useState<Dish | null>(null);
  const [added, setAdded] = useState<string | null>(null);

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

  const aiSuggestion = useMemo(() => {
    if (mood === "all") return null;
    return filtered.find((d) => d.signature) ?? filtered[0];
  }, [mood, filtered]);

  const handleAdd = (dish: Dish) => {
    addToCart({
      dishId: dish.id,
      name: dish.name,
      price: dish.price,
      basePrice: dish.price,
      image: dish.image,
      quantity: 1,
    });
    setAdded(dish.id);
    setTimeout(() => setAdded(null), 1500);
  };

  return (
    <main className="relative max-w-full overflow-hidden pt-32">
      {/* Hero */}
      <section className="relative overflow-hidden pb-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(201,169,97,0.1), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <div className="eyebrow">Our Menu</div>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-5 max-w-3xl font-display text-[clamp(2rem,7vw,5.5rem)] font-medium leading-[1.1] text-[#f5efe6]">
              Fresh ingredients.{" "}
              <span className="gold-shimmer italic font-light">Bold flavours.</span>{" "}
              Affordable prices.
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/65">
              Pizzas, pasta, burgers, wraps, and more — all made fresh with quality ingredients.
              Pick your mood and find your favourite.
            </p>
          </Reveal>

          <Reveal delay={280}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/delivery" className="btn-gold">
                <span>Order now</span>
              </Link>
              <Link href="/dine-in" className="btn-ghost">
                Dine with us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI Mood filter */}
      <section className="sticky top-16 z-30 w-full border-y border-white/5 bg-[#050505]/85 backdrop-blur-xl sm:top-20 md:top-24 lg:top-28">
        <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6 lg:px-10 lg:py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="scroll-x -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0 lg:gap-1.5">
            <div className="flex items-center gap-1.5 rounded-2xl glass p-2 lg:flex-wrap">
                {moods.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMood(m.id)}
                    className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2.5 text-[9px] font-medium uppercase tracking-[0.18em] transition min-h-[44px] sm:px-4 sm:py-2 sm:text-[10px] ${
                      mood === m.id ? "text-[#0a0a0a]" : "text-white/65 hover:text-[#f5efe6]"
                    }`}
                  >
                    {mood === m.id && (
                      <motion.span
                        layoutId="mood-pill-page"
                        className="absolute inset-0 rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e]"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative">{m.emoji}</span>
                    <span className="relative whitespace-nowrap">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/45">
              {diets.map((d, i) => (
                <span key={d.id} className="flex items-center gap-2">
                  <button
                    onClick={() => setDiet(d.id)}
                    className={`transition ${
                      diet === d.id ? "text-[#c9a961]" : "hover:text-[#f5efe6]"
                    }`}
                  >
                    {d.label}
                  </button>
                  {i < diets.length - 1 && <span className="text-white/15">·</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Suggestion */}
      {aiSuggestion && (
        <section className="border-b border-white/5 bg-gradient-to-br from-[#c9a961]/10 via-[#0a0a0a] to-[#0a0a0a] py-8">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a961]/15 text-[#c9a961]">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 2L9 9 2 9.5l5.5 4.5L5 22l7-4 7 4-2.5-8L22 9.5 15 9z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Chef recommends · {mood}
                  </p>
                  <p className="mt-0.5 font-display text-lg text-[#f5efe6]">
                    Try the {aiSuggestion.name} — ₹{aiSuggestion.price}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleAdd(aiSuggestion)}
                className="rounded-full border border-[#c9a961] bg-[#c9a961] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a] transition hover:bg-[#e8c87a]"
              >
                {added === aiSuggestion.id ? "Added ✓" : `Add · ₹${aiSuggestion.price}`}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Grid */}
      <section className="relative max-w-full overflow-hidden py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="grid max-w-full grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((dish, idx) => (
                <motion.article
                  key={dish.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, delay: idx * 0.04, ease }}
                  className="group flex flex-col overflow-hidden rounded-md text-left"
                >
                  <button
                    onClick={() => setActive(dish)}
                    className="relative aspect-[4/3] w-full overflow-hidden"
                  >
                    <DishImage
                      dish={dish}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    {dish.signature && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#c9a961]/50 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
                        <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor">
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
                  </button>
                  <div className="flex-1 border-x border-b border-white/8 bg-gradient-to-b from-white/[0.02] to-transparent p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg text-[#f5efe6]">{dish.name}</h3>
                      {dish.popular && (
                        <span className="text-[9px] uppercase tracking-[0.18em] text-[#c9a961]">
                          ★ Popular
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
                    </div>
                    <button
                      onClick={() => handleAdd(dish)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961] transition hover:bg-[#c9a961] hover:text-[#0a0a0a] min-h-[44px] sm:py-2.5"
                    >
                      {added === dish.id ? (
                        <>
                          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                          Added ✓
                        </>
                      ) : (
                        <>
                          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                          Add to order · ₹{dish.price}
                        </>
                      )}
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <p className="mt-12 text-center text-sm text-white/45">
              No matches. Try a different combination.
            </p>
          )}
        </div>
      </section>

      {/* Dish detail modal */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/85 backdrop-blur-md p-4 sm:items-center"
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
                  <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                      {active.category}
                    </p>
                    <h3 className="mt-2 font-display text-3xl text-[#f5efe6]">{active.name}</h3>
                  </div>
                  <span className="font-display text-2xl text-[#c9a961]">₹{active.price}</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white/70">{active.description}</p>

                <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
                  {active.subcategory && (
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">Category</p>
                      <p className="mt-1 text-[#f5efe6] capitalize">{active.subcategory}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">Tags</p>
                    <p className="mt-1 text-[#f5efe6]">
                      {active.tags.map(t => t).join(", ") || "Classic"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.22em] text-white/40">Chef's note</p>
                    <p className="mt-1 italic text-[#c9a961]">"Freshly made, always."</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    handleAdd(active);
                    setActive(null);
                  }}
                  className="btn-gold mt-7 w-full"
                >
                  <span>Add to order · ₹{active.price}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pizza Builder Button */}
      <div className="fixed bottom-5 right-5 z-40">
        <Link
          href="/pizza-builder"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] transition hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(201,169,97,0.4)]"
          aria-label="Build your own pizza"
        >
          <svg className="h-6 w-6 text-[#0a0a0a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v8M8 12h8" strokeLinecap="round" />
            <path d="M6 6l2 2M18 6l-2 2M6 18l2-2M18 18l-2-2" strokeLinecap="round" />
          </svg>
        </Link>
      </div>
    </main>
  );
}
