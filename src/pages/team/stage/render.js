// 화면 열기: 상태 정리 → 화면에 필요한 값을 저장소에 담으면 screens/의 컴포넌트가 그림
import { flushSync } from 'react-dom';
import { productOf } from './data/goods.js';
import { isGoods, isHome, isScreen, pinOf } from './data/screens.js';
import { NCARDS, ncId } from './data/themeCards.jsx';
import { firstTrophy } from './data/trophies.js';
import { preTeam } from './lib/preload.js';
import { G, S, isLive } from './state.js';
import { setOptions, setScreen, setTrophy } from './store.js';
import { tellView } from './bridge.js';
import { applyTheme } from './theme.js';
import { scrollTop } from './ui.js';

let drawn = 0;
let lastOpened = '';
let trophyTeam = '';

/* 다음 화면을 그리기 전에 상태 정리 */
function prepareState(key) {
  if (isHome(key)) {
    // 팀 메인은 어느 팀을 보고 왔든 항상 응원 팀
    if (S.fav !== 'NONE' && S.team !== S.fav) {
      S.team = S.fav;
      S.goods = S.backTeam = null;
      S.pi = 2;
    }
    S.tv = 0; // 다른 팀을 보던 중이라는 표시
  }
  if (S.team !== trophyTeam) setTrophy(firstTrophy((trophyTeam = S.team)));
  // 굿즈 상세를 나가면 사이즈·마킹 선택과 펼친 정보를 비움
  if (!isGoods(key)) {
    S.gx = S.gi = S.gs = S.gpp = null;
    setOptions(null);
  }
  G.cur = key;
  // 팀 미선택: 팀 메인은 가운데 카드의 팀 색, 다른 화면은 카드를 뒤집어 미리보기 중일 때만 그 팀 색
  const live = isLive();
  if (S.fav === 'NONE') {
    if (live && S.fl && S.fl !== ncId(NCARDS[S.nc || 0])) S.fl = null;
    S.pv = !live && S.fl && S.fl !== 'LCK' ? S.fl : null;
  } else S.pv = S.fl = null;
  return live;
}

/* key 화면을 열고 top 위치에서 시작 */
export function render(key, top = 0) {
  if (!isScreen(key)) return;
  const live = prepareState(key);
  const opened = [key, S.team, S.pi].join();
  const fresh = opened !== lastOpened; // 새로 연 화면인지, 같은 화면에서 테마 등만 바뀐 것인지
  lastOpened = opened;
  flushSync(() => {
    setScreen({
      n: ++drawn,
      key,
      live,
      fresh,
      team: S.team,
      player: S.pi,
      product: isGoods(key) ? productOf(key) : null,
      // 뒤에 깔리는 배경 영상의 색을 정하는 팀. 굿즈 상세에는 없음
      heroTeam: isGoods(key) ? null : S.fav === 'NONE' ? S.pv || 'NONE' : S.themeOff ? 'NONE' : S.team,
      pin: pinOf(key) && pinOf(key) + 108 - (106 * 430) / document.documentElement.clientWidth, // 탭이 상단바 아래에 붙는 위치
      startAt: top,
    });
  });
  if (live) S.pv = NCARDS[S.nc || 0].team || null;
  applyTheme();
  preTeam(S.team);
  tellView();
}
/* 같은 화면을 지금 스크롤 위치 그대로 다시 그림 */
export const redraw = () => render(G.cur, scrollTop());
