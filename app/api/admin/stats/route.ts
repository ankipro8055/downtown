import { NextResponse } from "next/server";
import { readDb } from "@/app/lib/db";

export async function GET() {
  const db = await readDb();
  const orders = db.orders || [];

  const activeOrders = orders.filter((o: any) => !["delivered", "cancelled", "served"].includes(o.status));
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + o.total, 0);

  const dishCounts: Record<string, { name: string; count: number }> = {};
  for (const o of orders) {
    for (const i of o.items) {
      if (!dishCounts[i.dishId]) {
        dishCounts[i.dishId] = { name: i.name, count: 0 };
      }
      dishCounts[i.dishId].count += i.quantity;
    }
  }

  const popularDishes = Object.values(dishCounts)
    .sort((a: any, b: any) => b.count - a.count)
    .slice(0, 5);

  return NextResponse.json({
    totalOrders: orders.length,
    revenue: totalRevenue,
    activeOrders: activeOrders.length,
    totalCustomers: 1 + Math.max(0, Math.floor(orders.length / 2)),
    popularDishes,
    ordersByDay: [],
  });
}
