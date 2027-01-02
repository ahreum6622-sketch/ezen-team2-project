// 그림자 글상자 버튼. 화면이 열릴 때 왼쪽과 오른쪽에서 번갈아 튀어나오고, 누르면 그 자리에서 색만 바뀜
// state: 'idle' 처음, 'on' 이 버튼을 누름, 'off' 다른 버튼을 누름
export default function CardButton({ style, from, delay, state, color, shadow = '#0C0C0C', onClick, children }) {
  return (
    <div className={`ipt-card ipt-from-${from}`} style={{ ...style, animationDelay: `${delay}s` }}>
      <button
        type="button"
        className={`ipt-${state}`}
        aria-pressed={state === 'on'}
        style={{ '--on': color, '--shadow': shadow }}
        onClick={onClick}
      >
        {children}
      </button>
    </div>
  );
}
