// 3D 트로피를 화면에 붙이고, 크기·위치 조절 바와 연결합니다.
import { mountTrophy, DEFAULT_VIEW, roadOf } from './trophy.js';

export function startTrophy({ pRender }) {
  // 기본 시점. 저장된 시점을 읽을 수 없는 사람(로그인 안 함)에게는 이 값이 보입니다.
  const FIXED_VIEW = { yaw: -79, pitch: 4.6, zoom: 1.14, x: 0, y: 35, turn: false };
  const hero3d = document.getElementById('phero'),
    guidePanel = document.getElementById('panel');
  // 창이 낮으면(844px 미만) 카드·트로피·단상을 같은 비율로 줄여 버튼에 가려지지 않게 합니다.
  const stickyBox = document.getElementById('sticky');
  const fitHero = () => {
    const k = Math.min(1, (stickyBox.clientHeight - 84) / 760);
    // 트로피·단상 위치(--ty, --sy)는 지우지 않고 크기 맞춤 값만 바꿉니다.
    const st = hero3d.style,
      on = k < 1;
    st.right = on ? 'auto' : '';
    st.bottom = on ? 'auto' : '';
    st.width = on ? `${100 / k}%` : '';
    st.height = on ? '844px' : '';
    st.transformOrigin = on ? '0 0' : '';
    st.transform = on ? `scale(${k})` : '';
    st.setProperty('--fk', k);
    st.setProperty('--fx', hero3d.clientWidth / 2 - 195 + 'px'); // 위쪽 작은 로고는 시계·아이콘과 같은 크기로
  };
  new ResizeObserver(fitHero).observe(stickyBox);
  fitHero();
  const trophy = mountTrophy(document.getElementById('pcut'), {
    stand: 'stone',
    view: FIXED_VIEW,
    fullParts: 4,
    lightParts: 1,
    // 하이라이트가 켜져 있고 직관 가이드가 닫혀 있을 때만 그립니다.
    isActive: () => hero3d.classList.contains('is-stage') && !guidePanel.childElementCount,
  });
  window.trophy3d = trophy;
  trophy.setPace(window.cupPace);
  window.roadOf = roadOf;
  window.roadReady?.();
  // 엔진이 매 장면 같은 클래스를 다시 써서 신호가 계속 옴 → 정말 바뀌었을 때와, 바뀐 뒤 빛이 자리 잡는 6초 동안만 다시 그림
  let seen = '',
    seenAt = 0;
  const watch = new MutationObserver(() => {
    const now = hero3d.className + '|' + guidePanel.childElementCount;
    if (now !== seen) {
      seen = now;
      seenAt = performance.now();
    }
    if (performance.now() - seenAt < 6000 && !trophy.coasting) trophy.refresh();
  });
  watch.observe(hero3d, { attributes: true, attributeFilter: ['class'] });
  watch.observe(guidePanel, { childList: true });

  // ── 트로피 시점 편집 ──
  {
    const $ = (id) => document.getElementById(id),
      form = $('ted'),
      pad = $('tedPad'),
      msg = $('tedMsg'),
      root = document.body;
    const show = {
      yaw: (v) => Math.round(v) + '°',
      pitch: (v) => v.toFixed(1) + '°',
      zoom: (v) => Math.round(v * 100) + '%',
      x: (v) => Math.round(v) + 'px',
      y: (v) => Math.round(v) + 'px',
    };
    let saved = FIXED_VIEW,
      db = null,
      editing = false;
    const sync = () => {
      const v = trophy.getView();
      for (const k in show) {
        form[k].value = v[k];
        form[k].previousElementSibling.textContent = show[k](v[k]);
      }
      form.turn.checked = v.turn;
    };
    const change = (v) => {
      trophy.setView(v);
      msg.textContent = '';
      sync();
    };
    const open = () => {
      editing = true;
      root.classList.add('editing');
      form.hidden = false;
      const sc = $('sc'),
        top = $('hero').offsetHeight - sc.clientHeight;
      if (Math.abs(sc.scrollTop - top) > 4) sc.scrollTo({ top, behavior: 'smooth' });
      change({ ...trophy.getView(), turn: false });
    };
    const close = () => {
      editing = false;
      root.classList.remove('editing');
      form.hidden = true;
      trophy.setView(saved);
    };
    $('tedOpen').onclick = open;
    $('tedClose').onclick = close;
    $('tedReset').onclick = () => change({ ...DEFAULT_VIEW, turn: false });
    form.oninput = (e) =>
      change(e.target.name === 'turn' ? { turn: e.target.checked } : { [e.target.name]: +e.target.value });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const v = trophy.getView();
      for (const k of ['yaw', 'pitch', 'zoom', 'x', 'y']) v[k] = Math.round(v[k] * 100) / 100;
      msg.textContent = '저장하는 중';
      try {
        if (!db) throw new Error('no db');
        await db.doc('trophy/view').set(v);
        saved = v;
        msg.textContent = '고정했어요. 새로고침해도 이 시점으로 나와요.';
      } catch (err) {
        console.warn(err);
        const text = JSON.stringify(v);
        msg.textContent = '저장하지 못했어요. 이 값을 클로드에게 보내면 고정해 드려요: ' + text;
        navigator.clipboard?.writeText(text).catch(() => {});
      }
    };

    // 트로피를 직접 끌어서 조절 (편집 중에는 카드 넘기기·스크롤이 반응하지 않음)
    const fingers = new Map();
    let gap = 0;
    for (const t of ['mousedown', 'touchstart', 'touchmove', 'click'])
      pad.addEventListener(t, (e) => e.stopPropagation());
    pad.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      pad.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, e);
      gap = 0;
    });
    pad.addEventListener('pointermove', (e) => {
      e.stopPropagation();
      const was = fingers.get(e.pointerId);
      if (!was) return;
      const dx = e.clientX - was.clientX,
        dy = e.clientY - was.clientY,
        v = trophy.getView();
      fingers.set(e.pointerId, e);
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()],
          now = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (gap) change({ zoom: (v.zoom * now) / gap });
        gap = now;
      } else if (e.shiftKey) change({ x: v.x + dx, y: v.y + dy });
      else {
        let yaw = v.yaw + dx * 0.5;
        if (yaw > 180) yaw -= 360;
        else if (yaw < -180) yaw += 360;
        change({ yaw, pitch: v.pitch + dy * 0.25, turn: false });
      }
    });
    const up = (e) => {
      e.stopPropagation();
      fingers.delete(e.pointerId);
      gap = 0;
    };
    pad.addEventListener('pointerup', up);
    pad.addEventListener('pointercancel', up);
    pad.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        change({ zoom: trophy.getView().zoom * Math.exp(-e.deltaY * 0.001) });
      },
      { passive: false },
    );

    // ── 단상 시안 고르기 ──
    const looks = $('looks');
    root.classList.add('grand');
    trophy.setStand('look5', { y: FIXED_VIEW.y - 67 });
    const setLook = (k) => {
      trophy.setStand('look' + k);
      looks.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
      $('stand3')
        .querySelectorAll('img')
        .forEach((m) => m.classList.toggle('on', m.dataset.k === k));
      looks.querySelector(`[data-k="${k}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    // ── 트로피 크기: 발밑 위치는 그대로 두고 크기만 바꿈 ──
    const size = $('tsize');
    // 주인이 정한 값은 페이지 저장소(look/settings)에도 남깁니다.
    let store = null,
      storeTimer = 0;
    const snapshot = () => ({
      stand: looks.querySelector('[aria-pressed=true]')?.dataset.k ?? '1',
      ...Object.fromEntries(
        ['hsize', 'hpos', 'rsize', 'rpos', 'tsize', 'tpos', 'spos', 'tyaw', 'tpitch', 'ssize', 'sview'].map((i) => [
          i,
          +$(i).value,
        ]),
      ),
      turn: $('tturn').checked,
    });
    const push = () => {
      clearTimeout(storeTimer);
      storeTimer = setTimeout(
        () =>
          store
            ?.doc('look/settings')
            .set(snapshot())
            .catch(() => {}),
        500,
      );
    };
    const setters = {};
    const keep = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
      push();
    };
    const kept = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
    const setSize = (v) => {
      size.value = v;
      $('tsizeOut').textContent = size.value + '%';
      $('tsizeReset').disabled = size.value === '77';
      $('stand3').style.setProperty('--ts', size.value / 100);
      trophy.setView({ zoom: (FIXED_VIEW.zoom * size.value) / 100 });
      trophy.draw();
      keep('trophy-size', size.value);
    };
    size.oninput = () => setSize(size.value);
    $('tsizeReset').onclick = () => setSize(77);
    setters.tsize = setSize;
    setSize(+kept('trophy-size') || 77); // 고정값 77%
    // ── 하이라이트(앞 카드)·뒤 카드의 크기와 위치 ──
    const pct = (n) => n + '%',
      updown = (n) => (n === 0 ? '0' : (n < 0 ? '위 ' : '아래 ') + Math.abs(n));
    const control = (id, zero, text, apply, step = 10) => {
      const el = $(id);
      const set = (v) => {
        el.value = v;
        const n = +el.value;
        $(id + 'Out').textContent = text(n);
        $(id + 'Reset').disabled = n === zero;
        $(id + 'Down').disabled = el.value === el.min;
        $(id + 'Up').disabled = el.value === el.max;
        apply(n);
        keep('look-' + id, el.value);
      };
      el.oninput = () => set(el.value);
      $(id + 'Down').onclick = () => set(Math.round((+el.value - step) * 10) / 10);
      $(id + 'Up').onclick = () => set(Math.round((+el.value + step) * 10) / 10);
      $(id + 'Reset').onclick = () => set(zero);
      setters[id] = set;
      const was = kept('look-' + id);
      set(was === null || was === '' || isNaN(+was) ? zero : +was);
    };
    control('hsize', 119, pct, (n) => {
      window.frontScale = n / 100;
      pRender();
    });
    control('hpos', 9, updown, (n) => {
      window.frontShift = n;
      pRender();
    });
    control('rsize', 92, pct, (n) => {
      window.rearScale = n / 100;
      pRender();
    });
    control('tpos', 44, updown, (n) => {
      $('phero').style.setProperty('--ty', n + 'px');
      trophy.draw();
    }); // 트로피만
    control('spos', 44, updown, (n) => {
      $('phero').style.setProperty('--sy', n + 'px');
      trophy.draw();
    }); // 단상만 (발밑 그림자 포함)
    control('rpos', 100, updown, (n) => {
      window.rearShift = n;
      pRender();
    });

    // ── 트로피 시점(좌우·위아래 각도)과 단상 위아래 시점 ──
    const turnBox = $('tturn');
    let viewReady = false;
    const setTurn = (on) => {
      turnBox.checked = on;
      trophy.setView({ turn: on });
      trophy.draw();
      keep('look-tturn', on ? '1' : '0');
    };
    turnBox.onchange = () => setTurn(turnBox.checked);
    control(
      'tyaw',
      -79,
      (n) => n + '°',
      (n) => {
        if (viewReady && turnBox.checked) setTurn(false);
        trophy.setView({ yaw: n });
        trophy.draw();
      },
      15,
    ); // 각도를 바꾸면 자동 회전은 멈춤
    control(
      'tpitch',
      4.6,
      (n) => (+n).toFixed(1) + '°',
      (n) => {
        trophy.setView({ pitch: n });
        trophy.draw();
      },
      2,
    );
    control(
      'ssize',
      80,
      pct,
      (n) => {
        window.standScale = n / 100;
        $('stand3').style.setProperty('--ss', n / 100);
        trophy.draw();
      },
      5,
    );
    control(
      'sview',
      4.7,
      (n) => (+n).toFixed(1) + '°',
      (n) => {
        window.standAngle = n;
        trophy.draw();
      },
      2,
    ); // 단상 자신의 위아래 각도 (트로피 각도와 무관)
    if (kept('look-tturn') !== '1') setTurn(false); // 고정: 자동 회전 끔
    viewReady = true;
    $('copyVals').onclick = () => {
      const text = JSON.stringify(snapshot());
      navigator.clipboard.writeText(text).then(
        () => ($('copyMsg').textContent = '복사했어요'),
        () => ($('copyMsg').textContent = text),
      );
    };
    looks.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) {
        setLook(b.dataset.k);
        keep('trophy-stand', b.dataset.k);
      }
    };
    const goTrophy = () => {
      const sc = $('sc');
      sc.scrollTop = $('hero').offsetHeight - sc.clientHeight;
    };
    // 처음 화면은 경기장에서 시작 (스크롤하면 스크린 속으로 들어감)
    setLook(looks.querySelector(`[data-k="${kept('trophy-stand')}"]`) ? kept('trophy-stand') : '5'); // 고정: 5번 팔각
  }

  return trophy;
}
