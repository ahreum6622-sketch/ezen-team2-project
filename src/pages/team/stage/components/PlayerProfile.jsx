import { D, POSK, TEAMS } from '../data/teams.js';
import { RosterStrip } from './RosterStrip.jsx';
import { Section } from './Section.jsx';

/* 항목 · 값 · 보조 설명 */
export function InfoRows({ rows, plain }) {
  return (
    <dl className={plain ? 'kv27 kv28' : 'kv27'}>
      {rows.map(([name, value, sub], i) => (
        <div key={i}>
          <dt>{name}</dt>
          <dd>
            {value}
            {sub ? <small>{sub}</small> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* 선수 상세 > 프로필 */
export function PlayerProfile({ player }) {
  const rows = [
    ['포지션', POSK[player.pos]],
    ['생년월일', player.birth],
    ['데뷔', player.debutYear || D, player.debutYear && player.debutTeam],
    ['소속팀', TEAMS[player.team].code, player.join && `${player.join}년 합류`],
    ['국적', '대한민국'],
  ];
  return (
    <>
      <Section title="선수단">
        <RosterStrip team={player.team} current={player.i} />
      </Section>
      <Section title="기본 프로필">
        <InfoRows rows={rows} plain />
      </Section>
    </>
  );
}
