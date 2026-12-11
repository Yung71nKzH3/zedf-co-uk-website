/**
 * Fons (fons.zedf.co.uk) — Google Sheet Project Intake Webhook + Order Limiter
 *
 * Paste this entire file into Extensions -> Apps Script in your Google Sheet,
 * then Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 */

const MAX_WEEKLY_ORDERS = 5;
const EMAIL_COOLDOWN_HOURS = 24;

const HEADERS = [
  'Submitted At',
  'Source',
  'Name',
  'Email',
  'Project Name',
  'Contact Method',
  'Contact Handle',
  'App Type',
  '1-Sentence Pitch',
  'Target Audience',
  'Core Problem',
  'Must-Have Features',
  'Nice-to-Haves',
  'Vibe Tags',
  'Inspiration Links',
  'Hosting Preference',
  'Domain Status',
  'Launch Window',
  'Extra Notes',
];

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getOrderWindowStats(sheet, candidateEmail) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return { weeklyCount: 0, emailRecentlySubmitted: false };
  }

  const now = Date.now();
  const weekCutoff = now - 7 * 24 * 60 * 60 * 1000;
  const emailCutoff = now - EMAIL_COOLDOWN_HOURS * 60 * 60 * 1000;
  const normalizedCandidate = String(candidateEmail || '').trim().toLowerCase();

  // Read Submitted At (col 1) and Email (col 4)
  const values = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  let weeklyCount = 0;
  let emailRecentlySubmitted = false;

  for (let i = 0; i < values.length; i++) {
    const ts = new Date(values[i][0]).getTime();
    if (!isNaN(ts) && ts >= weekCutoff) {
      weeklyCount++;
    }
    const rowEmail = String(values[i][3] || '').trim().toLowerCase();
    if (normalizedCandidate && rowEmail === normalizedCandidate && !isNaN(ts) && ts >= emailCutoff) {
      emailRecentlySubmitted = true;
    }
  }

  return { weeklyCount: weeklyCount, emailRecentlySubmitted: emailRecentlySubmitted };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data._gotcha) {
      return jsonResponse({ ok: false, code: 'BOT_BLOCKED', error: 'Submission rejected.' });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Auto-create headers if row 1 is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const stats = getOrderWindowStats(sheet, data.email);
    if (stats.weeklyCount >= MAX_WEEKLY_ORDERS) {
      return jsonResponse({
        ok: false,
        code: 'QUEUE_FULL',
        remainingSlots: 0,
        maxWeeklyOrders: MAX_WEEKLY_ORDERS,
        error: 'The bespoke build queue is full for this week. Please check back soon!',
      });
    }

    if (stats.emailRecentlySubmitted) {
      return jsonResponse({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'A brief from this email was already received recently. Please wait before submitting another.',
      });
    }

    const row = [
      data.submittedAt || new Date().toISOString(),
      data.source || 'fons.zedf.co.uk',
      data.name || '',
      data.email || '',
      data.projectName || '',
      data.contactMethod || '',
      data.contactHandle || '',
      data.appType || '',
      data.pitch || '',
      data.targetAudience || '',
      data.coreProblem || '',
      Array.isArray(data.mustHaveFeatures) ? data.mustHaveFeatures.join(', ') : (data.mustHaveFeatures || ''),
      data.niceToHaves || '',
      Array.isArray(data.vibeTags) ? data.vibeTags.join(', ') : (data.vibeTags || ''),
      data.inspirationLinks || '',
      data.hostingPreference || '',
      data.domainStatus || '',
      data.launchWindow || '',
      data.extraNotes || '',
    ];

    sheet.appendRow(row);

    const remainingSlots = Math.max(0, MAX_WEEKLY_ORDERS - (stats.weeklyCount + 1));
    return jsonResponse({
      ok: true,
      message: 'Brief saved to Google Sheet.',
      remainingSlots: remainingSlots,
      maxWeeklyOrders: MAX_WEEKLY_ORDERS,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const stats = getOrderWindowStats(sheet, '');
  const remainingSlots = Math.max(0, MAX_WEEKLY_ORDERS - stats.weeklyCount);
  return jsonResponse({
    ok: true,
    service: 'fons-zedf-intake-webhook',
    acceptingOrders: remainingSlots > 0,
    remainingSlots: remainingSlots,
    maxWeeklyOrders: MAX_WEEKLY_ORDERS,
  });
}
