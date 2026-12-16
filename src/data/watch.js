// 워치 탭 영상 목록 (시안용 예시 데이터)
export const LIVE = {
  match: 'm-t1-gen-1216',
  viewers: { ko: '2.4만 시청', en: '24K watching', zh: '2.4万 观看', vi: '24K đang xem' },
  title: { ko: 'T1 vs GEN · LCK 컵 1주차 2세트', en: 'T1 vs GEN · LCK Cup Week 1 · Game 2', zh: 'T1 vs GEN · LCK 杯 第1周 第2局', vi: 'T1 vs GEN · LCK Cup Tuần 1 · Ván 2' },
  caster: { ko: '치지직 롤파크 · 한국어 중계', en: 'CHZZK LoL Park · Korean cast', zh: 'CHZZK LoL Park · 韩语解说', vi: 'CHZZK LoL Park · Bình luận tiếng Hàn' },
  clock: '14:33',
  stats: [
    { key: 'kills', a: '7', b: '5' },
    { key: 'gold', a: '31.2k', b: '29.1k' },
    { key: 'towers', a: '3', b: '1' },
    { key: 'dragons', a: '2', b: '1' },
  ],
  winRate: 58,
}

// 시청할 수 있는 곳 (중계 플랫폼)
export const PLATFORMS = [
  { id: 'chzzk', name: '치지직', en: 'CHZZK', url: 'https://chzzk.naver.com' },
  { id: 'soop', name: 'SOOP', en: 'SOOP', url: 'https://www.sooplive.co.kr' },
  { id: 'youtube', name: 'YouTube', en: 'YouTube', url: 'https://www.youtube.com/@LCK' },
]

export const CHAT = [
  { user: 'T1fan_92', text: { ko: '페이커 가즈아아아', en: 'Let’s go Faker!!!', zh: 'Faker 冲冲冲', vi: 'Faker cố lên!!!' } },
  { user: 'gen_tiger', text: { ko: '방금 한타 뭐임??', en: 'What was that teamfight??', zh: '刚才那波团战什么情况??', vi: 'Pha giao tranh vừa rồi là sao??' } },
  { user: 'lck_daily', text: { ko: '용 싸움 진짜 숨막힌다', en: 'This dragon fight is intense', zh: '这波龙团太窒息了', vi: 'Pha tranh rồng căng quá' } },
  { user: 'minji', text: { ko: '쵸비 CS 미쳤다', en: 'Chovy’s CS is insane', zh: 'Chovy 补刀太夸张了', vi: 'CS của Chovy đỉnh quá' } },
  { user: 'Linh_vn', text: { ko: '베트남에서 응원해요!', en: 'Cheering from Vietnam!', zh: '在越南为你们加油！', vi: 'Cổ vũ từ Việt Nam!' } },
  { user: 'hk_rift', text: { ko: '이번 세트 T1이 가져간다', en: 'T1 takes this game', zh: '这局 T1 拿下', vi: 'T1 sẽ thắng ván này' } },
]

export const HIGHLIGHTS = [
  { id: 'h1', img: 'watch/h2.webp', teams: ['t1', 'dns'], date: '2026-12-12', title: { ko: 'T1 vs DNS 숨막히는 용 한타', en: 'T1 vs DNS: breathtaking dragon fight', zh: 'T1 vs DNS 窒息龙团', vi: 'T1 vs DNS: pha tranh rồng nghẹt thở' }, len: '3:12' },
  { id: 'h2', img: 'news/trophy.webp', teams: ['t1'], date: '2026-12-10', title: { ko: 'T1 우승 하이라이트', en: 'T1 championship highlights', zh: 'T1 夺冠集锦', vi: 'Highlight T1 vô địch' }, len: '8:40' },
  { id: 'h3', img: 'news/t1.webp', teams: ['t1'], date: '2026-12-08', title: { ko: 'T1 FAKER 아지르 슈퍼플레이', en: 'T1 Faker Azir super play', zh: 'T1 Faker 阿兹尔神操作', vi: 'Faker Azir siêu phẩm' }, len: '1:58' },
  { id: 'h4', img: 'news/hle.webp', teams: ['gen', 'hle'], date: '2026-12-13', title: { ko: 'GEN vs HLE 5세트 명승부', en: 'GEN vs HLE: Game 5 classic', zh: 'GEN vs HLE 第五局名局', vi: 'GEN vs HLE: ván 5 kinh điển' }, len: '6:05' },
]

export const ORIGINALS = [
  { id: 'o1', img: 'news/t1fan.webp', team: 't1', title: { ko: '페이커의 그림 교실', en: 'Drawing class with Faker', zh: 'Faker 的绘画课', vi: 'Lớp vẽ của Faker' }, len: '12:31' },
  { id: 'o2', img: 'watch/h1.webp', team: 't1', title: { ko: '스페인에서 열린 페이즈의 생일파티 | VLOG 3일차', en: 'Peyz’s birthday party in Spain | VLOG Day 3', zh: 'Peyz 在西班牙的生日派对 | VLOG 第3天', vi: 'Tiệc sinh nhật Peyz ở Tây Ban Nha | VLOG ngày 3' }, len: '15:02' },
  { id: 'o3', team: 'gen', title: { ko: '젠지 숙소 하루 브이로그', en: 'A day at the Gen.G house', zh: 'Gen.G 宿舍一日 VLOG', vi: 'Một ngày ở nhà Gen.G' }, len: '10:47' },
]
