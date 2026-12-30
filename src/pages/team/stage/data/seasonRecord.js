import { RS } from '../state.js';

/* 시즌 기록 (Figma 3093:34045). 자료: gol.gg
   · 기준: 2026 LCK 1–2라운드. 순위와 막대는 같은 포지션에서 20세트 이상 뛴 선수끼리 비교
   · 색이 차는 길이: 킬 관여율은 그 퍼센트 그대로(56.3%면 56.3%), KDA와 분당 CS는 퍼센트가 아니라서 포지션 최고 기록을 가득 찬 상태로 봄
   · 1–2라운드에 20세트를 못 채운 선수(FenRir · Frog · Sharvel · Peter)는 2026 LCK 시즌 전체 기록을 보여 주고, 순위 대신 출전 세트 수를 적음 */
export function getStatPercentage(value, maxValue) {
  if (!Number.isFinite(value) || !Number.isFinite(maxValue) || maxValue <= 0 || value < 0) return 0;
  return Math.min(100, (value / maxValue) * 100);
}
const same = (nick) => (row) => row[0].toLowerCase() === nick.toLowerCase();

export function seasonRec(nick, pos) {
  const data = RS().r12 || { rows: [], season: [], min: 20 };
  const pool = data.rows.filter((r) => r[1] === pos && r[2] >= data.min);
  const ranked = pool.find(same(nick));
  const me = ranked || (data.season || []).find(same(nick));
  return [
    ['KDA', 3, ''],
    ['킬 관여율', 4, '%'],
    ['분당 CS', 5, ''],
  ].map(([l, i, unit]) => {
    const values = pool.map((r) => r[i]);
    const best = Math.max(...values);
    const value = me ? me[i] : NaN;
    if (!Number.isFinite(value)) return { l, v: '-', r: '기록 없음', pct: 0, pos };
    const share = unit === '%'; // 이미 퍼센트인 기록은 그 값만큼만 채움
    const stat = { l, v: value.toFixed(1) + unit, pct: getStatPercentage(value, share ? 100 : best), pos };
    if (!ranked) return { ...stat, r: `시즌 전체 ${me[2]}세트` };
    const tie = values.filter((x) => x === value).length > 1 ? '공동 ' : '';
    return {
      ...stat,
      r: `${pos} ${tie}${1 + values.filter((x) => x > value).length}위`,
      rank: true,
      max: share ? undefined : best.toFixed(1),
    };
  });
}
