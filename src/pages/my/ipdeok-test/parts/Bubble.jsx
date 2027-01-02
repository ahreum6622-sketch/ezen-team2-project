// 꼬리 선. 양 끝이 말풍선 테두리(3px)의 한가운데(y 4.5)에서 각지게 꺾여 나옴
const TAIL = 'M3 4.5H8C11 13 19 20.5 33 24C27.5 18 25 11.5 25 4.5H29';

// 만화 말풍선. tail은 꼬리 자리
export default function Bubble({ className = '', style, tail, children }) {
  return (
    <div className={`ipt-bubble ${className}`} style={style}>
      {children}
      <svg aria-hidden="true" width="44" height="36" viewBox="0 0 44 36" style={{ position: 'absolute', overflow: 'visible', ...tail }}>
        {/* 흰 바탕으로 꼬리와 만나는 테두리를 지우고, 그 위에 꼬리 선을 그림 */}
        <path d={`${TAIL}V2.5H3Z`} fill="#FFFFFF" />
        <path d={TAIL} fill="none" stroke="#0C0C0C" strokeWidth="3" strokeMiterlimit="8" />
      </svg>
    </div>
  );
}
