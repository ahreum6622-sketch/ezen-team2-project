// 굿즈 상세 > 상품 상세 정보: 공식 스토어에서 확인한 값(data/goods.js의 GINFO)
import { GI_PRE, UPCOMING } from '../data/goods.js';
import { rich } from '../lib/jsx.jsx';
import { ui } from '../ui.js';
import { ThinDownIcon, ThinNextIcon, ThinUpIcon } from './icons.jsx';
import { press } from './press.js';

const SCALE = 430 / 1000; // 원본 폭 1000 → 화면 폭 430

const FoldLabel = () => (
  <>
    상세 이미지 접기
    <ThinUpIcon />
  </>
);
/* 상세 이미지를 보는 동안 하단바 위에 따라오는 '접기' 버튼 */
export function FollowingFold({ on }) {
  return (
    <div className={on ? 'gif29 on' : 'gif29'} {...press('gi')} tabIndex={on ? 0 : -1}>
      <FoldLabel />
    </div>
  );
}

/* 이어 붙인 상세 이미지. 접혀 있으면 윗부분만 */
function DetailImages({ name, images: [id, heights], full }) {
  const parts = [];
  let end = 0;
  heights.forEach((h) => {
    const top = Math.round(end * SCALE);
    end += h;
    parts.push({ top, height: Math.round(end * SCALE) - top });
  });
  const n = heights.length;
  return (
    <>
      <div
        ref={ui.foldImage}
        className={full ? 'im' : 'im sm'}
        style={{ height: full ? Math.round(end * SCALE) : GI_PRE }}
      >
        {parts.map(({ top, height }, i) =>
          full || top < GI_PRE ? (
            <img
              key={i}
              loading="lazy"
              src={`gd/${id}_${i + 1}.webp`}
              alt={`${name} 상세 이미지 ${i + 1}/${n}`}
              decoding="async"
              style={{ top, height: height + (i < n - 1 ? 1 : 0) }}
            />
          ) : null,
        )}
      </div>
      <div ref={ui.foldMore} className="mo" {...press('gi')}>
        {full ? (
          <FoldLabel />
        ) : (
          <>
            상세 이미지 더보기
            <ThinDownIcon />
          </>
        )}
      </div>
    </>
  );
}
const Rows = ({ rows }) => (
  <dl>
    {rows.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{rich(value)}</dd>
      </div>
    ))}
  </dl>
);
/* 실측 사이즈. 첫 줄은 열 이름, 다음 줄부터 '사이즈 값 값 …' */
function SizeTable({ table: [columns, ...rows] }) {
  return (
    <>
      <h4>
        실측 사이즈<em>단위 cm</em>
      </h4>
      <table>
        <thead>
          <tr>
            <th>사이즈</th>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const [size, ...values] = row.split(' ');
            return (
              <tr key={size}>
                <th>{size}</th>
                {values.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

/* full: 상세 이미지를 끝까지 펼침 */
export function ProductInfo({ product, team, full }) {
  const { info, store, url, n } = product;
  if (!info) {
    const { date } = UPCOMING[team];
    return (
      <div className="gi28">
        <Rows rows={[...(date ? [['발매일', date]] : []), ['판매', store]]} />
      </div>
    );
  }
  return (
    <div className="gi28">
      {info.im ? <DetailImages name={n} images={info.im} full={full} /> : <Rows rows={info.r} />}
      {info.t ? <SizeTable table={info.t} /> : null}
      {/* 품절 · 발매 예정 상품은 공식 사이트로 연결하지 않음 */}
      {url ? (
        <a href={url} target="_blank" rel="noopener">
          {store}에서 자세히 보기
          <ThinNextIcon />
        </a>
      ) : null}
    </div>
  );
}
