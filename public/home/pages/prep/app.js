const IMG = { stream: 'images/19-stream.webp', food: 'images/20-food.webp', insa: 'images/21-insa.webp' };
/* 글자는 작게(가장 큰 제목 20px), 사진·약도·도표가 주인공 */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  $ = (q, r = document) => r.querySelector(q),
  $$ = (q, r = document) => [...r.querySelectorAll(q)],
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ICP = {
  ticket:
    '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2.500a1.500 1.500 0 0 0 0 3V16a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2.500a1.500 1.500 0 0 0 0-3Z"/><path d="M14 6v2M14 11v2M14 16v2"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.6-1.600 5.400-1.600 6 0M14.500 10h3.500M14.500 14h3.500"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h3"/>',
  bat: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="m12.500 8-2.500 4h4l-2.500 4"/>',
  stick: '<circle cx="12" cy="7.500" r="4.500"/><path d="M10 12v8.500h4V12M10 16h4"/>',
  train:
    '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8.500 14.200h.01M15.500 14.200h.01M8 17l-2 4M16 17l2 4"/>',
  walk: '<circle cx="13" cy="4.500" r="1.700"/><path d="m9 21 2.500-6-2-2.500 1-4.500 3 1 1.500 3 2.500 1M13 15l2 2.500 1 3.500M10.500 8 7.500 9.500 7 12.500"/>',
  lift: '<rect x="4" y="3" width="16" height="18" rx="2.500"/><path d="m9 10 3-3 3 3M9 14l3 3 3-3"/>',
  taxi: '<path d="M5 12l1.500-4.500A2 2 0 0 1 8.400 6h7.200a2 2 0 0 1 1.900 1.500L19 12M4 12h16v5H4ZM10 6V3.500h4V6"/><path d="M7 17v2M17 17v2M7.500 14.500h.01M16.500 14.500h.01"/>',
  plane:
    '<path d="M10.500 13.500 3 11l1.500-1.500 7 .5L16 5.500c1-1 2.500-1.500 3-1s0 2-1 3L13.500 12l.5 7-1.500 1.500Z"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  pin: '<path d="M12 21s-6.500-5.500-6.500-11a6.500 6.500 0 0 1 13 0c0 5.500-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>',
  seat: '<path d="M7 4h7l1.500 9H9ZM9 13h8a2 2 0 0 1 2 2v1H8M10 16v4M17 16v4"/>',
  play: '<path d="M8 5.500v13l10.500-6.500Z" fill="currentColor"/>',
  pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICP[n]}</svg>`,
  CK =
    '<span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500 10 17 19 7"/></svg></span>';
const IT = [
  ['티켓 예매 내역 (QR)', '', '티켓 QR', 'ticket'],
  ['신분증, 외국인은 여권', '본인 확인에 필요해요', '신분증', 'id'],
  ['해외결제 카드 또는 현금', '', '카드', 'card'],
  ['보조배터리', 'QR, 지도, 번역', '배터리', 'bat'],
  ['응원봉', '팀 공식 샵에서 구매', '응원봉', 'stick'],
];
const E3 = ['lift', '3층 롤파크 입장', 'PC방·라이엇 스토어를 지나 경기장으로'],
  RT = {
    subway: [
      '지하철',
      [
        ['train', '1호선 종각역 하차', '종로 한복판, 광화문·청계천과 가까워요'],
        ['walk', '그랑서울 빌딩으로 도보 이동', '역 출구에서 건물까지 1~3분'],
        E3,
      ],
    ],
    airport: [
      '인천공항',
      [
        ['plane', '공항철도 타고 서울역까지', '인천공항에서 약 1시간'],
        ['train', '1호선 갈아타고 종각역 하차', '서울역에서 2정거장'],
        E3,
      ],
    ],
    taxi: ['택시', [['taxi', '“종로 그랑서울”로 말하기', '건물 앞 하차 후 3층으로'], E3]],
  },
  RK = Object.keys(RT);
const TM = [
  ['16:00', '입장 시작', '티켓 QR + 신분증 확인'],
  ['16:20', '응원 도구 받기', '입구에서 팀 클래퍼 배포 (경기마다 다름)'],
  ['16:50', '자리 착석', '입장 후 재입장은 제한될 수 있어요'],
  ['17:00', '경기 시작', '보통 3세트제, 2~3시간 소요'],
  ['END', '퇴장 · 귀가', '1호선 막차는 앱 알림으로 알려 드려요'],
];
const FX = [
    ['위치', '종로 그랑서울 3층', 'pin'],
    ['가까운 역', '1호선 종각역', 'train'],
    ['좌석', '약 400석, 지정석', 'seat'],
    ['예매', 'NOL 티켓, 1인 2매', 'ticket'],
  ],
  PL = [
    ['청계천 산책', '경기 후 야경 코스', 3, 'stream'],
    ['종각 먹자골목', '경기 전 식사', 5, 'food'],
    ['광화문 · 인사동', '외국인 팬 추천 코스', 10, 'insa'],
  ],
  NT = '<p class="m" style="margin-top:12px">좌석 수, 가격, 예매 방식은 시즌마다 달라질 수 있어요.</p>';
const done = new Set([0, 1]);
let ac, io, raf;
const sig = () => ac.signal,
  LP = [],
  loop = (f) => {
    if (!calm) LP.push(f);
  };
{
  let l = performance.now();
  const t = (n) => {
    const d = Math.min(0.05, (n - l) / 1000);
    l = n;
    LP.forEach((f) => f(d));
    requestAnimationFrame(t);
  };
  requestAnimationFrame(t);
}
const toast = (m) => {
    const t = $('#toast');
    t.textContent = m;
    t.style.opacity = 1;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (t.style.opacity = 0), 1500);
  },
  left = () => {
    const n = 5 - done.size;
    return n ? `${n}개 남았어요` : '다 챙겼어요';
  };
const syncC = () => {
    $$('[data-c]').forEach((b) => {
      const d = done.has(+b.dataset.c);
      b.classList.toggle('done', d);
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', d);
    });
    $$('[data-left]').forEach((e) => (e.textContent = left()));
    $('#pg').firstElementChild?.dispatchEvent(new CustomEvent('chk'));
  },
  replay = (e) => {
    e.classList.remove('fade');
    void e.offsetWidth;
    e.classList.add('fade');
  },
  ph = (n, c = '', s = '') => `<div class="ph ${c}" style="background-image:url(${IMG[n]});${s}"></div>`;
/* 약도: 북쪽이 위. 위치 관계만 맞춘 그림이에요 */
const PT = {
  subway: 'M230 192H178V160',
  airport: 'M96 372C100 280 108 204 160 194L230 192L178 188V160',
  taxi: 'M400 200H190Q178 200 178 188V160',
};
const map = (k = 'subway', vb = '0 0 390 360', pins = false) =>
  `<svg class="map" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="종각역과 그랑서울 약도"><g class="bl">${[
    [80, 20, 60, 56],
    [80, 84, 60, 44],
    [80, 136, 60, 44],
    [150, 20, 66, 46],
    [150, 74, 66, 44],
    [246, 20, 38, 60],
    [246, 88, 30, 40],
    [246, 136, 44, 44],
    [322, 60, 70, 54],
    [330, 122, 70, 58],
    [-10, 20, 54, 80],
    [-10, 110, 54, 70],
    [80, 206, 64, 62],
    [152, 206, 64, 62],
    [246, 206, 64, 62],
    [318, 206, 80, 62],
    [-10, 206, 54, 62],
    [80, 306, 64, 60],
    [152, 306, 64, 60],
    [246, 306, 70, 60],
    [324, 306, 80, 60],
    [-10, 306, 54, 60],
  ]
    .map((b) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="4"/>`)
    .join(
      '',
    )}</g><path class="rd" d="M-10 192H400" stroke-width="13"/><path class="rd" d="M231 -10V370M62 -10V370" stroke-width="10"/><path class="rd" d="M262 190Q300 110 312 -10" stroke-width="5"/><path d="M-10 288Q90 279 190 288T400 284" fill="none" stroke="#1B3644" stroke-width="11"/><rect class="gs" x="152" y="128" width="62" height="48" rx="5" stroke-width="1.200"/><g class="rts"><path class="rt0" d="${PT[k]}"/><path class="rt1" pathLength="1" d="${PT[k]}"/></g><circle class="pu" cx="178" cy="156" r="7"/><circle cx="178" cy="156" r="6.500" fill="var(--lt)"/><circle class="pn" cx="178" cy="156" r="2.600"/><circle class="pn" cx="230" cy="192" r="5"/><circle cx="230" cy="192" r="2.500" fill="#0052A4"/><text x="240" y="187" style="fill:#fff">종각역</text><text x="155" y="122" style="fill:#fff;font-weight:700">그랑서울 3층</text><text x="330" y="220">종로</text><text x="16" y="284" style="fill:#5D8CA3">청계천</text><text x="68" y="40">광화문</text><text x="311" y="40">인사동</text>${pins ? `<text x="252" y="240">먹자골목</text>` : ''}</svg>`;
const setMap = (r, k) =>
    $$('.rts', r).forEach(
      (g) => (g.innerHTML = `<path class="rt0" d="${PT[k]}"/><path class="rt1" pathLength="1" d="${PT[k]}"/>`),
    ),
  cam = (s, to, ms = 900) => {
    const a = s.getAttribute('viewBox').split(' ').map(Number);
    if (calm) return s.setAttribute('viewBox', to.join(' '));
    const t0 = performance.now(),
      id = (s._c = (s._c || 0) + 1),
      f = (n) => {
        if (s._c !== id) return;
        const p = clamp((n - t0) / ms),
          e = 1 - Math.pow(1 - p, 4);
        s.setAttribute('viewBox', a.map((v, i) => (v + (to[i] - v) * e).toFixed(2)).join(' '));
        if (p < 1) requestAnimationFrame(f);
      };
    requestAnimationFrame(f);
  };
/* 부품 */
const K1 = () =>
    `<div class="k1">${IT.map((x, i) => `<button data-c="${i}"><span class="o">${ic(x[3])}</span>${x[2]}</button>`).join('')}</div>`,
  K2 = () =>
    `<ul class="k2">${IT.map((x, i) => `<li><button data-c="${i}">${ic(x[3])}<span>${x[0]}</span>${CK}</button></li>`).join('')}</ul>`,
  K3 = () =>
    `<ul class="k3">${IT.map((x, i) => `<li><button data-c="${i}">${ic(x[3])}<b>${x[0]}${x[1] ? `<small>${x[1]}</small>` : ''}</b><span class="tg"></span></button></li>`).join('')}</ul>`,
  K8 = () =>
    `<ul class="k8">${IT.map((x, i) => `<li><button data-c="${i}">${x[0]}<u></u><i></i></button></li>`).join('')}</ul>`,
  K10 = () =>
    `<div class="k10">${IT.map((x, i) => `<button data-c="${i}">${ic(x[3])}${x[2]}</button>`).join('')}</div>`;
const SG = (id, l, i = 0) =>
    `<div class="sg" data-sg="${id}">${l.map((t, j) => `<button data-i="${j}" class="${j === i ? 'on' : ''}">${t}</button>`).join('')}</div>`,
  st = (k) =>
    `<ol class="r2">${RT[k][1].map((s) => `<li><span class="o">${ic(s[0])}</span><div><b>${s[1]}</b><small>${s[2]}</small></div></li>`).join('')}</ol>`,
  RL = RK.map((k) => RT[k][0]),
  R2 = () => `<div data-rt>${SG('rt', RL)}<div class="ro">${st('subway')}</div></div>`,
  R1 = (h = 210) =>
    `<div data-rt><div class="mp" style="height:${h}px;border-radius:18px;margin-bottom:10px">${map()}</div>${SG('rt', RL)}<div class="ro">${st('subway')}</div></div>`;
const F1 = () =>
    `<ul class="f1">${FX.map((f) => `<li>${ic(f[2])}<div><span class="m">${f[0]}</span><b>${f[1]}</b></div></li>`).join('')}</ul>`,
  F4 = () => `<ul class="f4">${FX.map((f) => `<li><span class="m">${f[0]}</span><b>${f[1]}</b></li>`).join('')}</ul>`,
  T2 = () =>
    `<ol class="t2">${TM.map((t) => `<li><span class="a">${t[0]}</span><div><b>${t[1]}</b><small>${t[2]}</small></div></li>`).join('')}</ol>`,
  T5 = () =>
    `<ol class="sw t5">${TM.map((t) => `<li><span class="a">${t[0]}</span><div><b>${t[1]}</b><small>${t[2]}</small></div></li>`).join('')}</ol>`;
const P4 = () =>
    `<ul class="sw p4">${PL.map((p) => `<li>${ph(p[3])}<b>${p[0]}</b><span class="m">도보 ${p[2]}분</span></li>`).join('')}</ul>`,
  P2 = () =>
    `<ul class="p2">${PL.map((p) => `<li>${ph(p[3])}<div><b>${p[0]}</b><span class="m">${p[1]}</span></div><span class="w">${p[2]}분</span></li>`).join('')}</ul>`,
  P6 = () =>
    `<ul class="p6" data-in>${PL.map((p) => `<li><div class="row"><span>${p[0]}</span><span class="m">도보 ${p[2]}분</span></div><div class="bar"><i style="--w:${p[2]}"></i></div></li>`).join('')}</ul>`;
const S = (t, m, b) =>
    `<section class="sec"><div class="row"><span class="h">${t}</span><span class="m">${m}</span></div>${b}</section>`,
  SK = (b) => S('준비물', '<span data-left></span>', b),
  SR = (b) => S('가는 길', '출구는 현장 안내 확인', b),
  ST = (b) => S('타임라인', '17:00 경기 기준', b),
  SF = (b) => S('기본 정보', '', b + NT),
  SP = (b) => S('경기 전후', '걸어서 10분 안쪽', b),
  END = '<div class="end"><button class="btn" data-seat>좌석 시야 보러 가기</button></div>';
const D = [],
  add = (id, name, how, ref, css, html, init) => D.push({ id, name, how, ref, css, html, init });
const TV = [
    'Trailvibe 앱 · 사진 위 유리 판',
    'https://www.behance.net/gallery/258096625/Hiking-App-UIUX-Design-Trailvibe-Travel-Mobile-App',
  ],
  DT = ['Dribbble · 여행 일정 앱', 'https://dribbble.com/search/travel-itinerary-mobile-dark'],
  DE = ['Dribbble · 행사 앱 어두운 화면', 'https://dribbble.com/search/event-app-dark-mobile'],
  LE = ['Lenso UI · iOS 디자인', 'https://ui.lenso.dev/'],
  F6 = ['60fps · 앱 움직임 모음', 'https://60fps.design/'];
const slide = (e, fn) => {
  let d = 0;
  const m = (v) => {
    const r = e.getBoundingClientRect();
    fn(clamp((v.clientX - r.left) / r.width));
  };
  e.addEventListener(
    'pointerdown',
    (v) => {
      d = 1;
      e.setPointerCapture?.(v.pointerId);
      m(v);
    },
    { signal: sig() },
  );
  e.addEventListener('pointermove', (v) => d && m(v), { signal: sig() });
  for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => (d = 0), { signal: sig() });
};

const bindIn = (r) => $$('[data-in]', r).forEach((e) => io.observe(e));
function mount(id) {
  const pg = $('#pg'),
    d = D.find((x) => x.id === id) || D[0];
  ac?.abort();
  LP.length = 0;
  ac = new AbortController();
  io?.disconnect();
  io = new IntersectionObserver(
    (e) =>
      e.forEach((x) => {
        if (x.isIntersecting) {
          x.target.classList.add('in');
          io.unobserve(x.target);
        }
      }),
    { root: null, threshold: 0.2 },
  );
  pg.scrollTop = 0;
  pg.innerHTML = `<div class="d${d.id}">${d.html()}</div>`;
  const r = pg.firstElementChild;
  d.init?.(r, pg);
  bindIn(r);
  syncC();
  r.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.c != null) {
        const k = +b.dataset.c;
        done.has(k) ? done.delete(k) : done.add(k);
        return syncC();
      }
      if (b.dataset.seat != null) return parent.postMessage('penta:seat', '*');
      const u = b.closest('.sg');
      if (u) {
        const i = +b.dataset.i;
        $$('button', u).forEach((q) => q.classList.toggle('on', q === b));
        const w = u.closest('[data-rt]');
        if (w) {
          const o = $('.ro', w);
          o.innerHTML = st(RK[i]);
          replay(o.firstElementChild);
          setMap(w, RK[i]);
        }
        u.dispatchEvent(new CustomEvent('sg', { bubbles: true, detail: { id: u.dataset.sg, i } }));
      }
    },
    { signal: sig() },
  );
}

/* 직관 준비 확정본 */
{
  $('#st').onclick = () => parent.postMessage('penta:seat', '*');
  $('#bk').onclick = () => parent.postMessage('penta:close', '*');
  const query = new URLSearchParams(location.search);
  document.body.dataset.t = query.get('team') || 't1';
  D.length = 0;
  const T = query.get('fav') || document.body.dataset.t;
  const NM = { t1: 'T1', gen: 'GEN', dk: 'DK' },
    me = () => (T === 'none' ? 't1' : T),
    op = () => (me() === 't1' ? 'gen' : 't1'),
    lg = (k, s = '') => `<span class="lg" style="--l:var(--l-${k});${s}"></span>`;
  const IT = [
    ['티켓 QR', 'NOL 티켓 앱에서 예매 내역 열어 두기'],
    ['신분증, 여권', '한국인은 신분증, 외국인은 여권'],
    ['카드', '해외결제 카드 또는 현금'],
    ['배터리', 'QR, 지도, 번역에 써요'],
    ['응원봉', '팀 공식 샵에서 구매'],
  ];
  /* 물건 자리(%): 왼쪽, 위, 너비, 높이 */
  const G = {
    nw: {
      t: [7.98, 36.78, 44, 10.17],
      i: [17.1, 65.96, 27.2, 11.27],
      p: [14.8, 50.3, 30.9, 28.95],
      c: [15.3, 82.8, 30.2, 12.7],
      b: [58.45, 77.5, 18.2, 19.3],
      s: [56.5, 27.5, 32, 46.3],
      g: [71.4, 36.5, 25.4],
      stub: 80.8,
      hit: [
        [7.98, 36.78, 44, 10.17],
        [14.8, 50.3, 30.9, 28.95],
        [15.3, 82.8, 30.2, 12.7],
        [57, 77.5, 32, 19.3],
        [58, 28, 30, 45.5],
      ],
    },
    od: {
      t: [8.3, 45.6, 39.7, 10.2],
      i: [10.9, 60.1, 31.3, 13],
      c: [10, 77.8, 30.1, 12.5],
      b: [52.6, 78.1, 26.7, 9.6],
      s: [56, 31.5, 38, 45],
      g: [69.8, 40.6, 24.2],
      stub: 79,
      hit: [
        [8.3, 45.6, 39.7, 10.2],
        [10.9, 60.1, 31.3, 13],
        [10, 77.8, 30.1, 12.5],
        [52.6, 78.1, 26.7, 17],
        [57, 32, 22, 42.5],
      ],
    },
  };
  const U = (n) => `calc(var(--u)*${n})`,
    box = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`,
    fs = (n, l, t, x = '') => `style="font-size:${U(n)};left:${l};top:${t};${x}"`;
  const P_t = (g, full) =>
    `<div class="pr tkp" ${full ? 'style="mix-blend-mode:normal;-webkit-mask:radial-gradient(circle at 0 35%,#0000 2.600%,#000 3%),radial-gradient(circle at 100% 35%,#0000 2.600%,#000 3%);-webkit-mask-composite:source-in;mask:radial-gradient(circle at 0 35%,#0000 2.600%,#000 3%),radial-gradient(circle at 100% 35%,#0000 2.600%,#000 3%);mask-composite:intersect;opacity:.94"' : ''}><i ${fs(6.5, '8%', '11%', 'font-style:normal;font-weight:700;letter-spacing:.3px')}>LCK CUP 2027</i>${lg(me(), `left:8%;top:30%;width:${U(34)};height:${U(22)}`)}<i class="a" ${fs(9, '33%', '35%', 'font-style:normal')}>VS</i>${lg(op(), `left:42%;top:30%;width:${U(28)};height:${U(22)}`)}<i ${fs(6.5, '8%', '77%', 'font-style:normal;font-weight:700')}>1.14 THU 17:00</i><i ${fs(6.5, '45%', '77%', 'font-style:normal')}>LoL PARK</i><i style="left:${g.stub}%;top:6%;bottom:6%;border-left:1px dashed currentColor;opacity:.6"></i><span class="qr" style="right:${(100 - g.stub) / 2}%;transform:translateX(50%);top:14%;width:${U(25)};height:${U(25)}"></span><i ${fs(5.5, (100 + g.stub) / 2 + '%', '70%', 'font-style:normal;transform:translateX(-50%);font-weight:700')}>입장권</i></div>`;
  const P_i = () =>
    `<div class="pr"><i ${fs(6.5, '8%', '10%', 'font-style:normal;font-weight:700')}>신분증</i><i style="left:8%;top:30%;width:25%;height:54%;background:#c9c9d2;border-radius:${U(2)}"></i><i style="left:15.500%;top:37%;width:10%;aspect-ratio:1;border-radius:50%;background:#8d8d99"></i><i style="left:11%;top:61%;width:19%;height:23%;border-radius:50% 50% 0 0/80% 80% 0 0;background:#8d8d99"></i>${[
      [40, 34, 34],
      [40, 48, 46],
      [40, 62, 26],
    ]
      .map(
        (b) =>
          `<i style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:5%;background:#a5a5b0;border-radius:9px"></i>`,
      )
      .join(
        '',
      )}<i style="right:8%;bottom:14%;width:${U(13)};height:${U(13)};border-radius:50%;background:conic-gradient(#b9d8e8,#e8c7e0,#d9e6b9,#b9d8e8);opacity:.8"></i></div>`;
  const P_p = () =>
    `<div class="pr" style="mix-blend-mode:normal;color:#CDB47C"><i ${fs(8.5, '50%', '11%', 'font-style:normal;transform:translateX(-50%);letter-spacing:.6px;font-weight:500')}>PASSPORT</i><svg viewBox="0 0 40 40" style="left:50%;top:21%;width:${U(36)};transform:translateX(-50%);fill:none;stroke:currentColor;stroke-width:1.300"><circle cx="20" cy="20" r="14"/><path d="M6 20h28M20 6c-9 8-9 20 0 28M20 6c9 8 9 20 0 28M9 12.500h22M9 27.500h22"/></svg></div>`;
  const P_c = (t) =>
    `<div class="pr" style="mix-blend-mode:normal;color:${t ? 'var(--lt)' : '#d9d9de'}"><span class="lg" style="--l:var(--l-penta);right:7%;top:12%;width:${U(20)};height:${U(16)}"></span><i ${fs(6.5, '8%', '66%', 'font-style:normal;letter-spacing:1px')}>•••• •••• •••• 2027</i>${t ? '<i style="left:0;right:0;bottom:0;height:5%;background:var(--c)"></i>' : ''}</div>`;
  const P_b = (v) =>
    `<div class="pr btp" style="${v ? '' : 'color:#9a9aa3'}">${lg(me(), v ? `left:50%;top:50%;width:${U(38)};height:${U(24)};transform:translate(-50%,-50%) rotate(-90deg)` : `left:50%;top:50%;width:${U(44)};height:${U(22)};transform:translate(-50%,-50%)`)}</div>`;
  const LED = (v) =>
    `<span class="led" style="${v ? `left:50%;bottom:7%;transform:translateX(-50%)` : 'right:8%;bottom:14%'}"><i></i><i></i><i></i><i></i></span>`;
  const Bx = [
      [62, 464, 450, 606],
      [122, 638, 394, 1018],
      [126, 1054, 392, 1225],
      [490, 984, 766, 1246],
    ],
    SB = [400, 250, 852, 960],
    pc = (b) =>
      `left:${b[0] / 8.52}%;top:${b[1] / 12.78}%;width:${(b[2] - b[0]) / 8.52}%;height:${(b[3] - b[1]) / 12.78}%`;
  const inn = (b, g) => {
    const w = (b[2] - b[0]) / 8.52,
      h = (b[3] - b[1]) / 12.78;
    return `left:${((g[0] - b[0] / 8.52) / w) * 100}%;top:${((g[1] - b[1] / 12.78) / h) * 100}%;width:${(g[2] / w) * 100}%;height:${(g[3] / h) * 100}%;right:auto;bottom:auto`;
  };
  const wrap = (b, g, h) =>
    `<div style="position:absolute;mix-blend-mode:${h.includes('mix-blend-mode:normal') ? 'normal' : 'multiply'};${inn(b, g)}">${h}</div>`;
  const TK = () =>
    P_t(G.nw).replace('class="pr tkp"', 'class="pr" style="background:var(--c);color:var(--on);inset:-2px"');
  const PH2 = (k) => {
    const g = G.nw,
      q = (i, h) =>
        `<div class="th" data-i="${i}" style="${pc(Bx[i])}"><div class="sk" style="background-image:var(--c${i});-webkit-mask-image:var(--c${i});mask-image:var(--c${i})">${h}</div></div>`;
    const t = T;
    return `<div class="pp"><div class="im2"><div class="bg"></div>${q(0, wrap(Bx[0], g.t, TK()))}${q(1, wrap(Bx[1], g.p, P_p()) + wrap(Bx[1], g.i, P_i()))}${q(2, wrap(Bx[2], g.c, P_c(1)))}${q(3, wrap(Bx[3], g.b, `<div class="pr" style="color:var(--c)">${lg(me(), `left:50%;top:50%;width:${U(38)};height:${U(24)};transform:translate(-50%,-50%) rotate(-90deg)`)}</div>`))}<div class="sf" data-i="4" style="${pc(SB)};background-image:var(--f-${t})"></div><div class="sn" data-i="4" style="${pc(SB)};background-image:var(--${k}-${t})"></div>${g.hit.map((b, i) => `<button data-c="${i}" aria-label="${IT[i][0]}" style="${box(b)}"><span>${IT[i][0]}</span></button>`).join('')}</div><div class="tp"><b data-left></b><span class="m" data-hint></span></div></div>`;
  };
  const BD = [
    '848,84 1051,90 1047,212 964,210 960,282 908,338 859,338 826,298 830,195 846,195',
    '1232,186 1300,182 1374,192 1398,248 1432,300 1435,350 1412,384 1345,386 1322,362 1286,348 1252,300 1228,216',
    '96,127 273,127 272,350 96,350',
    '295,234 449,234 447,370 463,370 463,406 295,406',
    '336,118 398,121 412,136 411,196 393,214 334,214 317,196 318,136',
    '737,576 772,576 787,633 738,633',
    '808,613 928,613 928,640 943,640 943,668 970,668 970,790 808,790',
    '617,594 697,594 697,688 617,688',
    '508,597 606,597 606,663 508,662',
    '232,580 414,580 411,729 232,729',
    '1287,665 1335,594 1409,632 1362,704',
    '1441,558 1580,560 1580,622 1441,620',
    '1476,330 1580,332 1580,420 1476,418',
  ];
  /* 길 안내 다시 그리기: 도로·인도·건물 앞면을 나란히 맞추고, 길은 인도 위로 한 번만 꺾어요 */
  const RD = 'M966 431H706Q690 431 690 415V400';
  const real2 = (m, vb = '532 206 806 512', z = 1) => {
    const G0 = '#232428',
      RO = '#3a3c42',
      SW = '#2d2f34',
      B = '#303238',
      BS = '#42444b',
      t = (x, y, s, s2, f, w = 500, a = 'middle', o = '') =>
        `<text x="${x}" y="${y}" text-anchor="${a}" ${o} style="font-size:${s * z}px;font-weight:${w};fill:${f}">${s2}</text>`,
      halo = (c) => `paint-order="stroke" stroke="${c}" stroke-width="${7 * z}" stroke-linejoin="round"`,
      ex = (x, y, n, on) => {
        const r = (on ? 17 : 11) * z;
        return `<g transform="translate(${x} ${y})"><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.28}" fill="${on ? '#F7C600' : '#4a4c54'}"/>${t(0, ((r * 0.42) / z) * z, on ? 24 : 16, n, on ? '#111' : '#d5d5dc', 700)}</g>`;
      };
    const walk = {
      arrow: `<path d="${RD}" fill="none" stroke="#fff" stroke-width="${15 * z}" stroke-linecap="round"/><g fill="none" stroke="#232428" stroke-width="${2.6 * z}" stroke-linecap="round" stroke-linejoin="round">${[934, 906, 878, 850, 734].map((x) => `<path d="M${x + 3.5 * z} ${431 - 4.5 * z}l${-5 * z} ${4.5 * z}l${5 * z} ${4.5 * z}"/>`).join('')}</g>`,
      dots: `<path d="${RD}" fill="none" stroke="#fff" stroke-width="${10 * z}" stroke-linecap="round" stroke-dasharray=".1 ${17.5 * z}"/>`,
      blue: `<path d="${RD}" fill="none" stroke="#1b4fb8" stroke-width="${17 * z}" stroke-linecap="round"/><path d="${RD}" fill="none" stroke="#5B96FF" stroke-width="${11 * z}" stroke-linecap="round"/>`,
      fill: `<path d="M978 415H674V402H706V415M674 415H978V447H674Z" fill="var(--c)"/><path d="M674 400H706V447H674Z" fill="var(--c)"/>`,
      none: `<g fill="none" stroke="#fff" stroke-width="${2.5 * z}"><path d="M690 431H966M690 421V441M966 421V441"/></g>`,
    }[m === 'zoom' ? 'arrow' : m];
    const pin =
      m === 'none'
        ? `<circle cx="690" cy="400" r="0"/>`
        : `<g transform="translate(690 401) scale(${z})"><path d="M0 0C-6-9-14-14-14-24A14 14 0 1 1 14-24C14-14 6-9 0 0Z" fill="#fff"/><circle cy="-24" r="5.500" fill="var(--c)"/></g>`;
    return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="종각역 1번 출구에서 종로 인도를 따라 93m 걸으면 그랑서울 입구"><rect x="0" y="0" width="1700" height="900" fill="${G0}"/><path d="M1240 562 1428 550V760H1136Z" fill="#29332d"/><path d="M0 415H1010L1062 400 1090 360 1012 447H0ZM0 525H905L960 557H0Z" fill="${SW}"/><g fill="none" stroke="${RO}" stroke-linejoin="round"><path d="M0 486H1700" stroke-width="78"/><path d="M1162 -20 1134 380 1120 500 1084 800" stroke-width="34"/><path d="M948 460Q1040 440 1092 365L1128 296Q1160 372 1215 424L1290 458M905 516Q1015 545 1062 625L1090 700Q1132 600 1182 562L1240 512" stroke-width="24"/><path d="M462 60 512 240 524 460" stroke-width="16"/><path d="M781 20V228L808 288 892 460" stroke-width="16"/><path d="M556 697H680Q700 697 712 716L728 760" stroke-width="10"/></g>
<g stroke="#8d8f98" stroke-width="2.600">${[866, 871.5, 877, 882.5, 888].map((x) => `<path d="M${x - 1} 418V444"/>`).join('')}</g><path d="M0 486H1040M1200 486H1700" stroke="#5a5c65" stroke-width="2" stroke-dasharray="16 13"/>
<g fill="${B}" stroke="${BS}" stroke-width="1.500" stroke-linejoin="round">${BD.map((p) => `<polygon points="${p}"/>`).join('')}</g><path d="M551 265H752L779 304 824 395H551Z" fill="var(--c)" stroke="var(--c)" stroke-width="7" stroke-linejoin="round"/>
${m === 'zoom' ? '' : t(918, 262, 20, 'SC제일은행', '#9b9da6') + t(1238, 300, 20, '종로타워', '#9b9da6', 500, 'start') + t(1262, 660, 20, '보신각', '#9b9da6') + t(888, 650, 20, '영풍문고', '#9b9da6') + t(1152, 300, 19, '우정국로', '#9b9da6', 500, 'middle', 'transform="rotate(-86 1152 300)"')}${t(m === 'zoom' ? 742 : 600, m === 'zoom' ? 478 : 494, 21, '종로', '#c9cad0')}
${t(m === 'zoom' ? 728 : 670, m === 'zoom' ? 328 : m === 'none' ? 336 : 312, 30, '그랑서울', 'var(--on)', 700)}${t(m === 'zoom' ? 728 : 670, m === 'zoom' ? 345 : m === 'none' ? 366 : 340, 20, '타워1, 3층 LoL PARK', 'var(--on)')}
${m === 'zoom' ? '' : ex(1091, 236, '2') + ex(1010, 632, '5') + ex(945, 592, '6')}${walk}${pin}${ex(m === 'none' ? 986 : 966, 431, '1', 1)}${t(m === 'none' ? 1010 : 966 + 24 * z, 431 + 8 * z, 21, '1번 출구', '#fff', 700, 'start', halo(G0))}
${m === 'zoom' ? '' : `<g transform="translate(1121 486)"><circle r="20" fill="#0052A4" stroke="#fff" stroke-width="2.500"/>${t(0, 8, 22, '1', '#fff', 700)}</g>${t(1149, 494, 23, '종각역', '#fff', 700, 'start', halo(RO))}`}
<g transform="translate(${m === 'zoom' ? 800 : 792} 431)"><rect x="${-33 * z}" y="${-15 * z}" width="${66 * z}" height="${30 * z}" rx="${15 * z}" fill="${m === 'none' ? SW : '#17181b'}" ${m === 'none' ? '' : `stroke="#fff" stroke-width="${1.5 * z}"`}/>${t(0, 7 * z, 20, '93m', '#fff', 700)}</g></svg>`;
  };
  const GO = () =>
    `<div class="mz2">${real2('blue')}</div><p class="at">© OpenStreetMap 기여자 자료를 참고해 그림</p><div class="lk2"><a href="https://map.naver.com/p/search/%EB%A1%A4%ED%8C%8C%ED%81%AC" target="_blank" rel="noopener">네이버 지도로 열기</a><a href="https://map.kakao.com/?q=%EB%A1%A4%ED%8C%8C%ED%81%AC" target="_blank" rel="noopener">카카오맵으로 열기</a></div><ol class="w3">${[
      ['종각역 1번 출구로 나오기', '지하철 1호선'],
      ['종로 큰길을 따라 93m 걷기', '오른쪽 큰 건물이 그랑서울이에요'],
      ['타워1 3층으로 올라가기', 'LoL PARK 도착'],
    ]
      .map((s, i) => `<li><span class="n">${i + 1}</span><div><b>${s[0]}</b><small>${s[1]}</small></div></li>`)
      .join(
        '',
      )}</ol><div class="ad"><div>서울 종로구 종로 33, 그랑서울<small>Gran Seoul, 33 Jong-ro, Jongno-gu</small></div><button data-ad>주소 복사</button></div>`;

  const C = [
    ['train', '가는 길', '1번 출구에서 93m', GO],
    ['clock', '타임라인', '17:00 시작', T2],
    ['pin', '기본 정보', '그랑서울 3층', F4],
    ['walk', '경기 전후', '도보 10분', P2],
  ];
  const W2 = () =>
    `<div class="wl2">${C.map((c, i) => `<div class="cd ${i ? '' : 'on'}"><button class="hh" data-w aria-expanded="${!i}">${ic(c[0])}${c[1]}<span class="m">${c[2]}</span><span class="p0" aria-hidden="true">${i ? '+' : '−'}</span></button><div class="x"><div><div class="in">${c[3]()}</div></div></div></div>`).join('')}<button class="bt" data-seat>좌석 시야 보러 가기</button></div>`;
  D.push({
    id: 7,
    html: () => `<div class="n7">${PH2('s')}${W2()}</div>`,
    init: (r, pg) => {
      const f = () => {
        $$('.im2 [data-i]', r).forEach((e) => e.classList.toggle('dn', done.has(+e.dataset.i)));
        $('[data-hint]', r).textContent = done.size < 5 ? '챙긴 물건을 눌러 주세요' : '이제 출발해도 돼요';
      };
      r.addEventListener('chk', f);
      f();
      r.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.ad != null) {
          const t = '서울 종로구 종로 33, 그랑서울',
            no = () => toast(t);
          return navigator.clipboard
            ? navigator.clipboard.writeText(t).then(() => toast('주소를 복사했어요'), no)
            : no();
        }
        if (b.dataset.w == null) return;
        const me = b.parentElement,
          o = !me.classList.contains('on');
        $$('.cd', r).forEach((c) => {
          const v = c === me && o;
          c.classList.toggle('on', v);
          c.firstElementChild.setAttribute('aria-expanded', v);
          $('.p0', c).textContent = v ? '−' : '+';
        });
        if (o)
          setTimeout(() => {
            const p = pg.getBoundingClientRect(),
              q = me.getBoundingClientRect(),
              over = q.bottom - p.bottom + 12,
              up = q.top - p.top - 12;
            if (up < 0 || over > 0)
              pg.scrollBy({ top: up < 0 ? up : Math.min(over, up), behavior: calm ? 'auto' : 'smooth' });
          }, 470);
      });
    },
  });
  done.clear();
  mount(7);
}

// Esc 키로 닫기
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') parent.postMessage('penta:close', '*');
});
