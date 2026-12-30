// POG 선수. 사진은 public/home/assets/images/pog/{id}-side.webp
// photo: 피그마 Section 3(폭 430) 기준 사진의 자리 { x, y, w, h }
export const POG = [
  { id: 'faker', nick: 'FAKER', name: '페이커', team: 't1', teamName: 'T1', position: 'MID', kda: '5/0/8', photo: { x: 229, y: 46, w: 456, h: 810 } },
  { id: 'chovy', nick: 'CHOVY', name: '쵸비', team: 'gen', teamName: 'GEN', position: 'MID', kda: '9/0/7', photo: { x: 179, y: 51, w: 502, h: 810 } },
  { id: 'zeka', nick: 'ZEKA', name: '제카', team: 'hle', teamName: 'HLE', position: 'MID', kda: '7/1/7', photo: { x: 228, y: 42, w: 456, h: 810 } },
  { id: 'bdd', nick: 'BDD', name: '비디디', team: 'kt', teamName: 'KT', position: 'MID', kda: '12/2/4', photo: { x: 165, y: 12, w: 564, h: 834 } },
];

// 아래에서 흐르는 팀 로고. 순서대로 [팀, 폭, 높이]. POG 네 팀이 붙어 있지 않게 섞은 순서
// 로고는 public/home/assets/images/logos/pog-flow/{팀}.webp(회색), {팀}-on.webp(색, POG 네 팀만)
export const FLOW_LOGOS = [
  ['t1', 78, 31.2],
  ['dk', 75.6, 32.1],
  ['ns', 38.25, 51],
  ['gen', 53.25, 45.6],
  ['bfx', 49.5, 49.2],
  ['bro', 50.1, 48.45],
  ['hle', 79.5, 30.6],
  ['drx', 39.9, 51],
  ['kt', 57, 42.6],
  ['dns', 27, 51],
];

// 움직이는 속도(초). 여기만 바꾸면 됨
export const POG_MOTION = {
  next: 4.5, // 다음 선수로 넘어가는 간격
  glide: 1.2, // 고른 팀 로고가 맨 앞으로 오는 시간
  stay: 1.2, // 도착한 뒤 멈춰 있는 시간
  loop: 30, // 로고 줄이 한 바퀴 도는 시간
};
