"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import { menu } from "@/app/lib/data";
import TableMap from "@/app/components/TableMap";
import OrderTracker from "@/app/components/OrderTracker";
import Reveal from "@/app/components/Reveal";
import DishImage from "@/app/components/DishImage";
import type { ServiceRequest, Table } from "@/app/types";

function stopActiveRingtone() {
  try {
    if (typeof window !== "undefined") {
      const active = (window as any).activeRingtoneAudio;
      if (active) {
        active.pause();
        active.currentTime = 0;
        (window as any).activeRingtoneAudio = null;
      }
    }
  } catch {}
}

// Play ringtone by ID from the ringtone library
function playRingtoneById(ringtoneId: string, volume: string = "medium") {
  try {
    const library = JSON.parse(localStorage.getItem("ringtone-library") || "[]");
    const ringtone = library.find((r: any) => r.id === ringtoneId);
    if (!ringtone) return;
    const vol = volume === "high" ? 1 : volume === "low" ? 0.3 : 0.6;
    if (ringtone.data && (ringtone.data.startsWith("data:") || ringtone.data.startsWith("/"))) {
      stopActiveRingtone();
      const audio = new Audio(ringtone.data);
      audio.volume = vol;
      if (typeof window !== "undefined") {
        (window as any).activeRingtoneAudio = audio;
      }
      audio.play().catch(() => {});
      return;
    }
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const t = ctx.currentTime;
    switch (ringtoneId) {
      case "builtin-chime": osc.frequency.value = 880; osc.type = "sine"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5); osc.start(t); osc.stop(t + 0.5); break;
      case "builtin-ping": osc.frequency.value = 1200; osc.type = "triangle"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3); osc.start(t); osc.stop(t + 0.3); break;
      case "builtin-bell": osc.frequency.setValueAtTime(660, t); osc.frequency.linearRampToValueAtTime(1320, t + 0.15); osc.type = "sine"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8); osc.start(t); osc.stop(t + 0.8); break;
      case "builtin-marimba": osc.frequency.value = 440; osc.type = "square"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4); osc.start(t); osc.stop(t + 0.4); break;
      case "builtin-digital": osc.frequency.setValueAtTime(800, t); osc.frequency.linearRampToValueAtTime(400, t + 0.2); osc.type = "sawtooth"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5); osc.start(t); osc.stop(t + 0.5); break;
      case "builtin-urgent": osc.frequency.setValueAtTime(440, t); osc.frequency.linearRampToValueAtTime(880, t + 0.2); osc.type = "sawtooth"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8); osc.start(t); osc.stop(t + 0.8); break;
      case "builtin-alarm": osc.frequency.value = 1000; osc.type = "sawtooth"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8); osc.start(t); osc.stop(t + 0.8); break;
      case "builtin-loud": osc.frequency.value = 550; osc.type = "triangle"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8); osc.start(t); osc.stop(t + 0.8); break;
      case "builtin-vibrate": osc.frequency.value = 200; osc.type = "square"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6); osc.start(t); osc.stop(t + 0.6); break;
    }
  } catch { /* audio not supported */ }
}

// Play the configured waiter call sound
function playWaiterCallSound() {
  try {
    const stored = localStorage.getItem("ringtone-settings");
    const settings = stored ? JSON.parse(stored) : null;
    if (settings?.selectedWaiter) playRingtoneById(settings.selectedWaiter, settings.volume);
  } catch {}
}

// Play the configured notification sound
function playNotificationSoundNow() {
  try {
    const stored = localStorage.getItem("ringtone-settings");
    const settings = stored ? JSON.parse(stored) : null;
    if (settings?.selectedNotif) playRingtoneById(settings.selectedNotif, settings.volume);
  } catch {}
}

type Phase = "join" | "menu" | "tracking";

export default function DineInPage() {
  const { state, addToCart, startTableSession, endTableSession, placeOrder, requestService } = useApp();
  const [phase, setPhase] = useState<Phase>("join");
  const [table, setTable] = useState<Table | null>(null);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);
  const [filterCol, setFilterCol] = useState<1 | 2 | 3 | "all">("all");

  const myRequests = state.serviceRequests.filter((r) => r.tableId === table?.id);

  // Sync ringtone settings and library from server on mount
  useEffect(() => {
    async function syncRingtones() {
      try {
        const res = await fetch("/api/restaurant");
        const data = await res.json();
        if (data && data.ringtone) {
          const builtins = [
            { id: "builtin-chime", name: "Chime", data: "", builtin: true },
            { id: "builtin-ping", name: "Ping", data: "", builtin: true },
            { id: "builtin-bell", name: "Bell", data: "", builtin: true },
            { id: "builtin-marimba", name: "Marimba", data: "", builtin: true },
            { id: "builtin-digital", name: "Digital", data: "", builtin: true },
            { id: "builtin-urgent", name: "Urgent", data: "", builtin: true },
            { id: "builtin-alarm", name: "Alarm", data: "", builtin: true },
            { id: "builtin-loud", name: "Loud", data: "", builtin: true },
            { id: "builtin-vibrate", name: "Vibrate", data: "", builtin: true },
          ];
          const fullLibrary = [...builtins, ...(data.ringtone.customRingtones || [])];
          localStorage.setItem("ringtone-library", JSON.stringify(fullLibrary));
          
          const ringtoneData = {
            volume: data.ringtone.volume || "medium",
            selectedNotif: data.ringtone.notification || "builtin-chime",
            selectedWaiter: data.ringtone.waiterCall || "builtin-bell",
          };
          localStorage.setItem("ringtone-settings", JSON.stringify(ringtoneData));
        }
      } catch (err) {
        console.warn("Failed to sync ringtone settings:", err);
      }
    }
    syncRingtones();
  }, []);

  // Stop active ringtone if customer's waiter call is resolved by the waiter/admin
  const prevMyRequestsCount = useRef(0);
  useEffect(() => {
    const pendingMyRequests = myRequests.filter((r) => r.status === "pending").length;
    if (pendingMyRequests < prevMyRequestsCount.current) {
      stopActiveRingtone();
    }
    prevMyRequestsCount.current = pendingMyRequests;
  }, [myRequests]);

  // Column summaries
  const colSummary = [1, 2, 3].map((col) => {
    const colTables = state.tables.filter((t) => t.column === col);
    const free = colTables.filter((t) => t.status === "free").length;
    return { col, total: colTables.length, free };
  });

  const handleJoin = (t: Table) => {
    setTable(t);
    setPhase("menu");
  };

  const handleOrder = async () => {
    if (!table || state.cart.items.length === 0) return;
    try {
      const order = await placeOrder({
        type: "dine-in",
        customerName: `Table ${table.number}`,
        customerPhone: "",
        items: state.cart.items,
        subtotal: state.cart.items.reduce((a, i) => a + i.price * i.quantity, 0),
        discount: 0,
        deliveryFee: 0,
        tip: 0,
        total: state.cart.items.reduce((a, i) => a + i.price * i.quantity, 0),
        tableId: table.id,
        tableNumber: table.number,
        paymentMethod: "card",
      });
      setActiveOrder(order.id);
      startTableSession(table.id, order.id);
      setPhase("tracking");
      playNotificationSoundNow();
    } catch (e) {
      console.error("Failed to place dine-in order", e);
    }
  };

  if (phase === "join") {
    return (
      <main className="relative max-w-full overflow-hidden pt-32 pb-24">
        <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <div className="eyebrow">Dine-in · Table Service</div>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
              Tap to join your{" "}
              <span className="gold-shimmer italic font-light">table.</span>
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
              Pick a table, browse our menu, and order straight from your phone. Quick service, great food.
            </p>
          </Reveal>
        </section>

        {/* Column filter chips */}
        <section className="mx-auto mt-8 max-w-[1400px] px-6 lg:px-10">
          <Reveal delay={220}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/40">Filter:</span>
              {[
                { val: "all" as const, label: "All Columns" },
                { val: 1 as const, label: "Col 1 · 2-Seater" },
                { val: 2 as const, label: "Col 2 · 2-Seater" },
                { val: 3 as const, label: "Col 3 · 4-Seater" },
              ].map(({ val, label }) => (
                <button
                  key={String(val)}
                  onClick={() => setFilterCol(val)}
                  className={`rounded-full px-4 py-2 text-[10px] uppercase tracking-[0.18em] transition ${
                    filterCol === val
                      ? "border border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                      : "border border-white/10 text-white/50 hover:border-white/25 hover:text-white/70"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Availability strip */}
        <section className="mx-auto mt-5 max-w-[1400px] px-6 lg:px-10">
          <Reveal delay={240}>
            <div className="grid max-w-full grid-cols-3 gap-3">
              {colSummary.map(({ col, total, free }) => (
                <div
                  key={col}
                  className={`rounded-lg border p-4 transition ${
                    filterCol === col
                      ? "border-[#c9a961]/40 bg-[#c9a961]/5"
                      : "border-white/8 bg-[#0a0a0a]"
                  }`}
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
                    Column {col}
                  </p>
                  <div className="mt-2 flex items-end justify-between">
                    <p className="font-display text-2xl text-[#f5efe6]">
                      {free}<span className="text-sm text-white/40">/{total}</span>
                    </p>
                    <span className={`text-[10px] uppercase tracking-wider ${free > 0 ? "text-emerald-300" : "text-rose-300"}`}>
                      {free > 0 ? "Available" : "Full"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Table Map */}
        <section className="mx-auto mt-6 max-w-[1400px] px-6 lg:px-10">
          <Reveal delay={260}>
            <TableMap
              onSelect={(t) => {
                if (t.status === "free") handleJoin(t);
              }}
              filterStatus="free"
              filterColumn={filterCol}
            />
          </Reveal>
          <Reveal delay={350}>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <Step n={1} title="Pick a table" body="Click any free table on the map to claim it." />
              <Step n={2} title="Order & sip" body="Browse the menu, order from your table, no waiting." />
              <Step n={3} title="One tap service" body="Call your waiter, request the bill, or report an issue." />
            </div>
          </Reveal>
        </section>
      </main>
    );
  }

  if (phase === "tracking" && activeOrder) {
    return (
      <main className="relative max-w-full overflow-hidden pt-32 pb-24">
        <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Reveal>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Table {table?.number} · {table?.column && `Col ${table.column}`} {table?.section && `· ${table.section}`}
                </p>
                <h1 className="mt-2 font-display text-3xl text-[#f5efe6]">
                  Your evening, in real time
                </h1>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <button
                onClick={() => {
                  endTableSession();
                  setPhase("join");
                  setTable(null);
                  setActiveOrder(null);
                }}
                className="rounded-full border border-white/15 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]"
              >
                Leave table
              </button>
            </Reveal>
          </div>
          <Reveal delay={150}>
            <div className="mt-8">
              <OrderTracker orderId={activeOrder} />
            </div>
          </Reveal>
          <Reveal delay={250}>
            <div className="mt-10">
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                One-tap service
              </p>
              <div className="mt-3 grid max-w-full grid-cols-2 gap-3 sm:grid-cols-4">
                <ServiceButton
                  label="Call waiter"
                  onClick={() => { if (table) { requestService({ tableId: table.id, type: "waiter" }); playWaiterCallSound(); } }}
                />
                <ServiceButton
                  label="Refill water"
                  onClick={() => table && requestService({ tableId: table.id, type: "refill" })}
                />
                <ServiceButton
                  label="Order more"
                  onClick={() => setPhase("menu")}
                />
                <ServiceButton
                  label="Request bill"
                  onClick={() => table && requestService({ tableId: table.id, type: "bill" })}
                />
              </div>
              {myRequests.length > 0 && (
                <div className="mt-5 rounded-lg border border-white/10 bg-[#0a0a0a] p-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                    Recent requests
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-white/75">
                    {myRequests.slice(-5).map((r) => (
                      <li key={r.id} className="flex items-center justify-between">
                        <span className="capitalize">{r.type}</span>
                        <span className={r.status === "resolved" ? "text-emerald-300" : "text-amber-300"}>
                          {r.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Reveal>
        </section>
      </main>
    );
  }

  // Menu phase
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Reveal>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                Table {table?.number} · {table?.column && `Col ${table.column}`} {table?.section && `· ${table.section}`}
              </p>
              <h1 className="mt-2 font-display text-3xl text-[#f5efe6]">
                Order from the table
              </h1>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  endTableSession();
                  setPhase("join");
                  setTable(null);
                }}
                className="rounded-full border border-white/15 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:border-rose-300 hover:text-rose-300"
              >
                Leave table
              </button>
            </div>
          </Reveal>
        </div>

          <Reveal delay={150}>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="grid max-w-full grid-cols-1 gap-4 sm:grid-cols-2">
              {menu.slice(0, 8).map((d) => {
                const inCart = state.cart.items.find((i) => i.dishId === d.id);
                return (
                  <div
                    key={d.id}
                    className="flex gap-3 overflow-hidden rounded-md border border-white/8 bg-[#0a0a0a]"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden">
                      <DishImage dish={d} sizes="100px" />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <p className="text-sm text-[#f5efe6]">{d.name}</p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#c9a961]">₹{d.price}</p>
                      </div>
                      <button
                        onClick={() => {
                          if (inCart) return;
                          addToCart({
                            dishId: d.id,
                            name: d.name,
                            price: d.price,
                            basePrice: d.price,
                            image: d.image,
                            quantity: 1,
                          });
                        }}
                        disabled={!!inCart}
                        className={`self-end rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition ${
                          inCart
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "border border-[#c9a961]/40 text-[#c9a961] hover:bg-[#c9a961]/10"
                        }`}
                      >
                        {inCart ? "Added" : "Add"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:sticky lg:top-32">
              <div className="glass-dark overflow-hidden rounded-lg">
                <div className="border-b border-white/10 p-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Table order
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl text-[#f5efe6]">
                    {state.cart.items.length} items
                  </h3>
                </div>
                <div className="max-h-72 overflow-y-auto px-6 py-4">
                  {state.cart.items.length === 0 ? (
                    <p className="py-6 text-center text-sm text-white/45">
                      No items yet. Browse the menu on the left.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 text-sm">
                      {state.cart.items.map((it) => (
                        <li key={it.dishId} className="flex justify-between">
                          <span className="text-[#f5efe6]">{it.quantity}× {it.name}</span>
                          <span className="font-display text-[#c9a961]">₹{it.price * it.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="border-t border-white/10 p-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Total</span>
                    <span className="font-display text-2xl text-[#c9a961]">
                      ₹{state.cart.items.reduce((a, i) => a + i.price * i.quantity, 0)}
                    </span>
                  </div>
                  <button
                    onClick={handleOrder}
                    disabled={state.cart.items.length === 0}
                    className="btn-gold mt-5 w-full disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Send to kitchen</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-white/8 bg-[#0a0a0a] p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Service
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <ServiceButton
                    label="Call waiter"
                    onClick={() => { if (table) { requestService({ tableId: table.id, type: "waiter" }); playWaiterCallSound(); } }}
                    small
                  />
                  <ServiceButton
                    label="Refill water"
                    onClick={() => { if (table) { requestService({ tableId: table.id, type: "refill" }); playWaiterCallSound(); } }}
                    small
                  />
                  <ServiceButton
                    label="Pairing help"
                    onClick={() => { if (table) { requestService({ tableId: table.id, type: "recommendation" }); playWaiterCallSound(); } }}
                    small
                  />
                  <ServiceButton
                    label="Report issue"
                    onClick={() => { if (table) { requestService({ tableId: table.id, type: "issue" }); playWaiterCallSound(); } }}
                    small
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10 font-display text-sm text-[#c9a961]">
        {n}
      </div>
      <p className="mt-3 font-display text-base text-[#f5efe6]">{title}</p>
      <p className="mt-1 text-xs text-white/55">{body}</p>
    </div>
  );
}

function ServiceButton({ label, onClick, small }: { label: string; onClick: () => void; small?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg border border-white/10 bg-[#0a0a0a] transition hover:border-[#c9a961] hover:bg-[#c9a961]/5 ${
        small ? "px-3 py-2.5 text-xs" : "px-4 py-3 text-sm"
      }`}
    >
      <span className="text-[#f5efe6]">{label}</span>
    </button>
  );
}
