import fs from "fs";
import path from "path";

export interface BookingRecord {
  id: string;
  packageId: string;
  tier?: string;
  date: string;
  name: string;
  phone: string;
  status: "requested" | "cancelled";
  createdAt: string;
}

const STORE_PATH = path.join(process.cwd(), ".bookings.json");

// Keep an in-memory cache so read-only serverless environments still work cleanly.
let memoryBookings: BookingRecord[] | null = null;

function readStore(): BookingRecord[] {
  if (memoryBookings !== null) return memoryBookings;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      if (Array.isArray(parsed)) {
        memoryBookings = parsed;
        return memoryBookings;
      }
    }
  } catch {
    // Ignore disk read errors and fall back to memory.
  }
  memoryBookings = [];
  return memoryBookings;
}

function writeStore(list: BookingRecord[]) {
  memoryBookings = list;
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Ignore disk write errors on read-only hosts.
  }
}

export function listBookings(): BookingRecord[] {
  return [...readStore()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function addBooking(input: Omit<BookingRecord, "id" | "status" | "createdAt">): BookingRecord {
  const list = readStore();
  const booking: BookingRecord = {
    id: crypto.randomUUID().slice(0, 8),
    ...input,
    status: "requested",
    createdAt: new Date().toISOString(),
  };
  writeStore([booking, ...list]);
  return booking;
}

export function cancelBooking(id: string): BookingRecord | null {
  const list = readStore();
  const idx = list.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  const updated: BookingRecord = { ...list[idx], status: "cancelled" };
  const next = [...list];
  next[idx] = updated;
  writeStore(next);
  return updated;
}
