"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { GalleryImage } from "@/app/types";
import Reveal from "@/app/components/Reveal";

export default function GalleryPage() {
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
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Gallery</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            A frame from{" "}
            <span className="gold-shimmer italic font-light">tonight.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Real evenings. Real guests. Real flame.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="grid max-w-full auto-rows-[160px] grid-cols-2 gap-3 sm:grid-cols-3 md:auto-rows-[220px] lg:grid-cols-4 lg:gap-4">
            {images.map((img) => (
              <motion.div
                key={img.id}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.6 }}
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
                  <span className="ml-2 text-[8px] uppercase tracking-[0.18em] text-[#c9a961]/70">
                    {img.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </section>
    </main>
  );
}
