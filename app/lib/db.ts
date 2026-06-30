import fs from "fs/promises";
import fsSync from "fs";
import path from "path";
import { menu, restaurant } from "@/app/lib/data";
import { initialTables, sampleOrder, sampleDineInOrder, sampleReservation, promoCodes, defaultAdmin, defaultUserProfile, sampleOffers, sampleGallery } from "@/app/lib/initial-state";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "app/lib");
const dbPath = path.join(DATA_DIR, "db.json");

// Ensure data directory exists
if (!fsSync.existsSync(DATA_DIR)) {
  fsSync.mkdirSync(DATA_DIR, { recursive: true });
}

export async function readDb() {
  try {
    const data = await fs.readFile(dbPath, "utf-8");
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === "ENOENT") {
      const defaults = {
        menu, restaurant,
        tables: initialTables,
        orders: [sampleOrder, sampleDineInOrder],
        reservations: [sampleReservation],
        serviceRequests: [],
        promoCodes,
        users: [defaultAdmin],
        userProfiles: [defaultUserProfile],
        offers: sampleOffers,
        gallery: sampleGallery,
        reviews: [],
        notifications: [],
      };
      await fs.writeFile(dbPath, JSON.stringify(defaults, null, 2), "utf-8");
      return defaults;
    }
    throw error;
  }
}

export async function writeDb(data: any) {
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2), "utf-8");
}
