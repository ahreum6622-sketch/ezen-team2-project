// 굿즈 상세: 사진 → 이름·가격 → 사이즈·마킹 → 상품 상세 정보 → 배송 정보 → 아래에 붙는 버튼
//   gd 판매 중 · gde 배송 정보를 펼친 판매 중 · gds 품절 · gdu 발매 예정
import { BuyButton, OptionPicker } from '../components/GoodsOptions.jsx';
import { PhotoSwiper } from '../components/PhotoSwiper.jsx';
import { FoldLabel, ProductInfo } from '../components/ProductInfo.jsx';
import { Shipping } from '../components/Shipping.jsx';
import { AlarmIcon, FoldIcon } from '../components/icons.jsx';
import { press } from '../components/press.js';
import { UPCOMING } from '../data/goods.js';
import { ALERTS, S } from '../state.js';
import { ui } from '../ui.js';

/* 티저 그림 위의 팀 로고 */
const TEASER_LOGO = {
  GEN: ['lg/hero_gen.png', 39.7, true],
  HLE: ['lg/hero_hle.png', 60.2, true],
  KT: ['lg/w_kt.png', 48.2],
  DK: ['lg/hero_dk.png', 79, true],
  NS: ['lg/hero_ns.png', 25.5],
  BFX: ['lg/hero_bfx.png', 34],
  DRX: ['lg/hero_drx.png', 26.2, true],
  DNS: ['lg/hero_dns.png', 18, true],
  BRO: ['lg/w_bro.png', 35.4],
};
function Teaser({ team }) {
  const { full, art, date, cap } = UPCOMING[team];
  if (full) return <img className="cover" src={full} alt="" />;
  const [logo, width, white] = TEASER_LOGO[team];
  const plain = art === 'c'; // 글자 없는 그림: 날짜와 문구를 위에 얹음
  return (
    <>
      <img className="cover" src={`up/${team}${plain ? '_c' : ''}.webp`} alt="" />
      {plain ? (
        <>
          <span className="teaser-date">{date || 'COMING SOON'}</span>
          <span className="teaser-cap">{cap}</span>
        </>
      ) : null}
      <img
        className={white ? 'teaser-logo white' : 'teaser-logo'}
        src={logo}
        alt=""
        style={{ left: 215 - width / 2, width }}
      />
    </>
  );
}

/* 발매 예정: 티저 → 상품 사진. 상품 사진이 없으면 티저 한 장 */
function UpcomingPhoto({ team, name }) {
  const photo = UPCOMING[team].timg;
  if (photo.startsWith('up/')) return <Teaser team={team} />;
  return (
    <PhotoSwiper name={name}>
      <div>
        <Teaser team={team} />
      </div>
      <div className="light">
        <img src={photo} alt={name} />
      </div>
    </PhotoSwiper>
  );
}
function ProductPhoto({ product, team }) {
  if (product.status === 'upcoming') {
    return (
      <div className="product-photo">
        <UpcomingPhoto team={team} name={product.n} />
      </div>
    );
  }
  return (
    <div className="product-photo light">
      <img src={product.src} alt={product.n} />
      {product.status === 'soldout' ? <b className="sold-out">SOLD OUT</b> : null}
    </div>
  );
}

/* 펼치고 접는 제목 */
function FoldTitle({ title, open, go }) {
  return (
    <div className="section-head small">
      <h3>{title}</h3>
      <span className={open ? 'text-link open tap' : 'text-link tap'} {...press(go)}>
        {open ? '접기' : '펼치기'}
        <FoldIcon open={open} />
      </span>
    </div>
  );
}

/* 품절 · 발매 예정: 구매 대신 알림 신청 */
function AlertButton({ product, team }) {
  const word = product.status === 'soldout' ? '재입고' : '발매';
  const id = `goods:${team}:${product.n}`;
  const on = !!ALERTS[id];
  const done = word === '재입고' ? '재입고되면 알림을 보내 드릴게요' : '발매되면 알림을 보내 드릴게요';
  return (
    <div className={on ? 'btn' : 'btn team'} {...press(`alert:${id}|${done}|${word} 알림을 껐어요`)} aria-pressed={on}>
      <AlarmIcon on={on} />
      {word} 알림
    </div>
  );
}

export function GoodsDetail({ screen }) {
  const { key, team, product } = screen;
  const sale = product.status === 'sale';
  const infoOpen = S.gx === product.n;
  const full = infoOpen && S.gi === product.n && !!product.info?.im;
  const shipOpen = sale ? key === 'gde' : S.gs === product.n;
  return (
    <div className="screen goods-detail">
      <ProductPhoto product={product} team={team} />
      <div className="sections">
        <header className="product-name">
          <small>{product.store}</small>
          <h2>{product.n}</h2>
          <strong>{product.p}</strong>
        </header>
        {product.options.map((option) => (
          <OptionPicker key={option.name} product={product} option={option} />
        ))}
        <div>
          <section ref={ui.productInfo} className="fold">
            <FoldTitle title="상품 상세 정보" open={infoOpen} go="gx" />
            {infoOpen ? <ProductInfo product={product} team={team} full={full} /> : null}
          </section>
          <section className="fold">
            <FoldTitle title="배송 정보" open={shipOpen} go={sale ? (shipOpen ? 'gd' : 'gde') : 'gs'} />
            {shipOpen ? <Shipping /> : null}
          </section>
        </div>
      </div>
      <div className={full || !sale ? 'goods-action sticky-button' : 'goods-action'}>
        {full ? (
          <div className="btn image-fold-button" {...press('gi')}><FoldLabel /></div>
        ) : sale ? (
          <BuyButton product={product} />
        ) : (
          <AlertButton product={product} team={team} />
        )}
      </div>
    </div>
  );
}
