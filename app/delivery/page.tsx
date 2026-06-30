"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp, useCartTotals } from "@/app/providers/AppProvider";
import { menu } from "@/app/lib/data";
import Reveal from "@/app/components/Reveal";
import DishImage from "@/app/components/DishImage";

const timeSlots = [
  "ASAP (45 min)",
  "In 1 hour",
  "In 2 hours",
  "Schedule for later",
];

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function DeliveryPage() {
  const router = useRouter();
  const {
    state,
    setCartMode,
    setCartAddress,
    setCartTip,
    setCartScheduled,
    placeOrder,
    addLoyaltyPoints,
    addAddress,
  } = useApp();
  const totals = useCartTotals();

  const [when, setWhen] = useState("ASAP (45 min)");
  const [scheduledDate, setScheduledDate] = useState(tomorrowIso());
  const [scheduledTime, setScheduledTime] = useState("19:30");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: "Other", line1: "", city: "Patna", postcode: "", instructions: "" });
  const [placed, setPlaced] = useState<string | null>(null);

  useEffect(() => {
    setCartMode("delivery");
  }, [setCartMode]);

  const address = state.user.addresses.find((a) => a.id === state.cart.addressId) ?? state.user.addresses.find((a) => a.isDefault);

  const handlePlaceOrder = async () => {
    if (state.cart.items.length === 0 || !address) return;
    const scheduled = when === "Schedule for later" ? new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString() : undefined;
    try {
      const order = await placeOrder({
        type: "delivery",
        customerName: state.user.name,
        customerPhone: state.user.phone,
        items: state.cart.items,
        subtotal: totals.subtotal,
        discount: totals.discount,
        deliveryFee: totals.deliveryFee,
        tip: totals.tip,
        total: totals.total,
        tableId: undefined,
        address,
        scheduledFor: scheduled,
        driverName: "James H.",
        specialInstructions: state.cart.specialInstructions,
        paymentMethod: "card",
      });
      addLoyaltyPoints(Math.floor(totals.total / 5));
      setPlaced(order.id);
    } catch (e) {
      console.error("Failed to place delivery order", e);
    }
  };

  if (placed) {
    return (
      <main className="relative flex min-h-screen items-center justify-center px-4 pt-32 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-xl text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10">
            <svg className="h-7 w-7 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.28em] text-[#c9a961]">
            Order placed
          </p>
          <h1 className="mt-3 font-display text-4xl text-[#f5efe6]">
            {placed} is on its way
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            We're firing the kitchen now. James will deliver in approximately 45 minutes.
            You earned {Math.floor(totals.total / 5)} loyalty points.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={`/account#orders`} className="btn-gold">
              <span>Track order</span>
            </Link>
            <Link href="/menu" className="btn-ghost">
              Order more
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Home Delivery</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Downtown Pizza.{" "}
            <span className="gold-shimmer italic font-light">At your door.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Free home delivery across Patna. Freshly prepared, carefully packed, and delivered hot to your door.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-8 max-w-[1400px] px-4 sm:mt-12 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-8">
          <div className="order-2 space-y-6 lg:order-1">
            <Reveal delay={150}>
              <Card title="When">
                <div className="grid max-w-full grid-cols-1 gap-2 sm:grid-cols-2">
                  {timeSlots.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setWhen(s);
                        if (s === "Schedule for later") {
                          const dt = new Date(`${scheduledDate}T${scheduledTime}:00`);
                          setCartScheduled(dt.toISOString());
                        } else {
                          setCartScheduled(undefined);
                        }
                      }}
                      className={`rounded-lg border p-3.5 text-left text-sm transition sm:p-3 ${
                        when === s
                          ? "border-[#c9a961] bg-[#c9a961]/10"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                        {s === "ASAP (45 min)" ? "Soonest" : s === "Schedule for later" ? "Pick a time" : "Slight delay"}
                      </span>
                      <span className="mt-1 block font-display text-base text-[#f5efe6]">{s}</span>
                    </button>
                  ))}
                </div>
                {when === "Schedule for later" && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      min={tomorrowIso()}
                      value={scheduledDate}
                      onChange={(e) => {
                        setScheduledDate(e.target.value);
                        setCartScheduled(new Date(`${e.target.value}T${scheduledTime}:00`).toISOString());
                      }}
                      className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    />
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => {
                        setScheduledTime(e.target.value);
                        setCartScheduled(new Date(`${scheduledDate}T${e.target.value}:00`).toISOString());
                      }}
                      className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    />
                  </div>
                )}
              </Card>
            </Reveal>

            <Reveal delay={220}>
              <Card title="Where">
                {state.user.addresses.length > 0 ? (
                  <div className="space-y-2">
                    {state.user.addresses.map((a) => (
                      <label
                        key={a.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                          (state.cart.addressId ?? state.user.addresses.find((x) => x.isDefault)?.id) === a.id
                            ? "border-[#c9a961] bg-[#c9a961]/5"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name="addr"
                          checked={(state.cart.addressId ?? state.user.addresses.find((x) => x.isDefault)?.id) === a.id}
                          onChange={() => setCartAddress(a.id)}
                          className="mt-0.5 accent-[#c9a961]"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#f5efe6]">
                            {a.label}{" "}
                            {a.isDefault && (
                              <span className="ml-1 text-[9px] text-[#c9a961]">DEFAULT</span>
                            )}
                          </p>
                          <p className="mt-0.5 text-xs text-white/55">
                            {a.line1}, {a.city} {a.postcode}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                ) : null}

                {!showNewAddress ? (
                  <button
                    onClick={() => setShowNewAddress(true)}
                    className="mt-3 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961] hover:underline"
                  >
                    + Add a new address
                  </button>
                ) : (
                  <div className="mt-4 space-y-3 border-t border-white/8 pt-4">
                      <input
                        placeholder="Label (e.g. Home, Office)"
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-3.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 sm:py-2.5"
                      />
                      <input
                        placeholder="Address line"
                        value={newAddress.line1}
                        onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-3.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 sm:py-2.5"
                      />
                    <div className="grid max-w-full grid-cols-2 gap-3">
                      <input
                        placeholder="City"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-3.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 sm:py-2.5"
                      />
                      <input
                        placeholder="Postcode"
                        value={newAddress.postcode}
                        onChange={(e) => setNewAddress({ ...newAddress, postcode: e.target.value })}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-3.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 sm:py-2.5"
                      />
                    </div>
                    <textarea
                      placeholder="Delivery instructions (optional)"
                      value={newAddress.instructions}
                      onChange={(e) => setNewAddress({ ...newAddress, instructions: e.target.value })}
                      rows={2}
                      className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (newAddress.line1 && newAddress.postcode) {
                            addAddress({
                              label: newAddress.label,
                              line1: newAddress.line1,
                              city: newAddress.city,
                              postcode: newAddress.postcode,
                              instructions: newAddress.instructions,
                            });
                            setShowNewAddress(false);
                            setNewAddress({ label: "Other", line1: "", city: "Patna", postcode: "", instructions: "" });
                          }
                        }}
                        className="rounded-lg bg-[#c9a961] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#0a0a0a] hover:bg-[#e8c87a]"
                      >
                        Save address
                      </button>
                      <button
                        onClick={() => setShowNewAddress(false)}
                        className="rounded-lg border border-white/10 px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:border-white/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            </Reveal>

            <Reveal delay={280}>
              <Card title="Add more from the menu">
                <div className="grid max-w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  {menu.slice(0, 4).map((d) => (
                    <Link
                      key={d.id}
                      href="/menu"
                      className="flex items-center gap-3 rounded-lg border border-white/8 p-3 transition hover:border-[#c9a961]/40"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded relative">
                        <DishImage dish={d} sizes="48px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-[#f5efe6]">{d.name}</p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#c9a961]">₹{d.price}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/menu" className="mt-4 inline-block text-[10px] uppercase tracking-[0.22em] text-[#c9a961] hover:underline">
                  View full menu →
                </Link>
              </Card>
            </Reveal>
          </div>

          <Reveal delay={250}>
            <div className="order-1 lg:order-2 lg:sticky lg:top-32">
              <div className="glass-dark overflow-hidden rounded-lg">
                <div className="border-b border-white/10 p-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Your order
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl text-[#f5efe6]">
                    {state.cart.items.length} {state.cart.items.length === 1 ? "item" : "items"}
                  </h3>
                </div>

                <div className="max-h-72 overflow-y-auto px-6 py-4">
                  {state.cart.items.length === 0 ? (
                    <p className="py-6 text-center text-sm text-white/45">
                      Your cart is empty.{" "}
                      <Link href="/menu" className="text-[#c9a961] hover:underline">
                        Browse the menu
                      </Link>
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {state.cart.items.map((it) => (
                        <li key={it.dishId} className="flex items-start justify-between gap-3 text-sm">
                          <div>
                            <p className="text-[#f5efe6]">
                              {it.quantity}× {it.name}
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">₹{it.price}</p>
                          </div>
                          <p className="font-display text-[#c9a961]">₹{it.price * it.quantity}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {state.cart.items.length > 0 && (
                  <>
                    <div className="border-t border-white/10 p-6">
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

                    <div className="space-y-1.5 border-t border-white/10 bg-black/30 px-6 py-5 text-sm">
                      <Row label="Subtotal" value={`₹${totals.subtotal}`} />
                      {totals.discount > 0 && <Row label="Discount" value={`−₹${totals.discount}`} highlight />}
                      <Row label="Delivery" value={totals.deliveryFee === 0 ? "Free" : `₹${totals.deliveryFee}`} />
                      {totals.tip > 0 && <Row label="Tip" value={`₹${totals.tip}`} />}
                      <div className="my-1 h-px bg-white/10" />
                      <Row label="Total" value={`₹${totals.total}`} large />
                    </div>

                    <div className="border-t border-white/10 p-6">
                      <button
                        onClick={handlePlaceOrder}
                        disabled={!address}
                        className="btn-gold w-full disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span>Place order · ₹{totals.total}</span>
                      </button>
                      <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-white/40">
                        Pay on delivery or card · Free home delivery
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
        {title}
      </p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Row({ label, value, highlight, large }: { label: string; value: string; highlight?: boolean; large?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${large ? "text-[#f5efe6] text-sm" : "text-white/55"}`}>{label}</span>
      <span className={`font-display ${large ? "text-2xl text-[#c9a961]" : highlight ? "text-emerald-300" : "text-[#f5efe6]"}`}>
        {value}
      </span>
    </div>
  );
}
