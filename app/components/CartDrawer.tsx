"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useApp, useCartTotals } from "@/app/providers/AppProvider";
import { promoCodes } from "@/app/lib/initial-state";
import DishImage from "@/app/components/DishImage";
import { menu } from "@/app/lib/data";

const ease = [0.22, 1, 0.36, 1] as const;

export default function CartDrawer() {
  const { state, removeFromCart, updateQuantity, setCartMode, clearCart, applyPromo, setCartAddress, setCartTip } = useApp();
  const totals = useCartTotals();
  const [open, setOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");

  // Global open trigger
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-cart", handler);
    return () => window.removeEventListener("open-cart", handler);
  }, []);

  const itemCount = state.cart.items.reduce((acc, i) => acc + i.quantity, 0);
  const address = state.user.addresses.find((a) => a.id === state.cart.addressId) ?? state.user.addresses.find((a) => a.isDefault);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a961]/40 bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e] text-[#0a0a0a] shadow-[0_20px_50px_-10px_rgba(201,169,97,0.5)] transition hover:scale-105 active:scale-95 sm:right-5 sm:bottom-5 sm:h-14 sm:w-14 max-sm:bottom-3 max-sm:right-3"
        aria-label="Open cart"
      >
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
        </svg>
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
            {itemCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-md"
          />
        )}
        {open && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease }}
            className="fixed inset-0 z-[71] flex flex-col overflow-hidden border-l border-white/10 bg-[#0a0a0a] shadow-2xl md:inset-y-0 md:right-0 md:w-full md:max-w-md"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Your Order
                </p>
                <h3 className="mt-1 font-display text-2xl text-[#f5efe6]">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-[#c9a961] hover:text-[#c9a961]"
                aria-label="Close"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Mode switcher */}
            <div className="flex items-center gap-1 border-b border-white/10 px-6 py-3">
              {(
                [
                  { id: "delivery", label: "Delivery" },
                  { id: "dine-in", label: "Dine-in" },
                  { id: "pickup", label: "Pickup" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setCartMode(m.id)}
                  className={`flex-1 rounded-full px-3 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                    state.cart.mode === m.id
                      ? "bg-[#c9a961] text-[#0a0a0a]"
                      : "text-white/55 hover:text-[#f5efe6]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {state.cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-white/50">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10">
                    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
                    </svg>
                  </div>
                  <p className="font-display text-lg text-[#f5efe6]">Your cart is empty</p>
                  <p className="text-xs">Begin your tasting journey from the menu.</p>
                  <Link
                    href="/menu"
                    onClick={() => setOpen(false)}
                    className="mt-4 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961] hover:underline"
                  >
                    Browse the menu →
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {state.cart.items.map((it) => {
                    const itemDish = menu.find((d) => d.id === it.dishId) || {
                      id: it.dishId,
                      name: it.name,
                      image: it.image,
                      category: it.name.toLowerCase().includes("pizza") ? "veg-pizza" : "other",
                    };
                    return (
                      <li
                        key={it.cartId}
                        className="flex gap-3 rounded-md border border-white/8 bg-white/[0.02] p-3"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm">
                          <DishImage
                            dish={itemDish}
                            sizes="64px"
                          />
                        </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-[#f5efe6] break-words">{it.name}</p>
                          <button
                            onClick={() => it.cartId && removeFromCart(it.cartId)}
                            className="text-white/30 transition hover:text-rose-400"
                            aria-label="Remove"
                          >
                            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                              <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                          </button>
                        </div>
                        {it.customizationSummary && (
                          <p className="mt-0.5 text-[9px] text-[#c9a961]/70 leading-tight truncate max-w-[clamp(100px,40vw,180px)]">{it.customizationSummary}</p>
                        )}
                        {it.notes && <p className="mt-0.5 text-[10px] italic text-white/35">{it.notes}</p>}
                        <p className="mt-0.5 text-xs text-white/45">
                          {it.customizationExtra ? `₹${it.basePrice} + ₹${it.customizationExtra}` : `₹${it.basePrice}`}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full border border-white/10">
                            <button
                              onClick={() => it.cartId && updateQuantity(it.cartId, it.quantity - 1)}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center text-white/60 transition hover:text-[#c9a961] active:bg-white/5 sm:h-7 sm:w-7 sm:min-h-0 sm:min-w-0"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="flex min-h-[44px] min-w-[44px] items-center justify-center text-center text-xs text-[#f5efe6] sm:h-7 sm:w-6 sm:min-h-0 sm:min-w-0">
                              {it.quantity}
                            </span>
                            <button
                              onClick={() => it.cartId && updateQuantity(it.cartId, it.quantity + 1)}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center text-white/60 transition hover:text-[#c9a961] active:bg-white/5 sm:h-7 sm:w-7 sm:min-h-0 sm:min-w-0"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-display text-sm text-[#c9a961]">
                            ₹{it.price * it.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
                </ul>
              )}

              {state.cart.mode === "delivery" && state.user.addresses.length > 0 && (
                <div className="mt-6 rounded-md border border-white/8 p-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Delivery to
                  </p>
                  <div className="mt-3 space-y-2">
                    {state.user.addresses.map((a) => (
                      <label
                        key={a.id}
                        className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded border p-3 transition ${
                          (state.cart.addressId ?? state.user.addresses.find((x) => x.isDefault)?.id) === a.id
                            ? "border-[#c9a961] bg-[#c9a961]/5"
                            : "border-white/8 hover:border-white/20"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={(state.cart.addressId ?? state.user.addresses.find((x) => x.isDefault)?.id) === a.id}
                          onChange={() => setCartAddress(a.id)}
                          className="mt-0.5 accent-[#c9a961]"
                        />
                        <div>
                          <p className="text-xs font-medium text-[#f5efe6]">
                            {a.label}{" "}
                            {a.isDefault && (
                              <span className="ml-1 text-[9px] text-[#c9a961]">DEFAULT</span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/55">
                            {a.line1}, {a.city} {a.postcode}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                  <Link
                    href="/account"
                    className="mt-3 inline-block text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-[#c9a961]"
                  >
                    + Add new address
                  </Link>
                </div>
              )}

              {state.cart.items.length > 0 && (
                <>
                  <div className="mt-6 rounded-md border border-white/8 p-4">
                    <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                      Promo code
                    </p>
                    {state.cart.promoCode ? (
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm text-emerald-300">{state.cart.promoCode} applied</span>
                        <button
                          onClick={() => applyPromo(undefined)}
                          className="text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 flex gap-2">
                        <input
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder="ENTER CODE"
                          className="flex-1 rounded border border-white/10 bg-black/40 px-3 py-2 text-xs uppercase tracking-wider text-[#f5efe6] outline-none placeholder:text-white/30 focus:border-[#c9a961]"
                        />
                        <button
                          onClick={() => {
                            if (promoCodes.some((p) => p.code === promoInput)) {
                              applyPromo(promoInput);
                              setPromoInput("");
                            }
                          }}
                          className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#0a0a0a] transition hover:bg-[#e8c87a]"
                        >
                          Apply
                        </button>
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {promoCodes.map((p) => (
                        <button
                          key={p.code}
                          onClick={() => applyPromo(p.code)}
                          className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]"
                        >
                          {p.code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 rounded-md border border-white/8 p-4">
                    <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                      Driver tip
                    </p>
                    <div className="mt-3 flex gap-2">
                      {[0, 3, 5, 10].map((n) => (
                        <button
                          key={n}
                          onClick={() => setCartTip(n)}
                          className={`flex-1 rounded px-3 py-2 text-xs transition ${
                            state.cart.tip === n
                              ? "bg-[#c9a961] text-[#0a0a0a]"
                              : "border border-white/10 text-white/60 hover:border-[#c9a961]"
                          }`}
                        >
                          ₹{n}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer totals + checkout */}
            {state.cart.items.length > 0 && (
              <div className="border-t border-white/10 bg-black/40 px-6 py-5">
                <dl className="space-y-1.5 text-sm">
                  <Row label="Subtotal" value={`₹${totals.subtotal}`} />
                  {totals.discount > 0 && (
                    <Row label="Discount" value={`−₹${totals.discount}`} highlight />
                  )}
                  {state.cart.mode === "delivery" && (
                    <Row
                      label="Delivery"
                      value={totals.deliveryFee === 0 ? "Free" : `₹${totals.deliveryFee}`}
                    />
                  )}
                  {totals.tip > 0 && <Row label="Driver tip" value={`₹${totals.tip}`} />}
                  <div className="my-2 h-px bg-white/10" />
                  <Row label="Total" value={`₹${totals.total}`} large />
                </dl>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={clearCart}
                    className="w-full rounded border border-white/10 px-4 py-3 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:border-rose-400 hover:text-rose-300 sm:w-auto"
                  >
                    Clear
                  </button>
                  <Link
                    href="/checkout"
                    onClick={() => setOpen(false)}
                    className="btn-gold w-full sm:flex-1"
                  >
                    <span>Checkout · ₹{totals.total}</span>
                  </Link>
                </div>
                <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-white/40">
                  {address ? `Delivering to ${address.line1}` : "Add a delivery address"}
                </p>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function Row({
  label,
  value,
  highlight,
  large,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  large?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={`text-xs ${large ? "text-[#f5efe6] text-sm" : "text-white/55"}`}>{label}</dt>
      <dd
        className={`font-display ${
          large ? "text-2xl text-[#c9a961]" : highlight ? "text-emerald-300" : "text-[#f5efe6]"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
