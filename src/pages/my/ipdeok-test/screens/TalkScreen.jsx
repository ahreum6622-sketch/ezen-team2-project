import { useState } from 'react';
import Bubble from '../parts/Bubble.jsx';
import CardButton from '../parts/CardButton.jsx';
import { useDelay } from '../parts/useDelay.js';

// 시작 화면과 그만두기 화면이 함께 쓰는 틀
// 버튼을 누르면: 집중선, 효과음, 새 대사, 챔피언 움직임 → 1.9초 뒤 다음 화면 (나가는 버튼은 wait: 0.7초)
export default function TalkScreen({ color, background, backdrop, bubble, paperTop, paperLine, title, text, buttonsTop, soundAt, say, actions, children }) {
  const [picked, setPicked] = useState(-1);
  const [round, setRound] = useState(0); // 바뀔 때마다 말풍선이 다시 톡 나옴
  const delay = useDelay();
  const active = picked >= 0;

  const press = (k) => {
    if (active) return;
    setPicked(k);
    setRound((n) => n + 1);
    delay(() => {
      actions[k].onDone?.();
      // 이 화면에 그대로 머물러도 다시 누를 수 있게 처음 모습으로 돌아옴
      setPicked(-1);
      setRound((n) => n + 1);
    }, actions[k].wait ?? 1900);
  };

  return (
    <div className="ipt-fill">
      <img className="ipt-backdrop" src={background} alt="" style={{ filter: backdrop }} />
      <div className="ipt-fill ipt-slam">
        {children(active)}

        <Bubble
          key={`bubble-${round}`}
          className={round ? 'ipt-pop' : 'ipt-slam-late'}
          style={{ zIndex: 7, left: 10, top: bubble.top, width: bubble.width, padding: '13px 17px' }}
          tail={{ left: bubble.tail, bottom: -33 }}
        >
          <p>{active ? actions[picked].reply : say}</p>
        </Bubble>

        <div className="ipt-paper" style={{ top: paperTop, lineHeight: paperLine }}>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>

        {actions.map((a, k) => (
          <CardButton
            key={k}
            style={{ zIndex: 9, left: 26.5, top: buttonsTop + k * 96, width: 377 }}
            from={k % 2 ? 'right' : 'left'}
            delay={0.3 + k * 0.08}
            state={!active ? 'idle' : k === picked ? 'on' : 'off'}
            color={color}
            shadow={color}
            onClick={() => press(k)}
          >
            {a.label}
          </CardButton>
        ))}

        {active && (
          <span className="ipt-sound ipt-pop-in" aria-hidden="true" style={{ zIndex: 8, color, ...soundAt }}>
            {actions[picked].sound}
          </span>
        )}
      </div>
    </div>
  );
}
