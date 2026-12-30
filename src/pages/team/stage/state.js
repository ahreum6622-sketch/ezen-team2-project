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
   team 보고 있는 팀 · fav 응원 팀 · themeOff 기본색 사용 · pi 선수 · goods 굿즈 · nc 테마 카드 · fl 뒤집은 테마 카드 · pv 미리 보는 테마
   gx·gi·gs 펼친 상품 정보·상세 이미지·배송 정보(상품 이름) · gpp 상품 사진 2장째 · standOpen 순위 펼침
   tv 다른 팀을 보는 중 · backTeam·pFrom·gFrom 뒤로 갈 곳 · exit 뒤로 가면 앱의 이전 화면 */
export const S = { team: 'T1', fav: 'T1', pi: 2, goods: null };
export const ALERTS = {}; // 켠 알림
export const SCR = {}; // 화면마다 떠날 때의 스크롤 위치

export const RS = () => G.DB.rs || {};
export const TM = () => TEAMS[S.team];
/* 응원 팀. 미선택이면 미리 보는 팀이나 기본 테마 */
export const FV = () => (S.fav === 'NONE' ? S.pv || 'NONE' : S.themeOff ? 'NONE' : S.fav);
export const TH = () => (FV() === 'NONE' ? NONE_THEME : TEAMS[FV()]);
/* 팀 미선택 팀 메인: 테마 카드를 넘기면 색이 섞이며 바뀌는 화면 */
export const isLive = () => S.fav === 'NONE' && (G.cur === 'tm' || G.cur === 'tmb');

/* 작은 팀 로고. 한화·디플러스는 글자 없는 심볼 */
export const logoSrc = (k) => 'lg/' + (k === 'HLE' || k === 'DK' ? 'm_' : 'i_') + TEAMS[k].logo + '.png';
/* 카드 뒷면 사인: 실제 사인(T1·젠지·DK·한화)이 있으면 그것을, 없으면 손글씨 획 */
export const penSig = (nick) => G.RSIG[nick.toLowerCase()] || G.SIG[nick.toLowerCase()];
