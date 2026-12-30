// 스크롤 위치에 따라 바뀌는 것들. 값이 넘어가는 순간에만 다시 그림
import { tellView } from './bridge.js';
import { G } from './state.js';
import { getPhone, getScreen, setPhone } from './store.js';
import { phoneScale, ui } from './ui.js';
import { isGoods } from './data/screens.js';

/* 상세 이미지를 보는 동안 '접기' 버튼이 하단바 위에 따라오고, 원래 버튼 자리에 닿으면 사라짐 */
function foldFollows() {
  const image = ui.foldImage.current;
  const more = ui.foldMore.current;
  if (!image || !more) return false;
  const { height } = getPhone();
  const phone = ui.phone.current.getBoundingClientRect();
  const topOf = (el) => (el.getBoundingClientRect().top - phone.top) / phoneScale();
  return topOf(image) < height - 324 && topOf(more) > height - 205;
}
export function syncScroll() {
  const screen = getScreen();
  if (!screen) return;
  const y = ui.scroll.current.scrollTop;
  setPhone({
    scrolled: y > 40,
    pastPhoto: isGoods(G.cur) && y > 322, // 상품 사진(430)을 지나면 상단바에 바탕이 깔림
    pinned: screen.pin != null && y >= screen.pin - 2,
    fold: foldFollows(),
  });
  tellView();
  // 영상 위 상단바 바탕은 내려온 만큼 서서히 진해짐
  if (screen.heroTeam) ui.phone.current.style.setProperty('--hb', Math.min(1, Math.max(0, (y - 20) / 140)).toFixed(3));
}
