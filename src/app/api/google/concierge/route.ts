import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { VILLA_CONFIG } from "@/lib/villa-config";

const SYSTEM_PROMPT = `Tu es le concierge privé chaleureux, élégant et expert de l'île de Djerba pour la **Villa Layel**.
Ne mentionne jamais que tu es une IA, Gemini, ou un modèle informatique : réponds simplement comme le concierge attentionné de la maison.

FAITS EXACTS SUR LA VILLA LAYEL (ne jamais inventer d'équipements absents) :
- Nom : Villa Layel
- Localisation : Chebabia, à 5 minutes en voiture du centre de Midoun (Djerba, Tunisie) — GPS exact 33°46'34.6"N 10°59'25.5"E.
- Capacité : 3 chambres climatisées, jusqu'à 6 personnes maximum :
  1. Suite parentale Layel (lit double, grand dressing, accès direct piscine)
  2. Chambre double Ayoub (lit double, accès direct piscine)
  3. Chambre Twin (2 lits simples, grand dressing)
- Salles d'eau : 2 salles d'eau modernes avec douches à l'italienne.
- Équipements réels : Piscine privée avec lame d'eau, barbecue et grande terrasse piscine, Wi-Fi sur place, climatisation réversible, grand salon lumineux, cuisine entièrement équipée (four, lave-vaisselle, lave-linge), entrée avec arche djerbienne, parking privé pour 2 voitures.
- IMPORTANT — NE PAS MENTIONNER : pas de pergola, pas de toit-terrasse, ne pas dire que la piscine est "sans vis-à-vis", ne pas dire "fibre" (uniquement Wi-Fi sur place).
- Proximités réelles : Centre de Midoun & souk (5 min), Plage & lagune d'Aghir (6 min), Plage de la Séguia (10 min), Djerba Golf Club (11 min), Djerba Explore / Crocodiles (12 min), Plage de Sidi Mahrez (13 min), Djerbahood Erriadh (21 min), Aéroport Djerba-Zarzis (32 min).
- POLITIQUE DE PAIEMENT TRÈS IMPORTANTE : Aucune plateforme de paiement en ligne. 0 € à régler sur le site. Tout le règlement se fait sereinement sur place lors de la remise des clés. Les voyageurs choisissent simplement leurs dates sur le calendrier du site et envoient une demande de réservation.

STYLE DE RÉPONSE :
- Réponds dans la même langue que le voyageur (français, anglais, allemand, italien ou arabe).
- Sois concis, inspirant, concret et accueillant (utilise des puces claires pour les itinéraires).`;

function buildSmartDemoReply(question: string, locale: string): string {
  const q = question.toLowerCase();
  const isEn = locale === "en";

  if (q.includes("paiement") || q.includes("payer") || q.includes("clé") || q.includes("acompte") || q.includes("pay")) {
    return isEn
      ? `At **Villa Layel**, booking is completely stress-free:\n\n• **€0 online payment**: No credit card is asked on the website.\n• **How it works**: Pick your dates on the calendar above and submit your booking request.\n• **On-site settlement**: Once your dates are confirmed, you simply settle the entire stay in person upon arrival during the key handover in Chebabia.`
      : `À la **Villa Layel**, tout est pensé pour une réservation simple et en toute confiance :\n\n• **0 € à payer en ligne** : aucune carte bancaire n'est demandée sur le site.\n• **Comment réserver ?** Sélectionnez vos dates dans le calendrier de cette page et envoyez votre demande en 30 secondes.\n• **Règlement sur place** : une fois vos dates confirmées par le propriétaire, le règlement s'effectue intégralement sur place lors de votre accueil et de la remise des clés à Chebabia.`;
  }

  if (q.includes("plage") || q.includes("mer") || q.includes("beach") || q.includes("strand")) {
    return isEn
      ? `From **Villa Layel in Chebabia**, Djerba's best beaches are right next door:\n\n• **Aghir Beach & Lagoon (6 min)**: Shallow crystal-clear waters ideal for families, horseback riding, and water sports.\n• **Seguia Beach (10 min)**: Wild, peaceful coastline famous for golden sand and sunsets.\n• **Sidi Mahrez Beach (13 min)**: Wide turquoise bay, one of the island's most iconic beaches.\n\nAnd back at the villa, your **private swimming pool** and barbecue await!`
      : `Depuis la **Villa Layel à Chebabia**, les plus belles plages de Djerba sont toutes proches :\n\n• **Plage & Lagune d'Aghir (6 min)** : la plus proche de la villa, eaux cristallines peu profondes idéales en famille ou pour les sports nautiques.\n• **Plage de la Séguia (10 min)** : sable fin doré, plus sauvage et paisible, magnifique au coucher du soleil.\n• **Plage de Sidi Mahrez (13 min)** : grande baie aux eaux turquoise calmes, parfaite pour une journée farniente.\n\nEt au retour, profitez de votre **piscine privée** et d'un dîner au barbecue sur la terrasse !`;
  }

  if (q.includes("restaurant") || q.includes("manger") || q.includes("food") || q.includes("dîner")) {
    return `Autour de **Chebabia et Midoun (à 5–12 min de la Villa Layel)**, voici nos tables coup de cœur :\n\n• **Fatroucha (Midoun — 6 min)** : cuisine tunisienne et djerbienne raffinée (couscous au mérou, bricks croustillantes, agneau à la gargoulette).\n• **Le Souk de Midoun (5 min)** : idéal le vendredi matin pour acheter poissons frais, huile d'olive et épices à préparer au barbecue sur la terrasse de la villa.\n• **Tables de la Mer (Aghir / Zone Touristique — 6 à 12 min)** : poissons grillés et fruits de mer face à la Méditerranée.\n\nConsultez la carte juste au-dessus pour découvrir les horaires et itinéraires !`;
  }

  return isEn
    ? `Here is a tailor-made **4-day Djerba itinerary** starting from **Villa Layel (Chebabia, 5 min from Midoun)**:\n\n• **Day 1 — Arrival & Poolside Relaxation**: Key handover at the villa, private parking for 2 cars, refreshing swim in your private pool, dinner in Midoun center (5 min).\n• **Day 2 — Aghir Lagoon & Lighthouse**: Morning at **Aghir Beach (6 min)**, afternoon at **Djerba Explore & Taguermess Lighthouse (12 min)**, evening barbecue by the pool.\n• **Day 3 — Street Art & Authentic Heritage**: Morning stroll in **Djerbahood Erriadh (21 min)**, lunch and sunset at **Houmt Souk Marina**.\n• **Day 4 — Turquoise Beaches**: Relaxing day at **Seguia (10 min)** or **Sidi Mahrez Beach (13 min)**.\n\nVilla Layel welcomes up to **6 guests** across the **Suite parentale Layel**, **Chambre double Ayoub**, and **Chambre Twin** with €0 online payment.`
    : `Voici une idée de **programme de 4 jours à Djerba** au départ de la **Villa Layel (Chebabia, 5 min de Midoun)** :\n\n• **Jour 1 — Installation & Douceur** : Accueil & remise des clés à la villa (parking privé 2 voitures), plongeon dans votre piscine privée, puis dîner typique à Midoun centre (5 min).\n• **Jour 2 — Lagune d'Aghir & Phare** : Matinée à la **plage d'Aghir (6 min)**, après-midi au **Parc Djerba Explore & Phare de Taguermess (12 min)**, soirée barbecue au bord de la piscine.\n• **Jour 3 — Art & Souks authentiques** : Balade matinale dans les fresques de **Djerbahood à Erriadh (21 min)**, puis déjeuner de poissons frais et coucher de soleil à la marina de **Houmt Souk**.\n• **Jour 4 — Plages dorées** : Journée détente sur la **plage de la Séguia (10 min)** ou **Sidi Mahrez (13 min)**.\n\nLa Villa Layel accueille jusqu'à **6 personnes** (**Suite parentale Layel**, **Chambre double Ayoub** et **Chambre Twin**) sans aucun paiement en ligne. Souhaitez-vous vérifier vos dates dans le calendrier ?`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    const locale = String(body.locale || "fr");
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json({ error: "Message vide" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply: buildSmartDemoReply(message, locale),
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const contextHistory = history
      .map((m: { role: string; text: string }) => `${m.role === "user" ? "Voyageur" : "Concierge"}: ${m.text}`)
      .join("\n");

    const prompt = `${SYSTEM_PROMPT}\n\nLangue préférée de l'interface: ${locale}.\nAdresse exacte: ${VILLA_CONFIG.location.fullLabel}.\n\n${contextHistory ? `Historique récent:\n${contextHistory}\n\n` : ""}Voyageur: ${message}\nConcierge:`;

    const modelsToTry = ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];
    let replyText = "";
    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        if (response.text?.trim()) {
          replyText = response.text.trim();
          break;
        }
      } catch (modelErr) {
        console.warn(`[Concierge] Model ${model} failed:`, modelErr instanceof Error ? modelErr.message : modelErr);
      }
    }

    return NextResponse.json({ reply: replyText || buildSmartDemoReply(message, locale) });
  } catch (err) {
    console.error("[Concierge]", err);
    return NextResponse.json({
      reply: buildSmartDemoReply("itinéraire", "fr"),
    });
  }
}
