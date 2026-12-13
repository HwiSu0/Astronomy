// =====================================================================
//  main.js — 별지기 천문대 게임 화면
// =====================================================================
import * as D from './data.js';
const { josa } = D;
import * as S from './state.js';
import * as I from './items.js';
import { avatarSVG, mentorSVG, sceneSVG, structurePreview, costumeIcon } from './avatar.js';
import { startSky, stopSky } from './sky.js';
import { icon, hasIcon } from './icons.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
let st = S.load();
let mission = null;   // 진행 중인 의뢰
let lastResult = null;
let draftLook = null; // 캐릭터 만들기 중인 외형

const save = () => S.save(st);
const go = (r) => { if (location.hash === '#' + r) render(); else location.hash = r; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stars = (d) => '★'.repeat(d) + '☆'.repeat(3 - d);
const skillChip = (k) => `<span class="chip" style="--c:${D.SKILLS[k].color}">${icon(D.SKILLS[k].icon)}${D.SKILLS[k].ko}</span>`;
// 의뢰의 아이콘 (옛 저장 자료의 이모지는 개념 아이콘으로 바꿔 보여 준다)
const reqIcon = (r) => icon(hasIcon(r.icon) ? r.icon : r.skill);
const reqColor = (r) => (r.kind === 'daily' || r.kind === 'practice' ? D.SKILLS[r.skill].color : 'var(--accent)');
const myAvatar = (opts) => avatarSVG(st.look, st.wear, opts);

// ------------------------------------------------------------------ 모달·토스트
let modalValues = {}; // 모달이 닫힐 때 그 안의 입력칸 값 (id → 값)
function modal(html, buttons = [{ label: '확인', primary: true }], cls = '') {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'gmodal-wrap';
    wrap.innerHTML = `<div class="gmodal ${cls}">${html}<div class="gmodal-btns">${buttons.map((b, i) => `<button class="gbtn ${b.primary ? 'primary' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      modalValues = Object.fromEntries($$('input[id], textarea[id]', wrap).map((x) => [x.id, x.value]));
      wrap.remove();
      resolve(+b.dataset.i);
    });
  });
}
function toast(text) {
  const t = document.createElement('div');
  t.className = 'gtoast';
  t.innerHTML = text;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2800);
}

// ------------------------------------------------------------------ 공통 틀
function hud() {
  const need = S.xpToNext(st.level), t = D.TIERS[st.tier];
  return `<header class="hud">
    <a class="hud-me" href="#home"><span class="hud-face">${myAvatar({ shadow: false })}</span>
      <span class="hud-name"><b>${esc(st.name)}</b><span style="color:${t.color}">${icon(t.icon)}${S.tierLabel(st)}</span></span></a>
    <div class="hud-lv"><span>Lv.${st.level}</span><div class="xpbar"><i style="width:${(100 * st.xp / need).toFixed(1)}%"></i></div><small>${st.xp} / ${need} XP</small></div>
    <div class="hud-pill dust" title="별가루: 의뢰를 해결하면 모이며 장비와 코스튬을 사는 데 쓴다">${icon('dust')}${st.dust}</div>
    <div class="hud-pill streak" title="연속 학습 일수">${icon('flame')}${st.streak.count}</div>
    <a class="hud-pill hud-btn" href="#settings" title="설정·백업" aria-label="설정·백업">${icon('gear')}</a>
  </header>`;
}
function nav(active) {
  const arrived = D.MENTOR_ORDER.some((id) => S.mentorStatus(st, id) === 'arrived');
  const buyable = D.EQUIPMENT.some((e) => S.equipmentStatus(st, e).state === 'buyable');
  const board = ensureBoard();
  const open = board.requests.filter((r) => r.status === 'open').length;
  const tp = S.tierProgress(st);
  const items = [
    ['home', 'home', '천문대'], ['board', 'board', '의뢰', open], ['mentors', 'mentor', '손님', arrived ? '!' : 0],
    ['shop', 'telescope', '장비', buyable ? '!' : 0], ['wardrobe', 'hanger', '옷장'], ['tiers', 'medal', '티어', tp.eligible && !st.examLock ? '!' : 0],
  ];
  return `<nav class="gnav">${items.map(([r, ic, t, b]) => `<a href="#${r}" class="${active === r ? 'on' : ''}">${icon(ic)}<span>${t}</span>${b ? `<i class="badge">${b}</i>` : ''}</a>`).join('')}</nav>`;
}
function page(active, body) {
  app.innerHTML = hud() + `<main class="screen screen-${active}">${body}</main>` + nav(active);
}
function ensureBoard() {
  if (!st.board || st.board.date !== S.todayStr()) { st.board = I.makeBoard(st); save(); }
  return st.board;
}

// ------------------------------------------------------------------ 라우터
function render() {
  if (location.hash !== '#mission') stopSky();
  if (!st) return renderCreate(true);
  const [r, arg] = location.hash.slice(1).split('/');
  switch (r || 'home') {
    case 'board': return renderBoard();
    case 'mission': return mission ? renderMission() : go('board');
    case 'result': return lastResult ? renderResult() : go('home');
    case 'mentors': return renderMentors();
    case 'mentor': return renderMentor(arg);
    case 'shop': return renderShop(arg);
    case 'wardrobe': return renderWardrobe(arg);
    case 'tiers': return renderTiers();
    case 'labs': return renderLabs();
    case 'settings': return renderSettings();
    case 'create': return renderCreate(false);
    default: return renderHome();
  }
}
window.addEventListener('hashchange', render);

// ------------------------------------------------------------------ 캐릭터 만들기
function lookEditor(look) {
  const sw = (key, list, label, fmt) => `<div class="look-row"><span>${label}</span><div class="look-opts">${list.map((v, i) => `<button class="look-opt ${look[key] === i ? 'on' : ''}" data-look="${key}" data-v="${i}" ${fmt ? '' : `style="background:${v}"`} title="${fmt ? fmt[i] : ''}">${fmt ? fmt[i] : ''}</button>`).join('')}</div></div>`;
  return sw('skin', D.LOOK.skin, '피부') + sw('hair', D.LOOK.hair, '머리 모양', D.LOOK.hairKo) + sw('hairColor', D.LOOK.hairColor, '머리 색') + sw('eyes', D.LOOK.eyes, '눈', ['동그란 눈', '웃는 눈']);
}
function renderCreate(first) {
  draftLook = draftLook || { ...(st ? st.look : D.STARTER_LOOK) };
  const wear = st ? st.wear : { hat: 'hat_none', outfit: 'outfit_hoodie', item: 'item_none', acc: 'acc_none' };
  app.innerHTML = `<main class="create">
    <div class="create-bg">${sceneSVG(['e0'])}</div>
    <div class="create-card">
      ${first ? `<h1 class="logo-title">별지기 <span>천문대</span></h1><p class="sub">천문학을 익히며 나만의 천문대를 키우고, 역사 속 천문학자들의 옷을 모으는 학습 게임</p>` : '<h2>모습 바꾸기</h2>'}
      <div class="create-grid">
        <div class="create-preview" id="cPrev">${avatarSVG(draftLook, wear)}</div>
        <div>
          <label class="field-l">이름<input id="cName" maxlength="12" value="${esc(st ? st.name : '')}" placeholder="별지기 이름 (12자 이내)"></label>
          ${lookEditor(draftLook)}
        </div>
      </div>
      <div class="row-btns">
        <button class="gbtn primary big" id="cGo">${first ? '천문대 열기' : '저장'}</button>
        ${first ? '<button class="gbtn" id="cImport">백업 코드로 이어하기</button>' : '<a class="gbtn" href="#settings">취소</a>'}
      </div>
    </div></main>`;
  $$('[data-look]').forEach((b) => b.addEventListener('click', () => {
    draftLook[b.dataset.look] = +b.dataset.v;
    $$(`[data-look="${b.dataset.look}"]`).forEach((x) => x.classList.toggle('on', x === b));
    $('#cPrev').innerHTML = avatarSVG(draftLook, wear);
  }));
  $('#cGo').addEventListener('click', async () => {
    const name = $('#cName').value.trim() || '별지기';
    if (first) {
      st = S.newState(name, draftLook);
      S.touchStreak(st);
      S.pushLog(st, '천문대를 열었다');
      save();
      draftLook = null;
      await modal(`<div class="mentor-arrive">${mentorSVG('hipparchus')}</div><h3>첫 손님이 찾아왔어요!</h3><p>뒷마당 맨눈 관측터에 <b>히파르코스</b>가 찾아왔습니다. 2천 년 전 별 목록을 만든 천문학자의 첫 강의를 들어 보세요.</p>`, [{ label: '강의 들으러 가기', primary: true }]);
      go('mentor/hipparchus');
    } else {
      st.name = name; st.look = { ...draftLook }; draftLook = null; save(); go('settings');
    }
  });
  if (first) $('#cImport').addEventListener('click', importFlow);
}
async function importFlow() {
  const i = await modal(`<h3>백업 코드로 이어하기</h3><p>다른 기기에서 복사한 백업 코드를 붙여 넣으세요.</p><textarea id="impCode" rows="5" placeholder="BJ1-…"></textarea>`, [{ label: '불러오기', primary: true }, { label: '취소' }]);
  if (i !== 0) return;
  try {
    st = S.importCode(modalValues.impCode || '');
    save(); draftLook = null; toast('불러왔어요!'); go('home');
  } catch (e) {
    await modal(`<h3>불러오지 못했어요</h3><p>${esc(e.message)}</p>`);
  }
}

// ------------------------------------------------------------------ 천문대 (홈)
const TIPS = [
  '북극성의 고도는 그곳의 위도와 거의 같아요. 서울에서는 약 37.5°!',
  '같은 별은 매일 약 4분씩 일찍 떠요. 한 달이면 2시간이에요.',
  '지금 남중하는 별의 적경이 바로 지금의 항성시예요.',
  '오리온자리 허리띠의 민타카는 거의 천구의 적도 위에 있어요.',
  '주먹을 쥐고 팔을 쭉 펴면 하늘에서 약 10°예요.',
  '보름달은 해의 반대편에 있어서 겨울에 높이, 여름에 낮게 떠요.',
  '화성의 충은 약 2년 2개월(780일)마다 돌아와요.',
  '붉은 손전등을 쓰면 어둠에 적응한 눈이 덜 부셔요.',
];
function goal() {
  const arrived = D.MENTOR_ORDER.find((id) => S.mentorStatus(st, id) === 'arrived');
  if (arrived) return `손님 <b>${D.MENTORS[arrived].ko}</b>${josa(D.MENTORS[arrived].ko, '이', '가').slice(-1)} 기다리고 있어요! <a href="#mentor/${arrived}">강의 듣기 →</a>`;
  const met = D.MENTOR_ORDER.find((id) => S.mentorStatus(st, id) === 'met');
  const tp = S.tierProgress(st);
  if (tp.eligible && !st.examLock) return `<b>${tp.next.ko}</b> 승급 시험을 볼 수 있어요! <a href="#tiers">도전하기 →</a>`;
  const buy = D.EQUIPMENT.find((e) => S.equipmentStatus(st, e).state === 'buyable');
  if (buy) return `별가루로 <b>${buy.ko}</b>${josa(buy.ko, '을', '를').slice(-1)} 들일 수 있어요. <a href="#shop">장비 보기 →</a>`;
  if (met) return `<b>${D.MENTORS[met].ko}</b>의 도전을 통과하면 코스튬을 받아요. <a href="#mentor/${met}">도전하기 →</a>`;
  if (!tp.max) {
    const weak = tp.reqs.filter((r) => !r.ok && !r.locked).sort((a, b) => a.cur / a.need - b.cur / b.need)[0];
    if (weak) return `다음 목표: <b>${D.SKILLS[weak.skill].ko}</b> 숙련도 ${weak.cur.toFixed(0)} / ${weak.need}. <a href="#board">의뢰 해결하기 →</a>`;
    const lockedReq = tp.reqs.find((r) => r.locked);
    if (lockedReq) return `다음 티어에는 <b>${D.SKILLS[lockedReq.skill].ko}</b>${josa(D.SKILLS[lockedReq.skill].ko, '이', '가').slice(-1)} 필요해요. 새 장비를 들여야 그 의뢰가 들어와요. <a href="#shop">장비 보기 →</a>`;
  }
  return TIPS[Math.floor(Math.random() * TIPS.length)];
}
function renderHome() {
  const board = ensureBoard();
  const open = board.requests.filter((r) => r.status === 'open').length;
  const tp = S.tierProgress(st);
  const stale = S.staleSkills(st);
  const owned = st.equipment.length;
  page('home', `
    <div class="scene-wrap">${sceneSVG(st.equipment)}
      <div class="scene-hero" title="${esc(st.name)}">${myAvatar()}</div>
      <div class="bubble">${goal()}</div>
      <div class="scene-tag">${esc(st.name)}의 천문대 · 장비 ${owned} / ${D.EQUIPMENT.length}</div>
    </div>
    <div class="home-grid">
      <a class="hcard" href="#board"><span class="hc-ic">${icon('board')}</span><b>오늘의 의뢰</b><small>${open ? `${open}건 남음` : '모두 해결! 추가 의뢰 받기'}</small></a>
      <a class="hcard" href="#tiers"><span class="hc-ic" style="color:${D.TIERS[st.tier].color}">${icon(D.TIERS[st.tier].icon)}</span><b>${S.tierLabel(st)}</b><small>${tp.max ? '최고 티어' : `${tp.next.ko}까지 ${(tp.frac * 100).toFixed(0)}%`}</small><span class="mini-bar"><i style="width:${(tp.frac * 100).toFixed(0)}%"></i></span></a>
      <a class="hcard" href="#mentors"><span class="hc-ic">${icon('mentor')}</span><b>손님 천문학자</b><small>${D.MENTOR_ORDER.filter((id) => S.mentorStatus(st, id) === 'done').length} / ${D.MENTOR_ORDER.length}명의 코스튬</small></a>
      <a class="hcard" href="#labs"><span class="hc-ic">${icon('telescope')}</span><b>관측소</b><small>3D 천구·행성·달·케플러 실험실</small></a>
      <a class="hcard" href="notes.html"><span class="hc-ic">${icon('book')}</span><b>도서관</b><small>개념 노트 (기본 + 올림피아드 심화)</small></a>
      ${stale.length ? `<a class="hcard warn" href="#tiers"><span class="hc-ic">${icon('clock')}</span><b>복습할 때예요</b><small>${stale.map((k) => D.SKILLS[k].ko).join(', ')} — 7일 넘게 안 풀었어요</small></a>` : ''}
    </div>`);
}

// ------------------------------------------------------------------ 의뢰 게시판
function reqCard(r) {
  const done = r.status === 'done';
  return `<button class="reqcard ${done ? 'done' : ''}" data-req="${r.id}" ${done ? 'disabled' : ''}>
    <span class="rq-ic" style="--c:${reqColor(r)}">${reqIcon(r)}</span>
    <span class="rq-main"><small>${esc(r.client)}</small><b>${esc(r.title)}</b><span class="rq-tags">${skillChip(r.skill)}<span class="diff">${stars(r.d)}</span><span class="cnt">${r.items.length}문제</span>${r.items.some((x) => x.t === 'sky') ? `<span class="cnt">${icon('sky')}하늘 미션</span>` : ''}</span></span>
    <span class="rq-rw">${done ? `<span class="got">${'★'.repeat(r.stars || 0) || '완료'}</span>` : `✦ ${r.reward.dust}`}</span>
  </button>`;
}
function renderBoard() {
  const board = ensureBoard();
  const tp = S.tierProgress(st);
  const allDone = board.requests.every((r) => r.status === 'done');
  page('board', `
    <div class="sec-head"><h2>${icon('board')}의뢰 게시판</h2><small>${board.date} · 약한 개념의 의뢰가 더 자주 들어와요</small></div>
    ${tp.eligible ? `<div class="exam-banner ${st.examLock ? 'lock' : ''}"><span class="eb-ic" style="color:${tp.next.color}">${icon(tp.next.icon)}</span><div><b>${tp.next.ko} 승급 시험</b><small>${st.examLock ? `의뢰 ${st.examLock}건을 더 해결하면 다시 도전할 수 있어요` : '조건을 모두 채웠어요! 6문제 중 80% 이상이면 합격'}</small></div>${st.examLock ? '' : '<button class="gbtn primary" id="examGo">도전</button>'}</div>` : ''}
    <div class="req-list">${board.requests.map(reqCard).join('')}</div>
    ${allDone ? '<div class="center"><button class="gbtn primary big" id="moreReq">추가 의뢰 받기</button></div>' : ''}
    <p class="hint center">의뢰를 해결하면 경험치(캐릭터 레벨)와 별가루를 받고, 문제의 개념 숙련도가 오릅니다. 어려운(★★★) 문제를 풀어야 숙련도가 끝까지 오릅니다.</p>`);
  $$('[data-req]').forEach((b) => b.addEventListener('click', () => startMission(board.requests.find((r) => r.id === b.dataset.req))));
  if ($('#moreReq')) $('#moreReq').addEventListener('click', () => {
    const nb = I.makeBoard(st, (board.extra || 0) + 1);
    board.requests.push(...nb.requests.slice(0, 3)); board.extra = nb.extra; save(); renderBoard();
  });
  if ($('#examGo')) $('#examGo').addEventListener('click', () => startMission(I.examRequest(st)));
}

// ------------------------------------------------------------------ 의뢰 진행
function startMission(req) {
  mission = { req, idx: 0, items: req.items.map((s) => I.materialize(s, s.skill)), results: [] };
  go('mission');
}
function renderMission() {
  const { req, idx, items, results } = mission;
  const item = items[idx];
  app.innerHTML = `<main class="mission ${item.t === 'sky' ? 'is-sky' : ''}">
    <div class="m-head"><button class="gbtn small" id="mQuit">${icon('close')}그만두기</button>
      <div class="m-title"><span style="color:${reqColor(req)}">${reqIcon(req)}</span><b>${esc(req.title)}</b> <small>${esc(req.client)}</small></div>
      <div class="m-dots">${items.map((_, i) => `<i class="${i < idx ? (results[i].score >= 0.5 ? 'ok' : 'no') : i === idx ? 'cur' : ''}"></i>`).join('')}</div></div>
    <div class="m-body" id="mBody"></div></main>`;
  $('#mQuit').addEventListener('click', async () => {
    const i = await modal('<h3>의뢰를 그만둘까요?</h3><p>지금까지 푼 문제의 숙련도와 경험치는 남지만 완료 보상은 받지 못해요.</p>', [{ label: '계속하기', primary: true }, { label: '그만두기' }]);
    if (i === 1) { mission = null; go(req.kind === 'mentor' ? `mentor/${req.mentor}` : req.kind === 'exam' ? 'tiers' : 'board'); }
  });
  const body = $('#mBody');
  const head = `<div class="q-meta">${skillChip(item.skill)}<span class="diff">${stars(item.d)}</span><span>${idx + 1} / ${items.length}</span></div>`;
  const nextBtn = () => `<button class="gbtn primary big" id="mNext">${idx + 1 < items.length ? '다음 문제 →' : '결과 보기'}</button>`;
  const after = (score, fbHtml, box) => {
    const delta = S.updateMastery(st, item.skill, item.d, score);
    const xp = Math.round((6 + 6 * item.d) * score);
    st.stats.answered++; if (score >= 0.5) st.stats.correct++;
    if (item.t === 'sky') { st.stats.skyN++; }
    results.push({ skill: item.skill, d: item.d, score, delta, xp });
    save();
    box.innerHTML = `<div class="fb ${score >= 0.99 ? 'good' : score >= 0.5 ? 'mid' : 'bad'}">${score >= 0.99 ? '정답! ' : score >= 0.5 ? '거의 맞았어요. ' : '아쉬워요. '}<span class="gain">+${xp} XP · ${D.SKILLS[item.skill].ko} ${delta >= 0 ? '+' : ''}${delta.toFixed(1)}</span><div class="fb-body">${fbHtml}</div></div>${nextBtn()}`;
    $('#mNext').addEventListener('click', () => { mission.idx++; if (mission.idx >= items.length) finishMission(); else renderMission(); });
    $('#mNext').focus();
  };

  if (item.t === 'mc') {
    body.innerHTML = `<div class="q-card">${head}<div class="q-text">${item.q}</div><div class="choices">${item.options.map((o, i) => `<button data-c="${i}">${'①②③④'[i]} ${o}</button>`).join('')}</div><div id="qfb"></div></div>`;
    $$('.choices button', body).forEach((b) => b.addEventListener('click', () => {
      if (body.dataset.done) return; body.dataset.done = 1;
      const ok = +b.dataset.c === item.answer;
      $$('.choices button', body).forEach((x) => { if (+x.dataset.c === item.answer) x.classList.add('correct'); });
      if (!ok) b.classList.add('wrong');
      after(ok ? 1 : 0, item.explain, $('#qfb'));
    }));
  } else if (item.t === 'num' || item.t === 'date') {
    const isDate = item.t === 'date';
    body.innerHTML = `<div class="q-card">${head}<div class="q-text">${item.q}</div>
      <div class="ans-row">${isDate ? '<input type="date" id="ans">' : `<input id="ans" autocomplete="off" placeholder="답 (예: 35.5 · 2h 30m · 20:30)"><span class="unit">${item.p.unit}</span>`}<button class="gbtn primary" id="ansGo">확인</button></div>
      <div id="qfb"></div></div>`;
    const submit = () => {
      if (body.dataset.done) return;
      const g = isDate ? I.gradeDate(item, $('#ans').value) : I.gradeNum(item, $('#ans').value);
      if (!g) { $('#ans').classList.add('shake'); setTimeout(() => $('#ans').classList.remove('shake'), 400); return; }
      body.dataset.done = 1;
      after(g.ok ? 1 : 0, `정답: <b>${g.shown}</b>${isDate && !g.ok ? ` (내 답과 ${Math.abs(g.diff)}일 차이)` : ''}<div class="sol">${item.p.sol}</div>`, $('#qfb'));
    };
    $('#ansGo').addEventListener('click', submit);
    $('#ans').addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    setTimeout(() => $('#ans') && $('#ans').focus(), 30);
  } else if (item.t === 'sky') {
    body.innerHTML = `<div class="sky-q"><div class="sky-stage" id="skyStage"><div class="sky-loading">하늘을 준비하는 중…</div></div>
      <div class="sky-panel">${head}<div class="q-text" id="skyPrompt"></div><div id="skyExtra"></div><div id="qfb"></div>
      <p class="hint">드래그: 둘러보기 · 휠/두 손가락: 확대 · 클릭: 답하기</p></div></div>`;
    startSky(item, { stage: $('#skyStage'), prompt: $('#skyPrompt'), extra: $('#skyExtra') }, ({ score, html }) => {
      $('#skyExtra').innerHTML = '';
      after(score, html, $('#qfb'));
    }).then(() => { const l = $('.sky-loading'); if (l) l.remove(); });
  }
}
async function finishMission() {
  stopSky();
  const { req, results } = mission;
  mission = null;
  const ratio = results.reduce((s, r) => s + r.score, 0) / results.length;
  const starsN = ratio >= 0.95 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
  let xp = results.reduce((s, r) => s + r.xp, 0) + 15 + (starsN === 3 ? 10 : 0);
  let dust = req.reward.dust + (starsN === 3 ? 10 : 0);
  const events = [];
  if (S.touchStreak(st)) { dust += 20; events.push({ type: 'streak' }); }
  let verdict = '';
  if (req.kind === 'exam') {
    st.stats.exams++;
    if (ratio >= req.pass) { S.promote(st); xp += 150; dust += 100; events.push({ type: 'tier' }); verdict = 'pass'; }
    else { st.examLock = 2; dust = 15; verdict = 'fail'; }
  } else if (req.kind === 'mentor') {
    if (ratio >= req.pass) { const got = S.grantMentorCostume(st, req.mentor); xp += 80; dust += 60; events.push({ type: 'mentor', id: req.mentor, got }); verdict = 'pass'; }
    else { verdict = 'fail'; dust = 5; }
  } else {
    st.stats.requests++;
    if (st.examLock > 0) st.examLock--;
    if (req.kind === 'daily') { const r = st.board.requests.find((x) => x.id === req.id); if (r) { r.status = 'done'; r.stars = starsN; } }
  }
  st.dust += dust;
  const lv = S.addXP(st, xp);
  S.pushLog(st, `${req.title} — ${'★'.repeat(starsN) || '도전'} (+${xp} XP)`);
  save();
  // 개념별 숙련도 변화 합치기
  const agg = {};
  for (const r of results) agg[r.skill] = (agg[r.skill] || 0) + r.delta;
  lastResult = { req, ratio, starsN, xp, dust, agg, verdict, lv, events };
  go('result');
  // 보상 팝업
  for (const e of events) {
    if (e.type === 'tier') {
      const t = D.TIERS[st.tier];
      await modal(`<div class="tier-up"><span class="big-ic" style="--c:${t.color}">${icon(t.icon)}</span><h2>${t.ko} 티어 승급!</h2><p>${t.en} — 천문 협회가 당신의 실력을 인정했습니다.</p>${D.EQUIPMENT.filter((e2) => e2.tier === st.tier).map((e2) => `<p class="hint">새로 들일 수 있는 장비: <b>${e2.ko}</b></p>`).join('')}</div>`, [{ label: '멋져요!', primary: true }], 'celebrate');
    }
    if (e.type === 'mentor') {
      const m = D.MENTORS[e.id];
      const wear = { ...st.wear, ...Object.fromEntries(Object.entries(m.costume).map(([k, v]) => [k, v])) };
      await modal(`<div class="mentor-arrive">${avatarSVG(st.look, wear)}</div><h3>${m.ko}의 코스튬을 받았어요!</h3><p>${e.got.map((c) => D.COSTUMES[c].ko).join(' · ') || '이미 가진 코스튬'}</p><p class="hint">옷장에서 입어 볼 수 있어요.</p>`, [{ label: '지금 입기', primary: true }, { label: '나중에' }], 'celebrate').then((i) => {
        if (i === 0) { st.wear = { ...wear, acc: st.wear.acc }; save(); render(); }
      });
    }
  }
  for (const L of lv.levels) {
    const cos = lv.costumes.filter((c) => D.COSTUMES[c].lv === L);
    await modal(`<div class="tier-up"><span class="big-ic">${icon('up')}</span><h2>레벨 ${L}!</h2><p>별가루 +30</p>${cos.map((c) => `<div class="cos-reward">${costumeIcon(c, D.COSTUMES[c].slot, st.look)}<b>${D.COSTUMES[c].ko}</b>${D.COSTUMES[c].note ? `<small>${D.COSTUMES[c].note}</small>` : ''}</div>`).join('')}</div>`, [{ label: '좋아요', primary: true }], 'celebrate');
  }
}
function renderResult() {
  const r = lastResult;
  const title = r.req.kind === 'exam' ? (r.verdict === 'pass' ? '승급 시험 합격!' : '승급 시험 불합격') : r.req.kind === 'mentor' ? (r.verdict === 'pass' ? '도전 성공!' : '도전 실패') : '의뢰 완료!';
  page('board', `<div class="result">
    <div class="res-head"><div class="res-av">${myAvatar()}</div><div><h2>${title}</h2><div class="res-stars">${[0, 1, 2].map((i) => `<span class="${i < r.starsN ? 'on' : ''}">★</span>`).join('')}</div><p>정답률 ${(r.ratio * 100).toFixed(0)}%</p></div></div>
    <div class="res-gains"><div><b>+${r.xp}</b><small>경험치</small></div><div><b>+${r.dust}</b><small>별가루</small></div>${r.events.some((e) => e.type === 'streak') ? `<div><b>${st.streak.count}일</b><small>연속 학습 (별가루 +20)</small></div>` : ''}</div>
    <h4>숙련도 변화</h4>
    <div class="res-skills">${Object.entries(r.agg).map(([k, dlt]) => `<div class="skillrow">${skillChip(k)}<div class="sbar"><i style="width:${st.mastery[k]}%;background:${D.SKILLS[k].color}"></i></div><b>${st.mastery[k].toFixed(0)}</b><span class="${dlt >= 0 ? 'up' : 'down'}">${dlt >= 0 ? '▲' : '▼'}${Math.abs(dlt).toFixed(1)}</span></div>`).join('')}</div>
    ${r.verdict === 'fail' && r.req.kind === 'exam' ? '<p class="fb bad">80% 이상이 필요해요. 의뢰 2건을 해결한 뒤 다시 도전할 수 있어요. 틀린 개념을 도서관에서 복습해 보세요.</p>' : ''}
    ${r.verdict === 'fail' && r.req.kind === 'mentor' ? `<p class="fb bad">${Math.round(r.req.pass * 100)}% 이상이 필요해요. 강의를 다시 듣고 언제든 재도전할 수 있어요.</p>` : ''}
    <div class="row-btns center"><a class="gbtn primary big" href="#${r.req.kind === 'mentor' ? 'mentor/' + r.req.mentor : r.req.kind === 'exam' ? 'tiers' : 'board'}">계속</a><a class="gbtn" href="#home">천문대로</a></div>
  </div>`);
}

// ------------------------------------------------------------------ 손님 (천문학자)
function renderMentors() {
  page('mentors', `<div class="sec-head"><h2>${icon('mentor')}손님 천문학자</h2><small>장비를 들이면 그 장비와 인연 있는 천문학자가 찾아와 강의를 하고, 도전을 통과하면 자신의 옷을 물려줍니다.</small></div>
    <div class="mentor-grid">${D.MENTOR_ORDER.map((id) => {
      const m = D.MENTORS[id], s = S.mentorStatus(st, id), eq = D.EQUIPMENT.find((e) => e.mentor === id);
      return `<a class="mcard ${s}" href="${s === 'away' ? '#shop' : '#mentor/' + id}"><div class="mc-av">${s === 'away' ? `<div class="silhouette">${mentorSVG(id)}</div>` : mentorSVG(id)}</div>
        <b>${s === 'away' ? '???' : m.ko}</b><small>${s === 'away' ? `${josa(eq.ko, '을', '를')} 들이면 찾아옴` : m.era}</small>
        <span class="mstate">${{ away: '아직 오지 않음', arrived: '새 손님!', met: '도전 대기', done: '코스튬 받음' }[s]}</span></a>`;
    }).join('')}</div>`);
}
function renderMentor(id) {
  const m = D.MENTORS[id];
  if (!m || S.mentorStatus(st, id) === 'away') return go('mentors');
  const s = S.mentorStatus(st, id);
  let step = 0;
  page('mentors', `<div class="mentor-page">
    <div class="mp-left"><div class="mp-av">${mentorSVG(id)}</div><h2>${m.ko}</h2><small>${m.era}</small><p class="bio">${m.bio}</p>
      <div class="mp-cos">${Object.values(m.costume).filter((c) => c && c !== 'hat_none').map((c) => `<span class="${st.owned.includes(c) ? 'own' : ''}">${icon(st.owned.includes(c) ? 'check' : 'hanger')}${D.COSTUMES[c].ko}</span>`).join('')}</div></div>
    <div class="mp-right">
      <div class="lesson" id="lesson"></div>
      <div class="row-btns" id="lessonBtns"></div>
    </div></div>`);
  const showStep = () => {
    $('#lesson').innerHTML = m.lesson.slice(0, step + 1).map((t, i) => `<div class="say ${i === step ? 'new' : ''}"><span class="who">${m.ko}</span>${t}</div>`).join('');
    const last = step >= m.lesson.length - 1;
    $('#lessonBtns').innerHTML = last
      ? `<button class="gbtn primary big" id="chGo">${s === 'done' ? '다시 도전하기' : `도전하기 (${m.challenge.n}문제, ${Math.round((m.challenge.n * 0.75 + 0.49))}개 이상 정답)`}</button><a class="gbtn" href="${m.lab}">${icon('telescope')}실험실에서 직접 보기</a>`
      : `<button class="gbtn primary big" id="lsNext">다음 →</button><button class="gbtn" id="lsAll">모두 보기</button>`;
    if (last && s === 'arrived') { st.mentors[id] = 'met'; save(); }
    if ($('#lsNext')) $('#lsNext').addEventListener('click', () => { step++; showStep(); });
    if ($('#lsAll')) $('#lsAll').addEventListener('click', () => { step = m.lesson.length - 1; showStep(); });
    if ($('#chGo')) $('#chGo').addEventListener('click', () => startMission(I.mentorRequest(id)));
    $('#lesson').lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  showStep();
}

// ------------------------------------------------------------------ 장비·상점
function renderShop(tab = 'equip') {
  const eqHtml = D.EQUIPMENT.map((e) => {
    const s = S.equipmentStatus(st, e);
    const m = D.MENTORS[e.mentor];
    return `<div class="eqcard ${s.state}"><div class="eq-pre">${structurePreview(e.id)}</div>
      <div class="eq-main"><b>${e.ko}</b><p>${e.desc}</p>
        <div class="eq-tags">${e.skills.map(skillChip).join('')}${e.id === 'e8' ? '<span class="chip" style="--c:var(--accent)">모든 개념 심화</span>' : ''}<span class="chip" style="--c:var(--muted)">${icon('mentor')}${m.ko}</span></div>
        <small class="why">${s.state === 'owned' ? '보유 중' : s.why || `${D.TIERS[e.tier].ko} 티어 이상`}</small></div>
      <div class="eq-buy">${s.state === 'owned' ? '' : `<button class="gbtn ${s.state === 'buyable' ? 'primary' : ''}" data-buy="${e.id}" ${s.state === 'buyable' ? '' : 'disabled'}>✦ ${e.cost}</button>`}</div></div>`;
  }).join('');
  const shopCos = Object.entries(D.COSTUMES).filter(([, c]) => c.src === 'shop');
  const cosHtml = `<div class="cos-grid">${shopCos.map(([id, c]) => {
    const own = st.owned.includes(id);
    return `<div class="cos-cell ${own ? 'own' : ''}"><div class="cos-ic">${costumeIcon(id, c.slot, st.look)}</div><b>${c.ko}</b><small>${D.SLOTS[c.slot]}${c.note ? ` · ${c.note}` : ''}</small>${own ? '<span class="got">보유</span>' : `<button class="gbtn small ${st.dust >= c.price ? 'primary' : ''}" data-cbuy="${id}" ${st.dust >= c.price ? '' : 'disabled'}>✦ ${c.price}</button>`}</div>`;
  }).join('')}</div>`;
  page('shop', `<div class="sec-head"><h2>${icon('telescope')}장비와 상점</h2><small>장비를 들이면 새 개념의 의뢰가 들어오고 손님이 찾아옵니다. 장비마다 필요한 티어가 있어요.</small></div>
    <div class="seg"><a href="#shop/equip" class="${tab === 'equip' ? 'on' : ''}">천문대 장비</a><a href="#shop/cos" class="${tab === 'cos' ? 'on' : ''}">코스튬 상점</a></div>
    ${tab === 'cos' ? cosHtml : `<div class="eq-list">${eqHtml}</div>`}`);
  $$('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    const e = D.EQUIPMENT.find((x) => x.id === b.dataset.buy);
    if (!S.buyEquipment(st, e)) return;
    S.pushLog(st, `${josa(e.ko, '을', '를')} 들였다`);
    save();
    renderShop(tab);
    await modal(`<div class="eq-pre big">${structurePreview(e.id)}</div><h3>${e.ko} 완공!</h3><p>새 의뢰: ${e.skills.map((k) => D.SKILLS[k].ko).join(', ') || '모든 개념의 올림피아드 의뢰'}</p><div class="mentor-arrive small">${mentorSVG(e.mentor)}</div><p><b>${D.MENTORS[e.mentor].ko}</b>${josa(D.MENTORS[e.mentor].ko, '이', '가').slice(-1)} 천문대를 찾아왔어요!</p>`, [{ label: '만나러 가기', primary: true }, { label: '나중에' }], 'celebrate').then((i) => { if (i === 0) go(`mentor/${e.mentor}`); });
  }));
  $$('[data-cbuy]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.cbuy, c = D.COSTUMES[id];
    if (st.dust < c.price || st.owned.includes(id)) return;
    st.dust -= c.price; st.owned.push(id); save();
    toast(`${josa(c.ko, '을', '를')} 샀어요! 옷장에서 입어 보세요.`);
    renderShop('cos');
  }));
}

// ------------------------------------------------------------------ 옷장
function sourceText(id, c) {
  if (c.src === 'level') return `레벨 ${c.lv} 보상`;
  if (c.src === 'shop') return `상점 ✦${c.price}`;
  if (c.src === 'mentor') { const m = Object.entries(D.MENTORS).find(([, mm]) => Object.values(mm.costume).includes(id)); return m ? `${m[1].ko}의 도전 보상` : '손님 보상'; }
  return '';
}
function renderWardrobe(slot = 'outfit') {
  if (!D.SLOTS[slot]) slot = 'outfit';
  const list = Object.entries(D.COSTUMES).filter(([, c]) => c.slot === slot);
  const ownedN = Object.keys(D.COSTUMES).filter((k) => st.owned.includes(k) && D.COSTUMES[k].src !== 'start').length;
  const total = Object.values(D.COSTUMES).filter((c) => c.src !== 'start').length;
  page('wardrobe', `<div class="sec-head"><h2>${icon('hanger')}옷장</h2><small>모은 코스튬 ${ownedN} / ${total}</small></div>
    <div class="wardrobe"><div class="wd-preview">${myAvatar()}</div>
    <div class="wd-right"><div class="seg">${Object.entries(D.SLOTS).map(([k, v]) => `<a href="#wardrobe/${k}" class="${k === slot ? 'on' : ''}">${v}</a>`).join('')}</div>
      <div class="cos-grid">${list.map(([id, c]) => {
        const own = st.owned.includes(id), on = st.wear[slot] === id;
        return `<button class="cos-cell ${own ? 'own' : 'locked'} ${on ? 'on' : ''}" data-wear="${id}" ${own ? '' : 'disabled'}><div class="cos-ic">${own ? costumeIcon(id, slot, st.look) : `<div class="silhouette">${costumeIcon(id, slot, st.look)}</div>`}</div><b>${c.ko}</b><small>${own ? (on ? '착용 중' : (c.note || '')) : sourceText(id, c)}</small></button>`;
      }).join('')}</div></div></div>`);
  $$('[data-wear]').forEach((b) => b.addEventListener('click', () => { st.wear[slot] = b.dataset.wear; save(); renderWardrobe(slot); }));
}

// ------------------------------------------------------------------ 티어·숙련도
function renderTiers() {
  const tp = S.tierProgress(st);
  const unlocked = S.unlockedSkills(st);
  const stale = new Set(S.staleSkills(st));
  const ladder = D.TIERS.map((t, i) => `<div class="tstep ${i < st.tier ? 'past' : i === st.tier ? 'cur' : ''}" style="--c:${t.color}">${icon(t.icon)}<b>${t.ko}</b>${i === st.tier && !tp.max ? `<small>${D.DIVISIONS[tp.division]}</small>` : ''}</div>`).join('<i class="tline"></i>');
  const reqs = tp.max ? '<p>최고 티어에 올랐어요! 은하급 별지기입니다.</p>' : `
    <div class="req-box"><div class="rb-head"><b style="color:${tp.next.color}">${icon(tp.next.icon)}<span>${tp.next.ko} 승급 조건</span></b><span>${(tp.frac * 100).toFixed(0)}%</span></div>
    ${tp.reqs.map((r) => `<div class="skillrow ${r.ok ? 'ok' : ''}">${skillChip(r.skill)}<div class="sbar"><i style="width:${Math.min(100, r.cur)}%;background:${D.SKILLS[r.skill].color}"></i><em style="left:${r.need}%"></em></div><b>${r.cur.toFixed(0)}/${r.need}</b>${r.locked ? `<span class="lock">${icon('lock')}장비 필요</span>` : r.ok ? '<span class="up">✓</span>' : ''}</div>`).join('')}
    <div class="center">${tp.eligible ? (st.examLock ? `<p class="hint">의뢰 ${st.examLock}건을 더 해결하면 재도전할 수 있어요.</p>` : '<button class="gbtn primary big" id="examGo">승급 시험 보기 (6문제, 80% 합격)</button>') : '<p class="hint">조건을 모두 채우면 승급 시험을 볼 수 있어요. 티어는 한번 오르면 내려가지 않아요.</p>'}</div></div>`;
  const acc = st.stats.answered ? (100 * st.stats.correct / st.stats.answered).toFixed(0) : '-';
  page('tiers', `<div class="sec-head"><h2>${icon('medal')}티어와 숙련도</h2><small>경험치는 노력, 티어는 실력! 숙련도는 정답이면 오르고 오답이면 조금 내려가며, 난이도가 높은 문제일수록 더 높이 올라갑니다 (★ 60 · ★★ 85 · ★★★ 100까지).</small></div>
    <div class="ladder">${ladder}</div>
    ${reqs}
    <h3>개념별 숙련도</h3>
    <div class="skill-list">${D.SKILL_KEYS.map((k) => {
      const sk = D.SKILLS[k], open = unlocked.has(k), eq = D.EQUIPMENT.find((e) => e.skills.includes(k));
      return `<div class="skillrow big ${open ? '' : 'locked'}">${skillChip(k)}<div class="sbar"><i style="width:${st.mastery[k]}%;background:${sk.color}"></i></div><b>${st.mastery[k].toFixed(0)}</b>
        <span class="sk-act">${open ? `<button class="gbtn small" data-prac="${k}">연습</button>${stale.has(k) ? `<span class="lock">${icon('clock')}복습</span>` : ''}` : `<span class="lock">${icon('lock')}${eq ? eq.ko : ''}</span>`}</span><small class="sk-desc">${sk.desc}</small></div>`;
    }).join('')}</div>
    <h3>기록</h3>
    <div class="stats"><div><b>${st.stats.answered}</b><small>푼 문제</small></div><div><b>${acc}%</b><small>정답률</small></div><div><b>${st.stats.requests}</b><small>해결한 의뢰</small></div><div><b>${st.stats.skyN}</b><small>하늘 미션</small></div><div><b>${st.streak.count}일</b><small>연속 학습</small></div></div>
    <div class="logbox">${(st.log || []).slice(-8).reverse().map((l) => `<div><small>${new Date(l.t).toLocaleDateString('ko-KR')}</small> ${esc(l.text)}</div>`).join('')}</div>`);
  if ($('#examGo')) $('#examGo').addEventListener('click', () => startMission(I.examRequest(st)));
  $$('[data-prac]').forEach((b) => b.addEventListener('click', () => startMission(I.practiceRequest(st, b.dataset.prac))));
}

// ------------------------------------------------------------------ 관측소 (기존 실험실)
function renderLabs() {
  const labs = [
    ['celestial.html', 'celestial', '천구·좌표계 실험실', '3D 천구에서 지평·적도·황도·은하 좌표계와 일주 운동, 천문 삼각형, 세차 운동 (학습 가이드 16단계)', 'e0'],
    ['planets.html', 'planets', '행성의 운동 실험실', '실제 궤도로 내합·외합·충·구, 역행 원리 그림, 회합 주기', 'e3'],
    ['moon.html', 'moon', '달의 운동 실험실', '위상과 월출 시각, 항성월·삭망월, 백도와 일식·월식 예보', 'e3'],
    ['kepler.html', 'kepler', '케플러 법칙 실험실', '면적 속도, 케플러 방정식, 활력 방정식, 조화 법칙', 'e5'],
    ['training.html', 'sky', '자유 훈련장', '점수 부담 없이 하늘에서 좌표 찾기·읽기, 계산 문제, 퀴즈를 마음껏', 'e0'],
    ['notes.html', 'book', '도서관 (개념 노트)', '천구부터 달의 운동까지, 기본 개념과 올림피아드 심화 정리', 'e0'],
  ];
  page('home', `<div class="sec-head"><h2>${icon('telescope')}관측소</h2><small>천문대의 실험 기구들입니다. 자유롭게 탐구할 수 있고, 손님 강의에서도 연결됩니다.</small></div>
    <div class="lab-list">${labs.map(([href, ic, t, d, eq]) => {
      const has = st.equipment.includes(eq);
      return `<a class="hcard lab ${has ? '' : 'dim'}" href="${href}"><span class="hc-ic">${icon(ic)}</span><b>${t}</b><small>${d}</small>${has ? '' : `<small class="lock">추천: ‘${D.EQUIPMENT.find((e) => e.id === eq).ko}’ 이후</small>`}</a>`;
    }).join('')}</div>`);
}

// ------------------------------------------------------------------ 설정·백업
function renderSettings() {
  page('home', `<div class="sec-head"><h2>${icon('gear')}설정과 백업</h2></div>
    <div class="set-grid">
      <div class="set-box"><h3>내 별지기</h3><div class="set-av">${myAvatar()}</div><p><b>${esc(st.name)}</b> · Lv.${st.level} · ${S.tierLabel(st)}</p><a class="gbtn" href="#create">이름·모습 바꾸기</a></div>
      <div class="set-box"><h3>백업 코드 만들기</h3><p class="hint">진행 상황은 이 브라우저에만 저장됩니다. 다른 기기로 옮기거나 혹시 모를 삭제에 대비해 코드를 복사해 두세요.</p>
        <textarea id="bkOut" rows="4" readonly></textarea><div class="row-btns"><button class="gbtn primary" id="bkMake">코드 만들기</button><button class="gbtn" id="bkCopy">복사</button></div></div>
      <div class="set-box"><h3>백업 코드로 불러오기</h3><p class="hint">불러오면 지금 기기의 진행 상황이 코드의 내용으로 바뀝니다.</p>
        <textarea id="bkIn" rows="4" placeholder="BJ1-…"></textarea><p class="err" id="bkErr"></p><button class="gbtn" id="bkLoad">불러오기</button></div>
      <div class="set-box danger"><h3>처음부터 다시</h3><p class="hint">모든 진행 상황이 지워집니다. 먼저 백업 코드를 만들어 두세요.</p><button class="gbtn" id="bkReset">초기화</button></div>
    </div>`);
  $('#bkMake').addEventListener('click', () => { $('#bkOut').value = S.exportCode(st); $('#bkOut').select(); });
  $('#bkCopy').addEventListener('click', async () => {
    if (!$('#bkOut').value) $('#bkOut').value = S.exportCode(st);
    try { await navigator.clipboard.writeText($('#bkOut').value); toast('백업 코드를 복사했어요'); } catch { $('#bkOut').select(); toast('코드를 선택했어요. Ctrl+C로 복사하세요'); }
  });
  $('#bkLoad').addEventListener('click', async () => {
    try {
      const ns = S.importCode($('#bkIn').value);
      const i = await modal(`<h3>불러올까요?</h3><p><b>${esc(ns.name)}</b> · Lv.${ns.level} · ${D.TIERS[ns.tier].ko}</p>`, [{ label: '불러오기', primary: true }, { label: '취소' }]);
      if (i === 0) { st = ns; save(); toast('불러왔어요!'); go('home'); }
    } catch (e) { $('#bkErr').textContent = e.message; }
  });
  $('#bkReset').addEventListener('click', async () => {
    const i = await modal('<h3>정말 초기화할까요?</h3><p>레벨, 티어, 코스튬, 장비가 모두 사라지고 되돌릴 수 없습니다.</p>', [{ label: '취소', primary: true }, { label: '초기화' }]);
    if (i === 1) { S.wipe(); st = null; location.hash = ''; render(); }
  });
}

// 개발용: 주소에 ?debug 가 있을 때만 콘솔에서 상태를 볼 수 있게 한다
if (new URLSearchParams(location.search).has('debug')) window.__game = { get st() { return st; }, get mission() { return mission; }, save, render };

render();
