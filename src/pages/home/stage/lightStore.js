import { useSyncExternalStore } from 'react';
import { CARD_PACE } from './engine/cards.js';
import { ARRIVES } from './engine/arrive.js';
import { DIVE } from './engine/falls.js';
import { PACE } from './engine/intros.js';
import { BASE, GROUPS, ROWS, START, SUGGEST, fromText, toText } from './engine/light4.js';
import { TAIL } from './engine/tails.js';

// 조명 조절 값. 바꾸면 화면에 바로 적용하고 이 브라우저에 저장합니다.
const KEY = 'penta.light4.13';
const clean = (v) =>
  Object.fromEntries(ROWS.map((r) => [r.id, Math.min(r.max, Math.max(r.min, Number(v?.[r.id] ?? START[r.id])))]));
const load = () => {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return START;
  }
};

// 시작할 때의 빛: 32번 '빛 자리에서 은은하게'로 확정 (속도는 intros.js의 PACE.start)
const INTRO = 32;
// 내려갈 때의 빛: 한 줄로 모였다가 곧은 채로 연기처럼 풀리며 사라짐 (tails.js의 TAIL)
// 하이라이트에 도착했을 때의 빛: highs.js 31번 (폭과 옅어지는 정도는 light4.js의 '하이라이트' 값)
// 그 빛이 생기는 방식: 1번 '제자리에서 서서히'로 확정 (arrive.js)
const ARRIVE = 1;

let state = {
  v: load(),
  view: 'shine', // 오른쪽 칸: 'team' 팀 빛 색 · 'shine' 트로피 반사광 · 'tail' 사라지는 빛 · 'tune' 세부 조절
  melt: DIVE.melt,
  slow: false,
  on: true,
  original: false,
  tab: 'high',
  where: '',
  past: [],
};
let touched = '',
  touchedAt = 0;
const hears = new Set();
const put = (next) => {
  state = { ...state, ...next };
  const lights = window.__penta?.lights;
  CARD_PACE.speed = (state.original ? BASE : state.v).cv / 100;
  if (lights && ('v' in next || 'original' in next)) lights.tune(state.original ? BASE : state.v);
  if (lights && 'on' in next) lights.toggle(state.on);
  if ('v' in next)
    try {
      localStorage.setItem(KEY, JSON.stringify(state.v));
    } catch {
      /* 저장이 막힌 브라우저에서는 이번에만 유지 */
    }
  hears.forEach((f) => f());
};
// 한 번 끄는 동안의 변화는 되돌리기 한 번으로 묶음
const remember = (mark) => {
  const now = Date.now(),
    same = mark === touched && (mark[0] === '@' || now - touchedAt < 900); // '@' = 화면에서 끄는 중
  touched = mark;
  touchedAt = now;
  return same ? state.past : [...state.past, state.v].slice(-60);
};

// 한 팀의 색 값 묶음
export const teamSet = (id, suggest) =>
  Object.fromEntries(
    GROUPS.find((g) => g.team === id).rows.map((r) => [
      r.id,
      (suggest ? SUGGEST[id][r.id.split('.')[1]] : undefined) ?? START[r.id],
    ]),
  );

export const light = {
  /** 3D 화면이 준비되면 한 번 */
  start(lights) {
    CARD_PACE.speed = state.v.cv / 100;
    lights.tune(state.v);
    lights.intro(INTRO);
    lights.pace(PACE.start);
    lights.dive(TAIL);
    lights.high(ARRIVES[ARRIVE - 1]);
    lights.watch((where) => put({ where }));
  },
  set(change, mark = Object.keys(change).join()) {
    const past = remember(mark);
    put({ v: clean({ ...state.v, ...change }), past, original: false, on: true });
  },
  undo() {
    if (!state.past.length) return;
    touched = '';
    put({ v: state.past.at(-1), past: state.past.slice(0, -1), original: false });
  },
  tab: (tab) => put({ tab }),
  view: (view) => put({ view }),
  /** 줄이 풀리는 속도(배) */
  melt(v) {
    DIVE.melt = v;
    put({ melt: v });
  },
  /** 내려가는 장면 재생 */
  fall: () => window.__penta?.goHighlight(),
  slow(on) {
    put({ slow: on });
    window.__penta?.slowTail(on ? 0.25 : 1);
    window.__penta?.goHighlight();
  },
  /** 그 팀의 빛 색을 한 번에: 저장한 색(suggest = false) 또는 추천 색 */
  setTeam(id, suggest) {
    light.set(teamSet(id, suggest), '@team' + Date.now());
  },
  original: () => put({ original: !state.original, on: true }),
  toggle: () => put({ on: !state.on }),
  /** 원본과 다른 값만 글로 */
  text: () => toText(state.v) + `\n[사라지는 빛] 풀리는 속도 ${state.melt.toFixed(1)}배`,
  /** 복사한 글을 붙여넣어 값을 한 번에 적용. 알아볼 수 없는 글이면 false */
  paste(text) {
    const v = fromText(text);
    if (v) light.set(v, '@paste' + Date.now());
    const m = /풀리는 속도 ([\d.]+)배/.exec(text);
    if (v && m) light.melt(+m[1]);
    return !!v;
  },
};
export const useLight = () =>
  useSyncExternalStore(
    (f) => (hears.add(f), () => hears.delete(f)),
    () => state,
  );
