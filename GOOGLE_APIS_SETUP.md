# Guide d'activation — Villa Layel (Djerba)

Votre site fonctionne **immédiatement en mode complet** dès le lancement (`npm run dev`).
Voici comment ajouter **vos vraies photos** et activer **toutes les API Google en direct** quand vous êtes prêt.

---

## 1. Ajouter vos vraies photos de la Villa Layel (0 code à toucher)

1. Copiez vos photos (`.jpg`, `.jpeg`, `.png`, `.webp`) dans le dossier :
   ```text
   public/images/villa/
   ```
2. Rechargez la page : le site détecte automatiquement toutes vos photos et remplace les visuels d'aperçu !
3. **Astuce de classement automatique** (selon le nom du fichier) :
   - `01-hero-facade.jpg` → Photo principale du bandeau Hero
   - `piscine-1.jpg`, `jardin-2.jpg` → Onglet **Piscine & Jardin**
   - `salon-1.jpg`, `sejour-2.jpg` → Onglet **Salon & Intérieur**
   - `chambre-1.jpg`, `suite-2.jpg` → Onglet **Chambres**
   - `terrasse-1.jpg`, `cuisine-2.jpg` → Onglet **Terrasse & Cuisine**

---

## 2. Bloquer vos dates sur le calendrier (`/admin`)

1. Ouvrez **[http://localhost:3000/admin](http://localhost:3000/admin)** (ou cliquez sur l'icône bouclier en haut à droite du site).
2. Connectez-vous avec :
   - Le code PIN par défaut : **`2026`** (modifiable via `OWNER_DEMO_PIN` dans `.env.local`)
   - Ou **Google Sign-In** dès que Firebase Auth est configuré.
3. Cliquez sur les dates souhaitées dans le calendrier → **Bloquer** ou **Débloquer**.
4. Dans l'onglet **Demandes de réservation**, cliquez sur **Confirmer & Bloquer dates** pour bloquer automatiquement la période d'un voyageur et lui répondre sur WhatsApp en 1 clic.

---

## 3. Activer les 12 API Google en direct

Créez un fichier `.env.local` à la racine du projet en copiant `.env.example` :

```bash
cp .env.example .env.local
```

Puis activez progressivement les services sur [Google Cloud Console](https://console.cloud.google.com/) :

| API Google | Variable(s) dans `.env.local` | Rôle sur le site |
|---|---|---|
| **Google Maps JS + Street View** | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Carte interactive Chebabia/Midoun & panorama 360° |
| **Google Places (New), Routes, Air Quality, Solar, Weather** | `GOOGLE_MAPS_SERVER_API_KEY` | Plages/restos live, temps de trajet trafic, qualité d'air, ensoleillement & météo |
| **Google Gemini AI** | `GEMINI_API_KEY` (via [Google AI Studio](https://aistudio.google.com/)) | Concierge Layel IA & itinéraires Djerba sur mesure |
| **Google Calendar API** | `GOOGLE_CALENDAR_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Synchronisation bidirectionnelle de vos dates bloquées |
| **Firebase (Auth + Firestore)** | `NEXT_PUBLIC_FIREBASE_*` + `NEXT_PUBLIC_OWNER_EMAILS` | Connexion Google Propriétaire & base sécurisée (`firestore.rules` fourni) |
| **Google Cloud Translation** | `GOOGLE_TRANSLATE_API_KEY` | Traduction dynamique FR / EN / DE / IT / AR |
| **Google reCAPTCHA v3** | `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | Protection anti-spam du formulaire |
| **Google Analytics 4** | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Suivi des visites et demandes |

> **Astuce Google Calendar** : créez un compte de service dans Google Cloud, activez *Google Calendar API*, puis partagez votre agenda Google avec l'adresse email du compte de service (permission *"Apporter des modifications aux événements"*). Toute date bloquée sur votre téléphone dans Google Calendar bloquera instantanément la villa sur le site !
