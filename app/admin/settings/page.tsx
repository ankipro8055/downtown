"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { getRestaurantInfo, updateRestaurantInfo, getPromoCodes, createPromoCode, deletePromoCode } from "@/app/lib/api";
import type { PromoCode, SiteSettings } from "@/app/types";

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const [info, setInfo] = useState<SiteSettings | null>(null);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [saved, setSaved] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Ringtone library state
  const [ringtoneLibrary, setRingtoneLibrary] = useState<Array<{ id: string; name: string; data: string; builtin: boolean }>>([]);
  const [selectedNotifRingtone, setSelectedNotifRingtone] = useState("");
  const [selectedWaiterRingtone, setSelectedWaiterRingtone] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Load ringtone library from localStorage and sync server custom list
  useEffect(() => {
    if (!info) return;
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
    const serverCustoms = info.ringtone?.customRingtones || [];
    
    // Support migrating any legacy custom ringtones from local storage
    const localLib = JSON.parse(localStorage.getItem("ringtone-library") || "[]");
    const localCustoms = Array.isArray(localLib) ? localLib.filter((x: any) => !x.builtin) : [];
    
    const mergedCustoms = [...serverCustoms];
    for (const lc of localCustoms) {
      if (lc.id && !mergedCustoms.find(x => x.id === lc.id)) {
        mergedCustoms.push(lc);
      }
    }

    const fullLibrary = [...builtins, ...mergedCustoms];
    setRingtoneLibrary(fullLibrary);
    localStorage.setItem("ringtone-library", JSON.stringify(fullLibrary));

    const savedPrefs = JSON.parse(localStorage.getItem("ringtone-settings") || "{}");
    if (savedPrefs.selectedNotif) setSelectedNotifRingtone(savedPrefs.selectedNotif);
    else if (info.ringtone?.notification) setSelectedNotifRingtone(info.ringtone.notification);

    if (savedPrefs.selectedWaiter) setSelectedWaiterRingtone(savedPrefs.selectedWaiter);
    else if (info.ringtone?.waiterCall) setSelectedWaiterRingtone(info.ringtone.waiterCall);
  }, [info]);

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

  // Play any ringtone by ID from the library (data URL or built-in synthesis)
  function playRingtoneById(ringtoneId: string, volume?: string) {
    try {
      const library = JSON.parse(localStorage.getItem("ringtone-library") || "[]");
      const ringtone = library.find((r: any) => r.id === ringtoneId);
      if (!ringtone) return;
      const vol = volume === "high" ? 1 : volume === "low" ? 0.3 : 0.6;

      if (playingId === ringtoneId) {
        stopActiveRingtone();
        setPlayingId(null);
        return;
      }

      if (ringtone.data && (String(ringtone.data).startsWith("data:") || String(ringtone.data).startsWith("/"))) {
        stopActiveRingtone();
        const audio = new Audio(ringtone.data);
        audio.volume = vol;
        if (typeof window !== "undefined") {
          (window as any).activeRingtoneAudio = audio;
        }
        audio.onended = () => {
          setPlayingId(null);
        };
        setPlayingId(ringtoneId);
        audio.play().catch((err) => {
          console.warn("Ringtone playback failed:", err);
          setPlayingId(null);
        });
        return;
      }
      
      setPlayingId(ringtoneId);
      setTimeout(() => setPlayingId(null), 800);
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
        default: osc.frequency.value = 660; osc.type = "sine"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5); osc.start(t); osc.stop(t + 0.5);
      }
    } catch (e) { console.warn("Ringtone synthesis failed:", e); }
  }

  // New Promo Code Form State
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "fixed">("percent");
  const [newValue, setNewValue] = useState("");
  const [newMinSpend, setNewMinSpend] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [promoError, setPromoError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [sett, pr] = await Promise.all([getRestaurantInfo(), getPromoCodes()]);
        setInfo(sett as unknown as SiteSettings);
        setPromos(pr);
      } catch (e) {
        console.error("Failed to load settings from API", e);
      }
    }
    loadData();
  }, []);

  // Write ringtone selections to localStorage directly (avoids stale closure)
  function saveSelections(notifId: string, waiterId: string, vol: string) {
    const ringtoneData = { volume: vol, selectedNotif: notifId, selectedWaiter: waiterId };
    localStorage.setItem("ringtone-settings", JSON.stringify(ringtoneData));
  }

  // Sync ringtone preferences to localStorage
  const syncRingtoneToLocal = useCallback(() => {
    saveSelections(selectedNotifRingtone, selectedWaiterRingtone, info?.ringtone?.volume || "medium");
  }, [info, selectedNotifRingtone, selectedWaiterRingtone]);

  const handleSave = async (section: string) => {
    if (!info) return;
    try {
      syncRingtoneToLocal();
      await updateRestaurantInfo(info);
      setSaved(section);
      setTimeout(() => setSaved(null), 1500);
    } catch (e) {
      console.error("Failed to save settings", e);
    }
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newValue) {
      setPromoError("Code and Value are required");
      return;
    }
    setPromoError("");
    try {
      const created = await createPromoCode({
        code: newCode.toUpperCase(),
        type: newType,
        value: Number(newValue),
        minSpend: newMinSpend ? Number(newMinSpend) : undefined,
        description: newDesc,
      });
      setPromos([...promos, created]);
      // Reset form
      setNewCode("");
      setNewValue("");
      setNewMinSpend("");
      setNewDesc("");
    } catch (err: any) {
      setPromoError(err.message || "Failed to create promo code. Code may already exist.");
    }
  };

  const handleDeletePromo = async (code: string) => {
    try {
      await deletePromoCode(code);
      setPromos(promos.filter((p) => p.code !== code));
    } catch (e) {
      console.error("Failed to delete promo code", e);
    }
  };

  if (!info) {
    return (
      <div className="flex h-[50vh] items-center justify-center text-sm text-white/55">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Settings</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Restaurant Settings</h1>
        </div>
      </div>

      {/* Restaurant Info */}
      <section className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Restaurant Info</p>
          <button
            onClick={() => handleSave("info")}
            className="rounded bg-[#c9a961] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] sm:py-2 min-h-[44px]"
          >
            {saved === "info" ? "Saved ✓" : "Save Settings"}
          </button>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Restaurant Name">
            <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Tagline">
            <input value={info.tagline} onChange={(e) => setInfo({ ...info, tagline: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Address">
            <input value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Phone">
            <input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Email">
            <input value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Hours">
            <input value={info.hours.dinner} onChange={(e) => setInfo({ ...info, hours: { ...info.hours, dinner: e.target.value, lounge: e.target.value } })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Instagram">
            <input value={info.social.instagram} onChange={(e) => setInfo({ ...info, social: { ...info.social, instagram: e.target.value } })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Zomato">
            <input value={info.social.zomato} onChange={(e) => setInfo({ ...info, social: { ...info.social, zomato: e.target.value } })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
        </div>

        {/* Offers */}
        <div className="mt-6 border-t border-white/8 pt-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Current Offers</p>
          <div className="mt-3 space-y-2">
            {info.offers.map((offer, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={offer}
                  onChange={(e) => {
                    const offers = [...info.offers];
                    offers[i] = e.target.value;
                    setInfo({ ...info, offers });
                  }}
                  className="flex-1 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]/40"
                />
                <button
                  type="button"
                  onClick={() => {
                    const offers = info.offers.filter((_, idx) => idx !== i);
                    setInfo({ ...info, offers });
                  }}
                  className="text-[10px] text-rose-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setInfo({ ...info, offers: [...info.offers, ""] })}
              className="text-[10px] uppercase tracking-wider text-[#c9a961] hover:underline"
            >
              + Add offer
            </button>
          </div>
        </div>
      </section>

      {/* Promo Codes CRUD */}
      <section className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Promo Codes Manager</p>
        
        {/* New Promo Form */}
        <form onSubmit={handleAddPromo} className="mt-4 border-b border-white/8 pb-6 space-y-4">
          <p className="text-[10px] uppercase tracking-wider text-white/45">Create Promo Code</p>
          <div className="grid max-w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            <input
              type="text"
              required
              placeholder="CODE (e.g. SAVE20)"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="rounded border border-white/8 bg-black/40 px-3.5 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              className="rounded border border-white/8 bg-black/40 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] [color-scheme:dark]"
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="rounded border border-white/8 bg-black/40 px-3.5 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
            />
            <input
              type="number"
              placeholder="Min Spend (Optional)"
              value={newMinSpend}
              onChange={(e) => setNewMinSpend(e.target.value)}
              className="rounded border border-white/8 bg-black/40 px-3.5 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
            />
          </div>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Description (e.g. 20% off your next order)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="flex-1 rounded border border-white/8 bg-black/40 px-3.5 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
            />
            <button
              type="submit"
              className="rounded bg-[#c9a961] px-5 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] transition"
            >
              Create Code
            </button>
          </div>
          {promoError && <p className="text-xs text-rose-400 font-medium">{promoError}</p>}
        </form>

        {/* Promos List */}
        <div className="mt-6 space-y-3">
          <p className="text-[10px] uppercase tracking-wider text-white/45">Active Coupons</p>
          {promos.length === 0 ? (
            <p className="text-xs text-white/40">No promo codes configured.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {promos.map((p) => (
                <div key={p.code} className="flex items-center justify-between rounded-lg border border-white/8 bg-black/30 px-4 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[#c9a961] font-mono font-bold">{p.code}</span>
                      <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[8px] uppercase text-white/60">
                        {p.type}
                      </span>
                    </div>
                    <p className="text-[10px] text-white/45 mt-1">{p.description || "No description"}</p>
                    {p.minSpend && <p className="text-[9px] text-white/35 font-mono">Min spend: ₹{p.minSpend}</p>}
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <p className="text-sm text-[#f5efe6] font-bold font-display">{p.type === "percent" ? `${p.value}%` : `₹${p.value}`}</p>
                    <button
                      onClick={() => handleDeletePromo(p.code)}
                      className="text-[10px] text-rose-400 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Website Content */}
      <section className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Website Content</p>
          <button
            onClick={() => handleSave("content")}
            className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]"
          >
            {saved === "content" ? "Saved ✓" : "Save Content"}
          </button>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Hero Title">
            <input value={info.heroTitle || ""} onChange={(e) => setInfo({ ...info, heroTitle: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="Welcome to Downtown Pizza" />
          </Field>
          <Field label="Hero Subtitle">
            <input value={info.heroSubtitle || ""} onChange={(e) => setInfo({ ...info, heroSubtitle: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="The boldest slice in town" />
          </Field>
          <Field label="Hero CTA Text">
            <input value={info.heroCta || ""} onChange={(e) => setInfo({ ...info, heroCta: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="Order Now" />
          </Field>
          <Field label="Delivery Fee (₹)">
            <input type="number" value={info.deliveryFee} onChange={(e) => setInfo({ ...info, deliveryFee: Number(e.target.value) })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Free Delivery Threshold (₹)">
            <input type="number" value={info.freeDeliveryThreshold} onChange={(e) => setInfo({ ...info, freeDeliveryThreshold: Number(e.target.value) })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
          <Field label="Min Order Amount (₹)">
            <input type="number" value={info.minOrderAmount || 0} onChange={(e) => setInfo({ ...info, minOrderAmount: Number(e.target.value) })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
          </Field>
        </div>

        {/* Opening Hours */}
        <div className="mt-6 border-t border-white/8 pt-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Opening Hours</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
              <Field key={day} label={day}>
                <input
                  value={(info.hours as any)[day.toLowerCase()] || `${day === "Sunday" ? "12:00" : "11:00"} - ${day === "Sunday" ? "22:00" : "23:00"}`}
                  onChange={(e) => setInfo({ ...info, hours: { ...info.hours, [day.toLowerCase()]: e.target.value } })}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono"
                />
              </Field>
            ))}
          </div>
        </div>
      </section>

      {/* Ringtone Library */}
      <section className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Ringtone Library</p>
          <button onClick={() => handleSave("ringtone")} className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]">
            {saved === "ringtone" ? "Saved ✓" : "Save"}
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Volume */}
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45 shrink-0">Volume</span>
            <div className="flex gap-1.5">
              {(["low", "medium", "high"] as const).map((vol) => (
                <button key={vol} onClick={() => {
                  setInfo({ ...info, ringtone: { ...(info?.ringtone || {}), volume: vol } as any });
                  saveSelections(selectedNotifRingtone, selectedWaiterRingtone, vol);
                  try {
                    const active = (window as any).activeRingtoneAudio;
                    if (active) {
                      active.volume = vol === "high" ? 1 : vol === "low" ? 0.3 : 0.6;
                    }
                  } catch {}
                }}
                  className={`rounded-lg border px-3 py-1.5 text-[10px] transition ${(info?.ringtone?.volume || "medium") === vol ? "border-[#c9a961] bg-[#c9a961]/15 text-[#c9a961]" : "border-white/8 text-white/55 hover:border-white/25"}`}
                >
                  {vol === "low" ? "🔈" : vol === "medium" ? "🔉" : "🔊"} {vol}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">Available Ringtones</p>
              <label className="cursor-pointer rounded border border-dashed border-[#c9a961]/40 px-3 py-1.5 text-[9px] uppercase tracking-wider text-[#c9a961] hover:bg-[#c9a961]/10">
                {uploading ? "⏳ Uploading..." : "+ Upload MP3"}
                <input type="file" accept="audio/*,.mp3,.wav,.ogg" multiple
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length === 0) return;
                    setUploading(true);
                    try {
                      const currentCustoms = info?.ringtone?.customRingtones || [];
                      const updatedCustoms = [...currentCustoms];
                      
                      for (const file of files) {
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/ringtone/upload", {
                          method: "POST",
                          body: fd,
                        });
                        const data = await res.json();
                        if (data.path) {
                          updatedCustoms.push({
                            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            name: file.name.replace(/\.[^/.]+$/, ""),
                            data: data.path,
                            builtin: false
                          });
                        }
                      }
                      
                      const updatedInfo = {
                        ...info,
                        ringtone: {
                          ...(info?.ringtone || {}),
                          customRingtones: updatedCustoms
                        }
                      } as any;
                      setInfo(updatedInfo);
                      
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
                      const newLibrary = [...builtins, ...updatedCustoms];
                      setRingtoneLibrary(newLibrary);
                      localStorage.setItem("ringtone-library", JSON.stringify(newLibrary));
                      
                      await updateRestaurantInfo(updatedInfo);
                    } catch (err) {
                      console.error("Upload failed:", err);
                    }
                    setUploading(false);
                    e.target.value = "";
                  }}
                  className="hidden" />
              </label>
            </div>

            {ringtoneLibrary.length === 0 ? (
              <p className="text-[10px] text-white/35 py-4 text-center border border-dashed border-white/5 rounded-lg">No ringtones in library. Upload MP3 files or use built-in ones.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {ringtoneLibrary.map((rt) => (
                  <div key={rt.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-white/8 p-3 sm:px-3 sm:py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button onClick={() => playRingtoneById(rt.id, info?.ringtone?.volume)}
                        className="text-[#c9a961] hover:text-white text-[10px] shrink-0 h-6 w-6 rounded-full border border-[#c9a961]/20 flex items-center justify-center bg-[#c9a961]/5 transition hover:bg-[#c9a961]/15" 
                        title={playingId === rt.id ? "Pause" : "Play"}>
                        {playingId === rt.id ? "⏸" : "▶"}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#f5efe6] truncate font-medium">{rt.name}</p>
                        <p className="text-[8px] text-white/35 uppercase tracking-wider">{rt.builtin ? "Built-in" : "Custom upload"}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 shrink-0 self-end sm:self-auto">
                      <button onClick={() => {
                        const newId = rt.id;
                        const vol = info?.ringtone?.volume || "medium";
                        setSelectedNotifRingtone(newId);
                        setInfo({ ...info, ringtone: { ...(info?.ringtone || { volume: "medium" }), notification: newId } as any });
                        saveSelections(newId, selectedWaiterRingtone, vol);
                      }} className={`text-[8px] px-2.5 py-1 rounded-full border transition font-medium ${selectedNotifRingtone === rt.id ? "bg-[#c9a961]/20 border-[#c9a961] text-[#c9a961]" : "border-white/10 text-white/40 hover:text-white/70"}`}>
                        Notif
                      </button>
                      <button onClick={() => {
                        const newId = rt.id;
                        const vol = info?.ringtone?.volume || "medium";
                        setSelectedWaiterRingtone(newId);
                        setInfo({ ...info, ringtone: { ...(info?.ringtone || { volume: "medium" }), waiterCall: newId } as any });
                        saveSelections(selectedNotifRingtone, newId, vol);
                      }} className={`text-[8px] px-2.5 py-1 rounded-full border transition font-medium ${selectedWaiterRingtone === rt.id ? "bg-[#c9a961]/20 border-[#c9a961] text-[#c9a961]" : "border-white/10 text-white/40 hover:text-white/70"}`}>
                        Waiter
                      </button>
                      {!rt.builtin && (
                        <button onClick={async () => {
                          const updatedCustoms = (info?.ringtone?.customRingtones || []).filter((x: any) => x.id !== rt.id);
                          const updatedInfo = {
                            ...info,
                            ringtone: {
                              ...(info?.ringtone || {}),
                              customRingtones: updatedCustoms
                            }
                          } as any;
                          setInfo(updatedInfo);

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
                          const newLibrary = [...builtins, ...updatedCustoms];
                          setRingtoneLibrary(newLibrary);
                          localStorage.setItem("ringtone-library", JSON.stringify(newLibrary));

                          let newNotif = selectedNotifRingtone;
                          let newWaiter = selectedWaiterRingtone;
                          if (selectedNotifRingtone === rt.id) { setSelectedNotifRingtone(""); newNotif = ""; }
                          if (selectedWaiterRingtone === rt.id) { setSelectedWaiterRingtone(""); newWaiter = ""; }
                          saveSelections(newNotif, newWaiter, info?.ringtone?.volume || "medium");

                          await updateRestaurantInfo(updatedInfo);
                        }} className="text-[10px] text-rose-400/60 hover:text-rose-400 px-1 ml-0.5" title="Delete">✕</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
              <p className="text-[8px] uppercase tracking-wider text-white/40 mb-2">Notification sound</p>
              <p className="text-xs text-[#c9a961] font-medium truncate">{ringtoneLibrary.find((r) => r.id === selectedNotifRingtone)?.name || "Default chime"}</p>
            </div>
            <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
              <p className="text-[8px] uppercase tracking-wider text-white/40 mb-2">Waiter call sound</p>
              <p className="text-xs text-[#c9a961] font-medium truncate">{ringtoneLibrary.find((r) => r.id === selectedWaiterRingtone)?.name || "Default bell"}</p>
            </div>
          </div>

          <div className="rounded-lg border border-[#c9a961]/15 bg-[#c9a961]/5 p-3">
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#c9a961]">How it works</p>
            <p className="mt-1 text-[10px] text-white/50 leading-relaxed">
              Upload MP3 files to add them to your ringtone library. Click <strong>Notif</strong> to set as notification sound or <strong>Waiter</strong> to set as waiter call sound.
              Sounds are stored locally and play immediately when customers call a waiter or new orders arrive.
            </p>
          </div>
        </div>
      </section>

      {/* Admin Account */}
      <section className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin Account</p>
        <div className="mt-4 space-y-2">
          <p className="text-xs text-white/50">
            Signed in as: <span className="text-[#f5efe6] font-mono">{session?.user?.email || "admin@downtown.pizza"}</span>
          </p>
          <p className="text-xs text-white/45">
            <Link href="/account" className="text-[#c9a961] hover:underline">Change password →</Link>
          </p>
          <p className="text-xs text-white/45">
            <Link href="/admin/users" className="text-[#c9a961] hover:underline">Manage admin users →</Link>
          </p>
        </div>
        <div className="mt-4 rounded-lg border border-[#c9a961]/15 bg-[#c9a961]/5 p-3">
          <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#c9a961]">First time setup</p>
          <p className="mt-1 text-[10px] text-white/50">
            Default admin email: <span className="text-white/80 font-mono">ankitkrverma429@gmail.com</span><br />
            Password set during initial deployment.<br />
            Change it immediately and add other admins via Users page.
          </p>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 transition focus-within:border-[#c9a961]/60">
      <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
