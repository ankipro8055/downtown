"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  duration?: number;
};

export default function Counter({ value, suffix = "", prefix = "", label, duration = 2000 }: Props) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            const start = performance.now();
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setN(Math.round(eased * value));
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return (
    <div ref={ref}>
      <p className="font-display text-[clamp(2rem,8vw,3.75rem)] text-[#c9a961] lg:text-6xl">
        {prefix}
        {n.toLocaleString()}
        {suffix}
      </p>
      <p className="mt-2 text-[clamp(8px,2vw,10px)] font-medium uppercase tracking-[0.24em] text-white/45">
        {label}
      </p>
    </div>
  );
}
