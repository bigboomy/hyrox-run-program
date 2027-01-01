/* Paste your Google Apps Script web app URL here (ends in /exec). */
const SHEET_URL = "https://script.google.com/macros/s/AKfycbzeVEf0PtRQXtfWDlQWQb_6Rem_J4Uk263Ut2Lhbed3_oFMnt8Js_a8pG_-zvSPTHKlnQ/exec";

/* ============================================================
   PROGRAM CONTENT — edit sessions here. Calculation code below.
   zone: "aer" | "lt" | "vo2" (pace) | "hr" (Zone 2 heart rate) | null (tests)
   strides: number of 200m warm-up strides at VO2max pace (implies a 5 min warm-up)
   warm: warm-up minutes. rest: rest between reps, e.g. "1 min", "60–90 sec". walk: true if the rest is a walk.
   roundRest: rest between rounds. note: anything else worth saying.
   Three programs. retest = the last week that uses the FIRST test's paces;
   every week after it uses the retest paces.
   ============================================================ */
const TEST_NOTE   = "Warm-up: 10-minute easy Zone 2 jog. The test: 6-minute hard effort. Log it: record your total distance for the 6-minute portion, so your Aerobic, Threshold and VO2max zones can be calculated.";
const RETEST_NOTE = "Same as the first test: 10-minute easy Zone 2 warm-up, then 6 minutes hard. Enter the distance in the app — it updates your paces for the rest of the program.";
const TEST_SESSION   = {w:0, run:"Test", title:"6-min test", zone:null, work:"6-minute max distance test", note:TEST_NOTE, test:true};
// Two separate max efforts (aerobiccapacity.com): the 1-min distance is never the first minute of the 6-min test.
const ONE_MIN_HOW = [
  "Do it before the 6-minute test, after your 10-minute warm-up.",
  "Run as far as you can in 1 minute, flat out. Record the distance.",
  "Walk or jog easy for at least 15 minutes, then do the 6-minute test.",
  "Want fresh legs for the 6 minutes? Do the 1-minute test on another day that week. Your 6-minute result sets your paces.",
  "Don\u2019t use the first minute of your 6-minute test. You\u2019ll be pacing yourself, so the result won\u2019t be right."
];
const RETEST_SESSION = {run:"Run 3", title:"Retest", zone:null, work:"6-minute max distance retest", note:RETEST_NOTE, test:true};
const TWO_RUN_NOTE = "From here: 2 runs a week. Add compromised running and erg work, and prioritise leg recovery.";
const RACE_PACE_NOTE = "Feel the pace and check your watch as little as possible.";

const PROGRAMS = {
 "14": {
  key:"14", label:"14 weeks", weeks:14, retest:4,
  phases:{0:"Pre-program",1:"Base",2:"Base",3:"Base",4:"Base",5:"Base",6:"Deload",7:"Build",8:"Build",9:"Build",10:"Build",11:"Build",12:"Race specific",13:"Race specific",14:"Race week"},
  sessions:[
   TEST_SESSION,
   {w:1, run:"Run 1", title:"Speed", zone:"vo2", work:"8 × 400m", warm:5, rest:"90 sec"},
   {w:1, run:"Run 2", title:"Zone 2", zone:"hr", work:"30 min continuous"},
   {w:1, run:"Run 3", title:"Distance", zone:"aer", work:"4km steady", opt:true},
   {w:2, run:"Run 1", title:"Speed", zone:"vo2", work:"10 × 400m", warm:5, rest:"60–90 sec"},
   {w:2, run:"Run 2", title:"Zone 2", zone:"hr", work:"30–40 min continuous"},
   {w:2, run:"Run 3", title:"Distance", zone:"aer", work:"4km steady", opt:true},
   {w:3, run:"Run 1", title:"Speed", zone:"vo2", work:"800, 600, 400, 200 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:3, run:"Run 2", title:"Zone 2", zone:"hr", work:"30–35 min continuous"},
   {w:3, run:"Run 3", title:"Split distance", zone:"aer", work:"3 × 2km", rest:"1 min", walk:true, opt:true},
   {w:4, run:"Run 1", title:"Speed", zone:"vo2", work:"2×800, 2×600, 2×400", warm:5, rest:"1 min"},
   {w:4, run:"Run 2", title:"Zone 2", zone:"hr", work:"35–45 min continuous"},
   Object.assign({w:4}, RETEST_SESSION),
   {w:5, run:"Run 1", title:"Speed", zone:"vo2", work:"1000, 800, 600, 400 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:5, run:"Run 2", title:"Zone 2", zone:"hr", work:"40–50 min continuous"},
   {w:5, run:"Run 3", title:"Distance", zone:"aer", work:"6km steady", opt:true},
   {w:6, run:"Run 1", title:"Intervals", zone:"vo2", work:"8 × 400m", rest:"1 min"},
   {w:6, run:"Run 2", title:"Zone 2", zone:"hr", work:"30 min continuous"},
   {w:6, run:"Run 3", title:"Distance", zone:"aer", work:"4 × 1km", rest:"90 sec", walk:true},
   {w:7, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1000, 2×800, 2×600, 2×400", strides:3, rest:"1 min"},
   {w:7, run:"Run 2", title:"Threshold", zone:"lt", work:"30–40 min continuous"},
   {w:8, run:"Run 1", title:"Speed", zone:"vo2", work:"1200, 800, 400 ×2 rounds", strides:3, rest:"90 sec", roundRest:"3 min"},
   {w:8, run:"Run 2", title:"Threshold", zone:"lt", work:"35–40 min continuous"},
   {w:8, run:"Run 3", title:"Distance", zone:"aer", work:"8km steady", opt:true},
   {w:9, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1200, 2×1000, 2×800", strides:3, rest:"1 min"},
   {w:9, run:"Run 2", title:"Threshold", zone:"lt", work:"40–45 min continuous"},
   {w:9, run:"Run 3", title:"Distance", zone:"aer", work:"10km steady", opt:true},
   {w:10, run:"Run 1", title:"Speed", zone:"vo2", work:"1500, 1000, 800, 400 ×2 rounds", strides:2, rest:"1 min", roundRest:"3 min"},
   {w:10, run:"Run 2", title:"Threshold", zone:"lt", work:"45–50 min continuous", note:TWO_RUN_NOTE},
   {w:11, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1500, 2×1000, 2×800, 2×400", strides:3, rest:"1 min"},
   {w:11, run:"Run 2", title:"Threshold", zone:"lt", work:"50–60 min continuous"},
   {w:12, run:"Run 1", title:"Race pace", zone:"lt", work:"8 × 1km", strides:2, rest:"1 min", note:RACE_PACE_NOTE},
   {w:12, run:"Run 2", title:"Threshold", zone:"lt", work:"60 min continuous"},
   {w:13, run:"Run 1", title:"Race pace", zone:"lt", work:"8 × 1200m", strides:2, rest:"1 min", note:RACE_PACE_NOTE},
   {w:13, run:"Run 2", title:"Threshold", zone:"lt", work:"60 min continuous"},
   {w:14, run:"Run 1", title:"Steady intervals", zone:"aer", work:"8 × 400m", strides:2, rest:"90 sec"},
   {w:14, run:"Run 2", title:"Recovery", zone:"hr", work:"20–30 min continuous"}
  ]
 },
 "12": {
  key:"12", label:"12 weeks", weeks:12, retest:4,
  phases:{0:"Pre-program",1:"Base",2:"Base",3:"Base",4:"Base",5:"Base",6:"Deload",7:"Build",8:"Build",9:"Build",10:"Build",11:"Race specific",12:"Race week"},
  sessions:[
   TEST_SESSION,
   {w:1, run:"Run 1", title:"Speed", zone:"vo2", work:"8 × 400m", warm:5, rest:"90 sec"},
   {w:1, run:"Run 2", title:"Zone 2", zone:"hr", work:"30 min continuous"},
   {w:1, run:"Run 3", title:"Distance", zone:"aer", work:"4km steady", opt:true},
   {w:2, run:"Run 1", title:"Speed", zone:"vo2", work:"800, 600, 400, 200 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:2, run:"Run 2", title:"Zone 2", zone:"hr", work:"30–40 min continuous"},
   {w:2, run:"Run 3", title:"Steady", zone:"aer", work:"6km steady", opt:true},
   {w:3, run:"Run 1", title:"Speed", zone:"vo2", work:"2×800, 2×600, 2×400", warm:5, rest:"1 min"},
   {w:3, run:"Run 2", title:"Zone 2", zone:"hr", work:"40–50 min continuous"},
   {w:3, run:"Run 3", title:"Distance", zone:"aer", work:"5km steady", opt:true},
   {w:4, run:"Run 1", title:"Speed", zone:"vo2", work:"1000, 800, 600, 400 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:4, run:"Run 2", title:"Zone 2", zone:"hr", work:"50–60 min continuous"},
   Object.assign({w:4}, RETEST_SESSION),
   {w:5, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1000, 2×800, 2×600, 2×400", strides:3, rest:"1 min", note:"Run these 10 sec under 5km pace (8/10 effort)."},
   {w:5, run:"Run 2", title:"Threshold", zone:"lt", work:"30–40 min continuous"},
   {w:5, run:"Run 3", title:"Steady", zone:"aer", work:"6km steady", opt:true},
   {w:6, run:"Run 1", title:"Intervals", zone:"vo2", work:"8 × 400m", rest:"1 min"},
   {w:6, run:"Run 2", title:"Zone 2", zone:"hr", work:"30 min continuous"},
   {w:6, run:"Run 3", title:"Distance", zone:"aer", work:"4 × 1km", rest:"90 sec", walk:true},
   {w:7, run:"Run 1", title:"Speed", zone:"vo2", work:"1200, 800, 400 ×2 rounds", strides:3, rest:"90 sec", roundRest:"3 min"},
   {w:7, run:"Run 2", title:"Threshold", zone:"lt", work:"40–50 min continuous"},
   {w:7, run:"Run 3", title:"Distance", zone:"aer", work:"8km steady", opt:true},
   {w:8, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1200, 2×1000, 2×800", strides:3, rest:"1 min"},
   {w:8, run:"Run 2", title:"Threshold", zone:"lt", work:"50–60 min continuous"},
   {w:8, run:"Run 3", title:"Distance", zone:"aer", work:"10km steady", opt:true},
   {w:9, run:"Run 1", title:"Speed", zone:"vo2", work:"1500, 1000, 800, 400 ×2 rounds", strides:2, rest:"1 min", roundRest:"3 min"},
   {w:9, run:"Run 2", title:"Threshold", zone:"lt", work:"50–60 min continuous", note:TWO_RUN_NOTE},
   {w:10, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1500, 2×1000, 2×800, 2×400", strides:3, rest:"1 min"},
   {w:10, run:"Run 2", title:"Threshold", zone:"lt", work:"60–70 min continuous"},
   {w:11, run:"Run 1", title:"Race pace", zone:"lt", work:"8 × 1km", strides:2, rest:"1 min", note:RACE_PACE_NOTE},
   {w:11, run:"Run 2", title:"Threshold", zone:"lt", work:"60 min continuous"},
   {w:12, run:"Run 1", title:"Steady intervals", zone:"aer", work:"8 × 400m", strides:2, rest:"90 sec"},
   {w:12, run:"Run 2", title:"Recovery", zone:"hr", work:"20–30 min continuous"}
  ]
 },
 "8": {
  key:"8", label:"8 weeks", weeks:8, retest:5,
  phases:{0:"Pre-program",1:"Base",2:"Base",3:"Base",4:"Build",5:"Build",6:"Build",7:"Race specific",8:"Race week"},
  sessions:[
   TEST_SESSION,
   {w:1, run:"Run 1", title:"Speed", zone:"vo2", work:"800, 600, 400, 200 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:1, run:"Run 2", title:"Zone 2", zone:"hr", work:"30–40 min continuous"},
   {w:1, run:"Run 3", title:"Steady", zone:"aer", work:"4km steady", opt:true},
   {w:2, run:"Run 1", title:"Speed", zone:"vo2", work:"2×800, 2×600, 2×400", warm:5, rest:"1 min"},
   {w:2, run:"Run 2", title:"Zone 2", zone:"hr", work:"40–50 min continuous"},
   {w:2, run:"Run 3", title:"Distance", zone:"aer", work:"5km steady", opt:true},
   {w:3, run:"Run 1", title:"Speed", zone:"vo2", work:"1000, 800, 600, 400 ×2 rounds", warm:5, rest:"1 min", roundRest:"3 min"},
   {w:3, run:"Run 2", title:"Zone 2", zone:"hr", work:"50–60 min continuous"},
   {w:3, run:"Run 3", title:"Distance", zone:"aer", work:"6km steady", opt:true},
   {w:4, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1000, 2×800, 2×600, 2×400", strides:3, rest:"1 min", note:"Run these 10 sec under 5km pace (8/10 effort)."},
   {w:4, run:"Run 2", title:"Threshold", zone:"lt", work:"30–40 min continuous"},
   {w:4, run:"Run 3", title:"Steady", zone:"aer", work:"8km steady", opt:true},
   {w:5, run:"Run 1", title:"Speed", zone:"vo2", work:"1200, 800, 400 ×2 rounds", strides:3, rest:"90 sec", roundRest:"3 min"},
   {w:5, run:"Run 2", title:"Threshold", zone:"lt", work:"30–40 min continuous"},
   Object.assign({w:5}, RETEST_SESSION),
   {w:6, run:"Run 1", title:"Speed", zone:"vo2", work:"2×1200, 2×1000, 2×800", strides:3, rest:"1 min"},
   {w:6, run:"Run 2", title:"Threshold", zone:"lt", work:"40–50 min continuous", note:TWO_RUN_NOTE},
   {w:7, run:"Run 1", title:"Race pace", zone:"lt", work:"8 × 1km", strides:2, rest:"1 min", note:RACE_PACE_NOTE},
   {w:7, run:"Run 2", title:"Threshold", zone:"lt", work:"50–60 min continuous"},
   {w:8, run:"Run 1", title:"Steady intervals", zone:"aer", work:"8 × 400m", strides:2, rest:"90 sec"},
   {w:8, run:"Run 2", title:"Recovery", zone:"hr", work:"20–30 min continuous"}
  ]
 }
};
// The fixed 14/12/8-week programs were retired after 13 Dec 2026. Their definitions stay above only so
// old saved progress is kept (parked in state.store); they are no longer offered.
const PROG_KEYS = [];
const DEFAULT_KEY = "c12r";   // example plan shown until the athlete builds their own

/* ============================ CUSTOM PLAN (8–16 weeks) ============================
   Built from rules, not typed out. Three inputs:
   - race date  -> N weeks (8–16), counted back from race week
   - background -> where the speed ladder starts (n new, r regular, e experienced)
   - N          -> how high the ladder climbs before race-pace weeks
   Rules (agreed Oct 2026):
   - Last week is race week. The 1 (or 2 when N >= 14) weeks before it are race pace.
   - The last round(N x 0.35) weeks are two runs a week.
   - Deload at week 6 when N >= 10, and a second one the week before race pace when N >= 14.
   - Retest at the end of week 4. A second retest in the second deload week (N >= 14),
     so race-pace weeks use fresh paces.
   - One ladder rung per loaded week. Longer plans add rungs at the bottom, never skip.
   - Run 2: Zone 2 through the base, then Threshold. In the two-run block it alternates
     Threshold and Zone 2, and race-pace weeks pair with Zone 2 (never two Threshold-pace runs).
   - Threshold over 40 min is split into blocks.
   - Strides after every Zone 2 run. Warm-up and cool-down on every hard session.
   - Half race simulation replaces Run 2 once, 3–4 weeks out (N >= 10).
   - New runners: no Run 3 (except retests), run/walk on the first two Zone 2 runs.
   ================================================================================= */
const LEVELS = {n:"New to running", r:"Regular runner", e:"Experienced"};
const LEVEL_START = {n:0, r:1, e:3};
const LADDER = [
  {work:"6 × 400m", rest:"90 sec"},
  {work:"8 × 400m", rest:"90 sec"},
  {work:"10 × 400m", rest:"60–90 sec"},
  {work:"800, 600, 400, 200 ×2 rounds", rest:"1 min", roundRest:"3 min"},
  {work:"2×800, 2×600, 2×400", rest:"1 min"},
  {work:"1000, 800, 600, 400 ×2 rounds", rest:"1 min", roundRest:"3 min"},
  {work:"2×1000, 2×800, 2×600, 2×400", rest:"1 min", note:"Run these 10 sec under 5km pace (8/10 effort)."},
  {work:"1200, 800, 400 ×2 rounds", rest:"90 sec", roundRest:"3 min"},
  {work:"2×1200, 2×1000, 2×800", rest:"1 min"},
  {work:"1500, 1000, 800, 400 ×2 rounds", rest:"1 min", roundRest:"3 min"},
  {work:"2×1500, 2×1000, 2×800, 2×400", rest:"1 min"}
];
const Z2_RAMP = ["30 min continuous","30–40 min continuous","40–50 min continuous","50–60 min continuous","50–60 min continuous"];
const TH_RAMP = [{work:"30–40 min continuous"},{work:"40 min continuous"},{work:"2 × 20 min", rest:"2 min easy jog"},
  {work:"3 × 15 min", rest:"2 min easy jog"},{work:"2 × 25 min", rest:"2 min easy jog"},{work:"3 × 20 min", rest:"2 min easy jog"}];
const DIST_RAMP = ["4km steady","4km steady","5km steady","6km steady","6km steady","8km steady","8km steady","10km steady","10km steady"];
// Strides after Zone 2 runs are part of the session, so they sit in the main line ("30 min continuous + 6 × 20 sec strides").
// The how-to opens from a "How to do strides" dropdown in the app, and appears as a short line in the PDF and calendar.
const STRIDES_HOW = ["Each stride is about 20 sec, roughly 80–100m.",
  "Build up over the first few seconds to fast but relaxed: about 80–90% effort, around your 1500m race pace. Not a sprint.",
  "Stay tall, quick feet, relaxed shoulders and hands.",
  "Walk back to the start before the next one, so every stride is done fresh.",
  "Do them after the Zone 2 run, so your heart rate stays in Zone 2 for the run itself."];
const STRIDES_SHORT = "Strides: build to fast but relaxed (80–90% effort, about 1500m race pace), walk back between each.";
const RUNWALK_NOTE = "New to this? Run 4 min, walk 1 min, and build towards 30 min continuous.";
const COMPROMISED_NOTE = "In the gym? Add one HYROX station between reps to practise running on tired legs.";
// VO2max float sessions (aerobiccapacity.com), easiest first: on/off with no standing rest.
const FLOATS = ["10 \u00d7 30 sec on / 30 sec float","12 \u00d7 30 sec on / 30 sec float","6 \u00d7 45 sec on / 45 sec float","14 \u00d7 30 sec on / 30 sec float","8 \u00d7 45 sec on / 45 sec float","4 \u00d7 90 sec on / 90 sec float","16 \u00d7 30 sec on / 30 sec float","6 \u00d7 60 sec on / 60 sec float","10 \u00d7 45 sec on / 45 sec float","2 \u00d7 (10 \u00d7 30 sec on / 30 sec float), 1 min between sets"];
const HALFSIM_NOTE = "Run each 1km at race pace, then go straight into a half station at race weight: 1) 500 m SkiErg, 2) 25 m sled push, 3) 500 m row, 4) 50 wall balls. No rest except the walk to the next run.";
const EARLY_END_NOTE = "Your race is still a few weeks away, so do a 6-minute retest on the day this plan would have been race day. Then build a new plan: open Change my plan, keep your race date and tap Rebuild. Use this result as your new 6-min test.";
// Bonus Zone 2: optional extra easy run in Build and race-specific weeks. Kept OUT of the sessions array
// (own tick ids "b<week>") so it never shifts existing tick ids and never counts toward completion %.
const BONUS_NOTE = "Optional. Easy only: stay in your Zone 2 heart rate range, no pace. Not the day before Speed. Legs heavy from stations? Do it on a bike or rower at the same heart rate, or skip it.";
const BONUS_NOTE_NEW = "Optional. Easy only: stay in your Zone 2 heart rate range. Run/walk is fine. Not the day before Speed. Legs heavy? Bike or rower at the same heart rate, or skip it.";
const RETEST2_NOTE = "Same as before: 10-minute easy warm-up, then 6 minutes hard. Enter the distance in the app. It sets your paces for the race-pace weeks.";

function customLayout(N){
  const k = N >= 14 ? 2 : 1;                       // race-pace weeks
  const D1 = N >= 10 ? 6 : 0, D2 = N >= 14 ? N - k - 1 : 0;
  const T = Math.round(N * 0.35);                  // two-run weeks at the end
  return {k, D1, D2, twoFrom: N - T + 1, R1: 4, R2: D2,
          HS: N >= 10 ? (N >= 14 ? N - 4 : N - 3) : 0,
          baseTo: N >= 10 ? 5 : N - 5};
}
function buildCustom(N, lv, early){
  const L = customLayout(N);
  const rpFrom = N - L.k;
  const loaded = [];
  for(let w=1; w<rpFrom; w++) if(w !== L.D1 && w !== L.D2) loaded.push(w);
  const start = Math.max(0, Math.min(LEVEL_START[lv] ?? 1, LADDER.length - loaded.length));
  const phases = {0:"Pre-program"};
  const S = [TEST_SESSION];
  let li = start, z2 = 0, th = 0, d3 = 0, alt = 0;
  const nStr = lv === "n" ? 4 : 6;
  const buildWeeks = loaded.filter(w => w > L.baseTo);
  const bonus = {};
  const addBonus = (w, work) => { if(lv === "n" && w <= (L.D1 || L.R1)) return;
    bonus[w] = {w, run:"Bonus", title:"Bonus Zone 2", zone:"hr", work: lv === "n" ? "20–30 min continuous" : work, bonus:true, note: lv === "n" ? BONUS_NOTE_NEW : BONUS_NOTE}; };
  buildWeeks.forEach((w, i) => addBonus(w, i < Math.ceil(buildWeeks.length/2) ? "30 min continuous" : "40–45 min continuous"));
  for(let w = rpFrom; w < N; w++) addBonus(w, "20–30 min continuous");
  const z2Run = (w, work) => ({w, run:"Run 2", title:"Zone 2", zone:"hr", work: `${work} + ${nStr} × 20 sec strides`, stridesAfter:nStr});
  const thRun = w => { const t = TH_RAMP[Math.min(th++, TH_RAMP.length-1)]; return Object.assign({w, run:"Run 2", title:"Threshold", zone:"lt", warm:10, cool:5}, t); };
  for(let w=1; w<=N; w++){
    const two = w >= L.twoFrom;
    if(w === N){
      phases[w] = early ? "Retest week" : "Race week";
      S.push({w, run:"Run 1", title:"Steady intervals", zone:"aer", work:"8 × 400m", strides:2, rest:"90 sec"});
      S.push({w, run:"Run 2", title:"Recovery", zone:"hr", work:"20–30 min continuous"});
      // Plan finishes before the race: the day that would have been race day is a retest instead.
      if(early) S.push({w, run:"Run 3", title:"Retest", zone:null, work:"6-minute max distance retest", test:true, note:EARLY_END_NOTE});
      continue;
    }
    if(w >= rpFrom){
      phases[w] = "Race specific";
      const first = w === rpFrom;
      S.push({w, run:"Run 1", title:"Race pace", zone:"lt", work: first ? "8 × 1km" : "8 × 1200m", strides:2, rest:"1 min", cool:5, racePace:true,
              note: RACE_PACE_NOTE + " " + COMPROMISED_NOTE});
      S.push(Object.assign(z2Run(w, "40–50 min continuous"), w === L.twoFrom ? {note: TWO_RUN_NOTE} : {}));
      continue;
    }
    if(w === L.D1 || w === L.D2){
      phases[w] = "Deload";
      S.push({w, run:"Run 1", title:"Intervals", zone:"vo2", work:"8 × 400m", warm:5, rest:"1 min"});
      S.push(z2Run(w, "30 min continuous"));
      if(w === L.R2) S.push(Object.assign({w}, RETEST_SESSION, {note:RETEST2_NOTE, retest2:true}));
      else if(lv !== "n") S.push({w, run:"Run 3", title:"Distance", zone:"aer", work:"4 × 1km", rest:"90 sec", walk:true});
      continue;
    }
    // loaded week
    phases[w] = w <= L.baseTo ? "Base" : "Build";
    const r = LADDER[li++];
    S.push(Object.assign({w, run:"Run 1", title:"Speed", zone:"vo2", cool:5}, li-1 <= 5 ? {warm:5} : {strides:3}, r));
    let run2;
    if(w === L.HS) run2 = {w, run:"Run 2", title:"Half sim", zone:"lt", work:"4 × (1km run + 1 station)", warm:10, cool:5, halfSim:true, note:HALFSIM_NOTE};
    else if(two) run2 = (alt++ % 2 === 0) ? thRun(w) : z2Run(w, "40–50 min continuous");
    else if(w <= L.baseTo){
      // New runners get two run/walk weeks first, then the same ramp from the bottom.
      const ramp = lv === "n" ? ["30 min run/walk", "30 min run/walk"].concat(Z2_RAMP) : Z2_RAMP;
      run2 = z2Run(w, ramp[Math.min(z2++, ramp.length-1)]);
      if(/run\/walk/.test(run2.work)) run2.note = RUNWALK_NOTE;
    }
    else run2 = thRun(w);
    if(w === L.twoFrom) run2.note = ((run2.note ? run2.note + " " : "") + TWO_RUN_NOTE);
    S.push(run2);
    if(w === L.R1) S.push(Object.assign({w}, RETEST_SESSION));
    else if(!two && lv !== "n") S.push({w, run:"Run 3", title:"Distance", zone:"aer", work: DIST_RAMP[Math.min(d3++, DIST_RAMP.length-1)]});
  }
  return {key:`c${N}${lv}${early ? "x" : ""}`, label:"Custom", custom:true, early:!!early, weeks:N, level:lv, retest:L.R1, retest2:L.R2, phases, sessions:S, bonus};
}
// "c12r" -> registers and returns the generated program (or null if the key isn't a valid custom key).
function ensureProgram(key){
  if(PROGRAMS[key]) return PROGRAMS[key];
  const m = /^c(\d{1,2})([nre])(x?)(?:([+-])(\d{1,2}))?$/.exec(String(key||""));
  if(!m || +m[1] < 8 || +m[1] > 16) return null;
  if(m[4]) return (PROGRAMS[key] = shiftPlan(ensureProgram(key.split(/[+-]/)[0]), key, m[4], +m[5]));
  return (PROGRAMS[key] = buildCustom(+m[1], m[2], m[3] === "x"));
}
/* An athlete who is a week ahead of or behind the calendar keeps the same plan with one Build week done twice ("c14e+9")
   or left out ("c14e-9"), so every week after it still lines up with the race. s.k is the session's place in the original
   plan (r = the repeat), which is how ticks follow it. The coach's sheet knows the plan by its original key. */
function shiftPlan(P, key, sign, R){
  const src = []; for(let w = 1; w <= P.weeks; w++){ if(sign === "-" && w === R) continue; src.push({w}); if(sign === "+" && w === R) src.push({w, rep:true}); }
  const at = w => src.findIndex(x => x.w === w && !x.rep) + 1, phases = {0:P.phases[0]}, bonus = {}, S = [Object.assign({}, P.sessions[0], {k:"0"})];
  src.forEach((x, i) => { const nw = i+1; phases[nw] = P.phases[x.w];
    if(P.bonus[x.w]) bonus[nw] = Object.assign({}, P.bonus[x.w], {w:nw});
    P.sessions.forEach((s, j) => { if(s.w === x.w) S.push(Object.assign({}, s, {w:nw, k:j + (x.rep ? "r" : "")})); }); });
  return Object.assign({}, P, {key, base:P.key, weeks:src.length, retest:at(P.retest), retest2:P.retest2 ? at(P.retest2) : 0, phases, sessions:S, bonus, src, repeat: sign === "+" ? R+1 : 0});
}
const planKey = P => P.base || P.key;
let PROG = PROGRAMS["14"], PROGRAM = PROG.sessions, PHASES = PROG.phases;

// Coaches shown in the picker. Add an entry here and it appears in the app.
const COACHES = [
  {name: "Mitch Williams", handle: "@boomwilliams"},
  {name: "Scott Wilson",   handle: "@scotty_lev10"}
];
const DEFAULT_TAG = "@boomwilliams";   // used on images when no coach is chosen

const ZONES = {hr:{name:"Zone 2 HR",desc:"Zone 2 runs",rpe:"RPE 2\u20134"}, aer:{name:"Aerobic",desc:"Steady & distance runs",rpe:"RPE 3\u20134"}, lt:{name:"Threshold",desc:"LT, race pace",rpe:"RPE 5\u20136"}, vo2:{name:"VO2max",desc:"Speed reps",rpe:"RPE 7\u20138"}};

/* ============================ CALCULATIONS ============================
   Running Fatigue Factor (aerobiccapacity.com), 6-min test only. Speeds in m/s.
*/
function speeds(d){
  const v6 = d/6;                                   // m/min
  const pct = 0.8 + 0.1894393*Math.exp(-0.012778*6) + 0.2989558*Math.exp(-0.1932605*6);
  const vdot = (-4.6 + 0.182258*v6 + 0.000104*v6*v6)/pct;
  const aer = d*Math.pow(10, Math.log10(60)/1.105)/21600;           // Riegel 6-hr projection
  const v88 = 0.88*vdot;
  const lt = (29.54 + 5.000663*v88 - 0.007546*v88*v88)/60;          // 88% VDOT
  const vo2 = 2.8859 + 0.0686*(vdot - 29);
  return {aer, lt, vo2};
}
function fmt(sec){ sec=Math.round(sec); return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0"); }
function pace(v){ return {main:fmt(1000/v), fast:fmt(1000/(v*1.05)), slow:fmt(1000/(v*0.95))}; }
// The pace to run a session at: goal race pace for race-pace and half-sim runs when there is one, else its zone.
function sessionPace(s, sp){
  const rp = s.racePace || s.halfSim ? racePlan() : null;
  if(rp) return {name:"Race pace", main:fmt(rp.pace)};
  return s.zone && s.zone !== "hr" && sp ? Object.assign({name:ZONES[s.zone].name}, pace(sp[s.zone])) : null;
}
const valid = d => Number.isFinite(d) && d>=600 && d<=2600;
const validAge = a => Number.isInteger(a) && a>=12 && a<=90;
const MAF_SHORT = {"-10":"Recovering or on medication (−10)", "-5":"New, returning, injured or often sick (−5)", "0":"Training consistently, up to 2 yrs (0)", "5":"Training 2+ yrs and progressing (+5)"};
// Zone 2 heart rate (Maffetone MAF): 180 − age + training-history adjustment, ± 5 bpm.
// Age 16 and under: centred on 165.
// e.g. age 40, no adjustment → 130–140 bpm
function zone2(age, adj){
  const c = age <= 16 ? 165 : 180 - age + (Number(adj) || 0);
  // Zone 2 band centred on the MAF number: 180 − age (+ history adjustment) ± 5 bpm (agreed 15 Dec 2026)
  return {mid:c, low:c-5, high:c+5, text:`${c-5}\u2013${c+5} bpm`};
}

/* ============================ DISTANCE ============================
   Planned distance for a session, in km, parsed from the workout text.
   Time-based runs ("30 min continuous") return null — athletes type their own.
*/
function plannedKm(work){
  const w = String(work);
  if(/min/.test(w) || /test/i.test(w)) return null;
  let total = 0, found = false;
  // "3 \u00d7 2km", "8 \u00d7 400m", "4km steady", "2\u00d7800, 2\u00d7600", "1000, 800, 600, 400 \u00d72 rounds"
  const rounds = w.match(/\u00d7\s*(\d+)\s*rounds/);
  const mult = rounds ? Number(rounds[1]) : 1;
  const body = w.replace(/\u00d7\s*\d+\s*rounds/, "");
  body.split(",").forEach(part=>{
    const m = part.match(/(?:(\d+)\s*\u00d7\s*)?(\d+(?:\.\d+)?)\s*(km|m)?/);
    if(!m) return;
    const reps = m[1] ? Number(m[1]) : 1;
    const val = Number(m[2]);
    if(!val) return;
    const unit = m[3] || (val >= 200 ? "m" : "km");
    total += reps * (unit === "km" ? val : val/1000);
    found = true;
  });
  total *= mult;
  return found && total > 0 ? Math.round(total*100)/100 : null;
}
const km2 = v => (Math.round(Number(v)*100)/100).toFixed(2);

/* ============================ STORAGE ============================ */
const KEY="hyroxRunProgram.v1";
function load(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return {}; } }
function save(s){ try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }
let state = Object.assign({name:"",age:"",maf:"0",sent:"",email:"",coach:"",test:"",retest:"",retest2:"",test1:"",restHr:"",peakHr:"",prog:DEFAULT_KEY,ticks:{},km:{},days:[],start:"",store:{},custom:{race:"",level:"r",start:"",n:0}}, load());
if(!state.custom) state.custom = {race:"",level:"r",start:"",n:0};
if(!state.store) state.store = {};
/* What belongs to one plan: ticks, km, the day each run was done (on), runs skipped (skip) and the run
   brought into each week (carry, by week number). fon holds the days for Foundation runs. */
const PLAN_KEYS = ["ticks","km","on","skip","carry"];
function park(){ return Object.fromEntries(PLAN_KEYS.map(k => [k, state[k] || {}])); }
function unpark(p){ PLAN_KEYS.forEach(k => { state[k] = (p && p[k]) || {}; }); }
unpark(state); if(!state.fon) state.fon = {};
if(!state.race) state.race = {fin:"", last:"", run:"", rox:"", stn:""};
if(!/^c/.test(state.prog)){
  // Athlete was on a retired fixed program: park that progress and move to their custom plan (or the example).
  state.store[state.prog] = park();
  const ck = state.custom.n ? `c${state.custom.n}${state.custom.level}${state.custom.x ? "x" : ""}` : DEFAULT_KEY;
  const next = state.store[ck] || {ticks:{}, km:{}};
  state.prog = ck; unpark(next);
  save(state);
}
if(!ensureProgram(state.prog)) state.prog = DEFAULT_KEY;
const hasPlan = () => !!(state.custom && state.custom.n);
PROG = PROGRAMS[state.prog]; PROGRAM = PROG.sessions; PHASES = PROG.phases;

/* Switching program parks the current ticks/km under the old key and restores
   whatever was saved for the new one, so a switch never destroys history. */
function setProgram(key){
  if(!ensureProgram(key) || key === state.prog) return;
  state.store[state.prog] = park();
  const next = state.store[key] || {ticks:{}, km:{}};
  state.prog = key;
  unpark(next);
  PROG = PROGRAMS[key]; PROGRAM = PROG.sessions; PHASES = PROG.phases;
  save(state);
  viewWeek = "";
  renderProgPick(); render(); updateStrip(); updateCalHints(); updateSummaries(); queueSync();
}
function renderProgPick(){
  const box = $("progPick"); if(!box) return;
  const showC = customOpen, c = state.custom || {};
  const sub = hasPlan() ? `Race ${fmtDay(parseISO(c.race))} \u00b7 ${LEVELS[c.level] || ""}` : "Enter your race date to build your plan.";
  box.innerHTML = `<button type="button" class="planbtn" data-prog="custom" aria-expanded="${showC}" aria-controls="customBox">
    <span class="pl-t">${hasPlan() ? `Your ${PROG.weeks}-week plan` : "Build your plan"}</span><span class="pl-c">${showC ? "Close \u25b4" : (hasPlan() ? "Change \u25be" : "Start \u25be")}</span>
    <span class="pl-s">${esc(sub)}</span></button>`;
  if($("customBox")) $("customBox").hidden = !showC;
  renderCustomBox();
  const bl = testBlocks();
  const head = $("laneHead");
  if(head){ head.classList.toggle("c3", bl.length === 3); head.innerHTML = `<span>Zone</span>` + bl.map(b => `<span>${bl.length === 3 ? "Wks" : "Weeks"} ${b.from}\u2013${b.to}</span>`).join(""); }
  if($("lanes")) $("lanes").classList.toggle("c3", bl.length === 3);
  if($("cal1")) $("cal1").textContent = `Add test + Weeks 1–${PROG.retest}`;
  if($("retestLbl")) $("retestLbl").textContent = `Week ${PROG.retest} retest`;
  if($("retest")) $("retest").placeholder = `After Week ${PROG.retest}`;
  if($("retest2Wrap")) $("retest2Wrap").hidden = !PROG.retest2;
  if(PROG.retest2){ $("retest2Lbl").textContent = `Week ${PROG.retest2} retest`; $("retest2").placeholder = `After Week ${PROG.retest2}`; }
}
/* ============================ HEART RATE RECOVERY (optional) ============================
   Go HR = resting + 70% of (peak - resting). On speed runs the athlete rests at
   least HR_FLOOR sec, starts the next rep once heart rate is at or below the go HR,
   and starts at the cap regardless. Nothing shows unless both numbers are valid.
   e.g. resting 60, peak 190 -> 60 + 0.7 * 130 = 151 bpm
*/
const HR_PCT = 0.70, HR_FLOOR = 60;
function hrInputs(){
  const r = Number(state.restHr), p = Number(state.peakHr);
  const hasR = state.restHr !== "", hasP = state.peakHr !== "";
  const okR = hasR && Number.isFinite(r) && r >= 30 && r <= 100;
  const okP = hasP && Number.isFinite(p) && p >= 120 && p <= 220;
  const okGap = okR && okP && p - r >= 40;
  return {r, p, hasR, hasP, okR, okP, okGap};
}
function goNumber(){
  const x = hrInputs();
  return x.okGap ? Math.round(x.r + HR_PCT * (x.p - x.r)) : null;
}
// Longest rest allowed on a speed session: the written rest + 30 sec.
// Written as 60 or 60-90 sec -> 90. Written as 90 sec -> 120. Other sessions stay timed (null).
function restCap(s){
  if(s.zone !== "vo2" || s.title !== "Speed" || !s.rest) return null;
  return s.rest === "90 sec" ? 120 : 90;
}
// Warm-up, rest and note for a session. The Rest text is the timed rest from the program,
// or the heart rate version when the athlete has a go HR and the session is a speed run.
// Display name for a run: "Run 3.1" = week 3, run 1. Stored data keeps the plain "Run 1".
function runLabel(s){ const n = parseInt(String(s.run).replace(/\D/g,""),10); return s.w>0 && n ? `Run ${s.w}.${n}` : s.run; }
function sessionParts(s, sp){
  const cap = restCap(s), go = cap ? goNumber() : null;
  let warm = "";
  if(s.strides) warm = `5 min + ${s.strides} \u00d7 200m strides${sp ? " at " + pace(sp.vo2).main + " /km" : ""}, walk back about 90 sec between`;
  else if(s.warm) warm = `${s.warm} min`;
  const bits = [];
  if(s.rest) bits.push(go ? `${HR_FLOOR}\u2013${cap} sec between reps, start once you\u2019re at or below your go HR`
                          : `${s.rest}${s.walk ? " walk" : ""} between reps`);
  const round = s.roundRest ? `${s.roundRest} rest between rounds` : "";
  const cool = s.cool ? `${s.cool} min easy` : "";
  let note = s.note || "";
  const rs = racePlan();
  let gym = "", flt = "";
  if(s.racePace){
    const m = /(\d+)\s*\u00d7\s*(\d+)\s*(km|m)/.exec(s.work), d = m ? (m[3] === "km" ? +m[2]*1000 : +m[2]) : 1000;
    if(rs){
      note = note.replace(COMPROMISED_NOTE, "").trim() + ` Your goal race pace is ${fmt(rs.pace)} /km${d !== 1000 ? `, so each ${d} m rep takes ${fmt(rs.pace*d/1000)}` : ""}.`;
    } else {
      if(sp) note += ` Race target: ${pace(sp.lt).main} /km, your threshold pace.`;
      note += " Raced before? Add your last race and a goal in Race pace calculator to use your own race pace.";
    }
    gym = "In a gym: after reps 2, 4, 6 and 8 do one station at race weight (20 wall balls, 250 m row, 10 burpee broad jumps, 20 m sandbag lunges), then go straight into the next rep at the same pace. Rest as written after the station.";
  }
  if(s.halfSim && rs) note += ` Run each 1 km at ${fmt(rs.pace)}, your goal race pace.`;
  // VO2 float option on Build speed runs (aerobiccapacity progression): work at 6-min test pace, float at half speed
  if(s.title === "Speed" && s.zone === "vo2" && PHASES[s.w] === "Build"){
    const wks = [...new Set(PROGRAM.filter(x => x.title === "Speed" && x.zone === "vo2" && PHASES[x.w] === "Build").map(x => x.w))];
    const f = FLOATS[Math.min(FLOATS.length-1, Math.max(0, wks.indexOf(s.w)))];
    const d6 = parseFloat(state[blockFor(s.w).field]) || latest6();
    const wp = valid(d6) ? ` at ${fmt(360000/d6)} /km, floats at ${fmt(720000/d6)} /km` : "";
    flt = `Treadmill or float option: ${f}${wp}. No standing rest. Swap in for the reps above if you prefer.`;
  }
  return {warm, rest: bits.join(""), round, cool, strides: s.stridesAfter ? STRIDES_SHORT : "", note: note.trim(), go, gym, flt};
}
// The same thing as one line of text, for the PDF and calendar.
function sessionFlat(p){
  return [p.warm && `Warm-up: ${p.warm}.`, p.cool && `Cool-down: ${p.cool}.`, p.strides, p.rest && `Rest: ${p.go ? p.rest.replace("your go HR", p.go + " bpm") : p.rest}.`, p.round && `Rounds: ${p.round}.`, p.note, p.gym, p.flt].filter(Boolean).join(" ");
}
function renderHr(){
  const x = hrInputs(), go = goNumber();
  $("restHrErr").textContent = x.hasR && !x.okR ? "Enter a resting heart rate between 30 and 100." : "";
  $("peakHrErr").textContent = x.hasP && !x.okP ? "Enter a peak heart rate between 120 and 220."
    : (x.okR && x.okP && !x.okGap ? "Check these numbers. Your peak should be well above your resting." : "");
  $("hrCur").textContent = go ? `Go at ${go} bpm or below on speed runs` : "Not set. Use your heart rate to time the rest on speed runs.";
  $("hrOut").innerHTML = go
    ? `<div class="hrk">How it\u2019s worked out</div>
       <div class="hrw">${x.r} + 70% of (${x.p} \u2212 ${x.r}) = ${go}</div>
       <p>Resting, plus 70% of the gap between resting and peak.</p>
       <p><b>On speed runs:</b> rest at least ${HR_FLOOR} sec, then start your next rep when you drop to ${go} or below. At the max rest shown on the session, go regardless. Hit the max twice in a row? Slow the pace or call it a day.</p>`
    : `<p class="hrempty">${x.hasR || x.hasP ? "Add both numbers to see your go HR." : "Leave these blank to keep timed rests."}</p>`;
}

// Existing athletes (anyone who already had a test entered before the lock existed) stay unlocked.
if(state.unlocked === undefined) state.unlocked = !!state.test;

function renderCoaches(){
  const all = [{name:"None", handle:""}, ...COACHES];
  patchHtml($("coachPick"), `<div class="seg" style="--n:${all.length}">` + all.map((c,i) => `<label><input type="radio" name="coach" value="${c.handle}" ${(state.coach||"")===c.handle?"checked":""} aria-label="${c.handle ? c.name + ", " + c.handle : "No coach"}"><span>${c.name.split(" ")[0]}</span></label>`).join("") + `<i class="th" style="transform:translateX(${Math.max(0, all.findIndex(c => c.handle === (state.coach||"")))*100}%)"></i></div>`);
}

function applyLock(){
  const locked = !state.unlocked;
  document.body.classList.toggle("locked", locked);
  $("sendTitle").textContent = locked ? "Unlock your program" : "Your coach";
  setSend("idle");
}

/* ============================ TEST BLOCKS ============================
   Each block of weeks takes its paces from one test. A block whose test isn't
   entered yet uses the latest earlier test that is. */
function testBlocks(){
  const b = [{from:1, to:PROG.retest, field:"test", label:"your test"}];
  if(PROG.retest2){
    b.push({from:PROG.retest+1, to:PROG.retest2, field:"retest", label:`your Week ${PROG.retest} retest`});
    b.push({from:PROG.retest2+1, to:PROG.weeks, field:"retest2", label:`your Week ${PROG.retest2} retest`});
  } else b.push({from:PROG.retest+1, to:PROG.weeks, field:"retest", label:"your retest"});
  return b;
}
function blockFor(w){ const b = testBlocks(); return b.find(x => w <= x.to) || b[b.length-1]; }
function speedsForWeek(w){
  let sp = null;
  for(const b of testBlocks()){ const v = parseFloat(state[b.field]); if(valid(v)) sp = speeds(v); if(w <= b.to) break; }
  return sp;
}
function srcForWeek(w){
  if(w === 0) return "";
  const b = blockFor(w);
  if(b.field === "test") return "Paces from your test";
  return valid(parseFloat(state[b.field])) ? `Paces from ${b.label}` : "Using your latest test until the retest is entered";
}

/* ============================ SPEED vs ENDURANCE (1-min + 6-min test) ============================
   Fatigue Factor = log(60/360) / log(d1/d6) − 1  (Running Fatigue Factor, aerobiccapacity.com).
   For HYROX / fitness athletes 21–22% is the target: under 21% → prioritise speed, over 22% → endurance. */
function latest6(){ for(const f of ["retest2","retest","test"]){ const v = parseFloat(state[f]); if(valid(v)) return v; } return NaN; }
function fatigue(d1, d6){
  if(!(d1 >= 150 && d1 <= 600) || !valid(d6)) return {err:"Enter a distance between 150 and 600 m."};
  if(d1 <= d6/6) return {err:"Your 1-min distance should be more than a sixth of your 6-min distance."};
  const ff = Math.log(60/360)/Math.log(d1/d6) - 1;
  const pri = ff < 0.21 ? "Speed" : ff > 0.22 ? "Endurance" : "Balanced";
  const t400 = 360*Math.pow(400/d6, Math.log(6)/Math.log(d6/d1));
  const goal1 = Math.pow(60, 1/1.215)*d6/Math.pow(360, 1/1.215);   // 1-min distance at optimal fatigue, same 6-min
  const goal6 = d1*Math.pow(6, 1/1.215);                           // 6-min distance at optimal fatigue, same 1-min
  return {ff, pri, t400, goal1, goal6};
}
const FF_ADVICE = {
  Speed: "Your endurance is ahead of your speed. Make your Speed runs (Run 1) the priority: hit the paces and don't skip the strides.",
  Endurance: "Your speed is ahead of your endurance. Protect your Zone 2, threshold and distance runs, and take the bonus Zone 2 when it unlocks.",
  Balanced: "Speed and endurance are in balance. Keep the plan as it is."
};
function renderFF(){
  const box = $("ffOut"); if(!box) return;
  const d1 = parseFloat(state.test1), d6 = latest6();
  $("test1Err").textContent = "";
  if(!state.test1){ box.innerHTML = `<p class="ffempty">Add a 1-minute test to see whether speed or endurance should be your priority.</p>`; return; }
  if(!valid(d6)){ box.innerHTML = `<p class="ffempty">Enter your 6-min test too.</p>`; return; }
  const f = fatigue(d1, d6);
  if(f.err){ $("test1Err").textContent = f.err; box.innerHTML = ""; return; }
  const goal = f.pri === "Speed" ? `Goal: ${Math.round(f.goal1)} m in your 1-min test at the same 6-min distance.`
             : f.pri === "Endurance" ? `Goal: ${Math.round(f.goal6)} m in your 6-min test at the same 1-min distance.` : "";
  box.innerHTML = `<div class="ffrow"><div><span class="hrk">Fatigue factor</span><div class="hrw">${(f.ff*100).toFixed(1)}%</div><small>Target 21\u201322%</small></div>
    <div><span class="hrk">Priority</span><div class="hrw">${f.pri}</div></div>
    <div><span class="hrk">400m flat out</span><div class="hrw">${fmt(f.t400)}</div><small>predicted</small></div></div>
    <p>${FF_ADVICE[f.pri]}${goal ? " " + goal : ""}</p>`;
}

/* ============================ RACE PACE CALCULATOR ============================
   Lap lengths change from venue to venue, so a run split can't be turned into a pace per km. Running and Roxzone
   together are treated as a standard 8.7 km (the method ROXFIT uses), which can be compared between races.
   Needs a past result: finish, running total and Roxzone. The goal scales all three parts by the same percentage. */
const COURSE_KM = 8.7;
// "1:15:00", "1:15" (h:mm) or "75:00" (mm:ss) → seconds
function parseDur(t, hmFirst){
  const p = String(t||"").trim().split(":").map(Number);
  if(!p.length || p.some(x => !Number.isFinite(x) || x < 0)) return NaN;
  if(p.length === 3) return p[0]*3600 + p[1]*60 + p[2];
  if(p.length === 2) return hmFirst && p[0] <= 3 ? p[0]*3600 + p[1]*60 : p[0]*60 + p[1];
  return NaN;
}
function fmtH(sec){ sec = Math.round(sec); const h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), s2 = sec%60; return (h ? h + ":" + String(m).padStart(2,"0") : m) + ":" + String(s2).padStart(2,"0"); }
const raceGoal = () => { const f = parseDur((state.race || {}).fin, true); return f > 1800 && f < 4*3600 ? f : NaN; };
// The athlete's last race: seconds for each part and pace over the 8.7 km, or null until all three times are in and add up.
function lastRace(){
  const r = state.race || {}, fin = parseDur(r.last, true), run = parseDur(r.run, false), rox = parseDur(r.rox, false);
  if(!(fin > 0 && run > 0 && rox > 0)) return null;
  const stn = fin - run - rox;
  return stn < fin*0.1 ? {bad:true} : {fin, run, rox, stn, pace:(run + rox)/COURSE_KM};
}
// The station time to plan with: the athlete's edit (race.stn), or last race's.
function planStations(l){ const e = parseDur((state.race || {}).stn, false); return {edited: e > 0, stn: e > 0 ? e : l.stn}; }
// Race plan, or null. The finish stays at the goal. Whatever the stations don't use is left for running and Roxzone,
// which sets the pace, so an edited station time moves the pace.
function racePlan(){
  const l = lastRace(), fin = raceGoal();
  if(!l || l.bad || !(fin > 0)) return null;
  const {edited, stn} = planStations(l), k = (fin - stn)/(l.run + l.rox);
  if(k < 0.6) return null;   // stations use up too much of the goal
  return {last:l, fin, edited, k, pace:l.pace*k, was:(fin - l.stn)/COURSE_KM, run:l.run*k, rox:l.rox*k, stn};
}
const goalText = sec => `${Math.floor(sec/3600) ? Math.floor(sec/3600) + " h " : ""}${String(Math.round(sec%3600/60)).padStart(2,"0")} min`;
// The station pickers start at last race's time until the athlete changes them.
function paintStations(l){
  const on = !!(l && !l.bad && raceGoal() > 0), p = on && planStations(l); $("stnRow").hidden = !on; $("stnReset").hidden = !(on && p.edited); if(!on) return;
  const v = Math.round(p.stn);
  $("raceSM").value = String(Math.floor(v/60)); $("raceSS").value = String(v % 60);
  $("stnHint").textContent = p.edited ? `Last race ${fmt(l.stn)}` : "Same as last race";
}
function renderRace(){
  const out = $("raceOut"); if(!out) return;
  const l = lastRace(), g = racePlan(), sum = $("raceSum");
  paintStations(l);
  $("racePanel").classList.toggle("noprint", !l || !!l.bad);
  if(!l){ out.innerHTML = `<p class="ffempty">Add all three times from your last race to see your race pace.</p>`; sum.textContent = "For athletes who have raced before"; return; }
  if(l.bad){ out.innerHTML = `<p class="raceck bad"><b>Check your times.</b> Running and Roxzone leave almost nothing for the stations.</p>`; sum.textContent = "Check your last race times"; return; }
  const row = (n, a, b) => `<tr><th scope="row">${n}</th><td>${a}</td>${g ? `<td><b>${b}</b></td>` : ""}</tr>`;
  let check = "";
  if(g){
    const lt = (speedsForWeek(PROG.weeks) || {}).lt, d = Math.round((l.fin - g.fin)/60), pct = Math.round((1 - g.k)*1000)/10;
    if(lt && g.pace < 1000/lt) check = `<p class="raceck bad"><b>Ambitious.</b> That pace is faster than your threshold pace (${fmt(1000/lt)} /km), which is hard to hold for a whole race.</p>`;
    else if(g.fin < l.fin - 0.5) check = `<p class="raceck"><b>${d ? `${d} min faster` : "Just faster"} than last time.</b>${pct > 0 ? ` Running and Roxzone need to be ${pct}% quicker.` : ""}</p>`;
    else check = `<p class="raceck"><b>No faster than last time.</b> Pick a quicker goal if you want to improve.</p>`;
    if(g.edited && Math.round(g.pace) !== Math.round(g.was)) check += `<p class="raceck"><b>Your station time changes your race pace.</b> It would be ${fmt(g.was)} /km with last race's stations.</p>`;
  }
  out.innerHTML = `<table class="racetab"><thead><tr><td></td><th scope="col">Last race</th>${g ? `<th scope="col">Plan</th>` : ""}</tr></thead><tbody>
    ${row("Race pace", fmt(l.pace) + " /km", g && fmt(g.pace) + " /km")}${row("Finish", fmtH(l.fin), g && fmtH(g.fin))}${row("Running", fmt(l.run), g && fmt(g.run))}${row("Roxzone", fmt(l.rox), g && fmt(g.rox))}${row("Stations", fmt(l.stn), g && fmt(g.stn))}</tbody></table>
    ${check}${g ? "" : raceGoal() > 0 ? `<p class="raceck bad"><b>That goal is out of reach with this station time.</b> Pick a slower goal or a quicker station time.</p>` : `<p class="hint">Pick a goal time to get your goal race pace.</p>`}
    <details class="howto racehow"><summary>How this works</summary><ul>
      <li>Race pace is running plus Roxzone time over ${COURSE_KM} km. Lap lengths change between venues, so one run split isn't a true pace per km.</li>
      <li>It includes moving through the Roxzone, so expect to run a little faster than this on the laps.</li>
      <li>Your goal pace assumes the same station time as your last race, so running and Roxzone make up the whole difference, by the same percentage each.</li>
      <li>Expect different stations? Change the time above. Quicker stations give you an easier race pace for the same finish, and slower stations a harder one.</li>
      <li>Stations are what's left after running and Roxzone, so they can differ from your result by a few seconds.</li></ul></details>`;
  sum.textContent = g ? `Goal ${goalText(g.fin)} \u00b7 race pace ${fmt(g.pace)} /km` : `Last race pace ${fmt(l.pace)} /km`;
}

/* ============================ WHICH WEEK THE ATHLETE IS IN ============================ */
// Moving from week pw to week pw+d (d is 1 or -1): the plan to change to, or null when there's no Build week to use.
function weekMove(d){
  const pw = planWeekNow(), f = fnd(), to = pw + d, P = PROG;
  if(pw == null || P.early || !P.custom || (f && fndWeekNow() <= f.weeks) || to < 1 || to >= P.weeks || (d < 0 && pw < 2)) return null;
  const used = w => PROGRAM.some((s, i) => s.w === w && (state.ticks["s"+i] || state.km["s"+i]));
  if(P.base){   // already adjusted: only the way back is offered
    const plus = !!P.repeat, R = +P.key.split(/[+-]/)[1];
    if(plus && d < 0 && P.repeat > pw && !used(P.repeat)) return {key:P.base, d, to, undo:"rep", R};
    if(!plus && d > 0 && R >= to) return {key:P.base, d, to, undo:"out", R};
    return null;
  }
  if(d < 0 && P.weeks <= 8) return null;
  const sim = (P.sessions.find(s => s.halfSim) || {}).w || 0, build = [];
  for(let w = 1; w <= P.weeks; w++) if(P.phases[w] === "Build" && w !== sim && (d > 0 ? w >= to : w > pw && !used(w))) build.push(w);
  const R = build.filter(w => w < sim).pop() || build[0];
  return R ? {key:P.key + (d > 0 ? "+" : "-") + R, d, to, R} : null;
}
function moveText(m){
  const st = fmtDay(addDays(parseISO(state.custom.start), -7*m.d));
  return m.undo === "rep" ? `Week ${m.R} won\u2019t be repeated any more.` : m.undo === "out" ? `Week ${m.R} goes back into your plan.`
    : m.d > 0 ? `That gives you a spare week before your race, so you\u2019ll do Week ${m.R} twice.` : `That leaves you a week short, so Week ${m.R} is left out.`;
}
function renderNowWeek(){
  const box = $("nowWeek"), pw = planWeekNow(), up = hasPlan() ? weekMove(1) : null, down = hasPlan() ? weekMove(-1) : null;
  box.hidden = !(up || down); if(box.hidden) return;
  const st = parseISO(state.custom.start);
  $("nowSel").innerHTML = [down && [pw-1, `Week ${pw-1}`], [pw, pw < 1 ? "Not started" : `Week ${pw}`], up && [pw+1, `Week ${pw+1}`]].filter(Boolean).map(([v, t]) => `<option value="${v}"${v === pw ? " selected" : ""}>${t}</option>`).join("");
  $("nowHint").textContent = `Week 1 ${st > new Date() ? "starts" : "started"} ${fmtDay(st)}. Ahead or behind? Choose the week you\u2019re really in and the dates move with you. Your ticks stay.`;
}
// Carries ticks, days, km, extras and the sheet's record across to the same sessions in the changed plan.
function moveWeek(m, start){
  const A = PROG, B = ensureProgram(m.key), k = (P, i) => P.sessions[i].k || String(i), at = {}, wk = {};
  B.sessions.forEach((s, j) => { at[k(B, j)] = j; });
  A.sessions.forEach((s, i) => { const j = at[k(A, i)]; if(j != null) wk[s.w] = B.sessions[j].w; });
  const id = x => { if(x[0] === "b"){ const w = wk[+x.slice(1)]; return w ? "b"+w : null; } const j = at[k(A, +x.slice(1))]; return j == null ? null : "s"+j; };
  ["ticks","km","on","skip"].forEach(n => { state[n] = Object.fromEntries(Object.entries(state[n]).map(([x, v]) => [id(x), v]).filter(e => e[0])); });
  state.carry = {};
  state.extra = Object.fromEntries(Object.entries(state.extra || {}).map(([x, v]) => [x[0] === "w" && wk[+x.slice(1)] ? "w" + wk[+x.slice(1)] : x, v]));
  // the sheet goes by week and run, so a row already sent keeps its week and run, whatever session sits there now
  const rows = state.rows[planKey(A)] || {}, spot = {}; B.sessions.forEach((s, j) => { spot[s.w + "|" + s.run] = "s"+j; });
  state.rows[planKey(B)] = Object.fromEntries(Object.keys(rows).map(x => { const s = A.sessions[+x.slice(1)]; return [s && spot[s.w + "|" + s.run], 1]; }).filter(e => e[0]));
  state.prog = m.key; state.custom.start = start; state.start = start;
  openDone.clear(); usePlan();
}
function usePlan(){
  ensureProgram(state.prog); PROG = PROGRAMS[state.prog]; PROGRAM = PROG.sessions; PHASES = PROG.phases;
  if($("startDate")) $("startDate").value = state.start;
  save(state); viewWeek = defaultWeek(); renderProgPick(); render(); updateStrip(); updateCalHints(); updateSummaries(); queueSync();
}

/* ============================ CUSTOM PLAN SETUP ============================ */
let customOpen = false;   // set open on load when no plan is built yet (see EVENTS)
const DAY = 864e5;
function mondayOf(d){ const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return x; }
// Works out the plan from a race date: weeks (8–16) and the Monday Week 1 starts.
// startIso is optional: only offered when the race is more than 16 weeks away.
// More than 16 weeks away: Foundation fills the gap, then a 16-week plan finishes at the race.
let startTouched = false;
/* Joining a plan partway: an athlete picking up where they were (lost phone, cleared data), or one starting late.
   Either way the plan still counts back from race day, and state.custom.join is the week they came in at. */
let resPick = {};   // what the athlete has chosen on the setup screen: on, week, tick
// Rebuilding mid-plan for the same race starts from the week they're in.
function resumeDefault(){
  const pw = planWeekNow();
  return hasPlan() && $("raceDate").value === state.custom.race && pw >= 2 && pw <= PROG.weeks ? pw : 0;
}
const resumeOn = () => resPick.on != null ? resPick.on : resumeDefault() > 0;
const resumeWeek = () => resPick.week || resumeDefault();
const resumeTick = () => resPick.tick != null ? resPick.tick : !resumeDefault();
const joinWeek = () => (state.custom || {}).join || 0;
// This week suits a new athlete who already has a test result, while there's still time to fit the runs in (Mon to Thu).
function startNow(){
  const el = document.querySelector('input[name="startq"]:checked');
  if(startTouched && el) return el.value === "now";
  return resumeOn() || (!hasPlan() && valid(latest6()) && (new Date().getDay()+6)%7 <= 3);
}
const planFrom = () => startNow() ? mondayOf(new Date()) : nextMonday();
const weeksTo = iso => iso ? Math.round((mondayOf(parseISO(iso)) - planFrom()) / (7*DAY)) + 1 : NaN;   // race week included
function customFromRace(iso){
  if(!iso) return {err:"Choose your race date."};
  if(iso < today()) return {err:"That date has passed. Choose your next race."};
  const raceMon = mondayOf(parseISO(iso)), from = planFrom(), total = weeksTo(iso);
  if(total < 1) return {err:"Your race is this week, so there\u2019s nothing to build from next Monday. Choose This week to see race week."};
  if(resumeOn() && total <= 15){
    const wk = resumeWeek(), n = total + wk - 1;
    if(!wk) return {err:"Choose the week you were up to.", ask:true};
    if(n < 8 || n > 16) return {err:"That week doesn\u2019t fit your race date. Choose another.", ask:true};
    return {n, start: addDays(from, -(wk-1)*7), raceMon, far:false, early:false, fw:0, join:wk, resume:true, total};
  }
  // Under 8 weeks: join the 8-week plan partway, with a warning.
  if(total < 8) return {n:8, start: addDays(raceMon, -7*7), raceMon, far:false, early:false, fw:0, join: 9 - total, late:true, total};
  if(total <= 16) return {n: total, start: from, raceMon, far:false, early:false, fw:0};
  return {n:16, start: addDays(raceMon, -15*7), raceMon, far:true, early:false, fw: total - 16, from};
}
function paintResume(){
  const iso = $("raceDate").value, t = weeksTo(iso), show = t >= 1 && t <= 15 && iso >= today(), on = show && resumeOn();
  $("resWrap").hidden = !show; $("resWeekRow").hidden = $("resTickWrap").hidden = !on;
  document.querySelectorAll('input[name="resq"]').forEach(x => { x.checked = (x.value === "y") === resumeOn(); });
  document.querySelectorAll('input[name="restick"]').forEach(x => { x.checked = (x.value === "y") === resumeTick(); });
  $("startLbl").textContent = on ? "When will you do that week?" : "When do you want to start?";
  $("startHint").hidden = on;
  if(!on) return;
  let o = `<option value="">Choose</option>`;
  for(let k = Math.max(2, 9-t); k <= 17-t; k++) o += `<option value="${k}">Week ${k}</option>`;
  patchHtml($("resWeek"), o);
  $("resWeek").value = String(resumeWeek() || ""); if($("resWeek").selectedIndex < 0) $("resWeek").value = "";
}
function paintStart(){ const v = startNow() ? "now" : "next"; document.querySelectorAll('input[name="startq"]').forEach(x => { x.checked = x.value === v; }); }
function renderCustomBox(){
  if(!$("customBox")) return;
  const c = state.custom || {};
  if(document.activeElement !== $("raceDate")) $("raceDate").value = c.race || "";
  paintStart(); paintResume(); renderNowWeek();
  $("level").value = c.level || "r";
  const pre = customFromRace($("raceDate").value);
  $("fndWrap").hidden = !pre.far;
  const tq = document.querySelector(`input[name="fndq"][value="${(c.fnd && c.fnd.track) || "b"}"]`); if(tq) tq.checked = true;
  const msg = $("customMsg"); msg.className = "cbmsg";
  if(PROG.custom && hasPlan()){
    const endWk = fmtDay(addDays(parseISO(c.start), (PROG.weeks-1)*7));
    msg.textContent = `Your plan: ${PROG.weeks} weeks for a ${LEVELS[PROG.level].toLowerCase()}. Week 1 starts ${fmtDay(parseISO(c.start))}, ` +
      (PROG.early ? `and it finishes the week of ${endWk} with a retest, before your race. Then rebuild to take you to race day.` : `race week starts ${endWk}.`) +
      (fnd() ? ` Before that: ${fnd().weeks} week${fnd().weeks===1?"":"s"} of Foundation from ${fmtDay(parseISO(fnd().from))}.` : "") +
      ` Change the details and tap Rebuild to remake it.`;
    $("customGo").textContent = "Rebuild my plan";
  } else {
    msg.textContent = "";
    $("customGo").textContent = "Build my plan";
  }
}
function previewCustom(){
  paintStart(); paintResume();
  const r = customFromRace($("raceDate").value), msg = $("customMsg");
  $("fndWrap").hidden = !r.far;
  msg.className = "cbmsg" + (r.ask ? "" : r.err ? " bad" : r.late ? " warn" : "");
  $("customGo").textContent = r.late ? "Build it anyway" : PROG.custom && hasPlan() ? "Rebuild my plan" : "Build my plan";
  if(r.err){ msg.textContent = $("raceDate").value ? r.err : ""; return; }
  const end = fmtDay(addDays(r.start, (r.n-1)*7));
  if(r.resume){ msg.textContent = `${r.n}-week plan. You\u2019ll be in Week ${r.join}${startNow() ? " this week" : ` from ${fmtDay(addDays(r.start, (r.join-1)*7))}`}, and race week starts ${end}. Your 6-min test sets your paces, so enter your latest result after this.`; return; }
  if(r.late){
    const left = `${r.total} week${r.total===1?"":"s"}`, skip = r.join === 2 ? "Week 1" : `Weeks 1 to ${r.join-1}`;
    msg.innerHTML = `<b>This is a late start.</b> ` + (r.total < 4
      ? `You have ${left} including race week. That\u2019s too short to build fitness, so these weeks only keep you sharp for race day. Talk to your coach first.`
      : `You have ${left} including race week, and the shortest full plan is 8. You\u2019ll join it at Week ${r.join} and miss ${skip}, which ${r.join === 2 ? "eases" : "ease"} you in. Only do this if you already run regularly. If not, talk to your coach first.`)
      + (r.total === 7 && !startNow() ? " Or choose This week to get all 8 weeks." : "")
      + (valid(latest6()) ? "" : " Do your 6-min test before your first run.");
    return;
  }
  msg.textContent = r.far
    ? `Your race is ${r.fw + 16} weeks away. You'll start with ${r.fw} week${r.fw===1?"":"s"} of Foundation from ${fmtDay(r.from)} to build your base, then your 16-week plan from ${fmtDay(r.start)}. Race week starts ${end}.`
    : `${r.n}-week plan. Week 1 starts ${fmtDay(r.start)}. ${startNow() ? (valid(latest6()) ? "Your 6-min test is done, so go straight into Week 1." : "Do your 6-min test first, then start your runs.") : "Do your 6-min test the week before."}`;
}

function progName(p){ return p.custom ? `${p.weeks}-week custom plan` : `${p.weeks}-week program`; }
const SHARE_ICON = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7.500l4-4 4 4M8 11H6.500A1.500 1.500 0 005 12.500v7A1.500 1.500 0 006.500 21h11a1.500 1.500 0 001.500-1.500v-7a1.500 1.500 0 00-1.500-1.500H16"/></svg>`;
const shareBtn = id => `<button class="sh" type="button" data-sid="${id}" aria-label="Share or copy this workout">${SHARE_ICON}</button>`;
/* ============================ SCREEN: tabs, week picker, message ============================
   One page, one set of saved data. Tabs only change what shows on screen: every week stays in
   the page, so printing still gets the whole plan. */
const calm = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
/* Appearance: auto follows the phone. Saved with everything else; index.html applies it before the page draws. */
function applyTheme(){
  const t = state.theme === "light" || state.theme === "dark" ? state.theme : "auto", root = document.documentElement;
  if(t === "auto") delete root.dataset.theme; else root.dataset.theme = t;
  document.querySelectorAll('input[name="theme"]').forEach(r => { r.checked = r.value === t; });
  $("themeHint").textContent = {auto:"Follows your phone\u2019s setting.", light:"Always light.", dark:"Always dark."}[t];
}
const PANELS = ["week","paces","prog"];
let viewWeek = "";      // id of the week on screen: "wk8", "wk0" (test) or "wkf3" (Foundation)

function weekList(){
  const f = fnd(), out = [];
  if(f) for(let k = 1; k <= f.weeks; k++) out.push({id:"wkf"+k, txt:"F"+k, name:"Foundation week "+k});
  if(PROGRAM.some(s => s.w === 0)) out.push({id:"wk0", txt:"Test", name:"6-minute test, before you start"});
  for(let w = 1; w <= PROG.weeks; w++) out.push({id:"wk"+w, txt:String(w), name:"Week "+w});
  return out;
}
// The calendar week for today, or "" when there is no plan or it's outside the plan.
function calendarWeek(){
  const pw = planWeekNow(); if(pw == null) return "";
  const f = fnd(), fk = fndWeekNow();
  if(f && fk >= 1 && fk <= f.weeks) return "wkf" + fk;
  return pw >= 1 && pw <= PROG.weeks ? "wk" + pw : "";
}
function defaultWeek(){
  const c = calendarWeek(); if(c) return c;
  const pw = planWeekNow(), f = fnd();
  if(pw != null && pw > PROG.weeks) return "wk" + PROG.weeks;
  if(f && fndWeekNow() < 1) return "wkf1";
  const i = nextRunIndex();
  return "wk" + (i < 0 ? PROG.weeks : PROGRAM[i].w);
}
function weekDone(id, sched){
  if(id.startsWith("wkf")){ const s = fndSessions((sched || fndSchedule())[+id.slice(3)-1]); return s.length > 0 && s.every(x => (state.ftick||{})[x.id]); }
  const w = +id.slice(2); let n = 0;
  for(let i = 0; i < PROGRAM.length; i++) if(PROGRAM[i].w === w){ n++; if(!state.ticks["s"+i]) return false; }
  return n > 0;
}
function setWeek(id, opts){
  viewWeek = id;
  document.querySelectorAll("#program .week").forEach(x => x.classList.toggle("sel", x.id === id));
  const fh = document.querySelector("#program .fndhead"); if(fh) fh.classList.toggle("sel", id.startsWith("wkf"));
  renderWeekHead(); updateNext(); renderPlanNow();
  if(!(opts && opts.keepScroll)) window.scrollTo(0, 0);
}
let pctShown = null, pctRun = 0;
function showPct(to){
  const els = [$("whPct"), $("stripPct")], put = v => els.forEach(e => { e.textContent = v + "%"; });
  cancelAnimationFrame(pctRun);
  if(pctShown == null || calm() || pctShown === to){ pctShown = to; put(to); return; }
  const from = pctShown, t0 = performance.now(); pctShown = to;
  const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 420)); put(Math.round(from + (to - from) * k)); if(k < 1) pctRun = requestAnimationFrame(step); };
  pctRun = requestAnimationFrame(step);
}
function renderWeekHead(){
  const list = weekList(), at = Math.max(0, list.findIndex(w => w.id === viewWeek)), cw = calendarWeek();
  const isF = viewWeek.startsWith("wkf"), n = +viewWeek.replace(/\D/g, "");
  const st = isF ? fndMonday(n) : hasPlan() && n > 0 ? addDays(parseISO(state.custom.start), (n-1)*7) : null;
  $("whTitle").innerHTML = isF ? `Foundation F${n} <small>of ${fnd().weeks}</small>` : n === 0 ? "Before you start" : `Week ${n} <small>of ${PROG.weeks}</small>`;
  $("whSub").textContent = [isF ? "" : n === 0 ? "6-minute test" : PHASES[n] + (n === PROG.repeat ? `, repeat of Week ${n-1}` : ""), viewWeek === cw ? (isF ? "This week" : "this week") : "", st ? `${fmtDay(st)} \u2013 ${fmtDay(addDays(st,6))}` : ""].filter(Boolean).join(" \u00b7 ");
  // Foundation weeks count toward Foundation, not the race plan
  let hp = progressTotals().pct;
  if(isF){ const ids = fndSchedule().flatMap(w => fndSessions(w)).map(x => x.id); hp = Math.round(ids.filter(x => (state.ftick||{})[x]).length / ids.length * 100); }
  $("whFill").style.width = hp + "%"; $("whLbl").textContent = isF ? "of Foundation" : "of plan done";
  if(isF){ cancelAnimationFrame(pctRun); $("whPct").textContent = hp + "%"; } else if(pctShown != null) $("whPct").textContent = pctShown + "%";
  const sched = fnd() ? fndSchedule() : null, full = new Set(list.filter(w => weekDone(w.id, sched)).map(w => w.id));
  patchHtml($("wkBtns"), list.map(w => `<button type="button" id="p_${w.id}" data-week="${w.id}" class="${[w.id === viewWeek ? "on" : "", w.id === cw ? "now" : "", full.has(w.id) ? "all" : ""].filter(Boolean).join(" ")}" aria-pressed="${w.id === viewWeek}" aria-label="${w.name}${full.has(w.id) ? ", all done" : ""}${w.id === cw ? ", this week" : ""}">${w.txt}<i></i></button>`).join(""));
  $("wkPill").style.transform = `translateX(${at*52}px)`;
  centreWeek();
}
let pickAt = "";
function centreWeek(){
  const box = $("wkPick"); if(!box.clientWidth || pickAt === viewWeek) return;
  const at = weekList().findIndex(w => w.id === viewWeek), left = 18 + at*52 + 26 - box.clientWidth/2;
  box.scrollTo({left, behavior: pickAt && !calm() ? "smooth" : "auto"}); pickAt = viewWeek;
}
function setTab(tab, focus){
  closeMore();
  if(document.body.dataset.tab !== tab){ document.body.dataset.tab = tab; window.scrollTo(0, 0); }
  if(tab === "week") centreWeek();
  if(tab === "backup") renderBackup();
  if(tab === "news") renderNews();
  if(tab === "prog"){ updateMine(); paintBoard(); if(boardView) syncBoard(); }
  paintTabs();
  if(!focus) return;
  if(focus === "plan"){ customOpen = true; renderProgPick(); }
  const el = focus === "plan" ? $("progPick") : $(focus); if(!el) return;
  el.scrollIntoView({behavior: "auto", block: el.tagName === "INPUT" ? "center" : "start"});
  if(el.tagName === "INPUT") el.focus({preventScroll:true});
}
/* ============================ WHAT'S NEW ============================
   Newest first. Add an update at the top with a higher id: athletes then see a dot on More until they open it. */
const NEWS = [
  {id:8, when:"1 January 2027", title:"Pick up where you left off", items:[
    ["Lost your progress?", "Enter your race date, choose Yes under Already partway through, then the week you\u2019re up to. You can tick off the weeks you\u2019ve done in one go.", ["setup", "Open my details"]],
    ["Race less than 8 weeks away?", "You can now build a plan. You join the 8-week plan partway, with a warning about what you\u2019ll miss."]
  ]},
  {id:7, when:"30 December 2026", title:"Change the week you\u2019re in", items:[
    ["Ahead or behind the calendar?", "Choose the week you\u2019re really in, under your plan in My details. The dates move and your ticks stay. Race week stays where it is.", ["setup", "Open my details"]],
    ["Already have a 6-minute test?", "When you build a plan, you can now start Week 1 this week."]
  ]},
  {id:6, when:"29 December 2026", title:"The leaderboard is here", items:[
    ["Join with a username", "Open Progress, then Leaderboard. Choose a username to see your rank for six scores. Tap a score to change the list.", ["prog", "Open Progress"]],
    ["You choose to join", "Nobody sees you until you do. Others see your username, scores, race day and plans done, never your email."]
  ]},
  {id:5, when:"29 December 2026", title:"Records, badges and your scores", items:[
    ["Your scores", "Progress now opens with six scores, such as this week, your streak and your 6-minute test. Tap one to see how it\u2019s worked out.", ["prog", "Open Progress"]],
    ["Personal records", "Your best tests, longest run and longest streak fill in by themselves. Add your fastest 1, 5 and 10 km, and your HYROX finishes."],
    ["Badges and completed plans", "Runs you\u2019ve already ticked count. Finish at least 80% of a plan and it\u2019s saved in Completed plans for good."]
  ]},
  {id:4, when:"29 December 2026", title:"Missed a run last week?", items:[
    ["Bring one run over", "A run left from last week now shows at the top of this week. Do it by Sunday and it counts, or skip it. You can bring one a week. A missed test always comes with you."],
    ["The day you did it", "Ticking a run saves today\u2019s date. Ran it yesterday and forgot to tick? Tap Change day, or open the run\u2019s Details."],
    ["Training for a new race", "Build a plan for your next race and you can start fresh. Your latest 6-minute test sets the paces.", ["setup", "Open my details"]]
  ]},
  {id:3, when:"28 December 2026", title:"Optional 1-minute test", items:[
    ["On your test days", "You can add a 1-minute test before the 6-minute one. Together they show whether speed or endurance should be your priority. Open Optional 1-min test on the test card to see how. Skip it if you like, your paces only need the 6-minute test."],
    ["Copying the test", "Tap the share button on the test, then Workout. Turn on Include the 1-min test to copy both."],
    ["Open warm-up and cool-down", "Every workout you copy now starts and ends with an open step. Take as long as you need, then press lap."]
  ]},
  {id:2, when:"24 December 2026", title:"Race pace from your own race", items:[
    ["Race pace calculator", "Raced before? Enter your last finish, running and Roxzone times, plus a goal. Your race-pace runs then use your own pace. You can change your station time to see how it moves your race pace. If you had already set a goal, add your last race too. Until you do, those runs use your threshold pace.", ["race", "Open race pace calculator"]],
    ["Copy a workout", "Tap the share button on a run, then Workout. It copies the full session as text, so you can paste it into an app like ROXFIT. Check the steps before you use it."],
    ["New colours", "Brighter gold on navy, and Log run is easier to spot. To change between light and dark, open More."]
  ]},
  {id:1, when:"22 December 2026", title:"A simpler layout", items:[
    ["One week at a time", "The app opens on this week. Swipe the week numbers to look back or ahead."],
    ["Your plan fits your race", "Enter your race date and the app builds an 8 to 16 week plan. If your race is further away, Foundation weeks get you ready first."],
    ["Add a run", "Did an extra run, ride or row? Add it at the bottom of the week."],
    ["Back up your progress", "Save a copy to a file, so you can restore it or move it to a new phone.", ["backup", "Open back up"]]
  ]}
];
function paintNews(){ const n = !(state.news >= NEWS[0].id); $("newsTag").hidden = $("newsDot").hidden = !n; $("moreBtn").setAttribute("aria-label", n ? "More, new update" : "More"); }
function renderNews(){
  $("newsOut").innerHTML = NEWS.map(u => `<article class="news"><p class="when">${u.when}</p><h3>${u.title}</h3>${u.items.map(([t, x, go]) => `<h4>${t}</h4><p>${x}</p>${go ? `<button type="button" class="btn ghost" data-tab="${go[0]}">${go[1]}</button>` : ""}`).join("")}</article>`).join("");
  if(!(state.news >= NEWS[0].id)){ state.news = NEWS[0].id; save(state); }
  paintNews();
}
function paintTabs(){
  const tab = document.body.dataset.tab, open = !$("moreSheet").hidden, i = open ? 3 : tab === "race" ? 1 : PANELS.indexOf(tab) < 0 ? 3 : PANELS.indexOf(tab);
  $("tabPill").style.transform = `translateX(${i*100}%)`;
  document.querySelectorAll(".tabbar [data-tab]").forEach(b => { if(b.dataset.tab === tab || (tab === "race" && b.dataset.tab === "paces")) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  $("moreBtn").setAttribute("aria-expanded", open);
}
function openMore(){
  loadPdfLib(); loadPdfLogo();
  $("clearAsk").hidden = true; $("reset").setAttribute("aria-expanded", "false");
  $("mInstall").hidden = $("install").hidden;
  hideToast(); $("moreSheet").hidden = false; paintTabs();
  $("moreSheet").querySelector(".sheet").scrollTop = 0; $("moreDone").focus({preventScroll:true});
}
function closeMore(){ if($("moreSheet").hidden) return; $("moreSheet").hidden = true; paintTabs(); }

let toastTimer = 0, toastUndo = null;
function toast(msg, undo, ms, dayId){
  clearTimeout(toastTimer); toastUndo = undo || null;
  $("toastDay").hidden = !dayId; $("toastDay").dataset.day = dayId || "";
  $("toast").hidden = false; $("toastMsg").textContent = msg; $("toastUndo").hidden = !undo;
  toastTimer = setTimeout(hideToast, ms || 6000);
}
function hideToast(){ clearTimeout(toastTimer); toastUndo = null; $("toast").hidden = true; }

/* Updates a box to match new HTML by changing only what differs. Rows stay the same elements,
   so a tick can animate, the page doesn't jump and keyboard focus isn't lost. */
function patchHtml(box, html){
  const t = document.createElement("template"); t.innerHTML = html;
  patchKids(box, t.content);
}
/* Same, for the list of weeks: only weeks whose HTML changed since last time are touched. Nearly every tap changes
   one or two weeks, and a long plan has fifty. Anything typed in a week clears its entry, so it's always redrawn. */
const drawn = new Map();
function patchWeeks(box, parts){
  const same = parts.length === drawn.size && [...drawn.keys()].every((id, i) => id === parts[i].id && $(id));
  if(!same){ patchHtml(box, parts.map(p => p.html).join("")); drawn.clear(); }
  parts.forEach(p => {
    if(same && drawn.get(p.id) !== p.html){ const t = document.createElement("template"); t.innerHTML = p.html; patchNode($(p.id), t.content.firstElementChild); }
    drawn.set(p.id, p.html);
  });
}
const patchKey = n => n.nodeType !== 1 ? "#" + n.nodeType : n.id ? n.tagName + "#" + n.id : n.tagName + "." + (n.getAttribute("class") || "").split(" ")[0];
function patchKids(from, to){
  let a = from.firstChild;
  for(let b = to.firstChild; b; ){
    const next = b.nextSibling, key = patchKey(b);
    let hit = a; while(hit && patchKey(hit) !== key) hit = hit.nextSibling;
    if(hit){ while(a !== hit){ const x = a.nextSibling; a.remove(); a = x; } patchNode(a, b); a = a.nextSibling; }
    else from.insertBefore(b, a);
    b = next;
  }
  while(a){ const x = a.nextSibling; a.remove(); a = x; }
}
function patchNode(a, b){
  if(a.nodeType !== 1){ if(a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  const keepOpen = a.tagName === "DETAILS";
  [...a.attributes].forEach(x => { if(!b.hasAttribute(x.name) && !(keepOpen && x.name === "open")) a.removeAttribute(x.name); });
  [...b.attributes].forEach(x => { if(a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
  if(a.tagName === "INPUT"){
    if(a.type === "checkbox" || a.type === "radio") a.checked = b.hasAttribute("checked");
    else if(a !== document.activeElement && a.value !== (b.getAttribute("value") || "")) a.value = b.getAttribute("value") || "";
  }
  patchKids(a, b);
}
// Redraws, then slides the row from its old height to its new one.
function renderRow(id){
  const row = () => { const x = $(id); return x && x.closest(".sess"); };
  const h0 = row() ? row().offsetHeight : 0;
  render(); updateStrip();
  const r = row(); if(!r || !h0 || calm() || !r.animate) return;
  const h1 = r.offsetHeight; if(h0 === h1) return;
  r.animate([{height:h0+"px", overflow:"hidden"}, {height:h1+"px", overflow:"hidden"}], {duration:260, easing:"cubic-bezier(.3,.8,.3,1)"});
}

/* ============================ RENDER ============================ */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// Ticked sessions show as one short line so the next run is easy to reach.
// Ids in here are ticked sessions the athlete has opened back up (this visit only).
const openDone = new Set();
function sessHtml(s, i, hr, from){
    const id = "s"+i, checked = !!state.ticks[id];
    const logged = !!(state.km[id] && state.km[id].km > 0);
    const planned = plannedKm(s.work);
    const sp = speedsForWeek(s.w);
    let paceHtml = "";
    if(s.zone==="hr"){
      paceHtml = `<span class="pill hr">Zone 2</span>` + (hr ? `<b>${hr.text}</b><span>Heart rate</span>` : `<span>Enter your age</span>`);
    } else if(s.zone){
      paceHtml = `<span class="pill ${s.zone}">${ZONES[s.zone].name}</span>`;
      const rsx = (s.racePace || s.halfSim) ? racePlan() : null;
      if(rsx) paceHtml = paceHtml.replace(`>${ZONES[s.zone].name}<`, ">Race pace<") + `<b>${fmt(rsx.pace)} /km</b><span>race pace</span><span class="rpe">Goal ${fmtH(rsx.fin)}</span>`;
      else if(sp){ const p = pace(sp[s.zone]); paceHtml += `<b>${p.main} /km</b><span>${p.fast}–${p.slow}</span><span class="rpe">${ZONES[s.zone].rpe}</span>`; }
      else paceHtml += `<span>Enter test</span>`;
    }
    const sx = sessionParts(s, sp);
    if(sx.go) paceHtml += `<div class="gohr">Go \u2264 ${sx.go} bpm</div>`;
    const spec = (sx.warm ? `<span class="k">Warm-up</span><span class="v">${esc(sx.warm)}</span>` : "") +
                 (sx.cool ? `<span class="k">Cool-down</span><span class="v">${esc(sx.cool)}</span>` : "") +
                 (sx.rest ? `<span class="k">Rest</span><span class="v">${esc(sx.rest)}</span>` : "") +
                 (sx.round ? `<span class="k">Rounds</span><span class="v">${esc(sx.round)}</span>` : "") +
                 "";
    const opts = [["Gym option", sx.gym], ["Float option", sx.flt]].filter(o => o[1])
      .map(o => `<details class="howto optd"><summary>${o[0]}</summary><div>${esc(o[1])}</div></details>`).join("");
    const tf = !s.test ? "" : s.w === 0 ? "test" : s.w === PROG.retest ? "retest" : s.w === PROG.retest2 ? "retest2" : "";
    const min = checked && !openDone.has(id);
    return `<div class="sess${s.opt?" opt":""}${s.test?" test":""}${checked?" done":""}${min?" min":""}">
      <input type="checkbox" id="${id}" ${checked?"checked":""} aria-label="Mark ${esc(s.run)} week ${s.w} done">
      <label class="what" for="${id}"><div class="run">${esc(runLabel(s))}${from ? ` <span class="ctag">Carried over from ${weekWord(s.w)}</span>` : state.skip[id] && !checked ? ` <span class="ctag">Skipped</span>` : ""}</div><div class="title">${esc(s.title)}</div>
        <div class="work">${s.stridesAfter ? esc(s.work).replace(" + ", "<br>+ ") : esc(s.work)}</div></label>
      <div class="pace">${paceHtml}</div>
      ${from && !checked ? `<p class="cnote">${esc(carryTip(s))}${s.test ? "" : ` <button type="button" class="clink" data-uncarry="${id}">Skip it instead</button>`}</p>` : ""}
      ${spec || sx.note ? `<div class="info">${spec?`<div class="spec">${spec}</div>`:""}${sx.note?`<div class="note">${esc(sx.note)}</div>`:""}</div>` : ""}
      ${tf ? `<button type="button" class="btn golog" data-tab="setup" data-focus="${tf}">${state[tf] ? `Change my distance (${esc(state[tf])} m)` : "Enter my distance"}</button>` : ""}
      ${WATCH_OK(s) ? `<div class="watbox"><button class="wat" type="button" data-wat="${i}">\u231a Add to watch (test)</button><span class="watmsg" role="status"></span><details class="howto"><summary>How to put it on your Garmin</summary><ul>${WATCH_GUIDE.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details></div>` : ""}
      ${checked ? `<div class="mini">${miniDone(id, logged ? km2(state.km[id].km) + " km" : "")}<button type="button" class="more" data-more="${id}" aria-expanded="${!min}">${min ? "Details" : "Hide"}</button></div>` : ""}
      ${s.test ? `<div class="acts">${tf ? `<details class="howto optd"><summary>Optional 1-min test</summary><div><p>Shows whether speed or endurance should be your priority.</p><ul>${ONE_MIN_HOW.map(x => `<li>${esc(x)}</li>`).join("")}</ul><button type="button" class="btn ghost" data-tab="setup" data-focus="test1">${state.test1 ? `Change my 1-min distance (${esc(state.test1)} m)` : "Enter my 1-min distance"}</button></div></details>` : ""}${shareBtn(id)}</div>` : `<div class="acts"><details class="logbox" id="log${i}" ${logged?"open":""}>
        <summary>${logged ? `<span class="logged">✓ ${km2(state.km[id].km)} km logged</span>` : "Log run"}</summary>
        <div class="logrow"><span>Distance</span>
          <input type="number" step="0.01" min="0" max="80" inputmode="decimal" data-km="${id}" value="${logged ? km2(state.km[id].km) : ""}" placeholder="${planned ? km2(planned) : "0.00"}" aria-label="Distance in km">
          <span class="unit">km</span>
        </div>
      </details>${s.stridesAfter ? `<details class="howto"><summary>How to do strides</summary><ul>${STRIDES_HOW.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}${opts}${shareBtn(id)}</div>`}</div>`;
}
function render(){
  const t = parseFloat(state.test), r = parseFloat(state.retest);
  const hasT = valid(t), hasR = valid(r);
  $("testErr").textContent = state.test!=="" && !hasT ? "Enter a distance between 600 and 2600 m." : "";
  $("retestErr").textContent = state.retest!=="" && !hasR ? "Enter a distance between 600 and 2600 m." : "";
  $("retest2Err").textContent = state.retest2!=="" && !valid(parseFloat(state.retest2)) ? "Enter a distance between 600 and 2600 m." : "";
  const s1 = hasT ? speeds(t) : null;
  const s2 = hasR ? speeds(r) : s1;
  const a = Number(state.age), hasA = validAge(a), hr = hasA ? zone2(a, state.maf) : null;
  $("mafBox").hidden = hasA && a <= 16; $("mafNote").hidden = !(hasA && a <= 16);
  $("mafCur").textContent = MAF_SHORT[String(state.maf)] || MAF_SHORT["0"];
  $("ageErr").textContent = state.age!=="" && !hasA ? "Enter an age between 12 and 90." : "";

  // print header
  const r2v = parseFloat(state.retest2);
  $("printhead").textContent = (hasT ? "6-min test: "+t+" m" : "") + (hasR ? "   |   Week "+PROG.retest+" retest: "+r+" m" : "") + (PROG.retest2 && valid(r2v) ? "   |   Week "+PROG.retest2+" retest: "+r2v+" m" : "");

  // lanes
  renderFF(); renderRace();
  $("lanes").innerHTML = `<div class="lane hr"><div class="z">${ZONES.hr.name}<small>${ZONES.hr.desc}</small><small>${ZONES.hr.rpe}</small></div>
      ${hr ? `<div class="p span">${hr.text}<span>All weeks \u00b7 walk if you go over ${hr.high}</span></div>` : `<div class="p na span">Enter your age</div>`}</div>` +
    ["aer","lt","vo2"].map(z=>{
    const cell = (s, pending) => {
      if(!s) return `<div class="p na">${pending}</div>`;
      const p = pace(s[z]); return `<div class="p">${p.main}<span>${p.fast}–${p.slow} /km</span></div>`;
    };
    return `<div class="lane ${z}"><div class="z">${ZONES[z].name}<small>${ZONES[z].desc}</small><small>${ZONES[z].rpe}</small></div>
      ${testBlocks().map((b,bi) => { const v = parseFloat(state[b.field]); return cell(valid(v) ? speeds(v) : null, bi===0 ? "Enter test" : (hasT ? "After retest" : "Enter test")); }).join("")}</div>`;
  }).join("") +
    (goNumber() ? `<div class="lane go"><div class="z">Go HR<small>Speed run rests</small></div>
      <div class="p span">${goNumber()} bpm<span>All speed runs \u00b7 start your next rep at or below ${goNumber()}</span></div></div>` : "");

  // program
  if(!weekList().some(w => w.id === viewWeek)) viewWeek = defaultWeek();
  const parts = [];
  let html = "", cur = -1, total = 0, done = 0;
  const endWeek = () => { if(cur !== -1) parts.push({id:"wk"+cur, html: html + bonusHtml(cur, hr) + (cur > 0 ? extrasHtml("w"+cur, cur) : "") + "</section>"}); html = ""; };
  const pwNow = planWeekNow();
  const wk = {};
  PROGRAM.forEach((s,i)=>{ const o = wk[s.w] || (wk[s.w] = {n:0, d:0}); o.n++; if(state.ticks["s"+i]) o.d++; });
  PROGRAM.forEach((s,i)=>{
    if(s.w!==cur){
      endWeek();
      cur = s.w;
      const src = srcForWeek(s.w);
      const isNow = s.w > 0 && s.w === pwNow;
      html += `<section class="week${isNow?" now":""}${viewWeek==="wk"+s.w?" sel":""}" id="wk${s.w}"><h2>${s.w===0?"Before you start":"Week "+s.w}<span class="phase">${s.w===0?"":PHASES[s.w] + (s.w === PROG.repeat ? ` \u00b7 repeat of Week ${s.w-1}` : "")}</span>${isNow ? `<span class="nowtag">This week</span>` : ""}<span class="wpct" title="${wk[s.w].d} of ${wk[s.w].n} done">${Math.round(wk[s.w].d/wk[s.w].n*100)}%</span><span class="src">${src}</span></h2>`;
      if(isNow) html += carryHtml(hr);
      if(s.w===0) html += `<a class="btn ghost trackbtn noprint" id="trackLink" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=running+track+near+me">Find a running track near me</a>`;
    }
    total++; if(state.ticks["s"+i]) done++;
    html += carriedHere(i) && s.w !== pwNow ? movedHtml(s, i) : sessHtml(s, i, hr);
  });
  endWeek();
  parts.unshift(...fndParts(hr));
  if(!hasT && state.unlocked) parts.unshift({id:"needTest", html:`<div class="empty noprint" id="needTest">Add your 6-minute test distance to see your paces.<br><button type="button" class="btn ghost" data-tab="setup" data-focus="test">Add my test</button></div>`});
  if(!hasPlan()) parts.unshift({id:"needPlan", html:`<div class="empty noprint" id="needPlan">This is an example 12-week plan.<br><button type="button" class="btn ghost" data-tab="setup" data-focus="plan">Build my own</button></div>`});
  patchWeeks($("program"), parts);
  $("progress").textContent = `${done} of ${total} sessions done`;
}

/* ============================ BONUS ZONE 2 ============================ */
function bonusUnlocked(w){
  let n = 0;
  for(let i = 0; i < PROGRAM.length; i++){ if(PROGRAM[i].w !== w-1) continue; n++; if(!state.ticks["s"+i]) return false; }
  return n > 0;
}
function bonusHtml(w, hr){
  const s = PROG.bonus && PROG.bonus[w]; if(!s) return "";
  const id = "b"+w, checked = !!state.ticks[id];
  if(!checked && !bonusUnlocked(w)) return `<div class="sess bonus blocked"><span class="block" aria-hidden="true">\ud83d\udd12</span>
      <div class="what"><div class="run">Week ${w} bonus \u00b7 optional</div><div class="title">Bonus Zone 2</div>
      <div class="note">Tick off all of Week ${w-1}\u2019s runs to unlock an extra easy run for this week.</div></div></div>`;
  const logged = !!(state.km[id] && state.km[id].km > 0);
  const min = checked && !openDone.has(id);
  const paceHtml = `<span class="pill hr">Zone 2</span>` + (hr ? `<b>${hr.text}</b><span>Heart rate</span>` : `<span>Enter your age</span>`);
  return `<div class="sess bonus${checked?" done":""}${min?" min":""}">
      <input type="checkbox" id="${id}" ${checked?"checked":""} aria-label="Mark week ${w} bonus run done">
      <label class="what" for="${id}"><div class="run">Week ${w} bonus \u00b7 optional</div><div class="title">${esc(s.title)}</div>
        <div class="work">${esc(s.work)}</div></label>
      <div class="pace">${paceHtml}</div>
      <div class="info"><div class="note">${esc(s.note)}</div></div>
      ${checked ? `<div class="mini">${miniDone(id, logged ? km2(state.km[id].km) + " km" : "")}<button type="button" class="more" data-more="${id}" aria-expanded="${!min}">${min ? "Details" : "Hide"}</button></div>` : ""}
      <div class="acts"><details class="logbox" ${logged?"open":""}>
        <summary>${logged ? `<span class="logged">\u2713 ${km2(state.km[id].km)} km logged</span>` : "Log run"}</summary>
        <div class="logrow"><span>Distance</span>
          <input type="number" step="0.01" min="0" max="80" inputmode="decimal" data-km="${id}" value="${logged ? km2(state.km[id].km) : ""}" placeholder="0.00" aria-label="Distance in km">
          <span class="unit">km</span>
        </div>
      </details>${shareBtn(id)}</div></div>`;
}

/* ============================ FOUNDATION PHASE ============================
   Fills the weeks before a 16-week plan when the race is more than 16 weeks away.
   Volume grows from the athlete's own logs: minutes, longest non-stop run (beginners) and feel.
   - All runs done and all felt Easy → +10% next loaded week. All done, none Hard → +5%.
     Any Hard, or runs missed → same as last loaded week. Weeks not reached yet are estimates (+10%).
   - Every 4th week is easier (about 20% less) and carries the 12-minute check.
   - Last Foundation week: the 6-minute test (under "Before you start") replaces Run 3.
   Kept outside the plan's sessions: ticks in state.ftick, logs in state.flog, checks in state.fchk. */
const RW_LADDER = [1,2,3,4,5,6,8,10,12,15,20,25,30];
const FND_WHY = {
  rw: "Walk breaks let your legs adapt while your heart and lungs get the work.",
  easy: "If you can talk in full sentences, you're building your engine without wearing yourself down.",
  long: "Time on your feet matters more than speed right now.",
  fart: "A little speed keeps your legs quick without the cost of a hard session.",
  check: "Same test, same route, every 4 weeks. Going further for the same effort is your fitness improving.",
  easier: "This week is easier on purpose. It's when your body absorbs the last three weeks.",
  strength: "Also this week: 2 short strength sessions (legs and core). Stronger legs handle more running with fewer niggles."
};
const FEELS = [["easy","Easy"],["ok","OK"],["hard","Hard"]];
const WEEK_MS = 7*24*3600*1000;
const r5 = v => Math.max(10, Math.round(v/5)*5);
function fnd(){ return state.custom && state.custom.fnd && state.custom.fnd.weeks > 0 ? state.custom.fnd : null; }
function fndMonday(k){ return addDays(parseISO(fnd().from), (k-1)*7); }
// Calendar Foundation week for today: 0 before it starts, weeks+1 once the main plan has started.
function fndWeekNow(){ const f = fnd(); if(!f) return 0; return Math.round((mondayOf(new Date()) - mondayOf(parseISO(f.from))) / WEEK_MS) + 1; }
const fid = (k, n) => `f${k}_${n}`;
function bestNonStop(){ let b = 0; Object.values(state.flog || {}).forEach(l => { const v = Number(l.ns)||0; if(v > b) b = v; }); return b; }
// How a finished (or not) Foundation week went: easy | ok | hard | missed | future
function fndResult(k, now){
  const ids = [1,2,3].map(n => fid(k,n)).filter(id => fndHasRun(k, id));
  const ft = state.ftick || {}, logs = state.flog || {};
  if(!ids.every(id => ft[id])) return k < now ? "missed" : "future";
  // the 12-minute check has no feel rating, so only the runs count here
  const runIds = ids.filter(id => !((k === 1 || k % 4 === 0) && id === fid(k,1)));
  const feels = runIds.map(id => (logs[id] || {}).feel).filter(Boolean);
  if(feels.includes("hard")) return "hard";
  return feels.length === runIds.length && feels.every(f => f === "easy") ? "easy" : "ok";
}
function fndHasRun(k, id){ return !(k === fnd().weeks && id === fid(k,3)); }   // last week: Run 3 is the 6-min test
const FND_HOW = {easy:"Last week felt easy, so +10%.", ok:"Last week was OK, so +5%.", hard:"Last week had a hard run, so the same again.",
  missed:"Runs were missed last week, so the same again.", future:"Estimate: assumes your runs feel easy. It updates as you log them."};
// Weekly minutes for every Foundation week, set from the logs.
function fndSchedule(){
  const f = fnd(); if(!f) return [];
  const base = f.track === "b" ? 60 : 90, cap = f.track === "b" ? 135 : 180;
  const out = [], now = fndWeekNow(); let L = base;
  for(let k = 1; k <= f.weeks; k++){
    const easier = k % 4 === 0;
    let how = k === 1 ? "Your starting week." : "";
    if(k > 1 && !easier){
      const p = (k-1) % 4 === 0 ? k-2 : k-1;       // the last loaded week before this one
      const res = fndResult(p, now);
      L = Math.min(cap, L * ({easy:1.10, ok:1.05, hard:1, missed:1, future:1.10}[res]));
      how = FND_HOW[res];
    }
    out.push({k, easier, total: easier ? Math.round(L*0.8) : Math.round(L), how: easier ? FND_WHY.easier : how});
  }
  return out;
}
function rwWork(m, ns, own){
  const r = RW_LADDER.find(x => x > ns) || 30;
  if(r >= m) return `${m} min continuous`;
  if(own) return `${m} min run/walk, your own mix (try ${r} min runs)`;
  return `${Math.max(2, Math.round(m/(r+1)))} × (${r} min run + 1 min walk)`;
}
function fndSessions(wk){
  const f = fnd(), k = wk.k, T = wk.total, b = f.track === "b", ns = bestNonStop();
  const m1 = r5(T*0.3), m2 = r5(T*0.3), m3 = r5(T*0.4);
  const check = (k === 1 || wk.easier) && k !== f.weeks;
  const S = [];
  if(check) S.push({id:fid(k,1), title:"12-minute check", work:"10 min easy warm-up, then the 12-minute check", check:true, why:FND_WHY.check});
  else if(b) S.push({id:fid(k,1), title:"Run/walk", work:rwWork(m1, ns), why:FND_WHY.rw});
  else S.push({id:fid(k,1), title: k % 2 ? "Fartlek" : "Hills", work: k % 2 ? `${m1} min easy with 6 × 1 min a little quicker (RPE 5)` : `${m1} min easy with 6 × 30 sec up a gentle hill, walk down`, why:FND_WHY.fart});
  S.push(b ? {id:fid(k,2), title:"Easy run/walk", work:rwWork(m2, ns), why:FND_WHY.easy}
           : {id:fid(k,2), title:"Easy", work:`${m2} min continuous + 6 × 20 sec strides`, stridesAfter:true, why:FND_WHY.easy});
  if(k !== f.weeks) S.push(b ? {id:fid(k,3), title:"Longer easy", work:rwWork(m3, ns, true), why:FND_WHY.long}
                             : {id:fid(k,3), title:"Longer easy", work:`${m3} min continuous`, why:FND_WHY.long});
  return S;
}
function fndCheckHtml(s){
  const c = state.fchk || {ver:"", res:{}}, k = +s.id.slice(1, s.id.indexOf("_"));
  const ver = c.ver || (fnd().track === "m" ? "best" : "steady");
  const mine = c.res && c.res[k];
  const prev = Object.keys(c.res || {}).map(Number).filter(x => x < k && c.res[x].ver === ver).sort((a,b) => b-a)[0];
  const diff = mine && prev ? mine.m - c.res[prev].m : null;
  return `<div class="fchk">
    <fieldset><legend>Which version?</legend>
      <label><input type="radio" name="fchkver${k}" value="steady" ${ver==="steady"?"checked":""}> <span><b>Steady 12</b>${fnd().track==="b"?" (suggested)":""}<br><small>About 6/10 effort, you can talk in short sentences. Run/walk is fine.</small></span></label>
      <label><input type="radio" name="fchkver${k}" value="best" ${ver==="best"?"checked":""}> <span><b>Best-effort 12</b>${fnd().track==="m"?" (suggested)":""}<br><small>As far as you can in 12 minutes. Only if you can already run 20–30 min non-stop. Stop if you feel dizzy or get chest pain.</small></span></label>
    </fieldset>
    <label class="fchkin">Distance in the 12 minutes (metres)
      <input type="number" inputmode="numeric" min="300" max="5000" data-fchk="${k}" value="${mine ? mine.m : ""}" placeholder="e.g. 1500"></label>
    ${diff != null ? `<p class="fchkres${diff >= 0 ? " up" : ""}">${diff >= 0 ? "+" : "−"}${Math.abs(diff)} m since Week F${prev}${diff > 0 ? " at the same effort." : "."}</p>` : ""}
    <p class="hint">Use the same route or track and the same version each time. Switching version starts a new baseline.</p>
  </div>`;
}
function fndParts(hr){
  const f = fnd(); if(!f) return [];
  const now = fndWeekNow(), sched = fndSchedule(), b = f.track === "b";
  const ft = state.ftick || {}, logs = state.flog || {};
  const parts = [{id:"fndhead", html:`<div id="fndhead" class="fndhead${viewWeek.startsWith("wkf")?" sel":""}"><h2>Foundation</h2><p>${f.weeks} week${f.weeks===1?"":"s"} to build your base before the race block starts on ${fmtDay(parseISO(state.custom.start))}. ${b ? "Run/walk, building to 30 minutes non-stop." : "Easy running plus one light fartlek or hill session."}</p></div>`}];
  sched.forEach(wk => {
    const k = wk.k, S = fndSessions(wk), d = S.filter(s => ft[s.id]).length;
    let html = `<section class="week fnd${k===now?" now":""}${viewWeek==="wkf"+k?" sel":""}" id="wkf${k}"><h2>Week F${k}<span class="phase">${wk.easier ? "Easier week" : "Foundation"}</span>${k===now ? `<span class="nowtag">This week</span>` : ""}<span class="wpct">${Math.round(d/S.length*100)}%</span></h2>
      <p class="fndmeta">${fmtDay(fndMonday(k))} – ${fmtDay(addDays(fndMonday(k),6))} · about ${wk.total} min running · ${esc(wk.how)}</p>
      <p class="fndstr">${esc(FND_WHY.strength)}</p>`;
    S.forEach(s => {
      const id = s.id, checked = !!ft[id], lg = logs[id] || {}, min = checked && !openDone.has(id);
      const paceHtml = `<span class="pill hr">Zone 2</span>` + (hr ? `<b>${hr.text}</b><span>Heart rate</span>` : `<span>Enter your age</span>`);
      html += `<div class="sess${checked?" done":""}${min?" min":""}${s.check?" test":""}">
        <input type="checkbox" id="${id}" ${checked?"checked":""} aria-label="Mark week F${k} ${esc(s.title)} done">
        <label class="what" for="${id}"><div class="run">Run F${k}.${id.slice(-1)}</div><div class="title">${esc(s.title)}</div>
          <div class="work">${s.stridesAfter ? esc(s.work).replace(" + ", "<br>+ ") : esc(s.work)}</div></label>
        <div class="pace">${s.check ? "" : paceHtml}</div>
        <div class="info"><div class="note why"><b>Why:</b> ${esc(s.why)}</div></div>
        ${checked ? `<div class="mini">${miniDone(id, lg.min ? `${lg.min} min${lg.feel ? " · " + FEELS.find(x => x[0]===lg.feel)[1] : ""}` : "")}<button type="button" class="more" data-more="${id}" aria-expanded="${!min}">${min ? "Details" : "Hide"}</button></div>` : ""}
        ${s.check ? fndCheckHtml(s) + `<div class="acts">${shareBtn(id)}</div>` : `<div class="acts"><details class="logbox" ${lg.min ? "open" : ""}>
          <summary>${lg.min ? `<span class="logged">✓ ${lg.min} min logged</span>` : "Log run"}</summary>
          <div class="logrow"><span>Time</span><input type="number" min="1" max="300" inputmode="numeric" data-fmin="${id}" value="${lg.min || ""}" placeholder="0" aria-label="Minutes"><span class="unit">min</span></div>
          ${b ? `<div class="logrow"><span>Longest non-stop run</span><input type="number" min="0" max="300" inputmode="numeric" data-fns="${id}" value="${lg.ns || ""}" placeholder="0" aria-label="Longest non-stop run in minutes"><span class="unit">min</span></div>` : ""}
          <div class="feelrow" role="group" aria-label="How did it feel?"><span class="unit">How did it feel?</span>${FEELS.map(([v,l]) => `<button type="button" class="feel${lg.feel===v?" on":""}" data-feel="${v}" data-fid="${id}" aria-pressed="${lg.feel===v}">${l}</button>`).join("")}</div>
        </details>${s.stridesAfter ? `<details class="howto"><summary>How to do strides</summary><ul>${STRIDES_HOW.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}${shareBtn(id)}</div>`}</div>`;
    });
    if(k === f.weeks) html += `<p class="fndlast">Run 3 this week is your <b>6-minute test</b>. Tick it under Test. It sets your paces for the race block.</p><button type="button" class="btn ghost" data-week="wk0">Go to the test</button>`;
    parts.push({id:"wkf"+k, html: html + extrasHtml("f"+k, null) + `</section>`});
  });
  return parts;
}

/* ============================ ADD A RUN (extras) ============================
   Optional extra sessions, always available. Easy Zone 2 run by default; bike or rower, or a ruck walk.
   Stored per plan week in state.extra["w9"] / state.extra["f3"]. Never counted toward completion %. */
const XTYPES = {run:"Easy Zone 2 run", bike:"Bike or rower, Zone 2", ruck:"Ruck walk, Zone 2"};
const XCAP_MIN = 90;   // soft warning: more than this many extra minutes in a week
function extrasOf(key){ return (state.extra && state.extra[key]) || []; }
function extrasHtml(key, w){
  const xs = extrasOf(key), mins = xs.reduce((a,x) => a + (Number(x.min)||0), 0);
  const deload = w && PHASES[w] === "Deload", race = w && w === PROG.weeks;
  const warn = deload ? "Deload week: extras aren’t needed. Let your body absorb the work."
             : race ? "Race week: keep extras out so you’re fresh."
             : (mins > XCAP_MIN || xs.length >= 3) ? "You’re adding a lot this week. Keep extras easy, and drop one if your legs feel flat for Speed." : "";
  return `<div class="extras">
    ${xs.map((x,j) => `<div class="xrow"><span><b>Extra · ${esc(XTYPES[x.t] || x.t)}</b><br><small>${x.min} min${x.km ? " · " + km2(x.km) + " km" : ""}${x.feel ? " · " + FEELS.find(f => f[0]===x.feel)[1] : ""}</small></span><button type="button" class="more" data-delx="${key}" data-j="${j}" aria-label="Remove this extra">Remove</button></div>`).join("")}
    ${warn ? `<p class="xwarn">${warn}</p>` : ""}
    <button type="button" class="btn addrun" data-addrun="${key}">Add a run</button>
  </div>`;
}
let arKey = "", arFeel = "";
function openAddRun(key){
  arKey = key; arFeel = "";
  const w = key[0] === "w" ? +key.slice(1) : null, b = w && PROG.bonus && PROG.bonus[w];
  $("arTitle").textContent = `Add a run · Week ${key[0]==="f" ? "F" + key.slice(1) : key.slice(1)}`;
  $("arSuggest").textContent = b ? `Suggested this week: ${b.work.replace(" continuous","")} easy Zone 2.` : "Easy Zone 2 by heart rate, no pace.";
  document.querySelector('input[name="artype"][value="run"]').checked = true;
  $("arMin").value = ""; $("arKm").value = ""; $("arMsg").textContent = "";
  document.querySelectorAll("#arFeel .feel").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed","false"); });
  arTypeChanged();
  $("arModal").hidden = false; $("arMin").focus();
}
function arTypeChanged(){
  const t = (document.querySelector('input[name="artype"]:checked') || {}).value || "run";
  $("arKmWrap").hidden = t === "bike";
  $("arRuck").hidden = t !== "ruck";
}

/* ============================ DAY DONE ============================
   Every tick keeps the day the run was done, separate from the plan week it belongs to.
   Ticks from before 29 Dec 2026 only have a day if a distance or time was logged. */
const today = () => toISO(new Date());
const dayMap = id => id[0] === "f" ? state.fon : state.on;
function runDate(id){
  const l = id[0] === "f" ? (state.flog || {})[id] : state.km[id];
  return dayMap(id)[id] || (l && l.on) || "";
}
function setRunDate(id, iso){
  dayMap(id)[id] = iso;
  if(id[0] === "f"){ const l = (state.flog || {})[id]; if(l && l.on) l.on = iso; }
  else if(state.km[id]) state.km[id].on = iso;
}
function dayWord(iso){
  if(!iso) return "";
  if(iso === today()) return "Today";
  if(iso === toISO(addDays(new Date(), -1))) return "Yesterday";
  return WEEKDAY_FMT.format(parseISO(iso));
}
function miniDone(id, amount){
  const d = dayWord(runDate(id));
  return (amount || d ? `<span class="minikm">${amount}${d ? `<small>${esc(d)}</small>` : ""}</span>` : "") +
    `<button type="button" class="more daybtn" data-day="${id}">${d ? esc(d) + " \u00b7 change day" : "Add the day"}</button>`;
}
let dayId = "";
function openDay(id){
  dayId = id;
  $("dayTitle").textContent = `When did you do ${id === "s0" ? "your 6-min test" : tickName(id)}?`;
  $("dayPick").max = today(); $("dayPick").value = runDate(id) || ""; $("dayMsg").textContent = "";
  $("dayModal").hidden = false; $("dayToday").focus();
}
function saveDay(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){ $("dayMsg").textContent = "Pick a day first."; return; }
  if(iso > today()){ $("dayMsg").textContent = "That day hasn\u2019t happened yet."; return; }
  setRunDate(dayId, iso); save(state); $("dayModal").hidden = true;
  render(); updateStrip(); queueSync(); toast(`Saved: ${dayWord(iso)}`);
}
$("dayToday").addEventListener("click", ()=> saveDay(today()));
$("dayYest").addEventListener("click", ()=> saveDay(toISO(addDays(new Date(), -1))));
$("daySave").addEventListener("click", ()=> saveDay($("dayPick").value));
$("dayCancel").addEventListener("click", ()=>{ $("dayModal").hidden = true; });
$("program").addEventListener("click", e=>{ const b = e.target.closest("[data-day]"); if(b) openDay(b.dataset.day); });
$("toastDay").addEventListener("click", ()=>{ const id = $("toastDay").dataset.day; hideToast(); if(id) openDay(id); });

/* ============================ CARRIED-OVER RUNS ============================
   A run left from last week can be done until this Sunday: one a week, picked by the athlete.
   A missed test always comes along, until it's done or its distance is entered. Nothing carries into the last week.
   The run keeps its own plan week; only where it shows and the day it was done change. */
const weekWord = w => w === 0 ? "before Week 1" : "Week " + w;
const isHard = s => !!(s.test || s.racePace || s.halfSim || s.zone === "vo2" || s.zone === "lt");
function carryWeek(){ const pw = planWeekNow(); return pw && pw >= 1 && pw < PROG.weeks ? pw : 0; }
const testField = s => s.w === 0 ? "test" : s.w === PROG.retest ? "retest" : "retest2";
// The latest earlier test, if it's still to do and this week doesn't have its own.
function carriedTest(){
  const pw = carryWeek(), at = pw ? carriedTestId(pw) : -1;
  if(at < 0) return -1;
  const s = PROGRAM[at], id = "s"+at;
  if(s.w < joinWeek() && valid(latest6())) return -1;   // joined partway with a result already in
  if(state.ticks[id]) return runInWeek(id, 0) && state.carry["t"+pw] === id ? at : -1;
  return valid(parseFloat(state[testField(s)])) ? -1 : at;
}
function runInWeek(id, off){ const d = runDate(id); if(!d) return false; const w = weekWindow(off), x = parseISO(d); return x >= w.start && x < w.end; }
// Index of the test on offer this week, ticked or not (used as it's being ticked).
function carriedTestId(pw){ let at = -1; if(!PROGRAM.some(s => s.test && s.w === pw)) PROGRAM.forEach((s,i) => { if(s.test && s.w < pw) at = i; }); return at; }
// The run the athlete chose to bring into this week.
function carriedRun(){
  const pw = carryWeek(), id = pw && state.carry[pw]; if(!id) return -1;
  const i = +id.slice(1), s = PROGRAM[i];
  if(!s || s.w !== pw-1 || s.test) return -1;
  return state.ticks[id] && !runInWeek(id, 0) ? -1 : i;   // really done last week: it goes home and frees the slot
}
function carriedHere(i){ return i === carriedRun() || i === carriedTest(); }
// Last week's runs still on offer. Empty once one has been picked, or one was done late this week.
function carryChoices(){
  const pw = carryWeek(); if(!pw || carriedRun() >= 0) return [];
  const last = PROGRAM.map((s,i) => ({s, i, id:"s"+i})).filter(x => x.s.w === pw-1 && x.s.w > 0 && !x.s.test);
  if(last.some(x => state.ticks[x.id] && runInWeek(x.id, 0))) return [];
  return last.filter(x => !state.ticks[x.id] && !state.skip[x.id]);
}
function carryTip(s){
  if(s.test) return "Do this before your next Speed run, so your paces are right.";
  if(PHASES[carryWeek()] === "Deload" && isHard(s)) return "This is your easier week. Only do this one if you feel fresh.";
  return isHard(s) ? "Leave an easy day between this and your next hard run." : "This is an easy one. Fit it between your harder runs.";
}
function carryHtml(hr){
  const t = carriedTest(), c = carriedRun(), list = carryChoices();
  let h = "";
  if(t >= 0) h += sessHtml(PROGRAM[t], t, hr, true);
  if(c >= 0) h += sessHtml(PROGRAM[c], c, hr, true);
  if(!list.length) return h;
  const one = list.length === 1, w = list[0].s.w;
  return h + `<div class="carry noprint" id="carryBox"><b>${one ? "1 run" : list.length + " runs"} left from Week ${w}</b>
    <p>${one ? `Do it by Sunday and Week ${w} is complete.` : "Pick one to bring into this week. Leave the rest."}${PHASES[w+1] === "Deload" ? " It\u2019s your easier week, so skipping is fine too." : ""}</p>
    ${list.map(x => `<div class="crow"><span><small>${esc(runLabel(x.s))} \u00b7 ${esc(x.s.title)}</small><b>${esc(x.s.work)}</b></span><button type="button" class="btn" data-carry="${x.id}" aria-label="Do ${esc(runLabel(x.s))} this week">Do it this week</button></div>`).join("")}
    <button type="button" class="btn ghost" data-skiprun="1">${one ? "Skip it" : "Skip them all"}</button></div>`;
}
// What stays behind in the run's own week while it's showing in this one.
function movedHtml(s, i){
  return `<div class="moved noprint"><span>${esc(runLabel(s))} \u00b7 ${esc(s.title)}<small>${state.ticks["s"+i] ? "Done " + esc(dayWord(runDate("s"+i)).replace(/^[TY](?=oday|ester)/, c => c.toLowerCase())) : "Moved to this week"}</small></span><button type="button" class="more" data-week="wk${carryWeek()}">Show</button></div>`;
}
$("program").addEventListener("click", e=>{
  const pw = carryWeek(), c = e.target.closest("[data-carry]"), k = e.target.closest("[data-skiprun]"), u = e.target.closest("[data-uncarry]");
  if(!c && !k && !u) return;
  const was = {skip: {...state.skip}, carry: {...state.carry}};
  let msg = "";
  if(c){ state.carry[pw] = c.dataset.carry; msg = `${tickName(c.dataset.carry)} added to this week`; }
  if(k){ const l = carryChoices(); l.forEach(x => { state.skip[x.id] = true; }); msg = l.length === 1 ? `${tickName(l[0].id)} skipped` : `${l.length} runs skipped`; }
  if(u){ delete state.carry[pw]; state.skip[u.dataset.uncarry] = true; msg = `${tickName(u.dataset.uncarry)} skipped`; }
  const done = ()=>{ save(state); render(); updateStrip(); queueSync(); };
  done(); toast(msg, ()=>{ state.skip = was.skip; state.carry = was.carry; done(); });
});

/* ============================ REAL TIME: where the athlete should be ============================ */
function planWeekNow(){ if(!hasPlan()) return null; return Math.round((mondayOf(new Date()) - mondayOf(parseISO(state.custom.start))) / WEEK_MS) + 1; }
function phaseCue(w){
  const ph = PHASES[w] || "", next = PHASES[w+1] || "";
  if(w === PROG.weeks) return "Race week: keep it light and fresh. No extras.";
  if(w === PROG.repeat) return `This is your spare week, a repeat of Week ${w-1}. Legs flat? Treat it as an easier week.`;
  if(ph === "Deload") return "Deload week: shorter and easier on purpose. Skip extras.";
  if(w === PROG.retest || w === PROG.retest2) return "Retest at the end of this week. It updates your paces.";
  if(/race/i.test(ph)) return "Race-pace week. Practise running at your race pace.";
  if(next === "Deload") return "Next week is a deload. Push this week, then ease off.";
  if(ph === "Build") return "Build week: the work gets harder. Hit your paces and keep Zone 2 runs easy.";
  if(ph === "Base") return "Base week: build the habit. Keep the easy runs easy.";
  return ph ? `${ph} week.` : "";
}
function nextMilestone(pw){
  const f = fnd(), fk = fndWeekNow();
  if(f && fk <= f.weeks){
    if(f.track === "b"){ const ns = bestNonStop();
      if(ns < 20) return `20 min non-stop in Zone 2 · best so far ${ns} min`;
      if(ns < 30) return `30 min non-stop · best so far ${ns} min`; }
    return `6-minute test · week of ${fmtDay(fndMonday(f.weeks))}`;
  }
  const t = (field, w) => w && pw <= w && !state[field] ? `Week ${w} retest · ${w - pw === 0 ? "this week" : "in " + (w - pw) + " week" + (w - pw === 1 ? "" : "s")}` : "";
  const nx = (pw < 1 && !state.test) ? "6-minute test · before Week 1" : t("retest", PROG.retest) || t("retest2", PROG.retest2);
  if(nx) return nx;
  const toGo = PROG.weeks - pw;
  return `Race day · ${fmtDay(parseISO(state.custom.race))}${toGo > 0 ? " · " + toGo + " week" + (toGo === 1 ? "" : "s") + " to go" : ""}`;
}
let lastPlanNow = {head:"", status:""};
function renderPlanNow(){
  const box = $("planNow"); if(!box) return;
  const pw = planWeekNow();
  if(pw == null){ box.hidden = true; $("milestone").hidden = true; return; }
  box.hidden = false;
  const f = fnd(), fk = fndWeekNow();
  let head = "", status = "", cue = "", onCard = false;   // onCard: the week already shows it, so don't say it twice
  if(f && fk >= 1 && fk <= f.weeks){
    const sched = fndSchedule()[fk-1];
    head = `Foundation week F${fk} of ${f.weeks}`;
    cue = sched.easier ? FND_WHY.easier : `About ${sched.total} min of easy running this week.`;
    const miss = fk > 1 ? fndSessions(fndSchedule()[fk-2]).filter(s => !(state.ftick||{})[s.id]).length : 0;
    status = miss ? `${miss} run${miss===1?"":"s"} from last week not ticked. Don’t double up: carry on with this week.` : "On track.";
  } else if(pw < 1){
    const f0 = f && fk < 1;
    head = f0 ? `Foundation starts ${fmtDay(parseISO(f.from))}` : `Week 1 starts ${fmtDay(parseISO(state.custom.start))}`;
    cue = f0 ? "Start with your 12-minute check." : "Do your 6-minute test this week (Before you start).";
  } else if(pw < joinWeek()){
    head = `You start at Week ${joinWeek()} on ${fmtDay(addDays(parseISO(state.custom.start), (joinWeek()-1)*7))}`;
    cue = `${head}. ${valid(latest6()) ? "Keep this week easy." : "Use this week for your 6-min test."}`;
  } else if(pw > PROG.weeks){
    head = "Plan finished"; cue = "Race done? Build your next plan with a new race date.";
  } else {
    head = `Week ${pw} of ${PROG.weeks} · ${PHASES[pw] || ""}`;
    cue = phaseCue(pw);
    let behind = 0, open = 0, ahead = 0;
    PROGRAM.forEach((s,i) => {
      const t = state.ticks["s"+i];
      if(s.w < pw && s.w >= joinWeek() && !t && !s.test){ behind++; if(!state.skip["s"+i] && s.w < pw-1) open++; }
      if(s.w > pw && t) ahead++;
    });
    const ct = carriedTest(), testDue = ct >= 0 && !state.ticks["s"+ct], cr = carriedRun(), offer = carryChoices().length;
    status = testDue ? "Your test is still to do. Do it before this week\u2019s Speed run so your paces are right."
           : pw === PROG.weeks && behind ? "Leave any missed runs behind now. Stay fresh for the last week."
           : behind >= 3 ? `You\u2019re about a week behind (${behind} runs not ticked). Don\u2019t cram: start this week\u2019s runs and bring over one at most. Missed more than a week? Check in with your coach.`
           : cr >= 0 && !state.ticks["s"+cr] ? `${runLabel(PROGRAM[cr])} carried over into this week.`
           : offer ? `${offer} run${offer===1?"":"s"} left from last week. One can be done this week.`
           : open ? `${open} run${open===1?"":"s"} from earlier weeks not ticked. Leave ${open===1?"it":"them"} and carry on with this week.`
           : ahead ? "You\u2019re ahead of the calendar. That\u2019s fine, but don\u2019t skip the easier weeks." : "On track.";
    onCard = testDue || (behind < 3 && pw < PROG.weeks && (offer > 0 || (cr >= 0 && !state.ticks["s"+cr])));
  }
  lastPlanNow = {head, status};
  $("milestone").hidden = false;
  $("milestone").innerHTML = `<small>Next milestone</small>${esc(nextMilestone(pw))}`;
  const cw = calendarWeek(), here = !cw || viewWeek === cw;
  box.innerHTML = here
    ? `${cw ? "" : `<p class="pn-cue"><b>${esc(head)}.</b> ${esc(cue)}</p>`}${cw && cue ? `<p class="pn-cue">${esc(cue)}</p>` : ""}${status && !onCard && !/On track/.test(status) ? `<p class="pn-status">${esc(status)}${/ahead of the calendar|week behind/.test(status) && weekMove(/ahead/.test(status) ? 1 : -1) ? ` <button type="button" class="clink" data-tab="setup" data-focus="nowSel">Change my week</button>` : ""}</p>` : ""}`
    : `<button type="button" class="btn ghost" data-week="${cw}">Back to this week</button>`;
}

/* ============================ CONFIRM ============================
   askConfirm("Clear ticks?", "Clear", "Cancel") resolves true or false. Escape or a tap outside cancels.
*/
let cfDone = null;
function askConfirm(message, yes, no, alt){   // alt: an optional third button, which resolves "alt"
  $("cfMsg").textContent = message;
  $("cfAlt").hidden = !alt; $("cfAlt").textContent = alt || "";
  $("cfYes").textContent = yes || "Yes";
  $("cfNo").textContent = no || "Cancel";
  $("cfModal").hidden = false;
  $("cfNo").focus();
  return new Promise(res => { cfDone = res; });
}
function cfClose(answer){ $("cfModal").hidden = true; const f = cfDone; cfDone = null; if(f) f(answer); }
$("cfYes").addEventListener("click", ()=> cfClose(true));
$("cfNo").addEventListener("click", ()=> cfClose(false));
$("cfAlt").addEventListener("click", ()=> cfClose("alt"));
$("cfModal").addEventListener("click", e=>{ if(e.target === $("cfModal")) cfClose(false); });
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && !$("cfModal").hidden) cfClose(false); });

/* ============================ EVENTS ============================ */
["input","change"].forEach(t => $("program").addEventListener(t, e => { const w = e.target.closest(".week"); if(w) drawn.set(w.id, ""); }, true));
["name","age","email","test","retest","retest2","test1"].forEach(k=>{
  $(k).value = state[k]||"";
  $(k).addEventListener("input", e=>{ state[k]=e.target.value.trim(); save(state); if(k !== "name" && k !== "email") render(); updateSummaries(); if(typeof updateCalHints==="function") updateCalHints(); if(k === "test1") queueSync(); });
});
["test","retest","retest2"].forEach(k=> $(k).addEventListener("change", async ()=>{
  const v = parseFloat(state[k]), all = ["test","retest","retest2"], prev = all.slice(0, all.indexOf(k)).reverse().map(x => parseFloat(state[x])).concat(lastOf(state.hist || {})).find(valid);
  if(valid(v) && prev && Math.abs(v/prev - 1) > .25 && !(await askConfirm(`Is ${v} m right?\nIt\u2019s ${Math.round(Math.abs(v/prev - 1)*100)}% ${v > prev ? "further" : "less"} than your last test (${prev} m).`, "Yes, that\u2019s right", "Fix it"))){
    state[k] = ""; $(k).value = ""; save(state); render(); updateStrip(); $(k).focus(); return;
  }
  const i = PROGRAM.findIndex(s => s.test && s.w < PROG.weeks && testField(s) === k), id = "s"+i;
  if(i < 0 || state.ticks[id] || !valid(parseFloat(state[k]))) return;
  state.ticks[id] = true; markDay(id, true); save(state); render(); updateStrip(); queueSync();
  toast(`${PROGRAM[i].w ? tickName(id) : "6-min test"} ticked, done ${dayWord(runDate(id)).replace(/^[TY](?=oday|ester)/, c => c.toLowerCase())}`, null, 8000, id);
}));
// Offers to correct a mistyped email ending, such as gmail.con.
async function checkMail(){
  const fix = String(state.email || "").trim().replace(/\.(con|cmo|cpm|vom|comm|ocm|xom)$/i, ".com").replace(/@(gmial|gmai|gamil|gnail)\.com$/i, "@gmail.com");
  if(fix === state.email || !(await askConfirm(`Did you mean ${fix}?`, "Yes, fix it", "No, keep mine"))) return;
  state.email = fix; $("email").value = fix; save(state); updateSummaries(); queueSync();
}
$("email").addEventListener("change", checkMail);
["restHr","peakHr"].forEach(k=>{
  $(k).value = state[k]||"";
  $(k).addEventListener("input", e=>{ state[k]=e.target.value.trim(); save(state); renderHr(); render(); updateSummaries(); });
});
/* Goal and last-race times come from pickers: the iPhone number pad has no colon, so a typed time could never be right.
   Still saved as "h:mm" and "mm:ss". A goal typed earlier without the colon (115) is read as 1:15. */
if(/^[0-3][0-5]\d$/.test(state.race.fin || "")){ state.race.fin = state.race.fin[0] + ":" + state.race.fin.slice(1); save(state); }
if(/^\d\d[0-5]\d$/.test(state.race.run || "")){ state.race.run = state.race.run.slice(0,2) + ":" + state.race.run.slice(2); save(state); }
// Each time: its saved field and its pickers, largest unit first.
const RACE_TIMES = {
  last:[["raceLH",0,3,"h"],["raceLM",0,59,"min"],["raceLS",0,59,"sec"]],
  run:[["raceRM",15,99,"min"],["raceRS",0,59,"sec"]],
  rox:[["raceXM",1,30,"min"],["raceXS",0,59,"sec"]],
  fin:[["raceH",0,3,"h"],["raceM",0,59,"min"]],
  stn:[["raceSM",3,180,"min"],["raceSS",0,59,"sec"]]
};
const two = v => String(v || 0).padStart(2, "0");
Object.entries(RACE_TIMES).forEach(([k, parts])=>{
  const vals = String(state.race[k] || "").split(":");
  parts.forEach(([id, lo, hi], i)=>{
    let o = `<option value="">\u2013</option>`;   // the unit (h, min, sec) always shows beside the number, so the list is numbers only
    for(let v = lo; v <= hi; v++) o += `<option value="${v}">${i ? two(v) : v}</option>`;
    $(id).innerHTML = o;
    if(vals.length === parts.length && vals[i] !== "") $(id).value = String(+vals[i]);
  });
});
function raceChanged(e){
  const hit = Object.entries(RACE_TIMES).find(([, parts]) => parts.some(p => p[0] === e.target.id)); if(!hit) return;
  const [k, parts] = hit, els = parts.map(p => $(p[0]));
  // choosing the blank in any part of a time clears that time; the first pick fills the smaller parts with 0
  if(e.target.value === "") els.forEach(x => { x.value = ""; });
  else els.forEach((x, i) => { if(x.value === "" && (i || parts[i][1] === 0)) x.value = "0"; });
  if(k !== "fin" && k !== "stn") state.race.stn = "";   // a different last race starts from its own station time
  state.race[k] = els[0].value === "" ? "" : els.map((x, i) => i ? two(x.value) : x.value).join(":");
  save(state); render(); queueSync();
}
$("racePanel").addEventListener("change", raceChanged);
$("stnReset").addEventListener("click", ()=>{ state.race.stn = ""; save(state); render(); queueSync(); $("raceSM").focus({preventScroll:true}); });
// Someone opening the app for the first time has nothing to catch up on.
if(state.news === undefined && !state.unlocked){ state.news = NEWS[0].id; save(state); }
paintNews();
$("hrDevices").addEventListener("click", e=>{
  const d = e.target.dataset && e.target.dataset.dev; if(!d) return;
  document.querySelectorAll("#hrDevices button").forEach(b=>{ const on = b.dataset.dev===d; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  document.querySelectorAll(".hrdev").forEach(p=>{ p.hidden = p.dataset.dev !== d; });
});
document.querySelectorAll('input[name="maf"]').forEach(r=>{
  r.checked = r.value === String(state.maf);
  r.addEventListener("change", ()=>{ state.maf = r.value; save(state); render(); setTimeout(()=>{ $("mafBox").open = false; }, 250); });
});
$("program").addEventListener("change", async e=>{
  if(e.target.type!=="checkbox" || !e.target.id) return;
  if(!e.target.checked){
    // unticking: keep it ticked until the athlete confirms, in case it was a slip
    const box = e.target, isB = box.id[0] === "b", isF = box.id[0] === "f", s = isB || isF ? null : PROGRAM[+box.id.slice(1)];
    box.checked = true;
    const what = isF ? `Week ${box.id.slice(1).replace("_", " run ").replace(/^/, "F")}` : isB ? `the Week ${box.id.slice(1)} bonus run` : !s ? "this session" : s.w === 0 ? "the 6-min test" : `Week ${s.w} ${s.run}`;
    const kept = state.km[box.id] ? "\nYour logged distance stays saved." : "";
    if(!(await askConfirm(`Untick ${what}?${kept}`, "Untick", "Keep it ticked"))) return;
    box.checked = false;
  }
  if(e.target.id[0] === "f"){ (state.ftick || (state.ftick = {}))[e.target.id] = e.target.checked; }
  else state.ticks[e.target.id] = e.target.checked;
  const id = e.target.id, on = e.target.checked, wasDay = dayMap(id)[id], wasSkip = state.skip[id];
  markDay(id, on);
  save(state);
  openDone.delete(id);
  renderRow(id); queueSync();
  if(on) toast(`${tickName(id)} done ${dayWord(runDate(id)).replace(/^[TY](?=oday|ester)/, c => c.toLowerCase())}`, ()=>{
    if(id[0] === "f") state.ftick[id] = false; else state.ticks[id] = false;
    markDay(id, false); if(wasDay) dayMap(id)[id] = wasDay; if(wasSkip) state.skip[id] = true;
    save(state); renderRow(id); queueSync();
  }, 8000, id);
  else hideToast();
});
// Ticked: keep a day already logged with the distance or time, otherwise today. Unticked: forget the day.
function markDay(id, on){
  if(!on){ delete dayMap(id)[id]; return; }
  dayMap(id)[id] = runDate(id) || today();
  const pw = carryWeek();
  if(id[0] === "s"){ delete state.skip[id]; if(pw && +id.slice(1) === carriedTestId(pw) && viewWeek === "wk"+pw) state.carry["t"+pw] = id; }
}
function tickName(id){
  if(id[0] === "f") return "Run F" + id.slice(1).replace("_", ".");
  if(id[0] === "b") return `Week ${id.slice(1)} bonus`;
  const s = PROGRAM[+id.slice(1)]; return s.w === 0 ? "6-min test" : runLabel(s);
}
$("program").addEventListener("click", e=>{
  const b = e.target.closest("[data-more]"); if(!b) return;
  const id = b.dataset.more;
  if(openDone.has(id)) openDone.delete(id); else openDone.add(id);
  renderRow(id);
});
$("coachPick").addEventListener("change", e=>{
  if(e.target.name !== "coach") return;
  state.coach = e.target.value; save(state); renderCoaches(); queueSync();
});
/* Clears every tick, log, check and added run for this plan (Foundation included). Plan, details and
   test results stay. A backup is offered first, and Undo puts everything back. */
const CLEARS = ["ticks","km","on","skip","carry","fon","ftick","flog","fchk","extra"];
const count = o => Object.values(o || {}).filter(Boolean).length;
$("reset").addEventListener("click", ()=>{
  const ask = $("clearAsk"), open = ask.hidden;
  const n = count(state.ticks) + count(state.ftick), x = Object.values(state.extra || {}).reduce((a,v) => a + v.length, 0);
  const any = n || x || Object.keys(state.km || {}).length || Object.keys(state.flog || {}).length || Object.keys((state.fchk && state.fchk.res) || {}).length;
  $("clearMsg").textContent = any ? `This removes ${n} tick${n===1?"":"s"}, every logged run and ${x} added run${x===1?"":"s"}. Your plan, details, test results, records and badges stay. Save a backup first so you can get it back.` : "Nothing to clear yet.";
  $("clearBk").hidden = $("clearGo").hidden = !any;
  ask.hidden = !open; $("reset").setAttribute("aria-expanded", open);
  if(open) ask.scrollIntoView({block:"nearest"});
});
$("clearBk").addEventListener("click", async ()=>{ await saveBackup(); if($("bkMsg").textContent) toast($("bkMsg").textContent); });
$("clearGo").addEventListener("click", ()=>{
  const was = {}; CLEARS.forEach(k => { was[k] = state[k]; });
  const hid = "c" + Date.now(); keepStats(hid);
  const key = state.prog;
  unpark({}); state.fon = {}; state.ftick = {}; state.flog = {}; state.fchk = {ver:"", res:{}}; state.extra = {};
  openDone.clear(); save(state); render(); updateStrip(); renderBackup(); queueSync(); setTab("week");
  toast("Progress cleared", ()=>{
    if(state.prog !== key) return;
    Object.assign(state, was); delete state.hist[hid]; save(state); render(); updateStrip(); renderBackup(); queueSync();
  }, 12000);
});

// logging a distance also ticks the session off
$("program").addEventListener("change", e=>{
  const id = e.target.dataset && e.target.dataset.km;
  if(!id) return;
  const v = parseFloat(e.target.value);
  if(Number.isFinite(v) && v > 0){
    state.km[id] = {km: Math.round(v*100)/100, on: runDate(id) || today()};
    state.ticks[id] = true; markDay(id, true);
    openDone.add(id);   // keep it open so Share is right there after logging
  } else {
    delete state.km[id];
  }
  save(state); render(); updateStrip(); queueSync();
});

// Foundation logging: minutes, longest non-stop, feel, 12-minute check
$("program").addEventListener("change", e=>{
  const t = e.target, d = t.dataset || {};
  if(d.fmin || d.fns){
    const id = d.fmin || d.fns, l = (state.flog || (state.flog = {}))[id] || (state.flog[id] = {});
    const v = parseInt(t.value, 10);
    if(d.fmin){ if(v > 0){ l.min = v; l.on = runDate(id) || today(); (state.ftick || (state.ftick = {}))[id] = true; markDay(id, true); openDone.add(id); } else delete l.min; }
    else { if(v >= 0 && t.value !== "") l.ns = v; else delete l.ns; }
    save(state); render(); updateStrip(); queueSync(); return;
  }
  if(d.fchk){
    const k = +d.fchk, v = parseInt(t.value, 10), c = state.fchk || (state.fchk = {ver:"", res:{}});
    if(!c.res) c.res = {};
    const ver = c.ver || (fnd() && fnd().track === "m" ? "best" : "steady");
    if(v > 0){ c.res[k] = {m:v, ver}; (state.ftick || (state.ftick = {}))[fid(k,1)] = true; markDay(fid(k,1), true); openDone.add(fid(k,1)); } else delete c.res[k];
    save(state); render(); updateStrip(); queueSync(); return;
  }
  if(/^fchkver/.test(t.name)){ const c = state.fchk || (state.fchk = {ver:"", res:{}}); c.ver = t.value; save(state); render(); }
});
$("program").addEventListener("click", async e=>{
  const fb = e.target.closest("[data-feel]");
  if(fb){ const id = fb.dataset.fid, l = (state.flog || (state.flog = {}))[id] || (state.flog[id] = {});
    l.feel = l.feel === fb.dataset.feel ? "" : fb.dataset.feel; save(state); render(); updateStrip(); queueSync(); return; }
  const ad = e.target.closest("[data-addrun]"); if(ad){ openAddRun(ad.dataset.addrun); return; }
  const dx = e.target.closest("[data-delx]");
  if(dx){ if(!(await askConfirm("Remove this extra run?", "Remove", "Keep it"))) return;
    extrasOf(dx.dataset.delx).splice(+dx.dataset.j, 1); save(state); render(); updateStrip(); queueSync(); }
});
// Add a run modal
document.querySelectorAll('input[name="artype"]').forEach(r => r.addEventListener("change", arTypeChanged));
$("arFeel").addEventListener("click", e=>{
  const fb = e.target.closest(".feel"); if(!fb) return;
  arFeel = arFeel === fb.dataset.v ? "" : fb.dataset.v;
  document.querySelectorAll("#arFeel .feel").forEach(x => { const on = x.dataset.v === arFeel; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
});
$("arCancel").addEventListener("click", ()=>{ $("arModal").hidden = true; });
$("arSave").addEventListener("click", ()=>{
  const t = (document.querySelector('input[name="artype"]:checked') || {}).value || "run";
  const min = parseInt($("arMin").value, 10), km = parseFloat($("arKm").value);
  if(!(min > 0 && min <= 300)){ $("arMsg").textContent = "Enter how many minutes."; return; }
  const x = {t, min, on: toISO(new Date())};
  if(t !== "bike" && km > 0) x.km = Math.round(km*100)/100;
  if(arFeel) x.feel = arFeel;
  ((state.extra || (state.extra = {}))[arKey] || (state.extra[arKey] = [])).push(x);
  save(state); $("arModal").hidden = true; render(); updateStrip(); queueSync();
});
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && !$("arModal").hidden) $("arModal").hidden = true; });

/* ============================ PROGRESS ============================ */
function mondayOf(d){ const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return x; }
// Which calendar week (Mon-Sun) the strip and the progress image show. 0 = this week, -1 = last week.
let weekOffset = 0;
const DAY_FMT = new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short"}), WEEKDAY_FMT = new Intl.DateTimeFormat(undefined,{weekday:"short",day:"numeric",month:"short"});
const fmtDay = d => DAY_FMT.format(d);
function weekWindow(off){ const start = addDays(mondayOf(new Date()), off*7); return {start, end:addDays(start,7), last:addDays(start,6)}; }
// The earliest week that has a logged distance, as an offset from this week.
function minWeekOffset(){
  const now = mondayOf(new Date()); let min = 0;
  Object.values(state.km).forEach(e=>{
    if(!e.on) return;
    const d = Math.round((mondayOf(parseISO(e.on)) - now) / 6048e5);
    if(d < min) min = d;
  });
  return min;
}
function weekName(off){ return off === 0 ? "This week" : off === -1 ? "Last week" : "Week of " + fmtDay(weekWindow(off).start); }
function progressTotals(){
  const runs = Object.keys(state.ticks).filter(k => k[0] !== "b" && state.ticks[k]).length;
  const fRuns = Object.values(state.ftick || {}).filter(Boolean).length;
  let total = 0, week = 0;
  const w = weekWindow(weekOffset), list = [];
  Object.values(state.km).forEach(e=>{ total += Number(e.km)||0; });
  PROGRAM.forEach((s,i)=>{
    const e = state.km["s"+i]; if(!e || !e.on) return;
    const d = parseISO(e.on);
    if(d >= w.start && d < w.end){ const v = Number(e.km)||0; week += v; list.push({i, s, km:v}); }
  });
  Object.keys(state.km).forEach(k => {
    if(k[0] !== "b") return; const e = state.km[k], bs = PROG.bonus && PROG.bonus[+k.slice(1)];
    if(!e || !e.on || !bs) return; const d = parseISO(e.on);
    if(d >= w.start && d < w.end){ const v = Number(e.km)||0; week += v; list.push({i:null, s:bs, km:v}); }
  });
  Object.entries(state.extra || {}).forEach(([key, xs]) => xs.forEach(x => {
    if(!x.km) return; total += x.km;
    const d = parseISO(x.on);
    if(d >= w.start && d < w.end){ week += x.km; list.push({i:null, s:{w: key[0]==="f" ? "F"+key.slice(1) : +key.slice(1), run:"Extra", title:XTYPES[x.t] || "Extra", work:x.min + " min"}, km:x.km}); }
  }));
  return {runs: runs + fRuns, total, week, list, pct: Math.min(100, Math.round(runs/PROGRAM.length*100))};
}
/* "Next run" shortcut: first unticked session in plan order (the Run 3 distance runs count too). */
function nextRunIndex(){
  const i = PROGRAM.findIndex((s,k)=> !state.ticks["s"+k]);
  // Real time: a carried test first, then a carried run, then this week on. Older gaps are left (don't cram).
  const pw = planWeekNow();
  if(i >= 0 && pw && pw >= 1){
    const t = carriedTest(), c = carriedRun();
    if(t >= 0 && !state.ticks["s"+t]) return t;
    if(c >= 0 && !state.ticks["s"+c]) return c;
    const j = PROGRAM.findIndex((s,k)=> s.w >= Math.max(pw, joinWeek()) && !state.ticks["s"+k]);
    if(j >= 0) return j;
  }
  return i;
}
// During Foundation, the next unticked Foundation run from this week on.
function nextFndId(){
  const f = fnd(), fk = fndWeekNow(); if(!f || fk > f.weeks) return "";
  const ft = state.ftick || {}, sched = fndSchedule();
  for(let k = Math.max(1, fk); k <= f.weeks; k++){ const s = fndSessions(sched[k-1]).find(x => !ft[x.id]); if(s) return s.id; }
  return "";
}
function updateNext(){
  const b = $("nextRun"); if(!b) return;
  const fn = nextFndId();
  if(fn){
    const k = fn.slice(1, fn.indexOf("_")), s = fndSessions(fndSchedule()[k-1]).find(x => x.id === fn);
    b.hidden = viewWeek === "wkf" + k; b.dataset.target = fn;
    b.innerHTML = `<small>Next run \u00b7 Foundation week F${k}</small>\u25b6 Run F${k}.${fn.slice(-1)} \u00b7 ${esc(s.title)}`;
    return;
  }
  const i = nextRunIndex();
  if(i < 0){ b.hidden = true; return; }
  b.dataset.target = "s" + i;
  const s = PROGRAM[i];
  const where = s.w===0 ? "Before you start" : `Week ${s.w}`;
  b.hidden = viewWeek === "wk" + (carriedHere(i) ? carryWeek() : s.w);   // already on screen
  b.dataset.i = i;
  b.innerHTML = `<small>Next run \u00b7 ${esc(where)}</small>\u25b6 ${esc(s.w===0 ? s.title : runLabel(s) + " \u00b7 " + s.title)}`;
}
/* Opens the week a session is in, brings it into view and flashes it. Used by "Next run" and by links like #run-5-1. */
function showSession(id){
  const box = $(id); if(!box) return;
  const row = box.closest(".sess"), wk = box.closest(".week"); if(!row || !wk) return;
  setWeek(wk.id);
  if(row.getBoundingClientRect().bottom > innerHeight - 80) row.scrollIntoView({behavior: calm() ? "auto" : "smooth", block:"center"});
  row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash");
}
$("nextRun").addEventListener("click", ()=> showSession($("nextRun").dataset.target || ""));
/* Links from the iPhone widget: #run-5-1 opens Run 5.1 of the plan you're on. */
function showRunFromHash(){
  const m = /^#run-(\d+)-(\d+)$/.exec(location.hash); if(!m) return;
  const i = PROGRAM.findIndex(s => s.w === +m[1] && parseInt(String(s.run).replace(/\D/g,""),10) === +m[2]);
  if(i >= 0){ setTab("week"); showSession("s"+i); }
}
window.addEventListener("hashchange", showRunFromHash);
function updateStrip(){
  const min = minWeekOffset();
  if(weekOffset < min) weekOffset = min;
  const p = progressTotals(), w = weekWindow(weekOffset);
  $("stripNums").innerHTML =
    `<span class="n">${p.runs}<small>Runs</small></span>` +
    `<span class="n">${km2(p.total)}<small>Total km</small></span>` +
    `<span class="n">${km2(p.week)}<small>${weekName(weekOffset)}</small></span>`;
  $("stripFill").style.width = p.pct + "%";
  showPct(p.pct);
  renderWeekHead(); updateNext(); renderPlanNow();
  $("wkLabel").innerHTML = `${weekName(weekOffset)}<small>${fmtDay(w.start)} \u2013 ${fmtDay(w.last)}</small>`;
  $("wkPrev").disabled = weekOffset <= min;
  $("wkNext").disabled = weekOffset >= 0;
  $("wkRuns").innerHTML = p.list.length
    ? p.list.map(r => `<div class="wkrun"><span><span class="wkw">${r.s.w===0?"Before you start":"Week "+r.s.w} \u00b7 ${esc(r.s.run === "Extra" ? "Extra" : runLabel(r.s))} \u00b7 ${esc(r.s.title)}</span>${esc(r.s.work)}</span><span class="wkkm">${km2(r.km)} km</span>${r.i == null ? "" : `<button type="button" data-share="${r.i}" aria-label="Share this run">${SHARE_ICON}</button>`}</div>`).join("")
    : `<p class="wkempty">${weekOffset===0 ? "No distances logged yet this week." : "No distances logged that week."}</p>`;
  updateMine();
}

/* ============================ MY SCORES, RECORDS, BADGES, COMPLETED PLANS ============================
   Everything here is worked out from ticks, days and tests, so undoing a tick undoes what it earned.
   state.hist keeps a short summary of each earlier plan (added when a plan is replaced or cleared), so records, badges
   and completed plans stay when an athlete starts fresh. state.pb holds the times they type in themselves. */
const DATES_FROM = "2026-12-28";   // ticks before this week have no day, so weeks before it can't be scored by day
const DONE_AT = 0.8;               // share of a plan's runs that makes it a completed plan
const DIVS = ["Open","Pro","Doubles","Doubles Pro","Mixed Doubles","Relay"];
const testKey = (P, s) => s.w === 0 ? "test" : s.w === P.retest ? "retest" : s.w === P.retest2 ? "retest2" : "";
const livePlan = () => ({prog:state.prog, race:hasPlan() ? state.custom.race : "", start:hasPlan() ? state.custom.start : "", live:true,
  ...park(), ftick:state.ftick, extra:state.extra, flog:state.flog, fchk:state.fchk, test:state.test, retest:state.retest, retest2:state.retest2, test1:state.test1});
// Each week as full, open (still time to finish it), miss or future. Foundation weeks come first.
function weekStates(p){
  const P = ensureProgram(p.prog), out = []; if(!P) return out;
  const pw = p.live ? planWeekNow() : null, f = p.live ? fnd() : null;
  if(f){
    const now = fndWeekNow();
    fndSchedule().forEach((wk, i) => { const k = i+1; if(k > now + 1) return;
      const all = fndSessions(wk).every(x => (state.ftick || {})[x.id]);
      out.push(all ? "full" : k < now ? "miss" : k === now ? "open" : "future"); });
  }
  const by = {}; P.sessions.forEach((s, i) => { if(s.w > 0) (by[s.w] = by[s.w] || []).push({s, id:"s"+i}); });
  for(let w = 1; w <= P.weeks; w++){
    const end = p.start ? toISO(addDays(mondayOf(parseISO(p.start)), (w+1)*7)) : "";   // the carry-over week has ended
    const isDone = x => { if(!p.ticks[x.id]) return !!(x.s.test && valid(parseFloat(p[testKey(P, x.s)]))); const d = (p.on || {})[x.id] || ((p.km || {})[x.id] || {}).on; return !d || !end || d < end; };
    const left = by[w].filter(x => !isDone(x));
    if(!left.length){ out.push("full"); continue; }
    if(pw == null){ out.push("miss"); continue; }
    const runs = left.filter(x => !x.s.test);
    const carry = w === pw-1 && pw < P.weeks && runs.length <= 1 && !runs.some(x => p.ticks[x.id] || (p.skip || {})[x.id]);
    out.push(w > pw ? "future" : w === pw || carry ? "open" : "miss");
  }
  return out;
}
function longestStreak(ws){ let n = 0, b = 0; ws.forEach(x => { if(x === "full") b = Math.max(b, ++n); else if(x === "miss") n = 0; }); return b; }
function planStats(p){
  const P = ensureProgram(p.prog); if(!P) return null;
  const ws = weekStates(p), dayOf = id => (p.on || {})[id] || ((p.km || {})[id] || {}).on || "";
  const runs = P.sessions.filter((s, i) => p.ticks["s"+i]).length, total = P.sessions.length, fRuns = ticked(p.ftick);
  const tests = P.sessions.map((s, i) => s.test && testKey(P, s) ? {v:parseFloat(p[testKey(P, s)]), on:dayOf("s"+i)} : null).filter(x => x && valid(x.v));
  let d6 = null, km = null, ns = 0; const chk = {};
  tests.forEach(t => { if(!d6 || t.v > d6.v) d6 = t; });
  const run = (v, on) => { v = Number(v) || 0; if(v > 0 && (!km || v > km.v)) km = {v, on:on || ""}; };
  Object.entries(p.km || {}).forEach(([id, e]) => run(e.km, dayOf(id)));
  Object.values(p.extra || {}).forEach(xs => xs.forEach(x => { if(x.t === "run") run(x.km, x.on); }));
  Object.values(p.flog || {}).forEach(l => { ns = Math.max(ns, Number(l.ns) || 0); });
  Object.values((p.fchk || {}).res || {}).forEach(c => { if(!(chk[c.ver] >= c.m)) chk[c.ver] = c.m; });
  const has = f => P.sessions.some((s, i) => f(s) && p.ticks["s"+i]), rp = P.sessions.map((s, i) => s.racePace ? "s"+i : "").filter(Boolean);
  const fixed = !/^c/.test(p.prog), over = fixed || (p.race && !P.early ? (p.saved || today()) >= p.race : !!p.start && (p.saved || today()) >= toISO(addDays(parseISO(p.start), P.weeks*7)));
  return {any: runs + fRuns > 0 || tests.length > 0, prog:p.prog, weeks:P.weeks, race:p.race || "", runs, total, first: runs + fRuns > 0,
    full: ws.filter(x => x === "full").length, streak: longestStreak(ws), half: runs >= total/2, sim: has(s => s.halfSim), rp: rp.length > 0 && rp.every(id => p.ticks[id]),
    t0: tests.length ? tests[0].v : 0, t1: tests.length ? tests[tests.length-1].v : 0, nTests: tests.length, up: tests.some((t, i) => i && t.v > Math.max(...tests.slice(0, i).map(x => x.v))),
    d6, d1: parseFloat(p.test1) || 0, km, ns, chk, done: over && runs/total >= DONE_AT};
}
function initHist(){
  if(state.hist) return;
  state.hist = {};
  const add = (id, p) => { const s = planStats({ticks:{}, km:{}, ...p}); if(s && s.any && (s.runs || s.first)) state.hist[id] = s; };
  Object.entries(state.store || {}).forEach(([k, p]) => { if(k !== state.prog) add("store:"+k, {...p, prog:k}); });
  (state.past || []).forEach((p, i) => { delete state.hist["store:"+p.prog]; add("past"+i, p); });
}
function keepStats(id){ initHist(); const s = planStats(livePlan()); if(s && s.any) state.hist[id] = s; return s; }
// Everything so far: earlier plans, then this one.
function myTotals(){
  initHist();
  const now = planStats(livePlan()), all = Object.values(state.hist).concat(now), any = k => all.some(s => s[k]), max = f => all.reduce((a, s) => Math.max(a, f(s) || 0), 0);
  const best = k => all.reduce((a, s) => s[k] && (!a || s[k].v > a.v) ? s[k] : a, null);
  const t0 = (all.find(s => s.t0) || {}).t0 || 0, d6 = best("d6"), before = Math.max(0, ...Object.values(state.hist).map(s => s.d6 ? s.d6.v : 0));
  return {now, all, t0, d6, km:best("km"), d1:max(s => s.d1), ns:max(s => s.ns), streak:max(s => s.streak), full:all.reduce((a, s) => a + s.full, 0),
    first:any("first"), half:any("half"), sim:any("sim"), rp:any("rp"), retest:all.some(s => s.nTests > 1) || (before > 0 && now.nTests > 0 && now.t1 !== before && now.t1 !== lastOf(state.hist)),
    up:any("up") || (before > 0 && !!now.d6 && now.d6.v > before), gain:t0 && d6 ? d6.v/t0 - 1 : 0, half1:now,
    steady:max(s => s.chk.steady), hard:max(s => s.chk.best), plans:all.filter(s => s.done)};
}
const lastOf = h => Object.values(h).reduce((a, s) => s.t1 || a, 0);

/* ---- This week and Consistency go by the day a run was done ---- */
function plannedIn(off){
  const f = fnd(), k = f ? fndWeekNow() + off : 0;
  if(f && k >= 1 && k <= f.weeks) return fndSessions(fndSchedule()[k-1]).map(s => s.id).concat(k === f.weeks ? "s0" : []);
  const pw = planWeekNow(); if(pw == null || pw + off < joinWeek()) return [];
  return PROGRAM.map((s, i) => s.w > 0 && s.w === pw + off ? "s"+i : "").filter(Boolean);
}
function doneIds(){ return Object.keys(state.ticks).filter(k => k[0] === "s" && state.ticks[k]).concat(Object.keys(state.ftick || {}).filter(k => state.ftick[k])); }
function myScores(){
  const ids = doneIds(), mon = mondayOf(new Date()), inWeek = off => ids.filter(id => runInWeek(id, off));
  const plan = plannedIn(0), wk = new Set(inWeek(0).concat(plan.filter(id => ids.includes(id)))).size;
  let n = 0, planned = 0, done = 0;
  for(let off = -4; off < 0; off++){
    const p = plannedIn(off); if(!p.length || toISO(addDays(mon, off*7)) < DATES_FROM) continue;
    n++; planned += p.length; done += inWeek(off).length;
  }
  const ws = weekStates(livePlan()); let streak = 0;
  for(let i = ws.length-1; i >= 0; i--){ if(ws[i] === "miss") break; if(ws[i] === "full") streak++; }
  const t = myTotals(), latest = latest6(), pct = (a, b) => Math.min(100, Math.round(a/b*100));
  return {week: plan.length ? pct(wk, plan.length) : null, wk: Math.min(wk, plan.length), plan: plan.length, cons: n ? pct(done, planned) : null, n, streak,
    total: progressTotals().pct, gain: t.t0 && valid(latest) && (t.all.some(s => s.nTests > 1) || latest !== t.t0) ? latest/t.t0 - 1 : null, t0:t.t0, latest: valid(latest) ? latest : null};
}
const sgnPct = g => `${g < 0 ? "\u2212" : "+"}${(Math.abs(g)*100).toFixed(1)}%`;
let openScore = "";
function scoreTiles(){
  const s = myScores();
  return [
    ["week", "This week", s.week == null ? "\u2013" : s.week + "%", s.week == null ? "No runs planned" : `${s.wk} of ${s.plan} runs`, "Runs you\u2019ve done this week out of the runs planned. A run carried over from last week counts here too, up to 100%."],
    ["cons", "Consistency", s.cons == null ? "\u2013" : s.cons + "%", s.cons == null ? "After a full week" : s.n === 1 ? "Last week" : `Last ${s.n} weeks`, "Runs done out of runs planned over your last 4 finished weeks. It only counts weeks since 28 December 2026, when the app started saving the day of each run."],
    ["streak", "Streak", s.streak, s.streak === 1 ? "Full week" : "Full weeks", "Weeks in a row with every planned run done. You have until the end of the next week to finish one leftover run or a missed test."],
    ["total", "Total progress", s.total + "%", "Of your plan", "Runs done out of every run in this plan. It depends on how close your race is, so compare it with your race day."],
    ["gain", "Improvement", s.gain == null ? "\u2013" : sgnPct(s.gain), s.gain == null ? "After a retest" : `From ${s.t0} m`, "Your latest 6-minute test compared with your first one."],
    ["six", "6-min test", s.latest ? `${s.latest}<i>m</i>` : "\u2013", s.latest ? "Latest" : "Add your distance", "The distance from your latest 6-minute test. It sets your paces."]
  ];
}
function raceLine(){
  if(!hasPlan() || !state.custom.race) return "No race set";
  const d = parseISO(state.custom.race), days = Math.round((d - parseISO(today()))/DAY), w = Math.round((mondayOf(d) - mondayOf(new Date()))/WEEK_MS);
  return `Race ${fmtDay(d)}${days < 0 ? "" : days === 0 ? " \u00b7 today" : w === 0 ? " \u00b7 this week" : ` \u00b7 ${w} week${w === 1 ? "" : "s"} to go`}`;
}
function scoreCard(){
  const tiles = scoreTiles(), o = tiles.find(t => t[0] === openScore);
  return `<div class="me"><div class="mehead"><b>${esc((state.name || "").trim() || "My scores")}</b>${hasPlan() ? `<span>${esc(raceLine())}</span>` : `<button type="button" class="clink" data-tab="setup" data-focus="plan">Set my race day</button>`}</div>
    <div class="metiles">${tiles.map(([k, l, v, sub]) => `<button type="button" data-score="${k}" aria-expanded="${k === openScore}"><small>${l}</small><b>${v}</b><small>${sub}</small></button>`).join("")}</div>
    ${o ? `<p class="mehelp" role="status"><b>${o[1]}</b> ${o[4]}</p>` : ""}</div>`;
}

/* ---- Records ---- */
const PB = {k1:{lab:"Fastest 1 km", min:120, max:900, h:0}, k5:{lab:"Fastest 5 km", min:720, max:5400, h:1}, k10:{lab:"Fastest 10 km", min:1500, max:10800, h:1}, hx:{lab:"HYROX finish", min:2700, max:14340, h:1}};
const pbs = () => state.pb || (state.pb = {});
function recordsHtml(){
  const t = myTotals(), onF = !!fnd(), dt = o => o && o.on ? fmtDay(parseISO(o.on)) : "", since = t.d6 && t.gain > 0 ? `+${t.d6.v - t.t0} m since your first test` : "";
  const auto = [["Best 6-min test", t.d6 && `${t.d6.v} m`, since || dt(t.d6) || "Add your test in My details"], ["Best 1-min test", t.d1 >= 150 && t.d1 <= 600 && `${t.d1} m`, t.d1 ? "" : "Optional, on your test days"],
    ["Longest run", t.km && `${km2(t.km.v)} km`, t.km ? dt(t.km) : "Log the distance on a run"], ["Longest streak", t.streak && `${t.streak} week${t.streak === 1 ? "" : "s"}`, t.streak ? "Every planned run done" : "Do every run in a week"]];
  if(onF || t.ns) auto.push(["Longest non-stop run", t.ns && `${t.ns} min`, t.ns ? "" : "Log it on a Foundation run"]);
  if(onF || t.steady) auto.push(["12-min check, steady", t.steady && `${t.steady} m`, ""]);
  if(t.hard) auto.push(["12-min check, best effort", `${t.hard} m`, ""]);
  const p = pbs(), typed = (k, div) => { const o = div ? (p.hx || {})[div] : p[k]; return `<button type="button" class="lrow rec" data-pb="${k}"${div ? ` data-div="${div}"` : ""}><span class="tx"><span class="lbl">${div ? `HYROX ${div}` : PB[k].lab}</span><small>${o ? [o.was > o.t ? `${fmtH(o.was - o.t)} faster than before` : "", dt(o)].filter(Boolean).join(" \u00b7 ") : ""}</small></span>${o ? `<b>${fmtH(o.t)}</b>` : `<span class="add">Add</span>`}</button>`; };
  return `<h3 class="mh">Personal records</h3><div class="rows">${auto.map(([l, v, s]) => `<div class="rec"><span class="tx"><span class="lbl">${l}</span><small>${esc(s || "")}</small></span><b class="${v ? "" : "none"}">${v || "\u2013"}</b></div>`).join("")}</div>
    <h4 class="rgh">Times you add yourself</h4><div class="rows">${["k1","k5","k10"].map(k => typed(k)).join("")}${DIVS.filter(d => (p.hx || {})[d]).map(d => typed("hx", d)).join("")}<button type="button" class="lrow rec" data-pb="hx"><span class="tx"><span class="lbl">${Object.keys(p.hx || {}).length ? "Another HYROX division" : "HYROX finish"}</span><small>Best time in each division</small></span><span class="add">Add</span></button></div>`;
}
let pbKey = "", pbDiv = "";
function openPb(k, div){
  pbKey = k; pbDiv = div || ""; const o = div ? (pbs().hx || {})[div] : k === "hx" ? null : pbs()[k];
  $("pbTitle").textContent = div ? `HYROX ${div}` : PB[k].lab; $("pbDivRow").hidden = k !== "hx" || !!div; $("pbHBox").hidden = !PB[k].h;
  if(k === "hx" && !div) $("pbDiv").value = DIVS.find(d => !(pbs().hx || {})[d]) || DIVS[0];
  const t = o ? o.t : null, set = (id, v) => { $(id).value = t == null ? "" : String(v); };
  set("pbH", Math.floor(t/3600)); set("pbM", Math.floor(t%3600/60)); set("pbS", t%60);
  $("pbOn").max = today(); $("pbOn").value = (o && o.on) || ""; $("pbMsg").textContent = ""; $("pbDel").hidden = !o; $("pbModal").hidden = false; $("pbM").focus({preventScroll:true});
}
$("pbDiv").innerHTML = DIVS.map(d => `<option>${d}</option>`).join("");
[["pbH",0,3],["pbM",0,59],["pbS",0,59]].forEach(([id, lo, hi]) => { let o = `<option value="">\u2013</option>`; for(let v = lo; v <= hi; v++) o += `<option value="${v}">${id === "pbH" ? v : String(v).padStart(2, "0")}</option>`; $(id).innerHTML = o; });
$("pbSave").addEventListener("click", ()=>{
  const c = PB[pbKey], t = (c.h ? +$("pbH").value*3600 : 0) + +$("pbM").value*60 + +$("pbS").value, on = $("pbOn").value, div = pbKey === "hx" ? pbDiv || $("pbDiv").value : "";
  if(!t){ $("pbMsg").textContent = "Choose your time first."; return; }
  if(t < c.min || t > c.max){ $("pbMsg").textContent = `Check that time. It should be between ${fmtH(c.min)} and ${fmtH(c.max)}.`; return; }
  if(on > today()){ $("pbMsg").textContent = "That day hasn\u2019t happened yet."; return; }
  const box = pbKey === "hx" ? (pbs().hx || (pbs().hx = {})) : pbs(), id = div || pbKey, old = box[id];
  if(old && !pbDiv && pbKey === "hx" && t >= old.t){ $("pbMsg").textContent = `Your best for ${div} is already ${fmtH(old.t)}.`; return; }
  box[id] = {t, on, was: old && t < old.t && on !== old.on ? old.t : (old && t === old.t && old.was) || 0};
  save(state); $("pbModal").hidden = true; updateStrip(); toast(`${div ? "HYROX " + div : c.lab}: ${fmtH(t)}`);
});
$("pbDel").addEventListener("click", ()=>{ if(pbKey === "hx") delete pbs().hx[pbDiv]; else delete pbs()[pbKey]; save(state); $("pbModal").hidden = true; updateStrip(); toast("Record removed"); });
$("pbCancel").addEventListener("click", ()=>{ $("pbModal").hidden = true; });

/* ---- Badges. n: times earned. No badge is given for extra distance or for training through an easier week. ---- */
function badges(){
  const t = myTotals(), hx = Object.keys(pbs().hx || {}).length > 0, half = Math.ceil(t.now.total/2), g = Math.max(0, t.gain*100);
  const B = (id, mark, name, n, left) => ({id, mark, name, n: Number(n) || 0, left});
  return [
    ["Starting", [B("first", "1", "First run", t.first, "Tick off a run"), B("test", "6\u2032", "First test", !!t.d6, "Do your 6-min test")]],
    ["Showing up", [B("full", "\u2713", "Full week", t.full, "Do every run in a week"), B("full4", "4", "4 full weeks", t.full >= 4, `${t.full} of 4 done`), B("full8", "8", "8 full weeks", t.full >= 8, `${t.full} of 8 done`),
      B("half", "\u00bd", "Halfway", t.half, `${t.now.runs} of ${half} runs`), B("plan", "\u2605", "Plan complete", t.plans.length, "80% of your runs, by race day")]],
    ["Getting faster", [B("retest", "\u21bb", "Retest done", t.retest, "Do a second 6-min test"), B("up", "\u2191", "New 6-min best", t.up, "Beat your best test"), B("g5", "5%", "5% further", t.gain >= .05, g ? `${g.toFixed(1)}% so far` : "In your 6-min test"), B("g10", "10%", "10% further", t.gain >= .1, g ? `${g.toFixed(1)}% so far` : "In your 6-min test")]],
    ["HYROX", [B("sim", "SIM", "Half race sim", t.sim, PROGRAM.some(s => s.halfSim) ? "Do your half race sim" : "In plans of 10 weeks or more"), B("rp", "RP", "Race-pace runs", t.rp, "Do every race-pace run"), B("race", "H", "HYROX finisher", hx, "Add your HYROX finish")]]
  ];
}
function badgesHtml(){
  const seen = state.seen || {}, gs = badges(), all = gs.flatMap(x => x[1]);
  return `<h3 class="mh">Badges <small>${all.filter(b => b.n).length} of ${all.length}</small></h3>` + gs.map(([g, l]) => `<h4 class="rgh">${g}</h4><ul class="bdg">${l.map(b => `<li class="${b.n ? "on" : ""}"><span class="md" aria-hidden="true">${b.mark}</span><b>${b.name}${b.n > 1 ? ` \u00d7${b.n}` : ""}</b><small>${b.n ? (b.n > (seen[b.id] || 0) ? `<em>New</em>` : "Earned") : b.left}</small></li>`).join("")}</ul>`).join("");
}
function plansHtml(){
  const l = myTotals().plans.slice().reverse();
  return `<h3 class="mh">Completed plans</h3>` + (l.length ? `<div class="rows">${l.map(s => { const c = Math.min(s.runs, s.total);
    return `<div class="rec done"><span class="tx"><span class="lbl">${s.weeks}-week plan</span><small>${s.race ? `Race ${parseISO(s.race).toLocaleDateString(undefined, {day:"numeric", month:"short", year:"numeric"})}<br>` : ""}${c} of ${s.total} runs${s.t0 && s.nTests > 1 ? `<br>6-min test ${s.t0} to ${s.t1} m (${sgnPct(s.t1/s.t0 - 1)})` : ""}</small></span>${s.runs >= s.total ? `<span class="every">Every run</span>` : `<b>${Math.round(c/s.total*100)}%</b>`}</div>`; }).join("")}</div>`
    : `<p class="hint">Do at least 80% of a plan\u2019s runs by race day and it\u2019s saved here, even after you start a new one.</p>`);
}
// Runs after every change: spots new badges, and redraws the lists when Progress is open.
function updateMine(){
  const on = badges().flatMap(x => x[1]).filter(b => b.n), seen = state.seen || {};
  if(!state.told){ state.told = Object.fromEntries(on.map(b => [b.id, b.n])); save(state); }
  const fresh = on.filter(b => b.n > (state.told[b.id] || 0));
  if(fresh.length){
    fresh.forEach(b => { state.told[b.id] = b.n; }); save(state);
    const msg = `New badge${fresh.length > 1 ? "s" : ""}: ${fresh.map(b => b.name + (b.n > 1 ? ` \u00d7${b.n}` : "")).join(", ")}`;
    setTimeout(()=>{ if($("toast").hidden) toast(msg); else $("toastMsg").textContent = $("toastMsg").textContent.replace(/\.$/, "") + `. ${msg}`; }, 0);
  }
  if(document.body.dataset.tab === "prog"){
    patchHtml($("mineTop"), scoreCard()); patchHtml($("mine"), recordsHtml() + badgesHtml() + plansHtml());
    if(on.some(b => b.n > (seen[b.id] || 0))){ state.seen = {...seen, ...Object.fromEntries(on.map(b => [b.id, b.n]))}; save(state); }
    $("progDot").hidden = true;
    if(boardView) paintBoard();
  } else $("progDot").hidden = !on.some(b => b.n > (seen[b.id] || 0));
}
document.querySelector('[data-panel="prog"]').addEventListener("click", e=>{
  const s = e.target.closest("[data-score]"), p = e.target.closest("[data-pb]");
  if(s){ openScore = openScore === s.dataset.score ? "" : s.dataset.score; patchHtml($("mineTop"), scoreCard()); }
  if(p) openPb(p.dataset.pb, p.dataset.div);
});

/* ============================ LEADERBOARD ============================
   Opt-in and separate from sharing with a coach. state.board = {name, key}: the key is made on this phone, sent with every
   update and never shown, so nobody else can post under this username. It's in the backup, so a new phone keeps the name.
   The script sends back usernames, scores, race day and plans done for people who joined, never emails. */
const BOARD_CACHE = KEY + ".board";
const MEASURES = [["week","This week"],["cons","Consistency"],["streak","Streak"],["total","Total progress"],["gain","Improvement"],["six","6-min test"]];
let boardView = false, boardBy = "week", boardMsg = "", boardBusy = false, boardTimer = null;
let boardData = (()=>{ try{ return JSON.parse(localStorage.getItem(BOARD_CACHE)) || null; }catch(e){ return null; } })();   // {at, list}
const validMail = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || "");
function boardScores(){
  const s = myScores(), n = v => v == null ? "" : v;
  return {mon: toISO(mondayOf(new Date())), week:n(s.week), cons:n(s.cons), streak:s.streak, total: hasPlan() ? s.total : "", gain: s.gain == null ? "" : Math.round(s.gain*1000)/10,
    six:n(s.latest), race: hasPlan() ? state.custom.race : "", plans: myTotals().plans.length};
}
async function boardCall(action, extra){
  const res = await fetch(SHEET_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify({kind:"board", action, coach:state.coach, scores:boardScores(), ...extra})});
  return res.json();
}
function setBoard(list){
  boardData = list ? {at: Date.now(), list} : null;
  try{ list ? localStorage.setItem(BOARD_CACHE, JSON.stringify(boardData)) : localStorage.removeItem(BOARD_CACHE); }catch(e){}
}
async function syncBoard(){
  clearTimeout(boardTimer); boardTimer = null;
  if(!state.board || boardBusy) return;
  boardBusy = true; paintBoard();
  const key = state.board.key;
  try{
    const d = await boardCall("save", {key});
    if(!state.board || state.board.key !== key) return;
    if(d.status === "ok"){ setBoard(d.list); boardMsg = ""; }
    else if(d.status === "unknown"){ state.board = null; save(state); setBoard(null); boardMsg = "Your username isn\u2019t on the leaderboard any more. You can join again."; }
    else boardMsg = "Couldn\u2019t update the leaderboard. Try again soon.";
  }catch(e){ boardMsg = "No connection, so this may be out of date."; }
  finally{ boardBusy = false; paintBoard(); }
}
function queueBoard(){ if(!state.board) return; clearTimeout(boardTimer); boardTimer = setTimeout(syncBoard, 4000); }

const JOIN_SAYS = {"name-used":"That username is taken. Try another.", "email-used":"Your email is already on the leaderboard. Restore your backup on this phone, or ask your coach to reset it.", "full":"The leaderboard is full. Ask your coach."};
async function joinBoard(name){
  const say = m => { boardMsg = m; paintBoard(); };
  if(!/^[A-Za-z][A-Za-z0-9_.]{2,15}$/.test(name)) return say("Use 3 to 16 letters, numbers, dots or underscores, starting with a letter.");
  if(!validMail(state.email)) return say("Add your email in My details first. It keeps your username yours.");
  if(boardBusy) return;
  await checkMail();
  boardBusy = true; boardMsg = ""; paintBoard();
  const key = (state.board && state.board.key) || [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""), renaming = !!state.board;
  try{
    const d = await boardCall("join", {key, username:name, email:state.email});
    if(d.status === "ok"){ state.board = {name:d.name, key}; save(state); setBoard(d.list); boardRename = false; toast(renaming ? "Username changed" : "You\u2019re on the leaderboard"); }
    else boardMsg = JOIN_SAYS[d.status] || "The leaderboard isn\u2019t open yet. Try again later.";
  }catch(e){ boardMsg = "Couldn\u2019t connect. Check your signal and try again."; }
  finally{ boardBusy = false; paintBoard(); }
}
async function leaveBoard(){
  if(!(await askConfirm("Leave the leaderboard?\nThis removes your username, scores and race day from it. Your own progress stays.", "Leave", "Cancel"))) return;
  try{
    const d = await boardCall("leave", {key:state.board.key});
    if(d.status !== "left") throw 0;
    state.board = null; save(state); setBoard(null); boardMsg = ""; toast("You\u2019ve left the leaderboard");
  }catch(e){ boardMsg = "Couldn\u2019t remove you just now. Check your signal and try again."; }
  paintBoard();
}
let boardRename = false, boardTyped = null;
// Ranked rows for one measure. Equal scores share a rank (1, 1, 3). No score yet: listed last, without a rank.
function boardRanks(by){
  const mine = boardScores(), v = x => x === "" || x == null ? null : Number(x);
  const l = ((boardData && boardData.list) || []).map(x => x.me ? {...x, u:state.board.name, ...Object.fromEntries(MEASURES.map(([k]) => [k, v(mine[k])])), race:mine.race, plans:mine.plans} : {...x});
  const has = l.filter(x => x[by] != null).sort((a, b) => b[by] - a[by] || a.u.localeCompare(b.u)), none = l.filter(x => x[by] == null).sort((a, b) => a.u.localeCompare(b.u));
  has.forEach((x, i) => { x.rank = i && has[i-1][by] === x[by] ? has[i-1].rank : i+1; });
  return {rows: has.concat(none), of: has.length, me: has.find(x => x.me)};
}
function boardVal(by, v){ return v == null ? "\u2013" : by === "six" ? `${v}<i>m</i>` : by === "streak" ? `${v}<i>wk</i>` : by === "gain" ? sgnPct(v/100) : v + "%"; }
function raceShort(iso){
  if(!iso) return "No race set";
  const d = parseISO(iso), w = Math.round((mondayOf(d) - mondayOf(new Date()))/WEEK_MS);
  return iso < today() ? `Raced ${fmtDay(d)}` : `Race ${fmtDay(d)} \u00b7 ${w === 0 ? "this week" : `${w} week${w === 1 ? "" : "s"} to go`}`;
}
function joinHtml(){
  const v = boardTyped != null ? boardTyped : boardRename ? state.board.name : "";
  return `<form class="me join" id="joinForm"><h3>${boardRename ? "Change your username" : "Join the leaderboard"}</h3>
    ${boardRename ? "" : `<p>See how you\u2019re going beside everyone else on the program.</p>`}
    <label for="joinName">Username</label><input id="joinName" type="text" maxlength="16" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(v)}">
    ${boardRename ? "" : `<p class="hint"><b>Everyone on the leaderboard sees:</b> your username, six scores, race day and how many plans you\u2019ve finished.<br><b>Only your coach sees:</b> the email it belongs to. You can leave any time.</p>`}
    <p class="cbmsg bad" id="joinMsg" role="status">${esc(boardMsg)}</p>
    <div class="shrow"><button class="btn" type="submit"${boardBusy ? " disabled" : ""}>${boardBusy ? "Saving\u2026" : boardRename ? "Save username" : "Join"}</button>${boardRename ? `<button class="btn ghost" type="button" data-board="norename">Cancel</button>` : validMail(state.email) ? "" : `<button class="btn ghost" type="button" data-tab="setup" data-focus="email">Add my email</button>`}</div></form>`;
}
function boardHtml(){
  if(!state.board || boardRename) return joinHtml();
  const tiles = scoreTiles(), t = tiles.find(x => x[0] === boardBy), R = boardRanks(boardBy);
  const rankOf = k => { const x = boardRanks(k); return x.me ? `#${x.me.rank} of ${x.of}` : "No rank yet"; };
  const when = boardBusy ? "Updating\u2026" : boardMsg || (boardData ? `Updated ${new Date(boardData.at).toLocaleTimeString(undefined, {hour:"numeric", minute:"2-digit"})}` : "");
  return `<div class="me"><div class="mehead"><b>${esc(state.board.name)}</b><span>${esc(raceShort(hasPlan() ? state.custom.race : ""))}</span></div>
    <div class="metiles">${tiles.map(([k, l, v]) => `<button type="button" data-measure="${k}" aria-pressed="${k === boardBy}"><small>${l}</small><b>${v}</b><small>${rankOf(k)}</small></button>`).join("")}</div></div>
    <h3 class="mh">${t[1]}</h3><p class="lbhelp">${t[4]}</p>
    <ol class="lb">${R.rows.map(x => `<li class="${x.me ? "me1" : ""}"><span class="rk">${x.rank || "\u2013"}</span><span class="tx"><span class="lbl">${esc(x.u)}${x.me ? ` <em>You</em>` : ""}</span><small>${esc(raceShort(x.race))}${x.plans ? ` \u00b7 ${x.plans}\u00a0plan${x.plans === 1 ? "" : "s"}\u00a0done` : ""}</small></span><b>${boardVal(boardBy, x[boardBy])}</b></li>`).join("")}</ol>
    ${R.rows.length === 1 ? `<p class="hint">You\u2019re the first one here. Others show up as they join.</p>` : ""}
    <p class="lbfoot" role="status">${esc(when)}</p>
    <div class="lbacts"><button type="button" class="clink" data-board="refresh">Refresh</button><button type="button" class="clink" data-board="rename">Change username</button><button type="button" class="clink" data-board="leave">Leave</button></div>`;
}
function paintBoard(){
  document.body.dataset.board = boardView ? "1" : "";
  if(boardView && document.body.dataset.tab === "prog") patchHtml($("boardOut"), boardHtml());
}
document.querySelectorAll('input[name="pview"]').forEach(x => x.addEventListener("change", ()=>{
  boardView = x.value === "board" && x.checked; boardMsg = ""; boardRename = false; boardTyped = null; paintBoard();
  if(boardView) syncBoard(); else updateMine();
}));
$("boardOut").addEventListener("click", e=>{
  const m = e.target.closest("[data-measure]"), b = e.target.closest("[data-board]");
  if(m){ boardBy = m.dataset.measure; paintBoard(); }
  if(!b) return;
  const a = b.dataset.board;
  if(a === "refresh") syncBoard();
  if(a === "leave") leaveBoard();
  if(a === "rename" || a === "norename"){ boardRename = a === "rename"; boardMsg = ""; boardTyped = null; paintBoard(); if(boardRename) $("joinName").focus(); }
});
$("boardOut").addEventListener("input", e=>{ if(e.target.id === "joinName") boardTyped = e.target.value; });
$("boardOut").addEventListener("submit", e=>{ e.preventDefault(); joinBoard($("joinName").value.trim()); });

/* ============================ WATCH EXPORT (TEST: Week 7 of the 14-week) ============================
   Builds a structured-workout .FIT file for a session, using the athlete's own test paces.
   Garmin Connect (web) imports it; "Send to Device" puts it on the watch. */
const WATCH_OK = s => state.prog === "14" && s.w === 7 && !!speedsForWeek(s.w);
function restSecs(t){ const m = /(\d+)(?:\s*[–-]\s*(\d+))?\s*(min|sec)/.exec(t || ""); if(!m) return 0; const n = +(m[2] || m[1]); return m[3] === "min" ? n*60 : n; }
// Plan = list of steps and {rep, steps} blocks. dur: {s} time | {m} distance | {open:true}
function watchPlan(s){
  const sp = speedsForWeek(s.w); if(!sp) throw new Error("Enter your 6-minute test first.");
  const tgt = z => ({lo: sp[z]*0.95, hi: sp[z]*1.05});
  const P = [];
  const st = (name, dur, intensity, target) => ({name, dur, intensity, target: target || null});
  if(s.warm || s.strides) P.push(st("Warm-up", {s:(s.warm || 5)*60}, "warmup"));
  if(s.strides) P.push({rep:s.strides, steps:[st("Stride 200m", {m:200}, "interval", tgt("vo2")), st("Walk back", {s:90}, "recovery")]});
  const w = String(s.work).replace(/\s+/g, "");
  let m;
  if((m = /^(\d+)(?:–(\d+))?min(?:continuous)?$/.exec(w))){
    const lo = +m[1], hi = m[2] ? +m[2] : lo;
    P.push(st(`${ZONES[s.zone].name} ${lo}min`, {s:lo*60}, "active", tgt(s.zone)));
    if(hi > lo) P.push(st(`Optional +${hi-lo}min`, {open:true}, "active", tgt(s.zone)));
  } else if(/^(\d+×\d+(m|km)?,?)+$/.test(w)){
    const groups = w.split(",").map(g => { const x = /^(\d+)×(\d+)(km|m)?$/.exec(g); return {n:+x[1], m:x[3] === "km" ? +x[2]*1000 : +x[2]}; });
    const rest = restSecs(s.rest);
    groups.forEach((g, gi) => {
      const last = gi === groups.length - 1, name = `${g.m}m`;
      const run = st(name, {m:g.m}, "interval", tgt(s.zone)), rec = st("Rest", {s:rest}, "recovery");
      if(!last){ g.n > 1 ? P.push({rep:g.n, steps:[run, rec]}) : P.push(run, rec); }
      else { if(g.n > 2) P.push({rep:g.n-1, steps:[run, rec]}); else if(g.n === 2) P.push(run, rec); P.push(Object.assign({}, run)); }
    });
  } else throw new Error("Not supported yet");
  if(s.cool) P.push(st("Cool-down", {s:s.cool*60}, "cooldown"));
  return P;
}
const FIT_INT = {active:0, recovery:4, warmup:2, cooldown:3, interval:5};
function fitSteps(plan){
  const out = [];
  const one = x => { const d = x.dur, t = x.target;
    out.push({name:x.name, dt: d.open ? 5 : d.m ? 1 : 0, dv: d.open ? 0 : d.m ? d.m*100 : d.s*1000,
      tt: t ? 0 : 2, tv: t ? 0 : 0xFFFFFFFF, lo: t ? Math.round(t.lo*1000) : 0xFFFFFFFF, hi: t ? Math.round(t.hi*1000) : 0xFFFFFFFF, int: FIT_INT[x.intensity]}); };
  plan.forEach(x => {
    if(x.rep){ const from = out.length; x.steps.forEach(one);
      out.push({name:"Repeat", dt:6, dv:from, tt:0xFF, tv:x.rep, lo:0xFFFFFFFF, hi:0xFFFFFFFF, int:0xFF}); }
    else one(x);
  });
  return out;
}
function fitCrc(bytes, crc){
  const T = [0x0,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400];
  crc = crc || 0;
  for(const b of bytes){
    let t = T[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ T[b & 0xF];
    t = T[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ T[(b >> 4) & 0xF];
  }
  return crc;
}
function buildFit(name, steps){
  const d = [];
  const u8 = v => d.push(v & 255), u16 = v => { u8(v); u8(v >> 8); }, u32 = v => { u16(v & 0xFFFF); u16((v >>> 16) & 0xFFFF); };
  const str = (t, n) => { const b = Array.from(new TextEncoder().encode(t)).slice(0, n-1); while(b.length < n) b.push(0); b.forEach(u8); };
  const def = (loc, gm, f) => { u8(0x40 | loc); u8(0); u8(0); u16(gm); u8(f.length); f.forEach(x => { u8(x[0]); u8(x[1]); u8(x[2]); }); };
  const ENUM = 0x00, U16 = 0x84, U32 = 0x86, STR = 0x07, U32Z = 0x8C;
  def(0, 0, [[0,1,ENUM],[1,2,U16],[2,2,U16],[3,4,U32Z],[4,4,U32]]);
  u8(0); u8(5); u16(255); u16(0); u32(Math.floor(Math.random()*0x7FFFFFFF) + 1); u32(Math.floor(Date.now()/1000) - 631065600);
  def(1, 26, [[4,1,ENUM],[6,2,U16],[8,24,STR]]);
  u8(1); u8(1); u16(steps.length); str(name, 24);
  def(2, 27, [[254,2,U16],[0,16,STR],[1,1,ENUM],[2,4,U32],[3,1,ENUM],[4,4,U32],[5,4,U32],[6,4,U32],[7,1,ENUM]]);
  steps.forEach((x, i) => { u8(2); u16(i); str(x.name, 16); u8(x.dt); u32(x.dv); u8(x.tt); u32(x.tv); u32(x.lo); u32(x.hi); u8(x.int); });
  const h = [14, 0x20, 0x54, 0x08, d.length & 255, (d.length >> 8) & 255, (d.length >> 16) & 255, (d.length >>> 24) & 255, 0x2E, 0x46, 0x49, 0x54];
  const hc = fitCrc(h); h.push(hc & 255, hc >> 8);
  const all = h.concat(d), c = fitCrc(all); all.push(c & 255, c >> 8);
  return new Uint8Array(all);
}
// Some hosts (the preview) only allow certain file types, so .fit is wrapped in a plain, uncompressed .zip there.
function crc32(b){ let c, crc = 0xFFFFFFFF; for(let i = 0; i < b.length; i++){ c = (crc ^ b[i]) & 0xFF; for(let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xFFFFFFFF) >>> 0; }
function zipOne(name, bytes){
  const n = new TextEncoder().encode(name), crc = crc32(bytes), o = [];
  const u16 = v => o.push(v & 255, (v >> 8) & 255), u32 = v => { u16(v & 0xFFFF); u16((v >>> 16) & 0xFFFF); };
  u32(0x04034b50); u16(20); u16(0); u16(0); u16(0); u16(33); u32(crc); u32(bytes.length); u32(bytes.length); u16(n.length); u16(0); n.forEach(x => o.push(x));
  const local = o.length + bytes.length; bytes.forEach(x => o.push(x));
  const cdStart = o.length;
  u32(0x02014b50); u16(20); u16(20); u16(0); u16(0); u16(0); u16(33); u32(crc); u32(bytes.length); u32(bytes.length); u16(n.length); u16(0); u16(0); u16(0); u16(0); u32(0); u32(0); n.forEach(x => o.push(x));
  const cdLen = o.length - cdStart;
  u32(0x06054b50); u16(0); u16(0); u16(1); u16(1); u32(cdLen); u32(cdStart); u16(0);
  return new Uint8Array(o);
}
async function saveWatchFile(name, bytes){
  let dl = null;
  try { dl = window.claude && await window.claude.use("downloads"); } catch(e){}
  if(dl){ await dl.save({filename: name + ".zip", data: zipOne(name, bytes)}); return "zip"; }
  const url = URL.createObjectURL(new Blob([bytes], {type:"application/octet-stream"}));
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return "fit";
}
const WATCH_GUIDE = ["Tap Add to watch and save the file. In the preview it arrives as a .zip: unzip it to get the .fit file.",
  "On a computer, open Garmin Connect (connect.garmin.com). Go to Training & Planning, then Workouts, and use Import.",
  "Open the imported workout, tap Send to Device, then sync your watch.",
  "Or copy the .fit file over USB into the Garmin/NewFiles folder on the watch, then restart it.",
  "Paces and heart rate targets come from your own test. Rests are timed, not go-HR."];
$("program").addEventListener("click", async e => {
  const b = e.target.closest(".wat"); if(!b) return;
  const i = +b.dataset.wat, s = PROGRAM[i], msg = b.parentNode.querySelector(".watmsg");
  try {
    const name = `HYROX ${runLabel(s)} ${s.title}`;
    const bytes = buildFit(name, fitSteps(watchPlan(s)));
    const how = await saveWatchFile(`HYROX-${runLabel(s).replace(/\s+/g, "-")}-${s.title.replace(/\s+/g, "-")}.fit`, bytes);
    msg.textContent = how === "zip" ? "Saved as a .zip. Unzip it to get the .fit file." : "Saved. Import it in Garmin Connect.";
  } catch(err){ msg.textContent = err && err.code === "declined" ? "" : "Couldn’t make the file: " + (err && err.message || "try again."); }
});

/* ============================ SHARE IMAGE ============================ */
let shIndex = 0, shMode = "session";
let shMono = false; // default: full colour (zone accent colours). Toggle switches to a single-colour white monotone version for overlaying on photos.
// the white outline logo — used in both modes, since the export always sits on a transparent background
let logoImg = null, logoLoaded = false;
function loadLogo(){
  if(logoLoaded) return Promise.resolve();
  return new Promise(done => {
    const img = new Image();
    img.onload = () => { logoImg = img; logoLoaded = true; done(); };
    img.onerror = () => done();
    img.src = "logo-white.png";
  });
}

function shareLines(i){
  const s = PROGRAM[i];
  const t = parseFloat(state.test), r = parseFloat(state.retest);
  const sp = speedsForWeek(s.w);
  const age = Number(state.age), hr = validAge(age) ? zone2(age, state.maf) : null;
  const key = s.zone || "ink";
  let target = "";
  if(s.zone==="hr") target = hr ? `Zone 2 · ${hr.text}` : "Zone 2 heart rate";
  else if(s.zone && sessionPace(s, sp)){ const p = sessionPace(s, sp); target = `${p.name} · ${p.main} /km`; }
  else if(s.zone) target = ZONES[s.zone].name;
  else if(s.test && s.w===0 && valid(t)) target = `${t} m in 6 minutes`;
  else if(s.test && s.w===PROG.retest && valid(r)) target = `${r} m in 6 minutes`;
  else if(s.test && s.w===PROG.retest2 && valid(parseFloat(state.retest2))) target = `${parseFloat(state.retest2)} m in 6 minutes`;
  const e = state.km["s"+i];
  return {
    top: (s.w===0 ? "BEFORE YOU START" : `WEEK ${s.w} · ${PHASES[s.w].toUpperCase()}`) + ` · ${runLabel(s).toUpperCase()}`,
    work: s.work, target, key,
    km: e && e.km > 0 ? km2(e.km) : null
  };
}

/* ============================ WORKOUT AS TEXT ============================
   Plain steps to paste into an app that builds a workout from a description (ROXFIT's Hype), which
   then sends it to Garmin. Every step has one number, because a watch step can't hold a range:
   a range uses its lower end (30\u201340 min becomes 30, 60\u201390 sec rest becomes 60). */
const lowEnd = t => String(t).replace(/(\d+)\u2013\d+/g, "$1");
function restText(t){   // "1 min" -> "60 sec", "2 min easy jog" -> "2 min easy jog"
  return lowEnd(t).replace(/^1 min$/, "60 sec");
}
let shOne = false;   // test workouts only: include the optional 1-min test in the copied steps
// Every copied workout starts with an open warm-up and ends with an open cool-down (until lap), unless the
// session sets open: false. The planned minutes stay as the guide, 5 min where the plan doesn't list one.
function workoutSteps(s, sp, hr){
  const steps = planSteps(s, sp, hr); if(s.open === false) return steps;
  const lap = (what, min) => `${what} until I press lap (guide: ${min} min)`, easy = s.zone === "hr" ? "walk or jog easy" : "run easy";
  const re = /^(Warm up|Cool down): (.+?) (\d+) min( easy)?$/;
  const out = steps.map(x => { const m = re.exec(x.t); return m ? {t: lap(`${m[1]}: ${m[2]}${m[4] || ""}`, m[3])} : x; });
  if(!/^Warm up/.test(out[0].t)) out.unshift({t: lap(`Warm up: ${easy}`, 5)});
  if(!/^Cool down/.test(out[out.length-1].t)) out.push({t: lap(`Cool down: ${easy}`, 5)});
  return out;
}
function planSteps(s, sp, hr){
  const steps = [], add = (t, sub) => steps.push({t, sub});
  const p = s.zone && sp && s.zone !== "hr" ? pace(sp[s.zone]) : null;
  const at = p ? ` at ${p.main} per km (range ${p.fast} to ${p.slow})` : "";
  const inHr = hr ? `, heart rate ${hr.text.replace("\u2013", " to ")}` : ", easy enough to talk";
  const work = lowEnd(s.work), rest = s.rest ? restText(s.rest) : "";
  // Rests are open: the athlete presses lap to start the next rep. The time (and go heart rate) is only a guide.
  const open = (what, guide) => `${what} until I press lap (guide: ${guide})`;
  const cap = restCap(s), go = cap ? goNumber() : null;
  const restStep = !rest ? "" : /jog/.test(rest) ? open("Jog easy", rest.replace(" easy jog", ""))
    : open(s.walk ? "Walk" : "Rest", go ? `at least ${HR_FLOOR} sec, go at ${go} bpm or below, ${cap} sec max` : rest);
  const metres = (n, u) => u === "km" ? `${n} km` : `${n} m`;
  let m;
  if(s.test){
    add("Warm up: run 10 min easy");
    if(shOne){ add("Run 1 min as far as you can. This is a maximum effort test"); add(open("Walk or jog easy", "at least 15 min")); }
    add("Run 6 min as far as you can. This is a maximum effort test"); add("Cool down: walk or jog 5 min easy");
    return steps;
  }
  if(s.check){
    add("Warm up: run 10 min easy"); add("Run 12 min, steady or best effort. Record the distance"); add("Cool down: walk 5 min");
    return steps;
  }
  if(s.strides) add("Warm up: run 5 min easy");
  else if(s.warm) add(`Warm up: run ${s.warm} min easy`);
  if(s.strides) add(`Repeat ${s.strides} times:`, [`Run 200 m${sp ? ` at ${pace(sp.vo2).main} per km` : " fast but relaxed"}`, open("Walk back", "90 sec")]);
  if(s.halfSim){
    const rs = racePlan(), rp = rs ? ` at ${fmt(rs.pace)} per km` : at;
    ["500 m SkiErg", "25 m sled push", "500 m row", "50 wall balls"].forEach(x => { add(`Run 1 km${rp}`); add(`${x}, race weight, no rest before or after`); });
  } else if((m = /^(\d+) \u00d7 (\d+)\s*(km|m)$/.exec(work))){
    const rs = s.racePace ? racePlan() : null;
    add(`Repeat ${m[1]} times:`, [`Run ${metres(m[2], m[3])}${rs ? ` at ${fmt(rs.pace)} per km` : at}`, restStep].filter(Boolean));
  } else if((m = /^(.+?) \u00d7(\d+) rounds$/.exec(work))){
    const reps = m[1].split(", "), sub = [];
    reps.forEach((d, i) => { sub.push(`Run ${d} m${at}`); sub.push(i < reps.length-1 ? restStep : open("Rest", restText(s.roundRest || s.rest))); });
    add(`Repeat ${m[2]} times:`, sub);
  } else if(/^\d+\u00d7\d+(, \d+\u00d7\d+)*$/.test(work)){
    work.split(", ").forEach(b => { const [n, d] = b.split("\u00d7"); add(`Repeat ${n} times:`, [`Run ${d} m${at}`, restStep]); });
  } else if((m = /^(\d+) \u00d7 (\d+) min$/.exec(work))){
    add(`Repeat ${m[1]} times:`, [`Run ${m[2]} min${at}`, restStep]);
  } else if((m = /^(\d+) \u00d7 \((\d+) min run \+ (\d+) min walk\)$/.exec(work))){
    add(`Repeat ${m[1]} times:`, [`Run ${m[2]} min easy${inHr}`, `Walk ${m[3]} min`]);
  } else if((m = /^(\d+) min easy with 6 \u00d7 1 min/.exec(work))){
    const ends = Math.max(5, Math.floor((+m[1] - 12)/2));
    add(`Run ${ends} min easy${inHr}`); add("Repeat 6 times:", ["Run 1 min a little quicker, effort 5 out of 10", "Run 1 min easy"]); add(`Run ${Math.max(5, +m[1] - 12 - ends)} min easy${inHr}`);
  } else if((m = /^(\d+) min easy with 6 \u00d7 30 sec/.exec(work))){
    const ends = Math.max(5, Math.floor((+m[1] - 9)/2));
    add(`Run ${ends} min easy${inHr}`); add("Repeat 6 times:", ["Run 30 sec up a gentle hill", open("Walk back down", "60 sec")]); add(`Run ${Math.max(5, +m[1] - 9 - ends)} min easy${inHr}`);
  } else if((m = /^(\d+)km steady$/.exec(work))) add(`Run ${m[1]} km${at}`);
  else if((m = /^(\d+) min (continuous|run\/walk)/.exec(work))){
    if(m[2] === "run/walk" && s.w) add(`Repeat ${Math.round(+m[1]/5)} times:`, [`Run 4 min easy${inHr}`, "Walk 1 min"]);
    else add(`${m[2] === "run/walk" ? "Run and walk, your own mix," : "Run"} ${m[1]} min${s.zone === "hr" ? inHr : at}`);
  } else add(work);
  if((m = /\+ (\d+) \u00d7 20 sec strides$/.exec(work))) add(`Repeat ${m[1]} times:`, ["Run 20 sec fast but relaxed, not a sprint", open("Walk back", "90 sec")]);
  if(s.cool) add(`Cool down: run ${s.cool} min easy`);
  return steps;
}
function sessionFor(sid){
  if(sid[0] === "f"){ for(const w of fndSchedule()){ const x = fndSessions(w).find(y => y.id === sid); if(x) return {s: Object.assign({zone:"hr"}, x), name: `Run F${sid.slice(1).replace("_",".")} ${x.title}`, sp: null}; } return null; }
  if(sid[0] === "b"){ const w = +sid.slice(1), x = PROG.bonus && PROG.bonus[w]; return x ? {s: x, name: `Week ${w} ${x.title}`, sp: speedsForWeek(w)} : null; }
  const x = PROGRAM[+sid.slice(1)]; return x ? {s: x, name: x.w === 0 ? "6-minute test" : `${runLabel(x)} ${x.title}`, sp: speedsForWeek(x.w)} : null;
}
// Totals the assistant can check its own work against: steps, repeats and measured distance.
function workoutCheck(steps){
  let m = 0;
  const reps = [], metres = t => { const x = /^Run (\d+) (km|m)\b/.exec(t); return x ? +x[1] * (x[2] === "km" ? 1000 : 1) : 0; };
  steps.forEach((x, i) => {
    if(!x.sub){ m += metres(x.t); return; }
    const n = +/\d+/.exec(x.t)[0]; reps.push(`step ${i+1} repeats ${n} times`);
    x.sub.forEach(y => { m += n * metres(y); });
  });
  const laps = steps.reduce((a, x) => a + [x.t, ...(x.sub || [])].filter(y => /until I press lap/.test(y)).length, 0);
  return [`${steps.length} numbered step${steps.length === 1 ? "" : "s"}`, ...reps, laps ? `${laps} open step${laps === 1 ? "" : "s"} that end${laps === 1 ? "s" : ""} on a lap press` : "", m ? `the runs measured by distance add up to ${+(m/1000).toFixed(2)} km` : ""].filter(Boolean).join("; ");
}
function workoutText(sid){
  const o = sessionFor(sid); if(!o) return "";
  const age = Number(state.age), hr = validAge(age) ? zone2(age, state.maf) : null;
  const steps = workoutSteps(o.s, o.sp, hr);
  const body = steps.map((x, i) => `${i+1}. ${x.t}` + (x.sub ? "\n" + x.sub.map(y => `   - ${y}`).join("\n") : "")).join("\n");
  const has = re => re.test(body);
  const rules = [
    "Copy the steps exactly, in this order. Don't add, remove, merge or reorder any.",
    has(/Warm up|Cool down/) ? "Use only the warm up and cool down listed." : "Don't add a warm up or cool down.",
    has(/Repeat/) ? "Build each \"Repeat\" as one repeat block holding every line under it, the rest or walk included." : "",
    has(/until I press lap/) ? "Every step that says \"until I press lap\" is an open step, the warm up and cool down included. It must end only when I press the lap button, so I control when the next step starts. Never give it a timer, distance, pace or heart rate target. Put the guide in that step's notes." : "",
    has(/Walk \d+ min/) ? "Walk steps with a time are timed, with no pace target." : "",
    has(/per km/) ? "Paces are minutes per kilometre. Don't convert them to miles, speed or heart rate. If there's a range, use it as the target." : "",
    has(/heart rate \d/) ? "Heart rate is the target in beats per minute. Don't swap it for a pace." : "",
    has(/per km|heart rate \d/) ? "Steps with no target stay without one." : "Don't add pace or heart rate targets.",
    o.s.halfSim ? "Only use the stations listed." : "Running and walking only. No strength, stations or other machines.",
    "If you can't build a step exactly, tell me which one instead of changing it."
  ].filter(Boolean);
  return `Create a ${o.s.halfSim ? "run and station" : "running"} workout called "${o.name}".\n\nSTEPS\n${body}\n\nRULES\n${rules.map(r => "- " + r).join("\n")}\n\nCHECK BEFORE YOU FINISH\nThe workout must have ${workoutCheck(steps)}.`;
}
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; } catch(e){}
  // older browsers and embedded pages
  const a = document.createElement("textarea"); a.value = t; a.readOnly = true; a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  $("shModal").appendChild(a); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch(e){}
  a.remove(); return ok;
}

function drawShare(canvas, i){
  const L = shareLines(i);
  const COL = {hr:"#3ECF8E", aer:"#4CC0C0", lt:"#E4B700", vo2:"#FF6B55"};
  const fg = "#FFFFFF";
  const accent = shMono ? fg : (COL[L.key] || fg);
  const W = 1080, PAD = 70, BAR = 14, x = PAD + BAR + 34;
  const ctx = canvas.getContext("2d");
  // wrap the workout text, shrinking until it fits 2 lines
  let size = 104, lines = [];
  for(; size >= 56; size -= 6){
    ctx.font = `700 ${size}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
    lines = []; let line = "";
    for(const word of L.work.split(" ")){
      const test = line ? line + " " + word : word;
      if(ctx.measureText(test).width > W - x - PAD && line){ lines.push(line); line = word; } else line = test;
    }
    if(line) lines.push(line);
    if(lines.length <= 2) break;
  }
  const distSize = Math.round(size * 1.2);   // 20% larger than the workout line
  const distBlock = L.km ? distSize + 24 : 0;
  const H = PAD + 46 + lines.length*(size+6) + 44 + 40 + distBlock + 80 + PAD;
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0,0,W,H);
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = 22; ctx.shadowOffsetY = 4;
  // accent bar
  ctx.fillStyle = accent; ctx.fillRect(PAD, PAD, BAR, H - 2*PAD);
  let y = PAD + 34;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = accent; ctx.font = `600 34px "Barlow", Arial, sans-serif`;
  ctx.fillText(L.top, x, y); y += 26;
  ctx.fillStyle = fg; ctx.font = `700 ${size}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  lines.forEach(l => { y += size; ctx.fillText(l, x, y); y += 6; });
  y += 58;
  if(L.target){ ctx.fillStyle = accent; ctx.font = `700 55px "Barlow", Arial, sans-serif`; ctx.fillText(L.target, x, y); }
  y += 48;
  // logged distance — the hero number when the athlete has entered one
  if(L.km){
    y += distSize;
    ctx.fillStyle = fg; ctx.font = `800 ${distSize}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
    const num = L.km;
    ctx.fillText(num, x, y);
    const nw = ctx.measureText(num).width;
    ctx.fillStyle = accent; ctx.font = `700 ${Math.round(distSize*0.42)}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
    ctx.fillText("KM", x + nw + 14, y);
    y += 24;
  }
  // brand mark + wordmark
  y += 40;
  const markH = 84, markW = markH * 565/900;
  if(logoImg && logoImg.complete && logoImg.naturalWidth){
    ctx.save(); ctx.shadowBlur = 0; ctx.drawImage(logoImg, x, y - markH + 10, markW, markH); ctx.restore();
  }
  ctx.fillStyle = fg; ctx.font = `700 42px "Barlow", Arial, sans-serif`;
  ctx.fillText(state.coach || DEFAULT_TAG, x + markW + 20, y - 14);
}

// Progress card: story size, content down the right edge so the photo shows through on the left.
function drawProgress(canvas){
  const p = progressTotals();
  const cur = PROGRAM.find((s,i)=> s.w>0 && !state.ticks["s"+i]) || PROGRAM[PROGRAM.length-1];
  const cw = calendarWeek(), wkNow = cw.startsWith("wkf") ? `FOUNDATION WEEK ${cw.slice(3)}` : `WEEK ${cw ? cw.slice(2) : cur.w} \u00b7 ${PHASES[cw ? +cw.slice(2) : cur.w].toUpperCase()}`;
  const accent = shMono ? "#FFFFFF" : "#E4B700";
  const fg = "#FFFFFF";
  const W = 1080, H = 1920, PAD = 80, BAR = 14;
  const right = W - PAD, colW = 640, x = right;
  const ctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0,0,W,H);
  ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 4;
  ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";

  let y = 1080;
  // accent rule down the right side, alongside the block
  const blockTop = y - 60;
  ctx.fillStyle = accent; ctx.fillRect(right + 22, blockTop, BAR, 560);

  ctx.fillStyle = accent; ctx.font = `600 38px "Barlow", Arial, sans-serif`;
  const wk = weekWindow(weekOffset), past = weekOffset < 0;
  ctx.fillText(past ? `${fmtDay(wk.start)} \u2013 ${fmtDay(wk.last)}`.toUpperCase() : wkNow, x, y); y += 40;

  // this week is the hero number
  ctx.fillStyle = fg; ctx.font = `800 210px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  ctx.fillText(km2(p.week), x, y + 150); y += 168;
  ctx.fillStyle = accent; ctx.font = `700 60px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  ctx.fillText(past ? (weekOffset === -1 ? "KM LAST WEEK" : "KM THAT WEEK") : "KM THIS WEEK", x, y + 52); y += 116;

  ctx.fillStyle = fg; ctx.font = `800 96px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  ctx.fillText(past ? `RUNS: ${p.list.length}` : `RUNS: ${p.runs}`, x, y + 20); y += 74;

  // total sits underneath, smaller
  ctx.fillStyle = fg; ctx.globalAlpha = .85; ctx.font = `600 52px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  ctx.fillText(`${km2(p.total)} km total`, x, y + 20); ctx.globalAlpha = 1; y += 100;

  // logo + handle, right aligned
  const markH = 92, markW = markH * 565/900;
  ctx.font = `700 46px "Barlow", Arial, sans-serif`;
  const handle = state.coach || DEFAULT_TAG;
  ctx.fillStyle = fg; ctx.fillText(handle, x, y + 40);
  if(logoImg && logoImg.complete && logoImg.naturalWidth){
    const tw = ctx.measureText(handle).width;
    ctx.save(); ctx.shadowBlur = 0;
    ctx.drawImage(logoImg, x - tw - 20 - markW, y - markH + 50, markW, markH);
    ctx.restore();
  }
  ctx.textAlign = "left";
}

function drawCurrent(){
  $("shCanvas").parentNode.classList.toggle("tall", shMode === "progress");
  if(shMode === "progress") drawProgress($("shCanvas"));
  else drawShare($("shCanvas"), shIndex);
}

let shSid = "";
function paintShText(){ $("shSteps").textContent = workoutText(shSid).split("\n\n")[1].replace("STEPS\n", ""); }
$("shOne").addEventListener("change", e => { shOne = e.target.checked; paintShText(); $("shMsg").textContent = ""; });
// Two panes: the workout as text (copy) and the picture. A run you haven't logged opens on text.
function sharePane(p){
  $("shText").hidden = p !== "text"; $("shPic").hidden = p !== "pic"; $("shMsg").textContent = "";
  document.querySelectorAll('input[name="shpane"]').forEach(r => { r.checked = r.value === p; });
  if(p === "pic") drawCurrent();
}
async function openShare(sid){
  shSid = sid; shMono = false; $("shMono").textContent = "Monotone";
  const o = sessionFor(sid); if(!o) return;
  const pic = sid[0] === "s";   // pictures exist for plan runs only
  shIndex = pic ? +sid.slice(1) : 0;
  $("shTitle").textContent = o.name;
  $("shPanes").hidden = !pic;
  const one = sessionFor(sid); shOne = false; $("shOne").checked = false; $("shOneRow").hidden = !(one && one.s.test);
  paintShText();
  $("shCopy").textContent = "Copy workout";
  shMode = "session"; $("shView").textContent = "My progress";
  sharePane(pic ? "pic" : "text");
  $("shModal").hidden = false; $("shModal").querySelector(".shcard").scrollTop = 0;
  try { await document.fonts.load('700 84px "Barlow Condensed"'); await document.fonts.load('600 40px "Barlow"'); } catch(e){}
  await loadLogo();
  if(!$("shPic").hidden) drawCurrent();
}
$("shPanes").addEventListener("change", e=> sharePane(e.target.value));
$("shCopy").addEventListener("click", async ()=>{
  const ok = await copyText(workoutText(shSid));
  $("shCopy").textContent = ok ? "Copied" : "Copy workout";
  $("shMsg").textContent = ok ? "Now open ROXFIT, tap Hype and paste. Check the steps before you send it to Garmin." : "Couldn\u2019t copy. Press and hold the steps to select them.";
  if(ok) setTimeout(()=>{ $("shCopy").textContent = "Copy workout"; }, 3000);
});
$("program").addEventListener("click", e=>{
  const b = e.target.closest(".sh"); if(b) openShare(b.dataset.sid);
});
$("shClose").addEventListener("click", ()=>{ $("shModal").hidden = true; });
$("shModal").addEventListener("click", e=>{ if(e.target === $("shModal")) $("shModal").hidden = true; });
$("shMono").addEventListener("click", ()=>{
  shMono = !shMono; $("shMono").textContent = shMono ? "Colour" : "Monotone"; drawCurrent();
});
$("shView").addEventListener("click", ()=>{
  shMode = shMode === "session" ? "progress" : "session";
  $("shView").textContent = shMode === "progress" ? "This session" : "My progress";
  drawCurrent();
});
$("wkPrev").addEventListener("click", ()=>{ weekOffset--; updateStrip(); });
$("wkNext").addEventListener("click", ()=>{ if(weekOffset < 0) weekOffset++; updateStrip(); });
$("wkRuns").addEventListener("click", e=>{
  const b = e.target.closest("[data-share]"); if(b) openShare("s" + b.dataset.share);
});
$("shProg").addEventListener("click", async ()=>{
  try { await document.fonts.load('800 210px "Barlow Condensed"'); } catch(e){}
  await loadLogo();
  shMode = "progress"; $("shView").textContent = "This session";
  $("shTitle").textContent = "Share my progress"; $("shPanes").hidden = true; sharePane("pic");
  $("shMsg").textContent = ""; $("shModal").hidden = false;
});
$("shSave").addEventListener("click", ()=>{
  const canvas = $("shCanvas"), msg = $("shMsg");
  canvas.toBlob(async blob=>{
    if(!blob){ msg.textContent = "Couldn’t create the image. Please try again."; return; }
    const file = new File([blob], shMode === "progress" ? "hyrox-progress.png" : "hyrox-session.png", {type:"image/png"});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      try { await navigator.share({files:[file]}); msg.textContent = ""; return; }
      catch(err){ if(err && err.name === "AbortError"){ msg.textContent = ""; return; } }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = shMode === "progress" ? "hyrox-progress.png" : "hyrox-session.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 10000);
    msg.textContent = "Image saved. Check your downloads.";
  }, "image/png");
});

/* ============================ SAVE AS PDF ============================ */
// PDF core fonts only cover basic characters, so swap symbols for plain equivalents.
const pdfText = t => String(t).replace(/[–—−]/g,"-").replace(/×/g,"x").replace(/·/g,"|").replace(/±/g,"+/-").replace(/’/g,"'").replace(/…/g,"...").replace(/[^\x20-\x7E]/g,"");

// Rasterise the gold logo once so jsPDF can place it in the header.
let pdfLogo = null;
function loadPdfLogo(){
  if(pdfLogo) return Promise.resolve();
  return new Promise(done => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0);
      try { pdfLogo = c.toDataURL("image/png"); } catch(e){}
      done();
    };
    img.onerror = () => done();
    img.src = "logo-gold.png";
  });
}

// The PDF maker is large and rarely used, so it's fetched when More opens rather than holding up every start.
let pdfLib = null;
function loadPdfLib(){
  if(window.jspdf) return Promise.resolve(true);
  return pdfLib || (pdfLib = new Promise(done => {
    const x = document.createElement("script");
    x.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    x.onload = () => done(true); x.onerror = () => { pdfLib = null; x.remove(); done(false); };
    document.head.appendChild(x);
  }));
}
function buildPDF(){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:"mm", format:"a4"});
  const W = 210, H = 297, M = 14, CW = W - 2*M;
  const COL = {ink:[20,22,26], muted:[94,104,120], rule:[215,218,224], soft:[242,243,245],
    brand:[228,183,0], go:[138,79,168], hr:[46,139,87], aer:[31,138,138], lt:[168,133,10], vo2:[217,65,43]};
  const t = parseFloat(state.test), r = parseFloat(state.retest);
  const s1 = valid(t) ? speeds(t) : null, s2 = valid(r) ? speeds(r) : s1;
  const age = Number(state.age), hr = validAge(age) ? zone2(age, state.maf) : null;
  let y = M, page = 1;

  const footer = () => {
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...COL.muted);
    doc.text(pdfText("Prepared by @boomwilliams and @scotty_lev10  |  Pace calculations: Running Fatigue Factor method (aerobiccapacity.com). Zone 2: Maffetone MAF."), M, H-8);
    doc.text("Page " + page, W-M, H-8, {align:"right"});
  };
  const newPage = () => { footer(); doc.addPage(); page++; y = M; };
  const need = h => { if (y + h > H - 16) newPage(); };

  // Header
  // brand mark (added as an image if the logo has been rasterised, otherwise text only)
  const markW = 12.6, markH = markW * 900/546;
  if(pdfLogo){ try { doc.addImage(pdfLogo, "PNG", M, y - 1, markW, markH); } catch(e){} }
  const tx = M + markW + 5;
  doc.setFont("helvetica","bold"); doc.setFontSize(19); doc.setTextColor(...COL.ink);
  doc.text(`HYROX Running Program – ${PROG.weeks} weeks${PROG.custom ? " (custom)" : ""}`, tx, y+8.5);
  doc.setFont("helvetica","normal"); doc.setFontSize(11); doc.setTextColor(...COL.muted);
  doc.text(pdfText("Prepared by @boomwilliams and @scotty_lev10"), tx, y+14.5); y += 23;
  doc.setFont("helvetica","normal"); doc.setFontSize(9.5); doc.setTextColor(...COL.muted);
  const bits = [];
  if (valid(t)) bits.push("6-min test: " + t + " m");
  bits.push("Week "+PROG.retest+" retest: " + (valid(r) ? r + " m" : "not entered"));
  if (PROG.retest2) bits.push("Week "+PROG.retest2+" retest: " + (valid(parseFloat(state.retest2)) ? parseFloat(state.retest2) + " m" : "not entered"));
  if (validAge(age)) bits.push("Age: " + age);
  doc.text(pdfText(bits.join("   |   ")), M, y); y += 7;

  // Zones table
  const BL = testBlocks(), nc = BL.length, cw = (CW-46)/nc;
  const colX = [M].concat(BL.map((b,bi) => M + 46 + bi*cw));
  doc.setFillColor(...COL.ink); doc.rect(M, y, CW, 7, "F");
  doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(255,255,255);
  doc.text("Zone", colX[0]+3, y+4.8); BL.forEach((b,bi) => doc.text(`Weeks ${b.from}-${b.to}`, colX[bi+1]+2, y+4.8));
  y += 7;
  const zoneRow = (key, label, sub, cells, span) => {
    doc.setFillColor(...COL.soft); doc.rect(M, y, CW, 11, "F");
    doc.setFillColor(...COL[key]); doc.rect(M, y, 1.8, 11, "F");
    doc.setFont("helvetica","bold"); doc.setFontSize(10.5); doc.setTextColor(...COL[key]); doc.text(label, colX[0]+4, y+5);
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...COL.muted); doc.text(pdfText(sub), colX[0]+4, y+9);
    doc.setTextColor(...COL.ink);
    const cell = (x, v) => { doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.text(pdfText(v[0]), x+2, y+5);
      if (v[1]) { doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...COL.muted); doc.text(pdfText(v[1]), x+2, y+9); doc.setTextColor(...COL.ink); } };
    if (span) cell(colX[1], cells); else cells.forEach((c, ci) => cell(colX[ci+1], c));
    y += 11.6;
  };
  zoneRow("hr", "Zone 2 HR", "Zone 2 runs", hr ? [hr.text, "All weeks, walk if you go over " + hr.high] : ["Enter age in app", ""], true);
  for (const z of ["aer","lt","vo2"]) {
    const v = s => { if (!s) return ["Enter test in app",""]; const p = pace(s[z]); return [p.main + " /km", p.fast + "-" + p.slow + " /km"]; };
    zoneRow(z, ZONES[z].name, ZONES[z].desc, BL.map((b,bi) => { const d = parseFloat(state[b.field]);
      if (valid(d)) return v(speeds(d));
      return bi === 0 || !s1 ? v(null) : ["After retest", "uses latest test until then"]; }));
  }
  if (goNumber()) zoneRow("go", "Go HR", "Speed run rests", [goNumber() + " bpm", "All speed runs, start your next rep at or below " + goNumber()], true);
  y += 4;

  // Program
  const rightW = 44, leftX = M + 8, textW = CW - 8 - rightW - 4;
  let cur = -1;
  PROGRAM.forEach((s, i) => {
    const sp = speedsForWeek(s.w);
    const note = sessionFlat(sessionParts(s, sp));
    doc.setFontSize(8.5); const noteLines = note ? doc.splitTextToSize(pdfText(note), textW) : [];
    const hasRange = s.zone && s.zone !== "hr" && sp;
    const rowH = Math.max(10 + noteLines.length * 3.6, hasRange ? 12.5 : 10);
    const headH = s.w !== cur ? 10 : 0;
    need(headH + rowH);
    if (s.w !== cur) {
      cur = s.w;
      doc.setFillColor(...COL.ink); doc.rect(M, y, CW, 7.5, "F");
      doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.setTextColor(255,255,255);
      doc.text(s.w === 0 ? "Before you start" : `Week ${s.w}  -  ${PHASES[s.w]}`, M+3, y+5.2);
      if (s.w) { doc.setFont("helvetica","normal"); doc.setFontSize(8);
        doc.text(pdfText(srcForWeek(s.w)), W-M-3, y+5.2, {align:"right"}); }
      y += 9.5;
    }
    // tick box
    doc.setDrawColor(...COL.muted); doc.setLineWidth(0.3); doc.rect(M+1, y+1.2, 4, 4);
    // left text
    doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...COL.muted);
    doc.text(pdfText(runLabel(s) + "  |  " + s.title ), leftX, y+2.6);
    doc.setFont("helvetica","bold"); doc.setFontSize(11); doc.setTextColor(...(s.opt ? COL.muted : COL.ink));
    doc.text(pdfText(s.work), leftX, y+7.3);
    if (noteLines.length) { doc.setFont("helvetica","normal"); doc.setFontSize(8.5); doc.setTextColor(...COL.muted); doc.text(noteLines, leftX, y+11); }
    // right column
    const rx = W - M;
    if (s.zone) {
      const key = s.zone, p = sessionPace(s, sp), label = key === "hr" ? "ZONE 2" : (p ? p.name : ZONES[key].name).toUpperCase();
      doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(...COL[key]); doc.text(label, rx, y+2.6, {align:"right"});
      doc.setFontSize(11); doc.setTextColor(...COL.ink);
      if (key === "hr") { doc.text(hr ? pdfText(hr.text) : "Enter age", rx, y+7.3, {align:"right"}); }
      else if (p) { doc.text(p.main + " /km", rx, y+7.3, {align:"right"});
        if (p.fast) { doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...COL.muted); doc.text(p.fast + "-" + p.slow, rx, y+10.8, {align:"right"}); } }
      else { doc.text("Enter test", rx, y+7.3, {align:"right"}); }
    }
    y += rowH;
    doc.setDrawColor(...COL.rule); doc.setLineWidth(0.2); doc.line(M, y-1, W-M, y-1);
    y += 1;
  });
  footer();
  return doc;
}

$("pdf").addEventListener("click", async ()=>{
  closeMore();
  if (!valid(parseFloat(state.test))) { toast("Enter your 6-min test first so your paces are included."); return; }
  if (!window.jspdf) { toast("Getting your PDF ready\u2026"); if (!(await loadPdfLib())) { toast("Couldn\u2019t load the PDF maker. Check your connection and try again."); return; } hideToast(); }
  await loadPdfLogo();
  let blob;
  try { blob = buildPDF().output("blob"); } catch(e){ toast("Couldn’t create the PDF. Please try again."); return; }
  const name = `HYROX-Running-Program-${PROG.key}-week.pdf`;
  const file = new File([blob], name, {type:"application/pdf"});
  if (navigator.canShare && navigator.canShare({files:[file]})) {
    try { await navigator.share({files:[file], title:`HYROX Running Program – ${PROG.weeks} weeks`});  return; }
    catch(e){ if (e && e.name === "AbortError") {  return; } }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 10000);
  toast("PDF saved. Check your downloads.");
});

/* ============================ SYNC PROGRESS ============================
   Ticks and logged km are pushed to the coach's sheet a few seconds after the
   last change, so a burst of edits becomes one save.
*/
let syncTimer = null;
/* state.rows remembers which runs the sheet has, per plan, so unticking or clearing one can blank its row.
   First time on this version: assume everything ticked so far was sent. */
const hasRow = (p, id) => !!((p.ticks || {})[id] || (p.km || {})[id]);
if(!state.rows){
  state.rows = {};
  if(state.unlocked && state.share !== false) Object.entries({...state.store, [state.prog]: park()}).forEach(([k, p]) => {
    state.rows[k] = Object.fromEntries(Object.keys({...(p.ticks || {}), ...(p.km || {})}).filter(id => id[0] === "s" && hasRow(p, id)).map(id => [id, 1]));
  });
  save(state);
}
// One row per athlete for the coach: where they are, how it's going, and the newer inputs.
function athleteSummary(){
  if(!lastPlanNow.head) renderPlanNow();
  const cut = toISO(addDays(new Date(), -14));
  let hard = 0, last = "";
  Object.values(state.flog || {}).forEach(l => { if(l.on && l.on >= cut && l.feel === "hard") hard++; if(l.on && l.on > last) last = l.on; });
  let xmin = 0;
  Object.values(state.extra || {}).forEach(xs => xs.forEach(x => { if(x.on >= cut){ xmin += Number(x.min)||0; if(x.feel === "hard") hard++; } if(x.on > last) last = x.on; }));
  Object.values(state.km || {}).forEach(e => { if(e.on && e.on > last) last = e.on; });
  [state.on, state.fon].forEach(m => Object.values(m || {}).forEach(d => { if(d > last) last = d; }));
  const ff = state.test1 ? fatigue(parseFloat(state.test1), latest6()) : null;
  const chk = state.fchk && state.fchk.res ? Object.entries(state.fchk.res).sort((a,b) => b[0]-a[0])[0] : null;
  const goal = raceGoal();
  return {
    race: (state.custom && state.custom.race) || "",
    where: lastPlanNow.head, status: lastPlanNow.status,
    runs: Object.values(state.ticks || {}).filter(Boolean).length + Object.values(state.ftick || {}).filter(Boolean).length,
    last, hard14: hard, extra14: xmin,
    test1: state.test1 || "", ff: ff && !ff.err ? Math.round(ff.ff*1000)/10 : "", priority: ff && !ff.err ? ff.pri : "",
    check12: chk ? `${chk[1].m} m (F${chk[0]}, ${chk[1].ver})` : "",
    goal: goal ? fmtH(goal) : "", fnd: fnd() ? `${fnd().weeks} wks, ${fnd().track === "b" ? "run/walk" : "maintenance"}` : ""
  };
}
function queueSync(){
  queueBoard();   // its own opt-in, so it doesn't depend on sharing with a coach
  if(!state.unlocked || !state.email || state.share === false) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncProgress, 3000);
}
async function syncProgress(){
  if(!state.unlocked || state.share === false || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email)) return;
  const entries = [], summary = athleteSummary(), key = planKey(PROG), rows = state.rows[key] || (state.rows[key] = {});
  PROGRAM.forEach((s,i)=>{
    const id = "s"+i, done = !!state.ticks[id], e = state.km[id];
    if(!done && !e && !rows[id]) return;   // never sent, nothing to blank
    entries.push({id, prog:key, week:s.w, run:s.run, session:s.work, km:e?e.km:"", on:done || e ? runDate(id) : "", done});
  });
  entries.forEach(x => { if(x.done || x.km !== "") rows[x.id] = 1; });   // before sending: a lost reply mustn't hide a row
  save(state);
  try{
    const res = await fetch(SHEET_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"},
      body: JSON.stringify({kind:"progress", prog:key, name:state.name, email:state.email, coach:state.coach, entries, summary})});
    if((await res.json()).status !== "saved") return;
    entries.forEach(x => { if(!x.done && x.km === "" && !(key === planKey(PROG) && hasRow(state, x.id))) delete rows[x.id]; });
    save(state);
  }catch(e){ /* offline: the next change tries again */ }
}

async function sendRow(distance){
  const res = await fetch(SHEET_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"},
    body: JSON.stringify({name:state.name, email:state.email, coach:state.coach, prog:planKey(PROG), distance, website:$("website").value})});
  return (await res.json()).status;
}
/* Both send buttons (details screen and More) show the same progress: idle, busy, sent. */
let sendTimer = 0;
function setSend(mode){
  clearTimeout(sendTimer);
  const label = mode === "busy" ? (state.unlocked ? "Sending…" : "Unlocking…") : mode === "sent" ? "Sent to your coach" : state.unlocked ? "Send results to coach" : "Unlock my program";
  ["send","mSend"].forEach(id => { const b = $(id); b.classList.toggle("busy", mode === "busy"); b.classList.toggle("sent", mode === "sent");
    b.setAttribute("aria-disabled", mode === "busy"); b.querySelector(".lbl").textContent = label; });
  if(mode === "sent") sendTimer = setTimeout(()=> setSend("idle"), 4000);
}
let sending = false;
async function sendResults(fromMore){
  if(sending || $("send").classList.contains("sent")) return;   // no double sends
  const st = $("sendStatus"), ms = $("mSendSum"); st.className = "status"; st.textContent = "";
  const t = parseFloat(state.test), r = parseFloat(state.retest);
  const say = (msg, ok) => { st.textContent = msg; st.className = "status " + (ok ? "ok" : "bad"); ms.textContent = msg; };
  // Something missing: take them to the field that needs it.
  const need = (msg, id) => {
    if(fromMore || !state.unlocked) setTab("setup");
    say(msg, false); updateSummaries();
    const el = $(id); el.scrollIntoView({block:"center"}); el.focus({preventScroll:true});
    toast(msg);
  };
  if(!SHEET_URL) return say("Saving isn’t switched on yet. Your coach will share the live link.", false);
  if(!state.name) return need("Add your name first.", "name");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email)) return need("Enter a valid email.", "email");
  if(!valid(t)) return need("Enter your 6-min test distance first.", "test");
  if(!$("consent").checked) return need("Turn on sharing with your coach first.", "consent");
  // Race date typed but the plan not built yet: build it, so the right plan is unlocked and sent.
  if(!hasPlan() && $("raceDate").value && !customFromRace($("raceDate").value).err && !customFromRace($("raceDate").value).late && !(await buildPlan(true))) return;
  const dists = [t]; if(valid(r) && r!==t) dists.push(r);
  const r2 = parseFloat(state.retest2); if(PROG.retest2 && valid(r2) && !dists.includes(r2)) dists.push(r2);
  sending = true; setSend("busy");
  try{
    const results = [];
    for(const d of dists) results.push(await sendRow(d));
    if(results.some(x => x==="error" || x==="invalid")){ setSend("idle"); say("Couldn’t send. Check your details and try again.", false); return; }
    state.sent = dists.join(" m, ")+" m";
    const first = !state.unlocked; state.unlocked = true;
    save(state); applyLock(); updateSummaries(); queueSync();
    if(first){ render(); updateStrip(); setTab("week"); toast("Unlocked. Your paces are ready."); return; }
    setSend("sent");
    say(results.every(x => x==="duplicate") ? "Already sent. Nothing new to add." : "Sent. Your coach can see your results.", true);
  }catch(e){ setSend("idle"); say("Couldn’t reach the sheet. Check your connection and try again.", false); }
  finally{ sending = false; }
}
$("send").addEventListener("click", ()=> sendResults(false));
$("mSend").addEventListener("click", ()=> sendResults(true));
// The switch is remembered. Off means nothing is sent, including the automatic progress updates.
$("consent").checked = state.share === undefined ? !!state.sent : !!state.share;
$("consent").addEventListener("change", e=>{
  state.share = e.target.checked; save(state);
  if(state.share) queueSync(); else clearTimeout(syncTimer);
});

/* ============================ CALENDAR (.ics) ============================ */
const DAY_NAMES = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];   // index 0 = Monday
const APP_URL = "https://bigboomy.github.io/hyrox-run-program/";
const ZONE_ICON = {hr:"🟩", aer:"🟦", lt:"🟨", vo2:"🟥"};

function nextMonday(){
  const d = new Date(); d.setHours(0,0,0,0);
  const add = 7 - ((d.getDay()+6)%7);  // always the coming Monday (Mon -> next Mon, Sun -> tomorrow)
  d.setDate(d.getDate()+add); return d;
}
function toISO(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function parseISO(v){ const [y,m,d] = v.split("-").map(Number); return new Date(y, m-1, d); }
function addDays(d,n){ const x = new Date(d); x.setDate(x.getDate()+n); return x; }
const mondayIdx = d => (d.getDay()+6)%7;

// The chosen days, in the order they occur in a 7-day window starting on `from`.
function datesInWindow(from){
  const out = [];
  for(let i=0;i<7;i++){ const d = addDays(from,i); if(state.days.includes(mondayIdx(d))) out.push(d); }
  return out;
}

function renderDays(){
  $("days").querySelectorAll(".day").forEach(n=>n.remove());
  DAY_NAMES.forEach((n,i)=>{
    const on = state.days.includes(i);
    const lab = document.createElement("label"); lab.className = "day";
    lab.innerHTML = `<input type="checkbox" value="${i}" ${on?"checked":""} ${!on && state.days.length>=3?"disabled":""} aria-label="${n}"><span>${n}</span>`;
    $("days").appendChild(lab);
  });
  // warn if Run 1 and Run 2 fall on consecutive days
  let warn = "";
  if(state.days.length===3 && state.start){
    const w = datesInWindow(parseISO(state.start));
    if(w.length===3 && (w[1]-w[0])/864e5===1) warn = "Heads up: Run 1 (speed) and Run 2 are on back-to-back days. Try to leave a rest day between them if you can.";
  }
  $("dayWarn").textContent = warn;
}

function icsEscape(t){ return String(t).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n"); }
// Fold lines at 75 bytes (RFC 5545) without splitting multi-byte characters.
function fold(line){
  const enc = new TextEncoder(); let out = "", cur = "", bytes = 0;
  for(const ch of line){
    const b = enc.encode(ch).length;
    if(bytes + b > (out ? 74 : 75)){ out += (out ? "\r\n " : "") + cur; cur = ""; bytes = 0; }
    cur += ch; bytes += b;
  }
  return out + (out ? "\r\n " : "") + cur;
}
const ymd = d => toISO(d).replace(/-/g,"");

function buildEvents(fromWeek, toWeek, includeTest){
  const t = parseFloat(state.test), r = parseFloat(state.retest);
  const s1 = valid(t) ? speeds(t) : null;
  const s2 = valid(r) ? speeds(r) : s1;           // no retest: later weeks keep first-test paces
  const start = parseISO(state.start);
  const events = [];
  PROGRAM.forEach(s=>{
    if(s.w===0 && (!includeTest || joinWeek())) return;
    if(s.w!==0 && (s.w<Math.max(fromWeek, joinWeek()) || s.w>toWeek)) return;   // nothing from before they joined
    const windowStart = addDays(start, (s.w===0 ? -1 : s.w-1)*7);
    const slots = datesInWindow(windowStart);
    const runNo = s.w===0 ? 1 : parseInt(s.run.replace(/\D/g,""),10);
    const date = slots[runNo-1];
    const sp = speedsForWeek(s.w);
    let title, desc = [];
    const age = Number(state.age), hr = validAge(age) ? zone2(age, state.maf) : null;
    if(s.zone==="hr"){
      title = `${ZONE_ICON.hr} ${s.title} – ${s.work}${hr?" @ "+hr.text:""}`;
      desc.push(hr ? `Zone 2 heart rate: ${hr.text}. Stay between ${hr.low} and ${hr.high} bpm; walk if you go over ${hr.high} (Maffetone MAF, 180 \u2212 age \u00b1 5).` : "Enter your age in the app to see your Zone 2 heart rate.");
    } else if(s.zone){
      const p = sessionPace(s, sp);
      title = `${ZONE_ICON[s.zone]} ${s.title} – ${s.work}${p?" @ "+p.main+"/km":""}`;
      desc.push(p ? `${p.name === "Race pace" ? "Goal race" : p.name} pace: ${p.main} /km${p.fast ? ` (range ${p.fast}–${p.slow})` : ""}` : "Enter your 6-min test in the app to see your pace.");
    } else {
      title = `📋 ${s.title} – ${s.work}`;
    }
    const note = sessionFlat(sessionParts(s, sp));
    if(note) desc.push(note);
    desc.push(`Week ${s.w===0?"0 (before you start)":s.w}${s.w?" – "+PHASES[s.w]:""}`);
    desc.push("Prepared by @boomwilliams and @scotty_lev10 – open your program: " + APP_URL);
    events.push({uid:`hyrox-${PROG.key}wk-w${s.w}-r${runNo}-${ymd(start)}@bigboomy.github.io`, date, title, desc:desc.join("\n")});
  });
  return events;
}

function buildICS(events){
  const now = new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//boomwilliams//HYROX Running Program//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:HYROX Running Program"];
  events.forEach(e=>{
    lines.push("BEGIN:VEVENT","UID:"+e.uid,"DTSTAMP:"+now,
      "DTSTART;VALUE=DATE:"+ymd(e.date),"DTEND;VALUE=DATE:"+ymd(addDays(e.date,1)),
      "SUMMARY:"+icsEscape(e.title),"DESCRIPTION:"+icsEscape(e.desc),"URL:"+APP_URL,"TRANSP:TRANSPARENT","END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

function downloadICS(filename, text){
  const blob = new Blob([text], {type:"text/calendar;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 4000);
}

function updateSummaries(){
  const nm = (state.name||"").trim();

  const gz = goNumber();
  const ffv = state.test1 ? fatigue(parseFloat(state.test1), latest6()) : null;
  $("speedSum").textContent = "Target pace per km for each zone" + (gz ? ` \u00b7 go HR ${gz} bpm` : "") + (ffv && !ffv.err ? ` \u00b7 priority: ${ffv.pri.toLowerCase()}` : "");
  $("sendSum").textContent = $("mSendSum").textContent = state.sent ? `Last sent: ${state.sent}` : "Not sent yet";
  const d = state.days.length===3 ? state.days.map(i=>DAY_NAMES[i]).join(" · ") : "Choose 3 days";
  const st = state.start ? parseISO(state.start).toLocaleDateString(undefined,{day:"numeric",month:"short"}) : "";
  $("calSum").textContent = state.days.length===3 && st ? `${d}, starts ${st}` : "Choose 3 training days and a start date";
}

function calReady(){
  if(state.days.length!==3){ $("calMsg").textContent = "Choose exactly 3 training days first."; return false; }
  if(!state.start){ $("calMsg").textContent = "Choose your Week 1 start date first."; return false; }
  return true;
}
function updateCalHints(){
  const hasT = valid(parseFloat(state.test)), hasR = valid(parseFloat(state.retest));
  const rng = `Weeks ${PROG.retest+1}–${PROG.weeks}`;
  $("cal2").textContent = `Add ${rng} (${hasR ? "retest" : "current"} paces)`;
  $("cal2").title = hasR ? `Uses your Week ${PROG.retest} retest` : "No retest entered, so your first test paces are used";
  if(!$("calMsg").dataset.sticky) $("calMsg").textContent = !hasT ? "Tip: enter your 6-min test first so paces are included in your calendar." : "";
}

$("days").addEventListener("change", e=>{
  if(e.target.type!=="checkbox") return;
  const i = +e.target.value;
  state.days = e.target.checked ? [...state.days, i].slice(0,3) : state.days.filter(x=>x!==i);
  state.days.sort((a,b)=>a-b); save(state); renderDays(); updateSummaries();
});
$("startDate").addEventListener("change", e=>{ state.start = e.target.value; save(state); renderDays(); updateSummaries(); });
$("cal1").addEventListener("click", ()=>{
  if(!calReady()) return;
  downloadICS(`hyrox-${PROG.key}wk-test-and-weeks-1-${PROG.retest}.ics`, buildICS(buildEvents(1,PROG.retest,true)));
  $("calMsg").dataset.sticky = "1";
  $("calMsg").textContent = `Added your test and Weeks 1–${PROG.retest}. After your Week ${PROG.retest} retest, enter it in My details and add Weeks ${PROG.retest+1}–${PROG.weeks}.`;
});
$("cal2").addEventListener("click", ()=>{
  if(!calReady()) return;
  const hasR = valid(parseFloat(state.retest));
  downloadICS(`hyrox-${PROG.key}wk-weeks-${PROG.retest+1}-${PROG.weeks}.ics`, buildICS(buildEvents(PROG.retest+1,PROG.weeks,false)));
  $("calMsg").dataset.sticky = "1";
  $("calMsg").textContent = `Added Weeks ${PROG.retest+1}–${PROG.weeks} ` + (hasR ? "with your retest paces." : "using your first test paces (no retest entered).");
});
if(!state.start){ state.start = toISO(nextMonday()); save(state); }
$("startDate").value = state.start;
renderDays();
renderCoaches();
if(!hasPlan()) customOpen = true;
renderProgPick();
$("progPick").addEventListener("click", async e=>{
  const btn = e.target.closest && e.target.closest("[data-prog]");
  let k = btn && btn.dataset.prog;
  if(!k) return;
  if(k === "custom"){
    // One plan button: opens and closes the race-date setup.
    customOpen = !customOpen;
    renderProgPick();
    if(customOpen && !hasPlan()) $("raceDate").focus();
    return;
  }
  if(k !== state.prog && (Object.keys(state.ticks).length || Object.keys(state.km).length)){
    const kept = state.store[k] && (Object.keys(state.store[k].ticks||{}).length || Object.keys(state.store[k].km||{}).length);
    if(!(await askConfirm(`Switch to the ${progName(PROGRAMS[k])}?\nYour ${progName(PROG)} ticks and distances are kept. Switch back any time to see them.` + (kept ? `\nYou already have progress saved on the ${progName(PROGRAMS[k])}. It will be restored.` : ""), "Switch", "Cancel"))) return;
  }
  if(!PROGRAMS[k].custom) customOpen = false;
  else if(btn.dataset.prog === "custom") customOpen = true;   // one tap: switch to the custom plan AND open its setup
  setProgram(k);
  renderProgPick();
});

$("nowSel").addEventListener("change", async ()=>{
  const d = +$("nowSel").value - planWeekNow(), m = d ? weekMove(d) : null; if(!m) return renderNowWeek();
  const old = parseISO(state.custom.start), start = addDays(old, -7*d);
  if(!(await askConfirm(`Move to Week ${m.to}?\nWeek 1 ${start > new Date() ? "will start" : "becomes"} ${fmtDay(start)} instead of ${fmtDay(old)}. Your sessions, ticks and test results stay.\n\n${moveText(m)} Every week after it keeps its date, including race week.\n\nAdded this plan to your calendar? Delete those events and add it again.`, `Move to Week ${m.to}`, "Cancel"))) return renderNowWeek();
  const was = JSON.stringify(state);
  moveWeek(m, toISO(start));
  setTab("week"); toast(`You\u2019re in Week ${m.to}`, ()=>{ state = JSON.parse(was); usePlan(); }, 12000);
});
$("raceDate").addEventListener("input", previewCustom);
$("raceDate").addEventListener("change", previewCustom);
document.querySelectorAll('input[name="startq"]').forEach(x => x.addEventListener("change", ()=>{ startTouched = true; previewCustom(); }));
document.querySelectorAll('input[name="resq"]').forEach(x => x.addEventListener("change", ()=>{ resPick.on = x.value === "y"; previewCustom(); }));
document.querySelectorAll('input[name="restick"]').forEach(x => x.addEventListener("change", ()=>{ resPick.tick = x.value === "y"; previewCustom(); }));
$("resWeek").addEventListener("change", ()=>{ resPick.week = +$("resWeek").value || 0; previewCustom(); });
document.querySelectorAll('input[name="fndq"]').forEach(r => r.addEventListener("change", previewCustom));
$("customGo").addEventListener("click", ()=> buildPlan(false));
const ticked = o => Object.values(o || {}).filter(Boolean).length;
/* A plan for a new race. The old one goes into state.past (so it's in every backup), then its ticks, Foundation and
   added runs are cleared. The latest 6-min test becomes the starting test. The coach's sheet keeps the old rows: each is
   replaced when the athlete does that run again. */
function startFresh(key){
  const snap = (prog, p) => ({prog, saved: today(), race: (state.custom || {}).race || "", start: (state.custom || {}).start || "", ...p});
  const F = ["ftick","fon","flog","fchk","extra","test","retest","retest2"], past = state.past || (state.past = []);
  if(ticked(state.ticks) || ticked(state.ftick) || Object.keys(state.km).length) keepStats("p" + Date.now());
  if(ticked(state.ticks) || ticked(state.ftick) || Object.keys(state.extra || {}).length) past.push(snap(state.prog, {...park(), ...Object.fromEntries(F.map(k => [k, state[k]]))}));
  if(key !== state.prog && state.store[key] && ticked(state.store[key].ticks)) past.push({prog: key, saved: today(), ...state.store[key]});
  state.past = past.slice(-6);
  unpark({}); delete state.store[key]; delete state.rows[planKey(ensureProgram(key))];
  state.ftick = {}; state.fon = {}; state.flog = {}; state.fchk = {ver:"", res:{}}; state.extra = {};
  const t = latest6();
  if(valid(t)){ state.test = String(t); state.retest = ""; state.retest2 = ""; ["test","retest","retest2"].forEach(k => { $(k).value = state[k]; }); }
  openDone.clear();
}
async function buildPlan(quiet){
  const r = customFromRace($("raceDate").value), lv = $("level").value;
  if(r.err){ const m = $("customMsg"); m.className = "cbmsg bad"; m.textContent = r.err; return false; }
  const key = `c${r.n}${lv}${r.early ? "x" : ""}`, tickOld = !!r.resume && resumeTick();
  const was = state.custom || {}, start = toISO(r.start), sameWeek = hasPlan() && was.start === start;
  // Same race week: Foundation carries on from where it is instead of starting again.
  const keepF = r.far && sameWeek && was.fnd ? was.fnd : null;
  // Only the 6-min test done on the example plan: bring it along, nothing to ask about.
  const testOnly = !hasPlan() && state.ticks.s0 && !Object.keys(state.km).length && !Object.keys(state.ticks).some(k => k !== "s0" && state.ticks[k]) ? {day: state.on.s0} : null;
  const mine = ticked(state.ticks), here = key === state.prog ? mine : ticked((state.store[key] || {}).ticks);
  const fOld = ticked(state.ftick);
  let fresh = !sameWeek && !testOnly;
  const st = planStats(livePlan());
  if(!testOnly && !sameWeek && st && st.done && hasPlan()){
    if(!(await askConfirm(`You finished your ${st.weeks}-week plan, with ${st.runs} of ${st.total} runs done.\nIt\u2019s saved in Completed plans, and you keep your records and badges.\n\nYour new plan starts fresh. Your latest 6-min test sets your paces.`, "Start my new plan", "Cancel"))) return false;
  } else if(!testOnly && !sameWeek && (here || fOld)){
    const n = here || mine + fOld, a = await askConfirm(`Is this for a new race?\nYou have ${n} run${n===1?"":"s"} ticked from an earlier plan.\n\nStart fresh: no ticks, and your latest 6-min test sets your paces. You keep your records and badges.\n\nKeep my ticks: choose this if you\u2019re only changing the date.`, "Start fresh", "Cancel", "Keep my ticks");
    if(!a) return false;
    fresh = a !== "alt";
  } else if(!testOnly && key !== state.prog && (mine || Object.keys(state.km).length)){
    if(!(await askConfirm(`Switch to a ${r.n}-week custom plan?\nYour ${progName(PROG)} ticks and distances are kept in your backup.`, "Switch", "Cancel"))) return false;
  }
  if(fresh) startFresh(key);
  else if(key !== state.prog){ keepStats("store:" + state.prog); delete state.hist["store:" + key]; }   // that plan's ticks come back, so they count as this one's
  const track = (document.querySelector('input[name="fndq"]:checked') || {}).value || "b";
  const join = r.join || (sameWeek && key === state.prog ? was.join : 0);
  state.custom = {race: $("raceDate").value, level: lv, start, n: r.n, x: !!r.early};
  if(join) state.custom.join = join;
  if(r.far) state.custom.fnd = {from: keepF ? keepF.from : toISO(r.from), weeks: keepF ? keepF.weeks : r.fw, track};
  state.start = toISO(r.start);           // the calendar starts where the plan does
  if($("startDate")) $("startDate").value = state.start;
  ensureProgram(key);
  customOpen = true;
  if(key === state.prog){ save(state); renderProgPick(); render(); updateStrip(); updateCalHints(); updateSummaries(); }
  else {
    setProgram(key);
    if(testOnly && !state.ticks.s0){ state.ticks.s0 = true; if(testOnly.day) state.on.s0 = testOnly.day; save(state); }
  }
  // Weeks before the one they joined at: ticked if they say they did them, otherwise set aside so nothing nags about them.
  if(r.join && (tickOld || fresh || testOnly)) PROGRAM.forEach((s, i) => {
    if(s.w >= r.join) return;
    if(tickOld) state.ticks["s"+i] = true; else if(!s.test && !state.ticks["s"+i]) state.skip["s"+i] = true;
  });
  if(typeof renderDays === "function") renderDays();
  customOpen = false; startTouched = false; resPick = {};   // plan built: fold the setup away
  renderProgPick();
  viewWeek = defaultWeek(); render(); updateStrip(); queueSync();
  if(!quiet){
    if(state.unlocked){ setTab("week"); toast("Your plan is ready."); }
    else { $("youBox").scrollIntoView({behavior: calm() ? "auto" : "smooth", block:"start"}); toast("Plan built. Now add your details."); }
  }
  return true;
}

/* ============================ BACKUP & RESTORE ============================
   Everything lives in this browser only. A backup file lets an athlete move to a new phone
   or recover after clearing browser data. The file is the whole saved state, as JSON. */
const BACKUP_APP = "hyrox-run-program";
function backupName(){ const n = (state.name || "my").trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my"; return `HYROX-run-${n}-${toISO(new Date())}.json`; }
function daysSince(iso){ return iso ? Math.floor((mondayOf(new Date()) - mondayOf(parseISO(iso))) / (24*3600*1000)) : Infinity; }
function renderBackup(){
  const sum = $("bkSum"), msg = $("bkLast"); if(!sum) return;
  const n = Object.values(state.ticks || {}).filter(Boolean).length + Object.values(state.ftick || {}).filter(Boolean).length;
  const d = daysSince(state.lastBackup);
  const stale = n >= 3 && d >= 28;
  sum.textContent = state.lastBackup ? `Last saved ${fmtDay(parseISO(state.lastBackup))}${stale ? " \u00b7 time for a new backup" : ""}` : (n >= 3 ? "Not backed up yet \u00b7 save a copy" : "Keep a copy for a new phone");
  sum.classList.toggle("due", stale || (!state.lastBackup && n >= 3));
  msg.textContent = state.lastBackup ? `Last backup: ${fmtDay(parseISO(state.lastBackup))}.` : "";
}
async function saveBackup(){
  const name = backupName();
  state.lastBackup = toISO(new Date()); save(state);
  const text = JSON.stringify({app: BACKUP_APP, v: 1, saved: new Date().toISOString(), state}, null, 1);
  const bytes = new TextEncoder().encode(text);
  try {
    let dl = null;
    try { dl = window.claude && await window.claude.use("downloads"); } catch(e){}
    if(dl){ await dl.save({filename: name, data: bytes}); }
    else {
      const file = typeof File === "function" ? new File([bytes], name, {type:"application/json"}) : null;
      if(file && navigator.canShare && navigator.canShare({files:[file]}) && /iphone|ipad|android/i.test(navigator.userAgent)){
        await navigator.share({files:[file], title:"HYROX run backup"});
      } else {
        const url = URL.createObjectURL(new Blob([bytes], {type:"application/json"}));
        const a = document.createElement("a"); a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      }
    }
    $("bkMsg").textContent = "Saved. Keep the file somewhere safe (Files, Drive or email it to yourself).";
  } catch(err){
    if(err && (err.name === "AbortError" || err.code === "declined")){ $("bkMsg").textContent = ""; return; }
    $("bkMsg").textContent = "Couldn\u2019t save the file. Try again.";
  }
  renderBackup();
}
async function restoreBackup(file){
  const m = $("bkMsg");
  let data;
  try { data = JSON.parse(await file.text()); } catch(e){ m.textContent = "That file isn\u2019t a backup from this app."; return; }
  if(!data || data.app !== BACKUP_APP || !data.state || typeof data.state !== "object"){ m.textContent = "That file isn\u2019t a backup from this app."; return; }
  const st = data.state, when = data.saved ? fmtDay(new Date(data.saved)) : "an unknown date";
  const n = Object.values(st.ticks || {}).filter(Boolean).length;
  if(!(await askConfirm(`Restore the backup from ${when}${st.name ? " (" + st.name + ")" : ""}?\n${n} ticked session${n === 1 ? "" : "s"}. This replaces everything saved on this device.`, "Restore", "Cancel"))) return;
  if(!st.board && state.board && st.email === state.email) st.board = state.board;   // joined after this backup: keep the username
  // Rows sent since this backup was made still need blanking if the backup doesn't have them.
  if(st.email === state.email){ const rs = st.rows || (st.rows = {}); [st.store || {}, {[st.prog]: st}].forEach(o => Object.entries(o).forEach(([k, p]) => { rs[k] = rs[k] || {}; Object.keys(p.ticks || {}).forEach(id => { if(id[0] === "s" && p.ticks[id]) rs[k][id] = 1; }); }));
    Object.entries(state.rows || {}).forEach(([k, v]) => { rs[k] = {...(rs[k] || {}), ...v}; }); }
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){ m.textContent = "Couldn\u2019t restore on this device."; return; }
  location.reload();
}
$("bkSave").addEventListener("click", saveBackup);
$("bkLoad").addEventListener("click", () => $("bkFile").click());
$("bkFile").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if(f) restoreBackup(f); });

renderHr();
render();
updateCalHints();
renderBackup();
updateSummaries();
applyLock();
updateStrip();

// Left open since another day: move on to the right week when the athlete comes back to it.
let shownDay = today();
document.addEventListener("visibilitychange", ()=>{
  if(document.hidden || shownDay === today()) return;
  const was = viewWeek, wasNow = lastNow; shownDay = today(); lastNow = calendarWeek();
  if(was === wasNow) viewWeek = defaultWeek();
  render(); updateStrip(); queueBoard();
});
let lastNow = calendarWeek();

/* ============================ TAB BAR, DIALOGS ============================ */
document.addEventListener("click", e=>{
  const w = e.target.closest("[data-week]"); if(w){ setWeek(w.dataset.week, {keepScroll: !!w.closest("#wkBtns")}); return; }
  const t = e.target.closest("button[data-tab]"); if(!t) return;
  if(t.dataset.tab === "week" && viewWeek !== defaultWeek()) setWeek(defaultWeek());   // "This week" always means this week
  setTab(t.dataset.tab, t.dataset.focus);
});
$("moreBtn").addEventListener("click", ()=>{ if($("moreSheet").hidden) openMore(); else closeMore(); });
$("moreDone").addEventListener("click", closeMore);
document.querySelectorAll('input[name="theme"]').forEach(r => r.addEventListener("change", ()=>{ state.theme = r.value; save(state); applyTheme(); }));
applyTheme();
// Drag the top of the sheet down to close it.
(function(){
  const head = $("sheetHead"), sheet = head.parentNode; let y0 = null, dy = 0;
  head.addEventListener("pointerdown", e=>{ if(e.target.closest("button")) return; y0 = e.clientY; dy = 0; sheet.classList.remove("dragged"); head.setPointerCapture(e.pointerId); });
  head.addEventListener("pointermove", e=>{ if(y0 == null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; });
  const end = ()=>{ if(y0 == null) return; y0 = null; if(dy > 90) closeMore(); else sheet.classList.add("dragged"); sheet.style.transform = ""; };
  head.addEventListener("pointerup", end); head.addEventListener("pointercancel", end);
})();
$("moreSheet").addEventListener("click", e=>{ if(e.target === $("moreSheet")) closeMore(); });
$("mShare").addEventListener("click", ()=>{ closeMore(); $("shProg").click(); });
$("toastUndo").addEventListener("click", ()=>{ const f = toastUndo; hideToast(); if(f) f(); });
// Keyboard: Escape closes, Tab stays inside whichever dialog is open, focus goes back afterwards.
const DIALOGS = ["cfModal","dayModal","pbModal","arModal","shModal","moreSheet"];
const openDialog = () => DIALOGS.map($).find(d => !d.hidden);
let backTo = null;
document.addEventListener("focusin", e=>{ if(!e.target.closest(".shmodal,.sheetwrap")) backTo = e.target; });
DIALOGS.forEach(id => new MutationObserver(()=>{
  if(openDialog() || !backTo || !backTo.isConnected || !backTo.matches("button,summary,input[type=checkbox]") || !backTo.offsetParent) return;
  if(document.activeElement && document.activeElement !== document.body && !document.activeElement.closest("[hidden]")) return;
  backTo.focus({preventScroll:true});
}).observe($(id), {attributes:true, attributeFilter:["hidden"]}));
document.addEventListener("keydown", e=>{
  const d = openDialog(); if(!d) return;
  if(e.key === "Escape"){ if(d.id === "moreSheet") closeMore(); if(d.id === "shModal" || d.id === "dayModal" || d.id === "pbModal") d.hidden = true; return; }
  if(e.key !== "Tab") return;
  const f = [...d.querySelectorAll("button,input,select,a[href],summary")].filter(x => !x.disabled && x.offsetParent);
  if(!f.length) return;
  const i = f.indexOf(document.activeElement);
  if(i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length-1)){ e.preventDefault(); f[e.shiftKey ? f.length-1 : 0].focus(); }
});
// The bar steps aside while the phone keyboard is up.
const typing = el => el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=date])');
let kbTimer = 0;   // short wait, so the bar never slides under a finger mid-tap
const kbOff = ()=>{ clearTimeout(kbTimer); kbTimer = setTimeout(()=> document.body.classList.remove("kb"), 250); };
document.addEventListener("focusin", e=>{
  if(typing(e.target) && matchMedia("(pointer: coarse)").matches){ clearTimeout(kbTimer); document.body.classList.add("kb"); } else kbOff();
});
document.addEventListener("focusout", kbOff);
// Folded gym and float options still print.
addEventListener("beforeprint", ()=> document.querySelectorAll(".optd:not([open])").forEach(d => { d.open = true; d.dataset.p = "1"; }));
addEventListener("afterprint", ()=> document.querySelectorAll(".optd[data-p]").forEach(d => { d.open = false; delete d.dataset.p; }));
addEventListener("resize", ()=>{ pickAt = ""; centreWeek(); });
setTab(state.unlocked ? "week" : "setup");
showRunFromHash();

/* ============================ ADD TO HOME SCREEN ============================ */
(function(){ try {
  if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
  const ua = navigator.userAgent;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(ua);
  const box = $("install"), btn = $("installBtn"), help = $("ihelp");
  let deferred = null;
  if(standalone) return;                                  // already installed: keep button hidden
  const showHelp = html => { help.innerHTML = html; help.hidden = false; };
  if(inApp){
    box.hidden = false;
    btn.addEventListener("click", ()=> showHelp(`Open this page in ${isIOS?"Safari":"Chrome"} first: tap <b>⋯</b> (top right) then <b>Open in ${isIOS?"browser":"Chrome"}</b>. Then tap this button again.`));
    return;
  }
  if(isIOS){
    box.hidden = false;
    btn.addEventListener("click", ()=> showHelp(`<b>Add to your iPhone Home Screen:</b><ol><li>Tap the <b>Share</b> button ${SHARE_ICON} (bottom of Safari)</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b></li></ol><small>Do this before entering your details. Your iPhone keeps the app’s data separate from Safari.</small>`));
  }
  window.addEventListener("beforeinstallprompt", e=>{
    e.preventDefault(); deferred = e; box.hidden = false;
  });
  btn.addEventListener("click", async ()=>{
    if(!deferred) return;
    deferred.prompt();
    const choice = await deferred.userChoice.catch(()=>null);
    deferred = null;
    if(choice && choice.outcome==="accepted") box.hidden = true;
  });
  window.addEventListener("appinstalled", ()=>{ box.hidden = true; });
} catch(e){ /* install button is optional */ } })();
