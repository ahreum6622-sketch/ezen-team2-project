import { useEffect } from 'react';
import Frame from '../parts/Frame.jsx';
import { questions } from '../data/questions.js';
import { useText } from '../data/text.js';
import yuumi from '../images/yuumi-analyzing.webp';

// 3. 분석 중. 3.6초 뒤 결과로 넘어감
export default function AnalyzingScreen({ onDone }) {
  const text = useText();
  useEffect(() => {
    const t = setTimeout(onDone, 3600);
    return () => clearTimeout(t);
    // 처음 한 번만 시작
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="ipt-fill" style={{ background: '#0C0C0C' }}>
      <div className="ipt-fill" style={{ clipPath: 'polygon(-4px 250px, 434px 220px, 434px 640px, -4px 670px)' }}>
        <img className="ipt-slow" src={yuumi} alt={text.analyzing.alt} style={{ position: 'absolute', left: -199.2, top: 202.4, width: 777.6 }} />
      </div>
      <Frame line="M-4 250L434 220L434 640L-4 670Z" />
      <p className="ipt-text" style={{ left: 20, top: 72, width: 390, fontSize: 17, textAlign: 'center' }}>{text.title}</p>
      <div className="ipt-progress ipt-blink" aria-hidden="true">
        {questions.map((q, i) => (
          <i key={q.id} style={{ background: q.color, animationDelay: `${i * 0.16}s` }} />
        ))}
      </div>
      <p className="ipt-text" style={{ left: 24, top: 696, width: 380, fontSize: 18 }}>{text.analyzing.say}</p>
      <div className="ipt-loading" role="status">
        {text.analyzing.wait}<i>.</i><i>.</i><i>.</i>
      </div>
    </div>
  );
}
