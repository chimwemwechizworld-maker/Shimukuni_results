// ONE script for ALL class sheets. Create it at script.google.com (New project) while signed in
// as the Google account that owns, or can open, the six sheets. Paste this whole file as Code.gs.
var SHEETS = {
  F1A: 'https://docs.google.com/spreadsheets/d/1bPiMta8vfG9ldGsX256_Uw0QEpFcbtcmkZfcP9BOvto/edit',
  F2A: 'https://docs.google.com/spreadsheets/d/1kXone3GlU4j0EwpEFLPmYta_JwENOWhtbsv7SzYBcu0/edit',
  F3A: 'https://docs.google.com/spreadsheets/d/1n8sSa_LKOq3dmP4OYdBEwb6v_ckejpwDMQEJJXCcpH4/edit',
  F3B: 'https://docs.google.com/spreadsheets/d/1-Hz7sbo6Zj5DjSgauqnYpWgT110BIbhjcHkg8vz31UU/edit',
  G11: 'https://docs.google.com/spreadsheets/d/1RvkdssRdWKjq_oNKL0LnT4XGb6yVDHOEr5cx4JXpJoQ/edit',
  G12: 'https://docs.google.com/spreadsheets/d/1LHpR7tfAXbhqKQ0WRWcSwyz2D5WerS6CAAGLpLmqmjE/edit'
};
function openSheet(id) {
  var m = String(SHEETS[id]).match(/\/d\/([\w-]+)/);
  return SpreadsheetApp.openById(m ? m[1] : SHEETS[id]).getSheets()[0]; // first tab of each file
}
function doGet(e) {
  var p = e.parameter || {}, key = PropertiesService.getScriptProperties().getProperty('SHEET_KEY');
  if (!key || p.key !== key) return out({ error: 'denied' });
  if (!SHEETS[p.id]) return out({ error: 'unknown class' });
  var sh = openSheet(p.id), last = sh.getLastRow(), cols = sh.getLastColumn();
  var fix = function (v) { return v instanceof Date ? v.toLocaleDateString() : v; };
  var top = sh.getRange(1, 1, 1, cols).getValues()[0].map(fix);
  var rows = last > 1 ? sh.getRange(2, 1, last - 1, cols).getValues().map(function (r) { return r.map(fix); }) : [];
  return out({ top: top, rows: rows });
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// Run this once from the editor (Run > checkSheets). View > Logs shows OK or FAILED for each class.
function checkSheets() {
  Object.keys(SHEETS).forEach(function (id) {
    try { var s = openSheet(id); Logger.log(id + ' OK: "' + s.getParent().getName() + '", ' + (s.getLastRow() - 1) + ' learners'); }
    catch (err) { Logger.log(id + ' FAILED: link wrong or no access'); }
  });
}
