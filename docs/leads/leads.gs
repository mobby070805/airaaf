/**
 * AIRAAF Leathers: website enquiries to this Google Sheet and by email.
 *
 * Lives in the "AIRAAF Leathers - Website Leads" sheet (Extensions > Apps Script).
 * Setup steps: docs/leads/README.md in the website repo.
 *
 * The contact form calls the deployed /exec address straight from the visitor's
 * browser, so there is no secret to keep: the script can only add an enquiry.
 */
const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = 'info@airaafleathers.com';
const TIMEZONE = 'Asia/Kolkata';
const EMAILS_PER_10_MIN = 15; // a flood of spam must not use up the daily email limit
const HEADERS = ['Received (IST)', 'Name', 'Company', 'Email', 'Phone', 'Product category',
                 'Enquiry type', 'Project details', 'Came from', 'Email alert', 'Status'];
const LIMITS = { name: 120, company: 160, email: 200, phone: 40, category: 80, enquiry: 80, message: 5000, page: 200 };

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const lead = {};
    Object.keys(LIMITS).forEach(k => { lead[k] = String(body[k] == null ? '' : body[k]).trim().slice(0, LIMITS[k]); });
    if (!lead.name || !lead.message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(lead.email)) {
      return reply({ ok: false, error: 'invalid' });
    }
    // The form's hidden field: only bots fill it in. Kept in the sheet, but not emailed.
    return reply({ ok: saveLead(lead, Boolean(body.extra)) });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'failed' });
  }
}

/** Opening the /exec address in a browser shows this, which confirms the deployment works. */
function doGet() {
  return reply({ ok: true, service: 'AIRAAF leads' });
}

/** Run this once from the editor: it asks for permission, then adds a test row and sends a test email. */
function sendTest() {
  const ok = saveLead({ name: 'Test enquiry', company: 'Setup check', email: NOTIFY_EMAIL, phone: '',
    category: '', enquiry: '', message: 'Test from the setup. You can delete this row.', page: 'Apps Script' });
  if (!ok) throw new Error('The test was not saved or emailed. See the log above.');
}

/** Saves the row and sends the email separately, so one failing never stops the other. True if either worked. */
function saveLead(lead, suspect) {
  const received = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm');
  let sheet = null, row = 0;
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    sheet = leadsSheet();
    sheet.appendRow([received, lead.name, lead.company, lead.email, lead.phone, lead.category,
                     lead.enquiry, lead.message, lead.page, 'Sending', suspect ? 'Possible spam' : 'New'].map(cell));
    row = sheet.getLastRow();
    SpreadsheetApp.flush();
  } catch (err) {
    console.error('Row not saved: ' + err);
  } finally {
    lock.releaseLock();
  }

  const result = suspect && row ? 'Not sent: possible spam' : sendAlert(lead, received, sheet, row > 0);
  if (row) {
    try { sheet.getRange(row, HEADERS.indexOf('Email alert') + 1).setValue(result); }
    catch (err) { console.error(err); }
  }
  return row > 0 || result === 'Sent';
}

function sendAlert(lead, received, sheet, saved) {
  const cache = CacheService.getScriptCache();
  const key = 'mail-' + Math.floor(Date.now() / 600000);
  const count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), 900);
  if (saved && count > EMAILS_PER_10_MIN) return 'Not sent: too many enquiries at once';

  const lines = [
    'New enquiry from the AIRAAF website', '',
    'Name: ' + lead.name,
    'Company: ' + (lead.company || 'Not given'),
    'Email: ' + lead.email,
    'Phone: ' + (lead.phone || 'Not given'),
    'Product category: ' + (lead.category || 'Not chosen'),
    'Enquiry type: ' + (lead.enquiry || 'Not chosen'),
    'Came from: ' + (lead.page || 'Unknown'),
    'Received: ' + received + ' IST', '',
    lead.message, '',
    saved ? 'Leads sheet: ' + sheet.getParent().getUrl()
          : 'WARNING: this enquiry could not be added to the leads sheet. Please add it by hand.',
  ];
  try {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: lead.email,
      name: 'AIRAAF Website',
      subject: ('New website enquiry: ' + lead.name + (lead.category ? ' | ' + lead.category : '')).replace(/[\r\n]+/g, ' '),
      body: lines.join('\n'),
    });
    return 'Sent';
  } catch (err) {
    console.error('Email not sent: ' + err);
    return 'FAILED: contact this lead from the sheet';
  }
}

function leadsSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

/** Plain text only: a leading = + - @ would otherwise run as a formula. */
function cell(value) {
  return /^\s*[=+\-@]/.test(value) ? "'" + value : value;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
