/* 화면 목록: [묶음, [화면 키, 이름]] */
export const SCREENS = [
  [
    '팀',
    [
      ['tm', '팀 메인'],
      ['tmb', '팀 메인 · 카드 뒷면'],
      ['tg', '굿즈 메인'],
    ],
  ],
  [
    '굿즈 상세',
    [
      ['gd', '굿즈 상세 · 판매중'],
      ['gde', '굿즈 상세 · 배송 정보 펼침'],
      ['gds', '굿즈 상세 · 품절'],
      ['gdu', '굿즈 상세 · 발매 예정'],
    ],
  ],
  [
    '선수 상세',
    [
      ['pp', '프로필'],
      ['pr', '기록'],
      ['pg', '경기'],
      ['pc', '커리어'],
    ],
  ],
  // 내용이 팀 메인으로 합쳐진 예전 화면. 옆 패널에서만 열림
  [
    '이전 팀 화면',
    [
      ['tr', '팀 · 로스터'],
      ['ti', '팀 · 소개 (트로피 전시관)'],
    ],
  ],
];
const KEYS = SCREENS.flatMap(([, list]) => list.map(([key]) => key));
/* tv: 다른 팀의 팀 메인. LCK 순위에서 팀을 누르면 열림 */
export const isScreen = (key) => KEYS.includes(key) || key === 'tv';
export const isHome = (key) => key === 'tm' || key === 'tmb';
export const isGoods = (key) => ['gd', 'gde', 'gds', 'gdu'].includes(key);
export const isPlayer = (key) => ['pp', 'pr', 'pg', 'pc'].includes(key);
export const isTeamTab = (key) => ['tr', 'ti', 'tg'].includes(key);
/* 섹션 탭이 상단바에 붙기 시작하는 스크롤 위치. 탭이 없는 화면은 null */
export function pinOf(key, scale) {
  const tabsTop = isPlayer(key) ? 510 : key === 'tr' || key === 'ti' ? 368 : null;
  if (tabsTop === null) return null;
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--team-header-height'));
  return Math.ceil(tabsTop - header / scale);
}
