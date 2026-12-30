// 응원 팀 색을 CSS 변수로 만들어 화면 전체에 넘김(components/ThemeRoot.jsx가 붙임)
import { accentOf, cRatio, dsInk, hex2rgb } from './lib/color.js';
import { TH } from './state.js';
import { setPanel } from './store.js';

const WHITE = [255, 255, 255];
const PAGE = [12, 12, 12];

export function applyTheme() {
  const color = TH().col;
  const fill = hex2rgb(color);
  // 흰 바탕에서 읽히는 만큼(3:1) 어둡게 한 팀 색
  let dark = fill;
  for (let i = 0; i < 20 && cRatio(dark, WHITE) < 3; i++) dark = dark.map((v) => Math.round(v * 0.88));
  setPanel({
    theme: {
      '--accf': `rgb(${fill.join(',')})`,
      '--acc': `rgb(${accentOf(color).join(',')})`,
      '--acci': cRatio(fill, WHITE) >= 3 ? '#fff' : '#111',
      '--on-team': dsInk(), // 팀 색 버튼 위의 글자
      '--tab-line': `rgb(${(cRatio(fill, PAGE) >= 3 ? fill : accentOf(color)).join(',')})`, // 탭 밑줄
      '--tc': color,
      '--tcd': `rgb(${dark})`,
    },
  });
}
