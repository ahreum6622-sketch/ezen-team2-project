/* 데이터는 data.js(window.PENTA_DATA)에서 읽음 — file://에서는 fetch가 막혀서, 더블클릭으로 열어도 동작하도록 함 */
const loadData = f => window.PENTA_DATA && window.PENTA_DATA[f] ? Promise.resolve(JSON.parse(JSON.stringify(window.PENTA_DATA[f]))) : fetch(f).then(r => r.json());
{
const SCREENS = [
  ['팀', [['tm','1520:28939','팀 메인'],['tmb','1607:1283','팀 메인 · 카드 뒷면'],['tr','1724:18429','팀 · 로스터'],['ti','1788:2','팀 · 소개 (트로피 전시관)'],['tg','1766:19628','팀 · 굿즈']]],
  ['굿즈 상세', [['gd','1766:20475','굿즈 상세 · 판매중'],['gde','1815:17261','굿즈 상세 · 배송 정보 펼침'],['gds','1822:17190','굿즈 상세 · 품절'],['gdu','1834:3321','굿즈 상세 · 발매 예정']]],
  ['선수 상세', [['pp','1607:2195','프로필'],['pr','1607:15804','기록'],['pg','1607:15934','경기'],['pc','1607:16064','커리어']]]
];
const KEYS = {}; SCREENS.forEach(([, l]) => l.forEach(([k, id, name]) => KEYS[k] = { id, name }));

// ---------- 2026 LCK data ----------
// roster rows: [nick, 본명, 영문명, 생년월일, 데뷔팀, 데뷔연도, 합류연도]  — unknown values are '—'
const D = '—';
const TEAMS = {
  T1:  { code: 'T1',  ko: 'T1',            store: 'T1',            logo: 't1', col: '#E4002B', gk: 'T1',  pf: 'T1',  url: 'https://www.t1.gg', worlds: ['2013', '2015', '2016', '2023', '2024', '2025'],
    r: [['Doran', '최현준', 'Choi Hyeon-joon', '2000.07.22', 'Griffin', '2019', '2025'], ['Oner', '문현준', 'Moon Hyeon-jun', '2002.12.24', 'T1', '2021', '2021'], ['Faker', '이상혁', 'Lee Sang-hyeok', '1996.05.07', 'SK텔레콤 T1 K', '2013', '2013'], ['Peyz', '김수환', 'Kim Su-hwan', '2005.12.08', 'Gen.G', '2023', '2026'], ['Keria', '류민석', 'Ryu Min-seok', '2002.10.14', 'DRX', '2020', '2021']],
    koNick: ['도란', '오너', '페이커', '페이즈', '케리아'], worldsN: [1, 3, 6, 0, 3] },
  GEN: { code: 'GEN', ko: '젠지',          store: '젠지',          logo: 'gen', col: '#D4B780', gk: 'GEN', pf: 'GEN', url: 'https://geng.gg', worlds: ['2014', '2017'], worldsNote: '전신 삼성 갤럭시 시절',
    r: [['Kiin', '김기인', 'Kim Gi-in'], ['Canyon', '김건부', 'Kim Geon-bu'], ['Chovy', '정지훈', 'Jeong Ji-hoon'], ['Ruler', '박재혁', 'Park Jae-hyuk'], ['Duro', '주민규', 'Ju Min-gyu']] },
  HLE: { code: 'HLE', ko: '한화생명',      store: '한화생명e스포츠', logo: 'hle', col: '#FF6B01', gk: 'HLE', pf: 'HLE', worlds: [],
    r: [['Zeus', '최우제', 'Choi Woo-je'], ['Kanavi', '서진혁', 'Seo Jin-hyeok'], ['Zeka', '김건우', 'Kim Geon-woo'], ['Gumayusi', '이민형', 'Lee Min-hyeong'], ['Delight', '유환중', 'Yoo Hwan-joong']],
    tf: [['25.11', 'BOT · 구마유시', 'T1 → 한화생명', 'IN'], ['25.11', 'JGL · 카나비', 'JDG → 한화생명', 'IN'], ['25.11', 'BOT · 바이퍼', '한화생명 → BLG', 'OUT'], ['24.11', 'TOP · 제우스', 'T1 → 한화생명', 'IN'], ['24.11', 'TOP · 도란', '한화생명 → T1', 'OUT']] },
  KT:  { code: 'KT',  ko: 'KT',            store: 'kt 롤스터',      logo: 'kt',   col: '#FF3633', gk: 'KT',  pf: 'KT',  worlds: [],
    r: [['PerfecT', '이승민', 'Lee Seung-min'], ['Cuzz', '문우찬', 'Moon Woo-chan'], ['Bdd', '곽보성', 'Gwak Bo-seong'], ['FenRir', '박강준', 'Park Gang-jun'], ['Effort', '이상호', 'Lee Sang-ho']] },
  DK:  { code: 'DK',  ko: '디플러스 기아', store: '디플러스 기아',  logo: 'dk', col: '#0EC7B5', gk: 'DK',  pf: 'DK',  worlds: ['2020'],
    r: [['Siwoo', '전시우', 'Jeon Si-woo'], ['Lucid', '최용혁', 'Choi Yong-hyeok'], ['ShowMaker', '허수', 'Heo Su'], ['Smash', '신금재', 'Shin Geum-jae'], ['Career', '오형석', 'Oh Hyeong-seok']] },
  NS:  { code: 'NS',  ko: '농심',          store: '농심 레드포스',  logo: 'ns',   col: '#970005', gk: 'NS',  pf: 'NS',  worlds: [],
    r: [['Kingen', '황성훈', 'Hwang Seong-hoon'], ['Sponge', '배영준', 'Bae Young-jun'], ['Scout', '이예찬', 'Lee Ye-chan'], ['Diable', '남대근', 'Nam Dae-geun'], ['Lehends', '손시우', 'Son Si-woo']] },
  BFX: { code: 'BFX', ko: 'BNK 피어엑스',  store: 'BNK 피어엑스',   logo: 'bfx',  col: '#FFB701', gk: 'BFX', pf: 'BFX', worlds: [],
    r: [['Clear', '송현민', 'Song Hyeon-min'], ['Raptor', '전어진', 'Jeon Eo-jin'], ['VicLa', '이대광', 'Lee Dae-gwang'], ['Taeyoon', '김태윤', 'Kim Tae-yoon'], ['Kellin', '김형규', 'Kim Hyeong-gyu']] },
  DRX: { code: 'DRX', ko: '키움 DRX',      store: '키움 DRX',       logo: 'drx',  col: '#5A8DFF', gk: 'KRX', pf: 'DRX', worlds: ['2022'],
    r: [['Frog', '이민회', 'Lee Min-hoe'], ['Willer', '김정현', 'Kim Jeong-hyeon'], ['Ucal', '손우현', 'Son Woo-hyeon'], ['Aiming', '김하람', 'Kim Ha-ram'], ['Andil', '문관빈', 'Moon Gwan-bin']] },
  DNS: { code: 'DNS', ko: 'DN 수퍼스',     store: 'DN 수퍼스',      logo: 'dns',  col: '#0A52EC', gk: 'DNS', pf: 'DNS', worlds: [],
    r: [['DuDu', '이동주', 'Lee Dong-ju'], ['Sharvel', '김단우', 'Kim Dan-woo'], ['Clozer', '이주현', 'Lee Ju-hyeon'], ['deokdam', '서대길', 'Seo Dae-gil'], ['Peter', '정윤수', 'Jeong Yoon-su']] },
  BRO: { code: 'BRO', ko: '한진 브리온',   store: '한진 브리온',    logo: 'bro',  col: '#00492B', gk: 'BRO', pf: 'BRO', worlds: [],
    r: [['Casting', '신민제', 'Shin Min-je'], ['GIDEON', '김민성', 'Kim Min-seong'], ['Roamer', '조우진', 'Jo Woo-jin'], ['Teddy', '박진성', 'Park Jin-seong'], ['Namgung', '남궁성훈', 'Namgung Seong-hoon']] }
};
// 트로피 전시관: LCK (전신 팀 포함, LCK컵 포함) · MSI 우승 연도 — 출처: dpm.lol LCK 팀별 우승 집계(2026 LCK컵까지), MSI 역대 우승 목록, 2026 시즌 결승
const TROPHY = {
  T1:  { lck: ['2013', '2014', '2015', '2015', '2016', '2017', '2019', '2019', '2020', '2022'], lckNote: 'SK텔레콤 T1 시절 포함', msi: ['2016', '2017'] },
  GEN: { lck: ['2013', '2014', '2022', '2023', '2023', '2024', '2025', '2026'] /* 2026 LCK 우승(9/13)은 앱 속 오늘(9/11) 뒤라 제외 */, lckNote: 'MVP 오존·삼성 시절, LCK컵 포함', msi: ['2024', '2025'] },
  HLE: { lck: ['2016', '2024', '2025'], lckNote: 'ROX 타이거즈 시절, LCK컵 포함', msi: ['2026'] },
  DK:  { lck: ['2020', '2021', '2021'], lckNote: '담원 시절 포함', msi: [] },
  KT:  { lck: ['2014', '2018'], lckNote: 'KT 애로우즈 포함', msi: [] },
  DRX: { lck: ['2017', '2018'], lckNote: '롱주·킹존 시절 포함', msi: [] },
  NS: { lck: [], msi: [] }, BFX: { lck: [], msi: [] }, DNS: { lck: [], msi: [] }, BRO: { lck: [], msi: [] }
};
const TEAM_ORDER = ['T1', 'GEN', 'HLE', 'KT', 'DK', 'NS', 'BFX', 'DRX', 'DNS', 'BRO'];
// 팀 테마(응원 팀)로 고를 수 있는 팀은 T1 · 젠지 · DK 세 팀만 — 다른 팀 화면은 그대로 볼 수 있고, 테마 색만 이 셋 중에서 바뀜
const THEME_TEAMS = ['T1', 'GEN', 'DK'];
const POS = ['TOP', 'JGL', 'MID', 'BOT', 'SUP'], POSK = { TOP: '탑', JGL: '정글', MID: '미드', BOT: '원딜', SUP: '서포터' };
const CHAMPS = { TOP: ['크산테', '레넥톤', '아트록스', '제이스', '럼블'], JGL: ['바이', '세주아니', '자르반 4세', '녹턴', '렉사이'], BOT: ['바루스', '칼리스타', '이즈리얼', '자야', '애쉬'], SUP: ['렐', '알리스타', '노틸러스', '라칸', '레오나'] };
const VH = () => innerHeight / (innerWidth / 430);   // 앱 안에서는 휴대폰 높이가 기기마다 달라요
const S = { team: 'T1', fav: 'T1', pi: 2, goods: null };   // fav = 응원 팀(테마 색), team = 지금 보고 있는 팀
let DB = { pl: {}, goods: {} };
const TM = () => TEAMS[S.team];
// 팀 미선택 카드 (Figma 2026:19225 · 1986:3966 · 1986:3976 · 1986:3986)
const NCARDS = [{ img: 'a/card_c0.webp', lb: '테스트 하기', go: 'app:/my/quiz', alt: 'FIND YOUR TEAM · 테스트 하기' },
  { img: 'a/card_c1.webp', lb: '테마 미리보기', team: 'T1', slogan: 'We are T1', alt: 'T1 · 테마 미리보기' },   // 뒷면 문구 = 팀 공식 문구: T1 'We are T1.'(t1.gg/about)
  { img: 'a/card_c2.webp', lb: '테마 미리보기', team: 'GEN', slogan: 'Tiger Nation', alt: 'Gen.G · 테마 미리보기' },   // Gen.G '#TigerNation'(geng.gg/pages/about)
  { img: 'a/card_c3.webp', lb: '테마 미리보기', team: 'DK', slogan: 'Built to Defy', alt: 'DK · 테마 미리보기' }];   // DK 2026 슬로건 'BUILT TO DEFY'(공식 X 프로필·#BUILTTODEFY)
const NOFF = 12, NLOOP = Array.from({ length: 28 }, (_, s) => (s - NOFF + 28) % 4);   // 4장 × 7벌: 가운데 벌에서 시작, 빠르게 튕겨도 끝에 닿지 않고 멈추면 가운데 벌로 조용히 되돌림
function noneCards() {
  return '<div class="car" style="top:0"><div class="track" id="ncTrack">' + NLOOP.map((i, s) => { const d = NCARDS[i];
    const front = `<img src="${d.img}" alt="${d.alt}"><i class="ncst"></i><i class="ncdk"></i><button class="nclb" type="button" data-nc="lb">${d.lb}</button>`;
    if (!d.team) return `<div class="ci" data-i="${i}" data-s="${s}"><div class="ncd">${front}</div></div>`;
    /* 선수 카드(.cf)와 같은 구조: 앞·뒤 두 면을 겹쳐 두고 rotateY(180deg)로 0.7초 뒤집기. ncAnim이면 반대 상태로 그린 뒤 다음 프레임에 뒤집음 */
    const on = S.pv === d.team, init = S.ncAnim === d.team ? !on : on;
    return `<div class="ci" data-i="${i}" data-s="${s}"><div class="ncf${init ? ' on' : ''}" data-t="${d.team}"><div class="ncd ncfront">${front}</div><div class="ncd back"><i class="ncbg"></i><i class="ncst"></i><i class="ncdk"></i><b class="ncsl" role="img" aria-label="${esc(d.slogan)}">${ncPen(d.team)}</b><button class="nclb" type="button" data-nc="ok">테마 확정</button></div></div></div>`; }).join('') + '</div></div>'; }
function initNc() {
  const tr = $('ncTrack'), its = [...tr.children], SP = 224.6, N = NCARDS.length; let slot = NOFF + (S.nc || 0);
  const jump = s => { tr.style.scrollSnapType = 'none'; tr.scrollLeft = s * SP; void tr.offsetWidth; tr.style.scrollSnapType = ''; };
  const upd = () => { if (!tr.isConnected) return; const c = tr.scrollLeft + 215;
    its.forEach((el, s) => { const d = Math.min(1, Math.abs(105 + s * SP + 110 - c) / SP); el.style.transform = `scale(${1 - 0.14 * d})`; el.style.filter = `brightness(${1 - 0.28 * d})`; el.style.zIndex = d < .5 ? 2 : 1; });
    const s = Math.max(0, Math.min(NLOOP.length - 1, Math.round(tr.scrollLeft / SP))); if (s !== slot) { slot = s; S.nc = NLOOP[s]; }
    document.querySelectorAll('.ncdots i').forEach((d, i) => d.classList.toggle('on', i === NLOOP[slot])); };
  let down = null, moved = false, settle = 0, raf = 0;
  const normalize = () => { if (down || !tr.isConnected) return; const s = Math.round(tr.scrollLeft / SP); if (Math.abs(tr.scrollLeft - s * SP) > 2) return; if (s < NOFF || s >= NOFF + N) jump(NOFF + ((s - NOFF) % N + N) % N); upd();
    if (S.pv && NCARDS[NLOOP[slot]].team !== S.pv) themeFade(() => { S.ncAnim = S.pv; S.pv = null; const y = $('scroll').scrollTop; render(cur, false); $('scroll').scrollTop = y; }); };   // 다른 카드로 넘기면 미리보기 해제
  tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); clearTimeout(settle); settle = setTimeout(normalize, 140); });
  jump(slot); upd();
  tr.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: tr.scrollLeft, id: e.pointerId }; });
  tr.addEventListener('pointermove', e => { if (!down) return; const k = $('phone').getBoundingClientRect().width / 430, dx = (e.clientX - down.x) / k;
    if (!moved && Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); try { tr.setPointerCapture(down.id); } catch (_) {} } if (moved) tr.scrollLeft = down.s - dx; });
  const up = e => { if (!down) return; const k = $('phone').getBoundingClientRect().width / 430, dx = (e.clientX - down.x) / k, was = moved, st0 = Math.round(down.s / SP); down = null; tr.classList.remove('drag'); if (!was) return;
    let s = Math.abs(dx) > 30 ? st0 + (dx < 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(dx) / SP)) : Math.round(tr.scrollLeft / SP); s = Math.max(0, Math.min(NLOOP.length - 1, s)); tr.scrollTo({ left: s * SP, behavior: 'smooth' }); };
  tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
  tr.addEventListener('click', e => { e.stopPropagation(); if (moved) { moved = false; return; } const ci = e.target.closest('.ci'); if (!ci) return; const s = +ci.dataset.s; const d = NCARDS[+ci.dataset.i];
    const lb = e.target.closest('.nclb');   // 카드 아래 글씨(테스트 하기 · 테마 미리보기 · 테마 확정)를 누르면 위치와 상관없이 바로 실행
    if (lb && d.team && lb.dataset.nc === 'ok') { go('fav:' + d.team, e, ci); return; }
    if (lb && s !== slot) { tr.scrollTo({ left: s * SP, behavior: 'smooth' }); slot = s; S.nc = NLOOP[s]; }
    else if (s !== slot) { tr.scrollTo({ left: s * SP, behavior: 'smooth' }); return; }
    if (!d.team) { go(d.go, e, ci); return; }
    if (S.pv !== d.team) { themeFade(() => { S.pv = d.team; S.ncAnim = d.team; const y = $('scroll').scrollTop; render(cur, false); $('scroll').scrollTop = y; }); return; }
    /* 뒷면(테마 확정 글씨 밖)을 누르면 다시 앞면으로 뒤집고 미리보기를 끔 */
    themeFade(() => { S.pv = null; S.ncAnim = d.team; const y = $('scroll').scrollTop; render(cur, false); $('scroll').scrollTop = y; }); });
}
/* 테마 미리보기 전환: 바뀌기 전 화면을 복제해 위에 얹고 0.5초에 걸쳐 사라지게 함(크로스페이드). 카드 줄은 복제에서 숨겨 실제 카드가 뒤집히는 모션이 그대로 보이게 */
function themeFade(fn) {
  const ph = $('phone'), sc = $('scroll'), fx = $('fixed');
  if (!ph || !sc || matchMedia('(prefers-reduced-motion:reduce)').matches) { fn(); return; }
  ph.querySelectorAll('.thfade').forEach(g => g.remove());
  const g = document.createElement('div'); g.className = 'thfade'; g.setAttribute('aria-hidden', 'true');
  const cs = sc.cloneNode(true), cf = fx ? fx.cloneNode(true) : null;
  const tk = cs.querySelector('#ncTrack'); if (tk) tk.style.visibility = 'hidden';
  [cs, cf].forEach(c => { if (!c) return; c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.querySelectorAll('.ncout').forEach(e => e.classList.remove('ncout')); g.appendChild(c); });
  ph.appendChild(g); cs.scrollTop = sc.scrollTop;
  fn();
  /* 새 화면의 이미지가 디코딩될 때까지(최대 0.2초) 기다렸다가 페이드: 빈 이미지가 비쳐 깜빡이는 것을 막음. 카드 뒤집기와 같은 0.7초 */
  const ims = [...sc.querySelectorAll('img'), ...(fx ? fx.querySelectorAll('img') : [])].filter(i => !i.complete).map(i => i.decode().catch(() => {}));
  const go = () => requestAnimationFrame(() => { g.classList.add('out'); setTimeout(() => g.remove(), 800); });
  Promise.race([Promise.all(ims), new Promise(r => setTimeout(r, 200))]).then(() => requestAnimationFrame(go));
}
const NONE_THEME = { code: '', ko: '팀 미선택', store: '응원 팀 미선택', col: '#7246E8' };   // Figma 컬러 스타일 Main/button
const TH = () => S.fav === 'NONE' ? (S.pv ? TEAMS[S.pv] : NONE_THEME) : TEAMS[S.fav];   // S.pv: 팀 미선택에서 '테마 미리보기' 중인 팀   // theme (응원 팀) colours
const RS = () => (DB.rs || {});
const P = i => { const t = TM(), r = t.r[i]; const x = ((RS().players || {})[S.team] || {})[r[0]] || {};
  return { i, nick: r[0], up: r[0].toUpperCase(), ko: r[1], en: r[2], birth: x.birth || r[3] || '비공개', debT: x.debutTeam || r[4], debY: x.debutYear || r[5], join: x.join || r[6],
    koNick: x.ko || (t.koNick ? t.koNick[i] : null), titles: x.titles || null, highlights: x.highlights || [], career: x.career || [], pos: POS[i], file: t.pf + '_' + r[0] }; };
// small team icons: transparent-trimmed logos placed in a square at equal optical weight (bbox area × √ink coverage, T1 = 92% wide)
const logoSrc = k => 'lg/i_' + TEAMS[k].logo + '.png';

// hotspots: [screen, node name, target, inside-node]
const HOT = [
  ['tm', 'image 216', 'tr'], ['tmb', 'image 216', 'tr'], ['tm', 'image 39', 'tr'], ['tmb', 'image 39', 'tr'], ['tm', '더보기', 'tg', 'Frame 446'], ['tmb', '더보기', 'tg', 'Frame 446'],
  ['tm', 'Short Button', 'toast:LCK 전체 순위는 경기 탭에서 볼 수 있어요'], ['tmb', 'Short Button', 'toast:LCK 전체 순위는 경기 탭에서 볼 수 있어요'],
  ['tr', '더보기', 'toast:이적 전체 기록은 준비 중이에요', 'Frame 460'],
 ['ti', 'Match Header', 'toast:공식 홈페이지로 이동해요'],
  ['tg', 'Short Button', 'toast:공식 스토어로 이동해요'],
  ['pc', 'Short Button', 'toast:전체 커리어는 준비 중이에요'],
  ['*', 'icon/뒤로가기', 'back'], ['*', '우측 아이콘', 'toast:알림 · 마이페이지는 이번 시안 범위 밖이에요'],
  ['tm', 'Upcoming Match', 'toast:경기 일정 상세는 경기 탭에서 볼 수 있어요'], ['tmb', 'Upcoming Match', 'toast:경기 일정 상세는 경기 탭에서 볼 수 있어요'],
  ['pg', 'Match Header', 'toast:경기 상세 기록은 준비 중이에요'], ['pg2', 'Highlight Video', 'toast:하이라이트 영상(YouTube)으로 이동해요']
];
const PT = ['pp', 'pr', 'pg', 'pc'], TT = ['tr', 'ti', 'tg'], GDK = ['gd', 'gde', 'gds', 'gdu'];
const isPT = k => PT.includes(k) || k === 'pg2';   // 경기 2안 (하이라이트 추가) behaves like 경기
const TABS = { pp: PT, pr: PT, pg: PT, pg2: ['pp', 'pr', 'pg2', 'pc'], pc: PT, tr: TT, ti: TT, tg: TT };
const FIXED_TOP = ['상태바/430 · 다크', 'Top Bar'], FIXED_BOT = ['Tab Bar', 'Home Indicator', 'Bottom CTA'];

let data = null, assets = {}, cur = null, hist = [], SIG = {}, INK = {};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- team color: T1 red → team color, keeping each shade's brightness ----------
const hex2rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const relL = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const cRatio = (a, b) => { const x = relL(a), y = relL(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// accent = team color lifted toward white until it reads on the #0c0c0c background (≥ 4.5:1), for text, borders and underlines
// 알림 pill: OFF = theme fill + '알림', ON = outline in the readable theme accent + 'ON' (toggles on tap, toast confirms)
const ALERTS = {};
function alertPill(o, key, onMsg, offMsg) {
  const on = !!ALERTS[key];
  let c = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(c, [255, 255, 255]) < 4.5; i++) c = c.map(v => Math.round(v * 0.88));
  const a = accentOf(TH().col), ink = on ? `rgb(${a})` : 'rgb(245,245,245)';
  o.go = 'alert:' + key + '|' + onMsg + '|' + offMsg;
  o.bg = on ? 'linear-gradient(rgba(0,0,0,0),rgba(0,0,0,0))' : `linear-gradient(rgb(${c}),rgb(${c}))`;
  if (on) o.bd4 = [1, 1, 1, 1, ink]; else delete o.bd4;
  let ic = null, lb = null, grp = null;
  walk(o, k => { if (k.svg && !ic) ic = k; if (k.seg && !lb) lb = k; if (k.n === 'Icon' && k.k) grp = k; });
  if (lb) { lb.offLabel = lb.offLabel || lb.seg[0].c; setT(lb, on ? 'ON' : lb.offLabel, 1); lb.seg[0].col = ink; }
  if (ic && on) { const s = (assets[ic.svg] && assets[ic.svg].s || '').replace(/#F5F5F5|#FFFFFF|white/gi, `rgb(${a})`);
    ic.ext = { src: 'data:image/svg+xml,' + encodeURIComponent(s), fit: 'contain' }; delete ic.svg; }
  if (ic && lb) {   /* 12-24 '버튼 이걸로 다 맞춰줘': 경기 탭 알림 알약과 같은 규격 — 높이 28 · r100 · 12/400 · 아이콘 14 · 간격 2 · 좌 6.5 / 우 8 */
    const sg = lb.seg[0]; Object.assign(sg, { fs: 12, fw: 400, lh: 16, ls: -0.24 });
    const lw = Math.ceil(meas(sg.c, { fw: 400, fs: 12, ls: -0.24 })), W = 6.5 + 14 + 2 + lw + 8;
    const cy = o.y + o.h / 2, cx = o.x + o.w / 2, right = o.x + o.w, keepR = cx > 250;
    ic.w = ic.h = 14; lb.w = lw; lb.h = 16;
    if (grp) { grp.x = 6.5; grp.y = 6; grp.w = 16 + lw; grp.h = 16; ic.x = 0; ic.y = 1; lb.x = 16; lb.y = 0; }
    else { ic.x = 6.5; ic.y = 7; lb.x = 22.5; lb.y = 6; }
    o.r = 100; o.h = 28; o.w = W; o.y = cy - 14; o.x = keepR ? right - W : cx - W / 2;
  }
}
/* 12-24 '버튼 이걸로 다 맞춰줘' (경기 탭 기준): 큰 버튼 = 높이 48 · r4 · 14/500 · 아이콘 16 · 간격 2, 글자+아이콘 가운데 */
function fixButtons(sc) {
  walk(sc, o => { if (o.n !== 'Short Button') return;
    o.r = 4; if (o.h !== 48) { o.y += (o.h - 48) / 2; o.h = 48; }
    let lb = null, ic = null, grp = null, icP = null;
    walk(o, (k, p) => { if (k === o) return; if (k.seg && !lb) { lb = k; grp = p !== o ? p : null; } if ((k.svg || k.ext) && !k.k && !ic) { ic = k; icP = p; } });
    if (!lb) return;
    if (ic && icP !== (grp || o)) ic = null;   // 아이콘이 글자와 다른 묶음에 있으면 건드리지 않음
    lb.seg.forEach(sg => Object.assign(sg, { fs: 14, fw: 500, lh: 16, ls: -0.28 }));
    const lw = Math.ceil(meas(lb.seg.map(s => s.c).join(''), { fw: 500, fs: 14, ls: -0.28 })), iw = ic ? 16 : 0, gp = ic ? 2 : 0, tw = lw + gp + iw;
    lb.w = lw; lb.h = 16; lb.y = 0;
    if (ic) { ic.w = ic.h = 16; ic.y = 0; }
    if (grp) { grp.w = tw; grp.h = 16; grp.x = (o.w - tw) / 2; grp.y = 16; lb.x = 0; if (ic) ic.x = lw + gp; }
    else { lb.x = (o.w - tw) / 2; lb.y = 16; if (ic) { ic.x = lb.x + lw + gp; ic.y = 16; } }
  });
}
function accentOf(hex) { let c = hex2rgb(hex); for (let i = 0; i < 20 && cRatio(c, [12, 12, 12]) < 4.5; i++) c = c.map(v => Math.round(v + (255 - v) * 0.12)); return c; }
const FV = () => S.fav === 'NONE' && S.pv ? S.pv : S.fav;   // 화면 색을 정하는 팀 (미리보기 중이면 그 팀)
function recol(str, forLine, team) {   // team: whose colour (default 응원 팀 = theme)
  team = team || FV();
  if (team === 'T1' || !str || typeof str !== 'string') return str;
  const tcol = team === 'NONE' ? NONE_THEME.col : TEAMS[team].col;
  const tc = forLine ? accentOf(tcol) : hex2rgb(tcol);
  return str.replace(/rgba?\(([^)]+)\)|#([0-9a-fA-F]{6})\b/g, (m, a, h) => {
    let r, g, b, al = null;
    if (h) [r, g, b] = hex2rgb(h); else { const p = a.split(',').map(parseFloat); [r, g, b] = p; if (p.length > 3) al = p[3]; }
    if (!(r > 40 && r > g * 2.6 && r > b * 2.6)) return m;
    const f = Math.min(1.1, r / 228), n = tc.map(v => Math.round(Math.min(255, v * f)));
    return h ? '#' + n.map(v => v.toString(16).padStart(2, '0')).join('') : al != null ? `rgba(${n},${al})` : `rgb(${n})`;
  });
}
const src = k => {
  const a = assets[k];
  if (a && a.s) { const key = 'u' + (FV() === 'T1' ? '' : FV()); return a[key] || (a[key] = URL.createObjectURL(new Blob([recol(a.s)], { type: 'image/svg+xml' }))); }
  return 'a/' + k + '.' + (a || 'png');
};

// ---------- text measuring (for re-laying out rows after text swaps) ----------
const cvs = document.createElement('canvas').getContext('2d');
const meas = (str, g) => { cvs.font = `${g.fw} ${g.fs}px Pretendard, "Apple SD Gothic Neo", sans-serif`; return cvs.measureText(str).width + (g.ls || 0) * str.length; };
function setT(o, str, fit) {
  if (!o || !o.seg) return o;
  if (fit) { o.ar = 'WIDTH_AND_HEIGHT'; delete o.tr; }
  o.seg = [Object.assign({}, o.seg[0], { c: String(str) })];
  const w = Math.ceil(meas(String(str), o.seg[0]));
  if (o.ar === 'WIDTH_AND_HEIGHT') {
    if (o.al === 'RIGHT') o.x = o.x + o.w - w; else if (o.al === 'CENTER') o.x = o.x + (o.w - w) / 2;
    o.w = w;
  }
  return o;
}
const walk = (o, f, p) => { f(o, p); (o.k || []).forEach(c => walk(c, f, o)); };
const all = (o, name) => { const r = []; walk(o, x => { if (x.n === name) r.push(x); }); return r; };
const one = (o, name) => all(o, name)[0];
const kid = (o, name) => (o.k || []).find(k => k.n === name);
function noteText(str, w, h, extra) { return Object.assign({ n: 'note', x: 0, y: 0, w, h, t: 'text', seg: [{ c: str, fw: 400, fs: 14, col: 'rgb(138,138,138)', lh: 21, ls: -0.28 }], al: 'LEFT', va: 'CENTER', ar: 'HEIGHT' }, extra || {}); }
// put a player photo into a frame that stands for the 784×621 player component
function photoInto(fr, p) {
  const rb = (DB.pl[p.file] || {}).rb || [0, 0, 784, 621], k = fr.w / 784;
  fr.k = [{ n: '이미지', x: rb[0] * k, y: rb[1] * k, w: rb[2] * k, h: rb[3] * k, ext: { src: 'pl/' + p.file + '.webp', fit: 'fill' } }];
}
function logoInto(o, teamKey) { delete o.img; delete o.layers; o.ext = { src: logoSrc(teamKey), fit: 'contain' }; }
const oppOf = k => k === 'T1' ? 'GEN' : 'T1';
// next scheduled match per team: { ev: '대회 · 라운드', when: 'MM.DD DAY HH:MM', at: ISO } — 2027 LCK 일정 발표 전이라 비어 있음
// 가정: 2027 일정 발표 전이라 시안용으로 '지금부터 27시간 39분 20초 뒤' 그룹배틀 경기를 가정해 카운트다운을 보여줌
/* 12-24 (사용자 요청 '2026 LCK 기준'): 앱 속 오늘 = 2026-09-11(금), 시각은 실제 현재 시각(KST) — 2026 LCK 결승 진출전 하루 전 */
const APP_DAY = '2026-09-11', APP_CUT = '09.11';
const VNOW = () => { const k = new Date(Date.now() + 9 * 36e5); return new Date(Date.parse(APP_DAY + 'T00:00:00+09:00') + ((k.getUTCHours() * 60 + k.getUTCMinutes()) * 60 + k.getUTCSeconds()) * 1e3 + k.getUTCMilliseconds()); };
const clockKST = () => { const k = new Date(Date.now() + 9 * 36e5); return k.getUTCHours() + ':' + String(k.getUTCMinutes()).padStart(2, '0'); };
/* 실제 2026 LCK 일정 (라이엇 발표): 9/12(토) 14:00 결승 진출전 한화생명 vs T1, 9/13(일) 14:00 결승 젠지 vs 결승 진출전 승자 · KSPO돔 */
const NEXT26 = { T1: { b: 'HLE', at: '2026-09-12T14:00:00+09:00', ev: '2026 LCK 결승 진출전' }, HLE: { b: 'T1', at: '2026-09-12T14:00:00+09:00', ev: '2026 LCK 결승 진출전' }, GEN: { b: 'HLE', at: '2026-09-13T14:00:00+09:00', ev: '2026 LCK 결승' }   /* 12-24 코멘트: 실제 2026 결승 대진 젠지 vs 한화생명 */ };
let CUR_AT = null;
/* 12-24: 앱 속 오늘(2026-09-11) 이후의 실제 기록은 아직 일어나지 않은 일이라 숨김 — 9/12 결승 진출전·9/13 결승 결과, 2026 LCK 우승, 그 뒤 대회(아시안게임·월즈·KeSPA컵·데마시아컵·LCK 어워드·ALL-LCK) */
function trimToAppDay(db) {
  const M = (db.rs || {}).matches; if (M && M.recent) Object.keys(M.recent).forEach(c => { const keep = M.recent[c].map((r, j) => r[0] <= APP_CUT ? j : -1).filter(j => j >= 0);
    M.recent[c] = keep.map(j => M.recent[c][j]); const ps = (M.playerSeries || {})[c]; if (ps) Object.keys(ps).forEach(n => { ps[n] = keep.map(j => ps[n][j]); }); });
  const LATE = /아시안게임|월드 챔피언십|월즈|LCK 결승 MVP|ALL-LCK|KeSPA컵|데마시아컵|LCK 어워드/;
  const P = (db.rs || {}).players || {}; Object.values(P).forEach(t => Object.values(t).forEach(x => {
    if (x.highlights) x.highlights = x.highlights.filter(h => !(String(h[0]) === '2026' && LATE.test(h[1])));
    if (x.titles && x.titles.lck) x.titles.lck = x.titles.lck.filter(v => v !== '2026 LCK'); }));
  return db;
}

const fmtWhen = d => { const p = v => String(v).padStart(2, '0'); return `${p(d.getMonth() + 1)}.${p(d.getDate())} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()]} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const GBP = (a,b,d,ab,bb,lg)=>{if(!d)return `<div class="gbp"><img class="bg" src="${lg.bg}" alt=""><i class="tint"></i><span class="gdt">2027 LCK CUP SCHEDULE · TBA</span><span class="gtt">GROUP\nBATTLE</span><img class="glg a" src="${lg.a}" alt="${ab}"><span class="gcp">2027 LCK CUP</span><span class="gvs">${ab} · 다음 경기 발표 전</span><span class="gpk">LoL PARK</span></div>`;const t=new Date(d.length<=16?d+':00+09:00':d);const W=['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'],MO=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];const k=new Date(t.getTime()+9*36e5);const h=k.getUTCHours(),mi=k.getUTCMinutes();const ds=k.toISOString().slice(0,10);
 const st=ds<'2027-01-27'?'GROUP\nBATTLE':ds<'2027-02-05'?'SUPER\nWEEK':'PLAY-IN';const wk=Math.max(1,Math.floor((Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-Date.UTC(2027,0,10))/6048e5));
 return `<div class="gbp"><img class="bg" src="${lg.bg}" alt=""><i class="tint"></i><span class="gsp">+</span><span class="gdt">${W[k.getUTCDay()]}, ${MO[k.getUTCMonth()]} ${k.getUTCDate()} @ ${(h%12)||12}:${String(mi).padStart(2,'0')} ${h<12?'AM':'PM'} KST</span><span class="gtt">${st}</span><img class="glg a" src="${lg.a}" alt="${ab}"><img class="glg b" src="${lg.b}" alt="${bb}"><span class="gcp">2027 LCK CUP · WEEK ${wk}</span><span class="gvs">${ab} VS ${bb}</span><span class="gpk">LoL PARK</span></div>`};
// 2027 LCK컵 가정 일정 (경기 탭 match.html과 같은 데이터) · 앱 속 오늘 = 2027-01-15 17:30 KST
const SCHED27 = [['GEN','KT','2027-01-15T19:30'],['NS','HLE','2027-01-16T17:00'],['T1','DK','2027-01-16T19:00'],['GEN','DRX','2027-01-17T17:00'],['NS','BFX','2027-01-17T19:00'],['T1','KT','2027-01-23T17:00'],['HLE','DK','2027-01-24T19:00'],['T1','GEN','2027-01-31T17:00'],['BFX','DNS','2027-02-06T17:00'],['DNS','KT','2027-02-07T17:00']];
const next27 = k => { const m = SCHED27.find(x => x[0] === k || x[1] === k); return m && { a: m[0], b: m[1], at: new Date(m[2] + ':00+09:00') }; };
const PG_POSTER = false;   // 12-23: 선수 상세 · 경기는 원래 '예정 히어로'(VS · 카운트다운)로 되돌림, 포스터는 경기 탭 예매에만
const NEXT_MATCH = new Proxy({}, { get: (o, k) => NEXT26[k] || {} });   /* 9/11 기준 나머지 팀은 2026 LCK 시즌 종료 */
// live countdown: refresh the three cells every second while 선수 상세 · 경기 is open
setInterval(() => { document.querySelectorAll('[data-n="시간"]').forEach(el => { const sp = el.querySelector('span span') || el.querySelector('span') || el; if (/^\d{1,2}:\d{2}$/.test(sp.textContent) && sp.textContent !== clockKST()) sp.textContent = clockKST(); }); }, 1000);
setInterval(() => { if (typeof cur === 'undefined' || !['pg', 'pg2', 'tm', 'tmb'].includes(cur)) return; if (!CUR_AT) return; const left = Math.max(0, CUR_AT - VNOW()), p2 = v => String(v).padStart(2, '0');
  const v = { DAYS: p2(Math.floor(left / 864e5)), HRS: p2(Math.floor(left / 3.6e6) % 24), MINS: p2(Math.floor(left / 6e4) % 60), SECS: p2(Math.floor(left / 1e3) % 60) };
  Object.keys(v).forEach(u => { const el = document.querySelector(`[data-n="cd-${u}"] [data-n="숫자"]`); if (!el) return; const sp = el.querySelector('span span') || el.querySelector('span') || el; if (sp.textContent !== v[u]) sp.textContent = v[u]; }); }, 1000);

// ---------- goods ----------
let GREG = [];
const regG = g => { GREG.push(g); return 'g:' + (GREG.length - 1); };
const ST_BY_INDEX = ['sale', 'sale', 'soldout', 'upcoming', 'sale'];   // 시안용 판매 상태 (실제 재고와 무관)
// T1 tiles: the 3rd/4th tiles in Figma reuse placeholder names — use the matching item names from the goods components
const T1_FIX = { 2: ['T1 2025 월드 챔피언스 머플러', '36,000원'], 3: ['T1 Counting Stars 티셔츠', '팝업 한정 판매'] };
// 발매 예정 (4th tile): real 2026 releases with confirmed dates; teaser art supplied by the team (up/<team>.webp, date baked in)
const UPCOMING = {
  T1:  { n: 'T1 2026 LCK 유니폼 저지', p: '129,000원', date: '2026.02.05', cap: '2026 OFFICIAL UNIFORM', art: 'c', timg: 'gs/1580_1279.webp' },
  GEN: { n: '젠지 2026 1st 플레이어 재킷', p: '189,000원', date: '2026.01.19', cap: '2026 1ST OFFICIAL PLAYER KIT', art: 'c', timg: 'gs/1580_1108.webp' },
  HLE: { n: '한화생명 26 어센틱 유니폼 블랙', p: '109,000원', date: '2026.01.03', cap: 'BEYOND THE CHALLENGE', art: 'c', timg: 'gs/1580_1123.webp' },
  DK:  { n: '디플러스 기아 2026 공식 유니폼 셔츠', p: '129,000원', date: '2026.01.07', cap: '2026 OFFICIAL UNIFORM', art: 'c', timg: 'gs/1580_1159.webp' },
  NS:  { n: '농심 2026 팀 키트 유니폼', p: '102,000원', date: '2026.03.20', cap: '2026 TEAM KIT', art: 1, timg: 'gs/1580_1177.webp' },
  BFX: { n: 'BNK 피어엑스 2026 어웨이 저지', p: '89,000원', date: '2026.03.31', cap: '2026 AWAY JERSEY', art: 1, timg: 'gs/1580_1198.webp' },
  DRX: { n: '키움 DRX 26 S1 3RD 점퍼', p: '148,000원', date: '2026.02.05', cap: 'S1 AUTHENTIC 3RD', art: 1, timg: 'gs/1580_1234.webp' },
  DNS: { n: 'DN 수퍼스 열혈팬 패키지', p: '36,000원', date: '2026.04.06', cap: 'ROUND 1 FAN PACKAGE', art: 1, timg: 'up/DNS.webp' },
};
// teaser drawn in code (same layout as the supplied art) for teams whose art hasn't arrived yet
function teaserNodes(w, h, textOnly) {
  const t = TM(), c = hex2rgb(t.col).join(','), U = UPCOMING[S.team], k = w / 430;
  const beam = [
    { n: 'beam', x: w * 0.27, y: 0, w: w * 0.46, h, bg: `linear-gradient(180deg,rgba(8,8,8,0) 0%,rgba(8,8,8,0) 60%,rgb(8,8,8) 100%),linear-gradient(90deg,rgba(${c},0) 0%,rgba(${c},0.92) 22%,rgba(${c},0.92) 78%,rgba(${c},0) 100%)` },
  ];
  const txt = [
    Object.assign(noteText(U.date, w, 64 * k), { n: 'date', x: 0, y: h * 0.40, al: 'CENTER', seg: [{ c: U.date, fw: 400, fs: Math.round(58 * k), col: 'rgb(235,235,235)', lh: Math.round(64 * k), ls: 0, ff: 'Anton, Impact, sans-serif' }] }),
    Object.assign(noteText(U.cap, w, 16 * k), { n: 'cap', x: 0, y: h * 0.40 + 78 * k, al: 'CENTER', seg: [{ c: U.cap, fw: 700, fs: Math.max(7, Math.round(10 * k)), col: 'rgb(255,255,255)', lh: Math.round(16 * k), ls: 1.2 * k, ff: 'Georgia, serif' }] })];
  return textOnly ? txt : beam.concat(txt);
}
function teamGoods() {
  let L;
  if (S.team === 'T1') {
    const tg = data['1766:19628'];
    L = all(tg, 'Product Tile').map((t, j) => { const f = T1_FIX[j]; const n0 = one(t, '상품명').seg[0].c;
      return { n: f ? f[0] : (/^T1/.test(n0) ? n0 : 'T1 ' + n0), p: f ? f[1] : one(t, '가격').seg[0].c, img: one(t, '이미지').img, im: one(t, '이미지').im, layers: one(t, '이미지').layers }; });
  } else L = (DB.goods[TM().gk] || []).map(g => ({ n: g.n, p: g.p, src: g.f }));
  // tile keeps the slot's goods photo; only the 발매 예정 detail page shows the teaser art
  const U = UPCOMING[S.team]; if (U && L.length > 3) L[3] = Object.assign({}, L[3], { n: U.n, p: U.p, date: U.date, teaser: 1, tsrc: U.art ? 'up/' + S.team + (U.art === 'c' ? '_c' : '') + '.webp' : null, clean: U.art === 'c' });
  return L.map((g, j) => Object.assign(g, { st: ST_BY_INDEX[j] || 'sale' }));
}
function goodsImgInto(o, g) { // o: an image node inside a white product frame
  delete o.layers;
  if (g.img) { o.img = g.img; o.im = 'FILL'; delete o.ext; }
  else { delete o.img; o.ext = { src: g.src, fit: /^up\//.test(g.src) ? 'cover' : 'contain' }; }
}
const champId = en => { if (!en) return null; const M = { "K'Sante": 'KSante', 'Jarvan IV': 'JarvanIV', "Rek'Sai": 'RekSai', "Kai'Sa": 'Kaisa', "Kha'Zix": 'Khazix', "Vel'Koz": 'Velkoz', "Cho'Gath": 'Chogath', "Kog'Maw": 'KogMaw', 'Wukong': 'MonkeyKing', 'Nunu & Willump': 'Nunu', 'Renata Glasc': 'Renata', 'LeBlanc': 'Leblanc', 'Dr. Mundo': 'DrMundo', "Bel'Veth": 'Belveth', 'Tahm Kench': 'TahmKench', 'Twisted Fate': 'TwistedFate', 'Xin Zhao': 'XinZhao', 'Lee Sin': 'LeeSin', 'Master Yi': 'MasterYi', 'Miss Fortune': 'MissFortune', 'Aurelion Sol': 'AurelionSol' };
  return M[en] || en.replace(/[^A-Za-z]/g, ''); };
const isApparel = n => /유니폼|저지|셔츠|재킷|점퍼|바람막이|티셔츠/.test(n) && !/키링|짐색|인형|팔찌|장패드|홀더/.test(n);
const isMarkable = n => /유니폼|저지/.test(n) && !/재킷|점퍼|바람막이|티셔츠|하프 셔츠/.test(n) && isApparel(n);

// ---------- apply team / player data to a cloned screen tree ----------
function applyData(sc, key) {
  walk(sc, o => { if (o.n === '시간' && o.seg && /^\d{1,2}:\d{2}$/.test(o.seg[0].c)) { o.seg[0].c = clockKST(); o.clk = 1; } });   /* 12-24 코멘트: 상태바 시각 = 실제 현재 시각 */
  // 응원 팀 미선택: the favourite-team hero is replaced by a top banner that leads to the team-matching test
  if ((key === 'tm' || key === 'tmb') && S.fav === 'NONE') {
    const HERO = ['image 216', 'image 39', 'Hero / 선수 프로필', 'Group 17', 'pager'];
    sc.k = sc.k.filter(k => !HERO.includes(k.n));
    // Figma 1945:18783 'Team Main 기본테마 2안': purple hero · LCK mark · 응원 팀 카드 캐러셀 (테스트 · T1 · Gen.G · DK) · pager; sections keep y 750 / 1071
    sc.k.unshift({ n: 'Hero / 선수 프로필', x: 0, y: 0, w: 430, h: 529, bg: S.pv ? `linear-gradient(180deg,rgb(${hex2rgb(TEAMS[S.pv].col)}) 0%,rgb(10,10,11) 86%)` : 'linear-gradient(180deg,rgb(72,24,141) 0%,rgb(10,10,11) 86%)',   /* 1945:19474: 미리보기 중엔 팀 컬러 */ k: [
      { n: 'Fade', x: 0, y: 280, w: 430, h: 250, bg: 'linear-gradient(180deg,rgba(11,10,16,0) 0%,rgba(11,10,16,0.85) 100%)' }] });
    sc.k.push({ n: 'LCK 로고', x: 215 - 80 * 775 / 550 / 2, y: 199, w: 80 * 775 / 550, h: 80, ext: { src: 'a/lck_logo.png', fit: 'contain' } }   /* 12-24 코멘트: 높이 80, T1 로고(115·198 · 200×82) 자리와 같은 가로 중심 215 · 세로 중심 239 */,
      { n: '응원 팀 카드', x: 0, y: 348, w: 430, h: 350, html: noneCards() }   /* T1 테마 캐러셀과 같은 위치 (카드 y 368) */,
      { n: 'pager', x: 182, y: 694, w: 66, h: 6, html: '<div class="ncdots">' + NCARDS.map((c, i) => `<i class="${i === (S.nc || 0) ? 'on' : ''}"></i>`).join('') + '</div>' });
  }
  const t = TM(), T1 = S.team === 'T1', p = P(S.pi);
  GREG = [];
  // LCK standings from research (2026 final regular-season table, top 3)
  const SD = (RS().matches || {}).standings;
  if (SD && SD.length) all(sc, '표').forEach(tb => tb.k.forEach((row, j) => { const r = SD[j]; if (!r) return; const [rank, code, w, l, diff, wr] = r; const key = TEAM_ORDER.find(k => TEAMS[k].code === code) || code;
    const T = TEAMS[key]; setT(all(row, '순위').find(o => o.t === 'text'), String(rank)); const nm = one(row, '팀명'); if (T) { nm.al = 'LEFT'; setT(nm, T.ko, 1); const lg = one(row, 'Logo') || one(row, 'Team Name'); if (lg) logoInto(lg, key); lg && (lg._nolg = 1); }
    setT(one(row, '승'), String(w)); setT(one(row, '패'), String(l)); setT(one(row, '득실'), String(diff)); setT(one(row, '승률'), Math.round(parseFloat(wr)) + '%'); }));
  // LCK 순위 더보기: unfold rows 4-10 with the same row template, push everything below down
  if ((key === 'tm' || key === 'tmb') && SD && SD.length > 3) {
    const f443 = one(sc, 'Frame 443'), tb = f443 && one(f443, '표'), btn = f443 && one(f443, 'Short Button');
    if (tb && btn) {
      btn.go = 'stand';
      if (S.standOpen) {
        const RH = tb.h / tb.k.length, tpl = tb.k[tb.k.length - 1];
        for (let j = tb.k.length; j < SD.length; j++) { const [rank, code, w, l, diff, wr] = SD[j]; const k2 = TEAM_ORDER.find(k => TEAMS[k].code === code) || code, T = TEAMS[k2];
          const r = JSON.parse(JSON.stringify(tpl)); r.y = j * RH; setT(all(r, '순위').find(o => o.t === 'text'), String(rank), 1);
          const nm = one(r, '팀명'); if (T) { nm.al = 'LEFT'; setT(nm, T.ko, 1); const lg = one(r, 'Logo') || one(r, 'Team Name'); if (lg) logoInto(lg, k2); }
          setT(one(r, '승'), String(w)); setT(one(r, '패'), String(l)); setT(one(r, '득실'), String(diff)); setT(one(r, '승률'), Math.round(parseFloat(wr)) + '%');
          tb.k.push(r); }
        const grow = (SD.length - 3) * RH;
        [tb, one(f443, '그룹/LCK'), one(f443, 'Frame 442')].forEach(o => { if (o) o.h += grow; });
        btn.y += grow; f443.h += grow;
        sc.k.forEach(k => { if (k !== f443 && !FIXED_TOP.includes(k.n) && k.y > f443.y) k.y += grow; }); sc.h += grow;
        const lb = one(btn, 'Label'); if (lb) setT(lb, '접기');
        const ic = all(btn, 'Icon').find(o => o.svg); if (ic) ic.rot = 180;
      }
    }
  }
  // LCK standings: keep each row's own logo, move the "my team" highlight to the selected team
  all(sc, '표').forEach(tb => {
    walk(tb, o => { o._nolg = 1; });
    let hiName = null, hiCol = null;
    tb.k.forEach(row => walk(row, o => { if (o.seg && /228,0,43|e4002b/i.test(o.seg[0].col)) { hiName = o.n; hiCol = o.seg[0].col; o.seg[0].col = 'rgb(245,245,245)'; } }));
    // each standings row opens that team's page
    tb.k.forEach(row => { const nm = one(row, '팀명'); if (!nm) return; const key = TEAM_ORDER.find(k => TEAMS[k].ko === nm.seg[0].c || TEAMS[k].store === nm.seg[0].c); if (key) row.go = 'team:' + key; });
    if (hiName) tb.k.forEach(row => { const nm = one(row, '팀명'); if (nm && nm.seg[0].c === TH().ko) { const h = one(row, hiName); if (h) h.seg[0].col = hiCol; } });
  });
  // colors: theme (응원 팀) everywhere, except the viewed team's own identity — roster photos, player hero (IN/OUT badges follow the theme)
  walk(sc, o => { if (o.n === '선수 목록' || o.n === 'Hero / 선수 프로필') walk(o, x => { x._tc = 1; }); });
  walk(sc, o => {
    const ck = o._tc ? S.team : FV();
    if (o.bg) o.bg = recol(o.bg, false, ck);
    if (o.bd) o.bd = [o.bd[0], recol(o.bd[1], true, ck), o.bd[2]];
    if (o.bd4) o.bd4 = o.bd4.map((v, i) => i === 4 ? recol(v, true, ck) : v);
    if (o.sh) o.sh = recol(o.sh, false, ck);
    if (o.seg) o.seg.forEach(g => { if (g.col !== '#fff') g.col = recol(g.col, true, ck); });
    if (o.img === 'raw_5dc35485f5b2af98' && !o._nolg) logoInto(o, S.team);
  });
  // light team colors (Gen.G gold, BNK yellow): white text on a solid team fill fails contrast → use dark text
  for (const thc of new Set([TH().col, TM().col])) {
    if (cRatio(hex2rgb(thc), [255, 255, 255]) < 3) { const tc = hex2rgb(thc).join(','); walk(sc, o => { if (o.bg && o.bg.includes(`rgb(${tc})`) && !/rgba/.test(o.bg)) walk(o, x => { if (x !== o && x.seg) x.seg.forEach(g => { if (/245,245,245|255,255,255/.test(g.col)) g.col = 'rgb(12,12,12)'; }); }); }); } }
  // upcoming match (팀 메인, 선수 경기)
  all(sc, 'Upcoming Match').forEach(um => {
    const team = one(um, 'Team'); if (!team) return;
    const [a, b] = team.k.filter(k => k.n === '팀'), vs = kid(team, 'Match Score'), opp = oppOf(S.team);
    const ai = kid(a, 'Team Initials'), bi = kid(b, 'Team Initials'), bl = kid(b, '팀 아이콘');
    setT(ai, t.code); setT(bi, TEAMS[opp].code); logoInto(bl.k[0], opp);
    a.w = 44 + ai.w; bi.x = 0; bl.x = bi.w + 8; b.w = bl.x + 36;
    const tot = a.w + 20 + vs.w + 20 + b.w, x0 = (390 - tot) / 2;
    team.x = x0; team.w = tot; a.x = 0; vs.x = a.w + 20; b.x = vs.x + vs.w + 20;
  });
  // 선수 상세 · 경기: Figma '예정 히어로' (1778:2) — 대회명 · big team initials over faded logos · VS/일시 · countdown · 알림 pill
  if (key === 'pg' || key === 'pg2') { const u0 = sc.k.find(k => k.n === 'Upcoming Match'); if (u0) { const d = -(sc.k.filter(k => k.y > u0.y && !['Tab Bar', 'Home Indicator'].includes(k.n)).reduce((m, k) => Math.min(m, k.y), 1e9) - u0.y); sc.k = sc.k.filter(k => k !== u0); sc.k.forEach(k => { if (k.y > u0.y) k.y += d; }); sc.h += d; } }   /* 12-24 코멘트 '이거 빼줘': 선수 상세 · 경기에서 NEXT MATCH 블록 제거 */
  if (['tm', 'tmb'].includes(key)) { const um = sc.k.find(k => k.n === 'Upcoming Match'); if (um) {   // same hero on 팀 메인 and 선수 상세 · 경기
    const A = S.team, NX = NEXT_MATCH[A] || {}, B = NX.b || null, BG = [12, 12, 12];   /* Figma 2170:28278: T1 vs 한화생명 = 실제 9/12 결승 진출전 */
    const ink = k => { let c = hex2rgb(TEAMS[k].col); for (let i = 0; i < 12 && cRatio(c, BG) < 3; i++) c = c.map(v => Math.round(v + (255 - v) * 0.18)); return `rgb(${c})`; };
    const BC = 'Barlow Condensed, Pretendard, sans-serif', NK = 'Noto Sans KR, Pretendard, sans-serif';
    const tx = (c, x, y, w, h, s, extra) => Object.assign(noteText(c, w, h), { x, y, ar: 'WIDTH_AND_HEIGHT', seg: [Object.assign({ c, fw: 400, fs: 12, col: 'rgb(159,159,159)', lh: 15.6, ls: -0.24 }, s)] }, extra || {});
    // Figma 'Matchup' (1906:18378): team blocks 108×91 / 104×86 with the faded mark behind the initials · VS + date · countdown · 알림
    const team = (k, x, y, w, h, lg, ty) => ({ n: 'Team Logo', x, y, w, h, k: [
      { n: 'logo', x: lg[0], y: lg[1], w: lg[2], h: lg[3], op: 0.35, ext: { src: 'lg/hero_' + TEAMS[k].logo + '.png', fit: 'contain' } },
      tx(TEAMS[k].code, 0, ty, w, 76, { fw: 800, fs: 76, lh: 76, ls: 0, col: ink(k), ff: BC }, { n: '팀 약자', al: 'CENTER' })] });
    const TMK = true;   /* 12-24: 선수 상세 · 경기에서도 '다가오는 경기' 제목 제거 (코멘트) */   /* Figma 2124:21788 (12-24): 팀 메인은 '다가오는 경기' 제목 없이 로고·카운트다운·알림만 (y 750) */
    const t0 = TMK ? null : um.k.find(k => k.n === 'Section Title'), Y = TMK ? 0 : (t0 ? t0.y + t0.h : 26) + 12;
    const at = NX.at ? new Date(NX.at) : null, left = at ? Math.max(0, at - VNOW()) : 0; CUR_AT = at;
    const cell = (n, unit, x, w) => ({ n: 'cd-' + unit, x, y: 0, w, h: 48, k: [tx(n, 0, 0, w - 4 - (unit === '시간' ? 22 : 12), 48, { fw: 700, fs: 48, lh: 48, ls: -0.96, col: 'rgb(245,245,245)', ff: BC }, { n: '숫자', al: 'RIGHT' }), tx(unit, w - (unit === '시간' ? 22 : 12), 30, unit === '시간' ? 22 : 12, 16, { ff: NK })] });
    const p2 = v => String(v).padStart(2, '0'), H = Math.floor(left / 3.6e6), Mi = Math.floor(left / 6e4) % 60, Se = Math.floor(left / 1e3) % 60;
    const day = at ? `${p2(at.getMonth() + 1)}.${p2(at.getDate())} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][at.getDay()]}` : '';
    /* Figma 2170:28278 (12-24): 로고 36 · vs · 로고 36 → 일·시간·분·초 카운트다운(Barlow 50) → 'MM.DD HH:MM 알림 받기' 알약, 간격 20 */
    const lg = (k, x) => ({ n: '팀 아이콘 · ' + (TEAMS[k] ? TEAMS[k].code : '결승 진출전 승자'), x, y: 0, w: 36, h: 36, ext: { src: TEAMS[k] ? logoSrc(k) : 'lg/i_tbd.png', fit: 'contain' } });   /* TBD = 9/12 결승 진출전 승자 */
    const D = Math.floor(left / 864e5), H4 = Math.floor(left / 3.6e6) % 24;
    const CW = 44, CO = 13, G6 = 6, CDW = CW * 4 + CO * 3 + G6 * 6, cx0 = (390 - CDW) / 2;
    const cdK = []; [[p2(D), 'DAYS'], [p2(H4), 'HRS'], [p2(Mi), 'MINS'], [p2(Se), 'SECS']].forEach(([v, u], j) => { const x = j * (CW + CO + G6 * 2);
      cdK.push({ n: 'cd-' + u, x, y: 0, w: CW, h: 63, k: [tx(v, 0, 0, CW, 50, { fw: 600, fs: 50, lh: 50, ls: 0, col: 'rgb(245,245,245)', ff: BC }, { n: '숫자', al: 'CENTER' }), tx(u, 0, 50, CW, 13, { fs: 10, lh: 13, ls: -0.2, col: 'rgb(111,111,111)' }, { n: '단위', al: 'CENTER' })] });
      if (j < 3) cdK.push(tx(':', x + CW + G6, 0, CO, 41, { fw: 400, fs: 50, lh: 41, ls: 0, col: 'rgba(255,255,255,0.2)', ff: BC }, { n: '구분', al: 'CENTER' })); });
    const lab = at ? (() => { const k = new Date(at.getTime() + 9 * 36e5); return `${p2(k.getUTCMonth() + 1)}.${p2(k.getUTCDate())} ${p2(k.getUTCHours())}:${p2(k.getUTCMinutes())} 알림 받기`; })() : '알림 받기' /* T1 = Figma 2170:28278 '09.12 14:00 알림 받기' */, LW = Math.ceil(meas(lab, { fw: 400, fs: 12, ls: -0.24 })), PW2 = 6 + 14 + 4 + LW + 8;   /* Figma 알림: hug · 패딩 4/8/4/6 · 간격 4 · SubBody4(R) 12/130%/-2% → 138×24 */
    /* Figma 2124:21788 / 2170:28945 (12-24): NEXT MATCH(16) →4→ 카운트다운(63) →20→ 로고·vs·로고(36) →20→ 알림(24), 높이 183 */
    const kids = [
      tx('NEXT MATCH', 0, Y, 390, 16, { lh: 15.6, ls: -0.24, col: 'rgb(111,111,111)' }, { n: 'Section Title', al: 'CENTER' }),
      { n: '매치업', x: (390 - 109) / 2, y: Y + 103, w: 109, h: 36, k: B ? [lg(A, 0), tx('vs', 48, 10, 13, 16, { lh: 16 }, { n: 'vs', col: 'rgb(111,111,111)' }), lg(B, 73)] : [lg(A, 36.5)] },
      at ? { n: 'Countdown', x: cx0, y: Y + 20, w: CDW, h: 63, k: cdK }
         : tx('2026 LCK 시즌을 마쳤어요 · 다음 시즌 일정이 나오면 알려드릴게요', 0, Y + 44, 390, 16, {}, { n: 'Countdown', al: 'CENTER' }),
      { n: '알림', x: (390 - PW2) / 2, y: Y + 159, w: PW2, h: 24, r: 100, bg: (() => { let c = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(c, [255, 255, 255]) < 4.5; i++) c = c.map(v => Math.round(v * 0.88)); return `linear-gradient(rgb(${c}),rgb(${c}))`; })(), k: [{ n: 'icon/알림', x: 6, y: 5, w: 14, h: 14, svg: 'svg_alarm_bell' }, tx(lab, 24, 4, LW, 16, { col: 'rgb(245,245,245)', lh: 15.6 }, { n: 'Label' })] }];
    alertPill(kids[kids.length - 1], 'match:' + A, at ? '경기 시작 전에 알림을 보내드릴게요' : '다음 시즌 일정이 나오면 알려드릴게요', '경기 알림을 껐어요');
    let nh = Y + 183;
    if (PG_POSTER && (key === 'pg' || key === 'pg2')) {   // 선수 상세 · 경기: same poster card as the 경기 탭's 다가오는 예매 (390 × 4:5)
      const N = next27(A), PA = N ? N.a : A, PB = N ? N.b : null, PT = N ? N.at : null, PW = 390, PH = 488;   // no announced match → no date / opponent
      const kd = PT ? new Date(PT.getTime() + 9 * 36e5) : null;   // KST wall clock
      const dd = kd ? Math.max(0, Math.round((Date.UTC(kd.getUTCFullYear(), kd.getUTCMonth(), kd.getUTCDate()) - Date.UTC(2027, 0, 15)) / 864e5)) : null;
      const wk = kd ? ['일', '월', '화', '수', '목', '금', '토'][kd.getUTCDay()] : '', hhmm = kd ? p2(kd.getUTCHours()) + ':' + p2(kd.getUTCMinutes()) : '';
      const html = `<div class="poster">${GBP(PA, PB, PT ? PT.toISOString() : null, TEAMS[PA].code, PB ? TEAMS[PB].code : null, { bg: 'a/lolpark.webp', a: 'lg/hero_' + TEAMS[PA].logo + '.png', b: PB ? 'lg/hero_' + TEAMS[PB].logo + '.png' : null })}${dd != null ? `<span class="pdd">${dd ? 'D-' + p2(dd) : 'D-DAY'}</span>` : ''}<i class="pshade"></i></div>`;
      const pill = kids[kids.length - 1]; pill.x = PW - 20 - pill.w; pill.y = Y + PH - 20 - pill.h;
      kids.length = 0;
      kids.push({ n: '포스터', x: 0, y: Y, w: PW, h: PH, r: 4, clip: 1, html },
        tx('경기 일정', 20, Y + PH - 20 - 40, 200, 16, { col: 'rgba(245,245,245,0.7)', lh: 15.6 }, { n: '라벨' }),
        tx(kd ? `${p2(kd.getUTCMonth() + 1)}.${p2(kd.getUTCDate())}(${wk}) ${hhmm}` : '일정 발표 전', 20, Y + PH - 20 - 21, 240, 21, { fw: 600, fs: 16, lh: 20.8, ls: -0.32, col: 'rgb(245,245,245)' }, { n: '일시' }), pill);
      nh = Y + PH;
    }
    if (key === 'tm' || key === 'tmb') {   /* Figma 2124:21630 (12-24 코멘트 '이걸로 바꿔줘'): 다가오는 경기 제목 →16→ 로고·팀명 VS 팀명·로고 →4→ 일시 · 장소 (높이 117) */
      const LGR = {"t1":[2.474,0.402],"gen":[1.173,0.541],"hle":[1.791,0.224],"dk":[2.33,0.549],"kt":[1.429,0.577],"ns":[0.749,0.778],"bfx":[1.0,0.774],"bro":[1.048,0.469],"drx":[0.788,0.693],"dns":[0.533,0.543],"tbd":[0.732,0.362]};   /* 12-24 로고 위계: 칠해진 면적을 같게 — Figma 2124:21630 T1 56×28 · 젠지 36×36(칠한 면적 510 : 598) 기준, 면적 0.43·36², 높이 ≤ 36, 폭 ≤ 58 */
      const TL = k => { const T = TEAMS[k], L = T ? T.logo : 'tbd', [r, f] = LGR[L] || [1, .5]; let h = Math.min(36, Math.sqrt(.43 * 36 * 36 / (r * f))), w = r * h; if (w > 57.6) { w = 57.6; h = w / r; } return { n: 'logo', w, h, ext: { src: 'lg/c_' + L + '.png', fit: 'contain' } }; };
      const nm = k => TEAMS[k] ? TEAMS[k].code : 'TBD', NF = { fw: 700, fs: 24, lh: 31.2, ls: -0.48, col: 'rgb(255,255,255)' };
      kids.length = 0; nh = 117;
      kids.push(tx('다가오는 경기', 0, 0, 390, 24, { fw: 600, fs: 20, lh: 24, ls: -0.4, col: 'rgb(245,245,247)' }, { n: '다가오는 경기', al: 'LEFT' }));
      if (at && B) {
        const la = TL(A), lb = TL(B), wa = Math.ceil(meas(nm(A), NF)), wb = Math.ceil(meas(nm(B), NF)), wv = Math.ceil(meas('VS', { fw: 700, fs: 24 })) - 4;
        const ga = la.w + 14 + wa, gb = wb + 14 + lb.w, tot = ga + 20 + wv + 20 + gb, x0 = (390 - tot) / 2, my = 52;
        kids.push({ ...la, x: x0, y: my + (36 - la.h) / 2 }, tx(nm(A), x0 + la.w + 14, my + 2.5, wa, 31, NF, { n: 'Team A' }),
          tx('VS', x0 + ga + 20, my + 2.5, wv + 4, 31, { fw: 700, fs: 24, lh: 31.2, ls: 0, col: 'rgb(138,138,147)', ff: BC }, { n: 'VS' }),
          tx(nm(B), x0 + ga + 20 + wv + 20, my + 2.5, wb, 31, NF, { n: 'Team B' }), { ...lb, x: x0 + ga + 20 + wv + 20 + wb + 14, y: my + (36 - lb.h) / 2 });
        const k9 = new Date(at.getTime() + 9 * 36e5), ven = at >= new Date('2026-09-12T00:00:00+09:00') ? 'KSPO DOME' : 'LoL PARK';
        kids.push(tx(`${String(k9.getUTCFullYear()).slice(2)}.${p2(k9.getUTCMonth() + 1)}.${p2(k9.getUTCDate())} · ${p2(k9.getUTCHours())}:${p2(k9.getUTCMinutes())} · ${ven}`, 0, 92, 390, 13, { fs: 10, lh: 13, ls: -0.2, col: 'rgb(138,138,147)', ff: NK }, { n: '일시', al: 'CENTER' }));
      } else {   /* 12-24 코멘트 '이거 있는 기준으로 만들어줘': 남은 경기가 없는 팀도 같은 매치업 레이아웃 — 실제 마지막 경기(로고·팀명 스코어 팀명·로고 + 날짜·단계) */
        const R = ((DB.rs.matches.recent || {})[A] || [])[0];
        const OK = o => Object.keys(TEAMS).find(k => TEAMS[k].code === o || TEAMS[k].ko === o) || ({ '피어엑스': 'BFX', 'DN': 'DNS', '농심': 'NS', '브리온': 'BRO' })[o];
        const Bk = R && OK(R[2]);
        if (R && Bk) {
          kids[0] = tx('최근 경기', 0, 0, 390, 24, { fw: 600, fs: 20, lh: 24, ls: -0.4, col: 'rgb(245,245,247)' }, { n: '다가오는 경기', al: 'LEFT' });
          const win = R[4] > R[5], la = TL(A), lb = TL(Bk), wa = Math.ceil(meas(nm(A), NF)), wb = Math.ceil(meas(nm(Bk), NF)), sc = `${R[4]} : ${R[5]}`, ws = Math.ceil(meas(sc, { fw: 700, fs: 24 })) - 4;
          const ga = la.w + 14 + wa, gb = wb + 14 + lb.w, tot = ga + 20 + ws + 20 + gb, x0 = (390 - tot) / 2, my = 52, dim = 'rgb(138,138,147)';
          kids.push({ ...la, x: x0, y: my + (36 - la.h) / 2 }, tx(nm(A), x0 + la.w + 14, my + 2.5, wa, 31, { ...NF, col: win ? 'rgb(255,255,255)' : dim }, { n: 'Team A' }),
            tx(sc, x0 + ga + 20, my + 2.5, ws + 4, 31, { fw: 700, fs: 24, lh: 31.2, ls: 0, col: 'rgb(255,255,255)', ff: BC }, { n: 'VS' }),
            tx(nm(Bk), x0 + ga + 20 + ws + 20, my + 2.5, wb, 31, { ...NF, col: win ? dim : 'rgb(255,255,255)' }, { n: 'Team B' }), { ...lb, x: x0 + ga + 20 + ws + 20 + wb + 14, y: my + (36 - lb.h) / 2 });
          kids.push(tx(`26.${R[0]} (${R[1]}) · 2026 LCK ${R[3]} · ${win ? '승' : '패'}`, 0, 92, 390, 13, { fs: 10, lh: 13, ls: -0.2, col: 'rgb(138,138,147)', ff: NK }, { n: '일시', al: 'CENTER' }));
        } else kids.push(tx('2026 LCK 시즌을 마쳤어요 · 다음 시즌 일정이 나오면 알려드릴게요', 0, 58, 390, 16, { col: 'rgb(138,138,147)' }, { n: '일시', al: 'CENTER' }));
      }
    }
    /* 12-24 코멘트 '여기 페이지처럼 상세 내용 다 뜨게': 블록을 누르면 경기 탭의 경기 상세로 (다가오는 경기 = 예정 상세, 최근 경기 = 실제 시리즈 기록 상세) */
    if ((key === 'tm' || key === 'tmb')) { const MID = { '2026-09-12': '0912', '2026-09-13': '0913' };
      if (at && B) { const k9 = new Date(at.getTime() + 9 * 36e5).toISOString().slice(0, 10); if (MID[k9]) um.go = 'mopen:match-' + MID[k9]; }
      else if (((DB.rs.matches.recent || {})[A] || []).length) um.go = 'mpast:' + A + ':0'; }
    um.k = (t0 ? [t0] : []).concat(kids);
    const d = nh - um.h; um.h = nh;
    sc.k.forEach(k => { if (k !== um && !FIXED_TOP.includes(k.n) && k.y > um.y) k.y += d; }); sc.h += d;
  } }
  // 2026 season is over: the upcoming match card shows the 2027 schedule status instead of a placeholder date
  all(sc, 'Upcoming Match').forEach(um => walk(um, o => { if (o.seg && /^26\.00\.00/.test(o.seg[0].c)) setT(o, '2027 LCK 일정 발표 전 · LoL PARK'); }));
  // section title helper text
  const sampleTag = (ttl) => { if (!ttl || ttl.k.some(k => k.n === 'sample')) return; ttl.k.push(Object.assign(noteText('예시 데이터', 120, 26), { n: 'sample', x: 270, al: 'RIGHT', seg: [{ c: '예시 데이터', fw: 400, fs: 12, col: 'rgb(111,111,111)', lh: 16, ls: 0 }] })); };

  /* 12-24 코멘트 '팀 테마에 맞게 (젠지·DK)': 같은 영상을 팀 컬러로 다시 칠한 버전 (T1 빨강 → Gen.G 골드 #D4B780 · DK 민트 #0EC7B5) */
  /* 12-24 코멘트 '여기도 반영해': 나머지 팀(HLE·KT·NS·BFX·DRX·DNS·BRO)과 팀 미선택(보라 #7246E8)도 같은 영상을 각 팀 컬러로 */
  const HBGK = S.fav === 'NONE' ? (S.pv || 'NONE') : S.team;
  const HBG = HBGK === 'NONE' ? 'none' : (TEAMS[HBGK] ? TEAMS[HBGK].logo : null);
  /* 12-24 코멘트 '여기도 동일하게 동영상으로 반복재생': 팀 탭 다른 화면(로스터·소개·굿즈)은 팀 메인과 같은 자리, 선수 상세는 히어로 안 맨 아래 층(선수 사진 뒤) */
  if (['tr', 'ti', 'tg'].includes(key) && HBG) { const hi = sc.k.findIndex(k => k.n === 'Hero / 선수 프로필');
    if (hi >= 0) sc.k.splice(hi + 1, 0, { n: 'image 1111', x: 0, y: 0, w: 430, h: 529, ext: { src: `a/${HBG}_hero_bg.webp`, fit: 'cover' }, vid: `../videos/team-bg-${HBG}.mp4` }); }
  if (isPT(key) && HBG) { const hero = sc.k.find(k => k.n === 'Hero / 선수 프로필');
    if (hero) { hero.k = hero.k || []; hero.k.unshift({ n: 'image 1111', x: 0, y: 0, w: hero.w, h: hero.h, ext: { src: `a/${HBG}_hero_bg.webp`, fit: 'cover' }, vid: `../videos/team-bg-${HBG}.mp4` }); } }
  if ((key === 'tm' || key === 'tmb') && HBG) {   /* Figma 2250:30046 · 2124:22428 (12-24): T1 히어로 배경 = 'image 1111' 붉은 빛 이미지 (430×529, 히어로 위·로고 아래) */
    const hi = sc.k.findIndex(k => k.n === 'Hero / 선수 프로필');
    if (hi >= 0) sc.k.splice(hi + 1, 0, { n: 'image 1111', x: 0, y: 0, w: 430, h: 529, ext: { src: `a/${HBG}_hero_bg.webp`, fit: 'cover' }, vid: `../videos/team-bg-${HBG}.mp4` });   /* Figma 2257:21528 'T1_background 1' = 영상 채우기 → 원본 mp4 반복 재생, 로딩 전엔 같은 장면 정지 이미지 */
  }
  if (key === 'tm' || key === 'tmb') {
    // 팀 굿즈 section removed from 팀 메인 (goods live in the 굿즈 tab); everything below moves up by its height
    /* Figma 2124:21788 (12-24): 팀 굿즈가 다시 팀 메인 맨 아래에 있음 → 되살림 */
    const g446 = null, f446 = sc.k.find(k => k.n === 'Frame 446');
    if (g446) { const bot = Math.max(...sc.k.filter(k => k !== g446 && k.y < g446.y && !['Tab Bar', 'Home Indicator'].includes(k.n)).map(k => k.y + k.h));
      const cut = g446.y + g446.h - bot; sc.k = sc.k.filter(k => k !== g446); sc.k.forEach(k => { if (k.y > g446.y) k.y -= cut; }); sc.h -= cut; }
    if (f446) {
      const items = all(f446, 'Product Item').concat(all(f446, 'T1 공식 응원봉 ‖ 75,000원'));
      const G = teamGoods();
      items.forEach((it, j) => {
        let g;
        if (T1) g = { n: one(it, 'Product Name').seg[0].c, p: one(it, 'Price').seg[0].c, img: one(it, '이미지').img };
        else { g = G[j]; if (!g) return; setT(one(it, 'Product Name'), g.n); setT(one(it, 'Price'), g.p); const im = one(it, '이미지'); im.x = 0; im.y = 0; im.w = 70; im.h = 70; goodsImgInto(im, g); }
        it.go = regG(g);
      });
    }
    // LCK standings: highlight is not team-specific (sample standings) — leave as designed
  }
  if (key === 'tr' || key === 'pp' || key === 'pr' || key === 'pg' || key === 'pg2' || key === 'pc') {
    const list = one(sc, '선수 목록');
    if (list) {
      const order = [0, 1, 2, 3, 4];   // fixed TOP→SUP order; on player detail only the selected state moves
      let wrapGrow = 0;
      list.k.forEach((row, j) => {
        const q = P(order[j]);
        const nm = one(row, '이름'); setT(nm.k[0], q.pos); setT(nm.k[1], q.up);
        if (nm.k[1].w > nm.w) { const cut = q.nick.slice(1).search(/[A-Z]/) + 1, up = cut > 0 ? q.nick.slice(0, cut).toUpperCase() + '\n' + q.nick.slice(cut).toUpperCase() : q.up; nm.k[1].seg[0].c = up; nm.k[1].ar = 'HEIGHT'; nm.k[1].w = nm.w; nm.k[1].h = 2 * nm.k[1].seg[0].lh; wrapGrow = Math.max(wrapGrow, nm.k[1].y + nm.k[1].h - nm.h); }
        photoInto(one(row, '사진 (교체 가능)'), q);
        row.go = 'player:' + q.i;
        if (key !== 'tr') { if (q.i === S.pi) delete row.op; else row.op = 0.5; }
      });
      if (wrapGrow > 0) {   // a long nickname wraps to two lines: grow the rows, the list and every ancestor, pushing later siblings down
        list.k.forEach(row => { row.h += wrapGrow; const nm = one(row, '이름'); if (nm) nm.h += wrapGrow; });
        const path = []; (function find(o) { if (o === list) return true; for (const c of o.k || []) if (find(c)) { path.push([o, c]); return true; } return false; })(sc);
        list.h += wrapGrow;
        path.forEach(([par, ch]) => { const edge = ch.y + ch.h - wrapGrow; (par.k || []).forEach(c => { if (c !== ch && c.y >= edge - 0.5) c.y += wrapGrow; }); if (par !== sc) par.h += wrapGrow; else par.h += wrapGrow; });
      }
    }
  }
  if (key === 'tr') {   // IN / OUT badges: one fixed width, label centred, right edge kept at 390
    walk(sc, o => { if (o.n === '배지' && o.h === 24 && o.k && o.k[0] && o.k[0].seg) { const BW = 44, right = o.x + o.w; o.w = BW; o.x = right - BW; const l = o.k[0]; l.x = 0; l.w = BW; l.al = 'CENTER'; l.ar = 'HEIGHT'; } });
  }
  if (key === 'tr' && !T1) {
    const f460 = sc.k.find(k => k.n === 'Frame 460'), box = f460 && f460.k.find(k => k.n === 'Frame 459');
    if (box) {
      const rIn = box.k[0], rOut = box.k[1];
      const rsTf = (RS().transfers || {})[S.team];
      const tf = rsTf && rsTf.length ? rsTf.slice(0, 5).map(([d, pos, ko, fr, to, io]) => [d, pos + ' · ' + ko, fr + ' → ' + to, io]) : t.tf;
      if (tf) {
        box.k = tf.map(([d, ti, mv, io], j) => {
          const r = JSON.parse(JSON.stringify(io === 'IN' ? rIn : rOut)); r.y = j * 63;
          setT(one(r, '날짜'), d); setT(one(r, '제목'), ti); setT(one(r, '이동'), mv); return r;
        });
        const grow = tf.length * 63 - box.h; box.h = tf.length * 63;
        if (grow > 0) { f460.h += grow; sc.k.forEach(k => { if (k !== f460 && !FIXED_TOP.includes(k.n) && !FIXED_BOT.includes(k.n) && k.y > f460.y) k.y += grow; }); sc.h += grow;
          sc.k.forEach(k => { if (FIXED_BOT.includes(k.n)) k.y += grow; }); }
      } else { box.k = [noteText('2026 시즌 주전 로스터 변동이 없었어요', 390, 63)]; box.h = 63; }
    }
  }
  if (key === 'ti') {
    // Figma 1878:18131 '트로피 진열장': one trophy at a time — faded WORLDS/LCK/MSI word behind the cup, ‹ › arrows, '대회 N회 우승' + year chips
    const tr = one(sc, '트로피 전시');
    if (tr) {
      const TR = TROPHY[S.team] || { lck: [], msi: [] }, i = S.trophy == null ? 1 : S.trophy, T0 = TRO[i];
      const L = { lck: TR.lck, worlds: t.worlds, msi: TR.msi }[T0.key], has = L.length > 0;
      // Figma 1896:18263: cups carry a floor reflection that fades under the caption. WORLDS = Figma's image 255 (162×280 at y 40);
      // MSI·LCK get the same reflection baked in code, sized to keep the earlier hierarchy, all standing on the same floor (y 255)
      const IMG = { worlds: ['a/tro_worlds_refl3.webp', 150, 259, 30], msi: ['a/tro_msi_refl2.webp', 109, 242, 49.5], lck: ['a/tro_lck_refl2.webp', 143.5, 226, 63.5] }[T0.key];   // Figma image 255 (dc48d4…) 150×259 at y 30 · cups stand on its floor (y≈257) with the same soft light pool
      const [, cw, ch] = IMG, g = { fw: 400, fs: 12, col: 'rgb(111,111,111)', lh: 15.6, ls: -0.24 };
      const chips = has ? fmtYears(L).split('   ') : ['아직 우승 기록이 없어요'];
      const cwid = chips.map(c => Math.ceil(meas(c, g))), tot = cwid.reduce((a, b) => a + b, 0) + 8 * (chips.length - 1);
      let cx = (430 - tot) / 2;
      Object.assign(tr, { x: 0, y: 502, w: 430, h: 347, clip: 0, k: [
        Object.assign(noteText(T0.word, 242, 80), { n: 'label', x: 94, y: 0, al: 'CENTER', ar: 'WIDTH_AND_HEIGHT', seg: [{ c: T0.word, fw: 800, fs: 80, col: 'rgba(255,255,255,0.12)', lh: 80, ls: 0, ff: 'Barlow Condensed, Pretendard, sans-serif' }] }),
        { n: 'trophy', x: (430 - cw) / 2, y: IMG[3], w: cw, h: ch, ext: { src: IMG[0], fit: 'contain' }, op: has ? 1 : 0.35 },
        { n: 'prev', x: 20, y: 133, w: 24, h: 24, svg: 'svg_1878_18219', go: 'tro:-1' },
        { n: 'next', x: 386, y: 133, w: 24, h: 24, svg: 'svg_1878_18221', go: 'tro:1' },
        Object.assign(noteText('', 430, 24), { n: 'title', x: 0, y: 299, al: 'CENTER', ar: 'WIDTH_AND_HEIGHT', seg: [{ c: T0.name + (has ? ` ${L.length}회 우승` : ''), fw: 500, fs: 16, col: 'rgb(245,245,245)', lh: 24, ls: -0.32 }] }),
        ...chips.map((c, j) => { const o = Object.assign(noteText(c, cwid[j], 16), { n: 'year', x: cx, y: 327, ar: 'WIDTH_AND_HEIGHT', seg: [Object.assign({ c }, g)] }); cx += cwid[j] + 8; return o; })] });
      if (has && T0.note()) { /* note kept off the Figma layout; it lives in the aria label */ }
    }
    const f460 = sc.k.find(k => k.n === 'Frame 460');
    if (f460) { Object.assign(f460, { x: 20, y: 446, w: 390, h: 26 }); walk(f460, o => { if (o.seg && o.seg[0].c === '트로피 진열장') o.seg = [Object.assign({}, o.seg[0], { c: '수상 이력' })]; }); walk(f460, o => { if (o !== f460) { o.x = 0; o.y = 0; o.w = o.seg ? 335 : 390; o.h = 26; } if (o.seg) { o.al = 'LEFT'; o.ar = 'WIDTH_AND_HEIGHT'; delete o.tr; } }); }
    if (false) { f460.x = 0; f460.w = 430; f460.h = 26; walk(f460, o => { o.x = 0; o.w = 430; o.h = 26; if (o.seg) { o.al = 'CENTER'; o.ar = 'WIDTH_AND_HEIGHT'; delete o.tr; } }); }
    const mh = sc.k.find(k => k.n === 'Match Header');
    if (mh) setT(one(mh, '날짜'), t.url || ((RS().homepages || {})[S.team]) || '공식 SNS에서 확인해 주세요');
    // Figma 1520:27467 'ic s' (18px external-link) replaces the chevron at the right of the homepage card
    if (mh) { const ic = mh.k.find(k => k.n === 'Match Stats'); if (ic) Object.assign(ic, { svg: 'svg_1520_27467_ext', w: 18, h: 18, x: mh.w - 8 - 18, y: (mh.h - 18) / 2 }); }
    // homepage card: Figma puts it full width at y 899 (16px under the year chips); screen ends with the tab bar at 1055
    if (mh) { const d = 906 - mh.y; Object.assign(mh, { x: 20, w: 390, y: 906 }); const ic = mh.k.find(k => k.n === 'Match Stats'); if (ic) ic.x = 390 - 8 - 18;
      sc.k.forEach(k => { if (k !== mh && FIXED_BOT.includes(k.n)) k.y += d; }); sc.h = Math.max(sc.h + d, 1072); }
  }
  if (key === 'tg') {
    const G = teamGoods();
    if (T1) { const ban = sc.k.find(k => k.n === 'image 246'); if (ban) { delete ban.img; delete ban.it; delete ban.im; ban.ext = { src: 'a/ban246.webp', fit: 'cover' }; ban.clip = 1; } } // 2x export of the Figma crop (source raster was 290px wide)
    if (!T1) {
      const ban = sc.k.find(k => k.n === 'image 246');
      // membership banner in the T1 banner's style: light stage with a soft team-colour glow, condensed headline, pill CTA
      if (ban) { delete ban.img; delete ban.layers; delete ban.it; const c = hex2rgb(t.col);
        let d = c.slice(); for (let i = 0; i < 20 && cRatio(d, [255, 255, 255]) < 3.2; i++) d = d.map(v => Math.round(v * 0.88));
        const onBtn = cRatio(c, [255, 255, 255]) < 3 ? 'rgb(12,12,12)' : 'rgb(255,255,255)';
        ban.bg = `radial-gradient(120% 140% at 100% 100%,rgba(${c},0.30) 0%,rgba(${c},0) 60%),radial-gradient(90% 120% at 0% 0%,rgba(${c},0.12) 0%,rgba(${c},0) 55%),linear-gradient(rgb(255,250,250),rgb(255,250,250))`;
        ban.clip = 1; ban.go = 'toast:' + t.store + ' 멤버십 정기결제 화면은 준비 중이에요';
        const head = '2026 ' + t.code + ' MEMBERSHIP';
        ban.k = [
          Object.assign(noteText(head, ban.w, 48), { n: 'headline', x: 0, y: 24, al: 'CENTER', ar: 'WIDTH_AND_HEIGHT', seg: [{ c: head, fw: 400, fs: 34, col: `rgb(${d})`, lh: 44, ls: 0, ff: 'Anton, Impact, Pretendard, sans-serif' }] }),
          { n: 'cta', x: (ban.w - 140) / 2, y: 78, w: 140, h: 40, r: 20, bg: `linear-gradient(rgb(${c}),rgb(${c}))`, sh: `0 6px 14px rgba(${c},0.35)`,
            k: [Object.assign(noteText('정기결제', 140, 40), { al: 'CENTER', seg: [{ c: '정기결제', fw: 800, fs: 18, col: onBtn, lh: 24, ls: -0.2 }] })] }];
      }
    }
    all(sc, 'Product Tile').forEach((tile, j) => {
      const g = G[j]; if (!g) { tile.op = 0; return; }
      if (!T1 || T1_FIX[j]) { setT(one(tile, '상품명'), T1 ? g.n.replace(/^T1 /, 'T1 ') : g.n); setT(one(tile, '가격'), g.p); }
      // 발매 예정 tile shows the product photo of the item it names (not the slot's old photo); the teaser art stays on its detail page
      const UP = g.st === 'upcoming' && UPCOMING[S.team] && UPCOMING[S.team].timg;
      if (UP) goodsImgInto(one(tile, '이미지'), { src: UP }); else if (!T1) goodsImgInto(one(tile, '이미지'), g);
      const ph = one(tile, '상품 사진');
      if (ph && g.st === 'soldout') ph.k.push({ n: 'dim', x: 0, y: 0, w: ph.w, h: ph.h, bg: 'linear-gradient(rgba(12,12,12,0.55),rgba(12,12,12,0.55))', k: [Object.assign(noteText('SOLD OUT', ph.w, ph.h), { al: 'CENTER', seg: [{ c: 'SOLD OUT', fw: 700, fs: 18, col: 'rgb(255,255,255)', lh: 24, ls: 0 }] })] });
      if (ph && g.st === 'upcoming') { let bc = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(bc, [255, 255, 255]) < 4.5; i++) bc = bc.map(v => Math.round(v * 0.88));   // white label always readable (≥4.5:1)
        ph.k.push({ n: 'badge', x: 8, y: 8, w: 62, h: 22, r: 4, bg: `linear-gradient(rgb(${bc}),rgb(${bc}))`, k: [Object.assign(noteText('발매 예정', 62, 22), { al: 'CENTER', seg: [{ c: '발매 예정', fw: 500, fs: 12, col: 'rgb(245,245,245)', lh: 15.6, ls: -0.24 }] })] }); }
      tile.go = regG(g);
    });
    const sb = sc.k.find(k => k.n === 'Frame 468') && one(sc.k.find(k => k.n === 'Frame 468'), 'Short Button');
    if (sb) { const ic = kid(sb, 'Icon'), l = kid(ic, 'Label'), ar = kid(ic, 'Icon'); setT(l, t.store + ' 공식 스토어'); ar.x = l.w + 4; ar.y = 0; ar.svg = 'svg_1520_27467_ext'; ic.w = ar.x + 16; ic.x = (390 - ic.w) / 2; } // Figma 1520:27467 external-link icon
  }
  if (GDK.includes(key)) {
    const st = key === 'gds' ? 'soldout' : key === 'gdu' ? 'upcoming' : 'sale';
    let g = S.goods; if (!g && (!T1 || st === 'upcoming')) { const G = teamGoods(); g = G.find(x => x.st === st) || G[0]; }
    // the 발매 예정 frame nests its Top Bar inside the photo — hoist it so it stays fixed like the other screens
    const pic = sc.k.find(k => k.n === '상품 사진');
    const nestedTop = pic && kid(pic, 'Top Bar');
    if (nestedTop) { pic.k = pic.k.filter(k => k !== nestedTop); sc.k.push(Object.assign(nestedTop, { y: 52 })); }
    const info = sc.k.find(k => k.n === '상품 정보');
    if (info) info.x = 20;   // Figma has 30 on some variants, 20 on others — every other block uses the 20px margin
    let nameN = null, priceN = null, storeN = null, bell = null;
    if (info) walk(info, o => { if (o.seg && !storeN) storeN = o; if (o.n && o.n.startsWith('2025 T1 World')) nameN = o; if (o.n === '189,000원') priceN = o; if (o.n === '알림') bell = o; });
    if (storeN) setT(storeN, t.store + ' 공식 스토어', 1);
    // 발매 알림 pill: same darkened theme colour as the 발매 예정 badge and the 알림 pill (white label ≥ 4.5:1)
    if (bell) { let c = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(c, [255, 255, 255]) < 4.5; i++) c = c.map(v => Math.round(v * 0.88)); bell.bg = `linear-gradient(rgb(${c}),rgb(${c}))`; }
    if (g && st === 'upcoming' && g.teaser) {
      // supplied teaser art fills the photo; the team mark sits in the empty top band the art leaves for it
      const im = kid(pic, '상품 이미지'); delete im.img; delete im.layers; delete im.bg; delete im.ext; im.clip = 1; if (g.tsrc) im.ext = { src: g.tsrc, fit: 'cover' }; else im.bg = 'linear-gradient(rgb(8,8,8),rgb(8,8,8))';
      const L = TEAMS[S.team].logo, d = HERO_DIM[L] || [200, 82], z = 34 / d[1];
      im.k = (g.tsrc ? (g.clean ? teaserNodes(430, 430, 1) : []) : teaserNodes(430, 430)).concat([{ n: 'logo', x: (430 - d[0] * z) / 2, y: 88 - 17, w: d[0] * z, h: 34, ext: { src: L === 't1' ? 'a/raw_eb2308ffe8807810.webp' : 'lg/hero_' + L + '.png', fit: 'contain', white: !['t1', 'ns', 'bfx'].includes(L) } }]);
      if (nameN) setT(nameN, g.n); if (priceN) setT(priceN, g.p, 1);
    } else if (g && st === 'upcoming') {
      const im = kid(pic, '상품 이미지'); delete im.img; delete im.layers; delete im.ext;
      const c = hex2rgb(t.col).join(',');
      im.bg = 'linear-gradient(rgb(8,8,8),rgb(8,8,8))'; im.clip = 1;
      const prod = g.img ? { img: g.img, im: g.im === 'FIT' ? 'FIT' : 'FILL', layers: g.layers } : { ext: { src: g.src, fit: 'contain' } };
      im.k = [
        { n: 'beam', x: 55, y: 0, w: 320, h: 430, bg: `linear-gradient(180deg,rgba(8,8,8,0) 0%,rgba(8,8,8,0) 45%,rgb(8,8,8) 100%),linear-gradient(90deg,rgba(${c},0) 0%,rgba(${c},0.9) 30%,rgba(${c},0.9) 70%,rgba(${c},0) 100%)` },
        { n: 'logo', x: 193, y: 72, w: 44, h: 44, ext: { src: logoSrc(S.team), fit: 'contain' } },
        Object.assign({ n: 'product', x: 125, y: 124, w: 180, h: 180, r: 8, clip: 1, bg: 'linear-gradient(rgb(246,246,246),rgb(246,246,246))' }, prod),
        Object.assign(noteText('COMING SOON', 430, 56), { n: 'headline', y: 312, al: 'CENTER', seg: [{ c: 'COMING SOON', fw: 800, fs: 44, col: 'rgb(255,255,255)', lh: 56, ls: -0.5 }] }),
        Object.assign(noteText(t.store.toUpperCase() + ' OFFICIAL GOODS', 430, 16), { n: 'sub', y: 368, al: 'CENTER', seg: [{ c: (t.code + ' OFFICIAL GOODS · 2026'), fw: 500, fs: 11, col: 'rgba(255,255,255,0.75)', lh: 16, ls: 1.2 }] })];
      if (nameN) setT(nameN, g.n); if (priceN) setT(priceN, g.p, 1);
    } else if (g) {
      const im = kid(pic, '상품 이미지');
      delete im.layers;
      if (g.img) { im.img = g.img; im.im = g.im || 'FILL'; if (g.layers) im.layers = g.layers; delete im.ext; } else { delete im.img; im.bg = 'linear-gradient(rgb(246,246,246),rgb(246,246,246))'; im.ext = { src: g.src, fit: 'contain' }; }
      if (nameN) { setT(nameN, g.n); }
      if (priceN) setT(priceN, g.p, 1);
    }
    const name0 = g ? g.n : 'T1';
    if (bell && nameN) {   // keep the 알림 chip right after the name, truncating the name if needed
      const maxW = 370 - bell.w - 8, w = Math.ceil(meas(nameN.seg[0].c, nameN.seg[0]));
      nameN.w = Math.min(w + 2, maxW); nameN.ar = 'HEIGHT'; nameN.tr = 1; bell.x = nameN.w + 8;
      alertPill(bell, 'goods:' + S.team + ':' + name0, st === 'soldout' ? '재입고되면 알림을 보내 드릴게요' : '발매되면 알림을 보내 드릴게요', st === 'soldout' ? '재입고 알림을 껐어요' : '발매 알림을 껐어요');
    }
    const name = g ? g.n : '유니폼 저지';
    const selTitle = s => { const tt = one(s, 'Title'); const x = tt && (tt.seg ? tt : (tt.k || []).find(k => k.seg)); return x ? x.seg[0].c : ''; };
    const sels = sc.k.filter(k => k.n === 'Size Selector' && /사이즈|선수 마킹/.test(selTitle(k)));
    const mark = sels.find(s => selTitle(s) === '선수 마킹');
    if (mark) {
      const opts = kid(mark, 'Size Options'), tpl = opts.k[1];
      const sel = st === 'sale' ? (opts.k.find(c => c.bd && /228,0,43|rgb\((?!255)/.test(c.bd[1])) || opts.k[3]) : tpl;
      const names = ['마킹 없음'].concat(T1 ? t.koNick : t.r.map((r, j) => P(j).koNick || r[0]));
      let x = 0;
      opts.k = names.map((nm, j) => {
        const c = JSON.parse(JSON.stringify(j === S.pi + 1 ? sel : tpl)); const tx = c.k[0]; setT(tx, nm, 1); c.x = x; c.w = tx.w + 30; tx.x = 15; x += c.w + 8; c.go = st === 'sale' ? 'chip' : 'toast:발매 후에 선택할 수 있어요'; return c;
      });
    }
    // selected chip: label in bright text + semibold, others muted (applied again on tap)
    sels.forEach(s => (kid(s, 'Size Options').k || []).forEach(c => { const on = c.bd && !/255,255,255/.test(c.bd[1]); walk(c, x => { if (x.seg) x.seg.forEach(g => { g.col = on ? 'rgb(245,245,245)' : 'rgb(159,159,159)'; g.fw = on ? 600 : 500; }); }); }));
    sels.forEach(s => (kid(s, 'Size Options').k || []).forEach(c => { if (!c.go) c.go = st === 'sale' ? 'chip' : st === 'soldout' ? 'toast:모든 사이즈가 품절이에요' : 'toast:발매 후에 선택할 수 있어요'; }));
    /* 12-24 '바꿔' (칩도 경기 탭 규격으로): 높이 32 · r4 · 좌우 14 · 12/500 · 간격 8, 선택 = 팀 컬러 채움 + 흰 글자, 나머지 = 흰 7% 채움 + 회색 글자, 테두리 없음 */
    { const tc = hex2rgb(TH().col).join(',');
      sels.forEach(s => { const op = kid(s, 'Size Options'); if (!op || !op.k) return; let x = 0;
        op.k.forEach(c => { const on = !!(c.bd && !/255,255,255/.test(c.bd[1])) && st !== 'soldout'; let tx = null; walk(c, k => { if (k.seg && !tx) tx = k; });
          delete c.bd; delete c.bd4; c.r = 4; c.bg = on ? `linear-gradient(rgb(${tc}),rgb(${tc}))` : 'linear-gradient(rgba(255,255,255,0.07),rgba(255,255,255,0.07))';
          if (c.h !== 32) { c.y += (c.h - 32) / 2; c.h = 32; }
          if (tx) { tx.seg.forEach(g => Object.assign(g, { fs: 12, fw: 500, lh: 16, ls: -0.24, col: on ? 'rgb(255,255,255)' : 'rgb(159,159,159)' }));
            tx.w = Math.ceil(meas(tx.seg.map(g => g.c).join(''), { fw: 500, fs: 12, ls: -0.24 })); tx.h = 16; tx.x = 14; tx.y = 8; c.w = tx.w + 28; }
          c.x = x; x += c.w + 8; }); }); }
    // drop size / marking sections that don't apply to this item, then close the gap
    let drop = [];
    if (st === 'soldout') {
      // 품절: keep the Figma layout as is; only the option wording follows the item
      if (g && !isApparel(name)) sels.forEach(s => { const tt = one(s, 'Title'); const tx = tt && (tt.seg ? tt : (tt.k || []).find(k => k.seg)); if (tx && /사이즈/.test(tx.seg[0].c)) setT(tx, '옵션');
        (kid(s, 'Size Options').k || []).forEach(c => { const l = c.k && c.k[0]; if (l && l.seg) { setT(l, '단일 옵션 품절', 1); c.w = l.w + 30; l.x = 15; } }); });
    } else if (g && !isApparel(name)) drop = sels.slice(); else if (g && mark && !isMarkable(name)) drop = [mark];
    if (drop.length) {
      const body = sc.k.filter(k => !FIXED_TOP.includes(k.n) && !FIXED_BOT.includes(k.n));
      const yTop = Math.min(...drop.map(d => d.y)), yMax = Math.max(...drop.map(d => d.y));
      const nexts = body.filter(k => !drop.includes(k) && k.y > yMax).map(k => k.y);
      const cut = nexts.length ? Math.min(...nexts) - yTop : 0;
      sc.k = sc.k.filter(k => !drop.includes(k));
      sc.k.forEach(k => { if (!FIXED_TOP.includes(k.n) && k.y > yMax) k.y -= cut; });
      sc.h -= cut;
    }
    // expand / collapse (배송 정보 has an expanded design only for 판매중)
    sc.k.forEach(k => { const ex = one(k, 'Expand'); if (!ex) return; const lb = (one(ex, 'Label') || { seg: [{ c: '' }] }).seg[0].c;
      const isShip = /배송/.test(selTitle(k));
      ex.go = lb === '접기' ? 'gd' : isShip ? (st === 'sale' ? 'gde' : 'toast:국내·해외 배송 가능 · 결제 후 2~5일 이내 출고돼요') : 'toast:상품 상세 정보는 준비 중이에요'; });
    const btn = sc.k.find(k => k.n === 'Short Button');
    if (btn) btn.go = st === 'sale' ? 'toast:' + t.store + ' 공식 스토어로 이동해요' : st === 'soldout' ? 'toast:품절된 상품이에요 · 재입고 알림을 신청해 보세요' : 'toast:아직 발매 전이에요 · 발매 알림을 신청해 보세요';
  }
  if (isPT(key)) {
    const hero = sc.k.find(k => k.n === 'Hero / 선수 프로필');
    // the hero fade ends on rgb(11,10,16) while the page is rgb(12,12,12) → a visible band under the hero; end it on the page colour and overlap 2px
    if (hero) { const fd = kid(hero, 'Fade'); if (fd) { fd.bg = 'linear-gradient(180deg,rgba(12,12,12,0) 0%,rgba(12,12,12,0.85) 55%,rgb(12,12,12) 86%,rgb(12,12,12) 100%)'; fd.h = hero.h - fd.y + 2; }
      hero.bg = (hero.bg || '').replace(/rgb\(10,\s*10,\s*11\)/, 'rgb(12,12,12)');
      const hp = one(hero, '사진/선수 (교체 가능)'); if (hp) { hp.clip = 1; hp.h = Math.min(hp.h, hero.h - hp.y - 8); } }
    if (hero && !(T1 && p.nick === 'Faker')) photoInto(one(hero, '사진/선수 (교체 가능)'), p);
    if (hero) {
      const tp = one(hero, '팀 · 포지션'), code = kid(tp, 'T1'), dv = kid(tp, 'divider'), ps = kid(tp, 'MID');
      setT(code, t.code, 1); dv.x = code.x + code.w + 8; setT(ps, p.pos, 1); ps.x = dv.x + 9; tp.w = ps.x + ps.w;
      setT(one(hero, '닉네임'), p.up);
      // nickname as the player's own signature (filled ink, same path data as the PENTA reference); falls back to the text if none
      { const nk = one(hero, '닉네임'), ik = INK[p.nick.toLowerCase()]; if (nk && ik) { const v = ik.v.split(' ').map(Number); delete nk.t; delete nk.seg; nk.ink = ik; nk.inkPos = p.pos; nk.alt = p.up; nk.y = 46; nk.h = 74; nk.w = Math.min(290, Math.round(nk.h * v[2] / v[3])); } }
      // +6px breathing room above and below the name (comment): team·position up 6, 본명 line down 6
      { const tp2 = one(hero, '팀 · 포지션'), rn = one(hero, '본명 · 영문명'); if (tp2) tp2.y -= 6; if (rn) rn.y += 6; }
      const nm = one(hero, '본명 · 영문명'); nm.clip = 0; setT(nm.k[0], p.ko, 1); setT(nm.k[1], p.en, 1); nm.k[1].x = nm.k[0].w + 8; nm.w = nm.k[1].x + nm.k[1].w;
    }
  }
  if (key === 'pp') {
    const prof = sc.k.find(k => k.n === 'Frame 450');
    if (prof) {
      const rows = one(prof, 'Frame 449').k.filter(k => k.n !== 'divider');
      const rightLay = (row, vals) => { const ts = row.k.slice(1); let r = 390; for (let j = ts.length - 1; j >= 0; j--) { setT(ts[j], vals[j]); ts[j].x = r - ts[j].w; r = ts[j].x - 8; } };
      rightLay(rows[0], [POSK[p.pos]]);
      rightLay(rows[1], [p.birth]);
      rightLay(rows[2], p.debY ? [p.debT, p.debY] : ['', D]);
      rightLay(rows[3], p.join ? [p.join + ' 합류', t.code] : ['', t.code]);
      rightLay(rows[4], ['대한민국']);
    }
  }
  if (key === 'pr') {
    const STS = RS().stats || {}, st = (STS[S.team] || {})[p.nick];
    if (!st) sc.k.filter(k => k.n === 'Frame 466' || k.n === 'Frame 451').forEach(f => sampleTag(kid(f, 'Title')));
    if (st) {
      const pool = []; TEAM_ORDER.forEach(tk => TEAMS[tk].r.forEach((r, j) => { const x = (STS[tk] || {})[r[0]]; if (x) pool.push({ pos: POS[j], x }); }));
      const rank = (f, samePos) => { const v = st[f]; if (v == null) return null; const L = pool.filter(o => (!samePos || o.pos === p.pos) && o.x[f] != null).map(o => o.x[f]).sort((a, b) => b - a); return L.indexOf(v) + 1; };
      const S4 = [['Stat / KDA', 'kda', v => (+v).toFixed(2), true], ['Stat / 킬 관여율', 'kp', v => Math.round(v) + '%', true], ['Stat / 분당 CS', 'cspm', v => (+v).toFixed(1), true], ['Stat / POG', 'games', v => v + '경기', false, '출전']];
      S4.forEach(([n, f, fmt, sp, lab]) => { const box = one(sc, n); if (!box) return; if (lab) { const lb0 = one(box, '라벨'); if (lb0) setT(lb0, lab, 1); } const v = st[f]; setT(one(box, '값'), v == null ? D : fmt(v)); const r = f === 'games' ? null : rank(f, sp), rk = one(box, '순위');
        if (rk) { setT(rk, r ? (sp ? p.pos + ' ' + r + '위' : '리그 ' + r + '위') : ''); const lb = one(box, '라벨'); rk.x = lb.x + lb.w + 4; } });
      const rows = all(sc, 'Champion'), CH = st.champs || [];
      rows.forEach((c, j) => { const ch = CH[j]; if (!ch) { c.op = 0; return; } const [ko, en, g, k, wr] = ch;
        const nn = one(c, '이름'); nn.al = 'LEFT'; setT(nn, ko, 1); const fr = one(c, 'Frame 452'); if (fr) fr.w = Math.max(fr.w, nn.x + nn.w);
        const ic = one(c, 'champion'); delete ic.k; delete ic.layers; const id = champId(en); if (id) { delete ic.img; ic.ext = { src: 'ch/' + id + '.png', fit: 'cover' }; ic.r = 2; ic.clip = 1; }
        setT(one(c, '경기'), g == null ? D : String(g)); setT(one(c, 'KDA'), k == null ? D : (+k).toFixed(1)); setT(one(c, '승률'), wr == null ? D : Math.round(wr) + '%'); });
    } else {
    all(sc, '순위').forEach(o => { if (o.seg && /^(TOP|JGL|MID|BOT|SUP) /.test(o.seg[0].c)) setT(o, o.seg[0].c.replace(/^\w+/, p.pos)); });
    if (p.pos !== 'MID') {
      all(sc, 'Champion').forEach((c, j) => {
        const nm = CHAMPS[p.pos][j]; const nn = one(c, '이름'); nn.al = 'LEFT'; setT(nn, nm, 1); const fr = one(c, 'Frame 452'); if (fr) fr.w = Math.max(fr.w, nn.x + nn.w);
        const ic = one(c, 'champion'); delete ic.img; ic.bg = 'linear-gradient(rgb(38,38,38),rgb(38,38,38))'; ic.r = 2;
        ic.k = [Object.assign(noteText(nm[0], 44, 44), { al: 'CENTER', seg: [{ c: nm[0], fw: 600, fs: 16, col: 'rgb(200,200,200)', lh: 24, ls: 0 }] })];
      });
    }
  }
    }
  if ((key === 'pg' || key === 'pg2') && (RS().matches || {}).recent && RS().matches.recent[S.team]) {
    const REC = RS().matches.recent[S.team], PS = ((RS().matches.playerSeries || {})[S.team] || {})[p.nick] || [];
    const hdrs = all(sc, 'Match Header').filter(m => one(m, 'Match Stats'));
    const cp = o => o && JSON.parse(JSON.stringify(o));
    const winH = hdrs.find(m => one(one(m, 'Container'), 'Label').seg[0].c === '승'), lossH = hdrs.find(m => one(one(m, 'Container'), 'Label').seg[0].c === '패');
    const winC = cp(one(winH, 'Container')), lossC = cp(one(lossH, 'Container')), winS = cp(one(winH, '스코어').seg), lossS = cp(one(lossH, '스코어').seg);
    // 더보기: unfold to 6 series with the same row template; 접기 folds back to 3
    const NROW = Math.min(REC.length, 6)   /* 12-24 코멘트 '여기 버튼 빼줘 다 통일': 더보기/접기 없이 최근 6경기 모두 표시 */, box454 = kid(sc.k.find(k => k.n === 'Frame 455') || {}, 'Frame 454');
    while (box454 && hdrs.length < NROW) { const c = cp(hdrs[0]); box454.k.push(c); hdrs.push(c); }
    const btn455 = kid(sc.k.find(k => k.n === 'Frame 455') || {}, 'Short Button');
    if (btn455) { const f455 = sc.k.find(k => k.n === 'Frame 455'), cut = f455.h - btn455.y; f455.k = f455.k.filter(k => k !== btn455); f455.h -= cut; sc.k.forEach(k => { if (k !== f455 && !FIXED_TOP.includes(k.n) && k.y > f455.y) k.y -= cut; }); sc.h -= cut; } if (0) { btn455.go = 'pgmore'; if (REC.length <= 3) btn455.op = 0; else { const lb = one(btn455, 'Label'); if (lb) setT(lb, S.pgMore ? '접기' : '더보기'); const ic = all(btn455, 'Icon').find(o => o.svg); if (ic) ic.rot = S.pgMore ? 180 : 0; } }
    hdrs.forEach((m, j) => { const r = j < NROW && REC[j]; if (!r) { m.op = 0; m.h = 0; return; } const [date, wd, opp, ev, w, l] = r;
      const ts = one(m, 'Team Summary'), win = +w > +l, cont = one(ts, 'Container');
      const tpl = JSON.parse(JSON.stringify(win ? winC : lossC)); Object.assign(cont, { bg: tpl.bg, bd: tpl.bd, k: tpl.k }); delete cont.bd && tpl.bd && (cont.bd = tpl.bd);
      const ALIAS = { '한진': 'BRO', '브리온': 'BRO', '농심': 'NS', 'BNK': 'BFX', 'DN': 'DNS', 'DK': 'DK', '디플러스': 'DK', '젠지': 'GEN', '한화생명': 'HLE', 'KT': 'KT', 'DRX': 'DRX', 'T1': 'T1', '피어엑스': 'BFX', 'BFX': 'BFX' };
      const INTL = { BLG: 'blg', G2: 'g2', iG: 'ig', IG: 'ig', JDG: 'jdg', KC: 'kc', LGD: 'lgd', LYON: 'lyon', MKOI: 'mkoi', NAVI: 'navi', RED: 'red', VIT: 'vit', WE: 'we' };
      const okey = ALIAS[opp] || TEAM_ORDER.find(k => TEAMS[k].ko === opp || TEAMS[k].code === opp || TEAMS[k].store === opp);
      const ic = one(ts, 'Team Name') || one(ts, 'Logo');
      if (ic) { if (okey) logoInto(ic, okey); else if (INTL[opp]) { delete ic.img; delete ic.layers; delete ic.k; delete ic.bg; ic.ext = { src: 'lg/x_' + INTL[opp] + '.png', fit: 'contain' }; } else { delete ic.img; delete ic.ext; ic.bg = 'linear-gradient(rgb(38,38,38),rgb(38,38,38))'; ic.r = 10; ic.k = [Object.assign(noteText(String(opp)[0], 20, 20), { al: 'CENTER', seg: [{ c: String(opp).slice(0, 1), fw: 700, fs: 10, col: 'rgb(200,200,200)', lh: 14, ls: 0 }] })]; } }
      const inf = one(ts, '정보'); inf.clip = 0; ts.clip = 0; setT(one(inf, '상대'), okey ? TEAMS[okey].ko : opp, 1); setT(one(inf, '날짜'), `${date} (${wd})${ev ? ' · ' + ev : ''}`, 1);
      // Figma Match Header (1649:2021): calm rows — badge · opponent logo · 상대/날짜 … score (team-coloured only on a win) · series KDA · chevron
      const ms = one(m, 'Match Stats'), sco = one(ms, '스코어'); sco.seg = cp(win ? winS : lossS); setT(sco, `${w} : ${l}`);
      // KDA removed (per review): each row is badge · opponent … score · chevron, right-aligned to one fixed column
      ms.k = ms.k.filter(k => k.n !== 'KDA'); const chv = one(ms, 'Icon');   // KDA removed; chevron kept — the row opens 종료 경기 상세
      Object.assign(sco, { x: 0, w: 40 }); if (chv) chv.x = 56; ms.w = 72; ms.x = 391 - ms.w;
      m.go = 'mpast:' + S.team + ':' + j;
      Object.assign(m, { y: j * 56, h: 56, w: 391 }); delete m.bg;
    });
    { const f4 = hdrs[0] && sc.k.find(k => k.n === 'Frame 455'); if (f4) { const box = kid(f4, 'Frame 454'), d = NROW * 56 - box.h; box.h += d; f4.k.forEach(k => { if (k.y > box.y) k.y += d; }); f4.h += d;
      sc.k.forEach(k => { if (k !== f4 && !FIXED_TOP.includes(k.n) && k.y > f4.y) k.y += d; }); sc.h += d; } }
    const sub = one(sc, '2026 정규시즌'); if (sub) { sub.al = 'RIGHT'; setT(sub, '2026 LCK', 1); }
  } else   if (key === 'pg' || key === 'pg2') {
    const others = TEAM_ORDER.filter(k => k !== S.team && k !== oppOf(S.team));
    all(sc, 'Match Header').forEach((mh, j) => {
      const ts = one(mh, 'Team Summary'); if (!ts) return; const o = others[(j * 3 + 1) % others.length];
      setT(one(ts, '상대'), TEAMS[o].ko, 1); const inf = one(ts, '정보'); if (inf) { inf.clip = 0; } ts.clip = 0; const ic = one(ts, 'Team Name') || one(ts, 'Logo'); if (ic) logoInto(ic, o);
    });
  }
  if (key === 'pc') {
    {   // every player, Faker included, builds the timeline from verified data (the Figma rows were placeholders)
      const T = p.titles || { worlds: T1 && t.worldsN ? [] : null, msi: null, lck: null };
      const cnt = a => a == null ? D : String(a.length);
      const vals = all(sc, 'Value'); [T.worlds, T.msi, T.lck].forEach((a, j) => { if (vals[j]) setT(vals[j], j === 0 && a == null && t.worldsN ? String(t.worldsN[S.pi]) : cnt(a)); });
      const tsum = sc.k.find(k => k.n === 'Team Summary');
      const inf = tsum && one(tsum, '정보');
      if (inf) { inf.clip = 0; if (tsum) tsum.clip = 0; setT(one(inf, '상대'), t.ko + ' ' + (p.join ? p.join + ' - 현재' : '· 2026 시즌'), 1);
        setT(one(inf, '날짜'), p.career.length ? p.career.map(c => c[0]).filter((v, j, arr) => arr.indexOf(v) === j).join(' → ') : '이전 소속팀 정보 확인 중', 1); }
      /* 역대 소속팀(Team Summary) 줄은 빼고, 아래 타임라인을 그만큼 끌어올림 (위 블록과 50px 간격 유지) */
      if (tsum) { const dy = (sc.k.find(k => k.n === 'Frame 457') || {}).y - tsum.y; sc.k = sc.k.filter(k => k !== tsum); if (dy > 0) sc.k.forEach(k => { if (k.y > tsum.y && k.n !== 'Tab Bar' && k.n !== 'Home Indicator') k.y -= dy; }); }
      // timeline in the Figma format: year · marker · [유형] description rows
      const byY = {};
      const add = (y, ty, d) => { if (!y) return; (byY[y] = byY[y] || []).push([ty, d]); };
      (T.worlds || []).forEach(y => add(String(y), '우승', '월드 챔피언십 우승'));
      (T.msi || []).forEach(y => add(String(y), '우승', 'MSI 우승'));
      (T.lck || []).forEach(s => { const m = String(s).match(/(\d{4})(?:-(\d{2}))?\s*(.*)/); if (!m) return; const rest = m[3].replace(/LCK\s*/, '').trim();
        add(m[2] ? '20' + m[2] : m[1], '우승', /컵/.test(m[3]) ? 'LCK컵 우승' : rest ? `LCK ${rest} 우승` : 'LCK 우승'); });
      (p.highlights || []).forEach(h => add(String(h[0]), '기록', h[1]));
      p.career.forEach((c, j) => add(String(c[1]), j === 0 ? '데뷔' : '입단', c[0] + (j === 0 ? ' 데뷔' : ' 입단')));
      const years = Object.keys(byY).sort((a, b) => b - a).slice(0, 5);
      /* Figma 2069:22937 (12-23): 연도 타임라인 → 유형별 카드 3장(팀 우승 · 개인 수상 · 소속 이동), 카드 간격 16 · 카드당 최근 4건 */
      { const old = sc.k.find(k => k.n === 'Frame 457');
        if (old) { const tx = (n, c, x, y, w, h, fs, fw, lh, ls, col) => ({ n, x, y, w, h, t: 'text', seg: [{ c, fw, fs, col, lh, ls }], al: 'LEFT', va: 'TOP', ar: 'HEIGHT' });
          const G = [['팀 우승', ['우승']], ['개인 수상', ['기록']], ['소속 이동', ['입단', '데뷔']]];
          let cy = 0; const cards = [];
          G.forEach(([title, tys]) => { const items = Object.keys(byY).sort((a, b) => b - a).flatMap(Y => byY[Y].filter(i => tys.includes(i[0])).map(i => [Y, i[1]])).slice(0, 4); if (!items.length) return;
            const h = 16 + 34 + items.length * 37 + 8;
            const k = [tx('[Body1(M)] ' + title, title, 16, 16, 358, 26, 20, 600, 26, -0.4, 'rgb(245,245,245)')];   /* 12-24 코멘트: '선수 커리어' 제목과 같은 스타일 (20/600/26/-0.4) */
            items.forEach(([Y, d], j) => { const ry = 50 + j * 37; /* Figma 2152:27889 (12-24): 같은 카드에서 위 줄과 연도가 같으면 연도 숨김(자리는 유지) · 소속 이동 내용은 #9F9F9F */
              if (!(j && items[j - 1][0] === Y)) k.push(tx('연도', Y, 16, ry + 11, 29, 16, 12, 500, 15.6, -0.24, 'rgb(111,111,111)')); k.push(tx('내용', d, 57, ry + 8, 317, 21, 14, 500, 21, -0.28, title === '소속 이동' ? 'rgb(159,159,159)' : 'rgb(245,245,245)')); });
            cards.push({ n: title, x: -16, y: cy, w: 390, h, k }); cy += 16;   /* 12-24 코멘트 '여기 배경 없애달라고': 카드 배경 제거 · 안쪽 여백 16만큼 왼쪽으로 당겨 제목·연도를 화면 여백(20)에 맞춤 */ cy += h + 16; });
          const nf = { n: 'Frame 488', x: 20, y: old.y, w: 390, h: Math.max(0, cy - 16), k: cards };
          if (!cards.length) { nf.k = [noteText(p.up + '의 커리어 기록을 확인 중이에요', 390, 56)]; nf.h = 56; }
          const dh = nf.h - old.h; sc.k = sc.k.map(k => k === old ? nf : k);   /* 카드가 타임라인보다 길면 그만큼 아래(탭바·홈 인디케이터)와 화면 높이를 늘림 → 마지막 카드 잘림 방지 */
          sc.k.forEach(k => { if (k !== nf && k.y >= old.y + old.h - 1) k.y += dh; }); sc.h += dh; }
      }
      const f457 = sc.k.find(k => k.n === 'Frame 457'), f458 = f457 && kid(f457, 'Frame 458');
      if (f457 && f458 && years.length) {
        const yTpl = f458.k[0], aTpl = one(yTpl, 'Achievement');
        let y0 = 0;
        f458.k = years.map(Y => {
          const items = byY[Y].slice(0, 3), H = items.length * 23 - 2, GAP = 23;
          const row = JSON.parse(JSON.stringify(yTpl)); row.y = y0; row.h = H + GAP; y0 += H + GAP;
          setT(kid(row, '연도'), Y);
          const mk = kid(row, 'Timeline Marker'); delete mk.svg; mk.h = H + GAP;
          mk.k = [{ n: 'dot', x: 0, y: 8, w: 5, h: 5, r: 3, bg: `linear-gradient(${TH().col},${TH().col})` }, { n: 'line', x: 2, y: 21, w: 1, h: Math.max(1, H + GAP - 21), bg: 'linear-gradient(rgba(255,255,255,0.08),rgba(255,255,255,0.08))' }];
          const tc = kid(row, 'Timeline Content'); tc.h = H;
          tc.k = items.map(([ty, d], j) => { const a = JSON.parse(JSON.stringify(aTpl)); a.y = j * 23; setT(kid(a, '유형'), ty); setT(kid(a, 'Description'), d); return a; });
          return row; });
        y0 -= 23; const oldH = f458.h; f458.h = y0;
        const btn = kid(f457, 'Short Button'); if (btn) btn.y = y0 + 8;
        const nh = btn ? btn.y + btn.h : y0, cut = f457.h - nh; f457.h = nh;
        sc.k.forEach(k => { if (k !== f457 && k.y > f457.y) k.y -= cut; }); sc.h -= cut;
      } else if (f457) { const cut = f457.h - 56; f457.k = [noteText(p.up + '의 커리어 기록을 확인 중이에요', 390, 56)]; f457.h = 56;
        sc.k.forEach(k => { if (k.y > f457.y) k.y -= cut; }); sc.h -= cut; }
    }
  }
  // 더보기 / 접기 buttons: filled in the team-theme colour (white label ≥ 4.5:1), same as the 경기 탭 buttons
  // 하이라이트: each video opens YouTube (prototype toast); 더보기 lists more
  walk(sc, o => { if (/^video\//.test(o.n)) o.go = 'toast:하이라이트 영상(YouTube)으로 이동해요'; if (o.n === 'Highlight More') o.go = 'toast:하이라이트 전체 보기는 준비 중이에요'; });
  /* 12-24 코멘트: 팀 미선택(NONE)도 알림 버튼처럼 테마 색으로 채움 (Figma 1945:18783의 회색 예외 해제) */ walk(sc, o => { if (o.n !== 'Short Button' && o.n !== 'Highlight More') return; /* 팀 미선택 팀 메인: Figma 1945:18783 keeps the grey button */ const lb = all(o, 'Label').find(x => x.seg); if (!lb || !/^(더보기|접기)$/.test(lb.seg[0].c)) return;
    let c = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(c, [255, 255, 255]) < 4.5; i++) c = c.map(v => Math.round(v * 0.88));
    o.bg = `linear-gradient(rgb(${c}),rgb(${c}))`; lb.seg[0].col = 'rgb(255,255,255)'; walk(o, x => { if (x.svg) x.wh = 1; }); });   // chevron = label colour
  // Figma 여백 (12-23): first section 40px under the tab navigation (팀 메인: y 750), 80px between sections; bottom padding kept
  const FIRST = { tm: 755, tmb: 755, tr: 466, pp: 628, pr: 627, pg: 628, pc: 608 }, NON = ['Hero / 선수 프로필', 'image 1111', '상태바/430 · 다크', 'Section navigation bar', 'Section navigation', 'Tab Bar', 'Home Indicator', 'Top Bar', 'image 39'];
  if (FIRST[key] != null) {
    const FN = { tm: 'Upcoming Match', tmb: 'Upcoming Match', tr: 'Frame 448', pp: 'Frame 448', pr: 'Frame 466', pg: 'Frame 455', pc: 'Frame 456' }[key], f0 = sc.k.find(k => k.n === FN);
    const secs = f0 ? sc.k.filter(k => !NON.includes(k.n) && !(k.op === 0) && k.y >= f0.y).sort((a, b) => a.y - b.y) : [];
    if (secs.length) { const tab = sc.k.find(k => k.n === 'Tab Bar'), last0 = Math.max(...secs.map(k => k.y + k.h)), tail = tab ? tab.y - last0 : sc.h - last0;
      let y = FIRST[key]; secs.forEach(s => { if (key === 'pc' && s.n === 'Frame 488') y -= 40; /* Figma 2069:22937: 우승 수 아래 40 */ s.y = y; y += s.h + 80; /* 12-24 Figma 2124:21630으로 바꾸면서 섹션 간격 80으로 통일 */ }); const last1 = y - 80, d = last1 - last0;
      sc.k.forEach(k => { if (k.n === 'Tab Bar' || k.n === 'Home Indicator') k.y += d; }); sc.h += d; }
  }
  if (key === 'pc') {   // Figma 2069:22937: 마지막 카드 아래 22 → 탭바(84), 화면 끝 = 탭바 끝
    const f = sc.k.find(k => k.n === 'Frame 488'), tab = sc.k.find(k => k.n === 'Tab Bar'), hi = sc.k.find(k => k.n === 'Home Indicator');
    if (f && tab) { const ty = f.y + f.h + 22, d = ty - tab.y; tab.y = ty; if (hi) hi.y += d; sc.h = tab.y + tab.h; } }
  if (key === 'ti') {   // Figma 1878:18131 (12-23): title 466 · 트로피 +20 · 공식 홈페이지 896 · screen 1059
    const set = (n, y) => { const o = sc.k.find(k => k.n === n); if (o) o.y = y; };
    const t0 = sc.k.find(k => k.n === 'Frame 460'), tr0 = sc.k.find(k => k.n === '트로피 전시'); if (t0) t0.y += 20; if (tr0) tr0.y += 20;
    set('Match Header', 896); const d = 1059 - sc.h; sc.k.forEach(k => { if (k.n === 'Tab Bar' || k.n === 'Home Indicator') k.y += d; }); sc.h = 1059; }
  if (key === 'tg') { sc.k.forEach(k => { if (!NON.includes(k.n) && k.y >= 440) k.y += 20; if (k.n === 'Tab Bar' || k.n === 'Home Indicator') k.y += 20; }); sc.h += 20; }
}

// Figma rotates the chevron glyphs 90° (› for 더보기, row arrows); the export keeps the unrotated box, which drops them
// one icon-height below the label. Put them back inline and turn them.
const DIRS = { '>': 0, 'v': 90, '<': 180, '^': 270 };
function chevronDir(key) {
  const a = assets[key]; const m = a && a.s && a.s.match(/ d="M\s*([\d.]+)[ ,]([\d.]+)\s*L\s*([\d.]+)[ ,]([\d.]+)\s*L\s*([\d.]+)[ ,]([\d.]+)/);
  if (!m) return null; const [x1, y1, x2, y2, x3, y3] = m.slice(1).map(Number);
  return x2 > Math.max(x1, x3) ? '>' : x2 < Math.min(x1, x3) ? '<' : y2 < Math.min(y1, y3) ? '^' : y2 > Math.max(y1, y3) ? 'v' : null;
}
// Figma places some chevron icons one icon-height below their label (rotated/auto-layout export quirk).
// Put them back inline, vertically centred, and point them the right way: › for links and rows, ⌃ for 접기, ⌄ for 펼치기.
function fixChevrons(sc) {
  walk(sc, (o, p) => {
    if (!o.svg || !p || o.w > 16 || o.h > 16 || p.h > 24) return;
    const label = (p.k || []).map(k => k.seg ? k.seg.map(g => g.c).join('') : '').join('');
    const want = /접기/.test(label) ? '^' : /펼치기/.test(label) ? 'v' : '>';
    const cur = chevronDir(o.svg); if (!cur) return;
    if (!(o.y + o.h > p.h + 2)) return;          // not displaced → Figma didn't rotate it; keep as drawn (e.g. 더보기 ⌄)
    o.y = Math.max(0, (p.h - o.h) / 2);
    const r = (DIRS[want] - DIRS[cur] + 360) % 360; o.rot = r || undefined;
  });
}
// hero logo sizes with equal optical weight: matched to the Figma T1 wordmark (200×82, ink coverage 45%) by
// bbox area × √coverage on transparent-trimmed logos, capped at 112px tall / 220px wide
const HERO_DIM = { gen: [93.5, 80], hle: [141.6, 80], kt: [113.4, 80], dk: [185.8, 80], ns: [60.0, 80], bfx: [80, 80], drx: [61.7, 80], dns: [42.4, 80], bro: [83.4, 80] };   // 12-24 코멘트 '위계 맞춰줘': 팀 미선택 LCK 로고와 같은 규칙 — 칠해진 높이 80 · 최대 폭 200 · T1 로고와 같은 중심(215·239)
const LOGO_SCALE = {};   // visual weight now comes from the Figma 팀 아이콘 set (로고 위계), no extra scaling
function fixLogos(sc) {
  // team main hero: high-resolution logo of the selected (favourite) team
  sc.k.filter(k => k.n === 'image 216').forEach(o => { delete o.img; delete o.layers; o.ext = { src: 'lg/hd/' + TEAMS[S.team].logo + '.png', fit: 'contain' }; });
  // hero wordmark (Figma 'image 39', white T1 logo 200×82 on the team-colour gradient): other teams get their HD logo,
  // turned white where the mark is a clean silhouette; badge-shaped marks (NS, BFX) keep their own colours so they stay legible
  /* Figma 2250:30046 · 2124:22428 (12-24 '로고도 크기 줄여줘'): T1 로고 150×62, x140 · 윗변 그대로 → 다른 팀도 같은 비율(62/80)로 줄이고 같은 중심에 */
  /* 12-24 코멘트 '30% 키워줘' → 젠지만 1.3배 (다른 팀은 그대로), 같은 중심 유지 */
  /* 12-24 코멘트 '팀로고 위계 맞춰줘': 칠해진 면적(로고 픽셀 면적)을 T1 150×60과 같게 — 높이 ≤ 92 · 폭 ≤ 190 */
  const HINK = {"gen":[88.7,75.9],"dk":[125.2,53.9],"hle":[162.8,92],"kt":[93.8,66.2],"ns":[59.1,78.8],"bfx":[68.6,68.6],"bro":[89.2,85.6],"drx":[63.3,82.0],"dns":[48.8,92]};
  sc.k.filter(k => k.n === 'image 39').forEach(o => { const top = o.y; o.x = 140; o.w = 150; o.h = 62; o.y = top; if (S.team === 'T1') return;
    const L = TEAMS[S.team].logo, d = HINK[L] || [110, 110], cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    delete o.img; delete o.layers; o.ext = { src: 'lg/hero_' + L + '.png', fit: 'contain', white: !['ns', 'bfx'].includes(L) }; o.w = d[0]; o.h = d[1]; o.x = cx - d[0] / 2; o.y = cy - d[1] / 2; });
  const L = TEAMS[S.team].logo, s = LOGO_SCALE[L]; if (!s) return;
  sc.k.filter(k => k.n === 'image 216').forEach(o => { const w = o.w * s, h = o.h * s; o.x += (o.w - w) / 2; o.y += (o.h - h) / 2; o.w = w; o.h = h; });
}
function style(o, extra) {
  let s = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;`;
  if (o.op != null) s += `opacity:${o.op};`;
  if (o.bg) s += `background:${o.bg};`;
  if (o.r) s += `border-radius:${o.r}px;`;
  if (o.r4) s += `border-radius:${o.r4.map(v => v + 'px').join(' ')};`;
  const sh = [];
  // all strokes are centre-aligned: half inside, half outside the box
  if (o.bd) { const [w, c] = o.bd, h = w / 2; sh.push(`inset 0 0 0 ${h}px ${c}`, `0 0 0 ${h}px ${c}`); }
  // one-sided strokes (tab underline, dividers) stay inside the box: an offset outer shadow bleeds a hairline down the box's sides when the phone is scaled
  if (o.bd4) { const [t, r, b, l, c] = o.bd4; if (t) sh.push(`inset 0 ${t}px 0 0 ${c}`); if (b) sh.push(`inset 0 -${b}px 0 0 ${c}`); if (l) sh.push(`inset ${l}px 0 0 0 ${c}`); if (r) sh.push(`inset -${r}px 0 0 0 ${c}`); }
  if (o.sh) sh.push(o.sh);
  if (sh.length) s += `box-shadow:${sh.join(',')};`;
  if (o.clip) s += 'overflow:hidden;';
  if (o.rot) s += `transform:rotate(${o.rot}deg);`;
  return s + (extra || '');
}
const goAttr = o => o.go ? ` data-go="${esc(o.go)}"` : '';
function text(o) {
  const nowrap = o.ar === 'WIDTH_AND_HEIGHT';
  const f = o.seg[0];
  let s = `left:${o.x}px;top:${o.y}px;width:${o.w + (nowrap ? 2 : 0)}px;min-height:${o.h}px;text-align:${(o.al || 'LEFT').toLowerCase().replace('justified', 'justify')};`;
  if (nowrap) s += 'white-space:nowrap;'; else s += 'white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;';
  if (o.al === 'RIGHT' && nowrap) s += `left:${o.x - 2}px;`;
  if (o.op != null) s += `opacity:${o.op};`;
  if (o.tr) s += `display:-webkit-box;-webkit-line-clamp:${o.tr};-webkit-box-orient:vertical;overflow:hidden;white-space:normal;height:${o.h}px;`;
  if (o.va === 'CENTER' && !o.tr) s += `display:flex;flex-direction:column;justify-content:center;height:${o.h}px;`;
  const span = g => `<span style="${g.ff ? 'font-family:' + esc(g.ff) + ';' : ''}font-weight:${g.fw};font-size:${g.fs}px;color:${g.col === '#fff' ? 'transparent' : g.col};line-height:${g.lh ? g.lh + 'px' : 'normal'};letter-spacing:${(g.ls || 0).toFixed(2)}px;${g.td ? 'text-decoration:' + (g.td === 'STRIKETHROUGH' ? 'line-through' : 'underline') + ';' : ''}">${esc(g.c)}</span>`;
  const inner = o.va === 'CENTER' && !o.tr ? `<span>${o.seg.map(span).join('')}</span>` : o.seg.map(span).join('');
  return `<p class="t" data-n="${esc(o.n)}"${goAttr(o)} style="${s}font-size:${f.fs}px;line-height:${f.lh ? f.lh + 'px' : 'normal'}">${inner}</p>`;
}
function node(o, ax = 0, ay = 0, cl = [-1e5, -1e5, 1e5, 1e5]) {
  if (o.t === 'text') return text(o);
  if (o.svg) return `<div class="n" data-n="${esc(o.n)}" data-svg="${esc(o.svg)}"${o.wh ? ' data-wh="1"' : ''}${goAttr(o)} style="${style(o)}"><img src="${src(o.svg)}" alt=""></div>`;
  const X = ax + o.x, Y = ay + o.y;
  let inner = '';
  if (o.sig) inner += `<div class="sig" style="font-size:${o.sigFs || 64}px">${esc(o.sig)}</div>`;
  // hand-written signature drawn stroke by stroke (same path data + pen timing as the PENTA reference build)
  if (o.ink) inner += `<svg class="ink pos-${o.inkPos}" viewBox="${o.ink.v}" preserveAspectRatio="xMinYMid meet" role="img" aria-label="${esc(o.alt || '')}">${o.ink.d.map(d => `<path d="${d}"/>`).join('')}</svg>`;
  if (o.pen) { const g = c => `<g class="${c}">${o.pen.d.map(d => `<path d="${d}"/>`).join('')}</g>`; inner += `<svg class="pen" viewBox="${o.pen.v}" preserveAspectRatio="xMidYMid meet" style="--neon:${TM().col};--tube:rgb(${penTube()})" aria-hidden="true">${g('pen-glow2')}${g('pen-glow')}${g('pen-core')}${g('pen-hi')}</svg>`; }
  if (o.html) inner += o.html;
  if (o.vid) inner += `<video class="ib" src="${esc(o.vid)}" poster="${esc(o.ext ? o.ext.src : '')}" muted autoplay loop playsinline preload="auto" aria-hidden="true" style="object-fit:cover"></video>`;   /* 영상 배경 (Figma VIDEO 채우기) */
  else if (o.ext) inner += `<img class="ib" src="${esc(o.ext.src)}" alt="" style="object-fit:${o.ext.fit}${o.ext.pos ? ';object-position:' + o.ext.pos : ''}${o.ext.white ? ';filter:brightness(0) invert(1)' : ''}">`;
  else if (o.raw) inner += `<img class="ib" src="${o.raw.src}" alt="" style="inset:auto;left:${o.raw.x}px;top:${o.raw.y}px;width:${o.raw.w}px;height:${o.raw.h}px">`;
  else if (o.layers) inner += o.layers.map(L => { let st = ''; if (L.m === 'CROP' && L.it) { const [[a, , tx], [, d, ty]] = L.it; const w = o.w / a, h = o.h / d; st = `inset:auto;left:${-tx * w}px;top:${-ty * h}px;width:${w}px;height:${h}px;`; } else st = `object-fit:${L.m === 'FIT' ? 'contain' : 'cover'};`; return `<div class="ib" style="overflow:hidden;${L.op != null && L.op < 1 ? 'opacity:' + L.op + ';' : ''}${o.r ? 'border-radius:' + o.r + 'px' : ''}"><img class="ib" src="${src(L.k)}" alt="" style="${st}"></div>`; }).join('');
  else if (o.img) {
    let st = '';
    if (o.im === 'CROP' && o.it) { const [[a, , tx], [, d, ty]] = o.it; const w = o.w / a, h = o.h / d; st = `inset:auto;left:${-tx * w}px;top:${-ty * h}px;width:${w}px;height:${h}px;`; }
    else st = `object-fit:${o.im === 'FIT' ? 'contain' : 'cover'};`;
    inner += `<div class="ib" style="overflow:hidden;${o.r ? 'border-radius:' + o.r + 'px' : ''}"><img class="ib" src="${src(o.img)}" alt="" style="${st}"></div>`;
  }
  const ncl = o.clip ? [Math.max(cl[0], X), Math.max(cl[1], Y), Math.min(cl[2], X + o.w), Math.min(cl[3], Y + o.h)] : cl;
  if (o.k) inner += o.k.map(k => node(k, X, Y, ncl)).join('');
  return `<div class="n" data-n="${esc(o.n)}"${goAttr(o)} style="${style(o)}">${inner}</div>`;
}
function render(key, push) {
  $('phone').classList.remove('matchon');   // any 팀 screen closes the 경기 tab layer
  if (!data[KEYS[key].id]) return;
  if (push && cur) hist.push([cur, S.pi, S.goods]);
  cur = key;
  const sc = JSON.parse(JSON.stringify(data[KEYS[key].id]));
  applyData(sc, key); fixChevrons(sc); fixLogos(sc); fixButtons(sc);
  let H = sc.h;
  const top = [], bot = [], body = [];
  for (const k of sc.k) { if (FIXED_TOP.includes(k.n)) top.push(k); else if (FIXED_BOT.includes(k.n)) bot.push(k); else body.push(k); }
  const pg = $('page');
  pg.style.height = H + 'px'; pg.style.background = sc.bg || '#0c0c0c';
  const SC = [0, 0, 430, H];
  const useCar = CAR[key] && !(S.fav === 'NONE' && (key === 'tm' || key === 'tmb'));
  /* 12-24 코멘트 '넘길 때 동영상이 멈칫': 다시 그릴 때 기존 배경 <video>를 떼어 두었다가 같은 영상이면 새 자리에 그대로 다시 끼워 넣음 → 재생이 끊기거나 처음으로 돌아가지 않음 */
  const keepVid = document.querySelector('#phone video.ib'); if (keepVid) { keepVid.style.visibility = 'hidden'; $('fixed').appendChild(keepVid); }   /* 문서 밖으로 빼지 않아야 재생이 한 프레임도 안 멈춤 */
  pg.innerHTML = body.filter(k => !(useCar && (k.n === 'Group 17' || k.n === 'pager'))).map(k => node(k, 0, 0, SC)).join('') + (useCar ? carousel(key) : '');
  const fx = [];
  if (top.length) fx.push(`<div class="n fixtop" style="left:0;top:0;width:430px;height:${key === 'tm' || key === 'tmb' ? 100 : 56}px"></div>`);   // 상단바는 앱 공통 부품
  for (const k of bot.filter(k => k.n !== 'Tab Bar' && k.n !== 'Home Indicator')) { const fromBottom = H - (k.y + k.h); const c = Object.assign({}, k, { y: VH() - fromBottom - k.h }); if (k.n === 'Tab Bar' && !c.bg) c.bg = '#0c0c0c'; fx.push(node(c, 0, 0, [0, 0, 430, VH()])); }
  $('fixed').innerHTML = fx.join('');
  $('scroll').scrollTop = 0; $('phone').classList.remove('scrolled', 'pastphoto'); $('phone').style.setProperty('--hb', 0);
  // goods detail: the top bar sits on the light product photo with dark icons; once the photo scrolls away
  // the bar turns solid dark and the icons switch to light so they stay visible
  $('phone').classList.toggle('gdk', GDK.includes(key)); $('phone').classList.toggle('herotop', isPT(key) || body.some(k => k.n === 'Hero / 선수 프로필'));
  if (GDK.includes(key)) {
    const darkPhoto = key === 'gdu';   // 발매 예정 always shows a dark teaser stage; other goods photos are light
    const blob = s => URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
    document.querySelectorAll('#fixed .fixtop [data-svg]').forEach(d => { const a = assets[d.dataset.svg]; if (!a || !a.s || !/#0C0C0C|#F5F5F5/i.test(a.s)) return;
      const img = d.querySelector('img');
      img.dataset.dark = a.dk || (a.dk = blob(a.s.replace(/#F5F5F5/gi, '#0C0C0C')));
      img.dataset.light = a.lt || (a.lt = blob(a.s.replace(/#0C0C0C/gi, '#F5F5F5')));
      img.src = darkPhoto ? img.dataset.light : img.dataset.dark; if (darkPhoto) img.dataset.dark = img.dataset.light; });
  }
  for (const [s, n, go, within] of HOT) {
    if (s !== key && s !== '*') continue;
    document.querySelectorAll(`#phone [data-n="${CSS.escape(n)}"]`).forEach(el => {
      if (within && !el.closest(`[data-n="${CSS.escape(within)}"]`)) return;
      if (el.closest('[data-go]')) return;
      el.dataset.go = go;
    });
  }
  const nav = document.querySelector('#phone [data-n="Section navigation bar"]');
  if (nav && TABS[key]) nav.dataset.go = 'tabs';
  /* 12-24 '탭마다 높이가 달라서 튕김': 선수 상세 섹션 네비를 상단바 아래에 고정(sticky)하고, 모든 탭의 최소 높이를 '네비가 고정되는 위치 + 화면 높이'로 맞춤
     → 짧은 탭으로 바꿔도 스크롤이 위로 끌려 올라가지 않음 */
  S.navPin = null;
  if (nav && isPT(key)) { const fx = document.querySelector('#fixed .fixtop'), th = fx ? fx.offsetHeight : 100, P = nav.offsetTop - th;
    const cv = document.createElement('i'); cv.style.cssText = 'position:absolute;left:0;right:0;top:-60px;height:60px;background:#0c0c0c;display:none;pointer-events:none'; nav.style.overflow = 'visible'; nav.prepend(cv);
    S.navPin = { el: nav, P, cv }; nav.style.zIndex = 6; nav.style.willChange = 'transform';
    const need = P + VH(); if (pg.offsetHeight < need) pg.style.height = need + 'px'; }
  const tab = document.querySelector('#phone [data-n="Tab Bar"]'); if (tab) tab.dataset.go = 'tabbar';
  if (CAR[key] && $('track')) initCar(key);
  /* 12-24 '반영해' (경기 탭 하단 탭바와 같게): 배경 #19161A · 윗선 없음 · 비활성 #6E6870 · 활성 = Text/Main #F5F5F5 · 홈 인디케이터 없음 */
  document.querySelectorAll('#phone [data-n="Tab Bar"]').forEach(tb => { tb.style.background = '#19161a'; tb.style.boxShadow = 'none';
    [...tb.children].forEach(tab => { const sp = tab.querySelector('p.t span'), on = sp && /245,\s*245,\s*245/.test(sp.style.color), ic = tab.querySelector('[data-svg]'), im = ic && ic.querySelector('img');
      if (sp) sp.style.color = on ? '#f5f5f5' : '#6e6870';   /* 12-24: 선택 탭 = 컬러 시스템 Text/Main #F5F5F5 */
      if (im && !on) im.style.filter = 'brightness(0.69)'; }); });
  document.querySelectorAll('#phone [data-n="Home Indicator"]').forEach(e => { e.style.display = 'none'; });
  if (keepVid) { const nv = document.querySelector('#phone video.ib'); if (nv && nv.getAttribute('src') === keepVid.getAttribute('src')) { keepVid.className = nv.className; keepVid.setAttribute('style', nv.getAttribute('style') || ''); nv.replaceWith(keepVid); } else keepVid.remove(); }
  /* 배경 영상: innerHTML로 만든 <video>는 muted 속성이 속성값으로만 들어가 일부 브라우저(크롬·사파리)에서 자동재생이 막힘 → 속성으로 직접 켜고 재생 */
  document.querySelectorAll('#phone video.ib').forEach(v => { v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    const go = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (v.readyState >= 2) go(); else v.addEventListener('canplay', go, { once: true });
    if (!v._lp) { v._lp = 1; v.addEventListener('ended', () => { v.currentTime = 0; go(); }); } });
  if ($('ncTrack')) { initNc(); const at = S.ncAnim; S.ncAnim = null;
    if (at) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(`#ncTrack .ncf[data-t="${at}"]`).forEach(f => { f.classList.toggle('on', S.pv === at); if (S.pv === at) penWrite(f); })));
    else document.querySelectorAll('#ncTrack .ncf.on').forEach(f => penWrite(f)); }
  if (key === 'ti') initTrophy();
  document.querySelectorAll('#list button').forEach(b => b.toggleAttribute('aria-current', b.dataset.k === key));
  document.querySelectorAll('#teams button').forEach(b => b.toggleAttribute('aria-current', b.dataset.t === S.fav));
  { const fill = hex2rgb(TH().col), acc = accentOf(TH().col), ink = cRatio(fill, [255, 255, 255]) >= 3 ? '#fff' : '#111';
    const bs = document.body.style; bs.setProperty('--accf', `rgb(${fill.join(',')})`); bs.setProperty('--acc', `rgb(${acc.join(',')})`); bs.setProperty('--acci', ink);
    const tmEl = $('tmode'); if (tmEl) tmEl.innerHTML = `${S.fav === 'NONE' ? '<i class="nodot" aria-hidden="true"></i>' : `<img src="${logoSrc(S.fav)}" alt="">`}<span><b>${esc(TH().store)}</b>${S.fav === 'NONE' ? '기본 테마(Main/button 보라)로 보여요' : (S.fav === 'T1' ? '기본 응원 팀 · ' : '응원 팀 · ') + '앱 전체 색이 이 팀 컬러예요'}${S.team !== S.fav ? ` (지금 ${esc(TM().ko)} 화면 보는 중)` : ''}</span>`; }
  $('phone').style.setProperty('--tc', TH().col); { let c = hex2rgb(TH().col); for (let i = 0; i < 20 && cRatio(c, [255, 255, 255]) < 3; i++) c = c.map(v => Math.round(v * 0.88)); $('phone').style.setProperty('--tcd', `rgb(${c})`); }
  $('phone').classList.toggle('sub', key !== 'tm' && key !== 'tmb'); tell();
}

// ---------- player card carousel (Team Main) ----------
const CAR = { tm: { flipped: false }, tmb: { flipped: true } };
let carIdx = 2, carFlip = false;
function cardFront(p) {
  const t = JSON.parse(JSON.stringify(data['1520:28939'].k.find(k => k.n === 'Group 17').k.find(k => k.n === 'Player Card')));
  t.x = 0; t.y = 0; delete t.sh;
  t.k = t.k.filter(o => o.n !== 'watermark');   /* 12-24 코멘트 '글자 빼줘': 선수 사진 뒤 팀 이름 워터마크 제거 */
  walk(t, o => {
    if (o.t === 'text' && o.n === 'FAKER') setT(o, p.up);
    if (o.t === 'text' && o.n === 'MID') setT(o, p.pos);
    if (o.t === 'text' && o.n === 'watermark') setT(o, TM().code);
    if (o.bg) o.bg = recol(o.bg);
    if (o.n && o.n.startsWith('Player/')) photoInto(o, p);
  });
  fixChevrons(t);
  return node(t, 0, 0, [0, 0, 220, 310]);
}
function cardBack(p) {
  const t = JSON.parse(JSON.stringify(data['1607:1283'].k.find(k => k.n === 'Group 17').k.find(k => k.n.includes('T1 FAKER'))));
  t.x = 0; t.y = 0; delete t.sh;
  walk(t, o => {
    if (o.t === 'text' && o.n === 'MID') { o.seg.forEach(g => { g.col = 'rgb(111,111,111)'; g.fw = 600; }); setT(o, p.pos); }   /* Figma 1607:1474: Text/Sub2 #6F6F6F · H3 Pretendard SemiBold 30 */
    if (o.bg) o.bg = recol(o.bg);
    if (o.n === 'image 217') { delete o.img; delete o.layers; const sp = SIG[p.nick.toLowerCase()];
      if (sp) o.pen = sp; else { o.sig = p.nick[0].toUpperCase() + p.nick.slice(1).toLowerCase(); o.sigFs = Math.min(64, Math.round(300 / o.sig.length)); } }
  });
  t.bg = '#0c0c0c';   /* 뒷면 배경: 팀 테마 미리보기 카드 뒷면과 같은 #0C0C0C */
  fixChevrons(t);
  return node(t, 0, 0, [0, 0, 220, 310]);
}
// infinite card loop: 2 clones on each side ([3,4 | 0 1 2 3 4 | 0,1]); after a swipe settles on a clone it silently jumps to the real card
const LOOP = [3, 4, 0, 1, 2, 3, 4, 0, 1], OFF = 2;
let carSlot = OFF + 2;
function carousel(key) {
  carIdx = S.pi; carSlot = OFF + carIdx; carFlip = CAR[key].flipped;
  const cards = POS.map((_, i) => P(i));
  const items = LOOP.map((i, s) => { const p = cards[i]; return `<div class="ci" data-i="${i}" data-s="${s}"><div class="cf${s === carSlot && carFlip ? ' on' : ''}"><div class="face">${cardFront(p)}</div><div class="face back">${cardBack(p)}</div></div></div>`; }).join('');
  return `<div class="car" id="car" style="top:348px"><div class="track" id="track">${items}</div></div>
    <div class="dots" id="dots" style="top:694px">${POS.map((p, i) => `<i class="${i === carIdx ? 'on' : ''}"></i>`).join('')}</div>`;
}
function initCar() {
  const tr = $('track'), its = [...tr.children];
  if (carFlip) requestAnimationFrame(() => penWrite(document.querySelector(`.ci[data-s="${carSlot}"] .cf`)));
  const SP = 224.6;
  const jump = s => { tr.style.scrollSnapType = 'none'; tr.scrollLeft = s * SP; void tr.offsetWidth; tr.style.scrollSnapType = ''; };
  const upd = () => {
    if (!tr.isConnected) return; // screen already changed: a late scroll frame must not overwrite the chosen player
    const c = tr.scrollLeft + 215;
    its.forEach((el, s) => { const d = Math.min(1, Math.abs(105 + s * SP + 110 - c) / SP); el.style.transform = `scale(${1 - 0.14 * d})`; el.style.filter = `brightness(${1 - 0.28 * d})`; el.style.zIndex = d < .5 ? 2 : 1; });
    const s = Math.max(0, Math.min(LOOP.length - 1, Math.round(tr.scrollLeft / SP)));
    if (s !== carSlot) { carSlot = s; carIdx = LOOP[s]; S.pi = carIdx; if (carFlip) setFlip(true); }   /* 12-24 코멘트 '여기 계속 나오게 해줘': 뒷면으로 뒤집은 상태면 넘겨도 다음 카드도 뒷면(사인)으로 계속 보임 */
    [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i === carIdx));
  };
  let settle = 0;
  const normalize = () => { if (down || !tr.isConnected) return; const s = Math.round(tr.scrollLeft / SP); if (Math.abs(tr.scrollLeft - s * SP) > 2) return;
    if (s < OFF) jump(s + 5); else if (s >= OFF + 5) jump(s - 5); upd(); };
  let raf = 0; tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); clearTimeout(settle); settle = setTimeout(normalize, 140); });
  jump(carSlot); upd();
  let down = null, moved = false, downT = null;
  tr.addEventListener('pointerdown', e => { downT = e.target; moved = false; if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: tr.scrollLeft, id: e.pointerId }; });
  tr.addEventListener('pointermove', e => { if (!down) return; const sc = $('phone').getBoundingClientRect().width / 430; const dx = (e.clientX - down.x) / sc;
    if (!moved && Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); try { tr.setPointerCapture(down.id); } catch (_) {} }
    if (moved) tr.scrollLeft = down.s - dx; });
  const up = e => { if (!down) return; const sc = $('phone').getBoundingClientRect().width / 430; const dx = (e.clientX - down.x) / sc; const wasMoved = moved, startS = down.s; down = null; tr.classList.remove('drag');
    if (!wasMoved) return;
    const st = Math.round(startS / SP); let s = Math.abs(dx) > 30 ? st + (dx < 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(dx) / SP)) : Math.round(tr.scrollLeft / SP);
    s = Math.max(0, Math.min(LOOP.length - 1, s)); tr.scrollTo({ left: s * SP, behavior: 'smooth' }); };
  tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
  tr.addEventListener('click', e => {
    e.stopPropagation();
    if (moved) { moved = false; return; }
    const tg = (downT && tr.contains(downT)) ? downT : e.target; downT = null;
    const ci = tg.closest('.ci'); if (!ci) return; const s = +ci.dataset.s, i = +ci.dataset.i;
    if (s !== carSlot) { tr.scrollTo({ left: s * SP, behavior: 'smooth' }); return; }
    if (carFlip && tg.closest('.face.back [data-n="더보기"]')) { go('player:' + i); return; }
    setFlip(!carFlip);
  });
}
function setFlip(v) { carFlip = v; document.querySelectorAll('.ci .cf').forEach(f => f.classList.remove('on')); const f = document.querySelector(`.ci[data-s="${carSlot}"] .cf`); if (f && v) { f.classList.add('on'); penWrite(f); } }
// neon tube colour for a light card: the viewed team's colour, darkened until it reads on white (≥ 3:1)
function penTube() { return hex2rgb(TM().col); }   // 어두운(#0C0C0C) 뒷면이라 팀 컬러 그대로
// write the signature on the visible card back: total 1.25s after a 0.45s beat, each stroke timed by its length
/* 팀 미선택 카드 뒷면 문구: 선수 카드 사인과 같은 네온 펜 획(한 획씩 써지는 svg) */
const NCPEN = {"T1":{"v":"0 0 3020 565","d":["M124 208 L81 187 L60 145 L60 124 L81 81 L124 60 L145 60 L187 81 L208 124 L208 187 L187 505","M399 60 L187 505","M399 60 L356 505","M653 60 L610 81 L547 145 L483 229 L420 356 L356 505","M632 462 L674 441 L695 420 L716 378 L716 335 L695 314 L674 314 L632 335 L610 378 L610 441 L632 483 L674 505 L716 505 L759 483 L780 462 L822 399","M1351 378 L1330 335 L1288 314 L1245 314 L1203 335 L1182 356 L1161 399 L1161 441 L1182 483 L1224 505 L1267 505 L1309 483 L1330 441 L1372 314 L1351 420 L1351 483 L1372 505 L1394 505 L1436 483 L1457 462 L1499 399","M1499 399 L1542 335 L1563 293 L1563 335 L1626 335 L1648 356 L1648 399 L1626 462 L1626 483 L1648 505 L1669 505 L1711 483 L1732 462 L1775 399","M1796 462 L1838 441 L1859 420 L1880 378 L1880 335 L1859 314 L1838 314 L1796 335 L1775 378 L1775 441 L1796 483 L1838 505 L1880 505 L1923 483 L1944 462 L1986 399","M2537 187 L2494 187 L2452 166 L2431 124 L2452 81 L2515 60 L2579 60 L2664 81 L2727 81 L2769 60","M2664 81 L2621 229 L2579 356 L2537 441 L2494 483 L2452 505 L2410 505 L2367 483 L2346 441 L2346 399 L2367 378 L2410 378 L2452 399","M2854 145 L2896 124 L2960 60 L2960 505"]},"GEN":{"v":"0 0 3020 693","d":["M216 164 L182 164 L147 147 L129 112 L147 77 L199 60 L251 60 L320 77 L373 77 L407 60","M320 77 L286 199 L251 303 L216 373 L182 407 L147 425 L112 425 L77 407 L60 373 L60 338 L77 320 L112 320 L147 338","M425 182 L425 199 L442 199 L442 182 L425 182","M373 338 L407 268 L373 373 L373 407 L390 425 L407 425 L442 407 L459 390 L494 338","M650 320 L633 286 L598 268 L564 268 L529 286 L511 303 L494 338 L494 373 L511 407 L546 425 L581 425 L616 407 L633 390","M668 268 L633 390 L564 581 L546 616 L511 633 L494 616 L494 581 L511 529 L564 477 L616 442 L650 425 L703 390 L755 338","M772 390 L807 373 L824 355 L841 320 L841 286 L824 268 L807 268 L772 286 L755 320 L755 373 L772 407 L807 425 L841 425 L876 407 L894 390 L928 338","M928 338 L963 286 L980 251 L980 286 L1032 286 L1050 303 L1050 338 L1032 390 L1032 407 L1050 425 L1067 425 L1102 407 L1119 390 L1154 338","M1519 182 L1484 164 L1467 129 L1467 112 L1484 77 L1519 60 L1536 60 L1571 77 L1588 112 L1588 147 L1571 234 L1553 303 L1519 425","M1553 303 L1606 164 L1640 95 L1658 77 L1692 60 L1727 60 L1762 77 L1779 112 L1779 147 L1762 234 L1727 355 L1727 407 L1744 425 L1762 425 L1797 407 L1814 390 L1849 338","M2005 320 L1988 286 L1953 268 L1918 268 L1883 286 L1866 303 L1849 338 L1849 373 L1866 407 L1901 425 L1935 425 L1970 407 L1988 373 L2022 268 L2005 355 L2005 407 L2022 425 L2040 425 L2074 407 L2092 390 L2126 338","M2126 338 L2161 286 L2196 216","M2248 60 L2144 373 L2144 407 L2161 425 L2196 425 L2231 407 L2248 390 L2283 338","M2144 199 L2265 199","M2335 182 L2335 199 L2352 199 L2352 182 L2335 182","M2283 338 L2317 268 L2283 373 L2283 407 L2300 425 L2317 425 L2352 407 L2370 390 L2404 338","M2509 268 L2474 268 L2439 286 L2422 303 L2404 338 L2404 373 L2422 407 L2456 425 L2491 425 L2526 407 L2543 390 L2561 355 L2561 320 L2543 286 L2509 268 L2491 286 L2491 320 L2509 355 L2543 373 L2595 373 L2630 355 L2647 338","M2647 338 L2682 286 L2717 268 L2734 286 L2734 303 L2717 373 L2700 425","M2717 373 L2734 338 L2769 286 L2804 268 L2838 268 L2856 286 L2856 320 L2838 373 L2838 407 L2856 425 L2873 425 L2908 407 L2925 390 L2960 338"]},"DK":{"v":"0 0 3020 683","d":["M231 94 L248 111 L248 162 L231 231 L214 282 L196 316 L162 367 L128 401 L94 418 L77 418 L60 401 L60 350 L77 265 L94 214 L111 179 L145 128 L179 94 L214 77 L265 60 L316 60 L350 77 L367 111 L367 145 L350 179 L333 196 L299 214 L248 231","M231 231 L248 231 L299 248 L316 265 L333 299 L333 350 L316 384 L299 401 L265 418 L214 418 L179 401 L162 367","M401 333 L435 265 L401 367 L401 401 L418 418 L452 418 L486 401 L521 367 L555 316","M572 265 L538 367 L538 401 L555 418 L572 418 L606 401 L623 384 L657 333","M708 179 L708 196 L725 196 L725 179 L708 179","M657 333 L691 265 L657 367 L657 401 L674 418 L691 418 L725 401 L742 384 L776 333","M776 333 L811 282 L862 196 L879 162 L896 111 L896 77 L879 60 L845 77 L828 111 L811 179 L794 299 L794 401 L811 418 L828 418 L862 401 L879 384 L913 333","M913 333 L947 282 L981 214","M1032 60 L930 367 L930 401 L947 418 L981 418 L1015 401 L1032 384 L1066 333","M930 196 L1049 196","M1339 333 L1374 282 L1408 214","M1459 60 L1356 367 L1356 401 L1374 418 L1408 418 L1442 401 L1459 384 L1493 333","M1356 196 L1476 196","M1595 265 L1561 265 L1527 282 L1510 299 L1493 333 L1493 367 L1510 401 L1544 418 L1578 418 L1612 401 L1629 384 L1646 350 L1646 316 L1629 282 L1595 265 L1578 282 L1578 316 L1595 350 L1629 367 L1681 367 L1715 350 L1732 333","M2226 60 L2192 77 L2175 111 L2158 179 L2141 282 L2124 333 L2107 367 L2073 401 L2039 418 L2005 418 L1988 401 L1988 367 L2005 350 L2039 350 L2073 367 L2107 401 L2158 418 L2209 418 L2261 401 L2295 367 L2329 299 L2346 214 L2346 145 L2329 94 L2312 77 L2278 60 L2226 60 L2192 94 L2192 128 L2209 179 L2244 231 L2278 265 L2329 299 L2363 316","M2414 384 L2448 367 L2465 350 L2482 316 L2482 282 L2465 265 L2448 265 L2414 282 L2397 316 L2397 367 L2414 401 L2448 418 L2482 418 L2516 401 L2534 384 L2568 333","M2568 333 L2636 248 L2670 196 L2687 162 L2704 111 L2704 77 L2687 60 L2653 77 L2636 111 L2602 248 L2551 401 L2499 521 L2482 572 L2482 606 L2499 623 L2534 606 L2551 555 L2568 401 L2585 418 L2619 418 L2653 401 L2670 384 L2704 333","M2704 333 L2738 265 L2704 367 L2704 401 L2721 418 L2755 418 L2789 401 L2824 367 L2858 316","M2875 265 L2772 572 L2755 606 L2721 623 L2704 606 L2704 572 L2721 521 L2772 469 L2824 435 L2858 418 L2909 384 L2960 333"]}};
function ncPen(t) {   /* 12-24 코멘트 '그냥 팀 슬로건으로': T1도 Gen.G·DK처럼 팀 슬로건(We are T1)을 같은 흰 펜 스타일로 */
  const p = NCPEN[t]; if (!p) return ''; const c = hex2rgb(TEAMS[t].col); const g = k => `<g class="${k}">${p.d.map(d => `<path d="${d}"/>`).join('')}</g>`; return `<svg class="pen" viewBox="${p.v}" preserveAspectRatio="xMidYMid meet" style="--neon:${TEAMS[t].col};--tube:rgb(${c})" aria-hidden="true">${g('pen-glow2')}${g('pen-glow')}${g('pen-core')}${g('pen-hi')}</svg>`; }
function penWrite(root) {
  (root || document).querySelectorAll('.face.back svg.pen, .face.back .sig, .ncd.back svg.pen, .ncd.back img.ncsig').forEach(sv => {
    sv.classList.remove('go');
    if (sv.tagName.toLowerCase() === 'svg' && !sv.dataset.len) {
      const L = [...sv.querySelectorAll('.pen-core path')].map(p => Math.ceil(p.getTotalLength()) + 2), tot = L.reduce((a, b) => a + b, 0) || 1; let at = 0.45;
      const st = L.map(l => { const d = 1.25 * l / tot, s = `--len:${l};animation-delay:${at.toFixed(3)}s;animation-duration:${d.toFixed(3)}s`; at += d; return s; });
      sv.querySelectorAll('g').forEach(g => [...g.children].forEach((p, i) => p.setAttribute('style', st[i])));
      sv.dataset.len = 1;
    }
    void sv.getBoundingClientRect(); sv.classList.add('go');
    /* 다 써지면(0.45s + 1.25s) 흰 빛 번짐 */
    clearTimeout(sv._lt); sv.classList.remove('lit');
    sv._lt = setTimeout(() => { if (sv.isConnected) sv.classList.add('lit'); }, 1700);
  });
}

// ---------- 트로피 전시관: tap a side trophy or swipe sideways to switch LCK · 월드 챔피언십 · MSI ----------
const TRO = [ // order left → right as in Figma: LCK cup, Summoner's Cup, MSI
  { n: 'image 237', name: 'LCK', word: 'LCK', ar: 51 / 80, key: 'lck', note: () => (TROPHY[S.team] || {}).lckNote },
  { n: 'image 236', name: '월드 챔피언십', word: 'WORLDS', ar: 81 / 139, key: 'worlds', note: () => TM().worldsNote },
  { n: 'image 238', name: 'MSI', word: 'MSI', ar: 36 / 80, key: 'msi', note: () => '' }];
const SLOT = { c: { cx: 195, y: 22, h: 139, op: 1 }, l: { cx: 83.5, y: 61, h: 80, op: 0.3 }, r: { cx: 313, y: 61, h: 80, op: 0.3 } };
function fmtYears(list) { const out = []; list.forEach(y => { const last = out[out.length - 1]; if (last && last.y === y) last.n++; else out.push({ y, n: 1 }); }); return out.map(o => o.n > 1 ? `${o.y}×${o.n}` : o.y).join('   '); }
// 트로피 진열장 slide: the outgoing cup/word/caption slides out while the next set slides in from the swipe side; arrows stay put
const TRO_PARTS = '[data-n="label"],[data-n="trophy"],[data-n="title"],[data-n="year"]';
const TRO_EASE = 'cubic-bezier(.22,.8,.24,1)';
function slideTrophy(dir, from) {   // dir +1 = next (content moves left), from = current drag offset in px
  const box0 = document.querySelector('#phone [data-n="트로피 전시"]');
  const old = box0 ? [...box0.querySelectorAll(TRO_PARTS)].map(e => { const c = e.cloneNode(true); c.removeAttribute('data-n'); c.style.transform = `translateX(${from}px)`; c.style.pointerEvents = 'none'; return c; }) : [];
  S.trophy = ((S.trophy == null ? 1 : S.trophy) + dir + 3) % 3;
  const sc = $('scroll'), y = sc.scrollTop; render(cur, false); sc.scrollTop = y; sc.dispatchEvent(new Event('scroll'));
  const box = document.querySelector('#phone [data-n="트로피 전시"]'); if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const D = 140, T = 420;
  old.forEach(c => { box.appendChild(c); c.animate([{ transform: `translateX(${from}px)`, opacity: Math.max(0, 1 - Math.abs(from) / 160) }, { transform: `translateX(${-dir * D}px)`, opacity: 0 }], { duration: T * 0.8, easing: TRO_EASE, fill: 'forwards' }).onfinish = () => c.remove(); });
  box.querySelectorAll(TRO_PARTS).forEach((e, k) => e.animate([{ transform: `translateX(${dir * D}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
    { duration: T, easing: TRO_EASE, fill: 'backwards' }));
}
function initTrophy() {   // drag follows the finger; release past 50px (or a quick flick) switches, otherwise it springs back
  const box = document.querySelector('#phone [data-n="트로피 전시"]'); if (!box) return;
  box.querySelectorAll('img').forEach(im => im.draggable = false); box.addEventListener('dragstart', e => e.preventDefault());
  let sx = null, sy = null, st = 0, dx = 0, lock = null;
  const parts = () => [...box.querySelectorAll(TRO_PARTS)];
  const k = () => $('phone').getBoundingClientRect().width / 430;
  box.addEventListener('pointerdown', e => { if (e.target.closest('[data-go]')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); dx = 0; lock = null; });
  box.addEventListener('pointermove', e => { if (sx == null) return; const ddx = (e.clientX - sx) / k(), ddy = (e.clientY - sy) / k();
    if (!lock && Math.hypot(ddx, ddy) > 6) { lock = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y'; if (lock === 'x') box.setPointerCapture(e.pointerId); }
    if (lock !== 'x') return; dx = ddx * 0.6; parts().forEach(p => { p.style.transform = `translateX(${dx}px)`; p.style.opacity = Math.max(0.2, 1 - Math.abs(dx) / 200); }); });
  const end = () => { if (sx == null) return; sx = null; if (lock !== 'x') return;
    const fast = Math.abs(dx) > 20 && performance.now() - st < 250;
    if (Math.abs(dx) > 50 || fast) { go('tro:' + (dx < 0 ? 1 : -1), { troFrom: dx }); return; }
    parts().forEach(p => { const a = p.animate([{ transform: p.style.transform, opacity: p.style.opacity }, { transform: 'translateX(0)', opacity: 1 }], { duration: 260, easing: TRO_EASE }); p.style.transform = ''; p.style.opacity = ''; }); };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) { e.preventDefault(); if (box._wl) return; box._wl = 1; setTimeout(() => box._wl = 0, 500); go('tro:' + (e.deltaX > 0 ? 1 : -1)); } }, { passive: false });
  box.style.touchAction = 'pan-y';
}
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1600); }
// ---------- navigation: one fixed back path per screen ----------
// 팀 메인(tm) is the root. 로스터/소개/굿즈 → 팀 메인. 선수 상세 → the screen that opened it (팀 메인 or 로스터).
// 굿즈 상세 → the screen that opened it (팀 메인 or 굿즈). Switching tabs, players or 배송 펼치기/접기 never adds a back step.
const SCR = {};
function nav(key, restore) {
  if (cur) SCR[cur] = $('scroll').scrollTop;
  render(key, false);
  if (restore && SCR[key] != null) $('scroll').scrollTop = SCR[key];
}
const goodsKey = g => !g ? 'gd' : g.st === 'soldout' ? 'gds' : g.st === 'upcoming' ? 'gdu' : 'gd';
function parentOf(k) {
  if (S.exit) return 'exit';
  if (k === 'tm' || k === 'tmb') return null;
  if (TT.includes(k)) return 'tm';
  if (isPT(k)) return S.pFrom || 'tm';
  if (GDK.includes(k)) return S.gFrom || 'tg';
  return 'tm';
}
function go(t, ev, el) {
  if (t === 'back' && S.backToMatch && isPT(cur)) { S.backToMatch = 0; $('phone').classList.add('matchon'); cur = 'match'; return; }   // 경기 탭에서 연 선수 상세 → 경기 탭으로
  if (t === 'back') { const p = parentOf(cur); if (p === 'exit') { S.exit = 0; tellApp({ exit: 1 }); return; } if (!p) { toast('팀 메인이 첫 화면이에요'); return; }
    if (p === 'tm' && TT.includes(cur) && S.backTeam) { const bt = S.backTeam; S.backTeam = null; if (bt !== S.team) { S.team = bt; S.goods = null; } }
    nav(p, true); return; }
  if (t.startsWith('app:')) { tellApp({ to: t.slice(4) }); return; }
  if (t.startsWith('toast:')) { toast(t.slice(6)); return; }
  if (t.startsWith('fav:')) { S.team = S.fav = t.slice(4); S.backTeam = null; S.nc = 0; S.pv = null; render('tm', false); tellApp({ fav: S.fav.toLowerCase() }); toast(TEAMS[S.team].ko + ' 테마로 바꿨어요'); return; }
  if (t.startsWith('mopen:')) { const from = cur; openMatch(t.slice(6), 1); S.matchFrom = from; return; }
  if (t.startsWith('mpast:')) { const [, code, j] = t.split(':'); const from = cur; const row = ((RS().matches || {}).recent || {})[code] && RS().matches.recent[code][+j]; openMatch(row ? `match-past-${code}-d${row[0].replace('.', '')}` : `match-past-${code}-${j}`, 1); S.matchFrom = from; return; }
  if (t.startsWith('alert:')) { const [k, onM, offM] = t.slice(6).split('|'); ALERTS[k] = !ALERTS[k]; const sc = $('scroll'), y = sc.scrollTop; render(cur, false); sc.scrollTop = y; sc.dispatchEvent(new Event('scroll')); toast(ALERTS[k] ? onM : offM); return; }
  if (t.startsWith('tro:')) { slideTrophy(+t.slice(4), ev && ev.troFrom || 0); return; }
  if (t === 'pgmore') { S.pgMore = !S.pgMore; const y = $('scroll').scrollTop; render(cur, false); $('scroll').scrollTop = y; $('scroll').dispatchEvent(new Event('scroll')); return; }
  if (t === 'stand') { S.standOpen = !S.standOpen; const y = $('scroll').scrollTop; render(cur, false); $('scroll').scrollTop = y; return; }
  if (t.startsWith('team:')) { const k = t.slice(5); if (k === S.team) { S.pFrom = S.gFrom = null; nav('tr'); $('scroll').scrollTop = 0; return; }
    S.backTeam = S.backTeam || S.team;   // back from that team's pages returns to the team main you came from
    S.team = k; S.goods = null; S.pFrom = S.gFrom = null; nav('tr'); $('scroll').scrollTop = 0; return; }
  if (t.startsWith('player:')) {
    const i = +t.slice(7);
    // switching player inside 선수 상세 keeps the reader where they tapped (no jump to the top)
    if (isPT(cur)) { if (i === S.pi) return; S.pi = i; const sc = $('scroll'), y = sc.scrollTop; render(cur, false); sc.scrollTop = Math.min(y, sc.scrollHeight - sc.clientHeight); sc.dispatchEvent(new Event('scroll')); return; }
    S.pFrom = cur === 'tmb' ? 'tm' : cur; S.pi = i; nav('pp'); return;
  }
  if (t.startsWith('g:')) { const g = GREG[+t.slice(2)]; if (!GDK.includes(cur)) S.gFrom = cur === 'tmb' ? 'tm' : cur; S.goods = g; nav(goodsKey(g)); return; }
  if (t === 'chip') { const row = el.parentElement, tc = (S.fav === 'T1' ? hex2rgb(TH().col) : accentOf(TH().col)).join(',');
    const fc = hex2rgb(TH().col).join(',');
    [...row.children].forEach(c => { const on = c === el; c.style.background = on ? `rgb(${fc})` : 'rgba(255,255,255,0.07)'; c.style.boxShadow = 'none';
      c.querySelectorAll('p.t span span, p.t > span').forEach(sp => { if (sp.children.length) return; sp.style.color = on ? 'rgb(255,255,255)' : 'rgb(159,159,159)'; sp.style.fontWeight = 500; }); }); return; }
  if (t === 'tabs') { const r = el.getBoundingClientRect(); const list = TABS[cur]; const x = (ev.clientX - r.left) / r.width * 430;
    let idx; if (list.length === 4) idx = Math.min(3, Math.max(0, Math.floor((x - 20) / 105))); else idx = x < 150 ? 0 : x < 280 ? 1 : 2;
    if (list[idx] === cur) return;
    // 선수 상세 tabs: stay where the reader is (same scroll offset, clamped to the new tab's length)
    if (isPT(cur) && isPT(list[idx])) { const sc = $('scroll'), y0 = sc.scrollTop, P = S.navPin ? S.navPin.P : y0; SCR[cur] = y0; render(list[idx], false); sc.scrollTop = Math.min(y0, P); sc.dispatchEvent(new Event('scroll')); return; }   /* 네비 위면 그 자리 그대로, 네비가 붙어 있으면 새 탭은 맨 위부터(네비는 같은 자리) */
    nav(list[idx]); return; }
  if (t === 'tabbar') { const r = el.getBoundingClientRect(); const i = Math.floor((ev.clientX - r.left) / r.width * 4); if (i === 1) { if (cur !== 'tm') { S.pFrom = S.gFrom = null; S.backTeam = null; nav('tm'); } else $('scroll').scrollTo({ top: 0, behavior: 'smooth' }); } else if (i === 3) openMatch('schedule'); else toast('이번 시안은 팀·경기 탭만 연결돼 있어요'); return; }
  if (t === 'gd' || t === 'gde') { const y = $('scroll').scrollTop; render(t, false); $('scroll').scrollTop = y; return; }
  nav(t);
}
$('phone').addEventListener('dragstart', e => e.preventDefault());   // 꾹 눌러 끌어도 글자·이미지가 끌려 나오지 않게
$('phone').addEventListener('selectstart', e => e.preventDefault());
$('phone').addEventListener('contextmenu', e => e.preventDefault());
$('phone').addEventListener('click', e => { const el = e.target.closest('[data-go]'); if (el) go(el.dataset.go, e, el); });
$('scroll').addEventListener('scroll', e => { const y = e.target.scrollTop, ph = $('phone'); if (S.navPin) { const d = Math.max(0, y - S.navPin.P); S.navPin.el.style.transform = d ? `translateY(${d}px)` : ''; S.navPin.el.style.background = d ? '#0c0c0c' : ''; if (S.navPin.cv) S.navPin.cv.style.display = d ? 'block' : 'none'; }   /* 고정되면 상단바 아래 반투명 구간까지 채워 뒤 내용이 비치지 않게 */ ph.classList.toggle('scrolled', y > 40); if (ph.classList.contains('herotop')) ph.style.setProperty('--hb', Math.min(1, Math.max(0, (y - 20) / 140)).toFixed(3));
  if (ph.classList.contains('gdk')) { const past = y > 374; if (past !== ph.classList.contains('pastphoto')) { ph.classList.toggle('pastphoto', past);
    document.querySelectorAll('#fixed .fixtop img[data-light]').forEach(i => { i.src = past ? i.dataset.light : i.dataset.dark; }); } } });
$('hotBtn').addEventListener('click', e => { const on = $('phone').classList.toggle('hot'); e.currentTarget.setAttribute('aria-pressed', on); });
$('backBtn').addEventListener('click', () => go('back'));
$('list').innerHTML = SCREENS.map(([g, l]) => `<h2>${g}</h2><div class="grp">` + l.map(([k, , n]) => `<button data-k="${k}">${n}</button>`).join('') + '</div>').join('');
// 경기 탭: the Penta 경기 tab runs in its own page (match.html) layered over the phone; it shares db.json and the theme
const MATCH_LIST = [['schedule', '일정'], ['rank', '순위 · 팀'], ['players', '순위 · 선수'], ['ticket', '예매'], ['match-0116b', '예정 경기 상세'], ['match-0113a', '종료 경기 상세 · T1 승리'], ['match-0110b', '종료 경기 상세 · Gen.G 승리'], ['match-0113b', '종료 경기 상세 · DK 승리'], ['match-0114b', '종료 경기 상세 · HLE 승리']];
$('list').insertAdjacentHTML('beforeend', '<h2>경기</h2><div class="grp">' + MATCH_LIST.map(([h, n]) => `<button data-m="${h}">${n}</button>`).join('') + '</div>');
const matchMode = () => ({ T1: 't1', GEN: 'gen', DK: 'dk' })[S.fav] || 'none';
function openMatch(h, fromTeam) {
  const f = $('match');
  if (!f.getAttribute('src')) f.setAttribute('src', `match.html?mode=${matchMode()}&h=${encodeURIComponent(h)}${fromTeam ? '&from=parent' : ''}`);
  else { f.contentWindow.postMessage({ penta: 'mode', mode: matchMode() }, '*'); f.contentWindow.postMessage({ penta: 'go', h, parent: fromTeam }, '*'); }
  $('phone').classList.add('matchon'); cur = 'match';
  document.querySelectorAll('#list button').forEach(b => b.toggleAttribute('aria-current', b.dataset.m === h));
}
addEventListener('message', e => { const d = e.data || {};
  if (d.penta === 'view') { MV = d; tell(); return; }
  if (d.penta === 'app') { tellApp({ to: d.to }); return; }
  if (d.penta === 'back' && S.matchFrom === 'exit') { tellApp({ exit: 1 }); return; }
  if (d.penta === 'back' && S.matchFrom) { $('phone').classList.remove('matchon'); cur = S.matchFrom; S.matchFrom = null; return; }   // 종료 경기 상세 opened from a 팀 screen: back returns there
  if (d.penta === 'player' && TEAMS[d.code]) {   // 경기 탭 선수 → 선수 상세 · 프로필 (뒤로 가면 경기 탭)
    const mf = $('phone').classList.contains('matchon'); $('phone').classList.remove('matchon'); S.team = d.code; S.pi = d.i | 0; S.pFrom = null; S.goods = null; nav('pp'); if (mf) S.backToMatch = 1; return; }
  if (d.penta === 'team') { S.pFrom = S.gFrom = null; S.backTeam = null; nav('tm'); $('scroll').scrollTop = 0; } });
// 하이라이트 carousel (경기 1안): swipe / drag sideways
{ let hd = null;
  document.addEventListener('pointerdown', e => { const c = e.target.closest('#phone [data-n="Highlight Carousel"]'); if (!c) return; hd = { c, x: e.clientX, sl: c.scrollLeft, moved: false }; });
  addEventListener('pointermove', e => { if (!hd) return; const dx = e.clientX - hd.x; if (Math.abs(dx) > 4) hd.moved = true; hd.c.scrollLeft = hd.sl - dx / (parseFloat(getComputedStyle($('phone')).transform.split(',')[0].replace('matrix(', '')) || 1); });
  addEventListener('pointerup', () => { if (!hd) return; const m = hd.moved; hd = null; if (m) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 0); } }); }
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { openMatch(b.dataset.m); return; } const k = b.dataset.k;
  if (GDK.includes(k)) { const G = teamGoods(); S.goods = S.team === 'T1' ? null : k === 'gds' ? G.find(g => g.st === 'soldout') : k === 'gdu' ? G.find(g => g.st === 'upcoming') : G[0]; S.gFrom = 'tg'; }
  if (isPT(k) && !isPT(cur)) S.pFrom = cur === 'tr' ? 'tr' : 'tm';
  nav(k); });
$('teams').innerHTML = `<button data-t="NONE" class="none" title="응원 팀 미선택 · 기본 테마"><i class="nodot" aria-hidden="true"></i><span>미선택</span></button>` + THEME_TEAMS.map(k => `<button data-t="${k}" title="${esc(TEAMS[k].store)}"><img src="${logoSrc(k)}" alt=""><span>${esc(TEAMS[k].code)}</span></button>`).join('');
$('teams').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'NONE') { S.fav = 'NONE'; } else S.team = S.fav = b.dataset.t; S.backTeam = null;
  if (GDK.includes(cur)) { const G = teamGoods(); S.goods = G.find(g => g.st === (S.goods ? S.goods.st : 'sale')) || G[0]; }
  const mo = $('phone').classList.contains('matchon');
  render(cur && cur !== 'match' ? cur : 'tm', false);
  if (mo) { $('phone').classList.add('matchon'); cur = 'match'; $('match').contentWindow.postMessage({ penta: 'mode', mode: matchMode() }, '*'); } });
addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Backspace') go('back'); });
let real = false;
$('zoomBtn').addEventListener('click', e => { real = !real; e.currentTarget.setAttribute('aria-pressed', real); fit(); });
function fit() { const ph = $('phone'); ph.style.height = VH() + 'px'; ph.style.transform = `scale(${innerWidth / 430})`; return; const avail = Math.min(innerHeight - 48, (innerWidth > 820 ? innerWidth - 280 : innerWidth) - 32); const s = real ? 1 : Math.min(1, avail / 932, ((innerWidth > 820 ? innerWidth - 280 : innerWidth) - 32) / 430); ph.style.transform = `scale(${s})`; ph.style.margin = `${-(932 * (1 - s)) / 2}px ${-(430 * (1 - s)) / 2}px`; }
addEventListener('resize', fit); fit();
Promise.all([loadData('screens.json'), loadData('assets.json'), loadData('db.json'), loadData('sig.json').catch(() => ({})), loadData('ink.json').catch(() => ({}))]).then(([s, a, db, sg, ink]) => {
  SIG = sg; INK = ink;
  data = {}; s.forEach(x => data[x.id] = x); assets = a; DB = trimToAppDay(db);
  /* 12-24 코멘트: Keria 컷아웃은 아래 39px가 비어 있고 몸이 좁아서 틈이 보임 → 7.5% 키우고 몸 중심·아랫단을 다른 선수와 맞춤 */
  if (DB.pl && DB.pl.T1_Keria) DB.pl.T1_Keria.rb = [-20, 0, 843, 668];
  const q = new URLSearchParams(location.search), h = q.get('key'); setFav(q.get('fav'));
  if (q.get('key') || q.get('exit')) S.exit = q.get('tab') === 'match' ? 0 : 1;
  const k0 = KEYS[h] ? h : 'tm';
  if (GDK.includes(k0)) { const G = teamGoods(); S.goods = S.team === 'T1' ? null : k0 === 'gds' ? G.find(g => g.st === 'soldout') : k0 === 'gdu' ? G.find(g => g.st === 'upcoming') : null; }
  const go0 = () => { render(k0, false); if (q.get('tab') === 'match') { openMatch(q.get('h') || 'schedule', q.get('exit')); if (q.get('exit')) S.matchFrom = 'exit'; } READY = 1; tell(); tellApp({ ready: 1 }); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go0, go0);
});
// ---------- 앱(src/pages/team/TeamStage.jsx)과 주고받기 ----------
// 보내기: 지금 어떤 화면인지(view) · 앱 화면으로 이동(to) · 테마 팀 바꾸기(fav) · 들어온 곳으로 나가기(exit)
// 받기: 뒤로(back) · 하단바 탭(tab) · 응원팀(fav)
window.__S = S; window.__go = go;   // screen check hook
var MV = { root: true }, READY = 0, LAST = '';
function tellApp(m) { if (parent !== window) parent.postMessage(Object.assign({ type: 'penta-team-stage' }, m), location.origin); }
function tell() {
  if (!READY) return;
  const ph = $('phone'), m = cur === 'match';
  const v = m ? { page: 'match', root: MV.root && !S.matchFrom, bar: MV.root, scrolled: !!MV.scrolled }
    : { page: 'team', root: cur === 'tm' || cur === 'tmb', dark: GDK.includes(cur) && cur !== 'gdu' && !ph.classList.contains('pastphoto') };
  const j = JSON.stringify(v); if (j !== LAST) { LAST = j; tellApp({ view: v }); }
}
function setFav(id) { const k = String(id || '').toUpperCase(); S.fav = THEME_TEAMS.includes(k) ? k : 'NONE'; if (S.fav !== 'NONE') S.team = S.fav; }
$('phone').addEventListener('click', () => setTimeout(tell));
$('scroll').addEventListener('scroll', tell);
addEventListener('message', e => {
  setTimeout(tell);
  const d = e.data || {}; if (e.source !== parent || parent === window || d.type !== 'penta-team-app' || !READY) return;
  if (d.cmd === 'back') { if (cur === 'match') $('match').contentWindow.postMessage({ penta: 'doBack' }, '*'); else go('back'); }
  if (d.cmd === 'tab') { S.exit = 0; S.matchFrom = null; S.backToMatch = 0;
    if (d.tab === 'match') openMatch(d.h || 'schedule');
    else if (cur === 'tm') $('scroll').scrollTo({ top: 0, behavior: 'smooth' });
    else { S.pFrom = S.gFrom = S.backTeam = null; S.goods = null; if (S.fav !== 'NONE') S.team = S.fav; nav('tm'); $('scroll').scrollTop = 0; } }
  if (d.cmd === 'fav' && (d.fav || 'none').toUpperCase() !== S.fav) { S.pv = null; setFav(d.fav); const m = cur === 'match'; render(m ? 'tm' : cur, false);
    if (m) { $('phone').classList.add('matchon'); cur = 'match'; $('match').contentWindow.postMessage({ penta: 'mode', mode: matchMode() }, '*'); } }
});
}
