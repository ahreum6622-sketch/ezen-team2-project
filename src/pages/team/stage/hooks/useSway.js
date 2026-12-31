// 3D 로고가 저절로 은은하게 좌우로 도는 움직임. 화면에 보일 때만 초당 30번 그림
import { useEffect } from 'react';
import { RM } from '../lib/dom.js';
import { getPhone } from '../store.js';

const TURN = 14000; // 좌우로 한 번 다녀오는 시간(ms)
const NOD = 19000; // 위아래로 아주 조금. 주기가 달라서 똑같은 움직임이 반복돼 보이지 않음
const WIDE = 0.32; // 좌우 폭(1이면 약 26도)
const TALL = 0.1;

/* on: 그릴 준비가 됐는지 · draw(x, y) */
export function useSway(ref, on, draw) {
  useEffect(() => {
    if (!on || RM()) return undefined;
    let raf = 0;
    let last = 0;
    let time = 0;
    const step = (now) => {
      raf = requestAnimationFrame(step);
      const gap = now - last;
      if (gap < 32) return;
      last = now;
      if (getPhone().match) return; // 경기 탭이 덮고 있을 때
      time += Math.min(gap, 50); // 잠깐 멈췄다 돌아와도 하던 곳부터
      const grow = Math.min(1, time / 3000); // 정면에서 서서히 시작
      const wave = (period) => Math.sin((time / period) * Math.PI * 2) * grow;
      draw(wave(TURN) * WIDE, wave(NOD) * TALL);
    };
    const seen = new IntersectionObserver((list) => {
      cancelAnimationFrame(raf);
      if (list.at(-1).isIntersecting) raf = requestAnimationFrame(step);
    });
    seen.observe(ref.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [on]);
}
