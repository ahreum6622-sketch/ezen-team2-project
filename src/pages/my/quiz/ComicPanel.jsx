// 만화 칸 하나: 꼭짓점대로 잘라낸 그림 + 흰 테두리
export const polygon = (points) => `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(', ')})`;

export const box = (points) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return {
    left,
    top,
    width: Math.max(...xs) - left,
    height: Math.max(...ys) - top,
    clipPath: polygon(points.map(([x, y]) => [x - left, y - top])),
  };
};

export default function ComicPanel({ points, color, className = '', children }) {
  return (
    <div className={`qz-panel ${className}`}>
      <div className="qz-panel-in" style={{ ...box(points), background: color }}>
        {children}
      </div>
      <svg className="qz-line" aria-hidden="true" viewBox="0 0 430 932">
        <polygon points={points.map((p) => p.join(',')).join(' ')} />
      </svg>
    </div>
  );
}
