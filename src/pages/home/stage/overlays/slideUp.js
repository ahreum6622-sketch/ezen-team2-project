import { reducedMotion } from '../context/PentaContext.jsx';

// 화면이 아래에서 살짝 올라오며 나타나는 움직임
export const slideUp = (el) => {
  if (reducedMotion()) return;
  el.animate(
    [
      { opacity: 0, transform: 'translateY(32px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 340, easing: 'ease-out' },
  );
};
