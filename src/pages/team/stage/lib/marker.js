// 화이트 마커로 글씨 쓰기: 획의 굽은 정도로 필기 속도를 정하고, 납작한 촉이 지나간 자리를 결 단위로 칠함
import { RM, offscreen } from './dom.js';

/* 실제 필기 속도: 획을 잘게 나눠 굽은 정도로 순간 속도를 정함(필기 연구의 1/3 거듭제곱 법칙: 많이 굽을수록 느림), 획의 처음과 끝은 천천히, 획 사이는 펜을 떼고 옮기는 시간만큼 쉼 */
export function strokeTiming(paths, K = 0.8) {
  const V = 5900,
    tm = [];
  let at = 0.45,
    prev =
      null; /* V: 사인 좌표 기준 초당 거리. K: 전체 빠르기(작을수록 빠름, 속도 변화 비율은 유지). 5글자 이름이 약 2초 */
  paths.forEach((p) => {
    const L = p.getTotalLength(),
      n = Math.max(4, Math.min(60, Math.round(L / 30))),
      P = Array.from({ length: n + 1 }, (_, i) => p.getPointAtLength((L * i) / n)),
      ds = L / n;
    let t = 0;
    const T = [0];
    for (let i = 1; i <= n; i++) {
      const g = (k) => Math.max(0, Math.min(n, k)),
        A = P[g(i - 3)],
        B = P[g(i - 1)],
        C = P[i],
        D = P[g(i + 2)];
      let w = Math.abs(Math.atan2(D.y - C.y, D.x - C.x) - Math.atan2(B.y - A.y, B.x - A.x));
      if (D === C || A === B) w = 0;
      if (w > Math.PI) w = 2 * Math.PI - w;
      const R = w > 0.02 ? (4 * ds) / w : 4000,
        ends = Math.min(1, 0.45 + (0.55 * Math.min(i * ds, L - i * ds + ds)) / 140);
      t += ds / (V * Math.max(0.4, Math.min(1.45, Math.cbrt(R / 330))) * ends);
      T.push(t);
    }
    if (prev) at += K * (0.06 + Math.hypot(P[0].x - prev.x, P[0].y - prev.y) / (V * 2.2));
    prev = P[n];
    tm.push({ p, L, n, T, at, K });
    at += K * t;
  });
  return { end: at, strokes: tm };
}
/* 화이트 마커(12-27 참고 이미지): 납작한 촉을 일정한 각도로 쥐고 지나간 자리를 결(bristle) 단위로 칠함.
   방향이 접히는 곳마다 층을 나눠 반투명하게 쌓으므로, 꺾이거나 겹친 곳만 진해짐. 가장자리는 마른 결, 획의 양 끝은 거칠게 */
const MK = { tip: 5, deg: 32, ink: 0.93, grain: 0.05 };
function mkHash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function mkNoise(j, d) {
  const i = Math.floor(d),
    f = d - i,
    u = f * f * (3 - 2 * f);
  return mkHash(j, i) * (1 - u) + mkHash(j, i + 1) * u;
}
let grainTile = null;
function mkGrain() {
  if (grainTile) return grainTile;
  const S = 160,
    x = offscreen(S, S),
    m = x.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const r = mkHash(i % S, Math.floor(i / S)),
      r2 = mkHash(Math.floor((i % S) / 2) + 500, Math.floor(i / S / 2));
    m.data[i * 4 + 3] = 255 * MK.grain * (r * 0.6 + r2 * 0.8);
  }
  x.putImageData(m, 0, 0);
  return (grainTile = x.canvas);
}
/* canvas: 그릴 곳, view: 획 좌표의 viewBox, width·height: 카드 안 글씨 칸, tip: 촉 굵기(실제 사인만 지정) */
export function createMarker(canvas, { view, width, height, tip: nib, strokes }) {
  const W = width * 0.96,
    H = height,
    [vx, vy, vw, vh] = view.split(/[\s,]+/).map(Number),
    s = Math.min(W / vw, H / vh),
    ox = (W - vw * s) / 2 - vx * s,
    oy = (H - vh * s) / 2 - vy * s;
  const M = 64,
    D = 3,
    cv = canvas;
  cv.width = (W + 2 * M) * D;
  cv.height = (H + 2 * M) * D;
  const tip = Math.min(nib || MK.tip, Math.max(3, 74 * s)) * D,
    th = (MK.deg * Math.PI) / 180,
    tx = Math.cos(th),
    ty = Math.sin(th),
    B = Math.max(8, Math.round(tip / 1.05)),
    S = [],
    dry = nib ? 1.25 : 1; /* 12-28 '2번': 실제 사인은 촉을 굵게 하고 마른 결을 더 보이게 */
  let layer = 0,
    pv = null,
    sg = 0,
    run = 0;
  strokes.forEach((g) => {
    const N = Math.max(3, Math.ceil((g.L * s) / 0.5));
    let last = null,
      lt = 0;
    for (let i = 0; i <= N; i++) {
      const f = i / N,
        q = g.p.getPointAtLength(g.L * f),
        x = (q.x * s + ox + M) * D,
        y = (q.y * s + oy + M) * D,
        u = f * g.n,
        k = Math.min(g.n - 1, Math.floor(u)),
        t = g.at + g.K * (g.T[k] + (g.T[k + 1] - g.T[k]) * (u - k));
      let up = false;
      if (i === 0) {
        up = !pv || Math.hypot(x - pv[0], y - pv[1]) > 40 * s * D;
        if (up) {
          layer++;
          run++;
          sg = 0;
        }
        last = up ? null : pv;
      }
      if (last) {
        const dx = x - last[0],
          dy = y - last[1],
          c = (tx * dy - ty * dx) / (Math.hypot(dx, dy) || 1),
          n = c > 0.12 ? 1 : c < -0.12 ? -1 : 0;
        if (n && sg && n !== sg) layer++;
        if (n) sg = n;
      }
      const d = last ? S[S.length - 1].d + Math.hypot(x - last[0], y - last[1]) / D : 0;
      S.push({ x, y, t, d, layer, run, up });
      last = pv = [x, y];
    }
  });
  const end = {};
  S.forEach((p) => (end[p.run] = p.d));
  S.forEach((p) => (p.e = end[p.run] - p.d));
  /* 12-28 고도화: 손 속도 → 굵기·마른 정도. 천천히 누른 곳은 굵고 진하게, 빠르게 지나간 곳은 가늘고 결이 갈라지게. 닿을 때·뗄 때는 살짝 좁아짐 */
  {
    const v = S.map((p, i) =>
        i && !p.up && S[i - 1].run === p.run ? (p.d - S[i - 1].d) / Math.max(1e-4, p.t - S[i - 1].t) : 0,
      ),
      m = v.filter((x) => x > 0).sort((a, b) => a - b)[Math.floor(v.length * 0.45)] || 1;
    let f = 0;
    S.forEach((p, i) => {
      const x = Math.min(2, v[i] / m);
      f = p.up ? x : f + (x - f) * 0.045;
      p.v = f;
    });
    let g = 0;
    for (let i = S.length - 1; i >= 0; i--) {
      g = S[i].e < 0.01 ? S[i].v : g + (S[i].v - g) * 0.045;
      S[i].v = g;
    }
    S.forEach((p) => {
      const long = p.d + p.e > 26;
      p.w = Math.max(0.6, Math.min(1.26, 1.5 - 0.5 * p.v)) * (0.965 + 0.07 * mkNoise(p.run * 5 + 2, p.d / 17));
      if (long) p.w *= Math.min(1, 0.8 + p.d / 28) * Math.min(1, 0.62 + p.e / 34);
    });
  }
  const mk = () => offscreen(cv.width, cv.height),
    L = mk(),
    Q = mk(),
    O = cv.getContext('2d');
  let at = 0,
    cur = 0;
  const commit = () => {
    Q.globalAlpha = MK.ink;
    Q.drawImage(L.canvas, 0, 0);
    L.clearRect(0, 0, cv.width, cv.height);
  };
  const dot = (p, q) => {
    L.strokeStyle = '#fff';
    if (nib && q.d + q.e < 14) {
      L.lineWidth = tip * 0.62;
      L.lineCap = 'round';
      L.beginPath();
      L.moveTo(p.x, p.y);
      L.lineTo(q.x, q.y);
      L.stroke();
      return;
    } /* 점처럼 짧은 획(오너 사인의 눈·입)은 둥글게 */
    L.lineWidth = (tip / B) * 1.5;
    L.lineCap = 'butt';
    L.beginPath();
    for (let j = 0; j < B; j++) {
      const o = j / (B - 1) - 0.5,
        e = Math.abs(o) * 2,
        r = mkHash(j, q.run * 7) * 2.2;
      if (q.d < r || q.e < mkHash(j, q.run * 7 + 3) * 2.6) continue; /* 양 끝이 거칠게 */
      const n = mkNoise(j + q.run * 31, q.d / 34) * 0.92 + mkNoise(j * 3 + q.run, q.d / 9) * 0.08,
        sd = o > 0 ? 1 : 0.45,
        lim =
          (0.04 + Math.min(1, q.d / 90) * 0.06 + (e > 0.5 ? (e - 0.5) * 0.95 * sd : 0)) * dry +
          Math.max(0, Math.min(0.24, (q.v - 0.9) * 0.34)) * Math.min(1, q.d / 30);
      if (n < lim) continue;
      const ax = o * tip * tx * q.w,
        ay = o * tip * ty * q.w,
        bx = o * tip * tx * p.w,
        by = o * tip * ty * p.w,
        dx = q.x - p.x,
        dy = q.y - p.y,
        l = Math.hypot(dx, dy) || 1,
        k = 0.6 / l;
      L.moveTo(p.x + bx - dx * k, p.y + by - dy * k);
      L.lineTo(q.x + ax + dx * k, q.y + ay + dy * k);
    }
    L.stroke();
  };
  const paint = (t) => {
    while (at < S.length && S[at].t <= t) {
      const q = S[at],
        p = S[at - 1];
      if (q.layer !== cur) {
        if (cur) commit();
        cur = q.layer;
      }
      if (p && !q.up) dot(p, q);
      at++;
    }
    O.globalCompositeOperation = 'source-over';
    O.globalAlpha = 1;
    O.clearRect(0, 0, cv.width, cv.height);
    O.drawImage(Q.canvas, 0, 0);
    O.globalAlpha = MK.ink;
    O.drawImage(L.canvas, 0, 0);
    O.globalAlpha = 1;
    O.globalCompositeOperation = 'destination-out';
    O.fillStyle = O.createPattern(mkGrain(), 'repeat');
    O.fillRect(0, 0, cv.width, cv.height);
  };
  const reset = () => {
    at = 0;
    cur = 0;
    [L, Q, O].forEach((c) => {
      c.globalAlpha = 1;
      c.clearRect(0, 0, cv.width, cv.height);
    });
  };
  let raf = 0;
  const tot = S[S.length - 1].t;
  return {
    play() {
      cancelAnimationFrame(raf);
      reset();
      if (RM()) {
        paint(1e9);
        return;
      }
      const t0 = performance.now();
      const f = (n) => {
        const t = (n - t0) / 1000;
        paint(t);
        if (t < tot + 0.05) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
  };
}
