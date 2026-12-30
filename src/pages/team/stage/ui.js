// 화면 요소를 가리키는 React ref 모음. 스크롤 위치를 옮기거나 크기를 잴 때만 씀
import { createRef } from 'react';

export const ui = {
  phone: createRef(),
  scroll: createRef(),
  page: createRef(),
  fixed: createRef(),
  productInfo: createRef(),
  foldImage: createRef(),
  foldMore: createRef(),
};
/* 화면에서 줄어든 비율(폰 폭 430 기준) */
export const phoneScale = () => ui.phone.current.getBoundingClientRect().width / 430 || 1;
export const scrollTop = () => ui.scroll.current.scrollTop;
/* 스크롤되는 화면의 맨 위에서 그 요소까지의 거리 */
export const topInPage = (ref) =>
  (ref.current.getBoundingClientRect().top - ui.page.current.getBoundingClientRect().top) / phoneScale();
