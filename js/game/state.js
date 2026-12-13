// =====================================================================
//  state.js — 진행 상황(저장·불러오기·백업 코드)과 성장 규칙
//  · 경험치(XP) → 캐릭터 레벨, 레벨 보상 코스튬 (노력 보상, 줄어들지 않음)
//  · 숙련도(개념별 0~100) → 티어 조건 (실력)
//  · 티어 = 조건 충족 + 승급 시험 합격. 티어는 내려가지 않는다.
// =====================================================================
import { SKILL_KEYS, TIERS, EQUIPMENT, MENTORS, COSTUMES, STARTER_LOOK, josa } from './data.js';

const KEY = 'byeoljigi-observatory-v1';
export const DIFF_CEIL = { 1: 60, 2: 85, 3: 100 }; // 난이도별로 오를 수 있는 숙련도 상한
const GAIN_RATE = 0.16;
const LOSS = { 1: 5, 2: 3.5, 3: 2 };

export function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newState(name, look) {
  return {
    v: 1,
    name: name || '별지기',
    look: { ...STARTER_LOOK, ...(look || {}) },
    wear: { hat: 'hat_none', outfit: 'outfit_hoodie', item: 'item_none', acc: 'acc_none' },
    owned: Object.keys(COSTUMES).filter((k) => COSTUMES[k].src === 'start'),
    xp: 0, level: 1, dust: 60,
    tier: 0,
    mastery: Object.fromEntries(SKILL_KEYS.map((k) => [k, 0])),
    practiced: {},
    equipment: ['e0'],
    mentors: {},
    board: null,
    examLock: 0,
    stats: { answered: 0, correct: 0, requests: 0, skyN: 0, skyErr: 0, exams: 0 },
    streak: { last: null, count: 0 },
    log: [],
    created: Date.now(),
  };
}

// ------------------------------------------------------------------ 저장
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch { return null; }
}
export function save(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch { return false; }
}
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* 무시 */ } }
function migrate(st) {
  const base = newState(st.name, st.look);
  const out = { ...base, ...st };
  out.mastery = { ...base.mastery, ...(st.mastery || {}) };
  out.stats = { ...base.stats, ...(st.stats || {}) };
  out.wear = { ...base.wear, ...(st.wear || {}) };
  for (const k of base.owned) if (!out.owned.includes(k)) out.owned.push(k);
  return out;
}

// 백업 코드: "BJ1-" + 해시 4자 + "-" + base64(JSON)
function hash4(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1679616; return h.toString(36).padStart(4, '0'); }
export function exportCode(st) {
  const json = JSON.stringify({ ...st, board: null, log: (st.log || []).slice(-20) });
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return `BJ1-${hash4(b64)}-${b64}`;
}
export function importCode(code) {
  const m = String(code).trim().replace(/\s+/g, '').match(/^BJ1-([0-9a-z]{4})-(.+)$/);
  if (!m) throw new Error('백업 코드 형식이 아닙니다.');
  if (hash4(m[2]) !== m[1]) throw new Error('백업 코드가 손상되었습니다. 전체를 빠짐없이 복사했는지 확인하세요.');
  const st = JSON.parse(decodeURIComponent(escape(atob(m[2]))));
  if (!st || st.v !== 1 || !st.mastery) throw new Error('이 게임의 백업 코드가 아닙니다.');
  return migrate(st);
}

// ------------------------------------------------------------------ 레벨·경험치
export const xpToNext = (level) => 80 + 30 * (level - 1);
/** 경험치를 더하고 레벨업 결과를 돌려준다 */
export function addXP(st, xp) {
  const out = { xp, levels: [], costumes: [], dust: 0 };
  st.xp += xp;
  while (st.xp >= xpToNext(st.level)) {
    st.xp -= xpToNext(st.level);
    st.level++;
    out.levels.push(st.level);
    st.dust += 30; out.dust += 30;
    for (const [id, c] of Object.entries(COSTUMES)) {
      if (c.src === 'level' && c.lv === st.level && !st.owned.includes(id)) { st.owned.push(id); out.costumes.push(id); }
    }
  }
  return out;
}

// ------------------------------------------------------------------ 숙련도
/**
 * score: 0~1 (정답 1, 하늘 미션은 오차에 따라 부분 점수)
 * 정답이면 난이도 상한(DIFF_CEIL)을 향해 다가가고, 오답이면 조금 깎인다.
 */
export function updateMastery(st, skill, d, score) {
  const before = st.mastery[skill] || 0;
  let m = before;
  const ceil = DIFF_CEIL[d] || 60;
  if (score >= 0.5) {
    if (m < ceil) m += Math.max(1, (ceil - m) * GAIN_RATE * score);
    m = Math.min(m, Math.max(ceil, before));
  } else {
    m = Math.max(0, m - LOSS[d] * (1 - score));
  }
  st.mastery[skill] = Math.round(m * 10) / 10;
  st.practiced[skill] = Date.now();
  return st.mastery[skill] - before;
}
/** 7일 넘게 연습하지 않은 개념 (복습 알림) */
export function staleSkills(st) {
  const now = Date.now(), unlocked = unlockedSkills(st);
  return [...unlocked].filter((k) => st.practiced[k] && now - st.practiced[k] > 7 * 864e5);
}

// ------------------------------------------------------------------ 장비·개념 해금
export function unlockedSkills(st) {
  const s = new Set();
  for (const e of EQUIPMENT) if (st.equipment.includes(e.id)) e.skills.forEach((k) => s.add(k));
  if (st.equipment.includes('e8')) SKILL_KEYS.forEach((k) => s.add(k));
  return s;
}
export function equipmentStatus(st, eq) {
  const idx = EQUIPMENT.findIndex((e) => e.id === eq.id);
  if (st.equipment.includes(eq.id)) return { state: 'owned' };
  const prev = EQUIPMENT[idx - 1];
  if (prev && !st.equipment.includes(prev.id)) return { state: 'locked', why: `먼저 ${josa(prev.ko, '을', '를')} 갖추세요` };
  if (st.tier < eq.tier) return { state: 'locked', why: `${TIERS[eq.tier].ko} 티어 이상 필요` };
  if (st.dust < eq.cost) return { state: 'poor', why: `별가루 ${eq.cost - st.dust} 부족` };
  return { state: 'buyable' };
}
export function buyEquipment(st, eq) {
  if (equipmentStatus(st, eq).state !== 'buyable') return false;
  st.dust -= eq.cost;
  st.equipment.push(eq.id);
  st.board = null; // 새 개념의 의뢰가 들어오도록 게시판을 새로 만든다
  return true;
}

// ------------------------------------------------------------------ 손님(천문학자)
export function mentorStatus(st, id) {
  const eq = EQUIPMENT.find((e) => e.mentor === id);
  if (!eq || !st.equipment.includes(eq.id)) return 'away';
  return st.mentors[id] || 'arrived'; // arrived → met(강의 들음) → done(도전 통과)
}
export function grantMentorCostume(st, id) {
  const got = [];
  for (const cid of Object.values(MENTORS[id].costume)) {
    if (cid && !st.owned.includes(cid)) { st.owned.push(cid); got.push(cid); }
  }
  st.mentors[id] = 'done';
  return got;
}

// ------------------------------------------------------------------ 티어
/** 다음 티어까지의 조건과 진행률, 현재 단계(Ⅲ/Ⅱ/Ⅰ) */
export function tierProgress(st) {
  const next = TIERS[st.tier + 1];
  if (!next) return { max: true, frac: 1, division: 2, reqs: [], eligible: false };
  const unlocked = unlockedSkills(st);
  const reqs = Object.entries(next.req).map(([k, need]) => ({ skill: k, need, cur: st.mastery[k] || 0, ok: (st.mastery[k] || 0) >= need, locked: !unlocked.has(k) }));
  const frac = reqs.reduce((s, r) => s + Math.min(1, r.cur / r.need), 0) / reqs.length;
  const eligible = reqs.every((r) => r.ok);
  const division = eligible || frac >= 0.85 ? 2 : frac >= 0.5 ? 1 : 0;
  return { max: false, next, frac, reqs, eligible, division };
}
export function tierLabel(st) {
  const t = TIERS[st.tier], p = tierProgress(st);
  return p.max ? `${t.icon} ${t.ko}` : `${t.icon} ${t.ko} ${['Ⅲ', 'Ⅱ', 'Ⅰ'][p.division]}`;
}
export function promote(st) { st.tier = Math.min(TIERS.length - 1, st.tier + 1); st.board = null; st.examLock = 0; }

// ------------------------------------------------------------------ 연속 학습
export function touchStreak(st) {
  const t = todayStr();
  if (st.streak.last === t) return false;
  const y = new Date(); y.setDate(y.getDate() - 1);
  st.streak.count = st.streak.last === todayStr(y) ? st.streak.count + 1 : 1;
  st.streak.last = t;
  return true;
}

export function pushLog(st, text) {
  st.log.push({ t: Date.now(), text });
  if (st.log.length > 60) st.log.splice(0, st.log.length - 60);
}
