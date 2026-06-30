"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import OrderTracker from "@/app/components/OrderTracker";
import Reveal from "@/app/components/Reveal";
import DishImage from "@/app/components/DishImage";
import type { Order, Review } from "@/app/types";

const tabs = ["Orders", "Reservations", "Addresses", "Loyalty", "Preferences", "Profile"] as const;

export default function AccountPage() {
  const { state, cancelReservation, addAddress, removeAddress, setUser, addToCart } = useApp();
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Orders");
  const [showNew, setShowNew] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "Home", line1: "", city: "Patna", postcode: "" });
  const [reviewFor, setReviewFor] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/account");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <main className="relative max-w-full overflow-hidden pt-32 pb-24">
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-center">
            <div className="relative mx-auto h-12 w-12">
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              <div className="absolute inset-0 rounded-full border-2 border-t-[#c9a961] animate-spin" />
            </div>
            <p className="mt-4 text-sm text-white/55">Loading your account...</p>
          </div>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") return null;

  const activeOrders = state.orders.filter(
    (o) => !["delivered", "cancelled", "served"].includes(o.status)
  );
  const pastOrders = state.orders.filter((o) =>
    ["delivered", "cancelled", "served"].includes(o.status)
  );

  const nextTier = state.user.loyaltyTier === "silver" ? { name: "Gold", points: 2000, progress: state.user.loyaltyPoints / 2000 * 100 }
    : state.user.loyaltyTier === "gold" ? { name: "Platinum", points: 5000, progress: state.user.loyaltyPoints / 5000 * 100 }
    : null;

  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">My Account</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Welcome back,{" "}
            <span className="gold-shimmer italic font-light">
              {state.user.name.split(" ")[0]}.
            </span>
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto mt-10 max-w-[1400px] px-6 lg:px-10">
        <div className="grid max-w-full grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Loyalty tier" value={state.user.loyaltyTier.toUpperCase()} gold />
          <Stat label="Points" value={state.user.loyaltyPoints.toLocaleString()} />
          <Stat label="Total spend" value={`₹${state.user.totalSpend.toLocaleString()}`} />
          <Stat label="Visits" value={`${state.user.visits}`} />
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-wrap gap-1 border-b border-white/8">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-3 py-3 text-[9px] font-medium uppercase tracking-[0.22em] transition sm:px-5 sm:text-[10px] min-h-[44px] ${
                tab === t ? "text-[#c9a961]" : "text-white/55 hover:text-[#f5efe6]"
              }`}
            >
              {t}
              {tab === t && (
                <motion.span
                  layoutId="account-tab"
                  className="absolute bottom-0 left-0 right-0 h-px bg-[#c9a961]"
                />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "Orders" && (
            <div id="orders" className="space-y-10">
              {activeOrders.length > 0 && (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                    </span>
                    <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                      Active Orders · {activeOrders.length}
                    </p>
                  </div>
                  <div className="mt-4 space-y-6">
                    {activeOrders.map((o) => (
                      <OrderCard key={o.id} order={o} />
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    History · {pastOrders.length}
                  </p>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {pastOrders.map((o) => (
                    <div key={o.id} className="flex items-center gap-4 rounded-lg border border-white/8 bg-[#0a0a0a] p-4">
                      <div className="grid h-12 w-12 place-items-center rounded-full border border-white/10 text-[#c9a961]">
                        {o.type === "dine-in" ? "🍽" : o.type === "delivery" ? "🛵" : "🛍"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#f5efe6] truncate">{o.items.map((i) => i.name).join(", ")}</p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                          {new Date(o.placedAt).toLocaleDateString()} · ₹{o.total} · {o.status}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            for (const item of o.items) {
                              addToCart({ ...item, cartId: `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }, o.type as any);
                            }
                            router.push("/checkout");
                          }}
                          className="rounded border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#c9a961] hover:border-[#c9a961]"
                        >
                          Reorder
                        </button>
                        {o.status === "delivered" && (
                          <button
                            onClick={() => setReviewFor(o.id)}
                            className="rounded border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/50 hover:border-[#c9a961] hover:text-[#c9a961]"
                          >
                            Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {reviewFor && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md" onClick={() => setReviewFor(null)}>
              <div className="mx-4 w-full max-w-md rounded-xl border border-[#c9a961]/25 bg-[#0a0a0a] p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Rate Your Order</p>
                <div className="mt-4 flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setReviewRating(star)} className={`text-2xl transition ${star <= reviewRating ? "text-[#c9a961]" : "text-white/20"}`}>★</button>
                  ))}
                </div>
                <textarea
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="Share your experience..."
                  rows={3}
                  className="mt-4 w-full resize-none rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
                />
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={async () => {
                      await fetch("/api/reviews", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ orderId: reviewFor, rating: reviewRating, comment: reviewComment, userName: state.user.name }),
                      });
                      setReviewFor(null);
                      setReviewComment("");
                      setReviewRating(5);
                    }}
                    className="rounded bg-[#c9a961] px-5 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a]"
                  >
                    Submit Review
                  </button>
                  <button onClick={() => setReviewFor(null)} className="rounded border border-white/10 px-5 py-2.5 text-[10px] uppercase tracking-wider text-white/55">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {tab === "Reservations" && (
            <div id="reservations" className="space-y-4">
              {state.reservations.length === 0 && (
                <p className="text-white/45">No reservations yet. <Link href="/reserve" className="text-[#c9a961] hover:underline">Book one</Link>.</p>
              )}
              {state.reservations.map((r) => (
                <div key={r.id} className="rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">{r.id} · {r.status}</p>
                      <h3 className="mt-1 font-display text-xl text-[#f5efe6]">{r.date} at {r.time} · {r.party} guests</h3>
                      <p className="mt-1 text-xs text-white/55">Table {r.tableNumber} · {r.zone}{r.occasion ? ` · ${r.occasion}` : ""}</p>
                    </div>
                    {r.status === "confirmed" && (
                      <button onClick={() => cancelReservation(r.id)} className="rounded border border-white/10 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white/55 hover:border-rose-400 hover:text-rose-300">Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "Addresses" && (
                  <div className="grid max-w-full grid-cols-1 gap-4 md:grid-cols-2">
              {state.user.addresses.map((a) => (
                <div key={a.id} className="rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#f5efe6]">{a.label}{a.isDefault && <span className="ml-1 text-[9px] text-[#c9a961]">DEFAULT</span>}</p>
                    <button onClick={() => removeAddress(a.id)} className="text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-rose-300">Remove</button>
                  </div>
                  <p className="mt-2 text-xs text-white/55">{a.line1}, {a.city} {a.postcode}</p>
                  {a.instructions && <p className="mt-1 text-[10px] italic text-white/35">Note: {a.instructions}</p>}
                </div>
              ))}
              {showNew ? (
                <div className="rounded-lg border border-[#c9a961]/40 bg-[#0a0a0a] p-5">
                  <input placeholder="Label" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="mb-2 w-full rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none" />
                  <input placeholder="Address" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} className="mb-2 w-full rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none" />
                  <div className="grid grid-cols-2 gap-2">
                    <input placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none" />
                    <input placeholder="Postcode" value={newAddr.postcode} onChange={(e) => setNewAddr({ ...newAddr, postcode: e.target.value })} className="rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none" />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => { if (newAddr.line1) { addAddress(newAddr); setNewAddr({ label: "Home", line1: "", city: "Patna", postcode: "" }); setShowNew(false); } }} className="rounded bg-[#c9a961] px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[#0a0a0a]">Save</button>
                    <button onClick={() => setShowNew(false)} className="rounded border border-white/10 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white/55">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowNew(true)} className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed border-white/15 text-sm text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]">+ Add address</button>
              )}
            </div>
          )}

          {tab === "Loyalty" && (
            <div className="space-y-6">
              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Your Membership</p>
                <h3 className="mt-1.5 font-display text-3xl text-[#f5efe6]">{state.user.loyaltyTier.toUpperCase()} · {state.user.loyaltyPoints.toLocaleString()} pts</h3>
                <p className="mt-2 text-sm text-white/55">Member since {new Date(state.user.memberSince).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}.</p>
                {nextTier && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-white/45">
                      <span>Next tier: {nextTier.name}</span>
                      <span>{state.user.loyaltyPoints} / {nextTier.points} pts</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/8">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#b08d3e] to-[#e8c87a]" style={{ width: `${Math.min(100, Math.max(0, (state.user.loyaltyPoints / nextTier.points) * 100))}%` }} />
                    </div>
                  </div>
                )}
                <div className="mt-6 flex gap-2">
                  <Link href="/loyalty" className="btn-gold"><span>View club benefits</span></Link>
                  <Link href="/menu" className="btn-ghost"><span>Earn more points</span></Link>
                </div>
              </div>
            </div>
          )}

          {tab === "Preferences" && (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Dietary</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Vegan", "Vegetarian", "Pescatarian", "Gluten-free", "Halal", "Kosher"].map((d) => (
                    <button key={d} className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.18em] transition ${
                      state.user.preferences.dietary.some((x) => x.toLowerCase() === d.toLowerCase())
                        ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                        : "border-white/10 text-white/55 hover:border-white/30"
                    }`}>{d}</button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Allergies</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Shellfish", "Nuts", "Dairy", "Eggs", "Soy", "Sesame"].map((d) => (
                    <button key={d} className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.18em] transition ${
                      state.user.preferences.allergies.includes(d.toLowerCase())
                        ? "border-rose-400 bg-rose-400/10 text-rose-300"
                        : "border-white/10 text-white/55 hover:border-white/30"
                    }`}>{d}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "Profile" && <ProfileTab user={state.user} session={session} setUser={setUser} />}
        </div>
      </section>
    </main>
  );
}

function ProfileTab({ user, session, setUser }: { user: any; session: any; setUser: (u: any) => void }) {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState(user.email);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailStep, setEmailStep] = useState<"idle" | "otp-sent" | "done">("idle");
  const [emailMsg, setEmailMsg] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneStep, setPhoneStep] = useState<"idle" | "otp-sent" | "done">("idle");
  const [phoneMsg, setPhoneMsg] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const handleSaveName = async () => {
    if (!nameInput.trim()) return;
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      if (res.ok) {
        setUser({ name: nameInput.trim() });
        setEditingName(false);
        setEmailMsg("");
      } else {
        const err = await res.json();
        setEmailMsg(err.error || "Failed to update name");
      }
    } catch { setEmailMsg("An error occurred"); }
  };

  const handleEmailOtp = async () => {
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.trim().toLowerCase() }),
      });
      if (res.ok) {
        setEmailStep("otp-sent");
        setEmailMsg("OTP sent to new email");
      } else {
        const err = await res.json();
        setEmailMsg(err.error || "Failed to send OTP");
      }
    } catch { setEmailMsg("An error occurred"); }
  };

  const handleEmailVerify = async () => {
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.trim().toLowerCase(), otp: emailOtp }),
      });
      if (!res.ok) {
        const err = await res.json();
        setEmailMsg(err.error || "Invalid OTP");
        return;
      }
      const updateRes = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.trim().toLowerCase() }),
      });
      if (updateRes.ok) {
        setUser({ email: emailInput.trim().toLowerCase() });
        setEmailStep("done");
        setEmailMsg("Email updated successfully");
        setEditingEmail(false);
      } else {
        const err = await updateRes.json();
        setEmailMsg(err.error || "Failed to update email");
      }
    } catch { setEmailMsg("An error occurred"); }
  };

  const handlePhoneOtp = async () => {
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput.trim() }),
      });
      if (res.ok) {
        setPhoneStep("otp-sent");
        setPhoneMsg("OTP sent to new phone");
      } else {
        const err = await res.json();
        setPhoneMsg(err.error || "Failed to send OTP");
      }
    } catch { setPhoneMsg("An error occurred"); }
  };

  const handlePhoneVerify = async () => {
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput.trim(), otp: phoneOtp }),
      });
      if (!res.ok) {
        const err = await res.json();
        setPhoneMsg(err.error || "Invalid OTP");
        return;
      }
      const updateRes = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput.trim() }),
      });
      if (updateRes.ok) {
        setUser({ phone: phoneInput.trim() });
        setPhoneStep("done");
        setPhoneMsg("Phone updated successfully");
        setEditingPhone(false);
      } else {
        const err = await updateRes.json();
        setPhoneMsg(err.error || "Failed to update phone");
      }
    } catch { setPhoneMsg("An error occurred"); }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 8) { setPasswordMsg("Password must be at least 8 characters"); return; }
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      if (res.ok) {
        setPasswordMsg("Password changed successfully");
        setOldPassword("");
        setNewPassword("");
      } else {
        const err = await res.json();
        setPasswordMsg(err.error || "Failed to change password");
      }
    } catch { setPasswordMsg("An error occurred"); }
  };

  return (
    <div className="max-w-lg space-y-5">
      {/* Name */}
      <Section title="Full Name">
        {editingName ? (
          <div className="flex gap-2">
            <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} className="flex-1 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]" />
            <button onClick={handleSaveName} className="rounded bg-[#c9a961] px-3 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a]">Save</button>
            <button onClick={() => { setEditingName(false); setNameInput(user.name); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Cancel</button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#f5efe6]">{user.name}</p>
            <button onClick={() => setEditingName(true)} className="text-[10px] uppercase tracking-wider text-[#c9a961] hover:underline">Edit</button>
          </div>
        )}
        {emailMsg && <p className={`mt-1 text-[10px] ${emailMsg.includes("successfully") ? "text-emerald-400" : "text-rose-400"}`}>{emailMsg}</p>}
      </Section>

      {/* Email */}
      <Section title="Email">
        {editingEmail ? (
          <div className="space-y-2">
            {emailStep === "idle" && (
              <div className="flex gap-2">
                <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} className="flex-1 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]" />
                <button onClick={handleEmailOtp} className="rounded bg-[#c9a961] px-3 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a]">Send OTP</button>
                <button onClick={() => { setEditingEmail(false); setEmailInput(user.email); setEmailStep("idle"); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Cancel</button>
              </div>
            )}
            {emailStep === "otp-sent" && (
              <div className="flex gap-2">
                <input type="text" value={emailOtp} onChange={(e) => setEmailOtp(e.target.value)} placeholder="Enter OTP" maxLength={6} className="w-32 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] text-center tracking-widest" />
                <button onClick={handleEmailVerify} className="rounded bg-[#c9a961] px-3 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a]">Verify</button>
                <button onClick={() => { setEmailStep("idle"); setEmailOtp(""); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Back</button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#f5efe6]">{user.email}</p>
            <button onClick={() => { setEditingEmail(true); setEmailStep("idle"); setEmailOtp(""); setEmailMsg(""); }} className="text-[10px] uppercase tracking-wider text-[#c9a961] hover:underline">Change</button>
          </div>
        )}
        {emailMsg && <p className={`mt-1 text-[10px] ${emailMsg.includes("successfully") ? "text-emerald-400" : "text-rose-400"}`}>{emailMsg}</p>}
      </Section>

      {/* Phone */}
      <Section title="Phone">
        {editingPhone ? (
          <div className="space-y-2">
            {phoneStep === "idle" && (
              <div className="flex gap-2">
                <input type="tel" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} className="flex-1 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]" />
                <button onClick={handlePhoneOtp} className="rounded bg-[#c9a961] px-3 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a]">Send OTP</button>
                <button onClick={() => { setEditingPhone(false); setPhoneInput(user.phone); setPhoneStep("idle"); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Cancel</button>
              </div>
            )}
            {phoneStep === "otp-sent" && (
              <div className="flex gap-2">
                <input type="text" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} placeholder="Enter OTP" maxLength={6} className="w-32 rounded border border-white/10 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961] text-center tracking-widest" />
                <button onClick={handlePhoneVerify} className="rounded bg-[#c9a961] px-3 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a]">Verify</button>
                <button onClick={() => { setPhoneStep("idle"); setPhoneOtp(""); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Back</button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#f5efe6]">{user.phone || "Not set"}</p>
            <button onClick={() => { setEditingPhone(true); setPhoneStep("idle"); setPhoneOtp(""); setPhoneMsg(""); }} className="text-[10px] uppercase tracking-wider text-[#c9a961] hover:underline">Change</button>
          </div>
        )}
        {phoneMsg && <p className={`mt-1 text-[10px] ${phoneMsg.includes("successfully") ? "text-emerald-400" : "text-rose-400"}`}>{phoneMsg}</p>}
      </Section>

      {/* Birthday */}
      {user.birthday && (
        <Section title="Birthday">
          <p className="text-sm text-[#f5efe6]">{user.birthday}</p>
        </Section>
      )}

      {/* Change Password */}
      <Section title="Change Password">
        <div className="space-y-3">
          <input type="password" placeholder="Current password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} className="w-full rounded border border-white/8 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]" />
          <input type="password" placeholder="New password (min 8 chars, uppercase, lowercase, number)" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full rounded border border-white/8 bg-black/30 px-3 py-2 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]" />
          <button onClick={handlePasswordChange} className="rounded bg-[#c9a961] px-4 py-2 text-[10px] uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]">Update Password</button>
          {passwordMsg && <p className={`text-[10px] ${passwordMsg.includes("successfully") ? "text-emerald-400" : "text-rose-400"}`}>{passwordMsg}</p>}
        </div>
      </Section>

      {/* Sign Out */}
      <Section title="Session">
        <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded border border-rose-400/30 px-4 py-2 text-[10px] uppercase tracking-wider text-rose-400 hover:bg-rose-400/10 transition">
          Sign Out
        </button>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">{title}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-lg border border-white/10 bg-[#0a0a0a] overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="flex w-full items-center justify-between p-6 text-left">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">{order.type === "dine-in" ? "Dine-in" : "Delivery"} · {order.id}</p>
          <h3 className="mt-1 font-display text-xl text-[#f5efe6]">{order.items.length} items · ₹{order.total}</h3>
        </div>
        <svg className={`h-4 w-4 text-white/40 transition ${expanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {expanded && (
        <div className="border-t border-white/8 px-6 pb-6">
          <OrderTracker orderId={order.id} />
          <div className="mt-4 space-y-2">
            {order.items.map((item) => {
              const itemDish = {
                id: item.dishId,
                name: item.name,
                image: item.image,
                category: item.name.toLowerCase().includes("pizza") ? "veg-pizza" : "other",
              };
              return (
                <div key={item.dishId} className="flex items-center gap-3 rounded border border-white/5 bg-white/[0.01] p-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded">
                    <DishImage dish={itemDish} sizes="40px" />
                  </div>
                <div className="flex-1">
                  <p className="text-sm text-[#f5efe6]">{item.quantity}× {item.name}</p>
                  {item.notes && <p className="text-[10px] text-white/35 italic">{item.notes}</p>}
                </div>
                <span className="font-display text-sm text-[#c9a961]">₹{item.price * item.quantity}</span>
              </div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, gold }: { label: string; value: string; gold?: boolean }) {
  return (
    <div className={`rounded-lg border p-5 ${gold ? "border-[#c9a961]/40 bg-[#c9a961]/5" : "border-white/8 bg-[#0a0a0a]"}`}>
      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className={`mt-2 font-display text-2xl ${gold ? "text-[#c9a961]" : "text-[#f5efe6]"}`}>{value}</p>
    </div>
  );
}
