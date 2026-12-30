// 2026 시즌 기록을 화면에 쓰기 좋은 모양으로. 원본은 public/db.json의 rs
import { RS } from '../state.js';
import { DONE27, NEXT27, PAST26 } from './matches.js';
import { D, TEAMS, TEAM_ORDER } from './teams.js';

/* LCK 순위표 */
export const standings = () =>
  ((RS().matches || {}).standings || []).map(([rank, code, w, l, diff]) => ({
    rank,
    team: TEAM_ORDER.find((k) => TEAMS[k].code === code) || code,
    w,
    l,
    diff,
    rate: Math.round((w / (+w + +l)) * 100) + '%',
  }));

/* 그 팀의 다음 경기 (2027 LCK컵) */
export function nextMatch(team) {
  const [opponent, at, id] = NEXT27[team];
  return { opponent, day: at.slice(2, 10).replaceAll('-', '.'), time: at.slice(11), id };
}

/* 이적: [날짜, 포지션 · 이름, 전 팀 → 새 팀, IN/OUT] */
export const transfersOf = (team) =>
  ((RS().transfers || {})[team] || [])
    .slice(0, 5)
    .map(([date, pos, name, from, to, io]) => ({ date, who: `${pos} · ${name}`, move: `${from} → ${to}`, io }));

/* 상대 팀 이름(기록에 적힌 줄임말) → 팀 코드 */
const ALIAS = { 한진: 'BRO', 브리온: 'BRO', 농심: 'NS', BNK: 'BFX', DN: 'DNS', 디플러스: 'DK', 피어엑스: 'BFX' };
const teamCode = (name) =>
  TEAMS[name]
    ? name
    : ALIAS[name] || TEAM_ORDER.find((k) => [TEAMS[k].ko, TEAMS[k].code, TEAMS[k].store].includes(name));

const pastId = (team, date) => (PAST26.find((m) => m[0] === date && m.slice(1, 3).includes(team)) || [])[3] || '';

/* 최근 5경기: 2027 LCK컵 그룹배틀 다음에 2026 시즌 */
export function recentMatches(team) {
  const cup = DONE27.filter((m) => m[1] === team || m[2] === team).map(([date, a, b, x, y, id]) => {
    const home = a === team;
    return {
      date,
      event: '그룹배틀',
      opponent: home ? b : a,
      w: home ? x : y,
      l: home ? y : x,
      go: 'mopen:' + id,
    };
  });
  const season = (((RS().matches || {}).recent || {})[team] || []).map((r, j) => ({
    date: '2026.' + r[0],
    event: r[3] || '2026 LCK',
    opponent: r[2],
    w: +r[4],
    l: +r[5],
    go: 'mopen:' + pastId(team, '2026.' + r[0]) + ':' + j,
  }));
  return [...cup, ...season].slice(0, 5).map((m) => ({ ...m, code: teamCode(m.opponent), win: m.w > m.l }));
}

/* 주요 챔피언 다섯: [이름, 영문, 경기, KDA, 승률] */
export function championsOf(player) {
  const stat = ((RS().stats || {})[player.team] || {})[player.nick] || {};
  return (stat.champs || []).slice(0, 5).map(([name, en, games, kda, rate]) => ({
    name,
    en,
    games: games == null ? D : String(games),
    kda: kda == null ? D : (+kda).toFixed(1),
    rate: rate == null ? D : Math.round(rate) + '%',
  }));
}

/* 커리어: 유형마다 최근 것부터 네 개 */
export function careerOf(player) {
  const { worlds = [], msi = [], lck = [] } = player.titles;
  const lckTitle = (text) => {
    const [, year, winter, rest] = String(text).match(/(\d{4})(?:-(\d{2}))?\s*(.*)/) || [];
    const stage = (rest || '').replace(/LCK\s*/, '').trim();
    const name = /컵/.test(rest) ? 'LCK컵 우승' : stage ? `LCK ${stage} 우승` : 'LCK 우승';
    return [winter ? '20' + winter : year, name];
  };
  const latest = (rows) =>
    rows
      .filter(([year]) => year)
      .map(([year, text]) => [String(year), text])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 4);
  return [
    [
      '팀 우승',
      latest([
        ...worlds.map((y) => [y, '월드 챔피언십 우승']),
        ...msi.map((y) => [y, 'MSI 우승']),
        ...lck.map(lckTitle),
      ]),
    ],
    ['개인 수상', latest(player.highlights)],
    ['소속 이동', latest(player.career.map(([team, year], j) => [year, team + (j ? ' 입단' : ' 데뷔')]))],
  ].filter(([, rows]) => rows.length);
}
