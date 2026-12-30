// 트로피 전시관. 화살표 · 옆으로 밀기 · 위 숫자로 바꿈. 보던 트로피는 밀려나고 새 트로피가 들어옴
import { useEffect, useRef, useState } from 'react';
import { TRO, fmtYears, titlesOf } from '../data/trophies.js';
import { turnTrophy } from '../nav/trophy.js';
import { useTrophy } from '../store.js';
import { phoneScale } from '../ui.js';
import { NextArrow, PrevArrow } from './icons.jsx';
import { press } from './press.js';

/* 뒤에 흐린 대회 이름, 트로피 하나, 우승 연도 */
function Cup({ team, index }) {
  const { key, word, src, w, h, top } = TRO[index];
  const years = titlesOf(team)[key];
  return (
    <>
      <span className="tro-word">{word}</span>
      <img
        src={src}
        alt=""
        style={{ left: (430 - w) / 2, top, width: w, height: h, opacity: years.length ? undefined : 0.35 }}
      />
      <p className="tro-years">
        {years.length ? fmtYears(years).map((y) => <span key={y}>{y}</span>) : '아직 우승 기록이 없어요'}
      </p>
    </>
  );
}

export function TrophyStage({ team }) {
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
          <Cup team={team} index={o.index} />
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
        <Cup team={team} index={now.index} />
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
