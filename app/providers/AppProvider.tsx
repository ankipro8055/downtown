"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import {
  type Address,
  type AppNotification,
  type CartItem,
  type Order,
  type OrderMode,
  type Reservation,
  type ServiceRequest,
  type Table,
  type User,
} from "@/app/types";
import {
  sampleUser,
} from "@/app/lib/initial-state";
import {
  getTables,
  getOrders,
  getReservations,
  getServiceRequests,
  createOrder,
  updateOrder,
  updateTable,
  createReservation,
  updateReservation,
  createServiceRequest,
  updateServiceRequest,
} from "@/app/lib/api";

type Stored = {
  cart: { items: CartItem[]; mode: OrderMode; tableId?: string; addressId?: string; scheduledFor?: string; tip: number; promoCode?: string; specialInstructions?: string };
  user: User;
  reservations: Reservation[];
  orders: Order[];
  tables: Table[];
  serviceRequests: ServiceRequest[];
  notifications: AppNotification[];
  activeTableSession: { tableId: string; orderId: string } | null;
};

const STORAGE_KEY = "downtown-pizza-state-v1";
const defaultStored: Stored = {
  cart: { items: [], mode: "delivery", tip: 0 },
  user: sampleUser,
  reservations: [],
  orders: [],
  tables: [],
  serviceRequests: [],
  notifications: [],
  activeTableSession: null,
};

type Ctx = {
  state: Stored;
  // cart
  addToCart: (item: CartItem, mode?: OrderMode) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, qty: number) => void;
  setCartMode: (mode: OrderMode) => void;
  clearCart: () => void;
  applyPromo: (code?: string) => void;
  setCartAddress: (id: string) => void;
  setCartTip: (n: number) => void;
  setCartInstructions: (s: string) => void;
  setCartScheduled: (iso: string | undefined) => void;
  // user
  setUser: (u: Partial<User>) => void;
  addLoyaltyPoints: (n: number) => void;
  addAddress: (a: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;
  // tables
  reserveTable: (tableId: string, info: { name: string; email: string; phone: string; date: string; time: string; party: number; occasion?: string; notes?: string }) => Promise<Reservation | null>;
  releaseTable: (tableId: string) => Promise<void>;
  occupyTable: (tableId: string) => Promise<void>;
  setTableStatus: (tableId: string, data: { status: Table["status"]; occupiedBy?: string; reservedName?: string; reservedParty?: number; reservedFor?: string }) => Promise<void>;
  // reservations
  addReservation: (r: Reservation) => void;
  cancelReservation: (id: string) => Promise<void>;
  // orders
  placeOrder: (order: Omit<Order, "id" | "timeline" | "placedAt" | "estimatedTime" | "status">) => Promise<Order>;
  advanceOrder: (orderId: string) => Promise<void>;
  // service
  requestService: (req: Omit<ServiceRequest, "id" | "status" | "createdAt">) => Promise<void>;
  resolveService: (id: string) => Promise<void>;
  // session
  startTableSession: (tableId: string, orderId: string) => void;
  endTableSession: () => void;
  // notifications
  markNotificationRead: (id: string) => Promise<void>;
  unreadCount: number;
};

const AppContext = createContext<Ctx | null>(null);

const loadStoredUser = (): User => {
  if (typeof window === "undefined") return sampleUser;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleUser;
    const parsed = JSON.parse(raw) as Partial<Stored>;
    return parsed.user || sampleUser;
  } catch {
    return sampleUser;
  }
};

const saveStoredUser = (user: User) => {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, user }));
  } catch {
    /* quota */
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(defaultStored);
  const [hydrated, setHydrated] = useState(false);

  const { data: session } = useSession();

  // Load initial backend data & user profile
  useEffect(() => {
    async function init() {
      const user = loadStoredUser();
      try {
        const [tables, orders, reservations, serviceRequests] = await Promise.all([
          getTables(),
          getOrders(),
          getReservations(),
          getServiceRequests(),
        ]);
        let notifications: AppNotification[] = [];
        try {
          const res = await fetch("/api/notifications?unread=true");
          if (res.ok) notifications = await res.json();
        } catch { /* ignore */ }
        setState({
          cart: { items: [], mode: "delivery", tip: 0 },
          user,
          tables,
          orders,
          reservations,
          serviceRequests,
          notifications,
          activeTableSession: null,
        });
      } catch (error) {
        console.error("Failed to load initial full-stack data", error);
        setState(s => ({ ...s, user }));
      }
      setHydrated(true);
    }
    init();
  }, []);

  // Sync session user with app state
  useEffect(() => {
    if (!hydrated) return;
    if (!session?.user?.email) return;

    const currentEmail = state.user.email?.toLowerCase();
    const sessionEmail = (session.user.email as string).toLowerCase();
    if (currentEmail === sessionEmail) return;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const profile: User = await res.json();
          setState((s) => ({ ...s, user: profile }));
          saveStoredUser(profile);
        }
      } catch (e) {
        console.warn("Failed to fetch user profile:", e);
      }
    }
    fetchProfile();
  }, [hydrated, session, state.user.email]);

  // Save user profile changes locally
  useEffect(() => {
    if (hydrated) {
      saveStoredUser(state.user);
    }
  }, [state.user, hydrated]);

  // Polling Sync to keep dashboard/views real-time
  useEffect(() => {
    if (!hydrated) return;
    let prevOrderCount = 0;
    const interval = setInterval(async () => {
      try {
        const [tables, orders, reservations, serviceRequests] = await Promise.all([
          getTables(),
          getOrders(),
          getReservations(),
          getServiceRequests(),
        ]);

        if (orders.length > prevOrderCount) {
          if (prevOrderCount > 0) {
            try {
              const stored = localStorage.getItem("ringtone-settings");
              const settings = stored ? JSON.parse(stored) : null;
              const lib = JSON.parse(localStorage.getItem("ringtone-library") || "[]");
              if (settings?.selectedNotif) {
                const ringtone = lib.find((r: any) => r.id === settings.selectedNotif);
                if (ringtone) {
                  const vol = settings.volume === "high" ? 1 : settings.volume === "low" ? 0.3 : 0.6;
                  if (ringtone.data && (ringtone.data.startsWith("data:") || ringtone.data.startsWith("/"))) {
                    try {
                      const active = (window as any).activeRingtoneAudio;
                      if (active) {
                        active.pause();
                        active.currentTime = 0;
                      }
                    } catch {}
                    const audio = new Audio(ringtone.data);
                    audio.volume = vol;
                    (window as any).activeRingtoneAudio = audio;
                    audio.play().catch(() => {});
                  } else {
                    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    const t = ctx.currentTime;
                    osc.frequency.value = 880; osc.type = "sine"; gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5); osc.start(t); osc.stop(t + 0.5);
                  }
                }
              }
            } catch (e) {
              console.warn("Failed to play order ringtone:", e);
            }
          }
          prevOrderCount = orders.length;
        }

        setState((s) => ({ ...s, tables, orders, reservations, serviceRequests }));
      } catch (error) {
        console.warn("Failed to sync backend state:", error);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [hydrated]);

  // Poll notifications for logged-in users
  useEffect(() => {
    if (!hydrated || !session?.user) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/notifications?unread=true");
        if (res.ok) {
          const notifs: AppNotification[] = await res.json();
          setState((s) => ({ ...s, notifications: notifs }));
        }
      } catch { /* ignore */ }
    }, 5000);
    return () => clearInterval(interval);
  }, [hydrated, session]);



  const addToCart = useCallback(
    (item: CartItem, mode?: OrderMode) => {
      setState((s) => {
        const key = (i: CartItem) => i.dishId + "|" + JSON.stringify(i.customizations?.map((c) => ({ optionId: c.optionId, selectedIds: [...c.selectedIds].sort() })) ?? []);
        const itemKey = key(item);
        const existing = s.cart.items.find((i) => key(i) === itemKey);
        const items = existing
          ? s.cart.items.map((i) =>
              key(i) === itemKey
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          : [...s.cart.items, { ...item, cartId: item.cartId || `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }];
        return {
          ...s,
          cart: { ...s.cart, items, mode: mode ?? s.cart.mode },
        };
      });
    },
    []
  );

  const removeFromCart = useCallback((cartId: string) => {
    setState((s) => ({
      ...s,
      cart: { ...s.cart, items: s.cart.items.filter((i) => i.cartId !== cartId) },
    }));
  }, []);

  const updateQuantity = useCallback((cartId: string, qty: number) => {
    setState((s) => ({
      ...s,
      cart: {
        ...s.cart,
        items:
          qty <= 0
            ? s.cart.items.filter((i) => i.cartId !== cartId)
            : s.cart.items.map((i) => (i.cartId === cartId ? { ...i, quantity: qty } : i)),
      },
    }));
  }, []);

  const setCartMode = useCallback((mode: OrderMode) => {
    setState((s) => ({ ...s, cart: { ...s.cart, mode } }));
  }, []);

  const clearCart = useCallback(() => {
    setState((s) => ({
      ...s,
      cart: { items: [], mode: s.cart.mode, tip: 0, promoCode: undefined, addressId: undefined, tableId: undefined, scheduledFor: undefined, specialInstructions: undefined },
    }));
  }, []);

  const applyPromo = useCallback((code?: string) => {
    setState((s) => ({ ...s, cart: { ...s.cart, promoCode: code } }));
  }, []);

  const setCartAddress = useCallback((id: string) => {
    setState((s) => ({ ...s, cart: { ...s.cart, addressId: id } }));
  }, []);

  const setCartTip = useCallback((n: number) => {
    setState((s) => ({ ...s, cart: { ...s.cart, tip: n } }));
  }, []);

  const setCartInstructions = useCallback((s: string) => {
    setState((st) => ({ ...st, cart: { ...st.cart, specialInstructions: s } }));
  }, []);

  const setCartScheduled = useCallback((iso: string | undefined) => {
    setState((s) => ({ ...s, cart: { ...s.cart, scheduledFor: iso } }));
  }, []);

  const setUser = useCallback((u: Partial<User>) => {
    setState((s) => ({ ...s, user: { ...s.user, ...u } }));
  }, []);

  const addLoyaltyPoints = useCallback((n: number) => {
    setState((s) => {
      const newPoints = s.user.loyaltyPoints + n;
      let tier: User["loyaltyTier"] = s.user.loyaltyTier;
      if (newPoints >= 5000) tier = "platinum";
      else if (newPoints >= 2000) tier = "gold";
      else tier = "silver";
      return { ...s, user: { ...s.user, loyaltyPoints: newPoints, loyaltyTier: tier } };
    });
  }, []);

  const addAddress = useCallback((a: Omit<Address, "id">) => {
    setState((s) => ({
      ...s,
      user: {
        ...s.user,
        addresses: [
          ...s.user.addresses.map((x) => ({ ...x, isDefault: false })),
          { ...a, id: `a-${Date.now()}`, isDefault: true },
        ],
      },
    }));
  }, []);

  const removeAddress = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      user: { ...s.user, addresses: s.user.addresses.filter((a) => a.id !== id) },
    }));
  }, []);

  const reserveTable = useCallback<Ctx["reserveTable"]>(async (tableId, info) => {
    try {
      const res = await createReservation({
        customerName: info.name,
        customerEmail: info.email,
        customerPhone: info.phone,
        date: info.date,
        time: info.time,
        party: info.party,
        tableId,
        occasion: info.occasion,
        specialRequests: info.notes,
      });

      // Fetch fresh tables and reservations
      const [freshTables, freshReservations] = await Promise.all([getTables(), getReservations()]);
      setState((s) => ({ ...s, tables: freshTables, reservations: freshReservations }));
      return res;
    } catch (e) {
      console.error("Reserve table API call failed:", e);
      return null;
    }
  }, []);

  const releaseTable = useCallback<Ctx["releaseTable"]>(async (tableId) => {
    try {
      await updateTable(tableId, { status: "free" });
      const freshTables = await getTables();
      setState((s) => ({ ...s, tables: freshTables }));
    } catch (e) {
      console.error("Release table API call failed:", e);
    }
  }, []);

  const occupyTable = useCallback<Ctx["occupyTable"]>(async (tableId) => {
    try {
      await updateTable(tableId, { status: "occupied", occupiedBy: state.user.name });
      const freshTables = await getTables();
      setState((s) => ({ ...s, tables: freshTables }));
    } catch (e) {
      console.error("Occupy table API call failed:", e);
    }
  }, []);

  const setTableStatus = useCallback<Ctx["setTableStatus"]>(async (tableId, data) => {
    try {
      await updateTable(tableId, data);
      const freshTables = await getTables();
      setState((s) => ({ ...s, tables: freshTables }));
    } catch (e) {
      console.error("Set table status failed:", e);
    }
  }, []);

  const addReservation = useCallback((r: Reservation) => {
    setState((s) => ({ ...s, reservations: [...s.reservations, r] }));
  }, []);

  const cancelReservation = useCallback<Ctx["cancelReservation"]>(async (id) => {
    try {
      await updateReservation(id, "cancelled");
      const [freshTables, freshReservations] = await Promise.all([getTables(), getReservations()]);
      setState((s) => ({ ...s, tables: freshTables, reservations: freshReservations }));
    } catch (e) {
      console.error("Cancel reservation API call failed:", e);
    }
  }, []);

  const placeOrder = useCallback<Ctx["placeOrder"]>(
    async (order) => {
      try {
        const res = await createOrder(order);
        // Refresh tables and orders
        const [freshTables, freshOrders] = await Promise.all([getTables(), getOrders()]);
        setState((s) => ({
          ...s,
          orders: freshOrders,
          tables: freshTables,
          user: { ...s.user, visits: s.user.visits + (order.type === "dine-in" ? 1 : 0), totalSpend: s.user.totalSpend + order.total },
        }));
        return res;
      } catch (e) {
        console.error("Place order API call failed:", e);
        throw e;
      }
    },
    [state.user]
  );

  const advanceOrder = useCallback<Ctx["advanceOrder"]>(async (orderId) => {
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;
    const flow: Order["status"][] = order.type === "dine-in" ? ["placed", "confirmed", "preparing", "ready", "served"] : ["placed", "confirmed", "preparing", "ready", "on-the-way", "delivered"];
    const idx = flow.indexOf(order.status);
    if (idx !== -1 && idx < flow.length - 1) {
      const next = flow[idx + 1];
      try {
        await updateOrder(orderId, { status: next });
        const freshOrders = await getOrders();
        setState((s) => ({ ...s, orders: freshOrders }));
      } catch (e) {
        console.error("Advance order API call failed:", e);
      }
    }
  }, [state.orders]);

  const requestService = useCallback<Ctx["requestService"]>(async (req) => {
    try {
      await createServiceRequest(req);
      const freshReqs = await getServiceRequests();
      setState((s) => ({ ...s, serviceRequests: freshReqs }));
    } catch (e) {
      console.error("Request service API call failed:", e);
    }
  }, []);

  const resolveService = useCallback<Ctx["resolveService"]>(async (id) => {
    try {
      await updateServiceRequest(id, "resolved");
      const freshReqs = await getServiceRequests();
      setState((s) => ({ ...s, serviceRequests: freshReqs }));
    } catch (e) {
      console.error("Resolve service API call failed:", e);
    }
  }, []);

  const startTableSession = useCallback((tableId: string, orderId: string) => {
    setState((s) => ({ ...s, activeTableSession: { tableId, orderId } }));
  }, []);

  const endTableSession = useCallback(() => {
    setState((s) => ({ ...s, activeTableSession: null }));
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, read: true }),
      });
      setState((s) => ({
        ...s,
        notifications: s.notifications.filter((n) => n.id !== id),
      }));
    } catch { /* ignore */ }
  }, []);

  const unreadCount = state.notifications.length;

  const value: Ctx = {
    state,
    addToCart,
    removeFromCart,
    updateQuantity,
    setCartMode,
    clearCart,
    applyPromo,
    setCartAddress,
    setCartTip,
    setCartInstructions,
    setCartScheduled,
    setUser,
    addLoyaltyPoints,
    addAddress,
    removeAddress,
    reserveTable,
    releaseTable,
    occupyTable,
    setTableStatus,
    addReservation,
    cancelReservation,
    placeOrder,
    advanceOrder,
    requestService,
    resolveService,
    startTableSession,
    endTableSession,
    markNotificationRead,
    unreadCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function useCartTotals() {
  const { state } = useApp();
  return useMemo(() => {
    const subtotal = state.cart.items.reduce((acc, it) => acc + it.price * it.quantity, 0);
    const promo = state.cart.promoCode;
    let discount = 0;
    if (promo === "EMBER10") discount = Math.round(subtotal * 0.1);
    else if (promo === "GOLD25" && subtotal >= 100) discount = 25;
    else if (promo === "WEEKEND") discount = Math.round(subtotal * 0.15);
    const deliveryFee = state.cart.mode === "delivery" ? (subtotal > 80 ? 0 : 6) : 0;
    const tip = state.cart.tip;
    const total = Math.max(0, subtotal - discount + deliveryFee + tip);
    return { subtotal, discount, deliveryFee, tip, total };
  }, [state.cart]);
}
