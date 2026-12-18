import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: "pool" | "interior" | "bedrooms" | "terrace";
  isHero?: boolean;
}

const VALID_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const CURATED_VILLA_META: Record<
  string,
  { title: string; caption: string; category: GalleryPhoto["category"]; isHero?: boolean }
> = {
  "01-hero-facade-piscine.jpg": {
    title: "Façade Moderne & Piscine Privée",
    caption: "Architecture contemporaine lumineuse et grandes baies vitrées ouvrant sur les marches de la piscine.",
    category: "pool",
    isHero: true,
  },
  "02-hero-piscine-soleil.jpg": {
    title: "Piscine Privée au Soleil de Djerba",
    caption: "Bassin privatif avec lame d'eau et grande terrasse ensoleillée à Chebabia.",
    category: "pool",
    isHero: true,
  },
  "03-hero-sejour-vue-piscine.jpg": {
    title: "Séjour Ouvert sur la Piscine",
    caption: "Salon lumineux aux touches dorées avec accès direct sur la terrasse et le bassin privé.",
    category: "interior",
    isHero: true,
  },
  "04-entree-arche-djerbienne.jpg": {
    title: "Entrée & Arche Traditionnelle Djerbienne",
    caption: "Porte monumentale en bois de noyer encadrée par une arche djerbienne illuminée.",
    category: "terrace",
    isHero: true,
  },
  "05-facade-terrasse-piscine.jpg": {
    title: "Terrasse & Coin Détente au Bord de l'Eau",
    caption: "Espace extérieur spacieux et intime pour profiter des fins d'après-midi douces de Djerba.",
    category: "pool",
  },
  "06-piscine-cascade-terrasse.jpg": {
    title: "Piscine & Mur Cascade",
    caption: "Mur habillé de pierre claire avec lame d'eau et grande plage dallée tout autour du bassin.",
    category: "pool",
  },
  "07-piscine-reflets-soleil.jpg": {
    title: "Reflets Dorés sur la Piscine",
    caption: "Lumière de fin de journée et tranquillité absolue au cœur du quartier résidentiel de Chebabia.",
    category: "pool",
  },
  "08-salon-grand-sejour.jpg": {
    title: "Grand Salon Contemporain",
    caption: "Deux grands canapés confortables finition laiton doré, sol marbré lumineux et décoration soignée.",
    category: "interior",
  },
  "09-sejour-cuisine-ouverte.jpg": {
    title: "Espace de Vie Convivial",
    caption: "Pièce à vivre ouverte reliant le salon, la salle à manger 6 places et la cuisine équipée.",
    category: "interior",
  },
  "10-salle-a-manger-salon.jpg": {
    title: "Salle à Manger & Miroir Soleil",
    caption: "Grande table 6 couverts avec chaises bouclées, éclairage LED et touche artisanale tunisienne.",
    category: "interior",
  },
  "11-cuisine-equipee-moderne.jpg": {
    title: "Cuisine Moderne Entièrement Équipée",
    caption: "Four encastré, micro-ondes, plaque gaz, hotte, lave-vaisselle, lave-linge et petit électroménager complet.",
    category: "terrace",
  },
  "12-chambre-suite-piscine.jpg": {
    title: "Chambre double Ayoub",
    caption: "Lit double confortable, tête de lit capitonnée et grande baie vitrée donnant directement sur la piscine.",
    category: "bedrooms",
  },
  "13-chambre-dressing-piscine.jpg": {
    title: "Suite parentale Layel",
    caption: "Spacieuse suite climatisée avec grand dressing en bois sombre, fauteuil bouclé et accès direct piscine.",
    category: "bedrooms",
  },
  "14-chambre-twin-olivier.jpg": {
    title: "Chambre Twin",
    caption: "Deux lits simples confortables, grand dressing intégré, linge djerbien et lampe tressée.",
    category: "bedrooms",
  },
  "15-salle-de-bain-marbre.jpg": {
    title: "Salle d'Eau Marbre & Douche Italienne",
    caption: "Finition marbre blanc veiné or, douche pluie à l'italienne, meuble vasque suspendu et niche éclairée.",
    category: "interior",
  },
  "16-salle-de-bain-italienne.jpg": {
    title: "Seconde Salle d'Eau à l'Italienne",
    caption: "Carrelage pierre sable apaisant, douche pluie spacieuse et lumière naturelle.",
    category: "interior",
  },
};

function inferCategory(filename: string): GalleryPhoto["category"] {
  const lower = filename.toLowerCase();
  if (lower.includes("piscine") || lower.includes("pool") || lower.includes("jardin") || lower.includes("facade") || lower.includes("exterieur")) {
    return "pool";
  }
  if (lower.includes("chambre") || lower.includes("suite") || lower.includes("lit") || lower.includes("bed")) {
    return "bedrooms";
  }
  if (lower.includes("terrasse") || lower.includes("cuisine") || lower.includes("diner") || lower.includes("patio") || lower.includes("entree")) {
    return "terrace";
  }
  return "interior";
}

function prettifyTitle(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").replace(/^\d+[-_\s]*/, "");
  const clean = base.replace(/[-_]+/g, " ").trim();
  if (!clean) return "Villa Layel — Djerba";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export async function GET() {
  const villaDir = path.join(process.cwd(), "public", "images", "villa");
  const demoDir = path.join(process.cwd(), "public", "images", "demo");

  try {
    let files: string[] = [];
    try {
      const entries = await fs.readdir(villaDir);
      files = entries
        .filter((f) => VALID_EXT.has(path.extname(f).toLowerCase()) && !f.startsWith("."))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    } catch {
      files = [];
    }

    if (files.length > 0) {
      const photos: GalleryPhoto[] = files.map((file, idx) => {
        const curated = CURATED_VILLA_META[file];
        return {
          id: `villa-${idx}-${file}`,
          src: `/images/villa/${encodeURIComponent(file)}`,
          title: curated?.title || prettifyTitle(file),
          caption: curated?.caption || "Villa Layel — Chebabia, Midoun, Djerba",
          category: curated?.category || inferCategory(file),
          isHero: curated?.isHero ?? (idx === 0 || file.toLowerCase().includes("hero")),
        };
      });
      return NextResponse.json({ photos, isUserPhotos: true, count: photos.length });
    }

    // Fallback to demo preview photos
    let demoFiles: string[] = [];
    try {
      const entries = await fs.readdir(demoDir);
      demoFiles = entries
        .filter((f) => VALID_EXT.has(path.extname(f).toLowerCase()) && !f.startsWith("."))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    } catch {
      demoFiles = [];
    }

    const photos: GalleryPhoto[] = demoFiles.map((file, idx) => ({
      id: `demo-${idx}-${file}`,
      src: `/images/demo/${encodeURIComponent(file)}`,
      title: prettifyTitle(file),
      caption: "Aperçu Villa Layel — Chebabia, Djerba",
      category: inferCategory(file),
      isHero: idx === 0,
    }));

    return NextResponse.json({ photos, isUserPhotos: false, count: photos.length });
  } catch (err) {
    console.error("[Gallery API]", err);
    return NextResponse.json({ photos: [], isUserPhotos: false, count: 0 }, { status: 500 });
  }
}
