"use client";

import { useState } from "react";

const timeSlots = [
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
];

const partySizes = [2, 3, 4, 5, 6, 7, 8];

function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function ReservationWidget() {
  const [date, setDate] = useState(tomorrow());
  const [time, setTime] = useState("7:30 PM");
  const [party, setParty] = useState(2);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="glass-dark relative overflow-hidden rounded-2xl p-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
      <div
        className="pointer-events-none absolute -top-32 -right-32 h-64 w-64 rounded-full opacity-30"
        style={{
          background:
            "radial-gradient(circle, rgba(201,169,97,0.4), transparent 70%)",
        }}
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#c9a961]">
              Reserve · Live availability
            </p>
            <h3 className="mt-1.5 font-display text-2xl text-[#f5efe6]">
              Your table awaits
            </h3>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-300">
              3 tables left
            </span>
          </div>
        </div>

        <div className="mt-5 divider-gold" />

        {submitted ? (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10">
              <svg
                className="h-5 w-5 text-[#c9a961]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="mt-4 font-display text-lg text-[#f5efe6]">
              Request received
            </p>
            <p className="mt-1 text-xs text-white/60">
              Confirmation sent to your phone via WhatsApp.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-5 text-[10px] uppercase tracking-[0.22em] text-[#c9a961] hover:underline"
            >
              Modify reservation
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-3.5">
              <Field label="Date">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Time">
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full appearance-none bg-transparent pr-4 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6' fill='none'><path d='M1 1l4 4 4-4' stroke='%23c9a961' stroke-width='1.4' stroke-linecap='round'/></svg>\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 0 center",
                    }}
                  >
                    {timeSlots.map((t) => (
                      <option key={t} value={t} className="bg-[#0a0a0a]">
                        {t}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Guests">
                  <select
                    value={party}
                    onChange={(e) => setParty(Number(e.target.value))}
                    className="w-full appearance-none bg-transparent pr-4 text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6' fill='none'><path d='M1 1l4 4 4-4' stroke='%23c9a961' stroke-width='1.4' stroke-linecap='round'/></svg>\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 0 center",
                    }}
                  >
                    {partySizes.map((n) => (
                      <option key={n} value={n} className="bg-[#0a0a0a]">
                        {n} {n === 1 ? "guest" : "guests"}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>

            <button
              onClick={() => setSubmitted(true)}
              className="btn-gold mt-5 w-full"
            >
              <span className="flex items-center gap-2">
                Find a table
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </span>
            </button>

            <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-white/40">
              No charge until confirmation · WhatsApp confirm
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 transition focus-within:border-[#c9a961]/60 focus-within:bg-[#c9a961]/5">
      <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">
        {label}
      </span>
      {children}
    </label>
  );
}
