import { google } from "googleapis";
import { BlockedDateEntry, BookingRequest } from "./local-store";
import { fetchGoogleCalendarBlockedDates } from "./google-calendar";
import { VILLA_CONFIG, VillaPricing, SpecialRatePeriod } from "./villa-config";

export interface WorkspaceAvailability {
  backendMode: "apps_script" | "google_apis" | "ical" | "local_demo";
  blockedDates: Record<string, BlockedDateEntry>;
  pricing: VillaPricing;
  sheetUrl?: string;
  calendarUrl?: string;
  error?: string;
}

export function isAppsScriptConfigured(): boolean {
  return Boolean(process.env.GOOGLE_APPS_SCRIPT_URL?.trim());
}

export function isGoogleSheetsApiConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

export function isIcalConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CALENDAR_ICAL_URL?.trim());
}

/**
 * Lightweight parser for Google Calendar private/public .ics (iCal) feeds.
 */
async function fetchIcalBlockedDates(icalUrl: string): Promise<Record<string, BlockedDateEntry>> {
  const blocked: Record<string, BlockedDateEntry> = {};
  const res = await fetch(icalUrl, { next: { revalidate: 120 } });
  if (!res.ok) return blocked;

  const text = await res.text();
  const events = text.split("BEGIN:VEVENT").slice(1);
  const today = new Date().toISOString().slice(0, 10);

  for (const raw of events) {
    const startMatch = raw.match(/DTSTART(?:;[^:]*)?:(\d{8})/);
    const endMatch = raw.match(/DTEND(?:;[^:]*)?:(\d{8})/);
    const summaryMatch = raw.match(/SUMMARY:(.*)/);
    if (!startMatch) continue;

    const s = startMatch[1];
    const startStr = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
    const e = endMatch?.[1];
    const endStr = e ? `${e.slice(0, 4)}-${e.slice(4, 6)}-${e.slice(6, 8)}` : startStr;
    const summary = (summaryMatch?.[1] || "Indisponible (Google Agenda)").trim();

    const start = new Date(startStr + "T12:00:00Z");
    let end = new Date(endStr + "T12:00:00Z");
    if (end <= start) {
      end = new Date(start.getTime() + 86400000);
    }

    const cursor = new Date(start);
    while (cursor < end) {
      const key = cursor.toISOString().slice(0, 10);
      if (key >= today) {
        blocked[key] = {
          date: key,
          source: "google_calendar",
          note: summary,
          updatedAt: new Date().toISOString(),
        };
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  }
  return blocked;
}

/**
 * Direct Google Sheets API v4 reader (for users preferring Service Account over Apps Script).
 */
async function readPricingFromGoogleSheetsApi(): Promise<VillaPricing | null> {
  if (!isGoogleSheetsApiConfigured()) return null;

  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
      key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

    const [tarifsRes, specRes] = await Promise.all([
      sheets.spreadsheets.values.get({ spreadsheetId, range: "Tarifs!A2:B20" }),
      sheets.spreadsheets.values.get({ spreadsheetId, range: "Tarifs_Speciaux!A2:D100" }).catch(() => null),
    ]);

    const pricing: VillaPricing = { ...VILLA_CONFIG.defaultPricing, specialRates: [] };
    for (const row of tarifsRes.data.values || []) {
      const key = String(row[0] || "").trim();
      const val = row[1];
      if (key === "lowSeasonEur" && val) pricing.lowSeasonEur = Number(val);
      if (key === "midSeasonEur" && val) pricing.midSeasonEur = Number(val);
      if (key === "highSeasonEur" && val) pricing.highSeasonEur = Number(val);
      if (key === "cleaningFeeEur" && val !== undefined) pricing.cleaningFeeEur = Number(val);
      if (key === "minNights" && val) pricing.minNights = Math.max(1, Number(val));
    }

    const specialRates: SpecialRatePeriod[] = [];
    for (const row of specRes?.data.values || []) {
      const startDate = String(row[0] || "").trim().slice(0, 10);
      const endDate = String(row[1] || "").trim().slice(0, 10);
      const rateEur = Number(row[2] || 0);
      const label = String(row[3] || "Tarif spécial").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(startDate) && /^\d{4}-\d{2}-\d{2}$/.test(endDate) && rateEur > 0) {
        specialRates.push({ startDate, endDate, rateEur, label });
      }
    }
    pricing.specialRates = specialRates;
    return pricing;
  } catch (err) {
    console.error("[Google Sheets API Read]", err);
    return null;
  }
}

async function appendBookingToGoogleSheetsApi(booking: BookingRequest): Promise<boolean> {
  if (!isGoogleSheetsApiConfigured()) return false;

  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
      key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;
    const cleanPhone = booking.guestPhone.replace(/[^\d]/g, "");
    const waUrl = `https://wa.me/${cleanPhone}`;

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Demandes!A:M",
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            booking.id,
            booking.createdAt.slice(0, 16).replace("T", " "),
            "En attente",
            booking.guestName,
            booking.guestEmail,
            booking.guestPhone,
            booking.checkIn,
            booking.checkOut,
            booking.nights,
            booking.guests,
            booking.estimatedTotalEur,
            booking.message || "",
            waUrl,
          ],
        ],
      },
    });
    return true;
  } catch (err) {
    console.error("[Google Sheets API Append]", err);
    return false;
  }
}

/**
 * Primary availability & pricing loader:
 * 1. Google Apps Script Web App (Calendar + Sheets + Gmail in 1 free URL)
 * 2. Direct Google Sheets API + Google Calendar API
 * 3. Direct Google Calendar iCal URL
 * 4. Returns null if no external Google Workspace backend is configured (falls back cleanly to local demo)
 */
export async function fetchWorkspaceAvailability(): Promise<WorkspaceAvailability | null> {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim();

  // 1. Google Apps Script (All-in-one free Google backend)
  if (scriptUrl) {
    try {
      const url = new URL(scriptUrl);
      url.searchParams.set("action", "availability");
      if (secret) url.searchParams.set("secret", secret);

      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          const pricing: VillaPricing = {
            ...VILLA_CONFIG.defaultPricing,
            ...(data.pricing || {}),
            specialRates: Array.isArray(data.specialRates) ? data.specialRates : [],
          };
          return {
            backendMode: "apps_script",
            blockedDates: data.blockedDates || {},
            pricing,
            sheetUrl: data.sheetUrl || process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL,
            calendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || "https://calendar.google.com",
          };
        }
      }
    } catch (err) {
      console.error("[Google Apps Script GET]", err);
    }
  }

  // 2. Direct Google Sheets API + Google Calendar API
  if (isGoogleSheetsApiConfigured()) {
    const [sheetPricing, gcal] = await Promise.all([
      readPricingFromGoogleSheetsApi(),
      fetchGoogleCalendarBlockedDates(),
    ]);
    if (sheetPricing) {
      return {
        backendMode: "google_apis",
        blockedDates: gcal.dates,
        pricing: sheetPricing,
        sheetUrl:
          process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL ||
          `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEETS_ID}`,
        calendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || "https://calendar.google.com",
      };
    }
  }

  // 3. Direct Google Calendar iCal feed
  const icalUrl = process.env.GOOGLE_CALENDAR_ICAL_URL?.trim();
  if (icalUrl) {
    try {
      const blockedDates = await fetchIcalBlockedDates(icalUrl);
      return {
        backendMode: "ical",
        blockedDates,
        pricing: { ...VILLA_CONFIG.defaultPricing },
        sheetUrl: process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL,
        calendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || "https://calendar.google.com",
      };
    } catch (err) {
      console.error("[Google Calendar iCal]", err);
    }
  }

  return null;
}

/**
 * Forward a new booking request to Google Sheets + Gmail notification.
 */
export async function forwardBookingToWorkspace(booking: BookingRequest): Promise<{
  sentToWorkspace: boolean;
  emailSent: boolean;
  mode: "apps_script" | "google_apis" | "local_demo";
}> {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim();

  if (scriptUrl) {
    try {
      const url = new URL(scriptUrl);
      if (secret) url.searchParams.set("secret", secret);

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_booking", booking }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          return {
            sentToWorkspace: true,
            emailSent: Boolean(data.emailSent),
            mode: "apps_script",
          };
        }
      }
    } catch (err) {
      console.error("[Google Apps Script POST]", err);
    }
  }

  if (isGoogleSheetsApiConfigured()) {
    const ok = await appendBookingToGoogleSheetsApi(booking);
    if (ok) {
      return { sentToWorkspace: true, emailSent: false, mode: "google_apis" };
    }
  }

  return { sentToWorkspace: false, emailSent: false, mode: "local_demo" };
}

export async function fetchBookingsFromWorkspace(): Promise<BookingRequest[] | null> {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim();

  if (!scriptUrl) return null;
  try {
    const url = new URL(scriptUrl);
    url.searchParams.set("action", "bookings");
    if (secret) url.searchParams.set("secret", secret);
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.ok && Array.isArray(data.bookings)) {
        return data.bookings as BookingRequest[];
      }
    }
  } catch (err) {
    console.error("[Google Apps Script Bookings]", err);
  }
  return null;
}
