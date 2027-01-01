import { TEAMS, TROPHY } from './teams.js';

/* 트로피 전시관에서 넘어가는 순서. word: 뒤에 흐리게 적는 대회 이름 · top: 세 트로피가 같은 바닥에 서게 맞춘 자리
   glints: 사진에서 가장 밝게 빛나는 자리 [가로%, 세로%, 크기]. 이 순서대로 하나씩 반짝임 */
export const TRO = [
  {
    key: 'lck',
    word: 'LCK',
    src: 'a/tro_lck_refl2.webp',
    big: 'a/tro_lck_big.webp', // 크게 보일 때 쓰는 선명한 그림 (2배)
    w: 143.5,
    h: 226,
    top: 63.5,
    glints: [
      [90.6, 3.8, 1],
      [42.2, 66, 0.4],
      [19.5, 24.6, 0.55],
      [74.9, 35, 0.35],
      [16, 8, 0.8],
      [53, 22.8, 0.4],
    ],
  },
  {
    key: 'worlds',
    word: 'WORLDS',
    src: 'a/tro_worlds_refl3.webp',
    big: 'a/tro_worlds_big.webp', // 크게 보일 때 쓰는 선명한 그림 (2배)
    w: 150,
    h: 259,
    top: 30,
    shine: { opacity: 0.48 },
    glints: [
      [68.7, 10.4, 1],
      [37, 61.8, 0.65],
      [83.3, 26.3, 0.75],
      [27, 71.8, 0.65],
      [15, 10.8, 0.85],
      [57.3, 53.9, 0.6],
      [72.7, 72, 0.7],
    ],
  },
  {
    key: 'msi',
    word: 'MSI',
    src: 'a/tro_msi_refl2.webp',
    big: 'a/tro_msi_big.webp', // 크게 보일 때 쓰는 선명한 그림 (2배)
    w: 109,
    h: 242,
    top: 49.5,
    shine: { opacity: 0.48 },
    glints: [
      [36.2, 24.6, 0.9],
      [76.1, 68.6, 0.75],
      [47.2, 5, 1],
      [22.9, 68.4, 0.7],
      [73.4, 49.4, 0.7],
      [53.2, 81, 0.7],
    ],
  },
];
/* 팀이 받은 우승 연도 목록 */
export function titlesOf(team) {
  const { msi = [], lck = [] } = TROPHY[team] || {};
  return { worlds: TEAMS[team].worlds || [], msi, lck };
}
/* 처음 보여 줄 트로피: 월즈 우승이 없으면 LCK → MSI 순으로 있는 것부터 */
export function firstTrophy(team) {
  const titles = titlesOf(team);
  const key = ['worlds', 'lck', 'msi'].find((k) => titles[k].length) || 'worlds';
  return TRO.findIndex((t) => t.key === key);
}
/* 같은 해에 두 번 이상이면 2015×2 */
export function fmtYears(years) {
  return [...new Set(years)].map((y) => {
    const n = years.filter((x) => x === y).length;
    return n > 1 ? `${y}×${n}` : y;
  });
}
