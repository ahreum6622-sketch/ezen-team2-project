import { G, S } from '../state.js';
import { rosterOf } from './players.js';
import { TEAMS, TEAM_ORDER } from './teams.js';
import { HOME_ITEMS, shuffled } from '../../../home/stage/data/goods.js';
import { asset } from '../../../home/stage/asset.js';

// 시안용 판매 상태 (실제 재고와 무관): 네 번째는 언제나 발매 예정 상품
const STATUS = ['sale', 'sale', 'soldout', 'upcoming', 'sale'];

/* T1 굿즈. tile: 굿즈 메인에 적는 짧은 이름 · thumb: 팀 메인의 작은 사진(디자인에서 잘라 쓴 자리) */
const T1_GOODS = [
  {
    n: 'T1 2026 LCK 유니폼 저지 · 화이트',
    tile: '2026 LCK 유니폼 저지 · 화이트',
    p: '129,000원',
    src: 'a/goods_t1_jersey.webp',
    thumb: { src: 'a/raw_6ce88a1bfe35d5c8.webp', x: 3, y: -1, w: 63, h: 71 },
  },
  {
    n: 'T1 공식 응원봉',
    p: '75,000원',
    src: 'a/goods_t1_stick.webp',
    thumb: { src: 'a/raw_43b532a0f1173dd3.webp', x: 5, y: 1, w: 60, h: 67 },
  },
  { n: 'T1 2025 월드 챔피언스 머플러', p: '36,000원', src: 'a/goods_t1_muffler.webp' },
  { src: 'a/goods_t1_jacket.webp' },
];
/* 발매 예정 상품. date: 발매일 · timg: 상품 사진 · full: 글자까지 그려진 티저 한 장
   art: 티저 그림(up/팀.webp). 'c'는 글자 없는 그림이라 날짜와 문구를 위에 얹음 */
export const UPCOMING = {
  T1: {
    n: 'WORLDS UNIFORM JACKET',
    p: '199,000원',
    date: '2026.12.20',
    cap: 'WORLD CHAMPIONS 2025',
    full: 'a/teaser_t1_1220.webp',
    timg: 'a/goods_t1_jacket.webp',
  },
  GEN: {
    n: '젠지 2026 1st 플레이어 재킷',
    p: '189,000원',
    date: '2026.01.19',
    cap: '2026 1ST OFFICIAL PLAYER KIT',
    art: 'c',
    timg: 'gs/1580_1108.webp',
  },
  HLE: {
    n: '한화생명 26 어센틱 유니폼 블랙',
    p: '109,000원',
    date: '2026.01.03',
    cap: 'BEYOND THE CHALLENGE',
    art: 'c',
    timg: 'gs/1580_1123.webp',
  },
  DK: {
    n: '디플러스 기아 2026 공식 유니폼 셔츠',
    p: '129,000원',
    date: '2026.01.07',
    cap: '2026 OFFICIAL UNIFORM',
    art: 'c',
    timg: 'gs/1580_1159.webp',
  },
  NS: {
    n: '농심 2026 팀 키트 유니폼',
    p: '102,000원',
    date: '2026.03.20',
    cap: '2026 TEAM KIT',
    art: 1,
    timg: 'gs/1580_1177.webp',
  },
  BFX: {
    n: 'BNK 피어엑스 2026 어웨이 저지',
    p: '89,000원',
    date: '2026.03.31',
    cap: '2026 AWAY JERSEY',
    art: 1,
    timg: 'gs/1580_1198.webp',
  },
  DRX: {
    n: '키움 DRX 26 S1 3RD 점퍼',
    p: '148,000원',
    date: '2026.02.05',
    cap: 'S1 AUTHENTIC 3RD',
    art: 1,
    timg: 'gs/1580_1234.webp',
  },
  KT: { n: 'KT 비트로 응원 팔찌', p: '22,000원', cap: 'KT OFFICIAL GOODS · 2026', art: 'c', timg: 'gs/1580_1150.webp' },
  /* 발매일이 공개되지 않은 두 팀은 날짜 자리에 COMING SOON */
  BRO: {
    n: '한진 브리온 2026 LCK 로드쇼 유니폼',
    p: '99,000원',
    cap: 'BRO OFFICIAL GOODS · 2026',
    art: 'c',
    timg: 'gs/1580_1222.webp',
  },
  DNS: {
    n: 'DN 수퍼스 열혈팬 패키지',
    p: '36,000원',
    date: '2026.04.06',
    cap: 'ROUND 1 FAN PACKAGE',
    art: 1,
    timg: 'up/DNS.webp',
  },
};
/* 팀의 굿즈 네 개. 굿즈 메인 · 팀 메인 · 굿즈 상세가 같이 씀 */
export function teamGoods(team = S.team) {
  const list = team === 'T1' ? T1_GOODS : (G.DB.goods[TEAMS[team].gk] || []).map((g) => ({ n: g.n, p: g.p, src: g.f }));
  const next = UPCOMING[team];
  return list.map((g, i) => {
    const st = STATUS[i] || 'sale';
    return st === 'upcoming' ? { ...g, n: next.n, p: next.p, date: next.date, st } : { ...g, st };
  });
}
// 홈과 팀 탭의 진열 순서가 다르므로 일치하는 상품에만 기존 상세 정보를 붙인다.
const homeSlots = {
  't1-jersey': 0, 't1-light-stick': 1, 't1-scarf': 2,
  'gen-jersey': 0, 'gen-light-stick': 2, 'gen-jacket': 1,
  'dk-jersey': 0, 'dk-white-jacket': 1,
};

export function homeGoods(key) {
  const item = HOME_ITEMS.find((g) => g.key === key);
  if (!item) return null;
  const team = item.team.toUpperCase();
  const match = teamGoods(team)[homeSlots[key]];
  return {
    team,
    n: match?.n || TEAMS[team].store + ' ' + item.name,
    p: item.price,
    src: asset(item.image),
    st: match?.st || 'sale',
  };
}

// LCK 기본 화면은 팀별 상품을 섞어 한 번씩만 보여 준다.
export function leagueGoods() {
  const items = TEAM_ORDER.flatMap((team) => teamGoods(team).slice(0, 4).map((g) => ({ ...g, team })));
  for (const item of HOME_ITEMS) {
    if (!Object.hasOwn(homeSlots, item.key)) items.push(homeGoods(item.key));
  }
  const unique = new Map(items.map((g) => [g.team + ':' + g.n, g]));
  return shuffled([...unique.values()]);
}

/* 12-28 코멘트 '각 굿즈마다 상세페이지 공식 사이트에서 가져와서 넣어줘': 각 팀 공식 스토어 상품 페이지에 적힌 값(2026.12.28 확인). r = 항목, t = 실측표(첫 줄은 열 이름), u = 상품 페이지 */
export const GI_W = {
  dk: '찬물에 단독 세탁, 그늘에 뉘어 건조. 섬유유연제·표백제·건조기 금지',
  dkh: '찬물에 단독 손세탁, 그늘에 뉘어 건조. 표백제·건조기·다림질 금지',
  drx: '단독 손세탁 후 그늘에서 건조. 비틀기·표백·건조기 금지',
  bro: '뒤집어서 30도 물에 중성세제로 단독 세탁. 섬유유연제 금지',
  gen: '입은 뒤 바로, 비슷한 색끼리 세탁',
  hle: '케어라벨 확인 후 세탁. 짙은 색은 단독 세탁',
  bfx: '뒤집어서 손세탁. 표백제·다림질·건조기 금지',
};
export const GI_BRO = [
  ['총장', '가슴', '밑단', '어깨', '소매'],
  'S 65.5 48.5 48.5 43.5 21',
  'M 68 51 51 46 22',
  'L 70.5 53.5 53.5 48.5 23',
  'XL 73 56 56 51 24',
  '2XL 75.5 58.5 58.5 53.5 25',
  '3XL 78 61 61 56 26',
];
export const GI_BFX = [
  ['총장', '어깨', '소매', '가슴'],
  'M 72.5 45 19 52',
  'L 73.5 46.5 20 54',
  'XL 74.5 48 21 56',
  '2XL 75.5 49.5 22 58',
  '3XL 76.5 51 23 60',
];
export const GI_DRX = [
  ['총장', '가슴둘레', '어깨', '소매'],
  'S 70 105 48.5 19',
  'M 71 110 50 20',
  'L 72 115 51.5 21',
  'XL 73 120 53 22',
  '2XL 74 125 54.5 23',
  '3XL 75 130 56 24',
  '4XL 76 135 57.5 25',
];
export const GI_AWAY = {
  u: 'https://fearxstore.com/product/26_JERSEY_A',
  r: [
    ['소재', '폴리에스터 100%'],
    ['핏', '2025 저지보다 작게 제작 · 한 사이즈 크게 추천'],
    ['디자인', '홈 저지보다 목둘레를 넓게 제작'],
    ['제조', 'FCMM'],
    ['세탁', GI_W.bfx],
  ],
  t: GI_BFX,
};
export const GI_NS = {
  u: 'https://ns-esports.shop/product/detail.html?product_no=309',
  r: [
    ['색상', '블랙·레드'],
    ['판매 시작', '2026년 3월 27일 (온라인 스토어)'],
  ],
  t: [
    ['총장', '가슴둘레', '밑단둘레', '소매'],
    '90 68 104 102 46.5',
    '95 69 109 107 47.7',
    '100 71 114 112 49',
    '105 73 119 117 50.3',
    '110 74 124 122 51.5',
    '115 75 129 127 52.8',
  ],
};
export const GINFO = {
  'T1 2026 LCK 유니폼 저지 · 화이트': {
    im: ['t1_jersey', [4800, 4160, 5450, 2166, 758]],
    u: 'https://shop-t1.gg/product/lol-2026-t1-uniform-jersey/739/',
    r: [
      ['소재', '겉감 폴리에스터 100%<br>사이드 폴리에스터 95% · 스판덱스 5%'],
      ['핏', '루즈핏 · 신축성 있음'],
      ['계절', '봄·여름·가을'],
      ['제조', '(주)왁티 · 한국'],
      ['제조연월', '2026년 1월'],
    ],
    t: [
      ['총장', '밑단둘레', '가슴단면', '소매'],
      'S 67 100 50 41.5',
      'M 69 105 52.5 43.5',
      'L 71 110 55 45.5',
      'XL 73 115 57.5 47.5',
      '2XL 75 120 60 49.5',
    ],
  },
  'T1 공식 응원봉': {
    im: ['t1_stick', [5000, 5000, 5000, 5000, 5000, 20]],
    u: 'https://shop-t1.gg/product/t1-official-light-stick/1167',
    r: [
      ['소재', 'ABS, PC'],
      ['크기', '96.04 × 96.04 × 220.76mm'],
      ['구성', '응원봉, 파츠 가이드, 더스트백, 스트랩, 사용 설명서'],
      ['기능', '블루투스 앱 연동 · 진동 · 조명 6색'],
      ['전원', 'AAA 알카라인 건전지 3개 (별매)'],
      ['제조', 'Elcomtec · 중국'],
      ['보증', '구매일부터 6개월'],
    ],
  },
  'T1 2025 월드 챔피언스 머플러': {
    im: ['t1_muffler', [3380, 2254, 3916, 2664]],
    u: 'https://shop-t1.gg/product/2025-t1-world-champions-muffler/1290',
    r: [
      ['소재', '아크릴 100%'],
      ['크기', '1,660 × 180mm'],
      ['제조', '스마일비 · 중국'],
      ['보증', '제조일부터 1년'],
    ],
  },
  'WORLDS UNIFORM JACKET': {
    im: ['t1_jacket', [1898, 1570, 3688, 2980, 1708, 2914]],
    u: 'https://shop-t1.gg/product/2026-worlds-jacket/1126',
    r: [
      ['소재', '겉감 폴리에스터 100%<br>소매 폴리우레탄 100%'],
      ['핏', '루즈핏 · 전체 안감 · 약간 두꺼움'],
      ['제조', '(주)왁티 · 베트남'],
      ['제조연월', '2026년 9월'],
      ['보증', '제조일부터 1년'],
    ],
    t: [
      ['총장', '가슴둘레', '밑단둘레', '소매'],
      'S 64 119 93 86',
      'M 66 124 98 88.5',
      'L 68 129 103 91',
      'XL 70 134 108 93.5',
      '2XL 72 139 113 96',
      '3XL 74 144 118 98.5',
    ],
  },
  '젠지 2026 2nd 오피셜 플레이어 저지': {
    u: 'https://www.geng.kr/product/2026-2nd-official-player-jersey/268/category/51/display/1/',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '아이보리'],
      ['핏', '레귤러 핏'],
      ['디자인', '무신사 협업 · 골드 스트라이프 카라와 소맷단 · 스냅 버튼'],
      ['품번', 'MSGGJY2601IV'],
      ['세탁', GI_W.gen],
    ],
    t: [
      ['총장', '어깨', '가슴단면', '밑단단면', '소매'],
      'S 68 45 52 52 22.5',
      'M 69.5 46.5 54.5 54.5 23.5',
      'L 71 48 57 57 24.5',
      'XL 72.5 49.5 59.5 59.5 25.5',
      '2XL 74 51 62 62 26.5',
      '3XL 75.5 52.5 64.5 64.5 27.5',
      '4XL 77 54 67 67 27.5',
    ],
  },
  '젠지 2026 2nd 오피셜 플레이어 재킷': {
    u: 'https://www.geng.kr/product/2026-2nd-official-player-jacket/267/category/51/display/1/',
    r: [
      ['소재', '겉감 나일론 100%<br>안감 폴리에스터 100%'],
      ['색상', '아이보리'],
      ['핏', '레귤러 핏'],
      ['디자인', '무신사 협업 · 스탠드 칼라 · 사이드 지퍼 포켓 · 밑단 스트링'],
      ['품번', 'MSGGJP2602IV'],
      ['세탁', GI_W.gen],
    ],
    t: [
      ['총장', '어깨', '가슴단면', '밑단단면', '소매'],
      'S 67 45 56.5 56.5 61',
      'M 69 47 59 59 62.5',
      'L 71 49 61.5 61.5 64',
      'XL 73 51 64 64 65.5',
      '2XL 75 53 66.5 66.5 67',
      '3XL 77 55 69 69 68.5',
      '4XL 77 57 71.5 71.5 68.5',
    ],
  },
  '젠지 젠봉': {
    u: 'https://www.geng.kr/product/geng-genbong/240/category/51/display/1/',
    r: [
      ['소재', 'ABS, PC, 실리콘, 나일론'],
      ['크기', '117 × 97 × 241mm · 약 180g'],
      ['구성', '응원봉, 스트랩, 사용 설명서'],
      ['기능', '조명 8가지 모드 · 앱 연동 · 진동'],
      ['전원', 'AAA 알카라인 건전지 3개 · 약 4시간 작동'],
      ['제조', '주식회사 비트로 · 중국'],
    ],
  },
  '젠지 2026 1st 플레이어 재킷': {
    u: 'https://www.geng.kr/product/2026-1st-official-player-jacket/222/category/46/display/1/',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '블랙'],
      ['핏', '레귤러 핏'],
      ['디자인', '무신사 협업 · 골드 배색 · 빛 반사 파이핑 · 투웨이 지퍼'],
      ['품번', 'MSSGENJK261BK'],
      ['제조국', '중국'],
      ['세탁', GI_W.gen],
    ],
    t: [['총장', '가슴단면', '소매'], 'S 66 59 88.5', 'M 68 61 90', 'L 70 63 91.5', 'XL 72 65 93', '2XL 74 67 94.5'],
  },
  '젠지 2026 LCK 챔피언스 메탈 키링': {
    u: 'https://www.geng.kr/product/2026-lck-cup-champions-metal-keyring/237/category/1/display/6/',
    r: [
      ['소재', '메탈 100%'],
      ['크기', '높이 45mm'],
      ['제조', 'MrLDroc · 중국'],
    ],
  },
  '한화생명 26 어센틱 유니폼 블랙': {
    u: 'https://www.wb-play.co.kr/product/detail.html?product_no=952&cate_no=1&display_group=55',
    r: [
      ['소재', '폴리에스터 100%'],
      ['제조', '한국 · 2026년'],
      ['판매', '(주)형지엘리트'],
      ['품번', 'GHLAUF01'],
      ['출고', '마킹 부착 7~14일 · 미부착 3~7일 (영업일)'],
      ['세탁', GI_W.hle],
    ],
    t: [
      ['총장', '가슴둘레', '어깨', '소매'],
      '90 70 113 51 27',
      '95 72 118 53 28',
      '100 74 123 55 29',
      '105 76 128 57 30',
      '110 78 133 59 31',
      '115 80 138 61 32',
    ],
  },
  '한화생명 26 월즈 어센틱 재킷': {
    u: 'https://www.wb-play.co.kr/product/detail.html?product_no=1539&cate_no=1&display_group=54',
    r: [
      ['소재', '폴리에스터'],
      ['제조', '중국 · 2026년'],
      ['판매', '(주)형지엘리트'],
      ['품번', 'GHLAJK03'],
      ['출고', '마킹 부착 7~14일 · 미부착 3~7일 (영업일)'],
      ['세탁', GI_W.hle],
    ],
    t: [
      ['총장', '어깨', '가슴둘레', '밑단둘레'],
      '90 62 47 113 99',
      '95 64 49 118 102',
      '100 66 51 123 105',
      '105 68 53 128 108',
      '110 70 55 133 111',
      '115 72 57 138 114',
    ],
  },
  '한화생명 26 월즈 니트 스카프': {
    u: 'https://www.wb-play.co.kr/product/detail.html?product_no=1535&cate_no=1&display_group=54',
    r: [
      ['소재', '아크릴, 스판'],
      ['크기', '1,450 × 180mm'],
      ['제조', '중국 · 2026년'],
      ['판매', '(주)형지엘리트'],
      ['품번', 'GHLSGD10999'],
    ],
  },
  '한화생명 26 월즈 수리 키링': {
    u: 'https://www.wb-play.co.kr/product/detail.html?product_no=1533&cate_no=1&display_group=54',
    r: [
      ['소재', '폴리에스터, 철, PVC'],
      ['크기', '110 × 120 × 70mm'],
      ['제조', '중국 · 2026년'],
      ['판매', '(주)형지엘리트'],
      ['품번', 'GHLSGD09999'],
    ],
  },
  '한화생명 26 월즈 유니폼 키링': {
    u: 'https://www.wb-play.co.kr/product/detail.html?product_no=1530&cate_no=1&display_group=54',
    r: [
      ['소재', '아크릴, 금속'],
      ['크기', '유니폼 4.5 × 4.7cm · 참 2.3 × 1.5cm'],
      ['제조', '중국 · 2026년'],
      ['판매', '(주)형지엘리트'],
      ['품번', 'GHLSGD12'],
    ],
  },
  'KT 2026 서머 유니폼': {
    u: 'https://www.ktrolsterstore.co.kr/product/detail.html?product_no=22',
    r: [
      ['소재', '면 100%'],
      ['색상', '블랙'],
      ['제조', '케이티스포츠 · 한국'],
      ['제조연월', '2026년 7월'],
      ['출고', '선수 이름 부착 시 최대 2주'],
      ['세탁', '제품 라벨 확인'],
    ],
    t: [
      ['총장', '가슴둘레', '소매'],
      '90 69 96 30.75',
      '95 71 101 32.5',
      '100 73 106 34.25',
      '105 75 111 36',
      '110 77 116 37.75',
      '115 78 121 39.5',
      '120 81 126 41.25',
    ],
  },
  'KT 2026 유니폼 짐색': {
    u: 'https://www.ktrolsterstore.co.kr/product/detail.html?product_no=53',
    r: [
      ['소재', '폴리에스터'],
      ['색상', '화이트'],
      ['크기', '35 × 45cm'],
      ['제조', '케이티스포츠 · 한국'],
      ['제조연월', '2026년 2월'],
    ],
  },
  'KT 2026 유니폼 메탈 키링': {
    u: 'https://www.ktrolsterstore.co.kr/product/detail.html?product_no=52',
    r: [
      ['소재', '메탈'],
      ['색상', '화이트'],
      ['크기', '5.7 × 11cm'],
      ['제조', '케이티스포츠 · 중국'],
      ['제조연월', '2026년 2월'],
    ],
  },
  'KT 비트로 응원 팔찌': {
    u: 'https://www.ktrolsterstore.co.kr/product/detail.html?product_no=38',
    r: [
      ['소재', 'ABS, PC, 실리콘, 메탈'],
      ['크기', '61 × 25 × 254mm'],
      ['기능', '버튼을 누르면 켜지는 LED 조명'],
      ['제조국', '중국'],
      ['제조연월', '2025년 3월'],
    ],
  },
  'KT 인형 헤어밴드': {
    u: 'https://www.ktrolsterstore.co.kr/product/detail.html?product_no=37',
    r: [
      ['소재', '폴리에스터 100%'],
      ['크기', '가로 13 × 세로 15cm'],
      ['제조국', '중국'],
      ['판매', '(주)케이티스포츠'],
    ],
  },
  '디플러스 기아 2026 공식 유니폼 셔츠': {
    u: 'https://shop.dpluskia.gg/uniform?idx=192',
    r: [
      ['소재', '폴리에스테르 94% · 엘라스테인 6%'],
      ['색상', '화이트'],
      ['제조', '(주)에이디이스포츠 · 중국'],
      ['제조연월', '2025년 12월'],
      ['출고', '마킹 신청 시 평균 2~3일'],
      ['세탁', GI_W.dk],
    ],
    t: [
      ['가슴둘레', '총장', '어깨', '소매'],
      'S 103 63.5 45.6 20',
      'M 108 66 46.9 21',
      'L 114 69.5 48.2 22',
      'XL 118 71 49.5 23',
      '2XL 128 76 52 24',
      '3XL 138 81 54.5 25',
    ],
  },
  '디플러스 기아 2026 공식 유니폼 재킷': {
    u: 'https://shop.dpluskia.gg/uniform?idx=193',
    r: [
      ['소재', '겉감 면 100%<br>안감 폴리에스테르 100%'],
      ['색상', '블랙'],
      ['제조', '(주)에이디이스포츠 · 중국'],
      ['제조연월', '2025년 12월'],
      ['출고', '마킹 신청 시 평균 2~3일'],
      ['세탁', GI_W.dkh],
    ],
    t: [
      ['가슴둘레', '총장', '팔넓이', '소매넓이'],
      'S 114 59 22.8 10',
      'M 120 62 23.6 10.5',
      'L 126 65 24.5 11',
      'XL 132 68 25.3 11.5',
      '2XL 138 71 26.2 12',
      '3XL 144 74 27 12.5',
    ],
  },
  '디플러스 기아 월즈 2026 공식 유니폼': {
    u: 'https://shop.dpluskia.gg/uniform?idx=219',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '민트'],
      ['제조', '(주)스포몬 · 중국'],
      ['제조연월', '2026년 10월'],
      ['세탁', GI_W.dkh],
    ],
    t: [
      ['총장', '어깨', '가슴둘레', '소매', '소매넓이'],
      'S 63 47 114 58.9 9',
      'M 66 49 120 61.6 10',
      'L 69 51 126 64.3 11',
      'XL 72 53 132 67 12',
      '2XL 75 55 138 69.7 13',
    ],
  },
  '디플러스 기아 x 캐치! 티니핑 베이스볼 저지': {
    u: 'https://shop.dpluskia.gg/uniform?idx=173',
    r: [
      ['소재', '폴리에스터 100%'],
      ['제조', '(주)스포몬 · 중국'],
      ['제조연월', '2025년 7월'],
      ['출고', '주문 후 영업일 1~2일'],
      ['세탁', GI_W.dk],
    ],
    t: [
      ['가슴둘레', '총장', '소매'],
      'S 104 67 21',
      'M 108 71 22',
      'L 112 73 23',
      'XL 116 75 24',
      '2XL 120 77 25',
      '3XL 124 79 26',
    ],
  },
  '농심 유니폼': GI_NS,
  '농심 2026 팀 키트 유니폼': GI_NS,
  '농심 응원봉': {
    u: 'https://ns-esports.shop/product/detail.html?product_no=265',
    r: [
      ['소재', 'ABS, 아크릴'],
      ['크기', '95 × 215 × 95mm'],
      ['전원', 'AAA 건전지 3개 (기본 포함)'],
      ['제조', '(주)토이미라클'],
    ],
  },
  '농심 너구리 키링 인형': {
    u: 'https://ns-esports.shop/product/detail.html?product_no=303',
    r: [
      ['종류', '몸짱, 쑥쑥, 블랙 3종'],
      ['버전', '너구리 키링 인형 ver.2'],
    ],
  },
  '농심 너구리 프렌즈 랜덤박스': {
    u: 'https://ns-esports.shop/product/detail.html?product_no=315',
    r: [
      ['구성', '랜덤 인형 1개, 같은 선수 포토카드 1장'],
      ['종류', '6종 중 랜덤'],
    ],
  },
  '농심 리헨즈 10cm 인형': {
    u: 'https://ns-esports.shop/product/detail.html?product_no=294',
    r: [
      ['크기', '높이 10cm'],
      ['구성', '리헨즈 인형, 너구리 모자'],
      ['참고', '멤버십 할인 제외 상품'],
    ],
  },
  'BNK 피어엑스 2026 저지 (홈)': {
    u: 'https://fearxstore.com/product/26_JERSEY_H',
    r: [
      ['소재', '폴리에스터 100%'],
      ['핏', '2025 저지보다 작게 제작 · 한 사이즈 크게 추천'],
      ['제조', 'FCMM'],
      ['세탁', '30도 이하 물에 세탁. 표백제·다림질·건조기 금지'],
    ],
    t: GI_BFX,
  },
  'BNK 피어엑스 2026 저지 (어웨이)': GI_AWAY,
  'BNK 피어엑스 2026 어웨이 저지': GI_AWAY,
  'BNK 피어엑스 동백 저지': {
    u: 'https://fearxstore.com/product/DONGBAEK_JERSEY-Sale',
    r: [
      ['소재', '폴리에스터 100%'],
      ['마킹', '마킹 서비스 없음'],
      ['제조', 'FCMM'],
      ['세탁', '손세탁. 표백제·다림질·건조기 금지'],
    ],
    t: [['총장', '소매', '가슴'], 'M 77 19.5 52.5', 'L 79 20.5 55', 'XL 81 21.5 57.5'],
  },
  'BNK 피어엑스 DCGI 키링': {
    u: 'https://fearxstore.com/product/26DCGI-Keychain',
    r: [
      ['소재', '아크릴'],
      ['크기', '62 × 45mm'],
      ['출고', '예약 판매 · 11월 13일부터 순차 발송'],
    ],
  },
  'BNK 피어엑스 DCGI 장패드': {
    u: 'https://fearxstore.com/product/26DCGI-DeskMat',
    r: [
      ['소재', '네오프렌 100%'],
      ['크기', '80 × 40cm · 두께 4mm'],
      ['출고', '예약 판매 · 11월 13일부터 순차 발송'],
    ],
  },
  '한진 브리온 2026 플레이어 유니폼 그린': {
    u: 'https://www.brionesports.gg/shop_view/?idx=220',
    r: [
      ['소재', '폴리에스테르 100%'],
      ['색상', '그린'],
      ['제조', '디에포 · 대한민국'],
      ['제조연월', '2026년 2월'],
      ['세탁', GI_W.bro],
    ],
    t: GI_BRO,
  },
  '한진 브리온 2026 플레이어 유니폼 네이비': {
    u: 'https://www.brionesports.gg/shop_view/?idx=221',
    r: [
      ['소재', '폴리에스테르 100%'],
      ['색상', '네이비'],
      ['제조', '디에포 · 대한민국'],
      ['제조연월', '2026년 2월'],
      ['세탁', GI_W.bro],
    ],
    t: GI_BRO,
  },
  '한진 브리온 2026 바람막이 자켓': {
    u: 'https://www.brionesports.gg/shop_view/?idx=242',
    r: [
      ['소재', '나일론 95% · 폴리우레탄 5%'],
      ['색상', '블랙·다크 그레이'],
      ['제조', '디에포 · 중국'],
      ['제조연월', '2026년 7월'],
      ['세탁', GI_W.bro],
    ],
    t: [
      ['총장', '가슴둘레', '밑단둘레', '소매'],
      'M 68.5 116 113 79.3',
      'L 70.5 121 118 81',
      'XL 72.5 126 123 82.7',
      '2XL 74.5 131 128 84.4',
    ],
  },
  '한진 브리온 2026 LCK 로드쇼 유니폼': {
    u: 'https://www.brionesports.gg/shop_view/?idx=250',
    r: [
      ['소재', '폴리에스테르 100%'],
      ['색상', '블랙·화이트'],
      ['마킹', '선수 마킹 추가 불가'],
      ['제조', '디에포 · 대한민국'],
      ['제조연월', '2026년 4월'],
      ['세탁', GI_W.bro],
    ],
    t: GI_BRO,
  },
  '브리온 유니폼 키링 · 오렌지': {
    u: 'https://www.brionesports.gg/shop_view/?idx=73',
    r: [
      ['소재', '양면 라미 아크릴'],
      ['크기', '46 × 48mm'],
      ['제조연월', '2023년 6월'],
    ],
  },
  '키움 DRX 26 S1 어센틱 티셔츠 홈': {
    u: 'https://drxstyle.com/product/detail.html?product_no=530&cate_no=44&display_group=1',
    r: [
      ['소재', '폴리에스테르 86% · 스판 14%'],
      ['색상', '블루'],
      ['제조', 'DRX CORP. · 대한민국'],
      ['제조연월', '2026년 1월'],
      ['세탁', GI_W.drx],
    ],
    t: GI_DRX,
  },
  '키움 DRX 26 S1 어센틱 티셔츠 어웨이': {
    u: 'https://drxstyle.com/product/detail.html?product_no=531&cate_no=44&display_group=1',
    r: [
      ['소재', '폴리에스테르 86% · 스판 14%'],
      ['색상', '라이트 블루'],
      ['제조', 'DRX CORP. · 대한민국'],
      ['제조연월', '2026년 1월'],
      ['세탁', GI_W.drx],
    ],
    t: GI_DRX,
  },
  '키움 DRX 26 S1 어센틱 점퍼 홈': {
    u: 'https://drxstyle.com/product/detail.html?product_no=532&cate_no=44&display_group=1',
    r: [
      ['소재', '폴리에스테르 100%'],
      ['색상', '블루'],
      ['제조', 'DRX CORP. · 대한민국'],
      ['제조연월', '2026년 1월'],
      ['세탁', GI_W.drx],
    ],
    t: [
      ['총장', '가슴둘레', '소매'],
      'S 70 125 90',
      'M 71 128 91',
      'L 72 133 92',
      'XL 73 138 93',
      '2XL 73 143 94',
      '3XL 74 148 95',
      '4XL 74 153 96',
    ],
  },
  '키움 DRX 26 짐색': {
    u: 'https://drxstyle.com/product/detail.html?product_no=595&cate_no=1&display_group=3',
    r: [
      ['소재', '폴리에스터'],
      ['크기', '39 × 45cm'],
      ['제조', 'DRX CORP. · 중국'],
      ['제조연월', '2026년 7월'],
    ],
  },
  '키움 DRX 26 심볼 팔찌': {
    u: 'https://drxstyle.com/product/detail.html?product_no=594&cate_no=1&display_group=3',
    r: [
      ['소재', '메탈 316L 스테인리스 · 끈 폴리에스터'],
      ['크기', '최대 둘레 27~28cm'],
      ['제조', 'DRX CORP. · 중국'],
      ['제조연월', '2026년 7월'],
    ],
  },
  'DN 수퍼스 26 오피셜 유니폼 블루': {
    u: 'https://soopers.shop/product/26dnsblue-01-169',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '블루'],
      ['제조', '케이에스텍스타일 · 한국'],
      ['품번', 'SHIPTU001'],
      ['출고', '마킹 시 영업일 1~3일'],
    ],
    t: [
      ['가슴단면', '총장', '소매'],
      'S 46.5 67 30',
      'M 49 69.5 32',
      'L 51.5 72 34',
      'XL 54 74.5 36',
      '2XL 56.5 77 38',
      '3XL 59 79.5 40',
      '4XL 61.5 82 42',
    ],
  },
  'DN 수퍼스 26 오피셜 유니폼 화이트': {
    u: 'https://soopers.shop/product/26dnsblack-01-137-162',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '화이트'],
      ['제조', '케이에스텍스타일 · 한국'],
      ['품번', 'SHIPTU001'],
      ['출고', '마킹 시 영업일 1~3일'],
    ],
    t: [
      ['가슴단면', '총장', '소매'],
      'S 48 68 32',
      'M 51 70.5 34',
      'L 54 72.5 35.5',
      'XL 56 74.5 37.5',
      '2XL 58 76.5 39.5',
      '3XL 61 78.5 40',
      '4XL 64 80.5 41.5',
    ],
  },
  'DN 수퍼스 2026 리니어 파이핑 자켓': {
    u: 'https://soopers.shop/product/26dnswind-01-01-136-163',
    r: [
      ['소재', '폴리에스터 100%'],
      ['색상', '화이트'],
      ['제조', '케이앤비 글로벌 · 중국'],
      ['품번', 'SIPUTW002'],
      ['출고', '마킹 시 영업일 1~3일'],
    ],
    t: [['화장', '가슴단면', '총장'], 'M 88 62 67', 'L 90 64 70', 'XL 92 66 73', '2XL 94 68 76', '3XL 96 70 76'],
  },
  'DN 수퍼스 26 랜야드 티켓홀더': {
    u: 'https://soopers.shop/product/26dns-100-101-108-129',
    r: [
      ['소재', '티켓홀더 PVC<br>릴홀더 플라스틱, 금속, 튜브사'],
      ['색상', '블루·화이트'],
      ['크기', '홀더 8.5 × 17cm · 랜야드 47cm'],
      ['구성', '티켓홀더, 랜야드'],
      ['제조', '(주)온필드 · 대한민국'],
    ],
  },
  'DN 수퍼스 2026 장패드': {
    u: 'https://soopers.shop/product/d81b5f53-e618-49cc-90a2-90e91ddc0f2d-75-76-128',
    r: [
      ['소재', '앞면 초극세사 (폴리에스터 100%)<br>뒷면 천연고무'],
      ['색상', '블랙'],
      ['크기', '79.5 × 30cm'],
      ['제조', '레드프린팅 · 대한민국'],
    ],
  },
};
export const giOf = (name) => GINFO[name] || GINFO['T1 ' + name] || null;
/* 12-28 유경이 준 공식 상세 이미지(T1_Detail_Originals_21): 화면 폭에 꽉 차게 이어 붙임. 처음엔 윗부분만, '더보기'를 누르면 전체 */
export const GI_PRE = 560;
/* 상세 정보의 실측표와 같은 사이즈만 고르게 */
const sizesOf = (info) => (info && info.t ? info.t.slice(1).map((r) => r.split(' ')[0]) : ['S', 'M', 'L', 'XL', '2XL']);
const isApparel = (n) =>
  /유니폼|저지|셔츠|재킷|자켓|점퍼|바람막이|티셔츠|JACKET/.test(n) && !/키링|짐색|인형|팔찌|장패드|홀더/.test(n);
/* 동백 저지·로드쇼 유니폼은 공식 스토어에서 마킹을 받지 않음 */
const isMarkable = (n) =>
  /유니폼|저지|UNIFORM/.test(n) && !/재킷|점퍼|바람막이|티셔츠|하프 셔츠|동백|로드쇼/.test(n) && isApparel(n);

export const goodsKey = (g) => (g.st === 'soldout' ? 'gds' : g.st === 'upcoming' ? 'gdu' : 'gd');

/* 굿즈 상세에 보여 줄 상품. 고른 상품이 없으면 그 상태의 대표 상품 */
export function productOf(key) {
  const status = key === 'gds' ? 'soldout' : key === 'gdu' ? 'upcoming' : 'sale';
  const list = teamGoods();
  const sample =
    S.team === 'T1' && status !== 'upcoming'
      ? { ...list[0], n: list[0].tile }
      : list.find((g) => g.st === status) || list[0];
  const goods = S.goods || sample;
  const info = giOf(goods.n);
  const options = [];
  if (status === 'sale' && isApparel(goods.n)) options.push({ name: '사이즈', items: sizesOf(info) });
  if (status === 'sale' && isMarkable(goods.n))
    options.push({ name: '선수 마킹', items: ['마킹 없음', ...rosterOf(S.team).map((p) => p.koNick || p.nick)] });
  return {
    ...goods,
    status,
    info,
    options,
    store: TEAMS[S.team].store + ' 공식 스토어',
    url: status === 'sale' && info ? info.u : undefined,
  };
}
