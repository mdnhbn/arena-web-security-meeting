/** Arena Web Security meeting registration backend.
 * Deploy as a Google Apps Script Web App (execute as you; access: anyone).
 * Replace MEET_URL with the actual Google Meet URL before deploying.
 */
const MEET_URL = 'ADD_REAL_GOOGLE_MEET_LINK_HERE';
const SHEET_PROPERTY = 'REGISTRATION_SHEET_ID';

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return page_('Registration received', '<p>ধন্যবাদ।</p>'); // honeypot
  const name = String(p.name || '').trim().slice(0, 100);
  const email = String(p.email || '').trim().slice(0, 254);
  const phone = String(p.phone || '').trim().slice(0, 24);
  const country = String(p.country || '').trim().slice(0, 100);
  const role = String(p.role || '').trim().slice(0, 80);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?[0-9 ()-]{7,24}$/.test(phone) || !country || !role || p.consent !== 'yes') {
    return page_('তথ্য যাচাই করুন', '<p>নাম, সঠিক email, phone, country, ভূমিকা এবং সম্মতি পূরণ করে আবার চেষ্টা করুন।</p>');
  }
  if (!MEET_URL.startsWith('https://meet.google.com/')) {
    return page_('Setup অসম্পূর্ণ', '<p>আয়োজক এখনো meeting link যোগ করেননি। পরে আবার চেষ্টা করুন।</p>');
  }
  const sheet = getSheet_();
  sheet.appendRow([new Date(), safeCell_(name), safeCell_(email), safeCell_(phone), safeCell_(country), safeCell_(role)]);
  const safeUrl = escapeHtml_(MEET_URL);
  return page_('Registration complete', '<p>ধন্যবাদ, ' + escapeHtml_(name) + '! আপনার registration সম্পন্ন হয়েছে।</p>' +
    '<p><a class="meet" href="' + safeUrl + '" target="_blank" rel="noopener">Google Meet-এ যোগ দিন ↗</a></p>' +
    '<p>Meeting link-টি সংরক্ষণ করে রাখুন।</p>');
}

function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(SHEET_PROPERTY);
  let ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('Arena Web Security — Meeting Registrations');
    props.setProperty(SHEET_PROPERTY, ss.getId());
    ss.getSheets()[0].appendRow(['Submitted at', 'Name', 'Email', 'Phone', 'Country', 'Role']);
  }
  return ss.getSheets()[0];
}

function safeCell_(value) {
  return /^[=+@\-]/.test(value) ? "'" + value : value;
}
function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function page_(title, body) {
  return HtmlService.createHtmlOutput('<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml_(title) + '</title><style>body{font:16px/1.6 system-ui,sans-serif;background:#0b1220;color:#edf4ff;min-height:90vh;display:grid;place-items:center;margin:0;padding:20px}.box{max-width:560px;padding:36px;border:1px solid #26364d;border-radius:18px;background:#111c2e}h1{color:#79f2c0}.meet{display:inline-block;padding:12px 16px;background:#79f2c0;color:#071b16;text-decoration:none;border-radius:9px;font-weight:700}</style><main class="box"><h1>' + escapeHtml_(title) + '</h1>' + body + '</main></html>');
}

