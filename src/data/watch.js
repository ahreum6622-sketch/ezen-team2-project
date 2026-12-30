// 워치 (피그마 '수정 프레임(마이/알림/와치)'): 실시간 응원 · 하이라이트 · 자체 콘텐츠 (시안 예시 데이터)
const L4 = (ko, en, zh, vi) => ({ ko, en, zh, vi })

// 지금 하는 경기 (T1 vs GEN)
export const LIVE = {
  match: 'm-t1-gen-1216',
  home: 't1',
  away: 'gen',
  score: [1, 0],
  set: 2,
  clock: '14:33',
  vote: 62, // 승부예측에서 홈팀(T1)을 고른 비율(%)
  voteLeft: 9 * 60 + 58, // 승부예측 마감까지 남은 시간(초)
  poster: 'watch/live-wide.webp',
  title: L4('T1 vs GEN | 2026 LCK 3R', 'T1 vs GEN | 2026 LCK Round 3', 'T1 vs GEN | 2026 LCK 第3轮', 'T1 vs GEN | 2026 LCK Vòng 3'),
  meta: L4('레전드 그룹 95경기 · LCK 공식 중계', 'Legend Group Match 95 · Official LCK stream', '传奇组第95场 · LCK 官方直播', 'Bảng Huyền Thoại trận 95 · Phát sóng chính thức LCK'),
  viewers: L4('2.4만 시청', '24K watching', '2.4万 观看', '24K đang xem'),
}

// 실시간 응원 채팅 (팬이 쓴 글이라 번역하지 않아요)
// team: 그 팬의 응원팀. 승부예측을 하면 닉네임이 팀 색으로 바뀌어요
export const LIVE_CHAT = [
  { user: '롤파크직관러', team: 't1', text: '현장 함성 장난 아님' },
  { user: '정글의왕', team: 't1', text: '이교라 이교라 우리 선수 이교라~' },
  { user: '농장꿀대지', team: 't1', text: '아 바론 치지마 제발' },
  { user: '바론스틸러', team: 'gen', text: 'ㅋㅋㅋㅋㅋㅋㅋ이게 젠티전이지' },
  { user: '와드지킴이', team: 't1', text: '대상혁' },
  { bot: true, text: L4("지금 '페이커'선수가 트리플킬을 했어요", 'Faker just got a triple kill', "'Faker' 刚刚拿下三杀", "'Faker' vừa có cú triple kill"), ask: L4('방금 페이커가 트리플킬을 달성했어요!', 'Faker just got a triple kill!', 'Faker 刚刚完成了三杀！', 'Faker vừa có cú triple kill!') },
  { user: '한타요정', team: 'gen', text: '얘들아 나 심장 아파 진짜' },
  { user: '미드차이', team: 't1', text: '티원 한타 미쳤다 ㄷㄷ' },
]

// 하이라이트 (첫 영상은 큰 그림이 있어요)
export const HIGHLIGHTS = [
  { id: 'hl1', img: 'watch/hl/hl1.webp', big: 'watch/hl/hl1-big.webp', date: '2026-11-09',
    title: L4('오너 리 신, 21분 바론 스틸', 'Oner Lee Sin steals Baron at 21 min', 'Oner 盲僧 21分钟抢大龙', 'Oner Lee Sin cướp Baron phút 21'),
    meta: L4('월즈 4강 · BLG전 2세트', 'Worlds Semis · vs BLG Game 2', '全球总决赛四强 · 对 BLG 第2局', 'Bán kết CKTG · vs BLG ván 2') },
  { id: 'hl2', img: 'watch/hl/hl2.webp', date: '2026-11-09',
    title: L4('케리아·오너 합작 이니시, 27분 에이스', 'Keria & Oner engage, ace at 27 min', 'Keria·Oner 联手开团，27分钟团灭', 'Keria & Oner mở giao tranh, ace phút 27'),
    meta: L4('월즈 4강 · BLG전 2세트', 'Worlds Semis · vs BLG Game 2', '全球总决赛四强 · 对 BLG 第2局', 'Bán kết CKTG · vs BLG ván 2') },
  { id: 'hl3', img: 'watch/hl/hl3.webp', date: '2026-11-09',
    title: L4('페이커 신드라, 드래곤 앞 한타', 'Faker Syndra, dragon teamfight', 'Faker 辛德拉，小龙前团战', 'Faker Syndra, giao tranh rồng'),
    meta: L4('월즈 4강 · BLG전 2세트', 'Worlds Semis · vs BLG Game 2', '全球总决赛四强 · 对 BLG 第2局', 'Bán kết CKTG · vs BLG ván 2') },
  { id: 'hl4', img: 'watch/hl/hl4.webp', date: '2026-11-09',
    title: L4('페이커 아칼리, 바론 앞 역전 한타', 'Faker Akali, comeback fight at Baron', 'Faker 阿卡丽，大龙前逆转团', 'Faker Akali, lội ngược dòng ở Baron'),
    meta: L4('월즈 4강 · BLG전 4세트', 'Worlds Semis · vs BLG Game 4', '全球总决赛四强 · 对 BLG 第4局', 'Bán kết CKTG · vs BLG ván 4') },
  { id: 'hl5', img: 'watch/hl/hl5.webp', date: '2026-11-07',
    title: L4('페이즈 유나라, 바론 버프 트리플킬', 'Peyz Yunara, triple kill with Baron buff', 'Peyz 尤娜拉，大龙buff三杀', 'Peyz Yunara, triple kill với Baron'),
    meta: L4('월즈 8강 · KC전 1세트', 'Worlds Quarters · vs KC Game 1', '全球总决赛八强 · 对 KC 第1局', 'Tứ kết CKTG · vs KC ván 1') },
  { id: 'hl6', img: 'watch/hl/hl6.webp', date: '2026-11-07',
    title: L4('케리아 노틸러스, 미드 한타 에이스', 'Keria Nautilus, mid teamfight ace', 'Keria 泰坦，中路团战团灭', 'Keria Nautilus, ace giao tranh giữa'),
    meta: L4('월즈 8강 · KC전 2세트', 'Worlds Quarters · vs KC Game 2', '全球总决赛八强 · 对 KC 第2局', 'Tứ kết CKTG · vs KC ván 2') },
  { id: 'hl7', img: 'watch/hl/hl7.webp', date: '2026-07-31',
    title: L4('젠지전 바론 한타 대역전', 'Huge Baron comeback vs Gen.G', '对 Gen.G 大龙团大逆转', 'Lội ngược dòng Baron trước Gen.G'),
    meta: L4('LCK 3R · GEN전 2세트', 'LCK Round 3 · vs GEN Game 2', 'LCK 第3轮 · 对 GEN 第2局', 'LCK Vòng 3 · vs GEN ván 2') },
]

// 자체 콘텐츠
export const ORIGINALS = [
  { id: 'ct1', img: 'watch/ct/ct1.webp', big: 'watch/ct/ct1-big.webp', date: '2026-12-12',
    title: L4('페이즈의 생일파티', "Peyz's birthday party", 'Peyz 的生日派对', 'Tiệc sinh nhật Peyz'),
    meta: L4('운타라 · 레드불 VLOG 3일차', 'Untara · Red Bull VLOG Day 3', 'Untara · 红牛 VLOG 第3天', 'Untara · Red Bull VLOG ngày 3') },
  { id: 'ct2', img: 'watch/ct/ct2.webp', date: '2026-12-05',
    title: L4('페이커의 그림 교실', "Faker's drawing class", 'Faker 的绘画教室', 'Lớp vẽ của Faker'),
    meta: L4('T1 · 예능', 'T1 · Variety', 'T1 · 综艺', 'T1 · Giải trí') },
  { id: 'ct3', img: 'watch/ct/ct3.webp', date: '2026-12-04',
    title: L4('제우스의 연습실 입주 브이로그', 'Zeus moves into the practice room', 'Zeus 入驻训练室 Vlog', 'Vlog Zeus chuyển vào phòng tập'),
    meta: L4('T1 · 브이로그', 'T1 · Vlog', 'T1 · Vlog', 'T1 · Vlog') },
  { id: 'ct4', img: 'watch/ct/ct4.webp', date: '2026-12-02',
    title: L4('2027 T1 발표식 비하인드', '2027 T1 reveal: behind the scenes', '2027 T1 发布会幕后', 'Hậu trường lễ công bố T1 2027'),
    meta: L4('T1 · 비하인드', 'T1 · Behind', 'T1 · 幕后', 'T1 · Hậu trường') },
  { id: 'ct5', img: 'watch/ct/ct5.webp', date: '2026-12-01',
    title: L4('소식좌 도련님 페이즈', 'Peyz, the light eater', '小鸟胃少爷 Peyz', 'Peyz ăn ít như mèo'),
    meta: L4('T1 · 쇼츠', 'T1 · Shorts', 'T1 · 短视频', 'T1 · Shorts') },
]

// 실시간 응원에 계속 올라오는 채팅 (차례로 하나씩 올라와요)
export const CHAT_FEED = [
  { user: '정글유미', team: 'gen', text: '이기는 팀 우리팀' },
  { user: '쵸비짱', team: 'gen', text: '젠지 아직 안 끝났다' },
  { user: '미드차이', team: 't1', text: '페이커 폼 미쳤다 진짜' },
  { user: '케리아최고', team: 't1', text: '케리아 이니시 보셨나요' },
  { bot: true, text: L4('T1이 두 번째 드래곤을 가져갔어요', 'T1 took the second dragon', 'T1 拿下了第二条小龙', 'T1 đã lấy con rồng thứ hai'), ask: L4('방금 T1이 두 번째 드래곤을 가져갔어요!', 'T1 just took the second dragon!', 'T1 刚刚拿下了第二条小龙！', 'T1 vừa lấy con rồng thứ hai!') },
  { user: '정글유미', team: 'gen', text: '오너 동선 완벽했다' },
  { user: '농장꿀대지', team: 't1', text: '바론 앞 시야 싸움 긴장된다' },
  { user: '와드지킴이', team: 't1', text: '와드 하나가 경기 바꿨네' },
  { user: '한타요정', team: 'gen', text: '다음 한타 이기면 끝이다' },
  { user: '젠지팬1호', team: 'gen', text: '룰러 한 방이면 뒤집는다' },
]
