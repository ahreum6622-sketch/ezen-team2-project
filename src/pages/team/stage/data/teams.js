// ---------- 2026 LCK data ----------
// roster rows: [nick, 본명, 영문명, 생년월일, 데뷔팀, 데뷔연도, 합류연도]  — unknown values are '—'
export const D = '—';
export const TEAMS = {
  T1: {
    code: 'T1',
    ko: 'T1',
    store: 'T1',
    logo: 't1',
    col: '#E4002B',
    light: '#FF1A24', // 빛으로 쓰는 색. 밝혀도 분홍이나 주황으로 보이지 않게
    gk: 'T1',
    pf: 'T1',
    url: 'https://www.t1.gg',
    worlds: ['2013', '2015', '2016', '2023', '2024', '2025'],
    r: [
      ['Doran', '최현준', 'Choi Hyeon-joon', '2000.07.22', 'Griffin', '2019', '2025'],
      ['Oner', '문현준', 'Moon Hyeon-jun', '2002.12.24', 'T1', '2021', '2021'],
      ['Faker', '이상혁', 'Lee Sang-hyeok', '1996.05.07', 'SK텔레콤 T1 K', '2013', '2013'],
      ['Peyz', '김수환', 'Kim Su-hwan', '2005.12.08', 'Gen.G', '2023', '2026'],
      ['Keria', '류민석', 'Ryu Min-seok', '2002.10.14', 'DRX', '2020', '2021'],
    ],
    koNick: ['도란', '오너', '페이커', '페이즈', '케리아'],
  },
  GEN: {
    code: 'GEN',
    ko: '젠지',
    store: '젠지',
    logo: 'gen',
    col: '#D4B780',
    gk: 'GEN',
    pf: 'GEN',
    url: 'https://geng.gg',
    worlds: ['2014', '2017'],
    r: [
      ['Kiin', '김기인', 'Kim Gi-in'],
      ['Canyon', '김건부', 'Kim Geon-bu'],
      ['Chovy', '정지훈', 'Jeong Ji-hoon'],
      ['Ruler', '박재혁', 'Park Jae-hyuk'],
      ['Duro', '주민규', 'Ju Min-gyu'],
    ],
  },
  HLE: {
    code: 'HLE',
    ko: '한화생명',
    store: '한화생명e스포츠',
    logo: 'hle',
    col: '#FF6B01',
    gk: 'HLE',
    pf: 'HLE',
    worlds: [],
    r: [
      ['Zeus', '최우제', 'Choi Woo-je'],
      ['Kanavi', '서진혁', 'Seo Jin-hyeok'],
      ['Zeka', '김건우', 'Kim Geon-woo'],
      ['Gumayusi', '이민형', 'Lee Min-hyeong'],
      ['Delight', '유환중', 'Yoo Hwan-joong'],
    ],
  },
  KT: {
    code: 'KT',
    ko: 'KT',
    store: 'kt 롤스터',
    logo: 'kt',
    col: '#FF3633',
    gk: 'KT',
    pf: 'KT',
    worlds: [],
    r: [
      ['PerfecT', '이승민', 'Lee Seung-min'],
      ['Cuzz', '문우찬', 'Moon Woo-chan'],
      ['Bdd', '곽보성', 'Gwak Bo-seong'],
      ['FenRir', '박강준', 'Park Gang-jun'],
      ['Effort', '이상호', 'Lee Sang-ho'],
    ],
  },
  DK: {
    code: 'DK',
    ko: '디플러스 기아',
    store: '디플러스 기아',
    logo: 'dk',
    col: '#0EC7B5',
    gk: 'DK',
    pf: 'DK',
    worlds: ['2020'],
    r: [
      ['Siwoo', '전시우', 'Jeon Si-woo'],
      ['Lucid', '최용혁', 'Choi Yong-hyeok'],
      ['ShowMaker', '허수', 'Heo Su'],
      ['Smash', '신금재', 'Shin Geum-jae'],
      ['Career', '오형석', 'Oh Hyeong-seok'],
    ],
  },
  NS: {
    code: 'NS',
    ko: '농심',
    store: '농심 레드포스',
    logo: 'ns',
    col: '#970005',
    gk: 'NS',
    pf: 'NS',
    worlds: [],
    r: [
      ['Kingen', '황성훈', 'Hwang Seong-hoon'],
      ['Sponge', '배영준', 'Bae Young-jun'],
      ['Scout', '이예찬', 'Lee Ye-chan'],
      ['Diable', '남대근', 'Nam Dae-geun'],
      ['Lehends', '손시우', 'Son Si-woo'],
    ],
  },
  BFX: {
    code: 'BFX',
    ko: 'BNK 피어엑스',
    store: 'BNK 피어엑스',
    logo: 'bfx',
    col: '#FFB701',
    gk: 'BFX',
    pf: 'BFX',
    worlds: [],
    r: [
      ['Clear', '송현민', 'Song Hyeon-min'],
      ['Raptor', '전어진', 'Jeon Eo-jin'],
      ['VicLa', '이대광', 'Lee Dae-gwang'],
      ['Taeyoon', '김태윤', 'Kim Tae-yoon'],
      ['Kellin', '김형규', 'Kim Hyeong-gyu'],
    ],
  },
  DRX: {
    code: 'DRX',
    ko: '키움 DRX',
    store: '키움 DRX',
    logo: 'drx',
    col: '#5A8DFF',
    gk: 'KRX',
    pf: 'DRX',
    worlds: ['2022'],
    r: [
      ['Frog', '이민회', 'Lee Min-hoe'],
      ['Willer', '김정현', 'Kim Jeong-hyeon'],
      ['Ucal', '손우현', 'Son Woo-hyeon'],
      ['Aiming', '김하람', 'Kim Ha-ram'],
      ['Andil', '문관빈', 'Moon Gwan-bin'],
    ],
  },
  DNS: {
    code: 'DNS',
    ko: 'DN 수퍼스',
    store: 'DN 수퍼스',
    logo: 'dns',
    col: '#0A52EC',
    gk: 'DNS',
    pf: 'DNS',
    worlds: [],
    r: [
      ['DuDu', '이동주', 'Lee Dong-ju'],
      ['Sharvel', '김단우', 'Kim Dan-woo'],
      ['Clozer', '이주현', 'Lee Ju-hyeon'],
      ['deokdam', '서대길', 'Seo Dae-gil'],
      ['Peter', '정윤수', 'Jeong Yoon-su'],
    ],
  },
  BRO: {
    code: 'BRO',
    ko: '한진 브리온',
    store: '한진 브리온',
    logo: 'bro',
    col: '#00492B',
    gk: 'BRO',
    pf: 'BRO',
    worlds: [],
    r: [
      ['Casting', '신민제', 'Shin Min-je'],
      ['GIDEON', '김민성', 'Kim Min-seong'],
      ['Roamer', '조우진', 'Jo Woo-jin'],
      ['Teddy', '박진성', 'Park Jin-seong'],
      ['Namgung', '남궁성훈', 'Namgung Seong-hoon'],
    ],
  },
};
// 트로피 전시관: LCK (전신 팀 포함, LCK컵 포함) · MSI 우승 연도 — 출처: dpm.lol LCK 팀별 우승 집계(2026 LCK컵까지), MSI 역대 우승 목록, 2026 시즌 결승
export const TROPHY = {
  T1: {
    lck: ['2013', '2014', '2015', '2015', '2016', '2017', '2019', '2019', '2020', '2022'],
    msi: ['2016', '2017'],
  },
  GEN: {
    lck: ['2013', '2014', '2022', '2023', '2023', '2024', '2025', '2026', '2026'] /* 2026 LCK컵 + 2026 LCK(9/13) */,
    msi: ['2024', '2025'],
  },
  HLE: { lck: ['2016', '2024', '2025'], msi: ['2026'] },
  DK: { lck: ['2020', '2021', '2021'], msi: [] },
  KT: { lck: ['2014', '2018'], msi: [] },
  DRX: { lck: ['2017', '2018'], msi: [] },
  NS: { lck: [], msi: [] },
  BFX: { lck: [], msi: [] },
  DNS: { lck: [], msi: [] },
  BRO: { lck: [], msi: [] },
};
export const TEAM_ORDER = ['T1', 'GEN', 'HLE', 'KT', 'DK', 'NS', 'BFX', 'DRX', 'DNS', 'BRO'];
// 팀 테마(응원 팀)로 고를 수 있는 팀은 T1 · 젠지 · DK 세 팀만 — 다른 팀 화면은 그대로 볼 수 있고, 테마 색만 이 셋 중에서 바뀜
export const THEME_TEAMS = ['T1', 'GEN', 'DK'];
export const POS = ['TOP', 'JGL', 'MID', 'BOT', 'SUP'];
export const POSK = { TOP: '탑', JGL: '정글', MID: '미드', BOT: '원딜', SUP: '서포터' };
export const NONE_THEME = { code: '', ko: '팀 미선택', store: '응원 팀 미선택', col: '#7246E8' };
export const champId = (en) => {
  if (!en) return null;
  const M = {
    "K'Sante": 'KSante',
    'Jarvan IV': 'JarvanIV',
    "Rek'Sai": 'RekSai',
    "Kai'Sa": 'Kaisa',
    "Kha'Zix": 'Khazix',
    "Vel'Koz": 'Velkoz',
    "Cho'Gath": 'Chogath',
    "Kog'Maw": 'KogMaw',
    Wukong: 'MonkeyKing',
    'Nunu & Willump': 'Nunu',
    'Renata Glasc': 'Renata',
    LeBlanc: 'Leblanc',
    'Dr. Mundo': 'DrMundo',
    "Bel'Veth": 'Belveth',
    'Tahm Kench': 'TahmKench',
    'Twisted Fate': 'TwistedFate',
    'Xin Zhao': 'XinZhao',
    'Lee Sin': 'LeeSin',
    'Master Yi': 'MasterYi',
    'Miss Fortune': 'MissFortune',
    'Aurelion Sol': 'AurelionSol',
  };
  return M[en] || en.replace(/[^A-Za-z]/g, '');
};
/* 12-26 코멘트 '여기 글꼴이 마음에 안 들어.. 시안 10개': 선수 상세 이름 글꼴 비교. 0 = 현재 손글씨 */
/* Beaufort for LOL: 글꼴 파일은 싣지 않고 선수 이름만 윤곽선으로. [왼쪽, 폭, 경로], 대문자 높이 666 */
/* 월즈 우승 기념 스킨 [스킨 번호, 연도, 챔피언] · 출처: 게임 데이터(CommunityDragon)의 스킨 설명 */
export const WSK = {
  FAKER: [
    [3047, 2025, '갈리오'],
    [777074, 2024, '요네'],
    [61038, 2023, '오리아나'],
    [134005, 2016, '신드라'],
    [13010, 2015, '라이즈'],
    [238002, 2013, '제드'],
  ],
  ONER: [
    [5053, 2025, '신 짜오'],
    [254049, 2024, '바이'],
    [64068, 2023, '리 신'],
  ],
  KERIA: [
    [147068, 2025, '세라핀'],
    [555075, 2024, '파이크'],
    [432035, 2023, '바드'],
  ],
  DORAN: [[799008, 2025, '암베사']],
  GUMAYUSI: [
    [804010, 2025, '유나라'],
    [110069, 2024, '바루스'],
    [222062, 2023, '징크스'],
  ],
  ZEUS: [
    [150041, 2024, '나르'],
    [126034, 2023, '제이스'],
  ],
  ZEKA: [[84068, 2022, '아칼리']],
  KINGEN: [[266030, 2022, '아트록스']],
  CANYON: [[76027, 2020, '니달리']],
  SHOWMAKER: [[4023, 2020, '트위스티드 페이트']],
  RULER: [[498003, 2017, '자야']],
  DEFT: [[51048, 2022, '케이틀린']],
  PYOSIK: [[203023, 2022, '킨드레드']],
};
export const RK29 = {
  GEN: ['c_gen', 21.4, 18.2, '젠지'],
  HLE: ['s_hle', 31, 11.4, '한화생명'],
  T1: ['c_t1', 31, 12.5, 'T1'],
  DK: ['s_dk', 31, 10.1, '디플러스 기아'],
  KT: ['c_kt', 24.8, 17.3, 'KT 롤스터'],
  BRO: ['c_bro', 22.9, 21.8, '한진 브리온'],
  NS: ['c_ns', 17.4, 23.2, '농심 레드포스'],
  BFX: ['c_bfx', 23.3, 23.3, 'BNK 피어엑스'],
  DRX: ['s_drx', 18, 18, '키움 DRX'],
  DNS: ['c_dns', 13, 24, 'DN 수퍼스'],
};

/* 상대 팀 이름(기록에 적힌 줄임말) → 팀 코드 */
const ALIAS = { 한진: 'BRO', 브리온: 'BRO', 농심: 'NS', BNK: 'BFX', DN: 'DNS', 디플러스: 'DK', 피어엑스: 'BFX' };
export const teamCode = (name) =>
  TEAMS[name]
    ? name
    : ALIAS[name] || TEAM_ORDER.find((k) => [TEAMS[k].ko, TEAMS[k].code, TEAMS[k].store].includes(name));
