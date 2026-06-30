"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getDishCustomizations, type CustomizationOption, type Dish } from "@/app/lib/data";
import { calculateItemPrice } from "@/app/lib/api";
import { useApp } from "@/app/providers/AppProvider";
import CustomizationCanvas from "@/app/components/CustomizationCanvas";
import type { DishCustomization } from "@/app/types";

type Props = {
  dish: Dish | null;
  onClose: () => void;
};

const ease = [0.22, 1, 0.36, 1] as const;

export default function CustomizeDrawer({ dish, onClose }: Props) {
  const { addToCart } = useApp();
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [added, setAdded] = useState(false);

  const opts = useMemo(() => (dish ? getDishCustomizations(dish) : []), [dish]);

  useEffect(() => {
    if (dish) {
      const initial: Record<string, string[]> = {};
      for (const opt of getDishCustomizations(dish)) {
        if (opt.required && opt.type === "radio" && opt.options.length > 0) {
          initial[opt.id] = [opt.options[0].id];
        }
      }
      setSelections(initial);
    }
  }, [dish]);

  const toggleSelection = useCallback((optId: string, optionId: string, type: string, maxSelect?: number) => {
    setSelections((prev) => {
      const current = prev[optId] ?? [];
      if (type === "radio" || type === "select") {
        return { ...prev, [optId]: [optionId] };
      }
      const exists = current.includes(optionId);
      if (exists) {
        return { ...prev, [optId]: current.filter((id) => id !== optionId) };
      }
      if (maxSelect && current.length >= maxSelect) return prev;
      return { ...prev, [optId]: [...current, optionId] };
    });
  }, []);

  const customizations: DishCustomization[] = useMemo(() => {
    return Object.entries(selections)
      .filter(([, ids]) => ids.length > 0)
      .map(([optionId, selectedIds]) => ({ optionId, selectedIds }));
  }, [selections]);

  const finalPrice = useMemo(() => {
    return calculateItemPrice(dish?.price ?? 0, customizations, opts) * quantity;
  }, [dish, customizations, opts, quantity]);

  const summary = useMemo(() => {
    if (!customizations.length || !opts.length) return "";
    const parts: string[] = [];
    for (const c of customizations) {
      const def = opts.find((d) => d.id === c.optionId);
      if (!def) continue;
      const names = c.selectedIds.map((id) => {
        const rawId = id.split("_")[0];
        const placement = id.split("_")[1];
        const optName = def.options.find((o) => o.id === rawId)?.name;
        if (!optName) return null;
        return placement && placement !== "whole" ? `${optName} (${placement} half)` : optName;
      }).filter(Boolean);
      if (names.length) parts.push(names.join(", "));
    }
    return parts.join(" · ");
  }, [customizations, opts]);

  const customizationExtra = useMemo(() => {
    if (!dish) return 0;
    const perItem = calculateItemPrice(dish.price, customizations, opts);
    return perItem - dish.price;
  }, [dish, customizations, opts]);

  const handleAdd = () => {
    if (!dish) return;
    addToCart({
      dishId: dish.id,
      name: dish.name,
      price: finalPrice,
      basePrice: dish.price,
      image: dish.image,
      quantity,
      notes: notes || undefined,
      customizations,
      customizationSummary: summary || undefined,
      customizationExtra,
    });
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  const handleClose = () => {
    setSelections({});
    setQuantity(1);
    setNotes("");
    setAdded(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleClose}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/85 backdrop-blur-md sm:items-center"
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-t-xl border border-white/10 bg-[#0c0c0c] shadow-2xl sm:max-h-[95vh] sm:rounded-xl"
          >
            {/* Live Customization Canvas */}
            <div className="relative shrink-0 border-b border-white/5">
              <CustomizationCanvas
                dish={dish}
                selections={selections}
                opts={opts}
              />
              <button
                onClick={handleClose}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur-md"
                aria-label="Close"
              >
                <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Body */}
                <div className="flex flex-1 flex-col overflow-y-auto max-h-[45vh] sm:max-h-none">
                  <div className="p-4 sm:p-6 pb-2">
                    <p className="text-sm leading-relaxed text-white/65">{dish.description}</p>
                  </div>

                  {/* Customization Options */}
                  {opts.length > 0 && (
                    <div className="border-t border-white/5 px-4 sm:px-6 py-4">
                  <div className="space-y-5">
                    {opts.map((opt) => {
                      const sel = selections[opt.id] ?? [];
                      return (
                        <div key={opt.id} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-[#f5efe6]">
                              {opt.name}
                              {opt.required && <span className="ml-1 text-rose-400">*</span>}
                            </p>
                            {opt.maxSelect && (
                              <span className="text-[9px] text-white/40">Choose up to {opt.maxSelect}</span>
                            )}
                          </div>
                          {opt.type === "number" ? (
                            <div className="mt-2 flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  const current = Number(sel[0] ?? 0);
                                  setSelections((prev) => ({ ...prev, [opt.id]: [String(Math.max(0, current - 1))] }));
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 hover:border-[#c9a961]"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-sm text-[#f5efe6]">{sel[0] ?? 0}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const current = Number(sel[0] ?? 0);
                                  setSelections((prev) => ({ ...prev, [opt.id]: [String(current + 1)] }));
                                }}
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 hover:border-[#c9a961]"
                              >
                                +
                              </button>
                            </div>
                          ) : opt.type === "select" ? (
                            <select
                              value={sel[0] ?? ""}
                              onChange={(e) => setSelections((prev) => ({ ...prev, [opt.id]: [e.target.value] }))}
                              className="mt-2 w-full appearance-none rounded-lg border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] [color-scheme:dark]"
                            >
                              <option value="" disabled className="bg-[#0a0a0a]">Select {opt.name}</option>
                              {opt.options.map((o) => (
                                <option key={o.id} value={o.id} className="bg-[#0a0a0a]">
                                  {o.name}{o.price > 0 ? ` (+₹${o.price})` : ""}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="mt-2 flex flex-wrap gap-2.5">
                              {opt.options.map((o) => {
                                const isToppings = opt.id === "toppings";
                                const activeSel = isToppings
                                  ? sel.find((s) => s.startsWith(o.id))
                                  : sel.includes(o.id) ? o.id : null;
                                const active = !!activeSel;
                                const placement = activeSel && isToppings ? activeSel.split("_")[1] || "whole" : "whole";

                                const handleToggle = () => {
                                  if (isToppings) {
                                    if (active) {
                                      setSelections((prev) => ({
                                        ...prev,
                                        [opt.id]: (prev[opt.id] ?? []).filter((s) => !s.startsWith(o.id)),
                                      }));
                                    } else {
                                      if (opt.maxSelect && sel.length >= opt.maxSelect) return;
                                      setSelections((prev) => ({
                                        ...prev,
                                        [opt.id]: [...(prev[opt.id] ?? []), `${o.id}_whole`],
                                      }));
                                    }
                                  } else {
                                    toggleSelection(opt.id, o.id, opt.type, opt.maxSelect);
                                  }
                                };

                                return (
                                  <div key={o.id} className="flex flex-col gap-1.5">
                                    <button
                                      type="button"
                                      onClick={handleToggle}
                                      className={`rounded-full border px-4 py-2.5 text-xs transition flex items-center gap-1.5 min-h-[44px] ${
                                        active
                                          ? "border-[#c9a961] bg-[#c9a961]/15 text-[#c9a961]"
                                          : "border-white/12 text-white/60 hover:border-white/30 hover:text-[#f5efe6]"
                                      }`}
                                    >
                                      <span>{o.name}</span>
                                      {o.price > 0 && <span className="text-[10px] text-white/40">+₹{o.price}</span>}
                                    </button>

                                    {active && isToppings && (
                                      <div className="flex gap-1 justify-center">
                                        {(["whole", "left", "right"] as const).map((p) => (
                                          <button
                                            key={p}
                                            type="button"
                                            onClick={() => {
                                              setSelections((prev) => {
                                                const filtered = (prev[opt.id] ?? []).filter((s) => !s.startsWith(o.id));
                                                return {
                                                  ...prev,
                                                  [opt.id]: [...filtered, `${o.id}_${p}`],
                                                };
                                              });
                                            }}
                                            className={`rounded px-1.5 py-0.5 text-[8px] uppercase tracking-wider border transition ${
                                              placement === p
                                                ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                                                : "border-white/5 text-white/45 hover:text-white/70"
                                            }`}
                                          >
                                            {p}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Special Notes */}
              <div className="border-t border-white/5 px-4 sm:px-6 py-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Special Notes</p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Any dietary needs or preferences?"
                  className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 focus:border-[#c9a961]"
                />
              </div>
            </div>

            {/* Order Preview + Footer */}
            <div className="border-t border-white/10 bg-black/40 px-4 sm:px-6 py-4 sm:py-5">
              {summary && (
                <div className="mb-3 rounded-md bg-[#c9a961]/10 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <svg className="h-3.5 w-3.5 shrink-0 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />
                    </svg>
                    <p className="text-xs text-[#d4b876] truncate">{summary}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 rounded-full border border-white/10">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center text-white/60 transition hover:text-[#c9a961] sm:h-10 sm:w-10"
                  >
                    −
                  </button>
                  <span className="min-w-[2ch] text-center text-sm text-[#f5efe6]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="flex h-11 w-11 items-center justify-center text-white/60 transition hover:text-[#c9a961] sm:h-10 sm:w-10"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn-gold flex-1"
                >
                  <span>{added ? "Added ✓" : `Add to order · ₹${finalPrice}`}</span>
                </button>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.18em] text-white/35">
                <span>Base <span className="text-white/60">₹{dish.price}</span></span>
                {customizationExtra > 0 && (
                  <>
                    <span className="text-[#c9a961]">+</span>
                    <span>Add-ons <span className="text-[#c9a961]">+₹{customizationExtra}</span></span>
                  </>
                )}
                <span className="text-white/20">·</span>
                <span className="text-white/60">₹{dish.price + customizationExtra} × {quantity}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
