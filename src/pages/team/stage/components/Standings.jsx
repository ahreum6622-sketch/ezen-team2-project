import { standings } from '../data/season.js';
import { RK29, TEAMS } from '../data/teams.js';
import { S } from '../state.js';
import { DownIcon } from './icons.jsx';
import { press } from './press.js';
import { Section } from './Section.jsx';

const THEMES = ['T1', 'GEN', 'DK']; // 테마 카드가 있는 팀은 카드 색에 맞춰 승률 색이 섞임

function Row({ row }) {
  const [logo, w, h, name] = RK29[row.team];
  return (
    <div className="st-row" {...press('team:' + row.team)}>
      <span className="st-rank">{row.rank}</span>
      <img src={`lg/${logo}.png`} alt="" style={{ width: w, height: h }} />
      <b>{name || TEAMS[row.team].ko}</b>
      <i>{row.w}</i>
      <i>{row.l}</i>
      <i>{row.diff}</i>
      <i style={THEMES.includes(row.team) ? { color: `var(--mix-${row.team})` } : undefined}>{row.rate}</i>
    </div>
  );
}
/* LCK 순위: 세 팀만 보이다가 '더보기'를 누르면 열 팀 */
export function Standings() {
  const rows = standings();
  const open = S.standOpen;
  return (
    <Section title="LCK 순위" note="2026 정규시즌">
      <div className="st-head">
        <span>팀 순위</span>
        <i>승</i>
        <i>패</i>
        <i>득실</i>
        <i>승률</i>
      </div>
      <div className="st-rows">
        {(open ? rows : rows.slice(0, 3)).map((row) => (
          <Row key={row.team} row={row} />
        ))}
      </div>
      <div className="btn mix" {...press('stand')}>
        {open ? '접기' : '더보기'}
        <DownIcon up={open} />
      </div>
    </Section>
  );
}
