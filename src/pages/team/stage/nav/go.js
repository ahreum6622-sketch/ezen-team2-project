// 누른 곳이 갈 곳(go 문자열)대로 화면을 옮기거나 상태를 바꿈
import { tellApp } from '../bridge.js';
import { toast } from '../components/Toast.jsx';
import { goodsKey, teamGoods } from '../data/goods.js';
import { isGoods, isHome, isPlayer, isTeamTab } from '../data/screens.js';
import { TEAMS } from '../data/teams.js';
import { redraw, render } from '../render.js';
import { ALERTS, G, RS, S, SCR } from '../state.js';
import { getOptions, getScreen, setOptions } from '../store.js';
import { scrollTop, topInPage, ui } from '../ui.js';
import { buyNotice } from './buy.js';
import { spot, themeFade } from './transitions.js';
import { pickTrophy, turnTrophy } from './trophy.js';

export function nav(key, restore) {
  if (G.cur) SCR[G.cur] = scrollTop();
  render(key, restore && SCR[key] != null ? SCR[key] : 0);
}
export function parentOf(k) {
  if (S.exit === 'tg' && isGoods(k)) return 'tg';
  if (S.exit) return 'exit';
  if (isHome(k)) return null;
  if (isTeamTab(k)) return S.tv ? 'tv' : 'tm';
  if (isPlayer(k)) return S.pFrom || 'tm';
  if (isGoods(k)) return S.gFrom || 'tg';
  return 'tm';
}
/* 그 팀의 팀 메인 열기. 뒤로 가면 보고 있던 팀으로 돌아옴 */
export function openTeam(team) {
  if (team !== S.team) {
    S.backTeam = S.backTeam || S.team;
    S.team = team;
    S.goods = null;
    S.pi = 2;
  }
  S.pFrom = S.gFrom = null;
  S.tv = 1;
  nav('tv');
}
/* 미리보기: 응원 팀은 그대로 두고 팀 탭을 그 팀 테마로 보여 줌. 팀 메인에서 뒤로 가면 테마 카드로 돌아옴 */
function startLook(team) {
  S.look = team;
  S.backTeam = S.fl = null;
  render('tm');
  toast(`${TEAMS[team].ko} 테마를 미리 보는 중이에요`);
}
function endLook() {
  S.look = S.goods = S.backTeam = null;
  S.team = 'T1';
  S.pi = 2;
  render('tm');
}
export function go(t, ev, el) {
  if (t === 'back') {
    const p = parentOf(G.cur);
    if (p === 'exit') {
      S.exit = 0;
      tellApp({ exit: 1 });
      return;
    }
    if (!p && S.look) {
      themeFade(endLook);
      return;
    }
    if (!p) {
      toast('팀 메인이 첫 화면이에요');
      return;
    }
    if (p === 'tm' && (G.cur === 'tv' || isTeamTab(G.cur)) && S.backTeam) {
      const bt = S.backTeam;
      S.backTeam = null;
      if (bt !== S.team) {
        S.team = bt;
        S.goods = null;
      }
    }
    nav(p, true);
    return;
  }
  // 앱의 다른 화면으로
  if (t.startsWith('app:')) {
    tellApp({ to: t.slice(4) });
    return;
  }
  if (t.startsWith('toast:')) {
    toast(t.slice(6));
    return;
  }
  if (t.startsWith('look:')) {
    themeFade(() => startLook(t.slice(5)));
    return;
  }
  // 경기 → 앱의 경기 탭에서 그 경기 상세
  if (t.startsWith('mopen:')) {
    tellApp({ to: '/match?open=' + encodeURIComponent(t.slice(6)) });
    return;
  }
  if (t.startsWith('alert:')) {
    const [k, onM, offM] = t.slice(6).split('|');
    ALERTS[k] = !ALERTS[k];
    redraw();
    toast(ALERTS[k] ? onM : offM);
    return;
  }
  if (t.startsWith('trophy:')) {
    pickTrophy(t.slice(7));
    return;
  }
  if (t.startsWith('tro:')) {
    turnTrophy(+t.slice(4));
    return;
  }
  if (t === 'stand') {
    S.standOpen = !S.standOpen;
    redraw();
    return;
  }
  if (t.startsWith('team:')) {
    openTeam(t.slice(5));
    return;
  }
  if (t.startsWith('player:')) {
    const i = +t.slice(7);
    // switching player inside 선수 상세 keeps the reader where they tapped (no jump to the top)
    if (isPlayer(G.cur)) {
      if (i === S.pi) return;
      S.pi = i;
      redraw();
      return;
    }
    S.pFrom = G.cur === 'tmb' ? 'tm' : G.cur;
    S.pi = i;
    nav('pp');
    return;
  }
  if (t === 'buy') {
    buyNotice();
    return;
  }
  if (t.startsWith('g:')) {
    const mixed = G.cur === 'tg' && S.exit === 'tg' && S.leagueGoods;
    const g = (mixed || teamGoods())[+t.slice(2)];
    if (!g) return;
    if (mixed) S.team = g.team;
    if (!isGoods(G.cur)) S.gFrom = G.cur === 'tmb' ? 'tm' : G.cur;
    S.goods = g;
    nav(goodsKey(g));
    return;
  }
  if (t.startsWith('option:')) {
    const [, group, index] = t.split(':');
    const now = getOptions();
    const n = getScreen().product.n;
    const same = now && now.n === n ? now : { n };
    setOptions({ ...same, [group]: same[group] === +index ? -1 : +index }); // 고른 칩을 다시 누르면 선택 해제
    return;
  }
  if (t.startsWith('tab:')) {
    const to = t.slice(4);
    if (to === G.cur) return;
    // 같은 층 탭: 탭 위면 그 자리 그대로, 탭이 붙어 있으면 새 탭은 맨 위부터(탭은 같은 자리)
    const y = scrollTop();
    SCR[G.cur] = y;
    render(to, Math.min(y, getScreen().pin ?? y));
    return;
  }
  if (t === 'gi') {
    // 상세 이미지 더보기 / 접기. 접으면 '상품 상세 정보' 제목으로 되돌아감
    const { n } = getScreen().product;
    const open = S.gi !== n;
    const top = open ? scrollTop() : topInPage(ui.productInfo) - 128;
    S.gi = open ? n : null;
    render(G.cur, top);
    return;
  }
  if (t === 'gs') {
    const { n } = getScreen().product;
    S.gs = S.gs === n ? null : n;
    redraw();
    return;
  }
  if (t === 'gx') {
    const { n } = getScreen().product;
    S.gi = null;
    S.gx = S.gx === n ? null : n;
    redraw();
    return;
  }
  if (t === 'gd' || t === 'gde') {
    render(t, scrollTop());
    return;
  }
  nav(t);
}
