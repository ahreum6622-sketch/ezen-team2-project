import { RS } from '../state.js';
import { POS, TEAMS } from './teams.js';

/* 팀의 i번째 선수(TOP · JGL · MID · BOT · SUP). data/teams.js의 기본 정보에 db.json의 자세한 기록을 더함 */
export function playerOf(team, i) {
  const t = TEAMS[team];
  const [nick, ko, en, birth, debutTeam, debutYear, join] = t.r[i];
  const more = ((RS().players || {})[team] || {})[nick] || {};
  return {
    i,
    team,
    nick,
    up: nick.toUpperCase(),
    ko,
    en,
    birth: more.birth || birth || '비공개',
    debutTeam: more.debutTeam || debutTeam,
    debutYear: more.debutYear || debutYear,
    join: more.join || join,
    koNick: more.ko || (t.koNick ? t.koNick[i] : null),
    titles: more.titles || {},
    highlights: more.highlights || [],
    career: more.career || [],
    pos: POS[i],
    file: `${t.pf}_${nick}`,
  };
}
export const rosterOf = (team) => POS.map((_, i) => playerOf(team, i));
