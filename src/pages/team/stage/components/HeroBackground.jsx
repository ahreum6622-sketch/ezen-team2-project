// 화면 맨 뒤의 팀 색 배경 영상. 화면이 바뀌어도 같은 <video>를 계속 써서 끊기지 않음.
//   팀 미선택에서 테마 카드를 넘기면 네 색 영상을 겹쳐 놓고 넘긴 만큼 섞음(영상의 움직임이 같아서 색만 바뀜)
import { useLayoutEffect, useRef, useState } from 'react';
import { TEAMS } from '../data/teams.js';
import { NCARDS, NLOOP, PVC, PVK, PVT } from '../data/themeCards.jsx';
import { RM } from '../lib/dom.js';
import { ui } from '../ui.js';

const fileOf = (k) => `a/${k === 'NONE' ? 'none' : TEAMS[k].logo}_hero_bg`;
const videos = {}; // 팀 → <video> ref
const playing = new Map(); // 재생 중인 팀 → 진하기
let mix = null; // 색 섞는 중의 상태 { now: 지금 비율, to: 목표 비율, raf }

function matchTime(k, lead) {
  const v = videos[k];
  const from = videos[lead];
  if (!from || lead === k) return;
  const t = from.currentTime % (v.duration || 1e9);
  if (Math.abs(v.currentTime - t) > 0.06) v.currentTime = t;
}
const leader = () => [...playing.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k)[0];
const start = (k) => videos[k].play().catch(() => {});
function play(k, strength) {
  if (RM()) return;
  const lead = leader();
  const fresh = !playing.has(k);
  playing.set(k, strength);
  if (!fresh) return;
  if (videos[k].readyState >= 1) matchTime(k, lead);
  start(k);
}
function stop(k) {
  if (!playing.delete(k)) return;
  if (videos[k]) videos[k].pause();
}
function show(k, order, opacity) {
  Object.assign(videos[k].style, { zIndex: order, opacity, visibility: opacity > 0 ? '' : 'hidden' });
}

/* 섞은 색을 CSS 변수로. 버튼 면·글자, 순위의 우리 팀 승률, 알림 점이 이 변수를 씀 */
function paint() {
  const { now } = mix;
  let sum = 0;
  // 아래층부터 쌓아 네 색의 비율이 정확히 같아지게 투명도를 정함
  PVK.forEach((k, i) => {
    const w = now[i];
    sum += w;
    show(k, i, w > 0 ? +(w / sum).toFixed(4) : 0);
    if (w > 0) play(k, w);
    else stop(k);
  });
  const blend = (pick) => [0, 1, 2].map((j) => Math.round(PVK.reduce((s, k, i) => s + pick(PVC[k])[j] * now[i], 0)));
  const ink = blend((c) => [c.k, c.k, c.k]);
  const css = ui.phone.current.style;
  css.setProperty('--mix', `rgb(${blend((c) => c.c)})`);
  css.setProperty('--mix-ink', `rgb(${ink})`);
  css.setProperty('--mix-icon', (ink[0] >= 245 ? 1 : ink[0] / 255).toFixed(3));
  css.setProperty('--mix-dot', `rgb(${blend((c) => c.d)})`);
  PVK.slice(1).forEach((k, i) =>
    css.setProperty(`--mix-${k}`, `rgb(${PVC[k].c.map((c) => Math.round(245 + (c - 245) * now[i + 1]))})`),
  );
}
/* 카드 위치(소수). 5.3이면 5번 카드 색 70% + 6번 카드 색 30%가 목표. 실제 색은 목표를 0.2초쯤 늦게 따라가며 번지듯 바뀜 */
export function mixTheme(position) {
  if (!mix) return;
  const low = Math.max(0, Math.min(NLOOP.length - 1, Math.floor(position)));
  const high = Math.min(NLOOP.length - 1, low + 1);
  let f = position - low;
  f = f < 0.004 ? 0 : f > 0.996 ? 1 : f;
  f = f * f * (3 - 2 * f);
  mix.to = PVK.map(() => 0);
  const at = (i) => PVK.indexOf(NCARDS[NLOOP[i]].team || 'NONE');
  mix.to[at(low)] += 1 - f;
  mix.to[at(high)] += f;
  if (!mix.now) {
    mix.now = mix.to.slice();
    paint();
    return;
  }
  if (mix.raf) return;
  let last = performance.now();
  const step = (n) => {
    if (!mix) return;
    mix.raf = 0;
    const e = 1 - Math.exp(-Math.min(50, Math.max(0, n - last)) / PVT);
    last = n;
    let far = 0;
    mix.now = mix.now.map((w, i) => {
      const d = mix.to[i] - w;
      far = Math.max(far, Math.abs(d));
      return w + d * e;
    });
    if (far < 0.006) mix.now = mix.to.slice();
    paint();
    if (far >= 0.006) mix.raf = requestAnimationFrame(step);
  };
  mix.raf = requestAnimationFrame(step);
}
/* 화면을 바꿀 때: 재생할 영상이 지금 장면을 보여 줄 수 있을 때까지(최대 ms) */
export function videosReady(ms) {
  const wait = [...playing.keys()].map(
    (k) =>
      new Promise((done) => {
        const check = () => {
          const v = videos[k];
          if (!v || (v.readyState >= 2 && !v.seeking)) done();
          else setTimeout(check, 30);
        };
        check();
      }),
  );
  return Promise.race([new Promise((r) => setTimeout(r, ms)), Promise.all(wait)]);
}

/* team: 색을 정하는 팀(없으면 배경 영상이 없는 화면) · live: 테마 카드를 넘기는 화면 */
export function HeroBackground({ team, live }) {
  // 한 번 받은 테마 색 영상은 남겨 두고, 다른 팀 영상은 그 팀을 볼 때만
  const [kept, setKept] = useState([]);
  const list = [...new Set([...kept.filter((k) => PVK.includes(k)), ...(live ? PVK : team ? [team] : [])])];
  if (list.join() !== kept.join()) setKept(list);
  const box = useRef(null);

  useLayoutEffect(() => {
    if (live) {
      mix = { now: null, to: null, raf: 0 };
      return () => {
        cancelAnimationFrame(mix.raf);
        mix = null;
      };
    }
    if (team) play(team, 1);
    list.forEach((k, i) => {
      show(k, i, k === team ? 1 : 0);
      if (k !== team) stop(k);
    });
    return undefined;
  }, [team, live, list.join()]);

  return (
    <div ref={box} className="hero-video" aria-hidden="true" hidden={!team}>
      {list.map((k) => (
        <video
          key={k}
          ref={(el) => {
            if (el) videos[k] = el;
            else {
              playing.delete(k);
              delete videos[k];
            }
          }}
          src={`../videos/team-bg-${k === 'NONE' ? 'none' : TEAMS[k].logo}.mp4`}
          poster={`${fileOf(k)}.webp`}
          muted
          loop
          playsInline
          preload="auto"
          onLoadedMetadata={() => playing.has(k) && matchTime(k, leader())}
          onCanPlay={() => playing.has(k) && videos[k].paused && start(k)}
        />
      ))}
    </div>
  );
}
