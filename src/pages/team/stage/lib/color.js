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
/* 알림 점: 지금 화면의 팀 색. 기본 테마만 예외로 노랑 */
export const NTD = () => (FV() === 'NONE' ? `rgb(${PVC.NONE.d})` : lift(TH().col, [12, 12, 12], 3));
export function accentOf(hex) {
  let c = hex2rgb(hex);
  for (let i = 0; i < 20 && cRatio(c, [12, 12, 12]) < 4.5; i++) c = c.map((v) => Math.round(v + (255 - v) * 0.12));
  return c;
}
/* hex → [색상 0~360, 채도 0~1, 밝기 0~1] */
const toHsl = (hex) => {
  const [r, g, b] = hex2rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const light = max - d / 2;
  if (!d) return [0, 0, light];
  const hue = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(((hue * 60) % 360) + 360) % 360, d / (1 - Math.abs(2 * light - 1)), light];
};
const fromHsl = ([h, s, l]) =>
  [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  });
/* 색감은 그대로 두고, 바탕(base)과 min:1로 구분될 때까지만 밝기를 올림 */
export const lift = (hex, base, min) => {
  const [h, s, start] = toHsl(hex);
  let l = start;
  while (l < 0.9 && cRatio(fromHsl([h, s, l]), base) < min) l += 0.004;
  return `rgb(${fromHsl([h, s, l]).join(',')})`;
};
/* 빛으로 쓸 팀 색: 색감은 그대로 두고 밝기만 올림 */
export const lightOf = ({ col, light }) => {
  const [h, s, l] = toHsl(light || col);
  return `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round((l + (1 - l) * 0.32) * 100)}%)`;
};
/* 선수 카드의 선: 팀 색 + 검정 50%. 남색 띠와 1.3:1도 차이 나지 않는 어두운 팀(한진·농심)만 1.5:1까지 밝힘 */
const NAVY = [20, 24, 36];
export const lineOf = ({ col }) => {
  const half = hex2rgb(col).map((v) => Math.round(v / 2));
  if (cRatio(half, NAVY) >= 1.3) return `rgb(${half.join(',')})`;
  return lift('#' + half.map((v) => v.toString(16).padStart(2, '0')).join(''), NAVY, 1.5);
};
