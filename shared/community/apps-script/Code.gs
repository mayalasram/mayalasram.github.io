/**
 * Private receiver for Leave Your Trace.
 * Paste into a Google Apps Script project bound to a private spreadsheet.
 * Deploy as a web app: Execute as me, Who has access: Anyone.
 * Put the web app URL into shared/community/receiver.json as { "endpoint": "https://script.google.com/..." }.
 * Set Script property TRACE_TOKEN to a long random string, and the same string in receiver.json as "token".
 * The spreadsheet stays private. This script does not publish rows.
 * Rules mirror shared/community/validate.js. This environment cannot deploy the script.
 */
function doPost(e) {
  try {
    var token = PropertiesService.getScriptProperties().getProperty('TRACE_TOKEN');
    var body = JSON.parse(e.postData.contents);
    if (!token || body.token !== token) return json({ ok: false, error: 'Unauthorized.' });
    if (body.company) return json({ ok: false, error: 'Spam check failed.' });
    var kinds = { Business: 1, Organisation: 1, Character: 1, Place: 1, Artist: 1, Quest: 1, Sound: 1 };
    var worlds = { Tunis: 1, Belgrade: 1, Both: 1 };
    if (!kinds[body.kind] || !worlds[body.world]) return json({ ok: false, error: 'Invalid fields.' });
    var name = String(body.name || '').trim();
    var description = String(body.description || '').trim();
    if (name.length < 2 || name.length > 80 || description.length < 8 || description.length > 1500) {
      return json({ ok: false, error: 'Invalid length.' });
    }
    if (body.consent !== true && body.consent !== 'on' && body.consent !== 'true') {
      return json({ ok: false, error: 'Consent is required.' });
    }
    var links = ['map', 'music', 'social'];
    for (var i = 0; i < links.length; i++) {
      var value = String(body[links[i]] || '').trim();
      if (value && !/^https:\/\/\S+$/i.test(value)) return json({ ok: false, error: 'HTTPS links only.' });
    }
    var cache = CacheService.getScriptCache();
    var stamp = cache.get('rate');
    if (stamp && Number(stamp) > Date.now() - 15000) return json({ ok: false, error: 'Slow down.' });
    cache.put('rate', String(Date.now()), 30);
    var sheet = SpreadsheetApp.getActive().getSheets()[0];
    sheet.appendRow([new Date(), body.kind, body.world, name, String(body.location || '').slice(0, 120), description, String(body.appearance || '').slice(0, 800), String(body.attributes || '').slice(0, 800), String(body.dialogue || '').slice(0, 800), String(body.map || ''), String(body.music || ''), String(body.social || ''), String(body.credit || '').slice(0, 80), 'pending']);
    return json({ ok: true, status: 'Stored for review. It is not published.' });
  } catch (err) {
    return json({ ok: false, error: 'Rejected.' });
  }
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
