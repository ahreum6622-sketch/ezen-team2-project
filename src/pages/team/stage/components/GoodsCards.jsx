// 굿즈 카드: 팀 메인의 가로 줄(GoodsRow)과 굿즈 메인의 두 줄 타일(GoodsTile)
import { UPCOMING, teamGoods } from '../data/goods.js';
import { Section } from './Section.jsx';
import { NextArrow } from './icons.jsx';
import { press } from './press.js';

const BACK = ['#fff', '#f7f5f6']; // 사진 뒤 바탕: 자리마다 번갈아
const cover = (src) => src.startsWith('up/'); // 어두운 티저 그림은 꽉 채움

function GoodsRow({ goods, index, arrow }) {
  const { thumb } = goods;
  return (
    <div className="goods-row" {...press('g:' + index)}>
      <div className="goods-thumb" style={{ background: BACK[index % 2] }}>
        <img
          src={thumb ? thumb.src : goods.src}
          alt=""
          style={
            thumb
              ? { inset: 'auto', left: thumb.x, top: thumb.y, width: thumb.w, height: thumb.h, objectFit: 'cover' }
              : { objectFit: cover(goods.src) ? 'cover' : 'contain' }
          }
        />
      </div>
      <p>
        <b>{goods.n}</b>
        <span>{goods.p}</span>
      </p>
      {arrow ? <NextArrow /> : null}
    </div>
  );
}
/* 맨 아래의 굿즈 두 개. arrow: 줄 오른쪽 화살표(팀 메인 · 미선택) */
export function TeamGoods({ team, arrow }) {
  return (
    <Section title="팀 굿즈" more="tg">
      <div className="goods-rows">
        {teamGoods(team)
          .slice(0, 2)
          .map((goods, i) => (
            <GoodsRow key={i} goods={goods} index={i} arrow={arrow} />
          ))}
      </div>
    </Section>
  );
}

const BADGE = { soldout: '품절', upcoming: '발매 예정' };

export function GoodsTile({ goods, index, team }) {
  const photo = (goods.st === 'upcoming' && UPCOMING[team].timg) || goods.src;
  return (
    <div className={`goods-tile ${goods.st}`} {...press('g:' + index)}>
      <div className="goods-photo" style={{ background: cover(photo) ? '#000' : BACK[index % 2] }}>
        <img src={photo} alt="" style={{ objectFit: cover(photo) ? 'cover' : 'contain' }} />
        {BADGE[goods.st] ? <span className="goods-badge">{BADGE[goods.st]}</span> : null}
      </div>
      <b>{goods.tile || goods.n}</b>
      <span>{goods.p}</span>
    </div>
  );
}
