import { isHome } from './data/screens.js';
import { NONE_THEME, TEAMS } from './data/teams.js';

/* 화면이 바뀌어도 이어지는 값. 화면에 보이는 값은 store.js에 있음 */
export const G = {
  DB: { pl: {}, goods: {} }, // public/db.json
  RSIG: {}, // 실제 선수 사인
  SIG: {}, // 손글씨 사인
  cur: null, // 지금 화면
  PGP: 0, // 화면이 바뀌는 중
};
/* 고른 것들
   team 보고 있는 팀 · fav 응원 팀 · themeOff 기본색 사용 · pi 선수 · goods 굿즈 · nc 테마 카드 · fl 뒤집은 테마 카드
   pv 가운데 테마 카드의 팀(넘기는 동안의 색) · look 미리보기 중인 팀(응원 팀은 그대로 두고 팀 탭을 그 팀 테마로 보여 줌)
   gx·gi·gs 펼친 상품 정보·상세 이미지·배송 정보(상품 이름) · gpp 상품 사진 2장째 · standOpen 순위 펼침
   tv 다른 팀을 보는 중 · backTeam·pFrom·gFrom 뒤로 갈 곳 · exit 뒤로 가면 앱의 이전 화면 */
export const S = { team: 'T1', fav: 'T1', pi: 2, goods: null };
export const ALERTS = {}; // 켠 알림
export const SCR = {}; // 화면마다 떠날 때의 스크롤 위치

export const RS = () => G.DB.rs || {};
export const TM = () => TEAMS[S.team];
/* 팀 탭을 꾸미는 팀: 응원 팀, 미선택이면 미리보기 중인 팀 */
export const mine = () => (S.fav === 'NONE' ? S.look || 'NONE' : S.fav);
/* 지금 화면의 색을 정하는 팀. 팀 메인은 응원 팀(미선택이면 미리 보는 팀이나 기본 테마), 나머지는 보고 있는 팀
   마이페이지에서 팀 테마를 껐으면(themeOff) 어디서나 기본색 */
export const FV = () => {
  if (G.cur === 'tg' && S.exit === 'tg' && S.leagueGoods) return 'NONE';
  if (S.themeOff && S.fav !== 'NONE') return 'NONE';
  if (G.cur && !isHome(G.cur)) return S.team;
  return mine() === 'NONE' && S.pv ? S.pv : mine();
};
export const TH = () => (FV() === 'NONE' ? NONE_THEME : TEAMS[FV()]);
/* 팀 미선택 팀 메인: 테마 카드를 넘기면 색이 섞이며 바뀌는 화면 */
export const isLive = () => mine() === 'NONE' && (G.cur === 'tm' || G.cur === 'tmb');

/* 작은 팀 로고. 한화·디플러스는 글자 없는 심볼 */
export const logoSrc = (k) => 'lg/' + (k === 'HLE' || k === 'DK' ? 'm_' : 'i_') + TEAMS[k].logo + '.png';
/* 카드 뒷면 사인: 실제 사인(T1·젠지·DK·한화)이 있으면 그것을, 없으면 손글씨 획 */
export const penSig = (nick) => G.RSIG[nick.toLowerCase()] || G.SIG[nick.toLowerCase()];
