// 월즈 우승 스킨 목록. 마우스로 끌다 놓으면 던진 속도만큼 미끄러지다 멈춤
import { useEffect, useRef, useState } from 'react';
import { RM } from '../lib/dom.js';
import { phoneScale } from '../ui.js';

export function SkinRow({ label, children }) {
  const row = useRef(null);
  const drag = useRef(null);
  const glide = useRef(0);
  const [grabbing, setGrabbing] = useState(false);
  useEffect(() => () => cancelAnimationFrame(glide.current), []);

  const release = (e) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setGrabbing(false);
    if (e.timeStamp - d.lastAt > 80 || Math.abs(d.speed) < 0.05 || RM()) return;
    const el = row.current;
    let { speed } = d;
    let left = el.scrollLeft;
    let before = performance.now();
    const step = (n) => {
      const dt = Math.min(40, n - before);
      before = n;
      left += speed * dt;
      speed *= Math.exp(-dt / 325);
      el.scrollLeft = left;
      if (Math.abs(speed) > 0.02 && left > 0 && left < el.scrollWidth - el.clientWidth)
        glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  };
  return (
    <div
      ref={row}
      className={grabbing ? 'wsk drag' : 'wsk'}
      role="list"
      aria-label={label}
      tabIndex="0"
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button) return;
        e.preventDefault();
        cancelAnimationFrame(glide.current);
        drag.current = { x: e.clientX, left: row.current.scrollLeft, lastX: e.clientX, lastAt: e.timeStamp, speed: 0 };
        row.current.setPointerCapture(e.pointerId);
        setGrabbing(true);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        row.current.scrollLeft = d.left - (e.clientX - d.x) / phoneScale();
        const dt = Math.max(1, e.timeStamp - d.lastAt);
        d.speed = d.speed * 0.4 + ((d.lastX - e.clientX) / phoneScale() / dt) * 0.6;
        d.lastX = e.clientX;
        d.lastAt = e.timeStamp;
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {children}
    </div>
  );
}
