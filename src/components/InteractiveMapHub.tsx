"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Navigation,
  Star,
  Clock,
  Eye,
  ExternalLink,
  Car,
  Utensils,
  Umbrella,
  Landmark,
  ShoppingBag,
  X,
  Search,
  Loader2,
} from "lucide-react";
import { VILLA_CONFIG, NearbyPlace, RouteDestination } from "@/lib/villa-config";
import { useLanguage } from "./LanguageProvider";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
  }
}

export function InteractiveMapHub() {
  const { t } = useLanguage();
  const [category, setCategory] = useState<string>("all");
  const [places, setPlaces] = useState<NearbyPlace[]>(VILLA_CONFIG.demoPlaces);
  const [reviews, setReviews] = useState<{
    rating: number;
    count: number;
    highlights: { author: string; rating: number; text: string; relativeTime: string }[];
  } | null>(null);

  const [routes, setRoutes] = useState<RouteDestination[]>(VILLA_CONFIG.keyRoutes);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(VILLA_CONFIG.demoPlaces[0]);
  const [streetViewOpen, setStreetViewOpen] = useState(false);

  // Custom Google Routes API calculator
  const [customQuery, setCustomQuery] = useState("");
  const [customRoute, setCustomRoute] = useState<{
    destination: string;
    distanceKm: number;
    driveMinutes: number;
    summary: string;
  } | null>(null);
  const [calculatingRoute, setCalculatingRoute] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [googleMapLoaded, setGoogleMapLoaded] = useState(false);

  // Fetch Places API
  useEffect(() => {
    let active = true;
    fetch(`/api/google/places?category=${encodeURIComponent(category)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.places)) setPlaces(data.places);
        if (data.villaReviews) setReviews(data.villaReviews);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category]);

  // Fetch Routes API
  useEffect(() => {
    let active = true;
    fetch("/api/google/routes")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.routes)) setRoutes(data.routes);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load real Google Maps JS API if public key is set
  useEffect(() => {
    if (!mapsApiKey || !mapContainerRef.current) return;

    const initMap = () => {
      if (!window.google?.maps || !mapContainerRef.current) return;
      const center = { lat: VILLA_CONFIG.location.lat, lng: VILLA_CONFIG.location.lng };
      const map = new window.google.maps.Map(mapContainerRef.current, {
        center,
        zoom: 12,
        mapTypeControl: false,
        streetViewControl: true,
        styles: [
          { featureType: "water", elementType: "geometry", stylers: [{ color: "#7bc6d4" }] },
          { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#f6f0e4" }] },
          { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
        ],
      });

      // Villa Layel marker
      new window.google.maps.Marker({
        position: center,
        map,
        title: "Villa Layel — Chebabia, Djerba",
        label: { text: "Villa Layel", color: "#0E4D5C", fontWeight: "bold" },
      });

      // Nearby places markers
      places.forEach((p) => {
        const marker = new window.google.maps.Marker({
          position: { lat: p.lat, lng: p.lng },
          map,
          title: p.name,
        });
        marker.addListener("click", () => setSelectedPlace(p));
      });

      setGoogleMapLoaded(true);
    };

    if (window.google?.maps) {
      initMap();
      return;
    }

    const existing = document.getElementById("google-maps-js");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "google-maps-js";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${mapsApiKey}&language=fr`;
      script.async = true;
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      existing.addEventListener("load", initMap);
    }
  }, [mapsApiKey, places]);

  const handleCalculateCustomRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    setCalculatingRoute(true);
    try {
      const res = await fetch(`/api/google/routes?destination=${encodeURIComponent(customQuery.trim())}`);
      const data = await res.json();
      if (data.customRoute) setCustomRoute(data.customRoute);
    } finally {
      setCalculatingRoute(false);
    }
  };

  const { lat, lng } = VILLA_CONFIG.location;
  const googleMapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const streetViewDirectUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;

  // Convert lat/lng into relative SVG coordinates for the stylized interactive fallback map
  const projectPoint = (pLat: number, pLng: number) => {
    const x = ((pLng - 10.76) / (11.07 - 10.76)) * 100;
    const y = ((33.90 - pLat) / (33.90 - 33.72)) * 100;
    return {
      left: `${Math.max(8, Math.min(92, x))}%`,
      top: `${Math.max(10, Math.min(90, y))}%`,
    };
  };

  const categoryButtons = [
    { id: "all", label: "Tout", icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: "beach", label: "Plages", icon: <Umbrella className="w-3.5 h-3.5" /> },
    { id: "restaurant", label: "Restaurants", icon: <Utensils className="w-3.5 h-3.5" /> },
    { id: "culture", label: "Culture & Loisirs", icon: <Landmark className="w-3.5 h-3.5" /> },
    { id: "essentials", label: "Midoun Centre", icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  ];

  return (
    <section id="explorer" className="py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C46D46] block mb-3">
              {t.map.eyebrow}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1917] leading-tight mb-3">
              {t.map.title}
            </h2>
            <p className="text-base text-[#5C554B]">{t.map.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setStreetViewOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#DED2BC] hover:border-[#0E4D5C] text-[#1A1917] text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#C46D46]" />
              <span>{t.map.streetViewBtn}</span>
            </button>
            <a
              href={googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{t.map.openInGoogleMaps}</span>
            </a>
          </div>
        </div>

        {/* Main 2-column Map + Routes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#E2D6C0] bg-[#D9ECEE] shadow-lg relative min-h-[430px] flex flex-col">
            {mapsApiKey ? (
              <div ref={mapContainerRef} className="w-full h-full min-h-[430px]" />
            ) : (
              /* High-craft interactive Djerba stylized map when API key is in Demo Mode */
              <div className="relative flex-1 min-h-[430px] bg-gradient-to-br from-[#BFE4EB] via-[#CBEAEF] to-[#A9D6E2] overflow-hidden select-none">
                {/* Stylized Djerba Island silhouette */}
                <svg
                  viewBox="0 0 800 500"
                  className="absolute inset-0 w-full h-full"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <path
                    d="M110,165 Q230,90 420,105 Q610,115 695,215 Q725,305 635,380 Q510,435 330,415 Q170,395 105,300 Q75,230 110,165 Z"
                    fill="#F5EFE3"
                    stroke="#DFD1B8"
                    strokeWidth="4"
                  />
                  {/* Subtle roads */}
                  <path
                    d="M215,180 Q395,220 555,245 M430,145 Q475,235 585,335 M300,260 Q480,250 640,220"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                    opacity="0.8"
                  />
                  {/* Sea waves texture */}
                  <text x="58" y="80" fill="#0E4D5C" opacity="0.35" fontSize="13" letterSpacing="4" fontWeight="600">
                    MER MÉDITERRANÉE
                  </text>
                  <text x="520" y="458" fill="#0E4D5C" opacity="0.35" fontSize="12" letterSpacing="3" fontWeight="600">
                    LAGUNE DE DJERBA
                  </text>
                </svg>

                {/* Top pill */}
                <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold text-[#0E4D5C] shadow-sm border border-[#E2D6C0]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Chebabia • {VILLA_CONFIG.location.dmsLabel}</span>
                </div>

                {/* Nearby place pins */}
                {places.map((p) => {
                  const pos = projectPoint(p.lat, p.lng);
                  const isSel = selectedPlace?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlace(p)}
                      style={pos}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-md transition-all cursor-pointer flex items-center gap-1 ${
                        isSel
                          ? "bg-[#C46D46] text-white scale-110 z-30 ring-4 ring-[#C46D46]/30"
                          : "bg-white/95 text-[#1A1917] hover:bg-[#0E4D5C] hover:text-white border border-[#DED2BC]"
                      }`}
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="max-w-[115px] truncate">{p.name}</span>
                    </button>
                  );
                })}

                {/* Villa Layel Center Pin */}
                <div
                  style={projectPoint(lat, lng)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
                >
                  <div className="px-3.5 py-1.5 rounded-full bg-[#0E4D5C] text-white text-xs font-bold shadow-xl ring-4 ring-white/80 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#F2C98A] animate-ping" />
                    <span>Villa Layel</span>
                  </div>
                </div>

                {/* Selected place floating card */}
                {selectedPlace && (
                  <div className="absolute bottom-4 inset-x-4 z-30 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-[#E7DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif text-lg font-bold text-[#1A1917]">{selectedPlace.name}</h4>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C46D46]">
                          <Star className="w-3.5 h-3.5 fill-[#E8A54B] text-[#E8A54B]" />
                          {selectedPlace.rating}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C554B] mt-0.5">{selectedPlace.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="block text-sm font-bold text-[#0E4D5C]">
                          {selectedPlace.driveMinutes} min
                        </span>
                        <span className="block text-[11px] text-[#8A7F70]">{selectedPlace.distanceKm} km</span>
                      </div>
                      <a
                        href={
                          selectedPlace.googleMapsUri ||
                          `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${selectedPlace.lat},${selectedPlace.lng}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-[#0E4D5C] text-white hover:bg-[#0B3B47] transition-colors"
                        title="Itinéraire Google Maps"
                      >
                        <Navigation className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
            {mapsApiKey && !googleMapLoaded && (
              <div className="absolute inset-0 bg-[#F4EDE2] flex items-center justify-center text-sm text-[#5C554B]">
                Chargement de Google Maps...
              </div>
            )}
          </div>

          {/* Right Panel: Google Routes API Live Travel Times */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E7DEC8] p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif text-2xl font-semibold text-[#1A1917] flex items-center gap-2">
                  <Car className="w-5 h-5 text-[#0E4D5C]" />
                  <span>{t.map.routesTitle}</span>
                </h3>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E7DEC8] text-[#7D6644]">
                  En voiture
                </span>
              </div>

              <div className="space-y-3 mb-6">
                {routes.map((route) => (
                  <div
                    key={route.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] hover:bg-[#F2EBE0] transition-colors border border-[#EFE6D6]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1A1917]">{route.name}</p>
                      <p className="text-xs text-[#7D7467]">{route.summary}</p>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0E4D5C] text-white text-xs font-bold">
                        <Clock className="w-3 h-3" />
                        {route.driveMinutes} min
                      </span>
                      <span className="block text-[11px] text-[#8A7F70] mt-1">{route.distanceKm} km</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Custom Route Calculator */}
            <div className="pt-5 border-t border-[#EAE1D0]">
              <form onSubmit={handleCalculateCustomRoute} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8A7F70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder={t.map.customRoutePlaceholder}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DED2BC] text-xs sm:text-sm focus:outline-none focus:border-[#0E4D5C]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={calculatingRoute}
                  className="px-4 py-2.5 rounded-xl bg-[#C46D46] hover:bg-[#B05C36] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  {calculatingRoute ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{t.map.calculateRoute}</span>
                </button>
              </form>

              {customRoute && (
                <div className="mt-3 p-3.5 rounded-2xl bg-[#0E4D5C]/8 border border-[#0E4D5C]/20 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#0E4D5C]">Villa Layel → {customRoute.destination}</p>
                    <p className="text-[#5C554B]">{customRoute.summary}</p>
                  </div>
                  <div className="text-right font-bold text-[#0E4D5C] shrink-0 ml-2">
                    {customRoute.driveMinutes} min ({customRoute.distanceKm} km)
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Google Places API Filterable Cards */}
        <div className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1917] flex items-center gap-2.5">
                <span>{t.map.placesTitle}</span>
                <span className="text-[11px] font-sans font-semibold px-2.5 py-1 rounded-full bg-[#F2EBE0] text-[#0E4D5C]">
                  Autour de Chebabia
                </span>
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {categoryButtons.map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setCategory(btn.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    category === btn.id
                      ? "bg-[#0E4D5C] text-white shadow-sm"
                      : "bg-white text-[#4A443C] border border-[#E2D6C0] hover:border-[#0E4D5C]"
                  }`}
                >
                  {btn.icon}
                  <span>{btn.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {places.map((place) => (
              <div
                key={place.id}
                onClick={() => setSelectedPlace(place)}
                className={`p-5 rounded-2xl bg-white border transition-all cursor-pointer flex flex-col justify-between ${
                  selectedPlace?.id === place.id
                    ? "border-[#0E4D5C] shadow-md ring-1 ring-[#0E4D5C]/20"
                    : "border-[#EAE1D0] hover:border-[#C46D46]/50 hover:shadow-md"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1A1917] bg-[#FAF7F2] px-2 py-0.5 rounded-full border border-[#EAE1D0]">
                      <Star className="w-3 h-3 fill-[#E8A54B] text-[#E8A54B]" />
                      {place.rating}
                      <span className="text-[#8A7F70] font-normal">({place.userRatingCount})</span>
                    </span>
                    <span className="text-xs font-bold text-[#0E4D5C]">{place.driveMinutes} min</span>
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-[#1A1917] leading-snug mb-1.5">
                    {place.name}
                  </h4>
                  <p className="text-xs text-[#645C52] leading-relaxed line-clamp-3">{place.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F2EBE0] flex items-center justify-between text-[11px] text-[#8A7F70]">
                  <span className="truncate max-w-[140px]">{place.address}</span>
                  <span className="font-semibold text-[#C46D46] shrink-0">{place.distanceKm} km</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Google Reviews Showcase */}
        {reviews && (
          <div className="rounded-3xl bg-white border border-[#E7DEC8] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="shrink-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-serif text-4xl font-bold text-[#1A1917]">{reviews.rating}</span>
                <div className="flex text-[#E8A54B]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0E4D5C]">
                Avis de nos voyageurs • {reviews.count} séjours
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
              {reviews.highlights.map((rev, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EFE6D6]">
                  <p className="text-xs sm:text-sm text-[#3F3A34] italic mb-2">&ldquo;{rev.text}&rdquo;</p>
                  <div className="flex items-center justify-between text-[11px] text-[#8A7F70]">
                    <span className="font-semibold text-[#1A1917]">{rev.author}</span>
                    <span>{rev.relativeTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Google Street View Modal */}
      {streetViewOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setStreetViewOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0E4D5C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Eye className="w-5 h-5 text-[#F2C98A]" />
                <div>
                  <h3 className="font-serif text-xl font-semibold">Vue 360° — Chebabia & Midoun</h3>
                  <p className="text-xs text-white/75">Explorez le quartier paisible autour de la Villa Layel</p>
                </div>
              </div>
              <button
                onClick={() => setStreetViewOpen(false)}
                className="p-2 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {mapsApiKey ? (
                <iframe
                  title="Google Street View Villa Layel"
                  className="w-full h-[420px] rounded-2xl border border-[#E7DEC8]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.google.com/maps/embed/v1/streetview?key=${mapsApiKey}&location=${lat},${lng}&heading=210&pitch=5&fov=80`}
                />
              ) : (
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7DEC8] p-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#0E4D5C]/10 text-[#0E4D5C] mx-auto flex items-center justify-center">
                    <Eye className="w-7 h-7" />
                  </div>
                  <h4 className="font-serif text-2xl font-semibold text-[#1A1917]">
                    Panorama 360° autour de la Villa Layel
                  </h4>
                  <p className="text-sm text-[#5C554B] max-w-lg mx-auto">
                    Découvrez les alentours de Chebabia et la route vers Midoun et les plages en panorama 360° :
                  </p>
                  <a
                    href={streetViewDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0E4D5C] text-white text-sm font-semibold hover:bg-[#0B3B47] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Explorer la vue 360° à Chebabia</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
