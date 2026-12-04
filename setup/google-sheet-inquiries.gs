/**
 * The Nolo Mahj Club: website inquiries -> Google Sheet + email alert
 *
 * Paste this into Extensions > Apps Script on Kendria's "Nolo Mahj Club Inquiries" Google Sheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Copy the Web app URL into js/config.js (window.NOLO_SHEET_URL).
 */
var NOTIFY_EMAIL = '';            // optional: leave '' to email the sheet owner
var SHEET_NAME = 'Inquiries';

var COLUMNS = ['Received', 'Status', 'Name', 'Phone', 'Email', 'Interested in', 'Preferred date',
               'Guests', 'Where', 'Experience', 'Company', 'City', 'Heard about us', 'Message', 'Notes'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.company) return ok_(); // honeypot: bots fill this hidden field

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#1E325A').setFontColor('#F7F4EC');
    sh.setFrozenRows(1);
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['New', 'Contacted', 'Booked', 'Not a fit'], true).build();
    sh.getRange('B2:B1000').setDataValidation(rule);
  }

  var row = [new Date(), 'New', p.name || '', p.phone || '', p.email || '', p.experience || '',
             p.date || '', p.guests || '', p.location || '', p.experience_level || '',
             p.company_name || '', p.city || '', p.source || '', p.message || '', ''];
  sh.appendRow(row);

  var to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  var lines = COLUMNS.slice(2, 14).map(function (c, i) { return c + ': ' + (row[i + 2] || '-'); });
  MailApp.sendEmail({
    to: to,
    replyTo: p.email || to,
    subject: 'New mahj inquiry: ' + (p.name || 'Website visitor') + ' (' + (p.experience || 'General') + ')',
    body: lines.join('\n') + '\n\nOpen your inquiries sheet: ' + ss.getUrl()
  });
  return ok_();
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
