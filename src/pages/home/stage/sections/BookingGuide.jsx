import { Fragment, useEffect, useRef, useState } from 'react';
import { NEXT_MATCH } from '../data/match.js';
import { useCountdown } from '../hooks/useCountdown.js';
import { usePenta } from '../context/PentaContext.jsx';

const UNITS = ['일', '시간', '분', '초'];

// 직관 가이드. 사진이나 예매 버튼을 누르면 좌석 시야(overlays/GuidePanel)가 열립니다.
export default function BookingGuide() {
  const { team, guideRef, setGuide } = usePenta();
  const left = useCountdown(NEXT_MATCH.date);
  const [pressed, setPressed] = useState(false);
  const titleRef = useRef(null);

  // LoL PARK 글자의 밑선을 사진 맨 아래에 맞춤
  useEffect(() => {
    const fit = () => {
      const el = titleRef.current;
      if (!el) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const c = document.createElement('canvas').getContext('2d');
      c.font = `400 ${size}px Anton`;
      const m = c.measureText('LoL PARK');
      const base = (size - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
      el.style.bottom = `${-(size - base)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const release = () => setTimeout(() => setPressed(false), 250);
  const open = () => setGuide('seat');

  return (
    <section className="sy9 sy9-go pg">
      <div className="sh shx">
        <h2>직관 가이드</h2>
      </div>
      <div className="gwrap">
        <button
          id="guide"
          ref={guideRef}
          className="im4"
          aria-label="직관 가이드 · 롤파크 좌석 시야와 예매 보기"
          onClick={open}
        >
          <div className="ph" />
          <div className="lp" aria-hidden="true" ref={titleRef}>
            LoL PARK
          </div>
        </button>
      </div>
      <div className="gcd">
        <p>
          <b>{NEXT_MATCH.title[team] ?? NEXT_MATCH.title.default}</b>
          <span>{NEXT_MATCH.dateText}</span>
        </p>
        <div className="n">
          {UNITS.map((unit, i) => (
            <Fragment key={unit}>
              {i > 0 && <i>:</i>}
              <span>
                <b className="v">{String(left[i]).padStart(2, '0')}</b>
                <small>{unit}</small>
              </span>
            </Fragment>
          ))}
        </div>
      </div>
      <button
        className={pressed ? 'gbook pr' : 'gbook'}
        onPointerDown={() => setPressed(true)}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onClick={open}
      >
        경기 예매하기
      </button>
    </section>
  );
}
