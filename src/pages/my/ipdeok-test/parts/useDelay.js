import { useEffect, useRef } from 'react';

// 연출이 끝난 뒤 다음으로 넘어가기. 화면이 바뀌면 기다리던 것은 취소됨
export function useDelay() {
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (fn, ms) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };
}
