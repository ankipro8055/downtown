"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

type DishPartial = {
  id: string;
  name: string;
  image: string;
  category: string;
};

const isVideoFile = (url?: string) => {
  if (!url) return false;
  return url.toLowerCase().endsWith(".mp4") || url.startsWith("data:video/") || url.includes(".mp4");
};

type Props = {
  dish: DishPartial;
  className?: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
};

export default function DishImage({ dish, className = "", fill = true, sizes, priority = false }: Props) {
  const { name, category, image, id } = dish;

  // Determine plating style based on item name and category
  const plating = useMemo(() => {
    const isPizza = category.includes("pizza");
    const isPasta = category.includes("pasta");
    const isBurger = category.includes("burger");
    const isChicken = category.includes("chicken");
    const isAppetizer = category.includes("appetizer");
    const isWrap = category.includes("wrap");
    const isBeverage = category.includes("beverage") || name.toLowerCase().includes("shake") || name.toLowerCase().includes("mojito") || name.toLowerCase().includes("coffee");
    
    // Parse size from name
    const isSmall = name.includes("(S)") || name.toLowerCase().includes("small") || name.toLowerCase().includes("4 pcs") || name.toLowerCase().includes("4 pieces");
    const isMedium = name.includes("(M)") || name.toLowerCase().includes("medium") || name.toLowerCase().includes("6 pcs") || name.toLowerCase().includes("6 pieces") || name.toLowerCase().includes("8 pcs") || name.toLowerCase().includes("8 pieces");
    const isLarge = name.includes("(L)") || name.toLowerCase().includes("large") || name.toLowerCase().includes("12 pcs") || name.toLowerCase().includes("12 pieces");

    if (isBeverage) return "glass";
    if (name.toLowerCase().includes("momo")) return "steamer";
    if (isWrap) return "cutting-board";
    if (isChicken || isAppetizer) {
      if (name.toLowerCase().includes("garlic bread")) return "basket";
      return "wire-basket";
    }

    if (isPizza || isPasta || isBurger) {
      if (isSmall) return "skillet";
      if (isLarge) return "marble";
      if (isMedium) return "slate";
      
      // Default fallback for pizzas/burgers without sizes
      // We can use a deterministic hash of the ID to distribute styling nicely
      const code = id.charCodeAt(0) + (id.charCodeAt(1) || 0);
      if (code % 3 === 0) return "skillet";
      if (code % 3 === 1) return "slate";
      return "wood-peel";
    }

    return "wood-peel";
  }, [name, category, id]);

  // Rotations and scaling based on name length/id to make them look distinct
  const { rotation, scale, shadowOffset } = useMemo(() => {
    const charCodeSum = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    // Dynamic but stable rotation between -20 and 20 degrees
    const rotation = (charCodeSum % 31) - 15;
    // Scale slightly varies around the plate fit
    const scaleMap: Record<string, number> = {
      skillet: 0.81 + (charCodeSum % 5) * 0.01,
      slate: 0.90 + (charCodeSum % 5) * 0.01,
      marble: 0.98 + (charCodeSum % 3) * 0.01,
      "wood-peel": 0.86 + (charCodeSum % 5) * 0.01,
      steamer: 0.85 + (charCodeSum % 5) * 0.01,
      basket: 0.88 + (charCodeSum % 5) * 0.01,
      "wire-basket": 0.84 + (charCodeSum % 5) * 0.01,
      "cutting-board": 0.86 + (charCodeSum % 5) * 0.01,
      glass: 0.90,
    };
    const scale = scaleMap[plating] || 0.90;
    const shadowOffset = 8 + (charCodeSum % 8);
    return { rotation, scale, shadowOffset };
  }, [id, plating]);

  // Inner image styles
  const imgStyles = {
    transform: `scale(${scale}) rotate(${rotation}deg)`,
    transition: "transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
  };

  // Render different premium plates based on selection
  return (
    <div className={`relative w-full h-full group/plate overflow-hidden ${className}`}>
      {/* Plate styles */}
      {plating === "skillet" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Skillet Handle */}
          <div 
            className="absolute h-[16%] w-[38%] bg-gradient-to-r from-[#18191b] to-[#0d0d0e] rounded-r-lg border border-white/5 shadow-lg"
            style={{ 
              transform: "rotate(-30deg) translate(80%, -80%)",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.6)"
            }}
          />
          {/* Skillet Body */}
          <div 
            className="w-[85%] h-[85%] rounded-full bg-gradient-to-br from-[#252629] via-[#121315] to-[#0a0a0b] border-[5px] border-[#18191c] flex items-center justify-center"
            style={{
              boxShadow: `0 ${shadowOffset}px 25px rgba(0,0,0,0.7), inset 0 2px 5px rgba(255,255,255,0.05)`,
              borderTopColor: "#33343a",
              borderLeftColor: "#2a2b30",
            }}
          />
          {/* Rust/Heat rim edge */}
          <div className="absolute w-[80%] h-[80%] rounded-full border border-orange-950/15 pointer-events-none" />
        </div>
      )}

      {plating === "slate" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Slate Board */}
          <div 
            className="w-[88%] h-[88%] rounded-xl bg-gradient-to-br from-[#28292c] to-[#0f1012] border border-[#1b1c1e]"
            style={{
              boxShadow: `inset 0 0 15px rgba(0,0,0,0.8), 0 ${shadowOffset}px 20px rgba(0,0,0,0.65)`,
              borderTopColor: "rgba(255,255,255,0.03)",
            }}
          />
          {/* Board hole handle */}
          <div className="absolute right-[12%] top-[12%] w-5 h-5 rounded-full bg-[#050505] border border-white/5 shadow-inner" />
        </div>
      )}

      {plating === "marble" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Gold handles on sides */}
          <div className="absolute w-[94%] h-[20%] border-y-[3px] border-[#c9a961] rounded-lg opacity-80" />
          {/* Marble Platter */}
          <div 
            className="w-[88%] h-[88%] rounded-full bg-gradient-to-br from-[#fafafa] via-[#f0f1f4] to-[#dfdfdf] border-[4px] border-[#c9a961]"
            style={{
              boxShadow: `0 ${shadowOffset}px 30px rgba(0,0,0,0.6)`,
              backgroundImage: "radial-gradient(ellipse at center, rgba(255,255,255,0.8) 0%, rgba(240,240,245,0.5) 100%)",
            }}
          />
          {/* Subtle marble vein effect */}
          <div 
            className="absolute w-[84%] h-[84%] rounded-full opacity-10 pointer-events-none"
            style={{
              backgroundImage: "linear-gradient(45deg, transparent 45%, #2c3e50 48%, #2c3e50 50%, transparent 52%)"
            }}
          />
        </div>
      )}

      {plating === "wood-peel" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Wooden Peel Handle */}
          <div 
            className="absolute h-[8%] w-[45%] bg-gradient-to-r from-[#b37c44] to-[#805023] rounded-r border border-[#5a3615]"
            style={{ 
              transform: "rotate(45deg) translate(70%, 70%)",
              boxShadow: "0 8px 12px rgba(0, 0, 0, 0.5)"
            }}
          />
          {/* Wood Circle */}
          <div 
            className="w-[86%] h-[86%] rounded-full bg-gradient-to-br from-[#d49959] via-[#bb7c3b] to-[#995d24] border border-[#794819]"
            style={{
              boxShadow: `0 ${shadowOffset}px 22px rgba(0,0,0,0.6)`,
            }}
          >
            {/* Wooden grain rings */}
            <div className="w-full h-full rounded-full border-[6px] border-black/5 opacity-15" />
          </div>
        </div>
      )}

      {plating === "steamer" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Bamboo Steamer Basket */}
          <div 
            className="w-[86%] h-[86%] rounded-full bg-gradient-to-br from-[#e0be91] to-[#bca079] border-[6px] border-[#9e8361]"
            style={{
              boxShadow: `0 ${shadowOffset}px 20px rgba(0,0,0,0.6)`,
            }}
          >
            {/* Woven inner slats */}
            <div className="w-full h-full rounded-full border border-dashed border-black/10 opacity-30" />
          </div>
        </div>
      )}

      {plating === "basket" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Woven Basket */}
          <div 
            className="w-[90%] h-[90%] rounded-xl bg-gradient-to-br from-[#dca76a] to-[#ab753a] border-[3px] border-[#8a5b28]"
            style={{
              boxShadow: `0 ${shadowOffset}px 18px rgba(0,0,0,0.55)`,
            }}
          />
          {/* Basket inner tissue paper liner */}
          <div 
            className="w-[84%] h-[84%] rounded-lg bg-[#faf8f5] opacity-90 border border-[#e8e4dc]"
            style={{ transform: "rotate(-3deg)" }}
          />
        </div>
      )}

      {plating === "wire-basket" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Gold wire frame */}
          <div 
            className="w-[90%] h-[90%] rounded-xl border-2 border-[#d4b876] bg-black/20"
            style={{
              boxShadow: `0 ${shadowOffset}px 18px rgba(0,0,0,0.5)`,
            }}
          />
          {/* Checkered Liner Pattern */}
          <div 
            className="w-[85%] h-[85%] rounded-lg overflow-hidden border border-[#d8d8d8]"
            style={{ 
              transform: "rotate(2deg)",
              backgroundImage: "linear-gradient(45deg, #c0392b 25%, transparent 25%), linear-gradient(-45deg, #c0392b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #c0392b 75%), linear-gradient(-45deg, transparent 75%, #c0392b 75%)",
              backgroundSize: "24px 24px",
              backgroundColor: "#ffffff",
              opacity: 0.9
            }}
          />
        </div>
      )}

      {plating === "cutting-board" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Wooden cutting board */}
          <div 
            className="w-[90%] h-[78%] rounded-lg bg-gradient-to-br from-[#ae7643] to-[#805027] border border-[#643a18]"
            style={{
              boxShadow: `0 ${shadowOffset}px 18px rgba(0,0,0,0.6)`,
            }}
          />
          {/* Handle hook */}
          <div className="absolute left-[8%] w-10 h-3 bg-[#050505] rounded-full border border-white/5 shadow-inner" />
        </div>
      )}

      {plating === "glass" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          {/* Gold Coaster Base */}
          <div 
            className="absolute bottom-[10%] w-[65%] h-[12%] rounded-full bg-gradient-to-br from-[#e8c87a] to-[#b08d3e]"
            style={{ boxShadow: "0 6px 12px rgba(0,0,0,0.4)" }}
          />
          {/* Glass cup background glow */}
          <div className="w-[50%] h-[80%] rounded-xl bg-gradient-to-t from-[#c9a961]/15 to-transparent blur-sm pointer-events-none" />
        </div>
      )}

      {/* Image container */}
      <div 
        className={`relative w-full h-full z-10 flex items-center justify-center transition-all duration-700`}
        style={plating === "glass" ? { transform: "translateY(-5%)" } : undefined}
      >
        <div 
          className={`relative ${
            plating === "glass" 
              ? "w-[44%] h-[76%] rounded-t-2xl rounded-b-lg border-x border-t border-white/20 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-[2px]" 
              : plating === "cutting-board"
              ? "w-[80%] h-[68%] rounded-md"
              : "w-[75%] h-[75%] rounded-full"
          } overflow-hidden`}
          style={plating !== "glass" ? { boxShadow: "inset 0 4px 10px rgba(0,0,0,0.5)" } : undefined}
        >
          {isVideoFile(image) ? (
            <video
              src={image}
              autoPlay
              loop
              muted
              playsInline
              style={plating === "glass" ? undefined : imgStyles}
              className="object-cover w-full h-full transition-transform duration-700 group-hover/plate:scale-[1.08]"
            />
          ) : fill ? (
            <Image
              src={image}
              alt={name}
              fill
              sizes={sizes}
              priority={priority}
              style={plating === "glass" ? undefined : imgStyles}
              className={`object-cover transition-transform duration-700 group-hover/plate:scale-[1.08]`}
            />
          ) : (
            /* Fallback if fill is false - not normally used in this codebase, but for safety */
            <div className="relative w-full h-full">
              <Image
                src={image}
                alt={name}
                width={400}
                height={300}
                priority={priority}
                style={plating === "glass" ? undefined : imgStyles}
                className="object-cover w-full h-full transition-transform duration-700 group-hover/plate:scale-[1.08]"
              />
            </div>
          )}

          {/* Steam overlay (only for hot food categories) */}
          {plating !== "glass" && (category.includes("pizza") || category.includes("pasta") || category.includes("chicken") || name.toLowerCase().includes("momo")) && (
            <div className="absolute inset-0 bg-gradient-to-t from-orange-500/0 via-orange-500/[0.02] to-white/[0.04] mix-blend-overlay pointer-events-none" />
          )}

          {/* Beverage reflection & straw overlay */}
          {plating === "glass" && (
            <>
              {/* Glass sheen */}
              <div className="absolute inset-y-0 left-[10%] w-[12%] bg-white/20 skew-x-12 pointer-events-none opacity-60" />
              {/* Gold/Black straw */}
              <div 
                className="absolute w-[6px] h-[110%] bg-gradient-to-b from-[#e8c87a] via-[#c9a961] to-[#a08137] pointer-events-none rounded"
                style={{ 
                  transform: "rotate(15deg) translate(150%, -20%)",
                  boxShadow: "1px 1px 3px rgba(0,0,0,0.3)"
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
