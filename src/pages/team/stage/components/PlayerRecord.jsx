import { championsOf } from '../data/season.js';
import { seasonRec } from '../data/seasonRecord.js';
import { champId } from '../data/teams.js';
import { SeasonRecord } from './SeasonRecord.jsx';
import { Section } from './Section.jsx';

/* 선수 상세 > 기록. fresh: 화면을 새로 열었을 때만 막대가 차오름 */
export function PlayerRecord({ player, fresh }) {
  return (
    <>
      <Section title="시즌 기록">
        <SeasonRecord stats={seasonRec(player.nick, player.pos)} animate={fresh} />
      </Section>
      <Section title="주요 챔피언">
        <div className="ch27">
          <div className="hd">
            <span>챔피언</span>
            <i>경기</i>
            <i>KDA</i>
            <i>승률</i>
          </div>
          {championsOf(player).map((c) => (
            <div key={c.en} className="rw">
              <img src={`ch/${champId(c.en)}.png`} alt="" />
              <span>{c.name}</span>
              <i>{c.games}</i>
              <i>{c.kda}</i>
              <i>{c.rate}</i>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
