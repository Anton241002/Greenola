/**
 * greenola: Vormerkungen von greenola.ch
 * Schreibt E-Mail-Adresse und Menge als neue Zeile in die Google-Tabelle «Vorbestellungen Greenola»
 * und schickt eine Benachrichtigung an greenolaksz@gmail.com.
 *
 * Gehört ins Apps-Script-Projekt dieser Tabelle (Erweiterungen → Apps Script).
 * Diese Datei ist eine Kopie zum Nachschlagen: Was hier steht, ändert die laufende Web-App nicht.
 * Nach jeder Änderung im Apps-Script-Editor: Bereitstellen → Bereitstellungen verwalten → Stift → «Neue Version».
 * Die Web-App-URL bleibt dabei gleich (sie steht in app.js bei VORMERKEN_URL).
 */

const EMPFAENGER = 'greenolaksz@gmail.com'; // Hierhin geht die Benachrichtigung

function doGet() {
  // Nur zum Testen: Wenn du die Web-App-URL im Browser öffnest, siehst du diesen Text.
  return ContentService.createTextOutput('greenola Vormerkungen: bereit');
}

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Spam-Falle: Dieses versteckte Feld füllen nur Roboter aus.
  if (p.website) return antwort_(true);

  const email = String(p.email || '').trim();
  let menge = parseInt(p.menge, 10);
  if (!(menge >= 1 && menge <= 20)) menge = 1;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return antwort_(false);
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const zeile = sheet.getLastRow() + 1;
    sheet.getRange(zeile, 2).setNumberFormat('@'); // E-Mail immer als Text speichern
    sheet.getRange(zeile, 1, 1, 3).setValues([[new Date(), email, menge]]);
  } finally {
    lock.releaseLock();
  }

  // Benachrichtigung per E-Mail (klappt sie nicht, bleibt der Eintrag trotzdem gespeichert)
  try {
    MailApp.sendEmail(
      EMPFAENGER,
      'Neue Vormerkung auf greenola',
      'E-Mail: ' + email + '\nMenge: ' + menge + ' Packung(en)'
    );
  } catch (err) {}

  return antwort_(true);
}

function antwort_(ok) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
