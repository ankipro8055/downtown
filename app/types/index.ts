export type Address = {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  instructions?: string;
  isDefault?: boolean;
};

// ── Authentication ──

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "customer" | "admin";
  createdAt: string;
};

// ── Customization System ──

export type CustomizationOptionDef = {
  id: string;
  name: string;
  type: "radio" | "checkbox" | "select" | "number";
  required: boolean;
  maxSelect?: number;
  options: {
    id: string;
    name: string;
    price: number;
    description?: string;
  }[];
};

export type DishCustomization = {
  optionId: string;
  selectedIds: string[];
  quantity?: number;
};

export type CartItem = {
  cartId?: string;
  dishId: string;
  name: string;
  price: number;
  basePrice: number;
  image: string;
  quantity: number;
  notes?: string;
  modifiers?: string[];
  customizations?: DishCustomization[];
  customizationSummary?: string;
  customizationExtra?: number;
};

export type OrderMode = "delivery" | "dine-in" | "pickup" | "reservation";

export type PromoCode = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend?: number;
  description: string;
};

export type Table = {
  id: string;
  number: number | string;
  capacity: number;
  zone: "rooftop" | "candlelight" | "private" | "live-music" | "main";
  shape: "round" | "square" | "long";
  column?: 1 | 2 | 3;
  section?: "A" | "B" | "C";
  x: number;
  y: number;
  width: number;
  height: number;
  status: "free" | "reserved" | "occupied" | "soon";
  reservedFor?: string;
  reservedName?: string;
  reservedParty?: number;
  reservedAt?: string;
  occupiedBy?: string;
  ambience: string[];
};

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "served"
  | "on-the-way"
  | "delivered"
  | "cancelled";

export type OrderEvent = {
  status: OrderStatus;
  time: string;
  message: string;
};

export type Order = {
  id: string;
  type: OrderMode;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  userId?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tip: number;
  total: number;
  status: OrderStatus;
  timeline: OrderEvent[];
  tableId?: string;
  tableNumber?: number | string;
  address?: Address;
  scheduledFor?: string;
  placedAt: string;
  estimatedTime: string;
  driverLocation?: { lat: number; lng: number };
  driverName?: string;
  specialInstructions?: string;
  paymentMethod: "card" | "cash" | "apple-pay" | "razorpay";
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  adminNotes?: string;
  priority?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyaltyTier: "silver" | "gold" | "platinum";
  loyaltyPoints: number;
  totalSpend: number;
  visits: number;
  addresses: Address[];
  preferences: {
    dietary: string[];
    favoriteItems: string[];
    allergies: string[];
  };
  vipUnlocked: boolean;
  memberSince: string;
  birthday?: string;
  role?: "customer" | "admin";
};

export type Reservation = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  time: string;
  party: number;
  tableId: string;
  tableNumber: number;
  zone: Table["zone"];
  occasion?: string;
  specialRequests?: string;
  status: "confirmed" | "seated" | "completed" | "cancelled";
  preOrderedItems?: CartItem[];
  createdAt: string;
  userId?: string;
};

export type ServiceRequest = {
  id: string;
  tableId: string;
  type: "waiter" | "bill" | "refill" | "recommendation" | "issue";
  message?: string;
  status: "pending" | "acknowledged" | "resolved";
  createdAt: string;
};

// ── Offers ──

export type Offer = {
  id: string;
  title: string;
  description: string;
  discount: string;
  image?: string;
  validFrom: string;
  validTo: string;
  active: boolean;
  terms?: string;
  order: number;
};

// ── Gallery ──

export type GalleryImage = {
  id: string;
  url: string;
  caption: string;
  category: "food" | "ambience" | "events" | "kitchen";
  featured: boolean;
  order: number;
};

// ── Reviews ──

export type Review = {
  id: string;
  userId: string;
  userName: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
};

// ── Notifications ──

export type AppNotification = {
  id: string;
  type: "new-order" | "order-status" | "new-reservation" | "service-request" | "payment";
  message: string;
  orderId?: string;
  read: boolean;
  createdAt: string;
};

// ── Admin Types ──

export type SiteSettings = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  hours: {
    dinner: string;
    lounge: string;
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
  };
  social: {
    instagram: string;
    zomato: string;
  };
  offers: string[];
  deliveryFee: number;
  freeDeliveryThreshold: number;
  heroTitle?: string;
  heroSubtitle?: string;
  heroCta?: string;
  minOrderAmount?: number;
  ringtone?: {
    notification: string;
    waiterCall: string;
    volume: "low" | "medium" | "high";
    customNotification?: string;
    customWaiterCall?: string;
    customRingtones?: Array<{ id: string; name: string; data: string; builtin: boolean }>;
  };
};

export type DashboardStats = {
  totalOrders: number;
  revenue: number;
  activeOrders: number;
  totalCustomers: number;
  popularDishes: { name: string; count: number }[];
  ordersByDay: { date: string; count: number }[];
};
