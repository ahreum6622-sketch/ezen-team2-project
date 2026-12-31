// 앱(src/components/StageFrame.jsx)과 주고받기
//   보내기: ready 준비됨 · view 지금 어떤 화면인지 · to 앱의 다른 화면으로 · fav 응원팀 바꾸기 · exit 들어온 곳으로 나가기
//   받기: back 뒤로 · top 하단바의 팀을 다시 누름 · fav 응원팀
import { teamGoods } from './data/goods.js';
import { isGoods, isHome } from './data/screens.js';
import { TEAMS, THEME_TEAMS } from './data/teams.js';
import { nav } from './nav/go.js';
import { goT, pageGo } from './nav/transitions.js';
import { redraw } from './render.js';
import { G, S } from './state.js';
import { getPhone, getScreen } from './store.js';
import { scrollTop, ui } from './ui.js';

const SPOT = 'penta-team-spot';
export const query = new URLSearchParams(location.search);
let ready = false;
let last = '';

export const tellApp = (message) =>
  parent !== window && parent.postMessage({ type: 'penta-stage', ...message }, location.origin);

/* 뒤로 갈 곳이 없는 첫 화면인지. 테마 미리보기 중에는 뒤로 가면 테마 카드로 돌아감 */
const atRoot = () => isHome(G.cur) && !S.look;

export function setFav(id, theme = query.get('theme')) {
  S.themeOff = theme === 'none';
  const k = String(id || '').toUpperCase();
  S.fav = THEME_TEAMS.includes(k) ? k : 'NONE';
  if (S.fav !== 'NONE') S.team = S.fav;
}

/* 화면이 바뀔 때마다 앱에 알림. 앱은 이걸 보고 상단바를 로고 또는 뒤로가기로 바꿈 */
export function tellView() {
  if (!ready) return;
  const { product } = getScreen();
  const { pastPhoto, photo } = getPhone();
  // 밝은 상품 사진 위에서는 상단바 아이콘을 어둡게. 발매 예정 첫 장은 어두운 무대라 밝게
  const dark = !!product && !pastPhoto && (product.status !== 'upcoming' || photo > 0);
  const view = { root: atRoot(), dark };
  const text = JSON.stringify(view);
  if (text === last) return;
  last = text;
  tellApp({ view });
}

/* 다른 화면(경기·알림 등)에 갔다가 뒤로 오면 보던 자리에서 이어지게 기억 */
export function saveSpot() {
  if (!ready) return;
  const { team, fav, pi, tv, backTeam, pFrom, gFrom, exit, look } = S;
  const goods = S.goods ? teamGoods().findIndex((g) => g.n === S.goods.n) : -1;
  const spot = {
    key: G.cur,
    y: scrollTop(),
    root: atRoot(),
    goods,
    S: { team, fav, pi, tv, backTeam, pFrom, gFrom, exit, look },
  };
  try {
    sessionStorage.setItem(SPOT, JSON.stringify(spot));
  } catch (e) {}
}
export function readSpot() {
  if (!query.get('restore')) return null;
  try {
    const spot = JSON.parse(sessionStorage.getItem(SPOT));
    // 그사이 응원팀이 바뀌었거나 층(첫 화면/상세)이 다르면 쓰지 않음
    if (!spot || spot.S.fav !== S.fav || spot.root !== (query.get('restore') === 'root')) return null;
    if (!TEAMS[spot.S.team]) return null;
    Object.assign(S, spot.S);
    S.goods = spot.goods >= 0 ? teamGoods()[spot.goods] : null;
    return isGoods(spot.key) && !S.goods && S.team !== 'T1' ? null : spot;
  } catch (e) {
    return null;
  }
}

function home() {
  if (isHome(G.cur)) {
    ui.scroll.current.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  pageGo('tab', () => {
    S.pFrom = S.gFrom = S.backTeam = S.goods = null;
    S.exit = 0;
    if (S.fav !== 'NONE') S.team = S.fav;
    nav('tm');
  });
}
function onMessage(e) {
  const d = e.data || {};
  if (e.source !== parent || parent === window || d.type !== 'penta-app' || !ready) return;
  if (d.cmd === 'back') goT('back');
  if (d.cmd === 'top') home();
  if (d.cmd === 'fav' && (String(d.fav || 'none').toUpperCase() !== S.fav || S.themeOff !== (d.theme === 'none'))) {
    S.pv = S.fl = null;
    setFav(d.fav, d.theme);
    redraw();
  }
}
export function startBridge() {
  ready = true;
  addEventListener('message', onMessage);
  addEventListener('pagehide', saveSpot);
  tellView();
  tellApp({ ready: 1 });
}
