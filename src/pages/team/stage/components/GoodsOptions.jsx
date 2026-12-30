// 굿즈 상세: 사이즈 · 선수 마킹 칩과 구매 버튼
import { useOptions } from '../store.js';
import { press } from './press.js';

const pickedOf = (options, product, group) => (options && options.n === product.n ? options[group] : undefined);
/* 아직 고르지 않은 옵션 이름들. 고를 게 없는 굿즈는 빈 목록 */
export const missingOptions = (options, product) =>
  product.options.map((o) => o.name).filter((group) => !(pickedOf(options, product, group) >= 0));

/* 고른 칩은 팀 컬러, 나머지는 회색. 다시 누르면 선택 해제 */
export function OptionPicker({ product, option }) {
  const picked = pickedOf(useOptions(), product, option.name);
  return (
    <section>
      <div className="section-head small">
        <h3>{option.name}</h3>
      </div>
      <div className="chips">
        {option.items.map((item, i) => (
          <span key={item} className="chip tap" aria-pressed={i === picked} {...press(`option:${option.name}:${i}`)}>
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}

/* 다 고르기 전에는 회색, 다 고르면 팀 컬러로 켜지고 공식 스토어로 이동 */
export function BuyButton({ product }) {
  const off = missingOptions(useOptions(), product).length > 0;
  const go = !off && product.url;
  const Box = go ? 'a' : 'div';
  return (
    <Box
      className={off ? 'btn buy off' : 'btn buy team'}
      {...press('buy')}
      aria-disabled={off}
      {...(go ? { href: product.url, target: '_blank', rel: 'noopener' } : null)}
    >
      공식 스토어에서 구매하기
    </Box>
  );
}
