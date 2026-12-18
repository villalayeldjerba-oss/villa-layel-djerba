import { NextResponse } from "next/server";
import { isGoogleCalendarConfigured } from "@/lib/google-calendar";
import { isAppsScriptConfigured, isGoogleSheetsApiConfigured, isIcalConfigured } from "@/lib/google-workspace";

export async function GET() {
  const hasAppsScript = isAppsScriptConfigured();
  const hasSheetsApi = isGoogleSheetsApiConfigured();
  const hasIcal = isIcalConfigured();
  const hasMapsPublic = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  const hasMapsServer = Boolean(process.env.GOOGLE_MAPS_SERVER_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasCalendar = hasAppsScript || isGoogleCalendarConfigured() || hasIcal;
  const hasSheets = hasAppsScript || hasSheetsApi;
  const hasFirebase = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  const hasTranslate = Boolean(process.env.GOOGLE_TRANSLATE_API_KEY);
  const hasRecaptcha = Boolean(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && process.env.RECAPTCHA_SECRET_KEY);
  const hasAnalytics = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

  const apis = [
    {
      id: "sheets-gmail",
      name: "Google Sheets + Alerte Gmail (Gratuit)",
      purpose: "Tarifs saisonniers, tarifs spéciaux, suivi des demandes & notifications Gmail",
      status: hasSheets ? "live" : "demo",
      envVar: "GOOGLE_APPS_SCRIPT_URL",
    },
    {
      id: "maps-js",
      name: "Google Maps JavaScript API",
      purpose: "Carte interactive stylisée centrée sur Chebabia / Midoun",
      status: hasMapsPublic ? "live" : "demo",
      envVar: "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
    },
    {
      id: "places-new",
      name: "Google Places API (New)",
      purpose: "Plages, restaurants, culture & avis autour de la Villa Layel",
      status: hasMapsServer ? "live" : "demo",
      envVar: "GOOGLE_MAPS_SERVER_API_KEY",
    },
    {
      id: "routes",
      name: "Google Routes API",
      purpose: "Temps de trajet en direct (Aéroport DJE, Midoun, Sidi Mahrez)",
      status: hasMapsServer ? "live" : "demo",
      envVar: "GOOGLE_MAPS_SERVER_API_KEY",
    },
    {
      id: "street-view",
      name: "Google Street View API",
      purpose: "Immersion visuelle des alentours de Midoun & Djerba",
      status: hasMapsPublic ? "live" : "demo",
      envVar: "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
    },
    {
      id: "air-quality",
      name: "Google Air Quality API",
      purpose: "Indice de qualité de l'air marin en direct à Chebabia",
      status: hasMapsServer ? "live" : "demo",
      envVar: "GOOGLE_MAPS_SERVER_API_KEY",
    },
    {
      id: "solar-weather",
      name: "Google Solar & Weather APIs",
      purpose: "Ensoleillement annuel, météo locale & heure dorée piscine",
      status: hasMapsServer ? "live" : "demo",
      envVar: "GOOGLE_MAPS_SERVER_API_KEY",
    },
    {
      id: "gemini",
      name: "Google Gemini AI API",
      purpose: "Concierge Layel IA & générateur d'itinéraires sur mesure à Djerba",
      status: hasGemini ? "live" : "demo",
      envVar: "GEMINI_API_KEY",
    },
    {
      id: "calendar",
      name: "Google Calendar API",
      purpose: "Synchronisation bidirectionnelle des dates bloquées du propriétaire",
      status: hasCalendar ? "live" : "demo",
      envVar: "GOOGLE_CALENDAR_ID",
    },
    {
      id: "firebase",
      name: "Firebase (Auth Google + Firestore)",
      purpose: "Connexion Google Sign-In Propriétaire & base temps réel sécurisée",
      status: hasFirebase ? "live" : "demo",
      envVar: "NEXT_PUBLIC_FIREBASE_API_KEY",
    },
    {
      id: "translate",
      name: "Google Cloud Translation API",
      purpose: "Traduction dynamique multilingue (FR / EN / DE / IT / AR)",
      status: hasTranslate ? "live" : "demo",
      envVar: "GOOGLE_TRANSLATE_API_KEY",
    },
    {
      id: "recaptcha",
      name: "Google reCAPTCHA v3",
      purpose: "Protection invisible anti-spam sur le formulaire de réservation",
      status: hasRecaptcha ? "live" : "demo",
      envVar: "NEXT_PUBLIC_RECAPTCHA_SITE_KEY",
    },
    {
      id: "analytics",
      name: "Google Analytics 4 & Fonts",
      purpose: "Suivi des visites, conversions & typographie haute couture",
      status: hasAnalytics ? "live" : "demo",
      envVar: "NEXT_PUBLIC_GA_MEASUREMENT_ID",
    },
  ];

  const liveCount = apis.filter((a) => a.status === "live").length;
  return NextResponse.json({ apis, liveCount, totalCount: apis.length });
}
