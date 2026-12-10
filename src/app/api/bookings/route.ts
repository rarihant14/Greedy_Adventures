import { z } from "zod";
import { pkgById } from "@/lib/data";
import { addBooking, cancelBooking, listBookings } from "@/lib/bookings";

const createSchema = z.object({
  packageId: z.string(),
  tier: z.string().max(80).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(24),
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.literal("cancelled"),
});

export async function GET() {
  return Response.json({ ok: true, bookings: listBookings() });
}

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success || !pkgById(parsed.data.packageId)) {
    return Response.json({ ok: false, error: "Check the date, name and WhatsApp number." }, { status: 400 });
  }
  if (parsed.data.date < new Date().toISOString().slice(0, 10)) {
    return Response.json({ ok: false, error: "Pick a date from today onwards." }, { status: 400 });
  }
  const booking = addBooking(parsed.data);
  return Response.json({ ok: true, booking });
}

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Invalid booking update." }, { status: 400 });
  }
  const booking = cancelBooking(parsed.data.id);
  if (!booking) {
    return Response.json({ ok: false, error: "Booking not found." }, { status: 404 });
  }
  return Response.json({ ok: true, booking });
}
