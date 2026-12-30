import { nextMatch } from '../data/season.js';
import { TEAMS } from '../data/teams.js';
import { logoSrc } from '../state.js';
import { Section } from './Section.jsx';

const Logo = ({ team }) => (
  <span className="next-logo">
    <img src={logoSrc(team)} alt="" style={team === 'GEN' ? { width: 25, height: 25 } : undefined} />
  </span>
);
/* 다가오는 경기. 누르면 경기 탭의 경기 상세 */
export function NextMatch({ team }) {
  const { opponent, day, time, id } = nextMatch(team);
  return (
    <Section title="다가오는 경기" go={'mopen:' + id}>
      <div className="next-card">
        <div className="next-teams">
          <span>
            <Logo team={team} />
            <b>{TEAMS[team].code}</b>
          </span>
          <i>VS</i>
          <span>
            <b>{TEAMS[opponent].code}</b>
            <Logo team={opponent} />
          </span>
        </div>
        <small>
          {day} · {time} · LoL PARK
        </small>
      </div>
    </Section>
  );
}
