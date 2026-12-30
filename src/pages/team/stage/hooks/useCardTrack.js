// 끝없이 넘어가는 카드 줄. 선수 카드와 테마 카드가 같이 씀
//   손가락·트랙패드는 기본 스크롤, 마우스는 끌어서. 멈추면 양 끝의 복제 카드에서 가운데 벌로 조용히 되돌림
import { useLayoutEffect, useRef, useState } from 'react';
import { SIDE } from '../data/themeCards.jsx';
import { phoneScale } from '../ui.js';

const STEP = 224.6; // 카드 220 + 간격 4.6
const CENTER = 215;
const FIRST = 105 + 110; // 첫 카드의 가운데

/* total 카드 수(복제 포함) · home 가운데 벌이 시작하는 칸 · loop 한 벌의 장수 · start 처음 보일 칸
   onMove(위치) 넘기는 동안 계속 · onSlot(칸) 가운데 카드가 바뀔 때 · onRest(칸) 멈췄을 때 */
export function useCardTrack({ total, home, loop, start, onMove, onSlot, onRest }) {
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
    const middle = el.scrollLeft + CENTER;
    cards.current.forEach((card, s) => {
      if (!card) return;
      const d = Math.min(1, Math.abs(FIRST + s * STEP - middle) / STEP);
      card.style.transform = `scale(${1 - 0.14 * d})`;
      card.style.filter = `brightness(${1 - SIDE * d})`;
      card.style.zIndex = d < 0.5 ? 2 : 1;
    });
    if (onMove) onMove(el.scrollLeft / STEP);
    const s = clamp(Math.round(el.scrollLeft / STEP));
    if (s === now.slot) return;
    now.slot = s;
    setSlot(s);
    if (onSlot) onSlot(s);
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
    if (s < home || s >= home + loop) jump(home + ((((s - home) % loop) + loop) % loop));
    paint();
    if (onRest) onRest(now.slot);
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
    if (!now.dragged) return;
    const steps = Math.max(1, Math.round(Math.abs(dx) / STEP));
    scrollTo(clamp(Math.abs(dx) > 30 ? from + (dx < 0 ? steps : -steps) : Math.round(track.current.scrollLeft / STEP)));
  };
  const onTouch = (e) => {
    now.touching = e.touches.length > 0;
    if (!now.touching) restSoon();
  };
  return {
    slot,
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
    card: (s) => (el) => void (cards.current[s] = el),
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
