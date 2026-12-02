/**
 * Backend for the 26AE021104 course website (Beyond page):
 *   - visitor / hit counter (day, week, month, year, total)
 *   - star-rated comments that wait for the teacher's approval
 *   - YouTube (automatic, from the KrushiSamarpan channel) and Facebook-post slider
 *
 * HOW TO INSTALL – see apps-script/SETUP.md in the repository.
 * Paste this whole file into Extensions → Apps Script of a new Google Sheet,
 * run  setup  once, then Deploy → New deployment → Web app (Execute as: Me, Access: Anyone).
 */

const TZ = 'Asia/Kolkata';
const BASE_HITS = 1000;        // added to the public total (visits before counting began)
const BASE_VISITORS = 1000;    // added to the public visitor total
const YT_CHANNEL = 'UCMvsIOhnakXBpLp_sVYUzWg'; // KrushiSamarpan Group YouTube channel
const YT_MAX = 15;

const SH = {
  daily: ['Date', 'Hits', 'DayVisitors', 'WeekVisitors', 'MonthVisitors', 'YearVisitors', 'NewVisitors'],
  comments: ['ID', 'Time', 'Name', 'Rating', 'Comment', 'Status'],
  media: ['ID', 'Type', 'URL', 'Title', 'Image', 'Added', 'Show']
};
const NAMES = { daily: 'Daily', comments: 'Comments', media: 'Media' };

/* ---------- one-time setup ---------- */
function setup() {
  Object.keys(SH).forEach(k => sheet_(k));
  sheet_('daily').getRange('A:A').setNumberFormat('@');
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('ADMIN_KEY')) {
    p.setProperty('ADMIN_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 12));
  }
  Logger.log('ADMIN KEY (keep it secret, use it on the #admin page): ' + p.getProperty('ADMIN_KEY'));
  try { MailApp.getRemainingDailyQuota(); } catch (e) {}
}

/* ---------- HTTP ---------- */
function doGet(e) {
  const q = (e && e.parameter) || {};
  try {
    if (q.a === 'page') {
      if (q.hit === '1') recordHit_(q);
      const out = publicData_();
      out.media = mediaList_();
      out.yt = youtube_();
      return json_(out);
    }
    if (q.a === 'stats') return json_(publicData_());
    return json_({ ok: true });
  } catch (err) {
    return json_({ error: String(err) });
  }
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents || '{}'); } catch (err) { return json_({ error: 'bad request' }); }
  try {
    if (b.a === 'comment') return json_(addComment_(b));
    if (b.a === 'admin') {
      const key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
      if (!key || b.key !== key) return json_({ error: 'Wrong admin key' });
      return json_(admin_(b));
    }
    return json_({ error: 'unknown action' });
  } catch (err) {
    return json_({ error: String(err) });
  }
}

/* ---------- counter ---------- */
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }

function recordHit_(q) {
  const f = k => (q[k] === '1' ? 1 : 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_('daily'), d = today_(), last = s.getLastRow();
    const add = [1, f('d'), f('w'), f('m'), f('y'), f('n')];
    if (last > 1 && String(s.getRange(last, 1).getDisplayValue()) === d) {
      const r = s.getRange(last, 2, 1, 6), v = r.getValues()[0];
      r.setValues([v.map((x, i) => (Number(x) || 0) + add[i])]);
    } else {
      s.appendRow(["'" + d].concat(add));
    }
  } finally { lock.releaseLock(); }
}

function dailyRows_() {
  const s = sheet_('daily'), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 7).getDisplayValues().map(r => [r[0]].concat(r.slice(1).map(Number)));
}

function publicData_() {
  const rows = dailyRows_();
  let hits = 0, vis = 0;
  rows.forEach(r => { hits += r[1]; vis += r[6]; });
  const c = approved_();
  const avg = c.length ? c.reduce((a, x) => a + x.rating, 0) / c.length : 0;
  return { hits: hits + BASE_HITS, visitors: vis + BASE_VISITORS, comments: c, avg: Math.round(avg * 10) / 10, count: c.length };
}

/* ---------- comments ---------- */
function clean_(s, max) {
  s = String(s || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // stop spreadsheet formulas
}

function addComment_(b) {
  if (b.hp) return { ok: true };                       // spam bot filled hidden field
  const name = clean_(b.name, 60), text = clean_(b.text, 1000), rating = Math.round(Number(b.rating));
  if (name.length < 2) return { error: 'Please write your name.' };
  if (text.length < 5) return { error: 'Please write a comment.' };
  if (!(rating >= 1 && rating <= 5)) return { error: 'Please choose a star rating.' };
  const id = Utilities.getUuid().slice(0, 8);
  sheet_('comments').appendRow([id, Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), name, rating, text, 'Pending']);
  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
      'New comment waiting for approval – Crop Production Technologies',
      name + ' gave ' + rating + '★\n\n' + text + '\n\nApprove it on the website: #admin page, or in the Comments sheet (Status → Approved).');
  } catch (err) {}
  return { ok: true };
}

function allComments_() {
  const s = sheet_('comments'), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 6).getDisplayValues().map((r, i) => ({
    row: i + 2, id: r[0], time: r[1], name: r[2].replace(/^'/, ''), rating: Number(r[3]) || 0,
    text: r[4].replace(/^'/, ''), status: r[5]
  }));
}

function approved_() {
  return allComments_().filter(c => /^approved$/i.test(c.status)).reverse()
    .map(c => ({ name: c.name, rating: c.rating, text: c.text, time: c.time.slice(0, 10) }));
}

/* ---------- media ---------- */
function mediaList_() {
  const s = sheet_('media'), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 7).getDisplayValues()
    .filter(r => !/^no$/i.test(r[6]))
    .map(r => ({ id: r[0], type: r[1], url: r[2], title: r[3], image: r[4], added: r[5] })).reverse();
}

function youtube_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('yt');
  if (hit) return JSON.parse(hit);
  let out = [];
  try {
    const xml = UrlFetchApp.fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + YT_CHANNEL, { muteHttpExceptions: true }).getContentText();
    const root = XmlService.parse(xml).getRootElement();
    const atom = XmlService.getNamespace('http://www.w3.org/2005/Atom');
    const yt = XmlService.getNamespace('yt', 'http://www.youtube.com/xml/schemas/2015');
    out = root.getChildren('entry', atom).slice(0, YT_MAX).map(en => ({
      id: en.getChildText('videoId', yt),
      title: en.getChildText('title', atom),
      date: String(en.getChildText('published', atom)).slice(0, 10)
    }));
  } catch (err) {}
  cache.put('yt', JSON.stringify(out), 3 * 3600);
  return out;
}

/* ---------- admin ---------- */
function admin_(b) {
  const op = b.op;
  if (op === 'approve' || op === 'reject' || op === 'delete') {
    const c = allComments_().find(x => x.id === b.id);
    if (!c) return { error: 'Comment not found' };
    const s = sheet_('comments');
    if (op === 'delete') s.deleteRow(c.row);
    else s.getRange(c.row, 6).setValue(op === 'approve' ? 'Approved' : 'Rejected');
  }
  if (op === 'addMedia') {
    const type = b.type === 'facebook' ? 'facebook' : 'youtube';
    const url = String(b.url || '').trim();
    if (!/^https:\/\//.test(url)) return { error: 'Please paste a full https:// link.' };
    sheet_('media').appendRow([Utilities.getUuid().slice(0, 8), type, url, clean_(b.title, 200), clean_(b.image, 500), today_(), 'Yes']);
  }
  if (op === 'delMedia') {
    const s = sheet_('media'), n = s.getLastRow() - 1;
    if (n > 0) {
      const ids = s.getRange(2, 1, n, 1).getDisplayValues().map(r => r[0]);
      const i = ids.indexOf(b.id);
      if (i >= 0) s.deleteRow(i + 2);
    }
  }
  if (op === 'refreshYT') CacheService.getScriptCache().remove('yt');
  return {
    ok: true, base: { hits: BASE_HITS, visitors: BASE_VISITORS }, today: today_(),
    daily: dailyRows_(), comments: allComments_().reverse(), media: mediaList_()
  };
}

/* ---------- helpers ---------- */
function sheet_(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(NAMES[k]);
  if (!s) {
    s = ss.insertSheet(NAMES[k]);
    s.appendRow(SH[k]);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, SH[k].length).setFontWeight('bold');
  }
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
