// 홈(인트로~하이라이트)에서 쓰는 이미지. 하이라이트 사진은 hl/1 ~ hl/8
import { asset } from '../asset.js';

export const IMG = {
  'trophy_bg.webp': asset('images/trophy/trophy-bg.webp'),
  'arena_t1.jpg': asset('images/arena/arena-t1.jpg'),
  'crowd_t1.webp': asset('images/arena/crowd-t1.webp'),
  'hl_t1.jpg': asset('images/arena/sample-t1.jpg'),
  'hl/1': asset('images/highlight/1-lck-awards.webp'),
  'hl/2': asset('images/highlight/2-our-next-journey.webp'),
  'hl/3': asset('images/highlight/3-the-moment.webp'),
  'hl/4': asset('images/highlight/4-trophy-stars.webp'),
  'hl/5': asset('images/highlight/5-spring-finals-d1.webp'),
  'hl/6': asset('images/highlight/6-dwg-vs-t1.webp'),
  'hl/7': asset('images/highlight/7-kt-vs-dk.webp'),
  'hl/8': asset('images/highlight/8-dk-vs-t1.webp'),
  ...Object.fromEntries(
    [
      ...['v02', 'v03', 'v05', 'v06', 'v07', 'v08', 'v09', 'v10'].map((n) => 't1-' + n),
      ...['v01', 'v02', 'v03', 'v04', 'v05', 'v06', 'v08', 'v09'].map((n) => 'gen-' + n),
      ...['v01', 'v02', 'v03', 'v04', 'v05', 'v06', 'v07', 'v09'].map((n) => 'dk-' + n),
    ].map((n) => ['hl/' + n, asset(`images/highlight/${n}.webp`)]),
  ),
  'th/a3.jpg': asset('images/arena/sample-a3.jpg'),
  'th/g1.jpg': asset('images/arena/sample-g1.jpg'),
  'th/g3.jpg': asset('images/arena/sample-g3.jpg'),
  'th/g6.jpg': asset('images/arena/sample-g6.jpg'),
  'th/g8.jpg': asset('images/arena/sample-g8.jpg'),
};

// 팀을 고르면 하이라이트에 나오는 포스터 8장. 숫자는 기존 포스터(위의 hl/1~8), 이름은 images/highlight/{이름}.webp.
// 실제 하이라이트 포스터가 생기면 같은 크기(768×1056)로 넣고 여기 이름만 바꾸면 됩니다. 첫 장이 가운데에 먼저 나옵니다.
const posters = (...names) => names.map((n) => 'hl/' + n);
export const HIGHLIGHTS = {
  none: posters(1, 2, 3, 4, 5, 6, 7, 8),
  t1: posters('t1-v09', 't1-v10', 't1-v07', 't1-v06', 't1-v08', 't1-v03', 't1-v05', 't1-v02'),
  gen: posters('gen-v06', 'gen-v09', 'gen-v04', 'gen-v01', 'gen-v05', 'gen-v08', 'gen-v03', 'gen-v02'),
  dk: posters('dk-v04', 'dk-v02', 'dk-v06', 'dk-v09', 'dk-v05', 'dk-v03', 'dk-v07', 'dk-v01'),
};
