import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore, BlockedDateEntry } from "@/lib/local-store";
import { fetchGoogleCalendarBlockedDates, pushBlockedRangeToGoogleCalendar } from "@/lib/google-calendar";
import { fetchWorkspaceAvailability } from "@/lib/google-workspace";
import { VillaPricing } from "@/lib/villa-config";

function isValidDateKey(val: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(val);
}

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

export async function GET() {
  try {
    // 1. Primary: External free Google backend (Google Agenda + Google Sheets)
    const workspace = await fetchWorkspaceAvailability();
    if (workspace) {
      return NextResponse.json({
        blockedDates: workspace.blockedDates,
        pricing: workspace.pricing,
        backendMode: workspace.backendMode,
        googleCalendarMode: "live",
        googleCalendarSyncedCount: Object.keys(workspace.blockedDates).length,
        sheetUrl: workspace.sheetUrl,
        calendarUrl: workspace.calendarUrl,
      });
    }

    // 2. Fallback: Local preview store + optional Google Calendar Service Account
    const [store, gcal] = await Promise.all([readStore(), fetchGoogleCalendarBlockedDates()]);
    const merged: Record<string, BlockedDateEntry> = {
      ...gcal.dates,
      ...store.blockedDates,
    };

    return NextResponse.json({
      blockedDates: merged,
      pricing: store.pricing,
      backendMode: gcal.mode === "live" ? "google_apis" : "local_demo",
      googleCalendarMode: gcal.mode,
      googleCalendarSyncedCount: Object.keys(gcal.dates).length,
      sheetUrl: process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL,
      calendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || "https://calendar.google.com",
    });
  } catch (err) {
    console.error("[Availability GET]", err);
    return NextResponse.json({ error: "Impossible de charger les disponibilités" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isOwnerAuthorized(req)) {
    return NextResponse.json({ error: "Accès propriétaire requis" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const store = await readStore();

    if (body.action === "update_pricing" && body.pricing) {
      const p = body.pricing as Partial<VillaPricing>;
      store.pricing = {
        ...store.pricing,
        lowSeasonEur: Number(p.lowSeasonEur ?? store.pricing.lowSeasonEur),
        midSeasonEur: Number(p.midSeasonEur ?? store.pricing.midSeasonEur),
        highSeasonEur: Number(p.highSeasonEur ?? store.pricing.highSeasonEur),
        cleaningFeeEur: Number(p.cleaningFeeEur ?? store.pricing.cleaningFeeEur),
        minNights: Math.max(1, Number(p.minNights ?? store.pricing.minNights)),
      };
      await writeStore(store);
      return NextResponse.json({ ok: true, pricing: store.pricing });
    }

    const dates: string[] = Array.isArray(body.dates) ? body.dates.filter(isValidDateKey) : [];
    const action: "block" | "unblock" = body.action === "unblock" ? "unblock" : "block";
    const note: string = typeof body.note === "string" ? body.note.slice(0, 180) : "Bloqué par le propriétaire";

    if (dates.length === 0) {
      return NextResponse.json({ error: "Aucune date valide fournie" }, { status: 400 });
    }

    const now = new Date().toISOString();
    for (const d of dates) {
      if (action === "block") {
        store.blockedDates[d] = {
          date: d,
          source: "owner",
          note,
          updatedAt: now,
        };
      } else {
        delete store.blockedDates[d];
      }
    }

    await writeStore(store);

    let calendarSynced = false;
    if (action === "block" && body.syncToGoogleCalendar !== false) {
      const sorted = [...dates].sort();
      const startDate = sorted[0];
      const lastDate = new Date(sorted[sorted.length - 1] + "T12:00:00Z");
      lastDate.setUTCDate(lastDate.getUTCDate() + 1);
      const endDateExclusive = lastDate.toISOString().slice(0, 10);
      const syncRes = await pushBlockedRangeToGoogleCalendar({
        startDate,
        endDateExclusive,
        summary: `Villa Layel — ${note}`,
      });
      calendarSynced = syncRes.synced;
    }

    return NextResponse.json({
      ok: true,
      action,
      count: dates.length,
      calendarSynced,
      blockedDates: store.blockedDates,
    });
  } catch (err) {
    console.error("[Availability POST]", err);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du calendrier" }, { status: 500 });
  }
}
