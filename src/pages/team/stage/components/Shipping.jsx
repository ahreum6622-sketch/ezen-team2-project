/* 배송 정보: 국내 · 해외를 제목으로 나누고, 그 아래에 항목을 줄로 정리 */
const SHIPPING = [
  ['국내 배송', [['택배사', 'CJ 대한통운'], ['배송비', '기본 3,000원 · 도서산간 6,000원'], ['무료 배송', '50,000원 이상 구매 시']]],
  ['해외 배송', [['택배사', 'DHL'], ['배송비', '배송 국가 및 무게에 따라 책정']]],
];
export const Shipping = () => (
  <div className="sh27">
    {SHIPPING.map(([title, rows]) => (
      <section key={title}>
        <h4>{title}</h4>
        <dl>
          {rows.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    ))}
  </div>
);
