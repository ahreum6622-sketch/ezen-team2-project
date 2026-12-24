// 응원 팀. color는 버튼과 헤더 색, team·rgb는 화면 안에서 쓰는 팀 색입니다.
// rank는 순위 카드에 처음 보일 팀의 자리(data/ranking.js에서 0부터 센 순서), -1이면 LCK 로고
export const TEAMS = {
  none: { label: 'LCK', short: 'LCK', color: '#7246E8', ink: '#fff', team: '#48188D', rgb: '72,24,141', rank: -1 },
  t1: { label: 'T1', short: 'T1', color: '#E4002B', ink: '#fff', team: '#E4002B', rgb: '228,0,43', rank: 2 },
  gen: { label: '젠지', short: 'GEN', color: '#E5B967', ink: '#111', team: '#E5B967', rgb: '229,185,103', rank: 0 },
  dk: { label: '담원', short: 'DK', color: '#0EC7B5', ink: '#111', team: '#0EC7B5', rgb: '14,199,181', rank: 3 },
};

// 위쪽에 흐르는 LCK 2026 띠의 순서. id는 styles/05-section-titles.css의 .lb-{id} 로고와 이어집니다.
export const LCK_BAND = [
  ['t1', 'T1'],
  ['gen', 'GEN'],
  ['hle', 'HLE'],
  ['kt', 'KT'],
  ['dk', 'DK'],
  ['bfx', 'BFX'],
  ['ns', 'NS'],
  ['bro', 'BRO'],
  ['drx', 'KRX'],
  ['dns', 'DNS'],
];
