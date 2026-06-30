"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/app/providers/AppProvider";
import { menu } from "@/app/lib/data";

export default function AdminDashboard() {
  const { state } = useApp();

  const stats = useMemo(() => {
    const orders = state.orders;
    const activeOrders = orders.filter((o) => !["delivered", "cancelled", "served"].includes(o.status));
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const itemCount = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);

    // Popular dishes
    const dishCounts: Record<string, { name: string; count: number }> = {};
    for (const o of orders) {
      for (const i of o.items) {
        if (!dishCounts[i.dishId]) dishCounts[i.dishId] = { name: i.name, count: 0 };
        dishCounts[i.dishId].count += i.quantity;
      }
    }
    const popularDishes = Object.values(dishCounts).sort((a, b) => b.count - a.count).slice(0, 5);

    return {
      totalOrders: orders.length,
      activeOrders: activeOrders.length,
      totalRevenue,
      totalItems: itemCount,
      popularDishes,
      menuItems: menu.length,
      totalCustomers: 1,
      reservationsCount: state.reservations.length,
    };
  }, [state]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Dashboard</h1>
        </div>
        <p className="text-[10px] uppercase tracking-wider text-white/40">
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mt-8 grid max-w-full grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={stats.totalOrders.toString()} />
        <StatCard label="Active Orders" value={stats.activeOrders.toString()} highlight />
        <StatCard label="Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} />
        <StatCard label="Menu Items" value={stats.menuItems.toString()} />
      </div>
      <div className="mt-4 grid max-w-full grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Items Sold" value={stats.totalItems.toString()} />
        <StatCard label="Reservations" value={stats.reservationsCount.toString()} />
        <StatCard label="Customers" value={stats.totalCustomers.toString()} />
      </div>

      {/* Popular Dishes */}
      <div className="mt-10">
        <h2 className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Popular Dishes</h2>
        {stats.popularDishes.length > 0 ? (
          <div className="mt-4 space-y-2">
            {stats.popularDishes.map((d, i) => (
              <div key={d.name} className="flex items-center gap-4 rounded-lg border border-white/8 bg-[#0a0a0a] px-4 py-3">
                <span className="w-6 text-xs text-white/40">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm text-[#f5efe6]">{d.name}</p>
                </div>
                <span className="text-xs text-white/55">{d.count} sold</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-white/45">No orders yet.</p>
        )}
      </div>

      {/* Quick actions */}
      <div className="mt-10 grid max-w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <Link href="/admin/menu" className="flex items-center justify-between rounded-lg border border-white/8 bg-[#0a0a0a] p-5 transition hover:border-[#c9a961]/40">
          <div>
            <p className="text-xs text-white/55">Manage</p>
            <p className="mt-1 font-display text-lg text-[#f5efe6]">Menu</p>
          </div>
          <span className="text-lg text-[#c9a961]">☰</span>
        </Link>
        <Link href="/admin/orders" className="flex items-center justify-between rounded-lg border border-white/8 bg-[#0a0a0a] p-5 transition hover:border-[#c9a961]/40">
          <div>
            <p className="text-xs text-white/55">View</p>
            <p className="mt-1 font-display text-lg text-[#f5efe6]">Orders</p>
          </div>
          <span className="text-lg text-[#c9a961]">⏣</span>
        </Link>
        <Link href="/admin/settings" className="flex items-center justify-between rounded-lg border border-white/8 bg-[#0a0a0a] p-5 transition hover:border-[#c9a961]/40">
          <div>
            <p className="text-xs text-white/55">Edit</p>
            <p className="mt-1 font-display text-lg text-[#f5efe6]">Settings</p>
          </div>
          <span className="text-lg text-[#c9a961]">⚙</span>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-5 ${highlight ? "border-[#c9a961]/40 bg-[#c9a961]/5" : "border-white/8 bg-[#0a0a0a]"}`}>
      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className={`mt-2 font-display text-2xl ${highlight ? "text-[#c9a961]" : "text-[#f5efe6]"}`}>{value}</p>
    </div>
  );
}
