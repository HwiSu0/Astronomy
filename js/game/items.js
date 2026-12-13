// =====================================================================
//  items.js — 문제 은행 (개념·난이도 태그), 의뢰·승급 시험·손님 도전 구성
//  문제 형식: mc(객관식) · num(계산) · date(날짜 예보) · sky(3D 하늘 미션)
// =====================================================================
import * as A from '../astro.js';
import { GENERATORS, QUIZ, parseAnswer, checkAnswer, fmtAns } from '../problems.js';
import { STARS } from '../stars.js';
import { SKILLS, SKILL_KEYS, CLIENTS, TIERS, MENTORS } from './data.js';
import { unlockedSkills, todayStr } from './state.js';

// ------------------------------------------------------------------ 기존 문제 태그
const GEN_TAGS = {
  culm: ['diurnal', 1], polar: ['celestial', 1], circum: ['diurnal', 1], hourangle: ['equatorial', 1], untiltransit: ['equatorial', 1],
  annual: ['annual', 1], trail: ['diurnal', 1], sunnoon: ['annual', 1], synout: ['planets', 1], synin: ['planets', 1], synrev: ['planets', 2],
  elong: ['planets', 1], k3: ['kepler', 1], synmonth: ['moon', 1], moontransit: ['moon', 1], moonage: ['moon', 1],
  moonpar: ['moon', 2], eclyear: ['moon', 3], saros: ['moon', 3], totalcond: ['moon', 2],
  daylen: ['sphtrig', 2], riseaz: ['sphtrig', 2], alt: ['sphtrig', 2], az: ['sphtrig', 3], sundec: ['eclgal', 2], primev: ['sphtrig', 3],
  lst: ['equatorial', 2], solday: ['annual', 2], retrorate: ['planets', 3], retrodur: ['planets', 3], visviva: ['kepler', 2], outerA: ['planets', 2], prec: ['eclgal', 2],
};
const QUIZ_TAGS = [
  ['celestial', 1], ['equatorial', 1], ['equatorial', 1], ['equatorial', 1], ['diurnal', 1], ['diurnal', 1], ['diurnal', 1], ['annual', 1], ['annual', 1], ['annual', 1],
  ['annual', 1], ['annual', 1], ['planets', 1], ['planets', 1], ['planets', 1], ['planets', 1], ['planets', 1], ['kepler', 1], ['kepler', 1], ['planets', 1],
  ['moon', 1], ['moon', 1], ['moon', 1], ['moon', 1], ['moon', 1], ['moon', 1], ['moon', 2], ['moon', 3], ['moon', 2], ['moon', 2], ['moon', 2],
  ['eclgal', 2], ['eclgal', 2], ['eclgal', 2], ['sphtrig', 2], ['sphtrig', 2], ['equatorial', 3], ['diurnal', 2], ['kepler', 2], ['planets', 3], ['sphtrig', 3], ['annual', 3], ['planets', 2],
];

// ------------------------------------------------------------------ 추가 객관식 (천구·지평좌표 중심)
const R = (a, b, step = 1) => +(a + step * Math.floor(Math.random() * (Math.floor((b - a) / step + 1e-9) + 1))).toFixed(6);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const hm = (h) => { const t = Math.round(A.norm24(h) * 60) % 1440; return `${Math.floor(t / 60)}h ${String(t % 60).padStart(2, '0')}m`; };

const MC_EXTRA = [
  { sk: 'celestial', d: 1, q: '천정에서 지평선까지의 각거리는?', o: ['45°', '90°', '180°', '관측자의 위도와 같다'], a: 1, e: '지평선은 천정에서 정확히 90° 떨어진 대원이다.' },
  { sk: 'celestial', d: 1, q: '자오선이 지평선과 만나는 두 점은?', o: ['동점과 서점', '북점과 남점', '천정과 천저', '춘분점과 추분점'], a: 1, e: '자오선은 천구 북극·천정·천구 남극·천저를 지나며 지평선과 북점·남점에서 만난다. 동점·서점을 지나는 수직권은 묘유선.' },
  { sk: 'celestial', d: 1, q: '극지방을 제외한 모든 곳에서 천구의 적도가 지평선과 만나는 점은?', o: ['북점과 남점', '동점과 서점', '천정', '위도에 따라 다르다'], a: 1, e: '천구의 적도와 지평선은 둘 다 대원이고, 두 면의 교선은 동서 방향이다. 그래서 적위 0°인 천체는 어디서나 정동에서 떠서 정서로 진다.' },
  { sk: 'celestial', d: 1, q: '다음 중 대원(great circle)이 아닌 것은?', o: ['지평선', '천구의 적도', '적위 +30°인 별의 일주권', '자오선'], a: 2, e: '일주권(적위선)은 천구의 중심을 지나지 않는 평면이 만드는 소원이다. 적위 0°일 때만 대원(천구의 적도)이 된다.' },
  { sk: 'celestial', d: 1, q: '천구의 극과 천체를 지나는 대원을 무엇이라 하는가?', o: ['수직권', '시간권', '일주권', '묘유선'], a: 1, e: '시간권. 시간각과 적경은 천구의 적도를 따라 이 시간권까지 잰다. 수직권은 천정과 천체를 지난다.' },
  { sk: 'celestial', d: 2, q: '북위 φ인 곳에서 천구의 적도면과 지평면이 이루는 각은?', o: ['φ', '90° − φ', '23.4°', '90°'], a: 1, e: '천구의 적도는 남쪽 자오선에서 고도 90° − φ로 가장 높다. 두 면은 동서선을 공유하므로 사이각이 90° − φ.' },
  { sk: 'celestial', d: 2, q: '적도(φ = 0°)에 선 관측자에게 천구 북극은 어디에 있는가?', o: ['천정', '북점', '고도 23.4°', '지평선 아래'], a: 1, e: 'h_P = φ = 0° 이므로 천구 북극은 북점에 있다. 천구의 적도는 천정을 지난다.' },
  { sk: 'celestial', d: 3, q: '북위 37.5°에서 춘분점이 동쪽 지평선에서 떠오르는 순간, 황도와 지평선이 이루는 각은 약 얼마인가?', o: ['약 29°', '약 52.5°', '약 76°', '약 90°'], a: 0, e: '천구의 적도는 지평선과 90° − φ = 52.5°로 만난다. 춘분점이 뜰 때 지평선 위에 있는 황도는 적도 남쪽 부분이므로 각은 52.5° − 23.4° ≈ 29°로 가장 작다(추분점이 뜰 때는 52.5° + 23.4° ≈ 76°). 그래서 가을 저녁 보름 무렵 달이 비슷한 시각에 며칠 연속 뜬다.' },
  { sk: 'horizon', d: 1, q: '방위각(북점 기준, 시계 방향) 270°는 어느 방향인가?', o: ['북', '동', '남', '서'], a: 3, e: '북 0°, 동 90°, 남 180°, 서 270°.' },
  { sk: 'horizon', d: 1, q: '고도가 −10°인 별은?', o: ['천정 근처에 있다', '지평선 아래에 있어 보이지 않는다', '북쪽 하늘에 있다', '남중하고 있다'], a: 1, e: '고도는 지평선에서 위쪽을 +로 잰다. 음수면 지평선 아래.' },
  { sk: 'horizon', d: 1, q: '지평좌표계의 가장 큰 단점은?', o: ['계산이 어렵다', '같은 천체의 좌표가 관측 장소와 시각에 따라 변한다', '극지방에서 쓸 수 없다', '적도에서만 쓸 수 있다'], a: 1, e: '고도·방위각은 관측자 기준이라 쓰기 쉽지만 일주 운동으로 계속 변한다. 그래서 천체 목록에는 적도좌표를 쓴다.' },
  { sk: 'horizon', d: 2, q: '남점을 기준으로 서쪽(시계 방향)으로 잰 방위각이 60°인 천체를, 북점 기준 방위각으로 나타내면?', o: ['60°', '120°', '240°', '300°'], a: 2, e: '남점 기준 각에 180°를 더한다: 60° + 180° = 240° (남서쪽).' },
  { sk: 'horizon', d: 2, q: '어떤 별의 천정 거리가 20°이고 정남쪽에 있다. 위도 40°N이라면 이 별의 적위는?', o: ['+20°', '+40°', '+60°', '−20°'], a: 0, e: '남쪽 자오선 위: h = 70° = 90° − (φ − δ) → δ = φ − 20° = +20°.' },
  { sk: 'equatorial', d: 2, q: '적경이 같고 적위만 다른 두 별은 어떻게 움직이는가?', o: ['동시에 남중한다', '동시에 뜬다', '동시에 진다', '같은 고도로 남중한다'], a: 0, e: '남중 조건은 H = 0 ⇔ LST = α. 적경이 같으면 같은 순간 남중한다. 뜨고 지는 시각은 적위에 따라 다르다.' },
  { sk: 'equatorial', d: 2, q: '오늘 밤 남중한 별이 한 달 뒤 같은 시각에는 어디에 있는가?', o: ['같은 자리', '자오선에서 동쪽으로 약 30°', '자오선에서 서쪽으로 약 30°', '지평선 아래'], a: 2, e: '같은 별은 매일 약 4분 일찍 남중한다. 30일이면 2시간 → 시간각 +2h = 서쪽으로 약 30°(적위에 따라 실제 각거리는 15°×2×cos δ).' },
  { sk: 'diurnal', d: 2, q: '남위 30°에서 남쪽 하늘의 별은 어떻게 도는가?', o: ['천구 남극을 중심으로 시계 방향', '천구 남극을 중심으로 시계 반대 방향', '왼쪽에서 오른쪽으로', '움직이지 않는다'], a: 0, e: '남반구에서는 남쪽 하늘의 천구 남극을 중심으로 시계 방향으로 돈다(북반구 북쪽 하늘의 거울상).' },
  { sk: 'diurnal', d: 3, q: '북위 60°에서 하짓날 해가 지평선 아래로 가장 깊이 내려갈 때의 고도는? (대기차 무시)', o: ['−6.6°', '0°', '−23.4°', '−30°'], a: 0, e: '하방 정중 고도 = |φ + δ| − 90° = 60° + 23.4° − 90° = −6.6°. 해가 −6°보다 조금 아래 → 밤새 시민 박명이 거의 이어지는 ‘백야’에 가깝다.' },
  { sk: 'sphtrig', d: 2, q: '구면 삼각형의 세 각의 합은?', o: ['정확히 180°', '180°보다 크다', '180°보다 작다', '90°'], a: 1, e: '구면 삼각형 내각의 합은 180°보다 크고 540°보다 작다. 넘치는 양(구과량)은 넓이에 비례한다.' },
  { sk: 'sphtrig', d: 3, q: '북위 φ에서 적위 δ(> φ)인 주극성의 방위각이 가장 크게 벌어질 때(최대 방위) 시차각 q는?', o: ['0°', '45°', '90°', '180°'], a: 2, e: '방위각이 극값일 때 일주권이 수직권에 접한다 → 천체에서 천정 방향과 천구 북극 방향이 직각, q = 90°. 이때 sin A = cos δ / cos φ.' },
  { sk: 'eclgal', d: 1, q: '황도 좌표계에서 태양의 황위는?', o: ['항상 0°', '±23.4° 사이에서 변한다', '항상 23.4°', '계절에 따라 0°~90°'], a: 0, e: '황도는 태양의 겉보기 경로이므로 태양의 황위는 늘 0°. 적위는 ±23.4° 사이에서 변한다.' },
  { sk: 'eclgal', d: 2, q: '은하 좌표계에서 은경 l = 0°, 은위 b = 0°인 방향은?', o: ['은하 북극', '궁수자리의 은하 중심', '백조자리', '춘분점'], a: 1, e: '은경은 궁수자리 방향의 은하 중심에서 0°로 시작한다.' },
];

// ------------------------------------------------------------------ 추가 계산 문제
const EXTRA_GEN = {
  zpole: { sk: 'celestial', d: 1, gen() {
    const phi = R(20, 70);
    return { q: `북위 ${phi}°인 곳에서 <b>천정과 천구 북극 사이의 각거리</b>는?`, ans: 90 - phi, unit: '°', tol: 0.5, kind: 'deg', sol: `천구 북극의 고도 = 위도 = ${phi}° → 천정 거리 = 90° − ${phi}° = <b>${90 - phi}°</b>. (천문 삼각형의 변 PZ = 90° − φ)` };
  } },
  zdist: { sk: 'horizon', d: 1, gen() {
    const h = R(10, 85);
    return { q: `고도 ${h}°인 별의 <b>천정 거리</b>는?`, ans: 90 - h, unit: '°', tol: 0.5, kind: 'deg', sol: `z = 90° − h = 90° − ${h}° = <b>${90 - h}°</b>` };
  } },
  shadow: { sk: 'horizon', d: 1, gen() {
    const h = pick([20, 30, 37, 45, 53, 60, 70]), L = pick([1, 1.5, 2, 3]);
    const s = L / A.tand(h);
    return { q: `태양의 고도가 ${h}°일 때 높이 ${L} m인 막대의 그림자 길이는 몇 m인가?`, ans: s, unit: 'm', tol: Math.max(0.02, s * 0.02), kind: 'num', sol: `tan h = 막대 높이 / 그림자 길이 → 그림자 = ${L} / tan ${h}° = <b>${s.toFixed(2)} m</b>` };
  } },
  twoculm: { sk: 'horizon', d: 2, gen() {
    const phi = R(30, 55), dec = R(Math.ceil(90 - phi) + 3, 85);
    const up = 90 - Math.abs(phi - dec), low = Math.abs(phi + dec) - 90;
    return { q: `북쪽 하늘의 어떤 주극성을 하루 동안 관측했더니 가장 높을 때 ${up.toFixed(0)}°, 가장 낮을 때 ${low.toFixed(0)}°였다. 이곳의 <b>위도</b>는?`, ans: (up + low) / 2, unit: '°', tol: 0.6, kind: 'deg',
      sol: `별은 천구 북극을 중심으로 원을 그리므로 천구 북극의 고도는 최고·최저 고도의 평균: (${up.toFixed(0)}° + ${low.toFixed(0)}°)/2 = <b>${((up + low) / 2).toFixed(1)}°</b> = 위도.<br>극거리 = (${up.toFixed(0)}° − ${low.toFixed(0)}°)/2 = ${((up - low) / 2).toFixed(1)}° → 적위 = 90° − ${((up - low) / 2).toFixed(1)}° = ${(90 - (up - low) / 2).toFixed(1)}°` };
  } },
  polerange: { sk: 'diurnal', d: 1, gen() {
    const a = R(20, 40), w = R(4, 30);
    return { q: `어떤 주극성의 고도가 하루 동안 ${a}°에서 ${a + 2 * w}° 사이로 변했다. 이 별의 <b>적위</b>는?`, ans: 90 - w, unit: '°', tol: 0.5, kind: 'deg',
      sol: `고도 변화 폭 = 2 × 극거리 → 극거리 = (${a + 2 * w}° − ${a}°)/2 = ${w}° → 적위 = 90° − ${w}° = <b>+${90 - w}°</b>. (위도는 두 값의 평균인 ${a + w}°)` };
  } },
  southcirc: { sk: 'diurnal', d: 2, gen() {
    const phi = R(20, 50);
    return { q: `남위 ${phi}°인 곳에서 <b>항상 지평선 위에 있는</b> 별이 되려면 적위가 몇 도 이하여야 하는가? (부호 포함)`, ans: -(90 - phi), unit: '°', tol: 0.5, kind: 'deg',
      sol: `남반구에서는 천구 남극이 고도 ${phi}°에 있다. 천구 남극에서 ${phi}° 이내(극거리 ≤ ${phi}°)인 별이 주극성 → δ ≤ −(90° − ${phi}°) = <b>−${90 - phi}°</b>` };
  } },
  sep: { sk: 'equatorial', d: 3, gen() {
    const pairs = [['Betelgeuse', 'Rigel'], ['Vega', 'Altair'], ['Vega', 'Deneb'], ['Dubhe', 'Polaris'], ['Sirius', 'Procyon'], ['Arcturus', 'Spica'], ['Castor', 'Pollux'], ['Antares', 'Shaula']];
    const [a, b] = pick(pairs).map((n) => STARS.find((s) => s.en === n));
    const d = A.angularDistance(a.ra, a.dec, b.ra, b.dec);
    return { q: `${a.ko}(α = ${A.fmtRA(a.ra, false)}, δ = ${A.fmtDMS(a.dec, true, false)})와 ${b.ko}(α = ${A.fmtRA(b.ra, false)}, δ = ${A.fmtDMS(b.dec, true, false)}) 사이의 <b>각거리</b>는?`, ans: d, unit: '°', tol: 0.3, kind: 'deg',
      sol: `구면 코사인 법칙: cos θ = sin δ₁ sin δ₂ + cos δ₁ cos δ₂ cos(α₁ − α₂)<br>Δα = ${A.norm180(a.ra - b.ra).toFixed(2)}° → cos θ = ${(A.sind(a.dec) * A.sind(b.dec) + A.cosd(a.dec) * A.cosd(b.dec) * A.cosd(a.ra - b.ra)).toFixed(5)} → θ = <b>${d.toFixed(2)}°</b>` };
  } },
  rasep: { sk: 'equatorial', d: 2, gen() {
    const dec = pick([0, 30, 45, 60, 70]), dm = pick([20, 40, 60, 80]);
    const da = (dm / 60) * 15, th = 2 * A.asind(A.cosd(dec) * A.sind(da / 2));
    return { q: `적위가 모두 ${dec >= 0 ? '+' : ''}${dec}°인 두 별의 적경이 ${dm}분(${dm}m) 차이 난다. 두 별 사이의 각거리는 약 몇 도인가?`, ans: th, unit: '°', tol: 0.15, kind: 'deg',
      sol: `적경 차 ${dm}m = ${da.toFixed(2)}°. 같은 적위의 일주권은 반지름이 cos δ배로 작다.<br>정확한 대원 거리: θ = 2 arcsin(cos δ · sin(Δα/2)) = <b>${th.toFixed(2)}°</b> (근사 ${da.toFixed(2)}° × cos ${dec}° = ${(da * A.cosd(dec)).toFixed(2)}°)` };
  } },
  eclhor: { sk: 'celestial', d: 3, gen() {
    const phi = R(25, 55), which = pick(['춘분점', '추분점']);
    const ans = which === '춘분점' ? 90 - phi - A.OBLIQUITY : 90 - phi + A.OBLIQUITY;
    return { q: `북위 ${phi}°에서 <b>${which}</b>이 동쪽 지평선에서 떠오르는 순간, 황도가 지평선과 이루는 각은?`, ans, unit: '°', tol: 0.5, kind: 'deg',
      sol: `천구의 적도는 동점에서 지평선과 90° − φ = ${90 - phi}°로 만난다. ${which === '춘분점' ? '춘분점이 뜰 때 그 위의 황도는 적도 남쪽 부분이므로 ε만큼 작아진다' : '추분점이 뜰 때 그 위의 황도는 적도 북쪽 부분이므로 ε만큼 커진다'}: ${90 - phi}° ${which === '춘분점' ? '−' : '+'} 23.44° = <b>${ans.toFixed(1)}°</b>` };
  } },
};

// ------------------------------------------------------------------ 날짜 예보 (실제 천체력)
function dateStr(jd) { return A.fmtDate(A.civilFromJD(jd, 9)); }
function lastOpposition(key, jd) {
  // 1일 간격으로 거슬러 가며 이각이 극대인 날을 찾는다
  let best = null, prev = A.geocentric(key, jd).elong, prev2 = null;
  for (let k = 1; k < 900; k++) {
    const e = A.geocentric(key, jd - k).elong;
    if (prev2 !== null && prev > e && prev >= prev2 && prev > 150) { best = jd - k + 1; break; }
    prev2 = prev; prev = e;
  }
  return best;
}
const DATE_GEN = {
  nextfull: { sk: 'moon', d: 2, gen() {
    const now = A.jdFromDate(new Date());
    const t0 = A.findMoonPhase(A.findMoonPhase(now, 0) - 32, 0); // 직전 삭
    const age = now - t0, tf = A.findMoonPhase(now, 180);
    return { q: `오늘(${dateStr(now)}) 달의 월령은 ${age.toFixed(1)}일이다. <b>다음 보름달(망)</b>은 며칠 무렵인가? (삭망월 29.53일, 날짜로 답하기)`, ansJD: tf, tolDays: 1.5,
      sol: `망은 삭 후 약 29.53/2 = 14.77일 무렵. 남은 날 ≈ ${age < 14.77 ? `14.77 − ${age.toFixed(1)}` : `29.53 − ${age.toFixed(1)} + 14.77`} = ${(((14.77 - age) % 29.53 + 29.53) % 29.53).toFixed(1)}일<br>실제 천체력으로 계산한 망: <b>${dateStr(tf)}</b> ${A.fmtHM(A.civilFromJD(tf, 9).hours)} KST (달의 공전 속도가 일정하지 않아 하루쯤 차이 날 수 있다)` };
  } },
  nextopp: { sk: 'planets', d: 2, gen() {
    const now = A.jdFromDate(new Date());
    const key = pick(['jupiter', 'saturn', 'mars']);
    const P = A.PLANETS[key].period, S = 1 / Math.abs(1 / P - 1 / 365.256);
    const last = lastOpposition(key, now);
    if (!last) return EXTRA_GEN.zpole.gen();
    let next = last + S; while (next < now) next += S;
    return { q: `${A.PLANETS[key].ko}은 ${dateStr(last)}에 <b>충</b>이었다. 공전 주기가 ${(P / 365.25).toFixed(2)}년일 때 그다음 충은 대략 언제인가? (날짜로 답하기)`, ansJD: next, tolDays: key === 'mars' ? 40 : 12,
      sol: `회합 주기 1/S = 1/E − 1/P → S = ${S.toFixed(1)}일<br>${dateStr(last)} + ${S.toFixed(0)}일 ≈ <b>${dateStr(next)}</b>${key === 'mars' ? '<br>(화성은 궤도 이심률이 커서 실제 충은 수십 일 어긋날 수 있다)' : ''}` };
  } },
};

// ------------------------------------------------------------------ 하늘 미션 사양
const SKY_MODES = {
  celestial: [{ mode: 'elem', d: 1 }, { mode: 'elem', d: 2 }, { mode: 'star', d: 2 }, { mode: 'star', d: 3 }],
  horizon: [{ mode: 'hor', d: 1 }, { mode: 'hor', d: 2 }, { mode: 'hor', d: 3 }],
  equatorial: [{ mode: 'eq', d: 1 }, { mode: 'eq', d: 2 }, { mode: 'read', d: 2 }, { mode: 'eq', d: 3 }, { mode: 'read', d: 3 }],
  diurnal: [{ mode: 'elem', d: 1 }],
  eclgal: [{ mode: 'elem', d: 3 }],
};

// ------------------------------------------------------------------ 문제 풀(pool)
// 케플러·궤도역학과 황도 좌표 보강 (올림피아드 대비)
Object.assign(EXTRA_GEN, {
  periaph: { sk: 'kepler', d: 1, gen() {
    const a = R(1.2, 6, 0.1), e = R(0.05, 0.6, 0.05), which = pick(['근일점', '원일점']);
    const ans = which === '근일점' ? a * (1 - e) : a * (1 + e);
    return { q: `궤도 긴반지름 ${a} AU, 이심률 ${e}인 소행성의 <b>${which} 거리</b>는 몇 AU인가?`, ans, unit: 'AU', tol: 0.005, kind: 'num',
      sol: `${which === '근일점' ? 'q = a(1 − e)' : 'Q = a(1 + e)'} = ${a} × ${which === '근일점' ? (1 - e).toFixed(2) : (1 + e).toFixed(2)} = <b>${ans.toFixed(3)} AU</b>` };
  } },
  vratio: { sk: 'kepler', d: 2, gen() {
    const e = R(0.05, 0.9, 0.05), r = (1 + e) / (1 - e);
    return { q: `이심률 ${e}인 궤도에서 <b>근일점 속력 ÷ 원일점 속력</b>은?`, ans: r, unit: '배', tol: r * 0.01, kind: 'num',
      sol: `면적 속도 일정(각운동량 보존): r·v⊥ 일정. 근·원일점에서는 속도가 반지름에 수직이므로 v<sub>q</sub>·q = v<sub>Q</sub>·Q<br>v<sub>q</sub>/v<sub>Q</sub> = Q/q = (1 + e)/(1 − e) = ${(1 + e).toFixed(2)}/${(1 - e).toFixed(2)} = <b>${r.toFixed(3)}</b>` };
  } },
  escape: { sk: 'kepler', d: 2, gen() {
    const r = pick([0.39, 0.72, 1, 1.52, 5.2]);
    const v = 29.78 * Math.sqrt(2 / r);
    return { q: `태양에서 ${r} AU 떨어진 곳에서 태양계를 벗어나는 데 필요한 <b>탈출 속력</b>은 몇 km/s인가? (1 AU에서 원 궤도 속력 29.78 km/s)`, ans: v, unit: 'km/s', tol: v * 0.01, kind: 'num',
      sol: `활력 방정식에서 a → ∞ 이면 v² = 2GM/r → v<sub>esc</sub> = √2 · v<sub>c</sub>, v<sub>c</sub> = 29.78/√r<br>v<sub>esc</sub> = 29.78 × √(2/${r}) = <b>${v.toFixed(1)} km/s</b>` };
  } },
  mass: { sk: 'kepler', d: 3, gen() {
    const sats = [['목성', '이오', 421700, 1.769, 9.546e-4], ['목성', '칼리스토', 1882700, 16.689, 9.546e-4], ['토성', '타이탄', 1221870, 15.945, 2.858e-4], ['지구', '달', 384400, 27.322, 3.04e-6]];
    const [planet, moon, akm, Pd] = pick(sats);
    const a = akm / 1.495978707e8, P = Pd / 365.25, M = Math.pow(a, 3) / (P * P);
    const ex = planet === '지구' ? 6 : 4, sc = Math.pow(10, ex), sup = ex === 6 ? '⁻⁶' : '⁻⁴';
    return { q: `${planet}의 위성 ${moon}은 궤도 긴반지름 ${akm.toLocaleString()} km, 공전 주기 ${Pd}일로 돈다. 위성의 질량을 무시할 때 ${planet}의 질량은 태양 질량의 몇 ×10${sup}배인가? (1 AU = 1.496×10⁸ km, 1년 = 365.25일)`, ans: M * sc, unit: `×10${sup} M☉`, tol: M * sc * 0.02, kind: 'num',
      sol: `케플러 제3법칙의 일반형 P² = a³/(M + m) (년, AU, 태양 질량)<br>a = ${a.toExponential(4)} AU, P = ${P.toExponential(4)}년<br>M ≈ a³/P² = ${M.toExponential(3)} M☉ = <b>${(M * sc).toFixed(3)} ×10${sup} M☉</b>${planet === '지구' ? ' (달의 질량이 지구의 1/81이라 실제로는 M + m을 구한 셈)' : ''}` };
  } },
  keplereq: { sk: 'kepler', d: 3, gen() {
    const e = R(0.1, 0.6, 0.05), E = R(20, 160, 5);
    const M = (E * A.DEG - e * Math.sin(E * A.DEG)) * A.RAD;
    return { q: `이심률 ${e}인 궤도에서 이심 근점 이각 E = ${E}°일 때 <b>평균 근점 이각 M</b>은 몇 도인가?`, ans: M, unit: '°', tol: 0.3, kind: 'deg',
      sol: `케플러 방정식 M = E − e sin E (라디안)<br>= ${(E * A.DEG).toFixed(4)} − ${e} × sin ${E}° = ${(E * A.DEG - e * Math.sin(E * A.DEG)).toFixed(4)} rad = <b>${M.toFixed(2)}°</b><br>(M은 근일점 통과 후 경과 시간에 비례: t = M/360° × P)` };
  } },
  ecllat: { sk: 'eclgal', d: 3, gen() {
    const name = pick(['Regulus', 'Spica', 'Aldebaran', 'Antares', 'Pollux', 'Sirius', 'Vega']);
    const s = STARS.find((x) => x.en === name);
    const b = A.eqToEcl(s.ra, s.dec).lat;
    return { q: `${s.ko}(α = ${A.fmtRA(s.ra, false)}, δ = ${A.fmtDMS(s.dec, true, false)})의 <b>황위</b>는 몇 도인가? (ε = 23.44°, 부호 포함)`, ans: b, unit: '°', tol: 0.3, kind: 'deg',
      sol: `sin β = sin δ cos ε − cos δ sin ε sin α<br>= sin(${s.dec.toFixed(2)}°)·cos 23.44° − cos(${s.dec.toFixed(2)}°)·sin 23.44°·sin ${s.ra.toFixed(2)}° = ${A.sind(b).toFixed(4)}<br>β = <b>${b >= 0 ? '+' : ''}${b.toFixed(2)}°</b>${Math.abs(b) < 6 ? ' — 황도 근처라 달과 행성이 가까이 지나간다(엄폐가 일어날 수 있다)' : ''}` };
  } },
});

export const POOL = Object.fromEntries(SKILL_KEYS.map((k) => [k, []]));
for (const [id, [sk, d]] of Object.entries(GEN_TAGS)) POOL[sk].push({ t: 'num', id, d });
QUIZ.forEach((q, i) => { const [sk, d] = QUIZ_TAGS[i]; POOL[sk].push({ t: 'mc', src: 'quiz', i, d }); });
MC_EXTRA.forEach((q, i) => POOL[q.sk].push({ t: 'mc', src: 'extra', i, d: q.d }));
for (const [id, g] of Object.entries(EXTRA_GEN)) POOL[g.sk].push({ t: 'num', id, d: g.d, extra: true });
for (const [id, g] of Object.entries(DATE_GEN)) POOL[g.sk].push({ t: 'date', id, d: g.d });
for (const [sk, list] of Object.entries(SKY_MODES)) for (const s of list) POOL[sk].push({ t: 'sky', ...s });

/** 사양 → 실제 문제 객체 */
export function materialize(spec, skill) {
  const base = { skill, d: spec.d, t: spec.t };
  if (spec.t === 'mc') {
    const src = spec.src === 'quiz' ? QUIZ[spec.i] : MC_EXTRA[spec.i];
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    return { ...base, q: src.q, options: order.map((k) => src.o[k]), answer: order.indexOf(src.a), explain: src.e };
  }
  if (spec.t === 'num') {
    const g = spec.extra ? EXTRA_GEN[spec.id] : GENERATORS.find((x) => x.id === spec.id);
    const p = g.gen();
    return { ...base, q: p.q, p };
  }
  if (spec.t === 'date') {
    const p = DATE_GEN[spec.id].gen();
    if (!p.ansJD) return { ...base, t: 'num', q: p.q, p };
    return { ...base, q: p.q, p };
  }
  return { ...base, mode: spec.mode };
}
export function gradeNum(item, input) {
  const v = parseAnswer(input, item.p.kind);
  if (!Number.isFinite(v)) return null;
  return { ok: checkAnswer(item.p, v), shown: fmtAns(item.p) };
}
export function gradeDate(item, input) {
  const m = String(input).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return null;
  const jd = A.jdFromCivil(+m[1], +m[2], +m[3], 12, 9);
  return { ok: Math.abs(jd - item.p.ansJD) <= item.p.tolDays + 0.5, shown: dateStr(item.p.ansJD), diff: Math.round(jd - item.p.ansJD) };
}

// ------------------------------------------------------------------ 구성 도우미
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  let s = h >>> 0;
  return () => { s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) >>> 0; return ((s ^ (s >>> 14)) >>> 0) / 4294967296; };
}
export function diffFor(m) { return m < 38 ? 1 : m < 68 ? 2 : 3; }
/** skill에서 난이도 d 근처의 문제 n개를 고른다 (하늘 미션 1개 포함 시도) */
export function pickItems(skill, d, n, rnd = Math.random, wantSky = true) {
  // 그 난이도까지의 문제가 너무 적으면 한 단계씩 올려서 고른다
  let dd = d;
  while (dd < 3 && POOL[skill].filter((s) => s.d <= dd && s.t !== 'sky').length < n) dd++;
  const pool = POOL[skill].filter((s) => s.d <= dd);
  const top = pool.filter((s) => s.d === dd);
  const out = [];
  const sky = pool.filter((s) => s.t === 'sky');
  if (wantSky && sky.length && rnd() < 0.8) out.push(sky[Math.floor(rnd() * sky.length)]);
  const rest = pool.filter((s) => s.t !== 'sky');
  const used = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const src = (top.length && rnd() < 0.6 ? top.filter((s) => s.t !== 'sky') : rest);
    const list = src.length ? src : rest;
    const s = list[Math.floor(rnd() * list.length)];
    const key = `${s.t}:${s.id ?? s.i ?? s.mode}:${s.src || ''}`;
    if (used.has(key) && guard < 150) continue;
    used.add(key); out.push(s);
  }
  return out.map((s) => ({ ...s, skill }));
}

// ------------------------------------------------------------------ 오늘의 의뢰 게시판
export function makeBoard(st, extra = 0) {
  const date = todayStr();
  const rnd = seeded(`${date}|${st.equipment.join(',')}|${st.tier}|${extra}|${st.created}`);
  const skills = [...unlockedSkills(st)];
  const n = Math.min(6, 3 + skills.length);
  const weights = skills.map((k) => (100 - (st.mastery[k] || 0)) + 10 + (st.practiced[k] ? 0 : 25));
  const reqs = [];
  const usedClients = new Set(); // 같은 날 같은 의뢰인이 두 번 오지 않게
  for (let i = 0; i < n; i++) {
    const tot = weights.reduce((a, b) => a + b, 0);
    let r = rnd() * tot, j = 0;
    while (r > weights[j]) { r -= weights[j]; j++; }
    const skill = skills[Math.min(j, skills.length - 1)];
    weights[j] = Math.max(5, weights[j] * 0.45);
    let d = diffFor(st.mastery[skill] || 0);
    if (d < 3 && rnd() < 0.25) d++;
    if (d > 1 && rnd() < 0.2) d--;
    const fresh = CLIENTS[skill].filter((c) => !usedClients.has(c[1]));
    const pool = fresh.length ? fresh : CLIENTS[skill];
    const cl = pool[Math.floor(rnd() * pool.length)];
    usedClients.add(cl[1]);
    const items = pickItems(skill, d, d === 1 ? 3 : 4, rnd, true);
    reqs.push({
      id: `${date}-${extra}-${i}`, kind: 'daily', skill, d, icon: skill, client: cl[0], title: cl[1], items,
      reward: { xp: 0, dust: 10 + 10 * d }, status: 'open',
    });
  }
  return { date, extra, requests: reqs };
}
export function practiceRequest(st, skill) {
  const d = diffFor(st.mastery[skill] || 0);
  return { id: `practice-${Date.now()}`, kind: 'practice', skill, d, icon: skill, client: '자율 연습', title: `${SKILLS[skill].ko} 연습`, items: pickItems(skill, d, 4), reward: { dust: 5 + 5 * d }, status: 'open' };
}
export function examRequest(st) {
  const next = TIERS[st.tier + 1];
  const skills = Object.keys(next.req).sort((a, b) => next.req[b] - next.req[a]);
  const d = st.tier <= 1 ? 1 : st.tier <= 3 ? 2 : st.tier <= 4 ? 2 + (Math.random() < 0.5 ? 1 : 0) : 3;
  const chosen = [];
  const pool = [...skills].sort(() => Math.random() - 0.5);
  while (chosen.length < 6) chosen.push(pool[chosen.length % pool.length]);
  const items = [];
  let skyDone = false;
  for (const sk of chosen) {
    const one = pickItems(sk, d, 1, Math.random, !skyDone)[0];
    if (one.t === 'sky') skyDone = true;
    items.push(one);
  }
  return { id: `exam-${Date.now()}`, kind: 'exam', skill: chosen[0], d, icon: next.icon, client: '천문 협회 심사위원회', title: `${next.ko} 승급 시험`, items, reward: { dust: 0 }, status: 'open', pass: 0.8 };
}
export function mentorRequest(id) {
  const m = MENTORS[id], c = m.challenge;
  const items = [];
  for (let i = 0; i < c.n; i++) items.push(pickItems(c.skills[i % c.skills.length], c.d, 1, Math.random, i === 0)[0]);
  return { id: `mentor-${id}-${Date.now()}`, kind: 'mentor', mentor: id, skill: c.skills[0], d: c.d, icon: 'mentor', client: m.ko, title: `${m.ko}의 도전`, items, reward: { dust: 0 }, status: 'open', pass: 0.75 };
}
export { dateStr };
