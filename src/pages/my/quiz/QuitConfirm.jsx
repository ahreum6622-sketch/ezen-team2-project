import ComicPanel, { box } from './ComicPanel.jsx';
import SpeechBubble from './SpeechBubble.jsx';
import { QUIT } from './quizData.js';

// 1번 질문에서 뒤로 가기를 누르면 나오는 그만두기 확인
export default function QuitConfirm({ onStay, onQuit }) {
  const [eyeX, eyeY, width] = QUIT.zoom;
  const { left, top } = box(QUIT.panel);
  return (
    <section className="qz qz-quit" role="dialog" aria-label="그만두기 확인">
      <img className="qz-quit-bg" src={QUIT.bg} alt="" />
      <div className="qz-quit-in">
        <ComicPanel points={QUIT.panel} color="#141414">
          <img className="qz-quit-scene" src={QUIT.bg} alt="" />
          <img src={QUIT.image} alt={QUIT.name} style={{ left: QUIT.eyeAt[0] - eyeX - left, top: QUIT.eyeAt[1] - eyeY - top, width }} />
        </ComicPanel>
        <SpeechBubble className="late" at={[34, 226, 190]} tail={[128, 1, 'down']}>
          {QUIT.say}
        </SpeechBubble>
        <div className="qz-quit-text">
          <h2>테스트를 그만둘까요?</h2>
          <p>지금까지 고른 답은 사라져요.</p>
        </div>
        <button type="button" className="qz-quit-btn stay" onClick={onStay}>
          계속하기
        </button>
        <button type="button" className="qz-quit-btn" onClick={onQuit}>
          그만두기
        </button>
      </div>
    </section>
  );
}
