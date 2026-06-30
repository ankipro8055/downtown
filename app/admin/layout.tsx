"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApp } from "@/app/providers/AppProvider";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "◈" },
  { href: "/admin/menu", label: "Menu", icon: "☰" },
  { href: "/admin/orders", label: "Orders", icon: "⏣" },
  { href: "/admin/orders/analytics", label: "Analytics", icon: "📊" },
  { href: "/admin/offers", label: "Offers", icon: "🎁" },
  { href: "/admin/gallery", label: "Gallery", icon: "🖼" },
  { href: "/admin/tables", label: "Tables", icon: "⊞" },
  { href: "/admin/reservations", label: "Bookings", icon: "📅" },
  { href: "/admin/requests", label: "Waiter Calls", icon: "🛎" },
  { href: "/admin/users", label: "Users", icon: "👥" },
  { href: "/admin/settings", label: "Settings", icon: "⚙" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { state, markNotificationRead, unreadCount } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const prevUnread = useRef(unreadCount);
  const prevServiceRequests = useRef(0);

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

  // Play notification sound using configured ringtone — reads from ringtone library in localStorage
  const playNotificationSound = useCallback((type: "notification" | "waiter") => {
    try {
      const stored = localStorage.getItem("ringtone-settings");
      const settings = stored ? JSON.parse(stored) : null;
      if (!settings) return;
      const ringtoneId = type === "notification" ? settings.selectedNotif : settings.selectedWaiter;
      if (ringtoneId) playRingtoneById(ringtoneId, settings.volume);
    } catch { /* audio not supported */ }
  }, []);

  // Synchronize ringtone settings and library from server database on mount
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

  // Notification sound on new notification
  useEffect(() => {
    if (unreadCount > prevUnread.current) {
      playNotificationSound("notification");
    } else if (unreadCount < prevUnread.current) {
      stopActiveRingtone();
    }
    prevUnread.current = unreadCount;
  }, [unreadCount, playNotificationSound]);

  // Service request (waiter call) sound — plays immediately when polling detects new requests
  useEffect(() => {
    const current = state.serviceRequests.filter((r) => r.status === "pending").length;
    if (current > prevServiceRequests.current && prevServiceRequests.current > 0) {
      // Play waiter call sound
      try {
        const stored = localStorage.getItem("ringtone-settings");
        const settings = stored ? JSON.parse(stored) : null;
        if (settings?.selectedWaiter) playRingtoneById(settings.selectedWaiter, settings.volume);
      } catch {}
    } else if (current < prevServiceRequests.current) {
      stopActiveRingtone();
    }
    prevServiceRequests.current = current;
  }, [state.serviceRequests]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Count active orders for notification badge
  const activeOrderCount = state.orders.filter(
    (o) => !["delivered", "cancelled", "served"].includes(o.status)
  ).length;

  // Pending service requests
  const pendingRequests = state.serviceRequests.filter((r) => r.status === "pending").length;

  // Auth guard
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin");
    }
    if (status === "authenticated" && session?.user?.role !== "admin") {
      router.push("/");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505]">
        <div className="text-center">
          <div className="relative mx-auto h-12 w-12">
            <div className="absolute inset-0 rounded-full border-2 border-white/10" />
            <div className="absolute inset-0 rounded-full border-2 border-t-[#c9a961] animate-spin" />
          </div>
          <p className="mt-4 text-sm text-white/55">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  if (status === "authenticated" && session?.user?.role !== "admin") {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#050505]">
      {/* Sidebar */}
      <aside className={`flex flex-col border-r border-white/8 bg-[#0a0a0a] transition-all duration-300 ${collapsed ? "w-16" : "w-56"}`}>
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-5">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div>
                <Link href="/admin" className="font-display text-sm text-[#c9a961] tracking-wider uppercase">
                  Admin
                </Link>
                {session?.user?.name && (
                  <p className="mt-0.5 text-[9px] text-white/40 truncate">{session.user.name}</p>
                )}
              </div>
              {/* Notification bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative flex h-7 w-7 items-center justify-center rounded border border-white/10 text-xs text-white/50 hover:text-[#c9a961] hover:border-[#c9a961]/40"
                >
                  🔔
                  {unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[7px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-full z-50 mt-2 w-72 rounded-lg border border-white/10 bg-[#0a0a0a] shadow-2xl"
                    >
                      <p className="border-b border-white/8 px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961]">
                        Notifications
                      </p>
                      <div className="max-h-64 overflow-y-auto">
                        {state.notifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-[10px] text-white/40">No new notifications</p>
                        ) : state.notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => { markNotificationRead(n.id); setNotifOpen(false); if (n.orderId) router.push(`/admin/orders`); }}
                            className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/[0.03]"
                          >
                            <span className="mt-0.5 shrink-0 text-xs">
                              {n.type === "new-order" ? "🆕" : n.type === "order-status" ? "📦" : n.type === "service-request" ? "🛎" : "📋"}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-[#f5efe6] leading-snug">{n.message}</p>
                              <p className="mt-0.5 text-[9px] text-white/40">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded border border-white/10 text-[10px] text-white/50 hover:text-[#c9a961] shrink-0"
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            const hasNotification =
              (item.href === "/admin/orders" && activeOrderCount > 0) ||
              (item.href === "/admin/requests" && pendingRequests > 0);
            const notifCount = item.href === "/admin/orders" ? activeOrderCount : pendingRequests;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded px-3 py-2.5 text-xs transition ${
                  active
                    ? "bg-[#c9a961]/10 text-[#c9a961]"
                    : "text-white/55 hover:bg-white/5 hover:text-[#f5efe6]"
                }`}
                title={collapsed ? item.label : undefined}
              >
                <span className="text-sm relative">
                  {item.icon}
                  {hasNotification && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#c9a961] text-[7px] font-bold text-[#0a0a0a]">
                      {notifCount}
                    </span>
                  )}
                </span>
                {!collapsed && <span className="tracking-wide">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/8 p-3">
          <Link href="/" className="flex items-center gap-2 rounded px-3 py-2 text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c9a961]">
            {!collapsed && <span>← Back to site</span>}
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-[1400px] px-6 py-8 lg:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}
