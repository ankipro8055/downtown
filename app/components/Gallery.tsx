"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { GalleryImage } from "@/app/types";
import Reveal from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    fetch("/api/gallery")
      .then(r => r.json())
      .then((data: GalleryImage[]) =>
        setImages([...data].sort((a, b) => a.order - b.order))
      )
      .catch(console.error);
  }, []);

  return (
    <section id="gallery" className="relative bg-[#050505] py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <Reveal>
            <div className="eyebrow">Gallery</div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.75rem,5vw,3.75rem)] font-medium leading-[1.15] text-[#f5efe6]">
              A frame from{" "}
              <span className="gold-shimmer italic font-light">tonight.</span>
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55">
              Real food. Real flavours. Real happy customers.
            </p>
          </Reveal>
        </div>

        <Reveal delay={250}>
          <div className="mt-14 grid auto-rows-[180px] grid-cols-2 gap-3 sm:grid-cols-3 md:auto-rows-[220px] lg:grid-cols-4 lg:gap-4">
            {images.map((img) => (
              <motion.div
                key={img.id}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.6, ease }}
                className={`group relative overflow-hidden rounded-sm ${img.featured ? "row-span-2" : ""}`}
              >
                <Image
                  src={img.url}
                  alt={img.caption}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/30" />
                <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white">
                    {img.caption}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={350}>
          <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#c9a961]">
              #DowntownPizza
            </span>
            <span className="hidden h-px w-12 bg-white/15 sm:block" />
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-white/70 transition hover:text-[#c9a961]"
            >
              Follow @downtownpizza
              <span className="h-px w-6 bg-white/40 transition-all group-hover:w-10 group-hover:bg-[#c9a961]" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
