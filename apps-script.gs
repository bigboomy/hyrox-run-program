/** @boomwilliams – HYROX Run Program collector
 *  Results tab:  Timestamp, Name, Email, Distance (m), Coach, Program   — same email + same distance is recorded once.
 *  Progress tab: Email, Name, Week, Run, Session, Km, Done, Logged on, Updated, Coach, Program (14, 12, 8 or custom like c15r)
 *                one row per session per athlete PER PROGRAM, updated in place.
 *                Blank Program on an old row means the 14-week block, so rows written
 *                before the 8/12-week programs existed keep updating in place.
 *  Athletes tab: one row per athlete, updated in place on every sync: where they are in their plan,
 *                status (on track / behind / test due), runs done, last logged, hard runs and extra minutes
 *                in the last 14 days, 1-min test and priority, latest 12-min check, race goal, Foundation.
 *  Board tab:    the leaderboard. One row per athlete who chose to join. The app only ever gets back usernames,
 *                scores, race day and plans done, never emails.
 *                Hide someone: type yes in their Hide column.
 *                New phone, no backup: clear their Key cell, then they join again with the same email.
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
    if (d.kind === 'board') return board(d);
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

/* ---------------- leaderboard ----------------
 * Each phone makes its own private key when the athlete joins. Only a fingerprint of it is kept here, so nobody can
 * post as someone else, even with access to this sheet. d.action: join, save (scores in, list back) or leave.
 */
const BOARD_SHEET = 'Board';
const BOARD_HEAD = ['Username', 'Email', 'Key', 'Hide', 'Week of', 'This week %', 'Consistency %', 'Streak', 'Total %',
  'Improvement %', '6-min test (m)', 'Race date', 'Plans done', 'Coach', 'Joined', 'Updated'];
const ZONE = 'Australia/Melbourne';

function board(d) {
  const key = String(d.key || '');
  if (!/^[0-9a-f]{32}$/.test(key)) return out({ status: 'invalid' });
  const print = fingerprint(key);
  const sh = boardSheet();
  const last = sh.getLastRow();
  const rows = last > 1 ? sh.getRange(2, 1, last - 1, BOARD_HEAD.length).getValues() : [];
  const mine = rows.findIndex(r => String(r[2]) === print);

  if (d.action === 'leave') {
    if (mine >= 0) sh.deleteRow(mine + 2);
    return out({ status: 'left' });
  }
  if (d.action !== 'join' && mine < 0) return out({ status: 'unknown' });   // removed, or its key was reset

  let at = mine;
  const row = mine >= 0 ? rows[mine].slice() : BOARD_HEAD.map(() => '');
  if (d.action === 'join') {
    const user = String(d.username || '').trim();
    const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
    if (!/^[A-Za-z][A-Za-z0-9_.]{2,15}$/.test(user) || !validEmail(email)) return out({ status: 'invalid' });
    const byEmail = rows.findIndex(r => String(r[1]).toLowerCase() === email);
    if (mine < 0 && byEmail >= 0) {
      if (String(rows[byEmail][2]).trim()) return out({ status: 'email-used' });
      at = byEmail;                                                // key cleared by a coach: this phone takes the row over
      rows[byEmail].forEach((v, i) => { row[i] = v; });
    } else if (mine >= 0 && byEmail >= 0 && byEmail !== mine) return out({ status: 'email-used' });
    if (rows.some((r, i) => i !== at && String(r[0]).toLowerCase() === user.toLowerCase())) return out({ status: 'name-used' });
    if (at < 0 && rows.length >= 500) return out({ status: 'full' });
    row[0] = user; row[1] = email; row[2] = print;
    if (!row[14]) row[14] = stamp('yyyy-MM-dd');
  }

  const s = d.scores || {};
  const num = (v, lo, hi) => { const n = Number(v); return v === '' || v === null || v === undefined || !(n >= lo && n <= hi) ? '' : Math.round(n * 10) / 10; };
  const date = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '';
  row[4] = date(s.mon); row[5] = num(s.week, 0, 100); row[6] = num(s.cons, 0, 100); row[7] = num(s.streak, 0, 80);
  row[8] = num(s.total, 0, 100); row[9] = num(s.gain, -60, 100); row[10] = num(s.six, 600, 2600);
  row[11] = date(s.race); row[12] = num(s.plans, 0, 50); row[13] = coach(d); row[15] = stamp('yyyy-MM-dd HH:mm');
  if (at >= 0) { sh.getRange(at + 2, 1, 1, row.length).setValues([row]); rows[at] = row; }
  else { sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row]); rows.push(row); at = rows.length - 1; }

  return out({ status: 'ok', name: String(row[0]), list: boardList(rows, at) });
}

// What the app gets back. This week only counts if it was sent this week. Consistency and Streak need an update since
// the start of last week, so nobody keeps a streak by not opening the app.
function boardList(rows, me) {
  const now = new Date(), dow = Number(Utilities.formatDate(now, ZONE, 'u'));          // 1 = Monday
  const monday = back => Utilities.formatDate(new Date(now.getTime() - (dow - 1 + back) * 864e5), ZONE, 'yyyy-MM-dd');
  const thisWeek = monday(0), lastWeek = monday(7);
  const n = v => v === '' || v === null ? null : Number(v);
  return rows.map((r, i) => {
    if (i !== me && (/^y/i.test(String(r[3]).trim()) || !String(r[0]).trim())) return null;
    const wk = day(r[4]), recent = wk >= lastWeek;
    return { u: String(r[0]), week: wk === thisWeek ? n(r[5]) : null, cons: recent ? n(r[6]) : null, streak: recent ? n(r[7]) : null,
      total: n(r[8]), gain: n(r[9]), six: n(r[10]), race: day(r[11]), plans: n(r[12]) || 0, me: i === me };
  }).filter(Boolean);
}

function boardSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(BOARD_SHEET);
  if (!sh) {
    sh = ss.insertSheet(BOARD_SHEET);
    sh.getRange(1, 1, sh.getMaxRows(), BOARD_HEAD.length).setNumberFormat('@');   // plain text, so a username like May2026 isn't turned into a date
    sh.getRange(1, 1, 1, BOARD_HEAD.length).setValues([BOARD_HEAD]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function fingerprint(key) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function stamp(format) { return Utilities.formatDate(new Date(), ZONE, format); }
function day(v) {
  return Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, ZONE, 'yyyy-MM-dd') : String(v || '').slice(0, 10);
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
