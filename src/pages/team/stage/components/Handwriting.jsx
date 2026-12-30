// 카드 뒷면 글씨. play가 켜질 때마다 처음부터 다시 씀
import { useEffect, useRef, useState } from 'react';
import { createMarker, strokeTiming } from '../lib/marker.js';

const PAD = 64; // 획이 칸 밖으로 나가도 잘리지 않게 도화지를 사방으로 넓힘

/* 마커 글씨(선수 사인 · 팀 슬로건). longest: 문장이 길면 이 시간(초) 안에 써지게 빠르게 */
export function MarkerText({ pen, width, height, tip, real, longest, play }) {
  const canvas = useRef(null);
  const strokes = useRef([]);
  const marker = useRef(null);
  useEffect(() => {
    if (!play) return;
    if (!marker.current) {
      const paths = strokes.current.slice(0, pen.d.length);
      let timing = strokeTiming(paths);
      if (longest && timing.end > longest) timing = strokeTiming(paths, (0.8 * (longest - 0.45)) / (timing.end - 0.45));
      marker.current = createMarker(canvas.current, { view: pen.v, width, height, tip, strokes: timing.strokes });
    }
    marker.current.play();
  }, [play]);
  useEffect(() => () => marker.current && marker.current.stop(), []);
  return (
    <>
      <svg className="pen" viewBox={pen.v} aria-hidden="true">
        {pen.d.map((d, i) => (
          <path key={i} d={d} ref={(el) => void (strokes.current[i] = el)} />
        ))}
      </svg>
      <canvas
        ref={canvas}
        className={real ? 'mkc rl' : 'mkc'}
        aria-hidden="true"
        style={{ left: width * 0.02 - PAD, top: -PAD, width: width * 0.96 + 2 * PAD, height: height + 2 * PAD }}
      />
    </>
  );
}

/* 사인 획이 없는 선수: 손글씨 글꼴이 왼쪽부터 드러남 */
export function HandName({ text, size, play }) {
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!play) return undefined;
    setRun((n) => n + 1);
    setLit(false);
    const id = setTimeout(() => setLit(true), 2150);
    return () => clearTimeout(id);
  }, [play]);
  return (
    <div key={run} className={`sig${run ? ' go' : ''}${lit ? ' lit' : ''}`} style={{ fontSize: size || 64 }}>
      {text}
    </div>
  );
}
