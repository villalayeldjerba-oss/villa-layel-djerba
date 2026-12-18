export interface SpecialRatePeriod {
  startDate: string; // YYYY-MM-DD (inclusive)
  endDate: string;   // YYYY-MM-DD (inclusive)
  rateEur: number;
  label?: string;
}

export interface VillaPricing {
  lowSeasonEur: number;   // Nov - Mars
  midSeasonEur: number;   // Avril - Juin, Sept - Oct
  highSeasonEur: number;  // Juillet - Août
  cleaningFeeEur: number;
  minNights: number;
  currency: string;
  specialRates?: SpecialRatePeriod[];
}

export interface NearbyPlace {
  id: string;
  name: string;
  category: "beach" | "restaurant" | "culture" | "essentials";
  rating: number;
  userRatingCount: number;
  distanceKm: number;
  driveMinutes: number;
  address: string;
  description: string;
  lat: number;
  lng: number;
  openNow?: boolean;
  googleMapsUri?: string;
}

export interface RouteDestination {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  distanceKm: number;
  driveMinutes: number;
  summary: string;
}

export const VILLA_CONFIG = {
  name: "Villa Layel",
  tagline: "L'Art de Vivre Djerbien",
  location: {
    neighborhood: "Chebabia",
    city: "Midoun",
    island: "Djerba",
    country: "Tunisie",
    fullLabel: "Chebabia, à 5 min du centre de Midoun — Djerba",
    dmsLabel: "33°46'34.6\"N 10°59'25.5\"E",
    lat: Number(process.env.NEXT_PUBLIC_VILLA_LAT || 33.776278),
    lng: Number(process.env.NEXT_PUBLIC_VILLA_LNG || 10.990417),
  },
  capacity: {
    bedrooms: 3,
    maxGuests: 6,
    bathrooms: 2,
    poolSize: "Piscine privée",
    livingAreaSqm: 210,
    gardenAreaSqm: 650,
  },
  paymentPolicy: {
    onlinePaymentRequired: false,
    method: "on_site" as const,
    summaryFr: "Aucun paiement en ligne — règlement 100 % sur place lors de la remise des clés.",
  },
  contact: {
    phone: process.env.NEXT_PUBLIC_OWNER_PHONE || "",
    whatsapp: process.env.NEXT_PUBLIC_OWNER_WHATSAPP || "",
    whatsappLink: process.env.NEXT_PUBLIC_WHATSAPP_LINK || "",
    email: process.env.NEXT_PUBLIC_OWNER_EMAIL || "villa.layel.djerba@gmail.com",
  },
  defaultPricing: {
    lowSeasonEur: 145,
    midSeasonEur: 195,
    highSeasonEur: 265,
    cleaningFeeEur: 0,
    minNights: 3,
    currency: "EUR",
  } satisfies VillaPricing,
  bedrooms: [
    {
      id: "suite-parentale-layel",
      name: "Suite parentale Layel",
      bed: "Lit Double",
      details: "Baie vitrée ouvrant directement sur la terrasse et la piscine, grand dressing en bois sombre, fauteuil bouclé & climatisation.",
      guests: 2,
    },
    {
      id: "chambre-double-ayoub",
      name: "Chambre double Ayoub",
      bed: "Lit Double avec tête capitonnée",
      details: "Accès direct à la piscine par grande baie coulissante, luminaires en fibres naturelles & climatisation réversible.",
      guests: 2,
    },
    {
      id: "chambre-twin",
      name: "Chambre Twin",
      bed: "2 Lits Simples confortables",
      details: "Idéale pour enfants ou amis, grand placard toute hauteur en bois sombre, linge en coton djerbien & climatisation.",
      guests: 2,
    },
  ],
  amenities: [
    { id: "pool", label: "Piscine privée avec lame d'eau", category: "Extérieur" },
    { id: "ac", label: "Climatisation réversible & volets roulants", category: "Confort" },
    { id: "wifi", label: "Wi-Fi sur place", category: "Connectivité" },
    { id: "kitchen", label: "Cuisine équipée (four, lave-vaisselle, lave-linge)", category: "Intérieur" },
    { id: "bbq", label: "Barbecue & grande terrasse au bord de la piscine", category: "Extérieur" },
    { id: "parking", label: "Parking privé pour 2 voitures", category: "Accès" },
    { id: "linen", label: "2 Salles d'eau modernes à l'italienne & linge fourni", category: "Services" },
    { id: "checkin", label: "Accueil personnalisé & remise des clés", category: "Services" },
  ],
  demoPlaces: [
    {
      id: "midoun-centre",
      name: "Centre-ville de Midoun & Souk",
      category: "essentials",
      rating: 4.5,
      userRatingCount: 1420,
      distanceKm: 4.4,
      driveMinutes: 5,
      address: "Avenue Habib Bourguiba, Midoun, Djerba",
      description: "Marché traditionnel du vendredi, cafés animés, boutiques artisanales et commerces à 5 minutes.",
      lat: 33.8081,
      lng: 10.9923,
      openNow: true,
    },
    {
      id: "plage-aghir",
      name: "Plage & Lagune d'Aghir",
      category: "beach",
      rating: 4.6,
      userRatingCount: 1850,
      distanceKm: 4.8,
      driveMinutes: 6,
      address: "Route Touristique d'Aghir, Djerba",
      description: "La plage la plus proche de la villa : eaux cristallines peu profondes, balades à cheval et sports nautiques.",
      lat: 33.7538,
      lng: 11.0215,
      openNow: true,
    },
    {
      id: "plage-seguia",
      name: "Plage de la Séguia",
      category: "beach",
      rating: 4.6,
      userRatingCount: 1640,
      distanceKm: 7.2,
      driveMinutes: 10,
      address: "Route de la Séguia, Midoun, Djerba",
      description: "Plage sauvage et paisible réputée pour son sable fin doré et ses couchers de soleil.",
      lat: 33.7991,
      lng: 11.0468,
      openNow: true,
    },
    {
      id: "plage-sidi-mahrez",
      name: "Plage de Sidi Mahrez",
      category: "beach",
      rating: 4.7,
      userRatingCount: 3890,
      distanceKm: 10.2,
      driveMinutes: 13,
      address: "Zone Touristique, Sidi Mahrez, Djerba",
      description: "Grande plage emblématique aux eaux turquoise calmes, idéale pour toute la famille.",
      lat: 33.8482,
      lng: 11.0076,
      openNow: true,
    },
    {
      id: "djerba-explore",
      name: "Parc Djerba Explore & Crocodiles",
      category: "culture",
      rating: 4.5,
      userRatingCount: 4120,
      distanceKm: 8.9,
      driveMinutes: 12,
      address: "Phare de Taguermess, Midoun, Djerba",
      description: "Musée Lalla Hadria, village traditionnel djerbien et célèbre ferme aux crocodiles.",
      lat: 33.8199,
      lng: 11.0469,
      openNow: true,
    },
    {
      id: "djerbahood",
      name: "Djerbahood (Erriadh)",
      category: "culture",
      rating: 4.7,
      userRatingCount: 5230,
      distanceKm: 16.9,
      driveMinutes: 21,
      address: "Village d'Erriadh, Djerba",
      description: "Musée de street-art à ciel ouvert dans l'un des plus anciens villages de Djerba.",
      lat: 33.8213,
      lng: 10.8548,
      openNow: true,
    },
    {
      id: "restaurant-fatroucha",
      name: "Restaurant Fatroucha",
      category: "restaurant",
      rating: 4.6,
      userRatingCount: 980,
      distanceKm: 4.6,
      driveMinutes: 6,
      address: "Midoun, Djerba",
      description: "Cuisine tunisienne et djerbienne authentique dans un décor chaleureux à 6 minutes de la villa.",
      lat: 33.8095,
      lng: 10.9961,
      openNow: true,
    },
    {
      id: "djerba-golf",
      name: "Djerba Golf Club",
      category: "culture",
      rating: 4.4,
      userRatingCount: 620,
      distanceKm: 8.6,
      driveMinutes: 11,
      address: "Zone Touristique, Midoun, Djerba",
      description: "Parcours 27 trous entre palmiers et mer Méditerranée.",
      lat: 33.8321,
      lng: 11.0221,
      openNow: true,
    },
  ] satisfies NearbyPlace[],
  keyRoutes: [
    {
      id: "midoun",
      name: "Midoun Centre & Souk",
      category: "Proximité",
      lat: 33.8081,
      lng: 10.9923,
      distanceKm: 4.4,
      driveMinutes: 5,
      summary: "Route directe depuis Chebabia",
    },
    {
      id: "aghir",
      name: "Plage & Lagune d'Aghir",
      category: "Plage",
      lat: 33.7538,
      lng: 11.0215,
      distanceKm: 4.8,
      driveMinutes: 6,
      summary: "La plage la plus proche de la villa",
    },
    {
      id: "seguia",
      name: "Plage de la Séguia",
      category: "Plage",
      lat: 33.7991,
      lng: 11.0468,
      distanceKm: 7.2,
      driveMinutes: 10,
      summary: "Accès facile vers la côte est",
    },
    {
      id: "djerba-explore",
      name: "Phare Taguermess & Djerba Explore",
      category: "Loisirs",
      lat: 33.8199,
      lng: 11.0469,
      distanceKm: 8.9,
      driveMinutes: 12,
      summary: "Via Midoun & Zone Touristique",
    },
    {
      id: "airport",
      name: "Aéroport Djerba-Zarzis (DJE)",
      category: "Aéroport",
      lat: 33.875,
      lng: 10.7755,
      distanceKm: 28.4,
      driveMinutes: 32,
      summary: "Transfert facile en taxi ou voiture",
    },
  ] satisfies RouteDestination[],
};

export function getNightlyRateForDate(
  dateStr: string,
  pricing: VillaPricing
): { rate: number; season: "high" | "mid" | "low" | "special"; label?: string } {
  // Check custom date-range rates from Google Sheets "Tarifs_Speciaux" first
  if (Array.isArray(pricing.specialRates)) {
    for (const period of pricing.specialRates) {
      if (dateStr >= period.startDate && dateStr <= period.endDate && period.rateEur > 0) {
        return { rate: period.rateEur, season: "special", label: period.label };
      }
    }
  }
  const month = Number(dateStr.split("-")[1]); // 1..12
  if (month === 7 || month === 8) {
    return { rate: pricing.highSeasonEur, season: "high" };
  }
  if ((month >= 4 && month <= 6) || month === 9 || month === 10) {
    return { rate: pricing.midSeasonEur, season: "mid" };
  }
  return { rate: pricing.lowSeasonEur, season: "low" };
}

export function calculateStayEstimate(checkIn: string, checkOut: string, pricing: VillaPricing) {
  const start = new Date(checkIn + "T12:00:00Z");
  const end = new Date(checkOut + "T12:00:00Z");
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
    return { nights: 0, totalEur: 0, averageNightlyEur: 0, breakdown: [] as { date: string; rate: number }[] };
  }
  const breakdown: { date: string; rate: number }[] = [];
  const cursor = new Date(start);
  let totalEur = 0;
  while (cursor < end) {
    const key = cursor.toISOString().slice(0, 10);
    const { rate } = getNightlyRateForDate(key, pricing);
    breakdown.push({ date: key, rate });
    totalEur += rate;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  totalEur += pricing.cleaningFeeEur;
  const nights = breakdown.length;
  return {
    nights,
    totalEur,
    averageNightlyEur: nights > 0 ? Math.round(totalEur / nights) : 0,
    breakdown,
  };
}
