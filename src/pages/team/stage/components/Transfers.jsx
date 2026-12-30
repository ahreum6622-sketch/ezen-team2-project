import { transfersOf } from '../data/season.js';
import { Section } from './Section.jsx';
import { toastGo } from './press.js';

/* 이 팀의 이적 */
export function Transfers({ team }) {
  const rows = transfersOf(team);
  if (!rows.length) {
    return (
      <Section title="이 팀의 이적">
        <p className="note-line">2026 시즌 주전 로스터 변동이 없었어요</p>
      </Section>
    );
  }
  return (
    <Section title="이 팀의 이적" more={toastGo('이적 전체 기록은 준비 중이에요')}>
      <div className="tf27">
        {rows.map((r) => (
          <div key={r.date + r.who}>
            <time>{r.date}</time>
            <p>
              <b>{r.who}</b>
              <span>{r.move}</span>
            </p>
            <i className={r.io === 'IN' ? 'w' : 'l'}>{r.io}</i>
          </div>
        ))}
      </div>
    </Section>
  );
}
