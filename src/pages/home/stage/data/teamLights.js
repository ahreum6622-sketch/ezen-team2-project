// 확정한 트로피 조명 (2026-12-28 팀원 피드백). 보석과 LCK 조명은 저장본 그대로라 여기에 없습니다.
//   온보딩 · 히어로: 모든 팀 3번 '은은하게' (T1만 30% 더 진하게)
//   하이라이트부터: T1은 14번 '차가운 무대 조명', 나머지는 3번 그대로
// 값의 뜻은 engine/light4.js 참고. b 색 진하기 · w 가운데 흰빛 · l 밝기 · v 히어로 채도 · u 하이라이트 채도 · k 연기 색 · bt/st 빛 온도
const SOFT = { b: 34, w: 78, l: 92, v: 100, u: 100, k: 30 };
const COLD = { b: 55, w: 60, k: 60 };
// 진하기 100일 때의 값. 0이면 3번과 똑같고, 그 사이는 고르게 섞임
const DEEP = { b: 94, w: 28, l: 104, v: 140, u: 100, k: 85 };

const put = (id, look) => Object.fromEntries(Object.entries(look).map(([k, n]) => [`${id}.${k}`, n]));

const T1_DEEP = 30; // T1 온보딩·히어로 진하기 0~100 (확정)

/** v: 저장본 값. 온보딩·히어로 값과 하이라이트 값을 돌려줌 */
export const teamLights = (v) => {
  const t1 = Object.fromEntries(Object.entries(SOFT).map(([k, n]) => [k, n + ((DEEP[k] - n) * T1_DEEP) / 100]));
  const others = { ...put('gen', SOFT), ...put('dk', SOFT) };
  return {
    hero: { ...v, ...others, ...put('t1', t1) },
    high: { ...v, ...others, ...put('t1', COLD), 't1.bt': -70, 't1.st': -70 },
  };
};
