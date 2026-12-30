// 팀 메인: 선수 카드 → 팀 커리어 → 트로피 → 이적 → 팀 굿즈
//   tm 응원 팀 · tmb 카드가 뒤집힌 채로 시작 · tv 다른 팀(경기 탭 순위에서 열림)
import { PlayerCarousel } from '../components/PlayerCarousel.jsx';
import { Section } from '../components/Section.jsx';
import { HeroLogo } from '../components/TeamLogo.jsx';
import { TeamGoods } from '../components/GoodsCards.jsx';
import { TitleCounts } from '../components/TitleCounts.jsx';
import { Transfers } from '../components/Transfers.jsx';
import { TrophyStage } from '../components/TrophyStage.jsx';
import { titlesOf } from '../data/trophies.js';

export function TeamMain({ screen }) {
  const { team, key } = screen;
  const titles = titlesOf(team);
  const won = Object.values(titles).some((years) => years.length);
  return (
    <div className="screen team-main">
      <HeroLogo team={team} />
      <PlayerCarousel team={team} startFlipped={key === 'tmb'} />
      <div className="sections">
        <div>
          {/* 우승이 한 번도 없는 팀은 0이 세 개 늘어서지 않게 숫자 줄을 뺌 */}
          <Section title="팀 커리어">{won ? <TitleCounts titles={titles} /> : null}</Section>
          <TrophyStage team={team} />
        </div>
        <Transfers team={team} />
        <TeamGoods team={team} />
      </div>
    </div>
  );
}
