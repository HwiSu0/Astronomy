// =====================================================================
//  data.js — 별지기 천문대: 개념(숙련도), 티어, 장비, 손님(천문학자), 코스튬
// =====================================================================

/** 숙련도를 기록하는 개념 10가지 (icon: icons.js의 이름, color: 밝은 바탕용 진한 색) */
export const SKILLS = {
  celestial: { ko: '천구의 구조', icon: 'celestial', color: '#2648a8', desc: '천정·천저, 지평선, 천구의 극·적도, 자오선·묘유선, 대원과 소원' },
  horizon: { ko: '지평좌표', icon: 'horizon', color: '#1d8a50', desc: '고도·방위각, 천정 거리, 남중 고도' },
  equatorial: { ko: '적도좌표·항성시', icon: 'equatorial', color: '#cf3434', desc: '적경·적위, 시간각, 항성시 H = LST − α' },
  diurnal: { ko: '일주 운동과 위도', icon: 'diurnal', color: '#d4650c', desc: '방향별·위도별 일주 운동, 주극성·출몰 조건' },
  annual: { ko: '연주 운동과 시간', icon: 'annual', color: '#b07a00', desc: '황도, 태양의 적위 변화, 항성일·태양일, 시간 체계' },
  sphtrig: { ko: '구면삼각법·좌표 변환', icon: 'sphtrig', color: '#0b7fb0', desc: '천문 삼각형, 출몰 시각·방위, 고도·방위각 계산' },
  moon: { ko: '달과 식', icon: 'moon', color: '#7d7468', desc: '위상, 월출, 항성월·삭망월, 일식·월식, 사로스' },
  planets: { ko: '행성의 운동', icon: 'planets', color: '#a8743c', desc: '위치 관계, 회합 주기, 순행·역행·유, 궤도 반지름' },
  kepler: { ko: '케플러 법칙·궤도', icon: 'kepler', color: '#23918f', desc: '타원 궤도, 면적 속도, 조화 법칙, 활력 방정식' },
  eclgal: { ko: '황도·은하좌표·세차', icon: 'eclgal', color: '#7a45c4', desc: '황경·황위, 은경·은위, 세차 운동' },
};
export const SKILL_KEYS = Object.keys(SKILLS);

/** 티어: 다음 티어로 오르려면 req의 숙련도를 모두 채우고 승급 시험에 합격해야 한다 */
export const TIERS = [
  { ko: '티끌', en: 'Dust', icon: 't_dust', color: '#72747f', req: null },
  { ko: '소행성', en: 'Asteroid', icon: 't_asteroid', color: '#8a6d4a', req: { celestial: 40, horizon: 40 } },
  { ko: '위성', en: 'Moon', icon: 't_moon', color: '#5a6478', req: { celestial: 50, horizon: 50, equatorial: 45, diurnal: 45 } },
  { ko: '행성', en: 'Planet', icon: 't_planet', color: '#0b7fb0', req: { celestial: 55, horizon: 55, equatorial: 55, diurnal: 55, annual: 45, moon: 40, planets: 35 } },
  { ko: '항성', en: 'Star', icon: 't_star', color: '#a86a00', req: { celestial: 60, horizon: 60, equatorial: 60, diurnal: 60, annual: 55, sphtrig: 45, moon: 55, planets: 55, kepler: 40 } },
  { ko: '거성', en: 'Giant', icon: 't_giant', color: '#c2452a', req: { celestial: 65, horizon: 65, equatorial: 65, diurnal: 65, annual: 65, sphtrig: 60, moon: 65, planets: 65, kepler: 60, eclgal: 40 } },
  { ko: '성운', en: 'Nebula', icon: 't_nebula', color: '#7a45c4', req: Object.fromEntries(SKILL_KEYS.map((k) => [k, 75])) },
  { ko: '은하', en: 'Galaxy', icon: 't_galaxy', color: '#2648a8', req: Object.fromEntries(SKILL_KEYS.map((k) => [k, 85])) },
];
export const DIVISIONS = ['Ⅲ', 'Ⅱ', 'Ⅰ'];

/** 천문대 장비: 구입하면 새 개념의 의뢰가 열리고 손님(천문학자)이 찾아온다 */
export const EQUIPMENT = [
  { id: 'e0', ko: '뒷마당 맨눈 관측터', cost: 0, tier: 0, skills: ['celestial', 'horizon'], mentor: 'hipparchus',
    desc: '돗자리, 손전등, 그리고 맨눈. 모든 천문학은 하늘을 올려다보는 데서 시작한다.' },
  { id: 'e1', ko: '간의대', cost: 150, tier: 1, skills: ['equatorial', 'diurnal'], mentor: 'jangyeongsil',
    desc: '조선 세종 때 경복궁에 세운 관측대. 간의로 별의 적경·적위(입수도·거극도)와 시각을 잰다.' },
  { id: 'e2', ko: '농수각의 혼천의', cost: 260, tier: 2, skills: ['annual', 'sphtrig'], mentor: 'hongdaeyong',
    desc: '여러 고리로 천구를 본뜬 기구. 지평·적도·황도 좌표를 한눈에 바꿔 볼 수 있다.' },
  { id: 'e3', ko: '갈릴레이 망원경', cost: 380, tier: 2, skills: ['moon', 'planets'], mentor: 'galileo',
    desc: '배율 약 20배의 작은 굴절 망원경. 달의 산, 금성의 위상, 목성의 위성을 보여 준다.' },
  { id: 'e4', ko: '행성 관측실과 정밀 시계', cost: 560, tier: 3, skills: ['planets'], mentor: 'copernicus',
    desc: '행성의 위치를 날마다 기록하는 방. 회합 주기와 궤도 반지름을 계산한다.' },
  { id: 'e5', ko: '케플러식 굴절 망원경', cost: 760, tier: 3, skills: ['kepler'], mentor: 'kepler',
    desc: '볼록 렌즈 두 개로 시야가 넓어진 망원경. 정밀한 행성 궤도 연구의 시작.' },
  { id: 'e6', ko: '칠정산 역법실', cost: 980, tier: 4, skills: ['moon', 'annual'], mentor: 'leesunji',
    desc: '해·달·다섯 행성의 운행을 계산해 한양 기준의 달력과 일식·월식을 예보하는 곳.' },
  { id: 'e7', ko: '대형 반사 망원경', cost: 1300, tier: 4, skills: ['eclgal'], mentor: 'herschel',
    desc: '허셜 남매의 반사 망원경. 별을 세어 우리은하의 모양을 그려 낸다.' },
  { id: 'e8', ko: '우주 망원경 관제실', cost: 1800, tier: 5, skills: [], mentor: 'hubble',
    desc: '대기의 방해 없이 우주를 본다. 올림피아드 수준의 종합 의뢰가 들어온다.' },
];

/** 손님(천문학자 멘토). lesson: 대사 카드, challenge: 도전 문제 구성, reward: 코스튬 */
export const MENTORS = {
  hipparchus: {
    ko: '히파르코스', era: '기원전 2세기 · 그리스', look: { skin: 1, hair: 'short', hairColor: '#d9d9d9', beard: '#d9d9d9' },
    costume: { hat: 'hat_laurel', outfit: 'outfit_himation', item: 'item_starcatalog' },
    bio: '약 850개 별의 위치와 밝기를 기록한 별 목록을 만들고, 밝기를 1~6등급으로 나누었다. 옛 기록과 비교해 춘분점이 움직인다는 사실(세차 운동)도 처음 알아냈다.',
    lesson: [
      '어서 오게, 젊은 별지기. 별은 너무 멀어서 우리는 <b>방향</b>밖에 알 수 없네. 그래서 하늘을 관측자를 중심으로 한 커다란 공, <b>천구</b>로 생각하지.',
      '머리 바로 위가 <b>천정</b>, 발 아래가 <b>천저</b>. 천정에서 90° 떨어진 큰 원이 <b>지평선</b>일세. 천구 북극·천정·천구 남극·천저를 지나는 원은 <b>자오선</b>이라 하지.',
      '별의 위치는 두 각으로 적네. 지평선에서 잰 <b>고도 h</b>, 북점에서 시계 방향으로 잰 <b>방위각 A</b>. 천정 거리는 z = 90° − h.',
      '그리고 이것을 기억하게: <b>천구 북극의 고도 = 그곳의 위도</b>. 북극성을 보면 자네가 어디쯤 서 있는지 알 수 있다네.',
    ],
    lab: 'celestial.html?step=4', challenge: { skills: ['celestial', 'horizon'], d: 1, n: 4 },
  },
  jangyeongsil: {
    ko: '장영실', era: '15세기 · 조선 세종', look: { skin: 1, hair: 'topknot', hairColor: '#1d1b22', beard: '#1d1b22' },
    costume: { hat: 'hat_samo', outfit: 'outfit_danryeong_teal', item: 'item_ganui' },
    bio: '세종 때 간의·혼천의·앙부일구·자격루 같은 천문 기구와 시계를 만드는 데 큰 역할을 했다. 경복궁 간의대에서는 이 기구들로 별과 해의 위치, 시각을 쟀다.',
    lesson: [
      '이 간의는 <b>천구의 적도</b>를 기준으로 별의 위치를 잽니다. 춘분점에서 동쪽으로 잰 각이 <b>적경 α</b>, 적도에서 남북으로 잰 각이 <b>적위 δ</b>입니다.',
      '적경·적위는 별과 함께 도는 좌표라서 언제 어디서 보아도 거의 변하지 않지요. 반면 <b>시간각 H</b>는 자오선에서 서쪽으로 잰 각이라 1시간에 15°씩 늘어납니다.',
      '춘분점의 시간각을 <b>항성시(LST)</b>라 합니다. 그래서 <b>H = LST − α</b>, 지금 남중하는 별의 적경이 곧 지금의 항성시이지요.',
      '하늘은 천구 북극을 축으로 동에서 서로 돕니다. 북위 φ에서 <b>δ ≥ 90° − φ</b>이면 지지 않는 주극성, 남중 고도는 <b>90° − |φ − δ|</b>입니다.',
    ],
    lab: 'celestial.html?step=6', challenge: { skills: ['equatorial', 'diurnal'], d: 1, n: 4 },
  },
  hongdaeyong: {
    ko: '홍대용', era: '18세기 · 조선', look: { skin: 1, hair: 'topknot', hairColor: '#1d1b22', beard: '#2a2730' },
    costume: { hat: 'hat_gat', outfit: 'outfit_dopo', item: 'item_armillary' },
    bio: '『의산문답』에서 지구가 스스로 돈다는 지전설을 펼쳤고, 고향 집에 사설 천문대 농수각을 지어 혼천의를 설치했다.',
    lesson: [
      '하늘이 도는 것이 아니라 땅이 하루에 한 번 스스로 돈다네. 그래서 별들이 동에서 서로 도는 <b>일주 운동</b>이 보이는 것이지.',
      '땅은 해 둘레도 돈다네. 해는 별 사이를 하루에 약 1°씩 동쪽으로 옮겨 가는데, 이 길이 <b>황도</b>이고 천구의 적도와 약 <b>23.4°</b> 기울어 있지. 그래서 계절마다 해의 남중 고도 <b>90° − φ + δ☉</b>가 달라진다네.',
      '별이 다시 남중하는 <b>항성일</b>은 23시간 56분 4초, 해가 다시 남중하는 태양일은 24시간. 땅이 해 둘레를 도는 만큼 하루에 약 1°를 더 돌아야 하기 때문이야.',
      '이 혼천의의 고리들은 천문 삼각형 PZX를 그대로 보여 주지. 변이 90° − φ, 90° − δ, 90° − h이니 <b>sin h = sin φ sin δ + cos φ cos δ cos H</b>로 어떤 좌표든 바꿀 수 있다네.',
    ],
    lab: 'celestial.html?step=13', challenge: { skills: ['annual', 'sphtrig'], d: 2, n: 4 },
  },
  galileo: {
    ko: '갈릴레오 갈릴레이', era: '17세기 · 이탈리아', look: { skin: 0, hair: 'short', hairColor: '#9a6b47', beard: '#b07a4f' },
    costume: { hat: 'hat_scholar', outfit: 'outfit_gown_brown', item: 'item_galileo_scope' },
    bio: '1609~1610년 망원경으로 달의 산과 골짜기, 목성의 위성 넷, 금성의 위상 변화를 관측해 태양중심설을 뒷받침했다.',
    lesson: [
      '이 망원경으로 달을 보게. 달은 햇빛을 반사하니 늘 절반이 밝지만, 우리가 보는 방향이 바뀌어 <b>위상</b>이 변하네. 삭 → 초승달 → 상현 → 망 → 하현 → 그믐, 한 바퀴가 <b>삭망월 29.53일</b>.',
      '상현달은 해보다 90° 동쪽이라 <b>해 질 무렵 남중</b>하고, 보름달은 <b>자정에 남중</b>하지. 달은 해보다 매일 약 12° 뒤처져 <b>약 50분씩 늦게</b> 뜬다네.',
      '금성도 달처럼 모양이 변하고 크기도 바뀌네. 보름달 모양일 때 가장 작아. 금성이 태양 둘레를 돌기 때문이지! 지구 둘레를 돈다면 늘 초승달 모양이어야 하네.',
    ],
    lab: 'moon.html', challenge: { skills: ['moon', 'planets'], d: 1, n: 4 },
  },
  copernicus: {
    ko: '니콜라우스 코페르니쿠스', era: '16세기 · 폴란드', look: { skin: 0, hair: 'bob', hairColor: '#3b2b24' },
    costume: { hat: 'hat_beret_black', outfit: 'outfit_fur_robe', item: 'item_helio_model' },
    bio: '1543년 『천구의 회전에 관하여』에서 태양을 중심에 둔 우주 체계를 내놓았다. 행성의 회합 주기와 최대 이각으로 행성까지의 상대 거리를 처음 계산했다.',
    lesson: [
      '행성이 거꾸로 가는 <b>역행</b>은 신비가 아닙니다. 지구가 바깥 행성을 <b>추월</b>할 때 시선 방향이 뒤로 돌아가는 것이지요. 그래서 외행성은 <b>충</b> 무렵에 역행합니다.',
      '같은 배치로 돌아오는 <b>회합 주기</b> S는 각속도 차이로 구합니다. 외행성은 <b>1/S = 1/E − 1/P</b>, 내행성은 <b>1/S = 1/P − 1/E</b>.',
      '내행성이 <b>최대 이각</b> E일 때는 태양–행성–지구가 직각을 이루니 <b>a = sin E</b>(AU). 금성은 46°쯤이니 0.72 AU이지요.',
      '외행성은 충에서 구까지 걸린 시간 t로 상대각 θ = 360°·t/S를 구하면 <b>a = 1/cos θ</b>. 이렇게 행성들의 거리를 차례로 잴 수 있습니다.',
    ],
    lab: 'planets.html?planet=mars', challenge: { skills: ['planets'], d: 2, n: 4 },
  },
  kepler: {
    ko: '요하네스 케플러', era: '17세기 · 독일', look: { skin: 0, hair: 'short', hairColor: '#2e2420', beard: '#2e2420' },
    costume: { hat: 'hat_none', outfit: 'outfit_ruff_black', item: 'item_ellipse_scroll' },
    bio: '티코 브라헤의 화성 관측 자료로 행성 궤도가 타원임을 밝히고(1609), 공전 주기와 궤도 크기의 관계(1619)를 찾아냈다.',
    lesson: [
      '행성은 원이 아니라 <b>타원</b>을 그리며, 태양은 그 한 <b>초점</b>에 있습니다. 근일점 거리 q = a(1 − e), 원일점 거리 Q = a(1 + e).',
      '태양과 행성을 잇는 선은 <b>같은 시간에 같은 넓이</b>를 쓸고 지나갑니다. 그래서 근일점에서 빠르고 원일점에서 느리죠. v근/v원 = (1 + e)/(1 − e).',
      '공전 주기의 제곱은 긴반지름의 세제곱에 비례합니다: <b>P² = a³</b> (년, AU). 뉴턴은 이것을 P² = 4π²a³ / G(M + m)으로 넓혔지요.',
      '속력은 <b>활력 방정식 v² = GM(2/r − 1/a)</b>로 구합니다. 태양계에서는 √(GM/1 AU) = 29.78 km/s를 기억해 두면 편리합니다.',
    ],
    lab: 'kepler.html', challenge: { skills: ['kepler'], d: 2, n: 4 },
  },
  leesunji: {
    ko: '이순지', era: '15세기 · 조선 세종', look: { skin: 1, hair: 'topknot', hairColor: '#1d1b22', beard: '#1d1b22' },
    costume: { hat: 'hat_samo', outfit: 'outfit_danryeong_red', item: 'item_chiljeongsan' },
    bio: '세종의 명으로 김담 등과 함께 한양을 기준으로 해·달·행성의 운행을 계산하는 역법서 『칠정산』을 펴내는 데 앞장섰다. 일식과 월식을 미리 계산해 예보할 수 있게 되었다.',
    lesson: [
      '일식은 <b>삭</b>, 월식은 <b>망</b>에 일어나지만 달마다 일어나지는 않습니다. 달의 길인 <b>백도</b>가 황도와 약 <b>5.1°</b> 기울어 있기 때문이지요.',
      '삭이나 망이 될 때 달이 두 길의 교차점인 <b>교점</b> 가까이 있어야 식이 일어납니다. 그래서 식은 약 173일마다 오는 <b>식 계절</b>에 몰립니다.',
      '교점은 18.6년마다 서쪽으로 한 바퀴 돕니다. 해가 같은 교점으로 돌아오는 <b>식년</b>은 1/식년 = 1/365.25 + 1/6793.5 → <b>346.6일</b>.',
      '223 삭망월(6585.32일)은 242 교점월, 239 근점월과 거의 같습니다. 이 <b>사로스 주기</b>마다 닮은 식이 되풀이되지요. 달까지의 거리는 지평 시차 π로 d = R⊕ / sin π.',
    ],
    lab: 'moon.html?view=eclipse', challenge: { skills: ['moon', 'annual'], d: 2, n: 5 },
  },
  herschel: {
    ko: '캐롤라인 허셜', era: '18~19세기 · 영국', look: { skin: 0, hair: 'long', hairColor: '#7a5a3d' },
    costume: { hat: 'hat_bonnet', outfit: 'outfit_dress_navy', item: 'item_comet_seeker' },
    bio: '오빠 윌리엄과 함께 반사 망원경으로 하늘을 체계적으로 조사했다. 혜성 8개를 발견했고, 성운·성단 목록을 정리해 왕립천문학회 금메달을 받았다.',
    lesson: [
      '오빠와 나는 하늘을 구역별로 나누어 별의 개수를 셌어요. 별이 가장 많이 보이는 띠, <b>은하수</b>를 따라 그린 큰 원이 <b>은하 적도</b>랍니다.',
      '<b>은경 l</b>은 궁수자리의 <b>은하 중심</b>(α ≈ 17h 46m, δ ≈ −29°)에서 은하 적도를 따라 잰 각, <b>은위 b</b>는 은하면에서 잰 각이에요. 은하 북극은 머리털자리에 있고, 은하면은 천구의 적도와 약 <b>62.9°</b> 기울어 있어요.',
      '태양 길을 기준으로 하면 <b>황경 λ</b>와 <b>황위 β</b>. 해의 적위는 <b>sin δ = sin ε sin λ</b>로 구하지요.',
      '자전축은 약 <b>25,800년</b>에 한 바퀴 팽이처럼 돌아요(<b>세차 운동</b>). 춘분점이 해마다 약 50.3″씩 서쪽으로 움직여 별의 적경·적위가 천천히 변한답니다.',
    ],
    lab: 'celestial.html?step=12', challenge: { skills: ['eclgal', 'sphtrig'], d: 2, n: 4 },
  },
  hubble: {
    ko: '에드윈 허블', era: '20세기 · 미국', look: { skin: 0, hair: 'short', hairColor: '#4a3b2f' },
    costume: { hat: 'hat_fedora', outfit: 'outfit_suit_brown', item: 'item_space_telescope' },
    bio: '세페이드 변광성으로 안드로메다가 우리은하 밖의 은하임을 보였고(1924), 먼 은하일수록 빨리 멀어진다는 관계(1929)를 발표했다.',
    lesson: [
      '여기까지 온 별지기라면 올림피아드 무대에 설 준비가 된 셈입니다. 이제는 개념 하나가 아니라 <b>여러 개념을 엮어</b> 푸는 힘이 필요합니다.',
      '좌표 변환, 출몰 계산, 행성 배치, 궤도 역학, 식의 조건을 하나의 문제 안에서 오가야 합니다. 그림을 먼저 그리고, 천구 위의 삼각형을 찾으세요.',
      '나의 시험을 통과하면 이 관제실의 진짜 주인이 되는 겁니다. 행운을 빌어요!',
    ],
    lab: 'notes.html', challenge: { skills: ['sphtrig', 'planets', 'kepler', 'moon', 'eclgal'], d: 3, n: 5 },
  },
};
export const MENTOR_ORDER = ['hipparchus', 'jangyeongsil', 'hongdaeyong', 'galileo', 'copernicus', 'kepler', 'leesunji', 'herschel', 'hubble'];

/**
 * 코스튬. slot: hat | outfit | item | acc
 * src: 'start' 기본 · 'mentor' 손님 도전 보상 · 'level' 레벨 보상(lv) · 'shop' 별가루로 구입(price)
 */
export const COSTUMES = {
  // 기본
  outfit_hoodie: { slot: 'outfit', ko: '별지기 관측복', src: 'start' },
  hat_none: { slot: 'hat', ko: '모자 없음', src: 'start' },
  item_none: { slot: 'item', ko: '빈손', src: 'start' },
  acc_none: { slot: 'acc', ko: '장신구 없음', src: 'start' },
  // 레벨 보상
  acc_scarf: { slot: 'acc', ko: '별무늬 목도리', src: 'level', lv: 2 },
  item_planisphere: { slot: 'item', ko: '별자리 판', src: 'level', lv: 3, note: '날짜와 시각을 맞추면 그 시각의 하늘이 보이는 회전 성도' },
  acc_redlamp: { slot: 'acc', ko: '붉은 헤드랜턴', src: 'level', lv: 5, note: '붉은빛은 어둠에 적응한 눈을 덜 방해한다' },
  outfit_blanket: { slot: 'outfit', ko: '관측 담요 망토', src: 'level', lv: 7 },
  item_binoculars: { slot: 'item', ko: '쌍안경', src: 'level', lv: 9, note: '7×50 쌍안경: 배율 7배, 대물렌즈 지름 50 mm' },
  hat_starcap: { slot: 'hat', ko: '별자리 털모자', src: 'level', lv: 12 },
  outfit_spacesuit: { slot: 'outfit', ko: '우주복', src: 'level', lv: 16 },
  // 상점
  hat_beanie: { slot: 'hat', ko: '포근한 비니', src: 'shop', price: 60 },
  acc_glasses: { slot: 'acc', ko: '동그란 안경', src: 'shop', price: 60 },
  outfit_hoodie_red: { slot: 'outfit', ko: '적색 거성 후드', src: 'shop', price: 120 },
  outfit_hoodie_green: { slot: 'outfit', ko: '오로라 후드', src: 'shop', price: 120 },
  item_notebook: { slot: 'item', ko: '관측 일지', src: 'shop', price: 90 },
  acc_badge: { slot: 'acc', ko: '올림피아드 배지', src: 'shop', price: 250 },
  hat_wizard: { slot: 'hat', ko: '점성술사 고깔 (농담)', src: 'shop', price: 200, note: '점성술은 과학이 아니라는 것을 아는 별지기만 쓸 수 있다' },
  // 천문학자 (손님 도전 보상)
  hat_laurel: { slot: 'hat', ko: '히파르코스의 월계관', src: 'mentor' },
  outfit_himation: { slot: 'outfit', ko: '히파르코스의 히마티온', src: 'mentor' },
  item_starcatalog: { slot: 'item', ko: '히파르코스의 별 목록', src: 'mentor' },
  hat_samo: { slot: 'hat', ko: '조선 관원의 사모', src: 'mentor' },
  outfit_danryeong_teal: { slot: 'outfit', ko: '장영실의 청록 단령', src: 'mentor' },
  item_ganui: { slot: 'item', ko: '장영실의 소간의', src: 'mentor' },
  hat_gat: { slot: 'hat', ko: '홍대용의 갓', src: 'mentor' },
  outfit_dopo: { slot: 'outfit', ko: '홍대용의 도포', src: 'mentor' },
  item_armillary: { slot: 'item', ko: '농수각 혼천의', src: 'mentor' },
  hat_scholar: { slot: 'hat', ko: '갈릴레이의 학자 모자', src: 'mentor' },
  outfit_gown_brown: { slot: 'outfit', ko: '파도바 교수 가운', src: 'mentor' },
  item_galileo_scope: { slot: 'item', ko: '갈릴레이 망원경', src: 'mentor' },
  hat_beret_black: { slot: 'hat', ko: '코페르니쿠스의 검은 모자', src: 'mentor' },
  outfit_fur_robe: { slot: 'outfit', ko: '모피 깃 로브', src: 'mentor' },
  item_helio_model: { slot: 'item', ko: '태양중심설 모형', src: 'mentor' },
  outfit_ruff_black: { slot: 'outfit', ko: '케플러의 주름 깃 옷', src: 'mentor' },
  item_ellipse_scroll: { slot: 'item', ko: '타원 궤도 두루마리', src: 'mentor' },
  outfit_danryeong_red: { slot: 'outfit', ko: '이순지의 홍색 단령', src: 'mentor' },
  item_chiljeongsan: { slot: 'item', ko: '칠정산', src: 'mentor' },
  hat_bonnet: { slot: 'hat', ko: '캐롤라인의 보닛', src: 'mentor' },
  outfit_dress_navy: { slot: 'outfit', ko: '관측자의 남색 드레스', src: 'mentor' },
  item_comet_seeker: { slot: 'item', ko: '혜성 탐색 망원경', src: 'mentor' },
  hat_fedora: { slot: 'hat', ko: '허블의 페도라', src: 'mentor' },
  outfit_suit_brown: { slot: 'outfit', ko: '윌슨산 천문대 정장', src: 'mentor' },
  item_space_telescope: { slot: 'item', ko: '우주 망원경 모형', src: 'mentor' },
};
export const SLOTS = { hat: '모자', outfit: '옷', item: '손 아이템', acc: '장신구' };

/** 캐릭터 외형 선택지 */
export const LOOK = {
  skin: ['#ffe0c7', '#f3c9a5', '#d9a47c', '#a8714f'],
  hair: ['short', 'bob', 'long', 'ponytail', 'curly'],
  hairKo: ['짧은 머리', '단발', '긴 머리', '포니테일', '곱슬'],
  hairColor: ['#1d1b22', '#4a3326', '#8a5a36', '#c98f4a', '#d9d9d9', '#5a6fd6'],
  eyes: ['round', 'smile'],
};

/** 의뢰인 [이름, 의뢰 제목] */
export const CLIENTS = {
  celestial: [['이웃 농부', '밤하늘 길잡이 부탁'], ['동네 꼬마', '하늘에 그어진 선이 궁금해요'], ['별 사진가', '촬영 구도를 잡아 주세요'], ['천문 동아리 신입생', '천구 모형 만들기']],
  horizon: [['망원경 동호회', '망원경을 겨눌 곳을 알려 주세요'], ['등산객', '별로 방향 찾기'], ['별 사진가', '고도와 방위를 맞춰 주세요'], ['캠핑장 관리인', '별 보기 좋은 방향 안내']],
  equatorial: [['관상감 시간 관리관', '항성시 계산 의뢰'], ['성도 제작자', '별의 주소를 읽어 주세요'], ['위성 추적팀', '적경·적위로 위치 확인'], ['천체 사진 동호회', '적도의 가대 맞추기']],
  diurnal: [['항해사', '밤바다에서 길 찾기'], ['고산 관측소', '지지 않는 별 찾기'], ['세계 여행자', '위도마다 다른 하늘'], ['극지 연구 기지', '해가 지지 않는 밤']],
  annual: [['달력 편찬관', '해의 길과 계절'], ['해바라기 농장', '해가 가장 높이 뜨는 날'], ['해시계 장인', '태양시와 항성시'], ['절기 연구회', '24절기와 해의 위치']],
  sphtrig: [['측량 기사', '구면 삼각형 풀이'], ['원양 항해사', '천측 항법 계산'], ['천문대 연구원', '좌표 변환 의뢰'], ['항공 항법사', '대권 항로 계산']],
  moon: [['한가위 준비위원회', '보름달 예보'], ['어촌 계장', '달과 물때'], ['일식 원정대', '식 예보 의뢰'], ['밤낚시 동호회', '오늘 밤 달은 언제 뜰까']],
  planets: [['행성 관측 동아리', '행성이 거꾸로 가요!'], ['고천문 연구가', '옛 기록 속 행성'], ['화성 탐사 계획팀', '다음 충은 언제?'], ['과학관 해설사', '저녁별과 새벽별']],
  kepler: [['로켓 연구소', '궤도 계산 의뢰'], ['혜성 추적자', '혜성의 속력'], ['인공위성 관제소', '궤도 주기 문의'], ['소행성 감시팀', '근일점 속력 계산']],
  eclgal: [['은하 지도 제작팀', '은하 좌표로 바꿔 주세요'], ['고대 천문 기록 연구소', '세차로 변한 별의 위치'], ['유성 관측 모임', '황도 근처 찾기'], ['전파 천문대', '은하면 따라가기']],
};

export const STARTER_LOOK = { skin: 0, hair: 0, hairColor: 0, eyes: 0 };

/** 받침에 맞는 조사를 붙인다: josa('간의대', '을', '를') → '간의대를' */
export function josa(word, withFinal, withoutFinal) {
  const w = String(word);
  const last = w.replace(/[\s)’'"」』>\]]+$/, '').slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return `${w}${withFinal}(${withoutFinal})`;
  const final = code % 28;
  // ‘으로/로’는 ㄹ 받침이면 ‘로’
  if (withFinal === '으로' && final === 8) return w + withoutFinal;
  return w + (final ? withFinal : withoutFinal);
}
