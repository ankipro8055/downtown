"use client";

import Counter from "./Counter";
import Reveal from "./Reveal";

const stats = [
  { value: 10, suffix: "+", label: "Years of Service" },
  { value: 50, suffix: "K+", label: "Happy Customers" },
  { value: 100, suffix: "+", label: "Menu Items" },
  { value: 48, suffix: "", label: "Zomato Rating", display: "4.8" },
];

export default function Stats() {
  return (
    <section className="relative bg-[#050505] py-20">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-6">
            {stats.map((s) => (
              <div key={s.label} className="border-l border-[#c9a961]/30 pl-6">
                {s.display ? (
                  <div>
                    <p className="font-display text-5xl text-[#c9a961] lg:text-6xl">{s.display}</p>
                    <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">{s.label}</p>
                  </div>
                ) : (
                  <Counter value={s.value as number} suffix={s.suffix} label={s.label} />
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
