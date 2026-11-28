// ---------- NOSKIP core: dates, level system, demo data ----------
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dkey(new Date());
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

const planFor = (u, k) => { const p = u.plan && u.plan[wd(k)]; return p && p.type === 'train' ? p : null; };
function dayStatus(u, m, k, tk) {
  const L = m[k];
  if (L) return L.status === 'skip' ? 'skip' : 'done';
  if (k > tk) return planFor(u, k) ? 'plan' : 'future';
  if (k < (u.created || '2000-01-01')) return 'pre';
  if (!planFor(u, k)) return 'rest';
  return k === tk ? 'open' : 'miss';
}
function discipline(u, logs, tk) {
  const m = {}; for (const l of logs || []) m[l.date] = l;
  let planned = 0, done = 0, lazy = 0, missed = 0, skips = 0;
  for (let i = 0; i < 28; i++) {
    const k = addDays(tk, -i), st = dayStatus(u, m, k, tk), p = planFor(u, k);
    if (st === 'done') { done++; if (p) planned++; }
    else if (st === 'skip') { skips++; if (p) planned++; if (m[k].reason === 'lazy') lazy++; }
    else if (st === 'miss') { planned++; missed++; }
  }
  let streak = 0;
  for (let i = 0; i < 70; i++) {
    const st = dayStatus(u, m, addDays(tk, -i), tk);
    if (st === 'done') streak++; else if (st === 'rest' || st === 'open') continue; else break;
  }
  const rate = planned ? Math.min(1.15, done / planned) : null;
  let form = planned >= 3 ? (Math.min(rate, 1.1) - .7) * 20 : Math.min(3, done * .5);
  form -= Math.min(4, lazy) + Math.min(3, missed * .5);
  form += Math.min(3, streak * .25);
  return { planned, done, lazy, missed, skips, rate, streak, form: clamp(form, -12, 10) };
}
function computeStats(u, logs, tk = today()) {
  const ph = physical(u), base = baseLevel(u, ph), d = discipline(u, logs, tk);
  const from = addDays(tk, -27);
  const prs28 = (logs || []).filter(l => l.date >= from).reduce((a, l) => a + ((l.prs && l.prs.length) || 0), 0);
  const b0 = u.baseline || {};
  const dk = ph.kra != null && b0.kra != null ? ph.kra - b0.kra : 0;
  const da = ph.aus != null && b0.aus != null ? ph.aus - b0.aus : 0;
  const R = x => x == null ? null : clamp(Math.round(x), 1, 99);
  return {
    ovr: R(base + d.form), base: Math.round(base), form: r1(d.form),
    kra: R(ph.kra), kor: R(ph.kor), aus: R(ph.aus),
    dis: d.rate == null ? 50 : R(d.rate * 92),
    pro: R(50 + dk * 3 + da * 2 + prs28 * 6),
    stk: R(20 + d.streak * 4),
    streak: d.streak, rate: d.rate, planned: d.planned, done: d.done, missed: d.missed, lazy: d.lazy, skips: d.skips, prs28,
    bf: ph.bf, ffmi: ph.ffmi
  };
}

// ---------- Demo-Kumpels (nur Beispieldaten) ----------
function makeDemo(tk, meId) {
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const P = (title, items) => ({ type: 'train', title, items: items.map(([n, s, r, w]) => ({ n, s, r, w })) });
  const R = { type: 'rest' };
  const people = [
    { uid: 'demo_lena', name: 'Lena', username: 'lena.lifts', bio: 'Upper/Lower, 4x die Woche. Kein Skip seit Oktober.', goal: 'gym', avatarHue: 2, rate: .95,
      body: { sex: 'f', by: NOW_Y - 24, h: 168, w: 61, bf: 21 },
      lifts: { bench: [50, 5], squat: [85, 5], dead: [105, 3], ohp: [32, 6] }, pull: 6, run: 1590,
      plan: { 1: P('Oberkörper', [['Bankdrücken', 4, 6, 47.5], ['Klimmzüge', 4, 5, 0], ['Schulterdrücken', 3, 8, 27.5], ['Rudern', 3, 10, 40]]),
              2: P('Unterkörper', [['Kniebeuge', 4, 6, 77.5], ['Rumänisches Kreuzheben', 3, 10, 60], ['Ausfallschritte', 3, 12, 16]]), 3: R,
              4: P('Oberkörper', [['Bankdrücken', 4, 6, 47.5], ['Klimmzüge', 4, 5, 0], ['Seitheben', 3, 15, 6]]), 5: R,
              6: P('Unterkörper', [['Kreuzheben', 3, 3, 97.5], ['Kniebeuge', 3, 8, 70], ['Hip Thrust', 3, 10, 90]]), 7: R } },
    { uid: 'demo_tarik', name: 'Tarik', username: 'tarik_runs', bio: 'Halbmarathon im April. Sub 1:40 ist das Ziel.', goal: 'run', avatarHue: 1, rate: .8,
      body: { sex: 'm', by: NOW_Y - 29, h: 181, w: 74, bf: 13 },
      lifts: { bench: [70, 5] }, pull: 10, run: 1300,
      plan: { 1: P('Kraft-Zirkel', [['Kniebeuge', 3, 12, 50], ['Klimmzüge', 3, 8, 0], ['Planks', 3, '60s', 0]]),
              2: P('Intervalle', [['Intervalle 6×800 m', 6, '800 m', 0]]), 3: R,
              4: P('Lockerer Lauf', [['Locker laufen 8 km', 1, '8 km', 0]]), 5: R,
              6: P('Langer Lauf', [['Langer Lauf 16 km', 1, '16 km', 0]]), 7: R } },
    { uid: 'demo_jonas', name: 'Jonas', username: 'jonas.bulk', bio: 'Bulk-Season. PPL. Wer skippt, zahlt Döner.', goal: 'gym', avatarHue: 3, rate: .62,
      body: { sex: 'm', by: NOW_Y - 22, h: 185, w: 92, bf: 19 },
      lifts: { bench: [100, 5], squat: [130, 5], dead: [160, 3], ohp: [60, 5] }, pull: 8, run: 0,
      plan: { 1: P('Push', [['Bankdrücken', 4, 8, 90], ['Schulterdrücken', 3, 8, 52.5], ['Dips', 3, 10, 0], ['Trizepsdrücken', 3, 12, 30]]),
              2: P('Pull', [['Kreuzheben', 3, 5, 145], ['Klimmzüge', 4, 8, 0], ['Rudern', 3, 10, 80], ['Bizepscurls', 3, 12, 14]]),
              3: P('Legs', [['Kniebeuge', 4, 8, 115], ['Beinpresse', 3, 12, 200], ['Beinbeuger', 3, 12, 45]]), 4: R,
              5: P('Push', [['Bankdrücken', 4, 8, 90], ['Schrägbankdrücken', 3, 10, 30], ['Seitheben', 3, 15, 10]]),
              6: P('Pull', [['Klimmzüge', 4, 8, 0], ['Rudern', 3, 10, 80], ['Face Pulls', 3, 15, 20]]), 7: R } }
  ];
  const created = addDays(tk, -24);
  const users = [], logs = {};
  for (const p of people) {
    const lifts = {};
    for (const [k, [w, r]] of Object.entries(p.lifts)) lifts[k] = { w, r, e: r1(e1rm(w, r)), d: created };
    if (p.pull) lifts.pull = { r: p.pull, d: created };
    const u = { uid: p.uid, demo: true, name: p.name, username: p.username, bio: p.bio, goal: p.goal, avatar: '', avatarHue: p.avatarHue,
      body: p.body, lifts, run5k: p.run ? { s: p.run, d: created } : null, plan: p.plan, following: meId ? [meId] : [], hypes: {},
      weights: [{ d: created, w: p.body.w }], hist: {}, ovrHist: [], created };
    const ph = physical(u); u.baseline = { kra: ph.kra, kor: ph.kor, aus: ph.aus, d: created };
    const L = [];
    for (let i = 20; i >= 0; i--) {
      const k = addDays(tk, -i), pl0 = planFor(u, k);
      if (!pl0) continue;
      if (i === 0 && p.uid !== 'demo_lena') continue; // heute noch offen
      const x = rnd();
      if (x > p.rate) {
        if (rnd() < .5) continue; // einfach nicht aufgetaucht
        const reason = p.uid === 'demo_jonas' ? (rnd() < .7 ? 'lazy' : 'work') : (rnd() < .5 ? 'work' : 'sick');
        L.push({ date: k, status: 'skip', title: pl0.title, reason, note: reason === 'lazy' ? 'Heute einfach keinen Bock.' : '', ts: parseD(k).getTime() + 17 * 36e5 });
        continue;
      }
      const items = pl0.items.map(it => ({ n: it.n, sets: Array.from({ length: Number(it.s) || 1 }, () => ({ w: it.w ? it.w + (i < 8 ? 2.5 : 0) : 0, r: typeof it.r === 'number' ? it.r : 1 })) }));
      const log = { date: k, status: 'done', title: pl0.title, items, note: '', photo: '', demo: true, verified: true,
        challenge: 'Daumen hoch neben einer Hantel', ts: parseD(k).getTime() + (17 + rnd() * 3) * 36e5, prs: [] };
      if (p.goal === 'run' && /Lauf|Intervall/.test(pl0.title)) { log.km = pl0.title === 'Langer Lauf' ? 16 : pl0.title === 'Intervalle' ? 9 : 8; log.min = Math.round(log.km * (pl0.title === 'Intervalle' ? 4.6 : 5.3)); }
      if (i === 5 && p.uid === 'demo_lena') { log.prs = [{ k: 'bench', n: 'Bankdrücken', v: 58.3 }]; u.lifts.bench = { w: 50, r: 5, e: 58.3, d: k }; }
      L.push(log);
    }
    if (p.uid === 'demo_tarik') { const l = L.find(l => l.title === 'Intervalle' && l.status === 'done'); if (l) l.note = 'Letzte 800er in 3:12. Lunge brennt.'; }
    u.stats = computeStats(u, L, tk);
    u.ovrHist = [{ d: tk, o: u.stats.ovr }];
    users.push(u); logs[p.uid] = L.sort((a, b) => a.date < b.date ? 1 : -1);
  }
  return { users, logs };
}

if (typeof module !== 'undefined') module.exports = { makeDemo, computeStats, physical, baseLevel, e1rm, liftOf, addDays, today, bodyFat };
