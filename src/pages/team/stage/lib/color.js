import { PVC } from '../data/themeCards.jsx';
import { FV, TH } from '../state.js';

// ---------- team color: T1 red → team color, keeping each shade's brightness ----------
export const hex2rgb = (h) => {
  h = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
};
export const relL = (c) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const cRatio = (a, b) => {
  const x = relL(a),
    y = relL(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// 12-26 규칙 '팀 색 위 글자': 젠지·DK·한화·KT·키움·BNK = #0C0C0C, 미선택·T1·농심·DN·한진 = 흰색
export const dsInk = () =>
  ['GEN', 'DK', 'HLE', 'KT', 'DRX', 'BFX'].includes(TH().code) ? 'rgb(12,12,12)' : 'rgb(245,245,245)';
// 경기 탭 일정의 진행 중 경기(2027.01.15 17:00)와 같은 값
export const NTD = () => {
  const k = FV();
  return `rgb(${(PVC[k] || PVC.NONE).d})`;
};
export function accentOf(hex) {
  let c = hex2rgb(hex);
  for (let i = 0; i < 20 && cRatio(c, [12, 12, 12]) < 4.5; i++) c = c.map((v) => Math.round(v + (255 - v) * 0.12));
  return c;
}
