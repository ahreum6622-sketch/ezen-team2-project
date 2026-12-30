/* 다음에 열릴 화면의 이미지를 한가할 때 미리 받아 둠(pre.json: 팀별 목록). 받아 둔 것은 들고 있어서 다시 요청하지 않음 */
const kept = new Map();
let lists = null;
let queue = [];
let loading = 0;
let last = null;

export const loadList = (m) => {
  lists = m;
  last = null;
};
export const preloadState = () => ({ pre: kept.size, on: loading });

function next() {
  const url = queue.find((u) => !kept.has(u));
  queue = queue.slice(queue.indexOf(url) + 1);
  if (!url) return;
  const image = new Image();
  kept.set(url, image);
  loading++;
  image.decoding = 'async';
  if ('fetchPriority' in image) image.fetchPriority = 'low';
  image.onload = image.onerror = () => {
    loading--;
    next();
  };
  image.src = url;
}
export function preTeam(team) {
  if (team === last || !lists || !lists[team] || (navigator.connection && navigator.connection.saveData)) return;
  last = team;
  queue = lists[team].filter((u) => !kept.has(u));
  while (loading < 4 && queue.length) next();
}
