import { useEffect, useRef, useState } from 'react';
import { asset } from '../asset.js';
import { RANKING, GAMES } from '../data/ranking.js';
import { TEAMS } from '../data/teams.js';
import { createLogoCard, flatLogo } from '../engine/logoCard.js';
import { usePenta } from '../context/PentaContext.jsx';
import css from './Ranking.module.css';

// 아래 목록의 로고: 팀 탭·경기 탭 순위와 같은 그림과 크기 [파일, 폭, 높이]
const LIST_LOGO = {
  GEN: ['c_gen', 21.4, 18.2],
  HLE: ['s_hle', 31, 11.4],
  T1: ['c_t1', 31, 12.5],
  DK: ['s_dk', 31, 10.1],
  KT: ['c_kt', 24.8, 17.3],
  BRO: ['c_bro', 22.9, 21.8],
  NS: ['c_ns', 17.4, 23.2],
  BFX: ['c_bfx', 23.3, 23.3],
  KRX: ['s_drx', 18, 18],
  DNS: ['c_dns', 13, 24],
};
function ListLogo({ id }) {
  const [file, width, height] = LIST_LOGO[id];
  return (
    <span className={css.listLogo}>
      <img src={`${import.meta.env.BASE_URL}team/lg/${file}.png`} alt="" style={{ width, height }} />
    </span>
  );
}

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

const TILT = 0.5; // 카드가 기울고 로고가 움직이는 정도. 1이면 예전 크기(가로 19도 · 세로 16도)

// 입체 로고 대신 보여 주는 평평한 로고. 팀 색을 입힌 그림이 준비되면 바뀌고, 만들지 못하면 원본 그림
function FlatLogo({ team }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    if (!team) {
      setSrc(LCK.image);
      return;
    }
    let alive = true;
    const image = logoOf(team);
    flatLogo({ ...team, image }).then(
      (url) => alive && setSrc(url),
      () => alive && setSrc(image),
    );
    return () => {
      alive = false;
    };
  }, [team]);
  return src && <img className={css.flat} src={src} alt="" />;
}

// LCK 순위. 위쪽 카드는 기울이면 로고가 입체로 움직이고, 아래 목록을 누르면 그 팀 카드로 바뀝니다.
export default function Ranking() {
  const { fav: team, guide, scrollRef, rankingRef, scrollToSection } = usePenta();
  const [index, setIndex] = useState(TEAMS[team].rank); // -1이면 LCK 로고
  const [open, setOpen] = useState(false);
  const [noWebGL, setNoWebGL] = useState(false); // 입체 로고를 그릴 수 없는 기기이거나 그래픽이 잠시 끊겼을 때만 평평한 로고
  const [logoReady, setLogoReady] = useState(false); // 첫 로고가 그려졌는지. 그 뒤로는 새 로고가 준비될 때까지 이전 로고를 그대로 둠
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
    logoRef.current ??= createLogoCard(canvasRef.current, {
      onLost: () => setNoWebGL(true),
      onBack: () => {
        setNoWebGL(false);
        setLogoReady(true);
      },
    });
    if (!logoRef.current) setNoWebGL(true);
    const target = selected ? { ...selected, image: logoOf(selected) } : LCK;
    logoRef.current?.setLogo(target).then((ok) => {
      if (!ok) return;
      setLogoReady(true);
      logoRef.current.prepare(RANKING.map((t) => ({ ...t, image: logoOf(t) }))); // 나머지 팀 로고를 미리 계산해 누르면 바로 바뀌게
    });
    // 카드(.card)에는 opacity·filter 효과를 넣지 말 것: 적용되는 동안 입체(translateZ)가 납작해져 로고가 작아졌다가 커짐
  }, [selected]);

  // 카드 기울이기: 손이나 마우스를 따라가고, 놓으면 정면으로 돌아와 멈춤. 화면에 보일 때만 움직임
  useEffect(() => {
    const stage = stageRef.current,
      card = cardRef.current;
    let x = 0,
      y = 0,
      hand = null,
      shown = false,
      raf = 0;
    const tick = () => {
      raf = 0;
      if (!shown) return;
      raf = requestAnimationFrame(tick);
      if (paused.current) return;
      const toX = hand ? hand[0] : 0;
      const toY = hand ? hand[1] : 0;
      if (x === toX && y === toY) return;
      const near = Math.abs(x - toX) + Math.abs(y - toY) < 0.0007;
      x = near ? toX : x + (toX - x) * 0.16;
      y = near ? toY : y + (toY - y) * 0.16;
      card.style.transform = `rotateX(${-y * 16}deg) rotateY(${x * 19}deg)`;
      card.style.setProperty('--x', `${50 + x * 52}%`);
      card.style.setProperty('--y', `${50 + y * 48}%`);
      logoRef.current?.render(x, y);
    };
    const move = (e) => {
      const b = stage.getBoundingClientRect();
      const at = (v, size) => Math.max(-1, Math.min(1, (2 * v) / size - 1));
      hand = [at(e.clientX - b.left, b.width) * TILT, at(e.clientY - b.top, b.height) * TILT];
    };
    const down = (e) => {
      stage.setPointerCapture(e.pointerId);
      move(e);
    };
    const release = () => (hand = null);
    const seen = new IntersectionObserver(
      (list) => {
        shown = list.at(-1).isIntersecting; // 신호가 몰려 오면 마지막 것이 지금 상태
        if (shown && !raf) tick();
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
        <h2 className={css.heading}>LCK RANKING</h2>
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
            {noWebGL && <FlatLogo team={selected} />}
            <canvas
              ref={canvasRef}
              className={css.logo}
              width="960"
              height="528"
              style={{ opacity: logoReady && !noWebGL ? 1 : 0, transition: 'opacity .2s' }}
            />
            <div className={selected ? css.score : `${css.score} ${css.noRank}`}>
              <strong className={css.holo}>{selected ? index + 1 : <span aria-hidden="true">0</span>}</strong>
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
              <ListLogo id={t.id} />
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
