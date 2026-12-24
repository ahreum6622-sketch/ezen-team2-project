import { useEffect, useState } from 'react';

// 스크롤 위치에 따라 지금 보고 있는 구간을 알려 줍니다.
// header: 순위부터 나타나는 위쪽 헤더 · ranking: 순위 구간 · guide: 직관 가이드 구간
export function useScrollPosition(scrollRef, rankingRef, guideRef) {
  const [position, setPosition] = useState({ header: false, ranking: false, guide: false });
  useEffect(() => {
    const box = scrollRef.current;
    const check = () => {
      const top = box.getBoundingClientRect().top;
      const reached = (el, ratio) => el.getBoundingClientRect().top - top < box.clientHeight * ratio;
      const next = {
        header: reached(rankingRef.current.parentNode, 0.42),
        ranking: reached(rankingRef.current, 0.78),
        guide: reached(guideRef.current, 0.65),
      };
      setPosition((now) => (Object.keys(next).every((k) => now[k] === next[k]) ? now : next));
    };
    box.addEventListener('scroll', check, { passive: true });
    check();
    return () => box.removeEventListener('scroll', check);
  }, [scrollRef, rankingRef, guideRef]);
  return position;
}
