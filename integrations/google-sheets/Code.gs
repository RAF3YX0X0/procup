/**
 * ProCUP 2027 · website → Google Sheet
 *
 * Paste this into Extensions → Apps Script of your ProCUP Google Sheet, set the SECRET
 * script property, and deploy as a web app (see README.md next to this file).
 *
 * The website POSTs { secret, tab, record } for every form submission. This script:
 *  - checks the secret
 *  - creates the tab (e.g. "Build Karo", "Contact") and its header row if they don't exist
 *  - adds any new columns to the right
 *  - appends the row, with every value stored as plain text
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var expected = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!expected || body.secret !== expected) return json_({ ok: false, error: "Unauthorised" });

    var tabName = String(body.tab || "").replace(/[\[\]\*\?\/\\:]/g, "").slice(0, 90);
    var record = body.record || {};
    if (!tabName || typeof record !== "object") return json_({ ok: false, error: "Bad request" });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);

    var keys = Object.keys(record);
    var lastCol = sheet.getLastColumn();
    var headers = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];

    // Add any new columns (first submission creates the whole header row).
    var missing = keys.filter(function (k) { return headers.indexOf(k) === -1; });
    if (missing.length) {
      sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
      headers = headers.concat(missing);
      var head = sheet.getRange(1, 1, 1, headers.length);
      head.setFontWeight("bold").setBackground("#FF6B1A").setFontColor("#15110E");
      sheet.setFrozenRows(1);
    }

    var row = headers.map(function (h) { return record.hasOwnProperty(h) ? safe_(record[h]) : ""; });
    var target = sheet.getRange(sheet.getLastRow() + 1, 1, 1, headers.length);
    target.setNumberFormat("@"); // keep phone numbers, IDs and codes as text
    target.setValues([row]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/** Health check: open the web app URL in a browser to see this. */
function doGet() {
  return json_({ ok: true, service: "ProCUP 2027 sheet" });
}

/** Stop spreadsheet formulas being injected through form fields. */
function safe_(v) {
  var s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.slice(0, 5000);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
