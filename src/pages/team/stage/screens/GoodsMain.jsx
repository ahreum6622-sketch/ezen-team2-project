// 굿즈 메인: 멤버십 배너 → 상품 네 개 → 공식 스토어
import { GoodsTile } from '../components/GoodsCards.jsx';
import { Section } from '../components/Section.jsx';
import { LinkIcon } from '../components/icons.jsx';
import { press, toastGo } from '../components/press.js';
import { teamGoods } from '../data/goods.js';
import { TEAMS } from '../data/teams.js';
import { S } from '../state.js';

export function GoodsMain({ screen }) {
  const { team } = screen;
  const mixed = S.exit === 'tg' && S.leagueGoods;
  const items = mixed || teamGoods(team).slice(0, 4);
  const { store, logo } = TEAMS[team];
  return (
    <div className="screen goods-main">
      <i className="hero-shade" />
      <div className="sections">
        {!mixed && <img
          className="banner"
          src={`a/ban_${logo}_26.webp`}
          alt={`${store} 멤버십`}
          {...press(toastGo(`${store} 멤버십 정기결제 화면은 준비 중이에요`))}
        />}
        <Section title="상품">
          <div className="goods-tiles">
            {items.map((goods, i) => (
              <GoodsTile key={i} goods={goods} index={i} team={goods.team || team} />
            ))}
          </div>
          {!mixed && <div className="btn" {...press(toastGo('공식 스토어로 이동해요'))}>
            {store} 공식 스토어
            <LinkIcon />
          </div>}
        </Section>
      </div>
    </div>
  );
}
