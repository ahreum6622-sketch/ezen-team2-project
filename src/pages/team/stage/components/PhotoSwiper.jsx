// 발매 예정 상품: 1장 티저 → 2장 상품 사진. 손가락·트랙패드는 기본 스크롤, 마우스는 끌어서 한 장씩
import { useLayoutEffect, useRef, useState } from 'react';
import { tellView } from '../bridge.js';
import { RM } from '../lib/dom.js';
import { S } from '../state.js';
import { setPhone, usePhone } from '../store.js';
import { phoneScale } from '../ui.js';

const WIDTH = 430;

/* name: 지금 상품 이름 · children: 사진 두 장 */
export function PhotoSwiper({ name, children }) {
  const box = useRef(null);
  const drag = useRef(null);
  const [grabbing, setGrabbing] = useState(false);
  const show = () => {
    const second = box.current.scrollLeft > WIDTH / 2;
    S.gpp = second ? name : null;
    setPhone({ photo: +second });
    tellView();
  };
  useLayoutEffect(() => {
    if (S.gpp === name) box.current.scrollLeft = WIDTH;
    show();
    return () => setPhone({ photo: 0 });
  }, []);

  const release = (e) => {
    if (!drag.current) return;
    const { x, left, at } = drag.current;
    const dx = (e.clientX - x) / phoneScale();
    drag.current = null;
    const quick = Math.abs(dx) > 24 && e.timeStamp - at < 300;
    const to = Math.abs(dx) > 130 || quick ? +(dx < 0) : +(left > WIDTH / 2);
    box.current.scrollTo({ left: to * WIDTH, behavior: RM() ? 'auto' : 'smooth' });
    setTimeout(() => !drag.current && setGrabbing(false), 420);
  };
  return (
    <div
      ref={box}
      className={grabbing ? 'photo-swiper drag' : 'photo-swiper'}
      tabIndex={0}
      role="group"
      aria-label="상품 사진 2장, 옆으로 넘기기"
      onScroll={show}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button) return;
        drag.current = { x: e.clientX, left: box.current.scrollLeft, at: e.timeStamp };
        box.current.setPointerCapture(e.pointerId);
        e.preventDefault();
        box.current.focus({ preventScroll: true });
        setGrabbing(true);
      }}
      onPointerMove={(e) => {
        if (drag.current) box.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x) / phoneScale();
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {children}
    </div>
  );
}
/* 사진 아래 점 두 개. 밝은 상품 사진에서는 어둡게 */
export function PhotoDots() {
  const photo = usePhone((p) => p.photo);
  return (
    <div className={photo ? 'ncdots photo-dots dark' : 'ncdots photo-dots'}>
      <i className={photo ? '' : 'on'} />
      <i className={photo ? 'on' : ''} />
    </div>
  );
}
