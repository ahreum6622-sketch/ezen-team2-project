import { careerOf } from '../data/season.js';
import { WSK } from '../data/teams.js';
import { InfoRows } from './PlayerProfile.jsx';
import { Section } from './Section.jsx';
import { SkinRow } from './SkinRow.jsx';

function Counts({ titles }) {
  return (
    <div className="tr27">
      {[
        ['월즈 우승', titles.worlds],
        ['MSI 우승', titles.msi],
        ['LCK 우승', titles.lck],
      ].map(([name, years]) => (
        <div key={name}>
          <b>{(years || []).length}</b>
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}
function WorldsSkins({ skins }) {
  return (
    <Section title="월즈 우승 스킨">
      <SkinRow label={`월즈 우승 스킨 ${skins.length}개`}>
        {skins.map(([id, year, champion]) => (
          <figure key={id} role="listitem">
            <img src={`a/ws/${id}.webp`} alt={`${year} 월드 챔피언십 우승 기념 스킨, ${champion}`} draggable={false} />
            <figcaption>
              <b>{champion}</b>
              <span>{year}</span>
            </figcaption>
          </figure>
        ))}
      </SkinRow>
    </Section>
  );
}

/* 선수 상세 > 커리어 */
export function PlayerCareer({ player }) {
  const skins = WSK[player.up];
  return (
    <>
      <Section title="선수 커리어">
        <Counts titles={player.titles} />
      </Section>
      {skins ? <WorldsSkins skins={skins} /> : null}
      {careerOf(player).map(([title, rows]) => (
        <Section key={title} title={title}>
          <InfoRows rows={rows} />
        </Section>
      ))}
    </>
  );
}
