"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import TableMap from "@/app/components/TableMap";
import Reveal from "@/app/components/Reveal";
import type { Table } from "@/app/types";

const zones: { id: Table["zone"] | "all"; label: string; description: string }[] = [
  { id: "all", label: "All zones", description: "See everything" },
  { id: "main", label: "Main Dining", description: "Heart of the house" },
  { id: "candlelight", label: "Cozy Corner", description: "Perfect for dates" },
  { id: "rooftop", label: "Family Section", description: "Great for groups" },
  { id: "live-music", label: "Counter Seats", description: "Watch the kitchen" },
  { id: "private", label: "Party Zone", description: "For celebrations" },
];

const timeSlots = [
  "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM",
  "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM", "10:00 PM",
];

const occasions = ["None", "Birthday", "Anniversary", "Date night", "Business", "Celebration"];

const ease = [0.22, 1, 0.36, 1] as const;

function todayIso(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function ReservePage() {
  const { state, reserveTable, addReservation } = useApp();
  const { data: session } = useSession();
  const [date, setDate] = useState(tomorrowIso());
  const [time, setTime] = useState("7:30 PM");
  const [party, setParty] = useState(2);
  const [zone, setZone] = useState<Table["zone"] | "all">("all");
  const [occasion, setOccasion] = useState("None");
  const [selected, setSelected] = useState<Table | null>(null);
  const [name, setName] = useState(session?.user?.name || state.user.name);
  const [email, setEmail] = useState(session?.user?.email || state.user.email);
  const [phone, setPhone] = useState((session?.user as any)?.phone || state.user.phone);
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const filteredTables = useMemo(() => {
    return state.tables.filter((t) => {
      if (zone !== "all" && t.zone !== zone) return false;
      if (party > t.capacity + 1) return false;
      return true;
    });
  }, [state.tables, zone, party]);

  const available = filteredTables.filter((t) => t.status === "free" || t.status === "soon");

  const handleConfirm = async () => {
    if (!selected) return;
    try {
      const r = await reserveTable(selected.id, {
        name,
        email,
        phone,
        date,
        time,
        party,
        occasion: occasion === "None" ? undefined : occasion,
        notes: notes || undefined,
      });
      if (r) {
        addReservation(r);
        setConfirmed(r.id);
      }
    } catch (e) {
      console.error("Failed to confirm reservation", e);
    }
  };

  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Reservations</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Choose your table.{" "}
            <span className="gold-shimmer italic font-light">We'll set the scene.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            A live map of the restaurant. See which tables are open, which are
            reserved, and pick the one that matches your evening.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-12 max-w-[1400px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div>
            <Reveal delay={120}>
              <div className="mb-6 grid max-w-full grid-cols-2 gap-4 sm:grid-cols-4">
                <Field label="Date">
                  <input
                    type="date"
                    value={date}
                    min={todayIso()}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                  />
                </Field>
                <Field label="Time">
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full appearance-none bg-transparent py-1 pr-4 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    style={selectArrow}
                  >
                    {timeSlots.map((t) => (
                      <option key={t} value={t} className="bg-[#0a0a0a]">{t}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Guests">
                  <select
                    value={party}
                    onChange={(e) => setParty(Number(e.target.value))}
                    className="w-full appearance-none bg-transparent pr-4 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    style={selectArrow}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={n} className="bg-[#0a0a0a]">
                        {n} {n === 1 ? "guest" : "guests"}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Occasion">
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full appearance-none bg-transparent pr-4 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    style={selectArrow}
                  >
                    {occasions.map((o) => (
                      <option key={o} value={o} className="bg-[#0a0a0a]">{o}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="mb-5 flex flex-wrap gap-2">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    onClick={() => setZone(z.id)}
                    className={`rounded-full border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                      zone === z.id
                        ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                        : "border-white/10 text-white/60 hover:border-white/30 hover:text-[#f5efe6]"
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
            </Reveal>

            <Reveal delay={260}>
              <TableMap
                selectedId={selected?.id}
                onSelect={(t) => setSelected(t)}
                filterStatus="all"
              />
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-6 rounded-lg border border-white/10 bg-[#0a0a0a] p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  {available.length} tables match · {date} at {time}
                </p>
                <div className="mt-3 grid max-w-full grid-cols-2 gap-2 sm:grid-cols-4">
                  {available.slice(0, 8).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelected(t)}
                      className={`rounded border p-2 text-left text-xs transition ${
                        selected?.id === t.id
                          ? "border-[#c9a961] bg-[#c9a961]/10"
                          : "border-white/8 hover:border-white/30"
                      }`}
                    >
                      <p className="font-display text-base text-[#f5efe6]">Table {t.number}</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                        {t.zone} · {t.capacity}p
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={300}>
            <div className="lg:sticky lg:top-32">
              <div className="glass-dark overflow-hidden rounded-lg">
                {confirmed ? (
                  <div className="p-7 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10">
                      <svg className="h-6 w-6 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="mt-5 font-display text-2xl text-[#f5efe6]">Confirmed</h3>
                    <p className="mt-2 text-sm text-white/65">
                      Reservation {confirmed} for {date} at {time}.
                    </p>
                    <p className="mt-1 text-xs text-white/45">
                      We've sent a WhatsApp confirmation. See you soon.
                    </p>
                    <div className="my-5 divider-gold" />
                    <Link href="/account" className="btn-ghost w-full">
                      View all my reservations
                    </Link>
                    <button
                      onClick={() => {
                        setConfirmed(null);
                        setSelected(null);
                      }}
                      className="mt-2 w-full text-[10px] uppercase tracking-[0.22em] text-[#c9a961] hover:underline"
                    >
                      Make another booking
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="border-b border-white/10 p-6">
                      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                        Your booking
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl text-[#f5efe6]">
                        {selected ? `Table ${selected.number}` : "Choose a table"}
                      </h3>
                      {selected && (
                        <p className="mt-1 text-xs text-white/55">
                          {selected.zone} · {selected.capacity} guests · {selected.ambience.join(", ")}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3.5 p-6">
                      <Field label="Full name">
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                        />
                      </Field>
                      <Field label="Email">
                        <input
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                        />
                      </Field>
                      <Field label="Phone (for WhatsApp)">
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                        />
                      </Field>
                      <Field label="Special requests">
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={2}
                          placeholder="Allergies, dietary needs, a quiet table…"
                          className="w-full resize-none bg-transparent text-sm text-[#f5efe6] outline-none placeholder:text-white/30"
                        />
                      </Field>
                    </div>

                    <div className="border-t border-white/10 p-6">
                      <button
                        onClick={handleConfirm}
                        disabled={!selected}
                        className="btn-gold w-full disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span>
                          {selected
                            ? `Confirm · Table ${selected.number}`
                            : "Select a table to continue"}
                        </span>
                      </button>
                      <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-white/40">
                        No charge until you dine · Free cancellation 4h prior
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-5 rounded-lg border border-white/8 bg-[#0a0a0a] p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Need something special?
                </p>
                <p className="mt-2 text-sm text-white/65">
                  For private rooms, large parties, or set menus, see{" "}
                  <Link href="/private-dining" className="text-[#c9a961] hover:underline">
                    private dining
                  </Link>
                  .
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

const selectArrow: React.CSSProperties = {
  backgroundImage:
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6' fill='none'><path d='M1 1l4 4 4-4' stroke='%23c9a961' stroke-width='1.4' stroke-linecap='round'/></svg>\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0 center",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 transition focus-within:border-[#c9a961]/60 focus-within:bg-[#c9a961]/5">
      <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
