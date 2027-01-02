// 홈(인트로~하이라이트)에서 쓰는 이미지. 하이라이트 포스터는 hl/{팀}-{번호}
import { asset } from '../asset.js';

export const IMG = {
  'trophy_bg.webp': asset('images/trophy/trophy-bg.webp'),
  'arena_t1.jpg': asset('images/arena/arena-t1.jpg'),
  'crowd_t1.webp': asset('images/arena/crowd-t1.webp'),
  'hl_t1.jpg': asset('images/arena/sample-t1.jpg'),
  ...Object.fromEntries(
    ['t1', 'gen', 'dk'].flatMap((team) =>
      ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((n) => [
        `hl/${team}-${n}`,
        asset(`images/highlight/${team}-hl-${n}.webp`),
      ]),
    ),
  ),
  'th/a3.jpg': asset('images/arena/sample-a3.jpg'),
  'th/g1.jpg': asset('images/arena/sample-g1.jpg'),
  'th/g3.jpg': asset('images/arena/sample-g3.jpg'),
  'th/g6.jpg': asset('images/arena/sample-g6.jpg'),
  'th/g8.jpg': asset('images/arena/sample-g8.jpg'),
};

// 팀을 고르면 하이라이트에 나오는 포스터 10장 (파일: images/highlight/{팀}-hl-{번호}.webp, 1152×1536). 첫 장이 가운데에 먼저 나옵니다.
// 네 목록의 장수는 서로 같아야 합니다. 가운데 포스터를 누르면 그 경기 영상이 열립니다 (영상 목록: src/pages/watch/posters.js)
const posters = (...names) => names.map((n) => 'hl/' + n);
const all = (team) => posters(...['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((n) => `${team}-${n}`));
export const HIGHLIGHTS = {
  none: posters('gen-01', 't1-05', 'dk-06', 'gen-05', 't1-01', 'dk-05', 'gen-03', 't1-04', 'dk-04', 't1-09'),
  t1: all('t1'),
  gen: all('gen'),
  dk: all('dk'),
};
// EWC 공식 채널은 다른 사이트에서 재생을 막아 두어서, 이 포스터는 유튜브로 바로 엽니다
export const ON_YOUTUBE = {
  'hl/dk-02': 'https://www.youtube.com/watch?v=btDCdpWazfs',
  'hl/dk-03': 'https://www.youtube.com/watch?v=hQsGH0C05Vo',
};
