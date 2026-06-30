"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/app/providers/AppProvider";
import type { Order } from "@/app/types";

type Tab = "active" | "all";

const statusColors: Record<string, string> = {
  placed: "text-amber-300",
  confirmed: "text-blue-300",
  preparing: "text-orange-300",
  ready: "text-emerald-300",
  "on-the-way": "text-cyan-300",
  delivered: "text-emerald-400",
  served: "text-emerald-400",
  cancelled: "text-rose-400",
};

export default function AdminOrdersPage() {
  const { state, advanceOrder } = useApp();
  const [tab, setTab] = useState<Tab>("active");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterPayment, setFilterPayment] = useState<string>("all");
  const [adminNote, setAdminNote] = useState("");

  const orders = useMemo(() => {
    let filtered = tab === "active"
      ? state.orders.filter((o) => !["delivered", "cancelled", "served"].includes(o.status))
      : state.orders;

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((o) =>
        o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== "all") {
      filtered = filtered.filter((o) => o.status === filterStatus);
    }
    if (filterType !== "all") {
      filtered = filtered.filter((o) => o.type === filterType);
    }
    if (filterPayment !== "all") {
      filtered = filtered.filter((o) => o.paymentMethod === filterPayment);
    }
    return filtered;
  }, [state.orders, tab, search, filterStatus, filterType, filterPayment]);

  // Status counts for summary bar
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of state.orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return counts;
  }, [state.orders]);

  // Export CSV
  const exportCSV = () => {
    const headers = ["Order ID", "Customer", "Type", "Status", "Items", "Total", "Payment", "Payment Status", "Date"];
    const rows = orders.map((o) => [
      o.id, o.customerName, o.type, o.status,
      o.items.reduce((s, i) => s + i.quantity, 0).toString(),
      o.total.toString(), o.paymentMethod, o.paymentStatus || "pending",
      new Date(o.placedAt).toLocaleString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-export-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Orders</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Order Management</h1>
          <p className="mt-1 text-xs text-white/45">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/orders/analytics"           className="rounded border border-white/10 px-4 py-3 text-[10px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961] sm:py-2.5 min-h-[44px]">
            📊 Analytics
          </Link>
          <button onClick={exportCSV} className="rounded bg-[#c9a961] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] sm:py-2.5 min-h-[44px]">
            Export CSV
          </button>
        </div>
      </div>

      {/* Status summary bar */}
      <div className="mt-5 flex max-w-full flex-wrap gap-2 overflow-x-auto">
        {Object.entries(statusCounts).map(([status, count]) => (
          <button
            key={status}
            onClick={() => { setFilterStatus(filterStatus === status ? "all" : status); setTab("all"); }}
            className={`rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-wider transition ${
              filterStatus === status
                ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                : "border-white/10 text-white/50 hover:border-white/30"
            }`}
          >
            {status.replace("-", " ")} <span className="font-bold ml-1">{count}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-5 flex w-full flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search by order ID or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-w-0 flex-1 rounded border border-white/8 bg-black/40 px-3.5 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] sm:min-w-[220px] sm:py-2"
        />
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded border border-white/8 bg-black/40 px-3 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] [color-scheme:dark] sm:py-2">
          <option value="all">All Status</option>
          {["placed", "confirmed", "preparing", "ready", "on-the-way", "delivered", "cancelled"].map((s) => (
            <option key={s} value={s}>{s.replace("-", " ")}</option>
          ))}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
          className="rounded border border-white/8 bg-black/40 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] [color-scheme:dark]">
          <option value="all">All Types</option>
          <option value="delivery">Delivery</option>
          <option value="dine-in">Dine-in</option>
          <option value="pickup">Pickup</option>
        </select>
        <select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}
          className="rounded border border-white/8 bg-black/40 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] [color-scheme:dark]">
          <option value="all">All Payment</option>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="razorpay">Razorpay</option>
          <option value="apple-pay">Apple Pay</option>
        </select>
      </div>

      <div className="mt-6 flex gap-1 rounded-lg border border-white/8 bg-[#0a0a0a] p-1 w-fit">
        {(["active", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
              tab === t ? "bg-[#c9a961] text-[#0a0a0a]" : "text-white/55 hover:text-[#f5efe6]"
            }`}
          >
            {t === "active" ? "Active" : "All Orders"}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="mt-10 text-sm text-white/45">No orders to display.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const isExpanded = expanded === order.id;
            return (
              <div key={order.id} className={`rounded-lg border overflow-hidden transition ${
                order.priority ? "border-amber-400/30 bg-amber-400/[0.02]" : "border-white/8 bg-[#0a0a0a]"
              }`}>
                <button
                  onClick={() => setExpanded(isExpanded ? null : order.id)}
                  className="flex w-full items-center justify-between p-5 text-left transition hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-sm">
                      {order.type === "dine-in" ? "🍽" : "🛵"}
                    </div>
                    <div>
                      <p className="font-display text-base text-[#f5efe6]">{order.id}</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                        {order.customerName} · {order.type} · {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    {order.priority && (
                      <span className="rounded bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 text-[8px] uppercase tracking-wider text-amber-300">Priority</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-medium uppercase tracking-[0.18em] ${statusColors[order.status] ?? "text-white/40"}`}>
                      {order.status}
                    </span>
                    <span className="font-display text-sm text-[#c9a961]">₹{order.total}</span>
                    <svg className={`h-4 w-4 text-white/40 transition ${isExpanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-white/8 p-5">
                    <div className="grid gap-6 lg:grid-cols-3">
                      {/* Items */}
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Items</p>
                        <ul className="mt-3 space-y-3">
                          {order.items.map((item) => (
                            <li key={item.dishId} className="flex items-center gap-3">
                              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded">
                                <Image src={item.image} alt={item.name} fill sizes="40px" className="object-cover" />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-[#f5efe6]">{item.name}</p>
                                <p className="text-[10px] text-white/45">₹{item.price} × {item.quantity}</p>
                                {item.notes && <p className="text-[10px] italic text-white/35">Note: {item.notes}</p>}
                              </div>
                              <span className="font-display text-sm text-[#c9a961]">₹{item.price * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Customer Info & Payment */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Customer</p>
                          <p className="mt-2 text-sm text-[#f5efe6]">{order.customerName}</p>
                          {order.customerPhone && <p className="text-xs text-white/45">{order.customerPhone}</p>}
                          {order.customerEmail && <p className="text-xs text-white/45">{order.customerEmail}</p>}
                          {order.address && (
                            <p className="mt-1 text-[10px] text-white/40">
                              {order.address.line1}, {order.address.city}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Payment</p>
                          <p className="mt-2 text-sm text-[#f5efe6] capitalize">{order.paymentMethod}</p>
                          <p className={`text-[10px] uppercase tracking-wider ${order.paymentStatus === "paid" ? "text-emerald-400" : "text-amber-400"}`}>
                            {order.paymentStatus || "pending"}
                          </p>
                          {order.razorpayPaymentId && (
                            <p className="text-[9px] text-white/35 font-mono">Razorpay: {order.razorpayPaymentId}</p>
                          )}
                        </div>
                      </div>

                      {/* Timeline & Actions */}
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Timeline</p>
                        <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                          {order.timeline.map((event, i) => (
                            <div key={i} className="flex items-start gap-3">
                              <div className="flex flex-col items-center">
                                <div className={`h-2.5 w-2.5 rounded-full ${statusColors[event.status] ?? "bg-white/20"}`} />
                                {i < order.timeline.length - 1 && <div className="w-px flex-1 bg-white/8" />}
                              </div>
                              <div className="pb-3">
                                <p className="text-xs text-[#f5efe6] capitalize">{event.status.replace("-", " ")}</p>
                                <p className="text-[10px] text-white/45">{event.time} · {event.message}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Admin Notes */}
                        <div className="mt-4 border-t border-white/8 pt-4">
                          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Admin Note</p>
                          <div className="mt-2 flex gap-2">
                            <input
                              value={adminNote}
                              onChange={e => setAdminNote(e.target.value)}
                              placeholder="Add internal note..."
                              className="flex-1 rounded border border-white/8 bg-black/30 px-3 py-2 text-xs text-[#f5efe6] outline-none focus:border-[#c9a961]"
                            />
                            <button
                              onClick={async () => {
                                if (!adminNote.trim()) return;
                                await fetch(`/api/orders/${order.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ adminNotes: adminNote }),
                                });
                                setAdminNote("");
                              }}
                              className="rounded bg-[#c9a961] px-3 py-2 text-[9px] uppercase tracking-wider text-[#0a0a0a]"
                            >
                              Save
                            </button>
                          </div>
                          {order.adminNotes && (
                            <p className="mt-2 text-[10px] italic text-white/40">{order.adminNotes}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    {!["delivered", "cancelled", "served"].includes(order.status) && (
                      <div className="mt-5 flex flex-wrap gap-3 border-t border-white/8 pt-5">
                        <button
                          onClick={() => {
                            advanceOrder(order.id);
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
                          }}
                          className="rounded bg-[#c9a961] px-5 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]"
                        >
                          Advance Status →
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/orders/${order.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ priority: !order.priority }),
                            });
                          }}
                          className={`rounded border px-5 py-2.5 text-[10px] uppercase tracking-wider transition ${
                            order.priority ? "border-amber-400/40 text-amber-300" : "border-white/10 text-white/55 hover:border-amber-400"
                          }`}
                        >
                          {order.priority ? "★ Priority" : "Mark Priority"}
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm(`Cancel order ${order.id}?`)) {
                              await fetch(`/api/orders/${order.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: "cancelled" }),
                              });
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
                          }}
                          className="rounded border border-white/10 px-5 py-2.5 text-[10px] uppercase tracking-wider text-rose-400 hover:border-rose-400"
                        >
                          Cancel Order
                        </button>
                        <div className="text-xs text-white/45 self-center ml-auto">
                          Current: <span className="text-[#c9a961] uppercase">{order.status}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
