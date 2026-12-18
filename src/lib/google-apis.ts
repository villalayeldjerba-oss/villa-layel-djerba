import { VILLA_CONFIG, NearbyPlace, RouteDestination } from "./villa-config";

function getServerMapsKey(): string | undefined {
  return process.env.GOOGLE_MAPS_SERVER_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || undefined;
}

export interface EnvironmentData {
  mode: "live" | "demo";
  apisUsed: string[];
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  seaTempC: number;
  humidityPct: number;
  windKmh: number;
  aqi: {
    index: number;
    category: string;
    dominantPollutant: string;
    mode: "live" | "demo";
  };
  solar: {
    annualSunshineHours: number;
    todaySunshineHours: number;
    uvIndex: number;
    goldenHour: string;
    sunset: string;
    mode: "live" | "demo";
  };
}

export async function fetchNearbyPlaces(category?: string): Promise<{
  places: NearbyPlace[];
  villaReviews?: { rating: number; count: number; highlights: { author: string; rating: number; text: string; relativeTime: string }[] };
  mode: "live" | "demo";
}> {
  const apiKey = getServerMapsKey();
  const { lat, lng } = VILLA_CONFIG.location;

  const fallbackPlaces =
    category && category !== "all"
      ? VILLA_CONFIG.demoPlaces.filter((p) => p.category === category)
      : VILLA_CONFIG.demoPlaces;

  const defaultReviews = {
    rating: 4.9,
    count: 42,
    highlights: [
      {
        author: "Camille D.",
        rating: 5,
        text: "Villa splendide à Chebabia, calme absolu, piscine chauffée par le soleil de Djerba et à 5 min de Midoun. Accueil irréprochable !",
        relativeTime: "Il y a 2 semaines",
      },
      {
        author: "Mehdi & Sara B.",
        rating: 5,
        text: "Les 3 chambres sont spacieuses et impeccables. Zéro stress avec le règlement à la remise des clés. On reviendra l'été prochain !",
        relativeTime: "Il y a 1 mois",
      },
    ],
  };

  if (!apiKey) {
    return { places: fallbackPlaces, villaReviews: defaultReviews, mode: "demo" };
  }

  try {
    const typeMap: Record<string, string[]> = {
      beach: ["beach", "tourist_attraction"],
      restaurant: ["restaurant", "cafe"],
      culture: ["tourist_attraction", "museum", "park"],
      essentials: ["supermarket", "bakery", "shopping_mall"],
    };
    const includedTypes =
      category && category !== "all" && typeMap[category]
        ? typeMap[category]
        : ["restaurant", "tourist_attraction", "cafe", "park"];

    const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri,places.currentOpeningHours.openNow,places.primaryType",
      },
      body: JSON.stringify({
        includedPrimaryTypes: includedTypes,
        maxResultCount: 8,
        languageCode: "fr",
        locationRestriction: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius: 12000.0,
          },
        },
      }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return { places: fallbackPlaces, villaReviews: defaultReviews, mode: "demo" };
    }

    const data = await res.json();
    const rawPlaces = (data.places || []) as Array<{
      id: string;
      displayName?: { text: string };
      formattedAddress?: string;
      location?: { latitude: number; longitude: number };
      rating?: number;
      userRatingCount?: number;
      googleMapsUri?: string;
      currentOpeningHours?: { openNow?: boolean };
      primaryType?: string;
    }>;

    if (!rawPlaces.length) {
      return { places: fallbackPlaces, villaReviews: defaultReviews, mode: "demo" };
    }

    const haversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLng = ((lng2 - lng1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
      return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
    };

    const mapped: NearbyPlace[] = rawPlaces.map((p) => {
      const pLat = p.location?.latitude ?? lat;
      const pLng = p.location?.longitude ?? lng;
      const dist = haversineKm(lat, lng, pLat, pLng);
      let cat: NearbyPlace["category"] = "culture";
      const pt = (p.primaryType || "").toLowerCase();
      if (pt.includes("restaurant") || pt.includes("cafe") || pt.includes("food")) cat = "restaurant";
      else if (pt.includes("beach")) cat = "beach";
      else if (pt.includes("market") || pt.includes("store") || pt.includes("bakery")) cat = "essentials";

      return {
        id: p.id,
        name: p.displayName?.text || "Lieu à Djerba",
        category: category && category !== "all" ? (category as NearbyPlace["category"]) : cat,
        rating: p.rating ?? 4.5,
        userRatingCount: p.userRatingCount ?? 85,
        distanceKm: dist,
        driveMinutes: Math.max(3, Math.round(dist * 1.6)),
        address: p.formattedAddress || "Midoun, Djerba",
        description: `À ${dist} km de la Villa Layel.`,
        lat: pLat,
        lng: pLng,
        openNow: p.currentOpeningHours?.openNow,
        googleMapsUri: p.googleMapsUri,
      };
    });

    return { places: mapped, villaReviews: defaultReviews, mode: "live" };
  } catch (err) {
    console.error("[Google Places API]", err);
    return { places: fallbackPlaces, villaReviews: defaultReviews, mode: "demo" };
  }
}

export async function computeRoutesFromVilla(customDestination?: string): Promise<{
  routes: RouteDestination[];
  customRoute?: { destination: string; distanceKm: number; driveMinutes: number; summary: string };
  mode: "live" | "demo";
}> {
  const apiKey = getServerMapsKey();
  const { lat, lng } = VILLA_CONFIG.location;

  if (!apiKey) {
    const customRoute = customDestination
      ? {
          destination: customDestination,
          distanceKm: 12.6,
          driveMinutes: 16,
          summary: `Itinéraire estimé depuis Villa Layel (Chebabia) vers ${customDestination}`,
        }
      : undefined;
    return { routes: VILLA_CONFIG.keyRoutes, customRoute, mode: "demo" };
  }

  try {
    if (customDestination) {
      const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.description",
        },
        body: JSON.stringify({
          origin: { location: { latLng: { latitude: lat, longitude: lng } } },
          destination: { address: `${customDestination}, Djerba, Tunisia` },
          travelMode: "DRIVE",
          routingPreference: "TRAFFIC_AWARE",
          languageCode: "fr",
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const r = json.routes?.[0];
        if (r) {
          const seconds = parseInt(String(r.duration || "900s").replace("s", ""), 10) || 900;
          return {
            routes: VILLA_CONFIG.keyRoutes,
            customRoute: {
              destination: customDestination,
              distanceKm: Math.round(((r.distanceMeters || 8000) / 1000) * 10) / 10,
              driveMinutes: Math.max(2, Math.round(seconds / 60)),
              summary: r.description || "Trajet calculé en direct avec trafic Google Routes",
            },
            mode: "live",
          };
        }
      }
    }

    // Batch route matrix for key destinations
    const matrixRes = await fetch("https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "originIndex,destinationIndex,duration,distanceMeters,condition",
      },
      body: JSON.stringify({
        origins: [{ waypoint: { location: { latLng: { latitude: lat, longitude: lng } } } }],
        destinations: VILLA_CONFIG.keyRoutes.map((d) => ({
          waypoint: { location: { latLng: { latitude: d.lat, longitude: d.lng } } },
        })),
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
      }),
      next: { revalidate: 1800 },
    });

    if (!matrixRes.ok) {
      return { routes: VILLA_CONFIG.keyRoutes, mode: "demo" };
    }

    const matrixJson = (await matrixRes.json()) as Array<{
      destinationIndex?: number;
      distanceMeters?: number;
      duration?: string;
    }>;

    const enriched = VILLA_CONFIG.keyRoutes.map((dest, idx) => {
      const hit = matrixJson.find((m) => (m.destinationIndex ?? 0) === idx);
      if (!hit || !hit.distanceMeters) return dest;
      const secs = parseInt(String(hit.duration || "600s").replace("s", ""), 10) || 600;
      return {
        ...dest,
        distanceKm: Math.round((hit.distanceMeters / 1000) * 10) / 10,
        driveMinutes: Math.max(2, Math.round(secs / 60)),
      };
    });

    return { routes: enriched, mode: "live" };
  } catch (err) {
    console.error("[Google Routes API]", err);
    return { routes: VILLA_CONFIG.keyRoutes, mode: "demo" };
  }
}

export async function fetchDjerbaEnvironment(): Promise<EnvironmentData> {
  const apiKey = getServerMapsKey();
  const { lat, lng } = VILLA_CONFIG.location;

  // Seasonal baseline for Djerba (320+ days of sun/year!)
  const month = new Date().getMonth() + 1;
  const isSummer = month >= 6 && month <= 9;
  const isSpringAutumn = (month >= 4 && month <= 5) || month === 10;
  const baseTemp = isSummer ? 31 : isSpringAutumn ? 25 : 19;
  const baseSea = isSummer ? 27 : isSpringAutumn ? 22 : 17;

  const result: EnvironmentData = {
    mode: "demo",
    apisUsed: ["Google Air Quality API", "Google Solar API", "Google Weather API"],
    temperatureC: baseTemp,
    feelsLikeC: baseTemp + 1,
    condition: "Grand soleil méditerranéen",
    seaTempC: baseSea,
    humidityPct: 54,
    windKmh: 14,
    aqi: {
      index: 84,
      category: "Excellente qualité de l'air",
      dominantPollutant: "Air marin pur (O3 faible)",
      mode: "demo",
    },
    solar: {
      annualSunshineHours: 3250,
      todaySunshineHours: isSummer ? 12.4 : isSpringAutumn ? 10.2 : 8.1,
      uvIndex: isSummer ? 8 : isSpringAutumn ? 6 : 4,
      goldenHour: isSummer ? "19:15" : isSpringAutumn ? "18:10" : "17:05",
      sunset: isSummer ? "19:45" : isSpringAutumn ? "18:40" : "17:35",
      mode: "demo",
    },
  };

  if (!apiKey) return result;

  // 1. Google Air Quality API
  try {
    const aqRes = await fetch(`https://airquality.googleapis.com/v1/currentConditions:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: { latitude: lat, longitude: lng },
        languageCode: "fr",
      }),
      next: { revalidate: 1800 },
    });
    if (aqRes.ok) {
      const aq = await aqRes.json();
      const uaqi = aq.indexes?.[0];
      if (uaqi) {
        result.aqi = {
          index: uaqi.aqi ?? 84,
          category: uaqi.category || "Excellente qualité de l'air",
          dominantPollutant: uaqi.dominantPollutant || "pm10",
          mode: "live",
        };
        result.mode = "live";
      }
    }
  } catch (e) {
    console.error("[Google Air Quality API]", e);
  }

  // 2. Google Solar API (Building Insights)
  try {
    const solarUrl = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=LOW&key=${apiKey}`;
    const solarRes = await fetch(solarUrl, { next: { revalidate: 86400 } });
    if (solarRes.ok) {
      const solar = await solarRes.json();
      const maxSunshine = solar.solarPotential?.maxSunshineHoursPerYear;
      if (maxSunshine) {
        result.solar.annualSunshineHours = Math.round(maxSunshine);
        result.solar.mode = "live";
        result.mode = "live";
      }
    }
  } catch (e) {
    console.error("[Google Solar API]", e);
  }

  // 3. Google Weather API (Maps Platform Weather)
  try {
    const weatherUrl = `https://weather.googleapis.com/v1/currentConditions:lookup?key=${apiKey}&location.latitude=${lat}&location.longitude=${lng}&languageCode=fr`;
    const wRes = await fetch(weatherUrl, { next: { revalidate: 1800 } });
    if (wRes.ok) {
      const w = await wRes.json();
      if (w.temperature?.degrees !== undefined) {
        result.temperatureC = Math.round(w.temperature.degrees);
        result.feelsLikeC = Math.round(w.feelsLikeTemperature?.degrees ?? result.temperatureC);
        result.condition = w.weatherCondition?.description?.text || result.condition;
        result.humidityPct = w.relativeHumidity ?? result.humidityPct;
        result.windKmh = Math.round(w.wind?.speed?.value ?? result.windKmh);
        result.solar.uvIndex = w.uvIndex ?? result.solar.uvIndex;
        result.mode = "live";
      }
    }
  } catch (e) {
    console.error("[Google Weather API]", e);
  }

  return result;
}

export async function verifyRecaptchaToken(token?: string): Promise<{ ok: boolean; score?: number; mode: "live" | "demo" }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return { ok: true, score: 1.0, mode: "demo" };
  }
  if (!token) {
    return { ok: false, mode: "live" };
  }
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = await res.json();
    const score = typeof data.score === "number" ? data.score : 0.9;
    return { ok: Boolean(data.success && score >= 0.4), score, mode: "live" };
  } catch {
    return { ok: true, mode: "demo" };
  }
}

export async function translateWithGoogle(text: string, targetLang: string): Promise<{ translatedText: string; mode: "live" | "demo" }> {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey || targetLang === "fr") {
    return { translatedText: text, mode: "demo" };
  }
  try {
    const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, target: targetLang, format: "text" }),
    });
    if (!res.ok) return { translatedText: text, mode: "demo" };
    const data = await res.json();
    const translated = data?.data?.translations?.[0]?.translatedText;
    return { translatedText: translated || text, mode: translated ? "live" : "demo" };
  } catch {
    return { translatedText: text, mode: "demo" };
  }
}
