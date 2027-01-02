import TalkScreen from './TalkScreen.jsx';
import Frame from '../parts/Frame.jsx';
import SpeedLines from '../parts/SpeedLines.jsx';
import { useText } from '../data/text.js';
import jinx from '../images/jinx.webp';
import alley from '../images/jinx-bg.webp';

// 그만두기 확인 (징크스). 질문에서 X를 누르거나 1번 질문에서 뒤로 가기를 누르면 나옴
export default function QuitScreen({ onStay, onQuit }) {
  const text = useText().quit;
  return (
    <TalkScreen
      color="#FF7DB4"
      background={alley}
      backdrop="grayscale(.6) brightness(.35)"
      bubble={{ top: 165, width: 190, tail: 120 }}
      paperTop={520}
      paperLine={1.5}
      buttonsTop={664}
      soundAt={{ left: 276, top: 204 }}
      say={text.say}
      title={text.title}
      text={text.text}
      actions={[
        { ...text.stay, onDone: onStay },
        { ...text.quit, onDone: onQuit, wait: 700 },
      ]}
    >
      {(active) => (
        <>
          <div
            style={{
              position: 'absolute', left: 30, top: 184, width: 370, height: 350, overflow: 'hidden', background: '#141414',
              clipPath: 'polygon(0 22px, 370px 0, 370px 326px, 0 350px)',
            }}
          >
            <img
              className={`ipt-zoom ${active ? 'ipt-active' : ''}`}
              src={alley}
              alt=""
              style={{ position: 'absolute', left: '-20%', top: '-30%', width: '140%', minHeight: '160%', objectFit: 'cover' }}
            />
            {active && <SpeedLines />}
            <img
              className={`ipt-hop ${active ? 'ipt-active' : ''}`}
              src={jinx}
              alt={text.alt}
              style={{ position: 'absolute', left: -192, top: -128, width: 828 }}
            />
          </div>
          <Frame line="M30 206L400 184L400 510L30 534Z" />
        </>
      )}
    </TalkScreen>
  );
}
