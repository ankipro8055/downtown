"use client";

import { useMemo, useState, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import type { Dish, CustomizationOption } from "@/app/lib/data";

type Props = {
  dish: Dish;
  selections: Record<string, string[]>;
  opts: CustomizationOption[];
};

const isVideoFile = (url?: string) => {
  if (!url) return false;
  return url.toLowerCase().endsWith(".mp4") || url.startsWith("data:video/") || url.includes(".mp4");
};

const pizzaToppingPositions: Record<string, { x: number; y: number }[]> = {
  "top-onion": [
    { x: 120, y: 130 }, { x: 190, y: 100 }, { x: 260, y: 140 },
    { x: 150, y: 200 }, { x: 240, y: 210 }, { x: 130, y: 260 },
  ],
  "top-capsicum": [
    { x: 100, y: 180 }, { x: 210, y: 150 }, { x: 270, y: 200 },
    { x: 160, y: 260 }, { x: 230, y: 260 },
  ],
  "top-mushroom": [
    { x: 140, y: 110 }, { x: 200, y: 180 }, { x: 150, y: 240 },
    { x: 260, y: 170 }, { x: 220, y: 230 },
  ],
  "top-olive": [
    { x: 170, y: 140 }, { x: 120, y: 210 }, { x: 240, y: 180 },
    { x: 180, y: 230 },
  ],
  "top-corn": [
    { x: 160, y: 170 }, { x: 220, y: 130 }, { x: 140, y: 150 },
    { x: 180, y: 190 }, { x: 210, y: 200 }, { x: 250, y: 150 },
    { x: 170, y: 250 }, { x: 200, y: 260 },
  ],
  "top-paneer": [
    { x: 110, y: 150 }, { x: 230, y: 110 }, { x: 190, y: 210 },
    { x: 270, y: 230 }, { x: 130, y: 220 },
  ],
  "top-cheese": [
    { x: 135, y: 165 }, { x: 205, y: 135 }, { x: 155, y: 215 },
    { x: 225, y: 195 }, { x: 250, y: 165 },
  ],
};

export default function CustomizationCanvas({
  dish,
  selections,
}: Props) {
  const category = dish.category;

  // Camera Orbit using MotionValues to prevent full component re-renders during dragging
  const rotateXVal = useMotionValue(34);
  const rotateYVal = useMotionValue(-20);
  const rotateX = useSpring(rotateXVal, { stiffness: 220, damping: 26 });
  const rotateY = useSpring(rotateYVal, { stiffness: 220, damping: 26 });

  const dragStart = useRef({ x: 0, y: 0, rx: 34, ry: -20 });
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, y: e.clientY, rx: rotateXVal.get(), ry: rotateYVal.get() };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    rotateXVal.set(Math.max(10, Math.min(88, dragStart.current.rx - dy * 0.4)));
    rotateYVal.set(dragStart.current.ry + dx * 0.4);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative flex h-64 w-full select-none items-center justify-center overflow-hidden border border-white/5 bg-[#0a0a0b] sm:h-80 lg:h-96"
      style={{ perspective: 1200 }}
    >
      {/* Self-contained CSS for steam rising and glow pulse effects */}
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
        .steam-wave {
          animation: steamRise 4.5s ease-in-out infinite;
        }
        .heat-glow-container {
          animation: glowPulse 4s ease-in-out infinite;
        }
      `}</style>

      {/* 3D Orbit Container */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d", width: 320, height: 320 }}
        className="relative heat-glow-container flex items-center justify-center"
      >
        {/* Pizzas */}
        {(category === "veg-pizza" || category === "nonveg-pizza") && (
          <PizzaCanvas dish={dish} selections={selections} />
        )}

        {/* Burgers */}
        {category === "burgers" && (
          <BurgerCanvas selections={selections} dishImage={dish.image} />
        )}

        {/* Pasta */}
        {category === "pasta" && (
          <PastaCanvas selections={selections} dishName={dish.name} />
        )}

        {/* Chicken Sides */}
        {category === "chicken" && (
          <ChickenCanvas dish={dish} selections={selections} />
        )}

        {/* Appetizers */}
        {category === "appetizers" && (
          <AppetizerCanvas dish={dish} selections={selections} />
        )}

        {/* Wraps */}
        {category === "wraps" && (
          <WrapCanvas selections={selections} dishName={dish.name} />
        )}

        {/* Beverages & Desserts */}
        {category === "beverages" && (
          <BeverageCanvas dish={dish} selections={selections} />
        )}

        {/* Rising Steam Hot-Food Effect Overlay */}
        {(category === "veg-pizza" ||
          category === "nonveg-pizza" ||
          category === "pasta" ||
          category === "burgers" ||
          category === "chicken" ||
          category === "wraps" ||
          dish.id === "bev13" ||
          dish.name.toLowerCase().includes("momo")) && (
          <div className="absolute inset-0 z-50 pointer-events-none" style={{ transform: "translateZ(55px)" }}>
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <path d="M 170,220 Q 175,200 170,180 T 170,140" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "0s" }} />
              <path d="M 200,210 Q 205,190 200,170 T 200,130" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "1.5s" }} />
              <path d="M 230,230 Q 225,205 230,185 T 230,145" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3" strokeLinecap="round" className="steam-wave" style={{ animationDelay: "3s" }} />
            </svg>
          </div>
        )}
      </motion.div>

      {/* Overlay Title */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent px-6 pb-4 pt-12">
        <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
          {dish.category.replace("-", " · ")}
        </p>
        <h2 className="mt-1 font-display text-2xl text-[#f5efe6] sm:text-3xl">
          {dish.name}
        </h2>
      </div>
    </div>
  );
}

// ── SUBCOMPONENTS ──

function DippingSauce({ type, x, y }: { type: string; x: number; y: number }) {
  let color = "rgba(0,0,0,0)";
  let speckColor = "rgba(0,0,0,0)";
  let name = "";
  if (type === "dip-mayo" || type === "ed-mayo" || type === "ad-mayo") {
    color = "#fafafa";
    name = "Mayo";
  } else if (type === "dip-bbq" || type === "ed-bbq" || type === "ad-bbq") {
    color = "#4a1c0d";
    name = "BBQ";
  } else if (type === "dip-peri" || type === "pair-peri" || type === "ad-peri") {
    color = "#e65c00";
    name = "Peri Peri";
  } else if (type === "dip-sweet") {
    color = "#d35400";
    speckColor = "#c0392b";
    name = "Sweet Chilli";
  } else if (type === "ad-ketchup") {
    color = "#c0392b";
    name = "Ketchup";
  } else if (type === "pair-cheese") {
    color = "#f1c40f";
    name = "Cheese Dip";
  } else {
    return null;
  }

  return (
    <g transform={`translate(${x}, ${y})`} filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))">
      <circle cx="0" cy="0" r="18" fill="#252629" stroke="#3e3f43" strokeWidth="1.5" />
      <circle cx="0" cy="0" r="14" fill={color} />
      {speckColor !== "rgba(0,0,0,0)" && (
        <>
          <circle cx="-3" cy="2" r="1" fill={speckColor} />
          <circle cx="4" cy="-3" r="1.2" fill={speckColor} />
          <circle cx="1" cy="4" r="0.8" fill={speckColor} />
        </>
      )}
      <path d="M -8 -8 A 12 12 0 0 1 -2 -11" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
      <text x="0" y="24" fill="rgba(255,255,255,0.45)" fontSize="7" textAnchor="middle" fontWeight="bold" letterSpacing="0.05em">
        {name}
      </text>
    </g>
  );
}

function PizzaCanvas({ dish, selections }: { dish: Dish; selections: Record<string, string[]> }) {
  const slices = (selections["slices"] ?? [])[0] ?? "slices-8";
  const sliceAnglesMap: Record<string, number[]> = {
    "slices-4": [0, 90],
    "slices-6": [0, 60, 120],
    "slices-8": [0, 45, 90, 135],
    "slices-12": [0, 30, 60, 90, 120, 150],
  };
  const activeAngles = sliceAnglesMap[slices] ?? [0, 45, 90, 135];

  const sauce = (selections["sauce"] ?? [])[0] ?? "sauce-marinara";
  const crust = (selections["crust"] ?? [])[0] ?? "crust-normal";
  const cheese = (selections["cheese-level"] ?? [])[0] ?? "cheese-regular";
  const toppings = selections["toppings"] ?? [];
  const pairing = (selections["pairing"] ?? [])[0] ?? "pair-none";

  const sauceColor =
    sauce === "sauce-chipotle" ? "rgba(230, 126, 34, 0.45)" :
    sauce === "sauce-garlic" ? "rgba(253, 251, 247, 0.35)" :
    "rgba(192, 57, 43, 0.45)"; // Classic marinara

  const cheeseColor =
    cheese === "cheese-double" ? "rgba(249, 202, 36, 0.4)" :
    cheese === "cheese-light" ? "rgba(245, 215, 110, 0.12)" :
    "rgba(245, 215, 110, 0.28)";

  const crustBorderColor =
    crust === "crust-thin" ? "#9e6024" :
    crust === "crust-cheese" ? "#d2994c" :
    "#b87c3b";

  const crustWidth = crust === "crust-thin" ? "3" : crust === "crust-cheese" ? "8" : "5";

  const isSmall = dish.name.includes("(S)") || dish.name.toLowerCase().includes("small");
  const isLarge = dish.name.includes("(L)") || dish.name.toLowerCase().includes("large");
  const plating = isSmall ? "skillet" : isLarge ? "marble" : "slate";

  return (
    <div className="h-full w-full relative" style={{ transformStyle: "preserve-3d" }}>
      {/* Platter Background Layer */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {plating === "skillet" && (
            <g>
              <rect x="300" y="188" width="85" height="24" rx="6" fill="#151618" stroke="#252629" strokeWidth="2" transform="rotate(30 200 200)" />
              <circle cx="365" cy="180" r="5" fill="#000" />
              <circle cx="200" cy="200" r="162" fill="#252629" stroke="#18191c" strokeWidth="8" />
            </g>
          )}
          {plating === "slate" && (
            <rect x="35" y="35" width="330" height="330" rx="20" fill="#1b1c1e" stroke="#2c2d30" strokeWidth="3" />
          )}
          {plating === "marble" && (
            <g>
              <rect x="15" y="180" width="370" height="40" rx="6" fill="none" stroke="#c9a961" strokeWidth="6" />
              <circle cx="200" cy="200" r="165" fill="#fafafa" stroke="#c9a961" strokeWidth="5" />
            </g>
          )}
          {crust === "crust-cheese" && (
            <g opacity="0.85">
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 360) / 12;
                const rad = (angle * Math.PI) / 180;
                const cx = 200 + 130 * Math.cos(rad);
                const cy = 200 + 130 * Math.sin(rad);
                return (
                  <circle key={i} cx={cx} cy={cy} r="4" fill="#f1c40f" filter="drop-shadow(0 1px 2px rgba(0,0,0,0.5))" />
                );
              })}
            </g>
          )}
          {pairing !== "pair-none" && <DippingSauce type={pairing} x={75} y={75} />}
        </svg>
      </div>

      {/* Pizza Base Dough Layer */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: "translateZ(10px)", transformStyle: "preserve-3d" }}
      >
        <div
          className="w-[74%] h-[74%] rounded-full overflow-hidden transition-all duration-300"
          style={{
            boxShadow: "0 10px 20px rgba(0,0,0,0.6), inset 0 2px 10px rgba(0,0,0,0.4)",
            border: `${crustWidth}px solid ${crustBorderColor}`
          }}
        >
          {isVideoFile(dish.image) ? (
            <video
              src={dish.image}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <Image
              src={dish.image}
              alt={dish.name}
              fill
              sizes="260px"
              className="object-cover"
            />
          )}
        </div>
      </div>

      {/* Sauce & Cheese Overlay Tints */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(12px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="130" fill={sauceColor} style={{ mixBlendMode: "multiply" }} />
          <circle cx="200" cy="200" r="122" fill={cheeseColor} style={{ mixBlendMode: "screen" }} />
          {cheese === "cheese-double" && (
            <g fill="#e67e22" opacity="0.6">
              <circle cx="160" cy="180" r="7" />
              <circle cx="240" cy="150" r="6" />
              <circle cx="190" cy="220" r="8" />
              <circle cx="220" cy="240" r="5" />
            </g>
          )}
        </svg>
      </div>

      {/* Slices Lines */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(14px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {activeAngles.map((angle) => {
            const rad = (angle * Math.PI) / 180;
            const x1 = 200 + 40 * Math.cos(rad);
            const y1 = 200 + 40 * Math.sin(rad);
            const x2 = 200 + 142 * Math.cos(rad);
            const y2 = 200 + 142 * Math.sin(rad);
            return (
              <line key={angle} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b08d3e" strokeWidth="2.5" opacity={0.7} strokeDasharray="5 3" />
            );
          })}
        </svg>
      </div>

      {/* Toppings Layer */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}>
        <AnimatePresence>
          {toppings.map((topSel) => {
            const [topId, placement = "whole"] = topSel.split("_");
            const positions = pizzaToppingPositions[topId] ?? [];

            return positions.map((pos, i) => {
              if (placement === "left" && pos.x > 200) return null;
              if (placement === "right" && pos.x < 200) return null;

              const key = `${topSel}-${i}`;

              return (
                <motion.div
                  key={key}
                  initial={{ z: 180, opacity: 0, scale: 0 }}
                  animate={{ z: 0, opacity: 1, scale: 1 }}
                  exit={{ z: 80, opacity: 0, scale: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 15, delay: i * 0.04 }}
                  className="absolute inset-0"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <svg viewBox="0 0 400 400" className="h-full w-full">
                    <g filter="drop-shadow(0 2px 3px rgba(0,0,0,0.45))">
                      {topId === "top-onion" && (
                        <g>
                          <circle cx={pos.x} cy={pos.y} r="9.5" fill="none" stroke="#e052c1" strokeWidth="2.5" />
                          <circle cx={pos.x} cy={pos.y} r="6.5" fill="none" stroke="#f6c2f0" strokeWidth="1.5" />
                        </g>
                      )}
                      {topId === "top-capsicum" && (
                        <path
                          d={`M${pos.x - 9} ${pos.y - 3} C${pos.x - 3} ${pos.y - 9} ${pos.x + 3} ${pos.y - 7} ${pos.x + 8} ${pos.y - 1} C${pos.x + 3} ${pos.y - 2} ${pos.x - 3} ${pos.y - 3} ${pos.x - 9} ${pos.y - 3} Z`}
                          fill="#27ae60" stroke="#1e8449" strokeWidth="1"
                        />
                      )}
                      {topId === "top-mushroom" && (
                        <g>
                          <ellipse cx={pos.x} cy={pos.y} rx="7.5" ry="5.5" fill="#a07855" stroke="#78563a" strokeWidth="0.8" />
                          <rect x={pos.x - 2.5} y={pos.y + 4} width="5" height="6.5" rx="1" fill="#dfc0a2" />
                        </g>
                      )}
                      {topId === "top-olive" && (
                        <g>
                          <circle cx={pos.x} cy={pos.y} r="5.5" fill="#1b1c1e" />
                          <circle cx={pos.x} cy={pos.y} r="2" fill="none" stroke="#333" strokeWidth="1" />
                          <circle cx={pos.x - 1.5} cy={pos.y - 1.5} r="1.2" fill="#fff" opacity="0.4" />
                        </g>
                      )}
                      {topId === "top-corn" && (
                        <g>
                          <ellipse cx={pos.x} cy={pos.y} rx="4" ry="4.8" fill="#f1c40f" stroke="#d4ac0d" strokeWidth="0.5" />
                          <ellipse cx={pos.x - 0.8} cy={pos.y - 1} rx="1.2" ry="1.5" fill="#fff" opacity="0.6" />
                        </g>
                      )}
                      {topId === "top-paneer" && (
                        <g>
                          <rect x={pos.x - 5.5} y={pos.y - 4.5} width="11" height="9" rx="1" fill="#fdfefe" stroke="#d5dbdb" strokeWidth="0.5" />
                          <line x1={pos.x - 4} y1={pos.y - 1} x2={pos.x + 4} y2={pos.y - 2} stroke="#7e5109" strokeWidth="1" />
                        </g>
                      )}
                      {topId === "top-cheese" && (
                        <g>
                          <path
                            d={`M${pos.x - 6} ${pos.y - 2} Q${pos.x} ${pos.y - 9} ${pos.x + 6} ${pos.y - 2} Q${pos.x + 8} ${pos.y + 4} ${pos.x + 2} ${pos.y + 7} Q${pos.x} ${pos.y + 9} ${pos.x - 2} ${pos.y + 6} Z`}
                            fill="#f5d76e" opacity="0.9"
                          />
                          <circle cx={pos.x - 1} cy={pos.y + 1} r="1.5" fill="#d35400" opacity="0.6" />
                        </g>
                      )}
                    </g>
                  </svg>
                </motion.div>
              );
            });
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function BurgerCanvas({ selections, dishImage }: { selections: Record<string, string[]>; dishImage: string }) {
  const addons = selections["addons"] ?? [];
  const hasExtraPatty = addons.includes("b-extra-patty");
  const hasExtraCheese = addons.includes("b-extra-cheese");
  const hasFries = addons.includes("b-fries");
  const pairing = (selections["pairing"] ?? [])[0] ?? "pair-none";

  return (
    <div className="h-full w-full relative" style={{ transform: "rotateX(12deg)", transformStyle: "preserve-3d" }}>
      {/* Plate */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="145" fill="#1b1c1e" stroke="#252629" strokeWidth="2" />
          {pairing !== "pair-none" && <DippingSauce type={pairing} x={75} y={100} />}
        </svg>
      </div>

      {/* Bottom Bun */}
      <div className="absolute inset-0" style={{ transform: "translateZ(10px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="70" fill="#d2994c" stroke="#b07d39" strokeWidth="2" filter="drop-shadow(0 3px 5px rgba(0,0,0,0.5))" />
        </svg>
      </div>

      {/* Lettuce */}
      <div className="absolute inset-0" style={{ transform: "translateZ(18px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <path d="M 130,200 C 130,170 150,140 180,140 C 200,130 220,140 240,150 C 260,140 280,160 270,190 C 280,210 260,240 230,240 C 200,250 170,240 150,230 Z" fill="#27ae60" opacity="0.9" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))" />
        </svg>
      </div>

      {/* Patty */}
      <div className="absolute inset-0" style={{ transform: "translateZ(26px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="68" fill="#5c3a21" stroke="#3d2411" strokeWidth="1" filter="drop-shadow(0 3px 4px rgba(0,0,0,0.4))" />
          <line x1="150" y1="170" x2="250" y2="170" stroke="#251408" strokeWidth="4" />
          <line x1="140" y1="200" x2="260" y2="200" stroke="#251408" strokeWidth="4" />
          <line x1="150" y1="230" x2="250" y2="230" stroke="#251408" strokeWidth="4" />
        </svg>
      </div>

      {/* Melted Cheese Slice */}
      <div className="absolute inset-0" style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect x="135" y="135" width="130" height="130" rx="8" transform="rotate(15 200 200)" fill="#f1c40f" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))" />
        </svg>
      </div>

      {/* Extra Cheese */}
      {hasExtraCheese && (
        <div className="absolute inset-0 animate-pulse" style={{ transform: "translateZ(34px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <rect x="135" y="135" width="130" height="130" rx="8" transform="rotate(45 200 200)" fill="#e67e22" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))" />
          </svg>
        </div>
      )}

      {/* Extra Patty */}
      {hasExtraPatty && (
        <div className="absolute inset-0" style={{ transform: "translateZ(42px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <circle cx="200" cy="200" r="68" fill="#4e301a" stroke="#2c1a0e" strokeWidth="1" filter="drop-shadow(0 3px 4px rgba(0,0,0,0.4))" />
            <line x1="145" y1="180" x2="255" y2="180" stroke="#1d0f06" strokeWidth="4" />
            <line x1="145" y1="210" x2="255" y2="210" stroke="#1d0f06" strokeWidth="4" />
          </svg>
        </div>
      )}

      {/* Tomato Slices */}
      <div className="absolute inset-0" style={{ transform: `translateZ(${hasExtraPatty ? 48 : 38}px)`, transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="170" cy="190" r="25" fill="#e74c3c" stroke="#c0392b" strokeWidth="2" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.35))" />
          <circle cx="170" cy="190" r="12" fill="none" stroke="#f5b041" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="230" cy="210" r="25" fill="#e74c3c" stroke="#c0392b" strokeWidth="2" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.35))" />
          <circle cx="230" cy="210" r="12" fill="none" stroke="#f5b041" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      </div>

      {/* Top Bun */}
      <div className="absolute inset-0" style={{ transform: `translateZ(${hasExtraPatty ? 56 : 46}px)`, transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="69" fill="#e67e22" stroke="#b05b11" strokeWidth="2" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))" />
          <ellipse cx="180" cy="180" rx="1.5" ry="3.5" fill="#fff" transform="rotate(30 180 180)" />
          <ellipse cx="210" cy="170" rx="1.5" ry="3.5" fill="#fff" transform="rotate(-15 210 170)" />
          <ellipse cx="220" cy="200" rx="1.5" ry="3.5" fill="#fff" transform="rotate(45 220 200)" />
          <ellipse cx="190" cy="210" rx="1.5" ry="3.5" fill="#fff" transform="rotate(-60 190 210)" />
          <ellipse cx="170" cy="200" rx="1.5" ry="3.5" fill="#fff" transform="rotate(10 170 200)" />
        </svg>
      </div>

      {/* Side Fries */}
      {hasFries && (
        <div className="absolute inset-0 animate-bounce" style={{ transform: "translateZ(8px) translateX(90px) translateY(45px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <path d="M 180,240 L 220,240 L 230,200 L 170,200 Z" fill="#e74c3c" filter="drop-shadow(0 3px 5px rgba(0,0,0,0.3))" />
            <rect x="180" y="160" width="6" height="42" fill="#f1c40f" transform="rotate(-15 183 202)" />
            <rect x="192" y="150" width="7" height="52" fill="#f1c40f" transform="rotate(-5 195 202)" />
            <rect x="204" y="155" width="6" height="47" fill="#f1c40f" transform="rotate(10 207 202)" />
            <rect x="214" y="165" width="6" height="37" fill="#f1c40f" transform="rotate(25 217 202)" />
          </svg>
        </div>
      )}
    </div>
  );
}

function PastaCanvas({ selections, dishName }: { selections: Record<string, string[]>; dishName: string }) {
  const addons = selections["addons"] ?? [];
  const spice = (selections["spice"] ?? [])[0] ?? "ps-mild";
  const hasExtraCheese = addons.includes("pasta-cheese");
  const hasExtraVeggies = addons.includes("pasta-veggies");
  const hasExtraChicken = addons.includes("pasta-chicken");

  // Determine sauce color based on name
  const nameLower = dishName.toLowerCase();
  let sauceColor = "#c0392b"; // default Red
  if (nameLower.includes("white")) {
    sauceColor = "#f4ecd8"; // White sauce
  } else if (nameLower.includes("makhani")) {
    sauceColor = "#e67e22"; // Makhani butter-orange
  } else if (nameLower.includes("tandoori")) {
    sauceColor = "#e74c3c"; // Tandoori spiced red-orange
  } else if (nameLower.includes("mix")) {
    sauceColor = "#d98880"; // Pinkish mix
  }

  const pennePositions = [
    { x: 170, y: 170, rot: 12 }, { x: 220, y: 160, rot: 45 }, { x: 190, y: 210, rot: -30 },
    { x: 150, y: 210, rot: 75 }, { x: 240, y: 200, rot: -15 }, { x: 210, y: 240, rot: 110 },
    { x: 170, y: 250, rot: -50 }, { x: 250, y: 240, rot: 35 }, { x: 180, y: 140, rot: 90 },
    { x: 230, y: 130, rot: -80 }, { x: 200, y: 180, rot: 0 }
  ];

  return (
    <div className="h-full w-full relative" style={{ transform: "rotateX(20deg)", transformStyle: "preserve-3d" }}>
      {/* Bowl */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="125" fill="#fdfefe" stroke="#d5dbdb" strokeWidth="5" filter="drop-shadow(0 8px 12px rgba(0,0,0,0.4))" />
          <circle cx="200" cy="200" r="105" fill={sauceColor} />
        </svg>
      </div>

      {/* Penne Pasta Noodles */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(14px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {pennePositions.map((pos, idx) => (
            <g key={idx} transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.rot})`} filter="drop-shadow(0 2px 2px rgba(0,0,0,0.3))">
              <path d="M -16,-5 L 16,-5 C 16,-5 12,5 12,5 L -16,5 Z" fill="#f39c12" stroke="#d35400" strokeWidth="0.8" />
              <ellipse cx="-16" cy="0" rx="3.5" ry="5" fill="#d35400" />
            </g>
          ))}
        </svg>
      </div>

      {/* Veggies */}
      {hasExtraVeggies && (
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            {/* Basil leaves */}
            <path d="M 150,160 Q 155,150 165,155 Q 160,165 150,160 Z" fill="#27ae60" stroke="#1e8449" strokeWidth="0.5" filter="drop-shadow(0 1px 2px rgba(0,0,0,0.3))" />
            <path d="M 230,180 Q 235,170 245,175 Q 240,185 230,180 Z" fill="#27ae60" stroke="#1e8449" strokeWidth="0.5" filter="drop-shadow(0 1px 2px rgba(0,0,0,0.3))" />
            {/* Olives */}
            <circle cx="175" cy="200" r="5" fill="#1b1c1e" />
            <circle cx="175" cy="200" r="1.5" fill="#c0392b" />
            <circle cx="215" cy="210" r="5" fill="#1b1c1e" />
            <circle cx="215" cy="210" r="1.5" fill="#c0392b" />
          </svg>
        </div>
      )}

      {/* Chicken */}
      {hasExtraChicken && (
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(24px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <path d="M 160,180 Q 170,170 178,178 Q 170,188 160,180 Z" fill="#b08d57" stroke="#7e5a2c" strokeWidth="0.5" filter="drop-shadow(0 2px 2px rgba(0,0,0,0.3))" />
            <path d="M 220,220 Q 230,210 238,218 Q 230,228 220,220 Z" fill="#b08d57" stroke="#7e5a2c" strokeWidth="0.5" filter="drop-shadow(0 2px 2px rgba(0,0,0,0.3))" />
          </svg>
        </div>
      )}

      {/* Shredded Parmesan */}
      {hasExtraCheese && (
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(28px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <line x1="160" y1="165" x2="180" y2="175" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />
            <line x1="220" y1="185" x2="240" y2="175" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />
            <line x1="190" y1="220" x2="205" y2="232" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />
            <line x1="170" y1="210" x2="182" y2="222" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />
            <line x1="230" y1="200" x2="242" y2="212" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {/* Chilli Flakes (Spice) */}
      {spice !== "ps-mild" && (
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(32px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <circle cx="195" cy="175" r="2" fill="#c0392b" />
            <circle cx="198" cy="178" r="1.5" fill="#d35400" />
            {spice === "ps-hot" && (
              <g>
                <circle cx="205" cy="185" r="2.2" fill="#c0392b" />
                <circle cx="210" cy="180" r="1.8" fill="#d35400" />
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
}

function ChickenCanvas({ dish, selections }: { dish: Dish; selections: Record<string, string[]> }) {
  const dip = (selections["dip"] ?? [])[0] ?? "";
  const extraDip = selections["extra-dip"] ?? [];
  const pairing = (selections["pairing"] ?? [])[0] ?? "pair-none";

  const isWings = dish.id.startsWith("c1");
  const isPopcorn = dish.id.startsWith("c2");
  const isStrips = dish.id.startsWith("c3");

  let pieces = 4;
  if (dish.name.includes("6")) pieces = 6;
  else if (dish.name.includes("8")) pieces = 8;
  else if (dish.name.includes("12")) pieces = 12;

  return (
    <div className="h-full w-full relative" style={{ transform: "rotateX(15deg)", transformStyle: "preserve-3d" }}>
      {/* Platter Base */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect x="35" y="65" width="330" height="270" rx="15" fill="#7f502d" stroke="#5c3a21" strokeWidth="4" filter="drop-shadow(0 8px 12px rgba(0,0,0,0.55))" />
          <rect x="45" y="75" width="310" height="250" rx="8" fill="#202124" />

          {/* Dips */}
          {dip && <DippingSauce type={dip} x={75} y={115} />}
          {extraDip.map((ed, idx) => (
            <DippingSauce key={ed} type={ed} x={75 + (idx + 1) * 45} y={115} />
          ))}
          {pairing !== "pair-none" && <DippingSauce type={pairing} x={325} y={115} />}
        </svg>
      </div>

      {/* Chicken Content */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(15px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {isWings && Array.from({ length: pieces }).map((_, idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const cx = 160 + col * 52;
            const cy = 205 + row * 42;
            const angle = (idx * 40) - 20;

            return (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${angle})`} filter="drop-shadow(0 3px 4px rgba(0,0,0,0.45))">
                <path d="M -20,0 C -25,-15 10,-25 25,-5 C 20,10 -10,15 -20,0 Z" fill="#b06a2a" stroke="#8c4e1a" strokeWidth="0.8" />
                <path d="M -5,-5 C 5,-12 15,-10 18,-2" fill="none" stroke="#ffe5b4" opacity="0.35" strokeWidth="1.5" />
                {/* Garnish */}
                <circle cx="-2" cy="-2" r="0.6" fill="#27ae60" />
                <circle cx="8" cy="-5" r="0.7" fill="#27ae60" />
              </g>
            );
          })}

          {isStrips && Array.from({ length: pieces }).map((_, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const cx = 175 + col * 70;
            const cy = 205 + row * 45;
            const angle = (idx * 30) - 15;

            return (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${angle})`} filter="drop-shadow(0 3px 4px rgba(0,0,0,0.45))">
                <rect x="-30" y="-12" width="60" height="24" rx="10" fill="#b97738" stroke="#905621" strokeWidth="0.8" />
                <circle cx="-15" cy="-2" r="1.5" fill="#d2994c" />
                <circle cx="10" cy="3" r="2" fill="#d2994c" />
                <circle cx="0" cy="-4" r="1.8" fill="#d2994c" />
                {/* Garnish */}
                <circle cx="-8" cy="-2" r="0.8" fill="#27ae60" />
                <circle cx="12" cy="1" r="0.7" fill="#27ae60" />
              </g>
            );
          })}

          {isPopcorn && Array.from({ length: 15 }).map((_, idx) => {
            const angle = idx * 65;
            const r = (idx === 0) ? 0 : 15 + (idx % 3) * 10;
            const rad = (angle * Math.PI) / 180;
            const cx = 210 + r * Math.cos(rad);
            const cy = 220 + r * Math.sin(rad);

            return (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${idx * 45})`} filter="drop-shadow(0 2px 3px rgba(0,0,0,0.4))">
                <circle cx="0" cy="0" r="10" fill="#c68a4c" stroke="#96612c" strokeWidth="0.6" />
                <circle cx="-3" cy="-2" r="3" fill="#e5ab70" opacity="0.8" />
                <circle cx="1" cy="2" r="0.6" fill="#27ae60" />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function AppetizerCanvas({ dish, selections }: { dish: Dish; selections: Record<string, string[]> }) {
  const dip = (selections["dip"] ?? [])[0] ?? "";
  const pairing = (selections["pairing"] ?? [])[0] ?? "pair-none";

  const isMomo = dish.name.toLowerCase().includes("momo");
  const isFries = dish.name.toLowerCase().includes("fries");
  const isPocket = dish.name.toLowerCase().includes("pocket");
  const isGarlicBread = dish.name.toLowerCase().includes("garlic bread");

  const piecesId = (selections["pieces"] ?? [])[0] ?? "m6";
  const pieces = piecesId === "m12" ? 12 : 6;

  return (
    <div className="h-full w-full relative" style={{ transform: "rotateX(15deg)", transformStyle: "preserve-3d" }}>
      {/* Platter / Steamer Base */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {isMomo ? (
            <g>
              <circle cx="200" cy="200" r="135" fill="#cca370" stroke="#a07a4a" strokeWidth="6" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.5))" />
              <circle cx="200" cy="200" r="118" fill="#dfbe96" />
              <circle cx="200" cy="200" r="117" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="4" strokeDasharray="10 8" />
              
              <circle cx="200" cy="200" r="32" fill="#fff" stroke="#ccc" strokeWidth="1" />
              <circle cx="200" cy="200" r="28" fill={dip === "ad-mayo" ? "#fafafa" : dip === "ad-bbq" ? "#4a1c0d" : dip === "ad-peri" ? "#e65c00" : "#c0392b"} />
              <path d="M 180 180 A 24 24 0 0 1 190 174" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
            </g>
          ) : (
            <g>
              <ellipse cx="200" cy="200" rx="145" ry="115" fill="#1b1c1e" stroke="#2c2d30" strokeWidth="3" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.5))" />
              {dip && <DippingSauce type={dip} x={75} y={120} />}
              {pairing !== "pair-none" && <DippingSauce type={pairing} x={325} y={120} />}
            </g>
          )}
        </svg>
      </div>

      {/* Food Content */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: `translateZ(${isMomo ? 10 : 15}px)`, transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          {/* Momos */}
          {isMomo && Array.from({ length: pieces }).map((_, idx) => {
            const angle = (idx * 360) / pieces;
            const rad = (angle * Math.PI) / 180;
            const radius = 75;
            const cx = 200 + radius * Math.cos(rad);
            const cy = 200 + radius * Math.sin(rad);

            const isCrispy = dish.name.toLowerCase().includes("crispy");
            const momoFill = isCrispy ? "#d2994c" : "#faf5ef";
            const momoStroke = isCrispy ? "#9e6024" : "#d5c8bb";

            return (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${angle + 90})`} filter="drop-shadow(0 2.5px 3px rgba(0,0,0,0.3))">
                <path d="M -15,5 Q 0,-22 15,5 C 10,8 0,10 -15,5 Z" fill={momoFill} stroke={momoStroke} strokeWidth="0.8" />
                <line x1="-8" y1="-3" x2="-6" y2="2" stroke={momoStroke} strokeWidth="1.2" />
                <line x1="-3" y1="-8" x2="-2" y2="2" stroke={momoStroke} strokeWidth="1.2" />
                <line x1="3" y1="-8" x2="2" y2="2" stroke={momoStroke} strokeWidth="1.2" />
                <line x1="8" y1="-3" x2="6" y2="2" stroke={momoStroke} strokeWidth="1.2" />
              </g>
            );
          })}

          {/* French Fries */}
          {isFries && (
            <g transform="translate(130, 130)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.4))">
              <path d="M 10,50 L 130,50 L 120,120 L 20,120 Z" fill="#e74c3c" />
              {Array.from({ length: 28 }).map((_, idx) => {
                const fx = 15 + (idx * 4);
                const fy = 10 + (idx % 4) * 8;
                const fh = 40 + (idx % 3) * 15;
                const angle = -15 + (idx * 2);
                const isPeriPeri = dish.name.toLowerCase().includes("peri peri");
                const fryColor = isPeriPeri ? "#e67e22" : "#f1c40f";

                return (
                  <rect
                    key={idx}
                    x={fx}
                    y={fy}
                    width="6"
                    height={fh}
                    rx="1.5"
                    fill={fryColor}
                    stroke="#d4ac0d"
                    strokeWidth="0.5"
                    transform={`rotate(${angle} ${fx + 3} ${fy + fh})`}
                  />
                );
              })}
            </g>
          )}

          {/* Garlic Bread */}
          {isGarlicBread && (
            <g transform="translate(110, 140)" filter="drop-shadow(0 3px 5px rgba(0,0,0,0.4))">
              {dish.id === "a4" ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <g key={i} transform={`translate(0, ${i * 24})`}>
                    <rect x="0" y="0" width="180" height="18" rx="6" fill="#e5ab70" stroke="#b07d39" strokeWidth="1" />
                    <circle cx="30" cy="8" r="0.8" fill="#27ae60" />
                    <circle cx="70" cy="11" r="0.8" fill="#27ae60" />
                    <circle cx="110" cy="6" r="0.8" fill="#27ae60" />
                    <circle cx="150" cy="10" r="0.8" fill="#27ae60" />
                  </g>
                ))
              ) : dish.id === "a8" || dish.id === "a9" || dish.id === "a10" ? (
                <g>
                  <path d="M 0,35 C 10,10 170,10 180,35 C 170,60 10,60 0,35 Z" fill="#d2994c" stroke="#9e6024" strokeWidth="1.5" />
                  {Array.from({ length: 5 }).map((_, i) => {
                    const cx = 30 + i * 30;
                    return (
                      <g key={i}>
                        <line x1={cx} y1="18" x2={cx + 5} y2="52" stroke="#4a2704" strokeWidth="2.5" />
                        <circle cx={cx + 2} cy="35" r="4.5" fill="#f1c40f" opacity="0.9" />
                        <rect x={cx + 1} y="33" width="3" height="3" fill={dish.id === "a8" ? "#fff" : "#b08d57"} />
                      </g>
                    );
                  })}
                </g>
              ) : (
                Array.from({ length: 3 }).map((_, i) => {
                  const hasJalapenos = dish.id === "a6";
                  const hasVeggies = dish.id === "a7";
                  return (
                    <g key={i} transform={`translate(${i * 45}, ${i * 15}) rotate(-5)`}>
                      <ellipse cx="40" cy="40" rx="35" ry="25" fill="#d2994c" stroke="#9e6024" strokeWidth="1" />
                      <ellipse cx="38" cy="38" rx="30" ry="20" fill="#f5d76e" />
                      <ellipse cx="38" cy="38" rx="27" ry="17" fill="#fdfefe" opacity="0.25" />
                      {hasJalapenos && (
                        <g>
                          <circle cx="28" cy="30" r="3.5" fill="none" stroke="#27ae60" strokeWidth="2.5" />
                          <circle cx="48" cy="45" r="3.5" fill="none" stroke="#27ae60" strokeWidth="2.5" />
                          <circle cx="45" cy="32" r="3" fill="#f1c40f" />
                        </g>
                      )}
                      {hasVeggies && (
                        <g>
                          <circle cx="25" cy="35" r="3" fill="#c0392b" />
                          <circle cx="42" cy="44" r="3" fill="#1b1c1e" />
                          <circle cx="46" cy="30" r="2.5" fill="#e052c1" />
                        </g>
                      )}
                      <circle cx="34" cy="34" r="0.6" fill="#27ae60" />
                      <circle cx="44" cy="38" r="0.7" fill="#27ae60" />
                    </g>
                  );
                })
              )}
            </g>
          )}

          {isPocket && (
            <g transform="translate(130, 140)" filter="drop-shadow(0 4px 5px rgba(0,0,0,0.45))">
              <g transform="rotate(15)">
                <path d="M 0,40 L 70,0 L 50,60 Z" fill="#e5ab70" stroke="#b07d39" strokeWidth="1.5" />
                <line x1="20" y1="20" x2="40" y2="40" stroke="#b07d39" strokeWidth="1.5" />
              </g>
              <g transform="translate(60, 20) rotate(-25)">
                <path d="M 0,40 L 70,0 L 50,60 Z" fill="#e5ab70" stroke="#b07d39" strokeWidth="1.5" />
                <path d="M 60,15 Q 52,10 50,22 Q 42,25 50,30" fill="#1b1c1e" />
                <circle cx="48" cy="24" r="2.5" fill="#27ae60" />
                <circle cx="51" cy="21" r="2" fill={dish.name.toLowerCase().includes("non") ? "#b08d57" : "#f1c40f"} />
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

function WrapCanvas({ selections, dishName }: { selections: Record<string, string[]>; dishName: string }) {
  const addons = selections["addons"] ?? [];
  const hasWrapCheese = addons.includes("w-cheese");
  const hasWrapChicken = addons.includes("w-chicken");
  const pairing = (selections["pairing"] ?? [])[0] ?? "pair-none";

  return (
    <div className="h-full w-full relative" style={{ transform: "rotateX(15deg)", transformStyle: "preserve-3d" }}>
      {/* Platter */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <ellipse cx="200" cy="200" rx="145" ry="95" fill="#a06a42" stroke="#7f502d" strokeWidth="2" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.5))" />
          {pairing !== "pair-none" && <DippingSauce type={pairing} x={75} y={150} />}
        </svg>
      </div>

      {/* Tortilla wrap */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(15px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect x="110" y="170" width="180" height="60" rx="12" fill="#f5d76e" stroke="#d4b876" strokeWidth="1.5" transform="rotate(-10 200 200)" filter="drop-shadow(0 3px 5px rgba(0,0,0,0.35))" />
          <rect x="110" y="170" width="95" height="60" rx="2" fill="#bdc3c7" stroke="#95a5a6" strokeWidth="1" transform="rotate(-10 200 200)" />
          <line x1="160" y1="180" x2="160" y2="240" stroke="#7f8c8d" strokeWidth="1" transform="rotate(-10 200 200)" />
          <line x1="210" y1="180" x2="230" y2="175" stroke="#7e5109" strokeWidth="2.5" transform="rotate(-10 200 200)" opacity="0.6" />
          <line x1="230" y1="185" x2="250" y2="180" stroke="#7e5109" strokeWidth="2.5" transform="rotate(-10 200 200)" opacity="0.6" />
          <line x1="250" y1="190" x2="270" y2="185" stroke="#7e5109" strokeWidth="2.5" transform="rotate(-10 200 200)" opacity="0.6" />

          <g transform="rotate(-10 200 200)">
            <path d="M 285,180 C 290,178 295,188 290,192 C 285,195 288,185 285,180 Z" fill="#27ae60" />
            <path d="M 282,205 C 288,202 290,212 284,215 C 280,215 282,208 282,205 Z" fill="#27ae60" />
            <circle cx="286" cy="198" r="4.5" fill="#e74c3c" />
            
            {hasWrapCheese && (
              <path d="M 275,185 Q 285,212 292,190" fill="#f1c40f" />
            )}
            {hasWrapChicken && (
              <g>
                <rect x="281" y="185" width="8" height="8" rx="2" fill="#8e7051" stroke="#5c4021" strokeWidth="0.5" />
                <rect x="278" y="208" width="7" height="7" rx="1.5" fill="#8e7051" stroke="#5c4021" strokeWidth="0.5" />
              </g>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}

function BeverageCanvas({ dish, selections }: { dish: Dish; selections: Record<string, string[]> }) {
  const addons = selections["addons"] ?? [];
  const hasIceCream = addons.includes("bev-icecream");
  const hasCream = addons.includes("bev-cream");

  const isDessert = dish.id === "bev12" || dish.id === "bev13" || dish.id === "bev14";
  const isSizzling = dish.id === "bev13";

  let liquidColor = "#c9a961";
  let isMojito = false;
  let isCarbonated = false;

  const id = dish.id;
  if (id === "bev1") liquidColor = "#4e4a46";
  else if (id === "bev2") liquidColor = "#3d251e";
  else if (id === "bev3") liquidColor = "#4b0082";
  else if (id === "bev4") liquidColor = "#513529";
  else if (id === "bev5") liquidColor = "#f39c12";
  else if (id === "bev6" || id === "bev7") liquidColor = "#70483c";
  else if (id === "bev8") {
    liquidColor = "#a9dfbf";
    isMojito = true;
    isCarbonated = true;
  } else if (id === "bev9") {
    liquidColor = "#58d68d";
    isCarbonated = true;
  } else if (id === "bev10") liquidColor = "#ec7063";
  else if (id === "bev11") {
    liquidColor = "#3498db";
    isCarbonated = true;
  }

  if (isDessert) {
    return (
      <div className="h-full w-full relative" style={{ transform: "rotateX(15deg)", transformStyle: "preserve-3d" }}>
        {/* Platter */}
        <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            {isSizzling ? (
              <g>
                <rect x="55" y="85" width="290" height="230" rx="15" fill="#8e5d36" stroke="#684020" strokeWidth="4" filter="drop-shadow(0 8px 12px rgba(0,0,0,0.55))" />
                <rect x="65" y="95" width="270" height="210" rx="8" fill="#1b1c1e" />
                <ellipse cx="200" cy="200" rx="110" ry="75" fill="none" stroke="#e67e22" strokeWidth="1.5" strokeDasharray="5 15" opacity="0.6" className="animate-pulse" />
              </g>
            ) : (
              <g>
                <circle cx="200" cy="200" r="125" fill="#0d0d0e" stroke="#252629" strokeWidth="2.5" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.5))" />
                <circle cx="200" cy="200" r="123" fill="none" stroke="#d4b876" strokeWidth="1.5" opacity="0.8" />
              </g>
            )}
            <path d="M 120,160 Q 150,140 200,160 T 280,170 Q 240,240 180,240 T 120,200" fill="none" stroke="#3d251e" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          </svg>
        </div>

        {/* Dessert cake body */}
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(15px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            {dish.id === "bev14" ? (
              <g filter="drop-shadow(0 4px 6px rgba(0,0,0,0.45))">
                <circle cx="200" cy="200" r="45" fill="#4d2f25" stroke="#311c16" strokeWidth="1" />
                <circle cx="200" cy="200" r="22" fill="#2c1610" />
                <ellipse cx="192" cy="192" rx="6" ry="3" fill="#fff" opacity="0.25" />
              </g>
            ) : (
              <g filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))">
                <rect x="155" y="155" width="90" height="90" rx="4" fill="#3d251e" stroke="#2c1a15" strokeWidth="1.5" />
                <circle cx="170" cy="170" r="2" fill="#ebd9c4" />
                <circle cx="230" cy="180" r="2.5" fill="#ebd9c4" />
                <circle cx="180" cy="220" r="1.8" fill="#ebd9c4" />
                <circle cx="225" cy="225" r="2.2" fill="#ebd9c4" />
              </g>
            )}

            {hasCream && (
              <g transform="translate(130, 240)" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))">
                <path d="M 0,10 Q 15,-10 30,10 Q 15,5 0,10" fill="#ffffff" />
              </g>
            )}

            {hasIceCream && (
              <g transform="translate(235, 230)" filter="drop-shadow(0 3px 5px rgba(0,0,0,0.4))">
                <circle cx="0" cy="0" r="25" fill="#fcf6e6" stroke="#ebdcb7" strokeWidth="0.8" />
                <circle cx="5" cy="-12" r="5.5" fill="#c0392b" />
                <path d="M 5,-18 Q 12,-30 8,-38" fill="none" stroke="#2c3e50" strokeWidth="1.2" />
              </g>
            )}
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative" style={{ transformStyle: "preserve-3d" }}>
      {/* Coaster Base */}
      <div className="absolute inset-0" style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <circle cx="200" cy="200" r="75" fill="#0d0d0e" stroke="#d4b876" strokeWidth="2" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.4))" />
        </svg>
      </div>

      {/* Glass Body & Liquid */}
      <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(18px)", transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <ellipse cx="200" cy="200" rx="48" ry="12" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <path d="M 154,200 A 46 11 0 0 0 246,200 L 235,280 A 35 8 0 0 1 165,280 Z" fill={liquidColor} opacity="0.85" />
          
          {isMojito && (
            <g opacity="0.9">
              <path d="M 180,210 Q 170,200 165,215 Z" fill="#27ae60" />
              <path d="M 215,230 Q 225,220 220,235 Z" fill="#27ae60" />
              <circle cx="200" cy="225" r="14" fill="#a9dfbf" stroke="#27ae60" strokeWidth="1" />
              <line x1="200" y1="225" x2="200" y2="211" stroke="#27ae60" strokeWidth="0.8" />
              <line x1="200" y1="225" x2="200" y2="239" stroke="#27ae60" strokeWidth="0.8" />
              <line x1="200" y1="225" x2="186" y2="225" stroke="#27ae60" strokeWidth="0.8" />
              <line x1="200" y1="225" x2="214" y2="225" stroke="#27ae60" strokeWidth="0.8" />
            </g>
          )}

          {isCarbonated && (
            <g opacity="0.65" fill="#ffffff">
              <circle cx="185" cy="210" r="1.5" />
              <circle cx="210" cy="205" r="2.2" />
              <circle cx="192" cy="230" r="1" />
              <circle cx="178" cy="245" r="1.8" />
              <circle cx="218" cy="240" r="1.2" />
            </g>
          )}

          <line x1="190" y1="230" x2="245" y2="120" stroke="#e74c3c" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="188" y1="230" x2="243" y2="120" stroke="#fff" strokeWidth="1.2" strokeDasharray="3 3" />

          <path d="M 152,200 L 165,285 A 35 9 0 0 0 235,285 L 248,200 A 48 12 0 0 0 152,200 Z" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          <path d="M 157,205 L 168,275" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Floating cream / ice cream scoop */}
      {(hasIceCream || hasCream) && (
        <div className="absolute inset-0 pointer-events-none" style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 400 400" className="h-full w-full">
            {hasIceCream && (
              <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))">
                <circle cx="200" cy="195" r="30" fill="#fcf6e6" stroke="#ebdcb7" strokeWidth="0.8" />
                <circle cx="205" cy="172" r="5" fill="#c0392b" />
                <path d="M 205,167 Q 212,152 208,145" fill="none" stroke="#2c3e50" strokeWidth="1.2" />
              </g>
            )}
            {hasCream && !hasIceCream && (
              <path d="M 175,200 Q 200,160 225,200 Q 200,185 175,200" fill="#ffffff" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))" />
            )}
          </svg>
        </div>
      )}
    </div>
  );
}
