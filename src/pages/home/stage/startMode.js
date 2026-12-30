// 앱을 열 때 온보딩(트로피가 돌아가는 장면)부터 볼지, 히어로부터 볼지. 고른 값은 이 브라우저에 저장됩니다.
const KEY = 'penta.start';
export const startsAtHero = () => {
  try {
    return localStorage.getItem(KEY) === 'hero';
  } catch {
    return false;
  }
};
export const saveStart = (hero) => {
  try {
    localStorage.setItem(KEY, hero ? 'hero' : 'intro');
  } catch {
    /* 저장이 막힌 브라우저에서는 이번에만 적용 */
  }
};
