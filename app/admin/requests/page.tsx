"use client";

import { useCallback, useEffect, useRef } from "react";
import { useApp } from "@/app/providers/AppProvider";

// Play ringtone by ID from the ringtone library
function playRingtoneById(ringtoneId: string, volume: string = "medium") {
  try {
    const library = JSON.parse(localStorage.getItem("ringtone-library") || "[]");
    const ringtone = library.find((r: any) => r.id === ringtoneId);
    if (!ringtone) return;
    const vol = volume === "high" ? 1 : volume === "low" ? 0.3 : 0.6;
    if (ringtone.data && ringtone.data.startsWith("data:")) {
      const audio = new Audio(ringtone.data);
      audio.volume = vol;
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

const serviceIcons: Record<string, string> = {
  waiter: "🙋‍♂️",
  bill: "💵",
  refill: "💧",
  recommendation: "🍷",
  issue: "⚠️",
};

const serviceLabels: Record<string, string> = {
  waiter: "Call Waiter",
  bill: "Request Bill",
  refill: "Refill Water",
  recommendation: "Pairing Help",
  issue: "Report Issue",
};

export default function AdminRequestsPage() {
  const { state, resolveService } = useApp();
  const prevPendingCount = useRef(0);

  const pendingRequests = state.serviceRequests.filter((r) => r.status === "pending");

  // Play ringtone on new waiter call — reads from ringtone library in localStorage
  useEffect(() => {
    if (pendingRequests.length > prevPendingCount.current && prevPendingCount.current > 0) {
      try {
        const stored = localStorage.getItem("ringtone-settings");
        const settings = stored ? JSON.parse(stored) : null;
        if (settings?.selectedWaiter) playRingtoneById(settings.selectedWaiter, settings.volume);
      } catch { /* audio not supported */ }
    }
    prevPendingCount.current = pendingRequests.length;
  }, [pendingRequests.length]);
  const resolvedRequests = state.serviceRequests.filter((r) => r.status === "resolved");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Waitstaff</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Service Requests</h1>
          <p className="mt-1 text-xs text-white/45">{pendingRequests.length} active waiter call{pendingRequests.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Active Requests */}
        <div className="space-y-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Active Calls</p>
          {pendingRequests.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/10 p-8 text-center text-white/40">
              No active service requests. All tables are satisfied!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => {
                const table = state.tables.find((t) => t.id === req.tableId);
                return (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-lg border border-[#c9a961]/40 bg-[#c9a961]/5 p-4 shadow-[0_0_15px_-3px_rgba(201,169,97,0.1)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{serviceIcons[req.type] || "🛎"}</span>
                      <div>
                        <h4 className="font-display text-base text-[#f5efe6] font-bold">
                          Table {table?.number || "—"} · {serviceLabels[req.type]}
                        </h4>
                        <p className="text-[10px] uppercase tracking-wider text-white/45">
                          Received {new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        resolveService(req.id);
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
                      className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] transition"
                    >
                      Resolve Call
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Resolved Requests History */}
        <div className="space-y-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Resolved History</p>
          {resolvedRequests.length === 0 ? (
            <div className="rounded-lg border border-white/5 p-8 text-center text-white/20">
              No resolved calls in history yet.
            </div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-2">
              {resolvedRequests.slice(-20).map((req) => {
                const table = state.tables.find((t) => t.id === req.tableId);
                return (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-[#0a0a0a] px-4 py-3 text-xs opacity-60"
                  >
                    <div className="flex items-center gap-2">
                      <span>{serviceIcons[req.type] || "🛎"}</span>
                      <span className="text-white/70">
                        Table {table?.number || "—"} · {serviceLabels[req.type]}
                      </span>
                    </div>
                    <span className="text-[9px] uppercase tracking-wider text-emerald-400">Resolved ✓</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
