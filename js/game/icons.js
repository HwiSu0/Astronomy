// =====================================================================
//  icons.js — 게임 화면용 선 아이콘 (24×24, currentColor). 장식용 이모지 대신 쓴다.
// =====================================================================
const P = {
  // 메뉴
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
  board: '<rect x="5" y="4.5" width="14" height="16.5" rx="1.5"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4.5"/>',
  mentor: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5Z"/><path d="M6.5 11v4.5c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11"/><path d="M21.5 9v5"/>',
  dome: '<path d="M3 20.5h18"/><path d="M5.5 20.5v-7a6.5 6.5 0 0 1 13 0v7"/><path d="M12 7v-2.5M12 7l2 6.5"/><rect x="9.5" y="16" width="5" height="4.5"/>',
  hanger: '<path d="M10 7.2a2 2 0 1 1 2.8 1.8c-.5.3-.8.8-.8 1.3v.9"/><path d="M12 11.2 3 17.5h18Z"/>',
  medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 6 3.5M15.5 10 18 3.5M9 3.5h6"/><path d="m12 11.8.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2Z"/>',
  dust: '<path d="M12 3.5 13.6 10.4 20.5 12 13.6 13.6 12 20.5 10.4 13.6 3.5 12 10.4 10.4Z"/>',
  flame: '<path d="M12 3.5c2.8 3.4 5.5 5.6 5.5 9.5a5.5 5.5 0 0 1-11 0c0-2.6 1.5-4 2.6-5.7.8 1.6 1.6 2.6 2.9 2.9-.2-2.5-.6-4.4 0-6.7Z"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  telescope: '<path d="m3.5 12.5 13-6 1.5 3.3-13 6Z"/><path d="m18 9.8 2.8-1.3-1.5-3.3-2.8 1.3"/><path d="M11 13.5 8 21M12.5 13l3 8M11.7 13.3v7.7"/>',
  book: '<path d="M4 5.5c2.7-1 5.3-1 8 .5 2.7-1.5 5.3-1.5 8-.5v13c-2.7-1-5.3-1-8 .5-2.7-1.5-5.3-1.5-8-.5Z"/><path d="M12 6v13"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sky: '<path d="M12 3.5 13 7l3.5 1L13 9l-1 3.5L11 9 7.5 8 11 7Z"/><circle cx="18" cy="15" r="1.2"/><circle cx="6" cy="17" r="1.2"/><circle cx="13" cy="19" r="1"/>',
  up: '<path d="M12 19.5v-15M5.5 11 12 4.5 18.5 11"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  // 개념
  celestial: '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3"/><path d="M12 3.5v17"/>',
  horizon: '<circle cx="12" cy="12" r="8.5"/><path d="m12 6 2 6-2 6-2-6Z"/><path d="M12 3.5V2M12 22v-1.5"/>',
  equatorial: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
  diurnal: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v4.5H15"/><circle cx="12" cy="12" r="1.5"/>',
  annual: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  sphtrig: '<path d="M12 4c2 4.5 4.6 8.4 8 12-5.2.5-10.8.5-16 0 3.4-3.6 6-7.5 8-12Z"/><circle cx="12" cy="4" r="1.2"/>',
  moon: '<path d="M15.5 3.8A8.5 8.5 0 1 0 20.2 15 7 7 0 0 1 15.5 3.8Z"/>',
  planets: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-20 12 12)"/>',
  kepler: '<ellipse cx="12" cy="12" rx="9" ry="5.5"/><circle cx="16.5" cy="12" r="1.5"/><circle cx="5.5" cy="9.5" r="1.2"/>',
  eclgal: '<path d="M12 12c0-1.5 1.5-2.5 3-2 2.5.8 2.8 4.3.5 6-3 2.3-7.6.8-8.5-3-1-4.3 2.8-8 7-7.6 5 .5 8 5.3 6.5 10"/>',
  // 티어
  t_dust: '<circle cx="7" cy="14" r="1.6"/><circle cx="12" cy="9" r="1.2"/><circle cx="16.5" cy="15" r="1.8"/><circle cx="12.5" cy="17.5" r="1"/>',
  t_asteroid: '<path d="M8 5.5 14.5 4l5 4.5-.5 6.5-4.5 4.5-7 .5L4 14l.5-5Z"/><circle cx="10" cy="10" r="1.3"/><circle cx="14.5" cy="14" r="1.8"/>',
  t_moon: '<path d="M15.5 3.8A8.5 8.5 0 1 0 20.2 15 7 7 0 0 1 15.5 3.8Z"/>',
  t_planet: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-20 12 12)"/>',
  t_star: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>',
  t_giant: '<circle cx="11" cy="12" r="8"/><circle cx="20" cy="6" r="1.5"/>',
  t_nebula: '<path d="M6.5 17.5a3.5 3.5 0 0 1-.4-7 5 5 0 0 1 9.5-1.6 4 4 0 0 1 2.4 8.6Z"/><circle cx="12" cy="13" r="1"/>',
  t_galaxy: '<path d="M12 12c0-1.5 1.5-2.5 3-2 2.5.8 2.8 4.3.5 6-3 2.3-7.6.8-8.5-3-1-4.3 2.8-8 7-7.6 5 .5 8 5.3 6.5 10"/><circle cx="12" cy="12" r="1.2"/>',
};
export const hasIcon = (name) => Object.prototype.hasOwnProperty.call(P, name);
export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || P.dust}</svg>`;
}
