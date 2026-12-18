# Guide d'installation (3 minutes, 0 €/mois)
## Piloter la Villa Layel avec Google Agenda + Google Sheets + Gmail

Grâce à ce connecteur **100 % Google et gratuit**, vous n'avez **aucun back-end ni base de données à gérer** :
- **Bloquer / débloquer des dates** → directement dans **Google Agenda** sur votre téléphone.
- **Modifier vos prix saisonniers ou tarifs spéciaux** → directement dans **Google Sheets**.
- **Recevoir les demandes de réservation** → ajoutées automatiquement dans votre **Google Sheets** + **alerte instantanée dans votre Gmail** (avec bouton WhatsApp en 1 clic).
- **Bonus automatique** → dans Google Sheets, passez une demande sur **`Confirmée`** et elle bloque automatiquement les dates dans votre **Google Agenda** !

---

### Étape 1 — Créer votre Google Sheet
1. Allez sur [sheets.google.com](https://sheets.google.com) et créez une feuille vierge nommée **`Villa Layel — Gestion`**.
2. Dans le menu en haut, cliquez sur **Extensions → Apps Script**.

### Étape 2 — Coller le script prêt-à-l'emploi
1. Ouvrez le fichier `google-workspace/villa-layel-apps-script.gs` dans votre projet.
2. Copiez tout son contenu et collez-le dans l'éditeur Apps Script (en remplaçant `function myFunction() {}`).
3. *(Optionnel)* Si vous avez créé un agenda Google dédié *"Villa Layel"*, copiez son ID (dans *Google Agenda → Paramètres de l'agenda → ID de l'agenda*) dans `var CALENDAR_ID = "..."`. Sinon laissez `"primary"`.
4. Enregistrez (`Cmd + S` ou icône disquette).

### Étape 3 — Créer automatiquement vos 3 onglets
1. En haut de l'éditeur Apps Script, sélectionnez la fonction **`initialiserVillaLayel`** puis cliquez sur **Exécuter**.
2. Autorisez l'accès à votre compte Google (cliquez sur *Paramètres avancés → Accéder à Projet sans titre* la première fois, car c'est votre propre script privé).
3. Retournez sur votre Google Sheet : vos 3 onglets sont créés et prêts !
   - **`Tarifs`** : basse saison, moyenne saison, haute saison, frais de ménage, séjour minimum.
   - **`Tarifs_Speciaux`** : ajoutez autant de périodes sur mesure que vous voulez (vacances scolaires, Aïd, plein été…).
   - **`Demandes`** : toutes les demandes envoyées depuis le site s'y ajoutent avec un lien WhatsApp prêt à cliquer.

### Étape 4 — Activer le blocage automatique à la confirmation *(Optionnel mais génial)*
1. Dans Apps Script (menu de gauche), cliquez sur l'icône réveil **Déclencheurs**.
2. Cliquez sur **+ Ajouter un déclencheur** :
   - Fonction : **`surModification`**
   - Source de l'événement : **Dans la feuille de calcul**
   - Type d'événement : **Lors de la modification**
3. Enregistrez. Désormais, dès que vous passez une ligne sur **`Confirmée`** dans `Demandes`, les dates se bloquent toutes seules dans votre Google Agenda !

### Étape 5 — Déployer & relier au site (1 seule URL)
1. En haut à droite d'Apps Script, cliquez sur **Déployer → Nouveau déploiement**.
2. Choisissez le type **Application Web** :
   - **Exécuter en tant que** : *Moi*
   - **Qui a accès** : *Tout le monde*
3. Cliquez sur **Déployer** et copiez l'**URL de l'application Web** (`https://script.google.com/macros/s/..../exec`).
4. Créez ou ouvrez `.env.local` à la racine du projet et ajoutez :

```env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/VOTRE_ID/exec
NEXT_PUBLIC_GOOGLE_SHEET_URL=https://docs.google.com/spreadsheets/d/VOTRE_SHEET_ID/edit
NEXT_PUBLIC_GOOGLE_CALENDAR_URL=https://calendar.google.com
```

5. Redémarrez le serveur (`npm run dev`). **C'est terminé !** Votre site lit désormais en temps réel vos dates bloquées depuis **Google Agenda**, vos prix depuis **Google Sheets**, et vous prévient sur **Gmail** à chaque demande.
