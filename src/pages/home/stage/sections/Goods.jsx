import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { DICT } from '../../../../i18n/index.js';
import { asset } from '../asset.js';
import { featuredGoods } from '../data/goods.js';
import { reducedMotion, usePenta } from '../context/PentaContext.jsx';

const query = new URLSearchParams(location.search);
const dict = DICT[query.get('lang')] || DICT.ko;
const spotKey = 'penta-home-goods';
const LAG = 0.26; // 오른쪽 줄(2·4번)이 처져서 출발하는 거리 (카드 높이의 몇 배). 0이면 처음부터 나란함
const SAG = 0.05; // 물감 경계가 전체로 처지는 깊이
const WAVE = 0.055; // 물감 경계의 물결 높이. 0이면 매끈한 곡선
const FILL = 820; // 사진이 덮이는 시간(ms)
const CLEAR = 560; // 다시 걷히는 시간(ms)

const clamp = (v) => Math.max(0, Math.min(1, v));

// 오른쪽 아래가 이름표 길이만큼 파인 카드 테두리
function framePath(w, h, label) {
  const r = 5, n = 21, s = 20, x = w - label - 14;
  if (x - s - 10 < r) {
    return `M5 1H${w - r}Q${w - 1} 1 ${w - 1} 5V${h - n - r}Q${w - 1} ${h - n} ${w - r} ${h - n}H5Q1 ${h - n} 1 ${h - n - r}V5Q1 1 5 1Z`;
  }
  return `M${r} 1H${w - r}Q${w - 1} 1 ${w - 1} ${r}V${h - n - r}Q${w - 1} ${h - n} ${w - r} ${h - n}H${x + 8}C${x - 4} ${h - n} ${x - 6} ${h - n + 6} ${x - 12} ${h - n / 2}S${x - s} ${h - 1} ${x - s - 10} ${h - 1}H${r}Q1 ${h - 1} 1 ${h - r}V${r}Q1 1 ${r} 1Z`;
}

// 위에서 아래로 물결치며 덮이는 모양 (t: 0 = 안 덮임, 1 = 다 덮임)
function wavePath(w, h, t, phase) {
  if (t <= 0) return 'M0 0Z';
  if (t >= 1) return `M0 0H${w}V${h}H0Z`;
  const env = Math.pow(Math.sin(Math.PI * t), 0.6);
  const top = -0.03 * h + t * h * 1.06;
  let d = `M0 0H${w}`;
  for (let i = 36; i >= 0; i--) {
    const u = i / 36;
    const wave = Math.sin(u * 7.4 + phase + t * 5) * 0.72 + Math.sin(u * 12.5 - phase - t * 7) * 0.28;
    d += `L${(u * w).toFixed(1)} ${(top + h * env * (SAG * Math.sin(Math.PI * u) + WAVE * wave)).toFixed(1)}`;
  }
  return d + 'Z';
}

function GoodsCard({ item, index, open, onToggle }) {
  const id = useId();
  const cardRef = useRef(null);
  const labelRef = useRef(null);
  const waveRef = useRef(null);
  const photoRef = useRef(null);
  const progress = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0, frame: '' });

  const paint = useCallback(() => {
    const { clientWidth: w, clientHeight: h } = cardRef.current;
    const t = progress.current;
    const k = 1.14 - 0.14 * t; // 사진이 살짝 큰 상태에서 제자리로
    waveRef.current.setAttribute('d', wavePath(w, h, t, index * 1.9));
    photoRef.current.setAttribute('transform', `translate(${(w / 2) * (1 - k)} ${(h / 2) * (1 - k)}) scale(${k})`);
  }, [index]);

  // 카드 크기와 이름표 길이에 맞춰 테두리 그리기
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = cardRef.current;
      setSize({ w, h, frame: framePath(w, h, labelRef.current.offsetWidth) });
      paint();
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(cardRef.current);
    watch.observe(labelRef.current);
    return () => watch.disconnect();
  }, [paint]);

  // 처음 누르면 사진이 덮이고 다른 상품을 고르면 다시 걷힌다.
  useEffect(() => {
    const from = progress.current;
    const to = open ? 1 : 0;
    if (from === to) return;
    const time = reducedMotion() ? 1 : (open ? FILL : CLEAR) * Math.max(0.35, Math.abs(to - from));
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const p = clamp((now - start) / time);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      progress.current = from + (to - from) * e;
      paint();
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, paint]);

  return (
    <button
      ref={cardRef}
      className={open ? 'gx-card on' : 'gx-card'}
      aria-pressed={open}
      aria-label={`${item.name} ${item.price}, ${open ? dict['detail.more'] : item.photoLabel ?? '착용 사진 보기'}`}
      onClick={onToggle}
    >
      <img className={item.groupPhoto ? 'gx-item gx-group' : 'gx-item'} src={asset(item.image)} alt="" />
      <svg aria-hidden="true">
        <defs>
          <radialGradient id={`${id}bg`} cy="36%" r="75%">
            <stop stopColor="#55535e" />
            <stop offset="1" stopColor="#17171c" />
          </radialGradient>
          <clipPath id={`${id}f`}>
            <path d={size.frame} />
          </clipPath>
          <clipPath id={`${id}w`}>
            <path ref={waveRef} d="M0 0Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}f)`}>
          <g clipPath={`url(#${id}w)`}>
            {/* 투명한 착용 사진도 물결이 지난 부분만 상품을 완전히 가린다. */}
            <rect width={size.w} height={size.h} fill={item.groupPhoto ? '#efefef' : `url(#${id}bg)`} />
            <image
              ref={photoRef}
              href={asset(item.wear)}
              width={size.w}
              height={item.groupPhoto ? Math.max(0, size.h - 21) : size.h}
              preserveAspectRatio={item.groupPhoto ? 'xMidYMid meet' : item.portrait ? 'xMidYMin slice' : 'xMidYMid slice'}
            />
          </g>
        </g>
      </svg>
      <svg className="gx-frame" aria-hidden="true">
        <path d={size.frame} />
      </svg>
      {item.tag && !(open && item.hideTagOnOpen) && <span className="gx-tag">{item.tag}</span>}
      <span className="gx-label" ref={labelRef}>
        {item.name}
        <i>{item.price}</i>
      </span>
    </button>
  );
}

// 굿즈. 스크롤하면 오른쪽 줄이 따라 올라오고, 카드를 누르면 착용 사진이 물감처럼 덮입니다.
export default function Goods() {
  const { fav, scrollRef } = usePenta();
  // 뒤로 가기로 같은 홈에 돌아오면 보고 있던 상품과 위치를 복원한다.
  const entry = query.get('entry');
  const [spot] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(spotKey));
      if (entry && saved?.entry === entry && saved.fav === fav) return saved;
    } catch {}
    return null;
  });
  const [items] = useState(() => featuredGoods(fav, spot?.keys));
  const openGoods = (item) => {
    try {
      sessionStorage.setItem(spotKey, JSON.stringify({
        entry, fav, keys: items.map((g) => g.key), top: scrollRef.current.scrollTop,
      }));
    } catch {}
    parent.postMessage({ type: 'penta-home', action: 'goods', item }, location.origin);
  };
  const [open, setOpen] = useState(null);
  const gridRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    if (spot) scrollRef.current.scrollTop = spot.top;
    try { sessionStorage.removeItem(spotKey); } catch {}
  }, [spot, scrollRef]);

  useEffect(() => {
    if (reducedMotion()) return;
    const box = scrollRef.current;
    const rise = () => {
      const g = gridRef.current.getBoundingClientRect();
      const h = box.clientHeight;
      const p = clamp((h - (g.top - box.getBoundingClientRect().top)) / (h + g.height));
      const card = rightRef.current.firstChild.offsetHeight;
      rightRef.current.style.transform = `translate3d(0, ${(LAG * card * (1 - p)).toFixed(2)}px, 0)`;
    };
    rise();
    box.addEventListener('scroll', rise, { passive: true });
    addEventListener('resize', rise);
    return () => {
      box.removeEventListener('scroll', rise);
      removeEventListener('resize', rise);
    };
  }, [scrollRef]);

  const card = (item, i) => (
    <GoodsCard
      key={item.key}
      item={item}
      index={i}
      open={open === item.key}
      onToggle={() => open === item.key ? openGoods(item.key) : setOpen(item.key)}
    />
  );

  return (
    <section className="gx pg">
      <div className="gx-head">
        <h2>GOODS</h2>
        <button className="gx-more" onClick={() => openGoods()}>
          {dict['match.seeAll']}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 3.5 4.5 4.5L6 12.5" />
          </svg>
        </button>
      </div>
      <div className="gx-grid" ref={gridRef}>
        <div>{items.map((item, i) => i % 2 === 0 && card(item, i))}</div>
        <div ref={rightRef}>{items.map((item, i) => i % 2 === 1 && card(item, i))}</div>
      </div>
    </section>
  );
}
