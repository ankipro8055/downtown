"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { restaurant } from "@/app/lib/data";
import Reveal from "@/app/components/Reveal";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Visit · Contact</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            We can't wait to{" "}
            <span className="gold-shimmer italic font-light">serve you.</span>
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <div className="grid max-w-full gap-10 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="space-y-6">
              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Address
                </p>
                <p className="mt-2 text-sm text-white/75">{restaurant.address}</p>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-[10px] uppercase tracking-[0.18em] text-[#c9a961] hover:underline"
                >
                  Open in Maps →
                </a>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Hours
                </p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-white/55">Open</dt>
                    <dd className="text-white/85">{restaurant.hours.dinner}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                  Direct
                </p>
                <a
                  href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
                  className="mt-2 block text-lg text-[#f5efe6] hover:text-[#c9a961]"
                >
                  {restaurant.phone}
                </a>
                <a
                  href={`mailto:${restaurant.email}`}
                  className="mt-1 block text-sm text-white/65 hover:text-[#c9a961]"
                >
                  {restaurant.email}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="rounded-lg border border-white/10 bg-[#0a0a0a] p-6"
            >
              {sent ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10">
                    <svg className="h-6 w-6 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="mt-4 font-display text-2xl text-[#f5efe6]">Message sent</h3>
                  <p className="mt-2 text-sm text-white/55">We'll be in touch within the hour.</p>
                </div>
              ) : (
                <>
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                    Send a message
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl text-[#f5efe6]">How can we help?</h3>
                  <div className="mt-5 space-y-3">
                    {[
                      { label: "Name", type: "text", placeholder: "Your name" },
                      { label: "Email", type: "email", placeholder: "you@email.com" },
                      { label: "Subject", type: "text", placeholder: "Reservation, private dining, press…" },
                    ].map((f) => (
                      <label key={f.label} className="block">
                        <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">
                          {f.label}
                        </span>
                        <input
                          type={f.type}
                          placeholder={f.placeholder}
                          className="mt-1 w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 focus:border-[#c9a961]"
                        />
                      </label>
                    ))}
                    <label className="block">
                      <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">
                        Message
                      </span>
                      <textarea
                        rows={4}
                        placeholder="Tell us what you have in mind…"
                        className="mt-1 w-full resize-none rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 focus:border-[#c9a961]"
                      />
                    </label>
                  </div>
                  <button type="submit" className="btn-gold mt-5 w-full">
                    <span>Send</span>
                  </button>
                </>
              )}
            </form>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
