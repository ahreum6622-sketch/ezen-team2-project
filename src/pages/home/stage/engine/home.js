// 등장(인트로) → 히어로 → 하강 → 하이라이트의 움직임
// 화면 요소를 id로 찾아 직접 움직입니다. 요소는 components/TrophyStage.jsx에 있습니다.
import { STUDIO } from './studioState.js';
import { CARD_PACE } from './cards.js';
import heroShader from './hero.frag.glsl?raw';
import { HIGHLIGHTS, IMG, ON_YOUTUBE } from './images.js';
import { startsAtHero } from '../startMode.js';
import { createLights } from './lights.js';

export function startHome() {
  document.getElementById('arenaImg').src = IMG['arena_t1.jpg'];
  document.getElementById('crowdImg').src = IMG['crowd_t1.webp'];

  const $ = (id) => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rg = (p, a, b) => clamp((p - a) / (b - a));
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const oc = (t) => 1 - Math.pow(1 - t, 3);
  const ei = (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10));
  const sc = $('sc'),
    hero = $('hero'),
    sticky = $('sticky');
  const IW = 1530,
    IH = 2720,
    F = { x: 766, y: 1247 };

  // ── 카드 8장 (첫 장만 실제 하이라이트 캡처, 나머지는 경기 화면·경기장 사진을 잘라 만든 샘플) ──
  let SRC = HIGHLIGHTS.none; // 하이라이트 포스터 10장. 팀을 고르면 setHighlights가 바꿈
  const ring = $('ring');
  ring.style.transform = 'translateY(-7%) rotateX(-8deg)';
  ring.innerHTML = SRC.slice(0, 8).map(
    (s2) =>
      `<div class="it"><div class="cd"><img src="${IMG[s2]}" alt="" draggable="false"><i class="gl"></i><i class="dm"></i></div></div>`,
  ).join('');
  const ITEMS = [...ring.children],
    CARDS = ITEMS.map((x) => x.firstElementChild),
    DIMS = ITEMS.map((x) => x.querySelector('.dm')),
    GLS = ITEMS.map((x) => x.querySelector('.gl'));
  // Etienne Studio 3D-Carousel 원본 값 (etienne.studio 배치값 + 모바일 보정)
  //   radius:249 · mobileRadiusScale:.55 → S = 137 / itemBaseScale:.5 · mobileItemScale:.7 → C = .35
  //   touchSpeed:.45 · dragSpeed:.2 · baseTiltAngle:0 · mouseTiltIntensity:10 · H(드래그 시작 거리)=5
  const y = ITEMS.length,
    L = 360 / y,
    R = Math.PI / 180,
    S = 249 * 0.55,
    C = 0.5 * 0.7,
    TILT = 0,
    MT = 10,
    TOUCH = 0.45,
    DRAG = 0.2,
    HMIN = 5;
  let enterT = 0,
    lastBase = 0,
    wS = 0;
  // ── 진입 뒤 순서 ── 시계가 둘: el = 히어로(초근접 훑기 → 떠 있음) · fel = 스크롤로 시작하는 하강(0 트로피가 놓임 → flow[0] 도는 카드가 올라옴 → land 안착 → flow[1] 카드 멈춤)
  //    스크롤을 올리면 fel이 거꾸로 흘러 히어로로 돌아감
  // 3D 카메라의 배율(z)과 단상이 내려가 있는 거리(pan)를 카드 층에 그대로 적용. 앞 카드는 카메라에 가까워 조금 더 크게 움직임
  window.followCam = (z, pan, foot) => {
    const base = foot - 80 + (parseFloat(getComputedStyle(phero).getPropertyValue('--ty')) || 0) - 128,
      y = pan + base * (1 - z); // 128: 카드 층의 변형 기준점
    phero.style.setProperty('--camZ', z.toFixed(4));
    phero.style.setProperty('--camY', y.toFixed(1) + 'px');
    phero.style.setProperty('--camF', (y + pan * 0.25).toFixed(1) + 'px');
  };
  const ENTER = 0.1;
  // ── 텍스트 배치 시안 30 × 화면 3 ── 트로피·조명은 시안 53 그대로 고정하고 글자만 바뀜. [묶음, 이름, 설명, (v 화면) => 글자(또는 {b 트로피 뒤, f 앞})]
  // v: {s 0=16번 1=11번 2=19번, m·h 글자가 들어갈 자리의 위와 높이, st 기둥 높이}
  const hPL = (w, st, c = '') =>
    `<svg class="pl ${c}" style="width:${w}px;${st}" viewBox="0 0 1000 252" role="img" aria-label="PENTA"><use href="#penta"/></svg>`;
  const hPC = (w, y) => hPL(w, `left:${195 - w / 2}px;top:${y}px`); // 가운데 로고
  const hTX = (h, st, c = '') => `<p class="tx ${c}" style="${st}">${h}</p>`;
  const hS1 = 'All of LCK, wherever you are',
    hS2 = 'All of LCK,<br>wherever you are';
  const hTC = (y, h = hS1, c = '') => hTX(h, `left:0;width:390px;top:${y}px`, 'c ' + c); // 가운데 문구
  const hLN = (st) => `<i class="ln" style="${st}"></i>`;
  const hAPP = 'LCK FAN APP',
    hCR = '© 2026 PENTA';
  const hS3 = 'All of LCK,<br>wherever<br>you are';
  const tMid = (v, H) => v.m + (v.h - H) / 2; // 자리 한가운데
  const tFor = (v, ...a) => a[v.s] ?? a[0];
  const gA = '가운데 묶음',
    gB = '위와 아래로 나누기',
    gC = '모서리',
    gD = '트로피 옆',
    gE = '선과 틀',
    gF = '가깝게 · 넓게';
  const LAYOUTS = [
    [
      gA,
      '로고와 한 줄',
      '로고 아래 문구 한 줄. 가장 무난한 기준안입니다.',
      (v) => hPC(103, tFor(v, 610, 0, 672)) + hTC(tFor(v, 652, 0, 714)),
    ],
    [
      gA,
      '첨부 이미지형',
      '보내 주신 이미지처럼 작은 이름, 작은 로고, 끝줄을 띄워 놓았습니다.',
      (v) => hTC(v.m + 4, hAPP, 's') + hPC(103, tMid(v, 18)) + hTC(v.m + v.h - 18, hCR, 'xs'),
    ],
    [gA, '문구 먼저', '문구를 먼저 읽고 로고로 끝납니다.', (v) => hTC(v.m + 4, hS2, 'm') + hPC(103, v.m + v.h - 28)],
    [
      gA,
      '두 줄 묶음',
      '로고와 두 줄 문구를 촘촘하게 한 덩어리로 묶었습니다.',
      (v) => hPC(103, tMid(v, 74)) + hTC(tMid(v, 74) + 36, hS2),
    ],
    [gA, '로고만', '문구를 모두 뺐습니다. 로고 하나만 남아 가장 조용합니다.', (v) => hPC(103, tMid(v, 32))],
    [
      gA,
      '나란히 한 줄',
      '로고와 짧은 문구를 한 줄에 나란히 놓아 높이를 가장 적게 씁니다.',
      (v) => `<div class="row" style="top:${tMid(v, 22)}px">${hPL(80, '')}<i></i><span>다섯 번째 조각</span></div>`,
    ],

    [
      gB,
      '로고 위, 문구 아래',
      '로고는 트로피 위, 문구는 아래. 트로피가 둘 사이에 놓입니다.',
      (v) => hPC(103, tFor(v, 156, 156, 142)) + hTC(tFor(v, 690, 652, 712)),
    ],
    [
      gB,
      '문구 위, 로고 아래',
      '문구에서 트로피를 지나 로고로 끝납니다.',
      (v) => hTC(tFor(v, 150, 146, 132), hS2) + hPC(103, tFor(v, 676, 651, 706)),
    ],
    [
      gB,
      '빛 속의 글자',
      '조명이 내려오는 길에 글자를 놓았습니다.',
      (v) =>
        v.s === 1
          ? hPC(103, 112) + hTC(214, hS1, 's')
          : hPC(103, tFor(v, 176, 0, 112)) + hTC(tFor(v, 214, 0, 150), hS2, 's'),
    ],
    [
      gB,
      '왼쪽 위 묶음',
      '왼쪽 위에서 읽기 시작해 트로피로 내려갑니다.',
      (v) => hPL(103, 'left:24px;top:116px') + hTX(hS2, 'left:24px;top:154px'),
    ],
    [
      gB,
      '오른쪽 위 정보',
      '오른쪽 위에 작은 메뉴 글자, 왼쪽 아래에 로고. 보내 주신 두 번째 핀의 방식입니다.',
      (v) =>
        hTX('하이라이트<br>팀 순위<br>직관 가이드', 'left:292px;top:116px', 's') +
        hPL(103, `left:24px;top:${tFor(v, 706, 650, 708)}px`),
    ],

    [
      gC,
      '왼쪽 아래',
      '로고와 문구를 왼쪽 아래에 모았습니다.',
      (v) =>
        v.s === 1
          ? hPL(103, 'left:24px;top:588px') + hTX(hS3, 'left:24px;top:618px', 's')
          : hPL(103, `left:24px;top:${tFor(v, 652, 0, 660)}px`) + hTX(hS2, `left:24px;top:${tFor(v, 694, 0, 698)}px`),
    ],
    [
      gC,
      '아래 양끝',
      '왼쪽 끝에 로고, 오른쪽 끝에 문구를 두어 줄을 맞췄습니다.',
      (v) =>
        v.s === 1
          ? hPL(103, 'left:24px;top:651px') + hTX('다섯 번째 조각', 'right:24px;top:652px', 'r s')
          : hPL(103, 'left:24px;top:709px') + hTX(hS2, 'right:24px;top:702px', 'r s'),
    ],
    [
      gC,
      '오른쪽 아래',
      '오른쪽 정렬로 묶어 왼쪽을 비웠습니다.',
      (v) =>
        v.s === 1
          ? hPL(103, 'right:24px;top:588px') + hTX(hS3, 'right:24px;top:618px', 'r s')
          : hPL(103, `right:24px;top:${tFor(v, 652, 0, 660)}px`) +
            hTX(hS2, `right:24px;top:${tFor(v, 694, 0, 698)}px`, 'r'),
    ],
    [
      gC,
      '작은 로고와 문구',
      '로고는 알림 아이콘과 같은 줄에 두고 아래에는 문구만 남깁니다. 실제 앱에 가장 가깝습니다.',
      (v) => hPL(76, '', 'top') + hTX(hS2, `left:24px;top:${tFor(v, 678, 124, 682)}px`, 'l'),
    ],
    [
      gC,
      '대각선',
      '왼쪽 위 로고와 오른쪽 아래 문구가 트로피를 사이에 두고 마주 봅니다.',
      (v) =>
        hPL(103, 'left:24px;top:116px') +
        (v.s === 1 ? hTX(hS3, 'right:24px;top:618px', 'r s') : hTX(hS2, 'right:24px;top:698px', 'r')),
    ],
    [
      gC,
      '네 모서리',
      '글자를 네 모서리로 흩어 트로피 둘레를 비웠습니다.',
      (v) =>
        hTX('LCK', 'left:24px;top:116px', 's') +
        hTX('2026', 'right:24px;top:116px', 'r s') +
        hPL(103, `left:24px;top:${tFor(v, 714, 651, 716)}px`) +
        hTX('다섯 번째 조각', `right:24px;top:${tFor(v, 715, 652, 717)}px`, 'r s'),
    ],

    [
      gD,
      '양옆 두 줄',
      '트로피의 가는 기둥 양쪽에 문구를 나눠 놓았습니다. 가운데를 지나며 한 문장이 됩니다.',
      (v) =>
        hTX('당신의<br>응원으로', `left:24px;top:${v.st}px`) +
        hTX('완성되는<br>다섯 번째 조각', `right:24px;top:${v.st}px`, 'r') +
        hPC(103, tFor(v, 672, 160, 142)),
    ],
    [
      gD,
      '한 줄로 가로지르기',
      '"다섯 번째"를 덜어 낸 네 단어가 화면을 가로지르고 트로피가 가운데를 끊습니다.',
      (v) =>
        hTX('당신의', `left:24px;top:${v.st + 10}px`, 's') +
        hTX('응원으로', `left:${tFor(v, 92, 84, 78)}px;top:${v.st + 10}px`, 's') +
        hTX('완성되는', `left:${tFor(v, 246, 258, 264)}px;top:${v.st + 10}px`, 's') +
        hTX('조각', `right:24px;top:${v.st + 10}px`, 'r s') +
        hPC(103, tFor(v, 672, 160, 142)),
    ],
    [
      gD,
      '흩어진 문장',
      '단어를 트로피 둘레에 흩어 시선이 지그재그로 내려옵니다.',
      (v) =>
        hTX('당신의', 'left:24px;top:150px') +
        hTX('응원으로', `right:24px;top:${tFor(v, 220, 196, 192)}px`, 'r') +
        hTX('완성되는', `left:24px;top:${v.st + 30}px`) +
        hTX('다섯 번째 조각', `right:24px;top:${v.st + tFor(v, 90, 76, 80)}px`, 'r') +
        hPC(103, tFor(v, 672, 112, 706)),
    ],
    [
      gD,
      '왼쪽 세로 문구',
      '세로로 쓴 문구가 트로피와 나란히 섭니다.',
      (v) =>
        hTX(hS1, `left:${tFor(v, 24, 24, 22)}px;top:${tFor(v, 232, 232, 448)}px`, 'v' + tFor(v, '', '', ' s')) +
        hPC(103, tFor(v, 660, 156, 142)),
    ],
    [
      gD,
      '세로 로고',
      '로고를 옆으로 세워 트로피와 같은 방향으로 맞췄습니다.',
      (v) =>
        hPL(103, `left:${tFor(v, 332, 334, 334)}px;top:${tFor(v, 236, 452, 470)}px`, 'rot') +
        (v.s === 1 ? hTX(hS2, 'left:24px;top:124px') : hTX(hS2, 'left:24px;top:698px')),
    ],
    [
      gD,
      '양옆 세로 글자',
      '왼쪽 세로 문구와 오른쪽 세로 앱 이름이 액자처럼 감쌉니다.',
      (v) =>
        hTX(hS1, `left:22px;top:${tFor(v, 232, 232, 448)}px`, 'v s') +
        hTX(hAPP, `right:22px;top:${tFor(v, 232, 232, 448)}px`, 'v s') +
        hPC(103, tFor(v, 672, 160, 142)),
    ],

    [
      gE,
      '십자선',
      '아주 가는 십자선이 만나는 자리에 로고를 놓았습니다. 보내 주신 두 번째 핀에서 가져온 방식입니다.',
      (v) => {
        const y = tFor(v, 634, 134, 664);
        return {
          b:
            hLN(`left:-300px;width:990px;top:${y + 13}px;height:1px`) +
            hLN('left:126px;width:1px;top:96px;height:664px') +
            hLN('left:264px;width:1px;top:96px;height:664px'),
          f: hPC(103, y) + hTC(y + 38, hS2, 's'),
        };
      },
    ],
    [
      gE,
      '초점 표시',
      '카메라 초점처럼 트로피 네 귀퉁이에만 선을 두고 바로 옆에 글자를 붙였습니다.',
      (v) => {
        const [x, t, b, l] = tFor(v, [56, 296, 586, 602], [40, 232, 652, 196], [22, 214, 692, 708]);
        return (
          `<i class="fc" style="left:${x}px;right:${x}px;top:${t}px;height:${b - t}px"></i>` +
          hPL(103, `left:${x}px;top:${l}px`) +
          hTX('다섯 번째 조각', `right:${x}px;top:${l + 1}px`, 'r s')
        );
      },
    ],
    [
      gE,
      '가는 선 하나',
      '선 하나로 트로피와 글자의 자리를 나눴습니다.',
      (v) => {
        const y = tFor(v, 676, 222, 684);
        return (
          hLN(`left:24px;width:342px;top:${y}px;height:1px`) +
          (v.s === 1
            ? hPL(103, `left:24px;top:${y - 40}px`) + hTX(hS2, `right:24px;top:${y - 50}px`, 'r s')
            : hPL(103, `left:24px;top:${y + 20}px`) + hTX(hS2, `right:24px;top:${y + 13}px`, 'r s'))
        );
      },
    ],
    [
      gE,
      '이어지는 축',
      '로고의 트로피 글자(T)를 실제 트로피의 중심에 맞추고 가는 선으로 이었습니다.',
      (v) =>
        v.s === 0
          ? hLN('left:195px;width:1px;top:578px;height:62px') + hPL(103, 'left:122.7px;top:652px') + hTC(704)
          : hPL(103, `left:122.7px;top:${tFor(v, 0, 132, 116)}px`) +
            hLN(`left:195px;width:1px;top:${tFor(v, 0, 172, 156)}px;height:${tFor(v, 0, 78, 64)}px`) +
            hTC(tFor(v, 0, 652, 712)),
    ],
    [
      gE,
      '세 칸 정보',
      '세 칸으로 나눠 작은 글자를 줄 맞췄습니다. 잡지 첫 장 같은 정돈된 느낌입니다.',
      (v) => {
        const y = tFor(v, 640, 112, 650);
        return (
          hPL(103, `left:24px;top:${y}px`) +
          hLN(`left:24px;width:342px;top:${y + 42}px;height:1px`) +
          hTX('당신의 응원으로<br>완성되는', `left:24px;top:${y + 52}px`, 's') +
          hTX('다섯 번째<br>조각', `left:158px;top:${y + 52}px`, 's') +
          hTX('LCK<br>FAN APP', `left:292px;top:${y + 52}px`, 's')
        );
      },
    ],

    [
      gF,
      '트로피에 붙인 로고',
      '로고를 트로피 끝에 바짝 붙여 이름판처럼 보입니다.',
      (v) => hPC(103, tFor(v, 576, 226, 200)) + hTC(tFor(v, 712, 652, 712)),
    ],
    [
      gF,
      '넓게 벌린 문구',
      '문구를 화면 양끝까지 벌려 트로피를 받치고 로고는 작게 둡니다.',
      (v) =>
        hPC(103, tFor(v, 640, 160, 142)) +
        `<p class="tx s sp" style="left:24px;width:342px;top:${tFor(v, 704, 652, 714)}px"><span>당신의</span><span>응원으로</span><span>완성되는</span><span>다섯 번째 조각</span></p>`,
    ],
  ];
  // 트로피 자리·크기·조명: 시안 53의 16 · 11 · 19번 값 그대로
  const SCENES = [
    {
      s: 0,
      no: 16,
      n: '한 줄기 조명',
      m0: 585,
      h0: 160,
      st: 436,
      m: 0,
      cup: { yb: 560, zoom: 1.08 },
      L: { env: 0.8, rim: 1.2, kick: 0.3, down: 0, glow: 0.12 },
      b: '<div class="beam"></div><div class="pool" style="top:524px"></div>',
      f: '',
    },
    {
      s: 2,
      no: 19,
      n: '올려다본 트로피',
      m0: 658,
      h0: 84,
      st: 478,
      m: 3,
      cup: { yb: 770, zoom: 2.9, el: -28 },
      L: { env: 1, rim: 1.6, kick: 1.3, down: 0.2, glow: 0.5 },
      b: '',
      f: '<div class="fade"></div>',
    },
  ];
  const HEROES = [];
  const useScene = (i) => {
    const S = SCENES[i],
      v = { s: S.s, m: S.m0, h: S.h0, st: S.st };
    HEROES.scene = i;
    HEROES.splice(
      0,
      99,
      ...LAYOUTS.map(([g, n, t, make], k) => {
        const o = make(v),
          p = typeof o === 'string' ? { f: o } : o;
        return {
          g,
          n,
          t,
          no: k + 1,
          m: S.m,
          b: S.b + (p.b || ''),
          f: S.f + p.f,
          v: {},
          L: { ...S.L, cup: { foot: 711 - S.cup.yb, zoom: S.cup.zoom, px: 0, el: S.cup.el || 0, roll: 0 } },
        };
      }),
    );
  };
  useScene(0);
  const HBG = { n: 0, vis: 0 };
  const lights = createLights($('lightBack'), $('lightFront'), $('phero')); // 배경 조명 (engine/lights.js)
  {
    const FS = heroShader,
      GLM = new Set([1, 2, 3, 4, 7, 8, 9, 10, 12]),
      FRONT = new Set([4, 12]);
    const make = (cv) => {
      const gl = cv.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
      if (!gl) return null;
      const pr = gl.createProgram(),
        add = (t, x) => {
          const o = gl.createShader(t);
          gl.shaderSource(o, x);
          gl.compileShader(o);
          if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
          gl.attachShader(pr, o);
        };
      add(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
      add(gl.FRAGMENT_SHADER, FS);
      gl.linkProgram(pr);
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(pr, 0, 'a');
      gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      const U = {};
      for (const k of ['uR', 'uT', 'uH', 'uW', 'uP', 'uFront', 'uM', 'uC']) U[k] = gl.getUniformLocation(pr, k);
      return { gl, U, cv };
    };
    const W0 = () => phero.clientWidth;
    let back = null,
      front = null,
      last = -1,
      frozen = '';
    const mir = $('hMirror'),
      mx = mir.getContext('2d');
    const draw = (g, isFront, m, t, h, rgb) => {
      if (!g) return;
      const k = Math.min(1.25, devicePixelRatio || 1) * (m === 8 ? 1 : 0.9),
        W = phero.clientWidth || 390,
        w = Math.round(W * k),
        hh = Math.round(h * k);
      if (g.cv.width !== w || g.cv.height !== hh) {
        g.cv.width = w;
        g.cv.height = hh;
      }
      g.gl.viewport(0, 0, w, hh);
      g.gl.uniform2f(g.U.uR, w, hh);
      g.gl.uniform1f(g.U.uT, t % 3600);
      g.gl.uniform1f(g.U.uH, h);
      g.gl.uniform1f(g.U.uW, W);
      {
        const c = HEROES[HBG.n].L.cup;
        g.gl.uniform3f(g.U.uP, c.px, 125 - c.foot, c.zoom / 1.5);
      }
      g.gl.uniform1f(g.U.uFront, isFront);
      g.gl.uniform1i(g.U.uM, m);
      g.gl.uniform3f(g.U.uC, ...rgb);
      g.gl.drawArrays(g.gl.TRIANGLES, 0, 3);
    };
    // 3D 트로피가 그려질 때마다 함께 불림. a: 보이는 정도 · e: 하강 진행 · z: 카메라 배율
    window.heroBg = (a, e, z, tx = 0) => {
      const vis = a > 0.002 || tx > 0.002;
      if (!vis && !HBG.vis) return;
      HBG.vis = vis;
      phero.style.setProperty('--hg', (window.heroGo ?? 1).toFixed(4));
      phero.style.setProperty('--ht', tx.toFixed(3));
      phero.style.setProperty('--he', e.toFixed(4));
      phero.classList.toggle('is-ready', tx > 0.6);
      phero.style.setProperty('--hw', Math.max(1, (phero.clientWidth || 390) / 400).toFixed(3));
      phero.style.setProperty('--ha', a.toFixed(3));
      phero.style.setProperty('--hf', (a * clamp(1 - e / 0.12)).toFixed(3));
      phero.style.setProperty('--hd', (420 * e).toFixed(1) + 'px');
      phero.style.setProperty('--hy', (-620 * e).toFixed(1) + 'px');
      phero.style.setProperty('--hs', (1 + (z / HEROES[HBG.n].L.cup.zoom - 1) * 0.32).toFixed(4));
      if (!vis) return;
      const m = HEROES[HBG.n].m,
        now = performance.now(),
        h = phero.clientHeight || 844,
        rgb = getComputedStyle(phero)
          .getPropertyValue('--rgb')
          .split(',')
          .map((v) => +v / 255),
        t = motion.matches ? 4 : now / 1000;
      $('hGL').style.display = GLM.has(m) ? 'block' : 'none';
      $('hGLf').style.display = FRONT.has(m) ? 'block' : 'none';
      if (GLM.has(m) && now - last > 30) {
        last = now;
        back ||= make($('hGL'));
        const key = m + rgb.join() + h + W0();
        if (m !== 8 || frozen !== key) draw(back, 0, m, t, h, rgb);
        frozen = key;
        if (FRONT.has(m)) {
          front ||= make($('hGLf'));
          draw(front, 1, m, t, h, rgb);
        }
      }
      if (m === 7) {
        const src = document.querySelector('#pcut canvas');
        if (src) {
          const top =
              $('pcut').offsetTop + src.offsetTop + (parseFloat(getComputedStyle(phero).getPropertyValue('--ty')) || 0),
            sh = src.clientHeight,
            sw = src.clientWidth,
            k = 1.5,
            line = 597 + 125 - HEROES[HBG.n].L.cup.foot,
            W = phero.clientWidth,
            mw = Math.round(W * k);
          if (mir.width !== mw || mir.height !== Math.round(h * k)) {
            mir.width = mw;
            mir.height = Math.round(h * k);
          }
          mx.setTransform(1, 0, 0, 1, 0, 0);
          mx.clearRect(0, 0, mw, mir.height);
          mx.setTransform(k, 0, 0, -k * 0.92, 0, (line + line * 0.92) * k);
          mx.drawImage(src, (W - sw) / 2, top, sw, sh);
        }
      }
    };
    const cardSpots = {
      hCards: [
        [58, 250, 122, 1.6, 0.95, 28, -6],
        [336, 226, 114, 2, 0.88, -30, 7],
        [330, 500, 104, 2.4, 0.7, -26, -5],
        [62, 508, 100, 2.8, 0.64, 26, 6],
      ],
      hNear: [
        [40, 700, 128, 5, 0.62, 30, -9],
        [352, 694, 134, 5.5, 0.58, -32, 8],
      ],
    };
    const pics = ['th/g3.jpg', 'th/g6.jpg', 'th/g1.jpg', 'th/g8.jpg', 'hl_t1.jpg', 'th/a3.jpg'];
    let pi = 0;
    for (const id in cardSpots)
      $(id).innerHTML = cardSpots[id]
        .map(
          ([x, y, w, b, l, ry, rz]) =>
            `<i style="--x:${x}px;--y:${y}px;--w:${w}px;--b:${b}px;--l:${l};--r:${ry}deg;--z:${rz}deg;background-image:url('${IMG[pics[pi++]]}')"></i>`,
        )
        .join('');
    const arenas = (window.heroArena = () => {
      for (const i of [$('hStage'), ...$('phero').querySelectorAll('[data-arena]')])
        if (i.src !== $('arenaImg').src) i.src = $('arenaImg').src;
      $('hFans').src = $('crowdImg').src;
    });
    new MutationObserver(arenas).observe($('arenaImg'), { attributes: true, attributeFilter: ['src'] });
    arenas();
  }
  // ── 한 줄기 빛 ── 조명 시안 76의 16번 1번 그대로. [묶음, 이름, 설명, 배경 빛 E, 직접 조명 D, 반사판 S, 반사 세기]
  // E = [종류, x, y, 세기, p1, p2, p3, p4, 색, 안개] (390×844 기준) · D = [방위, 높이, 세기, 색] · S = [방위, 높이, 너비, 길이, 세기, 색, 부드러움]
  const RC = {
    w: [1, 1, 1],
    c: [0.72, 0.84, 1],
    ice: [0.5, 0.7, 1],
    m: [0.36, 0.5, 0.95],
    g: [1, 0.72, 0.38],
    a: [1, 0.5, 0.22],
    t: 'team',
    k: [1, 1, 1],
  };
  const GLOW = 1,
    CONE = 2,
    LINE = 3,
    RING = 4,
    WASH = 5,
    WEDGE = 6,
    BLIND = 7,
    RAYS = 8,
    ECL = 9,
    FLOOR = 10,
    OVAL = 11,
    PANEL = 12;
  const rims = (i, c = 'c', c2 = c, a = 128) => [
    [-a, 18, i, c],
    [a, 18, i, c2],
  ];
  const strips = (i, c = 'c', c2 = c, a = 104, w = 9, h = 74) => [
    [-a, 6, w, h, i, c, 3],
    [a, 6, w, h, i, c2, 3],
  ];
  const RIG1 = [
    '빛줄기',
    '비스듬한 한 줄기',
    '오른쪽 위에서 비껴 들어와 트로피에 닿고 바닥에 멈춥니다',
    [
      [CONE, 520, 90, 1.5, 131, 9, 420, 2.2, 'c', 0.75],
      [FLOOR, 168, 570, 0.62, 118, 15, 1, 0, 'c', 0],
    ],
    [
      [62, 42, 3.4, 'c'],
      [-150, 10, 1.2, 'm'],
    ],
    [
      [58, 40, 34, 34, 7, 'c', 9],
      [-112, 0, 7, 70, 2.2, 'm', 3],
    ],
    0.5,
  ];
  // 화면 뒤의 빛 (WebGL)
  const RIGFS = `precision highp float;uniform vec2 uR,uB;uniform float uT,uHs;uniform vec4 uAt;uniform int uN;uniform vec4 uA[10],uP[10],uK[10];
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
float sb(float a,float b,float x){return 1.-smoothstep(a,b,x);}
void main(){
 vec2 uv=gl_FragCoord.xy/uR;vec2 q=vec2(uv.x*uB.x-(uB.x-390.)*.5,(1.-uv.y)*uB.y);vec3 o=vec3(0.);
 float sy=422.+(q.y-422.)*uHs;q=vec2(195.,uAt.x)+(q-vec2(195.,uAt.y))/uAt.z;   // 빛이 트로피를 따라 움직임
 float fog=fbm(vec2(q.x*.009+uT*.018,q.y*.012-uT*.010)),fog2=fbm(vec2(q.x*.02-uT*.02,q.y*.028)+fog*1.6);float hz=clamp((fog*.6+fog2*.6-.22)*1.75,0.,1.5);
 for(int i=0;i<10;i++){if(i>=uN)break;vec4 A=uA[i],P=uP[i],K=uK[i];vec2 d=q-A.yz;int t=int(A.x+.5);float v=0.;
  if(t==1){vec2 e=d/P.xy;if(P.w>.5)e.y*=d.y>0.?3.2:1.;float r=dot(e,e);v=exp(-r*1.15)*.72+.28/(1.+r*r*3.4);v*=smoothstep(9.,2.,r);}
  else if(t==2){float a=radians(P.x);vec2 u=vec2(cos(a),sin(a));float s=dot(d,u),w=abs(dot(d,vec2(-u.y,u.x)));float hw=max(s,0.)*tan(radians(P.y))+2.5,sf=P.w*.01*max(s,0.)*2.2+2.;float x=w/(hw+sf);v=s>0.?exp(-x*x*2.1)*(1.-smoothstep(.75,1.25,x))/(1.+pow(s/P.z,2.)*2.6)*smoothstep(0.,14.,s):0.;v*=.8+.5*smoothstep(90.,0.,s);}
  else if(t==3){float s=seg(q,A.yz,P.xy);v=sb(P.z,P.z+1.1,s)*1.5+.5/(1.+pow(s/P.w,2.))*.9+.10*exp(-s/(P.w*4.5));}
  else if(t==4){float s=abs(length(d/P.xy)-1.)*length(d)/max(length(d/P.xy),.001);v=sb(P.z,P.z+1.1,s)*1.5+.42/(1.+pow(s/P.w,2.))+.09*exp(-s/(P.w*5.));}
  else if(t==5){v=d.y>0.?exp(-d.y/P.y*2.2)*sb(P.z*(.7+d.y*.0016),P.z*(.7+d.y*.0016)+P.w+d.y*.12,abs(d.x))*smoothstep(0.,26.,d.y):0.;}
  else if(t==6){float a=radians(P.x);vec2 u=vec2(cos(a),sin(a));float s=dot(d,u),w=abs(dot(d,vec2(-u.y,u.x)));float hw=s*tan(radians(P.y)),sf=P.w*(1.+max(s,0.)*.012);v=s>0.?sb(hw-sf,hw+sf,w)*exp(-pow(s/P.z,2.)*1.1)*(.62+.38*smoothstep(0.,260.,s)):0.;v*=.82+.36*ns(q*.9)*ns(q*.23);}
  else if(t==7){float a=radians(P.x);vec2 r=vec2(d.x,d.y+d.x*tan(a));float f=abs(fract(r.y/P.y)-.5)*2.;v=smoothstep(.36,.56,f)*sb(P.z-16.,P.z+16.,abs(r.x))*sb(P.w-18.,P.w+18.,abs(r.y))*(.55+.45*exp(-dot(d,d)/26000.));v*=1.-.8*sb(1.5,4.,abs(abs(r.x)-P.z*.34));v*=.84+.32*ns(q*.8);}
  else if(t==8){float a=atan(d.y,d.x),r=length(d);float k=pow(clamp(fbm(vec2(cos(a),sin(a))*P.x*.55+vec2(7.,3.)+uT*.012)*1.5-.18,0.,1.),2.6)*1.9;v=k*exp(-r/P.y*2.1)*smoothstep(10.,120.,r)*1.4;}
  else if(t==9){float r=length(d)-P.x,a=atan(d.y,d.x);float m=mix(1.,.5+.5*cos(a-radians(P.z)),clamp(P.w,0.,1.));m=pow(m,1.+P.w);v=r>0.?(exp(-r/P.y)*.75+.34*exp(-r/(P.y*4.2))+1.1*exp(-r*.75)):1.5*exp(r*.55);v*=m;}
  else if(t==10){vec2 e=d/P.xy;float r=dot(e,e);v=(sb(.55,1.5,r)*.5+.5*exp(-r*1.4));v*=1.-.55*exp(-dot(d/vec2(52.,8.),d/vec2(52.,8.)));}
  else if(t==11){float a=radians(P.z);vec2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*d;vec2 e=r/P.xy;float s=(length(e)-1.)*min(P.x,P.y);v=sb(-P.w,P.w,s)*(.78+.22*sb(0.,1.,length(e)))*(.88+.24*ns(q*.8)*step(20.,P.y));}
  else {vec2 e=abs(d)-P.xy;float s=length(max(e,0.))+min(max(e.x,e.y),0.);v=sb(-P.z,P.z,s)+.16*exp(-max(s,0.)/38.);}
  v*=mix(1.,hz*1.25,K.w);o+=max(v,0.)*A.w*K.rgb;}
 // 상단바와 아이콘 자리에는 빛이 닿지 않게
 o*=smoothstep(104.,196.,sy);
 o=1.-exp(-o*1.25);o=pow(o,vec3(.92));o+=(h21(gl_FragCoord.xy+fract(uT))-.5)*(1.6/255.);
 gl_FragColor=vec4(max(o,0.),1.);}`;
  let rigGL = null;
  const teamLin = () =>
    getComputedStyle(phero)
      .getPropertyValue('--rgb')
      .split(',')
      .map((v) => +v / 255);
  const rgbOf = (c) => (c === 't' ? teamLin() : RC[c]);
  const paintRig = (R, cv, W, h, k, t, at, hs = 1) => {
    if (!rigGL) {
      const gl = (cv.g = document.createElement('canvas')).getContext('webgl', {
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
      });
      if (!gl) {
        rigGL = { bad: 1 };
        return;
      }
      const pr = gl.createProgram();
      for (const [ty, src] of [
        [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
        [gl.FRAGMENT_SHADER, RIGFS],
      ]) {
        const s = gl.createShader(ty);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        gl.attachShader(pr, s);
      }
      gl.linkProgram(pr);
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(pr, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      rigGL = {
        gl,
        cv: cv.g,
        U: Object.fromEntries(
          ['uR', 'uB', 'uT', 'uAt', 'uHs', 'uN', 'uA', 'uP', 'uK'].map((n) => [n, gl.getUniformLocation(pr, n)]),
        ),
      };
    }
    if (rigGL.bad) return;
    const { gl, U } = rigGL,
      w = Math.round(W * k),
      hh = Math.round(h * k),
      E = R[3],
      A = [],
      P = [],
      K = [];
    if (rigGL.cv.width !== w || rigGL.cv.height !== hh) {
      rigGL.cv.width = w;
      rigGL.cv.height = hh;
    }
    gl.viewport(0, 0, w, hh);
    for (const e of E) {
      A.push(e[0], e[1], e[2], e[3]);
      P.push(e[4], e[5], e[6], e[7]);
      K.push(...rgbOf(e[8]), e[9] || 0);
    }
    gl.uniform2f(U.uR, w, hh);
    gl.uniform2f(U.uB, W, h);
    gl.uniform1f(U.uT, t % 3600);
    gl.uniform4f(U.uAt, ...at, 0);
    gl.uniform1f(U.uHs, hs);
    gl.uniform1i(U.uN, E.length);
    if (E.length) {
      gl.uniform4fv(U.uA, new Float32Array(A));
      gl.uniform4fv(U.uP, new Float32Array(P));
      gl.uniform4fv(U.uK, new Float32Array(K));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (cv.width !== w || cv.height !== hh) {
      cv.width = w;
      cv.height = hh;
    }
    cv.getContext('2d').drawImage(rigGL.cv, 0, 0);
  };
  let rigLast = 0,
    rigState = null;
  const smooth01 = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  // 히어로로 물러나는 동안은 트로피의 바닥을, 하강하는 동안은 가운데와 크기를 따라감
  const rigDraw = (moving) => {
    const R = window.RIG,
      S = rigState;
    if (!R || !S || S.a < 0.002) return;
    const now = performance.now();
    if (!moving && now - rigLast < 32) return;
    rigLast = now;
    const C = HEROES[HBG.n].L.cup,
      home = 711 - C.foot - 111 * C.zoom,
      s = S.e > 0 ? Math.min(1, (S.z / C.zoom) ** 0.72) : 1,
      near = home + C.foot - S.drop,
      y = S.e > 0 ? lerp(near, 711 - S.drop - 111 * S.z, smooth01(S.e / 0.08)) : near;
    paintRig(
      R,
      $('rigCv'),
      phero.clientWidth || 390,
      phero.clientHeight || 844,
      Math.min(1.25, devicePixelRatio || 1) * (moving ? 0.75 : 1),
      motion.matches ? 4 : now / 1000,
      [home, y, s],
      1,
    );
  };
  {
    const old = window.heroBg;
    window.heroBg = (a, e, z, tx, drop = 0) => {
      old(a, e, z, tx);
      lights.zoom(z / HEROES[HBG.n].L.cup.zoom);
      if (!window.RIG) return;
      const ra = e > 0 ? window.lightK * (window.heroGate ?? 1) * (1 - 0.5 * smooth01((e - 0.25) / 0.7)) : a;
      phero.style.setProperty('--ra', ra.toFixed(3));
      rigState = { a: ra, e, z, drop };
      rigDraw(e > 0 || (window.heroGo ?? 1) < 1);
    };
  }
  const PLAIN = { env: 1, rim: 1, kick: 0, down: 0, glow: 0 }; // 조명을 고르면 트로피의 원래 빛은 기본값으로
  const linOf = (c) => {
    const v = rgbOf(c);
    return c === 't' ? v.map((x) => x ** 2.2) : v;
  };
  // ── 구간별 조명 ── 배경은 건드리지 않고 트로피에만 비침. 빛은 모두 앞쪽에서만 옴(역광 없음, 각도 ±90 안), 흰색만
  //   조명판 = [좌우 각도(0 정면 · 음수 왼쪽 · 양수 오른쪽), 높이 각도, 너비, 길이, 세기, 번짐] (각도 단위)
  const lz = (a, b, m) => (Array.isArray(a) ? a.map((v, i) => lz(v, b[i], m)) : a + (b - a) * m);
  const lsm = (t, a, b) => smooth(clamp((t - a) / (b - a)));
  const OFF = [0, 20, 40, 40, 0, 16],
    look = (one, two = OFF, fill = 1, on = 1) => ({ on, fill, box: [one, two, OFF, OFF] });
  const SIDE = (az, i = 13) => [az, 15, 44, 62, i, 15];
  const SWING = { far: 116, time: 12 }; // 오가는 빛: 좌우로 가는 각도, 한 번 다녀오는 시간(초)
  const LIGHTS = {
    a: {
      '좌 → 중 → 우': (t) => look(SIDE(-70 + 4 * clamp(t / 0.45) + 66 * lsm(t, 0.45, 1.15) + 64 * lsm(t, 1.2, 2.15))),
      '위 → 아래': (t) => look([0, 74 - 40 * lsm(t, 0.3, 1.15) - 26 * lsm(t, 1.15, 2.2), 96, 36, 12, 16]),
      '우 → 중 → 좌': (t) => look(SIDE(70 - 4 * clamp(t / 0.45) - 66 * lsm(t, 0.45, 1.15) - 64 * lsm(t, 1.2, 2.15))),
    },
    h: {
      '오른쪽 앞': () => look(SIDE(64)),
      '정면 위': () => look([0, 36, 84, 46, 10, 20]),
      '양쪽 앞': () => look([-58, 14, 32, 66, 11, 14], [58, 14, 32, 66, 11, 14]),
      '천천히 오가는 빛': (t) => {
        const c = Math.cos((2 * Math.PI * Math.max(0, t - 2.4)) / SWING.time);
        return look([SWING.far * c, 15, 44, 62, 13 + 3 * c * c, 15], [0, 26, 70, 40, 3.2 * c * c, 20]);
      },
    },
    s: {
      '정면 위': () => look([0, 40, 92, 46, 8.5, 20]),
      '양쪽 앞': () => look([-58, 16, 34, 64, 10, 15], [58, 16, 34, 64, 10, 15]),
      '오른쪽 앞': () => look(SIDE(60, 11)),
      '조명 없음': () => look([0, 36, 84, 46, 6, 20], OFF, 1, 0),
      위에서: () => look([0, 58, 96, 38, 11.5, 17], [0, 12, 74, 40, 3.4, 20]),
    },
    // 하강: e 0(히어로) → 1(단상). L은 히어로 빛에서 하이라이트 빛으로 이어지는 기본 흐름
    d: {
      '위에서 훑기': (e, L) => {
        const k = lsm(e, 0, 0.18) * (1 - lsm(e, 0.72, 0.95));
        L.box[0][4] *= 1 - 0.62 * k;
        L.box[2] = [0, 86 - 118 * lsm(e, 0.04, 0.86), 150, 20, 15 * k, 11];
        return L;
      },
      '우 → 좌로 흐름': (e, L) => {
        const k = lsm(e, 0, 0.2) * (1 - lsm(e, 0.7, 0.98)),
          go = SIDE(64 - 128 * lsm(e, 0.05, 0.8), 14);
        if (e < 0.45) {
          L.box[2] = [...go.slice(0, 4), go[4] * k, go[5]];
          L.box[0][4] *= 1 - k;
        } else L.box[0] = lz(L.box[0], go, k);
        L.box[1][4] *= 1 - k;
        return L;
      },
      '스치는 빛줄': (e, L) => {
        const k = lsm(e, 0.02, 0.16) * (1 - lsm(e, 0.7, 0.92));
        L.box[0][4] *= 1 - 0.55 * k;
        for (const i of [0, 1]) {
          const u = (e * 2.4 + i * 0.5) % 1;
          L.box[2 + i] = [0, -42 + 126 * u, 170, 7, 19 * k * Math.sin(Math.PI * u), 6];
        }
        return L;
      },
      '히어로 빛 그대로': (e, L) => L,
    },
  };
  // 단상 조명: 옆면·모서리에는 앞쪽 빛, 윗면에는 천장 빛이 비침
  const top = (i, az = 180, w = 200) => [az, 12, w, 30, i, 14];
  const SWEEP = [0, 0.84, 1.38]; // 훑기 시작 · 오른쪽 끝 · 정면 도착(초). 돌아오는 시간 0.65 → 0.54초(1.2배 빠르게)
  const mixn = (a, b, k) => a + (b - a) * k;
  const TEX0 = [1, 1, 0];
  const sb = (box, rim = [0, 0.006, 0, 400, 0, 0, 0], fill = 0.85) => ({
    on: 1,
    fill,
    box: [...box, OFF, OFF, OFF, OFF].slice(0, 4),
    rim,
    tex: TEX0,
  });
  const RIGHT = [[64, 16, 66, 24, 10, 10], top(0.35)],
    FRONT = [[0, 32, 116, 20, 9, 10], top(0.45)],
    BOTH = [[-84, 16, 66, 24, 10, 10], [84, 16, 66, 24, 10, 10], top(0.35)];
  const soft = (b, k) => b.map((v) => v.map((n, i) => (i === 4 ? n * k : n)));
  LIGHTS.b = {
    '트로피 빛': () => sb(RIGHT),
    '정면 위': () => sb(FRONT),
    '양쪽 앞': () => sb(BOTH),
    윗면만: () => sb([[0, 70, 360, 16, 3, 10], top(1.3)], undefined, 0.8),
    '정면 외곽': () => sb(soft(FRONT, 0.3), [1.5, 0.005, 0, 52, 0, 0, 0.25]),
    '양쪽 외곽': () => sb(soft(BOTH, 0.3), [1.6, 0.005, 68, 34, 1, 0, 0.25]),
    '전체 외곽선': () => sb([top(0.3)], [1.35, 0.0042, 0, 400, 0, 0, 0.15], 0.7),
    '양 끝만': () => sb([top(0.2)], [2, 0.006, 96, 24, 1, 0, 0.4], 0.6),
    '오른쪽 외곽': () => sb(soft(RIGHT, 0.3), [1.7, 0.005, 58, 46, 0, 0, 0.3]),
    아랫단만: () => sb([top(0.25)], [1.5, 0.006, 0, 400, 0, 1, 0.3], 0.65),
    '계단 번짐': () => sb([top(0.3)], [0.5, 0.009, 0, 400, 0, 0, 1], 0.7),
    '훑는 빛': (m) =>
      sb(
        [top(0.3)],
        [2 - 1.1 * lsm(m, 0.72, 1), 0.005, -120 + 240 * lsm(m, 0, 0.9), 34 + 366 * lsm(m, 0.72, 1) ** 3, 0, 0, 0.25],
        0.7,
      ),
    // 빛 하나가 왼쪽 → 정면 → 오른쪽으로 훑고, 트로피 빛과 같은 각도(오른쪽 앞)로 돌아와 고른 질감으로 멈춤. sec = 내려앉은 뒤 흐른 초
    '훑고 오른쪽 앞': (m, sec, p) => {
      const s = sec + 0.22,
        [f, t] = FRONT,
        go = lsm(s, SWEEP[0], SWEEP[1]),
        back = lsm(s, SWEEP[1], SWEEP[2]),
        on = lsm(s, 0, 0.14),
        end = Object.values(TEXTURE)[p?.x ?? 0]();
      if (back >= 1) return end;
      return lmix(
        sb(
          [[-104 + 202 * go, 16, 66, 24, 11 * on, 10], t, [f[0], f[1], f[2], f[3], 1.6 * go * on, f[5]]],
          [1.25 * on, 0.005, -112 + 218 * go, 34, 0, 0, 0.2],
        ),
        end,
        back,
      );
    },
  };
  const tx = (box, rim, tex = TEX0, fill = 0.85) => ({ ...sb(box, rim, fill), tex });
  const TEXTURE = {
    '전 (정면)': () => sb(FRONT),
    '또렷한 띠': () => tx([[57, 16, 28, 22, 11, 10], top(0.35)]),
    '부드러운 띠': () => tx([[58, 14, 26, 28, 10, 20], top(0.4)]),
    '가는 빛줄': () => tx([[56, 20, 34, 6, 19, 8], top(0.3)]),
    '넓은 면빛': () => tx([[62, 0, 26, 88, 3.6, 21], top(0.45)], undefined, [1.8, 1, 0.03]),
    '결 따라 갈라짐': () => tx([[58, 8, 32, 46, 4.2, 17], top(0.4)], undefined, [2.5, 1.7, 0.04]),
    '모서리 반사광': () => tx([[58, 16, 30, 24, 2, 12], top(0.3)], [1.7, 0.005, 52, 48, 0, 0, 0.3]),
    '띠 + 모서리': () => tx([[57, 10, 28, 20, 7, 13], top(0.35)], [1.1, 0.0045, 54, 52, 0, 0, 0.2]),
    '윗면까지 번짐': () => tx([[57, 16, 28, 24, 8, 14], top(0.9, 150, 110)], undefined, [1.5, 3.4, 0]),
    '두 줄 빛': () => tx([[56, 34, 32, 7, 14, 8], [56, -10, 32, 7, 10, 8], top(0.3)]),
    '안개처럼 은은하게': () =>
      tx([[58, 14, 44, 46, 3.8, 36], top(0.55)], [0.35, 0.009, 54, 60, 0, 0, 0.8], [0.8, 1.2, 0.1]),
    위에서: () =>
      tx([[0, 40, 44, 24, 7, 17], top(1.7, 180, 200), [0, 80, 360, 18, 1.1, 12]], undefined, [1.6, 2.2, 0.02], 0.6),
  };
  const LNAME = { a: '등장', h: '히어로', d: '하강', s: '하이라이트', b: '단상' },
    lpick = [
      { a: 0, h: 3, d: 1, s: 2, b: 12, f: 9, r: 10, g: 3, x: 4 },
      { a: 0, h: 3, d: 1, s: 2, b: 12, f: 9, r: 10, g: 3, x: 4 },
    ]; // 1번 · 2번이 각각 고른 조명
  const LFIX = [1, 0]; // 1번은 등장 1 · 히어로 4 · 하강 2 · 하이라이트 3으로 확정, 단상만 고름
  const lget = (sec, n) => Object.values(LIGHTS[sec])[n];
  const lmix = (A, B, m) =>
    m <= 0
      ? A
      : m >= 1
        ? B
        : {
            on: lz(A.on, B.on, m),
            fill: lz(A.fill, B.fill, m),
            box: lz(A.box, B.box, m),
            rim: A.rim && B.rim && lz(A.rim, B.rim, m),
            tex: A.tex && B.tex && lz(A.tex, B.tex, m),
          };
  const lstate = (p, t, e) => {
    // 그 순간의 빛: 등장 → 히어로 → 하강 → 하이라이트가 끊기지 않게 섞임
    const h = lget('h', p.h)(t),
      top = lmix(lget('a', p.a)(t), h, lsm(t, 1.75, 2.55));
    if (e <= 0) return top;
    const L = lmix(top, lget('s', p.s)(t), lsm(e, 0.35, 0.95));
    return lget('d', p.d)(e, { ...L, box: L.box.map((b) => [...b]) });
  };
  // 착지: 단상을 훑는 빛과 같은 박자로 트로피 빛도 왼쪽 → 정면 → 오른쪽으로 가고, 돌아오면서 하이라이트 빛(오른쪽 앞)에 멈춤. 하강이 왼쪽에서 끝나므로 그대로 이어받음
  const lland = (p, t, e, sec) => {
    const L = lstate(p, t, e),
      s = sec + 0.22;
    if (e <= 0 || p.b !== 12 || s <= -0.5 || s >= SWEEP[2]) return L;
    const go = lsm(s, SWEEP[0], SWEEP[1]),
      back = lsm(s, SWEEP[1], SWEEP[2]),
      side = Math.abs(2 * go - 1);
    const run = look([-64 + 170 * go, 15, 44, 62, 14, 15], [0, 26, 70, 40, 2.6 * side, 20]),
      end = lget('s', p.s)(t);
    return lmix(L, lmix(run, end, back), lsm(s, -0.5, 0.02));
  };
  // ── 받침(컵과 기둥 아래 원뿔)에만 비치는 빛 ──  [세기, 번짐, 비틀림(도), 가로 결, 아래로 갈수록 어둡게(음수면 위로), 양쪽 가장자리, 바탕 밝기, 마디마다 어긋남(도)]
  const FOOT0 = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0.31],
    HAND0 = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0.56]; // 뒤의 둘: 휘어짐(도), 어디까지 적용하는지(높이)
  const hand = (g, b = 0, t = 0, ring = 0, h = 0, fill = 1, st = 0, cv = 0) => [
    g,
    b,
    t,
    ring,
    h,
    0,
    fill,
    st,
    cv,
    0.56,
  ];
  const pad = (a) => (a.length > 8 ? a : [...a, 0, 0.31]); // 지금 빛 그대로
  const FEET = {
    f: {
      '지금 (1자 빛)': FOOT0,
      약하게: [0.35, 0, 0, 0, 0, 0, 1, 0],
      '부드럽게 번짐': [0.75, 0.3, 0, 0, 0, 0, 1, 0],
      '가로 결': [0.06, 0.2, 0, 1, 0, 0, 1, 0],
      '비스듬히 흐름': [0.85, 0.04, 145, 0, 0, 0, 1, 0],
      '아래로 사라짐': [1, 0.08, 0, 0, 1, 0, 0.8, 0],
      '양쪽 가장자리': [0, 0, 0, 0.12, 0, 1, 0.9, 0],
      '마디마다 어긋남': [0.8, 0.05, 0, 0, 0, 0, 1, 130],
      '은은한 전체 빛': [0.12, 0.4, 0, 0.25, 0, 0, 1.9, 0],
      '가로 결 + 번짐': [0.4, 0.3, 0, 0.55, 0.3, 0, 1, 0],
      '감기는 빛': [0.9, 0.02, 250, 0, 0, 0, 1, 0],
    },
    r: {
      지금: FOOT0,
      '조금 약하게': [0.6, 0.05, 0, 0, 0, 0, 1, 0],
      '많이 약하게': [0.28, 0.05, 0, 0, 0, 0, 1, 0],
      '부드럽게 번짐': [0.6, 0.32, 0, 0, 0, 0, 1, 0],
      '가로 결': [0.08, 0.25, 0, 0.3, 0, 0, 1, 0],
      '아래로 어둡게': [0.8, 0.08, 0, 0, 1, 0, 0.7, 0],
      '받침 끝만 밝게': [0.8, 0.08, 0, 0.2, -1, 0, 0.9, 0],
      '양쪽 가장자리': [0.06, 0.1, 0, 0, 0, 0.28, 0.9, 0],
      '그림자 속': [0.1, 0.2, 0, 0.1, 0.4, 0, 0.55, 0],
      '은은한 전체 빛': [0.14, 0.4, 0, 0.2, 0, 0, 1.7, 0],
      '번지며 어둡게': [0.6, 0.3, 0, 0.15, 0.8, 0, 0.85, 0],
    },
  };
  FEET.g = {
    '지금 (1자 빛)': HAND0,
    '아래가 늦게 따라옴': hand(0.95, 0.03, 155),
    '휘며 지나감': hand(0.95, 0.03, 0, 0, 0, 1, 0, 150),
    '부드럽게 번지며': hand(0.75, 0.3),
    '가로 결 + 번짐': hand(0.35, 0.3, 0, 0.5, 0.2),
    '가로 결': hand(0.06, 0.2, 0, 0.9),
    '마디마다 어긋나며': hand(0.85, 0.05, 0, 0, 0, 1, 130),
    '감기며 지나감': hand(0.9, 0.02, -270),
    '아래로 사라지며': hand(1, 0.08, 0, 0, 1, 0.85),
    '넓고 옅게': hand(0.5, 0.5, 0, 0.08, 0, 1.25),
    '늦게 따라옴 + 번짐': hand(0.7, 0.24, 110, 0.12, 0.25),
  };
  //   오가는 빛이 오른쪽 끝(0)에서 왼쪽 끝(.5)으로 가는 동안에만 켜짐. 양 끝에서는 0이라 바뀌는 순간이 보이지 않음
  const handOf = (p, t) => {
    if (p.h !== 3 || t < 2.4) return HAND0;
    const u = ((t - 2.4) / SWING.time) % 1;
    return lz(HAND0, Object.values(FEET.g)[p.g ?? 0], lsm(u, 0.01, 0.12) * (1 - lsm(u, 0.38, 0.495)));
  };
  const footOf = (p, e, sec, t) => {
    const top = handOf(p, t);
    if (e <= 0) return top;
    const v = (k) => pad(Object.values(FEET[k])[p[k] ?? 0]);
    return lz(lz(top, v('f'), lsm(e, 0.02, 0.22)), v('r'), lsm(sec, -0.3, 0.55));
  };
  const TIERS = [1, 0.56, 0.34],
    FADE = [0.45, 1.38, 0.68]; // 단마다 빛의 세기(위 → 아래) · 왼쪽 뒤 윗면의 빛: 옅어지기 시작 · 끝(초), 옅어지는 정도
  const FLOWLIGHT = {
    on: 1,
    soft(sec = 99) {
      return [(this.pick.x === 11 ? 0 : FADE[2]) * lsm(sec + 0.22, FADE[0], FADE[1]), TIERS[1], TIERS[2]];
    },
    k: 1,
    from: null,
    m: 1,
    pick: lpick[0],
    sapphire: () => window.cupLook?.gem === GEMS[1], // 기본 사파이어인지 (별도 시안 polish.js가 읽음)
    foot(e = 0, sec = 99, t = 0) {
      const L = footOf(this.pick, e, sec, t);
      return this.from && this.m < 1 ? lz(footOf(this.from, e, sec, t), L, smooth(this.m)) : L;
    },
    stand(land = 1, sec = 99) {
      const g = (p) => lget('b', p.b)(land, sec, p),
        L = g(this.pick);
      return this.from && this.m < 1 ? lmix(g(this.from), L, smooth(this.m)) : L;
    },
    at(t, e = 0, sec = 99) {
      const L = lland(this.pick, t, e, sec);
      return this.from && this.m < 1 ? lmix(lland(this.from, t, e, sec), L, smooth(this.m)) : L;
    },
  };
  const applyRig = (on) => {
    window.RIG = on ? RIG1 : null;
    if (on) window.heroLook = Object.assign(PLAIN, { cup: HEROES[0].L.cup });
    phero.classList.toggle('rig', on);
    if (window.trophy3d) window.trophy3d.setRig(window.RIG, linOf);
  };
  {
    const wait = setInterval(() => {
      if (window.trophy3d) {
        clearInterval(wait);
        applyRig(!!window.RIG);
      }
    }, 60);
  }
  // ── 속도 단계 ── hero: 초근접 훑기 [시작, 길이](초) · land: 트로피가 자리 잡는 시각(초) · flow: 카드가 흐르는 [시작, 끝] · turn: 한 칸 넘기는 시간(ms) · curve: 카드 속도 곡선 [출발, 감속]
  //   edge: 외곽 빛 배속 · dive: 이만큼 들어가면 스크린이 끌어당김(0~1) · blur: 움직임 잔상 · cup: 3D 쪽 값(pow 낙하 가속, spin 회전량, push 카메라 전진)
  const PACE = [
    {
      hero: [0.1, 2.9],
      stage: 0,
      land: 2.6,
      flow: [1, 3.8],
      turn: 1200,
      ring: [7, 2.3],
      curve: [1.35, 3],
      edge: 1,
      dive: 9,
      blur: 0,
      cup: { pow: 1.9, spin: 420, blur: 0, touch: 0.95 },
    }, // 여유 있게
    {
      hero: [0.05, 2.1],
      stage: 0,
      land: 1.9,
      flow: [0.72, 2.8],
      turn: 860 / 1.1,
      ring: [6.5, 2.3],
      curve: [1.2, 3.4],
      edge: 0.7,
      dive: 0.6,
      blur: 1,
      cup: { pow: 1.9, spin: 540, blur: 0.8, touch: 0.95 },
    }, // 빠르게
    {
      hero: [0.04, 1.6],
      stage: 0,
      land: 1.45,
      flow: [0.55, 2.15],
      turn: 680,
      ring: [6, 2.3],
      curve: [1.12, 3.6],
      edge: 0.56,
      dive: 0.5,
      blur: 1.3,
      cup: { pow: 1.9, spin: 620, blur: 1, touch: 0.95 },
    }, // 더 빠르게
  ];
  let pace = PACE[1];
  window.cupPace = pace.cup; // 3D 쪽이 준비되면 읽어 감
  let STAGE = pace.stage,
    LAND = pace.land,
    FLOW = pace.flow,
    DONE = FLOW[1];
  const SX = Array(8).fill(0.6),
    SV = Array(8).fill(0);
  const oQ = (t) => 1 - Math.pow(1 - t, 4); // 감속 (끝에서 속도 0)
  const backOut = (t) => {
    const c1 = 1.70158 * 1.1,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }; // 살짝 넘쳤다 돌아옴
  let T0 = 0,
    E = 0,
    idleR = 0,
    autoK = 0,
    autoDir = -1;
  const AUTO = 16;
  /* 자동 회전 16°/초 (카드 한 장 약 2.8초) */ const RAD = 190; // 시안 30: 반지름 (카드 폭을 줄여 240 → 190)                    // T: 링 회전각(도), E: 관성 속도
  const Dm = { x: 0, y: 0 },
    Om = { x: 0, y: 0 };
  const md = { active: false, dragging: false, startX: 0, lastX: 0 };
  const td = { active: false, dragging: false, startX: 0, startY: 0, lastX: 0, lastTime: 0, locked: null };
  let ringOn = false,
    lockTop = null;
  // ── Pixar Verse createHomeHero() 이식 ─────────────────────────────────────
  //   앞(slot 0·±1): 가운데 큰 카드 + 양옆 / 뒤(|slot|≥2): 트로피 뒤 사다리꼴 선반
  //   원본 값: radius = clamp(w·.78, 270, 350) · depth = clamp(w·.5, 155, 220) · rearShelfTop = clamp(h·.515+34, 384, 514)
  //            rearShelfDrop = clamp(h·.047, 32, 44) · 뒤 카드 86/75/65 × 194/162/141 · 2.5초마다 한 칸 · 960ms 전환 · 경계 넘는 카드 ±190px
  const phero = $('phero'),
    pring = $('pring'),
    pringFront = $('pringFront');
  $('pbgImg').src = IMG['trophy_bg.webp'];
  // 고리는 12칸(화면에 보이는 8칸 + 화면 밖 4칸), 사진은 10장. 카드가 화면 밖을 지날 때 사진을 바꿔 끼워서, 보이는 8장은 항상 서로 다른 사진
  const ready8 = SRC.map((k) => {
    const m = new Image();
    m.src = IMG[k];
    m.decode?.().catch(() => {});
    return m;
  }); // 미리 풀어 두어 바꿔 끼울 때 깜빡이지 않게
  const outside = (v) => {
    const m = Math.floor(v / 12),
      u = v - 12 * m;
    return 2 * m + (u >= 5.5) + (u >= 10.5);
  }; // 지금까지 화면 밖을 지난 횟수
  const showPic = (card, i, v) => {
    const o = outside(v);
    card.hop = card.out !== o;
    card.out = o;
    // 오른쪽 밖을 지나면 2장, 왼쪽 밖을 지나면 10장 뒤의 사진 → 사진이 몇 장이든 가운데에 차례대로 나옴
    const N = SRC.length,
      left = Math.floor(o / 2),
      n = (((i + 2 * (o - left) + 10 * left - 2) % N) + N) % N;
    if (card.pic !== n) {
      card.pic = n;
      card.querySelector('[data-old]')?.remove();
      card.querySelector('img').src = IMG[SRC[n]];
    }
  };
  pring.innerHTML = Array.from(
    { length: 12 },
    (_, i) =>
      `<article class="pcard" data-i="${i}"><div class="ptilt"><div class="pin"><div class="pim"><img decoding="sync" alt="" draggable="false"></div></div></div></article>`,
  ).join('');
  // 팀을 바꾸면 새 포스터 10장을 다 불러온 뒤, 보이는 카드마다 이전 포스터 위에 겹쳐 서서히 바꿈
  let wantHl = 'none';
  const setHighlights = async (team) => {
    const id = HIGHLIGHTS[team] ? team : 'none',
      next = HIGHLIGHTS[id];
    if (wantHl === id) return;
    wantHl = id;
    await Promise.all(
      next.map((k) => {
        const m = new Image();
        m.src = IMG[k];
        return m.decode().catch(() => {});
      }),
    );
    if (wantHl !== id) return; // 기다리는 동안 다른 팀을 골랐으면 그만둠
    SRC = next;
    for (const card of PC) {
      if (card.pic === undefined) continue;
      const img = card.querySelector('img:not([data-old])'),
        old = img.cloneNode();
      old.dataset.old = '';
      card.querySelectorAll('[data-old]').forEach((x) => x.remove());
      img.after(old);
      img.src = IMG[SRC[card.pic]];
      old
        .animate({ opacity: [1, 0] }, { duration: motion.matches ? 0 : 600, easing: 'ease', fill: 'forwards' })
        .finished.catch(() => {})
        .then(() => old.remove());
    }
  };
  const PC = [...pring.children],
    PK = 390 / 430; // 원본 430 기준 → 390 폰
  const pst = { active: 0, total: 0, moving: false, timer: 0, lit: false, want: null };
  const ringSlot = (i, a, n) => {
    let s = i - a;
    if (s > n / 2) s -= n;
    if (s < -n / 2) s += n;
    return s;
  };
  // 카드가 도는 길 12칸: 뒤 5칸(왼쪽→오른쪽) → 오른쪽 화면 밖 2칸(여기서 커짐) → 상단 3칸(오른쪽→왼쪽) → 왼쪽 화면 밖 2칸(여기서 작아짐)
  const SEAT_SLOT = [-2, -3, 4, 3, 2, null, null, 1, 0, -1, null, null],
    mod12 = (v) => ((v % 12) + 12) % 12;
  const seatOf = (i, active) => mod12(8 - (i - active)); // 8 = 상단 가운데
  const ROUND = 8,
    DECKZ = 0.84; // ROUND: 화면에서 보이는 카드 모서리(px) · DECKZ: 카드 고리 전체 배율
  // 뒤 카드 5장: 크기가 모두 같은 카드를 안쪽으로 휜 벽에 나란히 세우고, 한 시점에서 본 모양 그대로 그림.
  // 그래서 위아래 모서리와 사진 속 그림이 모두 같은 소실점으로 모임. 길이는 가운데 카드의 높이를 1로 봄
  const WALL = { w: 0.69, r: 1.455, far: 2.92, eye: 0.42 }; // 카드 폭 · 벽의 반지름 · 보는 거리 · 눈높이(카드 위에서부터)
  // u: 길 위의 자리(0~4, 2가 가운데) · high·top: 가운데 카드의 높이와 윗변
  function wall(card, u, high, top) {
    const t = clamp(u > 8 ? u - 12 : u, -1.5, 5.5) - 2,
      a = (t * (WALL.w + (window.rearGap ?? 8) / 105)) / WALL.r,
      H = Math.round(high * 1.5),
      W = Math.round(H * WALL.w),
      edge = (s) => [
        WALL.r * Math.sin(a) + s * WALL.w * Math.cos(a), // 가로 자리
        1 - (WALL.r * (1 - Math.cos(a)) + s * WALL.w * Math.sin(a)) / WALL.far, // 먼 정도(가까울수록 작음)
      ],
      [x0, d0] = edge(-0.5),
      [x1, d1] = edge(0.5),
      k = (d1 - d0) / W,
      eye = WALL.eye * high,
      st = card.style;
    st.width = W + 'px';
    st.height = H + 'px';
    st.setProperty('--r', ((ROUND * H * (d0 + d1)) / 2 / high / DECKZ).toFixed(2) + 'px');
    st.transformOrigin = '0 0';
    st.transform = `matrix3d(${((x1 - x0) / W) * high},${(eye + top) * k},0,${k},0,${high / H},0,0,0,0,1,0,${x0 * high},${(eye + top) * d0 - eye},0,${d0})`;
    return clamp((2.95 - Math.abs(t)) / 0.25); // 화면 밖에서는 숨김
  }
  // 위쪽 양옆 카드: 무지개처럼 가운데가 가장 높고 바깥으로 갈수록 내려감 (내리는 정도 px · 기울기 도)
  const ARC = { down: 36, skew: 14 };
  function pRender(flow = 1, move = null, el = 99) {
    // flow: 등장 진행도 0→1 (평소에는 1) · move: 한 칸 넘어가는 중
    const width = 390,
      height = 844,
      count = 8; // 보이는 자리 8칸 (앞 3 + 뒤 5)
    const step = 36; // 원본은 카드 10장(36°). 8장이면 45°라 양옆 카드가 화면 밖으로 나가서 원본 간격 유지
    const radius = clamp(width * 0.78, 270, 350),
      depth = clamp(width * 0.5, 155, 220),
      rearDrop = clamp(height * 0.25, 165, 238);
    const rearShelfTop = clamp(height * 0.515 + 34, 384, 514),
      rearShelfDrop = clamp(height * 0.047, 32, 44);
    const poseOf = (slot) => {
      const absSlot = Math.abs(slot);
      const angle = slot * step,
        radians = (angle * Math.PI) / 180,
        frontness = Math.cos(radians);
      const z = (frontness - 1) * depth,
        rearRatio = (1 - frontness) / 2,
        depthRatio = (frontness + 1) / 2;
      const rearCenter = absSlot >= count / 2;
      const rearGap = rearCenter ? 0 : Math.sign(slot) * rearRatio * clamp(width * 0.08, 28, 40);
      const frontGap = absSlot > 0 ? Math.sign(slot) * clamp(width * 0.28, 98, 124) * Math.pow(depthRatio, 1.8) : 0;
      const ringX = Math.sin(radians) * radius + frontGap + rearGap; // width=390이라 clamp 값이 이미 원본×.907
      const ringY = rearRatio * rearDrop + absSlot * 5;
      const isRear = absSlot >= 2;
      const rearDepthRatio = isRear ? clamp((absSlot - 2) / (count / 2 - 2), 0, 1) : 0;
      const rearDirection = Math.sign(slot);
      const RS = window.rearScale || 1,
        FS = window.frontScale || 1; // 뒤 카드 / 앞 카드 크기는 서로 따로
      const x = isRear ? 0 : ringX * FS; // 뒤 카드의 자리는 wall()이 정함
      const y = isRear
        ? rearShelfTop + rearDepthRatio * rearShelfDrop + (window.rearShift || 0) - (rearCenter ? 10 : 0)
        : ringY * FS + ((FS - 1) * 352) / 2 + (window.frontShift || 0); // 윗변은 그대로 두고 아래로 커짐
      const rotateY = isRear ? 0 : clamp(-angle * 0.25, -38, 38);
      const scale = isRear ? 1 : clamp(0.7 + depthRatio * 0.3, 0.7, 1);
      const opacity = isRear
        ? 0.76 - rearDepthRatio * 0.08
        : absSlot === 1
          ? 0.82
          : clamp(0.78 + depthRatio * 0.22, 0.78, 1);
      // 가운데 집중: 원본 밝기값(옆 .68 · 뒤 .66) 그대로
      const brightness = isRear
        ? 0.66 - rearDepthRatio * 0.07
        : absSlot === 1
          ? 0.68
          : clamp(0.8 + depthRatio * 0.2, 0.8, 1);
      const contrast = 1;
      const saturation = isRear ? 0.76 - rearDepthRatio * 0.07 : absSlot === 1 ? 0.78 : 1;
      const blur = isRear ? rearDepthRatio * 0.08 : Math.min(rearRatio * 0.18, 0.18);
      const zIndex = 80 + Math.round(frontness * 34) - Math.round(absSlot * 3);
      return {
        x,
        y,
        z: isRear ? 1 : z,
        rotateY,
        skew: 0,
        scale: isRear ? scale : scale * FS,
        opacity,
        zIndex,
        brightness,
        contrast,
        saturation,
        blur,
        ...(absSlot === 1 && { y: y + ARC.down, skew: slot * ARC.skew }),
        w: isRear ? 78 * RS : 256,
        h: isRear ? 114.3 * RS : 352, // 뒤 카드는 가운데 카드의 크기
        isRear,
      };
    };
    const apply = (card, p, on, u) => {
      // 상자 크기는 정수로, 나머지 소수점은 배율로 → 움직일 때 1px씩 떨리지 않음
      const st = card.style;
      st.zIndex = String(Math.round(p.zIndex));
      if (p.isRear) st.opacity = String(p.opacity * wall(card, u, at[2].h, at[2].y));
      else {
        const W = moving ? Math.round(p.w) : p.w,
          H = moving ? Math.round(p.h) : p.h,
          sx = p.w / W,
          sy = p.h / H,
          y = p.y - (H - p.h) / 2;
        st.opacity = String(p.opacity);
        st.width = W === 256 ? '' : W + 'px';
        st.height = H === 352 ? '' : H + 'px';
        // 모서리: 카드마다 다른 배율(크기 × 원근)을 되돌려 화면에서는 모두 8px
        st.setProperty('--r', (ROUND / ((DECKZ * p.scale * sx * 835) / (835 - p.z))).toFixed(2) + 'px');
        st.transformOrigin = '';
        st.transform = `translateX(-50%) translate3d(${p.x}px, ${y}px, ${p.z}px) rotateY(${p.rotateY}deg) skewY(${p.skew}deg) scale(${p.scale * sx}, ${p.scale * sy})`;
      }
      st.filter = `brightness(${p.brightness}) contrast(${p.contrast}) saturate(${p.saturation}) blur(${p.blur + haze}px)`;
      card.classList.toggle('is-rear', p.isRear);
      // 층은 카드가 화면 밖에 있을 때만 바꿈 → 보이는 동안 앞뒤가 갑자기 뒤집히지 않음
      if (card.hop || Math.abs(p.x) > 330 || el < FLOW[0] + 0.1 || !moving) {
        const layer = p.isRear ? pring : pringFront; // 항상 큰 카드 > 트로피 > 작은 카드
        if (card.parentNode !== layer) layer.append(card);
      }
      card.classList.toggle('is-active', on);
    };
    const at = SEAT_SLOT.map((slot) => (slot === null ? null : poseOf(slot))),
      moving = flow < 1 || !!move;
    const beside = (p, dx) => ({ ...p, x: p.x + dx });
    const big = at[7].x - at[8].x + 24;
    at[6] = beside(at[7], big); // 오른쪽 밖: 작은 채로 나감 → 다 커진 상태로 대기
    at[5] = { ...at[4], x: at[6].x };
    at[10] = beside(at[9], -big);
    at[11] = { ...at[0], x: at[10].x }; // 왼쪽 밖
    // 자리 사이를 꺾임 없는 곡선으로 이음 (자리에 닿을 때 속도가 튀지 않고, 자리 값을 넘어서지도 않음)
    const slope = (k, i) => {
      const a = at[i][k] - at[mod12(i - 1)][k],
        b = at[mod12(i + 1)][k] - at[i][k];
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
    const poseAt = (u) => {
      const lo = Math.floor(u),
        f = u - lo,
        hi = mod12(lo + 1),
        A = at[lo],
        B = at[hi],
        p = {},
        f2 = f * f,
        f3 = f2 * f;
      for (const k in A)
        p[k] =
          k === 'isRear'
            ? (f < 0.5 ? A : B).isRear
            : (2 * f3 - 3 * f2 + 1) * A[k] +
              (f3 - 2 * f2 + f) * slope(k, lo) +
              (3 * f2 - 2 * f3) * B[k] +
              (f3 - f2) * slope(k, hi);
      return p;
    };
    const [turns, cb] = pace.ring,
      ca = 1,
      left = Math.pow(1 - flow, cb) * turns; // 등장 때 남은 칸 수: 이미 돌고 있던 고리가 길게 감속하며 제자리에 멈춤
    // 잔상: 지금 속도(초당 칸 수)에 비례해 살짝 흐려졌다가, 멈추면 0
    const rate = !moving
      ? 0
      : move
        ? move.rate
        : (cb * Math.pow(1 - Math.pow(flow, ca), cb - 1) * ca * Math.pow(Math.max(flow, 0.001), ca - 1) * turns) /
          (FLOW[1] - FLOW[0]);
    const haze = pace.blur * Math.min(1.5, Math.max(0, rate - 1) * 0.11);
    PC.forEach((card, i) => {
      const seat = seatOf(i, pst.active);
      showPic(card, i, 8 - i + pst.total - (move ? move.by * (1 - move.t) : moving ? left : 0));
      if (!moving) return apply(card, at[seat], seat === 8, seat);
      if (move) {
        const u = mod12(move.from[i] + move.by * move.t);
        return apply(card, poseAt(u), move.t > 0.5 ? seat === 8 : move.from[i] === 8, u);
      }
      // 등장: 어둠 속에서 돌던 고리에 불이 들어옴 (뒤 작은 카드 먼저 → 앞 큰 카드). 트로피가 앞을 지나는 동안 큰 카드는 조금 어둡게
      const u = mod12(seat - left),
        p = poseAt(u);
      p.opacity *= p.isRear ? smooth(rg(el, FLOW[0] + 0.04, FLOW[0] + 0.3)) : smooth(rg(el, FLOW[0], FLOW[0] + 0.06));
      if (!p.isRear) {
        // 옆 카드는 원래 조금 투명함 → 트로피가 뒤를 지나는 동안에는 투명도 대신 밝기로 낮춰 비치지 않게 함
        const solid = smooth(rg(el, FLOW[0], FLOW[0] + 0.06)) * (1 - smooth(rg(el, LAND, LAND + 0.25))),
          o = p.opacity;
        p.opacity = o + (1 - o) * solid;
        p.brightness *= o + (1 - o) * (1 - solid);
      }
      apply(card, p, left < 0.5 && seat === 8, u);
    });
  }
  function pGo(next, done) {
    if (pst.moving) return;
    const n = PC.length,
      to = (next + n) % n;
    if (to === pst.active) return;
    // 모든 카드가 같은 방향으로 길을 따라 이동. 앞뒤가 바뀌는 카드는 화면 밖 칸을 거치며 크기가 바뀜
    const by = ringSlot(to, pst.active, n),
      from = PC.map((_, i) => seatOf(i, pst.active)); // by: 몇 칸 돌지 (짧은 쪽으로)
    pst.moving = true;
    pst.active = to;
    pst.total += by;
    const end = () => {
      pRender();
      void phero.offsetWidth;
      phero.classList.remove('is-turning');
      pst.moving = false;
      done?.();
      if (pst.want !== null) pShow(pst.want); // 넘어가는 중에 누른 카드
    };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return end();
    phero.classList.add('is-turning');
    const began = performance.now(),
      dur = (pace.turn + pace.turn * 0.22 * (Math.abs(by) - 1)) / CARD_PACE.speed;
    const turn = (now) => {
      const t = clamp((now - began) / dur);
      if (t >= 1 || !pst.lit) return end();
      const [a, b] = pace.curve,
        k = 1 - Math.pow(t, a);
      pRender(1, {
        from,
        by,
        t: 1 - Math.pow(k, b),
        rate: ((Math.abs(by) * b * Math.pow(k, b - 1) * a * Math.pow(Math.max(t, 0.001), a - 1)) / dur) * 1000,
      });
      requestAnimationFrame(turn);
    };
    requestAnimationFrame(turn);
  }
  // 누른 사진이 상단 가운데로 오게 함. 카드는 화면 밖에서 사진을 바꿔 끼우므로(showPic), 카드가 아니라 사진 순서로 몇 칸 돌지 정함
  function pShow(pic) {
    pst.want = pst.moving ? pic : null;
    if (pst.moving) return;
    const front = PC[pst.active].pic,
      N = SRC.length,
      ahead = (pic - front + N) % N;
    if (!ahead) return pAuto(true);
    pAuto(false);
    pGo(pst.active + (ahead > N / 2 ? ahead - N : ahead), () => pAuto(pst.lit)); // 도착한 뒤부터 다시 1.8초를 셈
  }
  function pAuto(on) {
    clearInterval(pst.timer);
    if (on && !matchMedia('(prefers-reduced-motion:reduce)').matches)
      pst.timer = setInterval(() => pGo(pst.active + 1), CARD_PACE.every);
  }
  // 가운데 포스터를 누르면 그 경기 영상으로. 워치 화면은 바깥 앱에 있어서 신호를 보냄 (Home.jsx)
  function pOpen(pic) {
    const key = SRC[pic];
    if (ON_YOUTUBE[key]) window.open(ON_YOUTUBE[key], '_blank', 'noopener');
    else parent.postMessage({ type: 'penta-home', action: 'highlight', poster: key.slice(3) }, location.origin);
  }
  // 스와이프: 40px 넘게 밀면 한 칸 (세로는 페이지 스크롤)
  let pX = null,
    pY = 0,
    pDrag = false; // 밀고 나서 손을 뗀 것은 누른 것으로 치지 않음
  phero.addEventListener('pointerdown', (e) => {
    pX = e.clientX;
    pY = e.clientY;
  });
  addEventListener('pointerup', (e) => {
    if (pX === null) return;
    const dx = e.clientX - pX,
      dy = e.clientY - pY;
    pX = null;
    pDrag = Math.hypot(dx, dy) > 10;
    if (pst.lit && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      pGo(pst.active + (dx < 0 ? 1 : -1));
      pAuto(true);
    }
  });
  PC.forEach((c) =>
    c.addEventListener('click', () => {
      if (pDrag) return;
      if (!c.classList.contains('is-active')) pShow(c.pic);
      else if (pst.lit) pOpen(c.pic);
    }),
  );
  pRender();
  // 스크롤 잠금: 카드 링이 다 펼쳐질 때까지(1.4초) 아래로 가는 입력만 막음 — 위로는 자유
  sc.addEventListener(
    'scroll',
    () => {
      if (lockTop !== null && sc.scrollTop > lockTop) sc.scrollTop = lockTop;
    },
    { passive: true },
  );
  sc.addEventListener(
    'wheel',
    (e) => {
      if (lockTop !== null && e.deltaY > 0) e.preventDefault();
    },
    { passive: false },
  );
  let lockY = 0;
  sc.addEventListener(
    'touchstart',
    (e) => {
      lockY = e.touches[0].clientY;
    },
    { passive: true },
  );
  sc.addEventListener(
    'touchmove',
    (e) => {
      if (lockTop !== null && e.touches[0].clientY < lockY) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (lockTop !== null && ['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key) && !e.target.closest?.('input,button')) e.preventDefault();
  });

  let W = 390,
    H = 844,
    k = 1,
    lastRing = performance.now();
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const stage = $('stage'),
    board = $('scr');
  let lastNow = performance.now(),
    travel = 0,
    lastTravel = -1;
  // 객석의 원점은 원본 사진의 y=1600. 가까운 인물은 실제 윤곽을 따라
  // 단면을 쌓고, 머리·어깨·팔의 둥근 표면에 처음 시점의 색을 투영한다.
  function spectatorMesh() {
    const points = [],
      faces = [];
    function body(profile, distance, radius, atlas = 0) {
      const slices = 24;
      let last = -1;
      function row(y, left, right) {
        const start = points.length / 5;
        for (let i = 0; i <= slices; i++) {
          const angle = (Math.PI * i) / slices,
            x = left + (right - left) * (0.5 - 0.5 * Math.cos(angle));
          const bulge = Math.sin(angle) ** 2 * Math.min(1, (right - left) / 215);
          const d = distance - radius * bulge;
          points.push(x, y, d, atlas, atlas ? 1 : Math.min(1, i / 2, (slices - i) / 2));
          if (i && last >= 0) faces.push(last + i - 1, last + i, start + i - 1, start + i - 1, last + i, start + i);
        }
        last = start;
      }
      row(...profile[0]);
      for (let i = 1; i < profile.length; i++) {
        const a = profile[i - 1],
          b = profile[i],
          steps = Math.ceil((b[0] - a[0]) / 14);
        for (let n = 1; n <= steps; n++) row(...a.map((v, j) => v + ((b[j] - v) * n) / steps));
      }
    }
    // 가려졌던 선수석, 뒤쪽 관람석과 중간 열
    body(
      [
        [0, 0, 1530],
        [1120, 0, 1530],
      ],
      1.23,
      0,
      1,
    );
    body(
      [
        [372, 0, 1530],
        [1120, 0, 1530],
      ],
      1.16,
      0,
      2,
    );
    body(
      [
        [420, 0, 1530],
        [1120, 0, 1530],
      ],
      0.85,
      0,
      3,
    );
    // 중간 열의 팔과 뒷모습
    body(
      [
        [394, 461, 474],
        [404, 440, 486],
        [423, 438, 484],
        [467, 422, 472],
        [537, 391, 448],
        [566, 373, 425],
        [660, 382, 422],
        [730, 407, 436],
        [770, 426, 430],
      ],
      0.67,
      0.022,
    );
    body(
      [
        [430, 510, 524],
        [438, 493, 539],
        [469, 497, 551],
        [506, 527, 569],
        [557, 551, 596],
        [610, 570, 620],
        [669, 548, 624],
        [761, 542, 599],
        [1120, 486, 615],
      ],
      0.64,
      0.019,
    );
    body(
      [
        [531, 484, 503],
        [543, 457, 529],
        [568, 436, 547],
        [605, 431, 559],
        [650, 441, 535],
        [680, 463, 522],
        [698, 429, 540],
        [731, 420, 574],
        [777, 458, 560],
        [852, 493, 548],
        [910, 525, 530],
      ],
      0.63,
      0.031,
    );
    body(
      [
        [532, 1014, 1040],
        [543, 991, 1050],
        [584, 975, 1058],
        [635, 990, 1066],
        [686, 1008, 1062],
        [712, 957, 1078],
        [795, 920, 1083],
        [1120, 915, 1090],
      ],
      0.61,
      0.034,
    );
    // 왼쪽 관객과 손목 밴드
    body(
      [
        [420, 57, 102],
        [437, 0, 158],
        [473, 0, 191],
        [542, 0, 209],
        [618, 0, 201],
        [699, 0, 176],
        [738, 0, 165],
        [790, 0, 155],
        [817, 0, 287],
        [838, 0, 410],
        [857, 0, 413],
        [938, 0, 431],
        [1120, 0, 393],
      ],
      0.46,
      0.031,
    );
    body(
      [
        [317, 220, 226],
        [349, 210, 221],
        [378, 197, 239],
        [403, 180, 272],
        [429, 172, 288],
        [466, 204, 294],
        [509, 217, 287],
        [554, 231, 294],
        [601, 250, 319],
        [628, 251, 342],
        [679, 268, 337],
        [725, 294, 369],
        [820, 316, 429],
        [861, 307, 438],
        [920, 286, 417],
        [1018, 254, 400],
        [1120, 232, 376],
      ],
      0.43,
      0.018,
    );
    // 오른쪽 관객의 손과 팔
    body(
      [
        [420, 1480, 1530],
        [463, 1416, 1530],
        [523, 1396, 1530],
        [660, 1401, 1530],
        [746, 1355, 1530],
        [815, 1162, 1530],
        [925, 1067, 1530],
        [1120, 1030, 1530],
      ],
      0.475,
      0.027,
    );
    body(
      [
        [181, 1262, 1306],
        [188, 1243, 1322],
        [208, 1235, 1321],
        [236, 1239, 1340],
        [252, 1236, 1310],
        [305, 1228, 1324],
        [352, 1218, 1346],
        [377, 1195, 1357],
        [403, 1188, 1379],
        [430, 1174, 1385],
        [455, 1157, 1292],
        [488, 1139, 1234],
        [556, 1105, 1220],
        [628, 1081, 1193],
        [690, 1085, 1189],
        [755, 1094, 1220],
        [831, 1112, 1295],
        [932, 1112, 1360],
        [1120, 1113, 1400],
      ],
      0.44,
      0.018,
    );
    // 바로 앞 관객의 등, 목, 뒤통수
    body(
      [
        [716, 683, 808],
        [794, 652, 844],
        [857, 643, 849],
        [875, 617, 870],
        [887, 544, 963],
        [905, 474, 1030],
        [938, 430, 1064],
        [996, 397, 1086],
        [1120, 372, 1116],
      ],
      0.428,
      0.016,
    );
    body(
      [
        [423, 723, 772],
        [431, 697, 798],
        [450, 672, 825],
        [478, 645, 852],
        [512, 622, 871],
        [557, 609, 881],
        [604, 607, 886],
        [668, 612, 884],
        [720, 626, 873],
        [770, 646, 852],
        [803, 686, 818],
        [822, 747, 767],
      ],
      0.421,
      0.015,
    );
    return { vertices: new Float32Array(points), indices: new Uint16Array(faces) };
  }

  function crowdAtlas(arena, fans) {
    const W = 1530,
      H = 1120;
    function sheet() {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c.getContext('2d');
    }
    const src = sheet(),
      back = sheet(),
      seats = sheet(),
      near = sheet();
    src.drawImage(arena, 0, -1600);
    src.drawImage(fans, 0, 100);
    const pic = src.canvas;
    // 팔 뒤로 드러나는 부스와 무대 가장자리는 반대편의 같은 높이에서 가져온다.
    back.drawImage(arena, 0, -1600);
    back.save();
    back.translate(W, 0);
    back.scale(-1, 1);
    back.drawImage(arena, 171, 1766, 147, 147, 171, 166, 147, 147);
    back.restore();
    back.fillStyle = '#070307';
    back.fillRect(0, 372, W, H - 372);
    back.drawImage(arena, 340, 1905, 150, 67, 180, 305, 135, 67);
    back.drawImage(arena, 1030, 1911, 140, 61, 1190, 311, 207, 61);
    const shadow = back.createLinearGradient(0, 320, 0, 419);
    shadow.addColorStop(0, 'rgba(8,2,6,0)');
    shadow.addColorStop(1, '#080206');
    back.fillStyle = shadow;
    back.fillRect(0, 320, W, 100);
    // 같은 사진의 다른 열에서 보이는 뒷모습과 좌석으로 빈 곳을 채운다.
    const samples = [
      [862, 378, 46, 62],
      [954, 377, 43, 63],
      [610, 379, 40, 46],
      [909, 378, 40, 57],
      [1049, 394, 43, 61],
      [523, 386, 37, 44],
      [1031, 379, 36, 44],
      [356, 478, 51, 62],
      [1132, 435, 38, 46],
      [591, 441, 32, 41],
      [1098, 395, 29, 41],
    ];
    function seated(g, x, y, width, n) {
      const [sx, sy, w, h] = samples[n % samples.length];
      g.save();
      g.translate(x, y);
      g.scale(((n % 3 === 1 ? -1 : 1) * width) / w, width / w);
      g.beginPath();
      g.ellipse(0, w * 0.29, w * 0.25, w * 0.31, 0, 0, Math.PI * 2);
      g.ellipse(0, w * 0.99, w * 0.48, w * 0.5, 0, 0, Math.PI * 2);
      g.clip();
      g.drawImage(pic, sx - w / 2, sy, w, h, -w / 2, 0, w, h);
      g.restore();
    }
    function row(g, y, step, offset, seed) {
      for (let i = 0, x = offset; x < W + step; i++, x += step) {
        g.save();
        g.translate(0, step * (0.065 * Math.sin(i * 41.3) - 0.34 * ((x - W / 2) / (W / 2)) ** 2));
        const n = Math.floor(301 * Math.abs(Math.sin(i * 12.71 + seed * 5.8)));
        g.globalAlpha = 0.36 + (0.59 * (n % 17)) / 16;
        g.fillStyle = '#0c050a';
        g.beginPath();
        g.roundRect(x - step * 0.55, y + step * 0.53, step * 1.12, step * 2, step * 0.28);
        g.fill();
        if (n % 9) seated(g, x + ((n % 5) - 2) * step * 0.027, y + (n % 13) - 6, step * (0.84 + 0.028 * (n % 6)), n);
        g.globalAlpha = 1;
        g.fillStyle = '#080508';
        g.strokeStyle = '#2a0c15';
        g.lineWidth = 1.3;
        g.beginPath();
        g.roundRect(x - step * 0.49, y + step * 0.96, step * 0.98, step * 0.98, step * 0.21);
        g.fill();
        g.stroke();
        g.restore();
      }
    }
    seats.drawImage(pic, 0, 372, W, 145, 0, 372, W, 145);
    seats.drawImage(pic, 845, 378, 274, 90, 148, 373, 244, 90);
    seats.drawImage(pic, 853, 378, 299, 91, 1142, 378, 250, 91);
    seats.fillStyle = '#080406';
    seats.fillRect(0, 448, W, H - 448);
    seats.fillRect(650, 422, 184, 36);
    seats.drawImage(pic, 861, 442, 157, 39, 669, 423, 158, 32);
    seats.drawImage(pic, 1015, 376, 85, 59, 433, 379, 65, 60);
    seats.drawImage(pic, 896, 456, 117, 31, 428, 436, 92, 23);
    row(seats, 424, 50, 0, 3);
    row(seats, 472, 60, 26, 5);
    row(seats, 535, 74, 0, 1);
    row(seats, 615, 91, 42, 2);
    row(seats, 712, 120, 10, 6);
    // 중앙 통로를 가리고 있던 머리 뒤의 좌석
    near.fillStyle = '#080307';
    near.fillRect(0, 558, W, H - 558);
    row(near, 521, 81, 38, 7);
    row(near, 601, 107, 0, 4);
    row(near, 704, 142, 72, 8);
    seats.globalCompositeOperation = 'destination-in';
    const edge = seats.createLinearGradient(0, 372, 0, 402);
    edge.addColorStop(0, 'transparent');
    edge.addColorStop(1, 'black');
    seats.fillStyle = edge;
    seats.fillRect(0, 0, W, H);
    const fade = near.createLinearGradient(0, 510, 0, 820);
    fade.addColorStop(0, '#06030662');
    fade.addColorStop(1, '#030103fa');
    near.fillStyle = fade;
    near.fillRect(0, 510, W, 610);
    const shade = src.createLinearGradient(0, 673, 0, 886);
    shade.addColorStop(0, 'transparent');
    shade.addColorStop(1, '#040204c0');
    src.fillStyle = shade;
    src.fillRect(0, 710, W, 410);
    const result = document.createElement('canvas');
    result.width = W * 2;
    result.height = H * 2;
    const g = result.getContext('2d');
    [src, back, seats, near].forEach((tile, i) => g.drawImage(tile.canvas, (i % 2) * W, Math.floor(i / 2) * H));
    return result;
  }

  function projectCrowd(mesh, z, cx, cy, k, output) {
    // 상승하면서 앞줄을 넘는다. 무대 기준으로 보정해 건물의 직선은 고정한다.
    const lift = 810 * z;
    const fixed = lift / (1.23 - z);
    const a = mesh.vertices;
    for (let i = 0; i < a.length; i += 5) {
      const d = a[i + 2],
        remaining = Math.max(0.04, d - z);
      output[i] = cx + (k * (a[i] - 766) * d) / remaining;
      output[i + 1] = cy + k * (((a[i + 1] + 353) * d + lift) / remaining - fixed);
      output[i + 2] = (a[i] + 1530 * (a[i + 3] % 2)) / 3060;
      output[i + 3] = (a[i + 1] + 1120 * Math.floor(a[i + 3] / 2)) / 2240;
      output[i + 4] = a[i + 4];
    }
  }

  // WebGL이 꺼진 환경에서도 같은 단면과 카메라 좌표를 사용한다.
  function softwareAudience(canvas) {
    const g = canvas.getContext('2d');
    if (!g) return null;
    const mesh = spectatorMesh(),
      p = new Float32Array(mesh.vertices.length),
      indices = mesh.indices;
    let texture, frame;
    return {
      software: true,
      upload(sheet) {
        texture = sheet.getContext('2d').getImageData(0, 0, 3060, 2240).data;
      },
      draw(z, cx, cy, k, width, height) {
        const w = canvas.width,
          h = canvas.height,
          scale = w / width;
        if (!frame || w !== frame.width || h !== frame.height) frame = g.createImageData(w, h);
        const pixels = frame.data;
        pixels.fill(0);
        projectCrowd(mesh, z, cx * scale, cy * scale, k * scale, p);
        for (let i = 0; i < indices.length; i += 3) {
          const a = 5 * indices[i],
            b = 5 * indices[i + 1],
            c = 5 * indices[i + 2];
          const x0 = p[a],
            y0 = p[a + 1];
          const dx = p[b] - x0,
            dy = p[b + 1] - y0,
            ex = p[c] - x0,
            ey = p[c + 1] - y0;
          const det = dx * ey - dy * ex;
          if (!det) continue;
          const top = Math.max(0, Math.floor(Math.min(y0, y0 + dy, y0 + ey)));
          const bottom = Math.min(h, Math.ceil(Math.max(y0, y0 + dy, y0 + ey)));
          const left = Math.max(0, Math.floor(Math.min(x0, x0 + dx, x0 + ex)));
          const right = Math.min(w, Math.ceil(Math.max(x0, x0 + dx, x0 + ex)));
          for (let y = top; y < bottom; y++)
            for (let x = left; x < right; x++) {
              const u = ((x + 0.5 - x0) * ey - (y + 0.5 - y0) * ex) / det;
              const v = ((y + 0.5 - y0) * dx - (x + 0.5 - x0) * dy) / det,
                m = 1 - u - v;
              if (u < 0 || v < 0 || m < 0) continue;
              const tx = Math.floor((p[a + 2] * m + p[b + 2] * u + p[c + 2] * v) * 3060);
              const ty = Math.floor((p[a + 3] * m + p[b + 3] * u + p[c + 3] * v) * 2240);
              const src = 4 * (ty * 3060 + tx),
                dst = 4 * (y * w + x);
              const alpha = ((p[a + 4] * m + p[b + 4] * u + p[c + 4] * v) * texture[src + 3]) / 255;
              if (!alpha) continue;
              for (let q = 0; q < 3; q++) pixels[dst + q] += (texture[src + q] - pixels[dst + q]) * alpha;
              pixels[dst + 3] = 255;
            }
        }
        g.putImageData(frame, 0, 0);
      },
    };
  }

  function audienceRenderer(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, premultipliedAlpha: true });
    if (!gl) return softwareAudience(canvas);
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3060) return null;
    const program = gl.createProgram();
    function shader(kind, code) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    shader(
      gl.VERTEX_SHADER,
      `
    attribute vec2 pos;
    attribute vec3 sampleAt;
    uniform vec2 resolution;
    varying highp vec3 tex;
    void main(){
      gl_Position=vec4((pos/resolution-.5)*vec2(2.,-2.),0.,1.);
      tex=sampleAt;
    }`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
    precision highp float;
    uniform sampler2D atlas;
    varying highp vec3 tex;
    void main(){gl_FragColor=texture2D(atlas,tex.xy)*tex.z;}`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const mesh = spectatorMesh(),
      vertices = new Float32Array(mesh.vertices.length);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [name, size, offset] of [
      ['pos', 2, 0],
      ['sampleAt', 3, 8],
    ]) {
      const attr = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 20, offset);
    }
    const resolution = gl.getUniformLocation(program, 'resolution');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return {
      upload(atlas) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
        if (gl.getError() !== gl.NO_ERROR) throw Error('객석 텍스처 로드 실패');
      },
      draw(z, cx, cy, k, width, height) {
        projectCrowd(mesh, z, cx, cy, k, vertices);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(resolution, width, height);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
        gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
      },
    };
  }
  const crowdLayer = $('crowd'),
    photo = $('arenaImg'),
    fanPhoto = $('crowdImg');
  let audience = null,
    ready = false;
  function prepareAudience() {
    if (![photo, fanPhoto].every((im) => im.complete && im.naturalWidth)) return;
    ready = false;
    try {
      audience ??= audienceRenderer(crowdLayer);
      if (audience) {
        audience.upload(crowdAtlas(photo, fanPhoto));
        if (audience.software) size();
        ready = true;
      }
    } catch (err) {
      console.warn(err);
    }
    lastTravel = -1;
  }
  for (const im of [photo, fanPhoto]) im.addEventListener('load', prepareAudience);
  crowdLayer.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    ready = false;
    audience = null;
    lastTravel = -1;
  });
  crowdLayer.addEventListener('webglcontextrestored', prepareAudience);
  prepareAudience();

  function size() {
    W = sc.clientWidth;
    H = sc.clientHeight;
    k = Math.max(W / IW, H / IH);
    sticky.style.height = H + 'px';
    const density = Math.min(devicePixelRatio || 1, audience?.software ? 1.25 : 2.5);
    crowdLayer.width = Math.round(W * density);
    crowdLayer.height = Math.round(H * 0.6 * density);
    lastTravel = -1;
  }

  const smooth = (t) => t * t * (3 - 2 * t);
  function moveCamera(t) {
    if (t === lastTravel) return;
    lastTravel = t;
    const end = Math.min((526 * k) / H, (952 * k) / W);
    const z = (1 - end * 0.82) * (t + 0.075 * Math.sin(Math.PI * t));

    // 같은 소실점을 따라 직진한다. 각 평면에는 이동과 균일 확대만 적용한다.
    const bx = (F.x - IW / 2) * (1 - t),
      by = (F.y - IH / 2) * (1 - t);
    const cx = W / 2 + k * bx,
      cy = H / 2 + k * by;
    function plane(el, left, top, dist) {
      const scale = (k * dist) / (dist - z);
      const px = cx + (left - F.x) * scale,
        py = cy + (top - F.y) * scale;
      el.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) scale(' + scale + ')';
    }
    // 건물은 곧게 유지하고 앞사람을 지나갈 때만 객석을 그린다.
    plane(stage, 0, 0, 1.23);
    plane(board, F.x - 483, F.y - 270, 1);
    const visible = ready && cy + (515 * k * 1.23) / (1.23 - z) < H;
    crowdLayer.hidden = !visible;
    if (visible) audience.draw(z, cx, cy - H * 0.4, k, W, H * 0.6);

    // 카드가 전광판의 경계를 지나며 전체 화면에 정착한다.
    const scale = Math.min(1, end / (1 - z));
    scene.style.transform = 'translate3d(' + bx * k + 'px,' + by * k + 'px,0) scale(' + scale + ')';
    scene.style.opacity = smooth(rg(t, 0.61, 0.84));
  }

  // attachEdgeGlow(document.querySelector('.phone')) returns a reusable trigger.
  function attachEdgeGlow(host) {
    const light = document.createElement('div');
    light.className = 'edge-light';
    light.setAttribute('aria-hidden', 'true');
    light.innerHTML = '<i class="rim"></i><i class="trail"></i><i class="pool"></i><i class="wave"></i>';
    host.append(light);
    light.addEventListener('animationend', (e) => {
      if (e.animationName === 'edgeFade') light.classList.remove('play');
    });
    return (colors = []) => {
      ['--ice', '--tide', '--sky'].forEach((key, i) => light.style.setProperty(key, colors[i] || ''));
      light.classList.remove('play');
      void light.offsetWidth;
      light.classList.add('play');
    };
  }

  const flash = attachEdgeGlow($('phone')),
    rim = $('phone').querySelector('.edge-light');
  let el = -1,
    waitFrom = 0,
    hold = 0,
    staged = false; // el: 스크린에 들어온 뒤 흐른 시간(초). -1이면 아직 밖
  // ── 속도 ── all 전체 × 구간별 배수. 구간이 바뀌는 곳은 부드럽게 이어 붙임. 히어로에 떠 있는 동안은 항상 원래 속도
  const RATE = { all: 1, sweep: 1, back: 1, fall: 1, land: 1, slow: 1, tail: 1 }; // tail: 줄이 사라지는 동안만
  window.slowK = 1;
  const heroRate = (v) => {
    const L = pace.hero[1] * (window.flowNow?.time ?? 1),
      d = (v - pace.hero[0]) / L;
    return lerp(
      RATE.all *
        lerp(
          RATE.sweep,
          RATE.back,
          smooth(rg(d, (window.flowNow?.cut ?? 0.6) - 0.09, (window.flowNow?.cut ?? 0.6) + 0.09)),
        ),
      1,
      smooth(rg(d, 1, 1.25)),
    );
  };
  const fallRate = (v) =>
    RATE.all *
    lerp(1, RATE.tail, smooth(rg(v, 0.48, 0.58)) * (1 - smooth(rg(v, 1.35, 1.45)))) *
    lerp(RATE.fall, RATE.land, smooth(rg(v / LAND, 0.6, 0.85))) *
    lerp(window.flowNow?.fr?.(clamp(v / LAND)) ?? 1, 1, smooth(rg(v / LAND, 1, 1.2)));
  const secondsOf = (rate, a, b) => {
    let t = 0;
    const n = 120,
      h = (b - a) / n;
    for (let i = 0; i < n; i++) t += h / rate(a + (i + 0.5) * h);
    return t;
  };
  let speed = 1,
    diving = false,
    diveV = 0,
    lightOn = false;
  window.lightK = 0; // 빛은 꺼진 채로 시작
  const WAIT_3D = 30000; // 3D 트로피를 기다리는 최대 시간(ms)
  let heroFrom = 0,
    landOnly = false,
    fel = -1,
    dir = 0,
    anchor = null,
    autoFall = 0; // fel: 하강이 시작된 뒤 흐른 시간 · dir: 1 내려감, -1 되돌아감 · anchor: 히어로가 멈춘 스크롤 위치 · autoFall: 미리보기용 자동 시작 시각
  function stopLight() {
    rim.classList.remove('play');
  }
  // ── 시작 ── fromBlack: 검은 화면에서 확대 → 히어로를 재생하는 중(처음 등장). 아니면 히어로가 바로 보임 · fade: 위로 올려 화면이 바뀌는 중(초). OUT 동안 어두워지고 IN 동안 나타남
  let fromBlack = false,
    fade = -1,
    faded = false;
  const OUT = 0.12,
    IN = 0.2,
    DARK = 250,
    RISE = 0.45,
    restAt = () => pace.hero[0] + pace.hero[1] * (window.flowNow?.time ?? 1); // DARK: 검은 화면으로 머무는 시간(ms) · RISE: 트로피가 어둠에서 나타나는 시간(초)
  const endFade = () => {
    fade = -1;
    faded = false;
    phero.style.opacity = '';
    phero.classList.remove('is-cut');
  };
  sc.addEventListener(
    'scroll',
    () => {
      if (sc.scrollTop > hero.offsetHeight - H) stopLight();
    },
    { passive: true },
  );
  const lightDuration = parseFloat(getComputedStyle(rim).getPropertyValue('--edge-time'));

  let frameEnd = () => {};
  function frame(now) {
    frameRun(now);
    frameEnd();
  }
  function frameRun(now) {
    if ($('panel').childElementCount || sc.scrollTop >= hero.offsetHeight) {
      stopLight();
      requestAnimationFrame(frame);
      return;
    }
    const max = hero.offsetHeight - H,
      lead = max / 1.5,
      p = clamp((sc.scrollTop + lead) / (max + lead));
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const dtS = Math.min(0.05, (now - lastRing) / 1000),
      dtR = Math.min(0.2, Math.max(0, (now - lastRing) / 1000)); // dtR: 실제로 흐른 시간. 느린 기기에서는 화면을 건너뛰더라도 재생 속도는 그대로
    const reduced = motion.matches;
    const raw = 1;
    // 일정 깊이를 넘으면 스크린이 카메라를 끌어당김: 점점 빨라지며 안으로 빨려 들어감 (위로 충분히 되돌리면 풀림)
    if (!diving && raw > pace.dive && raw >= travel - 0.02 && !reduced) {
      diving = true;
      diveV = 0.7;
    }
    if (raw < Math.min(0.5, pace.dive - 0.1)) diving = false;
    const target = diving || fel >= 0 || (el >= 0 && !reduced && raw > 0.86) ? 1 : raw;
    if (diving && travel < 1) {
      diveV += 8 * dt * speed;
      travel = Math.min(1, travel + diveV * dt * speed);
    } else travel += (target - travel) * (1 - Math.exp(-dt / 0.085));
    if (Math.abs(target - travel) < 0.0001 || reduced) travel = target;
    moveCamera(reduced ? (travel < 0.8 ? 0 : 1) : travel);
    $('arena').style.opacity = reduced ? 1 - smooth(rg(travel, 0.55, 0.8)) : 1;
    // 전광판 안으로 다 들어가면(travel 99%) 외곽 빛 → 카드 링. 다시 위로 나가면(85% 미만) 처음 상태로
    const cup = window.trophy3d;
    if (window.flowLight) {
      const F = window.flowLight,
        was = F.k + F.m;
      F.k = F.on ? Math.min(1, F.k + dtS / 0.45) : Math.max(0, F.k - dtS / 0.45);
      F.m = Math.min(1, F.m + dtS / 0.45);
      if (F.k + F.m !== was && fel >= LAND) cup?.relight?.();
    } // 하이라이트에 멈춰 있을 때 조명을 바꾸면 다시 그림
    if (window.lightK !== +lightOn)
      window.lightK = lightOn ? Math.min(1, window.lightK + dtS / 0.45) : Math.max(0, window.lightK - dtS / 0.45);
    if (travel < 0.85) {
      el = -1;
      fel = -1;
      dir = 0;
      waitFrom = 0;
      stopLight();
    }
    if (el >= 0) el += dtR * heroRate(el);
    else if (travel >= 0.93 && now >= hold) {
      // 다 멈추기 전에 시작 → 카메라의 전진이 트로피로 이어짐
      waitFrom ||= now;
      if (reduced || sc.scrollTop > max) {
        el = 99;
        fromBlack = false;
        endFade();
      } // 움직임 줄이기 · 이미 지나친 경우: 완성 상태로
      else if (cup?.on || now - waitFrom > WAIT_3D) {
        if (fromBlack) el = 0;
        else {
          el = heroFrom || restAt();
          heroFrom = 0;
          fade = OUT;
          faded = true;
        }
      } // 3D가 아직이면 최대 WAIT_3D까지 기다림
    }
    // 히어로: 초근접 훑기가 끝나면 그 자리에 떠 있음 → 70px 넘게 스크롤하면 하강, 다시 올리면 거꾸로
    const heroAt = pace.hero[0],
      heroLen = pace.hero[1] * (window.flowNow?.time ?? 1),
      heroDone = el >= heroAt + window.flowNow.more.open,
      at = sc.scrollTop;
    if (el < 0) anchor = null;
    else if (heroDone && anchor === null) {
      anchor = 0;
      if (autoFall === 1)
        autoFall = now + 900 + (window.flowNow.more.via ? (heroLen - window.flowNow.more.open) * 1000 : 0);
    }
    if (anchor !== null) {
      if (autoFall > 1 && now >= autoFall && fel < 0) {
        autoFall = 0;
        lockTop = null;
        sc.scrollTop = anchor + 100;
        dir = 1;
        fel = landOnly || 0;
        landOnly = false;
        lockTop = anchor + 100;
      } else if (at > anchor + 70 && dir <= 0) {
        dir = 1;
        autoFall = 0;
        if (fel < 0) fel = 0;
        if (reduced || at > max) fel = 99;
        else lockTop = at;
      } else if (at < anchor + 10 && dir > 0 && !autoFall && fade < 0) fade = reduced ? OUT : 0; // 위로 올리면: 거꾸로 재생하지 않고 히어로로 부드럽게 바뀜
    }
    if (fade >= 0) {
      fade += dtR;
      if (fade >= OUT && !faded && mode === 'first' && !reduced)
        goFirst(); // 처음 등장: 올릴 때마다 시작 장면을 다시 재생
      else if (fade >= OUT && !faded) {
        faded = true;
        fel = -1;
        dir = 0;
        el = restAt();
        lockTop = null;
        phero.classList.add('is-cut');
      }
      if (fade >= 0) phero.style.opacity = faded ? smooth(clamp((fade - OUT) / IN)) : 1 - smooth(clamp(fade / OUT));
      if (fade >= OUT + IN || (reduced && faded)) endFade();
    }
    if (fel >= 0) {
      fel += dtR * fallRate(fel) * (dir < 0 ? -1.8 : 1);
      if (fel < 0 || (dir < 0 && fel === 0)) {
        fel = -1;
        dir = 0;
      }
    }
    if (fromBlack) {
      // 어둠에서 나타남
      const u = el < 0 ? 0 : clamp(el / RISE);
      phero.style.opacity = u < 1 ? smooth(u) : '';
      if (u >= 1) phero.classList.remove('is-cut');
      if (heroDone && el >= 0) fromBlack = false;
    }
    const onStage = el >= heroAt;
    const prismMoved = STUDIO.frame(now, el - heroAt, fel, LAND); // 트로피와 연기를 그리기 전에 빛의 자리부터 정함
    if (cup?.on) {
      if (fel >= 0) cup.intro(fel, LAND, el - heroAt, heroLen);
      else if (onStage) cup.hero(el - heroAt, heroLen);
      else if (staged) cup.hero(0, heroLen);
    }
    if (onStage) lights.frame({ t: el - heroAt, fel, land: LAND, now });
    // 하이라이트: 트로피와 단상에 비친 빛도 배경과 함께 서서히 물듦. 앉은 뒤 느리게 도는 동안은 intro가 그리므로, 트로피가 멈춰 있을 때(움직임 줄이기)와 손으로 옮긴 뒤에만 여기서 그림
    const tint = lights.tinting(),
      still = fel >= LAND + 1.3;
    if (cup?.on && still && !cup.coasting && (prismMoved || tint)) cup.draw();
    if (fel >= LAND && HBG.vis) window.heroBg(0, 1, 1, 0); // 하이라이트에서는 히어로 배경이 남지 않음
    if (onStage !== staged) {
      staged = onStage;
      phero.classList.toggle('is-stage', staged);
    }
    const hit =
      fel >= 0 && dir > 0
        ? smooth(
            rg(fel, STAGE + (LAND - STAGE) * pace.cup.touch - 0.14, STAGE + (LAND - STAGE) * pace.cup.touch + 0.1),
          ) *
          Math.exp(-Math.max(0, fel - (STAGE + (LAND - STAGE) * pace.cup.touch) - 0.1) * 2.6) *
          0.8 *
          window.lightK
        : 0;
    phero.style.setProperty('--hit', hit > 0.01 ? hit.toFixed(3) : '0');
    enterT = fel < 0 ? 0 : clamp(fel - DONE, 0, ENTER);
    // 카드: 트로피가 정착한 뒤 뒤 카드 → 상단 카드 순서로 들어옴
    const opening = fel >= FLOW[0] && fel < DONE;
    // 배경 빛: 단계 없이 계속 밝아짐 (하강 .1→.42, 카드가 흐르는 동안 →1)
    if (el >= 0)
      phero.style.setProperty(
        '--glow',
        lerp(
          smooth(rg(fel, FLOW[0], LAND + 0.25)),
          (window.RIG ? 0 : 0.1) +
            0.35 *
              (1 - (1 - (HEROES[HBG.n].L.glow ?? 1)) * (1 - smooth(rg(fel, 0, LAND)))) *
              smooth(rg(el, -0.1, heroAt + heroLen)) +
            0.55 * smooth(rg(fel, FLOW[0], LAND + 0.25)),
          window.lightK * (window.flowNow.more.via ? (window.heroGate ?? 1) : 1),
        ) * (window.RIG ? lerp(1, 0.32, window.lightK * (window.heroGate ?? 1)) : 1).toFixed(3),
      );
    if (opening) {
      phero.classList.add('is-lit', 'is-entering');
      pRender(rg(fel, ...FLOW), null, fel);
    } else if (phero.classList.contains('is-entering')) {
      pRender();
      void phero.offsetWidth;
      phero.classList.remove('is-entering');
    }
    if (((fromBlack && !heroDone) || (dir > 0 && fel < DONE - 0.3 * pace.edge)) && !reduced && sc.scrollTop <= max) {
      if (lockTop === null) lockTop = sc.scrollTop;
    } else lockTop = null;
    const form = enterT / ENTER,
      ui = rg(p, 0.6, 0.78) * rg(form, 0.16, 0.55);
    ringOn = form >= 1;
    const fi = Math.min((now - lastRing) / 16.6667, 2);
    lastRing = now;
    const dragging = md.dragging || td.dragging;
    // 관성 (Etienne 원본): T += E; E *= .94^i → 관성이 잦아들면 같은 방향으로 계속 자동 회전 (0.9초에 걸쳐 부드럽게 가속)
    if (!dragging && Math.abs(E) > 0.02) {
      T0 += E;
      E *= Math.pow(0.94, fi);
      autoK = 0;
      if (E) autoDir = Math.sign(E);
    } else if (!dragging) {
      E = 0;
      autoK = Math.min(1, autoK + dt / 0.9);
      if (ringOn && !reduced) T0 += autoDir * AUTO * dt * autoK * autoK;
    } else autoK = 0;
    // 카드가 다 들어온 뒤부터 CARD_PACE.every(cards.js)마다 자동 회전
    const litNow = enterT > 0;
    if (fel < FLOW[0]) phero.classList.remove('is-lit');
    if (litNow !== pst.lit) {
      pst.lit = litNow;
      if (litNow) phero.classList.add('is-lit');
      pAuto(litNow);
    }
    if (fel < 0 && pst.active && !pst.moving) {
      pst.active = pst.total = 0;
      pRender();
    }

    // UI
    const uiEls = [...$('ui').children];
    uiEls.forEach((el, i) => {
      const u = rg(ui, i * 0.12, 0.5 + i * 0.12);
      el.style.opacity = u;
      el.style.transform = `translateY(${(1 - oc(u)) * 14}px)`;
    });
    $('scene').style.cursor = ringOn ? 'grab' : 'default';

    document.querySelectorAll('#steps li[data-p]').forEach((li, i) => {
      const idx = fel >= 0 ? 2 : el < 0 || fromBlack ? 0 : 1;
      li.classList.toggle('on', i === idx && !document.getElementById('phone').classList.contains('below'));
    });
    markSeg(
      el < 0 ? -1 : fel < 0 ? (el - heroAt < heroLen * 0.5 ? 0 : 1) : fel < LAND * 0.72 ? 2 : fel < LAND + 1 ? 3 : 4,
    );
    requestAnimationFrame(frame);
  }

  // 터치 — Etienne 원본: 5px 넘게 움직이면 가로/세로를 고정, 세로면 페이지 스크롤에 맡김
  const scene = $('scene');
  scene.addEventListener(
    'touchstart',
    (ev) => {
      if (!ringOn || ev.touches.length !== 1) return;
      const t = ev.touches[0];
      Object.assign(td, {
        active: true,
        dragging: false,
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        lastTime: performance.now(),
        locked: null,
      });
    },
    { passive: true },
  );
  scene.addEventListener(
    'touchmove',
    (ev) => {
      if (!td.active) return;
      const t = ev.touches[0],
        n = performance.now();
      const a = Math.abs(t.clientX - td.startX),
        o = Math.abs(t.clientY - td.startY);
      if (!td.locked && (a > HMIN || o > HMIN)) {
        td.locked = a > o ? 'horizontal' : 'vertical';
        if (td.locked === 'vertical') {
          td.active = false;
          return;
        }
        td.dragging = true;
        E = 0;
      }
      if (td.dragging) {
        ev.preventDefault();
        const r = t.clientX - td.lastX,
          i = n - td.lastTime;
        td.lastX = t.clientX;
        td.lastTime = n;
        T0 += r * TOUCH;
        if (i > 0) {
          const e = (r / i) * 16.6667 * TOUCH;
          E = E * 0.3 + e * 0.7;
        }
      }
    },
    { passive: false },
  );
  const tEnd = () => {
    td.active = false;
    td.dragging = false;
    td.locked = null;
  };
  scene.addEventListener('touchend', tEnd, { passive: true });
  scene.addEventListener('touchcancel', tEnd, { passive: true });
  // 마우스 — Etienne 원본: dragSpeed .2로 각도만 옮김. 미리보기용으로 놓을 때 관성을 더함
  scene.addEventListener('mousedown', (ev) => {
    if (!ringOn) return;
    Object.assign(md, {
      active: true,
      dragging: false,
      startX: ev.clientX,
      lastX: ev.clientX,
      lastT: performance.now(),
    });
  });
  addEventListener('mousemove', (ev) => {
    const pr = $('phone').getBoundingClientRect();
    Dm.x = ((ev.clientX - pr.left) / pr.width) * 2 - 1;
    Dm.y = -(((ev.clientY - pr.top) / pr.height) * 2 - 1);
    if (!md.active) return;
    const t = ev.clientX - md.lastX,
      n = Math.abs(ev.clientX - md.startX),
      now2 = performance.now(),
      dt = now2 - md.lastT;
    md.lastX = ev.clientX;
    md.lastT = now2;
    if (!md.dragging && n > HMIN) {
      md.dragging = true;
      E = 0;
    }
    if (md.dragging) {
      T0 += t * DRAG * 2.2;
      if (dt > 0) {
        const e = (t / dt) * 16.6667 * DRAG * 2.2;
        E = E * 0.3 + e * 0.7;
      }
    }
  });
  addEventListener('mouseup', () => {
    md.active = false;
    md.dragging = false;
  });

  // 팀 색(--team, --rgb)은 context/TeamContext.jsx에서 바꿉니다.
  document.querySelectorAll('#steps li[data-p]').forEach((li, i) =>
    li.addEventListener('click', () => {
      if (i) return goHome(i === 2);
      return setMode('first');
      autoFall = 0;
      sc.scrollTo({ top: (hero.offsetHeight - H) * +li.dataset.p, behavior: 'smooth' });
    }),
  );
  // 미리보기: 처음부터 재생 / 안착만 다시 / 천천히
  let tour = 0;
  const stopTour = () => {
    cancelAnimationFrame(tour);
    tour = 0;
  };
  for (const n of ['wheel', 'touchstart', 'pointerdown']) sc.addEventListener(n, stopTour, { passive: true });
  const again = (wait = 700) => {
    diving = false;
    el = -1;
    fel = -1;
    dir = 0;
    anchor = null;
    autoFall = 0;
    waitFrom = 0;
    lockTop = null;
    stopLight();
    hold = performance.now() + wait;
  };
  $('toolsBtn').onclick = (e) => {
    const at = sc.scrollTop / (hero.offsetHeight - H),
      on = document.body.classList.toggle('tools-open');
    size();
    lockTop = null;
    if (at <= 1) sc.scrollTop = at * (hero.offsetHeight - H);
    e.target.textContent = on ? '크기·위치 접기' : '크기·위치 조절';
    e.target.setAttribute('aria-expanded', on);
  };
  const setEdge = () => rim.style.setProperty('--edge-time', (lightDuration * pace.edge) / speed + 's');
  setEdge();
  // ── 기본 흐름 ── 시안 57 그대로
  const FAST = 1.1,
    RISE_AT = 1.05,
    realTime = (v, f = FAST) => (v + (f - 1) * (RISE_AT + 0.075)) / f,
    warped = (v, f = FAST) => v * f - (f - 1) * (RISE_AT + 0.075); // warped: 실제 시각 → 원래 시각
  const RISES = [FAST * 1.05, FAST]; // 가장 아래에서 히어로로 올라오는 속도 배수: 1번, 2번   // 원래 시각 → 빨라진 뒤의 실제 시각
  const LATE = 0.2; // 떨어지며 커지는 구간을 늘린 시간(초)
  const LONG = realTime(3.4) + LATE; // 등장 전체 길이(초). 원래 2.1초
  window.flowNow = {
    slow: 0,
    orbit: 0,
    low: 0,
    link: 1,
    weight: 0,
    lift: 0,
    soft: 0,
    press: 0,
    time: LONG / 2.1,
    dive: { px: 170, at: 0.5 },
    more: {
      len: 3.4,
      rise: RISE_AT,
      fast: FAST,
      idle: 30,
      soft: 0.6436,
      late: LATE,
      grow: 0.1,
      open: realTime(2.5) + LATE,
      base: 2.1,
      turn: 360,
      from: 0.5,
      top: 1.7,
      text: [1.95, 2.5],
      pull: 0.6,
      deep: 181,
    },
  }; // dive: 하강 때 카메라보다 먼저 떨어지는 거리(화면 px)와 가장 깊은 시각(초) · deep: 등장 때 더 내려가는 거리 · pull: 물러나기 시작하는 시각
  let spdShow = () => {};
  const PARTS = ['zoom', 'stay', 'fall', 'card', 'back'];
  function markSeg() {
    const k =
      el < 0
        ? -1
        : fade >= 0 && !(faded && fel >= 0)
          ? 4
          : fel >= 0
            ? fel < LAND
              ? 2
              : fel < DONE
                ? 3
                : 5
            : el < restAt() - 0.3
              ? 0
              : 1;
    if (k === markSeg.k) return;
    markSeg.k = k;
    PARTS.forEach((p, i) => $('t-' + p).classList.toggle('now', i === k));
  }
  // 처음 등장 = 검은 화면부터 · 두 번째부터 = 히어로가 바로 보임
  let mode = 'first';
  const reset = (wait) => {
    stopTour();
    again(wait);
    endFade();
    sc.scrollTop = 0;
    travel = 1;
    phero.style.opacity = 0;
    phero.classList.add('is-cut');
    phero.classList.remove('is-lit'); // 카드는 서서히가 아니라 바로 사라짐
    void phero.offsetWidth;
  };
  const goFirst = (fall = false) => {
    landOnly = false;
    reset(DARK);
    fromBlack = true;
    autoFall = fall ? 1 : 0;
  };
  const goHome = (fall = false) => {
    landOnly = false;
    heroFrom = 0;
    reset(0);
    fromBlack = false;
    if (fall) autoFall = performance.now() + 700;
  };
  const goHero = () => {
    goHome();
    heroFrom = pace.hero[0] + 2.4 + SWING.time - 0.15;
  }; // 히어로: 빛이 오른쪽 끝에 있을 때부터
  const goLand = (from = LAND - 0.45) => {
    goHome();
    landOnly = from + 0.001;
    autoFall = performance.now();
  }; // 등장과 하강을 건너뛰고 내려앉기 직전부터
  // 처음 등장: 히어로에서 한 번 더 위로 올리면 시작 장면부터 다시. 훑는 동안 이어지던 손짓은 세지 않음
  const rewind = () => {
    if (mode === 'first' && !fromBlack && fel < 0 && fade < 0 && sc.scrollTop <= 0) {
      autoFall = 0;
      fade = 0;
    }
  };
  {
    let last = 0,
      sum = 0,
      ok = false,
      y0 = null;
    const ready = () => !fromBlack && fel < 0 && fade < 0 && el >= 0 && sc.scrollTop <= 0;
    sc.addEventListener(
      'wheel',
      (e) => {
        const now = performance.now();
        if (now - last > 180) {
          sum = 0;
          ok = ready();
        }
        last = now;
        if (!ok || e.deltaY >= 0) return;
        sum -= e.deltaY;
        if (sum > 30) {
          ok = false;
          rewind();
        }
      },
      { passive: true },
    );
    sc.addEventListener(
      'touchstart',
      (e) => {
        y0 = ready() ? e.touches[0].clientY : null;
      },
      { passive: true },
    );
    sc.addEventListener(
      'touchmove',
      (e) => {
        if (y0 !== null && e.touches[0].clientY - y0 > 50) {
          y0 = null;
          rewind();
        }
      },
      { passive: true },
    );
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'PageUp', 'Home'].includes(e.key) && !e.target.closest('input,button')) rewind();
    });
  }
  // 시안 1: 지금 히어로(19번, 빛 꺼짐) · 시안 2: 같은 등장, 가장 아래에서 16번 자리까지 한 번에 물러남(빛 꺼짐). 로고는 시안 1이 2.0~2.5초, 시안 2는 도착할 때 2.8~3.3초
  //   via: 지나가는 히어로 자세 · leg: 16번까지 더 물러나는 [시작, 끝](초)
  const TEXTS = [
    [warped(2.0, RISES[0]), warped(2.5, RISES[0])],
    [2.9675, 3.5175],
  ];
  Object.assign(window.flowNow.more, { face: 0, late: 0, grow: 0, deep: 171, open: realTime(2.5), text: TEXTS[0] });
  const LEG = [1.1, 3.4];
  // 하강 최고 속도 제한(px/초). 원래 속도가 cap보다 빠른 구간에서만 시간을 천천히 흘림. 출발과 안착은 그대로
  const capFall = (cap, zoom, depth = 1100, n = 400) => {
    const gap = (v) => {
      const q = (1 - v ** 1.5) ** pace.cup.pow;
      return depth * q * (1 + (zoom - 1) * q ** 0.85);
    }; // 트로피와 단상 사이 거리 (BASE와 같은 식)
    const fast = Array.from(
      { length: n + 1 },
      (_, i) =>
        (gap(Math.max(0, i - 0.5) / n) - gap(Math.min(n, i + 0.5) / n)) /
        (((Math.min(n, i + 0.5) - Math.max(0, i - 0.5)) / n) * LAND),
    );
    const ease = (v, c) => 1 / (1 + (v / c) ** 8) ** 0.125,
      top = Math.max(...fast.map((v) => v * ease(v, cap))),
      c = (cap * cap) / top; // ease: 제한에 부드럽게 닿음
    const rate = fast.map((v) => ease(v, c));
    return (x) => {
      const k = x * n,
        i = Math.min(n - 1, Math.floor(k));
      return lerp(rate[i], rate[i + 1], k - i);
    };
  };
  const CAP = capFall(1375, 2.115),
    FALL = [1.1 * 1.05 * 0.95, 1.2541 * 0.85 * 0.95]; // FALL: 떨어지는 속도 배수. 1번 최고 1,509px/초, 2번 최고 888px/초
  //   시안 3: 2와 같고, 회전이 가장 빠른 때만 1.4초 → 1.8초(크기가 가장 빨리 작아지는 때)로 옮김. lag 빨라지는 구간을 늘린 배수, soft 풀리는 길이
  const SPINS = [
    { lag: 1, soft: 0.6436 },
    { lag: 1.314, soft: 0.54 },
  ];
  const setFace = (n, play = true) => {
    const on = n > 0;
    const f = window.flowNow,
      c = SCENES[1].cup;
    f.more.via = on ? { foot: 711 - c.yb, zoom: c.zoom, el: c.el } : null;
    Object.assign(f.more, SPINS[+(n === 2)]);
    f.more.leg = LEG;
    f.more.text = TEXTS[+on];
    f.more.fast = RISES[+on];
    f.more.open = realTime(2.5, RISES[+on]);
    f.more.deep = on ? 171 : 171;
    f.fr = on ? () => FALL[1] : (x) => CAP(x) * FALL[0];
    f.time = (on ? LEG[1] : realTime(3.4, RISES[0])) / 2.1;
    phero.classList.toggle('goes', on);
    lightOn = false;
    window.lightK = 0;
    window.heroGo = 1;
    stopLight();
    $('lightBtn').setAttribute('aria-checked', false);
    setScene(on ? 0 : 1, false);
    window.flowLight = FLOWLIGHT;
    FLOWLIGHT.k = FLOWLIGHT.on = FLOWLIGHT.m = 1;
    FLOWLIGHT.pick = lpick[+on];
    applyRig(false);
    $('lightBtn').setAttribute('aria-checked', true);
    lpShow();
    $('verName').textContent = '조명 30가지';
    $('faces')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.f === n));
    if (play) setMode(mode);
  };
  // ── 트로피 재질: 금색 10가지 · 보석 10가지 ──
  //   금색 c: 색(화면에서 보이는 색), k: 밝기 배수, p: 명암(클수록 어두운 곳이 더 어두움), r: 거칠기 더하기. on 0이면 모델 원래 색
  const GOLDS = [
    { n: '기존 금색', c: '#fde19d', on: 0 },
    { n: '밝은 금', c: '#ffdc84', k: 1.5, p: 1 },
    { n: '아주 밝은 금', c: '#ffe08c', k: 2.2, p: 0.9 },
    { n: '어두운 금', c: '#c9983f', k: 0.8, p: 1.2 },
    { n: '깊은 금', c: '#a87422', k: 0.72, p: 1.35 },
    { n: '진한 순금', c: '#ffb92e', k: 1.15, p: 1 },
    { n: '샴페인 금', c: '#f6dcb4', k: 1.15, p: 1 },
    { n: '로즈 골드', c: '#f0ab86', k: 1.1, p: 1.05 },
    { n: '앤티크 금', c: '#8c7a4a', k: 1, p: 1.5, r: 0.2 },
    { n: '무광 금', c: '#efc565', k: 1.1, p: 1, r: 0.3 },
  ];
  //   보석 a: 빛이 지나며 줄어드는 정도(빨강·초록·파랑, 클수록 그 색이 사라짐), b: 바탕색, g: 안쪽 반짝임 세기, w: 겉면에 비치는 흰 빛, cut: 0 라운드 · 1 에메랄드(계단) · 2 잔 커팅
  const GEMS = [
    { n: '기존 보석', c: '#0d1fd0', on: 0 },
    { n: '사파이어', c: '#1650a8', a: [2.6, 1.05, 0.28], b: [0.002, 0.008, 0.05], g: 1.25, w: 1, cut: 0 },
    { n: '블루 다이아', c: '#a9d3ee', a: [0.42, 0.16, 0.05], b: [0.01, 0.03, 0.06], g: 1.15, w: 1.1, cut: 0 },
    { n: '로열 블루', c: '#1838f0', a: [3.4, 2.1, 0.12], b: [0.002, 0.006, 0.12], g: 1.7, w: 0.9, cut: 0 },
    { n: '미드나잇', c: '#0a1846', a: [3.6, 2.2, 0.75], b: [0.001, 0.002, 0.012], g: 1.3, w: 1.5, cut: 0 },
    { n: '스카이 블루', c: '#4fb4f0', a: [1.25, 0.34, 0.06], b: [0.004, 0.03, 0.08], g: 1.2, w: 1, cut: 0 },
    { n: '틸 사파이어', c: '#0f7f96', a: [2.7, 0.55, 0.36], b: [0.001, 0.02, 0.035], g: 1.25, w: 1, cut: 0 },
    { n: '블루 바이올렛', c: '#4a3ad6', a: [1.15, 2.2, 0.16], b: [0.012, 0.003, 0.08], g: 1.45, w: 1, cut: 0 },
    { n: '에메랄드 컷', c: '#1f62c4', a: [2.3, 0.95, 0.22], b: [0.002, 0.01, 0.06], g: 1.35, w: 1.1, cut: 1 },
    { n: '잔 커팅', c: '#2f7fe0', a: [2.1, 0.8, 0.18], b: [0.002, 0.012, 0.07], g: 1.5, w: 1.1, cut: 2 },
  ];
  // 팀원 피드백: 파란 계열이 아닌 보석
  GEMS.push(
    { n: '루비', c: '#c4122e', a: [0.24, 2.7, 2.1], b: [0.05, 0.002, 0.006], g: 1.5, w: 1, cut: 0 },
    { n: '에메랄드', c: '#12a066', a: [2.5, 0.26, 1.5], b: [0.002, 0.04, 0.014], g: 1.4, w: 1, cut: 0 },
    { n: '자수정', c: '#8a3fd0', a: [0.8, 2.3, 0.26], b: [0.03, 0.003, 0.06], g: 1.5, w: 1, cut: 0 },
    { n: '토파즈', c: '#f0a02a', a: [0.12, 0.62, 2.6], b: [0.05, 0.022, 0.002], g: 1.35, w: 1, cut: 0 },
    { n: '투명 다이아', c: '#eef3f8', a: [0.1, 0.08, 0.06], b: [0.02, 0.022, 0.026], g: 1.15, w: 1.3, cut: 2 },
  );
  const TEAM_GEM = { t1: 10, gen: 13, dk: 6, none: 12 }; // '팀 색 보석': 루비 · 토파즈 · 틸 사파이어 · 자수정
  window.cupLook = { gold: GOLDS[6], gem: GEMS[1], split: 0.56 }; // 확정: 컵(위쪽)은 1 기존 금색, 기둥과 받침(높이 split 아래)은 7 샴페인 금, 보석은 2 사파이어
  const mkShow = () =>
    document.querySelectorAll('.mk[data-kind]').forEach((o) => {
      const list = o.dataset.kind === 'gold' ? GOLDS : GEMS,
        on = window.cupLook[o.dataset.kind],
        dark = (c) => {
          const v = parseInt(c.slice(1), 16);
          return (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11 < 120;
        };
      o.innerHTML =
        `<p><span>${o.dataset.kind === 'gold' ? '금색' : '보석'}</span><b>${list.indexOf(on) + 1} ${on.n}</b></p>` +
        list
          .map(
            (v, i) =>
              `<button type="button" data-i="${i}" class="${dark(v.c) ? 'w' : ''}" style="--c:${v.c}" aria-pressed="${v === on}" aria-label="${i + 1} ${v.n}" title="${v.n}">${i + 1}</button>`,
          )
          .join('');
    });
  mkShow();
  $('flow').addEventListener('click', (e) => {
    const b = e.target.closest('.mk[data-kind] button');
    if (!b) return;
    const k = b.parentNode.dataset.kind,
      i = +b.dataset.i;
    window.cupLook[k] = (k === 'gold' ? GOLDS : GEMS)[i];
    mkShow();
    document.querySelector(`.mk[data-kind=${k}] button[data-i="${i}"]`)?.focus({ preventScroll: true });
    if (fel >= 0) goHome();
    else window.trophy3d?.draw();
  }); // 크게 보이는 히어로에서 비교
  $('faces').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) setFace(+b.dataset.f);
  };
  // ── 글자 조절 ── 시계(c), 상단바(b: 로고·종·사람이 함께 움직이고 크기는 로고만), 홈 로고(l), 홈 문구(t)의 크기 s(px), 처음 자리에서 옮긴 거리 x·y(px)
  // 홈의 둘은 가운데를 기준으로, 위의 둘은 왼쪽을 기준으로 크기가 바뀜
  const TOP0 = { c: { s: 16, x: 0, y: 0 }, b: { s: 81, x: 0, y: -10 } };
  const TXT0 = [
    { ...structuredClone(TOP0), l: { s: 103, x: 0, y: -10 }, t: { s: 14, x: 0, y: -10 } },
    { ...structuredClone(TOP0), l: { s: 103, x: 0, y: -6 }, t: { s: 14, x: 0, y: -6 } },
  ]; // 확정한 값: 1번 화면 · 2번 화면
  const TXR = {
    c: { s: [11, 24, 0.5], x: [-30, 300, 1], y: [-20, 60, 1] },
    b: { s: [40, 160, 1], x: [-18, 18, 1], y: [-40, 40, 1] },
    l: { s: [40, 300, 1], x: [-160, 160, 1], y: [-560, 120, 1] },
    t: { s: [9, 24, 0.5], x: [-160, 160, 1], y: [-600, 90, 1] },
  };
  const TXN = { c: '시계', b: '상단바', l: '홈 로고', t: '홈 문구' },
    TXK = { s: '크기', y: '위아래', x: '좌우' },
    TXD = { x: ['왼쪽', '오른쪽'], y: ['위', '아래'] };
  const txv = structuredClone(TXT0),
    txAt = () => +!!window.flowNow.more.via,
    txTop = {};
  try {
    const w = JSON.parse(localStorage.getItem('penta-text-120'));
    if (w)
      txv.forEach((v, i) => {
        for (const o in v)
          for (const k in v[o]) {
            const n = w[i]?.[o]?.[k],
              [a, b] = TXR[o][k];
            if (Number.isFinite(n)) v[o][k] = Math.min(b, Math.max(a, n));
          }
      });
  } catch {}
  const txEl = (o) =>
    o === 'c' || o === 'b'
      ? $('phone').querySelector(o === 'c' ? '.ph-time' : '.ph-logo')
      : $('hft').querySelector(o === 'l' ? '.pl' : '.tx');
  const textBase = () => {
    for (const o of ['l', 't']) txTop[o] = parseFloat(txEl(o).style.top);
    textShow();
  };
  const textShow = () => {
    const { c, b: top, l, t } = txv[txAt()],
      C = txEl('c').style,
      B = txEl('b').style,
      L = txEl('l').style,
      T = txEl('t').style;
    const move = (v) => (v.x || v.y ? `translate(${v.x}px, ${v.y}px)` : '');
    C.fontSize = c.s === TOP0.c.s ? '' : c.s + 'px';
    C.transform = move(c);
    B.transform = top.s === TOP0.b.s ? '' : `scale(${top.s / TOP0.b.s})`;
    const bar = $('phone').querySelector('.ph-top').style;
    bar.setProperty('--bar-x', top.x + 'px');
    bar.setProperty('--bar-y', top.y + 'px');
    L.width = l.s + 'px';
    L.left = 195 - l.s / 2 + l.x + 'px';
    L.top = txTop.l + l.y - (l.s - 103) * 0.126 + 'px';
    T.fontSize = t.s + 'px';
    T.width = 'auto';
    T.left = 195 + t.x + 'px';
    T.transform = 'translateX(-50%)';
    T.top = txTop.t + t.y - (t.s - 13) * 0.75 + 'px';
    $('txa')
      .querySelectorAll('div')
      .forEach((d) => {
        const { o, k } = d.dataset,
          n = txv[txAt()][o][k],
          [a, b] = TXR[o][k],
          [dn, i, up, out] = [...d.children].slice(1);
        i.value = n;
        dn.disabled = n <= a;
        up.disabled = n >= b;
        out.textContent = k === 's' ? n + 'px' : n ? TXD[k][+(n > 0)] + ' ' + Math.abs(n) : '0';
      });
    $('txa')
      .querySelectorAll('h2 button')
      .forEach((b) => {
        const v = txv[txAt()][b.dataset.o];
        b.disabled = Object.keys(v).every((k) => v[k] === TXT0[txAt()][b.dataset.o][k]);
      });
  };
  const textSet = (o, k, n) => {
    const [a, b, st] = TXR[o][k];
    txv[txAt()][o][k] = Math.min(b, Math.max(a, Math.round(n / st) * st));
    textShow();
    try {
      localStorage.setItem('penta-text-120', JSON.stringify(txv));
    } catch {}
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const t = document.createElement('textarea');
      t.value = text;
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t);
      t.select();
      const ok = document.execCommand('copy');
      t.remove();
      return ok;
    }
  };
  let txGo = 0;
  const textSee = () => {
    const now = performance.now();
    if (now - txGo > 1500 && (fel >= 0 || el < restAt() - 0.3)) {
      txGo = now;
      goHome();
    }
  }; // 글자가 보이는 히어로로
  {
    const box = $('txa');
    box.innerHTML =
      '<h1>글자 위치 조절</h1><p>화면에서 글자를 직접 끌어도 옮겨져요.</p><nav>' +
      Object.keys(TXN)
        .map((o) => `<button type="button" data-pick="${o}">${TXN[o]}</button>`)
        .join('') +
      '</nav>' +
      Object.keys(TXN)
        .map(
          (o) =>
            `<section data-of="${o}"><h2>${TXN[o]}<button type="button" data-o="${o}">처음으로</button></h2>` +
            ['s', 'y', 'x']
              .map((k) => {
                const [a, b, st] = TXR[o][k],
                  n = `${TXN[o]} ${TXK[k]}`,
                  [m, p] = k === 's' ? ['작게', '크게'] : k === 'y' ? ['위로', '아래로'] : ['왼쪽으로', '오른쪽으로'];
                return `<div data-o="${o}" data-k="${k}"><label for="tx-${o}${k}">${TXK[k]}</label><button type="button" data-d="-1" aria-label="${n} ${m}">${k === 's' ? '−' : k === 'y' ? '↑' : '←'}</button><input type="range" id="tx-${o}${k}" min="${a}" max="${b}" step="${st}" aria-label="${n}"><button type="button" data-d="1" aria-label="${n} ${p}">${k === 's' ? '+' : k === 'y' ? '↓' : '→'}</button><output for="tx-${o}${k}"></output></div>`;
              })
              .join('') +
            '</section>',
        )
        .join('') +
      '<button type="button" class="txcopy">네 글자 값 복사</button>';
    const pick = (o) => {
      for (const b of box.querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === o);
      for (const s of box.querySelectorAll('section')) s.hidden = s.dataset.of !== o;
    };
    pick('c');
    const inHome = (o) => o === 'l' || o === 't'; // 홈에서만 보이는 글자
    box.oninput = (e) => {
      const { o, k } = e.target.parentNode.dataset;
      if (inHome(o)) textSee();
      textSet(o, k, +e.target.value);
    };
    const nudge = (b) => {
      const { o, k } = b.parentNode.dataset;
      textSet(o, k, txv[txAt()][o][k] + b.dataset.d * TXR[o][k][2]);
    };
    let hold = 0;
    const stop = () => {
      clearTimeout(hold);
      hold = 0;
    };
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.pick) {
        pick(b.dataset.pick);
        if (inHome(b.dataset.pick)) textSee();
        return;
      }
      if (b.className === 'txcopy') {
        const v = txv[txAt()],
          say = (m) => {
            b.textContent = m;
            setTimeout(() => (b.textContent = '네 글자 값 복사'), 1800);
          };
        const text = Object.keys(TXN)
          .map((o) => `${TXN[o]}: 크기 ${v[o].s}px, 위아래 ${v[o].y}, 좌우 ${v[o].x}`)
          .join('\n');
        copyText(text).then((ok) => say(ok ? '복사했어요' : '복사가 막혔어요'));
        return;
      }
      if (inHome(b.dataset.o ?? b.parentNode.dataset.o)) textSee();
      if (b.dataset.o) {
        txv[txAt()][b.dataset.o] = { ...TXT0[txAt()][b.dataset.o] };
        textSet(b.dataset.o, 'x', 0);
      } else if (!b.held) nudge(b);
      b.held = false;
    };
    box.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button[data-d]');
      if (!b) return;
      b.held = false;
      stop();
      const go = () => {
        if (b.disabled) return stop();
        b.held = true;
        nudge(b);
        hold = setTimeout(go, 45);
      };
      hold = setTimeout(go, 380);
    }); // 누르고 있으면 계속 움직임
    for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, stop);
    // 화면 안의 로고와 문구를 직접 끌어 옮기기. 가운데 근처에서는 가운데에 맞음
    let drag = null;
    const grab = (area, find, zoom) => {
      if (!document.body.classList.contains('tools-on')) return; // 앱에서는 글자가 끌려 움직이지 않게 (시안 확인용 기능)
      area.addEventListener('pointerdown', (e) => {
        const o = find(e.target);
        if (!o) return;
        e.stopPropagation();
        e.preventDefault();
        area.setPointerCapture(e.pointerId);
        pick(o);
        const v = txv[txAt()][o];
        drag = { o, px: e.clientX, py: e.clientY, x: v.x, y: v.y, z: zoom() };
      });
      area.addEventListener('pointermove', (e) => {
        if (!drag) return;
        e.stopPropagation();
        const x = drag.x + (e.clientX - drag.px) * drag.z;
        textSet(drag.o, 'x', Math.abs(x) < 4 ? 0 : x);
        textSet(drag.o, 'y', drag.y + (e.clientY - drag.py) * drag.z);
      });
      for (const n of ['pointerup', 'pointercancel'])
        area.addEventListener(n, () => {
          drag = null;
        });
    };
    const hft = $('hft');
    grab(
      hft,
      (at) => (at.closest('.pl') ? 'l' : at.closest('.tx') ? 't' : ''),
      () => 390 / hft.getBoundingClientRect().width,
    );
    for (const el of $('phone').querySelectorAll('.ph-time, .ph-logo, .ph-ic'))
      grab(
        el,
        () => (el.className === 'ph-time' ? 'c' : 'b'),
        () => 1,
      );
    // 화면 폭에 따라 자리를 옮김: 넓으면 왼쪽, 중간이면 오른쪽 패널 위, 휴대폰이면 '크기·위치 조절' 안
    const wide = matchMedia('(min-width:1181px)'),
      phone = matchMedia('(max-width:820px)');
    const place = () => {
      if (wide.matches) document.querySelector('.side').prepend(box);
      else if (phone.matches) document.querySelector('.sizes').prepend(box);
      else $('faces').after(box);
    };
    wide.addEventListener('change', place);
    phone.addEventListener('change', place);
    place();
  }
  const setMode = (m) => {
    mode = m;
    document.body.classList.toggle('mode-first', m === 'first');
    $('modes')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m));
    spdShow();
    (m === 'first' ? goFirst : goHome)();
  };
  const replay = () => (mode === 'first' ? goFirst : goHome)(true);
  $('modes').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) setMode(b.dataset.m);
  };
  const setScene = (i, play = true) => {
    useScene(i);
    HBG.n = 0;
    const m = HEROES[0];
    phero.dataset.look = m.m;
    window.heroLook = m.L;
    phero.style.setProperty('--my', 125 - m.L.cup.foot + 'px');
    for (const [id, h] of [
      ['hbt', m.b],
      ['hft', m.f],
    ])
      $(id).innerHTML = h || '';
    textBase();
    window.heroArena();
    if (play) goFirst();
  };
  const lpShow = () => {
    const f = +!!window.flowNow.more.via,
      p = lpick[f];
    document.querySelectorAll('.lp-o').forEach((o) => {
      const c = o.dataset.sec,
        fix = LFIX[f] && c !== 'b';
      o.classList.toggle('is-fix', !!fix);
      o.innerHTML = fix
        ? `<p>${p[c] + 1} ${Object.keys(LIGHTS[c])[p[c]]}</p>`
        : c === 'b'
          ? `<button type="button" data-i="12" aria-pressed="true">13 훑고 오른쪽 앞 · 다시 보기</button>`
          : Object.keys(LIGHTS[c])
              .map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${i === p[c]}">${i + 1} ${n}</button>`)
              .join('');
    });
    $('lpNow').innerHTML =
      `고른 조명 <b>${f + 1}번 · ` +
      Object.keys(LNAME)
        .filter((c) => !LFIX[f] || c === 'b')
        .map((c) => LNAME[c] + ' ' + (p[c] + 1))
        .join(', ') +
      `, 손잡이 ${p.g}, 단상 질감 ${p.x}` +
      '</b>';
    document.querySelectorAll('.ft[data-foot]').forEach((o) => {
      const k = o.dataset.foot,
        L = Object.keys(k === 'x' ? TEXTURE : FEET[k]);
      o.innerHTML =
        `<p><span>${k === 'g' ? '손잡이 빛 (오른쪽 → 왼쪽)' : '단상 빛 질감'}</span><b>${p[k]} ${L[p[k]]}</b></p>` +
        L.map(
          (n, i) =>
            `<button type="button" data-i="${i}" aria-pressed="${i === p[k]}" aria-label="${i} ${n}" title="${n}">${i}</button>`,
        ).join('');
    });
  };
  $('flow').addEventListener('click', (e) => {
    const b = e.target.closest('.ft button');
    if (!b) return;
    const k = b.parentNode.dataset.foot,
      i = b.dataset.i,
      f = +!!window.flowNow.more.via;
    FLOWLIGHT.from = { ...lpick[f] };
    FLOWLIGHT.m = 0;
    lpick[f][k] = +i;
    lpShow();
    document.querySelector(`.ft[data-foot=${k}] button[data-i="${i}"]`)?.focus({ preventScroll: true });
    if (k === 'g') {
      FLOWLIGHT.m = 1;
      goHero();
    } else if (fel < LAND) {
      FLOWLIGHT.m = 1;
      goLand();
    }
  }); // 손잡이: 빛이 오른쪽 끝에서 왼쪽으로 출발하는 순간부터 · 단상: 멈춘 화면에서 바로 바뀜
  $('flow').addEventListener('click', (e) => {
    const b = e.target.closest('.lp-o button');
    if (!b) return;
    const c = b.parentNode.dataset.sec,
      f = +!!window.flowNow.more.via;
    FLOWLIGHT.from = { ...lpick[f] };
    FLOWLIGHT.m = 0;
    lpick[f][c] = +b.dataset.i;
    if (!FLOWLIGHT.on) {
      FLOWLIGHT.on = 1;
      $('lightBtn').setAttribute('aria-checked', true);
    }
    lpShow();
    document.querySelector(`.lp-o[data-sec="${c}"] button[data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true });
    // 고른 구간을 바로 보여 줌. 이미 그 화면이면 빛만 부드럽게 바뀜
    if (c === 'b' || c === 's') {
      FLOWLIGHT.m = 1;
      goLand();
    } else if (c === 'a') {
      FLOWLIGHT.m = 1;
      mode === 'first' ? goFirst() : setMode('first');
    } else if (c === 'h') {
      if (fel >= 0 || el < restAt() - 0.3) {
        FLOWLIGHT.m = 1;
        goHome();
      }
    } else if (c === 'd' || fel < LAND) {
      FLOWLIGHT.m = 1;
      goHome(true);
    }
  });
  $('lightBtn').onclick = (e) => {
    if (window.flowLight) {
      window.flowLight.on = +!window.flowLight.on;
      $('lightBtn').setAttribute('aria-checked', !!window.flowLight.on);
      return;
    }
    lightOn = !lightOn;
    if (lightOn && window.flowNow.more.via && !window.RIG) applyRig(true); // 시안 2에서 빛을 켜면 한 줄기 빛
    if (motion.matches) window.lightK = +lightOn;
    if (!lightOn) stopLight();
    $('lightBtn').setAttribute('aria-checked', lightOn);
  };
  setScene(1, false);
  size();
  // ── 속도 바 ── 끄는 동안 바로 반영되고, 놓으면 그 구간을 다시 재생
  {
    const box = $('spd'),
      bar = $('spd-all');
    const show = (spdShow = () => {
      speed = RATE.all;
      setEdge();
      bar.value = RATE.all;
      bar.style.setProperty('--p', ((RATE.all - 0.3) / 2.7) * 100 + '%');
      $('out-all').textContent = RATE.all.toFixed(2).replace(/0$/, '') + '배';
      const a = pace.hero[0],
        L = pace.hero[1],
        z = secondsOf(heroRate, a, restAt()),
        f = secondsOf(fallRate, 0, LAND),
        c = secondsOf(fallRate, LAND, DONE),
        w = (id, v) => ($('t-' + id).querySelector('b').textContent = v.toFixed(1) + '초');
      w('zoom', z);
      w('fall', f);
      w('card', c);
      $('t-back').innerHTML =
        mode === 'first'
          ? '<span>위로 올리면</span><b>처음부터 다시</b>'
          : '<span>위로 올리면 히어로로</span><b>' + (OUT + IN).toFixed(1) + '초</b>';
      $('t-sum').textContent = ((mode === 'first' ? z : 0) + f + c).toFixed(1) + '초';
      $('spdReset').disabled = RATE.all === 1;
    });
    bar.oninput = () => {
      RATE.all = +bar.value;
      show();
    };
    bar.onchange = replay;
    $('spdReset').onclick = (e) => {
      e.stopPropagation();
      RATE.all = 1;
      show();
      replay();
    };
    show();
  }
  $('play').onclick = (e) => {
    const go = e.target.closest('button')?.dataset.go;
    if (go === 'fall') goHome(true);
    if (go === 'up') {
      stopTour();
      autoFall = 0;
      if (sc.scrollTop > 0) sc.scrollTo({ top: 0, behavior: 'smooth' });
      else rewind();
    }
  };
  addEventListener('resize', size);
  size();
  requestAnimationFrame(frame);
  {
    // 열면 검은 화면에서 인트로 → 히어로에서 멈춤 → 스크롤하면 하강
    setFace(0);
    setMode(startsAtHero() ? 'again' : 'first'); // 온보딩을 건너뛰기로 해 두었으면 히어로부터
    const loading = $('loading'),
      from = performance.now();
    const wait = setInterval(() => {
      if (!window.trophy3d?.on && performance.now() - from < WAIT_3D) return;
      clearInterval(wait);
      loading.remove();
    }, 80);
  }

  return {
    /** 배경 조명 (engine/lights.js) */
    lights,
    /** 처음부터 다시 재생 */
    replay: () => goFirst(),
    /** 줄이 사라지는 동안의 속도(배). 1이면 원래 속도 */
    slowTail: (k) => (RATE.tail = k),
    /** 하이라이트로 내려가는 장면 재생 */
    goHighlight: () => goHome(true),
    /** 온보딩부터('first') · 히어로부터('again') */
    startAt: (m) => setMode(m),
    /** 보석 이름과 색 (시안 고르기에 씀) */
    gems: GEMS.map(({ n, c }) => ({ n, c })),
    /** 보석 바꾸기. 'team'이면 응원 팀 색 */
    setGem(pick, team) {
      window.cupLook.gem = GEMS[pick === 'team' ? TEAM_GEM[team] : pick] ?? GEMS[1];
      window.trophy3d?.draw();
    },
    /** 팀별 하이라이트 포스터로 바꿈 */
    setHighlights,
    /** 등장을 건너뛰고 멈춘 히어로로 */
    showHero: () => goHome(),
    /** 하강을 건너뛰고 내려앉기 직전부터 */
    showHighlight: () => goLand(),
    /** 하이라이트 카드 다시 배치 (크기·위치 조절에서 사용) */
    pRender,
  };
}
