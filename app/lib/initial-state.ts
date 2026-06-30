import type { Table, Order, Reservation, User, AuthUser, Offer, GalleryImage } from "@/app/types";

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

const isoOffset = (h: number, m: number = 0) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

// ── Default Admin User ──
export const defaultAdmin: AuthUser = {
  id: "u-admin-1",
  name: "Admin",
  email: "ankitkrverma429@gmail.com",
  phone: "+91 9470018603",
  passwordHash: "$2b$12$5HddSCcDKADpnchRfXOdbeTJRVIgg/K8/JyhP7v7V.J/0euMeX2bm",
  role: "admin",
  createdAt: "2022-01-01T00:00:00.000Z",
};

// ── Default Customer User Profile (linked to sample orders) ──
export const defaultUserProfile: User = {
  id: "u-admin-1",
  name: "Admin",
  email: "ankitkrverma429@gmail.com",
  phone: "+91 9470018603",
  loyaltyTier: "platinum",
  loyaltyPoints: 4200,
  totalSpend: 12840,
  visits: 42,
  vipUnlocked: true,
  memberSince: "2022-01-01",
  role: "admin",
  addresses: [
    {
      id: "a1",
      label: "Restaurant",
      line1: "2nd Floor, Pragati Tower, Khagaul Road",
      city: "Patna",
      postcode: "800001",
      isDefault: true,
    },
  ],
  preferences: {
    dietary: [],
    favoriteItems: ["v12-m", "nv6-m"],
    allergies: [],
  },
};

export const initialTables: Table[] = [
  // ════════════════════════════════════════════
  // COLUMN 1  — 2-seater tables
  // ════════════════════════════════════════════

  // Section A — 6 tables (2 cols × 3 rows)
  { id: "t-1",  number: 1,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 4,  y: 8,  width: 5, height: 5, status: "occupied", occupiedBy: "Couple · 7:00 PM", ambience: ["cozy"] },
  { id: "t-2",  number: 2,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 12, y: 8,  width: 5, height: 5, status: "free", ambience: ["window"] },
  { id: "t-3",  number: 3,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 4,  y: 16, width: 5, height: 5, status: "free", ambience: ["cozy"] },
  { id: "t-4",  number: 4,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 12, y: 16, width: 5, height: 5, status: "reserved", reservedFor: "7:30 PM", reservedName: "Priya", reservedParty: 2, reservedAt: isoOffset(19, 30), ambience: ["window"] },
  { id: "t-5",  number: 5,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 4,  y: 24, width: 5, height: 5, status: "free", ambience: ["cozy"] },
  { id: "t-6",  number: 6,  capacity: 2, zone: "main", shape: "round", column: 1, section: "A", x: 12, y: 24, width: 5, height: 5, status: "free", ambience: ["quiet"] },

  // Section B — 4 tables (2 cols × 2 rows)
  { id: "t-7",  number: 7,  capacity: 2, zone: "main", shape: "round", column: 1, section: "B", x: 4,  y: 35, width: 5, height: 5, status: "free", ambience: ["quiet"] },
  { id: "t-8",  number: 8,  capacity: 2, zone: "main", shape: "round", column: 1, section: "B", x: 12, y: 35, width: 5, height: 5, status: "occupied", occupiedBy: "Walk-in · 6:45 PM", ambience: ["cozy"] },
  { id: "t-9",  number: 9,  capacity: 2, zone: "main", shape: "round", column: 1, section: "B", x: 4,  y: 43, width: 5, height: 5, status: "free", ambience: ["quiet"] },
  { id: "t-10", number: 10, capacity: 2, zone: "main", shape: "round", column: 1, section: "B", x: 12, y: 43, width: 5, height: 5, status: "free", ambience: ["cozy"] },

  // ════════════════════════════════════════════
  // COLUMN 2  — 2-seater tables
  // ════════════════════════════════════════════

  // Section A — 8 tables (2 cols × 4 rows)
  { id: "t-11", number: 11, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 24, y: 8,  width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-12", number: 12, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 32, y: 8,  width: 5, height: 5, status: "occupied", occupiedBy: "Friends · 7:15 PM", ambience: ["center"] },
  { id: "t-13", number: 13, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 24, y: 16, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-14", number: 14, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 32, y: 16, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-15", number: 15, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 24, y: 24, width: 5, height: 5, status: "reserved", reservedFor: "8:00 PM", reservedName: "Rahul", reservedParty: 2, reservedAt: isoOffset(20), ambience: ["center"] },
  { id: "t-16", number: 16, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 32, y: 24, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-17", number: 17, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 24, y: 32, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-18", number: 18, capacity: 2, zone: "main", shape: "round", column: 2, section: "A", x: 32, y: 32, width: 5, height: 5, status: "soon", reservedFor: "8:30 PM", reservedName: "VIP Guest", reservedParty: 2, reservedAt: isoOffset(20, 30), ambience: ["center"] },

  // Section B — 6 tables (2 cols × 3 rows)
  { id: "t-19", number: 19, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 24, y: 43, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-20", number: 20, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 32, y: 43, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-21", number: 21, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 24, y: 51, width: 5, height: 5, status: "occupied", occupiedBy: "Date night · 7:00 PM", ambience: ["romantic"] },
  { id: "t-22", number: 22, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 32, y: 51, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-23", number: 23, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 24, y: 59, width: 5, height: 5, status: "free", ambience: ["center"] },
  { id: "t-24", number: 24, capacity: 2, zone: "main", shape: "round", column: 2, section: "B", x: 32, y: 59, width: 5, height: 5, status: "reserved", reservedFor: "9:00 PM", reservedName: "Birthday", reservedParty: 2, reservedAt: isoOffset(21), ambience: ["celebration"] },

  // ════════════════════════════════════════════
  // COLUMN 3  — 4-seater tables
  // ════════════════════════════════════════════

  // Section A — 4 tables (2 cols × 2 rows)
  { id: "t-25", number: 25, capacity: 4, zone: "main", shape: "square", column: 3, section: "A", x: 47, y: 8,  width: 7, height: 6, status: "free", ambience: ["family"] },
  { id: "t-26", number: 26, capacity: 4, zone: "main", shape: "square", column: 3, section: "A", x: 57, y: 8,  width: 7, height: 6, status: "occupied", occupiedBy: "Family · 6:30 PM", ambience: ["family"] },
  { id: "t-27", number: 27, capacity: 4, zone: "main", shape: "square", column: 3, section: "A", x: 47, y: 18, width: 7, height: 6, status: "free", ambience: ["family"] },
  { id: "t-28", number: 28, capacity: 4, zone: "main", shape: "square", column: 3, section: "A", x: 57, y: 18, width: 7, height: 6, status: "reserved", reservedFor: "8:00 PM", reservedName: "Corporate", reservedParty: 4, reservedAt: isoOffset(20), ambience: ["group"] },

  // Section B — 8 tables (2 cols × 4 rows)
  { id: "t-29", number: 29, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 47, y: 30, width: 7, height: 6, status: "free", ambience: ["center"] },
  { id: "t-30", number: 30, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 57, y: 30, width: 7, height: 6, status: "free", ambience: ["center"] },
  { id: "t-31", number: 31, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 47, y: 39, width: 7, height: 6, status: "occupied", occupiedBy: "Group · 7:30 PM", ambience: ["group"] },
  { id: "t-32", number: 32, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 57, y: 39, width: 7, height: 6, status: "free", ambience: ["center"] },
  { id: "t-33", number: 33, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 47, y: 48, width: 7, height: 6, status: "free", ambience: ["center"] },
  { id: "t-34", number: 34, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 57, y: 48, width: 7, height: 6, status: "soon", reservedFor: "9:00 PM", reservedName: "Anniversary", reservedParty: 4, reservedAt: isoOffset(21), ambience: ["romantic"] },
  { id: "t-35", number: 35, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 47, y: 57, width: 7, height: 6, status: "free", ambience: ["center"] },
  { id: "t-36", number: 36, capacity: 4, zone: "main", shape: "square", column: 3, section: "B", x: 57, y: 57, width: 7, height: 6, status: "free", ambience: ["center"] },

  // Section C — 4 tables (2 cols × 2 rows)
  { id: "t-37", number: 37, capacity: 4, zone: "main", shape: "square", column: 3, section: "C", x: 47, y: 68, width: 7, height: 6, status: "free", ambience: ["quiet"] },
  { id: "t-38", number: 38, capacity: 4, zone: "main", shape: "square", column: 3, section: "C", x: 57, y: 68, width: 7, height: 6, status: "occupied", occupiedBy: "Walk-in · 7:45 PM", ambience: ["quiet"] },
  { id: "t-39", number: 39, capacity: 4, zone: "main", shape: "square", column: 3, section: "C", x: 47, y: 77, width: 7, height: 6, status: "free", ambience: ["quiet"] },
  { id: "t-40", number: 40, capacity: 4, zone: "main", shape: "square", column: 3, section: "C", x: 57, y: 77, width: 7, height: 6, status: "free", ambience: ["window"] },
];

export const sampleOrder: Order = {
  id: "ORD-2847",
  type: "delivery",
  customerName: "Rahul Sharma",
  customerPhone: "+91 9876543210",
  items: [
    { dishId: "nv6-m", name: "Peri Peri Chicken (M)", price: 459, basePrice: 459, image: "/dishes/Peri Peri Chicken Pizza.JPG", quantity: 1 },
    { dishId: "bev1", name: "Oreo Shake", price: 139, basePrice: 139, image: "/dishes/oreo shake.JPG", quantity: 2 },
    { dishId: "a3", name: "Veg. Pocket", price: 59, basePrice: 59, image: "/dishes/Veg Pocket.JPG", quantity: 2 },
  ],
  subtotal: 656,
  discount: 66,
  deliveryFee: 0,
  tip: 30,
  total: 620,
  status: "on-the-way",
  timeline: [
    { status: "placed", time: "6:42 PM", message: "Order placed" },
    { status: "confirmed", time: "6:43 PM", message: "Confirmed by kitchen" },
    { status: "preparing", time: "6:45 PM", message: "Preparing your order" },
    { status: "ready", time: "7:18 PM", message: "Ready for dispatch" },
    { status: "on-the-way", time: "7:21 PM", message: "Delivery partner on the way" },
  ],
  address: {
    id: "a1",
    label: "Home",
    line1: "12, Gandhi Nagar",
    city: "Patna",
    postcode: "800001",
    isDefault: true,
  },
  placedAt: isoOffset(18, 42),
  estimatedTime: isoOffset(20, 0),
  driverLocation: { lat: 25.594, lng: 85.138 },
  driverName: "Vikram K.",
  paymentMethod: "card",
  paymentStatus: "paid",
};

export const sampleDineInOrder: Order = {
  id: "T-09",
  type: "dine-in",
  customerName: "Table 9",
  customerPhone: "",
  items: [
    { dishId: "v12-m", name: "Farmhouse (M)", price: 459, basePrice: 459, image: "/dishes/Farmhouse Pizza.JPG", quantity: 2 },
    { dishId: "p1-v", name: "Pasta White Sauce (Veg)", price: 149, basePrice: 149, image: "/dishes/Veg White Sauce Pasta.JPG", quantity: 1 },
    { dishId: "a5", name: "Cheese Garlic Bread", price: 119, basePrice: 119, image: "/dishes/Cheese Garlic Bread.JPG", quantity: 2 },
  ],
  subtotal: 1186,
  discount: 0,
  deliveryFee: 0,
  tip: 0,
  total: 1186,
  status: "preparing",
  timeline: [
    { status: "placed", time: "7:42 PM", message: "Order sent to kitchen" },
    { status: "confirmed", time: "7:42 PM", message: "Acknowledged" },
    { status: "preparing", time: "7:45 PM", message: "Preparing your order" },
  ],
  tableId: "t-25",
  tableNumber: 25,
  placedAt: isoOffset(19, 42),
  estimatedTime: isoOffset(20, 25),
  paymentMethod: "card",
  paymentStatus: "pending",
};

export const sampleReservation: Reservation = {
  id: "RES-3941",
  customerName: "Priya Singh",
  customerEmail: "priya@email.com",
  customerPhone: "+91 9876540099",
  date: tomorrow.toISOString().slice(0, 10),
  time: "8:00 PM",
  party: 2,
  tableId: "t-3",
  tableNumber: 3,
  zone: "main",
  occasion: "Anniversary",
  status: "confirmed",
  createdAt: isoOffset(15, 30),
};

export const sampleUser: User = {
  id: "u-1",
  name: "Rahul Sharma",
  email: "rahul@email.com",
  phone: "+91 9876543210",
  loyaltyTier: "gold",
  loyaltyPoints: 1240,
  totalSpend: 2840,
  visits: 9,
  vipUnlocked: true,
  memberSince: "2022-03-14",
  birthday: "1992-09-18",
  addresses: [
    {
      id: "a1",
      label: "Home",
      line1: "12, Gandhi Nagar",
      city: "Patna",
      postcode: "800001",
      isDefault: true,
    },
    {
      id: "a2",
      label: "Office",
      line1: "5th Floor, Pragati Tower",
      city: "Patna",
      postcode: "800005",
    },
  ],
  preferences: {
    dietary: ["non-vegetarian"],
    favoriteItems: ["nv6-m", "v12-m", "bev1"],
    allergies: ["shellfish"],
  },
};

export const promoCodes = [
  { code: "EMBER10", type: "percent" as const, value: 10, description: "10% off your first order" },
  { code: "GOLD25", type: "fixed" as const, value: 25, minSpend: 100, description: "₹25 off orders over ₹100 (Gold members)" },
  { code: "WEEKEND", type: "percent" as const, value: 15, description: "15% off weekend delivery" },
  { code: "WELCOME50", type: "fixed" as const, value: 50, minSpend: 300, description: "₹50 off your first order over ₹300" },
];

// ── Sample Offers ──

export const sampleOffers: Offer[] = [
  {
    id: "off-1",
    title: "Buy 2 Medium, Get 20% OFF",
    description: "Order any 2 medium pizzas and get a flat 20% discount on your total.",
    discount: "20% OFF",
    image: "/dishes/Farmhouse Pizza.JPG",
    validFrom: "2024-01-01",
    validTo: "2026-12-31",
    active: true,
    terms: "Valid on all medium pizzas. Cannot be combined with other offers.",
    order: 1,
  },
  {
    id: "off-2",
    title: "Buy Large, Get Medium FREE",
    description: "Buy any large pizza and get a medium pizza absolutely free!",
    discount: "BOGO",
    image: "/dishes/Peri Peri Chicken Pizza.JPG",
    validFrom: "2024-01-01",
    validTo: "2026-12-31",
    active: true,
    terms: "Free pizza of equal or lesser value. Dine-in and delivery.",
    order: 2,
  },
  {
    id: "off-3",
    title: "Weekday Lunch Special",
    description: "Flat 15% off on all orders placed between 11 AM – 3 PM, Monday to Friday.",
    discount: "15% OFF",
    image: "/dishes/Veg Fiesta Pizza.JPG",
    validFrom: "2024-01-01",
    validTo: "2026-12-31",
    active: true,
    terms: "Valid Monday–Friday, 11 AM – 3 PM only.",
    order: 3,
  },
  {
    id: "off-4",
    title: "Family Feast Bundle",
    description: "2 Large Pizzas + 1 Pasta + 4 Beverages at just ₹1499.",
    discount: "₹1499",
    image: "/dishes/Vegetarian Deluxe Pizza.JPG",
    validFrom: "2024-06-01",
    validTo: "2026-12-31",
    active: true,
    terms: "Select pizzas only. Add-ons charged extra.",
    order: 4,
  },
];

// ── Sample Gallery ──

export const sampleGallery: GalleryImage[] = [
  { id: "gal-1", url: "/dishes/Farmhouse Pizza.JPG", caption: "Our signature Farmhouse Pizza", category: "food", featured: true, order: 1 },
  { id: "gal-2", url: "/dishes/Peri Peri Chicken Pizza.JPG", caption: "Spicy Peri Peri Chicken", category: "food", featured: true, order: 2 },
  { id: "gal-3", url: "/dishes/Cheese Garlic Bread.JPG", caption: "Cheese Garlic Bread", category: "food", featured: false, order: 3 },
  { id: "gal-4", url: "/dishes/oreo shake.JPG", caption: "Oreo Shake", category: "food", featured: true, order: 4 },
  { id: "gal-5", url: "/dishes/Vegetarian Deluxe Pizza.JPG", caption: "Vegetarian Deluxe", category: "food", featured: false, order: 5 },
  { id: "gal-6", url: "/contact-info.jpg", caption: "Our cozy ambience", category: "ambience", featured: true, order: 6 },
];
