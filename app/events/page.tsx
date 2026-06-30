"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Reveal from "@/app/components/Reveal";

const events = [
  {
    id: "1",
    title: "Pizza Eating Challenge",
    date: "Every Saturday",
    time: "7:00 PM",
    price: 499,
    spots: 10,
    description: "Finish 3 large pizzas in 30 minutes and win a ₹500 voucher + your meal free! Leaderboard up on the wall.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=80&auto=format&fit=crop",
    tag: "Challenge",
  },
  {
    id: "2",
    title: "Pizza Making Workshop",
    date: "Every Sunday",
    time: "4:00 PM",
    price: 299,
    spots: 15,
    description: "Learn to toss dough, spread sauce, and bake like a pro. Take home your own creation and a certificate.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80&auto=format&fit=crop",
    tag: "Workshop",
  },
  {
    id: "3",
    title: "Family Fun Night",
    date: "Every Friday",
    time: "7:00 PM",
    price: 799,
    spots: 20,
    description: "Buy 2 large pizzas for the family, get free garlic bread + a fun activity for kids. Perfect family outing!",
    image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1200&q=80&auto=format&fit=crop",
    tag: "Family",
  },
  {
    id: "4",
    title: "Late Night Pizza Deal",
    date: "Daily after 9 PM",
    time: "9:00 PM",
    price: 199,
    spots: 50,
    description: "Any medium pizza at just ₹199 after 9 PM. Dine-in only. The best late-night deal in Patna!",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80&auto=format&fit=crop",
    tag: "Late Night",
  },
  {
    id: "5",
    title: "Birthday Party Package",
    date: "Book anytime",
    time: "Flexible",
    price: 999,
    spots: 10,
    description: "Complete party setup for 10 kids! Includes 5 pizzas, drinks, return gifts, and a dedicated host.",
    image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1200&q=80&auto=format&fit=crop",
    tag: "Party",
  },
  {
    id: "6",
    title: "Student Discount Night",
    date: "Every Wednesday",
    time: "All day",
    price: 149,
    spots: 100,
    description: "Show your student ID and get any small pizza + fries + drink for just ₹149. Best deal in town!",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80&auto=format&fit=crop",
    tag: "Student",
  },
];

export default function EventsPage() {
  return (
    <main className="relative max-w-full overflow-hidden pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Events Calendar</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Something fun, every{" "}
            <span className="gold-shimmer italic font-light">week.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65">
            Pizza challenges, workshops, family nights, and more. There's always something happening.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-[1400px] px-6 lg:px-10">
        <div className="grid max-w-full grid-cols-1 gap-7 md:grid-cols-2">
          {events.map((ev, i) => (
            <Reveal key={ev.id} delay={i * 80}>
              <motion.article
                whileHover={{ y: -6 }}
                className="group relative flex h-full flex-col overflow-hidden rounded-md border border-white/8 bg-[#0a0a0a]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src={ev.image}
                    alt={ev.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-[#c9a961]/50 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
                    {ev.tag}
                  </span>
                  <div className="absolute right-3 top-3 rounded-md border border-white/15 bg-black/60 px-3 py-2 text-right backdrop-blur-md">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-[#c9a961]">{ev.date}</p>
                    <p className="text-xs text-white/85">{ev.time}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl text-[#f5efe6] group-hover:text-[#e8c87a] transition">
                    {ev.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-white/65">
                    {ev.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">Per guest</p>
                      <p className="font-display text-2xl text-[#c9a961]">₹{ev.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">Spots left</p>
                      <p className="font-display text-lg text-[#f5efe6]">{ev.spots}</p>
                    </div>
                  </div>
                  <Link href="/reserve" className="btn-gold mt-5 w-full">
                    <span>Reserve a seat</span>
                  </Link>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
