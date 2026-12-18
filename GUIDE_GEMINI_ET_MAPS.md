# Guide Pas à Pas — Gemini API & Google Maps Platform
## Pour la Villa Layel (Djerba)

> **Astuce compte Google** : connectez-vous dans une fenêtre privée avec **`villa.layel.djerba@gmail.com`** pour garder toutes les clés de la Villa Layel sur le même compte dédié.

---

## PARTIE 1 — Activer Gemini API (2 minutes, 0 €, SANS carte bancaire)

C'est la clé qui rend votre **Concierge Layel** ultra-intelligent et personnalisé sur Djerba (en 5 langues).

1. Allez sur **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)** connecté avec `villa.layel.djerba@gmail.com`.
2. Acceptez les conditions d'utilisation de Google AI Studio.
3. Cliquez sur le bouton bleu **Create API key** (*Créer une clé API*).
4. Sélectionnez **Create API key in new project** (ou choisissez votre projet `Villa Layel`).
5. Copiez la clé générée (elle commence par `AIzaSy...`).
6. Ajoutez-la dans :
   - **En local** (`.env.local`) :
     ```env
     GEMINI_API_KEY=AIzaSyVOTRE_CLE_GEMINI
     ```
   - **Sur Vercel** (*Project Settings → Environment Variables*) :
     - Name : `GEMINI_API_KEY`
     - Value : `AIzaSyVOTRE_CLE_GEMINI`

**Coût** : **0 € / mois** (niveau gratuit permanent, aucune carte bancaire demandée).

---

## PARTIE 2 — Activer Google Maps Platform (5 minutes, 0 € dans les quotas gratuits)

C'est ce qui active la vraie carte interactive Google Maps, les plages/restaurants en direct (**Places**), les temps de trajet trafic (**Routes**), la vue 360° (**Street View**), la **Météo** et la **Qualité de l'air**.

### Étape 1 — Créer le projet Google Cloud
1. Allez sur **[console.cloud.google.com](https://console.cloud.google.com/)** avec `villa.layel.djerba@gmail.com`.
2. En haut à gauche, cliquez sur le sélecteur de projet → **Nouveau projet** → nommez-le **`Villa Layel Djerba`** → **Créer**.
3. Allez dans **Facturation** (*Billing*) et activez un compte de facturation (une carte bancaire est demandée par Google pour valider le compte, mais les quotas gratuits mensuels couvrent largement le trafic d'une villa).

### Étape 2 — Poser une alerte budget de sécurité (recommandé)
1. Dans **Facturation → Budgets et alertes → Créer un budget**.
2. Montant cible : **`1 €`** (ou `5 €`).
3. Vous recevrez immédiatement un e-mail sur `villa.layel.djerba@gmail.com` si jamais un euro venait à être approché.

### Étape 3 — Activer les API nécessaires
Dans le menu de gauche : **API et services → Bibliothèque**, recherchez et cliquez sur **Activer** pour chacune de ces API :
1. **Maps JavaScript API** *(la carte interactive)*
2. **Maps Embed API** *(panorama Street View 360°)*
3. **Places API (New)** *(plages, restaurants, notes autour de Chebabia)*
4. **Routes API** *(temps de trajet en direct depuis la villa)*
5. **Air Quality API** *(indice qualité de l'air)*
6. **Solar API** *(ensoleillement annuel)*
7. **Weather API** *(météo en direct à Chebabia)*

### Étape 4 — Créer et sécuriser vos 2 clés API
Allez dans **API et services → Identifiants → + Créer des identifiants → Clé API** :

#### Clé A — Clé publique (pour la carte & Street View dans le navigateur)
1. Renommez-la **`Villa Layel - Carte Publique`**.
2. Sous **Restrictions relatives aux applications**, choisissez **Sites Web** et ajoutez :
   - `http://localhost:3000/*`
   - `https://*.vercel.app/*` *(et votre futur nom de domaine `https://villalayel-djerba.com/*`)*
3. Sous **Restrictions relatives aux API**, cochez uniquement :
   - `Maps JavaScript API`
   - `Maps Embed API`
4. Enregistrez et copiez cette clé dans `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

#### Clé B — Clé serveur (pour Places, Routes, Météo, Qualité d'air)
1. Créez une 2e clé API et renommez-la **`Villa Layel - Serveur`**.
2. Sous **Restrictions relatives aux applications**, laissez *Aucune* (elle reste 100 % secrète sur le serveur Vercel, jamais visible par les visiteurs).
3. Sous **Restrictions relatives aux API**, cochez uniquement :
   - `Places API (New)`
   - `Routes API`
   - `Air Quality API`
   - `Solar API`
   - `Weather API`
4. Enregistrez et copiez cette clé dans `GOOGLE_MAPS_SERVER_API_KEY`.

---

## Récapitulatif des variables à coller dans `.env.local` (et dans Vercel)

```env
# Back-end Google Agenda + Sheets + Gmail
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec

# Gemini Concierge
GEMINI_API_KEY=AIzaSy...

# Google Maps Platform
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...
GOOGLE_MAPS_SERVER_API_KEY=AIzaSy...

# WhatsApp (numéro sans '+' ou lien WhatsApp Business)
NEXT_PUBLIC_OWNER_WHATSAPP=216...
```
