// 트로피 조명. 주광 하나가 좌우 7개 지점을 지나고, 같은 방향과 팀 색을 트로피 · 연기 · 단상이 함께 씁니다.
//   새 반복(requestAnimationFrame)이나 새 화면 요소가 없습니다. home.js의 매 화면 함수가 frame()을 부르고,
//   trophy.js가 rig()와 apply()를, lights.js가 smoke()를 읽습니다.
import { TROPHY_COLOR, TROPHY_LIGHT } from '../data/trophy-light.js';

export function createStudio(polish) {
  const angles = [-116, -75, -40, 0, 40, 75, 116];
  const palette = { none: '#91baff', t1: '#f44255', gen: '#efbe68', dk: '#43dbc3' };
  const RANGE = { sat: [0, 100], energy: [0, 180], fog: [0, 100], glint: [10, 200], drift: [0, 45] };
  const KEY_RANGE = [
    [12, 95],
    [0, 180],
    [-15, 75],
  ]; // 지점마다: 폭 · 세기 · 높이
  const WARM = [1.1, 1.04, 0.86]; // 연기 바탕이 차가운 회색이라 그대로 곱하면 빨강이 보라로 보임. 그만큼 되돌림
  // 처음 값은 비교용 제안. 한 지점 = [각도, 폭, 세기, 높이]
  const fresh = (id) => ({
    color: palette[id],
    sat: 80,
    energy: 100,
    fog: 55,
    glint: 125,
    drift: 19,
    keys: angles.map((a) => [a, 44, 100, 15]),
  });
  const all = () => Object.fromEntries(Object.keys(palette).map((id) => [id, fresh(id)]));

  let teams = all(),
    key = 'none',
    phase = 0,
    last = 0,
    progress = 0, // 하강한 정도 0~1. 뒤따라가며 부드럽게 바뀜
    az = 116,
    age = 0, // 등장이 시작된 뒤(초)
    active = false,
    dirty = true,
    calmAt = '', // 동작 줄이기: 마지막으로 그린 모습
    previous = -100,
    stamp = 0, // 모습이 바뀔 때마다 1씩. 동작 줄이기에서 lights.js가 다시 그릴 때를 앎
    tint = [0.6, 0.7, 1],
    power = 1,
    fog = 0.55;
  const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const mix = (a, b, k) => a + (b - a) * k,
    clamp = (x) => Math.max(0, Math.min(1, x)),
    curve = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

  // 등장 조명에서 이동 주광으로 넘어가는 정도 (원래 조명도 이 시간에 홈 빛으로 넘어감)
  const entered = () => curve((age - 1.75) / 0.8);
  function sample(t, a) {
    let i = 1;
    while (i < 6 && a > angles[i]) i++;
    const k = curve((a - angles[i - 1]) / (angles[i] - angles[i - 1]));
    return t.keys[i].map((v, j) => mix(t.keys[i - 1][j], v, k));
  }
  /** 네 팀 값을 한 번에 바꿈. 하나라도 틀리면 아무것도 바꾸지 않고 오류를 냄 */
  function restore(data) {
    if (data?.version !== 1) throw Error('버전을 확인하세요');
    const valid = (x, [min, max]) => {
      if (!Number.isFinite(x) || x < min || x > max) throw Error('설정 범위 오류');
      return x;
    };
    const next = {};
    for (const id of Object.keys(palette)) {
      const s = data.teams?.[id];
      if (!s || !Array.isArray(s.keys) || s.keys.length !== angles.length) throw Error('팀 설정이 빠졌습니다');
      if (typeof s.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(s.color)) throw Error('색상 오류');
      next[id] = { color: s.color };
      for (const k in RANGE) next[id][k] = valid(s[k], RANGE[k]);
      next[id].keys = angles.map((a, i) => {
        const r = s.keys[i];
        if (r?.[0] !== a) throw Error('각도 오류');
        return [a, ...KEY_RANGE.map((range, j) => valid(r[j + 1], range))];
      });
    }
    teams = next;
    dirty = true;
  }

  /** 매 화면. t: 등장 뒤(초) · fel: 하강 뒤(초, 전이면 -1) · land: 착지 시각. 트로피를 다시 그려야 하면 true */
  function frame(now, t, fel, land) {
    const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
    last = now;
    if (t < 0) {
      active = false;
      return false;
    }
    const id = document.getElementById('phone')?.dataset.mode,
      next = Object.hasOwn(teams, id) ? id : 'none';
    if (next !== key || !active) dirty = true;
    key = next;
    drop = fel;
    // 내려가며 배경이 비는 동안 하이라이트 값으로 갈아탐
    const [b, sat, light] = TROPHY_LIGHT[key][drop >= 1 ? 'high' : 'hero'];
    adj = { s: sat / 100, l: light / 100 };
    thick = mix(thick, b / 100, started ? 0.14 : 1);
    started = true;
    age = t;
    const d = teams[key],
      calm = motion.matches,
      m = calm || !active ? 1 : 1 - Math.exp(-dt / 0.28),
      target = curve(fel / Math.max(0.01, land));
    // 화면이 꺼진 사이에 장면이 바뀐 때(맨 위로 돌아옴, 건너뜀)는 뒤늦게 따라가지 않고 바로 맞춤
    const cut = Math.abs(target - progress) > 0.6 && active && !(fel >= 0 && fel < land);
    progress = mix(progress, target, cut ? 1 : m);
    // 등장하는 동안은 원래 빛이 끝나는 자리(116°)에서 기다렸다가 출발. 위로 올려 다시 등장할 때도 같은 자리에서 시작
    const opening = fel < 0 && entered() === 0;
    if (opening) phase = 0;
    if (!calm && t > 2.4) phase += dt * mix(0.52, 0.27, progress);
    const goal = mix(116 * Math.cos(phase), 34 + d.drift * Math.sin(phase), progress);
    az = mix(az, goal, cut || opening ? 1 : m);
    const rgb = d.color
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255);
    tint = tint.map((v, i) => mix(v, mix(1, rgb[i], d.sat / 100), m));
    power = mix(power, d.energy / 100, m);
    fog = mix(fog, d.fog / 100, m);
    polish.glint = d.glint / 100;
    active = true;
    if (calm) {
      const look = [az, progress, key].join();
      if (!dirty && look === calmAt) return false;
      calmAt = look;
    } else if (!dirty && now - previous < 33) return false; // 멈춘 트로피는 초당 30번이면 충분
    dirty = false;
    previous = now;
    stamp++;
    return true;
  }
  const lit = () => active;
  const still = motion.matches;
  // 등장할 때 뒷빛이 차오르는 정도. 트로피에 비친 팀 색 반사광도 같은 값을 따라감
  const backlight = () => 0.12 + 0.88 * curve((age - 2.3) / 1.6);
  let adj = { s: 1, l: 1 }, // 지금 쓰는 팀 조명 색 조절: 채도(배) · 명도(배)
    thick = 0.5, // 조명 밝기
    started = false,
    spotOn = 0; // 스포트라이트가 켜진 정도
  let hue = null;
  const tone = (k) =>
    TROPHY_COLOR[k].map((q) => {
      // 채도는 회색과의 거리, 명도는 높이면 흰색 쪽으로 연해지고 낮추면 깊어짐
      const y = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
      return q.map((v) => {
        const x = clamp(y + (v - y) * adj.s, 0, 1.15);
        return adj.l > 1 ? mix(x, 1, (adj.l - 1) * 0.85) : x ** (1 + (1 - adj.l) * 1.6);
      });
    });
  let drop = -1; // 하강이 시작된 뒤(초)
  // 배경에 새 조명을 쓰는 정도. 내려가는 동안은 원래 연출(빛줄기가 모였다가 터짐)에 자리를 내주고, 그 뒤 무대 조명으로 이어짐
  const cover = () => (drop < 0 ? 1 : drop < 1.45 ? 1 - curve(progress / 0.2) : curve((drop - 1.45) / 0.55));

  /** 트로피에 비치는 조명판. 원래 조명 S를 받아 주광만 7개 지점의 값으로 바꿈 */
  function rig(S) {
    if (!lit() || !S) return S;
    const [, width, gain, el] = sample(teams[key], az),
      mine = [
        [az, el, width, 62, ((13 * gain) / 100) * mix(1, 0.8, progress), 17],
        [0, 32, 80, 52, 1.5 + progress, 24],
        ...S.box.slice(2).map((b) => [...b.slice(0, 4), 0, b[5]]),
      ],
      k = entered();
    return { ...S, box: k >= 1 ? mine : S.box.map((b, i) => b.map((v, j) => mix(v, mine[i][j], k))) };
  }
  /** 트로피 가장자리와 단상에 비치는 팀 색. C: 컵, B: 단상 셰이더 값 */
  function apply(C, B) {
    if (!lit()) return;
    const k = entered(),
      rgb = tint.map((x) => x ** 2.2 * power),
      to = (u, i, v) => (u.value[i] = mix(u.value[i], v, k));
    ['x', 'y', 'z'].forEach((c, i) => {
      to(C.uRfC, c, rgb[i]);
      to(B.uStC, c, rgb[i]);
      to(C.uTopC, c, mix(1, rgb[i], 0.3)); // 왕관 위로 떨어지는 빛은 거의 흰빛이라야 은이 은으로 보임
      to(B.uTopSC, c, mix(1, rgb[i], 0.5));
    });
    // 금속의 어두운 면이 남아 있도록 가장자리에만 옅게
    to(C.uRf, 'x', 0.08 + 0.12 * fog);
    to(C.uRfW, 'x', 0.05 + 0.09 * fog);
    to(C.uTop, 'x', 0.14 + 0.12 * fog);
    to(B.uSt, 'x', (0.2 + 0.16 * fog) * progress);
    to(B.uTopS, 'x', 0.2 * progress);
    // 은색 앞면은 흰빛 그대로 두고, 팀 색은 바깥 윤곽의 반사광(uEdge)으로만 걸침
    C.uRf.value.x = C.uRfS.value.x = C.uRfW.value.x = 0;
    C.uTopC.value.set(1, 1, 1);
    C.uEdge.value.set(...(hue?.v[0] ?? tone(key)[0]).map((v) => v ** 1.6));
    // 스포트라이트가 떨어지는 자리: 트로피가 선 단상 윗면만 밝아짐
    if (drop >= 1.45 && hue) {
      const spot = spotOn * curve((drop - 1.45) / 0.55);
      B.uTopS.value.x = mix(B.uTopS.value.x, 0.85, spot);
      B.uTopS.value.y = mix(B.uTopS.value.y, 2.3, spot);
      ['x', 'y', 'z'].forEach((c, i) => (B.uTopSC.value[c] = mix(B.uTopSC.value[c], mix(1, hue.v[1][i], 0.7), spot)));
    }
    B.uBox.value[0].x += az * 0.26 * progress;
    B.uBoxI.value[0].x *= mix(1, 0.88 + 0.09 * Math.cos(az * 0.036), k);
  }
  /** 단상 조명의 시계. 착지할 때 단상을 따로 훑는 빛 없이 이동 주광으로 이어지므로, 훑기가 끝난 뒤의 값을 씀 */
  const landed = (sec) => (lit() ? 99 : sec);
  /** 배경 조명(lights.js)의 셰이더 값에 주광 방향 · 팀 색 · 연기 짙기를 얹음. 돌려주는 값 = 받침 앞에 겹치는 연기의 짙기 */
  function smoke(n, h) {
    n.uPr = [0, 0];
    n.uBm = 0;
    n.uHi = spotOn = mix(spotOn, 1, 0.14);
    // 주광이 있는 쪽(-1 왼쪽 ~ 1 오른쪽) · 뒤로 돈 정도 · 뒷빛이 차오른 정도 · 램프가 켜지기 시작한 뒤의 시간(초)
    n.uBl = [Math.sin((az * Math.PI) / 180), (1 - Math.cos((az * Math.PI) / 180)) / 2, backlight(), still ? 9 : age - 1.9];
    n.uBo = thick;
    if (!lit()) return 0;
    const k = entered(),
      a = (az * Math.PI) / 180,
      to = (u, i, v) => (n[u][i] = mix(n[u][i], v, k)),
      beam = 0.5 + 0.22 * power;
    n.uPr = [Math.sin(a), k * (0.72 + 0.28 * power)]; // 빛이 뒤에 있을수록 연기가 더 밝은 것은 아래 세기로
    to('uB', 0, n.uB[0] * beam);
    to('uC', 0, n.uC[0] * beam);
    to('uM', 0, n.uM[0] * (0.35 + 2 * fog) * mix(1, 1.18, (1 - Math.cos(a)) / 2));
    to('uN', 1, n.uN[1] * (0.4 + 1.5 * fog));
    to('uQ', 0, Math.max(n.uQ[0], mix(n.uQ[0], 0.35 + 0.65 * fog, h))); // 단상에서 연기 결이 사라지던 값(hk 10%)을 되돌림
    tint.forEach((c, i) => {
      const deep = c ** 1.7 * WARM[i]; // 옅은 연기에서도 팀 색으로 읽히게
      to('uTC', i, deep);
      to('uTD', i, deep);
    });
    // 단상에서는 흰빛이 넓어 팀 색이 분홍 · 연두처럼 떠 보임. 색이 또렷한 팀일수록 더 물들임 (LCK는 거의 그대로)
    const vivid = h * clamp((Math.max(...tint) - Math.min(...tint) - 0.3) / 0.25);
    to('uTK', 0, 0.4 + 0.34 * vivid);
    to('uTK', 1, 0.8 + 0.2 * vivid);
    to('uTK', 2, n.uTK[2] * (1 - 0.5 * vivid));
    to('uQ', 2, n.uQ[2] * (1 + 0.18 * vivid));
    to('uTK', 3, 0.7 + 0.3 * power);
    // 팀 조명 색: 팀이 바뀌면 바로, 값이 바뀌면 서서히
    const g = tone(key);
    if (hue?.key !== key) hue = { key, v: g };
    hue.v = hue.v.map((c, i) => c.map((x, j) => mix(x, g[i][j], 0.12)));
    [n.uGa, n.uGb] = hue.v;
    n.uBm = cover();
    return 0; // 새 조명에는 받침 앞 연기가 없음
  }
  return {
    /** 트로피에 비친 팀 색 반사광의 세기. 뒷빛과 함께 차오름 */
    get glow() {
      return Math.max(backlight(), progress);
    },
    /** 하이라이트로 내려간 정도 */
    get sunk() {
      return progress;
    },
    frame,
    rig,
    apply,
    landed,
    smoke,
    restore,
    get stamp() {
      return stamp;
    },
    get team() {
      return key;
    },
  };
}
