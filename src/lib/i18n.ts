export type Locale = "fr" | "en" | "de" | "it" | "ar";

export const LOCALE_META: Record<Locale, { label: string; flag: string; dir: "ltr" | "rtl" }> = {
  fr: { label: "FR", flag: "🇫🇷", dir: "ltr" },
  en: { label: "EN", flag: "🇬🇧", dir: "ltr" },
  de: { label: "DE", flag: "🇩🇪", dir: "ltr" },
  it: { label: "IT", flag: "🇮🇹", dir: "ltr" },
  ar: { label: "AR", flag: "🇹🇳", dir: "rtl" },
};

export interface Dictionary {
  nav: {
    villa: string;
    gallery: string;
    explore: string;
    calendar: string;
    concierge: string;
    bookNow: string;
    ownerSpace: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaBook: string;
    ctaGallery: string;
    statBedrooms: string;
    statGuests: string;
    statPool: string;
    statLocation: string;
    zeroPrepay: string;
  };
  highlights: {
    eyebrow: string;
    title: string;
    subtitle: string;
    payBannerTitle: string;
    payBannerDesc: string;
    bedroomsTitle: string;
    amenitiesTitle: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    all: string;
    pool: string;
    interior: string;
    bedrooms: string;
    terrace: string;
    previewBanner: string;
  };
  environment: {
    eyebrow: string;
    title: string;
    sunshine: string;
    airQuality: string;
    uvIndex: string;
    goldenHour: string;
  };
  map: {
    eyebrow: string;
    title: string;
    subtitle: string;
    routesTitle: string;
    placesTitle: string;
    streetViewBtn: string;
    openInGoogleMaps: string;
    customRoutePlaceholder: string;
    calculateRoute: string;
  };
  booking: {
    eyebrow: string;
    title: string;
    subtitle: string;
    selectDates: string;
    available: string;
    unavailable: string;
    selected: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    nights: string;
    estimatedTotal: string;
    onSiteBadge: string;
    fullName: string;
    email: string;
    phone: string;
    message: string;
    submitBtn: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
    whatsappBtn: string;
    minNightsError: string;
    overlapError: string;
  };
  concierge: {
    badge: string;
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    prompts: string[];
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  fr: {
    nav: {
      villa: "La Villa",
      gallery: "Photos",
      explore: "Autour & Carte",
      calendar: "Disponibilités",
      concierge: "Conciergerie",
      bookNow: "Demander une réservation",
      ownerSpace: "Espace Propriétaire",
    },
    hero: {
      badge: "Chebabia • À 5 min de Midoun Centre • Djerba",
      title: "Villa Layel",
      subtitle:
        "Votre parenthèse djerbienne de sérénité. Villa privée moderne pour 6 personnes avec 3 chambres lumineuses, piscine privée, barbecue et parking 2 voitures.",
      ctaBook: "Voir les disponibilités",
      ctaGallery: "Découvrir en photos",
      statBedrooms: "3 Chambres",
      statGuests: "6 Personnes",
      statPool: "Piscine Privée",
      statLocation: "5 min Midoun",
      zeroPrepay: "Règlement 100 % sur place lors de la remise des clés",
    },
    highlights: {
      eyebrow: "L'Expérience Layel",
      title: "Architecture contemporaine, lumière dorée & confort absolu",
      subtitle:
        "Nichée dans le calme résidentiel de Chebabia tout en restant à 5 minutes de l'effervescence de Midoun et à 6 minutes des plages d'Aghir.",
      payBannerTitle: "Réservation libre, sans paiement en ligne",
      payBannerDesc:
        "Sélectionnez vos dates, envoyez votre demande en 30 secondes : aucun acompte bancaire sur le site. Tout se règle sereinement sur place lors de votre arrivée et de la remise des clés.",
      bedroomsTitle: "3 Chambres climatisées pour 6 voyageurs",
      amenitiesTitle: "Équipements & Prestations incluses",
    },
    gallery: {
      eyebrow: "Galerie Immersive",
      title: "Chaque recoin invite au lâcher-prise",
      subtitle: "Parcourez les espaces intérieurs et extérieurs de la Villa Layel en plein écran.",
      all: "Toutes",
      pool: "Piscine & Extérieur",
      interior: "Salon & Intérieur",
      bedrooms: "Chambres",
      terrace: "Entrée & Cuisine",
      previewBanner:
        "Aperçu visuel actif — Déposez vos vraies photos dans public/images/villa/ pour les afficher automatiquement ici.",
    },
    environment: {
      eyebrow: "En direct de Chebabia • Djerba",
      title: "Le climat privilégié de Djerba, en temps réel",
      sunshine: "Ensoleillement & Météo",
      airQuality: "Qualité de l'air",
      uvIndex: "Mer & Indice UV",
      goldenHour: "Fin de journée piscine",
    },
    map: {
      eyebrow: "Localisation & Alentours",
      title: "Tout Djerba à portée de main depuis Chebabia",
      subtitle:
        "Explorez les plages, restaurants et joyaux culturels autour de la Villa Layel avec les temps de trajet en direct.",
      routesTitle: "Temps de trajet depuis la villa",
      placesTitle: "Adresses incontournables à proximité",
      streetViewBtn: "Vue rue 360°",
      openInGoogleMaps: "Ouvrir l'itinéraire",
      customRoutePlaceholder: "Ex: Aéroport Djerba, Houmt Souk, Plage Séguia...",
      calculateRoute: "Calculer le trajet",
    },
    booking: {
      eyebrow: "Calendrier & Disponibilités",
      title: "Vérifiez les disponibilités & réservez",
      subtitle:
        "Cliquez sur votre date d'arrivée puis votre date de départ. Les disponibilités sont mises à jour en temps réel par le propriétaire.",
      selectDates: "Choisissez vos dates sur le calendrier",
      available: "Disponible",
      unavailable: "Indisponible / Bloqué",
      selected: "Votre séjour",
      checkIn: "Arrivée",
      checkOut: "Départ",
      guests: "Voyageurs (max 6)",
      nights: "nuits",
      estimatedTotal: "Estimation du séjour",
      onSiteBadge: "0 € à payer en ligne — Règlement sur place à la remise des clés",
      fullName: "Nom et prénom",
      email: "Adresse e-mail",
      phone: "Téléphone / WhatsApp",
      message: "Message (heure d'arrivée, demande particulière...)",
      submitBtn: "Envoyer la demande de réservation",
      submitting: "Envoi en cours...",
      successTitle: "Demande envoyée avec succès !",
      successDesc:
        "Merci ! Le propriétaire de la Villa Layel a bien reçu votre demande et vous confirmera très rapidement. Aucun paiement n'est demandé en ligne.",
      whatsappBtn: "Confirmer aussi sur WhatsApp",
      minNightsError: "Séjour minimum requis :",
      overlapError: "Certaines dates sélectionnées sont déjà bloquées. Choisissez une autre période.",
    },
    concierge: {
      badge: "Guide & Conseils sur mesure",
      title: "Votre Concierge Layel",
      subtitle:
        "Posez vos questions sur la villa ou préparez votre programme à Djerba (plages, gastronomie, activités en famille).",
      placeholder: "Ex: Prépare-moi un séjour de 4 jours en famille depuis la Villa Layel...",
      send: "Envoyer",
      prompts: [
        "Crée un itinéraire 4 jours autour de Midoun & plages",
        "Quelles plages sont les plus proches de Chebabia ?",
        "Comment fonctionne le paiement à la remise des clés ?",
        "Meilleurs restaurants traditionnels près de la villa",
      ],
    },
  },
  en: {
    nav: {
      villa: "The Villa",
      gallery: "Photos",
      explore: "Map & Nearby",
      calendar: "Availability",
      concierge: "Concierge",
      bookNow: "Request Booking",
      ownerSpace: "Owner Portal",
    },
    hero: {
      badge: "Chebabia • 5 min from Midoun Center • Djerba",
      title: "Villa Layel",
      subtitle:
        "Your Mediterranean sanctuary in Djerba. Modern 3-bedroom villa for up to 6 guests with private swimming pool, barbecue, and private parking for 2 cars.",
      ctaBook: "Check Availability",
      ctaGallery: "Explore Photos",
      statBedrooms: "3 Bedrooms",
      statGuests: "6 Guests",
      statPool: "Private Pool",
      statLocation: "5 min Midoun",
      zeroPrepay: "100% payment on-site upon key handover",
    },
    highlights: {
      eyebrow: "The Layel Experience",
      title: "Contemporary architecture, golden sunlight & effortless comfort",
      subtitle:
        "Tucked away in peaceful Chebabia, just 5 minutes from vibrant Midoun center and 6 minutes from the beaches of Aghir.",
      payBannerTitle: "Worry-free booking — No online payment",
      payBannerDesc:
        "Pick your dates and send your reservation request in seconds. No credit card required online — settle directly in person when collecting the keys.",
      bedroomsTitle: "3 Air-Conditioned Bedrooms for 6 Guests",
      amenitiesTitle: "Included Amenities & Services",
    },
    gallery: {
      eyebrow: "Immersive Gallery",
      title: "Every corner designed for pure relaxation",
      subtitle: "Browse the indoor and outdoor spaces of Villa Layel in full-screen high resolution.",
      all: "All",
      pool: "Pool & Exterior",
      interior: "Living & Interior",
      bedrooms: "Bedrooms",
      terrace: "Entrance & Kitchen",
      previewBanner:
        "Preview mode active — Drop your own villa photos into public/images/villa/ and they appear here automatically.",
    },
    environment: {
      eyebrow: "Live from Chebabia • Djerba",
      title: "Djerba's privileged climate, live",
      sunshine: "Sunshine & Weather",
      airQuality: "Air Quality",
      uvIndex: "Sea & UV Index",
      goldenHour: "Pool Golden Hour",
    },
    map: {
      eyebrow: "Location & Surroundings",
      title: "All of Djerba at your doorstep from Chebabia",
      subtitle: "Discover beaches, local restaurants, and cultural gems around Villa Layel with real-time travel durations.",
      routesTitle: "Travel Times from the Villa",
      placesTitle: "Top Nearby Gems",
      streetViewBtn: "360° Street View",
      openInGoogleMaps: "Open Directions",
      customRoutePlaceholder: "E.g. Djerba Airport, Houmt Souk, Seguia Beach...",
      calculateRoute: "Calculate Route",
    },
    booking: {
      eyebrow: "Availability & Booking",
      title: "Check Availability & Request Your Stay",
      subtitle: "Select your check-in and check-out dates. Availability is updated live by the owner.",
      selectDates: "Pick your dates on the calendar",
      available: "Available",
      unavailable: "Unavailable / Blocked",
      selected: "Your stay",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Guests (max 6)",
      nights: "nights",
      estimatedTotal: "Estimated stay total",
      onSiteBadge: "€0 due online — Pay on-site at key handover",
      fullName: "Full name",
      email: "Email address",
      phone: "Phone / WhatsApp",
      message: "Message (arrival time, special requests...)",
      submitBtn: "Send Booking Request",
      submitting: "Sending...",
      successTitle: "Booking request received!",
      successDesc: "Thank you! The Villa Layel host has received your request and will confirm shortly. No online payment required.",
      whatsappBtn: "Also confirm on WhatsApp",
      minNightsError: "Minimum stay required:",
      overlapError: "Some selected dates are already blocked. Please choose another range.",
    },
    concierge: {
      badge: "Bespoke Travel Guide",
      title: "Your Layel Concierge",
      subtitle: "Ask anything about the villa or plan your custom Djerba itinerary (beaches, food, family activities).",
      placeholder: "E.g. Plan a 4-day family itinerary from Villa Layel...",
      send: "Send",
      prompts: [
        "Plan a 4-day Djerba itinerary from Midoun",
        "Which beaches are closest to Chebabia?",
        "How does on-site payment at key handover work?",
        "Best traditional restaurants near the villa",
      ],
    },
  },
  de: {
    nav: {
      villa: "Die Villa",
      gallery: "Fotos",
      explore: "Karte & Umgebung",
      calendar: "Verfügbarkeit",
      concierge: "Concierge",
      bookNow: "Buchung anfragen",
      ownerSpace: "Eigentümer",
    },
    hero: {
      badge: "Chebabia • 5 Min. von Midoun Zentrum • Djerba",
      title: "Villa Layel",
      subtitle:
        "Ihr modernes Refugium auf Djerba. Villa für 6 Gäste mit 3 Schlafzimmern, privatem Pool, Grillplatz und Parkplatz für 2 Autos.",
      ctaBook: "Verfügbarkeit prüfen",
      ctaGallery: "Fotos entdecken",
      statBedrooms: "3 Schlafzimmer",
      statGuests: "6 Gäste",
      statPool: "Privater Pool",
      statLocation: "5 Min. Midoun",
      zeroPrepay: "100 % Zahlung vor Ort bei Schlüsselübergabe",
    },
    highlights: {
      eyebrow: "Das Layel Erlebnis",
      title: "Moderne Architektur, goldenes Licht & höchster Komfort",
      subtitle:
        "Ruhig gelegen in Chebabia, nur 5 Minuten vom Zentrum Midouns und 6 Minuten von den Stränden von Aghir entfernt.",
      payBannerTitle: "Sorgenfrei anfragen — Keine Online-Zahlung",
      payBannerDesc:
        "Wählen Sie Ihre Reisedaten und senden Sie Ihre Anfrage unverbindlich. Die Zahlung erfolgt entspannt vor Ort bei der Schlüsselübergabe.",
      bedroomsTitle: "3 klimatisierte Schlafzimmer für 6 Gäste",
      amenitiesTitle: "Ausstattung & Inklusivleistungen",
    },
    gallery: {
      eyebrow: "Fotogalerie",
      title: "Jeder Raum lädt zum Entspannen ein",
      subtitle: "Entdecken Sie Innen- und Außenbereiche der Villa Layel im Vollbildmodus.",
      all: "Alle",
      pool: "Pool & Außenbereich",
      interior: "Wohnbereich",
      bedrooms: "Schlafzimmer",
      terrace: "Eingang & Küche",
      previewBanner: "Vorschaumodus aktiv — Legen Sie eigene Fotos in public/images/villa/ ab.",
    },
    environment: {
      eyebrow: "Live aus Chebabia • Djerba",
      title: "Das sonnige Klima von Djerba in Echtzeit",
      sunshine: "Sonne & Wetter",
      airQuality: "Luftqualität",
      uvIndex: "Meer & UV-Index",
      goldenHour: "Goldene Stunde am Pool",
    },
    map: {
      eyebrow: "Lage & Umgebung",
      title: "Ganz Djerba ab Chebabia entdecken",
      subtitle: "Strände, Restaurants und Highlights rund um die Villa Layel mit Live-Fahrzeiten.",
      routesTitle: "Fahrzeiten ab der Villa",
      placesTitle: "Empfehlungen in der Nähe",
      streetViewBtn: "360° Straßenansicht",
      openInGoogleMaps: "Route öffnen",
      customRoutePlaceholder: "z.B. Flughafen Djerba, Houmt Souk...",
      calculateRoute: "Route berechnen",
    },
    booking: {
      eyebrow: "Kalender & Verfügbarkeit",
      title: "Verfügbarkeit prüfen & anfragen",
      subtitle: "Wählen Sie An- und Abreisedatum. Die Verfügbarkeit wird vom Eigentümer live gepflegt.",
      selectDates: "Wählen Sie Ihre Reisedaten",
      available: "Verfügbar",
      unavailable: "Belegt / Blockiert",
      selected: "Ihr Aufenthalt",
      checkIn: "Anreise",
      checkOut: "Abreise",
      guests: "Gäste (max. 6)",
      nights: "Nächte",
      estimatedTotal: "Geschätzter Gesamtpreis",
      onSiteBadge: "0 € online — Zahlung vor Ort bei Schlüsselübergabe",
      fullName: "Vor- und Nachname",
      email: "E-Mail-Adresse",
      phone: "Telefon / WhatsApp",
      message: "Nachricht (Ankunftszeit, Wünsche...)",
      submitBtn: "Buchungsanfrage senden",
      submitting: "Wird gesendet...",
      successTitle: "Anfrage erfolgreich gesendet!",
      successDesc: "Vielen Dank! Der Gastgeber der Villa Layel meldet sich in Kürze bei Ihnen.",
      whatsappBtn: "Auch per WhatsApp bestätigen",
      minNightsError: "Mindestaufenthalt:",
      overlapError: "Einige gewählte Tage sind bereits blockiert.",
    },
    concierge: {
      badge: "Persönlicher Reiseführer",
      title: "Ihr Layel Concierge",
      subtitle: "Fragen Sie zur Villa oder erstellen Sie Ihren persönlichen Djerba-Reiseplan.",
      placeholder: "z.B. Erstelle einen 4-Tage-Plan für Familien auf Djerba...",
      send: "Senden",
      prompts: [
        "4-Tage-Plan rund um Midoun & Strände",
        "Welche Strände liegen nahe Chebabia?",
        "Wie funktioniert die Zahlung bei Schlüsselübergabe?",
        "Beste Restaurants in Midoun",
      ],
    },
  },
  it: {
    nav: {
      villa: "La Villa",
      gallery: "Foto",
      explore: "Mappa & Dintorni",
      calendar: "Disponibilità",
      concierge: "Concierge",
      bookNow: "Richiedi Prenotazione",
      ownerSpace: "Area Proprietario",
    },
    hero: {
      badge: "Chebabia • 5 min dal centro di Midoun • Djerba",
      title: "Villa Layel",
      subtitle:
        "La tua oasi moderna a Djerba. Elegante villa con 3 camere per 6 ospiti, piscina privata, barbecue e parcheggio per 2 auto.",
      ctaBook: "Verifica disponibilità",
      ctaGallery: "Scopri le foto",
      statBedrooms: "3 Camere",
      statGuests: "6 Ospiti",
      statPool: "Piscina Privata",
      statLocation: "5 min Midoun",
      zeroPrepay: "Pagamento 100% in loco alla consegna delle chiavi",
    },
    highlights: {
      eyebrow: "L'Esperienza Layel",
      title: "Architettura contemporanea, luce dorata e comfort totale",
      subtitle:
        "Immersa nella quiete di Chebabia, a soli 5 minuti dal centro di Midoun e 6 minuti dalle spiagge di Aghir.",
      payBannerTitle: "Prenotazione semplice — Nessun pagamento online",
      payBannerDesc:
        "Scegli le date e invia la tua richiesta in pochi secondi. Il saldo avviene direttamente in loco al momento della consegna delle chiavi.",
      bedroomsTitle: "3 Camere climatizzate per 6 ospiti",
      amenitiesTitle: "Servizi e dotazioni incluse",
    },
    gallery: {
      eyebrow: "Galleria Fotografica",
      title: "Ogni spazio invita al relax assoluto",
      subtitle: "Esplora gli ambienti interni ed esterni di Villa Layel a schermo intero.",
      all: "Tutte",
      pool: "Piscina & Esterni",
      interior: "Salone & Interni",
      bedrooms: "Camere",
      terrace: "Ingresso & Cucina",
      previewBanner: "Anteprima attiva — Inserisci le tue foto in public/images/villa/.",
    },
    environment: {
      eyebrow: "In diretta da Chebabia • Djerba",
      title: "Il clima privilegiato di Djerba in tempo reale",
      sunshine: "Sole & Meteo",
      airQuality: "Qualità dell'aria",
      uvIndex: "Mare & Indice UV",
      goldenHour: "Ora d'oro in piscina",
    },
    map: {
      eyebrow: "Posizione & Dintorni",
      title: "Tutta Djerba a portata di mano da Chebabia",
      subtitle: "Scopri spiagge, ristoranti e attrazioni vicino a Villa Layel con tempi di percorrenza in tempo reale.",
      routesTitle: "Tempi di percorrenza dalla villa",
      placesTitle: "Luoghi imperdibili nelle vicinanze",
      streetViewBtn: "Vista strada 360°",
      openInGoogleMaps: "Apri indicazioni",
      customRoutePlaceholder: "Es: Aeroporto Djerba, Houmt Souk...",
      calculateRoute: "Calcola percorso",
    },
    booking: {
      eyebrow: "Calendario & Disponibilità",
      title: "Verifica disponibilità e richiedi il soggiorno",
      subtitle: "Seleziona arrivo e partenza. Le disponibilità si aggiornano in tempo reale.",
      selectDates: "Scegli le date sul calendario",
      available: "Disponibile",
      unavailable: "Non disponibile",
      selected: "Il tuo soggiorno",
      checkIn: "Arrivo",
      checkOut: "Partenza",
      guests: "Ospiti (max 6)",
      nights: "notti",
      estimatedTotal: "Stima soggiorno",
      onSiteBadge: "0 € online — Pagamento in loco alla consegna delle chiavi",
      fullName: "Nome e cognome",
      email: "Email",
      phone: "Telefono / WhatsApp",
      message: "Messaggio (orario di arrivo, richieste...)",
      submitBtn: "Invia richiesta di prenotazione",
      submitting: "Invio in corso...",
      successTitle: "Richiesta inviata con successo!",
      successDesc: "Grazie! Il proprietario di Villa Layel ti confermerà al più presto.",
      whatsappBtn: "Conferma anche su WhatsApp",
      minNightsError: "Soggiorno minimo:",
      overlapError: "Alcune date selezionate sono già bloccate.",
    },
    concierge: {
      badge: "Guida su misura",
      title: "Il tuo Concierge Layel",
      subtitle: "Chiedi informazioni sulla villa o prepara un itinerario su misura a Djerba.",
      placeholder: "Es: Crea un itinerario di 4 giorni a Djerba da Villa Layel...",
      send: "Invia",
      prompts: [
        "Itinerario di 4 giorni tra Midoun e spiagge",
        "Spiagge più vicine a Chebabia",
        "Come funziona il pagamento in loco?",
        "Migliori ristoranti vicino alla villa",
      ],
    },
  },
  ar: {
    nav: {
      villa: "الفيلا",
      gallery: "الصور",
      explore: "الخريطة والمحيط",
      calendar: "التوفر والحجز",
      concierge: "الكونسيرج",
      bookNow: "طلب حجز",
      ownerSpace: "فضاء المالك",
    },
    hero: {
      badge: "الشبابية • 5 دقائق من وسط ميدون • جربة",
      title: "فيلا ليال",
      subtitle:
        "ملاذك الحديث في جزيرة جربة. فيلا فاخرة تتسع لـ 6 أشخاص تضم 3 غرف نوم مشرقة، مسبح خاص، ركن شواء وموقف لسيارتين.",
      ctaBook: "تحقق من التواريخ المتاحة",
      ctaGallery: "اكتشف الصور",
      statBedrooms: "3 غرف نوم",
      statGuests: "6 ضيوف",
      statPool: "مسبح خاص",
      statLocation: "5 دق من ميدون",
      zeroPrepay: "الدفع 100% عند الوصول واستلام المفاتيح",
    },
    highlights: {
      eyebrow: "تجربة فيلا ليال",
      title: "تصميم عصري، شمس دافئة وراحة تامة",
      subtitle:
        "تقع في حي الشبابية الهادئ على بعد 5 دقائق فقط من وسط ميدون و6 دقائق من شاطئ أغير.",
      payBannerTitle: "حجز مريح دون دفع عبر الإنترنت",
      payBannerDesc:
        "اختر تواريخك وأرسل طلبك في ثوانٍ. لا حاجة لبطاقة بنكية عبر الموقع — يتم الدفع بكل بساطة عند الوصول واستلام المفاتيح.",
      bedroomsTitle: "3 غرف نوم مكيفة لـ 6 أشخاص",
      amenitiesTitle: "التجهيزات والخدمات المتوفرة",
    },
    gallery: {
      eyebrow: "معرض الصور",
      title: "كل زاوية مصممة للراحة والاسترخاء",
      subtitle: "تصفح المساحات الداخلية والخارجية لفيلا ليال بجودة عالية.",
      all: "الكل",
      pool: "المسبح والخارج",
      interior: "الصالون والداخل",
      bedrooms: "غرف النوم",
      terrace: "المدخل والمطبخ",
      previewBanner: "صور تجريبية حالياً — أضف صورك الحقيقية في public/images/villa/ لتظهر تلقائياً.",
    },
    environment: {
      eyebrow: "مباشرة من الشبابية • جربة",
      title: "مناخ جربة المشمس في الوقت الفعلي",
      sunshine: "الشمس والطقس",
      airQuality: "جودة الهواء",
      uvIndex: "البحر ومؤشر الأشعة",
      goldenHour: "الغروب عند المسبح",
    },
    map: {
      eyebrow: "الموقع والمحيط",
      title: "كل جربة بالقرب منك انطلاقاً من الشبابية",
      subtitle: "اكتشف الشواطئ والمطاعم والمعالم القريبة من فيلا ليال مع أوقات التنقل المباشرة.",
      routesTitle: "أوقات التنقل من الفيلا",
      placesTitle: "أفضل الأماكن القريبة",
      streetViewBtn: "معاينة 360°",
      openInGoogleMaps: "فتح الاتجاهات",
      customRoutePlaceholder: "مثال: مطار جربة، حومة السوق...",
      calculateRoute: "احسب المسار",
    },
    booking: {
      eyebrow: "التقويم والتوفر",
      title: "تحقق من التوفر وأرسل طلب الحجز",
      subtitle: "اختر تاريخ الوصول والمغادرة. يتم تحديث التوفر فورياً من قبل المالك.",
      selectDates: "اختر التواريخ على التقويم",
      available: "متاح",
      unavailable: "غير متاح / محجوز",
      selected: "إقامتك",
      checkIn: "الوصول",
      checkOut: "المغادرة",
      guests: "الضيوف (أقصى 6)",
      nights: "ليالٍ",
      estimatedTotal: "التكلفة التقديرية",
      onSiteBadge: "0 € عبر الإنترنت — الدفع عند استلام المفاتيح",
      fullName: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "الهاتف / واتساب",
      message: "رسالة إضافية (وقت الوصول، طلبات خاصة...)",
      submitBtn: "إرسال طلب الحجز",
      submitting: "جاري الإرسال...",
      successTitle: "تم إرسال طلبك بنجاح!",
      successDesc: "شكراً لك! استلم مالك فيلا ليال طلبك وسيتواصل معك للتأكيد قريباً.",
      whatsappBtn: "تأكيد عبر واتساب أيضاً",
      minNightsError: "الحد الأدنى للإقامة:",
      overlapError: "بعض التواريخ المختارة غير متاحة، يرجى اختيار فترة أخرى.",
    },
    concierge: {
      badge: "دليل وإرشاد شخصي",
      title: "كونسيرج فيلا ليال",
      subtitle: "اسأل أي سؤال حول الفيلا أو اطلب برنامجاً سياحياً مخصصاً في جربة.",
      placeholder: "مثال: اقترح برنامجاً عائلياً لـ 4 أيام في جربة...",
      send: "إرسال",
      prompts: [
        "برنامج 4 أيام حول ميدون والشواطئ",
        "أقرب الشواطئ من الشبابية",
        "كيف يتم الدفع عند استلام المفاتيح؟",
        "أفضل المطاعم التقليدية قرب الفيلا",
      ],
    },
  },
};
