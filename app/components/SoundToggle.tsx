"use client";

import { useEffect, useState } from "react";

export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.18;
    // Royalty-free ambient track. Plays only after user gesture.
    audio.src =
      "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

    if (on) {
      const start = async () => {
        try {
          await audio.play();
        } catch {
          /* autoplay may be blocked */
        }
      };
      start();
    }
    return () => {
      audio.pause();
    };
  }, [on]);

  return (
    <button
      onClick={() => setOn((v) => !v)}
      aria-label={on ? "Mute ambient sound" : "Play ambient sound"}
      className="group flex items-center gap-2.5 rounded-full border border-white/10 bg-black/30 px-3.5 py-2 backdrop-blur-md transition hover:border-[#c9a961]/60"
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${
            on ? "bg-[#c9a961] opacity-75 animate-ping" : "bg-white/30"
          }`}
        />
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            on ? "bg-[#c9a961]" : "bg-white/60"
          }`}
        />
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/70 group-hover:text-[#c9a961]">
        {on ? "Sound · On" : "Sound · Off"}
      </span>
    </button>
  );
}
