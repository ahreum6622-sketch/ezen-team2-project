// 선수 상세: 큰 사진과 이름 → 탭(프로필 · 기록 · 경기 · 커리어)
import { PlayerCareer } from '../components/PlayerCareer.jsx';
import { PlayerMatches } from '../components/PlayerMatches.jsx';
import { PlayerPhoto } from '../components/PlayerPhoto.jsx';
import { PlayerProfile } from '../components/PlayerProfile.jsx';
import { PlayerRecord } from '../components/PlayerRecord.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { playerOf } from '../data/players.js';
import { TEAMS } from '../data/teams.js';
import { logoSrc } from '../state.js';

const TABS = [
  ['pp', '프로필'],
  ['pr', '기록'],
  ['pg', '경기'],
  ['pc', '커리어'],
];
const CONTENT = { pp: PlayerProfile, pr: PlayerRecord, pg: PlayerMatches, pc: PlayerCareer };

function Hero({ player }) {
  return (
    <header className="player-hero">
      <div className="player-hero-photo">
        <PlayerPhoto file={player.file} width={505} style={{ left: -38, top: 110 }} />
      </div>
      <div className="player-name">
        <p>
          <img src={logoSrc(player.team)} alt="" />
          <span>{TEAMS[player.team].code}</span>
          <i />
          <span className="sub">{player.pos}</span>
        </p>
        <h1>{player.up}</h1>
        <p>
          <span>{player.ko}</span>
          <span className="sub">{player.en}</span>
        </p>
      </div>
    </header>
  );
}

export function PlayerDetail({ screen }) {
  const { key, team, fresh } = screen;
  const player = playerOf(team, screen.player);
  const Content = CONTENT[key];
  return (
    <div className={`screen player-detail ${key}`}>
      <Hero player={player} />
      <Tabs items={TABS} current={key} />
      <div className="sections">
        <Content player={player} fresh={fresh} />
      </div>
    </div>
  );
}
