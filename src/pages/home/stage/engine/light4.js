// 4번 '연기 속 조명'의 조절 값. 화면 오른쪽 조절 칸과 셰이더가 모두 이 표를 읽습니다.
//   base = 원본 4번. 모든 값이 base면 원본과 같은 그림이 나옵니다.
//   확정할 때는 START에 고른 값만 적으면 됩니다.
import { TEAMS } from '../data/teams.js';

const pct = (v) => v + '%';
const px = (minus, plus) => (v) => (v ? `${v < 0 ? minus : plus} ${Math.abs(v)}` : '0');
const tone = (v) => (v ? `${v < 0 ? '차갑게' : '따뜻하게'} ${Math.abs(v)}` : '기본');
const P = (id, label, min, max, base, show = pct, step = 5) => ({ id, label, min, max, base, show, step });
const H = (head, row) => ({ ...row, head }); // 막대 묶음의 제목

// ── 팀 색 ── 색은 색상(0~360°)과 선명함(0~100%)으로 다룹니다. 밝기는 따로 조절
export const toHsv = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
    hi = Math.max(...c),
    d = hi - Math.min(...c);
  const h = !d
    ? 0
    : hi === c[0]
      ? ((c[1] - c[2]) / d) % 6
      : hi === c[1]
        ? (c[2] - c[0]) / d + 2
        : (c[0] - c[1]) / d + 4;
  return [(h * 60 + 360) % 360, hi ? (d / hi) * 100 : 0];
};
export const toRgb = (h, s) =>
  [5, 3, 1].map((n) => {
    const k = (n + h / 60 + 12) % 6;
    return 1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1));
  });
export const toHex = (h, s) =>
  '#' +
  toRgb(h, s)
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase();
const deg = (v) => ((Math.round(v) + 360) % 360) + '°';
const whole = (v) => Math.round(v) + '%';

const sides = (v) => (v ? `${v < 0 ? '왼쪽' : '오른쪽'} ${Math.abs(v)}` : '양쪽');

// 배경 조명에 색이 들어가는 팀 (LCK는 기본 흰빛). 값 이름은 '팀.뜻', 예: t1.h
export const TINTED = Object.keys(TEAMS).filter((id) => id !== 'none');
// 색상 · 선명함 막대. 빨강은 양쪽(자주 · 주황)으로 움직일 수 있게 범위를 돌려 놓음
const hueSat = (id) => {
  const t = TEAMS[id],
    [h, s] = toHsv(t.light ?? t.color),
    turn = h < 30 || h > 330 ? [-180, 180] : [0, 360];
  if (h > 330) turn[0] = 150;
  if (h > 330) turn[1] = 510;
  const hue = (k, label) => ({ ...P(`${id}.${k}`, label, ...turn, h, deg, 1), look: 'hue' });
  const sat = (k, label) => ({ ...P(`${id}.${k}`, label, 0, 100, s, whole, 1), look: 'sat' });
  return { t, hue, sat };
};
const teamGroup = (id) => {
  const { t, hue, sat } = hueSat(id);
  return {
    id: 'team-' + id,
    team: id,
    name: t.label + ' 빛 색',
    rows: [
      hue('h', '색상'),
      sat('s', '선명함'),
      P(id + '.b', '색 진하기', 0, 100, 45),
      P(id + '.w', '가운데 흰빛 남기기', 0, 100, 60),
      P(id + '.l', '밝기', 20, 200, 100),
      P(id + '.v', '히어로 빛 채도', 0, 250, 100),
      P(id + '.u', '하이라이트 빛 채도', 0, 250, 100),
      P(id + '.k', '연기 색 진하기', 0, 100, 60),
      P(id + '.c', '연기도 같은 색', 0, 1, 1, (v) => (v ? '켬' : '끔'), 1),
      hue('g', '연기 색상'),
      sat('t', '연기 선명함'),
    ],
  };
};
// ── 트로피 반사광 ── 팀을 고르면 뒤쪽 배경 빛이 트로피 금속에 팀 색으로 비침 (trophy.js의 uRf). LCK는 없음
// 히어로와 하이라이트가 값을 따로 가짐. 이름: 히어로 't1.z' · 하이라이트 't1.hz' (앞에 h)
const shineGroup = (id, high) => {
  const { t, hue, sat } = hueSat(id),
    k = high ? id + '.h' : id + '.',
    own = (row) => ({ ...row, id: k + row.id.split('.')[1] });
  return {
    id: `shine-${id}-${high ? 'high' : 'hero'}`,
    shine: id,
    high,
    name: `${t.label} ${high ? '하이라이트' : '히어로'} 반사광`,
    rows: [
      P(k + 'z', '왕관 세기', 0, 200, 90),
      P(k + 'r', '컵 세기', 0, 200, 60),
      P(k + 'x', '기둥과 받침 세기', 0, 200, 60),
      ...(high // 단상은 하이라이트에만 있음
        ? [
            { ...P(k + 't', '단상 윗면', 0, 200, 40), name: '윗면 세기' },
            { ...P(k + 's', '단상 옆면', 0, 200, 40), name: '옆면 세기' },
            { ...P(k + 'e', '단상 모서리', 0, 200, 40), name: '모서리 세기' },
            { ...P(k + 'w', '단상 번지는 넓이', 0, 100, 50), name: '번지는 넓이' },
          ]
        : []),
      { ...P(k + 'p', '왕관 번지는 넓이', 0, 100, 60), name: '번지는 넓이' },
      { ...P(k + 'o', '왕관 아래로 내려오는 정도', 0, 100, 40), name: '아래로 내려오는 정도' },
      P(k + 'm', '컵과 기둥이 나뉘는 높이', 10, 90, 55),
      P(k + 'a', '번지는 넓이', 0, 100, 40),
      P(k + 'n', '아래로 내려오는 길이', 0, 100, 100),
      P(k + 'd', '비치는 쪽', -100, 100, 0, sides),
      P(k + 'f', '빛과 같은 색', 0, 1, 1, (v) => (v ? '켬' : '끔'), 1),
      own(hue('i', '반사광 색상')),
      own(sat('j', '반사광 선명함')),
    ],
  };
};
// '추천 색' 버튼의 값 (T1은 갈색, 젠지는 올리브색으로 탁해 보이던 것을 줄인 것). 처음 값은 아님
export const SUGGEST = {
  t1: { h: -6, s: 100, b: 80, w: 45, l: 105, k: 92, c: 1 },
  gen: { h: 32, s: 82, b: 70, w: 50, l: 100, k: 85, c: 1 },
  dk: { h: 176, s: 95, b: 65, w: 50, l: 100, k: 85, c: 1 },
};
// 셰이더에 넘길 팀 색: 빛 색 3 · 연기 색 3 · 빛 진하기 · 연기 진하기 · 가운데 흰빛 · 밝기 · 채도(히어로, 하이라이트)
//   마지막은 단상 반사광: 넓이 · 세기(윗면, 옆면, 모서리)
//   그 사이는 트로피 반사광 12개씩 두 벌(히어로, 하이라이트): 색 3 · 넓이 · 길이 · 쪽 · 컵과 기둥이 나뉘는 높이 · 왕관 아래 경계 · 왕관 넓이 · 세기(컵, 받침, 왕관)
const NO_SHINE = [1, 1, 1, 0.4, 1, 0, 0.55, 0.4, 0.6, 0, 0, 0];
export const NO_TINT = [1, 1, 1, 1, 1, 1, 0, 0, 0.6, 1, 1, 1, ...NO_SHINE, ...NO_SHINE, 0.5, 0, 0, 0];
const STAYS = (i) => i < 6 || (i > 11 && i < 36 && i % 12 < 9) || i === 36; // 세기만 0으로 옅어지고 색과 모양은 그대로 두는 자리
/** a의 색과 모양에 b의 세기 */
export const keepHue = (a, b) => a.map((x, i) => (STAYS(i) ? x : b[i]));
export const teamTint = (v, id) => {
  const n = (k) => v[`${id}.${k}`],
    light = toRgb(n('h'), n('s'));
  return [
    ...light,
    ...(n('c') ? light : toRgb(n('g'), n('t'))),
    ...['b', 'k', 'w', 'l', 'v', 'u'].map((k) => n(k) / 100),
    ...['', 'h'].flatMap((w) => [
      ...(n(w + 'f') ? light : toRgb(n(w + 'i'), n(w + 'j'))),
      ...['a', 'n', 'd', 'm', 'o', 'p', 'r', 'x', 'z'].map((k) => n(w + k) / 100),
    ]),
    ...['hw', 'ht', 'hs', 'he'].map((k) => n(k) / 100),
  ];
};

export const GROUPS = [
  {
    id: 'core',
    name: '진한 빛',
    note: '가운데 하얗게 맺히는 부분입니다.',
    rows: [
      P('core', '세기', 0, 200, 100),
      P('cs', '시작 부분 퍼지게', 0, 100, 0),
      P('cb', '번짐', 0, 100, 0),
      P('cw', '굵기', 30, 400, 100),
      P('cl', '길이', 30, 400, 100),
      P('tip', '위쪽 끝 풀림', 0, 100, 0),
    ],
  },
  {
    id: 'beam',
    name: '빛줄기',
    note: '아래로 퍼지며 내려오는 빛입니다.',
    rows: [
      P('beam', '밝기', 0, 200, 100),
      P('bd', '조명 퍼지게', 0, 100, 0),
      P('bw', '퍼지는 폭', 20, 250, 100),
      P('bs', '가장자리 부드러움', 0, 100, 0),
      P('bl', '내려오는 길이', 20, 200, 100),
      P('bt', '빛의 색', -100, 100, 0, tone),
      P('all', '전체 밝기 (빛 + 연기)', 0, 200, 100),
    ],
  },
  {
    id: 'smoke',
    name: '연기',
    note: '트로피 뒤에 흐르는 연기입니다.',
    rows: [
      P('sm', '짙기', 0, 300, 100),
      P('sd', '아래로 갈수록 옅게', 0, 100, 0),
      P('sg', '퍼지는 범위', 40, 220, 100),
      P('ss', '덩어리 크기', 40, 260, 100),
      P('sc', '결 또렷함', 40, 260, 100),
      P('sb', '빛 속에 섞이는 연기', 0, 150, 100),
      P('sv', '흐르는 속도', 0, 400, 100),
      P('st', '연기의 색', -100, 100, 0, tone),
      P('fl', '바닥 연기', 0, 300, 100),
    ],
  },
  {
    id: 'pos',
    name: '위치',
    note: '히어로 화면의 동그라미를 끌어도 옮겨집니다.',
    rows: [
      P('x', '빛 좌우', -180, 180, 0, px('왼쪽', '오른쪽'), 1),
      P('y', '빛 위아래', -180, 160, 0, px('위로', '아래로'), 1),
      P('rot', '빛 기울기', -45, 45, 0, (v) => (v ? `${v < 0 ? '왼쪽' : '오른쪽'} ${Math.abs(v)}°` : '0°'), 1),
      P('sx', '연기 좌우', -180, 180, 0, px('왼쪽', '오른쪽'), 1),
      P('sy', '연기 위아래', -250, 300, 0, px('위로', '아래로'), 1),
    ],
  },
  {
    id: 'high',
    name: '하이라이트',
    note: '트로피가 단상에 앉은 화면에서만 바뀝니다.',
    rows: [
      H('트로피', P('gl', '트로피에 닿는 빛', 0, 250, 0, pct, 2)),
      P('gr', '트로피에 닿는 범위', 40, 250, 100),
      H('단상', P('gp', '단상에 닿는 빛', 0, 250, 0)),
      P('gq', '단상에 닿는 범위', 40, 250, 100),
      H(
        '빛 모양',
        P('ht', '위쪽 폭', 10, 260, 90, (v) => v + 'px', 2),
      ),
      P('hl', '아래쪽 폭', 20, 390, 236, (v) => v + 'px', 2),
      P('hp', '빛 기둥 넓이', 30, 300, 100),
      P('he', '빛 외곽 퍼지게', 0, 100, 0),
      P('hn', '양옆 퍼짐 줄이기', 0, 100, 0),
      P('hc', '트로피 양쪽 빛 줄이기', 0, 100, 0),
      P('hu', '빛 윗부분 연하게', 0, 100, 0),
      P('hd', '아래로 갈수록 연하게', 0, 100, 50),
      P('hb', '빛 밝기', 0, 250, 100),
      P('hy', '빛 위아래', -150, 200, 0, px('위로', '아래로'), 1),
      P('hz', '빛이 끝나는 높이', 560, 844, 844, (v) => (v < 844 ? v + 'px' : '끝까지'), 1),
      H('연기와 카드', P('hs', '연기 짙기', 0, 300, 100)),
      P('hk', '연기 결 보이기', 0, 100, 100),
      P('hf', '단상 둘레 연기', 0, 400, 100),
      P('cv', '카드 넘어가는 속도', 50, 300, 100, (v) => (v / 100).toFixed(1) + '배', 10),
    ],
  },
  {
    id: 'front',
    name: '마무리',
    note: '화면 위쪽 경계를 푸는 그라데이션과, 트로피에 닿는 빛입니다.',
    rows: [
      P('fd', '위쪽 그라데이션 세기', 0, 100, 0),
      P('fe', '위쪽 그라데이션 길이', 100, 400, 250, (v) => v + 'px'),
      P('tl', '왕관에 닿는 빛', 0, 250, 0),
      P('tr', '빛이 닿는 범위', 40, 250, 100),
      P('veil', '트로피 앞에 겹치기', 0, 100, 30),
    ],
  },
  ...TINTED.map(teamGroup),
  ...TINTED.flatMap((id) => [shineGroup(id, false), shineGroup(id, true)]),
];
export const ROWS = GROUPS.flatMap((g) => g.rows);
export const BASE = Object.fromEntries(ROWS.map((r) => [r.id, r.base]));

const FADE = { fd: 75, fe: 210, tl: 100, veil: 0, gl: 40 }; // 위쪽 그라데이션 · 왕관에 닿는 빛 · 트로피 앞은 맑게
// 저장한 팀 색 (사용자가 화면으로 보낸 값). 없는 것은 원본값
const TEAM_SAVED = {
  't1.s': 92,
  't1.b': 65,
  't1.w': 45,
  't1.l': 110,
  't1.v': 115,
  't1.z': 55, // 트로피 반사광: 왕관
  't1.r': 50, // 컵
  'gen.r': 35,
  'dk.z': 50,
  'dk.r': 30,
  'dk.x': 45,
  't1.hz': 80, // 여기부터 하이라이트
  't1.hr': 50,
  't1.hx': 10,
  'gen.hz': 60,
  'gen.hr': 50,
  'gen.hx': 10,
  'dk.hz': 30,
  'dk.hr': 30,
  'dk.hx': 10,
  'dk.ht': 15, // 단상
  'dk.hs': 25,
  'dk.he': 15,
};
export const PRESETS = [
  {
    name: '저장본',
    v: {
      core: 100,
      cs: 5,
      cb: 20,
      cw: 250,
      cl: 90,
      tip: 45,
      beam: 85,
      bw: 120,
      bs: 60,
      bl: 110,
      sd: 40,
      sg: 105,
      sc: 110,
      sb: 150,
      sv: 380,
      y: -32,
      fd: 10,
      fe: 220,
      tl: 45,
      tr: 120,
      veil: 0,
      gl: 72,
      gr: 145,
      gp: 80,
      gq: 85,
      ht: 90,
      hl: 236,
      hp: 200,
      he: 55,
      hn: 30,
      hu: 10,
      hd: 5,
      hb: 80,
      hz: 739,
      hk: 10,
    },
  },
  { name: '연기만', v: { core: 0, cb: 100, cl: 30, tip: 100, ...FADE } },
  { name: '가는 빛', v: { core: 180, cw: 30, cl: 400, tip: 45, ...FADE } },
  { name: '번지는 빛', v: { core: 150, cw: 290, cl: 140, tip: 45, ...FADE } },
  { name: '원본', v: {} },
  { name: '은은하게', v: { core: 35, cb: 60, cw: 180, cl: 150, tip: 70, bs: 60, beam: 90, sb: 75, ...FADE } },
].map((p) => ({ name: p.name, v: { ...BASE, ...TEAM_SAVED, ...p.v } }));
export const START = PRESETS[0].v; // 처음 열었을 때

// 홈(히어로)에 도착하는 순간의 연기 모양. 연기는 이 숫자를 시간처럼 읽어 흐르므로, 도착할 때 이 값이 되게 맞춥니다.
// 사용자가 고른 화면과 가장 가까운 순간을 찾아 정한 값입니다.
export const HOME_SMOKE = 899.05;
export const HOME_AT = 2.6; // 등장이 시작되고 로고가 다 나온 때(초)

export const REF = 'https://www.pinterest.com/pin/695806211223950579/';

const mix = (a, b, t) => a + (b - a) * t;
const tint = (base, t, cold, warm) => base.map((c, i) => mix(c, (t < 0 ? cold : warm)[i], Math.abs(t) / 100));
// 팀 색 반사광: 색 · [컵 세기, 넓이, 쪽, 길이] · [받침 세기, 나뉘는 높이] · [왕관 세기, 아래 경계, 넓이]
const shine = ([r, g, b, wide, long, side, split, down, cw, cup, foot, top], lit) => ({
  f: [r, g, b],
  g: [cup * lit, wide, side, long],
  b: [foot * lit, split],
  w: [top * lit, 0.86 - 0.2 * down, cw],
});
// 트로피 재질(trophy.js의 uTop)에 넘기는 빛: 세기 · 범위 · 좌우 자리(트로피 높이 = 1) · 색
export const crown = (v, h, lit, team = NO_TINT) => ({
  ...shine(
    team.slice(12, 24).map((a, i) => mix(a, team[24 + i], h)),
    (v.all / 100) * lit,
  ),
  p: [...team.slice(37, 40).map((a) => a * (v.all / 100) * lit * h), team[36]], // 단상 반사광: 윗면 · 옆면 · 모서리 · 넓이
  k: (mix(v.tl, v.gl, h) / 100) * (v.all / 100) * lit, // 홈은 '왕관에 닿는 빛', 하이라이트는 '트로피에 닿는 빛'
  r: mix(v.tr, v.gr, h) / 100,
  s: [(v.gp / 100) * (v.all / 100) * lit * h, v.gq / 100], // 단상에 닿는 빛: 세기 · 범위
  x: v.x / 470,
  c: tint([1, 0.97, 0.92], v.bt, [0.62, 0.8, 1], [1, 0.74, 0.42]),
});

// ── 값 → 셰이더 숫자 ── h: 하강한 정도(0 히어로, 1 하이라이트)
// team: 팀 색 (teamTint가 만든 숫자 12개). NO_TINT = 기본 빛
export const numbers = (v, h, team = NO_TINT) => {
  const a = (v.rot * Math.PI) / 180;
  return {
    uC: [v.core / 100, v.cw / 100, v.cl / 100, v.cb / 100],
    uB: [(v.beam / 100) * mix(1, v.hb / 100, h), v.bw / 100, v.bs / 100, v.bl / 100],
    uM: [(v.sm / 100) * mix(1, v.hs / 100, h), v.sg / 100, v.ss / 100, v.sc / 100],
    uN: [
      v.sb / 100,
      (v.fl / 100) * mix(1, v.hf > 100 ? 1 + (v.hf - 100) / 35 : v.hf / 100, h),
      v.tip / 100,
      v.all / 100,
    ],
    uP: [v.x, 150 + v.y + v.hy * 2.1 * h, -Math.sin(a), Math.cos(a)],
    uO: [v.sx, v.sy, mix(1, v.hb / 100, h), 0],
    uD: [v.cs / 100, v.bd / 100],
    uG: [(v.fd / 100) * (1 - h), v.fe, (v.sd / 100) * (1 - h)], // 하이라이트로 내려가면 사라짐
    uW: [v.ht / 2, v.hl / 2, v.hd / 100, v.hp / 100], // 하이라이트 빛의 폭: 카드 아래 끝 · 단상 근처 · 아래로 옅어지는 정도 · 가운데 기둥 넓이
    uF: [v.he / 100, v.hu / 100, v.hn / 100, v.hc / 100], // 하이라이트 빛: 외곽 퍼지게 · 윗부분 연하게 · 양옆 퍼짐 줄이기 · 트로피 양쪽 빛 줄이기
    uQ: [mix(1, v.hk / 100, h), v.hz < 844 ? v.hz : 2000, mix(team[10], team[11], h)], // 하이라이트: 연기 결이 보이는 정도(0이면 고른 빛으로 번짐) · 빛이 끝나는 높이(px) · 채도
    uTC: team.slice(0, 3),
    uTD: team.slice(3, 6),
    uTK: team.slice(6, 10),
    uCB: tint([1, 0.97, 0.92], v.bt, [0.62, 0.8, 1], [1, 0.74, 0.42]),
    uCS: tint([0.8, 0.82, 0.86], v.st, [0.46, 0.64, 0.95], [0.95, 0.74, 0.52]),
  };
};
export const UNIFORMS = `uniform vec4 uC,uB,uM,uN,uP,uO;uniform vec3 uCB,uCS;uniform vec3 uG;uniform vec4 uW,uF;uniform vec2 uD;uniform vec3 uTC,uTD;uniform vec4 uTK;uniform vec3 uQ;uniform float uS;uniform vec2 uPr;uniform vec4 uBl;uniform float uBm,uBo,uHi,uFront;uniform vec3 uGa,uGb;`;
// @warp · @draw: 시작할 때의 빛(intros.js)이 끼어드는 자리. 평소에는 비어 있음
export const GLSL = `
 // 연기: uS는 속도를 곱해 쌓은 시간
 vec2 m=vec2(0.,330.),Q=(P-uO.xy-m)/uM.z+m;
 /*@warp*/
 float s=fbm(Q*.0085+vec2(.02,-.055)*uS),s2=fbm(Q*.019+vec2(-.03,-.08)*uS+s*1.6),w=.27/uM.w;
 float sm=smoothstep(.55-w,.55+w,s*.62+s2*.5);
 // 빛줄기
 vec2 q=P-uP.xy,d=uP.zw;float along=dot(q,d),side=dot(q,vec2(d.y,-d.x)),z=along+8.+uN.z*40.,zz=max(z,0.);
 float e=abs(side)/max((6.+20.*uD.y+.26*zz)*uB.y*(1.+.75*uD.y),.5);
 float b=mix((1.-smoothstep(.05,1.,e))*(.5+.5*exp(-e*e*2.6)),exp(-e*e*2.1),max(uB.z,uD.y));
 b*=smoothstep(0.,16.+uN.z*170.+190.*uD.y,z)/(1.+zz*.0021)/(1.+.7*uD.y)*min(exp(-zz*(1./uB.w-1.)*.002),2.);
 b*=mix(1.,min(uC.x,1.),.8*exp(-zz/110.));                         // 좁게 시작하는 꼭지도 '진한 빛'을 따라 옅어짐
 // 진한 빛
 float r=length(vec2(side,along-26.)/vec2(15.*uC.y,46.*uC.z)),k=uC.w*1.3;r=sqrt(r*r+k*k)-k;
 float hot=exp(-r)/(1.+.5*uC.w);
 vec2 v=vec2(side,along-38.)/vec2(15.*uC.y*1.4,46.*uC.z*1.45);               // 퍼지게: 뾰족한 가운데 없이 고르게 번지는 빛으로 바뀜
 v.y*=v.y<0.?1.4:1.;                                                               // 위로는 덜 번져서 상단에 경계가 생기지 않게
 hot=mix(hot,exp(-dot(v,v)*.5)*.62,uD.x)*1.15*uC.x*uO.z;
 vec3 L=uCB*(b*uB.x*max(mix(.6,.16+1.05*sm,uN.x),0.)+hot);
 float sa=mix(.42,sm,uQ.x);
 vec3 A=uCS*sa*exp(-length((P-uO.xy-m)/(vec2(170.,250.)*uM.y)))*.34*uM.x;
 A+=uCS*vec3(.875,.878,.907)*sa*soft(P-vec2(uO.x,0.),vec2(0.,FL-20.),240.,80.)*.3*uN.y;
 // 6안(studio.js): 주광이 있는 쪽 연기만 결을 따라 밝아짐. uPr.y가 0이면 원래 그대로
 float px=(P.x-uPr.x*165.+uPr.x*(Y-430.)*.16+(s-.5)*110.)/150.;A*=mix(1.,.5+1.15*exp(-px*px),uPr.y);
 float tn=1.;
 /*@draw*/
 // 팀 색: 빛이 맺힌 가운데는 흰빛에 가깝게 남기고, 퍼진 빛과 연기일수록 팀 색으로 물듦
 L*=mix(vec3(1.),uTC,uTK.x*tn*mix(1.,1.-uTK.z,smoothstep(.25,1.1,L.r)))*(1.+.3*uTK.x);
 L+=A*mix(vec3(1.),uTD,min(uTK.y*tn,1.))*(1.+.5*uTK.y);
 L*=uTK.w;
 L*=uN.w*(1.-uG.z*smoothstep(330.,690.,Y)); // 왕관 아래부터 바닥으로 갈수록 옅게
`;

// ── 값을 글로 옮기기 ── '값 복사'로 나온 글을 다른 링크에 붙여넣으면 같은 값이 됨
const MUST = ['hz', 'hk']; // 원본값이어도 늘 적음. 이 값이 없는 예전 링크의 글을 붙이면 저장본 값을 씀
export const toText = (v) =>
  '4번 조명\n' +
  GROUPS.map((g) => {
    const rows = g.rows
      .filter((r) => v[r.id] !== r.base || MUST.includes(r.id))
      .map((r) => `${r.label} ${r.show(v[r.id])}`);
    if (g.team && rows.length) rows.unshift(toHex(v[g.team + '.h'], v[g.team + '.s']));
    return rows.length ? `[${g.name}] ${rows.join(' · ')}` : '';
  })
    .filter(Boolean)
    .join('\n');
const read = (r, text) => {
  if (r.show(r.base) === text) return r.base;
  for (const step of [r.step, 1]) for (let v = r.min; v <= r.max; v += step) if (r.show(v) === text) return v;
  return undefined;
};
// 이전 링크에서 복사한 글('T1 트로피 반사광')의 이름 → 지금 이름. 여기 없는 모양과 색은 히어로와 하이라이트에 똑같이 넣음
const OLD = {
  '히어로 세기': ['r', 'x'],
  '하이라이트 세기': ['hr', 'hx'],
  '히어로 윗부분': ['r'],
  '히어로 아랫부분': ['x'],
  '하이라이트 윗부분': ['hr'],
  '하이라이트 아랫부분': ['hx'],
  '히어로 왕관': ['z'],
  '히어로 컵': ['r'],
  '히어로 받침': ['x'],
  '하이라이트 왕관': ['hz'],
  '하이라이트 컵': ['hr'],
  '하이라이트 받침': ['hx'],
  '위아래가 나뉘는 높이': ['m', 'hm'],
};
/** 글을 값으로. 조명 값을 복사한 글이 아니면 null */
export const fromText = (text) => {
  if (!/4번 조명/.test(text)) return null;
  const v = { ...BASE, ...Object.fromEntries(MUST.map((id) => [id, START[id]])) };
  for (const [, name, body] of text.matchAll(/\[([^\]]+)\]([^[]*)/g)) {
    const was = / 트로피 반사광$/.test(name.trim()),
      g = GROUPS.find((x) => x.name === (was ? name.trim().replace('트로피', '히어로') : name.trim()));
    if (!g) continue;
    for (const part of body.split('·').map((x) => x.trim())) {
      const old = was && /^(.+) (\d+)%$/.exec(part);
      if (old && OLD[old[1]]) {
        for (const k of OLD[old[1]]) v[`${g.shine}.${k}`] = +old[2];
        continue;
      }
      const r = g.rows.filter((x) => part.startsWith(x.label + ' ')).sort((a, b) => b.label.length - a.label.length)[0];
      const n = r && read(r, part.slice(r.label.length + 1).trim());
      if (n === undefined) continue;
      v[r.id] = n;
      if (was) v[r.id.replace('.', '.h')] = n;
    }
  }
  return v;
};
