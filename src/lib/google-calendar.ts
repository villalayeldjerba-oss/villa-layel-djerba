import { google } from "googleapis";
import { BlockedDateEntry } from "./local-store";

export function isGoogleCalendarConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CALENDAR_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

function getCalendarClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!email || !rawKey) return null;

  const privateKey = rawKey.replace(/\\n/g, "\n");
  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return google.calendar({ version: "v3", auth });
}

export async function fetchGoogleCalendarBlockedDates(): Promise<{
  dates: Record<string, BlockedDateEntry>;
  mode: "live" | "demo";
  error?: string;
}> {
  if (!isGoogleCalendarConfigured()) {
    return { dates: {}, mode: "demo" };
  }

  try {
    const calendar = getCalendarClient();
    const calendarId = process.env.GOOGLE_CALENDAR_ID!;
    if (!calendar) return { dates: {}, mode: "demo" };

    const timeMin = new Date();
    timeMin.setDate(timeMin.getDate() - 1);
    const timeMax = new Date();
    timeMax.setMonth(timeMax.getMonth() + 12);

    const response = await calendar.events.list({
      calendarId,
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    });

    const dates: Record<string, BlockedDateEntry> = {};
    const items = response.data.items || [];

    for (const event of items) {
      if (event.status === "cancelled") continue;
      const startStr = event.start?.date || event.start?.dateTime?.slice(0, 10);
      const endStr = event.end?.date || event.end?.dateTime?.slice(0, 10);
      if (!startStr) continue;

      const start = new Date(startStr + "T12:00:00Z");
      const end = endStr ? new Date(endStr + "T12:00:00Z") : new Date(start.getTime() + 86400000);
      // If event is single-day timed event where start date == end date, block at least startStr
      const effectiveEnd = end <= start ? new Date(start.getTime() + 86400000) : end;

      const cursor = new Date(start);
      while (cursor < effectiveEnd) {
        const key = cursor.toISOString().slice(0, 10);
        dates[key] = {
          date: key,
          source: "google_calendar",
          note: event.summary || "Indisponible (Google Calendar)",
          updatedAt: event.updated || new Date().toISOString(),
        };
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
    }

    return { dates, mode: "live" };
  } catch (err) {
    console.error("[Google Calendar API]", err);
    return {
      dates: {},
      mode: "demo",
      error: err instanceof Error ? err.message : "Erreur Google Calendar",
    };
  }
}

export async function pushBlockedRangeToGoogleCalendar(params: {
  startDate: string;
  endDateExclusive: string;
  summary: string;
  description?: string;
}): Promise<{ synced: boolean; eventId?: string; error?: string }> {
  if (!isGoogleCalendarConfigured()) {
    return { synced: false };
  }
  try {
    const calendar = getCalendarClient();
    const calendarId = process.env.GOOGLE_CALENDAR_ID!;
    if (!calendar) return { synced: false };

    const res = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: params.summary,
        description: params.description || "Bloqué depuis le site Villa Layel — Djerba",
        start: { date: params.startDate },
        end: { date: params.endDateExclusive },
      },
    });
    return { synced: true, eventId: res.data.id || undefined };
  } catch (err) {
    console.error("[Google Calendar Insert]", err);
    return { synced: false, error: err instanceof Error ? err.message : "Sync failed" };
  }
}
