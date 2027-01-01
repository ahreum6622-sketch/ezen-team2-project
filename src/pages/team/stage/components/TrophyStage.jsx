// 트로피 전시관. 화살표 · 옆으로 밀기 · 위 숫자로 바꿈. 보던 트로피는 밀려나고 새 트로피가 들어옴
import { useEffect, useRef, useState } from 'react';
import { TRO, fmtYears, titlesOf } from '../data/trophies.js';
import { turnTrophy } from '../nav/trophy.js';
import { useTrophy } from '../store.js';
import { phoneScale } from '../ui.js';
import { NextArrow, PrevArrow } from './icons.jsx';
import { press } from './press.js';

/* 별 모양 반짝임의 색: 가운데는 희고 끝으로 갈수록 노을빛·푸른빛이 옅게 갈라짐 */
const GlintInk = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <radialGradient id="glint-ray">
      <stop offset="0" stopColor="#fff" />
      <stop offset="0.22" stopColor="#fffaf0" stopOpacity="0.85" />
      <stop offset="0.5" stopColor="#ffe9c8" stopOpacity="0.45" />
      <stop offset="0.74" stopColor="#b9d3ff" stopOpacity="0.24" />
      <stop offset="1" stopColor="#8fb4ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="glint-core">
      <stop offset="0" stopColor="#fff" />
      <stop offset="0.25" stopColor="#fff" stopOpacity="0.6" />
      <stop offset="1" stopColor="#dfe9ff" stopOpacity="0" />
    </radialGradient>
  </svg>
);
/* 트로피의 밝은 점들이 차례로 한 번씩 반짝임 (12-30 확정값: 세기 30 · 크기 50 · 빠르기 50).
   월즈·MSI는 금속이 밝아서 48로 올려야 LCK만큼 보임 (data/trophies.js의 shine) */
const GLINT = { opacity: 0.3, width: 105, cycle: 11 }; // 진하기 · 가장 큰 별의 폭(px) · 모든 점이 한 번씩 반짝이는 시간(초)
function Glints({ points, shine }) {
  const { opacity, width, cycle } = { ...GLINT, ...shine };
  return (
    <div className="glints" style={{ opacity, '--cycle': `${cycle}s` }}>
      {points.map(([x, y, size], i) => {
        const wide = size * width;
        return (
          <svg
            key={i}
            viewBox="-50 -50 100 100"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: wide,
              height: wide,
              margin: -wide / 2,
              animationDelay: `${(cycle * i) / points.length - 0.5}s`,
            }}
          >
            <g transform="rotate(17)">
              <ellipse rx="36" ry="1.5" fill="url(#glint-ray)" />
              <ellipse rx="1.5" ry="50" fill="url(#glint-ray)" />
            </g>
            <circle r="14" fill="url(#glint-core)" />
          </svg>
        );
      })}
    </div>
  );
}

/* 뒤에 흐린 대회 이름, 트로피 하나, 우승 연도 */
const TOP = 30; // 월즈 트로피의 윗자리. 키워도 이 자리는 그대로이고 세 트로피의 바닥도 계속 같음
function Cup({ team, index, zoom }) {
  const { key, word, glints, shine, big, ...at } = TRO[index];
  const src = zoom > 1 ? big : at.src;
  const [w, h, top] = [at.w * zoom, at.h * zoom, TOP + (at.top - TOP) * zoom];
  const years = titlesOf(team)[key];
  return (
    <>
      <span className={`tro-word ${key}`}>{word}</span>
      <div
        className="tro-cup"
        style={{ left: (430 - w) / 2, top, width: w, height: h, opacity: years.length ? undefined : 0.35 }}
      >
        <img src={src} alt="" />
        {/* 금속에 비친 빛줄기. 트로피 모양으로 오려서 그 위로만 지나감 */}
        <div className="tro-light" style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}>
          <i />
        </div>
        {years.length ? <Glints points={glints} shine={shine} /> : null}
      </div>
      <p className="tro-years">
        {years.length ? fmtYears(years).map((y) => <span key={y}>{y}</span>) : '아직 우승 기록이 없어요'}
      </p>
    </>
  );
}

/* zoom: 트로피 크기(배). 팀 메인은 1.653 (월즈 폭 248) */
export function TrophyStage({ team, zoom = 1 }) {
  const now = useTrophy();
  const [seen, setSeen] = useState(now);
  const [leaving, setLeaving] = useState([]);
  if (seen !== now) {
    setSeen(now);
    if (now.turn !== seen.turn) setLeaving((list) => [...list, { ...now, index: seen.index }]);
  }
  const box = useRef(null);
  const drag = useRef(null);
  const [shift, setShift] = useState(0); // 손가락을 따라 움직인 거리
  const [back, setBack] = useState(false); // 놓아서 제자리로 돌아가는 중

  const release = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.lock !== 'x') return;
    const quick = Math.abs(d.dx) > 20 && performance.now() - d.at < 250;
    if (Math.abs(d.dx) > 50 || quick) turnTrophy(d.dx < 0 ? 1 : -1, d.dx);
    else setBack(true);
    setShift(0);
  };
  // 트랙패드로 옆으로 밀기. 화면이 같이 움직이지 않게 막아야 해서 직접 연결
  useEffect(() => {
    let rest = false;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) <= 20) return;
      e.preventDefault();
      if (rest) return;
      rest = true;
      setTimeout(() => (rest = false), 500);
      turnTrophy(e.deltaX > 0 ? 1 : -1);
    };
    const el = box.current;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div
      ref={box}
      className="tro"
      onPointerDown={(e) => {
        if (e.target.closest('[data-go]')) return;
        drag.current = { x: e.clientX, y: e.clientY, at: performance.now(), dx: 0, lock: null };
        setBack(false);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = (e.clientX - d.x) / phoneScale();
        const dy = (e.clientY - d.y) / phoneScale();
        if (!d.lock && Math.hypot(dx, dy) > 6) {
          d.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (d.lock === 'x') box.current.setPointerCapture(e.pointerId);
        }
        if (d.lock !== 'x') return;
        d.dx = dx * 0.6;
        setShift(d.dx);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <GlintInk />
      {leaving.map((o) => (
        <div
          key={o.turn}
          className="tro-set out"
          style={{
            '--to': `${-o.dir * 140}px`,
            '--from': `${o.from}px`,
            '--op': Math.max(0, 1 - Math.abs(o.from) / 160),
          }}
          onAnimationEnd={() => setLeaving((list) => list.filter((x) => x !== o))}
        >
          <Cup team={team} index={o.index} zoom={zoom} />
        </div>
      ))}
      <div
        key={'in' + now.turn}
        className={`tro-set${now.dir ? ' in' : ''}${back ? ' back' : ''}`}
        style={{
          '--from': `${now.dir * 140}px`,
          transform: shift ? `translateX(${shift}px)` : undefined,
          opacity: shift ? Math.max(0.2, 1 - Math.abs(shift) / 200) : undefined,
        }}
      >
        <Cup team={team} index={now.index} zoom={zoom} />
      </div>
      <span className="tro-arrow prev tap" {...press('tro:-1', '이전 트로피')}>
        <PrevArrow />
      </span>
      <span className="tro-arrow next tap" {...press('tro:1', '다음 트로피')}>
        <NextArrow />
      </span>
    </div>
  );
}
