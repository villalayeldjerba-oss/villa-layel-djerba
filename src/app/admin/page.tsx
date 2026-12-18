"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Check,
  X,
  MessageCircle,
  RefreshCw,
  ArrowLeft,
  Cpu,
  Euro,
  Image as ImageIcon,
  LogOut,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import { signInWithPopup, signOut } from "firebase/auth";
import { getFirebaseClient, isFirebaseConfigured, isAuthorizedOwnerEmail } from "@/lib/firebase";
import { VILLA_CONFIG, VillaPricing } from "@/lib/villa-config";
import type { BlockedDateEntry, BookingRequest } from "@/lib/local-store";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = [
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
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

interface ApiStatus {
  id: string;
  name: string;
  purpose: string;
  status: "live" | "demo";
  envVar: string;
}

export default function AdminDashboardPage() {
  // Auth state
  const [ownerPin, setOwnerPin] = useState<string>("");
  const [ownerEmail, setOwnerEmail] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");

  // Dashboard tabs
  const [tab, setTab] = useState<"calendar" | "bookings" | "pricing" | "apis">("calendar");

  // Data
  const [blockedDates, setBlockedDates] = useState<Record<string, BlockedDateEntry>>({});
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [pricing, setPricing] = useState<VillaPricing>(VILLA_CONFIG.defaultPricing);
  const [apis, setApis] = useState<ApiStatus[]>([]);
  const [galleryInfo, setGalleryInfo] = useState<{ count: number; isUserPhotos: boolean }>({
    count: 0,
    isUserPhotos: false,
  });
  const [gcalMode, setGcalMode] = useState<"live" | "demo">("demo");
  const [backendMode, setBackendMode] = useState<string>("local_demo");
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [calendarUrl, setCalendarUrl] = useState<string>("https://calendar.google.com");

  // Calendar selection for blocking/unblocking
  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [blockNote, setBlockNote] = useState("Bloqué par le propriétaire");
  const [syncGcal, setSyncGcal] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (ownerPin) headers["x-owner-pin"] = ownerPin;
    if (ownerEmail) headers["x-owner-email"] = ownerEmail;
    return headers;
  }, [ownerPin, ownerEmail]);

  const loadAllData = useCallback(async () => {
    try {
      const [availRes, bookRes, apiRes, galRes] = await Promise.all([
        fetch("/api/availability", { cache: "no-store" }),
        fetch("/api/bookings", { headers: authHeaders(), cache: "no-store" }),
        fetch("/api/google/status", { cache: "no-store" }),
        fetch("/api/gallery", { cache: "no-store" }),
      ]);

      if (availRes.ok) {
        const a = await availRes.json();
        setBlockedDates(a.blockedDates || {});
        if (a.pricing) setPricing(a.pricing);
        if (a.googleCalendarMode) setGcalMode(a.googleCalendarMode);
        if (a.backendMode) setBackendMode(a.backendMode);
        if (a.sheetUrl) setSheetUrl(a.sheetUrl);
        if (a.calendarUrl) setCalendarUrl(a.calendarUrl);
      }
      if (bookRes.ok) {
        const b = await bookRes.json();
        setBookings(b.bookings || []);
      }
      if (apiRes.ok) {
        const s = await apiRes.json();
        setApis(s.apis || []);
      }
      if (galRes.ok) {
        const g = await galRes.json();
        setGalleryInfo({ count: g.count || 0, isUserPhotos: Boolean(g.isUserPhotos) });
      }
    } catch {
      // Ignore transient errors
    }
  }, [authHeaders]);

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated, loadAllData]);

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/bookings", {
      headers: { "x-owner-pin": pinInput.trim() },
    });
    if (res.ok) {
      setOwnerPin(pinInput.trim());
      setAuthenticated(true);
    } else {
      setAuthError("Code PIN incorrect (en mode démo, le code par défaut est 2026).");
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    const { auth, googleProvider } = getFirebaseClient();
    if (!auth || !googleProvider) {
      setAuthError("Firebase Auth n'est pas encore configuré dans .env.local. Utilisez le code PIN démo (2026).");
      return;
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = cred.user.email;
      if (!isAuthorizedOwnerEmail(email)) {
        await signOut(auth);
        setAuthError("Ce compte Google n'est pas autorisé dans NEXT_PUBLIC_OWNER_EMAILS.");
        return;
      }
      setOwnerEmail(email);
      setAuthenticated(true);
    } catch {
      setAuthError("Connexion Google annulée ou erreur Firebase.");
    }
  };

  const handleLogout = async () => {
    const { auth } = getFirebaseClient();
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    setAuthenticated(false);
    setOwnerPin("");
    setOwnerEmail(null);
  };

  const toggleDateSelection = (key: string) => {
    setSelectedDates((prev) => (prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key].sort()));
  };

  const applyCalendarAction = async (action: "block" | "unblock") => {
    if (selectedDates.length === 0) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          action,
          dates: selectedDates,
          note: blockNote,
          syncToGoogleCalendar: syncGcal,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBlockedDates(data.blockedDates || {});
        setSelectedDates([]);
        showToast(
          action === "block"
            ? `${data.count} date(s) bloquée(s) avec succès${data.calendarSynced ? " + synchronisées sur Google Calendar !" : " !"}`
            : `${data.count} date(s) débloquée(s) !`
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleBookingDecision = async (id: string, status: "confirmed" | "declined") => {
    setBusyAction(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (res.ok) {
        setBlockedDates(data.blockedDates || blockedDates);
        setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
        showToast(
          status === "confirmed"
            ? `Réservation ${id} confirmée — les dates ont été bloquées automatiquement !`
            : `Demande ${id} refusée.`
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ action: "update_pricing", pricing }),
      });
      if (res.ok) {
        showToast("Tarifs saisonniers enregistrés et mis à jour sur le site !");
      }
    } finally {
      setBusyAction(false);
    }
  };

  // Login screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#E5DAC5] shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#0E4D5C] text-[#F2C98A] mx-auto flex items-center justify-center">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#1A1917]">Espace Propriétaire</h1>
            <p className="text-sm text-[#5C554B]">
              Villa Layel — Chebabia, Djerba. Gérez vos dates bloquées, demandes et tarifs.
            </p>
          </div>

          {/* Google Sign-In (Firebase Auth) */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-[#FAF7F2] border border-[#D8CCB6] text-[#1A1917] font-semibold text-sm flex items-center justify-center gap-3 shadow-xs transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Se connecter avec Google {isFirebaseConfigured() ? "" : "(Firebase)"}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-[#EAE1D0]" />
            <span className="bg-white px-3 text-xs text-[#8A7F70] uppercase tracking-wider">ou code PIN</span>
            <div className="w-full border-t border-[#EAE1D0]" />
          </div>

          <form onSubmit={handlePinLogin} className="space-y-3">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Code PIN propriétaire (démo : 2026)"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm focus:outline-none focus:border-[#0E4D5C]"
            />
            {authError && <p className="text-xs text-red-600">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Accéder à mon tableau de bord
            </button>
          </form>

          <div className="text-center pt-2">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D5C] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour au site Villa Layel</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const year = monthDate.getFullYear();
  const monthIdx = monthDate.getMonth();
  const nextMonth = new Date(year, monthIdx + 1, 1);

  const renderAdminMonth = (mDate: Date) => {
    const y = mDate.getFullYear();
    const m = mDate.getMonth();
    const cells = getMonthGrid(y, m);

    return (
      <div className="flex-1 min-w-0">
        <h3 className="font-serif text-xl font-semibold text-center text-[#1A1917] mb-3">
          {MONTHS[m]} {y}
        </h3>
        <div className="grid grid-cols-7 gap-1 mb-1.5">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-center text-[11px] font-semibold text-[#8A7F70]">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`e-${idx}`} />;
            const key = toDateKey(y, m, day);
            const entry = blockedDates[key];
            const isSelected = selectedDates.includes(key);

            let bg = "bg-[#FAF7F2] text-[#1A1917] border-[#EFE6D6] hover:border-[#0E4D5C]";
            if (entry?.source === "owner") bg = "bg-[#F9E3DC] text-[#9E4226] border-[#EAB8A8]";
            else if (entry?.source === "booking") bg = "bg-[#D9EEF2] text-[#0E4D5C] border-[#99CFD9]";
            else if (entry?.source === "google_calendar") bg = "bg-indigo-100 text-indigo-800 border-indigo-300";

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleDateSelection(key)}
                title={entry ? `${entry.note || "Bloqué"} (${entry.source})` : "Disponible — cliquer pour sélectionner"}
                className={`h-11 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center transition-all cursor-pointer ${bg} ${
                  isSelected ? "ring-2 ring-[#0E4D5C] scale-105 shadow-md" : ""
                }`}
              >
                <span>{day}</span>
                {entry && <span className="w-1.5 h-1.5 rounded-full bg-current mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A1917]">
      {/* Top Bar */}
      <header className="bg-[#0E4D5C] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              title="Retour au site public"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-serif text-2xl font-semibold leading-tight">Villa Layel — Espace Propriétaire</h1>
              <p className="text-xs text-white/75">
                Chebabia, Midoun • {ownerEmail ? `Connecté : ${ownerEmail}` : "Mode Propriétaire (PIN)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadAllData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualiser</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-red-500/80 text-xs font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Quitter</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl bg-[#0E4D5C] text-white text-sm font-semibold shadow-2xl border border-white/20 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#F2C98A]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Google Agenda + Google Sheets External Backend Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0E4D5C] to-[#166274] text-white p-6 sm:p-7 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C98A]">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendMode === "apps_script" || backendMode === "google_apis"
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-amber-300"
                }`}
              />
              <span>
                {backendMode === "apps_script"
                  ? "Back-end Google Agenda + Sheets + Gmail actif"
                  : backendMode === "google_apis"
                  ? "Back-end API Google Sheets + Calendar actif"
                  : "Back-end externe Google prêt à brancher (GUIDE_GOOGLE_SHEETS_AGENDA.md)"}
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              Pilotez Villa Layel depuis Google Agenda & Google Sheets
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
              Bloquez vos dates directement sur votre téléphone dans <strong>Google Agenda</strong> et ajustez vos tarifs
              saisonniers, tarifs spéciaux et demandes dans <strong>Google Sheets</strong> — 100 % gratuit, avec alerte Gmail automatique.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0E4D5C] font-semibold text-xs sm:text-sm hover:bg-[#FAF7F2] transition-colors shadow-sm"
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Ouvrir Google Agenda</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={sheetUrl || "https://sheets.google.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C46D46] hover:bg-[#B05C36] text-white font-semibold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Ouvrir Google Sheets</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-[#E5DAC5]">
            <span className="text-xs font-semibold text-[#8A7F70] uppercase">Demandes en attente</span>
            <p className="font-serif text-4xl font-bold text-[#C46D46] mt-1">{pendingCount}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#E5DAC5]">
            <span className="text-xs font-semibold text-[#8A7F70] uppercase">Nuits bloquées</span>
            <p className="font-serif text-4xl font-bold text-[#0E4D5C] mt-1">{Object.keys(blockedDates).length}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#E5DAC5]">
            <span className="text-xs font-semibold text-[#8A7F70] uppercase">Photos actives</span>
            <p className="font-serif text-4xl font-bold text-[#1A1917] mt-1">
              {galleryInfo.count}{" "}
              <span className="text-xs font-sans font-normal text-[#8A7F70]">
                ({galleryInfo.isUserPhotos ? "Vos photos" : "Aperçus"})
              </span>
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#E5DAC5]">
            <span className="text-xs font-semibold text-[#8A7F70] uppercase">Google Calendar</span>
            <p className="font-serif text-2xl font-bold text-[#0E4D5C] mt-2">
              {gcalMode === "live" ? "Synchronisé Live" : "Mode Local (Prêt)"}
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "calendar", label: "Bloquer / Débloquer des dates", icon: <CalendarIcon className="w-4 h-4" /> },
            {
              id: "bookings",
              label: `Demandes de réservation (${bookings.length})`,
              icon: <Clock className="w-4 h-4" />,
            },
            { id: "pricing", label: "Tarifs & Saisons", icon: <Euro className="w-4 h-4" /> },
            { id: "apis", label: "Statut API Google & Photos", icon: <Cpu className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                tab === item.id
                  ? "bg-[#0E4D5C] text-white shadow-md"
                  : "bg-white text-[#4A443C] border border-[#E2D6C0] hover:border-[#0E4D5C]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: CALENDAR BLOCKING */}
        {tab === "calendar" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5DAC5] shadow-sm">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#EFE6D6]">
                <button
                  type="button"
                  onClick={() => setMonthDate(new Date(year, monthIdx - 1, 1))}
                  className="p-2 rounded-full bg-[#FAF7F2] hover:bg-[#0E4D5C] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <p className="text-xs sm:text-sm font-semibold text-[#5C554B]">
                  Cliquez sur une ou plusieurs dates puis cliquez sur Bloquer / Débloquer
                </p>
                <button
                  type="button"
                  onClick={() => setMonthDate(new Date(year, monthIdx + 1, 1))}
                  className="p-2 rounded-full bg-[#FAF7F2] hover:bg-[#0E4D5C] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-8">
                {renderAdminMonth(monthDate)}
                <div className="hidden md:block w-px bg-[#EFE6D6]" />
                {renderAdminMonth(nextMonth)}
              </div>

              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-[#EFE6D6] flex flex-wrap gap-4 text-xs text-[#5C554B]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#FAF7F2] border border-[#DED2BC]" /> Disponible
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#F9E3DC] border border-[#EAB8A8]" /> Bloqué propriétaire
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-[#D9EEF2] border border-[#99CFD9]" /> Réservation confirmée
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-indigo-100 border border-indigo-300" /> Google Calendar
                </span>
              </div>
            </div>

            {/* Action Panel */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E5DAC5] shadow-sm space-y-5">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#1A1917]">Action rapide</h3>
                <p className="text-xs text-[#5C554B] mt-1">
                  {selectedDates.length === 0
                    ? "Sélectionnez une ou plusieurs dates sur le calendrier à gauche."
                    : `${selectedDates.length} date(s) sélectionnée(s) : ${selectedDates[0]}${
                        selectedDates.length > 1 ? ` … ${selectedDates[selectedDates.length - 1]}` : ""
                      }`}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A443C] mb-1.5">
                  Note interne (visible uniquement par vous)
                </label>
                <input
                  type="text"
                  value={blockNote}
                  onChange={(e) => setBlockNote(e.target.value)}
                  placeholder="Ex: Réservation famille, Entretien piscine..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#4A443C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncGcal}
                  onChange={(e) => setSyncGcal(e.target.checked)}
                  className="rounded accent-[#0E4D5C]"
                />
                <span>Pousser aussi vers Google Calendar (si connecté)</span>
              </label>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={selectedDates.length === 0 || busyAction}
                  onClick={() => applyCalendarAction("block")}
                  className="w-full py-3.5 rounded-full bg-[#C46D46] hover:bg-[#B05C36] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Bloquer les dates sélectionnées</span>
                </button>
                <button
                  type="button"
                  disabled={selectedDates.length === 0 || busyAction}
                  onClick={() => applyCalendarAction("unblock")}
                  className="w-full py-3.5 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Débloquer / Rendre disponibles</span>
                </button>
                {selectedDates.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedDates([])}
                    className="text-xs text-[#8A7F70] hover:text-[#1A1917] py-1 cursor-pointer"
                  >
                    Effacer la sélection
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BOOKING REQUESTS */}
        {tab === "bookings" && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5DAC5] text-[#7D7467]">
                Aucune demande de réservation reçue pour le moment.
              </div>
            ) : (
              bookings.map((b) => {
                const whatsappReply = `https://wa.me/${b.guestPhone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                  `Bonjour ${b.guestName}, bonne nouvelle ! Votre demande pour la Villa Layel à Djerba du ${b.checkIn} au ${b.checkOut} est bien confirmée. Règlement sur place (${b.estimatedTotalEur} €) à la remise des clés.`
                )}`;

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl p-6 border border-[#E5DAC5] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DAC5] text-[#0E4D5C]">
                          {b.id}
                        </span>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            b.status === "confirmed"
                              ? "bg-emerald-100 text-emerald-800"
                              : b.status === "declined"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {b.status === "confirmed"
                            ? "Confirmée (Dates bloquées)"
                            : b.status === "declined"
                            ? "Refusée"
                            : "En attente de validation"}
                        </span>
                        <span className="text-xs text-[#8A7F70]">Règlement sur place : {b.estimatedTotalEur} €</span>
                      </div>

                      <h3 className="font-serif text-2xl font-semibold text-[#1A1917]">{b.guestName}</h3>
                      <p className="text-sm font-medium text-[#0E4D5C]">
                        Du <strong>{b.checkIn}</strong> au <strong>{b.checkOut}</strong> • {b.nights} nuits •{" "}
                        {b.guests} voyageurs
                      </p>
                      <p className="text-xs text-[#5C554B]">
                        📧 {b.guestEmail} • 📞 {b.guestPhone}
                      </p>
                      {b.message && (
                        <p className="text-xs text-[#4A443C] bg-[#FAF7F2] p-3 rounded-xl border border-[#EFE6D6] italic">
                          &ldquo;{b.message}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {b.status !== "confirmed" && (
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleBookingDecision(b.id, "confirmed")}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Confirmer & Bloquer dates</span>
                        </button>
                      )}
                      {b.status !== "declined" && (
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleBookingDecision(b.id, "declined")}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                          <span>Refuser</span>
                        </button>
                      )}
                      <a
                        href={whatsappReply}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white text-xs font-semibold"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: PRICING */}
        {tab === "pricing" && (
          <form
            onSubmit={handleSavePricing}
            className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-[#E5DAC5] space-y-5"
          >
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#1A1917]">Tarifs saisonniers (€ / nuit)</h3>
              <p className="text-xs text-[#5C554B] mt-1">
                Affichés automatiquement sur chaque jour du calendrier public pour estimer le montant à régler sur place.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4A443C] mb-1">
                  Basse saison (Nov – Mars) €
                </label>
                <input
                  type="number"
                  value={pricing.lowSeasonEur}
                  onChange={(e) => setPricing({ ...pricing, lowSeasonEur: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A443C] mb-1">
                  Moyenne saison (Avr–Juin, Sept–Oct) €
                </label>
                <input
                  type="number"
                  value={pricing.midSeasonEur}
                  onChange={(e) => setPricing({ ...pricing, midSeasonEur: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A443C] mb-1">
                  Haute saison (Juillet – Août) €
                </label>
                <input
                  type="number"
                  value={pricing.highSeasonEur}
                  onChange={(e) => setPricing({ ...pricing, highSeasonEur: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A443C] mb-1">Séjour minimum (nuits)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={pricing.minNights}
                  onChange={(e) => setPricing({ ...pricing, minNights: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busyAction}
              className="px-7 py-3.5 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white text-sm font-semibold cursor-pointer"
            >
              Enregistrer les tarifs
            </button>
          </form>
        )}

        {/* TAB 4: GOOGLE APIS & PHOTOS */}
        {tab === "apis" && (
          <div className="space-y-6">
            {/* Photos instructions */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5DAC5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FAF7F2] text-[#C46D46] flex items-center justify-center shrink-0">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold">Vos vraies photos de la Villa Layel</h3>
                  <p className="text-xs sm:text-sm text-[#5C554B] mt-1">
                    Copiez simplement vos fichiers <code>.jpg</code> / <code>.png</code> / <code>.webp</code> dans le
                    dossier <code className="px-1.5 py-0.5 bg-[#FAF7F2] rounded font-semibold">public/images/villa/</code>.
                    Dès qu&apos;une photo y est présente, le site remplace automatiquement les aperçus de démonstration !
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#FAF7F2] border border-[#E2D6C0] text-[#0E4D5C]">
                {galleryInfo.isUserPhotos ? `${galleryInfo.count} photos réelles détectées` : "Mode aperçu actif"}
              </span>
            </div>

            {/* 12 Google APIs status */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {apis.map((api) => (
                <div key={api.id} className="bg-white rounded-2xl p-5 border border-[#E5DAC5] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#1A1917]">{api.name}</h4>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        api.status === "live" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {api.status === "live" ? <CheckCircle2 className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      {api.status === "live" ? "Live" : "Démo"}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C554B]">{api.purpose}</p>
                  <p className="text-[11px] font-mono text-[#8A7F70] bg-[#FAF7F2] px-2.5 py-1 rounded-lg">
                    {api.envVar}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
