import { useSyncExternalStore } from 'react';

// POG 배경 밝기, 선수 조명과 굿즈 보는 방식. 비교하려고 만든 값이라, 확정하면 FIRST를 고치고 components/ScenePanel.jsx를 지우면 됩니다.
export const FIRST = {
  pog: 135, // POG 배경 사진 밝기(%). 100 = 원래 사진
  shine: 65, // POG 선수에게 비추는 조명(%). 0 = 조명 없음
  face: 'side', // POG 사진: 'side' 옆모습 · 'front' 정면 · 'new' 새 사진(포즈)
  seat: 'pick', // 좌석 로고: 'pick' 고른 좌석이 로고로 바뀜 · 'fill' 1번 팀 색 좌석 · 'line' 4번 테두리와 로고
  band: 64, // LCK 배너 두께(px). 전에는 42
  bandSize: 125, // 배너 안의 로고와 글자 크기(%)
  goods: '2d', // '2d' 사진(12/27 확정) · '3d' 돌아가는 입체
};
const KEY = 'penta.scene.1';
let state = FIRST;
try {
  const v = JSON.parse(localStorage.getItem(KEY)) ?? {};
  state = {
    pog: v.pog >= 60 && v.pog <= 220 ? v.pog : FIRST.pog,
    shine: v.shine >= 0 && v.shine <= 100 ? v.shine : FIRST.shine,
    face: ['side', 'front', 'new'].includes(v.face) ? v.face : FIRST.face,
    seat: ['pick', 'fill', 'line'].includes(v.seat) ? v.seat : FIRST.seat,
    band: v.band >= 42 && v.band <= 120 ? v.band : FIRST.band,
    bandSize: v.bandSize >= 80 && v.bandSize <= 200 ? v.bandSize : FIRST.bandSize,
    goods: ['2d', '3d'].includes(v.goods) ? v.goods : FIRST.goods,
  };
} catch {
  /* 저장이 막힌 브라우저 */
}
const hears = new Set();
export const scene = {
  set(change) {
    state = { ...state, ...change };
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* 이번에만 유지 */
    }
    hears.forEach((f) => f());
  },
};
export const useScene = () =>
  useSyncExternalStore(
    (f) => (hears.add(f), () => hears.delete(f)),
    () => state,
  );
