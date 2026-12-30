import { TEAMS, TROPHY } from './teams.js';

/* 트로피 전시관에서 넘어가는 순서. word: 뒤에 흐리게 적는 대회 이름 · top: 세 트로피가 같은 바닥에 서게 맞춘 자리 */
export const TRO = [
  { key: 'lck', word: 'LCK', src: 'a/tro_lck_refl2.webp', w: 143.5, h: 226, top: 63.5 },
  { key: 'worlds', word: 'WORLDS', src: 'a/tro_worlds_refl3.webp', w: 150, h: 259, top: 30 },
  { key: 'msi', word: 'MSI', src: 'a/tro_msi_refl2.webp', w: 109, h: 242, top: 49.5 },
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
