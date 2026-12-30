// 화면의 한 묶음: 제목 24 → 16 → 내용. 묶음 사이 간격 72는 styles/screens.css의 .sections
import { MoreIcon } from './icons.jsx';
import { press } from './press.js';

export function MoreLink({ go }) {
  return (
    <span className="text-link tap" {...press(go)}>
      더보기
      <MoreIcon />
    </span>
  );
}

/* more: '더보기'가 갈 곳 · note: 제목 오른쪽 설명 · go: 묶음 전체를 누르면 갈 곳 */
export function Section({ title, more, note, go, children }) {
  return (
    <section {...(go ? press(go) : null)}>
      <div className="section-head">
        <h2>{title}</h2>
        {more ? <MoreLink go={more} /> : null}
        {note ? <span className="text-link">{note}</span> : null}
      </div>
      {children}
    </section>
  );
}
