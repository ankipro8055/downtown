// API service layer — abstracts data access for Next.js backend
import type { Dish } from "@/app/lib/data";
import type {
  CartItem,
  Order,
  OrderMode,
  Reservation,
  Table,
  User,
  Address,
  PromoCode,
  SiteSettings,
  DashboardStats,
  DishCustomization,
  CustomizationOptionDef,
  ServiceRequest,
} from "@/app/types";
import { experiences, galleryImages, testimonials, loyaltyTiers, liveKitchen, chefPick, menu, restaurant } from "@/app/lib/data";
import { promoCodes } from "@/app/lib/initial-state";

// ── Configuration ──
const API_BASE = "/api";

async function fetchAPI<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ── Menu / Dishes ──
export async function getMenu(): Promise<Dish[]> {
  return fetchAPI<Dish[]>("/menu");
}

export async function getDish(id: string): Promise<Dish> {
  return fetchAPI<Dish>(`/menu/${id}`);
}

export async function updateDish(id: string, data: Partial<Dish>): Promise<Dish> {
  return fetchAPI<Dish>(`/menu/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export async function createDish(data: Dish): Promise<Dish> {
  return fetchAPI<Dish>("/menu", { method: "POST", body: JSON.stringify(data) });
}

export async function deleteDish(id: string): Promise<void> {
  return fetchAPI<void>(`/menu/${id}`, { method: "DELETE" });
}

// ── Cart ──
function stripPlacement(id: string): string {
  return id.split("_")[0];
}

export function calculateItemPrice(basePrice: number, customizations: DishCustomization[] | undefined, dishCustomizations: CustomizationOptionDef[] | undefined): number {
  if (!customizations?.length || !dishCustomizations?.length) return basePrice;
  let extra = 0;
  for (const c of customizations) {
    const def = dishCustomizations.find((d) => d.id === c.optionId);
    if (!def) continue;
    for (const sel of c.selectedIds) {
      const opt = def.options.find((o) => o.id === stripPlacement(sel));
      if (opt) extra += opt.price;
    }
  }
  return basePrice + extra;
}

export function getCustomizationSummary(customizations: DishCustomization[] | undefined, dishCustomizations: CustomizationOptionDef[] | undefined): string {
  if (!customizations?.length || !dishCustomizations?.length) return "";
  const parts: string[] = [];
  for (const c of customizations) {
    const def = dishCustomizations.find((d) => d.id === c.optionId);
    if (!def) continue;
    const names = c.selectedIds.map((id) => {
      const rawId = stripPlacement(id);
      const placement = id.split("_")[1];
      const optName = def.options.find((o) => o.id === rawId)?.name;
      if (!optName) return null;
      return placement && placement !== "whole" ? `${optName} (${placement} half)` : optName;
    }).filter(Boolean);
    if (names.length) parts.push(names.join(", "));
  }
  return parts.join(" · ");
}

// ── Pricing ──
export function getDeliveryFee(subtotal: number): number {
  return subtotal > 80 ? 0 : 6;
}

export function calculateDiscount(subtotal: number, promoCode?: string, activePromoCodes: PromoCode[] = promoCodes): number {
  if (!promoCode) return 0;
  const promo = activePromoCodes.find((p) => p.code === promoCode);
  if (!promo) return 0;
  if (promo.minSpend && subtotal < promo.minSpend) return 0;
  if (promo.type === "percent") return Math.round(subtotal * (promo.value / 100));
  return promo.value;
}

// ── Orders ──
export async function getOrders(): Promise<Order[]> {
  return fetchAPI<Order[]>("/orders");
}

export async function createOrder(data: Omit<Order, "id" | "timeline" | "placedAt" | "estimatedTime" | "status">): Promise<Order> {
  return fetchAPI<Order>("/orders", { method: "POST", body: JSON.stringify(data) });
}

export async function updateOrder(id: string, data: Partial<Order>): Promise<Order> {
  return fetchAPI<Order>(`/orders/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

// ── Tables ──
export async function getTables(): Promise<Table[]> {
  return fetchAPI<Table[]>("/tables");
}

export async function updateTable(id: string, data: Partial<Table>): Promise<Table> {
  return fetchAPI<Table>("/tables", { method: "PATCH", body: JSON.stringify({ id, ...data }) });
}

// ── Reservations ──
export async function getReservations(): Promise<Reservation[]> {
  return fetchAPI<Reservation[]>("/reservations");
}

export async function createReservation(data: Omit<Reservation, "id" | "createdAt" | "tableNumber" | "zone" | "status">): Promise<Reservation> {
  return fetchAPI<Reservation>("/reservations", { method: "POST", body: JSON.stringify(data) });
}

export async function updateReservation(id: string, status: Reservation["status"]): Promise<Reservation> {
  return fetchAPI<Reservation>("/reservations", { method: "PATCH", body: JSON.stringify({ id, status }) });
}

// ── Service Requests ──
export async function getServiceRequests(): Promise<ServiceRequest[]> {
  return fetchAPI<ServiceRequest[]>("/service-requests");
}

export async function createServiceRequest(data: Omit<ServiceRequest, "id" | "status" | "createdAt">): Promise<ServiceRequest> {
  return fetchAPI<ServiceRequest>("/service-requests", { method: "POST", body: JSON.stringify(data) });
}

export async function updateServiceRequest(id: string, status: ServiceRequest["status"]): Promise<ServiceRequest> {
  return fetchAPI<ServiceRequest>("/service-requests", { method: "PATCH", body: JSON.stringify({ id, status }) });
}

// ── Users ──
export async function updateUserProfile(data: Partial<User>): Promise<User> {
  // Client side managed user state
  return data as User;
}

// ── Restaurant Info ──
export async function getRestaurantInfo(): Promise<typeof restaurant> {
  return fetchAPI<typeof restaurant>("/restaurant");
}

export async function updateRestaurantInfo(data: Partial<SiteSettings>): Promise<SiteSettings> {
  return fetchAPI<SiteSettings>("/restaurant", { method: "PATCH", body: JSON.stringify(data) });
}

// ── Admin Stats ──
export async function getDashboardStats(): Promise<DashboardStats> {
  return fetchAPI<DashboardStats>("/admin/stats");
}

// ── Promo Codes ──
export async function getPromoCodes(): Promise<PromoCode[]> {
  return fetchAPI<PromoCode[]>("/promo-codes");
}

export async function createPromoCode(data: PromoCode): Promise<PromoCode> {
  return fetchAPI<PromoCode>("/promo-codes", { method: "POST", body: JSON.stringify(data) });
}

export async function updatePromoCode(code: string, data: Partial<PromoCode>): Promise<PromoCode> {
  return fetchAPI<PromoCode>("/promo-codes", { method: "PATCH", body: JSON.stringify({ code, ...data }) });
}

export async function deletePromoCode(code: string): Promise<void> {
  await fetchAPI<void>(`/promo-codes?code=${encodeURIComponent(code)}`, { method: "DELETE" });
}

// ── Shared Data (static) ──
export { restaurant, experiences, galleryImages, testimonials, loyaltyTiers, liveKitchen, chefPick, menu, promoCodes };
