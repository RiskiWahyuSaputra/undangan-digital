/**
 * Backend RSVP & ucapan undangan digital (Google Apps Script + Google Sheets).
 * Cara pasang ada di apps-script/README.md.
 */
const SHEET_NAME = 'Ucapan';
const ATTEND = ['hadir', 'tidak', 'ragu'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Waktu', 'Nama', 'Kehadiran', 'Ucapan']);
  }
  return sh;
}

// Cegah isi sel dibaca sebagai rumus (=, +, -, @) dan batasi panjang.
function clean_(value, max) {
  const s = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const wishes = rows
    .map((r) => ({ time: new Date(r[0]).toISOString(), name: String(r[1]), attend: String(r[2]), message: String(r[3]).replace(/^'/, '') }))
    .reverse()
    .slice(0, 300);
  return json_({ ok: true, wishes });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const name = clean_(body.name, 60);
    const message = clean_(body.message, 500);
    const attend = ATTEND.indexOf(body.attend) >= 0 ? body.attend : 'ragu';
    if (!name || !message) return json_({ ok: false, error: 'Nama dan ucapan wajib diisi' });
    sheet_().appendRow([new Date(), name, attend, message]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
