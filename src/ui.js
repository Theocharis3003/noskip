// ---------- NOSKIP app ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const SUPABASE_URL = 'https://ezlcdpbkfunphnisbqug.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rlNE80gxCdEhyDoC1CFa6Q_6l0vSV0E';
const VAPID_PUBLIC = 'BMZqDsPoECKpNvHms3WV2EbEMzsaQ4hfBV7kOV21FShY4YkVLBziGqebiEDvUpkR1PFw-5BMvXVunOsLgXHqCJM';
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const S = { mwOpen: {}, allLogs: {}, allLoading: {}, comments: {}, sus: {}, nudges: [], v5: true, ptab: 'over', clikes: {}, fts: {}, v4: true, cmDraft: {}, cmReply: {}, cmExp: {}, push: 'unknown', ready: false, uid: null, users: {}, logs: {}, view: 'feed', viewUser: null, sq: 'rank', search: '', sheet: null, memo: {} };

const CHAL = {
  gym: ['Daumen hoch neben einer Hantel', 'Zeig 2 Finger vor einem Trainingsgerät', 'Foto von deiner schwersten Scheibe heute', 'Spiegel-Selfie mit Faust', 'Hand auf der Langhantelstange', 'Zeig 3 Finger, im Hintergrund das Gym', 'Deine Trinkflasche auf einer Hantelbank'],
  run: ['Deine Schuhe auf der Strecke', 'Daumen hoch, im Hintergrund die Laufstrecke', 'Screenshot-freies Foto deiner Uhr nach dem Lauf', 'Selfie mit 2 Fingern und Himmel im Hintergrund'],
  box: ['Boxhandschuhe, 2 Finger zeigen', 'Foto vom Sandsack, Faust im Bild', 'Bandagen an den Händen', 'Selfie im Ring oder auf der Matte'],
  cali: ['Hand an der Klimmzugstange', 'Foto vom Barren oder den Ringen', 'Zeig 3 Finger vor der Stange']
};
CHAL.fit = CHAL.gym; CHAL.other = CHAL.gym;
const REASONS = [['sick', 'Krank'], ['injured', 'Verletzt'], ['travel', 'Urlaub'], ['family', 'Familie / Privat'], ['lazy', 'Keine Lust'], ['other', 'Sonstiges'], ['work', 'Arbeit / Schule']];
// Auswahl im Skip-Fenster ("Arbeit / Schule" nur noch für alte Einträge)
const REASONS_PICK = REASONS.filter(r => r[0] !== 'work');
const PAUSE_FROM_REASON = { sick: 'sick', injured: 'injured', travel: 'vacation' };
const reasonName = k => (REASONS.find(r => r[0] === k) || [0, 'Sonstiges'])[1];
const HUES = ['#e0301e', '#1d5fd1', '#c99a00', '#1f9d55', '#7a3fd1', '#d1477a'];

const IC = {
  gym: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
  run: '<circle cx="14" cy="4.5" r="2"/><path d="M10 21l2-6 3 3v3M7 13l3-5 4 1 3 3 2-1"/>',
  box: '<path d="M7 11V7a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v6a5 5 0 0 1-5 5h-2a4 4 0 0 1-4-4zM7 18h9v3H7z"/>',
  cali: '<circle cx="12" cy="4" r="2"/><path d="M4 8h16M12 8v7M9 21l3-6 3 6"/>',
  fit: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  other: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  squad: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  plan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  bell: '<path d="M6 9.5a6 6 0 0 1 12 0c0 5.5 2.5 7 2.5 7h-17S6 15 6 9.5zM10 20a2.2 2.2 0 0 0 4 0"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  share: '<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>'
};
const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;

const P = (title, items) => ({ type: 'train', title, items: items.map(([n, s, r, w]) => ({ n, s, r, w: w || '' })) });
const RD = { type: 'rest' };
// Vorgefertigte Trainingsblöcke (Übung, Sätze, Wiederholungen)
const BLOCKS = {
  "Ganzkörper": [["Flys", 3, "6-8"], ["Latzug Breit", 3, "6-8"], ["Rudern Eng", 2, "6-8"], ["Preacher Curls", 3, "8-10"], ["Trizeps Pushdowns", 3, "8-10"], ["Seitheben", 3, "8-10"], ["Beinstrecker", 3, "6-8"], ["Beinbeuger", 3, "6-8"], ["Adduktoren", 2, "6-8"]],
  "Upper": [["Flys", 3, "6-8"], ["Schrägbankdrücken", 2, "6-8"], ["Latzug Breit", 3, "6-8"], ["Rudern Eng", 2, "6-8"], ["Preacher Curls", 3, "8-10"], ["Trizeps Pushdowns", 3, "8-10"], ["Seitheben", 3, "8-10"]],
  "Lower": [["Beinbeuger", 3, "6-8"], ["Beinstrecker", 3, "6-8"], ["RDLs", 2, "6-8"], ["Beinpresse", 2, "6-8"], ["Adduktoren", 3, "6-8"], ["Waden", 3, "8-10"], ["Bauch (optional)", 3, "6-8"]],
  "Torso": [["Seitheben", 3, "8-10"], ["Flys", 3, "6-8"], ["Schrägbankdrücken", 2, "6-8"], ["Latzug Breit", 3, "6-8"], ["Rudern Eng", 3, "6-8"], ["Rudern Breit", 2, "6-8"]],
  "Limbs": [["Dips", 3, "6-8"], ["Preacher Curls", 3, "8-10"], ["Trizeps Pushdowns", 2, "6-8"], ["Hammer Curls", 2, "6-8"], ["Beinstrecker", 3, "6-8"], ["Beinbeuger", 3, "6-8"], ["Adduktoren", 3, "6-8"]],
  "Push": [["Seitheben", 3, "8-10"], ["Flys", 3, "6-8"], ["Schrägbankdrücken", 3, "6-8"], ["Brustpresse", 3, "6-8"], ["Trizeps Pushdowns", 3, "8-10"], ["Trizeps Extensions", 3, "8-10"]],
  "Pull": [["Latzug Breit", 3, "6-8"], ["Latzug Eng", 3, "6-8"], ["Rudern Breit", 3, "6-8"], ["Rudern Eng", 3, "6-8"], ["Preacher Curls", 3, "8-10"], ["Hammer Curls", 2, "6-8"], ["Reverse Flys", 3, "6-8"]],
  "Brust & Rücken": [["Flys", 3, "6-8"], ["Schrägbankdrücken", 3, "6-8"], ["Brustpresse", 3, "6-8"], ["Latzug Breit", 3, "6-8"], ["Rudern Eng", 3, "6-8"], ["Rudern Breit", 3, "6-8"]],
  "Arme & Schultern": [["Seitheben", 3, "8-10"], ["Schulterdrücken", 2, "6-8"], ["Reverse Flys", 3, "6-8"], ["Preacher Curls", 3, "8-10"], ["Hammer Curls", 2, "6-8"], ["Trizeps Pushdowns", 3, "8-10"], ["Trizeps Extensions", 3, "8-10"]]
};
const B = name => P(name, BLOCKS[name]);
const TPL = {
  gk2: { k: 'gym', g: 2, n: "Ganzkörper", d: "Mo und Do Ganzkörper", plan: { 1: B("Ganzkörper"), 2: RD, 3: RD, 4: B("Ganzkörper"), 5: RD, 6: RD, 7: RD } },
  ulg3: { k: 'gym', g: 3, n: "Upper / Lower / Ganzkörper", d: "Mo Ganzkörper, Mi Upper, Fr Lower", plan: { 1: B("Ganzkörper"), 2: RD, 3: B("Upper"), 4: RD, 5: B("Lower"), 6: RD, 7: RD } },
  tl4: { k: 'gym', g: 4, n: "Torso / Limbs", d: "Torso, Limbs, Ruhe, Torso, Limbs", plan: { 1: B("Torso"), 2: B("Limbs"), 3: RD, 4: B("Torso"), 5: B("Limbs"), 6: RD, 7: RD } },
  ul4: { k: 'gym', g: 4, n: "Upper / Lower", d: "Upper, Lower, Ruhe, Upper, Lower", plan: { 1: B("Upper"), 2: B("Lower"), 3: RD, 4: B("Upper"), 5: B("Lower"), 6: RD, 7: RD } },
  ppl5: { k: 'gym', g: 5, n: "PPL (1x Beine)", d: "Push, Pull, Lower, Ruhe, Push, Pull", plan: { 1: B("Push"), 2: B("Pull"), 3: B("Lower"), 4: RD, 5: B("Push"), 6: B("Pull"), 7: RD } },
  arn5: { k: 'gym', g: 5, n: "Arnold (1x Beine)", d: "Brust & Rücken, Arme & Schultern, Lower, Ruhe, Brust & Rücken, Arme & Schultern", plan: { 1: B("Brust & Rücken"), 2: B("Arme & Schultern"), 3: B("Lower"), 4: RD, 5: B("Brust & Rücken"), 6: B("Arme & Schultern"), 7: RD } },
  pa5: { k: 'gym', g: 5, n: "PPL x Arnold (1x Beine)", d: "Brust & Rücken, Arme & Schultern, Ruhe, Push, Pull, Lower", plan: { 1: B("Brust & Rücken"), 2: B("Arme & Schultern"), 3: RD, 4: B("Push"), 5: B("Pull"), 6: B("Lower"), 7: RD } },
  ppl6: { k: 'gym', g: 6, n: "PPL", d: "Push, Pull, Lower, Push, Pull, Lower", plan: { 1: B("Push"), 2: B("Pull"), 3: B("Lower"), 4: B("Push"), 5: B("Pull"), 6: B("Lower"), 7: RD } },
  arn6: { k: 'gym', g: 6, n: "Arnold", d: "Brust & Rücken, Arme & Schultern, Lower, zweimal", plan: { 1: B("Brust & Rücken"), 2: B("Arme & Schultern"), 3: B("Lower"), 4: B("Brust & Rücken"), 5: B("Arme & Schultern"), 6: B("Lower"), 7: RD } },
  pa6: { k: 'gym', g: 6, n: "PPL x Arnold", d: "Brust & Rücken, Arme & Schultern, Lower, Push, Pull, Lower", plan: { 1: B("Brust & Rücken"), 2: B("Arme & Schultern"), 3: B("Lower"), 4: B("Push"), 5: B("Pull"), 6: B("Lower"), 7: RD } },
  run3: { k: 'run', g: 0, n: 'Laufen 3x + Kraft', d: 'Intervalle, locker, langer Lauf. Plus ein Kraftzirkel.', plan: { 1: P('Kraft-Zirkel', [['Kniebeuge', 3, 12], ['Klimmzüge', 3, 8], ['Planks', 3, 60]]), 2: P('Intervalle', [['Intervalle 6×800 m', 6, 1]]), 3: RD, 4: P('Lockerer Lauf', [['Locker laufen 6 km', 1, 1]]), 5: RD, 6: P('Langer Lauf', [['Langer Lauf 12 km', 1, 1]]), 7: RD } },
  box4: { k: 'box', g: 0, n: 'Boxen 4x', d: 'Technik, Sandsack, Sparring und Kondition.', plan: { 1: P('Technik', [['Schattenboxen', 4, 3], ['Pratzen', 6, 3]]), 2: P('Kraft', [['Kreuzheben', 3, 5], ['Klimmzüge', 3, 8], ['Liegestütze', 3, 20]]), 3: RD, 4: P('Sandsack', [['Sandsack-Runden', 8, 3], ['Seilspringen', 3, 3]]), 5: RD, 6: P('Sparring', [['Sparring-Runden', 6, 3]]), 7: P('Lauf', [['Locker laufen 5 km', 1, 1]]) } },
  empty: { k: '', g: -1, n: 'Leer starten', d: 'Alles Ruhetage. Du trägst selbst ein.', plan: { 1: RD, 2: RD, 3: RD, 4: RD, 5: RD, 6: RD, 7: RD } }
};

// ---------- KFA-Beispiele (eigene Illustrationen) ----------
const BF_LV = {
  m: [[8, '6–9 %', 'Jeder Bauchmuskel klar sichtbar, Adern am Bauch. Wettkampf-Form.'], [12, '10–14 %', 'Sixpack sichtbar, schmale Taille. Sehr sportlich.'], [17, '15–19 %', 'Flacher Bauch, Bauchmuskeln nur bei gutem Licht.'], [22, '20–24 %', 'Weicher Bauch, kein Sixpack, leichte Hüftpolster.'], [27, '25–30 %', 'Deutlicher Bauch, Taille so breit wie die Brust.'], [34, 'über 30 %', 'Viel Bauchfett, Fettfalten auch im Stehen.']],
  f: [[16, '14–17 %', 'Bauchmuskeln sichtbar, sehr athletisch.'], [20, '18–22 %', 'Fit und straff, Bauch flach, leichte Linien.'], [25, '23–27 %', 'Schlank, weiche Rundungen, keine Bauchmuskeln.'], [30, '28–32 %', 'Weicher Bauch, rundere Hüften und Oberschenkel.'], [35, '33–38 %', 'Deutlicher Bauch, breitere Taille.'], [41, 'über 38 %', 'Viel Bauch- und Hüftfett.']]
};
function torsoSVG(L, sex) {
  const f = sex === 'f', cx = 60;
  const hw = f ? 22 + L * 5.2 : 25 + L * 5.4, hh = f ? 37 + L * 4.4 : 31 + L * 4.2, sw = f ? 41 : 49 - (L > 3 ? 0 : 0), ax = f ? 36 : 41;
  const wy = 96, bulge = L * 2.2;
  const side = s => {
    const X = x => cx + s * x;
    return `${X(sw)} 24 C ${X(sw + 4)} 30 ${X(ax + 3)} 38 ${X(ax)} 44 C ${X(ax - 1)} 62 ${X(hw + bulge * .4)} ${wy - 14} ${X(hw)} ${wy} C ${X(hw + bulge)} ${wy + 14} ${X(hh + 1)} 118 ${X(hh)} 140`;
  };
  const rs = side(1), ls = side(-1).split(' ');
  // build closed outline: neck -> right side -> bottom -> left side reversed -> neck
  const outline = `M ${cx - 9} 8 L ${cx + 9} 8 C ${cx + 12} 16 ${cx + 30} 18 ${rs} L ${cx - hh} 140 ${(() => { const X = x => cx - x; return `C ${X(hh + 1)} 118 ${X(hw + bulge)} ${wy + 14} ${X(hw)} ${wy} C ${X(hw + bulge * .4)} ${wy - 14} ${X(ax - 1)} 62 ${X(ax)} 44 C ${X(ax + 3)} 38 ${X(sw + 4)} 30 ${X(sw)} 24`; })()} C ${cx - 30} 18 ${cx - 12} 16 ${cx - 9} 8 Z`;
  const absO = (f ? [.55, .32, .1, 0, 0, 0] : [.8, .6, .28, .08, 0, 0])[L];
  const pecO = f ? 0 : [.75, .6, .45, .3, .25, .2][L];
  const obl = (f ? [.35, .15, 0, 0, 0, 0] : [.6, .3, .1, 0, 0, 0])[L];
  const aw = 7.5 + L * .6;
  let abs = '';
  if (absO > 0) {
    for (let r = 0; r < 3; r++) for (const s of [-1, 1]) abs += `<rect x="${cx + (s < 0 ? -aw - 1.2 : 1.2)}" y="${60 + r * 12}" width="${aw}" height="10" rx="3.5" fill="none" stroke="#6b4a33" stroke-opacity="${absO}" stroke-width="1.3"/>`;
    abs += `<path d="M ${cx} 58 L ${cx} 112" stroke="#6b4a33" stroke-opacity="${absO}" stroke-width="1.2"/>`;
    abs += `<path d="M ${cx - aw} 98 Q ${cx} 118 ${cx + aw} 98" fill="none" stroke="#6b4a33" stroke-opacity="${absO * .8}" stroke-width="1.2"/>`;
  }
  if (obl > 0) for (const s of [-1, 1]) abs += `<path d="M ${cx + s * (aw + 5)} 70 Q ${cx + s * (hw - 2)} 84 ${cx + s * (aw + 8)} 108" fill="none" stroke="#6b4a33" stroke-opacity="${obl}" stroke-width="1.2"/>`;
  if (L === 0 && !f) abs += `<path d="M ${cx - 4} 116 q -3 8 -1 14 M ${cx + 5} 117 q 2 7 0 13" fill="none" stroke="#5a7fa8" stroke-opacity=".55" stroke-width="1"/>`;
  const pecY = f ? 0 : 54 + (L >= 4 ? (L - 3) * 4 : 0);
  const pecs = pecO > 0 ? [-1, 1].map(s => `<path d="M ${cx + s * 2} ${pecY - 2} Q ${cx + s * 14} ${pecY + 6} ${cx + s * (ax - 6)} ${pecY - 8}" fill="none" stroke="#6b4a33" stroke-opacity="${pecO}" stroke-width="1.4"/>`).join('') : '';
  const fold = L >= 3 ? `<path d="M ${cx - hw + 8} ${110 + L} Q ${cx} ${124 + L * 2} ${cx + hw - 8} ${110 + L}" fill="none" stroke="#6b4a33" stroke-opacity="${.18 + (L - 3) * .14}" stroke-width="1.6"/>` : '';
  const handles = L >= 3 ? [-1, 1].map(s => `<path d="M ${cx + s * (hw - 3)} ${wy + 4} q ${s * 3} 7 ${s * 0} 14" fill="none" stroke="#6b4a33" stroke-opacity="${.12 + (L - 3) * .1}" stroke-width="1.3"/>`).join('') : '';
  const navel = `<ellipse cx="${cx}" cy="${101 + L}" rx="1.6" ry="${2 + L * .3}" fill="#6b4a33" fill-opacity=".55"/>`;
  const bra = f ? `<path d="M ${cx - ax + 3} 46 Q ${cx - 18} 40 ${cx} 50 Q ${cx + 18} 40 ${cx + ax - 3} 46 L ${cx + ax - 2} ${62 + L} Q ${cx} ${66 + L * 1.5} ${cx - ax + 2} ${62 + L} Z" fill="#1d2023"/><path d="M ${cx - 24} 46 L ${cx - 26} 26 M ${cx + 24} 46 L ${cx + 26} 26" stroke="#1d2023" stroke-width="3"/>` : '';
  const shorts = `<path d="M ${cx - hh - 2} 136 L ${cx + hh + 2} 136 L ${cx + hh + 4} 150 L ${cx - hh - 4} 150 Z" fill="#1d2023"/><rect x="${cx - hh - 2}" y="134" width="${2 * hh + 4}" height="4" fill="#e0301e"/>`;
  return `<svg viewBox="0 0 120 150" class="torso" aria-hidden="true"><defs><linearGradient id="sk${L}${sex}" x1="0" x2="1"><stop offset="0" stop-color="#c99673"/><stop offset=".45" stop-color="#e6bc98"/><stop offset="1" stop-color="#bd8a68"/></linearGradient></defs><path d="${outline}" fill="url(#sk${L}${sex})" stroke="#8a5f43" stroke-width="1"/>${pecs}${abs}${fold}${handles}${navel}${bra}${shorts}</svg>`;
}

// ---------- helpers ----------
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const imgOk = u => typeof u === 'string' && ((u.startsWith(SUPABASE_URL + '/storage/v1/object/') && !/["'<>\s]/.test(u)) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u));
const nameOf = u => (u && (u.name || u.username)) || 'Jemand';
const tier = o => o >= 85 ? 'icon' : o >= 75 ? 'inform' : o >= 65 ? 'gold' : o >= 50 ? 'silver' : 'bronze';
const tierName = o => ({ icon: 'Ikone', inform: 'In Form', gold: 'Gold', silver: 'Silber', bronze: 'Bronze' }[tier(o)]);
function avatar(u, cls = '') {
  if (u && imgOk(u.avatar)) return `<img class="av ${cls}" src="${esc(u.avatar)}" alt="">`;
  const hue = HUES[(u && Number.isInteger(u.avatarHue) ? u.avatarHue : hash(u && u.uid)) % HUES.length];
  return `<span class="av ${cls}" style="--hue:${hue}" aria-hidden="true">${esc(nameOf(u).trim().charAt(0).toUpperCase() || '?')}</span>`;
}
const ovrChip = o => `<span class="ovr ${tier(o)}" title="Level ${o}">${o}</span>`;
const fmtKg = w => `${String(Math.round(w * 10) / 10).replace('.', ',')} kg`;
const fmtTime = s => s ? `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}` : '–';
const parseTime = v => { const t = String(v || '').trim(); if (!t) return null; const m = t.match(/^(\d{1,3})(?::(\d{1,2}))?$/); if (!m) return NaN; return Number(m[1]) * 60 + Number(m[2] || 0); };
const fmtDate = k => { const d = parseD(k); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`; };
function fmtAgo(ts) {
  const m = (Date.now() - ts) / 6e4;
  if (m < 1) return 'gerade eben'; if (m < 60) return `vor ${Math.round(m)} Min.`; if (m < 60 * 12) return `vor ${Math.round(m / 60)} Std.`;
  const k = dkey(new Date(ts)), t = today();
  if (k === t) return 'heute'; if (k === addDays(t, -1)) return 'gestern';
  return `${WDL[wd(k)]}, ${fmtDate(k)}`;
}
function toast(msg) { const r = $('#toastRoot'); r.innerHTML = `<div class="toast" role="status">${esc(msg)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => r.innerHTML = '', 3200); }
function errMsg(e) {
  const c = e && e.code;
  if (c === '23505') return 'Username ist schon vergeben.';
  if (e && /name_blocked/.test(String(e.message))) return 'Dieser Name ist nicht erlaubt. Bitte bleib freundlich.';
  if (c === '42501' || (e && e.statusCode === '403')) return 'Keine Berechtigung. Log dich neu ein.';
  if (e && /fetch|network/i.test(String(e.message))) return 'Keine Verbindung. Prüf dein Internet.';
  if (c === 'invalid_argument') return 'Speichern nicht erlaubt. Der Ersteller muss dich als Bearbeiter einladen.';
  if (c === 'quota_exceeded') return 'Speicher voll. Sag dem Ersteller Bescheid.';
  if (c === 'resource_exhausted') return 'Zu viele Aktionen auf einmal. Kurz warten.';
  if (e && e.name === 'QuotaExceededError') return 'Lokaler Speicher voll.';
  return 'Hat nicht geklappt. Nochmal versuchen.';
}
const pushH = (list, d, v, max = 40) => { const l = (list || []).filter(x => x.d !== d); l.push({ d, v }); return l.slice(-max); };
const challengeFor = (u, k) => { const l = CHAL[u.goal] || CHAL.gym; return l[hash(S.uid + k) % l.length]; };

// ---------- data access ----------
const me = () => S.users[S.uid] || null;
const following = u => Array.isArray(u && u.following) ? u.following : [];
const isFriend = (a, b) => !!(S.users[a] && S.users[b] && following(S.users[a]).includes(b) && following(S.users[b]).includes(a));
const friendsOf = id => following(S.users[id]).filter(o => o !== id && isFriend(id, o));
const canSee = id => id === S.uid || isFriend(S.uid, id);
function logMap(id) { const m = {}; for (const l of S.logs[id] || []) m[l.date] = l; return m; }
const safeN = v => { const x = Number(v); return isFinite(x) ? clamp(Math.round(x), 1, 99) : null; };
function statsOf(id) {
  if (S.memo[id]) return S.memo[id];
  const u = S.users[id]; if (!u) return { ovr: 1 };
  let st;
  if (id === S.uid || S.logs[id] !== undefined) st = computeStats(u, S.logs[id] || []);
  else if (u.stats && typeof u.stats === 'object') { const c = u.stats; st = { ovr: safeN(c.ovr) || 1, kor: safeN(c.kor), pro: safeN(c.pro), dis: safeN(c.dis), stk: safeN(c.stk), gew: safeN(c.gew), akt: safeN(c.akt), streak: Math.max(0, Number(c.streak) || 0), rate: isFinite(Number(c.rate)) ? Number(c.rate) : null }; }
  else st = computeStats(u, []);
  return (S.memo[id] = st);
}
const pickStats = st => ({ ovr: st.ovr, kor: st.kor, pro: st.pro, dis: st.dis, stk: st.stk, gew: st.gew, akt: st.akt, streak: st.streak, rate: st.rate == null ? null : Math.round(st.rate * 100) / 100, d: today() });
const hypers = key => Object.values(S.users).filter(x => x.hypes && x.hypes[key] && x.uid !== key.split('|')[0]);

// ---------- Supabase: Daten ----------
const wq = {}; let pending = 0;
const queued = (key, fn) => { pending++; const p = (wq[key] || Promise.resolve()).then(fn, fn).finally(() => { pending--; }); wq[key] = p.catch(() => {}); return p; };
const chk = r => { if (r && r.error) throw r.error; return r; };
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
const profRow = u => ({ id: S.uid, username: u.username, name: u.name, bio: u.bio || '', avatar_url: u.avatar || '', avatar_hue: Number(u.avatarHue) || 0, goal: u.goal || 'fit', goal_text: u.goalText || '', stats: u.stats || {}, updated_at: new Date().toISOString() });
const detRow = u => ({ id: S.uid, body: u.body || {}, lifts: u.lifts || {}, run5k: u.run5k || null, plan: u.plan || {}, plan_name: u.planName || '', hist: u.hist || {}, weights: u.weights || [], ovr_hist: u.ovrHist || [], baseline: u.baseline || {}, created: u.created || today(), updated_at: new Date().toISOString() });
const logRow = l => ({ user_id: S.uid, date: l.date, status: l.status, title: l.title || '', reason: l.reason || null, note: l.note || '', items: l.items || [], km: l.km ?? null, min: l.min ?? null, photo_path: l.photoPath || null, challenge: l.challenge || null, verified: !!l.verified, prs: l.prs || [], ovr: l.ovr ?? null, ovr_before: l.ovrBefore ?? null });
const fromLog = r => ({ date: r.date, status: r.status, title: r.title, reason: r.reason, note: r.note, items: r.items || [], km: r.km == null ? undefined : Number(r.km), min: r.min == null ? undefined : Number(r.min), photoPath: r.photo_path, proofPath: r.proof_path || null, proofAt: Date.parse(r.proof_at) || 0, challenge: r.challenge, verified: r.verified, prs: r.prs || [], ovr: r.ovr, ovrBefore: r.ovr_before, ts: Date.parse(r.created_at) || parseD(r.date).getTime() });
const store = {
  async saveUser(u) {
    u = clone(u); u.uid = S.uid; S.users[S.uid] = { ...S.users[S.uid], ...u }; dataChanged();
    return queued('u', async () => { chk(await sb.from('profiles').upsert(profRow(u))); chk(await sb.from('details').upsert(detRow(u))); });
  },
  async saveLog(l) {
    l = clone(l);
    S.logs[S.uid] = [l, ...(S.logs[S.uid] || []).filter(x => x.date !== l.date)].sort((a, b) => a.date < b.date ? 1 : -1); dataChanged();
    return queued('l' + l.date, async () => chk(await sb.from('logs').upsert(logRow(l))));
  },
  async delLog(date) {
    S.logs[S.uid] = (S.logs[S.uid] || []).filter(x => x.date !== date); dataChanged();
    return queued('l' + date, async () => chk(await sb.from('logs').delete().eq('user_id', S.uid).eq('date', date)));
  },
  async follow(id) {
    const u = S.users[S.uid]; u.following = [...new Set([...following(u), id])]; S.fts[S.uid + '|' + id] = S.fts[S.uid + '|' + id] || Date.now(); dataChanged();
    await queued('f' + id, async () => chk(await sb.from('follows').upsert({ follower: S.uid, followee: id }, { onConflict: 'follower,followee', ignoreDuplicates: true })));
    notify('follow', id);
    refresh();
  },
  async unfollow(id) {
    const u = S.users[S.uid]; u.following = following(u).filter(x => x !== id); dataChanged();
    await queued('f' + id, async () => chk(await sb.from('follows').delete().eq('follower', S.uid).eq('followee', id)));
    refresh();
  },
  async reject(id) {
    const o = S.users[id]; if (o) o.following = following(o).filter(x => x !== S.uid); dataChanged();
    await queued('r' + id, async () => chk(await sb.from('follows').delete().eq('follower', id).eq('followee', S.uid)));
  },
  // parent = Kommentar, auf den geantwortet wird (Server macht daraus Thread + Empfänger)
  async comment(key, text, parent, id = crypto.randomUUID()) {
    const [owner, date] = key.split('|'), row = { id, owner_id: owner, date, author_id: S.uid, text };
    const loc = { ...row, created_at: new Date().toISOString(), parent_id: null, reply_to: null };
    if (parent && S.v4) { row.parent_id = parent.id; loc.parent_id = parent.parent_id || parent.id; loc.reply_to = parent.author_id; }
    (S.comments[key] = S.comments[key] || []).push(loc); dataChanged();
    await queued('c' + id, async () => chk(await sb.from('comments').insert(row)));
    notify('comment', id);
  },
  async delComment(key, id) {
    S.comments[key] = (S.comments[key] || []).filter(c => c.id !== id && c.parent_id !== id); dataChanged();
    await queued('c' + id, async () => chk(await sb.from('comments').delete().eq('id', id)));
  },
  async clike(cid) {
    const m = S.clikes[cid] = S.clikes[cid] || {}, on = !m[S.uid];
    if (on) m[S.uid] = Date.now(); else delete m[S.uid]; dataChanged();
    await queued('k' + cid, async () => chk(on ? await sb.from('comment_likes').upsert({ user_id: S.uid, comment_id: cid }, { onConflict: 'user_id,comment_id', ignoreDuplicates: true }) : await sb.from('comment_likes').delete().eq('user_id', S.uid).eq('comment_id', cid)));
    if (on) notify('clike', cid);
  },
  async hype(key) {
    const [owner, date] = key.split('|'), u = S.users[S.uid]; u.hypes = u.hypes || {};
    const on = !u.hypes[key]; if (on) u.hypes[key] = Date.now(); else delete u.hypes[key]; dataChanged();
    await queued('h' + key, async () => chk(on ? await sb.from('hypes').upsert({ user_id: S.uid, owner_id: owner, date }, { ignoreDuplicates: true }) : await sb.from('hypes').delete().eq('user_id', S.uid).eq('owner_id', owner).eq('date', date)));
    if (on) notify('hype', key);
  },
  async sus(key) {
    const [owner, date] = key.split('|'), m = S.sus[key] = S.sus[key] || {}, on = !m[S.uid];
    if (on) m[S.uid] = Date.now(); else delete m[S.uid]; annotateSus(); dataChanged();
    await queued('s' + key, async () => chk(on ? await sb.from('sus').insert({ voter_id: S.uid, owner_id: owner, date }) : await sb.from('sus').delete().eq('voter_id', S.uid).eq('owner_id', owner).eq('date', date)));
    if (on) notify('sus', key);
  },
  async nudge(id) {
    const row = { from_id: S.uid, to_id: id, date: today() };
    S.nudges.push({ ...row, created_at: new Date().toISOString() }); dataChanged();
    await queued('n' + id, async () => chk(await sb.from('nudges').insert(row)));
    notify('nudge', id);
  },
  async proof(date, blob) {
    const path = await uploadImg('proofs', blob);
    const at = new Date().toISOString();
    await queued('p' + date, async () => chk(await sb.from('logs').update({ proof_path: path, proof_at: at }).eq('user_id', S.uid).eq('date', date)));
    const l = (S.logs[S.uid] || []).find(x => x.date === date); if (l) { l.proofPath = path; l.proofAt = Date.parse(at); await signPhotos([l]); }
    dataChanged(); notify('proof', date);
  }
};
async function uploadImg(bucket, blob) {
  const path = `${S.uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  chk(await sb.storage.from(bucket).upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  return path;
}
async function uploadAvatar(blob) { const p = await uploadImg('avatars', blob); return sb.storage.from('avatars').getPublicUrl(p).data.publicUrl; }
const signed = {};
async function signPhotos(logs) {
  const need = [...new Set(logs.flatMap(l => [l.photoPath, l.proofPath]).filter(p => p && !(signed[p] && signed[p].exp > Date.now())))];
  for (let i = 0; i < need.length; i += 100) {
    const r = await sb.storage.from('proofs').createSignedUrls(need.slice(i, i + 100), 3600);
    for (const x of (r.data || [])) if (x.signedUrl && x.path) signed[x.path] = { url: x.signedUrl, exp: Date.now() + 3300e3 };
  }
  for (const l of logs) { if (l.photoPath && signed[l.photoPath]) l.photo = signed[l.photoPath].url; if (l.proofPath && signed[l.proofPath]) l.proof = signed[l.proofPath].url; }
}
async function loadAll() {
  if (!S.uid || pending > 0) return;
  const uid = S.uid;
  const [pr, fr] = await Promise.all([sb.from('profiles').select('*').limit(1000), sb.from('follows').select('follower,followee,created_at')]);
  chk(pr); chk(fr);
  const users = {}, fts = {};
  for (const p of pr.data) users[p.id] = { uid: p.id, username: p.username, name: p.name, bio: p.bio, avatar: p.avatar_url, avatarHue: p.avatar_hue, goal: p.goal, goalText: p.goal_text, stats: p.stats || {}, following: [], hypes: {} };
  for (const f of fr.data) { if (users[f.follower]) users[f.follower].following.push(f.followee); fts[f.follower + '|' + f.followee] = Date.parse(f.created_at) || 0; }
  const prevUsers = S.users; S.users = users;
  const ids = [uid, ...friendsOf(uid)];
  S.users = prevUsers;
  const since = addDays(today(), -LOAD_DAYS);
  const since2 = addDays(today(), -POST_DAYS), CMC = 'id,owner_id,date,author_id,text,created_at';
  const cmQ = cols => sb.from('comments').select(cols).in('owner_id', ids).gte('date', since2).order('created_at', { ascending: true }).limit(3000);
  let [dt, lg, hy, cm, lk] = await Promise.all([
    sb.from('details').select('*').in('id', ids),
    sb.from('logs').select('*').in('user_id', ids).gte('date', since).order('date', { ascending: false }).limit(4000),
    sb.from('hypes').select('user_id,owner_id,date,created_at').in('owner_id', ids).gte('date', since2),
    cmQ(CMC + ',parent_id,reply_to'),
    sb.from('comment_likes').select('user_id,comment_id,created_at').in('owner_id', ids).gte('date', since2).limit(5000)
  ]);
  // Update 5 (Sus, Anstupsen) noch nicht eingespielt? Dann ohne diese Funktionen.
  const [su, nu] = await Promise.all([
    sb.from('sus').select('voter_id,owner_id,date,created_at').in('owner_id', ids).gte('date', since2).limit(3000),
    sb.from('nudges').select('from_id,to_id,date,created_at').gte('date', addDays(today(), -14)).limit(500)
  ]);
  const v5 = !su.error && !nu.error, sus = {};
  if (v5) for (const x of su.data || []) (sus[`${x.owner_id}|${x.date}`] = sus[`${x.owner_id}|${x.date}`] || {})[x.voter_id] = Date.parse(x.created_at) || 1;
  chk(dt); chk(lg); chk(hy);
  // Update 4 noch nicht eingespielt? Dann ohne Antworten und Likes weiterlaufen.
  const v4 = !cm.error && !lk.error; if (cm.error) cm = await cmQ(CMC);
  const cmts = {}; if (!cm.error) for (const c of cm.data || []) (cmts[`${c.owner_id}|${c.date}`] = cmts[`${c.owner_id}|${c.date}`] || []).push(c);
  const clikes = {}; if (v4) for (const k of lk.data || []) (clikes[k.comment_id] = clikes[k.comment_id] || {})[k.user_id] = Date.parse(k.created_at) || 1;
  if (S.uid !== uid || pending > 0) return;
  for (const d of dt.data) if (users[d.id]) Object.assign(users[d.id], { body: d.body, lifts: d.lifts, run5k: d.run5k, plan: d.plan, planName: d.plan_name, hist: d.hist, weights: d.weights, ovrHist: d.ovr_hist, baseline: d.baseline, created: d.created });
  for (const h of hy.data) if (users[h.user_id]) users[h.user_id].hypes[`${h.owner_id}|${h.date}`] = Date.parse(h.created_at) || 1;
  const logs = {}; for (const id of ids) logs[id] = [];
  for (const r of lg.data) if (logs[r.user_id]) logs[r.user_id].push(fromLog(r));
  await signPhotos(Object.values(logs).flat());
  if (S.uid !== uid || pending > 0) return;
  S.users = users; S.logs = logs; S.comments = cmts; S.clikes = clikes; S.fts = fts; S.v4 = v4; S.sus = sus; S.nudges = v5 ? nu.data || [] : []; S.v5 = v5; S.loaded = true; S.netNote = null;
  annotateSus(); dataChanged();
}
const LOAD_DAYS = 120, POST_DAYS = 30;
// ---------- Sus: Freunde zweifeln ein Training an ----------
const SUS_MIN = 2, SUS_HOURS = 48, SUS_DAYS = 2;
function susInfo(key) {
  const v = Object.entries(S.sus[key] || {}).sort((a, b) => a[1] - b[1]), n = v.length;
  if (n < SUS_MIN) return { st: 'ok', n, who: v.map(x => x[0]) };
  const t2 = v[SUS_MIN - 1][1], end = t2 + SUS_HOURS * 36e5;
  return { st: Date.now() < end ? 'frozen' : 'fake', n, who: v.map(x => x[0]), t2, end };
}
function annotateSus() { for (const [id, L] of Object.entries(S.logs)) for (const l of L) { const st = l.status === 'done' ? susInfo(id + '|' + l.date).st : 'ok'; l.sus = st === 'ok' ? undefined : st; } S.memo = {}; }
const canSus = (id, l) => S.v5 && id !== S.uid && isFriend(S.uid, id) && l.status === 'done' && l.date >= addDays(today(), -SUS_DAYS);
const nudgedToday = id => S.nudges.some(n => n.from_id === S.uid && n.to_id === id && n.date === today());
const fmtLeft = ms => { const h = Math.max(0, Math.ceil(ms / 36e5)); return h >= 24 ? `${Math.floor(h / 24)} T. ${h % 24} Std.` : `${h} Std.`; };
function logsAllTime(id) {
  const u = S.users[id], recent = S.logs[id] || [], cut = addDays(today(), -LOAD_DAYS + 1);
  if (!u || !u.created || u.created >= cut) return recent;
  if (S.allLogs[id] === undefined) {
    if (!S.allLoading[id]) {
      S.allLoading[id] = true;
      sb.from('logs').select('date,status,reason').eq('user_id', id).lt('date', cut).order('date', { ascending: true }).limit(5000)
        .then(r => { S.allLogs[id] = r.error ? [] : r.data || []; S.allLoading[id] = false; S.memo = {}; render('data'); }, () => { S.allLoading[id] = false; });
    }
    return null;
  }
  return [...S.allLogs[id].filter(l => l.date < cut), ...recent];
}
let refreshing = false;
async function refresh() { if (refreshing) return; refreshing = true; try { await loadAll(); } catch (e) { S.netNote = 'Keine Verbindung zum Server. Wir versuchen es gleich nochmal.'; render('data'); } finally { refreshing = false; } }

// ---------- Push ----------
function notify(type, ref) { try { sb.functions.invoke('notify', { body: { type, ref } }).catch(() => {}); } catch (e) { } }
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function b64uToU8(t) { const pad = '='.repeat((4 - t.length % 4) % 4), b = atob((t + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
let swRegP = null;
const swReg = () => swRegP || (swRegP = navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).catch(() => null));
async function saveSub(sub) { const j = sub.toJSON(); chk(await sb.rpc('save_push_sub', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth })); }
async function checkPush() {
  try {
    if (!pushSupported()) { S.push = IS_IOS && !STANDALONE ? 'ios-home' : 'unsupported'; return; }
    if (Notification.permission === 'denied') { S.push = 'denied'; return; }
    const reg = await swReg(); const sub = reg && await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') { const r = await sb.rpc('has_push_sub', { p_endpoint: sub.endpoint }); if (!r.data) await saveSub(sub); S.push = 'on'; }
    else S.push = 'off';
  } catch (e) { S.push = 'off'; }
  finally { render('data'); }
}
async function enablePush() {
  if (!pushSupported()) return toast(IS_IOS ? 'Auf dem iPhone: erst über Teilen → „Zum Home-Bildschirm“ ablegen.' : 'Dein Browser unterstützt keine Push-Nachrichten.');
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { S.push = perm === 'denied' ? 'denied' : 'off'; render(); return toast(perm === 'denied' ? 'Push ist im Browser blockiert.' : 'Push nicht erlaubt.'); }
    const reg = await swReg(); if (!reg) throw new Error('sw');
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToU8(VAPID_PUBLIC) });
    await saveSub(sub); S.push = 'on'; render(); toast('Push ist an. Du merkst jetzt, wenn deine Squad trainiert.');
  } catch (e) { toast('Push konnte nicht aktiviert werden.'); }
}
async function disablePush() {
  try { const reg = await swReg(), sub = reg && await reg.pushManager.getSubscription(); if (sub) { await sb.rpc('remove_push_sub', { p_endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (e) { }
  S.push = 'off'; render(); toast('Push ist aus.');
}
function pushBanner() {
  let dis = false; try { dis = localStorage.getItem('noskip-push-later') === '1'; } catch (e) { }
  if (dis) return '';
  if (S.push === 'off') return `<div class="note pushnote"><span><b>Push aktivieren?</b> Dann merkst du sofort, wenn deine Squad trainiert, skippt oder dich kommentiert.</span><div class="btns"><button class="btn sm pri" data-act="push-on">Aktivieren</button><button class="btn sm ghost" data-act="push-later">Später</button></div></div>`;
  if (S.push === 'ios-home') return `<div class="note pushnote"><span><b>Push auf dem iPhone:</b> Tipp in Safari auf Teilen → „Zum Home-Bildschirm“ und öffne NOSKIP dann von dort. Danach kannst du Push aktivieren.</span><div class="btns"><button class="btn sm ghost" data-act="push-later">Okay</button></div></div>`;
  return '';
}
function pushRow() {
  const st = { on: ['An', '<button class="btn sm" data-act="push-off">Ausschalten</button>'], off: ['Aus', '<button class="btn sm pri" data-act="push-on">Aktivieren</button>'], denied: ['Im Browser blockiert', ''], 'ios-home': ['Erst zum Home-Bildschirm hinzufügen', ''], unsupported: ['Von diesem Browser nicht unterstützt', ''], unknown: ['…', ''] }[S.push] || ['Aus', ''];
  return `<div class="row" style="cursor:default"><span class="grow"><b>Push-Nachrichten</b><span>${st[0]}${S.push === 'denied' ? ' · in den Website-Einstellungen deines Browsers wieder erlauben' : ''}${S.push === 'ios-home' ? ' · Safari → Teilen → „Zum Home-Bildschirm“' : ''}</span></span>${st[1]}</div>`;
}

// ---------- Supabase: Konto ----------
const SITE = () => location.origin + location.pathname;
const emailErr = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e).trim()) ? '' : 'Bitte eine gültige E-Mail-Adresse.';
const pwErr = (a, b) => String(a).length < 8 ? 'Passwort: mindestens 8 Zeichen.' : a !== b ? 'Die Passwörter stimmen nicht überein.' : '';
const blankLg = (mode = 'login') => ({ email: '', pw: '', pw2: '', err: '', busy: false, mode });
function authErr(e) {
  const m = String((e && (e.code || e.message)) || '').toLowerCase();
  if (m.includes('invalid_credentials') || m.includes('invalid login')) return 'E-Mail oder Passwort falsch.';
  if (m.includes('email_not_confirmed') || m.includes('not confirmed')) return 'Bitte bestätige zuerst deine E-Mail. Schau auch im Spam-Ordner.';
  if (m.includes('already') || m.includes('user_already_exists')) return 'Für diese E-Mail gibt es schon ein Konto. Log dich ein.';
  if (m.includes('rate') || m.includes('over_email_send_rate_limit')) return 'Gerade wurden zu viele Mails verschickt. Versuch es in einer Stunde nochmal.';
  if (m.includes('weak') || m.includes('password')) return 'Das Passwort ist zu schwach. Nimm ein längeres.';
  if (m.includes('fetch') || m.includes('network')) return 'Keine Verbindung. Prüf dein Internet.';
  return 'Hat nicht geklappt. Nochmal versuchen.';
}
function viewAuth() {
  const g = S.lg, logo = `<div class="logo"><img class="logo-img" src="logo-mark.png" alt="">NOSKIP</div>`;
  const err = g.err ? `<p class="err" role="alert">${esc(g.err)}</p>` : '';
  const field = (id, label, b, type, ac) => `<label class="f">${label}<input id="${id}" type="${type}" data-p="lg" data-b="${b}" value="${esc(g[b])}" autocomplete="${ac}"></label>`;
  const hero = `<div class="hero"><img class="hero-logo" src="logo-hero.jpg" alt="NOSKIP Logo" width="640" height="319"><h1>Kein Skip bleibt unbemerkt.</h1><p>Trag deinen Trainingsplan ein, check mit Beweisfoto ein und sieh, ob deine Freunde durchziehen. Dein Level steigt mit jedem Training.</p></div>`;
  if (S.recovery) return `<form class="ob" data-form="newpw">${logo}<div><h1>Neues Passwort</h1><p class="mute" style="margin-top:8px">Leg ein neues Passwort für ${esc(S.email || 'dein Konto')} fest.</p></div>${field('lg-pw', 'Neues Passwort <span class="hint">mind. 8 Zeichen</span>', 'pw', 'password', 'new-password')}${field('lg-pw2', 'Wiederholen', 'pw2', 'password', 'new-password')}${err}<button class="btn pri wide" ${g.busy ? 'disabled' : ''}>Speichern</button></form>`;
  if (g.mode === 'sent') return `<div class="ob">${logo}<div><h1>Schau in dein Postfach</h1><p style="margin-top:8px">Wir haben eine Mail an <b>${esc(g.email)}</b> geschickt. Klick auf den Link darin, dann geht's hier weiter.</p><p class="mute" style="margin-top:8px">Nichts da? Schau im Spam-Ordner. Die Mail kommt von Supabase.</p></div><button class="btn wide" data-act="lg-mode" data-v="login">Zurück zum Login</button></div>`;
  if (g.mode === 'signup') return `<form class="ob" data-form="signup">${logo}${hero}<h2>Konto erstellen</h2>${field('lg-email', 'E-Mail', 'email', 'email', 'email')}${field('lg-pw', 'Passwort <span class="hint">mind. 8 Zeichen</span>', 'pw', 'password', 'new-password')}${field('lg-pw2', 'Passwort wiederholen', 'pw2', 'password', 'new-password')}${err}
    <button class="btn pri wide" ${g.busy ? 'disabled' : ''}>${g.busy ? 'Einen Moment…' : 'Registrieren'}</button><p class="hint">Du bekommst eine Mail zum Bestätigen.</p><button type="button" class="btn ghost wide" data-act="lg-mode" data-v="login">Ich hab schon ein Konto</button></form>`;
  if (g.mode === 'forgot') return `<form class="ob" data-form="forgot">${logo}<div><h1>Passwort vergessen</h1><p class="mute" style="margin-top:8px">Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.</p></div>${field('lg-email', 'E-Mail', 'email', 'email', 'email')}${err}<button class="btn pri wide" ${g.busy ? 'disabled' : ''}>Link schicken</button><button type="button" class="btn ghost wide" data-act="lg-mode" data-v="login">Zurück</button></form>`;
  return `<form class="ob" data-form="login">${logo}${hero}<h2>Einloggen</h2>${field('lg-email', 'E-Mail', 'email', 'email', 'username')}${field('lg-pw', 'Passwort', 'pw', 'password', 'current-password')}${err}
    <button class="btn pri wide" ${g.busy ? 'disabled' : ''}>${g.busy ? 'Einen Moment…' : 'Einloggen'}</button><div class="btns"><button type="button" class="btn ghost" data-act="lg-mode" data-v="signup">Neu hier? Registrieren</button><button type="button" class="btn ghost" data-act="lg-mode" data-v="forgot">Passwort vergessen?</button></div></form>`;
}
async function submitAuth(kind) {
  const g = S.lg; g.err = ''; const email = g.email.trim().toLowerCase();
  if (kind !== 'newpw') g.err = emailErr(email);
  if (!g.err && (kind === 'signup' || kind === 'newpw')) g.err = pwErr(g.pw, g.pw2);
  if (!g.err && kind === 'login' && !g.pw) g.err = 'Passwort fehlt.';
  if (g.err) return render();
  g.busy = true; render();
  try {
    if (kind === 'login') { chk(await sb.auth.signInWithPassword({ email, password: g.pw })); }
    else if (kind === 'signup') { const r = chk(await sb.auth.signUp({ email, password: g.pw, options: { emailRedirectTo: SITE() } })); if (!r.data.session) { S.lg = { ...blankLg('sent'), email }; return render(); } }
    else if (kind === 'forgot') { chk(await sb.auth.resetPasswordForEmail(email, { redirectTo: SITE() })); S.lg = { ...blankLg('sent'), email }; return render(); }
    else if (kind === 'newpw') { chk(await sb.auth.updateUser({ password: g.pw })); S.recovery = false; S.lg = null; toast('Neues Passwort gespeichert.'); return render(); }
  } catch (e) { g.busy = false; g.err = authErr(e); g.pw = ''; g.pw2 = ''; render(); }
}
function readImage(file) { return new Promise((res, rej) => { const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error('img')); img.src = url; }); }
async function makeJpeg(file, { max, square, stamp, q = .78 }) {
  const img = await readImage(file);
  let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
  if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
  const sc = Math.min(1, max / Math.max(sw, sh)), W = Math.round(sw * sc), H = Math.round(sh * sc);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  if (stamp) {
    const bh = Math.max(34, Math.round(H * .07));
    x.fillStyle = 'rgba(12,12,12,.74)'; x.fillRect(0, H - bh, W, bh);
    x.fillStyle = '#e0301e'; x.fillRect(0, H - bh, Math.max(5, bh * .14), bh);
    x.fillStyle = '#fff'; x.font = `600 ${Math.round(bh * .36)}px Barlow, sans-serif`; x.textBaseline = 'middle';
    x.fillText(stamp, Math.round(bh * .45), H - bh / 2, W - bh * .8);
  }
  URL.revokeObjectURL(img.src);
  const dataUrl = c.toDataURL('image/jpeg', q);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
  return { dataUrl, blob };
}

// ---------- my stats cache ----------
let refT;
function dataChanged() { S.memo = {}; render('data'); if (S.sheet) renderSheet(); clearTimeout(refT); refT = setTimeout(refreshMine, 1500); }
async function refreshMine() {
  const u = me(); if (!u || !S.loaded || S.logs[S.uid] === undefined) return;
  const logs = S.logs[S.uid] || [];
  const st0 = settleXP(u, logs);
  const n = clone(u);
  if (st0.changed) { n.hist = n.hist || {}; n.hist.xp = st0.xp; }
  const st = computeStats(n, logs), c = pickStats(st);
  if (!st0.changed && JSON.stringify(c) === JSON.stringify(u.stats)) return;
  n.stats = c; n.ovrHist = pushH(n.ovrHist, today(), c.ovr, 60);
  try { await store.saveUser(n); } catch (e) { /* silent */ }
}
// XP-Änderung nach einer Aktion anzeigen
function xpToast(before, after, prefix) {
  const d = after.xp.total - before.xp.total, sg = (d >= 0 ? '+' : '−') + Math.abs(d) + ' XP';
  if (after.ovr > before.ovr) levelUp(before, after);
  if (after.ovr > before.ovr) return toast(`${prefix ? prefix + ' ' : ''}${sg} · Level up! Du bist jetzt Level ${after.ovr}.`);
  if (after.ovr < before.ovr) return toast(`${prefix ? prefix + ' ' : ''}${sg} · Level runter auf ${after.ovr}.`);
  toast(`${prefix ? prefix + ' ' : ''}${d ? sg + ' · ' : ''}noch ${100 - after.xp.into} XP bis Level ${after.ovr + 1}.`);
}
function xpBar(st, small) {
  const x = st.xp; if (!x) return '';
  return `<div class="xp ${small ? 'sm' : ''}" role="img" aria-label="Level ${st.ovr}, ${x.into} von 100 XP"><div class="xp-top"><b>Level ${st.ovr}</b><span>${x.into} / 100 XP</span></div><div class="xp-bar"><i style="width:${x.into}%"></i></div>${small ? '' : `<span class="xp-sub">${st.ovr >= 99 ? 'Maximum erreicht.' : `Noch ${100 - x.into} XP bis Level ${st.ovr + 1}`}</span>`}</div>`;
}

// ---------- views ----------
function shell() {
  if (S.fatal) return `<div class="ob"><div class="logo"><img class="logo-img" src="logo-mark.png" alt="">NOSKIP</div><h1>Ups</h1><p>${esc(S.fatal)}</p></div>`;
  if (S.ready && (!S.uid || S.recovery)) { if (!S.lg) S.lg = blankLg(); return `<main id="main">${viewAuth()}</main>`; }
  if (!S.ready) return `<div class="splash"><div class="logo"><img class="logo-img" src="logo-mark.png" alt="">NOSKIP</div><p class="mute">Lädt deine Squad…</p></div>`;
  if (!me() || S.view === 'ob') {
    return `<main id="main">${viewOnboarding()}</main>`;
  }
  const u = me(), tk = today(), st = statsOf(S.uid), m = logMap(S.uid), todayLog = m[tk];
  const reqs = requestsToMe().length;
  let main = '';
  if (S.view === 'squad') main = viewSquad();
  else if (S.view === 'plan') main = viewPlan();
  else if (S.view === 'profile') main = viewProfile(S.uid);
  else if (S.view === 'user' && S.users[S.viewUser]) main = viewProfile(S.viewUser);
  else if (S.view === 'notif') main = viewNotif();
  else main = viewFeed();
  const nav = [['feed', 'home', 'Feed'], ['squad', 'squad', 'Squad'], ['ci', '', ''], ['plan', 'plan', 'Plan'], ['profile', 'me', 'Profil']];
  const un = unreadCount(), ap0 = activePlan(u), noPlan = !ap0 || !trainDays(ap0);
  return `<header class="top"><div class="logo"><img class="logo-img" src="logo-mark.png" alt="">NOSKIP</div>
    <div class="top-r">${st.streak ? `<button class="flame" data-act="info" data-v="streak" aria-label="${st.streak} Trainings in Folge">🔥<b>${st.streak}</b></button>` : ''}<button class="bell" data-act="go" data-v="notif" ${S.view === 'notif' ? 'aria-current="page"' : ''} aria-label="Mitteilungen${un ? `, ${un} neu` : ''}">${svg('bell')}${un ? `<i>${un > 9 ? '9+' : un}</i>` : ''}</button>
    <button class="back" data-act="menu-open" aria-label="Menü öffnen, Level ${st.ovr}" aria-haspopup="dialog">${ovrChip(st.ovr)}${avatar(u, 's')}</button></div></header>
    ${S.netNote ? `<p class="note">${esc(S.netNote)}</p>` : ''}
    <main id="main">${main}</main>
    <nav class="tabbar" aria-label="Navigation">${nav.map(([v, ic, l]) => v === 'ci'
      ? `<button data-act="ci-open" aria-label="${todayLog && todayLog.status === 'done' ? 'Heute erledigt' : 'Check-in'}"><span class="plus ${todayLog && todayLog.status === 'done' ? 'ok' : ''}">${svg(todayLog && todayLog.status === 'done' ? 'check' : 'plus')}</span></button>`
      : `<button data-act="go" data-v="${v}" ${S.view === v || (v === 'squad' && S.view === 'user') ? 'aria-current="page"' : ''}>${svg(ic)}${l}${(v === 'squad' && reqs) || (v === 'plan' && noPlan) ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
}

function weekLine() {
  const st = statsOf(S.uid), w = st.xp && st.xp.week; if (!w) return '';
  return `${xpBar(st, true)}<p class="mute small">Diese Woche: ${w.done} von ${w.planned} ${w.planned === 1 ? 'Training' : 'Trainings'} · ${w.xp >= 0 ? '+' : '−'}${Math.abs(w.xp)} XP</p>`;
}
// ---------- Pause-Modus ----------
const PAUSE_KINDS = [['sick', '🤒', 'Krank'], ['injured', '🤕', 'Verletzt'], ['vacation', '🏖️', 'Urlaub']];
const pauseKind = k => PAUSE_KINDS.find(x => x[0] === k) || PAUSE_KINDS[2];
const curPause = u => pauseOn(u, today());
const pauseTag = u => { const p = curPause(u); return p ? `${pauseKind(p.kind)[1]} ${pauseKind(p.kind)[2]} bis ${WD[wd(p.to)]} ${fmtDate(p.to)}` : ''; };
// Gemeinsames Formular: Kalender "bis wann" + optionales Ersatztraining aus den eigenen Plänen
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const PZ_MAX = 120;
const altDaysOf = a => !a ? [] : a.pdays ? [1, 2, 3, 4, 5, 6, 7].filter(d => a.pdays[d] && a.pdays[d].type === 'train') : (a.days || []);
function pzCal(e) {
  const tk = today(), max = addDays(tk, PZ_MAX), until = e.until || addDays(tk, 6);
  const mk = e.calM || until.slice(0, 7), [y, mo] = mk.split('-').map(Number);
  const first = `${mk}-01`, last = `${mk}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`;
  const prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`, next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`;
  let cells = '', k = addDays(first, -(wd(first) - 1));
  while (k <= last || wd(k) !== 1) {
    if (k < first || k > last) cells += '<span></span>';
    else {
      const off = k < tk || k > max, cls = [k === until ? 'sel' : '', k >= tk && k < until ? 'rng' : '', k === tk ? 'now' : ''].filter(Boolean).join(' ');
      cells += `<button type="button" class="${cls}" data-act="pz-day" data-v="${k}" ${off ? 'disabled' : ''} aria-label="bis ${WDL[wd(k)]}, ${fmtDate(k)}" aria-pressed="${k === until}">${Number(k.slice(8))}</button>`;
    }
    k = addDays(k, 1);
  }
  return `<div class="pcal" role="group" aria-label="Enddatum wählen">
    <div class="pcal-h"><button type="button" data-act="pz-mon" data-v="${prev}" ${prev < tk.slice(0, 7) ? 'disabled' : ''} aria-label="Voriger Monat">${svg('left')}</button><b>${MONTHS[mo - 1]} ${y}</b><button type="button" data-act="pz-mon" data-v="${next}" ${next > max.slice(0, 7) ? 'disabled' : ''} aria-label="Nächster Monat" class="flipx">${svg('left')}</button></div>
    <div class="pcal-w">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span>${WD[d]}</span>`).join('')}</div>
    <div class="pcal-g">${cells}</div></div>`;
}
function pauseForm(e) {
  const tk = today(), until = e.until || addDays(tk, 6), days = Math.round((parseD(until) - parseD(tk)) / 864e5) + 1;
  const P = plansOf(me()), plans = [...P.plans].sort((a, b) => (a.id === P.active) - (b.id === P.active)), sel = plans.find(x => x.id === e.altPlan);
  return `<div class="pz-until"><span>Bis einschließlich</span><b>${WDL[wd(until)]}, ${fmtDate(until)}</b><em>${days} ${days === 1 ? 'Tag' : 'Tage'}</em></div>
    ${pzCal(e)}
    <button class="toggle-row" data-act="alt-toggle" aria-pressed="${!!e.alt}"><span><b>Ersatztraining</b><span>Optional. Wähl einen deiner Pläne, z. B. ein Home-Workout.</span></span><i aria-hidden="true"></i></button>
    ${e.alt ? (plans.length ? `<div class="box alt">
      <label class="f">Welcher Plan?<select data-pz="altPlan" class="sel"><option value="">Plan auswählen…</option>${plans.map(x => `<option value="${esc(x.id)}" ${x.id === e.altPlan ? 'selected' : ''}>${esc(x.name)}${x.id === P.active ? ' (aktiv)' : ''} · ${trainDays(x)} ${trainDays(x) === 1 ? 'Trainingstag' : 'Trainingstage'}</option>`).join('')}</select></label>
      ${sel ? `<div class="wstrip">${[1, 2, 3, 4, 5, 6, 7].map(d => { const x = sel.days && sel.days[d], tr = x && x.type === 'train'; return `<div class="ws${tr ? ' tr' : ''}"><b>${WD[d]}</b><span>${tr ? esc(x.title || 'Training') : 'Ruhe'}</span></div>`; }).join('')}</div>` : ''}
      <p class="hint">An den Trainingstagen des Plans zählt das Ersatztraining wie ein normales Training: XP und Streak, aber auch −25, wenn nichts eingetragen wird.</p>
      <button class="linkbtn" data-act="go-plan-new">Neuen Plan dafür anlegen</button>
    </div>` : `<div class="box alt"><p>Du hast noch keinen Plan, den du auswählen kannst.</p><button class="btn sm" data-act="go-plan-new">Plan anlegen</button></div>`) : '<p class="hint">Ohne Ersatztraining: komplette Pause, keine Minuspunkte, deine Streak friert ein.</p>'}`;
}
function pauseFromForm(kind, e) {
  const tk = today(), max = addDays(tk, PZ_MAX), to = e.until && e.until >= tk ? (e.until > max ? max : e.until) : addDays(tk, 6);
  const p = { from: tk, to, kind };
  if (e.alt) {
    const pl = plansOf(me()).plans.find(x => x.id === e.altPlan);
    if (!pl) return { err: 'Wähl einen Plan fürs Ersatztraining aus, oder schalte es aus.' };
    if (!trainDays(pl)) return { err: 'Der Plan hat keine Trainingstage.' };
    p.alt = { title: pl.name, plan: pl.id, pdays: clone(pl.days) };
  }
  return { p };
}
async function savePause(p) {
  const u = clone(me()), tk = today(), h = u.hist = u.hist || {};
  const ps = (Array.isArray(h.pauses) ? h.pauses : []).filter(x => x && x.to >= addDays(tk, -120) && !(tk >= x.from && tk <= x.to));
  ps.push(p); h.pauses = ps; await store.saveUser(u);
}
function sheetPause() {
  const e = S.sheet, cur = curPause(me());
  if (cur) return `${sheetHead('Pause läuft', pauseTag(me()))}
    <p>Keine Minuspunkte, deine Streak bleibt stehen. Deine Freunde sehen, dass du pausierst.${cur.alt ? ` Ersatztraining „${esc(cur.alt.title)}“ an ${altDaysOf(cur.alt).map(d => WD[d]).join(', ')}.` : ''}</p>
    <button class="btn pri wide" data-act="pause-end">Pause jetzt beenden</button>`;
  return `${sheetHead('Pause einlegen', 'Krank, verletzt oder Urlaub')}
    <div class="chips">${PAUSE_KINDS.map(([k, ic, l]) => `<button class="chip" data-act="pause-kind" data-v="${k}" aria-pressed="${e.kind === k}">${ic} ${l}</button>`).join('')}</div>
    ${pauseForm(e)}
    ${e.err ? `<p class="err">${esc(e.err)}</p>` : ''}
    <div class="btns"><button class="btn" data-act="close">Abbrechen</button><button class="btn pri" data-act="pause-save" ${e.kind ? '' : 'disabled'}>Pause starten</button></div>`;
}
const streakWarn = st => st.streak >= 1 ? `<p class="streak-warn">🔥 ${st.streak === 1 ? 'Deine Streak' : `Deine ${st.streak}er-Streak`} reißt, wenn du heute nicht trainierst.</p>` : '';
function todayCard() {
  const u = me(), tk = today(), m = logMap(S.uid), l = m[tk], p = planFor(u, tk, m);
  const date = `${WDL[wd(tk)]}, ${fmtDate(tk)}`;
  if (l && l.status === 'done') return `<section class="today done mini"><div class="mini-h"><span class="mini-ok">${svg('check')}</span><div><b>${esc(l.title || 'Training')} ist drin.</b><span>${date}${l.prs && l.prs.length ? ` · gesteigert: ${esc(l.prs.map(x => x.n).join(', '))}` : ''}</span></div></div></section>`;
  if (l && l.status === 'skip') return `<section class="today skip"><p class="mute">${date} · geskippt</p><h1>Heute geskippt: ${esc(reasonName(l.reason))}</h1><p>Deine Freunde sehen den Grund.${(() => { const ap = activePlan(u); if (!ap || !ap.flex) return ''; const nx = planFor(u, addDays(tk, 1), m); return nx ? ` Dein Plan ist flexibel: Morgen ist ${esc(nx.title || 'Training')} dran.` : ''; })()}</p><div class="btns"><button class="btn" data-act="ci-open">Doch noch trainieren</button><button class="btn" data-act="skip-undo">Skip zurücknehmen</button></div></section>`;
  const ap = activePlan(u), pz = curPause(u);
  if (pz && p && !l) return `<section class="today"><p class="mute">${date} · ${pauseKind(pz.kind)[1]} Pause bis ${fmtDate(pz.to)}</p><h1>Heute: ${esc(p.title || 'Ersatztraining')}</h1>
    ${p.items && p.items.length ? `<ul>${p.items.slice(0, 6).map(i => `<li>${esc(i.n)}${i.r ? ` ${i.s}×${i.r}` : ''}</li>`).join('')}</ul>` : ''}
    ${streakWarn(statsOf(S.uid))}<div class="btns"><button class="btn pri" data-act="ci-open">Check-in mit Foto</button><button class="btn" data-act="skip-open">Skippen</button></div></section>`;
  if (pz && !l) return `<section class="today pause"><p class="mute">${date}</p><h1>${pauseKind(pz.kind)[1]} Pause: ${pauseKind(pz.kind)[2]}</h1><p>Bis ${WDL[wd(pz.to)]}, ${fmtDate(pz.to)} Keine Minuspunkte, deine Streak bleibt.</p><div class="btns">${p ? '<button class="btn" data-act="ci-open">Trotzdem trainieren</button>' : ''}<button class="btn" data-act="pause-open">Pause beenden</button></div></section>`;
  if (!p) return `<section class="today rest"><p class="mute">${date}${ap ? ' · ' + esc(ap.name) : ''}</p><h1>Ruhetag</h1><p>${!ap || !trainDays(ap) ? 'Noch kein Trainingsplan. Leg einen an, dann geht\'s los.' : 'Heute wird nicht trainiert. Erholung gehört dazu.'}</p>${!ap || !trainDays(ap) ? '<div class="btns"><button class="btn" data-act="go" data-v="plan">Plan erstellen</button></div>' : ''}</section>`;
  return `<section class="today"><p class="mute">${date} · ${ap ? esc(ap.name) : 'steht im Plan'}</p><h1>Heute: ${esc(p.title || 'Training')}</h1>
    ${p.items && p.items.length ? `<ul>${p.items.slice(0, 6).map(i => `<li>${esc(i.n)}</li>`).join('')}</ul>` : ''}
    ${streakWarn(statsOf(S.uid))}<div class="btns"><button class="btn pri" data-act="ci-open">Check-in mit Foto</button><button class="btn" data-act="skip-open">Skippen</button></div></section>`;
}
function ringStatus(id) {
  const u = S.users[id], tk = today();
  if (S.logs[id] === undefined && id !== S.uid) return ['', '…'];
  const s = dayStatus(u, logMap(id), tk, tk);
  return { done: ['st-done', 'drin'], skip: ['st-skip', 'geskippt'], rest: ['st-rest', 'Ruhetag'], open: ['st-open', 'offen'], pre: ['st-open', 'offen'], pause: ['st-pause', 'Pause'] }[s] || ['', ''];
}
function viewFeed() {
  const ids = [S.uid, ...friendsOf(S.uid)];
  const ring = ids.map(id => {
    const [c, t] = ringStatus(id), u = S.users[id], canN = id !== S.uid && S.v5 && c === 'st-open' && isFriend(S.uid, id);
    const nb = canN ? (nudgedToday(id) ? '<span class="ring-n done" aria-label="Heute schon angestupst">✓</span>' : `<button class="ring-n" data-act="nudge" data-v="${esc(id)}" aria-label="${esc(nameOf(u))} anstupsen">👉</button>`) : '';
    return `<div class="ring-w"><button class="ring ${c}" data-act="user" data-v="${esc(id)}">${avatar(u)}<span>${id === S.uid ? 'Du' : esc(nameOf(u))}</span><em>${t}</em></button>${nb}</div>`;
  }).join('');
  const items = feedItems();
  const reqs = requestsToMe().length;
  return `${todayCard()}${pushBanner()}
    <section><div class="sec" style="padding-top:4px"><h2>Squad heute <small>${ids.length - 1} ${ids.length === 2 ? 'Freund' : 'Freunde'}</small></h2></div>
    <div class="ring-row">${ring}<button class="ring" data-act="go" data-v="squad"><span class="av" style="--hue:var(--sur2);color:var(--ink)">+</span><span>Adden</span><em>${reqs ? reqs + ' Anfrage' + (reqs > 1 ? 'n' : '') : ''}</em></button></div></section>
    <section><div class="sec"><h2>Was läuft</h2></div>
    ${items.length ? `<div class="feed">${items.map(postHTML).join('')}</div>` : `<div class="empty"><h3>Noch leer hier</h3><p class="mute">Adde Freunde oder mach deinen ersten Check-in.</p><button class="btn pri" data-act="go" data-v="squad">Freunde finden</button></div>`}</section>`;
}
function feedItems() {
  const tk = today(), out = [];
  for (const id of [S.uid, ...friendsOf(S.uid)]) {
    const u = S.users[id]; if (!u || S.logs[id] === undefined) continue;
    const m = logMap(id);
    for (const l of S.logs[id]) if (l.date >= addDays(tk, -13)) out.push({ kind: l.status === 'skip' ? 'skip' : 'done', id, u, l, ts: Number(l.ts) || parseD(l.date).getTime() });
    // Sammelkarte: verpasste Tage ohne Eintrag pro Person und Woche zusammenfassen
    const wk = {};
    const w0 = addDays(monday(tk), -7);
    for (let i = 1; i <= 13; i++) { const k = addDays(tk, -i); if (k < w0) break; if (dayStatus(u, m, k, tk) === 'miss') { const ws = monday(k); (wk[ws] = wk[ws] || []).push(k); } }
    for (const [ws, ks] of Object.entries(wk)) out.push({ kind: 'missweek', id, u, ws, ks: ks.sort(), ts: parseD(ks[ks.length - 1]).getTime() + 86e6 });
  }
  return out.sort((a, b) => b.ts - a.ts).slice(0, 25);
}
function susHTML(id, l, si) {
  if (!si.n && !l.proof) return '';
  const own = id === S.uid, nm = c => si.who.map(x => x === S.uid ? c : nameOf(S.users[x])).join(', '), names = nm('dir'), subj = nm('Du');
  const btn = own && si.st !== 'fake' && !l.proofPath ? `<label class="btn sm pri filebtn">📸 Nachweis hochladen<input type="file" accept="image/*" capture="environment" data-proof="${esc(l.date)}"></label>` : '';
  const proof = l.proof && imgOk(l.proof) ? `<div class="proof"><img src="${esc(l.proof)}" alt="Nachweisfoto" loading="lazy"><span><b>Nachweis</b>${l.proofAt ? ' · ' + fmtAgo(l.proofAt) : ''}</span></div>` : '';
  let bar = '';
  if (si.st === 'fake') bar = `<div class="sus-bar fake"><b>❌ Als Fake gewertet</b><span>${esc(subj)} ${si.n === 1 ? (si.who[0] === S.uid ? 'hast' : 'hat') : 'haben'} es angezweifelt. Zählt nicht als Training.</span></div>`;
  else if (si.st === 'frozen') bar = `<div class="sus-bar"><b>🤨 Angezweifelt · XP eingefroren</b><span>von ${esc(names)}. Wenn bis in ${fmtLeft(si.end - Date.now())} nicht genug Stimmen zurückgenommen werden, zählt es als Fake.</span>${btn}</div>`;
  else if (si.n) bar = `<div class="sus-bar soft"><span>🤨 ${esc(subj)} ${si.who[0] === S.uid ? 'findest' : 'findet'} das sus.${own ? ` Ab ${SUS_MIN} Stimmen werden deine XP eingefroren.` : ''}</span>${btn}</div>`;
  return bar + proof;
}
function setSummary(it) {
  const sets = (it.sets || []).filter(s => Number(s.r) > 0); if (!sets.length) return '';
  const reps = [...new Set(sets.map(s => Number(s.r)))], mw = Math.max(...sets.map(s => Number(s.w) || 0));
  return `${reps.length === 1 ? `${sets.length}×${reps[0]}` : `${sets.length} Sätze`}${mw ? ` · ${reps.length === 1 ? '' : 'bis '}${fmtKg(mw)}` : ''}`;
}
// ---------- Sammelkarte: verpasste Tage einer Woche ----------
const MW_MARK = { done: '✓', miss: '✕', skip: '–', open: '!', pause: '' };
function missWeekHTML(it, head) {
  const { id, u, ws, ks } = it, own = id === S.uid, m = logMap(id), tk = today(), key = `${id}|${ws}`, open = !!S.mwOpen[key], n = ks.length;
  const thisWk = ws === monday(tk), lastWk = ws === addDays(monday(tk), -7);
  const sub = thisWk ? 'Diese Woche' : lastWk ? 'Letzte Woche' : `Woche ab ${fmtDate(ws)}`;
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(ws, i); return { k, st: dayStatus(u, m, k, tk), p: planFor(u, k, m) }; });
  const titles = [...new Set(ks.map(k => (planFor(u, k, m) || {}).title || 'Training'))];
  const tOpen = thisWk ? days.find(d => d.k === tk && d.st === 'open') : null;
  const line = `${titles.length > 1 ? titles.slice(0, -1).join(', ') + ' und ' + titles[titles.length - 1] : titles[0]} ohne Eintrag.${tOpen ? ` Heute steht noch ${(tOpen.p && tOpen.p.title) || 'Training'} an.` : ''}`;
  const strip = `<div class="mw-strip">${days.map(d => `<div class="mw-d"><span>${WD[wd(d.k)]}</span><i class="mw-t ${d.st}${d.k === tk ? ' now' : ''}" title="${esc(fmtDate(d.k))}">${MW_MARK[d.st] || ''}</i></div>`).join('')}</div>`;
  const list = open ? `<div class="mw-list">${days.filter(d => d.st === 'miss' || (d.k === tk && d.st === 'open')).map(d => `<div><span><b>${WD[wd(d.k)]}, ${fmtDate(d.k)}</b> · ${esc((d.p && d.p.title) || 'Training')}</span>${d.st === 'open' ? '<em class="op">heute noch offen</em>' : `<em>${m[d.k] ? 'als Fake gewertet' : 'nichts eingetragen'} · −25</em>`}</div>`).join('')}</div>` : '';
  let act = '';
  if (own) act = !thisWk || curPause(me()) ? '' : '<button class="btn sm mw-pz" data-act="pause-open">Länger weg? Pause</button>';
  else if (tOpen && S.v5 && isFriend(S.uid, id)) act = nudgedToday(id) ? '<span class="btn sm ghost" aria-disabled="true">Angestupst ✓</span>' : `<button class="btn sm mw-nudge" data-act="nudge" data-v="${esc(id)}">👉 Anstupsen</button>`;
  return `<article class="post mw${own ? ' own' : ''}">${head(sub)}<div class="mw-b">
    <p class="mw-h">${n} ${n === 1 ? 'Training' : 'Trainings'} verpasst</p>${strip}<p class="small mute">${esc(line)}</p>${list}
    <div class="mw-btns">${act}<button class="btn sm" data-act="mw-toggle" data-v="${esc(key)}" aria-expanded="${open}">${open ? 'Weniger' : 'Details'}</button></div></div></article>`;
}
function postHTML(it) {
  const { u, id } = it, st = statsOf(id), who = id === S.uid ? 'Du' : nameOf(u);
  const head = (sub) => `<header class="post-h"><button class="back" style="padding:0" data-act="user" data-v="${esc(id)}" aria-label="Profil von ${esc(nameOf(u))}">${avatar(u)}</button><div class="who"><b>${esc(who)} ${ovrChip(st.ovr)}</b><span>${sub}</span></div></header>`;
  if (it.kind === 'missweek') return missWeekHTML(it, head);
  if (it.kind === 'miss') return `<article class="post miss">${head(`${WDL[wd(it.k)]}, ${fmtDate(it.k)}`)}<div class="post-b"><p><b>${esc(who)} ${id === S.uid ? 'hast' : 'hat'} ${esc((it.p && it.p.title) || 'das Training')} verpasst.</b></p><p><span class="tag red">Unentschuldigt</span> <span class="small mute">Kein Check-in, kein Grund.</span></p></div></article>`;
  const l = it.l, key = id + '|' + l.date, hy = hypers(key), mine = !!(me().hypes && me().hypes[key]);
  const cms = cmList(key), si = l.status === 'done' ? susInfo(key) : { st: 'ok', n: 0, who: [] }, myS = !!(S.sus[key] || {})[S.uid];
  const susBtn = canSus(id, l) ? `<button class="hype sus" data-act="sus" data-v="${esc(key)}" aria-pressed="${myS}" aria-label="${myS ? 'Sus zurücknehmen' : 'Training anzweifeln'}">🤨 ${si.n || 'Sus'}</button>` : si.n ? `<span class="hype" aria-disabled="true">🤨 ${si.n}</span>` : '';
  const foot = `<footer class="post-f">${id === S.uid ? `<span class="hype" aria-disabled="true">🔥 ${hy.length}</span>` : `<button class="hype" data-act="hype" data-v="${esc(key)}" aria-pressed="${mine}">🔥 ${hy.length || 'Hype'}</button>`}<button class="hype" data-act="cm-open" data-v="${esc(key)}" aria-label="Kommentare">💬 ${cms.length || 'Kommentieren'}</button>${susBtn}<span>${hy.length ? esc(hy.slice(0, 3).map(x => x.uid === S.uid ? 'Du' : nameOf(x)).join(', ')) + (hy.length > 3 ? ` +${hy.length - 3}` : '') : ''}</span></footer>${cmPreview(key)}`;
  if (it.kind === 'skip') return `<article class="post skip">${head(`${fmtAgo(it.ts)} · ${esc(l.title || 'Training')}`)}<div class="post-b"><p><b>${esc(who)} ${id === S.uid ? 'hast' : 'hat'} geskippt.</b></p><p><span class="tag ${l.reason === 'lazy' ? 'red' : 'yel'}">${esc(reasonName(l.reason))}</span></p>${l.note ? `<p>„${esc(l.note)}“</p>` : ''}</div>${foot}</article>`;
  const photo = imgOk(l.photo)
    ? `<div class="ph"${id !== S.uid ? ` data-dbl="${esc(key)}"` : ''}><img src="${esc(l.photo)}" alt="Beweisfoto von ${esc(nameOf(u))}" loading="lazy"><div class="cap">${l.verified ? '<span class="tag">Live-Foto</span>' : '<span class="tag">Foto nicht live</span>'}</div></div>`
    : `<div class="ph ph-demo"><div><b>${esc(l.title || 'Training')}</b><p class="mute small">${l.demo ? 'Beispiel-Post, darum ohne Foto' : 'Kein Foto'}</p></div></div>`;
  const ex = (Array.isArray(l.items) ? l.items : []).filter(i => i && i.n).slice(0, 6);
  const ovrUp = Number(l.ovr) && Number(l.ovrBefore) && Number(l.ovr) !== Number(l.ovrBefore);
  return `<article class="post${si.st === 'fake' ? ' faked' : ''}">${head(`${fmtAgo(it.ts)} · ${esc(l.title || 'Training')}`)}${photo}<div class="post-b">${susHTML(id, l, si)}
    ${l.challenge ? `<p class="small mute">Aufgabe: ${esc(l.challenge)}</p>` : ''}
    ${ex.length ? `<ul class="lifts">${ex.map(i => `<li><span>${esc(i.n)}</span><span>${esc(setSummary(i))}</span></li>`).join('')}</ul>` : ''}
    ${Number(l.km) ? `<ul class="lifts"><li><span>Cardio</span><span>${esc(String(l.km).replace('.', ','))} km${Number(l.min) ? ` in ${esc(l.min)} Min. · ${fmtTime(Number(l.min) * 60 / Number(l.km))} /km` : ''}</span></li></ul>` : ''}
    ${(Array.isArray(l.prs) && l.prs.length) || ovrUp ? `<p class="chips" style="gap:6px">${(l.prs || []).map(p => `<span class="tag grn">Gesteigert ${esc(p.n)}${p.k === 'run' ? ': ' + fmtTime(Number(p.v)) + ' Min.' : p.w ? ': ' + setTxt(p) : p.r ? ': ' + esc(p.r) + ' Wdh.' : ''}</span>`).join('')}${ovrUp ? `<span class="tag ${Number(l.ovr) > Number(l.ovrBefore) ? 'grn' : 'red'}">Level ${esc(l.ovrBefore)} → ${esc(l.ovr)}</span>` : ''}</p>` : ''}
    ${l.note ? `<p>${esc(l.note)}</p>` : ''}</div>${foot}</article>`;
}

const EXPLAIN = `<div class="infoline">${'<button class="info" data-act="info" data-v="stats" aria-label="Erklärung">i</button>'}<span>Was bedeuten „in Folge“ und „Quote“?</span></div>`;
// ---------- Kommentare (wie Insta/TikTok) ----------
const cmList = key => S.comments[key] || [];
const cmTs = c => Date.parse(c.created_at) || 0;
// Thread-Zuordnung: echte parent_id, sonst Antwort per "@name" am Anfang
// -> unter den letzten Kommentar dieser Person davor (wie bei Insta)
function cmEff(key) {
  const list = cmList(key), out = {}, byName = {}, seen = [];
  for (const x of Object.values(S.users)) if (x.username) byName[String(x.username).toLowerCase()] = x.uid;
  for (const c of list) {
    let pid = c.parent_id || null, rto = c.reply_to || null;
    if (!pid) {
      const m = /^@([a-z0-9._]{3,20})/i.exec(c.text || ''), uid = m && byName[m[1].toLowerCase()];
      if (uid) { const prev = seen.filter(x => x.author_id === uid).pop(); if (prev) { pid = out[prev.id].pid || prev.id; rto = rto || uid; } }
    }
    out[c.id] = { pid, rto }; seen.push(c);
  }
  return out;
}
const cmTop = key => { const e = cmEff(key); return cmList(key).filter(c => !e[c.id].pid); };
const cmReplies = (key, id) => { const e = cmEff(key); return cmList(key).filter(c => e[c.id].pid === id); };
const cmPid = (key, c) => (cmEff(key)[c.id] || {}).pid || null;
const cmName = id => id === S.uid ? 'Du' : nameOf(S.users[id]);
const cmText = t => esc(t).replace(/(^|\s)@([a-z0-9._]{3,20})/gi, (m, s, n) => `${s}<b class="at">@${n}</b>`);
function fmtShort(ts) {
  const m = (Date.now() - ts) / 6e4;
  if (m < 1) return 'jetzt'; if (m < 60) return `${Math.floor(m)} Min.`; if (m < 1440) return `${Math.floor(m / 60)} Std.`;
  if (m < 10080) return `${Math.floor(m / 1440)} T.`; return `${Math.floor(m / 10080)} W.`;
}
function cmPreview(key) {
  const list = cmList(key); if (!list.length) return '';
  const top = cmTop(key).slice(-2);
  return `<div class="cms">${list.length > 2 ? `<button class="linkbtn" data-act="cm-open" data-v="${esc(key)}">Alle ${list.length} Kommentare ansehen</button>` : ''}${top.map(c => `<button class="cm-pv" data-act="cm-open" data-v="${esc(key)}"><b>${esc(cmName(c.author_id))}</b> ${cmText(c.text)}</button>`).join('')}</div>`;
}
const postOf = key => { const [o, d] = key.split('|'); return (S.logs[o] || []).find(x => x.date === d) || null; };
const dayWord = d => d === today() ? 'heute' : d === addDays(today(), -1) ? 'gestern' : `vom ${fmtDate(d)}`;
const EMO = ['🔥', '💪', '👏', '😂', '😮', '💯', '👀'];
// ---------- Seitenmenü (oben rechts) ----------
function sheetMenu() {
  const u = me(), st = statsOf(S.uid), pn = S.sheet.panel || 'main';
  const it = (act, ic, label, sub = '', extra = '') => `<button class="mi" data-act="${act}"${extra}><span class="mi-ic">${ic}</span><span class="mi-t"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</span><span class="mute" aria-hidden="true">›</span></button>`;
  if (pn === 'konto') return `<div class="dr-h"><button class="back" data-act="menu-main">${svg('left')}<span>Menü</span></button><button class="x" data-act="close" aria-label="Menü schließen">×</button></div>
    <h2 class="dr-title">Konto</h2>
    <div class="list"><div class="row" style="cursor:default"><span class="grow"><b>E-Mail</b><span>${esc(S.email || '–')}</span></span></div>${pushRow()}</div>
    <div class="mlist">${it('pw-open', '🔑', 'Passwort ändern')}${it('logout', '🚪', 'Ausloggen')}</div>
    <button class="btn ghost wide danger" data-act="del-open">Konto löschen</button>
    <p class="hint" style="text-align:center">App-Version ${esc(APP_VERSION)}</p>`;
  return `<div class="dr-h"><span></span><button class="x" data-act="close" aria-label="Menü schließen">×</button></div>
    <button class="dr-me" data-act="menu-profile">${avatar(u)}<span class="dr-n"><b>${esc(nameOf(u))}</b><span>@${esc(u.username)}</span></span>${ovrChip(st.ovr)}</button>
    <div class="mlist">
      ${it('prof-open', '✏️', 'Profil bearbeiten', 'Bild, Name, Bio, Sportart')}
      ${it('body-open', '⚖️', 'Körper & Ziel', 'Größe, Gewicht, KFA, Ziel')}
    </div>
    <div class="mlist">
      ${it('share-open', svg('share'), 'Karte teilen', 'Als Insta-Story')}
      ${it('invite-open', svg('qr'), 'Freunde einladen', 'Link und QR-Code')}
      ${it('level-open', '📈', 'Wie zählt das Level?', '', ` data-v="${esc(S.uid)}"`)}
    </div>
    <div class="mlist">${it('pause-open', '🏖️', 'Pause', curPause(u) ? pauseTag(u) : 'Krank, verletzt, Urlaub')}</div>
    <div class="mlist">${it('menu-konto', '⚙️', 'Konto', 'E-Mail, Push, Passwort, Ausloggen')}</div>`;
}
function sheetPost() {
  const key = S.sheet.key, [id] = key.split('|'), l = postOf(key), u = S.users[id];
  if (!l || !u) return `${sheetHead('Beitrag')}<p class="hint">Der Beitrag ist nicht mehr da.</p>`;
  return `${sheetHead(id === S.uid ? 'Dein Beitrag' : `Beitrag von ${esc(nameOf(u))}`)}<div class="feed sheet-post">${postHTML({ kind: l.status === 'skip' ? 'skip' : 'done', id, u, l, ts: Number(l.ts) || parseD(l.date).getTime() })}</div>`;
}
function sheetComments() {
  const key = S.sheet.key, [owner, date] = key.split('|'), top = cmTop(key), rp = S.cmReply[key], l = postOf(key), draft = S.cmDraft[key] || '';
  const sub = `${esc(owner === S.uid ? 'Dein' : nameOf(S.users[owner]) + 's')} ${l && l.status === 'skip' ? 'Skip' : 'Training'}${l && l.title ? ` „${esc(l.title)}“` : ''} ${dayWord(date)}`;
  const row = (c, rep) => {
    const lk = S.clikes[c.id] || {}, n = Object.keys(lk).length, liked = !!lk[S.uid], canDel = c.author_id === S.uid || owner === S.uid;
    return `<div class="cmt${rep ? ' rep' : ''}" id="cmt-${esc(c.id)}"><button class="cmt-av" data-act="cm-user" data-v="${esc(c.author_id)}" aria-label="Profil von ${esc(cmName(c.author_id))}">${avatar(S.users[c.author_id], 's')}</button>
      <div class="cmt-b"><p class="cmt-h"><b>${esc(cmName(c.author_id))}</b><span>${fmtShort(cmTs(c))}</span></p><p class="cmt-x">${cmText(c.text)}</p>
      <p class="cmt-a"><button data-act="cm-reply" data-v="${esc(c.id)}" data-k="${esc(key)}">Antworten</button>${canDel ? `<button data-act="cm-del" data-v="${esc(c.id)}" data-k="${esc(key)}">Löschen</button>` : ''}</p></div>
      ${S.v4 ? `<button class="heart" data-act="cm-like" data-v="${esc(c.id)}" aria-pressed="${liked}" aria-label="${liked ? 'Gefällt mir nicht mehr' : 'Gefällt mir'}">${svg('heart')}<span>${n || ''}</span></button>` : ''}</div>`;
  };
  const list = top.map(c => {
    const reps = cmReplies(key, c.id), open = S.cmExp[c.id];
    const more = reps.length ? `<button class="cmt-more" data-act="cm-exp" data-v="${esc(c.id)}"><i></i>${open ? 'Antworten ausblenden' : `${reps.length} ${reps.length === 1 ? 'Antwort' : 'Antworten'} ansehen`}</button>` : '';
    return row(c) + (open ? reps.map(r => row(r, true)).join('') : '') + more;
  }).join('');
  const to = rp && S.users[rp.author_id];
  return `${sheetHead(`Kommentare${cmList(key).length ? ` <small class="mute">${cmList(key).length}</small>` : ''}`, sub)}
    <div class="cmts">${list || '<div class="cm-empty"><b>Noch keine Kommentare</b><span class="mute">Schreib den ersten.</span></div>'}</div>
    <form class="cm-bar" data-cmform="${esc(key)}">
      ${to ? `<div class="cm-to"><span>Antwort an <b>@${esc(to.username)}</b></span><button type="button" data-act="cm-reply-x" data-k="${esc(key)}" aria-label="Antwort abbrechen">×</button></div>` : ''}
      <div class="cm-emo">${EMO.map(e => `<button type="button" data-act="cm-emo" data-v="${e}" data-k="${esc(key)}" aria-label="${e} einfügen">${e}</button>`).join('')}</div>
      <div class="cm-in">${avatar(me(), 's')}<input id="cm-in" type="text" maxlength="300" enterkeyhint="send" placeholder="${to ? 'Antwort schreiben…' : 'Kommentar hinzufügen…'}" aria-label="Kommentar schreiben" data-cmkey="${esc(key)}" value="${esc(draft)}" autocomplete="off"><button class="cm-post" type="submit" ${draft.trim() ? '' : 'disabled'}>Posten</button></div>
    </form>`;
}

// ---------- Karte als Insta-Story teilen ----------
const TIERC = { bronze: ['#94552a', '#e3ab7f', '#2b1405'], silver: ['#8d97a2', '#f0f2f5', '#1a2027'], gold: ['#c3962f', '#f8e28d', '#2a1d02'], inform: ['#7d1208', '#ec4a35', '#fff4dc'], icon: ['#0c2766', '#3c78f0', '#ffffff'] };
const loadImg = (src, cors) => new Promise(res => { if (!src) return res(null); const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function fitText(x, t, max, size, weight, fam) { let s = size; do { x.font = `${weight} ${s}px ${fam}`; s -= 2; } while (x.measureText(t).width > max && s > 20); }
async function storyBlob(u, st, safe) {
  const CF = '"Barlow Condensed", "Arial Narrow", sans-serif', BF = 'Barlow, Arial, sans-serif';
  try { await Promise.all([document.fonts.load(`800 100px ${CF}`), document.fonts.load(`700 40px ${BF}`)]); } catch (e) { }
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const [a, b, t] = TIERC[tier(st.ovr)];
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0a0b'); g.addColorStop(1, '#17171b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W / 2, 850, 60, W / 2, 850, 760); g.addColorStop(0, a + 'cc'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .06; x.strokeStyle = '#fff'; x.lineWidth = 26; for (let i = -H; i < W + H; i += 110) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H * .45, H); x.stroke(); } x.restore();
  const logo = safe ? null : await loadImg('logo-mark.png');
  x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `800 92px ${CF}`;
  const lw = x.measureText('NOSKIP').width, lx = (W - lw - (logo ? 106 : 0)) / 2;
  if (logo) x.drawImage(logo, lx, 150, 86, 86); x.fillText('NOSKIP', lx + (logo ? 106 : 0), 196);
  // Karte
  const cw = 700, ch = 1030, cx = (W - cw) / 2, cy = 320, P = [[.15, 0], [.85, 0], [1, .07], [1, .85], [.5, 1], [0, .85], [0, .07]];
  const path = (ins = 0) => { x.beginPath(); P.forEach(([px, py], i) => { const X = cx + ins + px * (cw - 2 * ins), Y = cy + ins + py * (ch - 2 * ins); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
  x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 60; x.shadowOffsetY = 24; path();
  g = x.createLinearGradient(cx, cy, cx + cw * .7, cy + ch); g.addColorStop(0, b); g.addColorStop(.48, a); g.addColorStop(.74, b); g.addColorStop(1, a); x.fillStyle = g; x.fill(); x.restore();
  x.save(); path(18); x.strokeStyle = t; x.globalAlpha = .28; x.lineWidth = 4; x.stroke(); x.restore();
  x.fillStyle = t; x.textAlign = 'center';
  x.font = `800 190px ${CF}`; x.fillText(String(st.ovr), cx + 170, cy + 200);
  x.font = `800 66px ${CF}`; x.fillText((GOALS[u.goal] || GOALS.fit).c, cx + 170, cy + 330);
  const ar = 160, ax = cx + 478, ay = cy + 262, av = !safe && imgOk(u.avatar) ? await loadImg(u.avatar, true) : null;
  x.save(); x.beginPath(); x.arc(ax, ay, ar, 0, Math.PI * 2); x.closePath();
  if (av) { x.clip(); const m = Math.min(av.naturalWidth, av.naturalHeight); x.drawImage(av, (av.naturalWidth - m) / 2, (av.naturalHeight - m) / 2, m, m, ax - ar, ay - ar, ar * 2, ar * 2); }
  else { x.fillStyle = HUES[(Number.isInteger(u.avatarHue) ? u.avatarHue : hash(u.uid)) % HUES.length]; x.fill(); x.fillStyle = '#fff'; x.font = `800 170px ${CF}`; x.fillText(nameOf(u).trim().charAt(0).toUpperCase() || '?', ax, ay + 8); }
  x.restore(); x.fillStyle = t;
  fitText(x, nameOf(u), cw - 120, 96, 800, CF); x.fillText(nameOf(u), W / 2, cy + 560);
  x.save(); x.globalAlpha = .35; x.fillRect(cx + 70, cy + 625, cw - 140, 3); x.restore();
  const stl = [['kor', 'KÖR'], ['pro', 'PRO'], ['dis', 'DIS'], ['stk', 'STK'], ['gew', 'GEW'], ['akt', 'AKT']];
  stl.forEach(([k, l], i) => { const col = i % 2, row = Math.floor(i / 2), bx = cx + 150 + col * 270, by = cy + 700 + row * 88; x.textAlign = 'right'; x.font = `800 72px ${CF}`; x.fillText(String(st[k] ?? '–'), bx + 70, by); x.textAlign = 'left'; x.font = `700 54px ${CF}`; x.fillText(l, bx + 88, by + 2); });
  // Text unter der Karte
  x.textAlign = 'center'; x.fillStyle = '#fff';
  x.font = `800 84px ${CF}`; x.fillText(`LEVEL ${st.ovr} · ${tierName(st.ovr).toUpperCase()}`, W / 2, 1480);
  x.font = `600 44px ${BF}`; x.fillStyle = 'rgba(255,255,255,.82)';
  const line = [st.streak ? `${st.streak} ${st.streak === 1 ? 'Training' : 'Trainings'} in Folge` : '', st.rate != null ? `Quote ${Math.round(Math.min(1, st.rate) * 100)} %` : ''].filter(Boolean).join('  ·  ');
  if (line) x.fillText(line, W / 2, 1560);
  x.fillStyle = '#e0301e'; x.fillRect(W / 2 - 60, 1640, 120, 8);
  x.fillStyle = '#fff'; x.font = `800 60px ${CF}`; x.fillText('KEIN SKIP. KEINE AUSREDEN.', W / 2, 1720);
  x.font = `600 38px ${BF}`; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(`Adde mich: @${u.username}`, W / 2, 1800);
  try { return await new Promise((r, j) => { try { c.toBlob(r, 'image/png'); } catch (e) { j(e); } }); }
  catch (e) { if (!safe) return storyBlob(u, st, true); throw e; }
}
async function prepShare() {
  const u = me(); S.share = { busy: true };
  try { const blob = await storyBlob(u, statsOf(S.uid)); if (!blob) throw new Error('blob'); S.share = { blob, url: URL.createObjectURL(blob), file: new File([blob], `noskip-${u.username}.png`, { type: 'image/png' }) }; }
  catch (e) { S.share = { err: 'Bild konnte nicht erstellt werden.' }; }
  if (S.sheet && S.sheet.type === 'share') renderSheet();
}
const canShareFile = f => { try { return !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } };
function sheetShare() {
  const sh = S.share || {};
  const body = sh.err ? `<p class="err">${esc(sh.err)}</p>` : !sh.url ? '<div class="share-prev"><p class="mute">Karte wird gebaut…</p></div>' : `<div class="share-prev"><img src="${sh.url}" alt="Deine NOSKIP-Karte als Story-Bild"></div>
    <div class="btns">${canShareFile(sh.file) ? '<button class="btn pri" data-act="share-go">Teilen</button>' : ''}<a class="btn${canShareFile(sh.file) ? '' : ' pri'}" href="${sh.url}" download="${esc(sh.file.name)}">Bild speichern</a></div>
    <p class="hint">${canShareFile(sh.file) ? 'Tipp auf „Teilen“ → Instagram → Story.' : 'Speichern und dann in Instagram als Story posten.'}</p>`;
  return `${sheetHead('Karte teilen', 'Für deine Insta-Story')}${body}`;
}

// ---------- Freunde einladen ----------
const inviteLink = () => `${SITE()}#add=${encodeURIComponent(me().username)}`;
function sheetInvite() {
  const link = inviteLink(); let qr = '';
  try { const q = qrcode(0, 'M'); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true, alt: 'QR-Code zu deinem Einladungslink' }); } catch (e) { }
  return `${sheetHead('Freunde einladen', 'Scannen oder Link schicken')}
    <div class="qr">${qr}</div>
    <p class="hint" style="text-align:center">Wer den Code scannt, landet direkt bei dir und kann dich adden.</p>
    <div class="linkbox"><input readonly value="${esc(link)}" aria-label="Einladungslink" id="inv-link"><button class="btn sm" data-act="inv-copy">Kopieren</button></div>
    ${navigator.share ? '<button class="btn pri wide" data-act="inv-share">Link teilen</button>' : ''}`;
}
function sheetInvited() {
  const x = S.users[S.sheet.id]; if (!x) return sheetHead('Einladung');
  const fs = following(me()).includes(x.uid);
  return `${sheetHead('Du wurdest eingeladen')}
    <div class="invited">${cardHTML(x, statsOf(x.uid), 'sm')}<p><b>${esc(nameOf(x))}</b> <span class="mute">@${esc(x.username)}</span> will mit dir trainieren.</p></div>
    ${isFriend(S.uid, x.uid) ? '<p class="hint">Ihr seid schon Freunde.</p>' : fs ? '<p class="hint">Anfrage ist schon raus.</p>' : `<button class="btn pri wide" data-act="inv-add" data-v="${esc(x.uid)}">${following(x).includes(S.uid) ? 'Annehmen' : 'Adden'}</button>`}`;
}
function readInviteHash() {
  const m = /^#add=([a-z0-9._]{3,20})$/i.exec(location.hash || '');
  if (!m) return; try { localStorage.setItem('noskip-add', m[1].toLowerCase()); } catch (e) { }
  try { history.replaceState(null, '', location.pathname); } catch (e) { }
}
function checkInvite() {
  let n = null; try { n = localStorage.getItem('noskip-add'); } catch (e) { }
  if (!n || !me() || S.view === 'ob' || S.sheet) return;
  try { localStorage.removeItem('noskip-add'); } catch (e) { }
  const x = Object.values(S.users).find(y => String(y.username).toLowerCase() === n);
  if (x && x.uid !== S.uid) openSheet('invited', { id: x.uid });
}

// ---------- Level-Up-Animation ----------
function levelUp(before, after) {
  const u = me(); if (!u) return;
  document.querySelector('.lvup')?.remove();
  const tierUp = tier(after.ovr) !== tier(before.ovr);
  const d = document.createElement('div'); d.className = 'lvup'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', `Level up auf ${after.ovr}`);
  const bits = Array.from({ length: 26 }, (_, i) => `<i style="--x:${Math.round(Math.cos(i / 26 * 6.283) * (120 + (i * 37) % 90))}px;--y:${Math.round(Math.sin(i / 26 * 6.283) * (120 + (i * 53) % 90))}px;--c:${['#e0301e', '#f8e28d', '#3c78f0', '#fff'][i % 4]};--d:${(i % 5) * 40}ms"></i>`).join('');
  d.innerHTML = `<div class="lvup-in"><p class="lvup-k">Level up</p>
    <div class="flip"><div class="flip-i"><div class="face">${cardHTML(u, before)}</div><div class="face back">${cardHTML(u, after)}</div></div><div class="burst" aria-hidden="true">${bits}</div></div>
    <p class="lvup-t"><span>${before.ovr}</span> → <b>${after.ovr}</b></p>${tierUp ? `<p class="lvup-tier">Neue Stufe: <b>${tierName(after.ovr)}</b></p>` : ''}
    <button class="btn pri" type="button">Weiter</button></div>`;
  const close = () => d.remove();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) close(); });
  document.body.appendChild(d); setTimeout(() => { const b = d.querySelector('button'); if (b) b.focus(); }, 50);
}

// ---------- Mitteilungen ----------
const nameList = ids => { const n = ids.map(id => `<b>${esc(nameOf(S.users[id]))}</b>`); return n.length === 1 ? n[0] : n.length === 2 ? `${n[0]} und ${n[1]}` : `${n[0]} und ${ids.length - 1} weitere`; };
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function notifs() {
  const u = me(); if (!u) return [];
  const mid = S.uid, out = [], cut = Date.now() - POST_DAYS * 864e5, uname = String(u.username || '').toLowerCase();
  const men = uname ? new RegExp(`(^|\\s)@${escRe(uname)}(?![a-z0-9._])`, 'i') : null;
  const hy = {};
  for (const x of Object.values(S.users)) if (x.uid !== mid && x.hypes) for (const [k, ts] of Object.entries(x.hypes)) if (k.startsWith(mid + '|')) (hy[k] = hy[k] || []).push([x.uid, ts]);
  for (const [k, l] of Object.entries(hy)) { l.sort((a, b) => b[1] - a[1]); out.push({ t: 'hype', ts: l[0][1], who: l.map(x => x[0]), key: k }); }
  for (const [k, list] of Object.entries(S.comments)) {
    const own = k.startsWith(mid + '|'), ef = cmEff(k);
    for (const c of list) {
      if (c.author_id === mid) {
        const w = Object.entries(S.clikes[c.id] || {}).filter(([id]) => id !== mid).sort((a, b) => b[1] - a[1]);
        if (w.length) out.push({ t: 'clike', ts: w[0][1], who: w.map(x => x[0]), key: k, c });
        continue;
      }
      const ts = cmTs(c);
      if ((c.reply_to || ef[c.id].rto) === mid) out.push({ t: 'reply', ts, who: [c.author_id], key: k, c, pid: ef[c.id].pid });
      else if (own) out.push({ t: 'comment', ts, who: [c.author_id], key: k, c });
      else if (men && men.test(c.text)) out.push({ t: 'mention', ts, who: [c.author_id], key: k, c });
    }
  }
  // Sus auf meine Trainings, Fake-Urteil, Nachweise von Freunden, Anstupser
  for (const [k, v] of Object.entries(S.sus)) {
    const [o, d] = k.split('|');
    if (o === mid) {
      const w = Object.entries(v).filter(([x]) => x !== mid).sort((a, b) => b[1] - a[1]); if (!w.length) continue;
      const si = susInfo(k);
      out.push({ t: 'sus', ts: w[0][1], who: w.map(x => x[0]), key: k, si });
      if (si.st === 'fake') out.push({ t: 'fake', ts: si.end, who: si.who, key: k });
    } else if (v[mid]) {
      const l = postOf(k); if (l && l.proofAt > v[mid]) out.push({ t: 'proof', ts: l.proofAt, who: [o], key: k });
    }
  }
  for (const n of S.nudges) if (n.to_id === mid && n.from_id !== mid) out.push({ t: 'nudge', ts: Date.parse(n.created_at) || 0, who: [n.from_id] });
  // Check-ins und Skips von Freunden
  for (const x of Object.values(S.users)) {
    if (x.uid === mid || !isFriend(mid, x.uid)) continue;
    for (const l of S.logs[x.uid] || []) if (l.ts >= cut && (l.status === 'done' || l.status === 'skip')) out.push({ t: l.status === 'done' ? 'ftrain' : 'fskip', ts: l.ts, who: [x.uid], key: x.uid + '|' + l.date, l });
  }
  for (const x of Object.values(S.users)) {
    if (x.uid === mid || !following(x).includes(mid)) continue;
    const tIn = S.fts[x.uid + '|' + mid] || 0, tOut = S.fts[mid + '|' + x.uid] || 0;
    if (!following(u).includes(x.uid)) { if (!(u.ignored || []).includes(x.uid)) out.push({ t: 'req', ts: tIn, who: [x.uid] }); }
    else out.push({ t: tOut && tOut < tIn ? 'acc' : 'friend', ts: tIn, who: [x.uid] });
  }
  return out.filter(n => n.who.every(id => S.users[id]) && (n.t === 'req' || n.ts >= cut)).sort((a, b) => b.ts - a.ts).slice(0, 80);
}
function nSeen() {
  let l = 0; try { l = Number(localStorage.getItem('noskip-nseen-' + S.uid)) || 0; } catch (e) { }
  return Math.max(l, Number(((me() || {}).hist || {}).nseen) || 0);
}
function markSeen() {
  const now = Date.now(), u = me(); if (!u) return;
  try { localStorage.setItem('noskip-nseen-' + S.uid, String(now)); } catch (e) { }
  if (now - (Number((u.hist || {}).nseen) || 0) > 60000) { const n = clone(u); n.hist = { ...(n.hist || {}), nseen: now }; store.saveUser(n).catch(() => { }); }
}
const unreadCount = () => { if (S.view === 'notif') return 0; const s = nSeen(); return notifs().filter(n => n.ts > s).length; };
function notifHTML(n, fresh) {
  const q = n.c ? ` „${esc(n.c.text.length > 80 ? n.c.text.slice(0, 80) + '…' : n.c.text)}“` : '';
  const post = n.key ? (() => { const l = postOf(n.key), d = n.key.split('|')[1]; return `${l && l.status === 'skip' ? 'deinen Skip' : 'dein Training'} ${dayWord(d)}`; })() : '';
  const many = n.who.length > 1;
  const txt = {
    hype: `${nameList(n.who)} ${many ? 'haben' : 'hat'} ${post} gehypt 🔥`,
    comment: `${nameList(n.who)} hat ${post} kommentiert:${q}`,
    reply: `${nameList(n.who)} hat dir geantwortet:${q}`,
    mention: `${nameList(n.who)} hat dich erwähnt:${q}`,
    clike: `${nameList(n.who)} gefällt dein Kommentar:${q}`,
    req: `${nameList(n.who)} will dich adden.`,
    acc: `${nameList(n.who)} hat deine Anfrage angenommen. Ihr seid jetzt Freunde.`,
    friend: `${nameList(n.who)} hat dich geaddet. Ihr seid jetzt Freunde.`,
    sus: `${nameList(n.who)} ${many ? 'finden' : 'findet'} ${post} sus 🤨${n.si && n.si.st === 'frozen' ? ' Deine XP sind eingefroren. Lade einen Nachweis hoch.' : n.si && n.si.st === 'ok' ? ` Ab ${SUS_MIN} Stimmen werden die XP eingefroren.` : ''}`,
    fake: `${post.replace(/^dein /, 'Dein ').replace(/^deinen /, 'Dein ')} wurde als Fake gewertet und zählt nicht.`,
    proof: `${nameList(n.who)} hat einen Nachweis hochgeladen. Passt es? Dann nimm dein 🤨 zurück.`,
    nudge: `${nameList(n.who)} hat dich angestupst 👉 Heute steht Training an.`,
    ftrain: n.l ? `${nameList(n.who)} hat trainiert: ${esc(n.l.title || 'Training')} 💪` : '',
    fskip: n.l ? `${nameList(n.who)} hat geskippt: ${esc((REASONS.find(r => r[0] === n.l.reason) || [0, 'Sonstiges'])[1])}${n.l.reason === 'lazy' ? ' 👀' : ''}` : ''
  }[n.t];
  const av = many ? `<span class="av-stack">${avatar(S.users[n.who[1]], 's')}${avatar(S.users[n.who[0]], 's')}</span>` : avatar(S.users[n.who[0]], 's');
  const l = n.key && postOf(n.key), thumb = l && imgOk(l.photo) ? `<img class="nt-ph" src="${esc(l.photo)}" alt="" loading="lazy">` : '';
  const open = n.key && ['sus', 'fake', 'proof', 'ftrain', 'fskip'].includes(n.t) ? `data-act="post-open" data-v="${esc(n.key)}"` : n.key ? `data-act="n-open" data-v="${esc(n.key)}"${n.c ? ` data-c="${esc(n.pid || n.c.parent_id || n.c.id)}"` : ''}` : n.t === 'nudge' ? `data-act="go" data-v="feed"` : `data-act="user" data-v="${esc(n.who[0])}"`;
  const side = n.t === 'req' ? `<span class="nt-btns"><button class="btn sm pri" data-act="follow" data-v="${esc(n.who[0])}">Annehmen</button><button class="btn sm ghost" data-act="ignore" data-v="${esc(n.who[0])}">Ablehnen</button></span>` : '';
  return `<div class="nt${fresh ? ' new' : ''}"><button class="nt-main" ${open}>${av}<span class="nt-t">${txt} <time>${n.ts ? fmtShort(n.ts) : ''}</time></span>${thumb}</button>${side}</div>`;
}
// Update-Liste im Testphase-Kasten
const UPDATES = [
  'Kreise bei „Squad heute“ werden oben nicht mehr abgeschnitten',
  'Check-in wird zwischengespeichert: Gewichte, Notiz und Foto bleiben, auch wenn du die App zwischendurch schließt',
  'Skip-Fenster neu: Krank, Verletzt, Urlaub, Familie / Privat, Keine Lust, Sonstiges',
  'Länger krank, verletzt oder im Urlaub? Pause direkt beim Skippen einlegen, mit Kalender und ohne 14-Tage-Grenze',
  'Optional Ersatztraining für die Pause: einfach einen deiner Pläne auswählen',
  'Sammelkarte im Feed: verpasste Tage pro Person und Woche in einer Karte statt einzeln',
  'Neuer Plan: direkt eigenen Plan erstellen oder eine Vorlage nehmen',
  'Neue vorgefertigte Pläne für 2 bis 6 Tage: Ganzkörper, Upper / Lower, Torso / Limbs, PPL, Arnold, PPL x Arnold',
  'Check-in zeigt den Ziel-Wiederholungsbereich (z. B. 6-8) als Hinweis an'
];
const UPDATES_OLD = [
  'Check-in bis 5 Uhr morgens zählt noch für den Vortag',
  'Pause-Modus 🏖️ für Krank, Verletzt oder Urlaub (bis 14 Tage, keine Minuspunkte, Streak friert ein)',
  'Streak-Flamme 🔥 oben neben der Glocke, mit Warnung wenn deine Streak heute reißt',
  'Anstupsen 👉 direkt in „Squad heute“',
  'Doppeltipp aufs Foto = Hype 🔥',
  'Feed zum Aktualisieren nach unten ziehen',
  'Kompakter Wochenplan im Profil und kleine Design-Fixes',
  'GUI, UI und UX Verbesserung',
  'Sus-Knopf 🤨: Freunde können ein Training anzweifeln. Ab 2 Stimmen werden die XP eingefroren, mit Nachweis-Foto kannst du dich verteidigen. Nach 48 Std. zählt es sonst als Fake.',
  'Anstupsen 👉: Freunde, die heute noch trainieren müssen, auf ihrem Profil anstupsen',
  'Neues Profildesign mit Menüleiste',
  'Deine Spielerkarte als Insta-Story teilen',
  'Freunde einladen per Link und QR-Code',
  'Level-Up-Animation, wenn du aufsteigst',
  'Roter Punkt am Plan-Tab, solange du noch keinen Trainingsplan hast',
  'Usernamen und Namen mit Beleidigungen sind nicht mehr erlaubt',
  'Ruhetag ist jetzt Ruhetag: kein Training eintragen',
  'Ruhetage im Kalender jetzt blau',
  'Mitteilung, wenn Freunde trainieren oder skippen',
  'Mitteilungen Feed hinzugefügt mit Glocken Symbol oben rechts',
  'Auf Kommentare antworten ist nun möglich',
  'Neues Kommentar Fenster hinzugefügt'
];
function viewNotif() {
  const all = notifs(), seen = S.nOpenSeen || 0, reqs = all.filter(n => n.t === 'req'), rest = all.filter(n => n.t !== 'req');
  const day = Date.now() - 864e5, wk = Date.now() - 7 * 864e5;
  const groups = [['Neu', n => n.ts > seen], ['Heute', n => n.ts > day], ['Diese Woche', n => n.ts > wk], ['Früher', () => true]];
  const used = new Set(); let body = '';
  for (const [h, f] of groups) { const l = rest.filter(n => !used.has(n) && f(n)); l.forEach(n => used.add(n)); if (l.length) body += `<div class="sec"><h2>${h}</h2><div class="nts">${l.map(n => notifHTML(n, h === 'Neu')).join('')}</div></div>`; }
  return `<div class="beta" role="note"><b>🧪 Testphase</b><p>NOSKIP befindet sich noch in der Entwicklung. Aktuell (seit 28.11) befindet sich die App in der Testphase (für ca. 1-2 Wochen). Manches kann sich noch ändern sowie die Stats. Bugs und Ideen gern direkt melden.</p>
    <div class="upd-log"><details><summary>Neue Updates <small>${UPDATES.length}</small></summary><ul>${UPDATES.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
    <details><summary>Alte Updates <small>${UPDATES_OLD.length}</small></summary><ul>${UPDATES_OLD.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details></div></div>
    ${reqs.length ? `<div class="sec"><h2>Freundschaftsanfragen <small>${reqs.length}</small></h2><div class="nts">${reqs.map(n => notifHTML(n, n.ts > seen)).join('')}</div></div>` : ''}
    ${body || (reqs.length ? '' : `<div class="sec"><h2>Mitteilungen</h2></div><div class="empty"><h3>Noch nichts los</h3><p class="mute">Hier landen Hypes, Kommentare, Antworten und Anfragen.</p></div>`)}`;
}
function requestsToMe() { return Object.values(S.users).filter(x => x.uid !== S.uid && following(x).includes(S.uid) && !following(me()).includes(x.uid) && !(me().ignored || []).includes(x.uid)); }
function viewSquad() {
  const u = me(), reqs = requestsToMe(), fr = friendsOf(S.uid);
  const tabs = [['rank', 'Rangliste'], ['friends', 'Freunde'], ['find', 'Suchen']];
  let body = '';
  if (S.sq === 'rank') {
    const ids = [S.uid, ...fr].sort((a, b) => statsOf(b).ovr - statsOf(a).ovr);
    body = `<div class="sec"><h2>Rangliste <small>nach Level</small></h2><div class="list">${ids.map((id, i) => { const s = statsOf(id), x = S.users[id]; return `<button class="row ${id === S.uid ? 'me' : ''}" data-act="user" data-v="${esc(id)}"><span class="rank">${i + 1}</span>${avatar(x, 's')}<span class="grow"><b>${id === S.uid ? 'Du' : esc(nameOf(x))}</b><span>${(() => { const ap = activePlan(x); return ap ? esc(ap.name) + ' · ' : ''; })()}${s.streak || 0} in Folge · Quote\u00a0${s.rate == null ? '–' : Math.round(Math.min(1, s.rate) * 100) + '\u00a0%'}</span></span>${ovrChip(s.ovr)}</button>`; }).join('')}</div>
      ${fr.length ? '' : '<p class="hint" style="margin-top:12px">Allein an der Spitze ist leicht. Adde Freunde, dann wird es eng.</p>'}
      ${EXPLAIN}</div>`;
  } else if (S.sq === 'friends') {
    const pend = following(u).filter(id => S.users[id] && !isFriend(S.uid, id));
    body = `${reqs.length ? `<div class="sec"><h2>Anfragen</h2><div class="list">${reqs.map(x => `<div class="row" style="cursor:default">${avatar(x, 's')}<span class="grow"><b>${esc(nameOf(x))}</b><span>@${esc(x.username)} will dich adden</span></span><button class="btn sm pri" data-act="follow" data-v="${esc(x.uid)}">Annehmen</button><button class="btn sm ghost" data-act="ignore" data-v="${esc(x.uid)}">Nein</button></div>`).join('')}</div></div>` : ''}
      <div class="sec"><h2>Freunde <small>${fr.length}</small></h2>${fr.length ? `<div class="list">${fr.map(id => { const x = S.users[id], [c, t] = ringStatus(id); return `<button class="row" data-act="user" data-v="${esc(id)}">${avatar(x, 's')}<span class="grow"><b>${esc(nameOf(x))}</b><span>Heute: ${esc(t)}${activePlan(x) ? ' · ' + esc(activePlan(x).name) : ''}</span></span>${ovrChip(statsOf(id).ovr)}</button>`; }).join('')}</div>` : '<p class="hint">Noch keine. Unter „Suchen“ findest du alle, die NOSKIP nutzen.</p>'}</div>
      ${pend.length ? `<div class="sec"><h2>Angefragt</h2><div class="list">${pend.map(id => { const x = S.users[id]; return `<div class="row" style="cursor:default">${avatar(x, 's')}<span class="grow"><b>${esc(nameOf(x))}</b><span>wartet auf Bestätigung</span></span><button class="btn sm ghost" data-act="unfollow" data-v="${esc(id)}">Zurückziehen</button></div>`; }).join('')}</div></div>` : ''}`;
  } else {
    const q = S.search.trim().toLowerCase();
    const qq = q.replace(/^@/, ''), all = Object.values(S.users).filter(x => x.uid !== S.uid && (!qq || nameOf(x).toLowerCase().includes(qq) || String(x.username || '').toLowerCase().includes(qq)));
    body = `<div class="sec"><label class="f" for="sq-search">Name oder @username<input id="sq-search" type="search" placeholder="z. B. jonas" value="${esc(S.search)}" autocomplete="off"></label>
      <div class="list" style="margin-top:12px">${all.length ? all.map(x => { const fs = following(u).includes(x.uid), fm = following(x).includes(S.uid); const b = isFriend(S.uid, x.uid) ? '<span class="tag grn">Freunde</span>' : fs ? `<button class="btn sm ghost" data-act="unfollow" data-v="${esc(x.uid)}">Angefragt</button>` : `<button class="btn sm ${fm ? 'pri' : ''}" data-act="follow" data-v="${esc(x.uid)}">${fm ? 'Annehmen' : 'Adden'}</button>`; return `<div class="row" style="cursor:default"><button class="back" style="padding:0" data-act="user" data-v="${esc(x.uid)}">${avatar(x, 's')}</button><span class="grow"><b>${esc(nameOf(x))}</b><span>@${esc(x.username)} · ${esc((GOALS[x.goal] || GOALS.fit).n)}</span></span>${b}</div>`; }).join('') : '<p class="hint" style="padding:12px 0">Niemand gefunden. Lad deine Freunde zur App ein.</p>'}</div></div>`;
  }
  return `<div class="sec" style="padding-bottom:0"><h1>Squad</h1></div><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab" role="tab" data-act="sq" data-v="${k}" aria-selected="${S.sq === k}">${l}${k === 'friends' && reqs.length ? `<span class="badge">${reqs.length}</span>` : ''}</button>`).join('')}</div>${body}`;
}

function planDaysHTML(pl, editable) {
  const tk = today();
  return `<div class="week">${[1, 2, 3, 4, 5, 6, 7].map(d => { const p = pl.days && pl.days[d], tr = p && p.type === 'train'; return `<${editable ? `button data-act="plan-edit" data-v="${d}"` : 'div'} class="day ${tr ? '' : 'rest'} ${wd(tk) === d ? 'now' : ''}"><span class="d">${WD[d]}<small>${wd(tk) === d ? 'heute' : ''}</small></span><span class="t"><b>${tr ? esc(p.title || 'Training') : 'Ruhetag'}</b><span>${tr ? esc((p.items || []).map(i => i.n + (i.s ? ` ${i.s}×${i.r}` : '') + (i.w ? ` · ${fmtKg(Number(i.w))}` : '')).join(' · ') || 'Noch keine Übungen') : 'Erholung'}</span></span>${editable ? '<span class="mute" aria-hidden="true">›</span>' : '<span></span>'}</${editable ? 'button' : 'div'}>`; }).join('')}</div>`;
}
function viewPlan() {
  const u = me(), P = plansOf(u), open = S.planOpen && P.plans.find(p => p.id === S.planOpen);
  if (open) {
    const act = open.id === P.active, n = trainDays(open);
    return `<div class="pad"><button class="back" data-act="plan-back">${svg('left')}<span>Alle Pläne</span></button></div>
      <div class="sec" style="padding-top:4px"><h2 style="font-size:34px">${esc(open.name)}</h2>
      <p class="chips" style="gap:6px;margin:-4px 0 12px">${act ? '<span class="tag grn">Aktiv</span>' : '<span class="tag">Nicht aktiv</span>'}<span class="tag">${esc((GOALS[open.kind] || GOALS.fit).n)}</span><span class="tag">${n} Trainingstage</span></p>
      <div class="btns">${act ? '' : `<button class="btn pri" data-act="plan-activate" data-v="${esc(open.id)}">Als aktiv setzen</button>`}<button class="btn" data-act="pname-open" data-v="${esc(open.id)}">Umbenennen</button><button class="btn ghost" data-act="pdel-open" data-v="${esc(open.id)}">Löschen</button></div>
      <div class="box" style="margin-top:14px"><div class="perf-h"><b style="font:800 20px/1.1 var(--cond)">Fester Trainingsplan</b><div class="chips"><button class="chip sm" data-act="plan-flex" data-v="${esc(open.id)}" data-f="0" aria-pressed="${!open.flex}">Ja</button><button class="chip sm" data-act="plan-flex" data-v="${esc(open.id)}" data-f="1" aria-pressed="${!!open.flex}">Nein</button></div></div>
      <p class="small mute">${open.flex ? 'Skip schiebt den Plan einen Tag nach hinten.' : 'Trainings bleiben an ihren Wochentagen.'}</p></div>
      ${open.flex && act ? (() => { const m = logMap(S.uid), sh = planShift(u, open, addDays(today(), 1), m); return `<div class="sec" style="padding:16px 0 4px"><h3>So sieht deine Woche gerade aus</h3><p class="hint">${sh ? `Durch ${sh} ${sh === 1 ? 'Skip' : 'Skips'} ist dein Plan um ${sh % 7 === 0 ? 'eine volle Woche' : (sh % 7) + (sh % 7 === 1 ? ' Tag' : ' Tage')} verschoben.` : 'Noch nichts verschoben.'}</p><div class="list">${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(today(), i), p = planFor(u, k, m); return `<div class="row" style="cursor:default"><span class="rank" style="font-size:16px;width:64px;text-align:left">${i === 0 ? 'Heute' : i === 1 ? 'Morgen' : WD[wd(k)] + ' ' + fmtDate(k)}</span><span class="grow"><b>${p ? esc(p.title || 'Training') : '<span class="mute">Ruhetag</span>'}</b>${m[k] ? `<span>${m[k].status === 'skip' ? 'geskippt' : 'erledigt'}</span>` : ''}</span></div>`; }).join('')}</div></div>`; })() : ''}
      <p class="hint" style="margin-top:10px">${open.flex ? 'Grundplan ohne Skips. ' : ''}Tipp auf einen Tag zum Bearbeiten.</p></div>
      ${planDaysHTML(open, true)}`;
  }
  return `<div class="sec"><h2 style="font-size:36px">Meine Pläne ${info('plans')}</h2></div>
    ${P.plans.length ? `<div class="week">${P.plans.map(p => `<button class="plan-card ${p.id === P.active ? 'on' : ''}" data-act="plan-open" data-v="${esc(p.id)}">${svg(GOALS[p.kind] ? p.kind : 'fit', 'pc-ic')}<span class="t"><b>${esc(p.name)}</b><span>${esc((GOALS[p.kind] || GOALS.fit).n)} · ${trainDays(p)} Trainingstage · ${p.flex ? 'flexibel' : 'fest'}</span></span>${p.id === P.active ? '<span class="tag grn">Aktiv</span>' : '<span class="mute" aria-hidden="true">›</span>'}</button>`).join('')}</div>`
      : `<div class="empty"><h3>Noch kein Plan</h3><p class="mute">Leg deinen ersten Plan an, leer oder aus einer Vorlage.</p></div>`}
    <div class="sec"><button class="btn pri wide" data-act="np-open">+ Neuer Plan</button></div>`;
}
function heatmap(id) {
  const u = S.users[id], tk = today(), m = logMap(id), thisMon = addDays(tk, -(wd(tk) - 1));
  let start = addDays(thisMon, -49);
  const c = u.created || start, cMon = addDays(c, -(wd(c) - 1));
  if (cMon > start) start = cMon;
  const weeks = []; for (let k = start; k <= thisMon; k = addDays(k, 7)) weeks.push(k);
  const TT = { done: 'trainiert', skip: 'geskippt', miss: 'verpasst ohne Grund', rest: 'Ruhetag', open: 'heute, noch offen', plan: 'kommt noch', pre: 'vor dem Start', future: 'kommt noch' };
  const rows = weeks.map(w => `<span class="wk">${w === thisMon ? 'diese Woche' : 'ab ' + fmtDate(w)}</span>${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(w, i), st = dayStatus(u, m, k, tk); return `<i class="${st}${st === 'future' && k >= (u.created || k) ? ' restf' : ''} ${k === tk ? 'now' : ''}" title="${WDL[wd(k)]}, ${fmtDate(k)}: ${TT[st] || ''}">${parseD(k).getDate()}</i>`; }).join('')}`).join('');
  return `<div class="cal" role="img" aria-label="Trainingskalender"><span></span>${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="dh">${WD[d]}</span>`).join('')}${rows}</div>
    <div class="legend"><span><i class="lg done"></i>trainiert</span><span><i class="lg skip"></i>geskippt (mit Grund)</span><span><i class="lg miss"></i>im Plan, aber nichts eingetragen</span><span><i class="lg pause"></i>Pause</span><span><i class="lg rest"></i>Ruhetag</span><span><i class="lg open"></i>geplant, noch offen</span><span><i class="lg now"></i>heute</span></div>`;
}
function trend(list, fmt, emptyText, invert) {
  const L = (list || []).filter(x => isFinite(Number(x.v)));
  if (!L.length) return `<p class="hint">${emptyText}</p>`;
  const first = L[0], last = L[L.length - 1];
  if (L.length < 2) return `<div class="trend"><p class="hint">${emptyText}</p><div class="tr-lab"><span>${fmtDate(first.d)}: <b>${fmt(first)}</b></span></div></div>`;
  const v = L.map(x => Number(x.v)), lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1;
  const pts = v.map((y, i) => `${(i / (v.length - 1) * 100).toFixed(1)},${(invert ? (y - lo) / rg * 26 + 2 : 28 - (y - lo) / rg * 26).toFixed(1)}`);
  return `<div class="trend"><svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.join('L')}"/></svg><div class="tr-lab"><span>${fmtDate(first.d)}: <b>${fmt(first)}</b></span><span>${last.d === today() ? 'heute' : fmtDate(last.d)}: <b>${fmt(last)}</b></span></div></div>`;
}
const setTxt = x => x && Number(x.w) ? `${fmtKg(Number(x.w))} × ${esc(x.r)}` : '';
function cardHTML(u, st, cls = '') {
  const stats = [['kor', 'KÖR'], ['pro', 'PRO'], ['dis', 'DIS'], ['stk', 'STK'], ['gew', 'GEW'], ['akt', 'AKT']];
  return `<div class="fut ${tier(st.ovr)} ${cls}" role="img" aria-label="Spielerkarte ${esc(nameOf(u))}, Level ${st.ovr}"><div class="fut-head"><div><div class="fut-ovr">${st.ovr}</div><div class="fut-pos">${esc((GOALS[u.goal] || GOALS.fit).c)}</div>${svg(GOALS[u.goal] ? u.goal : 'fit', 'fut-goal')}</div><div class="fut-pic">${avatar(u)}</div></div><div class="fut-name">${esc(nameOf(u))}</div><div class="fut-stats">${stats.map(([k, l]) => `<div><b>${st[k] ?? '–'}</b>${l}</div>`).join('')}</div></div>`;
}
// Kompakte Wochenleiste: die nächsten 7 Tage ab heute
function weekStrip(u, id) {
  const m = logMap(id), tk = today();
  return `<div class="wstrip">${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const k = addDays(tk, i), p = planFor(u, k, m), st = i === 0 ? dayStatus(u, m, k, tk) : '';
    return `<div class="ws${p ? ' tr' : ''}${!p && pauseOn(u, k) ? ' pz' : ''}${i === 0 ? ' now' : ''}${st ? ' ' + st : ''}"><b>${i === 0 ? 'Heute' : WD[wd(k)]}</b><span>${st === 'skip' ? 'Skip' : p ? esc(p.title || 'Training') : pauseOn(u, k) ? 'Pause' : 'Ruhe'}</span></div>`;
  }).join('')}</div>`;
}
function nudgeBtn(id) {
  if (!S.v5 || !isFriend(S.uid, id)) return '';
  const st = dayStatus(S.users[id], logMap(id), today(), today());
  if (st !== 'open') return '';
  return nudgedToday(id) ? '<span class="btn sm ghost" aria-disabled="true">Angestupst ✓</span>' : `<button class="btn sm pri" data-act="nudge" data-v="${esc(id)}">👉 Anstupsen</button>`;
}
function viewProfile(id) {
  const u = S.users[id], own = id === S.uid, st = statsOf(id), vis = canSee(id), b = u.body || {};
  const age = b.by ? NOW_Y - b.by : null, bf = bodyFat(u);
  const fs = following(me()).includes(id), fm = following(u).includes(S.uid);
  const rel = own ? '' : isFriend(S.uid, id) ? `<button class="btn sm ghost" data-act="unfollow" data-v="${esc(id)}">Freund entfernen</button>` : fs ? `<button class="btn sm ghost" data-act="unfollow" data-v="${esc(id)}">Angefragt</button>` : `<button class="btn sm pri" data-act="follow" data-v="${esc(id)}">${fm ? 'Annehmen' : 'Adden'}</button>`;
  const head = `${own ? '' : `<div class="pad"><button class="back" data-act="back">${svg('left')}<span>Zurück</span></button></div>`}
    <section class="phead"><div class="cardcol">${cardHTML(u, st)}${vis ? xpBar(st) : ''}</div><div class="pinfo"><h1>${esc(nameOf(u))}</h1><p class="mute">@${esc(u.username)}${u.demo ? ' · Beispiel' : ''}</p>${curPause(u) ? `<p><span class="tag pause">${esc(pauseTag(u))}</span></p>` : ''}${u.bio ? `<p>${esc(u.bio)}</p>` : ''}
      <div class="facts"><span class="tag">${esc(u.goal === 'other' && u.goalText ? u.goalText : (GOALS[u.goal] || GOALS.fit).n)}</span>${vis && age ? `<span class="tag">${age} J.</span>` : ''}${vis && b.h ? `<span class="tag">${esc(b.h)} cm</span>` : ''}${vis && b.w ? `<span class="tag">${fmtKg(Number(b.w))}</span>` : ''}${vis && bf ? `<span class="tag">KFA ${bf.est ? '~' : ''}${String(bf.v).replace('.', ',')} %</span>` : ''}${vis && b.dir ? `<span class="tag">Ziel: ${esc(DIRS[b.dir] || '')}</span>` : ''}<span class="tag">${tierName(st.ovr)}</span></div>
      ${own ? '' : `<div class="btns">${rel + nudgeBtn(id)}</div><div class="btns"><button class="btn sm ghost" data-act="level-open" data-v="${esc(id)}">Wie zählt das Level?</button></div>`}</div></section>`;
  if (!vis) return head + `<div class="empty" style="margin-top:16px"><h3>Nur für Freunde</h3><p class="mute">Wenn ihr euch gegenseitig addet, siehst du Plan, Gewichte, Skips und Fortschritt.</p></div>`;
  const L = S.logs[id] || [], tk = today(), since = addDays(tk, -27), plan = u.plan || {};
  const skips = L.filter(l => l.status === 'skip').slice(0, 5);
  const prog = exProgress(u), ap = activePlan(u);
  const oh = (u.ovrHist || []).map(x => ({ d: x.d, v: x.v ?? x.o }));
  const wh = (u.weights || []).map(x => ({ d: x.d, v: x.w }));
  const pct = st.rate == null ? '–' : Math.round(Math.min(1, st.rate) * 100) + ' %';
  const allL = logsAllTime(id), at = allL ? allTimeStats(u, allL) : null;
  const skips28 = L.filter(l => l.status === 'skip' && l.date >= since).length + (st.missed || 0);
  const pc = r => r == null ? '–' : Math.round(Math.min(1, r) * 100) + ' %';
  const tabs = [['over', 'Übersicht'], ['prog', 'Fortschritt'], ['cal', 'Kalender']], pt = tabs.some(x => x[0] === S.ptab) ? S.ptab : 'over';
  const tabBar = `<div class="tabs ptabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab" role="tab" data-act="ptab" data-v="${k}" aria-selected="${pt === k}">${l}</button>`).join('')}</div>`;
  const content = pt === 'prog' ? `<div class="sec"><h2>Fortschritt <small>erster Satz → bester Satz</small></h2>${prog.length ? `<div>${prog.slice(0, 12).map(x => `<div class="pr"><span><b class="prn">${esc(x.n)}</b><br><span class="small mute">Start ${fmtDate(x.f.d || tk)}: ${x.f.w ? setTxt(x.f) : esc(x.f.r) + ' Wdh.'}</span></span><span style="text-align:right"><b>${x.b.w ? setTxt(x.b) : esc(x.b.r) + ' Wdh.'}</b>${x.imp > 0.001 ? '<br><span class="tag grn">gesteigert</span>' : ''}</span></div>`).join('')}</div>` : `<p class="hint">${own ? 'Trag beim Check-in deine Sätze ein.' : 'Noch keine Übungen eingetragen.'}</p>`}</div>
    <div class="sec"><h2>Verlauf</h2>
      <div class="box"><b>Level</b>${trend(oh, x => esc(x.v), 'Kurve ab der zweiten Änderung.')}</div>
      <div class="box" style="margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>Körpergewicht</b>${own ? '<button class="btn sm" data-act="weight-open">Gewicht eintragen</button>' : ''}</div>${trend(wh, x => fmtKg(Number(x.v)), own ? 'Kurve ab dem zweiten Eintrag.' : 'Noch nicht genug Einträge.')}</div></div>` : pt === 'cal' ? `<div class="sec"><h2>Trainingskalender <small>letzte 8 Wochen</small></h2>${heatmap(id)}</div>` : `<div class="sec"><div class="kv">
      <div><b>${at ? at.done : '…'}</b><span>Trainings</span><small>insgesamt</small></div>
      <div><b>${pc(st.rate)}</b><span>Quote</span><small>4 Wochen<br>gesamt ${at ? pc(at.rate) : '…'}</small></div>
      <div><b>${st.streak || 0}</b><span>In Folge</span><small>aktuell</small></div>
      <div><b>${at ? at.skips + at.missed : '…'}</b><span>Skips</span><small>insgesamt<br>4 Wochen: ${skips28}</small></div></div>
    <div class="infoline">${info('stats')}<span>Was bedeuten die Zahlen?</span></div></div>
    <div class="sec"><h2>Aktiver Plan ${own ? '<button class="btn sm" data-act="go" data-v="plan">Pläne</button>' : ''}</h2>${ap ? `<p style="margin:-4px 0 10px"><span class="tag yel" style="font-size:15px">${esc(ap.name)}</span> <span class="tag">${esc((GOALS[ap.kind] || GOALS.fit).n)}</span> <span class="tag">${ap.flex ? 'flexibel' : 'fest'}</span></p>${weekStrip(u, id)}` : '<p class="hint">Noch kein Plan angelegt.</p>'}</div>
    <div class="sec"><h2>Letzte Skips</h2>${skips.length ? `<div class="list">${skips.map(l => `<div class="row" style="cursor:default"><span class="grow"><b>${WDL[wd(l.date)]}, ${fmtDate(l.date)} · ${esc(l.title || 'Training')}</b>${l.note ? `<span>„${esc(l.note)}“</span>` : ''}</span><span class="tag ${l.reason === 'lazy' ? 'red' : 'yel'}">${esc(reasonName(l.reason))}</span></div>`).join('')}</div>` : '<p class="hint">Keine Skips. Respekt.</p>'}</div>`;
  return head + tabBar + content + ``;
}
function blankForm(u) {
  const b = (u && u.body) || {};
  return { sex: b.sex || '', age: b.by ? String(NOW_Y - b.by) : '', h: b.h ? String(b.h) : '', w: b.w ? String(b.w) : '', bf: b.bf != null && b.bf !== '' ? String(b.bf) : '', waist: b.waist ? String(b.waist) : '', neck: b.neck ? String(b.neck) : '', hip: b.hip ? String(b.hip) : '', dir: b.dir || '' };
}
function bodyFields(p, f) {
  return `<div class="stack"><div><p class="f" style="font-weight:600;font-size:14px;margin-bottom:6px">Dein Körperziel</p><div class="chips">${Object.entries(DIRS).map(([v, l]) => `<button class="chip" data-act="bind" data-p="${p}" data-b="dir" data-v="${v}" aria-pressed="${f.dir === v}">${l}</button>`).join('')}</div></div><div><p class="f" style="font-weight:600;font-size:14px;margin-bottom:6px">Geschlecht</p><div class="chips">${[['m', 'Männlich'], ['f', 'Weiblich']].map(([v, l]) => `<button class="chip" data-act="bind" data-p="${p}" data-b="sex" data-v="${v}" aria-pressed="${f.sex === v}">${l}</button>`).join('')}</div></div>
    <div class="grid3"><label class="f">Alter<input id="${p}-age" type="number" inputmode="numeric" data-p="${p}" data-b="age" value="${esc(f.age)}" placeholder="J."></label><label class="f">Größe<input id="${p}-h" type="number" inputmode="numeric" data-p="${p}" data-b="h" value="${esc(f.h)}" placeholder="cm"></label><label class="f">Gewicht<input id="${p}-w" type="number" inputmode="decimal" data-p="${p}" data-b="w" value="${esc(f.w)}" placeholder="kg"></label></div>
    <div class="f"><label for="${p}-bf" style="font-weight:600;font-size:14px">Körperfettanteil in % <span class="hint">optional</span></label><div class="bfrow"><input id="${p}-bf" type="number" inputmode="decimal" data-p="${p}" data-b="bf" value="${esc(f.bf)}" placeholder="z. B. 18"><button class="btn" data-act="bf-guide" data-p="${p}">Beispiele ansehen</button></div></div>
    <details ${f.waist ? 'open' : ''}><summary class="small" style="cursor:pointer;font-weight:600">KFA unbekannt? Mit Maßband genauer schätzen</summary><div class="grid3" style="margin-top:10px"><label class="f">Bauch<input id="${p}-waist" type="number" inputmode="decimal" data-p="${p}" data-b="waist" value="${esc(f.waist)}" placeholder="cm"></label><label class="f">Hals<input id="${p}-neck" type="number" inputmode="decimal" data-p="${p}" data-b="neck" value="${esc(f.neck)}" placeholder="cm"></label><label class="f">Hüfte<input id="${p}-hip" type="number" inputmode="decimal" data-p="${p}" data-b="hip" value="${esc(f.hip)}" placeholder="cm"></label></div><p class="hint" style="margin-top:6px">Bauch auf Nabelhöhe, Hals unter dem Kehlkopf. Hüfte nur für Frauen nötig.</p></details>
    <p class="hint" id="${p}-blive">${bodyLive(f)}</p></div>`;
}
function bodyLive(f) {
  const t = formToUser(f, {});
  const b = t.body; if (!b.h || !b.w) return 'BMI allein sagt wenig. Mit KFA oder Umfängen unterscheiden wir Muskeln von Fett.';
  const bmi = b.w / ((b.h / 100) ** 2), bf = bodyFat(t);
  return `BMI ${String(r1(bmi)).replace('.', ',')}${bf ? ` · KFA ${bf.est ? '~' : ''}${String(bf.v).replace('.', ',')} % (${bf.src})` : ''}`;
}
function formToUser(f, base) {
  const u = clone(base) || {};
  const old = u.body || {};
  u.body = { sex: f.sex === 'f' ? 'f' : 'm', by: num(f.age) ? NOW_Y - Math.round(num(f.age)) : null, h: num(f.h), w: num(f.w), bf: num(f.bf), waist: num(f.waist), neck: num(f.neck), hip: num(f.hip), dir: f.dir || 'keep', w0: old.dir === f.dir && old.w0 ? old.w0 : num(f.w) };
  return u;
}
function checkBody(f) {
  if (!DIRS[f.dir]) return 'Wähl dein Körperziel.';
  if (f.sex !== 'm' && f.sex !== 'f') return 'Wähl dein Geschlecht (für die Berechnung).';
  const a = num(f.age), h = num(f.h), w = num(f.w);
  if (!(a >= 12 && a <= 90)) return 'Alter zwischen 12 und 90.'; if (!(h >= 120 && h <= 230)) return 'Größe in cm (120–230).'; if (!(w >= 35 && w <= 250)) return 'Gewicht in kg (35–250).';
  if (f.bf && !(num(f.bf) >= 3 && num(f.bf) <= 60)) return 'KFA zwischen 3 und 60 %.';
  return '';
}
// ---------- Namensfilter (gleiche Regeln wie in der Datenbank, Update 5) ----------
const NAME_BAD = ['nigger','nigga','niger','neger','negar','nigah','hurensohn','hurenson','hurenkind','hure','fotze','fotz',  'bastard','basstard','wichser','wixer','wichs','arschloch','arschgesicht','misgeburt','mongo','spast','schwuchtel','kanake','kanacke',  'zigeuner','judensau','hitler','nazi','sieghei','fick','fuck','motherfucker','cunt','whore','slut','bitch','faggot','retard',  'orospu','orospucocugu','siktir','yarak','yarrak','amina','aminakoyim','aminakoyum','sharmuta','sharmota','kahba','kelb','pussy','penis','vagina'];
const NAME_WORD = ['amk','fag','kus','kuss','pic','sau','opfer','nutte'];
const NAME_RES = ['admin','administrator','noskip','noskipteam','support','moderator','mod','oficial','official','ofiziel','team','system'];
const normName = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').replace(/[äöüàáâèéêìíîòóôùúû0134578@$!]/g, ch => 'aouaaaeeeiiiooouuuoieastbasi'['äöüàáâèéêìíîòóôùúû0134578@$!'.indexOf(ch)]).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
function nameBlocked(t) {
  const n = normName(t);
  if (NAME_RES.some(r => normName(r) === n)) return true;
  if (NAME_BAD.some(b => n.includes(normName(b)))) return true;
  return String(t || '').toLowerCase().split(/[^a-z0-9äöüß]+/).some(w => w && NAME_WORD.some(x => normName(x) === normName(w)));
}
const nameErr = n => !n ? 'Wie heißt du?' : nameBlocked(n) ? 'Dieser Name ist nicht erlaubt. Bitte bleib freundlich.' : '';
const usernameErr = n => { if (!/^[a-z0-9._]{3,20}$/.test(n)) return 'Username: 3–20 Zeichen, nur a–z, 0–9, Punkt, Unterstrich.'; if (nameBlocked(n)) return 'Dieser Username ist nicht erlaubt. Bitte bleib freundlich.'; if (Object.values(S.users).some(x => x.uid !== S.uid && String(x.username).toLowerCase() === n)) return 'Username ist schon vergeben.'; return ''; };

function viewOnboarding() {
  const o = S.ob;
  const steps = `<div class="steps" aria-label="Schritt ${o.step + 1} von 4">${[0, 1, 2, 3].map(i => `<i class="${i <= o.step ? 'on' : ''}"></i>`).join('')}</div>`;
  const nav = (next = 'Weiter') => `${o.err ? `<p class="err" role="alert">${esc(o.err)}</p>` : ''}<div class="btns">${o.step > 0 ? '<button class="btn ghost" data-act="ob-back">Zurück</button>' : ''}<button class="btn pri" data-act="ob-next">${next}</button></div>`;
  const logo = `<div class="logo"><img class="logo-img" src="logo-mark.png" alt="">NOSKIP</div>`;
  if (o.step === 0) return `<div class="ob">${logo}${steps}<div><h1>Kein Skip bleibt unbemerkt.</h1><p class="mute" style="margin-top:8px">Erst dein Profil. Das sehen deine Freunde.</p></div>
    <div class="avpick">${avatar({ uid: S.uid, name: o.name || '?', avatar: o.avatar }, 'l')}<label class="btn filebtn">${o.avatar ? 'Anderes Bild' : 'Profilbild wählen'}<input type="file" accept="image/*" id="ob-avatar" data-img="ob"></label></div>
    <label class="f">Name<input id="ob-name" type="text" data-p="ob" data-b="name" value="${esc(o.name)}" maxlength="30" autocomplete="given-name"></label>
    <label class="f">Username<input id="ob-username" type="text" data-p="ob" data-b="username" value="${esc(o.username)}" maxlength="20" placeholder="z. B. max.lifts" autocapitalize="off"></label>
    <label class="f">Bio <span class="hint">optional</span><textarea id="ob-bio" data-p="ob" data-b="bio" maxlength="140" placeholder="Was ist dein Ziel?">${esc(o.bio)}</textarea></label>
${nav()}</div>`;
  if (o.step === 1) return `<div class="ob">${logo}${steps}<div><h1>Was ist dein Hauptsport?</h1><p class="mute" style="margin-top:8px">Steht oben auf deiner Karte. Pläne für andere Sportarten kannst du trotzdem anlegen, und ändern geht jederzeit im Profil.</p></div>
    <div class="goalgrid">${Object.entries(GOALS).map(([k, g]) => `<button class="goal" data-act="bind" data-p="ob" data-b="goal" data-v="${k}" aria-pressed="${o.goal === k}">${svg(k)}<b>${g.n}</b><span class="small mute">${({ gym: 'Krafttraining', run: 'Joggen, Laufen', box: 'Boxen, MMA, Kickboxen', cali: 'Eigengewicht', fit: 'Von allem etwas', other: 'Schwimmen, Rad, …' })[k]}</span></button>`).join('')}</div>
    ${o.goal === 'other' ? `<label class="f">Was genau?<input id="ob-goalText" type="text" data-p="ob" data-b="goalText" value="${esc(o.goalText)}" maxlength="30" placeholder="z. B. Schwimmen"></label>` : ''}${nav()}</div>`;
  if (o.step === 2) return `<div class="ob">${logo}${steps}<div><h1>Dein Körper</h1><p class="mute" style="margin-top:8px">Daraus rechnen wir dein Grundlevel. Gewicht und Größe sehen nur Freunde.</p></div>${bodyFields('ob', o)}${nav()}</div>`;
  const t = obUser(), st = computeStats(t, []);
  return `<div class="ob">${logo}${steps}<div class="reveal-wrap"><p class="mute">Dein Grundlevel</p>${cardHTML(t, st, 'reveal')}<h1>${st.ovr} · ${tierName(st.ovr)}</h1>
    <div class="breakdown"><div class="bar"><span>Körper (KÖR)</span><div><i style="width:${st.kor ?? 40}%"></i></div><b>${st.kor ?? '–'}</b></div></div>
    <dl class="dl" style="text-align:left;width:100%"><dt>Training</dt><dd>füllt deinen XP-Balken</dd><dt>100 XP</dt><dd>= 1 Level</dd><dt>Skippen</dt><dd>kostet XP</dd></dl>
    ${o.err ? `<p class="err" role="alert">${esc(o.err)}</p>` : ''}<div class="btns" style="width:100%"><button class="btn ghost" data-act="ob-back">Werte ändern</button><button class="btn pri" data-act="ob-finish" ${o.busy ? 'disabled' : ''}>Profil erstellen</button></div></div></div>`;
}
function obUser() {
  const o = S.ob, tk = today();
  const u = formToUser(o, { uid: S.uid, goal: o.goal, name: o.name.trim(), username: o.username.trim().toLowerCase(), avatar: o.avatar || '', created: tk, plan: {} });
  u.goalText = o.goal === 'other' ? o.goalText.trim().slice(0, 30) : '';
  return u;
}

// ---------- sheets ----------
function openSheet(type, data = {}) { S.sheet = { type, ...data }; renderSheet(); setTimeout(() => { const f = $('#sheetRoot .sheet'); if (f) f.focus(); }, 30); }
function closeSheet() { S.sheet = null; renderSheet(); }
function renderSheet() {
  const r = $('#sheetRoot');
  if (!S.sheet) { r.innerHTML = ''; document.body.style.overflow = ''; return; }
  const ae = document.activeElement, id = ae && r.contains(ae) && ae.id, ss = id && ae.selectionStart, se = id && ae.selectionEnd, sc = $('.sheet', r) ? $('.sheet', r).scrollTop : 0;
  const t = S.sheet.type, body = t === 'menu' ? sheetMenu() : t === 'pause' ? sheetPause() : t === 'cm' ? sheetComments() : t === 'post' ? sheetPost() : t === 'share' ? sheetShare() : t === 'invite' ? sheetInvite() : t === 'invited' ? sheetInvited() : t === 'checkin' ? sheetCheckin() : t === 'skip' ? sheetSkip() : t === 'plan' ? sheetPlan() : t === 'prof' ? sheetProf() : t === 'body' ? sheetBody() : t === 'pw' ? sheetPw() : t === 'weight' ? sheetWeight() : t === 'pname' ? sheetPname() : t === 'np' ? sheetNewPlan() : t === 'pdel' ? sheetPdel() : t === 'del' ? sheetDelete() : t === 'bf' ? sheetBf() : t === 'info' ? sheetInfo() : sheetLevel();
  r.innerHTML = `<div class="scrim${t === 'menu' ? ' right' : ''}" data-act="scrim"><div class="sheet${t === 'cm' ? ' cm-sheet' : t === 'menu' ? ' drawer' : ''}" role="dialog" aria-modal="true" aria-label="${t === 'menu' ? 'Menü' : ''}" tabindex="-1">${t === 'menu' ? '' : '<div class="grab"></div>'}${body}</div></div>`;
  document.body.style.overflow = 'hidden';
  $('.sheet', r).scrollTop = sc;
  if (id) { const el = document.getElementById(id); if (el) { el.focus(); try { el.setSelectionRange(ss, se); } catch (e) { } } }
}
const sheetHead = (title, sub = '') => `<div class="sheet-h"><div><h2>${title}</h2>${sub ? `<p class="small mute">${sub}</p>` : ''}</div><button class="x" data-act="close" aria-label="Schließen">×</button></div>`;

function lastSets() {
  const out = {};
  for (const l of S.logs[S.uid] || []) if (l.status === 'done') for (const it of l.items || []) { const k = String(it.n).toLowerCase().trim(); if (!out[k] && it.sets && it.sets.length) out[k] = it.sets; }
  return out;
}
// ---------- Check-in zwischenspeichern ----------
const ciKey = () => `noskip-ci-${S.uid}`;
let ciTimer = null;
function ciSave(now) {
  clearTimeout(ciTimer);
  const run = () => { const c = S.ci; if (!c || !S.uid) return; try { localStorage.setItem(ciKey(), JSON.stringify({ d: today(), title: c.title, items: c.items, km: c.km, min: c.min, note: c.note, photo: c.photo, verified: c.verified, chal: c.chal, at: Date.now() })); } catch (e) { try { localStorage.setItem(ciKey(), JSON.stringify({ d: today(), title: c.title, items: c.items, km: c.km, min: c.min, note: c.note, chal: c.chal, at: Date.now() })); } catch (e2) { } } };
  if (now) run(); else ciTimer = setTimeout(run, 300);
}
function ciLoad() { try { const d = JSON.parse(localStorage.getItem(ciKey()) || 'null'); return d && d.d === today() ? d : null; } catch (e) { return null; } }
function ciClear() { clearTimeout(ciTimer); try { localStorage.removeItem(ciKey()); } catch (e) { } }
function startCheckin() {
  const u = me(), tk = today(), m = logMap(S.uid);
  if (m[tk] && m[tk].status === 'done') return toast('Heute schon eingecheckt. Morgen wieder.');
  const p = planFor(u, tk, m) || { title: 'Freies Training', items: [] }, last = lastSets();
  const items = (p.items || []).map(it => { const ls = last[String(it.n).toLowerCase().trim()]; const rng = it.r != null && !/^\d+$/.test(String(it.r).trim());
    return { n: it.n, t: it.r ? String(it.r).slice(0, 12) : '', last: ls ? setSummary({ sets: ls }) : '', sets: Array.from({ length: clamp(Number(it.s) || 3, 1, 10) }, (_, i) => ({ w: String((ls && ls[i] ? ls[i].w : it.w) || ''), r: ls && ls[i] ? String(num(ls[i].r) || '') : rng ? '' : String(num(it.r) || '') })) }; });
  if (!items.length) items.push({ n: '', sets: [{ w: '', r: '' }] });
  S.ci = { title: p.title || 'Training', items, km: '', min: '', note: '', photo: null, blob: null, verified: false, busy: false, chal: challengeFor(u, tk) };
  const dr = ciLoad();
  if (dr) { Object.assign(S.ci, { title: dr.title || S.ci.title, items: Array.isArray(dr.items) && dr.items.length ? dr.items : S.ci.items, km: dr.km || '', min: dr.min || '', note: dr.note || '', photo: dr.photo || null, verified: !!dr.verified, chal: dr.chal || S.ci.chal }); }
  openSheet('checkin');
  if (dr) toast('Dein Check-in von vorhin ist wieder da.');
}
function sheetCheckin() {
  const c = S.ci, cardioFirst = ['run', 'box'].includes(me().goal);
  const cardio = `<div class="box"><b>Cardio <span class="hint">optional</span></b><div class="grid2"><label class="f">Distanz (km)<input id="ci-km" type="number" inputmode="decimal" data-ci="km" value="${esc(c.km)}"></label><label class="f">Dauer (Min.)<input id="ci-min" type="number" inputmode="numeric" data-ci="min" value="${esc(c.min)}"></label></div></div>`;
  return `${sheetHead('Check-in', esc(c.title))}
    <div class="box chal"><span class="small">Deine Aufgabe heute</span><b>${esc(c.chal)}</b><span class="hint">Datum, Uhrzeit und Aufgabe werden ins Foto gestempelt.</span>
    ${c.photo ? `<div class="preview"><img src="${c.photo}" alt="Dein Beweisfoto"></div>` : ''}
    <label class="btn ${c.photo ? '' : 'pri'} filebtn">${c.photo ? 'Neues Foto' : 'Foto aufnehmen'}<input type="file" accept="image/*" capture="environment" id="ci-photo"></label>
    ${c.photo && !c.verified ? '<p class="err">Das Foto ist älter als 20 Minuten. Es wird als „nicht live“ markiert.</p>' : ''}</div>
    ${cardioFirst ? cardio : ''}
    <div class="stack"><h3>Übungen</h3>${c.items.map((it, i) => `<div class="box"><div style="display:flex;gap:8px"><input id="ci-n-${i}" type="text" aria-label="Übung" placeholder="Übung, z. B. Bankdrücken" data-ci="n" data-i="${i}" value="${esc(it.n)}"><button class="icon-x" data-act="ci-delex" data-i="${i}" aria-label="Übung entfernen">×</button></div>${it.last ? `<span class="hint">Letztes Mal: ${esc(it.last)}</span>` : ''}
      ${it.sets.map((s, j) => `<div class="setrow"><span class="n">${j + 1}</span><input id="ci-w-${i}-${j}" type="number" inputmode="decimal" placeholder="kg" aria-label="Satz ${j + 1} Gewicht" data-ci="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}"><input id="ci-r-${i}-${j}" type="number" inputmode="numeric" placeholder="${esc(it.t || 'Wdh.')}" aria-label="Satz ${j + 1} Wiederholungen" data-ci="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}"><button class="icon-x" data-act="ci-delset" data-i="${i}" data-j="${j}" aria-label="Satz entfernen">−</button></div>`).join('')}
      <button class="btn sm ghost" data-act="ci-addset" data-i="${i}">+ Satz</button></div>`).join('')}
    <button class="btn" data-act="ci-addex">+ Übung</button></div>
    ${cardioFirst ? '' : cardio}
    <label class="f">Notiz <span class="hint">optional</span><textarea id="ci-note" data-ci="note" maxlength="280" placeholder="Wie lief's?">${esc(c.note)}</textarea></label>
    <button class="btn pri wide" data-act="ci-save" ${!c.photo || c.busy ? 'disabled' : ''}>${c.busy ? 'Speichert…' : c.photo ? 'Check-in posten' : 'Erst das Foto'}</button>`;
}
async function saveCheckin() {
  const c = S.ci; if (!c.photo) return toast('Ohne Beweisfoto kein Check-in.');
  c.busy = true; renderSheet();
  try {
    const u = clone(me()), tk = today(), prs = [];
    if (!c.blob && c.photo) c.blob = await (await fetch(c.photo)).blob();
    const photoPath = await uploadImg('proofs', c.blob);
    const items = c.items.filter(it => it.n.trim()).map(it => ({ n: it.n.trim().slice(0, 60), sets: it.sets.map(s => ({ w: Math.max(0, num(s.w) || 0), r: Math.max(0, Math.round(num(s.r) || 0)) })).filter(s => s.r > 0).slice(0, 12) })).slice(0, 15);
    u.hist = u.hist || {}; u.hist.ex = u.hist.ex || {};
    for (const it of items) {
      if (!it.sets.length) continue;
      const bw = it.sets.every(x => !x.w); let best = null;
      for (const x of it.sets) { const e = bw ? x.r : e1rm(x.w, x.r); if (!best || e > best.e) best = { e: r1(e), w: x.w, r: x.r, d: tk }; }
      const key = exKey(it.n), rec = u.hist.ex[key];
      if (!rec) { if (Object.keys(u.hist.ex).length < 80) u.hist.ex[key] = { n: it.n, f: best, b: best }; }
      else if (rec.f.d && addDays(rec.f.d, 14) > tk) { if (best.e > Number(rec.f.e)) { rec.f = best; rec.b = best; rec.n = it.n; } }
      else if (best.e > Number(rec.b.e) + .05) { rec.b = best; rec.n = it.n; prs.push({ k: 'ex', n: it.n, w: best.w, r: best.r }); }
    }
    const km = num(c.km), mn = num(c.min);
    const beforeSt = computeStats(me(), S.logs[S.uid] || []), before = beforeSt.ovr;
    const log = { date: tk, status: 'done', title: c.title.slice(0, 40), items, note: c.note.trim().slice(0, 280), photo: c.photo, photoPath, challenge: c.chal, verified: c.verified, ts: Date.now(), prs };
    if (km > 0) log.km = km; if (mn > 0) log.min = mn;
    const st = computeStats(u, [log, ...(S.logs[S.uid] || []).filter(l => l.date !== tk)]);
    log.ovr = st.ovr; log.ovrBefore = before;
    u.stats = pickStats(st); u.ovrHist = pushH(u.ovrHist, tk, st.ovr, 60);
    await store.saveLog(log); await store.saveUser(u); notify('log', tk); ciClear();
    closeSheet(); S.view = 'feed'; render(); window.scrollTo(0, 0);
    xpToast(beforeSt, computeStats(u, [log, ...(S.logs[S.uid] || []).filter(l => l.date !== tk)]), prs.length ? `Drin! ${prs.length === 1 ? prs[0].n + ' gesteigert.' : prs.length + ' Übungen gesteigert.'}` : 'Drin!');
  } catch (e) { c.busy = false; renderSheet(); toast(errMsg(e)); }
}
function sheetSkip() {
  const s = S.sheet, pk = PAUSE_FROM_REASON[s.reason];
  return `${sheetHead('Heute skippen?', 'Deine Freunde sehen, dass du skippst und warum.')}
    <div class="chips">${REASONS_PICK.map(([k, l]) => `<button class="chip" data-act="skip-reason" data-v="${k}" aria-pressed="${s.reason === k}">${l}</button>`).join('')}</div>
    ${s.reason === 'lazy' ? '<p class="err">Ehrlich, aber „Keine Lust“ kostet 25 XP.</p>' : s.reason ? '<p class="hint">Skip mit Grund kostet keine XP, du bekommst nur keine fürs Training.</p>' : ''}
    ${(() => { const ap = activePlan(me()), p = planFor(me(), today(), logMap(S.uid)); return ap && ap.flex && p ? `<p class="box" style="padding:10px 12px">Dein Plan ist flexibel: ${esc(p.title || 'Das Training')} rutscht auf morgen, der Rest der Woche einen Tag nach hinten.</p>` : ap ? `<p class="hint">Dein Plan ist fest: ${esc((p && p.title) || 'Das Training')} fällt heute aus, morgen geht's normal weiter.</p>` : ''; })()}
    <label class="f">Kurz erklären <span class="hint">optional</span><textarea id="skip-note" maxlength="200" placeholder="z. B. Fieber seit gestern">${esc(s.note || '')}</textarea></label>
    ${pk ? `<div class="pz-box"><button class="toggle-row" data-act="skip-pz" aria-pressed="${!!s.pz}"><span><b>${s.reason === 'travel' ? 'Länger im Urlaub?' : s.reason === 'injured' ? 'Länger verletzt?' : 'Länger krank?'}</b><span>Pause einlegen, dann gibt es bis dahin keine Minuspunkte.</span></span><i aria-hidden="true"></i></button>
      ${s.pz ? pauseForm(s) : ''}</div>` : ''}
    ${s.err ? `<p class="err">${esc(s.err)}</p>` : ''}
    <div class="btns"><button class="btn" data-act="close">Doch nicht</button><button class="btn pri" data-act="skip-save" ${s.reason ? '' : 'disabled'}>${pk && s.pz ? 'Skip + Pause posten' : 'Skip posten'}</button></div>`;
}
function sheetPlan() {
  const e = S.pe;
  return `${sheetHead(WDL[e.d], esc(e.pname || 'Trainingstag oder Ruhetag'))}
    <div class="chips"><button class="chip" data-act="pe-type" data-v="train" aria-pressed="${e.type === 'train'}">Training</button><button class="chip" data-act="pe-type" data-v="rest" aria-pressed="${e.type !== 'train'}">Ruhetag</button></div>
    ${e.type === 'train' ? `<label class="f">Titel<input id="pe-title" type="text" data-pe="title" maxlength="40" value="${esc(e.title)}" placeholder="z. B. Push, Beine, Intervalle"></label>
    <div class="stack"><div class="exhead" aria-hidden="true"><span>Übung</span><span>Sätze</span><span>Wdh.</span><span>kg</span><span></span></div>
    ${e.items.map((it, i) => `<div class="exrow"><input id="pe-n-${i}" type="text" aria-label="Übung" data-pe="n" data-i="${i}" value="${esc(it.n)}" placeholder="Übung"><input id="pe-s-${i}" type="number" inputmode="numeric" aria-label="Sätze" data-pe="s" data-i="${i}" value="${esc(it.s)}"><input id="pe-r-${i}" type="text" aria-label="Wiederholungen" data-pe="r" data-i="${i}" value="${esc(it.r)}"><input id="pe-w-${i}" type="number" inputmode="decimal" aria-label="Gewicht" data-pe="w" data-i="${i}" value="${esc(it.w)}"><button class="icon-x" data-act="pe-del" data-i="${i}" aria-label="Entfernen">×</button></div>`).join('')}
    <button class="btn" data-act="pe-add">+ Übung</button></div>` : ''}
    ${(() => { const c = S.clip, same = c && c.pid === e.pid && c.d === e.d; return `<div class="box clipbox"><b>Kopieren & Einfügen</b><div class="btns">${e.type === 'train' ? '<button class="btn sm" data-act="pe-copy">Diesen Tag kopieren</button>' : ''}${c && !same ? `<button class="btn sm pri" data-act="pe-paste">Einfügen: ${esc(c.day.title || 'Training')}</button>` : ''}</div>${c && same ? `<p class="hint">Kopiert. Öffne einen anderen Tag und tipp auf Einfügen.</p>` : ''}</div>`; })()}
    <button class="btn pri wide" data-act="pe-save">Speichern</button>`;
}
function dayFromPe(e) {
  return e.type === 'train' ? { type: 'train', title: e.title.trim().slice(0, 40) || 'Training', items: e.items.filter(i => String(i.n).trim()).slice(0, 15).map(i => ({ n: String(i.n).trim().slice(0, 60), s: clamp(Math.round(num(i.s) || 1), 1, 20), r: num(i.r) != null && String(num(i.r)) === String(i.r).trim() ? num(i.r) : String(i.r).trim().slice(0, 12), w: num(i.w) || '' })) } : { type: 'rest' };
}
const NP_TABS = [[2, '2 Tage'], [3, '3 Tage'], [4, '4 Tage'], [5, '5 Tage'], [6, '6 Tage'], [0, 'Andere']];
function sheetNewPlan() {
  const e = S.np, g = e.g ?? 2;
  const card = ([k, t]) => {
    const days = [1, 2, 3, 4, 5, 6, 7].map(d => t.plan[d]), blocks = [];
    for (const d of days) if (d.type === 'train' && !blocks.some(b => b.title === d.title)) blocks.push(d);
    return `<div class="np-card">
      <div class="np-top"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></div>
      <div class="wstrip">${days.map((d, i) => `<div class="ws${d.type === 'train' ? ' tr' : ''}"><b>${WD[i + 1]}</b><span>${d.type === 'train' ? esc(d.title) : 'Ruhe'}</span></div>`).join('')}</div>
      ${e.open === k ? `<div class="np-blocks">${blocks.map(b => `<div class="np-block"><b>${esc(b.title)}</b><ul>${b.items.map(x => `<li><span>${esc(x.n)}</span><em>${x.s} × ${esc(String(x.r))}</em></li>`).join('')}</ul></div>`).join('')}</div>` : ''}
      <div class="np-acts"><button class="btn sm ghost" data-act="np-more" data-v="${k}" aria-expanded="${e.open === k}">${e.open === k ? 'Übungen ausblenden' : 'Übungen ansehen'}</button><button class="btn sm pri" data-act="np-use" data-v="${k}">Plan nehmen</button></div>
    </div>`;
  };
  return `${sheetHead('Neuer Plan')}
    <div class="box np-own"><b>Eigenen Plan erstellen</b>
      <label class="f">Name<input id="np-name" type="text" maxlength="40" value="${esc(e.name)}" placeholder="z. B. Mein Split"></label>
      <label class="f">Art<select id="np-kind">${Object.entries(GOALS).map(([k, x]) => `<option value="${k}" ${e.kind === k ? 'selected' : ''}>${x.n}</option>`).join('')}</select></label>
      ${e.err ? `<p class="err" role="alert">${esc(e.err)}</p>` : ''}
      <button class="btn pri wide" data-act="np-save">Neuen Plan erstellen</button></div>
    <h3 class="np-h">Vorgefertigte Pläne</h3>
    <div class="chips np-tabs" role="tablist">${NP_TABS.map(([n, l]) => `<button class="chip" role="tab" data-act="np-g" data-v="${n}" aria-pressed="${g === n}">${l}</button>`).join('')}</div>
    <div class="np-list">${Object.entries(TPL).filter(([, t]) => t.g === g).map(card).join('')}</div>`;
}
function sheetPdel() {
  const pl = plansOf(me()).plans.find(p => p.id === S.sheet.id);
  return `${sheetHead('Plan löschen?')}<p>„${esc(pl ? pl.name : '')}“ wird gelöscht. Deine Check-ins bleiben erhalten.</p><div class="btns"><button class="btn" data-act="close">Abbrechen</button><button class="btn pri" data-act="pdel-save" data-v="${esc(S.sheet.id)}">Löschen</button></div>`;
}
function sheetProf() {
  const e = S.ed;
  return `${sheetHead('Profil bearbeiten')}
    <div class="avpick">${avatar({ uid: S.uid, name: e.name || '?', avatar: e.avatar, avatarHue: me().avatarHue }, 'l')}<label class="btn filebtn">Bild ändern<input type="file" accept="image/*" id="ed-avatar" data-img="ed"></label>${e.avatar ? '<button class="btn ghost sm" data-act="ed-noav">Entfernen</button>' : ''}</div>
    <label class="f">Name<input id="ed-name" type="text" data-p="ed" data-b="name" maxlength="30" value="${esc(e.name)}"></label>
    <label class="f">Username<input id="ed-username" type="text" data-p="ed" data-b="username" maxlength="20" value="${esc(e.username)}" autocapitalize="off"></label>
    <label class="f">Bio<textarea id="ed-bio" data-p="ed" data-b="bio" maxlength="140">${esc(e.bio)}</textarea></label>
    <label class="f">Ziel<select id="ed-goal" data-p="ed" data-b="goal">${Object.entries(GOALS).map(([k, g]) => `<option value="${k}" ${e.goal === k ? 'selected' : ''}>${g.n}</option>`).join('')}</select></label>
    ${e.goal === 'other' ? `<label class="f">Was genau?<input id="ed-goalText" type="text" data-p="ed" data-b="goalText" maxlength="30" value="${esc(e.goalText)}"></label>` : ''}
    ${e.err ? `<p class="err" role="alert">${esc(e.err)}</p>` : ''}<button class="btn pri wide" data-act="prof-save">Speichern</button>`;
}
function sheetBody() {
  const e = S.ed;
  return `${sheetHead('Körper & Ziel', 'Neue Werte rechnen dein Level sofort neu.')}${bodyFields('ed', e)}${e.err ? `<p class="err" role="alert">${esc(e.err)}</p>` : ''}<button class="btn pri wide" data-act="body-save">Speichern & neu berechnen</button>`;
}
function sheetPw() {
  const g = S.lg2;
  return `${sheetHead('Passwort ändern')}<label class="f">Neues Passwort <span class="hint">mind. 8 Zeichen</span><input id="pw-new" type="password" autocomplete="new-password" value="${esc(g.pw)}"></label><label class="f">Neues Passwort wiederholen<input id="pw-new2" type="password" autocomplete="new-password" value="${esc(g.pw2)}"></label>${g.err ? `<p class="err" role="alert">${esc(g.err)}</p>` : ''}<button class="btn pri wide" data-act="pw-save">Speichern</button>`;
}
function sheetWeight() {
  const s = S.sheet;
  return `${sheetHead('Gewicht eintragen', 'Am besten morgens, immer zur gleichen Zeit.')}<label class="f">Körpergewicht heute (kg)<input id="wt-w" type="number" inputmode="decimal" value="${esc(s.w)}"></label>${s.err ? `<p class="err" role="alert">${esc(s.err)}</p>` : ''}<button class="btn pri wide" data-act="weight-save">Speichern</button>`;
}
function sheetPname() {
  const pl = plansOf(me()).plans.find(p => p.id === S.sheet.id);
  return `${sheetHead('Plan umbenennen', 'Den Namen des aktiven Plans sehen deine Freunde.')}<label class="f">Name des Plans<input id="pn-name" type="text" maxlength="40" value="${esc(pl ? pl.name : '')}" placeholder="z. B. Push / Pull / Legs"></label><button class="btn pri wide" data-act="pname-save" data-v="${esc(S.sheet.id)}">Speichern</button>`;
}
function sheetDelete() {
  const d = S.del;
  if (d.step === 1) return `${sheetHead('Konto löschen')}<p>Gib zur Sicherheit dein Passwort ein.</p><label class="f">Passwort<input id="del-pw" type="password" autocomplete="current-password"></label>${d.err ? `<p class="err" role="alert">${esc(d.err)}</p>` : ''}<div class="btns"><button class="btn" data-act="close">Abbrechen</button><button class="btn pri" data-act="del-check" ${d.busy ? 'disabled' : ''}>${d.busy ? 'Prüft…' : 'Weiter'}</button></div>`;
  return `${sheetHead('Wirklich löschen?')}<div class="box" style="border-color:var(--red)"><p><b>Das kann man nicht rückgängig machen.</b></p><p>Gelöscht werden dein Profil, deine Pläne, alle Check-ins und Skips, deine Fotos und alle Freundschaften. Deine Freunde sehen dich danach nicht mehr.</p></div>${d.err ? `<p class="err" role="alert">${esc(d.err)}</p>` : ''}<div class="btns"><button class="btn" data-act="close">Abbrechen</button><button class="btn pri" data-act="del-do" ${d.busy ? 'disabled' : ''}>${d.busy ? 'Löscht…' : 'Endgültig löschen'}</button></div>`;
}
function sheetBf() {
  const g = S.sheet, sex = g.sex === 'f' ? 'f' : 'm', cur = num(S[g.p] && S[g.p].bf);
  return `${sheetHead('Wo stehst du ungefähr?', 'Tipp auf das Bild, das dir am ähnlichsten ist.')}
    <div class="chips"><button class="chip" data-act="bf-sex" data-v="m" aria-pressed="${sex === 'm'}">Männer</button><button class="chip" data-act="bf-sex" data-v="f" aria-pressed="${sex === 'f'}">Frauen</button></div>
    <div class="bfgrid">${BF_LV[sex].map(([v, r, d], L) => `<button class="bfcard ${cur && Math.abs(cur - v) < 3 ? 'on' : ''}" data-act="bf-pick" data-v="${v}">${torsoSVG(L, sex)}<b>${r}</b><span>${d}</span></button>`).join('')}</div>
    <p class="hint">Grobe Orientierung. Genauer: Körperfettwaage oder Maßband.</p>
    <button class="btn wide" data-act="bf-back">Zurück</button>`;
}
const INFO = {
  stats: { t: 'Die Zahlen', rows: [['Trainings', 'Alle Check-ins seit dem Start.'], ['Quote', 'Gemachte von geplanten Trainings. Krank und verletzt zählen nicht mit.'], ['In Folge', 'Trainings am Stück ohne Skip. Ruhetage unterbrechen nicht.'], ['Skips', 'Skips plus Trainingstage ohne Eintrag.']] },
  streak: { t: '🔥 Streak', rows: [['Was zählt', 'Trainings am Stück, so wie sie im Plan stehen.'], ['Ruhetage', 'Unterbrechen die Streak nicht.'], ['Pause', 'Krank, verletzt oder Urlaub über den Pause-Modus: Die Streak friert ein.'], ['Reißt', 'Bei einem Skip oder einem Plantag ohne Eintrag.']] },
  plans: { t: 'Pläne', rows: [['Aktiver Plan', 'Zählt für Check-ins, Quote und Level und ist für Freunde sichtbar.'], ['Fest', 'Trainings bleiben an ihren Wochentagen. Ein Skip fällt aus.'], ['Flexibel', 'Ein Skip schiebt den ganzen Plan einen Tag nach hinten.']] }
};
const info = k => `<button class="info" data-act="info" data-v="${k}" aria-label="Erklärung">i</button>`;
function sheetInfo() {
  const x = INFO[S.sheet.k] || { t: '', rows: [] };
  return `${sheetHead(x.t)}<dl class="dl">${x.rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
}
function sheetLevel() {
  const id = S.sheet.id, u = S.users[id], full = canSee(id), st = full ? computeStats(u, S.logs[id] || []) : statsOf(id), own = id === S.uid;
  const sx = x => (x >= 0 ? '+' : '−') + Math.abs(x) + ' XP';
  const row = (l, v, col) => `<div class="pr" style="border:0;padding:4px 0"><span>${l}</span><b style="${col ? `color:${col}` : ''}">${v}</b></div>`;
  const x = st.xp, w = x && x.week, per = perTraining(activePlan(u));
  return `${sheetHead(`Level ${st.ovr}`, own ? 'So funktioniert dein Level' : `Level von ${esc(nameOf(u))}`)}
    ${full && x ? `${xpBar(st)}
    ${x.prev && x.prev.items.length ? `<div class="box"><b>Letzte Woche <small class="mute">wird 5 Tage nach Wochenende fest verbucht</small></b>${x.prev.items.map(it => row(`${WD[wd(it.k)]} · ${esc(it.t)}`, sx(it.xp), it.xp >= 0 ? 'var(--grnt)' : 'var(--redt)')).join('')}${row('<b>Zusammen</b>', sx(x.prev.xp))}</div>` : ''}
    <div class="box"><b>Diese Woche</b>${w.items.length ? w.items.map(it => row(`${WD[wd(it.k)]} · ${esc(it.t)}`, sx(it.xp), it.xp >= 0 ? 'var(--grnt)' : 'var(--redt)')).join('') : '<p class="hint">Noch nichts passiert diese Woche.</p>'}${w.half ? '<p class="hint">Ab Level 80 zählen Plus-XP halb.</p>' : ''}${row('<b>Zusammen</b>', sx(w.xp))}</div>
    ${x.log.length ? `<div><b>Letzte Wochen</b><div class="list" style="margin-top:6px">${x.log.slice(-6).reverse().map(l => `<div class="row" style="cursor:default"><span class="grow"><b>Woche ab ${fmtDate(l.wk)}</b><span>${l.n} von ${l.p} Trainings</span></span><b style="color:${l.xp >= 0 ? 'var(--grnt)' : 'var(--redt)'}">${sx(l.xp)}</b></div>`).join('')}</div></div>` : ''}` : '<p class="hint">Details sehen nur Freunde.</p>'}
    <div class="box" style="gap:2px;padding:10px 12px"><b>So gibt's XP</b>${row(`Training aus deinem Plan`, `+${per}`)}${row('Gewicht gesteigert', '+15')}${row('Gewogen, Richtung Ziel', '+25')}${row('Skip mit Grund', '0')}${row('„Keine Lust“', '−25')}${row('Tag ohne Eintrag', '−25')}${row('Angezweifelt (ab 2× 🤨)', 'eingefroren')}${row('Als Fake gewertet', '−25')}</div>
    <dl class="dl small"><dt>1 Level</dt><dd>100 XP</dd><dt>Pro Woche</dt><dd>höchstens +200 und −100 XP</dd><dt>Ab Level 80</dt><dd>Plus-XP zählen halb</dd><dt>Start</dt><dd>Grundlevel aus deinen Körperdaten</dd></dl>
    <dl class="dl small"><dt>KÖR</dt><dd>Körper</dd><dt>PRO</dt><dd>Steigerung</dd><dt>DIS</dt><dd>Quote, 4 Wochen</dd><dt>STK</dt><dd>Streak</dd><dt>GEW</dt><dd>Körperziel</dd><dt>AKT</dt><dd>Trainings, 4 Wochen</dd></dl>
    <p class="hint">Bronze &lt; 50 · Silber 50+ · Gold 65+ · In Form 75+ · Ikone 85+</div>`;
}

// ---------- events ----------
function go(v) {
  if (S.view === 'notif' && v !== 'notif') markSeen();
  if (v === 'notif' && S.view !== 'notif') { S.nOpenSeen = nSeen(); markSeen(); }
  S.view = v; S.memo = {}; if (['feed', 'squad', 'plan', 'profile', 'notif'].includes(v)) { try { history.replaceState(null, '', '#' + (v === 'profile' ? 'profil' : v)); } catch (e) { } } render(); window.scrollTo(0, 0); }
async function saveMe(mut, okMsg) { const u = clone(me()); mut(u); try { await store.saveUser(u); if (okMsg) toast(okMsg); return true; } catch (e) { toast(errMsg(e)); return false; } }
function savePlans(mut, okMsg) {
  return saveMe(u => { const P = clone(plansOf(u)); mut(P); u.plan = { v: 2, plans: P.plans.slice(0, 20), active: P.active, hist: P.hist.slice(-60) }; const a = P.plans.find(x => x.id === P.active); u.planName = a ? a.name : ''; const st = computeStats(u, S.logs[S.uid] || []); u.stats = pickStats(st); }, okMsg);
}
function setPath(obj, path, val) { const ks = path.split('.'); let o = obj; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = val; }

// Doppeltipp aufs Foto = Hype
let lastTap = { t: 0, k: '' };
function hypeBurst(ph) { const r = ph.getBoundingClientRect(), f = document.createElement('span'); f.className = 'dbl'; f.textContent = '🔥'; f.setAttribute('aria-hidden', 'true'); f.style.left = `${r.left + r.width / 2}px`; f.style.top = `${r.top + r.height / 2}px`; document.body.appendChild(f); setTimeout(() => f.remove(), 900); }
document.addEventListener('click', async ev => {
  const ph = ev.target.closest('.ph[data-dbl]');
  if (ph) {
    const k = ph.dataset.dbl, now = Date.now();
    if (lastTap.k === k && now - lastTap.t < 350) {
      lastTap = { t: 0, k: '' }; hypeBurst(ph);
      if (!((me() || {}).hypes || {})[k]) { try { await store.hype(k); } catch (e) { toast(errMsg(e)); refresh(); } }
    } else lastTap = { t: now, k };
    return;
  }
  const a = ev.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, v = a.dataset.v;
  if (act === 'scrim') { if (ev.target === a) closeSheet(); return; }
  if (act === 'close') return closeSheet();
  if (act === 'go') return go(v);
  if (act === 'back') return go(S.prevView || 'feed');
  if (act === 'ptab') { S.ptab = v; return render(); }
  if (act === 'user') { S.ptab = 'over'; if (v === S.uid) return go('profile'); S.prevView = S.view === 'user' ? S.prevView : S.view; S.viewUser = v; return go('user'); }
  if (act === 'sq') { S.sq = v; return render(); }
  if (act === 'bind') { const st = S[a.dataset.p]; st[a.dataset.b] = v; st.err = ''; return a.dataset.p === 'ob' ? render() : renderSheet(); }
  // onboarding
  if (act === 'ob-back') { S.ob.step--; S.ob.err = ''; render(); return window.scrollTo(0, 0); }
  if (act === 'ob-next') {
    const o = S.ob; o.name = o.name.trim(); o.username = o.username.trim().toLowerCase();
    o.err = o.step === 0 ? (nameErr(o.name) || usernameErr(o.username)) : o.step === 1 ? (!o.goal ? 'Wähl ein Ziel.' : '') : checkBody(o);
    if (!o.err) o.step++;
    render(); return window.scrollTo(0, 0);
  }
  if (act === 'ob-finish') {
    const o = S.ob; o.busy = true; render();
    try {
      const u = obUser(), tk = today();
      if (o.avatarBlob) u.avatar = await uploadAvatar(o.avatarBlob);
      Object.assign(u, { bio: o.bio.trim().slice(0, 140), avatarHue: hash(S.uid) % HUES.length, following: [], hypes: {}, weights: [{ d: tk, w: u.body.w }], ovrHist: [], hist: { ex: {} }, baseline: { kor: computeStats(u, []).kor, w: u.body.w, d: tk } });
      const st = computeStats(u, []); u.stats = pickStats(st); u.ovrHist = [{ d: tk, v: st.ovr }];
      await store.saveUser(u);
      S.ob = null; S.view = 'plan'; render(); window.scrollTo(0, 0);
      toast('Profil steht. Jetzt deinen ersten Plan.');
      try { if (localStorage.getItem('noskip-add')) { setTimeout(checkInvite, 300); return; } } catch (e) { }
      setTimeout(() => { if (S.view === 'plan' && me() && !plansOf(me()).plans.length) { S.np = { name: '', kind: me().goal || 'gym', g: 2, open: null, err: '' }; openSheet('np'); } }, 600);
    } catch (e) { o.busy = false; o.err = errMsg(e); render(); }
    return;
  }
  // check-in
  if (act === 'ci-open') {
    if (!me()) return;
    const u = me(), m = logMap(S.uid), tk = today(), ap = activePlan(u);
    if (!(m[tk] && m[tk].status === 'done') && !planFor(u, tk, m)) return toast(curPause(u) ? 'Du bist gerade in Pause. Erhol dich!' : !ap || !trainDays(ap) ? 'Erstell zuerst einen Trainingsplan.' : 'Heute ist Ruhetag. Erhol dich, morgen geht\'s weiter.');
    return startCheckin();
  }
  if (act === 'ci-addex') { S.ci.items.push({ n: '', sets: [{ w: '', r: '' }] }); ciSave(true); renderSheet(); const el = $(`#ci-n-${S.ci.items.length - 1}`); if (el) el.focus(); return; }
  if (act === 'ci-delex') { S.ci.items.splice(+a.dataset.i, 1); ciSave(true); return renderSheet(); }
  if (act === 'ci-addset') { const it = S.ci.items[+a.dataset.i], l = it.sets[it.sets.length - 1] || { w: '', r: '' }; it.sets.push({ ...l }); ciSave(true); return renderSheet(); }
  if (act === 'ci-delset') { const it = S.ci.items[+a.dataset.i]; it.sets.splice(+a.dataset.j, 1); ciSave(true); return renderSheet(); }
  if (act === 'ci-save') return saveCheckin();
  // skip
  if (act === 'skip-open') return openSheet('skip', { reason: '', note: '' });
  if (act === 'skip-reason') { S.sheet.reason = v; S.sheet.note = ($('#skip-note') || {}).value || ''; return renderSheet(); }
  if (act === 'skip-save') {
    const tk = today(), p = planFor(me(), tk, logMap(S.uid)), s = S.sheet, pk = PAUSE_FROM_REASON[s.reason];
    let pause = null;
    if (pk && s.pz) { s.note = (($('#skip-note') || {}).value || ''); const r = pauseFromForm(pk, s); if (r.err) { s.err = r.err; return renderSheet(); } pause = r.p; }
    const log = { date: tk, status: 'skip', title: (p && p.title) || 'Training', reason: s.reason, note: (($('#skip-note') || {}).value || '').trim().slice(0, 200), ts: Date.now() };
    const b0 = computeStats(me(), S.logs[S.uid] || []);
    try { await store.saveLog(log); notify('log', tk); if (pause) await savePause(pause); closeSheet(); xpToast(b0, computeStats(me(), S.logs[S.uid] || []), pause ? `Skip gepostet. Pause bis ${fmtDate(pause.to)}.` : 'Skip gepostet.'); } catch (e) { toast(errMsg(e)); }
    return;
  }
  if (act === 'skip-undo') { try { await store.delLog(today()); toast('Skip zurückgenommen.'); } catch (e) { toast(errMsg(e)); } return; }
  // social
  if (act === 'hype') { try { await store.hype(v); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'follow') { const msg = following(S.users[v]).includes(S.uid) ? 'Ihr seid jetzt Freunde.' : 'Anfrage geschickt.'; try { await store.follow(v); toast(msg); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'unfollow') { try { await store.unfollow(v); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'ignore') { try { await store.reject(v); toast('Anfrage abgelehnt.'); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  // plan
  if (act === 'plan-open') { S.planOpen = v; render(); return window.scrollTo(0, 0); }
  if (act === 'plan-back') { S.planOpen = null; render(); return window.scrollTo(0, 0); }
  if (act === 'plan-edit') { const pl = plansOf(me()).plans.find(x => x.id === S.planOpen); if (!pl) return; const d = +v, p = (pl.days || {})[d]; S.pe = { pid: pl.id, pname: pl.name, d, type: p && p.type === 'train' ? 'train' : 'rest', title: (p && p.title) || '', items: clone((p && p.items) || []).map(i => ({ n: i.n || '', s: i.s ?? '', r: i.r ?? '', w: i.w ?? '' })) }; if (S.pe.type === 'train' && !S.pe.items.length) S.pe.items.push({ n: '', s: 3, r: 10, w: '' }); return openSheet('plan'); }
  if (act === 'pe-type') { S.pe.type = v; if (v === 'train' && !S.pe.items.length) S.pe.items.push({ n: '', s: 3, r: 10, w: '' }); return renderSheet(); }
  if (act === 'pe-add') { S.pe.items.push({ n: '', s: 3, r: 10, w: '' }); renderSheet(); const el = $(`#pe-n-${S.pe.items.length - 1}`); if (el) el.focus(); return; }
  if (act === 'pe-del') { S.pe.items.splice(+a.dataset.i, 1); return renderSheet(); }
  if (act === 'pe-save') {
    const e = S.pe, day = dayFromPe(e);
    if (await savePlans(P => { const pl = P.plans.find(x => x.id === e.pid); if (pl) { pl.days = pl.days || {}; pl.days[e.d] = day; } }, `${WDL[e.d]} gespeichert.`)) closeSheet();
    return;
  }
  if (act === 'pe-copy') { const e = S.pe, day = dayFromPe(e); S.clip = { day, pid: e.pid, d: e.d, from: `${WD[e.d]} (${e.pname || 'Plan'})` }; toast(`„${day.title}“ kopiert. Öffne einen anderen Tag und tipp auf Einfügen.`); return renderSheet(); }
  if (act === 'pe-paste') {
    const e = S.pe, c = S.clip; if (!c) return;
    const day = clone(c.day);
    if (await savePlans(P => { const pl = P.plans.find(x => x.id === e.pid); if (pl) { pl.days = pl.days || {}; pl.days[e.d] = day; } }, `„${day.title}“ am ${WDL[e.d]} eingefügt.`)) closeSheet();
    return;
  }
  if (act === 'np-open') { S.np = { name: '', kind: me().goal || 'gym', g: 2, open: null, err: '' }; return openSheet('np'); }
  if (act === 'np-g' || act === 'np-more') { const e = S.np, n = $('#np-name'), kd = $('#np-kind'); if (n) e.name = n.value; if (kd) e.kind = kd.value; if (act === 'np-g') { e.g = Number(v); e.open = null; } else e.open = e.open === v ? null : v; return renderSheet(); }
  if (act === 'np-use') {
    const t = TPL[v]; if (!t) return;
    const id = 'p' + Date.now().toString(36); let first = false;
    if (await savePlans(P => { P.plans.push({ id, name: t.n, kind: t.k || 'gym', days: clone(t.plan) }); if (!P.active || !P.plans.some(x => x.id === P.active)) { P.active = id; P.hist.push({ d: today(), id }); first = true; } }, `„${t.n}“ angelegt.`)) { closeSheet(); S.planOpen = id; go('plan'); if (first) toast(`„${t.n}“ ist jetzt dein aktiver Plan.`); }
    return;
  }
  if (act === 'np-save') {
    const e = S.np; e.name = $('#np-name').value.trim().slice(0, 40); e.kind = $('#np-kind').value;
    if (!e.name) { e.err = 'Gib dem Plan einen Namen.'; return renderSheet(); }
    const id = 'p' + Date.now().toString(36);
    let first = false;
    if (await savePlans(P => { P.plans.push({ id, name: e.name, kind: e.kind, days: clone(TPL.empty.plan) }); if (!P.active || !P.plans.some(x => x.id === P.active)) { P.active = id; P.hist.push({ d: today(), id }); first = true; } }, first ? `„${e.name}“ ist jetzt dein aktiver Plan.` : `„${e.name}“ angelegt.`)) { closeSheet(); S.planOpen = id; go('plan'); }
    return;
  }
  if (act === 'plan-flex') { const f = a.dataset.f === '1'; await savePlans(P => { const pl = P.plans.find(x => x.id === v); if (pl && !!pl.flex !== f) { pl.flex = f; pl.flexSince = f ? today() : ''; } }, f ? 'Flexibel: Skips verschieben ab jetzt den Plan.' : 'Fest: Trainings bleiben an ihren Wochentagen.'); return; }
  if (act === 'plan-activate') { const pl = plansOf(me()).plans.find(x => x.id === v); await savePlans(P => { P.active = v; P.hist = P.hist.filter(x => x.d !== today()); P.hist.push({ d: today(), id: v }); }, `„${pl ? pl.name : 'Plan'}“ ist jetzt aktiv.`); return; }
  if (act === 'pdel-open') return openSheet('pdel', { id: v });
  if (act === 'pdel-save') { if (await savePlans(P => { P.plans = P.plans.filter(x => x.id !== v); if (P.active === v) { P.active = P.plans[0] ? P.plans[0].id : null; if (P.active) { P.hist = P.hist.filter(x => x.d !== today()); P.hist.push({ d: today(), id: P.active }); } } }, 'Plan gelöscht.')) { closeSheet(); S.planOpen = null; render(); } return; }
  // profile
  if (act === 'prof-open') { const u = me(); S.ed = { name: u.name || '', username: u.username || '', bio: u.bio || '', goal: u.goal || 'fit', goalText: u.goalText || '', avatar: u.avatar || '', err: '' }; return openSheet('prof'); }
  if (act === 'ed-noav') { S.ed.avatar = ''; S.ed.avatarBlob = null; return renderSheet(); }
  if (act === 'prof-save') {
    const e = S.ed; e.name = e.name.trim(); e.username = e.username.trim().toLowerCase();
    e.err = nameErr(e.name) || usernameErr(e.username); if (e.err) return renderSheet();
    let av = e.avatar; if (e.avatarBlob) { try { av = await uploadAvatar(e.avatarBlob); } catch (x) { return toast(errMsg(x)); } }
    if (await saveMe(u => { Object.assign(u, { name: e.name, username: e.username, bio: e.bio.trim().slice(0, 140), goal: e.goal, goalText: e.goal === 'other' ? e.goalText.trim().slice(0, 30) : '', avatar: av }); }, 'Profil gespeichert.')) closeSheet();
    return;
  }
  if (act === 'body-open') { S.ed = { ...blankForm(me()), err: '' }; return openSheet('body'); }
  if (act === 'body-save') {
    const e = S.ed; e.err = checkBody(e); if (e.err) return renderSheet();
    const before = statsOf(S.uid).ovr; let after = before;
    const ok = await saveMe(u => { const n = formToUser(e, u); u.body = n.body; if (!(u.weights || []).length || u.weights[u.weights.length - 1].w !== n.body.w) u.weights = [...(u.weights || []).filter(x => x.d !== today()), { d: today(), w: n.body.w }].slice(-60); const st = computeStats(u, S.logs[S.uid] || []); after = st.ovr; u.stats = pickStats(st); u.ovrHist = pushH(u.ovrHist, today(), st.ovr, 60); });
    if (ok) { closeSheet(); toast(after === before ? `Gespeichert. Level bleibt ${after}.` : `Gespeichert. Level ${before} → ${after}.`); }
    return;
  }
  if (act === 'level-open') return openSheet('level', { id: v });
  if (act === 'info') return openSheet('info', { k: v });
  if (act === 'push-on') return enablePush();
  if (act === 'push-off') return disablePush();
  if (act === 'push-later') { try { localStorage.setItem('noskip-push-later', '1'); } catch (e) { } S.pushLater = true; return render(); }
  if (act === 'cm-open' || act === 'n-open') {
    if (a.dataset.c) S.cmExp[a.dataset.c] = true;
    openSheet('cm', { key: v });
    if (act === 'cm-open' && !cmList(v).length) setTimeout(() => { const el = $('#cm-in'); if (el) el.focus(); }, 60);
    if (a.dataset.c) setTimeout(() => { const el = document.getElementById('cmt-' + a.dataset.c); if (el) el.scrollIntoView({ block: 'center' }); }, 60);
    return;
  }
  if (act === 'cm-user') { closeSheet(); if (v === S.uid) return go('profile'); S.prevView = S.view === 'user' ? S.prevView : S.view; S.viewUser = v; return go('user'); }
  if (act === 'cm-exp') { S.cmExp[v] = !S.cmExp[v]; return renderSheet(); }
  if (act === 'cm-reply' || act === 'cm-emo') {
    const k = a.dataset.k, el0 = $('#cm-in'); if (el0) S.cmDraft[k] = el0.value;
    if (act === 'cm-reply') {
      const c = cmList(k).find(x => x.id === v); if (!c) return;
      S.cmReply[k] = c; S.cmExp[cmPid(k, c) || c.id] = true;
      const tag = c.author_id === S.uid ? '' : `@${(S.users[c.author_id] || {}).username || ''} `, d = S.cmDraft[k] || '';
      if (tag.length > 2 && !d.startsWith(tag)) S.cmDraft[k] = tag + d.replace(/^@[a-z0-9._]+\s*/i, '');
    } else S.cmDraft[k] = ((S.cmDraft[k] || '') + v).slice(0, 300);
    renderSheet();
    const el = $('#cm-in'); if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { } }
    return;
  }
  if (act === 'cm-reply-x') { const k = a.dataset.k, d = S.cmDraft[k] || ''; S.cmReply[k] = null; S.cmDraft[k] = d.replace(/^@[a-z0-9._]+\s*/i, ''); return renderSheet(); }
  if (act === 'post-open') return openSheet('post', { key: v });
  if (act === 'mw-toggle') { S.mwOpen[v] = !S.mwOpen[v]; return render(); }
  if (act === 'menu-open') return openSheet('menu', { panel: 'main' });
  if (act === 'pause-open') return openSheet('pause', {});
  if (act === 'skip-pz') { const n = $('#skip-note'); if (n) S.sheet.note = n.value; S.sheet.pz = !S.sheet.pz; S.sheet.err = ''; return renderSheet(); }
  if (act === 'alt-toggle') { const n = $('#skip-note'); if (n) S.sheet.note = n.value; S.sheet.alt = !S.sheet.alt; S.sheet.err = ''; return renderSheet(); }
  if (act === 'pz-day') { const n = $('#skip-note'); if (n) S.sheet.note = n.value; S.sheet.until = v; return renderSheet(); }
  if (act === 'pz-mon') { const n = $('#skip-note'); if (n) S.sheet.note = n.value; S.sheet.calM = v; return renderSheet(); }
  if (act === 'go-plan-new') { closeSheet(); go('plan'); S.np = { name: '', kind: 'fit', g: 2, open: null, err: '' }; return openSheet('np'); }
  if (act === 'pause-kind') { S.sheet.kind = v; return renderSheet(); }
  if (act === 'pause-save') {
    const e = S.sheet; if (!e.kind || curPause(me())) return;
    const r = pauseFromForm(e.kind, e); if (r.err) { e.err = r.err; return renderSheet(); }
    try { await savePause(r.p); closeSheet(); toast(e.kind === 'vacation' ? 'Pause läuft. Schönen Urlaub! 🏖️' : 'Pause läuft. Gute Besserung!'); } catch (er) { toast(errMsg(er)); }
    return;
  }
  if (act === 'pause-end') {
    const u = clone(me()), tk = today(), h = u.hist = u.hist || {}, ps = Array.isArray(h.pauses) ? h.pauses : [];
    const c = ps.find(x => tk >= x.from && tk <= x.to); if (c) { if (c.from === tk) ps.splice(ps.indexOf(c), 1); else c.to = addDays(tk, -1); }
    h.pauses = ps;
    try { await store.saveUser(u); closeSheet(); toast('Pause beendet. Willkommen zurück 💪'); } catch (e) { toast(errMsg(e)); }
    return;
  }
  if (act === 'menu-konto' || act === 'menu-main') { S.sheet.panel = act === 'menu-konto' ? 'konto' : 'main'; return renderSheet(); }
  if (act === 'menu-profile') { closeSheet(); return go('profile'); }
  if (act === 'share-open') { openSheet('share'); return prepShare(); }
  if (act === 'share-go') { const f = S.share && S.share.file; try { await navigator.share({ files: [f], title: 'NOSKIP' }); } catch (e) { if (e && e.name !== 'AbortError') toast('Teilen hat nicht geklappt. Speicher das Bild.'); } return; }
  if (act === 'invite-open') return openSheet('invite');
  if (act === 'inv-copy') { const l = inviteLink(); try { await navigator.clipboard.writeText(l); toast('Link kopiert.'); } catch (e) { const i = $('#inv-link'); if (i) { i.select(); toast('Link markiert. Jetzt kopieren.'); } } return; }
  if (act === 'inv-share') { try { await navigator.share({ title: 'NOSKIP', text: `Trainier mit mir auf NOSKIP. Kein Skip, keine Ausreden 💪`, url: inviteLink() }); } catch (e) { } return; }
  if (act === 'inv-add') { try { const fm = following(S.users[v]).includes(S.uid); await store.follow(v); toast(fm ? 'Ihr seid jetzt Freunde.' : 'Anfrage geschickt.'); closeSheet(); } catch (e) { toast(errMsg(e)); } return; }
  if (act === 'sus') {
    const [o] = v.split('|'), on = !(S.sus[v] || {})[S.uid];
    try { await store.sus(v); toast(on ? `Angezweifelt. Ab ${SUS_MIN} Stimmen werden die XP von ${nameOf(S.users[o])} eingefroren.` : 'Sus zurückgenommen.'); } catch (e) { toast(errMsg(e)); refresh(); }
    return;
  }
  if (act === 'nudge') { if (nudgedToday(v)) return; try { await store.nudge(v); toast(`${nameOf(S.users[v])} wurde angestupst 👉`); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'cm-like') { try { await store.clike(v); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'cm-del') { try { await store.delComment(a.dataset.k, v); } catch (e) { toast(errMsg(e)); refresh(); } return; }
  if (act === 'bf-guide') { const p = a.dataset.p, st = S[p]; if (!st) return; const bfIn = $(`#${p}-bf`); if (bfIn) st.bf = bfIn.value; S.bfPrev = S.sheet; S.sheet = null; return openSheet('bf', { p, sex: st.sex || 'm' }); }
  if (act === 'bf-sex') { S.sheet.sex = v; return renderSheet(); }
  if (act === 'bf-pick' || act === 'bf-back') {
    const p = S.sheet.p, st = S[p];
    if (act === 'bf-pick' && st) { st.bf = String(v); st.err = ''; }
    S.sheet = S.bfPrev || null; S.bfPrev = null; renderSheet();
    if (p === 'ob') render();
    if (act === 'bf-pick') toast(`KFA ${v} % eingetragen. Du kannst ihn noch anpassen.`);
    return;
  }
  if (act === 'lg-mode') { S.lg = { ...blankLg(v), email: S.lg ? S.lg.email : '' }; return render(); }
  if (act === 'logout') { try { const reg = pushSupported() && await swReg(), sub = reg && await reg.pushManager.getSubscription(); if (sub) await withTimeout(sb.rpc('remove_push_sub', { p_endpoint: sub.endpoint }), 4000); } catch (e) { } S.lg = blankLg(); await sb.auth.signOut(); window.scrollTo(0, 0); return toast('Du bist ausgeloggt.'); }
  if (act === 'del-open') { S.del = { step: 1, err: '', busy: false }; return openSheet('del'); }
  if (act === 'del-check') {
    const d = S.del, pw = ($('#del-pw') || {}).value || '';
    if (!pw) { d.err = 'Passwort fehlt.'; return renderSheet(); }
    d.busy = true; d.err = ''; renderSheet();
    try {
      // eigene, frische Verbindung nur fürs Löschen: unabhängig von der Sitzung der App
      d.c = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'noskip-delete' } });
      const r = await withTimeout(d.c.auth.signInWithPassword({ email: S.email, password: pw }), 15000);
      d.busy = false;
      if (r.error) { const m = authErr(r.error); d.err = m.startsWith('E-Mail oder Passwort') ? 'Das Passwort stimmt nicht.' : m; return renderSheet(); }
      const vu = r.data && (r.data.user || (r.data.session && r.data.session.user));
      if (!vu || vu.id !== S.uid) { d.err = 'Das passt nicht zu deinem Konto.'; return renderSheet(); }
      d.step = 2; return renderSheet();
    } catch (e) { d.busy = false; d.err = 'Keine Antwort vom Server. Prüf dein Internet und versuch es nochmal.'; return renderSheet(); }
  }
  if (act === 'del-do') {
    const d = S.del, c = d.c, uid = S.uid; d.busy = true; d.err = ''; renderSheet();
    try {
      for (const b of ['proofs', 'avatars']) {
        for (let n = 0; n < 20; n++) {
          const r = await withTimeout(c.storage.from(b).list(uid, { limit: 100 }), 15000);
          const files = (r.data || []).filter(f => f.name && f.id).map(f => `${uid}/${f.name}`);
          if (!files.length) break;
          const rm = await withTimeout(c.storage.from(b).remove(files), 15000);
          if (rm.error || !(rm.data || []).length) break;
        }
      }
      chk(await withTimeout(c.rpc('delete_my_account'), 15000));
    } catch (e) { d.busy = false; d.err = String(e && e.message) === 'timeout' ? 'Keine Antwort vom Server. Prüf dein Internet und versuch es nochmal.' : 'Löschen hat nicht geklappt. Versuch es nochmal.'; return renderSheet(); }
    // Konto ist weg: lokale Sitzung sicher entfernen, auch wenn die App-Verbindung hängt
    S.del = null; S.sheet = null; renderSheet();
    try { await withTimeout(sb.auth.signOut({ scope: 'local' }), 4000); } catch (e) { }
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('sb-')) localStorage.removeItem(k); } catch (e) { }
    S.lg = blankLg(); S.uid = 'deleted'; await handleSession(null);
    toast('Dein Konto wurde gelöscht.');
    return;
  }
  if (act === 'pw-open') { S.lg2 = { pw: '', pw2: '', err: '' }; return openSheet('pw'); }
  if (act === 'pw-save') {
    const g = S.lg2; g.pw = $('#pw-new').value; g.pw2 = $('#pw-new2').value;
    g.err = pwErr(g.pw, g.pw2); if (g.err) return renderSheet();
    try { chk(await sb.auth.updateUser({ password: g.pw })); closeSheet(); toast('Passwort geändert.'); } catch (e) { g.err = authErr(e); renderSheet(); }
    return;
  }
  if (act === 'weight-open') return openSheet('weight', { w: String((me().body || {}).w || '') });
  if (act === 'weight-save') {
    const w = num($('#wt-w').value); if (!(w >= 35 && w <= 250)) { S.sheet.err = 'Gewicht in kg (35–250).'; return renderSheet(); }
    const b0 = computeStats(me(), S.logs[S.uid] || []); let a0 = b0;
    if (await saveMe(u => { u.body = { ...(u.body || {}), w }; u.weights = [...(u.weights || []).filter(x => x.d !== today()), { d: today(), w }].slice(-90); const st = computeStats(u, S.logs[S.uid] || []); a0 = st; u.stats = pickStats(st); u.ovrHist = pushH(u.ovrHist, today(), st.ovr, 60); })) { closeSheet(); xpToast(b0, a0, `${fmtKg(w)} gespeichert.`); }
    return;
  }
  if (act === 'pname-open') return openSheet('pname', { id: v });
  if (act === 'pname-save') { const n = $('#pn-name').value.trim().slice(0, 40); if (!n) return toast('Der Plan braucht einen Namen.'); if (await savePlans(P => { const pl = P.plans.find(x => x.id === v); if (pl) pl.name = n; }, `Plan heißt jetzt „${n}“.`)) closeSheet(); return; }
});

document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'sq-search') { S.search = t.value; return render(); }
  if (t.id === 'skip-note' && S.sheet) { S.sheet.note = t.value; return; }
  if (t.dataset.pz && S.sheet) {
    S.sheet[t.dataset.pz] = t.value;
    if (t.dataset.pz === 'altPlan') { const n = $('#skip-note'); if (n) S.sheet.note = n.value; S.sheet.err = ''; return renderSheet(); }
    if (t.dataset.pz === 'until') { const d = Math.round((parseD(t.value || today()) - parseD(today())) / 864e5) + 1, l = $('#pz-len'); if (l) l.textContent = d > 0 ? `${d} ${d === 1 ? 'Tag' : 'Tage'}` : ''; }
    return;
  }
  if (t.dataset.pauseDays !== undefined && S.sheet && S.sheet.type === 'pause') {
    const d = S.sheet.days = clamp(Number(t.value) || 1, 1, 14), to = addDays(today(), d - 1), a = $('#pz-days'), b = $('#pz-to');
    if (a) a.textContent = `${d} ${d === 1 ? 'Tag' : 'Tage'}`; if (b) b.textContent = `bis ${WDL[wd(to)]}, ${fmtDate(to)}`; return;
  }
  if (t.dataset.cmkey) { S.cmDraft[t.dataset.cmkey] = t.value; const b = t.form && t.form.querySelector('.cm-post'); if (b) b.disabled = !t.value.trim(); return; }
  if (t.dataset.p && t.dataset.b && ['ob', 'ed', 'lg'].includes(t.dataset.p) && S[t.dataset.p]) {
    const p = t.dataset.p, st = S[p]; setPath(st, t.dataset.b, t.value);
    const bl = $(`#${p}-blive`); if (bl) bl.textContent = bodyLive(st);
    return;
  }
  if (t.dataset.ci && S.ci) { ciSave(); const k = t.dataset.ci; if (t.dataset.j !== undefined) S.ci.items[+t.dataset.i].sets[+t.dataset.j][k] = t.value; else if (t.dataset.i !== undefined) S.ci.items[+t.dataset.i][k] = t.value; else S.ci[k] = t.value; return; }
  if (t.dataset.pe && S.pe) { if (t.dataset.i !== undefined) S.pe.items[+t.dataset.i][t.dataset.pe] = t.value; else S.pe[t.dataset.pe] = t.value; }
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.tagName === 'SELECT' && t.dataset.p === 'ed') { S.ed[t.dataset.b] = t.value; return renderSheet(); }
  if (t.type !== 'file' || !t.files || !t.files[0]) return;
  const file = t.files[0];
  if (!/^image\//.test(file.type)) return toast('Bitte ein Bild wählen.');
  try {
    if (t.id === 'ci-photo') {
      const now = new Date(), stamp = `NOSKIP · ${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())} · ${S.ci.chal}`;
      const r = await makeJpeg(file, { max: 900, stamp, q: .72 });
      Object.assign(S.ci, { photo: r.dataUrl, blob: r.blob, verified: !file.lastModified || Date.now() - file.lastModified < 20 * 6e4 });
      ciSave(true); return renderSheet();
    }
    if (t.dataset.proof) {
      if (file.lastModified && Date.now() - file.lastModified > 20 * 6e4) return toast('Der Nachweis muss ein gerade aufgenommenes Foto sein.');
      const now = new Date(), r = await makeJpeg(file, { max: 900, q: .72, stamp: `NOSKIP · Nachweis · ${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}` });
      toast('Nachweis wird hochgeladen…');
      try { await store.proof(t.dataset.proof, r.blob); toast('Nachweis hochgeladen. Deine Freunde bekommen Bescheid.'); } catch (e) { toast(errMsg(e)); }
      return;
    }
    if (t.dataset.img) { const r = await makeJpeg(file, { max: 320, square: true, q: .82 }); const st = S[t.dataset.img]; st.avatar = r.dataUrl; st.avatarBlob = r.blob; return t.dataset.img === 'ob' ? render() : renderSheet(); }
  } catch (e) { toast('Bild konnte nicht gelesen werden.'); }
});
document.addEventListener('submit', async ev => {
  const cf = ev.target.closest('[data-cmform]');
  if (cf) {
    ev.preventDefault(); const key = cf.dataset.cmform, inp = cf.querySelector('input'), text = (inp.value || '').trim().slice(0, 300);
    if (!text) return;
    const parent = S.cmReply[key] || null, id = crypto.randomUUID();
    S.cmDraft[key] = ''; S.cmReply[key] = null; inp.value = '';
    if (parent) S.cmExp[cmPid(key, parent) || parent.id] = true;
    const p = store.comment(key, text, parent, id);
    requestAnimationFrame(() => { const el = document.getElementById('cmt-' + id); if (el) el.scrollIntoView({ block: 'nearest' }); const i = $('#cm-in'); if (i) i.focus(); });
    try { await p; } catch (e) { toast(errMsg(e)); refresh(); }
    return;
  }
  const f = ev.target.closest('[data-form]'); if (!f) return; ev.preventDefault(); const k = f.dataset.form; if (S.lg && !S.lg.busy) submitAuth(k); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.sheet) closeSheet(); });
window.addEventListener('hashchange', () => { if (/^#add=/.test(location.hash)) { readInviteHash(); return checkInvite(); } const h = location.hash.slice(1), v = h === 'profil' ? 'profile' : h; if (['feed', 'squad', 'plan', 'profile', 'notif'].includes(v) && v !== S.view && me()) go(v); });

// ---------- render ----------
function render(reason) {
  if (reason === 'data' && S.view === 'ob' && S.ob) return;
  S.memo = {};
  const app = $('#app'), ae = document.activeElement, id = ae && app.contains(ae) && ae.id, ss = id && ae.selectionStart, se = id && ae.selectionEnd, y = window.scrollY;
  if (S.ready && !me() && !S.ob) { S.view = 'ob'; S.ob = { step: 0, name: S.meName || '', username: '', bio: '', avatar: '', goal: '', goalText: '', ...blankForm(null), err: '' }; }
  app.innerHTML = shell();
  if (id) { const el = document.getElementById(id); if (el) { el.focus(); try { el.setSelectionRange(ss, se); } catch (e) { } } }
  if (reason === 'data') window.scrollTo(0, y);
  if (S.view === 'ob' && S.ob && S.ob.step === 4) countUp();
  if (S.sheet && S.sheet.type === 'menu') renderSheet();
}
function countUp() {
  const el = $('.fut.reveal .fut-ovr'); if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = Number(el.textContent), t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

// ---------- boot ----------
let pollT = null;
async function handleSession(session) {
  const uid = (session && session.user && session.user.id) || null;
  S.email = session && session.user ? session.user.email : null;
  if (uid === S.uid && S.ready) return render();
  Object.assign(S, { uid, users: {}, logs: {}, loaded: false, view: 'feed', ob: null, sheet: null, memo: {} });
  renderSheet(); clearInterval(pollT);
  if (!uid) { S.ready = true; S.lg = S.lg || blankLg(); return render(); }
  S.lg = null; S.ready = false; render();
  try { await loadAll(); } catch (e) { S.netNote = 'Keine Verbindung zum Server. Lade die Seite gleich neu.'; }
  S.ready = true;
  setTimeout(checkInvite, 400);
  const h = location.hash.slice(1); if (['feed', 'squad', 'plan'].includes(h)) S.view = h; else if (h === 'profil') S.view = 'profile'; else if (h === 'notif') { S.nOpenSeen = nSeen(); S.view = 'notif'; setTimeout(markSeen, 500); }
  render();
  pollT = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 45000);
  checkPush();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (S.uid) refresh(); checkVersion(); } });
let lastVCheck = 0;
async function checkVersion() {
  if (Date.now() - lastVCheck < 60000) return; lastVCheck = Date.now();
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r.json();
    if (j && j.v && j.v !== APP_VERSION && !$('#upd')) { const d = document.createElement('div'); d.id = 'upd'; d.className = 'upd'; d.innerHTML = '<span>Neue Version von NOSKIP verfügbar.</span><button class="btn sm pri" type="button">Jetzt aktualisieren</button>'; d.querySelector('button').onclick = () => { location.replace(location.pathname + '?v=' + encodeURIComponent(j.v)); }; document.body.appendChild(d); }
  } catch (e) { }
}
// ---------- Zum Aktualisieren nach unten ziehen ----------
(() => {
  let y0 = null, d = 0, el = null;
  const ind = () => { if (!el) { el = document.createElement('div'); el.className = 'ptr'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = svg('refresh'); document.body.appendChild(el); } return el; };
  const reset = () => { const i = ind(); i.classList.remove('on', 'go', 'spin'); i.style.transform = ''; };
  addEventListener('touchstart', e => { y0 = (window.scrollY > 0 || S.sheet || !me() || S.view === 'ob' || e.touches.length !== 1) ? null : e.touches[0].clientY; d = 0; }, { passive: true });
  addEventListener('touchmove', e => {
    if (y0 == null) return; d = e.touches[0].clientY - y0;
    if (d <= 0 || window.scrollY > 0) return reset();
    const x = Math.min(90, d * .5), i = ind(); i.classList.add('on'); i.classList.toggle('go', x >= 60); i.style.transform = `translate(-50%, ${x}px) rotate(${x * 4}deg)`;
  }, { passive: true });
  addEventListener('touchend', async () => {
    if (y0 == null) return; const go = d * .5 >= 60; y0 = null; if (!go) return reset();
    const i = ind(); i.classList.add('spin'); i.style.transform = 'translate(-50%, 60px)';
    try { await refresh(); } catch (e) { } reset(); toast('Aktualisiert');
  });
})();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.sheet && S.sheet.type === 'checkin') ciSave(true); });
function boot() {
  readInviteHash(); render(); setTimeout(checkVersion, 2000);
  if (!window.supabase) { S.ready = true; S.fatal = 'Die App konnte nicht geladen werden. Prüf dein Internet und lade neu.'; return render(); }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') { S.recovery = true; S.lg = blankLg(); }
    setTimeout(() => handleSession(session), 0);
  });
}
boot();
