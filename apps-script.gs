/** @boomwilliams – HYROX Run Program collector
 *  Results tab:  Timestamp, Name, Email, Distance (m), Coach, Program   — same email + same distance is recorded once.
 *  Progress tab: Email, Name, Week, Run, Session, Km, Done, Logged on, Updated, Coach, Program (14, 12, 8 or custom like c15r)
 *                one row per session per athlete PER PROGRAM, updated in place.
 *                Blank Program on an old row means the 14-week block, so rows written
 *                before the 8/12-week programs existed keep updating in place.
 *  Athletes tab: one row per athlete, updated in place on every sync: where they are in their plan,
 *                status (on track / behind / test due), runs done, last logged, hard runs and extra minutes
 *                in the last 14 days, 1-min test and priority, latest 12-min check, race goal, Foundation.
 */
const ATHLETES_SHEET = 'Athletes';
const ATHLETE_HEAD = ['Email', 'Name', 'Coach', 'Program', 'Race date', 'Where', 'Status', 'Runs done',
  'Last logged', 'Hard runs (14d)', 'Extra min (14d)', '1-min test (m)', 'Fatigue factor %', 'Priority',
  'Latest 12-min check', 'Race goal', 'Foundation', 'Updated'];
const SHEET_NAME = 'Results';
const PROGRESS_SHEET = 'Progress';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // stops two rapid saves colliding
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return out({ status: 'added' }); // bot trap: pretend success, write nothing
    return d.kind === 'progress' ? saveProgress(d) : saveResult(d);
  } catch (err) {
    return out({ status: 'error' });
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- test results ---------------- */
function saveResult(d) {
  const name = clean(d.name, 80);
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  const distance = Math.round(Number(d.distance));
  if (!name || !validEmail(email) || !(distance >= 600 && distance <= 2600)) {
    return out({ status: 'invalid' });
  }

  const sh = sheet(SHEET_NAME, ['Timestamp', 'Name', 'Email', 'Distance (m)', 'Coach', 'Program']);
  header(sh, 5, 'Coach');
  header(sh, 6, 'Program');
  const last = sh.getLastRow();
  if (last > 1) {
    const rows = sh.getRange(2, 3, last - 1, 2).getValues(); // Email, Distance
    if (rows.some(r => String(r[0]).toLowerCase() === email && Number(r[1]) === distance)) {
      return out({ status: 'duplicate' });
    }
  }
  sh.appendRow([new Date(), name, email, distance, coach(d), prog(d)]);
  return out({ status: 'added' });
}

/* ---------------- ticks + logged km ---------------- */
function saveProgress(d) {
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  const name = clean(d.name, 80);
  const entries = Array.isArray(d.entries) ? d.entries.slice(0, 60) : [];
  if (!validEmail(email)) return out({ status: 'invalid' });
  if (d.summary && typeof d.summary === 'object') saveAthlete(email, name, d);
  if (!entries.length) return out({ status: 'saved', rows: 0 });

  const sh = sheet(PROGRESS_SHEET,
    ['Email', 'Name', 'Week', 'Run', 'Session', 'Km', 'Done', 'Logged on', 'Updated', 'Coach', 'Program']);
  header(sh, 10, 'Coach');
  header(sh, 11, 'Program');
  const who = coach(d);
  const which = prog(d);

  // index existing rows for this athlete by session id, so each session keeps one row
  const last = sh.getLastRow();
  const keyCol = {}; // "program|week|run" -> row number
  if (last > 1) {
    const rows = sh.getRange(2, 1, last - 1, 11).getValues(); // through Program
    rows.forEach((r, i) => {
      if (String(r[0]).toLowerCase() !== email) return;
      const p = String(r[10] || '').trim() || '14';   // blank = written before programs existed
      keyCol[p + '|' + r[2] + '|' + r[3]] = i + 2;
    });
  }

  const now = new Date();
  const appends = [];
  entries.forEach(en => {
    const week = Number(en.week);
    const run = clean(en.run, 20);
    const km = en.km === '' || en.km === null ? '' : Math.round(Number(en.km) * 100) / 100;
    if (!(week >= 0 && week <= 16) || !run) return;
    if (km !== '' && !(km >= 0 && km <= 80)) return;
    const p = prog(en) || which;
    const row = [email, name, week, run, clean(en.session, 60), km, en.done ? 'Yes' : '', en.on || '', now, who, p];
    const at = keyCol[p + '|' + week + '|' + run];
    if (at) sh.getRange(at, 1, 1, row.length).setValues([row]);
    else appends.push(row);
  });
  if (appends.length) sh.getRange(sh.getLastRow() + 1, 1, appends.length, appends[0].length).setValues(appends);
  return out({ status: 'saved', rows: entries.length });
}

/* ---------------- one row per athlete ---------------- */
function saveAthlete(email, name, d) {
  const s = d.summary;
  const num = (v, lo, hi) => { const n = Number(v); return v === '' || v === null || !(n >= lo && n <= hi) ? '' : n; };
  const date = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '';
  const row = [email, name, coach(d), prog(d), date(s.race), clean(s.where, 60), clean(s.status, 200),
    num(s.runs, 0, 200), date(s.last), num(s.hard14, 0, 50), num(s.extra14, 0, 3000), num(s.test1, 150, 600),
    num(s.ff, 0, 100), clean(s.priority, 20), clean(s.check12, 40), clean(s.goal, 10), clean(s.fnd, 40), new Date()];
  const sh = sheet(ATHLETES_SHEET, ATHLETE_HEAD);
  const last = sh.getLastRow();
  if (last > 1) {
    const emails = sh.getRange(2, 1, last - 1, 1).getValues();
    const i = emails.findIndex(r => String(r[0]).toLowerCase() === email);
    if (i >= 0) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return; }
  }
  sh.appendRow(row);
}

/* ---------------- helpers ---------------- */
function sheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function validEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }

// The coach the athlete picked in the app. Blank when they didn't pick one.
function coach(d) {
  const c = String(d.coach || '').trim().slice(0, 40);
  return /^@[A-Za-z0-9._]+$/.test(c) ? c : '';
}

// Which program the row belongs to: 14, 12 or 8 weeks, or a custom plan
// written as c + weeks + background, e.g. c15r = 15 weeks, regular runner (n new, e experienced).
// A trailing x means the plan finishes with a retest before the race (race more than 16 weeks out).
function prog(d) {
  const p = String(d && d.prog || '').trim();
  if (p === '14' || p === '12' || p === '8') return p;
  return /^c(8|9|1[0-6])[nre]x?$/.test(p) ? p : '';
}

// Adds a column heading to an existing sheet that predates it, leaving data alone.
function header(sh, col, label) {
  if (sh.getLastRow() < 1) return;
  if (String(sh.getRange(1, col).getValue()).trim() === '') sh.getRange(1, col).setValue(label);
}

// Stops names like "=IMPORTXML(...)" running as formulas in the sheet
function clean(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
