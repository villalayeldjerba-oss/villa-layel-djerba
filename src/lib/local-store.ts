import fs from "fs/promises";
import path from "path";
import { VILLA_CONFIG, VillaPricing } from "./villa-config";

export interface BlockedDateEntry {
  date: string; // YYYY-MM-DD
  source: "owner" | "booking" | "google_calendar";
  note?: string;
  bookingId?: string;
  updatedAt: string;
}

export interface BookingRequest {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  nights: number;
  estimatedTotalEur: number;
  message?: string;
  status: "pending" | "confirmed" | "declined";
  paymentMethod: "on_site";
  language: string;
  ownerNote?: string;
  createdAt: string;
  updatedAt?: string;
}

interface LocalStoreData {
  blockedDates: Record<string, BlockedDateEntry>;
  bookings: BookingRequest[];
  pricing: VillaPricing;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");

function getSeedData(): LocalStoreData {
  // Seed a few realistic upcoming blocked dates so the calendar immediately feels alive
  const today = new Date();
  const makeFutureDate = (daysAhead: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().slice(0, 10);
  };

  const blockedDates: Record<string, BlockedDateEntry> = {};
  const seedOffsets = [
    { start: 6, len: 4, source: "booking" as const, note: "Séjour confirmé (Famille Ben Ali)" },
    { start: 18, len: 3, source: "owner" as const, note: "Entretien jardin & piscine" },
    { start: 29, len: 5, source: "google_calendar" as const, note: "Bloqué via Google Calendar" },
  ];

  for (const block of seedOffsets) {
    for (let i = 0; i < block.len; i++) {
      const key = makeFutureDate(block.start + i);
      blockedDates[key] = {
        date: key,
        source: block.source,
        note: block.note,
        updatedAt: new Date().toISOString(),
      };
    }
  }

  const demoBooking: BookingRequest = {
    id: "LAYEL-DEMO-01",
    guestName: "Sophie & Karim Laurent",
    guestEmail: "sophie.laurent@example.com",
    guestPhone: "+33 6 12 34 56 78",
    checkIn: makeFutureDate(12),
    checkOut: makeFutureDate(16),
    guests: 4,
    nights: 4,
    estimatedTotalEur: 780,
    message: "Bonjour ! Nous arrivons à l'aéroport de Djerba vers 15h. Merci beaucoup !",
    status: "pending",
    paymentMethod: "on_site",
    language: "fr",
    createdAt: new Date().toISOString(),
  };

  return {
    blockedDates,
    bookings: [demoBooking],
    pricing: { ...VILLA_CONFIG.defaultPricing },
  };
}

export async function readStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    return {
      blockedDates: parsed.blockedDates || {},
      bookings: parsed.bookings || [],
      pricing: { ...VILLA_CONFIG.defaultPricing, ...(parsed.pricing || {}) },
    };
  } catch {
    const seed = getSeedData();
    await writeStore(seed);
    return seed;
  }
}

export async function writeStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export function enumerateDateRange(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  const start = new Date(checkIn + "T12:00:00Z");
  const end = new Date(checkOut + "T12:00:00Z");
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return dates;
  const cursor = new Date(start);
  while (cursor < end) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}
