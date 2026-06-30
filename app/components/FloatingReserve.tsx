"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function FloatingReserve() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#reserve"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed bottom-20 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#c9a961]/40 bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e] px-5 py-2.5 text-[#0a0a0a] shadow-[0_20px_50px_-10px_rgba(201,169,97,0.5)] sm:bottom-5 sm:py-3.5 sm:px-6"
        >
          <span className="flex h-2 w-2">
            <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-[#0a0a0a] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0a0a0a]" />
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.22em]">
            Reserve · 3 left
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
