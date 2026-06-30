"use client";

import { use } from "react";
import Link from "next/link";
import OrderTracker from "@/app/components/OrderTracker";

export default function TrackOrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);

  return (
    <main className="relative min-h-screen pt-28 pb-16">
      <section className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Live Tracking</p>
            <h1 className="mt-1 font-display text-3xl text-[#f5efe6]">Order {orderId}</h1>
          </div>
          <Link href="/" className="text-[10px] uppercase tracking-wider text-white/50 hover:text-[#c9a961]">
            ← Back to site
          </Link>
        </div>
        <OrderTracker orderId={orderId} />
      </section>
    </main>
  );
}
