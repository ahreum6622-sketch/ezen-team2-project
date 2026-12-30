// 팀 미선택 화면의 테마 카드 네 장
export const ncId = (d) => d.team || 'LCK';
/* 뒷면 문구는 팀 공식 문구: We are T1.(t1.gg/about) · #TigerNation(geng.gg) · BUILT TO DEFY(DK 2026 슬로건) */
export const NCARDS = [
  {
    lb: '테스트 하기',
    slogan: 'Find Your Team',
    go: 'app:/my/quiz',
    alt: 'LCK · 뒤집으면 Find Your Team',
  },
  { lb: '테마 선택', team: 'T1', slogan: 'We are T1', alt: 'T1 · 테마 선택' },
  { lb: '테마 선택', team: 'GEN', slogan: 'Tiger Nation', alt: 'Gen.G · 테마 선택' },
  { lb: '테마 선택', team: 'DK', slogan: 'Built to Defy', alt: 'DK · 테마 선택' },
];
/* 네 장 × 7벌. 가운데 벌에서 시작하고, 멈추면 가운데 벌로 조용히 되돌려서 끝없이 넘어감 */
export const NOFF = 12;
export const NLOOP = Array.from({ length: 28 }, (_, s) => (s - NOFF + 28) % 4);
/* 옆 카드의 밝기를 줄이는 정도 (선수 카드도 같이 씀) */
export const SIDE = 0.5;
/* 앞면 그림: 첫 장은 LCK, 나머지는 팀 로고가 돋은 릴리프 */
export const cfImg = (i) => (i ? `a/card_r${i}.webp` : 'a/card_l2.webp');
export const cfName = (i) => <b className="cfn">{['LCK', 'T1', 'Gen.G', 'DK'][i]}</b>;

/* 카드를 넘기는 동안 앞뒤 카드의 두 색을 넘긴 만큼 섞음(배경 영상 · 버튼 · 순위 승률 · 알림 점).
   팀별 배경 영상은 색만 다르고 움직임이 같아서, 겹쳐 놓고 재생 시간을 맞추면 색만 바뀜 */
export const PVK = ['NONE', 'T1', 'GEN', 'DK'];
export const PVC = {
  // 버튼 면 · 버튼 글자 밝기 · 알림 점. 기본 테마의 알림 점만 예외로 노랑(Figma #FFD54F)
  NONE: { c: [114, 70, 232], k: 245, d: [255, 213, 79] },
  T1: { c: [228, 0, 43], k: 245, d: [228, 0, 43] },
  GEN: { c: [212, 183, 128], k: 12, d: [212, 183, 128] },
  DK: { c: [14, 199, 181], k: 12, d: [14, 199, 181] },
};
export const PVT = 190; // 색이 따라오는 빠르기(ms)
