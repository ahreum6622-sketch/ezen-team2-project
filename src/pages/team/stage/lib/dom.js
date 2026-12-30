import { ui } from '../ui.js';

export const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const idle = (f, ms) =>
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : f()), ms);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const imagesIn = (...refs) => refs.flatMap((r) => (r.current ? [...r.current.getElementsByTagName('img')] : []));

/* 지금 폰 안에 보이는 이미지가 준비될 때까지 기다림(최대 ms) */
export function imagesReady(ms) {
  const p = ui.phone.current.getBoundingClientRect();
  const visible = imagesIn(ui.page, ui.fixed).filter((i) => {
    if (i.loading === 'lazy') return false;
    const r = i.getBoundingClientRect();
    return r.width && r.bottom > p.top && r.top < p.bottom && r.right > p.left && r.left < p.right;
  });
  return Promise.race([wait(ms), Promise.all(visible.map((i) => i.decode().catch(() => {})))]);
}
/* 새로 받는 이미지가 모두 준비될 때까지(최대 ms) */
export function newImagesReady(ms) {
  const loading = imagesIn(ui.page, ui.fixed).filter((i) => !i.complete);
  return Promise.race([wait(ms), Promise.all(loading.map((i) => i.decode().catch(() => {})))]);
}
/* 화면 밖에서만 쓰는 도화지: 글자 폭 재기, 마커 결 만들기 */
export function offscreen(width = 1, height = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}
