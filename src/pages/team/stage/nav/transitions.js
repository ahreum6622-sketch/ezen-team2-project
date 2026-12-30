// 화면이 바뀔 때의 효과. 새 화면과 이미지를 준비한 다음(최대 0.17초) 브라우저의 View Transition으로 부드럽게 넘김
//   in 상세로 들어감(오른쪽에서) · out 뒤로(왼쪽에서) · tab 같은 층 탭
import { videosReady } from '../components/HeroBackground.jsx';
import { isPlayer, isScreen, isTeamTab } from '../data/screens.js';
import { RM, imagesReady, newImagesReady } from '../lib/dom.js';
import { G, S } from '../state.js';
import { getScreen } from '../store.js';
import { ui } from '../ui.js';
import { go, parentOf } from './go.js';

let count = 0;
/* 효과 종류를 <html>에 적어 둠. 전환 효과는 React가 그리는 영역 바깥(문서 전체)에 걸려서 여기만 직접 씀 */
const setKind = (kind) => (document.documentElement.className = kind);

function transition(kind, update) {
  const id = ++count;
  setKind(kind);
  const vt = document.startViewTransition(update);
  const end = () => count === id && setKind('');
  vt.ready.catch(() => {});
  vt.updateCallbackDone.catch((e) => console.error(e));
  vt.finished.then(end, end);
  return end;
}
const fadeIn = (el, duration) =>
  el && el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'cubic-bezier(.4,0,.2,1)' });

export function pageGo(kind, change) {
  if (G.PGP) return; // 화면이 바뀌는 중에 또 누른 것은 무시(두 번 넘어가지 않게)
  if (!G.cur || document.hidden || RM()) {
    change();
    return;
  }
  if (!document.startViewTransition) {
    change();
    fadeIn(ui.scroll.current, 180);
    return;
  }
  G.PGP = 1;
  transition(`pgvt pg-${kind}`, async () => {
    try {
      change();
      await imagesReady(170);
    } finally {
      G.PGP = 0;
    }
  });
}
/* 테마를 정하거나 팀을 바꿀 때: 바뀌기 전 화면이 0.6초에 걸쳐 새 화면으로 겹쳐지며 바뀜 */
export function themeFade(change) {
  if (!G.cur || document.hidden || RM()) {
    change();
    return;
  }
  if (!document.startViewTransition) {
    change();
    fadeIn(ui.scroll.current, 600);
    return;
  }
  transition('thvt', async () => {
    change();
    await Promise.all([newImagesReady(260), videosReady(260)]);
  });
}

/* 누른 자리가 상자의 가로 어디쯤인지(0~1) */
export const spot = (ev, el) => {
  const r = el.getBoundingClientRect();
  return (ev.clientX - r.left) / r.width;
};
/* 누른 것이 화면을 옮기는 동작이면 어떤 효과인지, 아니면 null */
export function goKind(t, ev, el) {
  if (t === 'back') {
    const p = parentOf(G.cur);
    return p && p !== 'exit' ? 'out' : null;
  }
  if (t.startsWith('player:')) return isPlayer(G.cur) ? (+t.slice(7) === S.pi ? null : 'tab') : 'in';
  if (t.startsWith('team:') || t.startsWith('g:')) return 'in';
  if (t === 'gi') return S.gi === getScreen().product.n ? 'tab' : null; // 접을 때 위로 돌아가는 것도 뚝 끊기지 않게
  if (t.startsWith('tab:')) return t.slice(4) === G.cur ? null : 'tab';
  if (!isScreen(t) || t === 'gd' || t === 'gde') return null;
  if (parentOf(G.cur) === t) return 'out';
  return isTeamTab(G.cur) && isTeamTab(t) ? 'tab' : 'in';
}
/* 누르기: 화면을 옮기는 동작이면 효과와 함께, 아니면 바로 */
export function goT(t, ev, el) {
  if (G.PGP) return;
  const kind = goKind(t, ev, el);
  if (kind) pageGo(kind, () => go(t, ev, el));
  else go(t, ev, el);
}
