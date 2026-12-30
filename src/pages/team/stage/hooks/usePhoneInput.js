// 폰 안에서 누르기: data-go가 적힌 곳을 누르면 그곳으로. 키보드 Enter·Space도 같은 동작
import { preTeam } from '../lib/preload.js';
import { goT } from '../nav/transitions.js';
import { ui } from '../ui.js';

const goal = (e) => e.target.closest && e.target.closest('[data-go]');
const prevent = (e) => e.preventDefault();

function onClick(e) {
  const el = goal(e);
  if (el) goT(el.dataset.go, e, el);
}
/* 다른 팀으로 가는 곳은 손이 닿는 순간부터 이미지를 받기 시작 */
function onReach(e) {
  const el = goal(e);
  if (el && el.dataset.go.startsWith('team:')) preTeam(el.dataset.go.slice(5));
}
/* 화면이 새로 그려져 초점이 사라지면 같은 자리를 다시 찾아 줌 */
function keepFocus({ go, nav }) {
  setTimeout(() => {
    if (document.activeElement !== document.body) return;
    const spots = [...ui.phone.current.getElementsByTagName('*')];
    const next = spots.find((x) => x.tabIndex === 0 && (nav ? x.dataset.nav === nav : go && x.dataset.go === go));
    if (next) next.focus({ preventScroll: true });
  }, 60);
}
function onKeyDown(e) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = goal(e);
  if (!el || ['BUTTON', 'A', 'INPUT'].includes(e.target.tagName) || !e.target.hasAttribute('tabindex')) return;
  e.preventDefault();
  const r = e.target.getBoundingClientRect();
  const { go, nav } = e.target.dataset;
  goT(el.dataset.go, { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }, el);
  keepFocus({ go, nav });
}

export const usePhoneInput = () => ({
  onClick,
  onKeyDown,
  onPointerOver: onReach,
  onPointerDown: onReach,
  onDragStart: prevent,
  onContextMenu: prevent,
});
