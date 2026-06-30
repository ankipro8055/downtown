"use client";

import { useMemo } from "react";
import { useApp } from "@/app/providers/AppProvider";
import type { Order } from "@/app/types";

export default function OrderAnalyticsPage() {
  const { state } = useApp();
  const orders = state.orders;

  const analytics = useMemo(() => {
    const total = orders.length;
    const revenue = orders.reduce((s, o) => s + (o.status !== "cancelled" ? o.total : 0), 0);
    const avgOrderValue = total > 0 ? Math.round(revenue / total) : 0;

    const byStatus: Record<string, number> = {};
    const byType: Record<string, number> = {};
    const byPayment: Record<string, number> = {};
    const dishCount: Record<string, { name: string; count: number; revenue: number }> = {};
    const hourly: Record<string, number> = {};
    const daily: Record<string, number> = {};

    for (const o of orders) {
      byStatus[o.status] = (byStatus[o.status] || 0) + 1;
      byType[o.type] = (byType[o.type] || 0) + 1;
      byPayment[o.paymentMethod] = (byPayment[o.paymentMethod] || 0) + 1;

      const hour = new Date(o.placedAt).getHours().toString().padStart(2, "0");
      hourly[hour] = (hourly[hour] || 0) + 1;

      const day = new Date(o.placedAt).toLocaleDateString("en-GB", { weekday: "short" });
      daily[day] = (daily[day] || 0) + (o.total);

      for (const item of o.items) {
        if (!dishCount[item.dishId]) {
          dishCount[item.dishId] = { name: item.name, count: 0, revenue: 0 };
        }
        dishCount[item.dishId].count += item.quantity;
        dishCount[item.dishId].revenue += item.price * item.quantity;
      }
    }

    const topDishes = Object.values(dishCount).sort((a, b) => b.count - a.count).slice(0, 10);
    const peakHours = Object.entries(hourly).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const cancelledOrders = orders.filter(o => o.status === "cancelled").length;
    const cancellationRate = total > 0 ? ((cancelledOrders / total) * 100).toFixed(1) : "0";

    const uniqueCustomers = new Set(orders.map(o => o.customerName)).size;
    const repeatCustomers = total > 0 ? Math.round((total - uniqueCustomers) / total * 100) : 0;

    return {
      total, revenue, avgOrderValue, byStatus, byType, byPayment,
      topDishes, peakHours, cancelledOrders, cancellationRate,
      uniqueCustomers, repeatCustomers, daily,
    };
  }, [orders]);

  const maxStatusCount = Math.max(1, ...Object.values(analytics.byStatus));
  const maxDailyRevenue = Math.max(1, ...Object.values(analytics.daily));
  const maxDishCount = Math.max(1, ...analytics.topDishes.map(d => d.count));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Analytics</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Order Analytics</h1>
          <p className="mt-1 text-xs text-white/45">Real-time insights from {analytics.total} orders</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total Revenue" value={`₹${analytics.revenue.toLocaleString()}`} />
        <Kpi label="Orders" value={analytics.total.toString()} />
        <Kpi label="Avg Order Value" value={`₹${analytics.avgOrderValue.toLocaleString()}`} />
        <Kpi label="Cancellation Rate" value={`${analytics.cancellationRate}%`} sub={`${analytics.cancelledOrders} cancelled`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Revenue by Day */}
        <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Revenue by Day</p>
          <div className="mt-5 flex items-end gap-2" style={{ height: 120 }}>
            {Object.entries(analytics.daily).map(([day, rev]) => (
              <div key={day} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-gradient-to-t from-[#c9a961]/60 to-[#e8c87a]/80 transition-all hover:opacity-80"
                  style={{ height: `${(rev / maxDailyRevenue) * 100}%`, minHeight: 4 }}
                />
                <span className="text-[8px] uppercase tracking-wider text-white/40">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Order Status</p>
          <div className="mt-5 space-y-3">
            {Object.entries(analytics.byStatus).map(([status, count]) => (
              <div key={status} className="flex items-center gap-3">
                <span className="w-24 text-[10px] uppercase tracking-wider text-white/60">{status.replace("-", " ")}</span>
                <div className="flex-1 h-5 rounded bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded bg-[#c9a961] transition-all"
                    style={{ width: `${(count / maxStatusCount) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs text-white/70">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Dishes */}
        <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Top Dishes</p>
          <div className="mt-5 space-y-3">
            {analytics.topDishes.map((dish, i) => (
              <div key={dish.name} className="flex items-center gap-3">
                <span className="w-5 text-xs text-white/30 font-mono">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#f5efe6] truncate">{dish.name}</p>
                    <span className="text-[10px] text-[#c9a961] font-mono shrink-0 ml-2">{dish.count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded bg-gradient-to-r from-[#c9a961] to-[#e8c87a]"
                      style={{ width: `${(dish.count / maxDishCount) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Type & Payment Distribution */}
        <div className="space-y-4">
          <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Order Type</p>
            <div className="mt-4 flex gap-3">
              {Object.entries(analytics.byType).map(([type, count]) => (
                <div key={type} className="flex-1 rounded border border-white/8 bg-white/[0.02] p-3 text-center">
                  <p className="text-lg font-display text-[#c9a961]">{count}</p>
                  <p className="text-[9px] uppercase tracking-wider text-white/45 mt-1">{type}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Payment Methods</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(analytics.byPayment).map(([method, count]) => (
                <span key={method} className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-white/70">
                  {method}: <span className="text-[#c9a961] font-bold">{count}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Peak Hours</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {analytics.peakHours.map(([hour, count]) => (
                <span key={hour} className="rounded-full border border-[#c9a961]/30 bg-[#c9a961]/5 px-3 py-1.5 text-[10px] text-[#c9a961]">
                  {hour}:00 — {count} orders
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Customers</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-lg font-display text-[#f5efe6]">{analytics.uniqueCustomers}</p>
                <p className="text-[9px] uppercase tracking-wider text-white/45">Unique</p>
              </div>
              <div>
                <p className="text-lg font-display text-[#f5efe6]">{analytics.repeatCustomers}%</p>
                <p className="text-[9px] uppercase tracking-wider text-white/45">Retention</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className="mt-2 font-display text-2xl text-[#f5efe6]">{value}</p>
      {sub && <p className="mt-0.5 text-[10px] text-white/40">{sub}</p>}
    </div>
  );
}
