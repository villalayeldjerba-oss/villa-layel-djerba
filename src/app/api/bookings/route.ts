import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore, enumerateDateRange, BookingRequest } from "@/lib/local-store";
import { fetchGoogleCalendarBlockedDates, pushBlockedRangeToGoogleCalendar } from "@/lib/google-calendar";
import {
  fetchWorkspaceAvailability,
  forwardBookingToWorkspace,
  fetchBookingsFromWorkspace,
} from "@/lib/google-workspace";
import { calculateStayEstimate } from "@/lib/villa-config";
import { verifyRecaptchaToken } from "@/lib/google-apis";

function isOwnerAuthorized(req: NextRequest): boolean {
  const demoPin = process.env.OWNER_DEMO_PIN || "2026";
  const providedPin = req.headers.get("x-owner-pin");
  const ownerEmail = req.headers.get("x-owner-email");
  if (providedPin && providedPin === demoPin) return true;
  if (ownerEmail) {
    const allowed = (process.env.NEXT_PUBLIC_OWNER_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (allowed.length === 0 || allowed.includes(ownerEmail.toLowerCase())) {
      return true;
    }
  }
  return false;
}

export async function GET(req: NextRequest) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json({ error: "Accès propriétaire requis" }, { status: 401 });
  }

  // Read live from Google Sheets if Apps Script is connected
  const workspaceBookings = await fetchBookingsFromWorkspace();
  if (workspaceBookings) {
    return NextResponse.json({ bookings: workspaceBookings, backendMode: "apps_script" });
  }

  const store = await readStore();
  const sorted = [...store.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ bookings: sorted, backendMode: "local_demo" });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const recaptcha = await verifyRecaptchaToken(body.recaptchaToken);
    if (!recaptcha.ok) {
      return NextResponse.json(
        { error: "Vérification anti-spam échouée. Veuillez réessayer." },
        { status: 400 }
      );
    }

    const guestName = String(body.guestName || "").trim();
    const guestEmail = String(body.guestEmail || "").trim();
    const guestPhone = String(body.guestPhone || "").trim();
    const checkIn = String(body.checkIn || "").trim();
    const checkOut = String(body.checkOut || "").trim();
    const guests = Number(body.guests || 2);
    const message = String(body.message || "").trim().slice(0, 1000);
    const language = String(body.language || "fr").slice(0, 5);

    if (guestName.length < 2 || guestEmail.length < 5 || guestPhone.length < 6) {
      return NextResponse.json({ error: "Veuillez renseigner votre nom, email et téléphone." }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
      return NextResponse.json({ error: "Format de dates invalide." }, { status: 400 });
    }
    if (guests < 1 || guests > 6) {
      return NextResponse.json({ error: "La Villa Layel accueille jusqu'à 6 personnes maximum." }, { status: 400 });
    }

    // Load pricing & blocked dates from Google Workspace (Calendar + Sheets) or local fallback
    const workspace = await fetchWorkspaceAvailability();
    const store = await readStore();
    const gcalFallback = workspace ? null : await fetchGoogleCalendarBlockedDates();

    const activePricing = workspace ? workspace.pricing : store.pricing;
    const allBlocked = workspace
      ? workspace.blockedDates
      : { ...(gcalFallback?.dates || {}), ...store.blockedDates };

    const estimate = calculateStayEstimate(checkIn, checkOut, activePricing);
    if (estimate.nights < activePricing.minNights) {
      return NextResponse.json(
        { error: `Le séjour minimum est de ${activePricing.minNights} nuits.` },
        { status: 400 }
      );
    }

    const requestedDates = enumerateDateRange(checkIn, checkOut);
    const conflict = requestedDates.find((d) => Boolean(allBlocked[d]));
    if (conflict) {
      return NextResponse.json(
        { error: `La date du ${conflict} est déjà indisponible. Merci de choisir une autre période.` },
        { status: 409 }
      );
    }

    const booking: BookingRequest = {
      id: `LAYEL-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests,
      nights: estimate.nights,
      estimatedTotalEur: estimate.totalEur,
      message,
      status: "pending",
      paymentMethod: "on_site",
      language,
      createdAt: new Date().toISOString(),
    };

    // Push to Google Sheets + trigger Gmail notification if connected
    const wsResult = await forwardBookingToWorkspace(booking);

    // Also keep a local backup copy when running in local demo mode
    if (!wsResult.sentToWorkspace) {
      store.bookings.unshift(booking);
      await writeStore(store);
    }

    return NextResponse.json({
      ok: true,
      booking,
      workspaceMode: wsResult.mode,
      emailSent: wsResult.emailSent,
    });
  } catch (err) {
    console.error("[Bookings POST]", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi de votre demande" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json({ error: "Accès propriétaire requis" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status as "pending" | "confirmed" | "declined";
    const ownerNote = typeof body.ownerNote === "string" ? body.ownerNote.slice(0, 300) : undefined;

    if (!id || !["pending", "confirmed", "declined"].includes(status)) {
      return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
    }

    const store = await readStore();
    const booking = store.bookings.find((b) => b.id === id);
    if (!booking) {
      return NextResponse.json({ error: "Demande introuvable" }, { status: 404 });
    }

    booking.status = status;
    if (ownerNote !== undefined) booking.ownerNote = ownerNote;
    booking.updatedAt = new Date().toISOString();

    const stayDates = enumerateDateRange(booking.checkIn, booking.checkOut);
    let calendarSynced = false;

    if (status === "confirmed") {
      for (const d of stayDates) {
        store.blockedDates[d] = {
          date: d,
          source: "booking",
          bookingId: booking.id,
          note: `Réservation confirmée : ${booking.guestName} (${booking.guests} pers.)`,
          updatedAt: booking.updatedAt,
        };
      }
      const syncRes = await pushBlockedRangeToGoogleCalendar({
        startDate: booking.checkIn,
        endDateExclusive: booking.checkOut,
        summary: `Villa Layel — ${booking.guestName} (${booking.guests} pers.)`,
        description: `Demande ${booking.id}\nTél: ${booking.guestPhone}\nEmail: ${booking.guestEmail}\nRèglement sur place: ${booking.estimatedTotalEur} €`,
      });
      calendarSynced = syncRes.synced;
    } else if (status === "declined") {
      for (const d of stayDates) {
        if (store.blockedDates[d]?.bookingId === booking.id) {
          delete store.blockedDates[d];
        }
      }
    }

    await writeStore(store);

    return NextResponse.json({
      ok: true,
      booking,
      calendarSynced,
      blockedDates: store.blockedDates,
    });
  } catch (err) {
    console.error("[Bookings PATCH]", err);
    return NextResponse.json({ error: "Erreur lors de la mise à jour" }, { status: 500 });
  }
}
