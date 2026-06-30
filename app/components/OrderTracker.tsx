"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import type { Order } from "@/app/types";

const stepOrder: Order["status"][] = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "on-the-way",
  "delivered",
];

const dineInSteps: Order["status"][] = ["placed", "confirmed", "preparing", "ready", "served"];

function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[200] overflow-hidden">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ x: Math.random() * window.innerWidth, y: -20, rotate: 0, opacity: 1 }}
          animate={{ y: window.innerHeight + 20, rotate: 720, opacity: 0 }}
          transition={{ duration: 2 + Math.random() * 2, delay: Math.random() * 0.5, ease: "easeIn" }}
          className="absolute h-3 w-3"
          style={{
            backgroundColor: ["#c9a961", "#e8c87a", "#f5efe6", "#ff6b6b", "#48dbfb"][i % 5],
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}

export default function OrderTracker({ orderId }: { orderId: string }) {
  const { state } = useApp();
  const order = state.orders.find((o) => o.id === orderId);
  const [now, setNow] = useState(Date.now());
  const [prevStatus, setPrevStatus] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [driverProgress, setDriverProgress] = useState(0);
  const driverInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (order && prevStatus && prevStatus !== order.status && order.status === "delivered") {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
    if (order) setPrevStatus(order.status);
  }, [order?.status]);

  // Simulate driver movement
  useEffect(() => {
    if (order?.status === "on-the-way") {
      driverInterval.current = setInterval(() => {
        setDriverProgress((p) => Math.min(1, p + 0.02));
      }, 500);
    } else {
      if (driverInterval.current) clearInterval(driverInterval.current);
      if (order?.status === "delivered") setDriverProgress(1);
    }
    return () => { if (driverInterval.current) clearInterval(driverInterval.current); };
  }, [order?.status]);

  if (!order) {
    return (
      <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-8 text-center text-white/55">
        <p className="font-display text-xl text-[#f5efe6]">Order not found</p>
        <p className="mt-2 text-sm">It may have been completed or never placed.</p>
      </div>
    );
  }

  const steps = order.type === "dine-in" ? dineInSteps : stepOrder;
  const currentIdx = steps.indexOf(order.status);
  const eta = new Date(order.estimatedTime).getTime();
  const remaining = Math.max(0, eta - now);
  const mins = Math.floor(remaining / 60_000);
  const secs = Math.floor((remaining % 60_000) / 1000);
  const etaMinutes = Math.floor((remaining) / 60_000);

  // Map driver progress to SVG coordinates
  const driverX = 15 + driverProgress * 70;
  const driverY = 80 - driverProgress * 55;

  return (
    <div className="space-y-8">
      {showConfetti && <Confetti />}

      <AnimatePresence>
        {order.status === "delivered" && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-lg border border-emerald-400/30 bg-gradient-to-r from-emerald-400/10 to-transparent p-4 text-center"
          >
            <p className="font-display text-xl text-emerald-300">✓ Delivered · Enjoy your meal!</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-lg border border-[#c9a961]/30 bg-gradient-to-br from-[#c9a961]/5 via-[#0a0a0a] to-[#0a0a0a] p-6 lg:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
              Order · {order.id}
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#f5efe6] lg:text-4xl">
              {order.type === "dine-in"
                ? order.status === "served" ? "Served. Enjoy." : "Preparing at your table"
                : order.status === "delivered" ? "Delivered. Enjoy."
                : order.status === "on-the-way" ? "On the way"
                : order.status === "cancelled" ? "Cancelled"
                : "In the kitchen"}
            </h2>
            <p className="mt-1 text-sm text-white/55">
              {order.driverName ? `Driver · ${order.driverName}` : order.type === "dine-in" ? `Table ${order.tableNumber}` : "Tracking in real time"}
            </p>
          </div>
          {order.status !== "delivered" && order.status !== "cancelled" && order.status !== "served" && (
            <div className="text-left sm:text-right">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">ETA</p>
              <p className="font-display text-4xl text-[#c9a961]">
                {mins > 0 ? `${mins}m ` : ""}
                {String(secs).padStart(2, "0")}s
              </p>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-7">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => {
              const done = i <= currentIdx;
              const active = i === currentIdx;
              return (
                <div key={s} className="flex flex-1 items-center">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      done
                        ? "border-[#c9a961] bg-[#c9a961] text-[#0a0a0a]"
                        : "border-white/15 bg-transparent text-white/40"
                    } ${active ? "shadow-[0_0_0_6px_rgba(201,169,97,0.15)]" : ""}`}
                  >
                    {done ? (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-[10px] font-medium">{i + 1}</span>
                    )}
                  </div>
                  {i < steps.length - 1 && (
                    <div className="relative mx-1 h-0.5 flex-1 overflow-hidden rounded-full bg-white/8">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: i < currentIdx ? "100%" : "0%" }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#c9a961] to-[#e8c87a]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[7px] uppercase tracking-[0.18em] text-white/40 sm:text-[9px]">
            {steps.map((s) => (
              <span key={s} className="flex-1 text-center first:text-left last:text-right">
                {s.replace(/-/g, " ")}
              </span>
            ))}
          </div>
        </div>

        {/* Dine-in kitchen visualization */}
        {order.type === "dine-in" && order.status !== "served" && order.status !== "cancelled" && (
          <div className="mt-6 rounded-lg border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between">
              {["Order Placed", "Chef Prepping", "Cooking", "Ready"].map((stage, i) => {
                const stageIdx = Math.min(currentIdx, 3);
                const active = i === stageIdx;
                const done = i < stageIdx;
                return (
                  <div key={stage} className={`flex items-center gap-2 ${i < 3 ? "flex-1" : ""}`}>
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      done ? "bg-emerald-400/20 text-emerald-300" : active ? "bg-amber-400/20 text-amber-300 animate-pulse" : "bg-white/5 text-white/30"
                    }`}>
                      {done ? "✓" : active ? "●" : "○"}
                    </div>
                    <span className={`text-[9px] uppercase tracking-wider ${active ? "text-[#c9a961]" : "text-white/40"}`}>
                      {stage}
                    </span>
                    {i < 3 && <div className="flex-1 h-px bg-white/8 mx-2" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
            Timeline
          </p>
          <ol className="mt-5 space-y-5">
            {order.timeline.map((ev, i) => (
              <li key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#c9a961] bg-[#0a0a0a]" />
                  {i < order.timeline.length - 1 && <div className="mt-1 h-full w-px bg-white/10" />}
                </div>
                <div className="flex-1 pb-2">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                    {ev.time}
                  </p>
                  <p className="mt-1 text-sm text-[#f5efe6]">{ev.message}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-6">
          {order.type === "delivery" && (
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0a0a]">
              <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#0a0a0a] via-[#101010] to-[#0a0a0a]">
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                  <defs>
                    <pattern id="track" width="4" height="4" patternUnits="userSpaceOnUse">
                      <path d="M 4 0 L 0 0 0 4" fill="none" stroke="rgba(201,169,97,0.06)" strokeWidth="0.1" />
                    </pattern>
                    <radialGradient id="glow">
                      <stop offset="0%" stopColor="#c9a961" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#c9a961" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="100" height="100" fill="url(#track)" />
                  {/* Road network */}
                  <path d="M 10 90 L 30 70 L 50 50 L 70 30 L 90 10" fill="none" stroke="rgba(201,169,97,0.3)" strokeWidth="1" strokeDasharray="2 1" />
                  <path d="M 10 70 L 30 50 L 50 30 L 70 10" fill="none" stroke="rgba(201,169,97,0.15)" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
                  {/* Destination (restaurant) */}
                  <circle cx="15" cy="85" r="3" fill="#c9a961" />
                  <circle cx="15" cy="85" r="5" fill="none" stroke="rgba(201,169,97,0.3)" strokeWidth="0.4">
                    <animate attributeName="r" from="3" to="7" dur="2.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.5" to="0" dur="2.5s" repeatCount="indefinite" />
                  </circle>
                  <text x="15" y="92" textAnchor="middle" className="fill-white/50" fontSize="2.2" fontFamily="ui-sans-serif" style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
                    Downtown
                  </text>
                  {/* Driver icon */}
                  {order.status !== "delivered" && order.status !== "cancelled" && (
                    <g>
                      <motion.circle
                        cx={driverX}
                        cy={driverY}
                        r="2.8"
                        fill="#e8c87a"
                        initial={false}
                        animate={{ cx: driverX, cy: driverY }}
                        transition={{ duration: 0.3, ease: "linear" }}
                      />
                      <circle cx={driverX} cy={driverY} r="6" fill="url(#glow)">
                        <animate attributeName="r" from="4" to="8" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                      {/* Delivery vehicle */}
                      <text x={driverX} y={driverY + 0.5} textAnchor="middle" fontSize="2.4" fill="#0a0a0a" fontWeight="bold">🛵</text>
                    </g>
                  )}
                  {/* Home / destination */}
                  <circle cx="88" cy="12" r="2.5" fill="#f5efe6" />
                  <circle cx="88" cy="12" r="4" fill="none" stroke="rgba(245,239,230,0.3)" strokeWidth="0.4">
                    <animate attributeName="r" from="3" to="6" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.4" to="0" dur="3s" repeatCount="indefinite" />
                  </circle>
                  <text x="88" y="9" textAnchor="middle" className="fill-white/55" fontSize="2.2" fontFamily="ui-sans-serif" style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
                    Your Door
                  </text>
                  {/* Distance progress line */}
                  {currentIdx >= 4 && (
                    <path
                      d={`M 15 85 L ${driverX} ${driverY}`}
                      fill="none"
                      stroke="rgba(201,169,97,0.5)"
                      strokeWidth="0.8"
                      strokeDasharray="1.5 1"
                    />
                  )}
                </svg>

                <div className="absolute bottom-3 left-3 right-3 rounded-md border border-white/10 bg-black/60 p-2.5 backdrop-blur">
                  {order.status === "delivered" ? (
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 text-xs">✓ Delivered</span>
                    </div>
                  ) : order.status === "on-the-way" ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/85">
                          {order.driverName ?? "Driver"} · {Math.max(1, Math.round(etaMinutes))} min away
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <a href={`tel:${order.customerPhone}`} className="text-[9px] uppercase tracking-[0.18em] text-[#c9a961] hover:underline">
                          Call
                        </a>
                        <button
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({ title: "Order Tracking", url: window.location.href });
                            }
                          }}
                          className="text-[9px] uppercase tracking-[0.18em] text-white/50 hover:text-[#c9a961]"
                        >
                          Share
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/55">Awaiting dispatch...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
              Your order
            </p>
            <ul className="mt-4 space-y-2.5">
              {order.items.map((it) => (
                <li key={it.dishId} className="flex items-center justify-between text-xs">
                  <span className="text-white/75">
                    {it.quantity}× {it.name}
                  </span>
                  <span className="font-display text-[#c9a961]">₹{it.price * it.quantity}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-1.5 border-t border-white/8 pt-4 text-xs">
              <Row label="Subtotal" value={`₹${order.subtotal}`} />
              {order.discount > 0 && <Row label="Discount" value={`−₹${order.discount}`} highlight />}
              {order.deliveryFee > 0 && <Row label="Delivery" value={`₹${order.deliveryFee}`} />}
              {order.tip > 0 && <Row label="Tip" value={`₹${order.tip}`} />}
              <div className="my-1 h-px bg-white/8" />
              <Row label="Total" value={`₹${order.total}`} large />
              {order.paymentStatus && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[9px] uppercase tracking-wider text-white/40">Payment</span>
                  <span className={`text-[10px] font-medium ${order.paymentStatus === "paid" ? "text-emerald-400" : "text-amber-400"}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, highlight, large }: { label: string; value: string; highlight?: boolean; large?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${large ? "text-[#f5efe6] text-sm" : "text-white/55"}`}>{label}</span>
      <span
        className={`font-display ${
          large ? "text-2xl text-[#c9a961]" : highlight ? "text-emerald-300" : "text-[#f5efe6]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
