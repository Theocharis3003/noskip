// ---------- NOSKIP core: dates, level system, demo data ----------
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// Der App-Tag beginnt um 5 Uhr: Check-ins bis 4:59 zählen noch für den Vortag
const DAY_START_H = 5;
const today = () => dkey(new Date(Date.now() - DAY_START_H * 36e5));
const parseD = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseD(k); d.setDate(d.getDate() + n); return dkey(d); };
const wd = k => { const g = parseD(k).getDay(); return g === 0 ? 7 : g; }; // 1 = Mo … 7 = So
const WD = ['', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WDL = ['', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const num = v => { if (v === null || v === undefined || v === '') return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = x => Math.round(x * 10) / 10;
const NOW_Y = new Date().getFullYear();

const GOALS = {
  gym:   { n: 'Gym & Kraft',        c: 'GYM', w: { kra: .50, kor: .35, aus: .15 } },
  run:   { n: 'Joggen & Laufen',    c: 'RUN', w: { kra: .15, kor: .30, aus: .55 } },
  box:   { n: 'Boxen & Kampfsport', c: 'BOX', w: { kra: .30, kor: .35, aus: .35 } },
  cali:  { n: 'Calisthenics',       c: 'CAL', w: { kra: .45, kor: .40, aus: .15 } },
  fit:   { n: 'Fitness allgemein',  c: 'FIT', w: { kra: .35, kor: .35, aus: .30 } },
  other: { n: 'Was anderes',        c: 'ALL', w: { kra: .35, kor: .35, aus: .30 } }
};

// Kraft-Standards als Vielfaches vom Körpergewicht (Anfänger … Elite), geschätztes 1RM
const LIFTS = [
  { k: 'bench', n: 'Bankdrücken',     re: /bank|bench/i,                         ex: /schr[äa]g|incline|kurzhantel|\bkh\b|dumbbell|maschine|beinpresse/i, m: [.5, .75, 1, 1.5, 2],      f: [.25, .5, .75, 1, 1.5] },
  { k: 'squat', n: 'Kniebeuge',       re: /kniebeuge|squat/i,                    ex: /front|bulgar|hack|goblet|split|sissy/i,                    m: [.75, 1.25, 1.5, 2.25, 2.75], f: [.5, .75, 1.25, 1.75, 2.25] },
  { k: 'dead',  n: 'Kreuzheben',      re: /kreuzheben|deadlift/i,                ex: /rum[äa]n|rdl|romanian|gestreckt|stiff/i,                   m: [1, 1.5, 2, 2.5, 3],          f: [.5, 1, 1.25, 1.75, 2.5] }
];
const SC5 = [20, 40, 60, 80, 95];
const liftOf = name => LIFTS.find(L => L.re.test(name) && !L.ex.test(name)) || null;
const e1rm = (w, r) => (!w || !r) ? 0 : (r <= 1 ? w : w * (1 + Math.min(r, 12) / 30));

// stückweise linear; oberhalb des letzten Punkts gegen 99
function pl(x, pts, sc) {
  if (!(x > 0)) return 1;
  if (x < pts[0]) return Math.max(1, sc[0] * x / pts[0]);
  for (let i = 0; i < pts.length - 1; i++) if (x < pts[i + 1]) return sc[i] + (sc[i + 1] - sc[i]) * (x - pts[i]) / (pts[i + 1] - pts[i]);
  const L = pts.length - 1;
  return Math.min(99, sc[L] + (99 - sc[L]) * (x - pts[L]) / (pts[L] * .25));
}
const ageOf = u => u.body && u.body.by ? NOW_Y - u.body.by : 25;

function bodyFat(u) {
  const b = u.body || {}, sex = b.sex === 'f' ? 'f' : 'm';
  if (num(b.bf)) return { v: num(b.bf), src: 'deine Angabe' };
  if (b.waist && b.neck && b.h && (sex === 'm' || b.hip)) {
    const v = sex === 'm'
      ? 495 / (1.0324 - 0.19077 * Math.log10(b.waist - b.neck) + 0.15456 * Math.log10(b.h)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(b.waist + b.hip - b.neck) + 0.22100 * Math.log10(b.h)) - 450;
    if (isFinite(v) && v > 2 && v < 60) return { v: r1(v), src: 'Navy-Formel (Umfänge)' };
  }
  if (b.h && b.w) {
    const bmi = b.w / ((b.h / 100) ** 2);
    const v = 1.2 * bmi + 0.23 * ageOf(u) - 10.8 * (sex === 'm' ? 1 : 0) - 5.4;
    return { v: r1(clamp(v, 3, 60)), src: 'grobe Schätzung aus dem BMI', est: true };
  }
  return null;
}
function fatScore(bf, sex) {
  const o = sex === 'f' ? 8 : 0;
  const p = [4, 8, 13, 18, 25, 32, 40].map(x => x + o), s = [60, 95, 95, 75, 45, 20, 6];
  if (bf <= p[0]) return 60;
  for (let i = 0; i < p.length - 1; i++) if (bf <= p[i + 1]) return s[i] + (s[i + 1] - s[i]) * (bf - p[i]) / (p[i + 1] - p[i]);
  return 5;
}
const ffmiScore = (f, sex) => pl(f, sex === 'f' ? [13, 14.5, 16, 17.5, 19, 20.5] : [16, 18, 20, 22, 24, 25.5], [20, 40, 60, 80, 92, 99]);

function physical(u) {
  const b = u.body || {}, sex = b.sex === 'f' ? 'f' : 'm', age = ageOf(u), bw = b.w || 75;
  const af = age < 18 ? 1 + (18 - age) * .04 : age > 40 ? 1 + (age - 40) * .012 : 1;
  const parts = [];
  for (const L of LIFTS) { const e = num(u.lifts && u.lifts[L.k] && u.lifts[L.k].e); if (e > 0) parts.push(pl(e / bw * af, L[sex], SC5)); }
  const kra = parts.length ? parts.reduce((a, c) => a + c, 0) / parts.length : null;
  const bf = bodyFat(u); let kor = null, ffmi = null;
  if (bf && b.h && b.w) {
    const lean = b.w * (1 - bf.v / 100), hm = b.h / 100;
    ffmi = r1(lean / hm / hm + 6.1 * (1.8 - hm));
    kor = .55 * fatScore(bf.v, sex) + .45 * ffmiScore(ffmi, sex);
  }
  let aus = null; const s = num(u.run5k && u.run5k.s);
  if (s > 0) {
    let m = s / 60 - (sex === 'f' ? 3.5 : 0) - (age > 35 ? (age - 35) * .12 : 0) - (age < 16 ? (16 - age) * .5 : 0);
    m = Math.max(m, 12);
    aus = pl(1 / m, [40, 32, 27, 23, 20, 17.5].map(x => 1 / x), [10, 30, 50, 70, 85, 97]);
  }
  return { kra, kor, aus, bf, ffmi };
}
const MISSING = 35; // nicht angegeben = vorsichtiger Wert, damit Eintragen sich lohnt
function baseLevel(u, ph) {
  const w = (GOALS[u.goal] || GOALS.fit).w;
  return w.kra * (ph.kra ?? MISSING) + w.kor * (ph.kor ?? MISSING) + w.aus * (ph.aus ?? MISSING);
}

// ---------- Pläne: mehrere, einer ist aktiv ----------
function plansOf(u) {
  const p = (u && u.plan) || {};
  if (Array.isArray(p.plans)) return { plans: p.plans, active: p.active || (p.plans[0] && p.plans[0].id) || null, hist: Array.isArray(p.hist) ? p.hist : [] };
  const days = {}; let any = false;
  for (let d = 1; d <= 7; d++) if (p[d]) { days[d] = p[d]; any = true; }
  if (!any) return { plans: [], active: null, hist: [] };
  return { plans: [{ id: 'p1', name: (u && u.planName) || 'Mein Plan', kind: (u && u.goal) || 'gym', days }], active: 'p1', hist: [] };
}
const activePlan = u => { const P = plansOf(u); return P.plans.find(x => x.id === P.active) || null; };
function planOn(u, k) {
  const P = plansOf(u); if (!P.plans.length) return null;
  const h = P.hist.filter(x => x && x.d && x.id).sort((a, b) => a.d < b.d ? -1 : 1);
  let id = P.active;
  if (h.length) { const before = h.filter(x => x.d <= k); id = before.length ? before[before.length - 1].id : h[0].id; }
  return P.plans.find(x => x.id === id) || P.plans.find(x => x.id === P.active) || null;
}
// Flexibler Plan: jeder Skip seit Beginn verschiebt den ganzen Plan um einen Tag
function flexStart(u, pl, k) {
  const acts = plansOf(u).hist.filter(x => x && x.id === pl.id && x.d <= k).map(x => x.d).sort();
  return [acts.length ? acts[acts.length - 1] : '', pl.flexSince || ''].sort().pop();
}
function planShift(u, pl, k, m) {
  if (!pl || !pl.flex || !m) return 0;
  const start = flexStart(u, pl, k); let sh = 0;
  for (const d in m) if (d >= start && d < k && m[d] && m[d].status === 'skip') sh++;
  return sh;
}
function planFor(u, k, m) {
  // In einer Pause gilt nur das (optionale) Ersatztraining
  const pz = pauseOn(u, k);
  if (pz) {
    const a = pz.alt; if (!a) return null;
    if (a.pdays) { const d = a.pdays[wd(k)]; return d && d.type === 'train' ? { ...d, alt: true } : null; }
    return Array.isArray(a.days) && a.days.includes(wd(k)) ? { type: 'train', title: a.title || 'Ersatztraining', items: Array.isArray(a.items) ? a.items : [], alt: true } : null;
  }
  const pl = planOn(u, k); if (!pl || !pl.days) return null;
  const sh = planShift(u, pl, k, m), idx = (((wd(k) - 1 - sh) % 7) + 7) % 7 + 1;
  const d = pl.days[idx]; return d && d.type === 'train' ? d : null;
}
const trainDays = pl => [1, 2, 3, 4, 5, 6, 7].filter(d => pl && pl.days && pl.days[d] && pl.days[d].type === 'train').length;

// ---------- Fortschritt ----------
const exKey = n => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim();
function exProgress(u) {
  const ex = (u.hist && u.hist.ex) || {}, out = [];
  for (const [k, r] of Object.entries(ex)) {
    if (!r || !r.f || !r.b) continue;
    const f = Number(r.f.e), b = Number(r.b.e);
    if (f > 0 && b > 0) out.push({ k, n: r.n || k, f: r.f, b: r.b, imp: b / f - 1 });
  }
  return out.sort((a, b) => b.imp - a.imp);
}
const strengthPts = u => Math.min(15, exProgress(u).reduce((a, x) => a + Math.min(Math.max(x.imp, 0), .25), 0) * 12);
const DIRS = { lose: 'Abnehmen', gain: 'Zunehmen', keep: 'Gewicht halten' };
function bodyPts(u) {
  const b = u.body || {}, start = Number(b.w0) || Number(((u.weights || [])[0] || {}).w), now = Number(b.w);
  if (!(start > 0 && now > 0)) return 0;
  const ch = (now - start) / start * 100;
  if (b.dir === 'lose') return clamp(-ch * 1.5, -5, 8);
  if (b.dir === 'gain') return clamp(ch * 1.5, -5, 8);
  const a = Math.abs(ch); return a <= 2 ? 3 : clamp(3 - (a - 2) * 1.5, -3, 3);
}
// Pause-Modus (Krank/Urlaub): hist.pauses = [{ from, to, kind }]
const pausesOf = u => Array.isArray(u && u.hist && u.hist.pauses) ? u.hist.pauses : [];
const pauseOn = (u, k) => pausesOf(u).find(p => p && k >= p.from && k <= p.to) || null;
function dayStatus(u, m, k, tk) {
  const L = m[k];
  // Als Fake gewertet (Sus): zählt, als wäre nichts eingetragen
  if (L && !(L.status === 'done' && L.sus === 'fake')) return L.status === 'skip' ? 'skip' : 'done';
  if (k >= (u.created || '2000-01-01') && pauseOn(u, k) && !planFor(u, k, m)) return 'pause';
  if (k > tk) return planFor(u, k, m) ? 'plan' : 'future';
  if (k < (u.created || '2000-01-01')) return 'pre';
  if (!planFor(u, k, m)) return 'rest';
  return k === tk ? 'open' : 'miss';
}
function discipline(u, logs, tk) {
  const m = {}; for (const l of logs || []) m[l.date] = l;
  let planned = 0, done = 0, lazy = 0, missed = 0, skips = 0;
  for (let i = 0; i < 28; i++) {
    const k = addDays(tk, -i), st = dayStatus(u, m, k, tk), p = planFor(u, k, m);
    if (st === 'done') { done++; if (p) planned++; }
    else if (st === 'skip') { skips++; const rs = m[k].reason; if (p && rs !== 'sick' && rs !== 'injured') planned++; if (rs === 'lazy') lazy++; }
    else if (st === 'miss') { planned++; missed++; }
  }
  let streak = 0;
  for (let i = 0; i < 70; i++) {
    const st = dayStatus(u, m, addDays(tk, -i), tk);
    if (st === 'done') streak++; else if (st === 'rest' || st === 'open' || st === 'pause') continue; else break;
  }
  const rate = planned ? Math.min(1.15, done / planned) : null;
  let form = planned >= 3 ? (Math.min(rate, 1.1) - .7) * 20 : Math.min(3, done * .5);
  form -= Math.min(4, lazy) + Math.min(3, missed * .5);
  form += Math.min(3, streak * .25);
  return { planned, done, lazy, missed, skips, rate, streak, form: clamp(form, -12, 10) };
}
// ---------- XP: 100 XP = 1 Level, sofort pro Aktion ----------
const monday = k => addDays(k, -(wd(k) - 1));
const baseOf = u => Math.round(10 + .6 * (physical(u).kor ?? 40));
const XP = { extra: 0, pr: 15, prMax: 50, body: 25, bodyMax: 50, lazy: 25, miss: 25, trainMax: 100, gainMax: 200, lossMax: 100 };
const perTraining = pl => Math.round(100 / Math.max(1, trainDays(pl) || 4));
function weekXP(u, m, ws, tk, lvlStart) {
  const created = u.created || ws, items = [];
  let train = 0, prs = 0, body = 0, pen = 0, planned = 0, done = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDays(ws, i); if (k < created || k > tk) continue;
    const st = dayStatus(u, m, k, tk), p = planFor(u, k, m);
    if (st === 'done' && m[k].sus === 'frozen') {
      done++; if (p) planned++;
      items.push({ k, t: `${p ? (m[k].title || p.title || 'Training') : 'Extra-Training'} · eingefroren 🤨`, xp: 0 });
    } else if (st === 'done') {
      done++; if (p) planned++;
      const g = p ? perTraining(planOn(u, k)) : XP.extra; train += g;
      if (p) items.push({ k, t: m[k].title || p.title || 'Training', xp: g });
      const n = (m[k].prs || []).length; if (n) { prs += n * XP.pr; items.push({ k, t: n === 1 ? 'Gewicht gesteigert' : `${n} Übungen gesteigert`, xp: n * XP.pr }); }
    } else if (st === 'skip') { if (p) planned++; if (m[k].reason === 'lazy') { pen += XP.lazy; items.push({ k, t: '„Keine Lust“-Skip', xp: -XP.lazy }); } }
    else if (st === 'miss') { planned++; pen += XP.miss; items.push({ k, t: m[k] ? 'Training als Fake gewertet' : 'Kein Eintrag', xp: -XP.miss }); }
  }
  const dir = (u.body || {}).dir, W = (u.weights || []).filter(x => x && x.d && Number(x.w) > 0).sort((a, c) => a.d < c.d ? -1 : 1);
  for (let i = 1; i < W.length; i++) {
    const x = W[i]; if (x.d < ws || x.d >= addDays(ws, 7) || x.d > tk) continue;
    const ch = Number(x.w) - Number(W[i - 1].w);
    const ok = dir === 'lose' ? ch < 0 : dir === 'gain' ? ch > 0 : Math.abs(ch) / Number(W[i - 1].w) <= .01;
    if (ok) { body += XP.body; items.push({ k: x.d, t: 'Gewicht Richtung Ziel', xp: XP.body }); }
  }
  let gain = Math.min(XP.trainMax, train) + Math.min(XP.prMax, prs) + Math.min(XP.bodyMax, body);
  const half = lvlStart >= 80; if (half) gain = gain / 2;
  const loss = Math.min(XP.lossMax, pen);
  return { xp: Math.round(gain - loss), gain: Math.round(gain), loss, half, items, planned, done };
}
function xpOf(u) { const r = (u.hist && u.hist.xp) || {}; return { t: Number(r.t) || 0, wk: r.wk || null, log: Array.isArray(r.log) ? r.log.slice() : [] }; }
function settleXP(u, logs, tk = today()) {
  const m = {}; for (const l of logs || []) m[l.date] = l;
  const r = xpOf(u), thisMon = monday(tk), base = baseOf(u);
  let ws = r.wk ? addDays(r.wk, 7) : monday(u.created || tk);
  const minWs = addDays(thisMon, -7 * 15); if (ws < minWs) ws = minWs;
  let changed = false;
  // Eine Woche wird erst 5 Tage nach ihrem Ende fest verbucht (Sus-Stimmen + 48 h Frist)
  while (ws < thisMon && addDays(ws, 12) <= tk) {
    const w = weekXP(u, m, ws, tk, base + Math.floor(r.t / 100));
    r.t = clamp(r.t + w.xp, -6000, 9000); r.log.push({ wk: ws, xp: w.xp, p: w.planned, n: w.done });
    r.wk = ws; ws = addDays(ws, 7); changed = true;
  }
  r.log = r.log.slice(-26);
  return { xp: r, changed };
}
// Gesamtbilanz seit dem Start (für Profil-Statistik)
function allTimeStats(u, logs, tk = today()) {
  const m = {}; for (const l of logs || []) m[l.date] = l;
  let planned = 0, done = 0, skips = 0, missed = 0;
  const start = u.created || tk;
  for (let k = start, n = 0; k <= tk && n < 4000; k = addDays(k, 1), n++) {
    const st = dayStatus(u, m, k, tk), p = planFor(u, k, m);
    if (st === 'done') { done++; if (p) planned++; }
    else if (st === 'skip') { skips++; const r = m[k].reason; if (p && r !== 'sick' && r !== 'injured') planned++; }
    else if (st === 'miss') { planned++; missed++; }
  }
  return { done, skips, missed, rate: planned ? Math.min(1, done / planned) : null, since: start };
}
function computeStats(u, logs, tk = today()) {
  const ph = physical(u), d = discipline(u, logs, tk);
  const base = baseOf(u), sp = strengthPts(u), bp = bodyPts(u), xr = xpOf(u);
  const m = {}; for (const l of logs || []) m[l.date] = l;
  const R = x => x == null ? null : clamp(Math.round(x), 1, 99);
  const thisMon = monday(tk), lvl0 = base + Math.floor(xr.t / 100);
  let ws = xr.wk ? addDays(xr.wk, 7) : monday(u.created || tk); if (ws < addDays(thisMon, -14)) ws = addDays(thisMon, -14);
  let open = 0, prev = null;
  for (; ws < thisMon; ws = addDays(ws, 7)) { const w = weekXP(u, m, ws, tk, lvl0); open += w.xp; if (ws === addDays(thisMon, -7)) prev = w; }
  const week = weekXP(u, m, thisMon, tk, lvl0);
  const total = xr.t + open + week.xp, lv = base + Math.floor(total / 100);
  const ovr = clamp(lv, 1, 99), into = ovr >= 99 ? 100 : ovr <= 1 ? 0 : total - Math.floor(total / 100) * 100;
  const from = addDays(tk, -27);
  const prs28 = (logs || []).filter(l => l.date >= from).reduce((a, l) => a + ((l.prs && l.prs.length) || 0), 0);
  return {
    ovr, base, xp: { total, into, week, prev, banked: xr.t, log: xr.log },
    kor: R(ph.kor), pro: R(35 + sp / 15 * 64), dis: d.rate == null ? 50 : R(d.rate * 92), stk: R(20 + d.streak * 4), gew: R(50 + bp * 6), akt: R(20 + d.done * 5),
    streak: d.streak, rate: d.rate, planned: d.planned, done: d.done, missed: d.missed, lazy: d.lazy, skips: d.skips, prs28,
    bf: ph.bf, ffmi: ph.ffmi
  };
}


if (typeof module !== 'undefined') module.exports = { pauseOn, pausesOf, DAY_START_H, dayStatus, settleXP, weekXP, monday, computeStats, physical, plansOf, planFor, activePlan, exProgress, strengthPts, bodyPts, e1rm, addDays, today, bodyFat };
