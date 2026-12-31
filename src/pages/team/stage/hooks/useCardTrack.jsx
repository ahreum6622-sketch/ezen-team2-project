// 끝없이 넘어가는 카드 줄. 선수 카드와 테마 카드가 같이 씀
//   손가락·트랙패드는 기본 스크롤, 마우스는 끌어서
//   스크롤 길이는 아주 길게 두고, 카드는 두 벌만 만들어 지금 보는 자리로 옮겨 다님(쉬지 않고 넘겨도 끝이 안 나옴)
//   멈추면 같은 카드가 놓이는 가운데 자리로 조용히 되돌림
import { memo, useLayoutEffect, useRef, useState } from 'react';
import { SIDE } from '../data/themeCards.jsx';
import { phoneScale } from '../ui.js';

const STEP = 224.6; // 카드 220 + 간격 4.6
const ROUNDS = 21; // 카드 두 벌이 스크롤 안에서 되풀이되는 횟수. 가운데에서 양쪽으로 10번씩
const mod = (n, m) => ((n % m) + m) % m;

const Rail = memo(function Rail({ total }) {
  return (
    <div className="rail" style={{ width: 210 + total * STEP - 4.6 }}>
      {Array.from({ length: total }, (_, s) => (
        <i key={s} style={{ left: 105 + s * STEP }} />
      ))}
    </div>
  );
});

/* loop 한 벌의 장수 · first 처음 보일 카드
   onMove(위치) 넘기는 동안 계속 · onSlot(카드) 가운데 카드가 바뀔 때 · onRest(카드) 멈췄을 때
   칸(slot)은 스크롤 안의 자리, 카드(card)는 0 ~ loop-1 */
export function useCardTrack({ loop, first, side = SIDE, onMove, onSlot, onRest }) {
  const pool = loop * 2;
  const total = pool * ROUNDS;
  const home = pool * ((ROUNDS - 1) / 2);
  const start = home + first;
  const track = useRef(null);
  const cards = useRef([]);
  const [slot, setSlot] = useState(start);
  const [dragging, setDragging] = useState(false);
  const now = useRef({ slot: start, down: null, dragged: false, touching: false, aim: null, raf: 0, timer: 0 }).current;
  const clamp = (s) => Math.max(0, Math.min(total - 1, s));

  const jump = (s) => {
    const el = track.current;
    el.style.scrollSnapType = 'none';
    el.scrollLeft = s * STEP;
    void el.offsetWidth;
    el.style.scrollSnapType = '';
  };
  /* 가운데에서 멀수록 작고 어둡게 */
  const paint = () => {
    const el = track.current;
    if (!el) return;
    const position = el.scrollLeft / STEP;
    const near = Math.round(position);
    const dot = window.devicePixelRatio || 1;
    cards.current.forEach((card, n) => {
      if (!card) return;
      // 이 카드가 놓일 수 있는 자리 중 지금 보는 곳에서 가장 가까운 칸
      const s = near + mod(n - near + loop, pool) - loop;
      const d = Math.min(1, Math.abs(s - position));
      card.dataset.s = s;
      card.style.transform = `translateX(${Math.round(s * STEP * dot) / dot}px) scale(${1 - 0.14 * d})`;
      card.style.filter = `brightness(${1 - side * d})`;
      card.style.zIndex = d < 0.5 ? 2 : 1;
    });
    if (onMove) onMove(position);
    const s = clamp(near);
    if (s === now.slot) return;
    now.slot = s;
    setSlot(s);
    if (onSlot) onSlot(s % loop);
  };
  const rest = () => {
    const el = track.current;
    if (!el || now.down || now.touching) return;
    const s = Math.round(el.scrollLeft / STEP);
    if (now.aim && s !== now.aim.s && performance.now() - now.aim.t < 1500) {
      restSoon();
      return;
    }
    now.aim = null;
    if (Math.abs(el.scrollLeft - s * STEP) > 2) return;
    if (s < home || s >= home + pool) jump(home + mod(s, pool));
    paint();
    if (onRest) onRest(now.slot % loop);
  };
  const restSoon = () => {
    clearTimeout(now.timer);
    now.timer = setTimeout(rest, 140);
  };
  const scrollTo = (s) => track.current.scrollTo({ left: s * STEP, behavior: 'smooth' });

  useLayoutEffect(() => {
    jump(start);
    paint();
    return () => {
      cancelAnimationFrame(now.raf);
      clearTimeout(now.timer);
    };
  }, []);

  const onPointerUp = (e) => {
    if (!now.down) return;
    const dx = (e.clientX - now.down.x) / phoneScale();
    const from = Math.round(now.down.left / STEP);
    now.down = null;
    setDragging(false);
    restSoon();
    if (!now.dragged) return;
    const steps = Math.max(1, Math.round(Math.abs(dx) / STEP));
    scrollTo(clamp(Math.abs(dx) > 30 ? from + (dx < 0 ? steps : -steps) : Math.round(track.current.scrollLeft / STEP)));
  };
  const onTouch = (e) => {
    now.touching = e.touches.length > 0;
    if (!now.touching) restSoon();
  };
  /* 가운데에서 몇 장 떨어진 카드인지 */
  const away = (n) => Math.min(mod(n - slot, pool), mod(slot - n, pool));
  return {
    slot,
    current: slot % loop,
    /* 만들 카드 두 벌. n: 몇 번째로 만든 카드 · card: 0 ~ loop-1 · on: 가운데 · near: 화면에 보임 */
    pool: Array.from({ length: pool }, (_, n) => ({ n, card: n % loop, on: away(n) === 0, near: away(n) <= 1 })),
    /* 스크롤 길이와 멈추는 자리 */
    rail: <Rail total={total} />,
    /* 누른 칸으로 넘어감. keep: 도착할 때까지 멈춘 것으로 치지 않음 */
    slideTo(s, keep) {
      if (keep) now.aim = { s, t: performance.now() };
      scrollTo(s);
    },
    /* 방금 끌어서 넘긴 것이면 true(누른 것으로 치지 않음) */
    wasDragged() {
      const was = now.dragged;
      now.dragged = false;
      return was;
    },
    card: (n) => (el) => void (cards.current[n] = el),
    props: {
      ref: track,
      className: dragging ? 'track drag' : 'track',
      onScroll() {
        cancelAnimationFrame(now.raf);
        now.raf = requestAnimationFrame(paint);
        restSoon();
      },
      onPointerDown(e) {
        now.dragged = false;
        if (e.pointerType === 'mouse') now.down = { x: e.clientX, left: track.current.scrollLeft, id: e.pointerId };
      },
      onPointerMove(e) {
        if (!now.down) return;
        const dx = (e.clientX - now.down.x) / phoneScale();
        if (!now.dragged && Math.abs(dx) > 5) {
          now.dragged = true;
          setDragging(true);
          track.current.setPointerCapture(now.down.id);
        }
        if (now.dragged) track.current.scrollLeft = now.down.left - dx;
      },
      onPointerUp,
      onPointerCancel: onPointerUp,
      onTouchStart: onTouch,
      onTouchEnd: onTouch,
      onTouchCancel: onTouch,
    },
  };
}
