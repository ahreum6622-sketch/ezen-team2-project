/* =========================================================
   홈 Guide ↔ 좌석 지도 연결
   홈에서는 롤파크 3D 공간을 배경으로 보여주고(전광판에 다음 경기와 카운트다운),
   열기를 누르면 카메라가 떠오르며 천장이 열리고 → 위에서 본 경기장이 좌석 지도와 겹친다.
   부모 화면과 주고받는 신호
     받음 {penta:'match',date,title:'T1 vs GEN',dateText} {penta:'open'} {penta:'close'} {penta:'view',k:0~1,on:true|false} {penta:'mode',c:'#7246E8'}
     보냄 'penta:ready'(3D 준비됨) 'penta:map'(지도 도착) 'penta:home'(홈으로 돌아옴)
   ========================================================= */
(() => {
  if (window.name !== 'home' && !new URLSearchParams(location.search).has('home')) return;
  const FLY = 2600, BACK = 1900, HOME = { p: [0, 5.4, 12], t: [0, 2.4, -1], fov: 84 };
  let MATCH = new Date('2027-01-14T17:00:00+09:00'), SIDE = ['T1', 'GEN'];
  const LOGO = { DK: 'data:image/webp;base64,UklGRgwEAABXRUJQVlA4TAAEAAAvTYAGECK5tbU5krKhbwwbRgewAg3d//d9VYPWwieNETWi6qyJ+pEBgA0JyADA7nxIgNMeMoH1CECZ0mwPdyMgA5UA3EaSHEktLZupzJ7nXDrp1Lfl/Tfl4UiSpEjap+8bVjsG6Wy5uzKyuveYmU+7xwwcCAAIKPe2sm3XZtt2TbabbNuTbbvNtm27txi5bRuJ6ty7zcwfPLPlGoMvlGEbdYxSGXvwI7gON6JIl8NV1O1MzXigV4+1SXPZMq5ui147NgPTNBWMMEaHY9Oya1a1bEYxtQM9O880baDGuZS3Xoge/Ljk+nmxtpAX6h9W1RQ0rBHAcxvWADrSl3iNwhvPtbD2jTQuqx+ItQ8Om6HT0cBXOpAQw0lqHYoV6gy1IgxgxhxgDc0B9RnxA/G7ISIDlcAisGeSuT2sATABYnN2FgSmAlXwL/wOeDS5YHPAZh1hDtEgUat0PaMizZbcUGOiLSAS3mg7SEyRrhUHavW+lLED0TjgqxXhYL1B3Ic1AGkzIXRKtgiHUhdED4RPIiIDBYHOiClgzs67T3VzIjmcFqvOwWTevLp+dlGMGF8YUQn/gE/KPeWccEDZZLJPI8xaIQ8Cue8KA2IBkSk/aKUnkBypLyoSEaMrDTE5EH5EhyUPFTGEPeIh6UIjI21W57CaLjaUeazEmqc9TLJ6M+z0gSi2U+XY6A0mzoCobcUDlD0hZskgOiPQunwgvmC6rtwmsNbdW1/Q0+o+RdvEGeixwJ0CD14N/wdA63m1FP++YBT4v7sXop7dPaivzUD0tvsxBPMdvBo/9culHkb87aVI5dt/VHHK92bo1E5ucw3rEkxIImIVAKIUEP5mRyZoUlVNoUs1Aiz29M/+cy2MdvqHvuDrSbTSlUT9/gx40qKG2C2ZcYDNcBl0GNg85kn0UnhjW58znXDVwAYlAzcamkZ8KPkgwSz5rNJcYqeB5KUrauofR2CyXZkwlDyfM5F8hr6C1cj328WB0hk3ghwEmhFaVNh+Sbiiepb6okEUohLov4hZWbMjTKcvPePxvEU+fE+gShFvSb9Aru8jsSO8SJkBDBIabEaSeSLpPvn5Vn9T0Mn7FHrstaNOfTWOEy9nvAMlsXdK6cBVNZTUkWGGhKMt+ZgOCckEQpp0kUJdRC0Ko4R54nWEA8op1R3QM9AXFFFA/T3x0Sd9TLtzV/of6FPwbHJLdSq0T1gHmrdoLOC2J4EsFk5nWiJ1iFb6NC2ngMyVqrP7qhqaVghW8RMvhff4zy1h47WjDv6+QbaGNQDbhX+alM928+T9D1p9TRHbenjChiw5Dz41/oOrinytg4w1osnuRlRspL/eOvB0w78rZ5w71xR37PUb9fnFVps7UXcH', T1: 'data:image/webp;base64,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', GEN: 'data:image/webp;base64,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' };
  const $ = (i) => document.getElementById(i), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const app = $('app'), layer = $('threeLayer'), S = PENTA_SEAT, say = (m) => parent.postMessage(m, '*');
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, seg = (k, a, b) => cl((k - a) / (b - a));
  const sm = (k) => k * k * (3 - 2 * k), io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const tint = document.createElement('div'); tint.id = 'tint'; layer.append(tint);
  app.classList.add('home'); layer.classList.remove('hidden'); layer.style.transition = 'none';
  S.init(); const T = S.T, R = T.renderer, bg = T.scene.background.clone(), DPR = R.getPixelRatio();
  T.mode = 'home'; let k = 0, view = 0.5, on = true, fly = null, last = 0, sec = -1;
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 30), wall = new THREE.Plane(new THREE.Vector3(0, 0, -1), 12.9); // 천장 자르기, 객석 뒷벽 자르기

  const fill = []; T.scene.traverse((o) => { if (o.isHemisphereLight || o.isDirectionalLight) fill.push([o, o.intensity]); }); // 위에서 볼 때만 좌석이 보이게 살짝 밝힘
  const veil = document.createElement('canvas'); veil.id = 'veil'; layer.append(veil);

  /* 전광판 : 다음 경기 + 카운트다운 */
  const cv = T.bigTex.image, g = cv.getContext('2d'), old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; old.getContext('2d').drawImage(cv, 0, 0);
  const im = {}; for (const n in LOGO) { im[n] = new Image(); im[n].onload = () => (sec = -1); im[n].src = LOGO[n]; }
  function board() {
    const s = Math.max(0, ((MATCH - Date.now()) / 1000) | 0); if (s === sec) return false; sec = s;
    const w = cv.width, h = cv.height, u = w / 1536; g.setTransform(1, 0, 0, 1, 0, 0); g.shadowBlur = 0; g.fillStyle = '#0a0c1a'; g.fillRect(0, 0, w, h); g.setTransform(u, 0, 0, u, 0, 0);
    const f = g.createLinearGradient(0, 0, 1536, 0); f.addColorStop(0, '#2b3f9b'); f.addColorStop(0.42, '#0b0d1c'); f.addColorStop(0.58, '#0b0d1c'); f.addColorStop(1, '#7d2342'); g.fillStyle = f; g.fillRect(0, 0, 1536, 840);
    g.textAlign = 'center'; g.fillStyle = '#fff';
    for (const [n, x] of [[SIDE[0], 330], [SIDE[1], 1206]]) { const i = im[n]; if (i && i.complete && i.naturalWidth) { const q = Math.min(330 / i.naturalWidth, 230 / i.naturalHeight); g.drawImage(i, x - i.naturalWidth * q / 2, 265 - i.naturalHeight * q / 2, i.naturalWidth * q, i.naturalHeight * q); } }
    g.font = '400 120px Anton, sans-serif'; g.fillText('VS', 768, 308);
    const v = [s / 86400 | 0, (s / 3600 | 0) % 24, (s / 60 | 0) % 60, s % 60];
    v.forEach((n, i) => { const x = 267 + i * 334; g.font = '400 210px Anton, sans-serif'; g.fillText(String(n).padStart(2, '0'), x, 660); g.font = '500 46px Pretendard, sans-serif'; g.fillText(['일', '시간', '분', '초'][i], x, 742); if (i < 3) { g.font = '400 130px Anton, sans-serif'; g.fillText(':', x + 167, 630); } });
    T.bigTex.needsUpdate = true; return true;
  }
  function logoBoard() { g.setTransform(1, 0, 0, 1, 0, 0); g.shadowBlur = 0; g.drawImage(old, 0, 0); T.bigTex.needsUpdate = true; sec = -1; }

  /* 좌석 지도와 정확히 겹치는 위치 계산 (지도 1칸 = 5cm, 무대 중심 305,165) */
  function mapPose() {
    const m = S.svg.getScreenCTM(), c = R.domElement.getBoundingClientRect(), q = m.inverse(), x = c.left + c.width / 2, y = c.top + c.height / 2;
    const px = q.a * x + q.c * y + q.e, py = q.b * x + q.d * y + q.f; return { x: (px - 305) * 0.05, z: (py - 165) * 0.05, H: (c.height / m.d) * 0.05 };
  }
  const D0 = Math.hypot(HOME.p[1] - HOME.t[1], HOME.p[2] - HOME.t[2]), E0 = Math.atan2(HOME.p[1] - HOME.t[1], HOME.p[2] - HOME.t[2]), rad = Math.PI / 360;
  function draw(t) {
    const e = k, m = mapPose(), C = T.camera, idle = (1 - seg(e, 0, 0.25)) * (RM ? 0 : 1);
    const fov = mix(HOME.fov, 5, 1 - Math.pow(1 - seg(e, 0.1, 1), 2.2)), H = Math.exp(mix(Math.log(2 * D0 * Math.tan(HOME.fov * rad)), Math.log(m.H), sm(seg(e, 0.18, 1))));
    const el = mix(E0, Math.PI / 2, sm(seg(e, 0, 0.72))), d = H / 2 / Math.tan(fov * rad), tk = sm(seg(e, 0.1, 0.9));
    const tx = mix(HOME.t[0], m.x, tk), ty = mix(HOME.t[1], 0.6, tk), tz = mix(HOME.t[2], m.z, tk);
    const yaw = idle * (Math.sin(t / 4200) * 0.075), rise = idle * (0.5 - view) * 1.6;
    C.far = 1200; C.near = Math.max(0.065, (d - 14) * 0.7); C.fov = fov; C.position.set(tx + Math.sin(yaw) * Math.cos(el) * d, ty + Math.sin(el) * d + rise, tz + Math.cos(yaw) * Math.cos(el) * d + 0.001); C.updateProjectionMatrix(); C.lookAt(tx, ty, tz);
    const cut = e < 0.16 ? mix(13, 6.2, sm(seg(e, 0.02, 0.16))) : mix(6.2, 2.75, sm(seg(e, 0.16, 0.5))); plane.constant = cut; R.clippingPlanes = e > 0.02 ? [plane, wall] : [];
    T.scene.fog.near = mix(28, 3000, seg(e, 0.05, 0.4)); T.scene.fog.far = mix(62, 6000, seg(e, 0.05, 0.4)); T.scene.background.copy(bg).lerp(new THREE.Color('#0c0c0c'), e); wall.constant = mix(12.9, 14.9, seg(e, 0.45, 0.8)); for (const [l, v] of fill) l.intensity = v * mix(1, 2.3, sm(seg(e, 0.35, 0.95))); veil.style.opacity = sm(seg(e, 0.55, 1));
    tint.style.opacity = 0.74 * (1 - seg(e, 0.05, 0.6)); R.render(T.scene, C);
  }
  /* 3D → 지도 : 카메라가 멈춘 마지막 장면을 지도 안에 같은 자리로 깔고, 그 위에 좌석 칸을 켬. 아무것도 움직이거나 크기가 바뀌지 않음 */
  const LAND = 700, LIFT = 450, DIM = 0.45, w = document.getElementById('arenaMap'), pic = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  pic.setAttribute('class', 'context pic'); pic.setAttribute('preserveAspectRatio', 'none'); const gray = pic.cloneNode(); gray.setAttribute('class', 'context pic gray'); w.prepend(gray, pic); app.classList.add('photo'); // gray = 색을 뺀 지도 바탕, pic = 색이 빠지기 전 장면
  function shot() { const c = R.domElement.getBoundingClientRect(), q = S.svg.getScreenCTM().inverse(); for (const n of [pic, gray]) { n.setAttribute('x', q.a * c.left + q.e); n.setAttribute('y', q.d * c.top + q.f); n.setAttribute('width', q.a * c.width); n.setAttribute('height', q.d * c.height); } veilAt(c, q); draw(performance.now()); const o = document.createElement('canvas'), g2 = o.getContext('2d'); o.width = R.domElement.width; o.height = R.domElement.height; g2.drawImage(R.domElement, 0, 0); g2.drawImage(veil, 0, 0, o.width, o.height); pic.setAttribute('href', o.toDataURL('image/jpeg', 0.92));
    const im = g2.getImageData(0, 0, o.width, o.height), D = im.data; for (let i = 0; i < D.length; i += 4) D[i] = D[i + 1] = D[i + 2] = D[i] * 0.3 + D[i + 1] * 0.55 + D[i + 2] * 0.15; g2.putImageData(im, 0, 0); gray.setAttribute('href', o.toDataURL('image/jpeg', 0.92)); }
  function veilAt(c, q) { const h = Math.round(c.height), y = (v) => (v - q.f) / q.d - c.top, x = veil.getContext('2d'); veil.width = 8; veil.height = h; for (const [a, b] of [[448, 474], [6, -60]]) { const l = x.createLinearGradient(0, y(a), 0, y(b)); l.addColorStop(0, '#0c0c0c00'); l.addColorStop(1, '#0c0c0c'); x.fillStyle = l; a < b ? x.fillRect(0, y(a), 8, h) : x.fillRect(0, 0, 8, y(a)); } }
  const land = (q) => { const m = sm(q); app.style.setProperty('--pic', mix(1, DIM, m)); app.style.setProperty('--col', 1 - m); app.style.setProperty('--s', sm(seg(q, 0, 0.7))); app.style.setProperty('--m', sm(seg(q, 0.35, 1))); };
  function toMap() {
    T.mode = 'idle'; app.classList.remove('home', 'flying', 'landing');
    R.clippingPlanes = []; T.scene.fog.near = 28; T.scene.fog.far = 62; T.scene.background.copy(bg); for (const [l, v] of fill) l.intensity = v; T.camera.far = 65; T.camera.near = 0.065; logoBoard(); R.setPixelRatio(DPR); dispatchEvent(new Event('resize')); say('penta:map');
  }
  function go(to) {
    if (fly || T.mode === 'seat' || k === to) return; app.classList.add('flying'); veilAt(R.domElement.getBoundingClientRect(), S.svg.getScreenCTM().inverse());
    if (to === 0) { T.mode = 'home'; app.classList.add('landing'); R.setPixelRatio(HDPR); dispatchEvent(new Event('resize')); board(); }
    fly = { to, t0: performance.now(), d: RM ? 1 : to ? FLY : BACK, l: RM ? 1 : to ? LAND : LIFT };
  }
  const hide = (on) => { layer.style.transition = 'none'; layer.classList.toggle('hidden', on); };
  addEventListener('message', (e) => { const m = e.data; if (e.source !== parent || !m || !m.penta) return;
    if (m.penta === 'open') go(1); if (m.penta === 'close') go(0); if (m.penta === 'view') { view = m.k; on = m.on; } if (m.penta === 'match') { MATCH = new Date(m.date); SIDE = m.title.split(' vs '); sec = -1; const [a, b] = document.querySelectorAll('.mt span'); a.textContent = m.title; b.textContent = m.dateText; }
    if (m.penta === 'mode') {
      tint.style.background = m.c;
      // 경기장 조명과 실제 버튼 색은 팀에 따라 서로 다르다.
      if (m.button && m.ink) {
        app.style.setProperty('--guide-button', m.button);
        app.style.setProperty('--guide-ink', m.ink);
      }
    }
  });
  const HDPR = Math.min(devicePixelRatio, 1.5); R.setPixelRatio(HDPR); dispatchEvent(new Event('resize'));
  S.go = go; S.step = (q) => { app.classList.add('flying', 'landing'); k = 1; board(); land(0); shot(); hide(true); land(q); }; S.pose = (v) => { k = v; board(); draw(0); }; // 확인용 : 중간 장면 보기
  (function tick(t) {
    requestAnimationFrame(tick); if (T.mode !== 'home') return;
    if (fly) { const p = t - fly.t0, ease = (q) => (q < 1 && fly.d > 1 ? mix(q, io(q), 0.55) : 1);
      if (fly.to) { if (k < 1) { k = ease(cl(p / fly.d)); board(); if (k < 1) draw(t); else { app.classList.add('landing'); land(0); shot(); Promise.all([pic, gray].map((n) => (n.decode ? n.decode().catch(() => 0) : 0))).then(() => requestAnimationFrame(() => { hide(true); fly.t1 = performance.now(); })); } }
        else if (fly.t1) { const q = cl((t - fly.t1) / fly.l); land(q); if (q >= 1) { fly = null; toMap(); } } }
      else { const q = cl(p / fly.l); if (q < 1) land(1 - q); else { if (layer.classList.contains('hidden')) { land(0); draw(t); hide(false); } const z = cl((p - fly.l) / fly.d); k = 1 - ease(z); board(); draw(t); if (z >= 1) { fly = null; app.classList.remove('flying', 'landing'); app.classList.add('home'); say('penta:home'); } } }
      return; }
    if (!on || t - last < 32) return; last = t; if (k === 0) { board(); draw(t); }
  })(performance.now());
  (document.fonts ? Promise.all([document.fonts.load('400 40px Anton'), document.fonts.load('500 40px Pretendard', '일')]) : Promise.resolve()).finally(() => { sec = -1; board(); draw(0); say('penta:ready'); });
})();
