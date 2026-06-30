"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";

type PizzaCategory = "veg" | "nonveg" | "mixed";

type Topping = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  color: string;
  veg: boolean;
};

const allToppings: Topping[] = [
  { id: "top-onion", name: "Onion", price: 20, emoji: "🧅", color: "#e052c1", veg: true },
  { id: "top-capsicum", name: "Capsicum", price: 20, emoji: "🫑", color: "#27ae60", veg: true },
  { id: "top-mushroom", name: "Mushroom", price: 30, emoji: "🍄", color: "#a07855", veg: true },
  { id: "top-olive", name: "Black Olive", price: 30, emoji: "🫒", color: "#1b1c1e", veg: true },
  { id: "top-corn", name: "Golden Corn", price: 20, emoji: "🌽", color: "#f1c40f", veg: true },
  { id: "top-paneer", name: "Paneer", price: 40, emoji: "🧀", color: "#fdfefe", veg: true },
  { id: "top-cheese", name: "Extra Cheese", price: 30, emoji: "🧀", color: "#f5d76e", veg: true },
  { id: "top-tomato", name: "Tomato", price: 20, emoji: "🍅", color: "#e74c3c", veg: true },
  { id: "top-jalapeno", name: "Jalapeño", price: 25, emoji: "🌶️", color: "#27ae60", veg: true },
  { id: "top-chicken", name: "Chicken Tikka", price: 60, emoji: "🍗", color: "#b08d57", veg: false },
  { id: "top-pepperoni", name: "Pepperoni", price: 55, emoji: "🥓", color: "#c0392b", veg: false },
  { id: "top-bbq", name: "BBQ Chicken", price: 60, emoji: "🍖", color: "#8e44ad", veg: false },
];

const toppingPositions: Record<string, { x: number; y: number }[]> = {
  "top-onion": [{ x: 120, y: 130 }, { x: 190, y: 100 }, { x: 260, y: 140 }, { x: 150, y: 200 }, { x: 240, y: 210 }, { x: 130, y: 260 }],
  "top-capsicum": [{ x: 100, y: 180 }, { x: 210, y: 150 }, { x: 270, y: 200 }, { x: 160, y: 260 }, { x: 230, y: 260 }],
  "top-mushroom": [{ x: 140, y: 110 }, { x: 200, y: 180 }, { x: 150, y: 240 }, { x: 260, y: 170 }, { x: 220, y: 230 }],
  "top-olive": [{ x: 170, y: 140 }, { x: 120, y: 210 }, { x: 240, y: 180 }, { x: 180, y: 230 }],
  "top-corn": [{ x: 160, y: 170 }, { x: 220, y: 130 }, { x: 140, y: 150 }, { x: 180, y: 190 }, { x: 210, y: 200 }, { x: 250, y: 150 }, { x: 170, y: 250 }, { x: 200, y: 260 }],
  "top-paneer": [{ x: 110, y: 150 }, { x: 230, y: 110 }, { x: 190, y: 210 }, { x: 270, y: 230 }, { x: 130, y: 220 }],
  "top-cheese": [{ x: 135, y: 165 }, { x: 205, y: 135 }, { x: 155, y: 215 }, { x: 225, y: 195 }, { x: 250, y: 165 }],
  "top-tomato": [{ x: 160, y: 120 }, { x: 240, y: 160 }, { x: 130, y: 190 }, { x: 220, y: 240 }, { x: 180, y: 270 }],
  "top-jalapeno": [{ x: 120, y: 160 }, { x: 220, y: 120 }, { x: 250, y: 220 }, { x: 150, y: 230 }, { x: 200, y: 150 }],
  "top-chicken": [{ x: 130, y: 140 }, { x: 240, y: 130 }, { x: 160, y: 220 }, { x: 250, y: 240 }, { x: 190, y: 260 }],
  "top-pepperoni": [{ x: 110, y: 170 }, { x: 210, y: 110 }, { x: 260, y: 190 }, { x: 140, y: 250 }, { x: 230, y: 220 }, { x: 170, y: 150 }],
  "top-bbq": [{ x: 150, y: 130 }, { x: 230, y: 150 }, { x: 120, y: 230 }, { x: 240, y: 250 }, { x: 190, y: 190 }],
};

const basePrice = 199;
const crusts = [
  { id: "normal", name: "Normal", price: 0 },
  { id: "thin", name: "Thin", price: 0 },
  { id: "cheese-burst", name: "Cheese Burst", price: 50 },
  { id: "pan", name: "Pan", price: 0 },
];
const sauces = [
  { id: "marinara", name: "Classic Marinara", price: 0 },
  { id: "chipotle", name: "Spicy Chipotle", price: 0 },
  { id: "garlic", name: "White Garlic", price: 15 },
  { id: "bbq", name: "BBQ", price: 10 },
];

function ToppingRing({
  toppings,
  selected,
  onToggle,
}: {
  toppings: Topping[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="relative w-full max-w-[500px] mx-auto aspect-square">
      {/* Ring track */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(201,169,97,0.12)" strokeWidth="1" strokeDasharray="4 4" />
      </svg>

      {/* Topping items arranged in a circle around the pizza */}
      {toppings.map((topping, index) => {
        const angle = (index / toppings.length) * 360 - 90;
        const rad = (angle * Math.PI) / 180;
        const r = 72; // radius of the ring
        const cx = 50 + (r / 200) * 100;
        const cy = 50 + (r / 200) * 100;
        const px = 50 + ((r * Math.cos(rad)) / 200) * 100;
        const py = 50 + ((r * Math.sin(rad)) / 200) * 100;
        const active = selected.includes(topping.id);

        return (
          <motion.button
            key={topping.id}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onToggle(topping.id)}
            className={`absolute rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer z-10 ${
              active
                ? "bg-[#c9a961] shadow-[0_0_15px_rgba(201,169,97,0.5)]"
                : "bg-[#1a1a1a] border border-white/15 hover:border-[#c9a961]/60 hover:bg-[#c9a961]/10"
            }`}
            style={{
              left: `${px}%`,
              top: `${py}%`,
              width: "48px",
              height: "48px",
              transform: "translate(-50%, -50%)",
            }}
          >
            <span className="text-lg leading-none">{topping.emoji}</span>
            {active && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[8px] text-white font-bold"
              >
                ✓
              </motion.span>
            )}
          </motion.button>
        );
      })}

      {/* Center labels */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <p className="text-[8px] uppercase tracking-wider text-white/30">Tap toppings</p>
        <p className="text-[7px] text-white/20">to add on pizza</p>
      </div>
    </div>
  );
}

function PizzaCanvas({
  crust,
  sauce,
  cheeseLevel,
  toppings,
}: {
  crust: string;
  sauce: string;
  cheeseLevel: number;
  toppings: string[];
}) {
  const canvasRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={canvasRef}
      className="relative w-full aspect-square max-w-[460px] mx-auto flex items-center justify-center"
    >
      <style>{`
        @keyframes steamRise {
          0% { transform: translateY(15px) translateX(0) scale(0.85); opacity: 0; }
          30% { opacity: 0.25; filter: blur(3.5px); }
          60% { opacity: 0.15; filter: blur(5.5px); }
          100% { transform: translateY(-45px) translateX(8px) scale(1.25); opacity: 0; }
        }
        @keyframes glowPulse {
          0%, 100% { filter: drop-shadow(0 0 12px rgba(201, 169, 97, 0.35)); }
          50% { filter: drop-shadow(0 0 24px rgba(201, 169, 97, 0.55)); }
        }
        .steam-wave { animation: steamRise 4.5s ease-in-out infinite; }
        .heat-glow { animation: glowPulse 4s ease-in-out infinite; }
      `}</style>

      <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
        <rect x="25" y="25" width="350" height="350" rx="20" fill="#1b1c1e" stroke="#2c2d30" strokeWidth="2" />
      </svg>

      {/* Pizza container */}
      <div className="heat-glow relative flex items-center justify-center z-[2]" style={{ width: "72%", height: "72%" }}>
        {/* Pizza base bread - realistic dough */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(ellipse at 40% 40%, #f5d76e 0%, #e8c87a 20%, #d4a654 40%, #b87c3b 65%, #8e5d36 100%)",
            boxShadow: "0 10px 35px rgba(0,0,0,0.7), inset 0 -8px 25px rgba(0,0,0,0.4), inset 0 4px 15px rgba(255,200,100,0.15)",
            border: `${crust === "cheese-burst" ? "10" : crust === "thin" ? "3" : "6"}px solid ${crust === "cheese-burst" ? "#d2994c" : crust === "thin" ? "#9e6024" : "#b87c3b"}`,
          }}
        >
          {/* Dough texture dots */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300">
            {Array.from({ length: 18 }).map((_, i) => {
              const angle = Math.random() * 360;
              const dist = 30 + Math.random() * 70;
              const rad = (angle * Math.PI) / 180;
              const x = 150 + dist * Math.cos(rad);
              const y = 150 + dist * Math.sin(rad);
              return <circle key={i} cx={x} cy={y} r={1.5 + Math.random() * 2} fill="rgba(180,120,50,0.25)" />;
            })}
          </svg>
        </div>

        {/* Sauce layer */}
        <div
          className="absolute rounded-full"
          style={{
            background: `radial-gradient(ellipse, ${
              sauce === "chipotle" ? "rgba(230,126,34,0.5)" :
              sauce === "garlic" ? "rgba(253,251,247,0.35)" :
              sauce === "bbq" ? "rgba(74,28,13,0.5)" :
              "rgba(192,57,43,0.45)"
            }, transparent 70%)`,
            width: "86%",
            height: "86%",
            margin: "7%",
          }}
        />

        {/* Sauce swirl details */}
        <svg className="absolute w-[70%] h-[70%] pointer-events-none" viewBox="0 0 200 200">
          <path d="M60,100 Q80,70 100,100 T140,100" stroke="rgba(180,60,40,0.15)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M80,120 Q100,90 120,120" stroke="rgba(180,60,40,0.10)" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>

        {/* Cheese layer */}
        <div
          className="absolute rounded-full"
          style={{
            background: `radial-gradient(ellipse at 45% 45%, ${
              cheeseLevel === 2 ? "rgba(249,202,36,0.45)" :
              cheeseLevel === 0 ? "rgba(245,215,110,0.08)" :
              "rgba(245,215,110,0.28)"
            }, transparent 65%)`,
            width: "82%",
            height: "82%",
            margin: "9%",
          }}
        >
          {/* Cheese bubbles on double cheese */}
          {cheeseLevel === 2 && (
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300">
              {Array.from({ length: 8 }).map((_, i) => (
                <circle
                  key={i}
                  cx={60 + Math.random() * 180}
                  cy={60 + Math.random() * 180}
                  r={3 + Math.random() * 5}
                  fill="#e67e22"
                  opacity={0.5}
                />
              ))}
            </svg>
          )}
        </div>

        {/* Cheese burst border */}
        {crust === "cheese-burst" && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400">
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i * 360) / 16;
              const r = (a * Math.PI) / 180;
              const cx = 200 + 150 * Math.cos(r);
              const cy = 200 + 150 * Math.sin(r);
              return <circle key={i} cx={cx} cy={cy} r="6" fill="#f1c40f" filter="drop-shadow(0 1px 3px rgba(0,0,0,0.6))" />;
            })}
          </svg>
        )}

        {/* Slice lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
          {[0, 45, 90, 135].map((angle) => {
            const rad = (angle * Math.PI) / 180;
            return (
              <line
                key={angle}
                x1={200 + 45 * Math.cos(rad)}
                y1={200 + 45 * Math.sin(rad)}
                x2={200 + 155 * Math.cos(rad)}
                y2={200 + 155 * Math.sin(rad)}
                stroke="#b08d3e" strokeWidth="2" opacity={0.4} strokeDasharray="4 3"
              />
            );
          })}
          <circle cx="200" cy="200" r="45" fill="none" stroke="#b08d3e" strokeWidth="1.5" opacity={0.3} />
        </svg>

        {/* Toppings on the pizza */}
        {toppings.map((topId) => {
          const positions = toppingPositions[topId] ?? [];
          return positions.map((pos, i) => (
            <motion.div
              key={`${topId}-${i}`}
              initial={{ scale: 0, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 250, damping: 18, delay: i * 0.04 }}
              className="absolute pointer-events-none"
              style={{ left: `${(pos.x / 400) * 100}%`, top: `${(pos.y / 400) * 100}%`, transform: "translate(-50%, -50%)" }}
            >
              {topId === "top-onion" && (
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="#e052c1" strokeWidth="3" />
                  <circle cx="12" cy="12" r="6" fill="none" stroke="#f6c2f0" strokeWidth="2" />
                </svg>
              )}
              {topId === "top-capsicum" && (
                <path d="M5 8 C8 4 16 4 19 8 C16 10 8 10 5 8 Z" fill="#27ae60" stroke="#1e8449" strokeWidth="1.5" />
              )}
              {topId === "top-mushroom" && (
                <g>
                  <ellipse cx="12" cy="11" rx="7" ry="5.5" fill="#a07855" stroke="#78563a" strokeWidth="0.8" />
                  <rect x="9" y="15" width="6" height="7" rx="2" fill="#dfc0a2" />
                </g>
              )}
              {topId === "top-olive" && (
                <g>
                  <circle cx="12" cy="12" r="6" fill="#1b1c1e" />
                  <circle cx="12" cy="12" r="2.5" fill="none" stroke="#333" strokeWidth="1.2" />
                  <circle cx="10" cy="10" r="1.5" fill="#fff" opacity="0.35" />
                </g>
              )}
              {topId === "top-corn" && (
                <ellipse cx="12" cy="12" rx="4.5" ry="5.5" fill="#f1c40f" stroke="#d4ac0d" strokeWidth="0.8" />
              )}
              {topId === "top-paneer" && (
                <rect x="5" y="5" width="14" height="13" rx="2" fill="#fdfefe" stroke="#d5dbdb" strokeWidth="0.8" />
              )}
              {topId === "top-cheese" && (
                <path d="M4 10 Q12 2 20 10 Q22 18 14 22 Q6 18 4 10 Z" fill="#f5d76e" opacity="0.9" />
              )}
              {topId === "top-tomato" && (
                <circle cx="12" cy="12" r="7.5" fill="#e74c3c" stroke="#c0392b" strokeWidth="0.8" />
              )}
              {topId === "top-jalapeno" && (
                <ellipse cx="12" cy="12" rx="3" ry="7.5" fill="#27ae60" stroke="#1e8449" strokeWidth="0.8" />
              )}
              {topId === "top-chicken" && (
                <path d="M6 14 Q12 4 18 14 Q12 20 6 14 Z" fill="#b08d57" stroke="#7e5a2c" strokeWidth="0.8" />
              )}
              {topId === "top-pepperoni" && (
                <circle cx="12" cy="12" r="8" fill="#c0392b" stroke="#922b21" strokeWidth="0.8" />
              )}
              {topId === "top-bbq" && (
                <path d="M4 12 Q8 4 12 12 Q16 4 20 12 Q16 20 12 12 Q8 20 4 12 Z" fill="#8e44ad" stroke="#6c3483" strokeWidth="0.8" />
              )}
            </motion.div>
          ));
        })}
      </div>

      {/* Steam */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 400 400">
        <path d="M 170,220 Q 175,200 170,180 T 170,140" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "0s" }} />
        <path d="M 200,210 Q 205,190 200,170 T 200,130" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "1.5s" }} />
        <path d="M 230,230 Q 235,205 230,185 T 230,145" fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="2.5" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "3s" }} />
      </svg>
    </div>
  );
}

export default function PizzaBuilderPage() {
  const { addToCart } = useApp();
  const [category, setCategory] = useState<PizzaCategory>("veg");
  const [crust, setCrust] = useState("normal");
  const [sauce, setSauce] = useState("marinara");
  const [cheeseLevel, setCheeseLevel] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"build" | "toppings">("build");

  const filteredToppings = useMemo(() => {
    if (category === "veg") return allToppings.filter((t) => t.veg);
    if (category === "nonveg") return allToppings.filter((t) => !t.veg);
    return allToppings;
  }, [category]);

  const totalPrice = useMemo(() => {
    const c = crusts.find((x) => x.id === crust)?.price ?? 0;
    const s = sauces.find((x) => x.id === sauce)?.price ?? 0;
    const ch = cheeseLevel === 2 ? 40 : 0;
    const tops = selectedToppings.reduce((sum, id) => sum + (allToppings.find((t) => t.id === id)?.price ?? 0), 0);
    return (basePrice + c + s + ch + tops) * quantity;
  }, [crust, sauce, cheeseLevel, selectedToppings, quantity]);

  const handleToggleTopping = useCallback((id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }, []);

  const handleClearToppings = useCallback(() => setSelectedToppings([]), []);
  const handleAddToCart = useCallback(() => {
    addToCart({
      dishId: `custom-pizza-${Date.now()}`,
      name: `Custom ${category === "veg" ? "Veg" : category === "nonveg" ? "Non-Veg" : "Mixed"} Pizza`,
      price: totalPrice,
      basePrice: totalPrice,
      image: "/logo.png",
      quantity,
      notes: `Crust: ${crusts.find((x) => x.id === crust)?.name}, Sauce: ${sauces.find((x) => x.id === sauce)?.name}`,
      modifiers: selectedToppings.map((id) => allToppings.find((t) => t.id === id)?.name).filter(Boolean) as string[],
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }, [category, crust, sauce, cheeseLevel, selectedToppings, totalPrice, quantity, addToCart]);

  const pizzaName = `Custom ${category === "veg" ? "Veg" : category === "nonveg" ? "Non-Veg" : "Mixed"} Pizza`;

  return (
    <main className="relative min-h-screen pt-24 pb-16 max-w-full overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(201,169,97,0.08), transparent 60%)" }} />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-2 max-w-full">
          <Link href="/menu" className="text-[9px] uppercase tracking-[0.24em] text-[#c9a961] hover:underline">
            ← Back to menu
          </Link>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-[#f5efe6]">Pizza Builder</h1>
            <p className="text-xs text-white/50 mt-1">Select toppings from the ring around the pizza — watch it build live</p>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-6">
          {(["veg", "nonveg", "mixed"] as const).map((cat) => (
            <button key={cat} onClick={() => { setCategory(cat); setSelectedToppings([]); }}
              className={`relative rounded-full px-5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] transition ${
                category === cat ? "text-[#0a0a0a]" : "border border-white/10 text-white/55 hover:text-[#f5efe6]"
              }`}
            >
              {category === cat && (
                <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e]" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
              )}
              <span className="relative flex items-center gap-1.5">
                {cat === "veg" ? "🌱" : cat === "nonveg" ? "🍗" : "🥓"} {cat === "veg" ? "Veg" : cat === "nonveg" ? "Non-Veg" : "Mixed"}
              </span>
            </button>
          ))}
        </div>

        {/* Tab switcher for mobile */}
        <div className="flex gap-1 mb-4 sm:hidden">
          <button onClick={() => setActiveTab("build")} className={`flex-1 py-2 text-[9px] uppercase tracking-wider rounded border transition ${activeTab === "build" ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]" : "border-white/10 text-white/40"}`}>Build</button>
          <button onClick={() => setActiveTab("toppings")} className={`flex-1 py-2 text-[9px] uppercase tracking-wider rounded border transition ${activeTab === "toppings" ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]" : "border-white/10 text-white/40"}`}>
            Toppings {selectedToppings.length > 0 && `(${selectedToppings.length})`}
          </button>
        </div>

        {/* Main layout */}
        <div className="grid max-w-full grid-cols-1 lg:grid-cols-5 gap-6">
          {/* LEFT: Pizza canvas + topping ring (3 cols) */}
          <div className={`lg:col-span-3 space-y-4 ${activeTab === "toppings" ? "hidden sm:block" : ""}`}>
            {/* Pizza */}
            <div className="max-w-full overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-b from-[#0a0a0a] to-[#050505] p-4 sm:p-6">
              <PizzaCanvas crust={crust} sauce={sauce} cheeseLevel={cheeseLevel} toppings={selectedToppings} />
            </div>

            {/* Topping ring selector */}
            <div className="rounded-2xl border border-white/8 bg-[#0a0a0a] p-4 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
                  {category === "veg" ? "🌱 Veg" : category === "nonveg" ? "🍗 Non-Veg" : "🥓 Mixed"} Toppings
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] text-white/40">{selectedToppings.length} selected</span>
                  {selectedToppings.length > 0 && (
                    <button onClick={handleClearToppings} className="text-[9px] text-rose-400 hover:underline">Clear</button>
                  )}
                </div>
              </div>
              <ToppingRing toppings={filteredToppings} selected={selectedToppings} onToggle={handleToggleTopping} />
              <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                {filteredToppings.map((t) => (
                  <button key={t.id} onClick={() => handleToggleTopping(t.id)}
                    className={`text-[9px] px-2 py-0.5 rounded-full border transition ${
                      selectedToppings.includes(t.id) ? "bg-[#c9a961]/20 border-[#c9a961] text-[#c9a961]" : "border-white/8 text-white/40 hover:text-white/70"
                    }`}
                  >
                    {t.emoji} {t.name} +₹{t.price}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Controls panel (2 cols) */}
          <div className={`lg:col-span-2 space-y-3 ${activeTab === "build" ? "hidden sm:block" : ""}`}>
            {/* Crust */}
            <div className="rounded-xl border border-white/8 bg-[#0a0a0a] p-4">
              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961] mb-2">Crust</p>
              <div className="grid grid-cols-2 gap-1.5">
                {crusts.map((c) => (
                  <button key={c.id} onClick={() => setCrust(c.id)}
                    className={`rounded-lg border px-2.5 py-2 text-[10px] transition ${
                      crust === c.id ? "border-[#c9a961] bg-[#c9a961]/15 text-[#c9a961]" : "border-white/8 text-white/55 hover:border-white/25"
                    }`}
                  >
                    {c.name}{c.price > 0 && <span className="block text-[8px] text-white/35">+₹{c.price}</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Sauce */}
            <div className="rounded-xl border border-white/8 bg-[#0a0a0a] p-4">
              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961] mb-2">Sauce</p>
              <div className="grid grid-cols-2 gap-1.5">
                {sauces.map((s) => (
                  <button key={s.id} onClick={() => setSauce(s.id)}
                    className={`rounded-lg border px-2.5 py-2 text-[10px] transition ${
                      sauce === s.id ? "border-[#c9a961] bg-[#c9a961]/15 text-[#c9a961]" : "border-white/8 text-white/55 hover:border-white/25"
                    }`}
                  >
                    {s.name}{s.price > 0 && <span className="block text-[8px] text-white/35">+₹{s.price}</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Cheese */}
            <div className="rounded-xl border border-white/8 bg-[#0a0a0a] p-4">
              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961] mb-2">Cheese</p>
              <div className="flex gap-1.5">
                {["Light", "Regular", "Double"].map((lvl, idx) => (
                  <button key={lvl} onClick={() => setCheeseLevel(idx)}
                    className={`flex-1 rounded-lg border px-2.5 py-2 text-[10px] transition ${
                      cheeseLevel === idx ? "border-[#c9a961] bg-[#c9a961]/15 text-[#c9a961]" : "border-white/8 text-white/55 hover:border-white/25"
                    }`}
                  >
                    {lvl}{idx === 2 && <span className="block text-[8px] text-white/35">+₹40</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Price & Add to cart */}
            <div className="rounded-xl border border-white/8 bg-[#0a0a0a] p-4">
              <div className="space-y-1.5 mb-3 text-[10px]">
                <div className="flex justify-between text-white/50"><span>Base pizza</span><span className="text-[#f5efe6]">₹{basePrice}</span></div>
                {crusts.find((x) => x.id === crust)?.price ? <div className="flex justify-between text-white/50"><span>Crust ({crusts.find((x) => x.id === crust)?.name})</span><span className="text-[#c9a961]">+₹{crusts.find((x) => x.id === crust)?.price}</span></div> : null}
                {sauces.find((x) => x.id === sauce)?.price ? <div className="flex justify-between text-white/50"><span>Sauce</span><span className="text-[#c9a961]">+₹{sauces.find((x) => x.id === sauce)?.price}</span></div> : null}
                {cheeseLevel === 2 && <div className="flex justify-between text-white/50"><span>Double Cheese</span><span className="text-[#c9a961]">+₹40</span></div>}
                {selectedToppings.length > 0 && <div className="flex justify-between text-white/50"><span>Toppings ({selectedToppings.length})</span><span className="text-[#c9a961]">+₹{selectedToppings.reduce((s, id) => s + (allToppings.find((t) => t.id === id)?.price ?? 0), 0)}</span></div>}
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-display"><span className="text-[#f5efe6]">Total</span><span className="text-[#c9a961] text-lg">₹{totalPrice / quantity}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 rounded-full border border-white/10">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center text-white/50 hover:text-[#c9a961] text-sm">−</button>
                  <span className="min-w-[2ch] text-center text-xs text-[#f5efe6]">{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(20, q + 1))} className="flex h-9 w-9 items-center justify-center text-white/50 hover:text-[#c9a961] text-sm">+</button>
                </div>
                <button onClick={handleAddToCart} className="btn-gold flex-1 text-[10px] py-2.5">
                  {added ? "Added ✓" : `Add · ₹${totalPrice}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
