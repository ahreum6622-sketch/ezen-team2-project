import { useEffect, useRef, useState } from 'react';
import ComicPanel, { box, polygon } from './ComicPanel.jsx';
import SpeechBubble from './SpeechBubble.jsx';
import QuitConfirm from './QuitConfirm.jsx';
import { QUESTIONS } from './quizData.js';
import './quiz.css';

// 답을 고른 뒤 챔피언의 대답을 보여 주는 시간
const REPLY_TIME = 1900;

// 답을 고를 때 뒤로 퍼지는 만화 집중선
const RAYS = Array.from({ length: 34 }, (_, k) => {
  const angle = (k * 2 * Math.PI) / 34;
  const near = 135 + ((k * 53) % 70);
  const half = 0.022 * (1 + ((k * 7) % 3));
  const at = (a, r) => `${(230 + Math.cos(a) * r).toFixed()},${(230 + Math.sin(a) * r).toFixed()}`;
  return `${at(angle, near)} ${at(angle - half, 560)} ${at(angle + half, 560)}`;
});

/**
 * 입덕테스트 질문 화면 (430×932)
 * onFinish(answers): 5번까지 답하면 불림. answers는 고른 답 번호, 예: [0, 2, 1, 0, 0]
 * onExit(): 그만두기를 누르면 불림
 */
export default function QuizTest({ onFinish, onExit }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [quitting, setQuitting] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = (k) => {
    if (picked !== null) return;
    setPicked(k);
    timer.current = setTimeout(() => {
      const next = [...answers.slice(0, step), k];
      setAnswers(next);
      setPicked(null);
      if (step === QUESTIONS.length - 1) onFinish?.(next);
      else setStep(step + 1);
    }, REPLY_TIME);
  };

  const back = () => {
    clearTimeout(timer.current);
    setPicked(null);
    if (step === 0) setQuitting(true);
    else setStep(step - 1);
  };

  if (quitting) return <QuitConfirm onStay={() => setQuitting(false)} onQuit={() => onExit?.()} />;

  return (
    <section className="qz" aria-label="입덕 테스트">
      <header className="qz-head">
        <button type="button" aria-label={step === 0 ? '그만두기' : '이전 질문'} onClick={back}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span>입덕 테스트</span>
      </header>

      {/* 지나온 칸은 그 챔피언 색을 그대로 남김 */}
      <div
        className="qz-bar"
        role="progressbar"
        aria-label="진행 상황"
        aria-valuemin={1}
        aria-valuemax={QUESTIONS.length}
        aria-valuenow={step + 1}
      >
        {QUESTIONS.map((q, k) => (
          <span key={q.id} style={{ background: k <= step ? q.bar : undefined }} />
        ))}
      </div>

      <Question key={step} data={QUESTIONS[step]} picked={picked} onPick={pick} />
    </section>
  );
}

function Question({ data, picked, onPick }) {
  const { layout, man, zoom, bg, image, dark } = data;
  const done = picked !== null;
  const eye = box(layout.eye);
  const [eyeX, eyeY, zoomWidth] = zoom;
  const hero = layout.hero;
  // 챔피언은 칸 위와 양옆으로는 나오고, 칸 아래쪽 선에서 잘림
  const manClip = polygon([[0, data.top], [430, data.top], [430, hero[2][1] - 1], hero[2], hero[3], [0, hero[3][1] + 1]]);

  return (
    <div className={`qz-body${done ? ' done' : ''}`}>
      <ComicPanel points={layout.eye} color={dark} className="from-left">
        <img className="qz-eye-bg" src={bg} alt="" />
        <img
          className="qz-eye"
          src={image}
          alt=""
          style={{
            left: layout.eyeAt[0] - eyeX - eye.left,
            top: layout.eyeAt[1] - eyeY - eye.top,
            width: zoomWidth,
            transformOrigin: `${eyeX}px ${eyeY}px`,
          }}
        />
      </ComicPanel>
      <ComicPanel points={layout.name} color={dark} className="from-right">
        <img className="qz-name-bg" src={bg} alt="" />
      </ComicPanel>
      <ComicPanel points={hero} color={dark} className="page">
        <img className="qz-hero-bg" src={bg} alt="" />
        {done && (
          <svg className="qz-rays" aria-hidden="true" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
            {RAYS.map((points) => (
              <polygon key={points} points={points} />
            ))}
          </svg>
        )}
      </ComicPanel>

      <div className="qz-name" style={{ left: layout.nameAt[0], top: layout.nameAt[1] }}>
        <b>{data.name}</b>
        <span>{data.desc}</span>
      </div>

      <div className="qz-man" style={{ clipPath: manClip }}>
        <div style={{ left: man[0], top: man[1], width: man[2] }}>
          <img src={image} alt={data.name} />
        </div>
      </div>

      <SpeechBubble key={done ? 'reply' : 'ask'} as="h1" at={data.bubble} tail={data.tail}>
        {done ? data.replies[picked] : data.question}
      </SpeechBubble>
      {done && (
        <span className="qz-fx" aria-hidden="true" style={{ left: layout.fxAt[0], top: layout.fxAt[1], color: data.bar }}>
          {data.fx}
        </span>
      )}

      {data.answers.map((text, k) => {
        const { clipPath, ...place } = box(layout.answers[k]);
        const on = picked === k;
        return (
          <div className={`qz-answer ${k % 2 ? 'from-right' : 'from-left'}`} key={text} style={{ ...place, animationDelay: `${0.12 + k * 0.08}s` }}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onPick(k)}
              style={{ clipPath, background: on ? data.main : undefined, '--dot': on ? '#fff' : data.main }}
            >
              <span>{text}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
