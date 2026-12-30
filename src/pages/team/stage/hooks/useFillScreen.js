import { useLayoutEffect } from 'react';
import { setPhone } from '../store.js';

/* 시안(폭 430)을 휴대폰 폭에 맞춰 꽉 차게. height는 줄이기 전의 높이 */
export function useFillScreen() {
  useLayoutEffect(() => {
    const fit = () => {
      const scale = innerWidth / 430 || 1;
      setPhone({ scale, height: innerHeight / scale });
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
}
