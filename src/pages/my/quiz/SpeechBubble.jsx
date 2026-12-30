// 만화 말풍선. tail: [왼쪽 위치, 좌우 방향(1 또는 -1), 'down' 또는 'up']
export default function SpeechBubble({ as: Tag = 'p', at, tail, className = '', children }) {
  const [left, top, width] = at;
  const [tailLeft, dir, side] = tail;
  return (
    <div className={`qz-bubble ${className}`} style={{ left, top, width }}>
      <Tag>{children}</Tag>
      <svg
        className={side}
        aria-hidden="true"
        viewBox="0 0 44 36"
        style={{ left: tailLeft, transform: `scale(${dir}, ${side === 'down' ? 1 : -1})` }}
      >
        <path d="M4 0C8 14 20 28 40 33C32 22 30 12 30 0" />
      </svg>
    </div>
  );
}
