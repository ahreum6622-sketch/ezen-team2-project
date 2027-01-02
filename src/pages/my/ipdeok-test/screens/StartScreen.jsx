import TalkScreen from './TalkScreen.jsx';
import Frame from '../parts/Frame.jsx';
import SpeedLines from '../parts/SpeedLines.jsx';
import { useText } from '../data/text.js';
import yuumi from '../images/yuumi-start.webp';
import library from '../images/yuumi-start-bg.webp';

// 1. 시작 화면 (유미)
export default function StartScreen({ onStart, onLater }) {
  const all = useText();
  const text = all.start;
  return (
    <TalkScreen
      color="#C6A3FF"
      background={library}
      backdrop="grayscale(.45) brightness(.36)"
      bubble={{ top: 169, width: 214, tail: 120 }}
      paperTop={546}
      buttonsTop={690}
      soundAt={{ left: 252, top: 212 }}
      say={text.say}
      title={text.title}
      text={text.text}
      actions={[
        { ...text.go, onDone: onStart },
        { ...text.later, onDone: onLater, wait: 700 },
      ]}
    >
      {(active) => (
        <>
          <h1 className="ipt-title">{all.title}</h1>
          <div className="ipt-fill" style={{ background: '#241447', clipPath: 'polygon(30px 140px, 400px 118px, 400px 536px, 30px 560px)' }}>
            <img
              className={`ipt-zoom ipt-fade ${active ? 'ipt-active' : ''}`}
              src={library}
              alt=""
              style={{ position: 'absolute', left: 10, top: 28, width: 410 }}
            />
            {active && <SpeedLines style={{ inset: 'auto', left: 14, top: 124, width: 402, height: 470 }} />}
          </div>
          <Frame line="M30 140L400 118L400 536L30 560Z" />
          <img
            className={`ipt-hop ipt-up ${active ? 'ipt-active' : ''}`}
            src={yuumi}
            alt={text.alt}
            style={{ position: 'absolute', zIndex: 4, left: -26, top: 277, width: 562 }}
          />
          <div className="ipt-name ipt-fade-late" style={{ left: 32, top: 485 }}>
            <b>{text.name}</b>
            <span>{text.intro}</span>
          </div>
        </>
      )}
    </TalkScreen>
  );
}
