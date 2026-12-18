/**
 * ============================================================================
 * VILLA LAYEL — DJERBA (Chebabia, Midoun)
 * Back-end 100 % Gratuit : Google Agenda + Google Sheets + Gmail
 * ============================================================================
 *
 * INSTALLATION EN 3 MINUTES :
 * 1. Créez un nouveau Google Sheets (ex: "Villa Layel - Gestion").
 * 2. Allez dans Extensions -> Apps Script.
 * 3. Remplacez tout le code par celui-ci puis enregistrez (Ctrl+S / Cmd+S).
 * 4. Sélectionnez la fonction "initialiserVillaLayel" en haut et cliquez sur "Exécuter"
 *    (acceptez les permissions Google : cela crée automatiquement vos 3 onglets !).
 * 5. Cliquez sur Déployer -> Nouveau déploiement -> Application Web :
 *    - Exécuter en tant que : Moi
 *    - Qui a accès : Tout le monde
 * 6. Copiez l'URL de l'Application Web dans votre `.env.local` :
 *    GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/....../exec
 * ============================================================================
 */

// === CONFIGURATION RAPIDE ===
// Laissez "primary" pour utiliser votre agenda Google principal,
// ou collez l'ID d'un agenda dédié "Villa Layel" (Paramètres de l'agenda -> ID de l'agenda)
var CALENDAR_ID = "primary";

// Email qui recevra les notifications Gmail à chaque nouvelle demande de réservation
var OWNER_NOTIFICATION_EMAIL = "villa.layel.djerba@gmail.com";

// Secret partagé optionnel (si vous renseignez GOOGLE_APPS_SCRIPT_SECRET dans .env.local)
var SHARED_SECRET = "";

/**
 * Exécutez cette fonction UNE SEULE FOIS depuis l'éditeur Apps Script :
 * elle crée et met en forme les 3 onglets (Tarifs, Tarifs_Speciaux, Demandes).
 */
function initialiserVillaLayel() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Onglet "Tarifs"
  var tarifs = ss.getSheetByName("Tarifs") || ss.insertSheet("Tarifs");
  tarifs.clear();
  tarifs.getRange("A1:C1").setValues([["Paramètre", "Valeur", "Description"]]);
  tarifs.getRange("A1:C1").setBackground("#0E4D5C").setFontColor("#FFFFFF").setFontWeight("bold");
  tarifs.getRange("A2:C7").setValues([
    ["lowSeasonEur", 145, "Tarif / nuit Basse saison (Novembre à Mars) en €"],
    ["midSeasonEur", 195, "Tarif / nuit Moyenne saison (Avril-Juin, Sept-Oct) en €"],
    ["highSeasonEur", 265, "Tarif / nuit Haute saison (Juillet et Août) en €"],
    ["cleaningFeeEur", 0, "Frais de ménage forfaitaires en € (0 si inclus)"],
    ["minNights", 3, "Nombre minimum de nuits par réservation"],
    ["currency", "EUR", "Devise affichée"],
  ]);
  tarifs.autoResizeColumns(1, 3);

  // 2. Onglet "Tarifs_Speciaux" (ex: vacances scolaires, Aïd, haute saison spécifique)
  var spec = ss.getSheetByName("Tarifs_Speciaux") || ss.insertSheet("Tarifs_Speciaux");
  spec.clear();
  spec.getRange("A1:D1").setValues([["Date_Debut (AAAA-MM-JJ)", "Date_Fin (AAAA-MM-JJ)", "Prix_Nuit_EUR", "Libelle"]]);
  spec.getRange("A1:D1").setBackground("#C46D46").setFontColor("#FFFFFF").setFontWeight("bold");
  spec.getRange("A2:D3").setValues([
    ["2026-07-15", "2026-08-25", 290, "Plein été"],
    ["2026-12-20", "2027-01-03", 180, "Vacances de fin d'année"],
  ]);
  spec.autoResizeColumns(1, 4);

  // 3. Onglet "Demandes"
  var demandes = ss.getSheetByName("Demandes") || ss.insertSheet("Demandes");
  demandes.clear();
  demandes
    .getRange("A1:M1")
    .setValues([
      [
        "Reference",
        "Date_Demande",
        "Statut",
        "Nom_Voyageur",
        "Email",
        "Telephone_WhatsApp",
        "Arrivee",
        "Depart",
        "Nuits",
        "Voyageurs",
        "Total_Sur_Place_EUR",
        "Message",
        "Lien_WhatsApp",
      ],
    ]);
  demandes.getRange("A1:M1").setBackground("#0E4D5C").setFontColor("#FFFFFF").setFontWeight("bold");
  demandes.setFrozenRows(1);
  demandes.autoResizeColumns(1, 13);

  // Menu déroulant sur la colonne Statut (C2:C500)
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["En attente", "Confirmée", "Refusée"], true)
    .build();
  demandes.getRange("C2:C500").setDataValidation(rule);

  // Supprimer "Feuille 1" / "Sheet1" vide par défaut si d'autres onglets existent
  var defaultSheet = ss.getSheetByName("Feuille 1") || ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }
}

/**
 * BONUS AUTOMATIQUE :
 * Dès que vous changez le statut d'une demande sur "Confirmée" dans l'onglet Demandes,
 * le séjour est automatiquement ajouté à votre Google Agenda (et bloque ces dates sur le site !).
 * (Pour activer ce déclencheur : Déclencheurs -> Ajouter un déclencheur -> surModification -> Lors de la modification)
 */
function surModification(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  if (sheet.getName() !== "Demandes") return;
  if (e.range.getColumn() !== 3) return; // Colonne C = Statut

  var newValue = String(e.range.getValue() || "").trim();
  if (newValue !== "Confirmée") return;

  var row = e.range.getRow();
  if (row < 2) return;

  var values = sheet.getRange(row, 1, 1, 12).getValues()[0];
  var ref = values[0];
  var guestName = values[3];
  var phone = values[5];
  var checkIn = formatDateYmd_(values[6]);
  var checkOut = formatDateYmd_(values[7]);
  var guests = values[9];
  var totalEur = values[10];

  if (!checkIn || !checkOut) return;

  var cal = getVillaCalendar_();
  if (!cal) return;

  var start = new Date(checkIn + "T00:00:00");
  var end = new Date(checkOut + "T00:00:00");

  // Éviter les doublons si déjà présent dans l'agenda
  var existing = cal.getEvents(start, end);
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getTitle().indexOf(String(ref)) !== -1) return;
  }

  cal.createAllDayEvent(
    "Villa Layel — " + guestName + " (" + guests + " pers.) [" + ref + "]",
    start,
    end,
    {
      description:
        "Réservation confirmée depuis Google Sheets\nRéférence : " +
        ref +
        "\nTéléphone : " +
        phone +
        "\nRèglement sur place : " +
        totalEur +
        " €",
    }
  );
}

/**
 * Endpoint GET appelé par le site Next.js :
 * Retourne en temps réel les dates bloquées (Google Agenda) + tarifs (Google Sheets).
 */
function doGet(e) {
  if (!isAuthorized_(e)) {
    return jsonResponse_({ error: "Unauthorized" });
  }

  var action = (e && e.parameter && e.parameter.action) || "availability";

  if (action === "bookings") {
    return jsonResponse_({
      ok: true,
      bookings: readBookingsFromSheet_(),
    });
  }

  var pricing = readPricingFromSheet_();
  var specialRates = readSpecialRatesFromSheet_();
  var blockedDates = readBlockedDatesFromCalendar_();

  return jsonResponse_({
    ok: true,
    source: "google_workspace",
    pricing: pricing,
    specialRates: specialRates,
    blockedDates: blockedDates,
    sheetUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  });
}

/**
 * Endpoint POST appelé par le site Next.js lors d'une nouvelle demande de réservation :
 * 1. Ajoute une ligne dans l'onglet "Demandes" du Google Sheets.
 * 2. Envoie immédiatement un e-mail récapitulatif sur votre Gmail.
 */
function doPost(e) {
  if (!isAuthorized_(e)) {
    return jsonResponse_({ error: "Unauthorized" });
  }

  var payload = {};
  try {
    payload = JSON.parse(e.postData.contents || "{}");
  } catch (err) {
    return jsonResponse_({ error: "Invalid JSON" });
  }

  if (payload.action === "create_booking" && payload.booking) {
    var b = payload.booking;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Demandes");
    if (!sheet) {
      initialiserVillaLayel();
      sheet = ss.getSheetByName("Demandes");
    }

    var cleanPhone = String(b.guestPhone || "").replace(/[^\d]/g, "");
    var waText =
      "Bonjour " +
      b.guestName +
      ", merci pour votre demande à la Villa Layel du " +
      b.checkIn +
      " au " +
      b.checkOut +
      " (" +
      b.estimatedTotalEur +
      " € sur place). Vos dates sont bien confirmées !";
    var waUrl = "https://wa.me/" + cleanPhone + "?text=" + encodeURIComponent(waText);

    sheet.insertRowAfter(1);
    sheet.getRange(2, 1, 1, 13).setValues([
      [
        b.id,
        new Date().toISOString().slice(0, 16).replace("T", " "),
        "En attente",
        b.guestName,
        b.guestEmail,
        b.guestPhone,
        b.checkIn,
        b.checkOut,
        b.nights,
        b.guests,
        b.estimatedTotalEur,
        b.message || "",
        waUrl,
      ],
    ]);

    // Envoi de l'alerte Gmail au propriétaire (texte + version HTML soignée)
    var recipient = OWNER_NOTIFICATION_EMAIL || Session.getActiveUser().getEmail();
    if (recipient) {
      var subject = "🌴 Nouvelle demande Villa Layel : " + b.guestName + " (" + b.checkIn + " → " + b.checkOut + ")";
      var body =
        "Nouvelle demande de réservation reçue sur le site Villa Layel — Djerba :\n\n" +
        "• Référence : " + b.id + "\n" +
        "• Voyageur : " + b.guestName + "\n" +
        "• Téléphone / WhatsApp : " + b.guestPhone + "\n" +
        "• Email : " + b.guestEmail + "\n" +
        "• Séjour : du " + b.checkIn + " au " + b.checkOut + " (" + b.nights + " nuits)\n" +
        "• Nombre de voyageurs : " + b.guests + " personne(s)\n" +
        "• Estimation à régler sur place : " + b.estimatedTotalEur + " €\n" +
        "• Message : " + (b.message || "(aucun)") + "\n\n" +
        "👉 Répondre en 1 clic sur WhatsApp :\n" + waUrl + "\n\n" +
        "👉 Ouvrir votre Google Sheets pour confirmer (bloque automatiquement votre Google Agenda) :\n" +
        ss.getUrl();

      var htmlBody =
        '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FAF7F2;border:1px solid #E5DAC5;border-radius:16px;overflow:hidden;">' +
        '<div style="background:#0E4D5C;color:#FFFFFF;padding:24px 28px;">' +
        '<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#F2C98A;">Villa Layel • Chebabia, Djerba</div>' +
        '<h2 style="margin:6px 0 0;font-size:22px;">Nouvelle demande de réservation</h2>' +
        '</div>' +
        '<div style="padding:24px 28px;color:#1A1917;font-size:14px;line-height:1.6;">' +
        '<p style="margin-top:0;"><strong>Référence :</strong> ' + b.id + '</p>' +
        '<table style="width:100%;border-collapse:collapse;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #EAE1D0;">' +
        '<tr><td style="padding:10px 14px;color:#7D7467;">Voyageur</td><td style="padding:10px 14px;font-weight:bold;">' + b.guestName + '</td></tr>' +
        '<tr style="background:#FAF7F2;"><td style="padding:10px 14px;color:#7D7467;">Séjour</td><td style="padding:10px 14px;font-weight:bold;color:#0E4D5C;">Du ' + b.checkIn + ' au ' + b.checkOut + ' (' + b.nights + ' nuits)</td></tr>' +
        '<tr><td style="padding:10px 14px;color:#7D7467;">Voyageurs</td><td style="padding:10px 14px;">' + b.guests + ' personne(s)</td></tr>' +
        '<tr style="background:#FAF7F2;"><td style="padding:10px 14px;color:#7D7467;">Règlement sur place</td><td style="padding:10px 14px;font-weight:bold;color:#C46D46;">' + b.estimatedTotalEur + ' €</td></tr>' +
        '<tr><td style="padding:10px 14px;color:#7D7467;">Téléphone</td><td style="padding:10px 14px;">' + b.guestPhone + '</td></tr>' +
        '<tr style="background:#FAF7F2;"><td style="padding:10px 14px;color:#7D7467;">Email</td><td style="padding:10px 14px;">' + b.guestEmail + '</td></tr>' +
        '<tr><td style="padding:10px 14px;color:#7D7467;">Message</td><td style="padding:10px 14px;font-style:italic;">' + (b.message || "(aucun)") + '</td></tr>' +
        '</table>' +
        '<div style="margin-top:22px;text-align:center;">' +
        '<a href="' + waUrl + '" style="display:inline-block;background:#25D366;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;margin:4px;">Répondre sur WhatsApp</a>' +
        '<a href="' + ss.getUrl() + '" style="display:inline-block;background:#0E4D5C;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;margin:4px;">Confirmer dans Google Sheets</a>' +
        '</div>' +
        '</div></div>';

      MailApp.sendEmail({
        to: recipient,
        subject: subject,
        body: body,
        htmlBody: htmlBody,
        replyTo: b.guestEmail,
      });
    }

    return jsonResponse_({ ok: true, savedToSheet: true, emailSent: Boolean(recipient) });
  }

  return jsonResponse_({ ok: false, error: "Action inconnue" });
}

// === FONCTIONS INTERNES ===

function getVillaCalendar_() {
  try {
    if (!CALENDAR_ID || CALENDAR_ID === "primary") {
      return CalendarApp.getDefaultCalendar();
    }
    return CalendarApp.getCalendarById(CALENDAR_ID) || CalendarApp.getDefaultCalendar();
  } catch (err) {
    return CalendarApp.getDefaultCalendar();
  }
}

function readBlockedDatesFromCalendar_() {
  var cal = getVillaCalendar_();
  var blocked = {};
  if (!cal) return blocked;

  var start = new Date();
  start.setDate(start.getDate() - 1);
  var end = new Date();
  end.setMonth(end.getMonth() + 14);

  var events = cal.getEvents(start, end);
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    var evStart = new Date(ev.getStartTime().getTime());
    var evEnd = new Date(ev.getEndTime().getTime());
    var title = ev.getTitle() || "Bloqué (Google Agenda)";

    var cursor = new Date(evStart.getFullYear(), evStart.getMonth(), evStart.getDate());
    var endDay = new Date(evEnd.getFullYear(), evEnd.getMonth(), evEnd.getDate());
    if (endDay <= cursor) {
      endDay = new Date(cursor.getTime());
      endDay.setDate(endDay.getDate() + 1);
    }

    while (cursor < endDay) {
      var key = formatDateYmd_(cursor);
      blocked[key] = {
        date: key,
        source: "google_calendar",
        note: title,
        updatedAt: new Date().toISOString(),
      };
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return blocked;
}

function readPricingFromSheet_() {
  var defaults = {
    lowSeasonEur: 145,
    midSeasonEur: 195,
    highSeasonEur: 265,
    cleaningFeeEur: 0,
    minNights: 3,
    currency: "EUR",
  };

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Tarifs");
  if (!sheet) return defaults;

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var key = String(rows[i][0] || "").trim();
    var val = rows[i][1];
    if (key in defaults && val !== "" && val !== null) {
      defaults[key] = key === "currency" ? String(val) : Number(val);
    }
  }
  return defaults;
}

function readSpecialRatesFromSheet_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Tarifs_Speciaux");
  if (!sheet) return [];

  var rows = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    var startDate = formatDateYmd_(rows[i][0]);
    var endDate = formatDateYmd_(rows[i][1]);
    var rateEur = Number(rows[i][2]);
    var label = String(rows[i][3] || "Tarif spécial");
    if (startDate && endDate && rateEur > 0) {
      list.push({
        startDate: startDate,
        endDate: endDate,
        rateEur: rateEur,
        label: label,
      });
    }
  }
  return list;
}

function readBookingsFromSheet_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Demandes");
  if (!sheet) return [];

  var rows = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    var rawStatus = String(r[2] || "").toLowerCase();
    var status = rawStatus.indexOf("confirm") !== -1 ? "confirmed" : rawStatus.indexOf("refus") !== -1 ? "declined" : "pending";
    list.push({
      id: String(r[0]),
      createdAt: String(r[1]),
      status: status,
      guestName: String(r[3] || ""),
      guestEmail: String(r[4] || ""),
      guestPhone: String(r[5] || ""),
      checkIn: formatDateYmd_(r[6]),
      checkOut: formatDateYmd_(r[7]),
      nights: Number(r[8] || 0),
      guests: Number(r[9] || 2),
      estimatedTotalEur: Number(r[10] || 0),
      message: String(r[11] || ""),
      paymentMethod: "on_site",
      language: "fr",
    });
  }
  return list;
}

function formatDateYmd_(val) {
  if (!val) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  var s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return "";
}

function isAuthorized_(e) {
  if (!SHARED_SECRET) return true;
  var provided = (e && e.parameter && e.parameter.secret) || "";
  return provided === SHARED_SECRET;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
