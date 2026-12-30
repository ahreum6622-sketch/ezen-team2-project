import { useEffect, useRef, useState } from 'react';
import { asset } from '../asset.js';
import { FLOW_LOGOS, POG, POG_MOTION } from '../data/pog.js';
import s from './Pog.module.css';

const FRAME = 430; // 피그마 화면 폭
const SIDE = 20; // 고른 팀 로고가 멈추는 자리(왼쪽 여백)
const GAP = 36; // 로고 사이 간격
const ROW = 56; // 로고 줄 높이

// 로고마다 줄 안에서의 자리를 미리 계산. loop = 한 바퀴 길이
let loop = 0;
const LOGOS = FLOW_LOGOS.map(([team, w, h]) => {
  const x = loop;
  loop += w + GAP;
  return { team, x, w, h };
});
const startOf = (i) => LOGOS.find((l) => l.team === POG[i].team).x;
const logo = (name) => asset(`images/logos/pog-flow/${name}.webp`);
const hasColor = (team) => POG.some((p) => p.team === team);
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// POG. 이름을 누르면 사진, 기록, 팀 로고가 그 선수 것으로 바뀜. 누르기 전에는 일정 시간마다 다음 선수로 넘어감.
export default function Pog() {
  const [index, setIndex] = useState(0);
  const [lit, setLit] = useState(POG[0].team); // 색이 켜진 팀 로고. 지나가는 동안은 null(전부 회색)
  const [picked, setPicked] = useState(false); // 직접 고르면 자동으로 넘기지 않음
  const [seen, setSeen] = useState(false); // 화면에 보일 때만 움직임
  const sectionRef = useRef(null);
  const stripRef = useRef(null);
  const flow = useRef({ off: 0, glide: null, rest: POG_MOTION.stay });

  const show = (i) => {
    if (i === index) return;
    const f = flow.current;
    const to = startOf(i);
    setIndex(i);
    if (reducedMotion()) {
      f.off = to;
      stripRef.current.style.transform = `translate3d(${-to}px, 0, 0)`;
      setLit(POG[i].team);
      return;
    }
    setLit(null);
    f.glide = { team: POG[i].team, from: f.off, dist: (to - f.off + loop) % loop, t: 0 };
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || picked || reducedMotion()) return;
    const timer = setTimeout(() => show((index + 1) % POG.length), POG_MOTION.next * 1000);
    return () => clearTimeout(timer);
  }, [index, picked, seen]);

  // 로고 줄: 천천히 흐르다가, 선수가 바뀌면 그 팀 로고가 맨 앞에 올 때까지 빠르게 지나감
  useEffect(() => {
    if (!seen || reducedMotion()) return;
    const f = flow.current;
    let last = performance.now();
    let raf = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      if (f.glide) {
        const g = f.glide;
        g.t = Math.min(1, g.t + dt / POG_MOTION.glide);
        f.off = (g.from + g.dist * (1 - (1 - g.t) ** 4 * (1 + 4 * g.t))) % loop;
        if (g.t > 0.72 && g.team) {
          setLit(g.team);
          g.team = null;
        }
        if (g.t === 1) {
          f.glide = null;
          f.rest = POG_MOTION.stay;
        }
      } else if (f.rest > 0) f.rest -= dt;
      else f.off = (f.off + (loop / POG_MOTION.loop) * dt) % loop;
      stripRef.current.style.transform = `translate3d(${-f.off}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen]);

  return (
    <section className={`nx-sec ${s.pog}`} aria-labelledby="pogTitle" ref={sectionRef}>
      <h2 className={s.title} id="pogTitle">
        POG
      </h2>

      {/* 팀 로고 줄. 선수 뒤로 지나감. 끊기지 않게 같은 줄을 세 번 이어 붙임 */}
      <div className={s.flow} aria-hidden="true">
        <div className={s.strip} ref={stripRef}>
          {[0, 1, 2].map((n) =>
            LOGOS.map(({ team, x, w, h }) => (
              <span
                key={team + n}
                className={team === lit ? s.lit : undefined}
                style={{ left: SIDE + x + n * loop, top: (ROW - h) / 2, width: w, height: h }}
              >
                <img src={logo(team)} alt="" />
                {hasColor(team) && <img className={s.color} src={logo(`${team}-on`)} alt="" />}
              </span>
            )),
          )}
        </div>
      </div>

      <div className={s.names} role="group" aria-label="POG 선수">
        {POG.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={p.name}
            aria-pressed={i === index}
            className={i === index ? s.on : undefined}
            onClick={() => {
              setPicked(true);
              show(i);
            }}
          >
            {p.nick}
          </button>
        ))}
      </div>

      {/* 네 선수를 모두 그려 두고 고른 선수만 보여 줌. 사진은 오른쪽 끝에 맞춰 화면 폭이 달라도 얼굴이 잘리지 않음 */}
      {POG.map((p, i) => (
        <img
          key={p.id}
          className={i === index ? `${s.photo} ${s.on}` : s.photo}
          src={asset(`images/pog/${p.id}-side.webp`)}
          alt={`${p.name} 옆모습`}
          aria-hidden={i !== index}
          draggable="false"
          style={{ right: FRAME - p.photo.x - p.photo.w, top: p.photo.y, width: p.photo.w, height: p.photo.h }}
        />
      ))}

      {POG.map((p, i) => (
        <div key={p.id} className={i === index ? `${s.info} ${s.on}` : s.info} aria-hidden={i !== index}>
          <p className={s.position}>{`${p.teamName} · ${p.position}`}</p>
          <p className={s.kda}>{p.kda}</p>
        </div>
      ))}

      <i className={s.fade} />
    </section>
  );
}
