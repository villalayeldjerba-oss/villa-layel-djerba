"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { VILLA_CONFIG, VillaPricing, calculateStayEstimate, getNightlyRateForDate } from "@/lib/villa-config";
import type { BlockedDateEntry } from "@/lib/local-store";
import { useLanguage } from "./LanguageProvider";
import { buildWhatsAppUrl } from "./WhatsAppWidget";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    grecaptcha?: any;
  }
}

const WEEKDAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getMonthGrid(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export function BookingCalendar() {
  const { t, locale } = useLanguage();
  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [baseDate, setBaseDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [blockedDates, setBlockedDates] = useState<Record<string, BlockedDateEntry>>({});
  const [pricing, setPricing] = useState<VillaPricing>(VILLA_CONFIG.defaultPricing);
  const [loadingCal, setLoadingCal] = useState(true);

  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState<number>(4);

  // Guest form
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    id: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    estimatedTotalEur: number;
  } | null>(null);

  const loadAvailability = async () => {
    setLoadingCal(true);
    try {
      const res = await fetch("/api/availability", { cache: "no-store" });
      const data = await res.json();
      if (data.blockedDates) setBlockedDates(data.blockedDates);
      if (data.pricing) setPricing(data.pricing);
    } catch {
      // Keep default state
    } finally {
      setLoadingCal(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  const hasBlockedBetween = (startKey: string, endKey: string): boolean => {
    const start = new Date(startKey + "T12:00:00Z");
    const end = new Date(endKey + "T12:00:00Z");
    const cursor = new Date(start);
    while (cursor < end) {
      const k = cursor.toISOString().slice(0, 10);
      if (blockedDates[k]) return true;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return false;
  };

  const handleDayClick = (dateKey: string) => {
    setError(null);
    setConfirmedBooking(null);

    if (dateKey < todayKey) return;

    // Starting fresh or resetting selection
    if (!checkIn || (checkIn && checkOut)) {
      if (blockedDates[dateKey]) return;
      setCheckIn(dateKey);
      setCheckOut(null);
      return;
    }

    // Selecting check-out
    if (dateKey <= checkIn) {
      if (blockedDates[dateKey]) return;
      setCheckIn(dateKey);
      setCheckOut(null);
      return;
    }

    if (hasBlockedBetween(checkIn, dateKey)) {
      setError(t.booking.overlapError);
      return;
    }

    setCheckOut(dateKey);
  };

  const estimate = useMemo(() => {
    if (!checkIn || !checkOut) return null;
    return calculateStayEstimate(checkIn, checkOut, pricing);
  }, [checkIn, checkOut, pricing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!checkIn || !checkOut || !estimate) {
      setError("Veuillez sélectionner votre date d'arrivée et votre date de départ sur le calendrier.");
      return;
    }
    if (estimate.nights < pricing.minNights) {
      setError(`${t.booking.minNightsError} ${pricing.minNights} ${t.booking.nights}.`);
      return;
    }

    setSubmitting(true);
    try {
      // Execute Google reCAPTCHA v3 if site key is configured
      let recaptchaToken: string | undefined;
      const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
      if (siteKey && window.grecaptcha) {
        try {
          recaptchaToken = await window.grecaptcha.execute(siteKey, { action: "booking_request" });
        } catch {
          // Graceful fallback
        }
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestPhone,
          checkIn,
          checkOut,
          guests,
          message,
          language: locale,
          recaptchaToken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        return;
      }

      setConfirmedBooking({
        id: data.booking.id,
        checkIn: data.booking.checkIn,
        checkOut: data.booking.checkOut,
        nights: data.booking.nights,
        estimatedTotalEur: data.booking.estimatedTotalEur,
      });
      setGuestName("");
      setGuestEmail("");
      setGuestPhone("");
      setMessage("");
    } catch {
      setError("Impossible d'envoyer la demande pour le moment. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const nextMonthDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1);

  const renderMonth = (monthDate: Date) => {
    const year = monthDate.getFullYear();
    const monthIndex = monthDate.getMonth();
    const cells = getMonthGrid(year, monthIndex);

    return (
      <div className="flex-1 min-w-0">
        <div className="text-center font-serif text-xl font-semibold text-[#1A1917] mb-4">
          {MONTHS_FR[monthIndex]} {year}
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS_FR.map((wd) => (
            <div key={wd} className="text-center text-[11px] font-semibold uppercase text-[#8A7F70] py-1">
              {wd}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;

            const key = toDateKey(year, monthIndex, day);
            const isPast = key < todayKey;
            const blockedEntry = blockedDates[key];
            const isBlocked = Boolean(blockedEntry);
            const isStart = checkIn === key;
            const isEnd = checkOut === key;
            const isInRange = Boolean(checkIn && checkOut && key > checkIn && key < checkOut);
            // Allow clicking a blocked day ONLY if it's the checkout date right after unblocked stay nights
            const canClickAsCheckout = Boolean(
              checkIn && !checkOut && key > checkIn && isBlocked && !hasBlockedBetween(checkIn, key)
            );
            const disabled = isPast || (isBlocked && !canClickAsCheckout);
            const { rate } = getNightlyRateForDate(key, pricing);

            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => handleDayClick(key)}
                title={isBlocked ? "Indisponible / Bloqué" : `${rate} € / nuit`}
                className={`relative h-12 rounded-xl flex flex-col items-center justify-center text-xs transition-all ${
                  isStart || isEnd
                    ? "bg-[#0E4D5C] text-white font-bold shadow-md scale-[1.03] cursor-pointer"
                    : isInRange
                    ? "bg-[#0E4D5C]/15 text-[#0E4D5C] font-semibold cursor-pointer"
                    : isPast
                    ? "text-[#C5BEB3] cursor-not-allowed bg-transparent"
                    : isBlocked && !canClickAsCheckout
                    ? "bg-[#F4E6E1] text-[#B86A58] line-through cursor-not-allowed border border-[#EBD2C9]"
                    : "bg-[#FAF7F2] hover:bg-[#EBF4F6] hover:border-[#0E4D5C] text-[#1A1917] border border-[#EFE6D6] cursor-pointer"
                }`}
              >
                <span className="leading-none">{day}</span>
                {!isPast && !isBlocked && (
                  <span
                    className={`text-[9px] mt-0.5 leading-none ${
                      isStart || isEnd ? "text-[#F2C98A]" : "text-[#8A7F70]"
                    }`}
                  >
                    {rate}€
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const whatsappConfirmUrl = confirmedBooking
    ? buildWhatsAppUrl(
        `Bonjour ! Je viens d'envoyer une demande de réservation pour la Villa Layel (Réf: ${confirmedBooking.id}) du ${confirmedBooking.checkIn} au ${confirmedBooking.checkOut} (${guests} pers., estimation ${confirmedBooking.estimatedTotalEur} € sur place).`
      )
    : "#";

  return (
    <section id="calendrier" className="py-20 sm:py-28 bg-[#F4EDE2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C46D46] block mb-3">
              {t.booking.eyebrow}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1917] leading-tight mb-3">
              {t.booking.title}
            </h2>
            <p className="text-base text-[#5C554B]">{t.booking.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E2D6C0] text-xs font-semibold text-[#0E4D5C]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Mis à jour en temps réel
            </span>
            <button
              type="button"
              onClick={loadAvailability}
              className="p-2.5 rounded-full bg-white border border-[#E2D6C0] hover:border-[#0E4D5C] text-[#0E4D5C] cursor-pointer"
              title="Actualiser les disponibilités"
            >
              <RefreshCw className={`w-4 h-4 ${loadingCal ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Calendar Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5DAC5] shadow-lg">
            {/* Month Controls */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#EFE6D6]">
              <button
                type="button"
                onClick={() => setBaseDate(new Date(baseDate.getFullYear(), baseDate.getMonth() - 1, 1))}
                className="p-2.5 rounded-full bg-[#FAF7F2] hover:bg-[#0E4D5C] hover:text-white text-[#1A1917] transition-colors cursor-pointer"
                aria-label="Mois précédent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#5C554B]">
                <CalendarIcon className="w-4 h-4 text-[#C46D46]" />
                <span>{t.booking.selectDates}</span>
              </div>
              <button
                type="button"
                onClick={() => setBaseDate(new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1))}
                className="p-2.5 rounded-full bg-[#FAF7F2] hover:bg-[#0E4D5C] hover:text-white text-[#1A1917] transition-colors cursor-pointer"
                aria-label="Mois suivant"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* 2-Month Grid */}
            <div className="flex flex-col md:flex-row gap-8">
              {renderMonth(baseDate)}
              <div className="hidden md:block w-px bg-[#EFE6D6]" />
              {renderMonth(nextMonthDate)}
            </div>

            {/* Legend & Seasonal Rates */}
            <div className="mt-7 pt-5 border-t border-[#EFE6D6] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C554B]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#FAF7F2] border border-[#DED2BC]" />
                  {t.booking.available}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#F4E6E1] border border-[#EBD2C9]" />
                  {t.booking.unavailable}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#0E4D5C]" />
                  {t.booking.selected}
                </span>
              </div>
              <span className="font-semibold text-[#0E4D5C]">
                Séjour min. : {pricing.minNights} nuits
              </span>
            </div>
          </div>

          {/* Booking Request Form Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5DAC5] shadow-lg">
            {/* Zero Prepayment Badge */}
            <div className="mb-6 p-3.5 rounded-2xl bg-[#0E4D5C]/8 border border-[#0E4D5C]/20 flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#0E4D5C]">
              <KeyRound className="w-5 h-5 text-[#C46D46] shrink-0" />
              <span>{t.booking.onSiteBadge}</span>
            </div>

            {confirmedBooking ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="font-serif text-3xl font-semibold text-[#1A1917]">{t.booking.successTitle}</h3>
                <p className="text-sm text-[#5C554B] leading-relaxed">{t.booking.successDesc}</p>
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7DEC8] text-left text-xs sm:text-sm space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#8A7F70]">Référence</span>
                    <span className="font-bold text-[#0E4D5C]">{confirmedBooking.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8A7F70]">Séjour</span>
                    <span className="font-semibold">
                      {confirmedBooking.checkIn} → {confirmedBooking.checkOut} ({confirmedBooking.nights} nuits)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8A7F70]">Règlement sur place</span>
                    <span className="font-bold text-[#1A1917]">{confirmedBooking.estimatedTotalEur} €</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5 pt-2">
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.booking.whatsappBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedBooking(null);
                      setCheckIn(null);
                      setCheckOut(null);
                    }}
                    className="text-xs font-semibold text-[#0E4D5C] hover:underline py-2 cursor-pointer"
                  >
                    Faire une autre demande
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Selected Dates Display */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7DEC8]">
                    <span className="block text-[10px] uppercase tracking-wider font-bold text-[#8A7F70]">
                      {t.booking.checkIn}
                    </span>
                    <span className="block text-sm font-bold text-[#1A1917] mt-0.5">
                      {checkIn || "Choisir date"}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7DEC8]">
                    <span className="block text-[10px] uppercase tracking-wider font-bold text-[#8A7F70]">
                      {t.booking.checkOut}
                    </span>
                    <span className="block text-sm font-bold text-[#1A1917] mt-0.5">
                      {checkOut || "Choisir date"}
                    </span>
                  </div>
                </div>

                {/* Live Price Estimate */}
                {estimate && estimate.nights > 0 && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FAF7F2] to-[#F2EBE0] border border-[#DFD2BA] flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-semibold text-[#5C554B]">
                        {estimate.nights} {t.booking.nights} × ~{estimate.averageNightlyEur} €/nuit
                      </span>
                      <span className="block text-[11px] text-[#0E4D5C] font-medium">
                        {t.booking.estimatedTotal} (payable sur place)
                      </span>
                    </div>
                    <span className="font-serif text-3xl font-bold text-[#0E4D5C]">{estimate.totalEur} €</span>
                  </div>
                )}

                {/* Guests selector */}
                <div>
                  <label className="block text-xs font-semibold text-[#4A443C] mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C46D46]" />
                    <span>{t.booking.guests}</span>
                  </label>
                  <div className="grid grid-cols-6 gap-1.5">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setGuests(n)}
                        className={`py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                          guests === n
                            ? "bg-[#0E4D5C] text-white border-[#0E4D5C]"
                            : "bg-[#FAF7F2] text-[#1A1917] border-[#E5DAC5] hover:border-[#0E4D5C]"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.booking.fullName}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E2D6C0] text-sm focus:outline-none focus:border-[#0E4D5C]"
                  />
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder={t.booking.email}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E2D6C0] text-sm focus:outline-none focus:border-[#0E4D5C]"
                  />
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder={t.booking.phone}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E2D6C0] text-sm focus:outline-none focus:border-[#0E4D5C]"
                  />
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.booking.message}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E2D6C0] text-sm focus:outline-none focus:border-[#0E4D5C] resize-none"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-full bg-[#C46D46] hover:bg-[#B05C36] text-white font-semibold text-sm shadow-lg shadow-[#C46D46]/25 transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? t.booking.submitting : t.booking.submitBtn}</span>
                </button>

                <p className="text-[11px] text-center text-[#8A7F70] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0E4D5C]" />
                  <span>Demande sans engagement • Aucune carte bancaire requise</span>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
