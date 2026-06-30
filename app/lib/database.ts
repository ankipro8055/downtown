import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { menu, restaurant } from "@/app/lib/data";
import {
  initialTables, sampleOrder, sampleDineInOrder, sampleReservation,
  promoCodes, defaultAdmin, defaultUserProfile, sampleOffers, sampleGallery,
} from "@/app/lib/initial-state";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "app/lib");
const DB_PATH = path.join(DATA_DIR, "data.db");
const JSON_PATH = path.join(DATA_DIR, "db.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let _db: Database.Database | null = null;
let _migrated = false;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
    migrateFromJson(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu (
      id TEXT PRIMARY KEY, category TEXT NOT NULL, name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '', price REAL NOT NULL,
      image TEXT NOT NULL DEFAULT '', isVeg INTEGER NOT NULL DEFAULT 0,
      isAvailable INTEGER NOT NULL DEFAULT 1, isChefPick INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 0, ratingCount INTEGER NOT NULL DEFAULT 0,
      isNew INTEGER NOT NULL DEFAULT 0, tags TEXT NOT NULL DEFAULT '[]',
      customizations TEXT NOT NULL DEFAULT '[]', "order" INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS restaurant_tables (
      id TEXT PRIMARY KEY, number INTEGER NOT NULL, capacity INTEGER NOT NULL,
      zone TEXT NOT NULL, shape TEXT NOT NULL DEFAULT 'square',
      x REAL NOT NULL DEFAULT 0, y REAL NOT NULL DEFAULT 0,
      width REAL NOT NULL DEFAULT 10, height REAL NOT NULL DEFAULT 8,
      status TEXT NOT NULL DEFAULT 'free', occupiedBy TEXT,
      reservedFor TEXT, reservedName TEXT, reservedParty INTEGER,
      reservedAt TEXT, ambience TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, type TEXT NOT NULL, customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL DEFAULT '', customerEmail TEXT, userId TEXT,
      items TEXT NOT NULL DEFAULT '[]', subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0, deliveryFee REAL NOT NULL DEFAULT 0,
      tip REAL NOT NULL DEFAULT 0, total REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'placed', timeline TEXT NOT NULL DEFAULT '[]',
      tableId TEXT, tableNumber TEXT, address TEXT,
      specialInstructions TEXT, paymentMethod TEXT NOT NULL DEFAULT 'cash',
      paymentStatus TEXT DEFAULT 'pending', razorpayOrderId TEXT,
      razorpayPaymentId TEXT, adminNotes TEXT, priority INTEGER NOT NULL DEFAULT 0,
      placedAt TEXT NOT NULL, estimatedTime TEXT NOT NULL,
      driverName TEXT, driverLocation TEXT
    );
    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY, customerName TEXT NOT NULL, customerEmail TEXT NOT NULL,
      customerPhone TEXT NOT NULL DEFAULT '', date TEXT NOT NULL, time TEXT NOT NULL,
      party INTEGER NOT NULL, tableId TEXT NOT NULL, tableNumber INTEGER NOT NULL,
      zone TEXT NOT NULL, occasion TEXT, specialRequests TEXT,
      status TEXT NOT NULL DEFAULT 'confirmed', preOrderedItems TEXT,
      createdAt TEXT NOT NULL, userId TEXT
    );
    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY, tableId TEXT NOT NULL, type TEXT NOT NULL,
      message TEXT, status TEXT NOT NULL DEFAULT 'pending', createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY, type TEXT NOT NULL, value REAL NOT NULL,
      minSpend REAL, description TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '', passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer', createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_profiles (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '', loyaltyTier TEXT NOT NULL DEFAULT 'silver',
      loyaltyPoints INTEGER NOT NULL DEFAULT 0, totalSpend REAL NOT NULL DEFAULT 0,
      visits INTEGER NOT NULL DEFAULT 0, vipUnlocked INTEGER NOT NULL DEFAULT 0,
      memberSince TEXT NOT NULL, birthday TEXT,
      addresses TEXT NOT NULL DEFAULT '[]', preferences TEXT NOT NULL DEFAULT '{}',
      role TEXT NOT NULL DEFAULT 'customer'
    );
    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      discount TEXT NOT NULL DEFAULT '', image TEXT, validFrom TEXT NOT NULL,
      validTo TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
      terms TEXT, "order" INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY, url TEXT NOT NULL, caption TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'food', featured INTEGER NOT NULL DEFAULT 0,
      "order" INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY, userId TEXT NOT NULL, userName TEXT NOT NULL,
      orderId TEXT NOT NULL, rating INTEGER NOT NULL, comment TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY, type TEXT NOT NULL, message TEXT NOT NULL,
      orderId TEXT, "read" INTEGER NOT NULL DEFAULT 0, createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS otps (
      id TEXT PRIMARY KEY, identifier TEXT NOT NULL, otp TEXT NOT NULL,
      type TEXT NOT NULL, expiresAt TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0, createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rate_limits (
      identifier TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
      resetAt TEXT NOT NULL, PRIMARY KEY (identifier)
    );
  `);
}

function migrateFromJson(db: Database.Database) {
  if (_migrated) return;
  _migrated = true;

  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get() as any;
  if (userCount.c > 0) return;

  console.log("Migrating db.json → SQLite...");
  let json: any = {};
  if (fs.existsSync(JSON_PATH)) {
    try { json = JSON.parse(fs.readFileSync(JSON_PATH, "utf-8")); }
    catch { console.warn("db.json parse failed, using seed data"); }
  }

  const insert = (table: string, rows: any[]) => {
    if (!rows || rows.length === 0) return;
    const cols = Object.keys(rows[0]);
    const stmt = db.prepare(`INSERT OR IGNORE INTO ${table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`);
    const tx = db.transaction(() => {
      for (const row of rows) stmt.run(...cols.map((c) => {
        const v = row[c];
        return typeof v === "object" && v !== null ? JSON.stringify(v) : v;
      }));
    });
    tx();
  };

  if (json.menu?.length) insert("menu", json.menu);
  else insert("menu", menu);
  if (json.tables?.length) insert("restaurant_tables", json.tables);
  else insert("restaurant_tables", initialTables);
  if (json.orders?.length) insert("orders", json.orders);
  else insert("orders", [sampleOrder, sampleDineInOrder]);
  if (json.reservations?.length) insert("reservations", json.reservations);
  else insert("reservations", [sampleReservation]);
  if (json.serviceRequests?.length) insert("service_requests", json.serviceRequests);
  if (json.promoCodes?.length) insert("promo_codes", json.promoCodes);
  else insert("promo_codes", promoCodes);
  if (json.users?.length) insert("users", json.users);
  else insert("users", [defaultAdmin]);
  if (json.userProfiles?.length) insert("user_profiles", json.userProfiles);
  else insert("user_profiles", [defaultUserProfile]);
  if (json.offers?.length) insert("offers", json.offers);
  else insert("offers", sampleOffers);
  if (json.gallery?.length) insert("gallery", json.gallery);
  else insert("gallery", sampleGallery);
  if (json.reviews?.length) insert("reviews", json.reviews);

  // Site settings
  const upsertSetting = db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)");
  if (json.restaurant) {
    for (const [k, v] of Object.entries(json.restaurant)) {
      upsertSetting.run(`restaurant.${k}`, typeof v === "object" ? JSON.stringify(v) : String(v));
    }
  } else {
    for (const [k, v] of Object.entries(restaurant)) {
      upsertSetting.run(`restaurant.${k}`, typeof v === "object" ? JSON.stringify(v) : String(v));
    }
  }

  if (json.notifications?.length) insert("notifications", json.notifications);
  console.log("Migration complete.");
}

export function closeDb() {
  if (_db) { _db.close(); _db = null; }
}

// ── Generic helpers ──

function all<T = any>(table: string): T[] {
  return getDb().prepare(`SELECT * FROM ${table}`).all() as T[];
}

function byId<T = any>(table: string, id: string): T | undefined {
  return getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as T | undefined;
}

function insert(table: string, data: any) {
  const cols = Object.keys(data);
  const vals = cols.map((c) => {
    const v = data[c];
    return typeof v === "object" && v !== null ? JSON.stringify(v) : v;
  });
  getDb().prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).run(...vals);
}

function update(table: string, id: string, data: any) {
  const cols = Object.keys(data);
  const vals = cols.map((c) => {
    const v = data[c];
    return typeof v === "object" && v !== null ? JSON.stringify(v) : v;
  });
  getDb().prepare(`UPDATE ${table} SET ${cols.map((c) => `${c}=?`).join(",")} WHERE id=?`).run(...vals, id);
}

function remove(table: string, id: string) {
  getDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
}

// ── Table-specific helpers ──

export const db = {
  // Menu
  getMenu: () => all<any>("menu"),
  getMenuItem: (id: string) => byId<any>("menu", id),
  upsertMenuItem: (item: any) => {
    const existing = byId<any>("menu", item.id);
    if (existing) update("menu", item.id, item);
    else insert("menu", item);
  },
  deleteMenuItem: (id: string) => remove("menu", id),

  // Orders
  getOrders: () => all<any>("orders"),
  getOrder: (id: string) => byId<any>("orders", id),
  createOrder: (order: any) => insert("orders", order),
  updateOrder: (id: string, data: any) => update("orders", id, data),

  // Tables
  getTables: () => all<any>("restaurant_tables"),
  getTable: (id: string) => byId<any>("restaurant_tables", id),
  updateTable: (id: string, data: any) => update("restaurant_tables", id, data),

  // Reservations
  getReservations: () => all<any>("reservations"),
  getReservation: (id: string) => byId<any>("reservations", id),
  createReservation: (r: any) => insert("reservations", r),
  updateReservation: (id: string, data: any) => update("reservations", id, data),

  // Service requests
  getServiceRequests: () => all<any>("service_requests"),
  createServiceRequest: (r: any) => insert("service_requests", r),
  updateServiceRequest: (id: string, data: any) => update("service_requests", id, data),

  // Promo codes
  getPromoCodes: () => all<any>("promo_codes"),
  upsertPromoCode: (p: any) => {
    const existing = getDb().prepare("SELECT code FROM promo_codes WHERE code = ?").get(p.code);
    if (existing) update("promo_codes", p.code, p);
    else insert("promo_codes", p);
  },
  deletePromoCode: (code: string) => remove("promo_codes", code),

  // Users
  getUsers: () => all<any>("users"),
  getUser: (id: string) => byId<any>("users", id),
  getUserByEmail: (email: string) => getDb().prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)").get(email) as any | undefined,
  createUser: (u: any) => insert("users", u),
  updateUser: (id: string, data: any) => update("users", id, data),
  deleteUser: (id: string) => remove("users", id),

  // User profiles
  getUserProfiles: () => all<any>("user_profiles"),
  getUserProfile: (id: string) => byId<any>("user_profiles", id),
  upsertUserProfile: (p: any) => {
    const existing = byId<any>("user_profiles", p.id);
    if (existing) update("user_profiles", p.id, p);
    else insert("user_profiles", p);
  },

  // Offers
  getOffers: () => all<any>("offers"),
  getOffer: (id: string) => byId<any>("offers", id),
  createOffer: (o: any) => insert("offers", o),
  updateOffer: (id: string, data: any) => update("offers", id, data),
  deleteOffer: (id: string) => remove("offers", id),

  // Gallery
  getGallery: () => all<any>("gallery"),
  getGalleryImage: (id: string) => byId<any>("gallery", id),
  createGalleryImage: (img: any) => insert("gallery", img),
  updateGalleryImage: (id: string, data: any) => update("gallery", id, data),
  deleteGalleryImage: (id: string) => remove("gallery", id),

  // Reviews
  getReviews: () => all<any>("reviews"),
  createReview: (r: any) => insert("reviews", r),

  // Notifications
  getNotifications: (unreadOnly = false) => {
    const sql = unreadOnly
      ? "SELECT * FROM notifications WHERE \"read\" = 0 ORDER BY createdAt DESC"
      : "SELECT * FROM notifications ORDER BY createdAt DESC";
    return getDb().prepare(sql).all() as any[];
  },
  createNotification: (n: any) => insert("notifications", n),
  markNotificationRead: (id: string) => update("notifications", id, { read: 1 }),

  // OTPs
  createOTP: (otp: { id: string; identifier: string; otp: string; type: string; expiresAt: string; verified: number; createdAt: string }) => insert("otps", otp),
  getOTP: (identifier: string, otp: string) =>
    getDb().prepare("SELECT * FROM otps WHERE identifier = ? AND otp = ? AND verified = 0 AND expiresAt > ? ORDER BY createdAt DESC LIMIT 1").get(identifier, otp, new Date().toISOString()) as any | undefined,
  verifyOTP: (id: string) => update("otps", id, { verified: 1 }),
  deleteExpiredOTPs: () => getDb().prepare("DELETE FROM otps WHERE expiresAt < ?").run(new Date().toISOString()),

  // Rate limits
  getRateLimit: (identifier: string) =>
    getDb().prepare("SELECT * FROM rate_limits WHERE identifier = ?").get(identifier) as any | undefined,
  upsertRateLimit: (identifier: string, count: number, resetAt: string) => {
    getDb().prepare("INSERT OR REPLACE INTO rate_limits (identifier, count, resetAt) VALUES (?, ?, ?)").run(identifier, count, resetAt);
  },
  incrementRateLimit: (identifier: string) => {
    getDb().prepare("UPDATE rate_limits SET count = count + 1 WHERE identifier = ?").run(identifier);
  },
  deleteRateLimit: (identifier: string) => remove("rate_limits", identifier),

  // Site settings
  getSetting: (key: string) => {
    const row = getDb().prepare("SELECT value FROM site_settings WHERE key = ?").get(key) as any | undefined;
    if (!row) return null;
    try { return JSON.parse(row.value); } catch { return row.value; }
  },
  setSetting: (key: string, value: any) => {
    getDb().prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)").run(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  },
  getRestaurantSettings: () => {
    const rows = getDb().prepare("SELECT key, value FROM site_settings WHERE key LIKE 'restaurant.%'").all() as any[];
    const settings: any = {};
    for (const row of rows) {
      const k = row.key.replace("restaurant.", "");
      try { settings[k] = JSON.parse(row.value); } catch { settings[k] = row.value; }
    }
    return settings;
  },
};
