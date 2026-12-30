import { missingOptions } from '../components/GoodsOptions.jsx';
import { toast } from '../components/Toast.jsx';
import { getOptions, getScreen } from '../store.js';

/* 구매 버튼을 누름. 이동은 버튼(링크)이 직접 하고 여기서는 안내만 */
export function buyNotice() {
  const options = getOptions();
  const { product } = getScreen();
  const missing = missingOptions(options, product);
  if (missing.length) {
    const t = missing.join(missing[0] === '사이즈' ? '와 ' : '과 ');
    toast(t + (/마킹$/.test(t) ? '을' : '를') + ' 골라 주세요');
    return;
  }
  const { store, url } = product;
  const picks = product.options.map((o) => o.items[options[o.name]]);
  if (!url) toast(store + '로 이동해요');
  else if (picks.length) toast(`공식 스토어에서 ${picks.join(' · ')} 옵션을 한 번 더 골라 주세요`);
  else toast(store + '를 열었어요');
}
