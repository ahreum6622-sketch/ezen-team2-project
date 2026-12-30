// 화면에 그릴 상태를 담아 두고, 바뀌면 React 컴포넌트에 알려 주는 작은 저장소
import { useSyncExternalStore } from 'react';

function createStore(initial) {
  let value = initial;
  const listeners = new Set();
  const store = {
    get: () => value,
    set(next) {
      const to = typeof next === 'function' ? next(value) : next;
      if (Object.is(to, value)) return;
      value = to;
      listeners.forEach((l) => l());
    },
    /* 값이 정말 바뀔 때만 알림 */
    patch(p) {
      if (Object.keys(p).some((k) => !Object.is(p[k], value[k]))) store.set({ ...value, ...p });
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
  return store;
}
const useStore = (store, pick = (v) => v) => useSyncExternalStore(store.subscribe, () => pick(store.get()));

/* 폰 안에 보이는 화면. n은 그릴 때마다 늘어나는 번호(화면을 새로 만들지 판단) */
const screenStore = createStore(null);
export const useScreen = (pick) => useStore(screenStore, pick);
export const setScreen = screenStore.set;
export const getScreen = screenStore.get;

/* 폰 상태: 스크롤에 따라 바뀌는 것, 크기 */
const phoneStore = createStore({
  scrolled: false, // 40 넘게 내려옴
  pastPhoto: false, // 굿즈 상세에서 상품 사진을 지나감
  pinned: false, // 섹션 탭이 상단에 붙음
  photo: 0, // 발매 예정 상품 사진 번호
  fold: false, // 따라오는 '접기' 버튼이 보임
  scale: 1,
  height: 932, // 줄이기 전의 화면 높이
});
export const usePhone = (pick) => useStore(phoneStore, pick);
export const getPhone = phoneStore.get;
export const setPhone = phoneStore.patch;

/* 굿즈 상세에서 고른 사이즈·마킹 { n: 상품 이름, 사이즈: 번호, '선수 마킹': 번호 } */
const optionStore = createStore(null);
export const useOptions = () => useStore(optionStore);
export const getOptions = optionStore.get;
export const setOptions = optionStore.set;

/* 트로피 전시관에 지금 보이는 트로피 번호(data/trophies.js TRO 순서). dir·from은 넘긴 방향과 끌던 거리 */
const trophyStore = createStore({ index: 1, dir: 0, from: 0, turn: 0 });
export const useTrophy = () => useStore(trophyStore);
export const getTrophy = trophyStore.get;
export const setTrophy = (index, dir = 0, from = 0) =>
  trophyStore.set((t) => ({ index, dir, from, turn: dir ? t.turn + 1 : t.turn }));

/* 응원 팀 색 */
const panelStore = createStore({ theme: null });
export const useTheme = () => useStore(panelStore, (p) => p.theme);
export const setPanel = panelStore.patch;

/* 아래에 잠깐 뜨는 안내 문구 */
const toastStore = createStore({ text: '', on: false });
export const useToast = () => useStore(toastStore);
export const setToast = toastStore.patch;
