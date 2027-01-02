import { useState } from 'react';
import Frame from '../parts/Frame.jsx';
import TeamLogo from '../parts/TeamLogo.jsx';
import { useDelay } from '../parts/useDelay.js';
import { getResult } from '../data/score.js';
import { questions } from '../data/questions.js';
import { useText } from '../data/text.js';
import yuumi from '../images/yuumi-result.webp';

const BUBBLE =
  'M54 68H376Q402 68 402 94V168Q402 194 376 194H217C217 203 219.5 212 226 220C212 216 203 206 199 194H54Q28 194 28 168V94Q28 68 54 68Z';

// 유미 뒤로 퍼지는 집중선 46개
const RAYS = Array.from({ length: 46 }, (_, i) => {
  const a = (2 * Math.PI * i) / 46 + Math.sin(i * 5.1) * 0.05;
  const w = 0.008 + 0.024 * Math.abs(Math.sin(i * 3.7));
  const r = 112 * (1 + 0.25 * Math.sin(i * 9.1));
  const p = (d, b) => `${(222 + d * Math.cos(b)).toFixed(1)} ${(372 + d * Math.sin(b)).toFixed(1)}`;
  return `M${p(r, a)}L${p(1000, a - w)}L${p(1000, a + w)}Z`;
}).join('');

// 4. 결과 화면. answers는 고른 답 번호 5개
export default function ResultScreen({ answers, onCheer, onRetry }) {
  const [picked, setPicked] = useState('');
  const delay = useDelay();
  const all = useText();
  const text = all.result;
  const { team, pick, percent, reasons, others } = getResult(answers);

  const press = (name, done) => {
    if (picked) return;
    setPicked(name);
    delay(() => {
      done?.();
      setPicked(''); // 이 화면에 그대로 머물러도 다시 누를 수 있게
    }, 1900);
  };
  const buttons = [
    { id: 'cheer', label: text.cheer(all.teams[team.id]), done: onCheer && (() => onCheer(team.id)) },
    { id: 'retry', label: text.retry, done: onRetry },
  ];

  return (
    <div className={`ipt-fill ipt-result ${picked ? 'ipt-pressed' : ''}`} style={{ '--team': team.color, '--ink': team.ink }}>
      <img className="ipt-backdrop" src={team.stadium} alt="" style={{ filter: 'grayscale(.45) brightness(.36)' }} />

      {/* 유미의 말풍선: 어느 팀인지 */}
      <div className="ipt-fill ipt-r-bubble" style={{ zIndex: 7 }}>
        <svg className="ipt-frame" aria-hidden="true" width="430" height="932" viewBox="0 0 430 932">
          <path d={BUBBLE} fill="#FFFFFF" stroke="#0C0C0C" strokeWidth="3" strokeMiterlimit="8" />
        </svg>
        <TeamLogo team={team} x={team.bubbleLogo.x} y={131} size={team.bubbleLogo.size} color={team.onWhite} />
        <h1 className="ipt-r-say">
          {text.found} <b>{text.is[team.id]}</b> <span>{text.match(percent)}</span>
        </h1>
      </div>

      {/* 카드와 유미. 책은 양옆으로만 나오고 아래로는 나오지 않음 */}
      <div className="ipt-fill ipt-r-punch" style={{ zIndex: 4, pointerEvents: 'none' }}>
        <div className="ipt-fill" style={{ background: '#0C0C0C', clipPath: 'polygon(30px 278px, 400px 256px, 400px 582px, 30px 606px)' }}>
          <div className="ipt-fill ipt-r-zoom">
            <img src={team.stadium} alt="" style={{ position: 'absolute', left: 6, top: 230, width: 424 }} />
            <div className="ipt-fill ipt-r-dim" />
            <svg className="ipt-frame ipt-r-rays" aria-hidden="true" width="430" height="932" viewBox="0 0 430 932">
              <path d={RAYS} fill="#FFFFFF" fillOpacity=".92" />
            </svg>
          </div>
          <div className="ipt-fill ipt-r-flash" />
        </div>
        <Frame line="M30 278L400 256L400 582L30 606Z" />
        {/* 커지는 연출 때도 카드 아래 선보다 내려오거나 왼쪽 아래로 밀려난 부분은 잘라 내고, 아래 선은 책 위에 한 번 더 그림 */}
        <div className="ipt-fill" style={{ clipPath: 'polygon(-60px 0, 490px 0, 490px 576.2px, 30px 606px, -60px 552px)' }}>
          <img className="ipt-r-yuumi" src={yuumi} alt={text.alt} />
        </div>
        <Frame line="M30 606L400 582" />
      </div>
      <span className="ipt-sound ipt-r-sound" aria-hidden="true" style={{ zIndex: 8, left: 44, top: 318, color: team.color }}>{text.sound}</span>

      {/* 이 팀이 나온 이유 */}
      <div className="ipt-paper ipt-r-slide" style={{ top: 592, zIndex: 1 }}>
        <h2>{text.why[team.id]}</h2>
        <p className="ipt-r-why">{reasons.map((i) => all.questions[questions[i].id].reasons[pick]).join(text.comma)}</p>
      </div>

      {/* 2위와 3위 */}
      <ul className="ipt-r-ranks ipt-r-slide">
        {others.map((o) => (
          <li key={o.team.id}>
            <em style={{ background: o.team.color, color: o.team.ink }}>{text.rank[o.rank]}</em>
            <TeamLogo team={o.team} x={46} y={45} size={58} color={o.team.onWhite} />
            <span>{all.teams[o.team.id]}</span>
            <strong>{o.percent}%</strong>
          </li>
        ))}
      </ul>

      {buttons.map((b, i) => (
        <button
          key={b.id}
          type="button"
          className={`ipt-r-button ipt-r-button-${i} ${picked === b.id ? 'ipt-chosen' : ''}`}
          onClick={() => press(b.id, b.done)}
        >
          {b.label}
        </button>
      ))}
    </div>
  );
}
