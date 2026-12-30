// 내용이 팀 메인으로 합쳐진 예전 화면. 옆 패널에서만 열림: tr 로스터 · ti 소개
import { RosterStrip } from '../components/RosterStrip.jsx';
import { Section } from '../components/Section.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { HeroLogo, SmallLogo } from '../components/TeamLogo.jsx';
import { Transfers } from '../components/Transfers.jsx';
import { TrophyStage } from '../components/TrophyStage.jsx';
import { NextIcon } from '../components/icons.jsx';
import { press, toastGo } from '../components/press.js';
import { TEAMS } from '../data/teams.js';
import { RS } from '../state.js';

const TABS = [
  ['tr', '로스터'],
  ['ti', '소개'],
  ['tg', '굿즈'],
];

function Roster({ team }) {
  return (
    <>
      <Section title="선수단">
        <RosterStrip team={team} />
      </Section>
      <Transfers team={team} />
    </>
  );
}
function Intro({ team }) {
  const url = TEAMS[team].url || (RS().homepages || {})[team] || '공식 SNS에서 확인해 주세요';
  return (
    <>
      <div>
        <Section title="수상 이력" />
        <TrophyStage team={team} />
      </div>
      <div className="hp27" {...press(toastGo('공식 홈페이지로 이동해요'))}>
        <SmallLogo team={team} />
        <p>
          <b>공식 홈페이지</b>
          <span>{url}</span>
        </p>
        <NextIcon />
      </div>
    </>
  );
}

export function OldTeam({ screen }) {
  const { key, team } = screen;
  return (
    <div className={`screen old-team ${key}`}>
      <i className="hero-shade" />
      <HeroLogo team={team} />
      <Tabs items={TABS} current={key} />
      <div className="sections">{key === 'tr' ? <Roster team={team} /> : <Intro team={team} />}</div>
    </div>
  );
}
