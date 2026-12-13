// =====================================================================
//  sky.js — 3D 하늘 미션 (기존 SkyScene 엔진 재사용)
//  mode: hor(고도·방위각 지점 클릭) · eq(적경·적위 지점 클릭) · read(별 좌표 읽기)
//        elem(천구 요소 찾기) · star(별 찾기)
// =====================================================================
import * as A from '../astro.js';
import { STARS } from '../stars.js';
import { josa } from './data.js';

const LAT = 37.5665, LON = 126.978, TZ = 9;
const TOL = { 1: 7, 2: 5, 3: 3.5 };
let scene = null, host = null;

async function ensureScene() {
  if (scene) return scene;
  const { SkyScene } = await import('../skyscene.js');
  host = document.createElement('div');
  host.className = 'sky game-sky';
  document.body.appendChild(host);
  scene = new SkyScene(host, {
    lat: LAT, lon: LON, tz: TZ, pickable: false,
    show: { shell: false, zenith: false, sun: false, planets: false, moon: false, starNames: true, constellations: true, ground: true, meridian: false, equator: false, poles: false },
  });
  scene.hideHud = true;
  scene.setView('observer');
  scene.on('click', (e) => current && current.onClick(e));
  return scene;
}
let current = null;

function randomNight() {
  for (let k = 0; k < 60; k++) {
    const jd = A.jdFromCivil(2026, 1, 1, 0, TZ) + Math.floor(Math.random() * 365) + (19.5 + Math.random() * 9) / 24;
    const s = A.sunPosition(jd);
    if (A.eqToHor(A.norm360(A.lstDeg(jd, LON) - s.ra), s.dec, LAT).alt < -15) return jd;
  }
  return A.jdFromCivil(2026, 12, 1, 22, TZ);
}
const R = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));
const altOf = (ra, dec, lst) => A.eqToHor(A.norm360(lst - ra), dec, LAT);
const BASE_OFF = { eqGrid: false, horGrid: false, equator: false, meridian: false, poles: false, ecliptic: false, eclPoints: false, galactic: false, galGrid: false, milkyway: false, primeVertical: false, rotationArrows: false, trails: false };

/**
 * 하늘 미션을 시작한다.
 * els: { stage: 3D를 넣을 요소, prompt: 문제 문구 요소, extra: 입력칸 요소 }
 * onDone({ score, err, html })
 */
export async function startSky(item, els, onDone) {
  const sky = await ensureScene();
  els.stage.appendChild(host);
  sky.paused = false;
  sky.setMarkers([]);
  sky.select(null);
  sky.setArcs({ hor: false, eq: false, ha: false, ecl: false, gal: false, circles: false });
  sky.hideSelName = true;
  sky.setLocation(LAT, LON, TZ);
  sky.setEpoch('date');
  sky.setJD(randomNight());
  sky.update();
  const d = item.d, mode = item.mode, lst = sky.lst;
  const c = A.civilFromJD(sky.jd, TZ);
  const when = `서울 · ${c.m}월 ${c.d}일 ${A.fmtHM(c.hours)} · 지방 항성시 <b>${A.fmtRA(lst, false)}</b>`;
  let target = null, prompt = '', show = { ...BASE_OFF, starNames: true, constellations: true }, look = [180, 40, 95], tol = TOL[d];

  if (mode === 'hor') {
    const alt = R(15, 75, 5), az = R(0, 355, 5), e = A.horToEq(alt, az, LAT);
    target = { ra: A.norm360(lst - e.ha), dec: e.dec, label: `고도 ${alt}°, 방위각 ${az}°` };
    prompt = `하늘에서 <b class="tgt">고도 ${alt}°, 방위각 ${az}°</b>인 곳을 클릭하세요. <span class="hint">(방위각: 북 0° → 동 90° → 남 180° → 서 270°)</span>`;
    show.horGrid = d === 1; show.starNames = d < 3;
    look = [d === 1 ? az : A.norm360(az + R(-60, 60)), 35, 100];
  } else if (mode === 'eq') {
    let ra, dec, h;
    for (let k = 0; k < 200; k++) {
      const e = A.horToEq(R(22, 72), R(0, 359), LAT);
      ra = Math.round(A.norm360(lst - e.ha) / 2.5) * 2.5; dec = Math.round(e.dec);
      h = altOf(ra, dec, lst); if (h.alt > 18 && h.alt < 78) break;
    }
    target = { ra, dec, label: `α ${A.fmtRA(ra, false)}, δ ${A.fmtDMS(dec, true, false)}` };
    prompt = `<b class="tgt">적경 ${A.fmtRA(ra, false)}, 적위 ${A.fmtDMS(dec, true, false)}</b>인 곳을 클릭하세요. <span class="hint">${when}</span>`;
    Object.assign(show, d === 1 ? { eqGrid: true, equator: true, meridian: true, poles: true } : d === 2 ? { equator: true, meridian: true, poles: true } : { starNames: false });
    look = [d === 1 ? h.az : 180, 38, 100];
  } else if (mode === 'read') {
    const cands = STARS.filter((s) => s.mag < (d >= 3 ? 2.6 : 1.8)).map((s) => ({ s, e: A.precess(s.ra, s.dec, sky.epoch) })).map((o) => ({ ...o, h: altOf(o.e.ra, o.e.dec, lst) })).filter((o) => o.h.alt > 20 && o.h.alt < 80);
    const o = cands[Math.floor(Math.random() * cands.length)];
    target = { ra: o.e.ra, dec: o.e.dec, star: o.s, label: o.s.ko };
    sky.select({ kind: 'star', id: o.s.id });
    prompt = `흰 고리 안의 별의 <b class="tgt">적경과 적위</b>를 어림해 입력하세요. <span class="hint">${when}</span>`;
    Object.assign(show, d <= 2 ? { equator: true, meridian: true, poles: true } : { starNames: false });
    look = [o.h.az, Math.min(60, o.h.alt + 5), 95];
    tol = d <= 2 ? 6 : 4;
    els.extra.innerHTML = `<div class="read-row"><label>적경 α <input id="skyRA" placeholder="예: 5 55 또는 5h55m"></label><label>적위 δ <input id="skyDec" placeholder="예: +7 24 또는 −16"></label><button class="gbtn primary" id="skySubmit">제출</button></div>`;
    els.extra.querySelector('#skySubmit').onclick = () => {
      const ra = A.parseRA(els.extra.querySelector('#skyRA').value), dec = A.parseDec(els.extra.querySelector('#skyDec').value);
      if (!Number.isFinite(ra) || !Number.isFinite(dec)) { els.extra.querySelector('#skyRA').focus(); return; }
      grade(ra, dec);
    };
  } else if (mode === 'elem') {
    const sunE = A.sunPosition(sky.jd);
    const gc = A.precess(A.GC.ra, A.GC.dec, sky.epoch), ngp = A.precess(A.NGP.ra, A.NGP.dec, sky.epoch);
    const lvl1 = [
      { name: '천구 북극', ...A.horToEq(LAT, 0, LAT) },
      { name: '천정', ...A.horToEq(90, 0, LAT) },
      { name: '천구의 적도가 자오선과 만나는 점 (남쪽)', ...A.horToEq(90 - LAT, 180, LAT) },
    ].map((o) => ({ name: o.name, ra: A.norm360(lst - o.ha), dec: o.dec }));
    const lvl2 = [
      { name: '춘분점', ra: 0, dec: 0 }, { name: '추분점', ra: 180, dec: 0 }, { name: '하지점', ra: 90, dec: 23.44 },
      { name: '황도 북극', ra: 270, dec: 66.56 }, { name: '은하 중심', ra: gc.ra, dec: gc.dec }, { name: '은하 북극', ra: ngp.ra, dec: ngp.dec },
    ].filter((o) => altOf(o.ra, o.dec, lst).alt > 12);
    const list = d === 1 ? lvl1 : d === 2 ? [...lvl1.slice(0, 1), ...lvl2.slice(0, 3)] : lvl2;
    const o = (list.length ? list : lvl1)[Math.floor(Math.random() * (list.length || lvl1.length))];
    target = { ra: o.ra, dec: o.dec, label: o.name };
    prompt = `하늘에서 <b class="tgt">${o.name}</b>${josa(o.name, '을', '를').slice(-1)} 찾아 클릭하세요. <span class="hint">${d >= 2 ? when : '서울(북위 37.6°)'}</span>`;
    show.starNames = d === 1;
    look = [d === 1 ? 180 : R(0, 359), 40, 110];
    if (o.name === '천정') look = [180, 70, 110];
    tol = d === 1 ? 6 : 5;
    void sunE;
  } else if (mode === 'star') {
    const cands = STARS.filter((s) => s.mag < (d >= 3 ? 2.2 : 1.4)).map((s) => ({ s, e: A.precess(s.ra, s.dec, sky.epoch) })).map((o) => ({ ...o, h: altOf(o.e.ra, o.e.dec, lst) })).filter((o) => o.h.alt > 18);
    const o = cands[Math.floor(Math.random() * cands.length)];
    target = { ra: o.e.ra, dec: o.e.dec, star: o.s, label: o.s.ko };
    prompt = `별 이름표 없이 <b class="tgt">${o.s.ko}</b> (${o.s.bayer})${josa(o.s.ko, '을', '를').slice(-1)} 찾아 클릭하세요. <span class="hint">${when}</span>`;
    show.starNames = false; show.constellations = d < 3;
    look = [R(0, 359), 40, 110];
    tol = 2.5;
  }
  sky.setShow(show);
  sky.lookAt(...look);
  els.prompt.innerHTML = prompt;
  let done = false;

  function grade(ra, dec) {
    if (done) return;
    done = true;
    const err = A.angularDistance(ra, dec, target.ra, target.dec);
    const score = err <= tol ? 1 : Math.max(0, 1 - (err - tol) / (2 * tol));
    sky.setMarkers([
      { ra: target.ra, dec: target.dec, color: '#ffcc4d', text: '정답' },
      { ra, dec, color: '#ff4081', text: '내 답' },
    ], { ra1: target.ra, dec1: target.dec, ra2: ra, dec2: dec });
    sky.setShow(mode === 'hor' ? { horGrid: true } : { eqGrid: true, equator: true, meridian: true });
    if (target.star) { sky.hideSelName = false; sky.setShow({ starNames: true }); }
    const H = A.norm360(lst - target.ra), th = altOf(target.ra, target.dec, lst);
    const html = `<b>각거리 오차 ${err.toFixed(1)}°</b> (허용 ${tol}°)<br>정답: ${target.label}${mode !== 'hor' ? ` — α ${A.fmtRA(target.ra, false)}, δ ${A.fmtDMS(target.dec, true, false)}` : ''}<br>` +
      `<span class="hint">정답 위치의 고도 ${th.alt.toFixed(0)}°, 방위각 ${th.az.toFixed(0)}°, 시간각 ${A.fmtRA(H, false)} (H = LST − α)</span>`;
    current = null;
    onDone({ score, err, html });
  }
  current = {
    onClick: ({ coords }) => { if (!coords || mode === 'read') return; grade(coords.ra, coords.dec); },
  };
}
export function stopSky() {
  current = null;
  if (scene) { scene.paused = true; scene.setMarkers([]); }
  if (host && host.parentNode !== document.body) document.body.appendChild(host);
}
