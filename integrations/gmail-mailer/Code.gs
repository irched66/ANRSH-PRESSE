/**
 * ANRSH MAGAZINE — Gmail mail gateway
 * Deploy as a Web App while signed in to the association Gmail account.
 * Script Properties required:
 *   MAILER_TOKEN = a long random secret
 *   ALLOWED_RECIPIENT_DOMAIN = optional; leave unset for reader addresses
 */
function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const expected = props.getProperty("MAILER_TOKEN") || "";
  const auth = (e && e.parameter && e.parameter.token) || "";
  // Apps Script web-app requests may not expose Authorization consistently;
  // accept the token in the JSON body and compare it in constant time.
  let payload = {};
  try { payload = JSON.parse((e && e.postData && e.postData.contents) || "{}"); }
  catch (_) { return json({ ok: false, error: "invalid_json" }); }
  const supplied = String(payload.token || auth);
  if (!expected || !constantTimeEqual(supplied, expected)) {
    return json({ ok: false, error: "unauthorized" });
  }
  const to = String(payload.to || "").trim();
  const subject = String(payload.subject || "").trim().slice(0, 180);
  const textBody = String(payload.text || "").slice(0, 12000);
  const htmlBody = String(payload.html || "").slice(0, 30000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to) || !subject || (!textBody && !htmlBody)) {
    return json({ ok: false, error: "invalid_message" });
  }
  try {
    GmailApp.sendEmail(to, subject, textBody || "ANRSH MAGAZINE", {
      htmlBody: htmlBody || undefined,
      name: "ANRSH MAGAZINE",
      noReply: true
    });
    return json({ ok: true });
  } catch (err) {
    console.error("ANRSH mail delivery failed: " + String(err));
    return json({ ok: false, error: "delivery_failed" });
  }
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
