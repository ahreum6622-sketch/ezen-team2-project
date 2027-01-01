// 응원 팀을 고르기 전의 팀 메인: 테마 카드 → 다가오는 경기 → LCK 순위 → 팀 굿즈
import { NextMatch } from '../components/NextMatch.jsx';
import { Standings } from '../components/Standings.jsx';
import { TeamGoods } from '../components/GoodsCards.jsx';
import { HeroLogo } from '../components/TeamLogo.jsx';
import { ThemeCards } from '../components/ThemeCards.jsx';
import '../styles/team-main.css';

export function ThemePicker({ screen }) {
  const { team } = screen;
  return (
    <div className="screen theme-picker">
      <HeroLogo team="LCK" />
      <ThemeCards />
      <div className="sections">
        <NextMatch team={team} />
        <Standings />
        <TeamGoods team={team} arrow />
      </div>
    </div>
  );
}
