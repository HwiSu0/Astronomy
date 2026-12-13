// =====================================================================
//  avatar.js — SD(2등신) 캐릭터와 천문대 풍경을 SVG로 그린다
//  캐릭터 레이어: 뒷머리 → 등 → 다리 → 옷 → 장신구(가슴) → 팔 → 머리 → 얼굴
//               → 수염 → 앞머리 → 장신구(머리) → 모자 → 손 아이템
// =====================================================================
import { LOOK, MENTORS } from './data.js';

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
const star = (cx, cy, r, fill) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};

// ------------------------------------------------------------------ 머리카락
function hairBack(style, c) {
  switch (style) {
    case 'bob': return `<path d="M50 92 C46 36 78 26 100 26 C122 26 154 36 150 92 L152 126 C140 132 132 126 128 118 L72 118 C68 126 60 132 48 126 Z" fill="${c}"/>`;
    case 'long': return `<path d="M50 92 C44 34 80 24 100 24 C120 24 156 34 150 92 L158 176 Q100 190 42 176 Z" fill="${c}"/>`;
    case 'ponytail': return `<path d="M136 56 C178 62 184 128 160 168 C166 128 158 96 132 80 Z" fill="${c}"/><circle cx="140" cy="62" r="7" fill="#e0566e"/>`;
    case 'curly': return [[54, 96], [52, 72], [62, 50], [80, 36], [100, 32], [120, 36], [138, 50], [148, 72], [146, 96], [58, 116], [142, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}"/>`).join('');
    default: return '';
  }
}
function hairFront(style, c) {
  const hl = shade(c, 0.25);
  switch (style) {
    case 'short':
      return `<path d="M53 92 C48 40 80 30 100 30 C120 30 152 40 147 92 C144 76 140 64 128 60 L120 70 L111 60 L101 72 L91 60 L81 70 L73 60 C62 62 56 74 53 92 Z" fill="${c}"/><path d="M74 44 Q92 36 110 38" stroke="${hl}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`;
    case 'curly':
      return [[58, 70], [66, 52], [82, 40], [100, 36], [118, 40], [134, 52], [142, 70], [76, 60], [92, 56], [108, 56], [124, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`).join('') + `<circle cx="88" cy="44" r="5" fill="${hl}" opacity=".5"/>`;
    case 'topknot':
      return `<circle cx="100" cy="30" r="10" fill="${c}"/><path d="M54 90 C50 40 80 32 100 32 C120 32 150 40 146 90 C144 70 136 58 100 56 C64 58 56 70 54 90 Z" fill="${c}"/>`;
    default: // bob, long, ponytail: 가지런한 앞머리
      return `<path d="M53 92 C48 38 80 28 100 28 C120 28 152 38 147 92 C145 76 141 66 132 62 Q100 72 68 62 C59 66 55 76 53 92 Z" fill="${c}"/><path d="M72 42 Q92 34 112 36" stroke="${hl}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`;
  }
}

// ------------------------------------------------------------------ 옷
// 반환: { back, body, sleeve, sleeveW, legs (다리 보임?), leg, shoe }
const TORSO = 'M70 132 Q100 122 130 132 L138 200 Q100 208 62 200 Z';
const ROBE = 'M68 132 Q100 122 132 132 L146 228 Q100 238 54 228 Z';
const BELL = 'M70 132 Q100 122 130 132 L154 228 Q100 242 46 228 Z';
function outfit(id) {
  const hoodie = (c) => ({
    back: `<path d="M66 126 Q100 144 134 126 Q130 110 100 110 Q70 110 66 126 Z" fill="${shade(c, -0.25)}"/>`,
    body: `<path d="${TORSO}" fill="${c}"/><path d="M84 176 Q100 182 116 176 L118 192 Q100 198 82 192 Z" fill="${shade(c, -0.18)}"/>` +
      `<path d="M92 132 L96 148 M108 132 L104 148" stroke="#e8ecff" stroke-width="2" stroke-linecap="round"/>${star(100, 160, 9, '#ffd166')}`,
    sleeve: c, sleeveW: 15, legs: true, leg: '#2a3048', shoe: '#e8ebf5',
  });
  switch (id) {
    case 'outfit_hoodie_red': return hoodie('#b2393f');
    case 'outfit_hoodie_green': return hoodie('#2f7d6a');
    case 'outfit_blanket': {
      const o = hoodie('#2b3f7a');
      o.back = `<path d="M62 130 L38 222 Q100 236 162 222 L138 130 Z" fill="#6a3f86"/><path d="M50 170 L150 170 M46 196 L154 196 M80 134 L70 224 M120 134 L130 224" stroke="#f0c75e" stroke-width="3" opacity=".7"/>` + o.back;
      o.body += `<path d="M66 132 Q100 118 134 132 L128 146 Q100 136 72 146 Z" fill="#7d4c9c"/>`;
      return o;
    }
    case 'outfit_spacesuit':
      return {
        back: `<rect x="70" y="128" width="60" height="62" rx="12" fill="#c9ced8"/>`,
        body: `<path d="${TORSO}" fill="#eef1f6"/><rect x="86" y="146" width="28" height="22" rx="4" fill="#3b4a6b"/><circle cx="94" cy="153" r="3" fill="#ff5c5c"/><circle cx="104" cy="153" r="3" fill="#5be39a"/><rect x="90" y="160" width="20" height="4" rx="2" fill="#7fb2ff"/>` +
          `<rect x="66" y="140" width="10" height="7" rx="2" fill="#ff8a3d"/><path d="M62 196 Q100 204 138 196" stroke="#c9ced8" stroke-width="5" fill="none"/>`,
        sleeve: '#e6e9f0', sleeveW: 17, legs: true, leg: '#e6e9f0', shoe: '#8a93a6',
      };
    case 'outfit_himation':
      return {
        back: '',
        body: `<path d="${ROBE}" fill="#f3efe4"/><path d="M70 134 Q112 150 142 214 L128 222 Q102 164 70 150 Z" fill="#e2dccb"/>` +
          `<path d="M70 134 Q112 150 142 214" stroke="#3d6fb6" stroke-width="4" fill="none"/><path d="M56 226 Q100 236 144 226" stroke="#3d6fb6" stroke-width="5" fill="none"/>`,
        sleeve: '#f3efe4', sleeveW: 16, legs: false, shoe: '#8a5a36',
      };
    case 'outfit_danryeong_teal':
    case 'outfit_danryeong_red': {
      const c = id.endsWith('teal') ? '#2f7f7a' : '#b03a3a';
      return {
        back: '',
        body: `<path d="${ROBE}" fill="${c}"/><path d="M100 124 L100 230" stroke="${shade(c, -0.2)}" stroke-width="2"/>` +
          `<ellipse cx="100" cy="131" rx="17" ry="8" fill="${shade(c, -0.3)}"/><path d="M86 130 Q100 140 114 130" stroke="#f3efe4" stroke-width="3" fill="none"/>` +
          `<rect x="85" y="142" width="30" height="28" rx="2" fill="#1f3550" stroke="#e0b04a" stroke-width="2"/>` +
          `<path d="M90 162 Q96 150 100 156 Q104 150 110 162" stroke="#f3efe4" stroke-width="2.5" fill="none"/><circle cx="100" cy="150" r="2.5" fill="#f3efe4"/><path d="M92 147 Q96 145 98 147 M102 147 Q104 145 108 147" stroke="#9fd2ff" stroke-width="1.5" fill="none"/>` +
          `<rect x="66" y="174" width="68" height="7" rx="3.5" fill="#3a2a1a"/>${[78, 90, 100, 110, 122].map((x) => `<circle cx="${x}" cy="177.5" r="2" fill="#e0b04a"/>`).join('')}`,
        sleeve: c, sleeveW: 19, legs: false, shoe: '#1d1b22',
      };
    }
    case 'outfit_dopo':
      return {
        back: '',
        body: `<path d="${ROBE}" fill="#ece9e1"/><path d="M84 128 L106 160 M116 128 L96 160" stroke="#cfc9bb" stroke-width="3"/>` +
          `<path d="M70 156 Q100 164 130 156" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M112 160 L116 198 M118 159 L124 194" stroke="#c0392b" stroke-width="2.5"/><circle cx="116" cy="200" r="3" fill="#c0392b"/><circle cx="124" cy="196" r="3" fill="#c0392b"/>`,
        sleeve: '#ece9e1', sleeveW: 20, legs: false, shoe: '#2a2a2a',
      };
    case 'outfit_gown_brown':
      return {
        back: '',
        body: `<path d="${ROBE}" fill="#5a3a26"/><path d="M92 132 L88 230 L112 230 L108 132 Z" fill="#2a2220"/><path d="M80 128 Q100 144 120 128 L118 136 Q100 150 82 136 Z" fill="#f3efe4"/>`,
        sleeve: '#5a3a26', sleeveW: 18, legs: false, shoe: '#2a2220',
      };
    case 'outfit_fur_robe':
      return {
        back: '',
        body: `<path d="${ROBE}" fill="#7a1f2b"/><path d="M90 140 L86 230 M110 140 L114 230" stroke="#8a6a4a" stroke-width="8"/>` +
          `<path d="M64 134 Q72 124 80 132 Q88 122 96 132 Q104 122 112 132 Q120 122 128 132 Q134 124 138 136 Q120 152 100 152 Q80 152 64 134 Z" fill="#9a7a56"/>`,
        sleeve: '#7a1f2b', sleeveW: 17, legs: false, shoe: '#2a2220',
      };
    case 'outfit_ruff_black':
      return {
        back: '',
        body: `<path d="${TORSO}" fill="#24242c"/>${[146, 160, 174, 188].map((y) => `<circle cx="100" cy="${y}" r="2.6" fill="#e0b04a"/>`).join('')}` +
          `<path d="M66 190 L134 190 L138 204 L62 204 Z" fill="#33333d"/>` +
          Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.05 + 0.9 * i / 10); return `<ellipse cx="${(100 - Math.cos(a) * 30).toFixed(1)}" cy="${(132 + Math.sin(a) * 6).toFixed(1)}" rx="7" ry="6" fill="#f6f3ec" stroke="#d6d0c2"/>`; }).join(''),
        sleeve: '#24242c', sleeveW: 15, legs: true, leg: '#e8e6e0', shoe: '#1d1b22',
      };
    case 'outfit_dress_navy':
      return {
        back: '',
        body: `<path d="${BELL}" fill="#2a3866"/><path d="M50 222 Q100 238 150 222" stroke="${shade('#2a3866', 0.3)}" stroke-width="4" fill="none"/>` +
          `<path d="M74 132 Q100 126 126 132 L100 168 Z" fill="#f4efe6"/><path d="M76 132 L100 168 L124 132" stroke="#d9d2c2" stroke-width="1.5" fill="none"/>`,
        sleeve: '#2a3866', sleeveW: 16, legs: false, shoe: '#1d1b22', cuff: '#f4efe6',
      };
    case 'outfit_suit_brown':
      return {
        back: '',
        body: `<path d="${TORSO}" fill="#6b4f36"/><path d="M90 130 L100 160 L110 130 Z" fill="#f4f2ee"/><path d="M98 136 L102 136 L104 166 L100 172 L96 166 Z" fill="#2b3a5a"/>` +
          `<path d="M86 130 L98 162 L90 166 L78 140 Z M114 130 L102 162 L110 166 L122 140 Z" fill="#5a4230"/><circle cx="100" cy="182" r="2.5" fill="#2a1d14"/>`,
        sleeve: '#6b4f36', sleeveW: 15, legs: true, leg: '#5a4230', shoe: '#1d1b22',
      };
    default: return hoodie('#2b3f7a');
  }
}

// ------------------------------------------------------------------ 모자
function hat(id, hc) {
  switch (id) {
    case 'hat_laurel':
      return Array.from({ length: 14 }, (_, i) => {
        const t = i / 13, a = Math.PI * (1.05 + 0.9 * t), x = 100 + Math.cos(a) * 50, y = 74 + Math.sin(a) * 40;
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4.5" fill="${i % 2 ? '#6aa84f' : '#4f8a3a'}" transform="rotate(${(a * 180 / Math.PI + 90 + (i % 2 ? 25 : -25)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }).join('');
    case 'hat_samo':
      return `<ellipse cx="46" cy="50" rx="20" ry="6" fill="#1a1a20" transform="rotate(-8 46 50)"/><ellipse cx="154" cy="50" rx="20" ry="6" fill="#1a1a20" transform="rotate(8 154 50)"/>` +
        `<path d="M62 64 Q60 34 84 26 Q100 14 116 26 Q140 34 138 64 Z" fill="#1d1d24"/><path d="M60 64 Q100 54 140 64 L140 70 Q100 62 60 70 Z" fill="#2c2c36"/>` +
        `<path d="M80 30 Q100 22 120 30" stroke="#3a3a46" stroke-width="3" fill="none"/>`;
    case 'hat_gat':
      return `<path d="M76 52 L80 6 Q100 0 120 6 L124 52 Z" fill="#15151b" opacity=".92"/><ellipse cx="100" cy="54" rx="70" ry="12" fill="#15151b" opacity=".82"/>` +
        `<ellipse cx="100" cy="52" rx="66" ry="9" fill="none" stroke="#3a3a44" stroke-width="1.5"/><path d="M58 60 Q56 108 80 130 M142 60 Q144 108 120 130" stroke="#3a2f2a" stroke-width="2" fill="none"/>` +
        `${[[58, 96], [60, 106], [64, 115], [70, 122], [76, 127]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#c9963b"/><circle cx="${200 - x}" cy="${y}" r="2.3" fill="#c9963b"/>`).join('')}`;
    case 'hat_scholar':
      return `<path d="M56 66 Q54 30 100 24 Q146 30 144 66 Q100 52 56 66 Z" fill="#2a2a30"/><path d="M56 66 Q100 54 144 66" stroke="#4a4a54" stroke-width="3" fill="none"/>`;
    case 'hat_beret_black':
      return `<ellipse cx="108" cy="40" rx="50" ry="18" fill="#1f1f25" transform="rotate(-8 108 40)"/><path d="M60 58 Q100 46 142 56 L140 62 Q100 52 62 64 Z" fill="#2c2c34"/>`;
    case 'hat_bonnet':
      return `<path d="M44 112 C34 50 66 18 100 18 C134 18 166 50 156 112 L146 112 C150 62 128 34 100 34 C72 34 50 62 54 112 Z" fill="#f4efe6" stroke="#d9d2c2" stroke-width="2"/>` +
        `<path d="M58 110 Q60 128 74 134 M142 110 Q140 128 126 134" stroke="#5a6fd6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M92 134 Q100 140 108 134 L104 150 M96 136 L92 150" stroke="#5a6fd6" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'hat_fedora':
      return `<ellipse cx="100" cy="50" rx="62" ry="11" fill="#4a4038"/><path d="M70 50 Q68 14 90 16 Q100 24 110 16 Q132 14 130 50 Z" fill="#5a4e44"/><path d="M70 44 Q100 50 130 44 L130 50 Q100 56 70 50 Z" fill="#2a2420"/>`;
    case 'hat_beanie':
      return `<path d="M54 66 Q54 22 100 20 Q146 22 146 66 Z" fill="#c0504f"/><rect x="50" y="58" width="100" height="14" rx="7" fill="#a33f3e"/>${[60, 72, 84, 96, 108, 120, 132].map((x) => `<line x1="${x}" y1="60" x2="${x}" y2="70" stroke="#8c3332" stroke-width="2"/>`).join('')}<circle cx="100" cy="18" r="10" fill="#f0e6d6"/>`;
    case 'hat_starcap':
      return `<path d="M54 66 Q54 22 100 20 Q146 22 146 66 Z" fill="#243a7a"/><rect x="50" y="58" width="100" height="14" rx="7" fill="#1b2d63"/>${star(80, 42, 6, '#ffd166')}${star(110, 34, 5, '#ffd166')}${star(126, 50, 4, '#ffd166')}<circle cx="100" cy="18" r="10" fill="#ffd166"/>`;
    case 'hat_wizard':
      return `<path d="M60 62 L104 -30 L142 62 Z" fill="#5a3a8a"/><ellipse cx="100" cy="62" rx="56" ry="10" fill="#4a2e74"/>${star(100, 10, 7, '#ffd166')}${star(118, 40, 5, '#ffd166')}${star(86, 44, 4, '#ffd166')}`;
    default: return '';
  }
}

// ------------------------------------------------------------------ 장신구
function accessory(id, where) {
  if (where === 'neck') {
    if (id === 'acc_scarf') return `<path d="M72 128 Q100 144 128 128 L128 138 Q100 154 72 138 Z" fill="#d6455a"/><path d="M110 138 L118 172 L105 170 L102 142 Z" fill="#c23a4e"/>${star(88, 136, 3, '#ffd166')}${star(112, 136, 3, '#ffd166')}${star(110, 160, 2.5, '#ffd166')}`;
    if (id === 'acc_badge') return `<path d="M80 140 L86 156 L92 140 Z" fill="#3d6fb6"/><circle cx="86" cy="162" r="8" fill="#e0b04a" stroke="#b88a2a" stroke-width="2"/>${star(86, 162, 4.5, '#fff6d6')}`;
    return '';
  }
  if (where === 'face') {
    if (id === 'acc_glasses') return `<circle cx="83" cy="92" r="11" fill="rgba(200,230,255,.15)" stroke="#3a3040" stroke-width="2.5"/><circle cx="117" cy="92" r="11" fill="rgba(200,230,255,.15)" stroke="#3a3040" stroke-width="2.5"/><path d="M94 91 Q100 87 106 91" stroke="#3a3040" stroke-width="2.5" fill="none"/>`;
    return '';
  }
  if (where === 'head') {
    if (id === 'acc_redlamp') return `<path d="M54 74 Q100 54 146 74" stroke="#2f2f37" stroke-width="5" fill="none"/><rect x="90" y="52" width="20" height="12" rx="4" fill="#3a3a44"/><circle cx="100" cy="58" r="12" fill="#ff3b3b" opacity=".25"/><circle cx="100" cy="58" r="4.5" fill="#ff4d4d"/>`;
    return '';
  }
  return '';
}

// ------------------------------------------------------------------ 손 아이템 (오른손 기준 좌표)
function handItem(id) {
  const g = (inner) => `<g transform="translate(150 167)">${inner}</g>`;
  switch (id) {
    case 'item_starcatalog':
      return g(`<rect x="-10" y="-34" width="20" height="46" rx="2" fill="#efe3c2" stroke="#b49a6a"/>${[-26, -18, -10, -2, 6].map((y) => `<line x1="-6" y1="${y}" x2="6" y2="${y}" stroke="#8a7a5a" stroke-width="1.5"/>`).join('')}<rect x="-13" y="-38" width="26" height="6" rx="3" fill="#8a5a36"/><rect x="-13" y="10" width="26" height="6" rx="3" fill="#8a5a36"/>`);
    case 'item_ganui':
      return g(`<rect x="-14" y="2" width="28" height="6" rx="2" fill="#6a5030"/><line x1="0" y1="2" x2="0" y2="-12" stroke="#8a6a3a" stroke-width="3"/><ellipse cx="0" cy="-30" rx="18" ry="18" fill="none" stroke="#c9963b" stroke-width="3"/><ellipse cx="0" cy="-30" rx="18" ry="6" fill="none" stroke="#c9963b" stroke-width="2.5" transform="rotate(-30 0 -30)"/><line x1="-14" y1="-42" x2="14" y2="-18" stroke="#e0b04a" stroke-width="2"/>`);
    case 'item_armillary':
      return g(`<path d="M-12 8 L12 8 L6 -6 L-6 -6 Z" fill="#6a5030"/><line x1="0" y1="-6" x2="0" y2="-12" stroke="#8a6a3a" stroke-width="3"/><circle cx="0" cy="-32" r="20" fill="none" stroke="#d4a347" stroke-width="3"/><ellipse cx="0" cy="-32" rx="20" ry="7" fill="none" stroke="#d4a347" stroke-width="2.5"/><ellipse cx="0" cy="-32" rx="20" ry="7" fill="none" stroke="#e8c26a" stroke-width="2" transform="rotate(-23.4 0 -32)"/><ellipse cx="0" cy="-32" rx="7" ry="20" fill="none" stroke="#c48f30" stroke-width="2"/><circle cx="0" cy="-32" r="4" fill="#5fa8ff"/>`);
    case 'item_galileo_scope':
      return g(`<line x1="-18" y1="12" x2="46" y2="-56" stroke="#6b3f22" stroke-width="8" stroke-linecap="round"/><line x1="-6" y1="0" x2="2" y2="-9" stroke="#3a2412" stroke-width="10"/><line x1="24" y1="-32" x2="30" y2="-39" stroke="#3a2412" stroke-width="10"/><circle cx="46" cy="-56" r="5.5" fill="#9fd2ff" stroke="#3a2412" stroke-width="2"/>`);
    case 'item_helio_model':
      return g(`<line x1="0" y1="8" x2="0" y2="-16" stroke="#8a8a96" stroke-width="3"/><ellipse cx="0" cy="-34" rx="26" ry="9" fill="none" stroke="#9fb4e0" stroke-width="1.5"/><ellipse cx="0" cy="-34" rx="16" ry="5.5" fill="none" stroke="#9fb4e0" stroke-width="1.5"/><circle cx="0" cy="-34" r="7" fill="#ffc94a"/><circle cx="16" cy="-35" r="3" fill="#5fa8ff"/><circle cx="-24" cy="-30" r="3" fill="#ff7b54"/>`);
    case 'item_ellipse_scroll':
      return g(`<rect x="-4" y="-38" width="44" height="32" rx="2" fill="#efe3c2" stroke="#b49a6a"/><ellipse cx="18" cy="-22" rx="16" ry="10" fill="none" stroke="#7a3b8a" stroke-width="2"/><circle cx="27" cy="-22" r="2.5" fill="#e0a030"/><rect x="-8" y="-40" width="6" height="36" rx="3" fill="#8a5a36"/>`);
    case 'item_chiljeongsan':
      return g(`<rect x="-10" y="-30" width="30" height="38" rx="2" fill="#2b4a86"/><rect x="4" y="-26" width="9" height="22" fill="#f3efe4"/>${[-24, -14, -4, 4].map((y) => `<circle cx="-6" cy="${y}" r="1.4" fill="#f3efe4"/>`).join('')}<line x1="-6" y1="-28" x2="-6" y2="6" stroke="#f3efe4" stroke-width=".8"/>`);
    case 'item_comet_seeker':
      return g(`<line x1="-12" y1="8" x2="30" y2="-30" stroke="#c9963b" stroke-width="12" stroke-linecap="round"/><circle cx="31" cy="-31" r="7" fill="#9fd2ff" stroke="#8a6420" stroke-width="2"/><path d="M50 -60 Q40 -46 36 -40" stroke="#bfe6ff" stroke-width="2" opacity=".7"/><circle cx="52" cy="-62" r="3" fill="#e6f6ff"/>`);
    case 'item_space_telescope':
      return g(`<rect x="-6" y="-44" width="16" height="40" rx="3" fill="#c9ced8" transform="rotate(20 2 -24)"/><rect x="-30" y="-34" width="18" height="12" fill="#3b5bb6" stroke="#9fb4e0" transform="rotate(20 2 -24)"/><rect x="16" y="-34" width="18" height="12" fill="#3b5bb6" stroke="#9fb4e0" transform="rotate(20 2 -24)"/><ellipse cx="-4" cy="-46" rx="8" ry="3" fill="#6b7386" transform="rotate(20 2 -24)"/>`);
    case 'item_planisphere':
      return g(`<circle cx="6" cy="-18" r="20" fill="#1b2d63" stroke="#e0b04a" stroke-width="2"/><ellipse cx="6" cy="-20" rx="13" ry="9" fill="#0b1638" stroke="#9fb4e0"/>${[[0, -22], [8, -18], [12, -24], [4, -16], [-2, -18]].map(([x, y]) => `<circle cx="${x + 2}" cy="${y}" r="1.2" fill="#fff"/>`).join('')}`);
    case 'item_binoculars':
      return g(`<rect x="-14" y="-20" width="11" height="22" rx="4" fill="#2a2a30"/><rect x="3" y="-20" width="11" height="22" rx="4" fill="#2a2a30"/><rect x="-4" y="-14" width="8" height="6" fill="#3a3a44"/><circle cx="-8.5" cy="-20" r="4" fill="#6fa8ff"/><circle cx="8.5" cy="-20" r="4" fill="#6fa8ff"/>`);
    case 'item_notebook':
      return g(`<rect x="-12" y="-26" width="26" height="32" rx="2" fill="#f4e7c8" stroke="#a88a5a"/>${[-18, -12, -6, 0].map((y) => `<line x1="-8" y1="${y}" x2="10" y2="${y}" stroke="#b9a37a"/>`).join('')}<line x1="14" y1="-30" x2="22" y2="4" stroke="#3d6fb6" stroke-width="3" stroke-linecap="round"/>`);
    default: return '';
  }
}

// ------------------------------------------------------------------ 캐릭터
/**
 * look: { skin(index|hex), hair(index|name), hairColor(index|hex), eyes(index|name), beard? }
 * wear: { hat, outfit, item, acc }
 */
export function avatarSVG(look, wear, opts = {}) {
  const skin = typeof look.skin === 'number' ? LOOK.skin[look.skin] : look.skin;
  const hairStyle = typeof look.hair === 'number' ? LOOK.hair[look.hair] : look.hair;
  const hc = typeof look.hairColor === 'number' ? LOOK.hairColor[look.hairColor] : look.hairColor;
  const eyes = typeof look.eyes === 'number' ? LOOK.eyes[look.eyes] : (look.eyes || 'round');
  const o = outfit(wear.outfit);
  const hasItem = wear.item && wear.item !== 'item_none';
  const hidingHair = ['hat_bonnet'].includes(wear.hat);
  const skinD = shade(skin, -0.12);
  const arm = (d, hx, hy) => `<path d="${d}" stroke="${o.sleeve}" stroke-width="${o.sleeveW}" fill="none" stroke-linecap="round"/>` +
    (o.cuff ? `<circle cx="${hx}" cy="${hy - 5}" r="${o.sleeveW / 2}" fill="${o.cuff}"/>` : '') + `<circle cx="${hx}" cy="${hy}" r="8" fill="${skin}"/>`;
  const eyePair = eyes === 'smile'
    ? `<path d="M76 94 Q83 86 90 94" stroke="#2a2035" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M110 94 Q117 86 124 94" stroke="#2a2035" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : [83, 117].map((x) => `<ellipse cx="${x}" cy="92" rx="6.5" ry="8.5" fill="#2a2035"/><circle cx="${x + 2}" cy="88.5" r="2.5" fill="#fff"/><circle cx="${x - 1.5}" cy="95.5" r="1.2" fill="#fff" opacity=".75"/>`).join('');
  const brow = shade(hc, -0.1);
  const beard = look.beard ? `<path d="M58 94 C60 130 82 144 100 144 C118 144 140 130 142 94 C136 116 122 124 100 124 C78 124 64 116 58 94 Z" fill="${look.beard}"/><path d="M86 112 Q100 104 114 112 Q100 117 86 112 Z" fill="${look.beard}"/>` : '';
  const legs = o.legs
    ? `<rect x="82" y="194" width="15" height="32" rx="6" fill="${o.leg}"/><rect x="103" y="194" width="15" height="32" rx="6" fill="${o.leg}"/><ellipse cx="88" cy="229" rx="12" ry="6.5" fill="${o.shoe}"/><ellipse cx="112" cy="229" rx="12" ry="6.5" fill="${o.shoe}"/>`
    : `<ellipse cx="86" cy="234" rx="12" ry="5.5" fill="${o.shoe}"/><ellipse cx="114" cy="234" rx="12" ry="5.5" fill="${o.shoe}"/>`;
  const svg = [
    `<svg class="avatar" viewBox="-10 -36 220 284" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.label || '캐릭터'}">`,
    opts.shadow !== false ? `<ellipse cx="100" cy="236" rx="56" ry="9" fill="rgba(0,0,0,.35)"/>` : '',
    hidingHair ? '' : hairBack(hairStyle, hc),
    o.back,
    legs,
    o.body,
    accessory(wear.acc, 'neck'),
    arm('M74 140 Q64 162 62 184', 62, 188),
    hasItem ? arm('M126 140 Q140 152 148 163', 150, 167) : arm('M126 140 Q136 162 138 184', 138, 188),
    `<rect x="92" y="118" width="16" height="14" rx="4" fill="${skinD}"/>`,
    `<ellipse cx="53" cy="94" rx="8" ry="10" fill="${skin}"/><ellipse cx="147" cy="94" rx="8" ry="10" fill="${skin}"/>`,
    `<ellipse cx="100" cy="84" rx="46" ry="44" fill="${skin}"/>`,
    `<ellipse cx="71" cy="106" rx="7" ry="4" fill="#ff8a8a" opacity=".35"/><ellipse cx="129" cy="106" rx="7" ry="4" fill="#ff8a8a" opacity=".35"/>`,
    eyePair,
    `<path d="M75 77 Q83 73 90 77" stroke="${brow}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M110 77 Q117 73 125 77" stroke="${brow}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    `<path d="M94 108 Q100 113 106 108" stroke="#7a3b3b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    beard,
    hidingHair ? '' : hairFront(hairStyle, hc),
    accessory(wear.acc, 'face'),
    accessory(wear.acc, 'head'),
    hat(wear.hat, hc),
    hasItem ? handItem(wear.item) : '',
    '</svg>',
  ];
  return svg.join('');
}
export function mentorSVG(id, opts = {}) {
  const m = MENTORS[id];
  return avatarSVG({ eyes: 'round', ...m.look }, { hat: m.costume.hat, outfit: m.costume.outfit, item: m.costume.item, acc: 'acc_none' }, { label: m.ko, ...opts });
}
/** 코스튬 하나만 보여 주는 아이콘 (옷장·보상 카드용) */
export function costumeIcon(id, slot, look) {
  const base = { hat: 'hat_none', outfit: 'outfit_hoodie', item: 'item_none', acc: 'acc_none' };
  return avatarSVG(look || { skin: 0, hair: 0, hairColor: 1, eyes: 0 }, { ...base, [slot]: id }, { shadow: false });
}

// ------------------------------------------------------------------ 천문대 풍경
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const STRUCT = {
  e0: () => `<ellipse cx="0" cy="0" rx="58" ry="12" fill="#5a3878"/><path d="M-50 -2 L50 -2 M-40 6 L40 6 M-20 -10 L-26 10 M10 -10 L6 10" stroke="#f0c75e" stroke-width="2" opacity=".6"/>` +
    `<g transform="translate(48 -8)"><rect x="-7" y="-16" width="14" height="18" rx="3" fill="#3a3a44"/><circle cx="0" cy="-7" r="5" fill="#ff6b4a"/><circle cx="0" cy="-7" r="18" fill="#ff6b4a" opacity=".18"/></g>`,
  e1: () => `<path d="M-64 0 L-50 -46 L50 -46 L64 0 Z" fill="#69707f"/>${[-12, -24, -36].map((y) => `<line x1="${-60 + (-y) * 0.3}" y1="${y}" x2="${60 - (-y) * 0.3}" y2="${y}" stroke="#555b68"/>`).join('')}` +
    `<path d="M-14 0 L-10 -46 L10 -46 L14 0 Z" fill="#5a606d"/><line x1="0" y1="-46" x2="0" y2="-60" stroke="#8a6a3a" stroke-width="4"/>` +
    `<ellipse cx="0" cy="-84" rx="26" ry="26" fill="none" stroke="#c9963b" stroke-width="4"/><ellipse cx="0" cy="-84" rx="26" ry="9" fill="none" stroke="#c9963b" stroke-width="3" transform="rotate(-38 0 -84)"/><line x1="-20" y1="-100" x2="20" y2="-68" stroke="#e0b04a" stroke-width="3"/>`,
  e2: () => `<rect x="-58" y="-10" width="116" height="10" fill="#7a6a58"/>${[-46, -18, 18, 46].map((x) => `<rect x="${x - 3}" y="-74" width="6" height="64" fill="#8a3a2a"/>`).join('')}` +
    `<path d="M-74 -70 Q-40 -82 0 -96 Q40 -82 74 -70 L62 -64 Q0 -84 -62 -64 Z" fill="#2f3340"/><path d="M-74 -70 Q-82 -78 -86 -84 M74 -70 Q82 -78 86 -84" stroke="#2f3340" stroke-width="5" stroke-linecap="round"/>` +
    `<line x1="0" y1="-10" x2="0" y2="-22" stroke="#6a5030" stroke-width="4"/><circle cx="0" cy="-42" r="20" fill="none" stroke="#d4a347" stroke-width="3"/><ellipse cx="0" cy="-42" rx="20" ry="7" fill="none" stroke="#e8c26a" stroke-width="2.5" transform="rotate(-23 0 -42)"/><ellipse cx="0" cy="-42" rx="7" ry="20" fill="none" stroke="#c48f30" stroke-width="2"/>`,
  e3: () => `<line x1="0" y1="-58" x2="-26" y2="0" stroke="#6b3f22" stroke-width="5"/><line x1="0" y1="-58" x2="22" y2="0" stroke="#6b3f22" stroke-width="5"/><line x1="0" y1="-58" x2="2" y2="0" stroke="#5a3418" stroke-width="5"/>` +
    `<line x1="-34" y1="-44" x2="54" y2="-100" stroke="#7a4826" stroke-width="10" stroke-linecap="round"/><circle cx="54" cy="-100" r="6" fill="#9fd2ff" stroke="#3a2412" stroke-width="2"/>`,
  e4: () => `<rect x="-52" y="-70" width="76" height="70" fill="#5b3e33"/><path d="M-60 -70 L-14 -100 L32 -70 Z" fill="#3a2a2a"/><rect x="-40" y="-56" width="30" height="26" fill="#1b2d63" stroke="#e0b04a" stroke-width="2"/>${[[-30, -48], [-22, -40], [-16, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}` +
    `<rect x="30" y="-128" width="30" height="128" fill="#6b4a3a"/><path d="M26 -128 L45 -150 L64 -128 Z" fill="#3a2a2a"/><circle cx="45" cy="-104" r="11" fill="#f4efe6" stroke="#3a2a2a" stroke-width="2"/><line x1="45" y1="-104" x2="45" y2="-111" stroke="#222" stroke-width="2"/><line x1="45" y1="-104" x2="51" y2="-102" stroke="#222" stroke-width="2"/>`,
  e5: () => `<rect x="-10" y="-56" width="20" height="56" fill="#8a909e"/><rect x="-20" y="-6" width="40" height="6" fill="#6b7180"/><circle cx="0" cy="-60" r="8" fill="#5a606d"/>` +
    `<line x1="-50" y1="-38" x2="62" y2="-104" stroke="#e8ebf2" stroke-width="12" stroke-linecap="round"/><line x1="-50" y1="-38" x2="-38" y2="-45" stroke="#333" stroke-width="12"/><circle cx="64" cy="-105" r="7" fill="#9fd2ff" stroke="#8a909e" stroke-width="2"/>`,
  e6: () => `<rect x="-62" y="-10" width="124" height="10" fill="#8a7e6c"/><rect x="-52" y="-60" width="104" height="50" fill="#e8dcc4"/>${[-40, -14, 12, 38].map((x) => `<rect x="${x}" y="-52" width="20" height="34" fill="#c9b48e" stroke="#6b4a2a"/><path d="M${x} -35 L${x + 20} -35 M${x + 10} -52 L${x + 10} -18" stroke="#6b4a2a"/>`).join('')}` +
    `<path d="M-82 -58 Q-40 -72 0 -78 Q40 -72 82 -58 L70 -52 Q0 -68 -70 -52 Z" fill="#33343f"/><path d="M-82 -58 Q-90 -66 -94 -74 M82 -58 Q90 -66 94 -74" stroke="#33343f" stroke-width="6" stroke-linecap="round"/>` +
    `<g transform="translate(-86 0)"><rect x="-4" y="-22" width="8" height="22" fill="#6a5a48"/><path d="M-16 -22 Q0 -4 16 -22 Z" fill="#c9963b"/></g>`,
  e7: () => `<line x1="-50" y1="0" x2="-14" y2="-150" stroke="#7a5230" stroke-width="7"/><line x1="40" y1="0" x2="-14" y2="-150" stroke="#7a5230" stroke-width="7"/><line x1="-40" y1="-40" x2="30" y2="-40" stroke="#7a5230" stroke-width="5"/><line x1="-30" y1="-82" x2="16" y2="-82" stroke="#7a5230" stroke-width="5"/>` +
    `<path d="M-14 -150 L-60 -20 M-14 -150 L52 -10" stroke="#c9b48e" stroke-width="1.2"/><line x1="-38" y1="-12" x2="30" y2="-136" stroke="#3a2a22" stroke-width="18" stroke-linecap="round"/><circle cx="31" cy="-137" r="9" fill="#1b2d63" stroke="#c9963b" stroke-width="2"/>`,
};
const SLOTS_X = { e7: 90, e6: 220, e2: 345, e0: 500, e1: 655, e3: 765, e4: 870, e5: 955 };
const SLOTS_Y = { e7: 300, e6: 312, e2: 300, e0: 346, e1: 316, e3: 306, e4: 306, e5: 300 };

export function sceneSVG(owned, opts = {}) {
  const r = rng(271828);
  let stars = '';
  for (let i = 0; i < 150; i++) {
    const x = r() * 1000, y = r() * 250, s = Math.pow(r(), 3) * 2.2 + 0.4;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(2)}" fill="#e8eeff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  const parts = Object.entries(SLOTS_X).map(([id, x]) => {
    const has = owned.includes(id);
    const sc = id === 'e0' ? 1 : 0.95;
    return `<g transform="translate(${x} ${SLOTS_Y[id]}) scale(${sc})" opacity="${has ? 1 : 0.13}" class="${has ? 'st-own' : 'st-lock'}"><title>${id}</title>${STRUCT[id]()}</g>`;
  }).join('');
  const hst = owned.includes('e8')
    ? `<g transform="translate(250 90) rotate(-18)"><rect x="-18" y="-7" width="36" height="14" rx="3" fill="#d6dae3"/><rect x="-14" y="-28" width="9" height="18" fill="#3b5bb6" stroke="#9fb4e0"/><rect x="-14" y="10" width="9" height="18" fill="#3b5bb6" stroke="#9fb4e0"/><ellipse cx="18" cy="0" rx="3" ry="7" fill="#5a606d"/></g><circle cx="250" cy="90" r="40" fill="#8fb6ff" opacity=".06"/>`
    : `<g transform="translate(250 90) rotate(-18)" opacity=".12"><rect x="-18" y="-7" width="36" height="14" rx="3" fill="#d6dae3"/><rect x="-14" y="-28" width="9" height="18" fill="#3b5bb6"/><rect x="-14" y="10" width="9" height="18" fill="#3b5bb6"/></g>`;
  return `<svg class="scene" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset=".7" stop-color="#111a3d"/><stop offset="1" stop-color="#26305e"/></linearGradient>
      <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16301f"/><stop offset="1" stop-color="#0a1710"/></linearGradient>
      <radialGradient id="mw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9fb4ff" stop-opacity=".16"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1000" height="400" fill="url(#sky)"/>
    <ellipse cx="560" cy="120" rx="560" ry="60" fill="url(#mw)" transform="rotate(-14 560 120)"/>
    ${stars}
    <circle cx="880" cy="70" r="22" fill="#f4efdc"/><circle cx="892" cy="64" r="20" fill="#0a1029"/>
    ${hst}
    <path d="M0 300 Q160 250 330 284 Q520 240 700 280 Q860 250 1000 272 L1000 400 L0 400 Z" fill="#0d1a24"/>
    <path d="M0 326 Q250 296 500 318 Q760 296 1000 318 L1000 400 L0 400 Z" fill="url(#hill)"/>
    ${parts}
  </svg>`;
}
export function structurePreview(id) {
  if (id === 'e8') return `<svg viewBox="-60 -60 120 120"><g transform="rotate(-18)"><rect x="-30" y="-12" width="60" height="24" rx="5" fill="#d6dae3"/><rect x="-22" y="-46" width="15" height="30" fill="#3b5bb6" stroke="#9fb4e0"/><rect x="-22" y="16" width="15" height="30" fill="#3b5bb6" stroke="#9fb4e0"/><ellipse cx="30" cy="0" rx="5" ry="12" fill="#5a606d"/></g></svg>`;
  return `<svg viewBox="-100 -160 200 180"><g>${STRUCT[id]()}</g></svg>`;
}
