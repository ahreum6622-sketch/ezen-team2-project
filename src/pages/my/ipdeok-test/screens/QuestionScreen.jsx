import { useState } from 'react';
import Bubble from '../parts/Bubble.jsx';
import CardButton from '../parts/CardButton.jsx';
import Frame from '../parts/Frame.jsx';
import SpeedLines from '../parts/SpeedLines.jsx';
import { useDelay } from '../parts/useDelay.js';
import { questions } from '../data/questions.js';
import { useText } from '../data/text.js';

const at = (b) => ({ position: 'absolute', left: b.left, top: b.top, width: b.width, height: b.height, overflow: 'hidden', clipPath: b.clip });

// 2. 질문 화면. 답을 고르면 1.9초 동안 연출을 보여준 뒤 onAnswer로 넘어감
export default function QuestionScreen({ step, onAnswer, onBack }) {
  const [picked, setPicked] = useState(-1);
  const delay = useDelay();
  const text = useText();
  const q = questions[step];
  const say = text.questions[q.id]; // 이 챔피언의 글자
  const L = q.layout;
  const active = picked >= 0;
  const on = active ? 'ipt-active' : '';

  const pick = (k) => {
    if (active) return;
    setPicked(k);
    delay(() => onAnswer(k), 1900);
  };

  return (
    <div className="ipt-fill" style={{ background: '#0C0C0C' }}>
      {/* 챔피언 색 바탕과 점무늬 */}
      <div className="ipt-fill ipt-floor" style={{ background: q.color }}>
        <i />
      </div>

      {/* 만화 칸: 얼굴, 배경, 큰 칸 */}
      <div className="ipt-fill ipt-from-left">
        <div style={{ ...at(L.eye), background: q.dark }}>
          <img src={q.background} alt="" style={{ position: 'absolute', left: '-40%', top: '-60%', width: '180%', minHeight: '230%', objectFit: 'cover' }} />
          <img className={`ipt-look ${on}`} src={q.image} alt="" style={{ position: 'absolute', ...L.eye.img }} />
        </div>
        <Frame line={L.eye.line} />
      </div>
      <div className="ipt-fill ipt-from-right">
        <div style={{ ...at(L.side), background: q.dark }}>
          <img src={q.background} alt="" style={{ position: 'absolute', right: 0, bottom: '-20%', width: '260%', minHeight: '140%', objectFit: 'cover' }} />
        </div>
        <Frame line={L.side.line} />
      </div>
      <div className="ipt-fill ipt-page">
        <div style={{ ...at(L.main), background: q.dark }}>
          <img className={`ipt-zoom ${on}`} src={q.background} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          {active && <SpeedLines />}
        </div>
        <Frame line={L.main.line} />
      </div>

      {/* 칸 밖으로 튀어나온 챔피언 */}
      <div className="ipt-fill" style={{ zIndex: 3, pointerEvents: 'none', clipPath: L.hero.clip }}>
        <div className="ipt-rise" style={{ position: 'absolute', left: L.hero.left, top: L.hero.top, width: L.hero.width }}>
          <img className={`ipt-hop ${on}`} src={q.image} alt={say.name} style={{ display: 'block', width: '100%' }} />
        </div>
      </div>

      <div className="ipt-name ipt-from-left" style={{ ...L.name, animationDelay: '.2s' }}>
        <b>{say.name}</b>
        <span>{say.intro}</span>
      </div>

      <header className="ipt-head">
        <button type="button" aria-label={text.back} onClick={onBack}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span>{text.title}</span>
      </header>
      <div className="ipt-progress" role="img" aria-label={text.progress(step + 1)}>
        {questions.map((x, i) => (
          <i key={x.id} style={{ background: i <= step ? x.color : '#333333' }} />
        ))}
      </div>

      <Bubble
        key={`bubble-${picked}`}
        className="ipt-pop"
        style={{ zIndex: 6, left: L.bubble.left, top: L.bubble.top, width: L.bubble.width, padding: '14px 18px' }}
        tail={L.bubble.tail}
      >
        <h1>{active ? say.replies[picked] : say.question}</h1>
      </Bubble>
      {active && (
        <span className="ipt-sound ipt-pop-in" aria-hidden="true" style={{ zIndex: 7, color: q.color, ...L.sound }}>
          {say.sound}
        </span>
      )}

      {/* 답을 고르면 버튼은 그 자리에서 색만 바뀜 */}
      {say.answers.map((label, k) => (
        <CardButton
          key={k}
          style={{ zIndex: 5, left: 24, top: 628 + k * 96, width: 376 }}
          from={k % 2 ? 'right' : 'left'}
          delay={0.12 + k * 0.08}
          state={!active ? 'idle' : k === picked ? 'on' : 'off'}
          color={q.color}
          onClick={() => pick(k)}
        >
          {label}
        </CardButton>
      ))}
    </div>
  );
}
