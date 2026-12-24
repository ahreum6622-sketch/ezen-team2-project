import { useEffect, useRef, useState } from 'react';
import { asset } from '../asset.js';
import { RANKING, GAMES } from '../data/ranking.js';
import { TEAMS } from '../data/teams.js';
import { createLogoCard } from '../engine/logoCard.js';
import { reducedMotion, usePenta } from '../context/PentaContext.jsx';
import css from './Ranking.module.css';

const logoOf = (t) => asset(`images/logos/ranking/${t.id.toLowerCase()}.png`);
const LCK = {
  id: 'LCK',
  color: '#17131F',
  image: asset('images/logos/ranking/lck.png'),
  outline: asset('images/logos/ranking/lck-outline.png'),
  crop: [0, 1],
};

const gapText = (t, i) => {
  if (i === 0) return '정규 시즌 1위';
  const gap = RANKING[0].win - t.win;
  return gap === 0 ? '1위와 승패 동률' : `1위와 ${gap}경기 차`;
};

// LCK 순위. 위쪽 카드는 기울이면 로고가 입체로 움직이고, 아래 목록을 누르면 그 팀 카드로 바뀝니다.
export default function Ranking() {
  const { team, guide, scrollRef, rankingRef, scrollToSection } = usePenta();
  const [index, setIndex] = useState(TEAMS[team].rank); // -1이면 LCK 로고
  const [open, setOpen] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const logoRef = useRef(null);
  const paused = useRef(false);
  paused.current = !!guide;

  const selected = index < 0 ? null : RANKING[index];
  const choose = (i) => setIndex((i + RANKING.length) % RANKING.length);

  // 응원 팀을 바꾸면 카드도 그 팀으로
  useEffect(() => setIndex(TEAMS[team].rank), [team]);

  // 카드 로고 그리기
  useEffect(() => {
    logoRef.current ??= createLogoCard(canvasRef.current);
    const target = selected ? { ...selected, image: logoOf(selected) } : LCK;
    setLogoReady(false);
    logoRef.current
      ?.setLogo(target, selected || devicePixelRatio > 1.5 ? 960 : 352)
      .then((ok) => ok && setLogoReady(true));
    if (!reducedMotion()) cardRef.current.animate([{ opacity: 0.68 }, { opacity: 1 }], { duration: 225 });
  }, [selected]);

  // 카드 기울이기: 손이나 마우스를 따라가고, 가만히 두면 천천히 흔들림. 화면에 보일 때만 움직임
  useEffect(() => {
    const stage = stageRef.current,
      card = cardRef.current,
      auto = !reducedMotion();
    let x = 0.08,
      y = -0.09,
      hand = null,
      shown = false,
      raf = 0;
    const tick = (time) => {
      raf = 0;
      if (!shown) return;
      raf = requestAnimationFrame(tick);
      if (paused.current) return;
      const toX = hand ? hand[0] : auto ? 0.43 * Math.sin(time * 0.0011) : 0;
      const toY = hand ? hand[1] : auto ? 0.29 * Math.cos(time * 0.00089) : 0;
      if (Math.abs(x - toX) + Math.abs(y - toY) < 0.0007) return;
      x += (toX - x) * 0.16;
      y += (toY - y) * 0.16;
      card.style.transform = `rotateX(${-y * 16}deg) rotateY(${x * 19}deg)`;
      card.style.setProperty('--x', `${50 + x * 52}%`);
      card.style.setProperty('--y', `${50 + y * 48}%`);
      logoRef.current?.render(x, y);
    };
    const move = (e) => {
      const b = stage.getBoundingClientRect();
      const at = (v, size) => Math.max(-1, Math.min(1, (2 * v) / size - 1));
      hand = [at(e.clientX - b.left, b.width), at(e.clientY - b.top, b.height)];
    };
    const down = (e) => {
      stage.setPointerCapture(e.pointerId);
      move(e);
    };
    const release = () => (hand = null);
    const seen = new IntersectionObserver(
      ([entry]) => {
        shown = entry.isIntersecting;
        if (shown && !raf) tick(0);
      },
      { root: scrollRef.current },
    );
    seen.observe(stage);
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) stage.addEventListener(n, release);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      for (const n of ['pointerup', 'pointerleave', 'pointercancel']) stage.removeEventListener(n, release);
    };
  }, [scrollRef]);

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    choose(index + (e.key === 'ArrowLeft' ? -1 : 1));
  };

  const pickRow = (i) => {
    choose(i);
    const hidden = stageRef.current.getBoundingClientRect().top < scrollRef.current.getBoundingClientRect().top + 48;
    if (hidden) scrollToSection(rankingRef);
  };

  return (
    <section id="ranking" ref={rankingRef} className={css.ranking} style={{ '--c': selected?.color ?? '#7246E8' }}>
      <div className={css.main}>
        <h2 className={css.heading}>LCK 순위</h2>
        <div
          ref={stageRef}
          className={css.stage}
          tabIndex={0}
          aria-label="팀 카드. 좌우 방향키로 팀 변경"
          onKeyDown={onKeyDown}
        >
          <div ref={cardRef} className={css.card}>
            <div className={css.plate} />
            <div className={css.foil} />
            <div className={css.meta}>
              <span className={css.holo}>{selected?.id ?? 'LCK'}</span>
              {selected && <small>LCK</small>}
            </div>
            {!logoReady && <img className={css.flat} src={selected ? logoOf(selected) : LCK.image} alt="" />}
            <canvas
              ref={canvasRef}
              className={css.logo}
              width="960"
              height="528"
              style={{ visibility: logoReady ? 'visible' : 'hidden' }}
            />
            <div className={selected ? css.score : `${css.score} ${css.noRank}`}>
              <strong className={css.holo}>{selected ? index + 1 : '-'}</strong>
              <span>위</span>
            </div>
            {selected && (
              <div className={css.record}>
                승률 <b>{Math.round((selected.win / GAMES) * 100)}%</b>
                {`  ·  ${selected.win}승 ${GAMES - selected.win}패  ·  ${gapText(selected, index)}`}
              </div>
            )}
          </div>
        </div>
        {(open ? RANKING : RANKING.slice(0, 3)).map((t, i) => (
          <button key={t.id} className={i === index ? `${css.row} ${css.active}` : css.row} onClick={() => pickRow(i)}>
            <span className={css.number}>{i + 1}</span>
            <span className={css.name}>
              <img src={asset(`images/logos/list/${t.id.toLowerCase()}.png`)} alt="" />
              {t.name}
            </span>
            <span className={css.result}>{`${t.win}승 ${GAMES - t.win}패`}</span>
          </button>
        ))}
        <button className={css.more} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? '접기' : `4~${RANKING.length}위 더보기`}
        </button>
      </div>
    </section>
  );
}
