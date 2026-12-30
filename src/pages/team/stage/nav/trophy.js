import { TRO } from '../data/trophies.js';
import { RM } from '../lib/dom.js';
import { getTrophy, setTrophy } from '../store.js';

/* dir +1 다음(왼쪽으로 밀려남) · -1 이전. from: 끌던 거리 */
export const turnTrophy = (dir, from = 0) => setTrophy((getTrophy().index + dir + 3) % 3, RM() ? 0 : dir, from);

/* 팀 커리어 숫자를 눌러 고르기. 화면에 놓인 순서(월즈 · MSI · LCK)대로 오른쪽 것은 오른쪽에서 들어옴 */
const ROW = ['worlds', 'msi', 'lck'];
export function pickTrophy(key) {
  const now = TRO[getTrophy().index].key;
  if (key === now) return;
  const dir = ROW.indexOf(key) > ROW.indexOf(now) ? 1 : -1;
  setTrophy(
    TRO.findIndex((t) => t.key === key),
    RM() ? 0 : dir,
  );
}
