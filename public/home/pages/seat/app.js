(function () {
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';

  /* =========================================================
   1. 롤파크 좌석 데이터 (평면도 픽셀 좌표 기준, 1px = 5cm)
   - origin: 1열 1번 좌석 위치
   - rowDir: 열이 늘어나는 방향(무대에서 멀어지는 방향)
   - seatDir: 같은 열 안에서 번호가 늘어나는 방향
   ========================================================= */
  const GAP = 11.3; // 옆 좌석 간격(px) : 3D 좌석 0.565m 와 같음
  const ROW = 16.4; // 앞뒤 열 간격(px) : 3D 열 0.82m 와 같음 (3D에서 내려다본 모습과 지도가 그대로 겹치게)
  const S = 0.05; // px → m
  const STAGE = [305, 165]; // 무대 중심
  const CATS = [
    { id: 'R', name: 'R석', price: 33000, sw: '#d9dbe0' },
    { id: 'S', name: 'S석', price: 27500, sw: '#8d9098' },
    { id: 'A', name: 'A석', price: 22000, sw: '#4a4c53' },
  ];
  const SECTIONS = [
    {
      id: 'A',
      origin: [131, 63],
      rowDir: [-1, 0],
      seatDir: [0, 1],
      counts: [7, 7, 7, 7, 7, 7, 7, 7],
      label: [146, 98],
      cat: 'A',
      side: '블루 진영 쪽',
    },
    {
      id: 'B',
      origin: [131, 160],
      rowDir: [-1, 0],
      seatDir: [0, 1],
      counts: [7, 7, 8, 8, 8, 9, 9, 9],
      label: [146, 192],
      cat: 'A',
      side: '블루 진영 쪽',
    },
    {
      id: 'C',
      origin: [152, 283],
      rowDir: [-0.4, 0.917],
      seatDir: [0.917, 0.4],
      counts: [4, 5, 6, 6, 7, 8, 8, 9],
      label: [180, 282],
      cat: 'S',
      side: '블루 진영 앞',
    },
    {
      id: 'D',
      origin: [279, 338],
      rowDir: [0, 1],
      seatDir: [1, 0],
      counts: [6, 7, 7, 8, 8, 9],
      label: [300, 322],
      cat: 'R',
      side: '무대 정면',
    },
    {
      id: 'E',
      origin: [393, 334],
      rowDir: [0.36, 0.933],
      seatDir: [0.933, -0.36],
      counts: [5, 6, 7, 8, 9, 10, 10, 10],
      label: [402, 306],
      cat: 'S',
      side: '레드 진영 앞',
    },
    {
      id: 'F',
      origin: [483, 268],
      rowDir: [1, 0],
      seatDir: [0, -1],
      counts: [6, 6, 7, 7, 8, 8, 9, 9],
      label: [466, 236],
      cat: 'A',
      side: '레드 진영 쪽',
    },
    {
      id: 'G',
      origin: [483, 73],
      rowDir: [1, 0],
      seatDir: [0, 1],
      counts: [6, 6, 6, 6, 6, 6, 6, 6],
      label: [466, 100],
      cat: 'A',
      side: '레드 진영 쪽',
    },
  ];
  let seed = 21;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const won = (n) => '₩' + n.toLocaleString('ko-KR');

  SECTIONS.forEach((s, si) => {
    s.index = si;
    s.seats = [];
    // 관객 기준 오른쪽 방향 (화면 좌표, y 아래)
    const f = [-s.rowDir[0], -s.rowDir[1]];
    const right = [-f[1], f[0]];
    s.flip = s.seatDir[0] * right[0] + s.seatDir[1] * right[1] < 0; // 번호가 왼쪽으로 증가하면 표시 뒤집기
    s.counts.forEach((n, r) => {
      const row = [];
      for (let k = 0; k < n; k++) {
        const x = s.origin[0] + s.rowDir[0] * r * ROW + s.seatDir[0] * k * GAP;
        const y = s.origin[1] + s.rowDir[1] * r * ROW + s.seatDir[1] * k * GAP;
        row.push({ sec: s, r, k, x, y, taken: false });
      }
      s.seats.push(row);
    });
    s.angle = (Math.atan2(s.seatDir[1], s.seatDir[0]) * 180) / Math.PI;
  });

  /* 볼록 껍질 (구역 터치 영역) */
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [],
      up = [];
    for (const p of pts) {
      while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (const p of pts.slice().reverse()) {
      while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  /* =========================================================
   2. 2D 평면도
   ========================================================= */
  const svg = $('map');
  const BASE_VB = [0, 10, 612, 452];
  let vb = BASE_VB.slice();
  const setVB = (v) => svg.setAttribute('viewBox', v.map((n) => n.toFixed(2)).join(' '));
  setVB(vb);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  };

  // 관객석 U자 바닥
  el('path', {
    d: 'M15,45 H170 V165 A135,135 0 0 0 440,165 V45 H596 V300 Q596,440 305,440 Q15,440 15,300 Z',
    fill: '#1a1b1f',
    stroke: '#2c2d33',
    'stroke-width': 3,
  });
  // 무대
  el('circle', { cx: 305, cy: 165, r: 128, fill: '#25262b' });
  el('circle', { cx: 305, cy: 165, r: 112, fill: '#33353b' });
  el('text', {
    x: 305,
    y: 176,
    'text-anchor': 'middle',
    'font-size': 30,
    'font-weight': 800,
    fill: '#5d6068',
    'letter-spacing': 2,
  }).textContent = 'STAGE';
  svg.lastChild.setAttribute('class', 'stg');
  // 스크린
  const scr = (x, y, w, h, rot) => {
    el('rect', { x, y, width: w, height: h, fill: '#050506', rx: 1.5, class: 'scrn' });
    const t = el('text', {
      x: x + w / 2,
      y: y + h / 2 + 4,
      'text-anchor': 'middle',
      'font-size': 12,
      'font-weight': 700,
      fill: '#e9e9ec',
      transform: rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : '',
    });
    t.textContent = 'screen';
    t.setAttribute('class', 'scr');
  };
  scr(208, 95, 15, 128, 90);
  scr(397, 95, 15, 128, 90);
  scr(226, 232, 165, 14, 0);
  // 진영 라벨
  el('text', {
    x: 145,
    y: 8,
    'text-anchor': 'middle',
    'font-size': 17,
    'font-weight': 900,
    fill: '#6488cf',
    'letter-spacing': 0.5,
  }).textContent = 'BLUE HOME';
  el('text', {
    x: 468,
    y: 8,
    'text-anchor': 'middle',
    'font-size': 17,
    'font-weight': 900,
    fill: '#cf6a70',
    'letter-spacing': 0.5,
  }).textContent = 'RED AWAY';
  // 카메라
  el('rect', { x: 270, y: 396, width: 96, height: 17, rx: 2, fill: '#2b2c31' });
  el('text', { x: 318, y: 408, 'text-anchor': 'middle', 'font-size': 9, fill: '#7a7c84' }).textContent = '';

  let catFilter = null;
  SECTIONS.forEach((s) => {
    const g = el('g', {});
    const corners = [];
    s.seats.flat().forEach((seat) => {
      const half = GAP / 2;
      corners.push(
        [seat.x - half, seat.y - half],
        [seat.x + half, seat.y - half],
        [seat.x + half, seat.y + half],
        [seat.x - half, seat.y + half],
      );
      seat.rect = el(
        'rect',
        {
          class: 'sr',
          x: seat.x - 4.9,
          y: seat.y - 4.9,
          width: 9.8,
          height: 9.8,
          rx: 1.6,
          transform: `rotate(${s.angle} ${seat.x} ${seat.y})`,
        },
        g,
      );
    });
    // 열 번호
    s.counts.forEach((n, r) => {
      const x = s.origin[0] + s.rowDir[0] * r * ROW - s.seatDir[0] * GAP * 1.05;
      const y = s.origin[1] + s.rowDir[1] * r * ROW - s.seatDir[1] * GAP * 1.05;
      el(
        'text',
        {
          class: 'rowIndex',
          x,
          y: y + 1.8,
          'text-anchor': 'middle',
          'font-size': 5,
          'font-weight': 700,
          fill: '#9299aa',
        },
        g,
      ).textContent = r + 1;
    });
    s.hullPts = hull(corners);
    s.hit = el(
      'polygon',
      {
        points: s.hullPts.map((p) => p.join(',')).join(' '),
        class: 'secHit',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      },
      g,
    );
    s.lbl = el(
      'text',
      { x: s.label[0], y: s.label[1], 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800 },
      g,
    );
    s.lbl.textContent = s.id;
    g.addEventListener('click', () => pickSection(s));
    s.g = g;
  });
  const world = el('g', { id: 'arenaMap' });
  for (const child of [...svg.children]) if (child !== world) world.appendChild(child);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  for (const child of world.children) if (child.tagName !== 'g') child.classList.add('context');
  const app = $('app'),
    zones = $('zones');
  const defs = el('defs', {}, svg);
  function gradient(id, stops, linear = false) {
    const g = el(linear ? 'linearGradient' : 'radialGradient', { id }, defs);
    for (const [offset, c, opacity] of stops) el('stop', { offset, 'stop-color': c, 'stop-opacity': opacity }, g);
  }
  gradient('pearl', [
    [0, '#a3d1ff', 1],
    [0.65, '#e5f3ff', 1],
    [1, '#ffffff', 1],
  ]);
  gradient('aura', [
    [0, '#fff', 0.97],
    [0.43, '#82c6ff', 0.94],
    [0.65, '#4196ff', 0.47],
    [1, '#439cff', 0],
  ]);
  gradient(
    'blueLane',
    [
      [0, '#104684', 0.45],
      [0.25, '#195fa9', 0.71],
      [0.72, '#195fa9', 0.71],
      [1, '#104684', 0.45],
    ],
    true,
  );
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let travel = null,
    focusOffset = { x: 0, y: 0, z: 1 };
  function focusSeat(o, immediate = false) {
    if (travel) cancelAnimationFrame(travel);
    const s = state.sec;
    if (!s) return;
    const p = focusOffset,
      angle = (s.turn * Math.PI) / 180;
    const dx = o ? o.x - s.center[0] : 0,
      dy = o ? o.y - s.center[1] : 0;
    const dest = {
      x: (dx * Math.cos(angle) - dy * Math.sin(angle)) * 0.075,
      y: (dx * Math.sin(angle) + dy * Math.cos(angle)) * 0.21,
      z: o ? 1.085 : 1,
    };
    const t0 = performance.now();
    function frame(t) {
      let f = immediate || reduced.matches ? 1 : easeOut(Math.min(1, (t - t0) / 345));
      focusOffset = { x: p.x + (dest.x - p.x) * f, y: p.y + (dest.y - p.y) * f, z: p.z + (dest.z - p.z) * f };
      locate(progress);
      travel = f < 1 ? requestAnimationFrame(frame) : null;
    }
    frame(t0);
  }
  function switchZone(s) {
    if (busy || !state.sec || state.sec === s) return;
    busy = true;
    focusSeat(null, true);
    const old = state.sec;
    const step = () => {
      state.view = 'section';
      state.sec = s;
      state.seat = null;
      busy = false;
      paintMap();
      updateSheet();
      locate(1);
    };
    if (reduced.matches) return step();
    const dir = Math.sign(s.index - old.index);
    const outgoing = svg.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateX(' + -dir * 45 + 'px)' },
      ],
      { duration: 135, fill: 'forwards' },
    );
    outgoing.onfinish = () => {
      step();
      outgoing.cancel();
      const incoming = svg.animate(
        [
          { opacity: 0, transform: 'translateX(' + dir * 45 + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 215, easing: 'ease-out' },
      );
    };
  }
  function createZone(s) {
    const button = document.createElement('button');
    button.textContent = s.id;
    button.setAttribute('aria-label', s.id + '구역');
    button.onclick = () => switchZone(s);
    zones.append(button);
    s.tab = button;
    const lane = el('g', {}, s.g);
    s.g.insertBefore(lane, s.labels);
    s.stripes = s.seats.map((row) => {
      const first = row[0],
        last = row[row.length - 1],
        x = (first.x + last.x) / 2,
        y = (first.y + last.y) / 2;
      return el(
        'rect',
        {
          class: 'ribbon',
          x: (-row.length * GAP) / 2 - 0.7,
          y: -6.6,
          width: row.length * GAP + 1.4,
          height: 13.2,
          rx: 2.1,
          transform: 'translate(' + x + ' ' + y + ') rotate(' + -s.turn + ')',
        },
        lane,
      );
    });
  }
  function makeChair(o, node) {
    o.node = node;
    node.setAttribute('class', 'choice');
    node.setAttribute('role', 'button');
    const icon = el('g', { 'pointer-events': 'none' }, node);
    o.icon = icon;
    el('circle', { r: 10, fill: 'url(#aura)', class: 'lit' }, icon);
    el('rect', { x: -4.9, y: -4.9, width: 9.8, height: 9.8, rx: 1.4, class: 'pad' }, icon);
    el('text', { y: 1.75, 'font-size': 4.8, 'font-weight': 750 }, icon).textContent = o.k + 1;
    el('rect', { x: -5.65, y: -7.4, width: 11.3, height: 14.8, class: 'tap' }, node);
    node.onkeydown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !busy && state.sec === o.sec) {
        e.preventDefault();
        pickSeat(o);
      }
    };
  }
  function styleSelection() {
    app.classList.toggle('inZone', !!state.sec);
    app.classList.toggle('hasSeat', !!state.seat);
    $('demo').textContent = state.sec ? '전체' : '체험';
    $('demo').title = state.sec ? '전체 배치도' : 'D구역 3열 3번에서 보기';
    if (state.sec)
      $('sectionCaption').innerHTML =
        '<b>' + state.sec.id + '구역</b><span>' + catOf(state.sec).name + ' · ' + state.sec.side + '</span>';
    navSeats();
    for (const s of SECTIONS) {
      const active = s === state.sec && state.view === 'section',
        sel = active && state.seat;
      s.tab.setAttribute('aria-current', String(s === state.sec));
      s.g.classList.toggle('hasPick', !!sel);
      if (active) {
        s.hit.setAttribute('fill', '#101e31');
        s.hit.setAttribute('stroke', '#325173');
      }
      for (let i = 0; i < s.seats.length; i++) {
        const same = !!sel && i === sel.r;
        s.rowLabels[i].classList.toggle('current', same);
        s.stripes[i].classList.toggle('visible', same);
        for (const o of s.seats[i]) {
          o.node.classList.toggle('same', same);
          o.node.classList.toggle('chosen', o === sel);
          o.node.setAttribute('tabindex', active ? '0' : '-1');
          o.node.setAttribute('aria-pressed', String(o === sel));
        }
      }
    }
  }
  function pickSeat(o) {
    if (busy || state.sec !== o.sec || state.view !== 'section') return;
    if (state.seat === o) return;
    state.seat = o;
    paintMap();
    updateSheet();
    focusSeat(o);
    if (!reduced.matches) {
      o.icon.style.transformBox = 'fill-box';
      o.icon.style.transformOrigin = 'center';
      o.icon.animate(
        [{ transform: 'scale(.9)' }, { transform: 'scale(1.14)', offset: 0.45 }, { transform: 'scale(1)' }],
        { duration: 330, easing: 'ease-out' },
      );
      $('shBig').animate(
        [
          { opacity: 0.35, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 185 },
      );
    }
  }
  function launch() {
    if (!state.seat || busy) return;
    if (reduced.matches) return enter3D();
    busy = true;
    if (travel) {
      cancelAnimationFrame(travel);
      travel = null;
    }
    const seat = state.seat,
      box = svg.viewBox.baseVal;
    const sx = box.x,
      sy = box.y,
      w = box.width,
      h = box.height;
    const center = svg.createSVGPoint();
    center.x = seat.x;
    center.y = seat.y;
    const at = center.matrixTransform(world.transform.baseVal.consolidate().matrix);
    const base = world.getAttribute('transform'),
      layer = $('threeLayer');
    const smooth = (t) => {
      t = Math.max(0, Math.min(1, t));
      return t * t * (3 - 2 * t);
    };
    const dx = (at.x - sx) / w,
      dy = (at.y - sy) / h;
    function plan(e) {
      const z = 1 + 2.16 * e,
        tilt = 0.28 * e * e;
      const x = dx + (0.5 - dx) * e,
        y = dy + (0.64 - dy) * e;
      setVB([at.x - (x * w) / z, at.y - (y * h) / z, w / z, h / z]);
      world.setAttribute('transform', 'translate(0 ' + at.y * tilt + ') scale(1 ' + (1 - tilt) + ') ' + base);
    }
    try {
      if (!T) init3D();
      current = seat;
      T.mode = 'arrival';
      resetView();
    } catch (e) {
      busy = false;
      restorePlan();
      console.error(e);
      $('shSmall').textContent = '3D를 열 수 없습니다. WebGL 설정을 확인하세요.';
      return;
    }
    const eye = eyeOf(seat),
      target = lookTarget(),
      forward = target.clone().sub(eye).setY(0).normalize();
    function renderView(p) {
      const u = 1 - p;
      T.camera.position.copy(eye).addScaledVector(forward, -0.26 * u);
      T.camera.position.y += 0.64 * u;
      T.look.pitch = -0.51 * u;
      T.cur.copy(lookTarget());
      T.camera.lookAt(T.cur);
      T.renderer.render(T.scene, T.camera);
      dirty = false;
    }
    layer.classList.add('arriving');
    layer.style.transition = 'none';
    layer.style.opacity = '0';
    renderView(0);
    layer.classList.remove('hidden');
    app.classList.add('entering');
    let start;
    function frame(t) {
      start ??= t;
      const elapsed = t - start;
      const fade = smooth((elapsed - 390) / 395);
      if (elapsed < 800) plan(smooth(elapsed / 790));
      layer.style.opacity = String(fade);
      if (fade > 0) renderView(smooth((elapsed - 400) / 730));
      if (elapsed < 1130) {
        requestAnimationFrame(frame);
        return;
      }
      T.mode = 'seat';
      T.look.pitch = 0;
      busy = false;
      layer.style.opacity = '';
      layer.classList.remove('arriving');
      $('hdr').style.opacity = 0;
      locate(1);
    }
    requestAnimationFrame(frame);
  }

  function restorePlan() {
    app.classList.remove('entering');
    locate(1);
  }
  function navSeats() {
    const o = state.seat,
      s = state.sec,
      cap = $('sectionCaption');
    if (!s || !o) return;
    cap.innerHTML = '';
    const row = s.seats[o.r];
    function arrow(direction) {
      const target = row[o.k + direction * (s.flip ? -1 : 1)];
      const button = document.createElement('button');
      button.disabled = !target;
      button.setAttribute('aria-label', direction < 0 ? '왼쪽 좌석' : '오른쪽 좌석');
      button.innerHTML =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        (direction < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') +
        '"/></svg>';
      button.onclick = () => pickSeat(target);
      cap.appendChild(button);
    }
    arrow(-1);
    const title = document.createElement('strong');
    title.textContent = '옆자리 이동';
    cap.appendChild(title);
    arrow(1);
  }

  for (const s of SECTIONS) {
    const a = Math.atan2(s.rowDir[0], s.rowDir[1]),
      c = Math.cos(a),
      d = Math.sin(a);
    s.turn = (a * 180) / Math.PI;
    const list = s.seats.flat(),
      xs = list.map((o) => o.x * c - o.y * d),
      ys = list.map((o) => o.x * d + o.y * c);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2,
      y = (Math.min(...ys) + Math.max(...ys)) / 2;
    s.center = [x * c + y * d, y * c - x * d];
    s.extent = [Math.max(...xs) - Math.min(...xs) + GAP, Math.max(...ys) - Math.min(...ys) + ROW];
    s.hit.setAttribute('stroke-width', '.58');
    s.g.insertBefore(s.hit, s.g.firstChild);
    s.labels = el(
      'g',
      { class: 'digits', 'text-anchor': 'middle', 'font-size': 4.2, 'font-weight': 750, fill: '#101116' },
      s.g,
    );
    createZone(s);
    for (const o of list) {
      const node = el('g', { transform: 'translate(' + o.x + ' ' + o.y + ') rotate(' + -s.turn + ')' }, s.labels);
      makeChair(o, node);
      node.setAttribute('aria-label', s.id + '구역 ' + (o.r + 1) + '열 ' + (o.k + 1) + '번');
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!busy && state.sec === s) pickSeat(o);
      });
    }
    s.lbl.setAttribute('transform', 'rotate(' + -s.turn + ' ' + s.label.join(' ') + ')');
    s.lbl.removeAttribute('transform');
    s.rowLabels = [...s.g.querySelectorAll('.rowIndex')];
  }
  function locate(q) {
    progress = q;
    if (state.sec)
      for (const label of state.sec.rowLabels)
        label.setAttribute(
          'transform',
          'rotate(' +
            -state.sec.turn * q +
            ' ' +
            label.getAttribute('x') +
            ' ' +
            (Number(label.getAttribute('y')) - 1.8) +
            ')',
        );
    const s = state.sec;
    if (!s || q === 0) {
      setVB(BASE_VB);
      world.removeAttribute('transform');
      return;
    }
    const ratio = svg.clientWidth / Math.max(1, svg.clientHeight);
    const w0 = Math.max(BASE_VB[2], BASE_VB[3] * ratio),
      w1 = Math.max(s.extent[0] + 30, (s.extent[1] + 40) * ratio);
    const w = (w0 * Math.pow(w1 / w0, q)) / focusOffset.z,
      h = w / ratio;
    const cx = 306 + (s.center[0] - 306) * q,
      cy = 236 + (s.center[1] - 236) * q;
    setVB([cx - w / 2 + focusOffset.x, cy - h / 2 + h * 0.035 * q + focusOffset.y, w, h]);
    world.setAttribute('transform', 'rotate(' + q * s.turn + ' ' + cx + ' ' + cy + ')');
  }
  addEventListener('resize', () => {
    if (!app.classList.contains('entering')) locate(progress);
  });
  function paintMap() {
    for (const s of SECTIONS) {
      const selected = state.sec === s,
        focused = state.view === 'section';
      s.g.classList.toggle('focused', selected && focused);
      s.g.style.opacity = state.sec && !selected ? 0.19 : catFilter && s.cat !== catFilter ? 0.26 : 1;
      s.hit.setAttribute('fill', selected ? (focused ? '#232327' : '#336cab') : 'transparent');
      s.hit.setAttribute('stroke', selected ? '#80b7f9' : 'transparent');
      s.lbl.setAttribute('fill', selected ? '#c4e3ff' : '#bcc0cf');
      s.lbl.style.opacity = selected && focused ? 0 : 1;
      for (const o of s.seats.flat())
        o.rect.setAttribute(
          'fill',
          o === state.seat ? '#ffd13a' : selected && !focused ? '#c9e7ff' : selected ? '#c7c9d0' : '#a7abb3',
        );
    }
    styleSelection();
    $('cats').classList.toggle('inactive', !!state.sec);
    $('sectionCaption').classList.toggle('on', state.view === 'section');
    $('backBtn').style.visibility = 'visible';
    $('contBtn').disabled = !state.seat || busy;
  }

  /* 카테고리 칩 */
  CATS.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'cat';
    b.dataset.c = c.id;
    b.innerHTML = '<i style="background:' + c.sw + '"></i>' + c.name;
    b.onclick = () => {
      catFilter = catFilter === c.id ? null : c.id;
      [...$('cats').children].forEach((x) => {
        x.classList.toggle('on', x.dataset.c === catFilter);
        x.classList.toggle('off', !!catFilter && x.dataset.c !== catFilter);
      });
      paintMap();
    };
    $('cats').appendChild(b);
  });

  /* =========================================================
   3. 화면 상태 · 시트
   ========================================================= */
  const state = { view: 'map', sec: null, seat: null };
  const catOf = (s) => CATS.find((c) => c.id === s.cat);
  function updateSheet() {
    const s = state.sec;
    if (!s) {
      $('shSmall').textContent = '지도에서 구역을 눌러주세요';
      $('shBig').textContent = '구역을 선택하세요';
      $('contBtn').classList.remove('on');
      return;
    }
    if (!state.seat) {
      $('shSmall').textContent = `${s.id}구역 · ${catOf(s).name}`;
      $('shBig').textContent = '좌석을 선택하세요';
      $('contBtn').classList.remove('on');
    } else {
      $('shSmall').textContent = catOf(s).name + ' · ' + s.side;
      $('shBig').textContent = s.id + '구역 ' + (state.seat.r + 1) + '열 ' + (state.seat.k + 1) + '번';
      $('contBtn').classList.add('on');
    }
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function animate(dur, fn, done) {
    const t0 = performance.now();
    (function f() {
      const k = Math.max(0, Math.min(1, (performance.now() - t0) / dur));
      fn(ease(k));
      if (k < 1) requestAnimationFrame(f);
      else done && done();
    })();
  }

  let busy = false;
  function pickSection(s, preview = false) {
    if (busy || state.sec || (!preview && catFilter && s.cat !== catFilter)) return;
    busy = true;
    state.sec = s;
    state.seat = null;
    state.view = 'moving';
    $('sectionCaption').innerHTML = '<b>' + s.id + '구역</b><span>' + catOf(s).name + ' · ' + s.side + '</span>';
    paintMap();
    updateSheet();
    const finish = () => {
      state.view = 'section';
      busy = false;
      locate(1);
      paintMap();
      updateSheet();
      if (preview) {
        pickSeat(s.seats[2][2]);
        enter3D();
      }
    };
    if (preview || reduced.matches) return finish();
    animate(
      870,
      (e) => {
        locate(e);
        if (e > 0.54 && state.view !== 'section') {
          state.view = 'section';
          paintMap();
        }
      },
      finish,
    );
  }
  function backToMap() {
    if (busy || !state.sec) return;
    busy = true;
    focusSeat(null, true);
    state.seat = null;
    state.view = 'moving';
    paintMap();
    $('shSmall').textContent = '지도에서 구역을 눌러주세요';
    $('shBig').textContent = '구역을 선택하세요';
    $('contBtn').classList.remove('on');
    const done = () => {
      state.sec = null;
      state.view = 'map';
      busy = false;
      locate(0);
      paintMap();
      updateSheet();
    };
    if (reduced.matches) return done();
    animate(690, (e) => locate(1 - e), done);
  }
  $('backBtn').onclick = () => (state.sec ? backToMap() : parent.postMessage('penta:close', '*'));
  $('contBtn').onclick = launch;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && T?.mode !== 'seat' && state.sec) backToMap();
  });

  /* =========================================================
   4. 3D 롤파크
   ========================================================= */
  const to3 = (x, y) => [(x - STAGE[0]) * S, (y - STAGE[1]) * S];
  const seatFloor = (r) => 0.46 + r * 0.32; // 계단식 좌석 높이
  let T = null;
  const extraAnim = {};

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    t.userData = { c, g, draw };
    return t;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function labelSprite(text, color, w = 1.1) {
    const t = canvasTex(256, 96, (g) => {
      roundRect(g, 8, 8, 240, 80, 40);
      g.fillStyle = color;
      g.fill();
      g.fillStyle = '#fff';
      g.font = '800 46px Pretendard, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 128, 50);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
    sp.scale.set(w, w * 0.375, 1);
    sp.renderOrder = 5;
    return sp;
  }

  function init3D() {
    const layer = $('threeLayer');
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.max(1.25, Math.min(devicePixelRatio, 2)));
    layer.insertBefore(renderer.domElement, layer.firstChild);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060608');
    scene.fog = new THREE.Fog('#050507', 28, 62);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.065, 65);

    /* ================= 롤파크 공간 (사람 없음 · 공간과 물품 중심) ================= */
    const BLUE = '#315aff',
      ORANGE = '#ff334a',
      VIOLET = '#7b52ff',
      LEDBLUE = '#3d5cff';
    const std = (c, r = 0.6, m = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const glow = (c) => new THREE.MeshBasicMaterial({ color: c });
    const players = [];
    const add = (m, x, y, z, p) => {
      m.position.set(x, y, z);
      (p || scene).add(m);
      return m;
    };

    const PI = Math.PI,
      metal = std('#282939', 0.4, 0.45),
      dark = std('#10111b'),
      silver = std('#a2a7be', 0.32, 0.42);
    const box = (w, h, d, m, x, y, z, p) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, p);
    const group = (x, y, z, a = 0, p) => {
      const o = add(new THREE.Group(), x, y, z, p);
      o.rotation.y = a;
      return o;
    };
    const card = (w, h, map, x, y, z, p) =>
      add(
        new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
        ),
        x,
        y,
        z,
        p,
      );
    function brand(g, x, y, s) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      g.fillStyle = 'white';
      g.beginPath();
      g.moveTo(-105, -46);
      g.lineTo(0, -20);
      g.lineTo(105, -46);
      g.lineTo(0, 40);
      g.closePath();
      g.fill();
      g.textAlign = 'center';
      g.font = '900 55px Arial';
      g.fillText('LCK', 0, 96);
      g.restore();
    }
    const logo = canvasTex(512, 256, (g) => brand(g, 256, 90, 1.57));
    function strip(c, b) {
      return canvasTex(2048, 128, (g, w, h) => {
        let gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, c);
        gr.addColorStop(0.68, b);
        gr.addColorStop(1, '#080c26');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 240; i++) {
          let x = rnd() * w,
            y = rnd() * h;
          g.fillStyle = '#ffffff20';
          g.fillRect(x, 0, 1, h);
          g.fillStyle = '#ffffff99';
          g.fillRect(x, y, 2, 2);
        }
        for (let i = 0; i < 12; i++) {
          g.save();
          g.translate(95 + i * 170, 64);
          g.fillStyle = '#fff';
          g.shadowColor = '#afcbff';
          g.shadowBlur = 17;
          if (i % 3 === 1) {
            g.font = '900 31px Arial';
            g.textAlign = 'center';
            g.fillText('LoL PARK', 0, 11);
          } else {
            g.beginPath();
            for (let j = 0; j < 8; j++) {
              let a = (j * PI) / 4,
                r = j % 2 ? 6 : 32;
              g.lineTo(Math.sin(a) * r, Math.cos(a) * r);
            }
            g.fill();
          }
          g.restore();
        }
      });
    }
    scene.add(new THREE.HemisphereLight('#d9deff', '#696297', 0.51));
    add(new THREE.DirectionalLight('#fff6ff', 0.49), 3, 10, 6);
    add(new THREE.PointLight('#c0c4ff', 1.26, 12), 0, 5, 0);
    const lights = [],
      diodes = [],
      halos = [];
    const flare = canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      ['#ffffff', '#ffffff48', '#ffffff12', '#ffffff00'].forEach((c, i) => r.addColorStop([0, 0.13, 0.4, 1][i], c));
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    function haze(c, w, h, x, y, z, p, alpha = 0.68) {
      const m = new THREE.SpriteMaterial({
        map: flare,
        color: c,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = add(new THREE.Sprite(m), x, y, z, p);
      sp.scale.set(w, h, 1);
      return m;
    }
    box(34, 0.12, 28, std('#100f15'), 0, -0.07, 4);
    box(34, 0.18, 28, dark, 0, 8.48, 4);
    box(34, 9, 0.3, dark, 0, 4.35, 15.4);
    box(34, 9, 0.3, dark, 0, 4.35, -8.3);
    for (let i = -16; i <= 16; i++) {
      box(0.09, 0.22, 24, metal, i, 8.18, 3);
      if (i % 2 === 0) box(32, 0.18, 0.13, metal, 0, 8.06, i * 0.69 + 3);
    }
    for (const s of [-1, 1]) {
      const c = s < 0 ? BLUE : ORANGE;
      for (const [x, y, z, b, r] of [
        [4, 3.5, 1, 2.3, 10],
        [10, 4, 1, 1.84, 9],
        [3, 4, 9, 1.74, 8],
        [8, 4, 9, 1.65, 8],
        [6, 3, -5, 2.8, 8],
      ])
        lights.push([add(new THREE.PointLight(c, b, r), s * x, y, z), c]);
      box(0.25, 9, 25, dark, s * 15.65, 4.35, 3.5);
      for (let i = 0; i < 36; i++) box(0.09, 8, 0.085, metal, s * 15.45, 4, i * 0.63 - 7.7);
      const led = glow(s < 0 ? '#a3caff' : '#ff8888');
      diodes.push([led, led.color.clone()]);
      for (let j = 0; j < 74; j++) {
        let a = (s * (j + 0.5) * PI) / 74,
          ring = group(0, 7.13, 0, a);
        for (const [z, len, y] of [
          [5.86, 1.02, 0],
          [8.43, 1.54, 0.28],
        ]) {
          box(0.09, 0.08, len + 0.05, metal, 0, y, z, ring);
          box(0.036, 0.025, len, led, 0, y - 0.058, z, ring);
          if (j % 2 === 0) halos.push([haze(c, 0.46, 0.46, 0, y - 0.09, z, ring), c]);
        }
        if (j % 5 === 2) {
          const rig = group(0, -0.39, 6.95, 0, ring);
          box(0.38, 0.22, 0.32, metal, 0, 0.28, 0, rig);
          for (const k of [-1, 1]) box(0.05, 0.3, 0.1, metal, k * 0.18, 0.1, 0, rig);
          const head = group(0, 0, 0, 0, rig);
          head.rotation.x = 0.55;
          add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.37, 16), dark), 0, 0, 0, head);
          add(new THREE.Mesh(new THREE.CylinderGeometry(0.123, 0.123, 0.02, 16), led), 0, -0.19, 0, head);
          if (j % 3 === 0) {
            haze('#fffaff', 1.4, 1.4, 0, -0.22, 0, head);
            haze('#bebeff', 2.1, 0.13, 0, -0.22, 0, head);
          }
        }
      }
      for (let j = 0; j < 7; j++) {
        const x = s * (4.5 + j * 1.54),
          h = 2.86 - (j % 3) * 0.19;
        let banner = canvasTex(256, 640, (g, w, h) => {
          const f = g.createLinearGradient(0, 0, 0, h);
          f.addColorStop(0, '#111533');
          f.addColorStop(1, '#3158cb');
          g.fillStyle = f;
          g.strokeStyle = '#b7cfff';
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(5, 0);
          g.lineTo(251, 0);
          g.lineTo(251, 557);
          g.lineTo(128, 632);
          g.lineTo(5, 557);
          g.closePath();
          g.fill();
          g.stroke();
          brand(g, 128, 167, 0.78);
          g.font = '700 22px Arial';
          g.textAlign = 'center';
          g.fillStyle = 'white';
          g.fillText('CHAMPIONS', 128, 326);
          g.fillText('KOREA', 128, 359);
          g.fillText('★', 128, 540);
        });
        card(1.18, h, banner, x, 5.6 - h / 2, -7.87);
        haze('#ffdfa6', 0.63, 0.85, x, 5.36 - h, -7.8);
      }
      box(3.2, 2.48, 0.22, metal, s * 4.8, 1.25, -7.8);
      box(2.92, 2.2, 0.24, glow('#372a2b'), s * 4.8, 1.25, -7.64);
      box(2.9, 0.045, 0.08, glow('#ffda94'), s * 4.8, 2.31, -7.49);
      for (let j = 0; j < 3; j++) {
        box(0.64, 0.45, 0.08, dark, s * 4.8 + j * 0.8 - 0.8, 1.1, -7.36);
        box(0.58, 0.36, 0.02, glow('#484483'), s * 4.8 + j * 0.8 - 0.8, 1.1, -7.3);
      }
      box(3.2, 0.84, 0.7, metal, s * 4.8, 0.42, -7.22);
    }
    for (let r of [5.4, 6.4, 6.78, 7.14, 7.7, 9.25]) {
      let t = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.074, 8, 144), metal), 0, r > 7.3 ? 7.55 : 7.2, 0);
      t.rotation.x = PI / 2;
    }
    box(5.1, 3.3, 0.22, std('#17172c'), 0, 1.65, -7.46);
    card(3.8, 1.9, logo, 0, 1.76, -7.32);
    for (const s of [-1, 1]) {
      const bay = group(s * 2.88, 0, -7.51);
      box(0.67, 3.04, 0.18, dark, 0, 1.52, 0, bay);
      const wash = canvasTex(128, 512, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#11111b');
        grad.addColorStop(0.59, '#272839');
        grad.addColorStop(0.94, '#a0a5b4');
        grad.addColorStop(1, '#333349');
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#07092144';
        for (let i = 0; i < w; i += 6) g.fillRect(i, 0, 2, h);
      });
      card(0.53, 2.88, wash, 0, 1.51, 0.095, bay);
      for (const k of [-1, 1]) box(0.045, 3.04, 0.26, metal, k * 0.295, 1.52, 0, bay);
      box(0.53, 0.12, 0.28, metal, 0, 0.06, 0.12, bay);
      box(0.47, 0.019, 0.045, glow('#e4ebff'), 0, 0.132, 0.17, bay);
    }
    setLight = (night) => {
      for (const [m, a, b] of ledSets) m.map = night ? b : a;
      for (const [l, c] of lights) l.color.set(night ? '#6240ff' : c);
      for (const [m, c] of diodes) m.color.set(night ? '#e5ebff' : c);
      for (const [m, c] of halos) m.color.set(night ? '#827aff' : c);
      dirty = true;
    };

    /* ---------- 무대 ---------- */
    const SY = 0.6; // 무대 바닥 높이
    add(new THREE.Mesh(new THREE.CylinderGeometry(6.55, 6.65, 0.3, 96), std('#0c0c11', 0.5, 0.3)), 0, 0.15, 0); // 아래 단
    add(new THREE.Mesh(new THREE.CylinderGeometry(5.95, 6.0, SY, 96), std('#08080c', 0.4, 0.4)), 0, SY / 2, 0);
    const edge1 = new THREE.Mesh(new THREE.TorusGeometry(6.56, 0.022, 6, 128), glow('#e9ecff'));
    edge1.rotation.x = Math.PI / 2;
    add(edge1, 0, 0.31, 0);
    const edge2 = new THREE.Mesh(new THREE.TorusGeometry(5.96, 0.02, 6, 128), glow('#7f95ff'));
    edge2.rotation.x = Math.PI / 2;
    add(edge2, 0, SY + 0.01, 0);

    // 무대 바닥: 검은 유광 + 네온 라인
    const floorTex = canvasTex(1024, 1024, (g, w, h) => {
      g.fillStyle = '#050508';
      g.fillRect(0, 0, w, h);
      const rg = (x, c) => {
        const gr = g.createRadialGradient(x, h * 0.5, 0, x, h * 0.5, w * 0.42);
        gr.addColorStop(0, c);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      };
      g.globalAlpha = 0.22;
      rg(w * 0.2, '#1b3fd0');
      rg(w * 0.8, '#c8380f');
      g.globalAlpha = 1;
      const neon = (c, width, draw) => {
        g.save();
        g.strokeStyle = c;
        g.shadowColor = c;
        g.shadowBlur = 22;
        g.lineWidth = width;
        g.lineJoin = 'miter';
        g.beginPath();
        draw();
        g.stroke();
        g.shadowBlur = 6;
        g.strokeStyle = '#fff';
        g.globalAlpha = 0.75;
        g.lineWidth = width * 0.35;
        g.stroke();
        g.restore();
      };
      const P = (pts, mx) => {
        pts.forEach(([x, y], i) => {
          const X = (mx ? 1 - x : x) * w,
            Y = y * h;
          i ? g.lineTo(X, Y) : g.moveTo(X, Y);
        });
      };
      [false, true].forEach((mx) => {
        const c = mx ? '#ff5a2a' : '#3f6bff';
        neon(c, 7, () =>
          P(
            [
              [0.47, 0.56],
              [0.4, 0.64],
              [0.44, 0.8],
              [0.33, 0.93],
              [0.36, 0.74],
              [0.22, 0.7],
              [0.1, 0.56],
            ],
            mx,
          ),
        ); // 앞쪽 각진 별 모양 라인
        neon(c, 6, () =>
          P(
            [
              [0.46, 0.44],
              [0.38, 0.3],
              [0.2, 0.22],
            ],
            mx,
          ),
        );
        neon(c, 5, () => {
          g.arc(
            (mx ? 0.69 : 0.31) * w,
            0.5 * h,
            0.235 * w,
            mx ? -1.15 : Math.PI - 1.15 + 2.3 - 2.3,
            mx ? 1.15 : Math.PI + 1.15,
            false,
          );
        });
      });
      neon('#e8ebff', 5, () => {
        g.moveTo(w * 0.5, h * 0.36);
        g.lineTo(w * 0.56, h * 0.5);
        g.lineTo(w * 0.5, h * 0.64);
        g.lineTo(w * 0.44, h * 0.5);
        g.closePath();
      });
      neon('#8ea2ff', 4, () => g.arc(w / 2, h / 2, w * 0.485, 0, 7));
    });
    const mirror = new THREE.Reflector(new THREE.CircleGeometry(5.95, 128), {
      textureWidth: 512,
      textureHeight: 1024,
      color: 0x585869,
      clipBias: 0.002,
    });
    mirror.getRenderTarget().texture.generateMipmaps = true;
    mirror.getRenderTarget().texture.minFilter = THREE.LinearMipmapLinearFilter;
    mirror.rotation.x = -PI / 2;
    add(mirror, 0, SY + 0.003, 0);
    const stageTop = new THREE.Mesh(
      new THREE.CircleGeometry(5.95, 128),
      new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: 0.77, depthWrite: false }),
    );
    stageTop.rotation.x = -PI / 2;
    add(stageTop, 0, SY + 0.007, 0);
    for (let i = -5; i <= 5; i++) {
      const l = 2 * Math.sqrt(35 - i * i);
      box(0.009, 0.002, l, metal, i, SY + 0.009, 0);
      box(l, 0.002, 0.009, metal, 0, SY + 0.009, i);
    }

    add(new THREE.Mesh(new THREE.CylinderGeometry(1.84, 1.86, 0.082, 96), graphBase()), 0, SY + 0.052, 0);
    function graphBase() {
      return std('#161622', 0.17, 0.62);
    }
    const lip = add(new THREE.Mesh(new THREE.TorusGeometry(1.84, 0.015, 6, 128), silver), 0, SY + 0.087, 0);
    lip.rotation.x = PI / 2;
    card(2.2, 1.1, logo, 0, SY + 0.096, 0).rotation.x = -PI / 2;

    // 팀 구역을 감싸는 곡면 LED 벽 (왼쪽 파랑 · 오른쪽 주황, 뒤로 갈수록 높아짐)
    function ribbon(r, a0, a1, color, deep) {
      const N = 48,
        pos = [],
        uv = [],
        idx = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N,
          a = a0 + (a1 - a0) * t,
          hgt = 0.36 + 0.68 * Math.pow(Math.sin(t * Math.PI * 0.5 + 0.0), 1.6);
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        pos.push(x, SY, z, x * 1.04, SY + hgt, z * 1.04);
        let u = a0 > a1 ? 1 - t : t;
        uv.push(u, 0, u, 1);
        if (i < N) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const tex = canvasTex(2048, 128, (g, w, h) => {
        const f = g.createLinearGradient(0, 0, 0, h);
        f.addColorStop(0, '#364494');
        f.addColorStop(0.16, deep);
        f.addColorStop(1, '#070919');
        g.fillStyle = f;
        g.fillRect(0, 0, w, h);
        for (let j = 0; j < 12; j++) {
          const x = j * 190;
          const f = g.createRadialGradient(x, 85, 0, x, 85, 146);
          f.addColorStop(0, '#8999ff46');
          f.addColorStop(1, '#0a205500');
          g.fillStyle = f;
          g.fillRect(x - 150, 0, 300, h);
        }
      });
      const pts = [];
      for (let i = 0; i <= N; i++) pts.push(new THREE.Vector3().fromArray(pos, i * 6 + 3));
      add(
        new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.014, 6), glow('#dae4ff')),
        0,
        0,
        0,
      );

      function wrap(side, tex) {
        scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side })));
      }
      const outside = a0 > a1 ? THREE.FrontSide : THREE.BackSide;
      wrap(outside, tex);
      const reverse = tex.clone();
      reverse.repeat.x = -1;
      reverse.offset.x = 1;
      reverse.needsUpdate = true;
      wrap(outside === THREE.FrontSide ? THREE.BackSide : THREE.FrontSide, reverse);
      // 곡면 디스플레이 뒤의 지지 프레임과 단부 마감
      const foot = [],
        bezel = [];
      for (let i = 0; i <= N; i++) {
        const base = new THREE.Vector3().fromArray(pos, i * 6),
          top = pts[i],
          a = a0 + ((a1 - a0) * i) / N;
        foot.push(base.clone().add(new THREE.Vector3(0, 0.034, 0)));
        bezel.push(top.clone().add(new THREE.Vector3(0, -0.028, 0)));
        if (i % 6 === 0) {
          const end = i === 0 || i === N,
            run = top.clone().sub(base),
            length = run.length();
          const post = group((top.x + base.x) / 2, (top.y + base.y) / 2, (top.z + base.z) / 2, a);
          box(end ? 0.053 : 0.012, length, end ? 0.083 : 0.026, metal, 0, 0, 0, post).rotation.x = Math.atan2(
            0.04 * r,
            run.y,
          );
          box(0.125, 0.045, 0.138, dark, base.x, SY + 0.032, base.z).rotation.y = a;
        }
      }
      for (const path of [foot, bezel])
        add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 96, 0.024, 8), metal), 0, 0, 0);
    }
    const D2R = Math.PI / 180;
    ribbon(5.25, 339 * D2R, 205 * D2R, BLUE, '#0b1a66'); // 앞(낮음) → 뒤(높음)
    ribbon(5.25, 21 * D2R, 155 * D2R, ORANGE, '#261852');

    /* ---------- 선수석: 마주 보는 곡선 데스크 2개 ---------- */
    function monitorTex(c) {
      return canvasTex(256, 150, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, '#15331f');
        gr.addColorStop(1, '#0c1f14');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#3d6b4b';
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(0, h);
        g.lineTo(w, 0);
        g.stroke();
        g.fillStyle = 'rgba(0,0,0,.65)';
        g.fillRect(0, h - 24, w, 24);
        g.fillStyle = c;
        g.fillRect(70, h - 17, 110, 9);
        g.fillStyle = '#16241a';
        g.fillRect(w - 56, h - 56, 52, 52);
        g.strokeStyle = '#cfd3da';
        g.lineWidth = 1.5;
        g.strokeRect(w - 56, h - 56, 52, 52);
        g.fillStyle = '#e9e9ee';
        for (let i = 0; i < 5; i++) g.fillRect(6, 8 + i * 20, 16, 16);
      });
    }
    function innerStrip(c) {
      let t = strip(c, '#151554');
      t.repeat.x = -1;
      t.offset.x = 1;
      return t;
    }

    function gamingChair(c) {
      const g = new THREE.Group(),
        bk = std('#0e0f13', 0.55),
        ac = std('#22232a', 0.35),
        mt = std('#22232a', 0.3, 0.7);
      add(new THREE.Mesh(new THREE.RoundedBoxGeometry(0.5, 0.11, 0.48, 2, 0.032), bk), 0, 0.47, 0, g);
      [-1, 1].forEach((s) => {
        add(new THREE.Mesh(new THREE.RoundedBoxGeometry(0.07, 0.07, 0.46, 2, 0.032), ac), s * 0.25, 0.5, 0, g);
      });
      const back = new THREE.Group();
      back.position.set(0, 0.52, -0.24);
      back.rotation.x = -0.13;
      g.add(back);
      const spine = add(new THREE.Mesh(new THREE.RoundedBoxGeometry(0.46, 0.82, 0.09, 2, 0.032), bk), 0, 0.42, 0, back);
      const pos = spine.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const y = pos.getY(j),
          x = pos.getX(j);
        const taper = 1 + 0.15 * Math.exp(-Math.pow((y - 0.101) * 10, 2)) - 0.225 * Math.max(0, (y - 0.185) / 0.225);
        pos.setX(j, x * taper);
        pos.setZ(j, pos.getZ(j) + x * x * 0.65);
      }
      spine.geometry.computeVertexNormals();
      for (let side of [-1, 1]) {
        const wing = add(
          new THREE.Mesh(new THREE.RoundedBoxGeometry(0.087, 0.225, 0.109, 2, 0.036), bk),
          side * 0.205,
          0.64,
          0.035,
          back,
        );
        wing.rotation.z = side * 0.57;
        const bolster = add(
          new THREE.Mesh(new THREE.RoundedBoxGeometry(0.084, 0.374, 0.135, 2, 0.04), bk),
          side * 0.216,
          0.258,
          0.069,
          back,
        );
        bolster.rotation.y = side * 0.28;
      }
      [-1, 1].forEach((s) => {
        const w = add(
          new THREE.Mesh(new THREE.RoundedBoxGeometry(0.046, 0.29, 0.116, 2, 0.032), ac),
          s * 0.235,
          0.41,
          0.03,
          back,
        );
        w.rotation.y = -s * 0.3;
        add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.02), std('#05050a')), s * 0.11, 0.72, 0.05, back);
      });
      const pil = add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), std('#1c1d24', 0.8)), 0, 0.7, 0.06, back);
      pil.scale.set(1.5, 0.7, 0.45);
      const lum = add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), std('#1c1d24', 0.8)), 0, 0.18, 0.06, back);
      lum.scale.set(1.8, 0.8, 0.5);
      [-1, 1].forEach((s) => {
        add(new THREE.Mesh(new THREE.RoundedBoxGeometry(0.07, 0.035, 0.28, 2, 0.032), bk), s * 0.31, 0.68, 0.0, g);
        add(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 8), mt), s * 0.31, 0.57, -0.03, g);
      });
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 10), mt), 0, 0.27, 0, g);
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        const leg = add(
          new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 0.32), mt),
          Math.sin(a) * 0.16,
          0.09,
          Math.cos(a) * 0.16,
          g,
        );
        leg.rotation.y = a;
        add(
          new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), bk),
          Math.sin(a) * 0.31,
          0.035,
          Math.cos(a) * 0.31,
          g,
        ).rotation.z = Math.PI / 2;
      }
      card(0.19, 0.09, logo, 0, 0.67, -0.054, back).rotation.y = Math.PI;
      return g;
    }
    // 두 개의 연속된 곡선 데스크. 단면의 안쪽부터 LED, 프레임, 작업대 순으로 구성.
    const decks = [],
      ledSets = [];
    const whiteShell = std('#d4d1cc', 0.47, 0.12),
      inset = std('#afaeb6', 0.5, 0.22),
      graphite = std('#3b3a40', 0.42, 0.22),
      trim = std('#757784', 0.37, 0.45),
      rubber = std('#101014', 0.82);
    function tableArt(c, match) {
      return canvasTex(2048, 384, (g, w, h) => {
        let gr = g.createLinearGradient(0, h, w, 0);
        gr.addColorStop(0, match ? '#1c2464' : '#11132e');
        gr.addColorStop(0.52, match ? '#714bc4' : c);
        gr.addColorStop(1, match ? '#3643a2' : '#17132a');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        for (let j = 0; j < 8; j++) {
          g.save();
          g.translate(250 * j, 0);
          g.transform(1, 0, -0.31, 1, 0, 0);
          g.fillStyle = j % 2 ? '#0a092322' : '#c3ceff13';
          g.fillRect(0, 0, 174, h);
          g.restore();
        }
        brand(g, 1024, 150, 1.84);
        for (let x of [347, 1701]) {
          g.fillStyle = '#f2f1ff';
          g.textAlign = 'center';
          g.font = '900 86px Arial';
          g.fillText('LoL PARK', x, 225);
        }
        g.fillStyle = '#07081824';
        for (let j = 0; j < w; j += 4) g.fillRect(j, 0, 1, h);
      });
    }
    function teamDesk(side, color) {
      const TOP = SY + 0.755,
        RIN = 2.54,
        ROUT = 3.57;
      const led = new THREE.MeshBasicMaterial({ map: tableArt(color, false) });
      ledSets.push([led, led.map, tableArt(color, true)]);
      // t는 앞뒤 방향, r은 중심 반경. 양 끝을 향해 단면을 비스듬히 절단한다.
      function point(t, [r, y]) {
        const a = t * (57.5 - 7.7 * (r - 2.34)) * D2R;
        const setback = Math.pow(Math.abs(t), 6) * (0.755 - y) * 0.374;
        return [side * (r * Math.cos(a) - setback), SY + y, r * Math.sin(a)];
      }
      function skin(points, m, start = -1, end = 1, n = 64) {
        m.side = THREE.DoubleSide;
        const vertices = [],
          uv = [],
          indices = [];
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            t = start + (end - start) * u;
          points.forEach((p, j) => {
            vertices.push(...point(t, p));
            uv.push(side > 0 ? u : 1 - u, j / (points.length - 1));
            if (i < n && j < points.length - 1) {
              let k = i * points.length + j,
                q = k + points.length;
              indices.push(k, q, q + 1, k, q + 1, k + 1);
            }
          });
        }
        let geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        scene.add(new THREE.Mesh(geo, m));
      }
      function endFace(t, profile, m) {
        const v = profile.flatMap((p) => point(t, p)),
          geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        geo.setIndex([0, 1, 2, 0, 2, 3]);
        geo.computeVertexNormals();
        m.side = THREE.DoubleSide;
        scene.add(new THREE.Mesh(geo, m));
      }
      skin(
        [
          [2.35, 0.047],
          [2.35, 1.058],
        ],
        led,
      );
      skin(
        [
          [2.35, 1.058],
          [2.35, 1.093],
        ],
        graphite,
      );
      skin(
        [
          [2.35, 1.093],
          [2.365, 1.108],
          [2.532, 1.108],
          [2.555, 1.09],
        ],
        trim,
      );
      skin(
        [
          [2.555, 1.09],
          [2.555, 0.755],
        ],
        graphite,
      );
      skin(
        [
          [2.35, 0.047],
          [2.35, 0.014],
          [2.54, 0.014],
          [2.54, 0.71],
        ],
        rubber,
      );
      skin(
        [
          [2.555, 0.755],
          [3.553, 0.755],
          [3.57, 0.755],
        ],
        std('#929193', 0.79, 0.22),
      );
      skin(
        [
          [3.57, 0.755],
          [3.57, 0.687],
        ],
        whiteShell,
      );
      skin(
        [
          [3.57, 0.687],
          [2.54, 0.687],
        ],
        graphite,
      );
      skin(
        [
          [2.54, 0.687],
          [2.54, 0.755],
        ],
        rubber,
      );
      for (const sign of [-1, 1]) {
        const t = sign;
        endFace(
          t,
          [
            [2.35, 0.014],
            [2.35, 1.093],
            [2.43, 1.108],
            [2.43, 0.014],
          ],
          trim,
        );
        endFace(
          t,
          [
            [2.43, 0.014],
            [2.43, 1.108],
            [2.555, 1.09],
            [2.555, 0.014],
          ],
          graphite,
        );
        endFace(
          t,
          [
            [2.555, 0.045],
            [2.555, 0.755],
            [3.57, 0.755],
            [3.57, 0.045],
          ],
          whiteShell,
        );
        endFace(
          t,
          [
            [2.555, 0.014],
            [2.555, 0.045],
            [3.57, 0.045],
            [3.57, 0.014],
          ],
          rubber,
        );
        skin(
          [
            [3.57, 0.045],
            [3.57, 0.687],
          ],
          whiteShell,
          t * 0.955,
          t,
          5,
        );
        skin(
          [
            [3.57, 0.014],
            [3.57, 0.045],
          ],
          rubber,
          t * 0.955,
          t,
          5,
        );
        endFace(
          t * 0.955,
          [
            [2.54, 0.014],
            [2.54, 0.687],
            [3.57, 0.687],
            [3.57, 0.014],
          ],
          inset,
        );
      }
      for (let k = 1; k < 5; k++) {
        let t = (k / 5 - 0.5) * 1.92;
        skin(
          [
            [2.565, 0.756],
            [3.554, 0.756],
          ],
          inset,
          t - 0.001,
          t + 0.001,
          1,
        );
      }
      const mt = canvasTex(512, 288, (g, w, h) => {
          g.fillStyle = '#0c1423';
          g.fillRect(0, 0, w, h);
          brand(g, 256, 125, 0.88);
          g.fillStyle = color;
          g.fillRect(0, 282, w, 6);
        }),
        dark = std('#111116', 0.48, 0.2);
      for (let i = 0; i < 5; i++) {
        const a = (side * PI) / 2 + (i - 2) * 20 * D2R;
        const seat = group(0, 0, 0, a);
        const cable = (pts, r = 0.006) => {
          const path = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
          add(new THREE.Mesh(new THREE.TubeGeometry(path, 24, r, 5), rubber), 0, TOP, 0, seat);
        };
        // 모니터 옆 선수 카메라, 마이크 암, 배선
        box(0.17, 0.017, 0.14, dark, -0.415, TOP + 0.012, 2.88, seat);
        box(0.023, 0.585, 0.023, graphite, -0.415, TOP + 0.303, 2.88, seat);
        box(0.13, 0.072, 0.075, dark, -0.415, TOP + 0.596, 2.88, seat);
        add(
          new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.029, 0.05, 20), rubber),
          -0.415,
          TOP + 0.596,
          2.935,
          seat,
        ).rotation.x = PI / 2;
        add(new THREE.Mesh(new THREE.CircleGeometry(0.021, 20), glow('#343a55')), -0.415, TOP + 0.596, 2.961, seat);
        cable([
          [-0.415, 0.59, 2.84],
          [-0.44, 0.38, 2.82],
          [-0.43, 0.03, 2.84],
          [-0.31, 0.011, 2.7],
          [0, 0.007, 2.65],
        ]);
        cable([
          [0.27, 0.024, 3.18],
          [0.34, 0.014, 3.02],
          [0.37, 0.008, 2.79],
          [0.15, 0.008, 2.65],
          [0, 0.007, 2.65],
        ]);
        cable(
          [
            [0, 0.34, 2.8],
            [0.13, 0.22, 2.76],
            [0.12, 0.024, 2.71],
            [0, 0.007, 2.65],
          ],
          0.009,
        );
        box(0.2, 0.016, 0.08, rubber, 0, TOP + 0.004, 2.65, seat);
        const pad = add(
          new THREE.Mesh(new THREE.RoundedBoxGeometry(0.826, 0.006, 0.329, 1, 0.003), rubber),
          0.025,
          TOP + 0.003,
          3.164,
          seat,
        );
        const shadow = add(
          new THREE.Mesh(
            new THREE.PlaneGeometry(0.94, 0.9),
            new THREE.MeshBasicMaterial({
              map: flare,
              color: '#000000',
              transparent: true,
              opacity: 0.8,
              depthWrite: false,
            }),
          ),
          0,
          TOP + 0.001,
          2.997,
          seat,
        );
        shadow.rotation.x = -PI / 2;
        box(0.2, 0.034, 0.043, graphite, 0, TOP + 0.532, 2.855, seat);
        box(0.09, 0.055, 0.059, dark, 0, TOP + 0.562, 2.862, seat);
        add(new THREE.Mesh(new THREE.CircleGeometry(0.017, 12), glow('#45506a')), 0, TOP + 0.564, 2.893, seat);
        box(0.285, 0.49, 0.5, graphite, 0.423, SY + 0.414, 2.91, seat);
        for (let j = 0; j < 8; j++) box(0.19, 0.012, 0.009, rubber, 0.423, SY + 0.28 + j * 0.029, 3.164, seat);
        box(0.045, 0.64, 0.045, metal, -0.475, SY + 0.35, 2.92, seat);
        box(0.22, 0.048, 0.28, metal, -0.475, SY + 0.036, 2.92, seat);

        const mon = new THREE.Group();
        mon.position.set(0, TOP + 0.33, RIN + 0.32);
        mon.rotation.x = 0.07;
        seat.add(mon);
        add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.37, 0.03), dark), 0, 0, 0, mon);
        add(
          new THREE.Mesh(new THREE.PlaneGeometry(0.59, 0.34), new THREE.MeshBasicMaterial({ map: mt })),
          0,
          0,
          0.017,
          mon,
        );
        add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.05), dark), 0, 0, -0.035, mon);
        add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.006), glow(color)), 0, -0.16, -0.017, mon);
        add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.03), dark), 0, TOP + 0.1, RIN + 0.28, seat);
        add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.18), dark), 0, TOP + 0.008, RIN + 0.3, seat);
        // 키보드 · 마우스패드 · 마우스 · 헤드셋 · 물병 · 종이컵
        const kb = add(
          new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.13), std('#0b0b0e', 0.5)),
          -0.07,
          TOP + 0.012,
          RIN + 0.6,
          seat,
        );
        kb.rotation.y = 0.12;
        const keys = add(
          new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.11), new THREE.MeshBasicMaterial({ map: keyTex(color) })),
          -0.07,
          TOP + 0.025,
          RIN + 0.6,
          seat,
        );
        keys.rotation.set(-Math.PI / 2, 0, 0.12);
        add(
          new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.004, 0.28), std('#1a1b22', 0.95)),
          0.3,
          TOP + 0.003,
          RIN + 0.6,
          seat,
        );
        const mouse = add(
          new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), std('#e9e9ee', 0.35)),
          0.27,
          TOP + 0.018,
          RIN + 0.62,
          seat,
        );
        mouse.scale.set(0.75, 0.45, 1.25);
        const hs = new THREE.Group();
        hs.position.set(-0.345, TOP + 0.03, RIN + 0.42);
        hs.rotation.set(Math.PI / 2 - 0.2, 0, 0.5);
        seat.add(hs);
        add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24, Math.PI), std('#111217', 0.4, 0.3)), 0, 0, 0, hs);
        [-1, 1].forEach((s) => {
          const cup = add(
            new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 16), std('#111217', 0.4, 0.3)),
            s * 0.1,
            0,
            0,
            hs,
          );
          cup.rotation.z = Math.PI / 2;
          const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 6, 16), glow(color)), s * 0.12, 0, 0, hs);
          r.rotation.y = Math.PI / 2;
        });
        add(
          new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.19, 14),
            new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.5, roughness: 0.1 }),
          ),
          0.42,
          TOP + 0.095,
          RIN + 0.38,
          seat,
        );

        // 게이밍 의자 (살짝씩 다른 각도로 돌려 놓음)
        const ch = gamingChair(color);
        ch.position.set(0, SY, ROUT + 0.4);
        ch.rotation.y = Math.PI + (i - 2) * 0.045 + (i % 2 ? 0.12 : -0.1);
        seat.add(ch);
      }
    }
    function keyTex(c) {
      return canvasTex(128, 40, (g, w, h) => {
        g.fillStyle = '#08080a';
        g.fillRect(0, 0, w, h);
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, c);
        gr.addColorStop(1, '#ffffff');
        g.fillStyle = gr;
        for (let y = 3; y < h; y += 9) for (let x = 3; x < w; x += 9) g.fillRect(x, y, 6, 6);
      });
    }
    teamDesk(-1, BLUE);
    teamDesk(1, ORANGE);

    const bigTex = canvasTex(1536, 840, (g, w, h) => {
        let f = g.createLinearGradient(0, 0, w, h);
        f.addColorStop(0, '#16224a');
        f.addColorStop(0.48, '#090d1d');
        f.addColorStop(1, '#261635');
        g.fillStyle = f;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 45; i++) {
          let x = rnd() * w,
            y = rnd() * h;
          g.fillStyle = i % 2 ? '#557fff13' : '#c762ff0b';
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 370, y - 370);
          g.lineTo(x + 180, y - 130);
          g.fill();
        }
        for (let s of [-1, 1]) {
          g.save();
          if (s === 1) {
            g.translate(w, h);
            g.rotate(PI);
          }
          g.strokeStyle = s === 1 ? '#ff5871' : '#5aaeff';
          g.shadowBlur = 26;
          g.shadowColor = g.strokeStyle;
          for (let i = 0; i < 7; i++) {
            g.lineWidth = i % 3 ? 3 : 13;
            g.beginPath();
            g.moveTo(36 + i * 52, h);
            g.lineTo(115 + i * 56, h - 80 - i * 4);
            g.stroke();
          }
          g.restore();
        }
        brand(g, w / 2, 247, 2.14);
        g.fillStyle = '#fff';
        g.textAlign = 'center';
        g.font = '900 94px Arial';
        g.fillText('LoL PARK', w / 2, 618);
        g.font = '500 23px Arial';
        g.fillStyle = '#bac7ed';
        g.fillText('L E A G U E   O F   L E G E N D S   C H A M P I O N S   K O R E A', w / 2, 695);
      }),
      frontTex = bigTex;
    function display(x, z, a) {
      const o = group(x, 4.78, z, a);
      box(5.68, 3.16, 0.21, dark, 0, 0, 0, o);
      card(5.5, 3, bigTex, 0, 0, 0.111, o);
      for (let s of [-1, 1]) {
        box(0.065, 1.85, 0.065, metal, s * 2.18, 2.46, 0, o);
        box(5.67, 0.028, 0.045, silver, 0, s * 1.533, 0.11, o);
      }
      box(5.92, 0.115, 0.65, metal, 0, -1.64, -0.08, o);
    }
    display(0, 2.58, 0);
    for (let s of [-1, 1]) {
      const a = PI * 0.535;
      display(s * (3.38 + 2.84 * Math.cos(a)), 2.04 - 2.84 * Math.sin(a), s * a);
      const edge = group(s * 3.088, 4.78, 2.31, s * 0.83);
      box(0.85, 3.17, 0.2, metal, 0, 0, 0, edge);
      card(0.8, 0.4, logo, 0, 0.12, 0.11, edge);
    }

    function camRig(x, z, ry) {
      const g = new THREE.Group();
      g.position.set(x, SY, z);
      g.rotation.y = ry;
      scene.add(g);
      const m = std('#101116', 0.45, 0.4);
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        const leg = add(
          new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), m),
          Math.sin(a) * 0.26,
          0.58,
          Math.cos(a) * 0.26,
          g,
        );
        leg.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42);
      }
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), m), 0, 1.2, 0, g);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.5), m), 0, 1.4, 0, g);
      const lens = add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.34, 16), m), 0, 1.4, -0.4, g);
      lens.rotation.x = Math.PI / 2;
      const gl = add(
        new THREE.Mesh(
          new THREE.CircleGeometry(0.075, 16),
          new THREE.MeshStandardMaterial({ color: '#1a2a55', roughness: 0.05, metalness: 0.9 }),
        ),
        0,
        1.4,
        -0.575,
        g,
      );
      gl.rotation.y = Math.PI;
      add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.19, 0.03), m), 0.02, 1.66, 0.2, g);
      add(new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.16), glow('#3b4a8a')), 0.02, 1.66, 0.217, g);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), glow('#ff2a2a')), 0.1, 1.52, -0.24, g);
      [-1, 1].forEach((s) => {
        const h = add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), m), s * 0.16, 1.3, 0.4, g);
        h.rotation.x = 0.9;
      });
    }

    // 바닥 무빙라이트 (무대 가장자리)
    [
      [-3.1, 5.0],
      [3.1, 5.0],
      [-5.6, 1.6],
      [5.6, 1.6],
    ].forEach(([x, z]) => {
      const m = std('#0e0f14', 0.4, 0.5);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.34), m), x, SY + 0.05, z);
      [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 0.1), m), x + s * 0.15, SY + 0.25, z));
      const head = add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 16), m), x, SY + 0.33, z);
      head.rotation.x = -0.5;
      head.rotation.z = x > 0 ? 0.4 : -0.4;
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.095, 16), glow(x < 0 ? '#9db4ff' : '#ffc2a8'));
      l.position.y = 0.131;
      l.rotation.x = -Math.PI / 2;
      head.add(l);
    });

    /* ---------- 객석: 팔걸이와 컵홀더가 있는 검은 의자 ---------- */
    const all = SECTIONS.flatMap((s) => s.seats.flat()),
      n = all.length;
    const mkI = (geo, mat, count = n) => {
      const m = new THREE.InstancedMesh(geo, mat, count);
      scene.add(m);
      return m;
    };
    const riser = mkI(new THREE.BoxGeometry(0.565, 1, 0.82), std('#23222b', 0.94));
    const stepL = mkI(new THREE.BoxGeometry(0.56, 0.012, 0.018), glow('#4c4c5b'));
    const rounded = (w, h, d, r, c, n1 = n) => mkI(new THREE.RoundedBoxGeometry(w, h, d, 1, r), std(c, 0.51), n1);
    const cushion = rounded(0.456, 0.116, 0.44, 0.047, '#242330');
    const backI = rounded(0.45, 0.603, 0.098, 0.044, '#23232e');
    const headI = rounded(0.427, 0.162, 0.108, 0.043, '#262631');
    const armI = rounded(0.11, 0.085, 0.557, 0.021, '#3e3d46', n * 2);
    const cupI = mkI(new THREE.CylinderGeometry(0.039, 0.033, 0.016, 24), std('#03030a'), 2 * n);
    const legI = rounded(0.32, 0.365, 0.25, 0.017, '#101019');
    const rimI = mkI(new THREE.TorusGeometry(0.039, 0.004, 6, 24), silver, n * 2);
    const sideI = rounded(0.074, 0.544, 0.285, 0.015, '#181821', n * 2);
    const frameI = rounded(0.46, 0.574, 0.078, 0.032, '#14151e');

    // 미세한 표면 결을 재질별로 공유
    function surface(seed, mode) {
      let h = seed;
      const rand = () => ((h = (Math.imul(1664525, h) + 1013904223) >>> 0) >>> 8) / 16777216;
      const t = canvasTex(256, 256, (g, w, h) => {
        const data = g.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            let p = 4 * (y * w + x),
              v =
                mode === 0
                  ? 169 + rand() * 58 + 13 * Math.cos(((x + y) * PI) / 2)
                  : mode === 1
                    ? 172 + rand() * 78
                    : 205 + rand() * 30 + 11 * Math.sin((y * PI) / 2);
            data.data[p] = data.data[p + 1] = data.data[p + 2] = v;
            data.data[p + 3] = 255;
          }
        g.putImageData(data, 0, 0);
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    }
    const vinyl = surface(831, 0),
      pile = surface(458, 1),
      brushed = surface(912, 2);
    function finish(m, t, b) {
      m.map = t;
      m.bumpMap = t;
      m.bumpScale = b;
      return m;
    }
    for (const q of [headI, backI, cushion]) {
      finish(q.material, vinyl, 0.0014);
      q.material.roughness = 0.68;
    }
    finish(armI.material, brushed, 0.0006);
    finish(sideI.material, vinyl, 0.001);
    finish(riser.material, pile, 0.004);
    finish(whiteShell, brushed, 0.00032);
    const edgeBand = rounded(0.448, 0.014, 0.095, 0.006, '#363540');
    const plinth = rounded(0.372, 0.04, 0.355, 0.01, '#090910');
    const mounts = rounded(0.034, 0.22, 0.22, 0.008, '#14151a', 2 * n);
    const seam = rounded(0.399, 0.008, 0.104, 0.003, '#555360');
    const fastener = mkI(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 10), std('#686874', 0.3, 0.72), n * 2);
    const idMeshes = [],
      nextIndex = [];
    for (let k = 0; k < 10; k++) {
      const atlas = canvasTex(256, 128, (g, w, h) => {
        g.fillStyle = '#17171f';
        roundRect(g, 9, 12, 238, 104, 15);
        g.fill();
        g.strokeStyle = '#595863';
        g.lineWidth = 3;
        g.stroke();
        brand(g, 62, 53, 0.395);
        g.fillStyle = '#e7e5d9';
        g.font = '700 72px Arial';
        g.textAlign = 'center';
        g.fillText(String(k + 1).padStart(2, '0'), 170, 89);
      });
      idMeshes.push(
        mkI(
          new THREE.PlaneGeometry(0.136, 0.068),
          new THREE.MeshBasicMaterial({ map: atlas, transparent: true, alphaTest: 0.4 }),
          all.filter((o) => o.k === k).length,
        ),
      );
      nextIndex.push(0);
    }
    const crest = mkI(
      new THREE.PlaneGeometry(0.191, 0.0955),
      new THREE.MeshBasicMaterial({ map: logo, transparent: true, opacity: 0.82, alphaTest: 0.15 }),
      n,
    );
    const shadowI = mkI(
      new THREE.PlaneGeometry(0.624, 0.79),
      new THREE.MeshBasicMaterial({
        map: flare,
        transparent: true,
        opacity: 0.91,
        color: '#000000',
        depthWrite: false,
      }),
      n,
    );

    const d = new THREE.Object3D();
    d.rotation.order = 'YXZ';
    const put = (m, i, x, y, z, yaw, lx, ly, lz, rx) => {
      const s = Math.sin(yaw),
        c = Math.cos(yaw);
      d.position.set(x + c * lx + s * lz, y + ly, z - s * lx + c * lz);
      d.rotation.set(rx || 0, yaw, 0);
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    };
    all.forEach((st, i) => {
      const s = st.sec,
        fy = seatFloor(st.r),
        yaw = Math.atan2(-s.rowDir[0], -s.rowDir[1]);
      const [ax, az] = to3(...s.origin),
        offset = st.k * 0.565;
      const x = ax + s.rowDir[0] * st.r * 0.82 + s.seatDir[0] * offset,
        z = az + s.rowDir[1] * st.r * 0.82 + s.seatDir[1] * offset;

      st.p3 = new THREE.Vector3(x, fy, z);
      st.yaw = yaw;
      d.position.set(x, fy / 2, z);
      d.rotation.set(0, yaw, 0);
      d.scale.set(1, fy, 1);
      d.updateMatrix();
      riser.setMatrixAt(i, d.matrix);
      put(stepL, i, x, fy, z, yaw, 0, 0.007, 0.41 - 0.01);
      put(cushion, i, x, fy, z, yaw, 0, 0.4, 0.02);
      put(backI, i, x, fy, z, yaw, 0, 0.705, -0.2, -0.12);
      put(headI, i, x, fy, z, yaw, 0, 0.98, -0.215, -0.12);
      put(legI, i, x, fy, z, yaw, 0, 0.17, -0.05);
      put(frameI, i, x, fy, z, yaw, 0, 0.705, -0.255, -0.12);
      [-1, 1].forEach((sd, k) => {
        if (sd === 1 && st.k < s.counts[st.r] - 1 && s.flip) return;
        if (sd === -1 && st.k < s.counts[st.r] - 1 && !s.flip) return;
        let h = i * 2 + k,
          l = sd * 0.2825;
        put(armI, h, x, fy, z, yaw, l, 0.614, 0.039);
        put(sideI, h, x, fy, z, yaw, l, 0.307, -0.017);
        put(cupI, h, x, fy, z, yaw, l, 0.651, 0.224);
        put(rimI, h, x, fy, z, yaw, l, 0.66, 0.224, PI / 2);
      });

      put(edgeBand, i, x, fy, z, yaw, 0, 0.465, -0.186, -0.12);
      put(seam, i, x, fy, z, yaw, 0, 0.911, -0.221, -0.12);
      put(plinth, i, x, fy, z, yaw, 0, 0.021, -0.045);
      put(shadowI, i, x, fy, z, yaw, 0, 0.004, -0.036, -PI / 2);
      put(crest, i, x, fy, z, yaw, 0, 0.775, -0.154, -0.12);
      put(idMeshes[st.k], nextIndex[st.k]++, x, fy, z, yaw + PI, 0, 0.864, 0.316, 0.12);
      for (const sd of [-1, 1]) {
        put(mounts, i * 2 + (sd > 0 ? 1 : 0), x, fy, z, yaw, sd * 0.198, 0.304, -0.083);
        put(fastener, i * 2 + (sd > 0 ? 1 : 0), x, fy, z, yaw, sd * 0.178, 0.555, -0.28, PI / 2);
      }
    });
    [riser, stepL, cushion, backI, headI, armI, cupI, legI].forEach((m) => (m.instanceMatrix.needsUpdate = true));

    // 선택 좌석 표시용 링
    const mark = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.3, 32),
      new THREE.MeshBasicMaterial({ color: '#f2c230', side: THREE.DoubleSide }),
    );
    mark.rotation.x = -Math.PI / 2;
    mark.visible = false;
    scene.add(mark);
    // 단차, 통로와 난간
    const carpet = canvasTex(1024, 1024, (g, w, h) => {
      g.fillStyle = '#16151e';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 50000; i++) {
        g.fillStyle = i % 2 ? '#878bb022' : '#00000055';
        g.fillRect(rnd() * w, rnd() * h, 2, 1);
      }
      for (let i = 0; i < w; i += 64) {
        g.fillStyle = '#00000060';
        g.fillRect(i, 0, 1, h);
        g.fillRect(0, i, w, 1);
      }
      let f = g.createRadialGradient(512, 512, 182, 512, 512, 259);
      f.addColorStop(0, '#000000ef');
      f.addColorStop(0.22, '#000000de');
      f.addColorStop(0.6, '#15122228');
      f.addColorStop(1, '#00000000');
      g.fillStyle = f;
      g.fillRect(0, 0, w, h);
    });
    add(
      new THREE.Mesh(new THREE.PlaneGeometry(31, 31), new THREE.MeshStandardMaterial({ map: carpet })),
      0,
      0.001,
      0,
    ).rotation.x = -PI / 2;
    // 통로는 양쪽 구역의 각 열 가장자리 사이를 연결한다.
    const pileMat = finish(std('#2b2a31', 0.96), pile, 0.008),
      faceMat = finish(std('#171821', 0.79), brushed, 0.002),
      lipMat = std('#71727d', 0.48, 0.53);
    const pools = new Map();
    function facet(m, p, q, r, s) {
      if (!pools.has(m)) pools.set(m, { v: [], uv: [] });
      const { v, uv } = pools.get(m),
        width = p.distanceTo(q),
        depth = p.distanceTo(s);
      for (let o of [p, q, r, p, r, s]) v.push(o.x, o.y, o.z);
      uv.push(0, 0, width, 0, width, depth, 0, 0, width, depth, 0, depth);
    }
    const up = (v, y) => new THREE.Vector3(v.x, y, v.z);
    function span(s, k, sign, t) {
      const r = Math.min(s.seats.length - 1, k);
      const row = s.seats[r],
        o = row[sign < 0 ? 0 : row.length - 1];
      return new THREE.Vector3(
        o.p3.x + s.seatDir[0] * sign * 0.284 + s.rowDir[0] * (t + (k - r) * 0.82),
        0,
        o.p3.z + s.seatDir[1] * sign * 0.284 + s.rowDir[1] * (t + (k - r) * 0.82),
      );
    }
    function bridge(a, b, c, d, y) {
      a = up(a, y);
      b = up(b, y);
      c = up(c, y);
      d = up(d, y);
      facet(pileMat, a, b, c, d);
      facet(faceMat, a, b, up(b, 0.001), up(a, 0.001));
      facet(faceMat, b, c, up(c, 0.001), up(b, 0.001));
      facet(faceMat, d, a, up(a, 0.001), up(d, 0.001));
      facet(faceMat, c, d, up(d, 0.001), up(c, 0.001));
    }
    const amber = glow('#ffdc98');
    for (let i = 0; i < 6; i++) {
      const left = SECTIONS[i],
        right = SECTIONS[i + 1];
      for (let k = 0; k < Math.max(left.seats.length, right.seats.length); k++) {
        const l = (t) => span(left, k, 1, t),
          r = (t) => span(right, k, i === 5 ? 1 : -1, t);
        const sideL = l;
        const sideR = r;
        const y = seatFloor(k);
        // 각 좌석 열에서 통로 양쪽으로 이어지는 수평 발판

        const A = sideL(-0.41),
          B = sideR(-0.41),
          C = sideR(0.41),
          D = sideL(0.41);
        if (k === 0) {
          const P = sideL(-0.735),
            Q = sideR(-0.735);
          bridge(P, Q, B, A, 0.15);
          const a = up(P, 0.152),
            b = up(Q, 0.152);
          facet(lipMat, a, b, b.clone().lerp(up(B, 0.152), 0.09), a.clone().lerp(up(A, 0.152), 0.09));
        }
        const nextL = span(left, k + 1, 1, -0.41),
          nextR = span(right, k + 1, i === 5 ? 1 : -1, -0.41);
        const mid = (a, b, s) => a.clone().lerp(b, 0.5 + s * Math.min(0.45, 0.515 / a.distanceTo(b)));
        let u = mid(A, B, -1),
          v = mid(A, B, 1),
          w = mid(nextL, nextR, 1),
          z = mid(nextL, nextR, -1);
        bridge(A, u, z, D, y);
        bridge(v, B, C, w, y);
        if (nextL.distanceTo(D) > 0.05) facet(pileMat, up(D, y), up(nextL, y), up(z, y), up(D, y));
        if (nextR.distanceTo(C) > 0.05) facet(pileMat, up(C, y), up(nextR, y), up(w, y), up(C, y));
        for (let j = 0; j < 2; j++) {
          let level = y - 0.16 + j * 0.16,
            p = u.clone().lerp(z, j * 0.5),
            q = v.clone().lerp(w, j * 0.5),
            a = u.clone().lerp(z, (j + 1) * 0.5),
            b = v.clone().lerp(w, (j + 1) * 0.5);
          bridge(p, q, b, a, level);
          const L = up(p, level + 0.003),
            R = up(q, level + 0.003);
          facet(lipMat, L, R, R.clone().lerp(up(b, level + 0.003), 0.075), L.clone().lerp(up(a, level + 0.003), 0.075));
          let m = L.clone().lerp(R, 0.15),
            h = L.clone().lerp(R, 0.29);
          const out = p.clone().sub(a).normalize().multiplyScalar(0.006);
          m.add(out);
          h.add(out);
          facet(amber, up(m, level - 0.052), up(h, level - 0.052), up(h, level - 0.075), up(m, level - 0.075));
          if (j === 0) {
            const lamp = m.clone().lerp(h, 0.5);
            haze('#ffb352', 0.39, 0.19, lamp.x, level - 0.064, lamp.z, null, 0.32);
          }
        }
      }
    }
    for (const [m, { v, uv }] of pools) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      m.side = THREE.DoubleSide;
      scene.add(new THREE.Mesh(geo, m));
    }
    // 객석 벽면 흡음 패널과 하단 걸레받이
    for (let j = -14; j <= 14; j++) {
      box(0.944, 4.92, 0.13, j % 3 === 0 ? dark : faceMat, j, 5.38, 15.16);
      box(0.94, 0.044, 0.17, metal, j, 2.91, 15.14);
    }
    for (let side of [-1, 1]) {
      for (let j = 0; j < 21; j++) box(0.1, 3.8, 0.89, faceMat, side * 15.49, 5.23, j - 6.35);
      for (let x = 0; x < 7; x++) {
        const g = group(side * (3.4 + x * 1.34), 0, -7.82);
        box(0.046, 2.5, 0.13, metal, 0.64, 1.25, 0, g);
      }
    }
    for (let j = 0; j < 100; j++) {
      const m = group(0, 0, 0, (j * PI) / 50);
      box(0.013, 0.24, 0.016, metal, 0, 0.154, 6.603, m);
    }

    box(5.97, 0.135, 5.87, dark, 0, 3.173, -0.46);
    for (let j = 0; j < 15; j++) box(5.82, 0.045, 0.084, metal, 0, 3.082, -3.08 + j * 0.375);
    box(5.94, 0.035, 0.042, glow('#45408f'), 0, 3.093, 2.48);
    box(5.8, 2.35, 1.32, faceMat, 0.92, 1.175, 13.86);
    box(5.81, 0.06, 1.33, pileMat, 0.92, 2.36, 13.86);
    for (let x of [-0.53, 2.37]) {
      let idx = scene.children.length;
      camRig(x, 13.91, 0);
      scene.children[idx].position.y = 2.39;
    }
    for (let r of [6.005, 6.48]) {
      const rail = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 144), lipMat), 0, 0.314, 0);
      rail.rotation.x = PI / 2;
    }
    for (let j = 0; j < 48; j++) {
      let pl = group(0, 0, 0, (PI * j) / 24);
      box(0.008, 0.004, 0.48, faceMat, 0, 0.303, 6.244, pl);
    }
    // 반복 형상은 한 번에 그린다.
    scene.updateMatrixWorld(true);
    const batches = new Map();
    scene.traverse((m) => {
      if (
        !m.isMesh ||
        m.isInstancedMesh ||
        m.material.transparent ||
        m.material.map ||
        m.isReflector ||
        m === mirror ||
        m === mark
      )
        return;
      const geo = m.geometry;
      if (geo instanceof THREE.RoundedBoxGeometry) return;
      if (!['BoxGeometry', 'CylinderGeometry', 'RoundedBoxGeometry', 'SphereGeometry'].includes(geo.type)) return;
      const key =
        geo.type +
        JSON.stringify(geo.parameters) +
        m.material.type +
        m.material.color.getHexString() +
        m.material.roughness +
        ':' +
        m.material.metalness;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(m);
    });
    for (let list of batches.values())
      if (list.length > 1) {
        const m = mkI(list[0].geometry, list[0].material, list.length);
        list.forEach((child, i) => {
          m.setMatrixAt(i, child.matrixWorld);
          child.parent.remove(child);
        });
      }

    const resize = () => {
      const w = renderer.domElement.clientWidth,
        h = renderer.domElement.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (T) {
        dirty = true;
        T.baseFov = field();
        if (!T.zoom) camera.fov = T.baseFov;
      }
      camera.updateProjectionMatrix();
    };
    addEventListener('resize', resize);
    new ResizeObserver(resize).observe(renderer.domElement);
    resize();
    T = {
      renderer,
      scene,
      camera,
      players,
      mark,
      bigTex,
      frontTex,
      look: { yaw: 0, pitch: 0 },
      mode: 'idle',
      cur: new THREE.Vector3(),
      zoom: false,
      baseFov: field(),
    };
    if (window.PENTA_FX) PENTA_FX(T); // 재질 (fx.js)
    setupLook();
    loop();
  }

  let dirty = true,
    setLight,
    night = false;
  const field = () => {
    const c = $('threeLayer').querySelector('canvas');
    return Math.min(80, Math.max(54, (360 / Math.PI) * Math.atan((0.59 * c.clientHeight) / c.clientWidth)));
  };
  const height = () => Number($('height').value);
  $('demo').onclick = () => (state.sec ? backToMap() : pickSection(SECTIONS[3], true));

  $('hide').onclick = () => $('pov').classList.toggle('clean');

  /* 카메라 */
  let current = null;
  const eyeOf = (st) => st.p3.clone().add(new THREE.Vector3(0, height(), 0));
  const stageFocus = new THREE.Vector3(0, 1.7, 0);
  const focusFor = (st) => new THREE.Vector3(0, T.zoom ? 1.55 : 2.62, 0);
  function lookTarget() {
    const f = focusFor(current),
      eye = eyeOf(current),
      base = f.clone().sub(eye);
    const yaw = Math.atan2(base.x, base.z) + T.look.yaw;
    const pitch = Math.atan2(base.y, Math.hypot(base.x, base.z)) + T.look.pitch;
    return eye.add(
      new THREE.Vector3(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      ).multiplyScalar(eye.distanceTo(f)),
    );
  }

  function enter3D() {
    if (!T) init3D();
    current = state.seat;
    const layer = $('threeLayer');
    layer.style.transition = 'none';
    layer.classList.remove('hidden');
    $('hdr').style.opacity = 0;
    T.mode = 'seat';
    resetView();
    T.renderer.render(T.scene, T.camera);
    dirty = false;
  }
  let deskSide = 0;
  function resetView() {
    deskSide = 0;
    showPOV();
    for (const id of ['reset', 'desk', 'screen']) $(id).classList.toggle('active', id === 'reset');
    T.zoom = false;
    T.camera.fov = T.baseFov;
    T.camera.updateProjectionMatrix();
    T.look = { yaw: 0, pitch: 0 };
    T.camera.position.copy(eyeOf(current));
    T.cur.copy(lookTarget());
    T.camera.lookAt(T.cur);
    $('zoomTxt').textContent = '무대 확대';
    $('zoomBtn').classList.remove('on');
    dirty = true;
  }
  function showPOV() {
    $('seatTitle').textContent = current.sec.id + '구역 · ' + current.sec.side;
    $('povPill').innerHTML =
      '<em>' + current.sec.id + '구역</em> · ' + (current.r + 1) + '열 ' + (current.k + 1) + '번';
    $('note').textContent =
      '무대 중심까지 약 ' + Math.hypot(current.p3.x, current.p3.z).toFixed(1) + ' m  ·  사진 기반 추정 ';
    $('pov').classList.add('show');
  }
  function exit3D() {
    if (T.mode !== 'seat') return;
    for (const a of $('threeLayer').getAnimations()) a.cancel();
    restorePlan();
    T.mode = 'idle';
    $('threeLayer').style.transition = 'none';
    $('pov').classList.remove('clean');
    $('threeLayer').classList.add('hidden');
    $('pov').classList.remove('show');
    $('hdr').style.opacity = 1;
    paintMap();
    updateSheet();
  }
  $('povBack').onclick = $('changeSeat').onclick = exit3D;
  $('height').onchange = () => {
    const saved = deskSide;
    T.camera.position.copy(eyeOf(current));
    if (saved) {
      deskSide = -saved;
      $('desk').click();
    } else if ($('screen').classList.contains('active')) $('screen').click();
    dirty = true;
  };
  $('light').onclick = () => {
    night = !night;
    setLight(night);
    $('light').textContent = night ? '입장 조명' : '경기 조명';
  };
  $('reset').onclick = resetView;
  $('zoomBtn').onclick = () => {
    if (T.zoom) return resetView();
    resetView();
    T.zoom = true;
    T.camera.fov = T.baseFov * 0.59;
    T.camera.updateProjectionMatrix();
    $('zoomTxt').textContent = '원래 시야';
    $('zoomBtn').classList.add('on');
  };
  $('desk').onclick = () => {
    const side = deskSide ? -deskSide : current.p3.x > 0 ? 1 : -1;
    resetView();
    deskSide = side;
    $('reset').classList.remove('active');
    $('desk').classList.add('active');
    const p = eyeOf(current),
      v = new THREE.Vector3(side * 2.91, 1.4, 0).sub(p),
      b = focusFor(current).sub(p);
    T.zoom = true;
    T.camera.fov = Math.min(
      T.baseFov * 0.94,
      Math.max(27, (360 / Math.PI) * Math.atan(2.45 / (v.length() * T.camera.aspect))),
    );
    T.camera.updateProjectionMatrix();
    T.look.yaw = Math.atan2(v.x, v.z) - Math.atan2(b.x, b.z);
    T.look.pitch = Math.asin(v.y / v.length()) - Math.asin(b.y / b.length());
    dirty = true;
    T.cur.copy(lookTarget());
    T.camera.lookAt(T.cur);
    $('zoomTxt').textContent = '원래 시야';
    $('note').textContent = (side < 0 ? '블루' : '레드') + ' 진영 확대 · 선수석을 다시 누르면 반대편으로 전환';
  };
  $('screen').onclick = () => {
    resetView();
    $('reset').classList.remove('active');
    $('screen').classList.add('active');
    const p = eyeOf(current),
      v = new THREE.Vector3(
        Math.abs(p.x) > p.z ? Math.sign(p.x) * 3.07 : 0,
        4.78,
        Math.abs(p.x) > p.z ? -0.78 : 2.58,
      ).sub(p),
      b = focusFor(current).sub(p);
    T.look.yaw = Math.atan2(v.x, v.z) - Math.atan2(b.x, b.z);
    T.look.pitch = Math.asin(v.y / v.length()) - Math.asin(b.y / b.length());
    dirty = true;
  };
  addEventListener('keydown', (e) => {
    if (T?.mode === 'seat' && e.key === 'Escape') exit3D();
  });

  function setupLook() {
    const c = T.renderer.domElement;
    let drag = null;
    c.addEventListener('pointerdown', (e) => {
      if (T.mode !== 'seat' || drag || !e.isPrimary || e.button !== 0) return;
      c.setPointerCapture(e.pointerId);
      const radians = (2 * Math.tan((T.camera.fov * Math.PI) / 360)) / c.clientHeight;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: T.look.yaw, pitch: T.look.pitch, radians };
    });
    c.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId || T.mode !== 'seat') return;
      T.look.yaw = drag.yaw + (e.clientX - drag.x) * drag.radians;
      T.look.pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * drag.radians, -1.22, 1.22);
      dirty = true;
    });
    const end = (e) => {
      if (drag && drag.id === e.pointerId) drag = null;
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(type, end);
    window.addEventListener('blur', () => {
      drag = null;
    });
  }
  function loop() {
    if (T.mode === 'seat' && dirty) {
      dirty = false;
      T.cur.copy(lookTarget());
      T.camera.lookAt(T.cur);
      T.renderer.render(T.scene, T.camera);
    }
    requestAnimationFrame(loop);
  }

  /* 홈 Guide 연결용 : intro.js 가 카메라를 움직일 수 있게 꺼내 둠 */
  window.PENTA_SEAT = { get T() { return T; }, init: () => T || init3D(), state, svg, SECTIONS };
  paintMap();
  updateSheet();
})();

// Esc 키로 닫기
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') parent.postMessage('penta:close', '*');
});
