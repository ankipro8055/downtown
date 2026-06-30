"use client";

import { useState } from "react";
import { useApp } from "@/app/providers/AppProvider";

type Tab = "upcoming" | "all";

const statusColors: Record<string, string> = {
  confirmed: "text-emerald-300",
  seated: "text-blue-300",
  completed: "text-white/40",
  cancelled: "text-rose-400",
};

export default function AdminReservationsPage() {
  const { state, cancelReservation } = useApp();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [expanded, setExpanded] = useState<string | null>(null);

  const reservations = tab === "upcoming"
    ? state.reservations.filter((r) => !["cancelled", "completed"].includes(r.status))
    : state.reservations;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Bookings</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Table Reservations</h1>
          <p className="mt-1 text-xs text-white/45">{reservations.length} reservation{reservations.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-1 rounded-lg border border-white/8 bg-[#0a0a0a] p-1 w-fit">
        {(["upcoming", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
              tab === t ? "bg-[#c9a961] text-[#0a0a0a]" : "text-white/55 hover:text-[#f5efe6]"
            }`}
          >
            {t === "upcoming" ? "Active" : "All Bookings"}
          </button>
        ))}
      </div>

      {reservations.length === 0 ? (
        <p className="mt-10 text-sm text-white/45">No reservations to display.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {reservations.map((res) => {
            const isExpanded = expanded === res.id;
            return (
              <div key={res.id} className="rounded-lg border border-white/8 bg-[#0a0a0a] overflow-hidden">
                <button
                  onClick={() => setExpanded(isExpanded ? null : res.id)}
                  className="flex w-full items-center justify-between p-5 text-left transition hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-sm">
                      📅
                    </div>
                    <div>
                      <p className="font-display text-base text-[#f5efe6]">{res.customerName}</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                        {res.date} at {res.time} · {res.party} Guest{res.party !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-medium uppercase tracking-[0.18em] ${statusColors[res.status] ?? "text-white/40"}`}>
                      {res.status}
                    </span>
                    <span className="text-xs text-white/40">Table {res.tableNumber}</span>
                    <svg className={`h-4 w-4 text-white/40 transition ${isExpanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-white/8 p-5 bg-black/20">
                    <div className="grid max-w-full grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="space-y-3">
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Contact Details</p>
                        <dl className="space-y-1.5 text-xs">
                          <div className="flex justify-between"><dt className="text-white/45">Email</dt><dd className="text-[#f5efe6]">{res.customerEmail || "—"}</dd></div>
                          <div className="flex justify-between"><dt className="text-white/45">Phone</dt><dd className="text-[#f5efe6]">{res.customerPhone}</dd></div>
                        </dl>
                      </div>
                      <div className="space-y-3">
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Event Details</p>
                        <dl className="space-y-1.5 text-xs">
                          <div className="flex justify-between"><dt className="text-white/45">Zone</dt><dd className="text-[#f5efe6] capitalize">{res.zone}</dd></div>
                          <div className="flex justify-between"><dt className="text-white/45">Occasion</dt><dd className="text-[#f5efe6]">{res.occasion || "Standard Dining"}</dd></div>
                          {res.specialRequests && (
                            <div className="mt-2 text-white/55 italic">
                              Note: "{res.specialRequests}"
                            </div>
                          )}
                        </dl>
                      </div>
                    </div>

                    {res.status === "confirmed" && (
                      <div className="mt-5 flex gap-3 border-t border-white/8 pt-5">
                        <button
                          onClick={() => cancelReservation(res.id)}
                          className="rounded border border-rose-500/30 bg-rose-500/10 px-5 py-2.5 text-[10px] font-medium uppercase tracking-wider text-rose-300 hover:bg-rose-500/20"
                        >
                          Cancel Reservation
                        </button>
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
