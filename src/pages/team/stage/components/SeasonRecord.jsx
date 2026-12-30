// 선수 상세 > 기록 > 시즌 기록 (Figma 3093:34045): KDA 게이지 + 킬 관여율 · 분당 CS 막대
const START = 166; // 게이지가 시작하는 각도
const SWEEP = 208; // 게이지 전체 각도
const CX = 74;
const CY = 78;
const R = 61.4;
const WIDTH = 15.2;
const CAP = 7.1; // 둥근 끝이 차지하는 각도

const point = (deg) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + R * Math.cos(a)).toFixed(2)} ${(CY + R * Math.sin(a)).toFixed(2)}`;
};
/* 0~100%를 게이지 곡선으로. 둥근 끝까지 포함한 길이가 비율과 맞음 */
function arc(pct) {
  const from = START + CAP;
  const to = Math.max(from + 0.1, START + (SWEEP * pct) / 100 - CAP);
  return `M${point(from)}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`;
}
const describe = (o) => (o.max ? `${o.l} ${o.v}, ${o.pos} 최고 기록 ${o.max}의 ${o.pct.toFixed(1)}%` : `${o.l} ${o.v}`);

function Gauge({ stat }) {
  return (
    <div className="srec-kda">
      <b>{stat.l}</b>
      <div className="srec-gauge">
        <svg
          width="148"
          height="112"
          viewBox="0 0 148 112"
          fill="none"
          strokeWidth={WIDTH}
          strokeLinecap="round"
          role="img"
          aria-label={describe(stat)}
        >
          <path d={arc(100)} stroke="#6f6f6f" />
          {stat.pct > 0 ? <path pathLength="1" className="srec-fill" d={arc(stat.pct)} /> : null}
        </svg>
        <strong>{stat.v}</strong>
      </div>
      <span>{stat.r}</span>
    </div>
  );
}
function Bar({ stat }) {
  return (
    <div className="srec-bar">
      <p>
        <b>{stat.l}</b>
        <i>·</i>
        <span>{stat.v}</span>
        {stat.rank ? (
          <>
            <i>·</i>
            <span>{stat.r}</span>
          </>
        ) : null}
      </p>
      <u role="img" aria-label={describe(stat)}>
        {stat.pct > 0 ? <s style={{ width: `${stat.pct}%` }} /> : null}
      </u>
    </div>
  );
}
/* animate: 열릴 때 색이 0에서 기록까지 차오름 (styles/app.css의 srec-go) */
export function SeasonRecord({ stats, animate }) {
  const [kda, ...bars] = stats;
  return (
    <div className={animate ? 'srec srec-go' : 'srec'}>
      <Gauge stat={kda} />
      <div>
        {bars.map((o) => (
          <Bar key={o.l} stat={o} />
        ))}
      </div>
    </div>
  );
}
