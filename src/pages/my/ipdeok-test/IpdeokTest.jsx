import { useEffect, useRef, useState } from 'react';
import StartScreen from './screens/StartScreen.jsx';
import QuestionScreen from './screens/QuestionScreen.jsx';
import QuitScreen from './screens/QuitScreen.jsx';
import AnalyzingScreen from './screens/AnalyzingScreen.jsx';
import ResultScreen from './screens/ResultScreen.jsx';
import { questions } from './data/questions.js';
import { TEXT, TextContext } from './data/text.js';
import CloseButton from './parts/CloseButton.jsx';
import './ipdeok-test.css';

// 입덕테스트 전체: 시작 → 질문 5개 → 분석 중 → 결과
// onCheer(teamId): 결과에서 '응원하기'를 누르면 부름. teamId는 't1' | 'gen' | 'dk'
// onLater(): 테스트에서 나갈 때 부름 (시작 화면의 '나중에 하기', 오른쪽 위 X, 그만두기 화면의 '그만두기')
// lang: 'ko' | 'en' | 'zh' | 'vi'. 넣지 않으면 한국어
// onCheer와 onLater를 넣지 않으면 연출만 나오고 그 화면에 머무름
export default function IpdeokTest({ lang = 'ko', onCheer, onLater }) {
  const [screen, setScreen] = useState('start');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const box = useRef(null);
  const [scale, setScale] = useState(1);

  // 430×932로 만든 화면을 넣은 자리의 크기에 맞춰 줄이거나 늘림
  useEffect(() => {
    const fit = () => setScale(Math.min(box.current.clientWidth / 430, box.current.clientHeight / 932) || 1);
    const watch = new ResizeObserver(fit);
    watch.observe(box.current);
    fit();
    return () => watch.disconnect();
  }, []);

  const restart = () => {
    setAnswers([]);
    setStep(0);
    setScreen('start');
  };
  const answer = (k) => {
    setAnswers((old) => [...old.slice(0, step), k]);
    if (step === questions.length - 1) setScreen('analyzing');
    else setStep(step + 1);
  };
  const back = () => (step === 0 ? setScreen('quit') : setStep(step - 1));

  return (
    <div className={`ipt ipt-${lang}`} ref={box}>
      <TextContext.Provider value={TEXT[lang] ?? TEXT.ko}>
        <div className="ipt-stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
          {screen === 'start' && <StartScreen onStart={() => setScreen('question')} onLater={onLater} />}
          {screen === 'question' && <QuestionScreen key={step} step={step} onAnswer={answer} onBack={back} />}
          {screen === 'quit' && <QuitScreen onStay={() => setScreen('question')} onQuit={onLater ?? restart} />}
          {screen === 'analyzing' && <AnalyzingScreen onDone={() => setScreen('result')} />}
          {screen === 'result' && <ResultScreen answers={answers} onCheer={onCheer} onRetry={restart} />}
          {/* 오른쪽 위 X: 질문 도중에는 한 번 물어보고, 다른 화면에서는 바로 나감 */}
          {screen !== 'quit' && (
            <CloseButton top={screen === 'result' ? 14 : 53} onClick={screen === 'question' ? () => setScreen('quit') : (onLater ?? restart)} />
          )}
        </div>
      </TextContext.Provider>
    </div>
  );
}
