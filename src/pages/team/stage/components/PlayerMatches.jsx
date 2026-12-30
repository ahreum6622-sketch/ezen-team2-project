import { recentMatches } from '../data/season.js';
import { TEAMS } from '../data/teams.js';
import { Section } from './Section.jsx';
import { SmallLogo } from './TeamLogo.jsx';
import { press } from './press.js';

const FOREIGN = ['BLG', 'G2', 'IG', 'JDG', 'KC', 'LGD', 'LYON', 'MKOI', 'NAVI', 'RED', 'VIT', 'WE']; // 로고가 있는 해외 팀

function OpponentLogo({ match }) {
  if (match.code) return <SmallLogo team={match.code} />;
  const name = String(match.opponent);
  return (
    <span className="lg27">
      {FOREIGN.includes(name.toUpperCase()) ? <img src={`lg/x_${name.toLowerCase()}.png`} alt="" /> : name[0]}
    </span>
  );
}
function MatchRow({ team, match }) {
  const { date, event, w, l, win, go, code, opponent } = match;
  const label = `${date} ${code ? TEAMS[code].ko : opponent}전 ${w} 대 ${l} ${win ? '승' : '패'}`;
  return (
    <div className="rw" {...press(go, label)}>
      <i className={win ? 'w' : 'l'}>{win ? '승' : '패'}</i>
      <p>
        <b>{event}</b>
        <small>{date}</small>
      </p>
      <SmallLogo team={team} />
      <s className={win ? 'on' : ''}>{w}</s>
      <u>:</u>
      <s className={win ? '' : 'on'}>{l}</s>
      <OpponentLogo match={match} />
    </div>
  );
}

/* 선수 상세 > 경기. 누르면 경기 탭의 경기 상세 */
export function PlayerMatches({ player }) {
  const { team } = player;
  const matches = recentMatches(team);
  const wins = matches.filter((m) => m.win).length;
  return (
    <Section title={matches.length === 5 ? '최근 5경기' : '최근 경기'}>
      <div className="rc27">
        <div className="hd">
          <SmallLogo team={team} />
          <b>{TEAMS[team].ko}</b>
          <span>{wins}승</span>
          <em>{matches.length - wins}패</em>
        </div>
        {matches.map((m) => (
          <MatchRow key={m.go} team={team} match={m} />
        ))}
      </div>
    </Section>
  );
}
