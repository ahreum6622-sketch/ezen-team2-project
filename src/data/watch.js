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
  { user: '바론스틸러', team: 'gen', crown: true, text: 'ㅋㅋㅋㅋㅋㅋㅋ이게 젠티전이지' },
  { user: '와드지킴이', team: 't1', text: '대상혁' },
  { bot: true, text: L4("지금 '페이커'선수가 트리플킬을 했어요", 'Faker just got a triple kill', "'Faker' 刚刚拿下三杀", "'Faker' vừa có cú triple kill"), ask: L4('방금 페이커가 트리플킬을 달성했어요!', 'Faker just got a triple kill!', 'Faker 刚刚完成了三杀！', 'Faker vừa có cú triple kill!') },
  { user: '한타요정', team: 'gen', text: '얘들아 나 심장 아파 진짜' },
  { user: '미드차이', team: 't1', crown: true, text: '티원 한타 미쳤다 ㄷㄷ' },
]

// 하이라이트 · 자체 콘텐츠: 응원팀마다 목록이 달라요 (팀이 없으면 아래 세 팀 것을 섞어서 보여요)
// 영상을 바꾸려면 그림을 public/images/watch/팀/ 에 넣고(가로 640 × 세로 360) 여기 제목 · 설명 · 날짜만 고치면 돼요
// len: 영상 길이(초)
// yt: 실제 유튜브 영상 번호 (https://www.youtube.com/watch?v=번호). 젠지 · 디플러스 기아 제목과 썸네일은 이 영상에서 가져왔어요. 하이라이트는 모두 LCK 공식 채널 영상이고 날짜는 경기 날이에요
// play: 하이라이트 중 앱 안에서 실제로 재생할 영상 (LCK 공식 채널). 없으면 썸네일만 움직여요
// big: 위 플레이어에 쓰는 큰 그림 (없으면 img 를 같이 써요)
const T1_HL = [
  { id: 'hl3', yt: 'zer8IFbB0TI', play: true, len: 4075, img: 'watch/t1/hl3.webp', date: '2026-09-12',
    title: L4('HLE vs T1 하이라이트', 'HLE vs T1 Highlights', 'HLE vs T1 集锦', 'HLE vs T1 Highlight'),
    meta: L4('2026 LCK 결승 진출전', '2026 LCK Lower Bracket Final', '2026 LCK 败者组决赛', '2026 LCK Chung kết nhánh thua') },
  { id: 'hl4', yt: 'mTMFhaEVx0A', play: true, len: 2854, img: 'watch/t1/hl4.webp', date: '2026-08-21',
    title: L4('KT vs T1 하이라이트', 'KT vs T1 Highlights', 'KT vs T1 集锦', 'KT vs T1 Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'hl1', yt: 'jV634OIsbm0', play: true, len: 2200, img: 'watch/t1/hl1.webp', date: '2026-08-16',
    title: L4('T1 vs GEN 하이라이트', 'T1 vs GEN Highlights', 'T1 vs GEN 集锦', 'T1 vs GEN Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'hl2', yt: 'YEPcPQOXZxg', play: true, len: 2936, img: 'watch/t1/hl2.webp', date: '2026-08-14',
    title: L4('T1 vs DK 하이라이트', 'T1 vs DK Highlights', 'T1 vs DK 集锦', 'T1 vs DK Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'hl5', yt: '8dfCih-qCPk', play: true, len: 2936, img: 'watch/t1/hl5.webp', date: '2026-08-08',
    title: L4('T1 vs HLE 하이라이트', 'T1 vs HLE Highlights', 'T1 vs HLE 集锦', 'T1 vs HLE Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'hl6', yt: 'vstQ3wsCTy8', play: true, len: 1735, img: 'watch/t1/hl6.webp', date: '2026-08-06',
    title: L4('DK vs T1 하이라이트', 'DK vs T1 Highlights', 'DK vs T1 集锦', 'DK vs T1 Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'hl7', yt: '_Akp2GiDLa0', play: true, len: 1761, img: 'watch/t1/hl7.webp', date: '2026-07-29',
    title: L4('T1 vs KT 하이라이트', 'T1 vs KT Highlights', 'T1 vs KT 集锦', 'T1 vs KT Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
]
const GEN_HL = [
  { id: 'gen-hl1', yt: 'Vm_VfOvEVUU', play: true, len: 3838, img: 'watch/gen/hl1.webp', date: '2026-09-13',
    title: L4('GEN vs HLE 하이라이트', 'GEN vs HLE Highlights', 'GEN vs HLE 集锦', 'GEN vs HLE Highlight'),
    meta: L4('2026 LCK 결승', '2026 LCK Grand Final', '2026 LCK 总决赛', '2026 LCK Chung kết') },
  { id: 'gen-hl2', yt: 'bXx9fGhu9QY', play: true, len: 2719, img: 'watch/gen/hl2.webp', date: '2026-09-01',
    title: L4('GEN vs KT 하이라이트', 'GEN vs KT Highlights', 'GEN vs KT 集锦', 'GEN vs KT Highlight'),
    meta: L4('2026 LCK 플레이오프 승자조 2라운드', '2026 LCK Playoffs Upper Round 2', '2026 LCK 季后赛 胜者组第2轮', '2026 LCK Playoffs Nhánh thắng vòng 2') },
  { id: 'gen-hl3', yt: 'D-1g1dedmBw', play: true, len: 2669, img: 'watch/gen/hl3.webp', date: '2026-08-22',
    title: L4('DK vs GEN 하이라이트', 'DK vs GEN Highlights', 'DK vs GEN 集锦', 'DK vs GEN Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'gen-hl4', yt: '39mAUcN7lZY', play: true, len: 2777, img: 'watch/gen/hl4.webp', date: '2026-08-19',
    title: L4('GEN vs KT 하이라이트', 'GEN vs KT Highlights', 'GEN vs KT 集锦', 'GEN vs KT Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'gen-hl5', yt: 'jV634OIsbm0', play: true, len: 2200, img: 'watch/gen/hl5.webp', date: '2026-08-16',
    title: L4('T1 vs GEN 하이라이트', 'T1 vs GEN Highlights', 'T1 vs GEN 集锦', 'T1 vs GEN Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'gen-hl6', yt: 'gWln4AuWo3Y', play: true, len: 1693, img: 'watch/gen/hl6.webp', date: '2026-08-13',
    title: L4('GEN vs HLE 하이라이트', 'GEN vs HLE Highlights', 'GEN vs HLE 集锦', 'GEN vs HLE Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'gen-hl7', yt: '6e82-9TqfZk', play: true, len: 1933, img: 'watch/gen/hl7.webp', date: '2026-08-01',
    title: L4('GEN vs DK 하이라이트', 'GEN vs DK Highlights', 'GEN vs DK 集锦', 'GEN vs DK Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
]
const DK_HL = [
  { id: 'dk-hl1', yt: '3cvQeyOEJr0', play: true, len: 4131, img: 'watch/dk/hl1.webp', date: '2026-09-04',
    title: L4('KT vs DK 하이라이트', 'KT vs DK Highlights', 'KT vs DK 集锦', 'KT vs DK Highlight'),
    meta: L4('2026 LCK 플레이오프 패자조 2라운드', '2026 LCK Playoffs Lower Round 2', '2026 LCK 季后赛 败者组第2轮', '2026 LCK Playoffs Nhánh thua vòng 2') },
  { id: 'dk-hl2', yt: 'xQ2ZYI4XZL0', play: true, len: 3365, img: 'watch/dk/hl2.webp', date: '2026-08-30',
    title: L4('DK vs KT 하이라이트', 'DK vs KT Highlights', 'DK vs KT 集锦', 'DK vs KT Highlight'),
    meta: L4('2026 LCK 플레이오프 승자조 1라운드', '2026 LCK Playoffs Upper Round 1', '2026 LCK 季后赛 胜者组第1轮', '2026 LCK Playoffs Nhánh thắng vòng 1') },
  { id: 'dk-hl3', yt: 'D-1g1dedmBw', play: true, len: 2669, img: 'watch/dk/hl3.webp', date: '2026-08-22',
    title: L4('DK vs GEN 하이라이트', 'DK vs GEN Highlights', 'DK vs GEN 集锦', 'DK vs GEN Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'dk-hl4', yt: 'c3QdrFHgxTU', play: true, len: 2159, img: 'watch/dk/hl4.webp', date: '2026-08-20',
    title: L4('DK vs HLE 하이라이트', 'DK vs HLE Highlights', 'DK vs HLE 集锦', 'DK vs HLE Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'dk-hl5', yt: 'YEPcPQOXZxg', play: true, len: 2936, img: 'watch/dk/hl5.webp', date: '2026-08-14',
    title: L4('T1 vs DK 하이라이트', 'T1 vs DK Highlights', 'T1 vs DK 集锦', 'T1 vs DK Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
  { id: 'dk-hl6', yt: '5x8oIChMtIQ', play: true, len: 1655, img: 'watch/dk/hl6.webp', date: '2026-08-12',
    title: L4('KT vs DK 하이라이트', 'KT vs DK Highlights', 'KT vs DK 集锦', 'KT vs DK Highlight'),
    meta: L4('2026 LCK 레전드 그룹', '2026 LCK Legend Group', '2026 LCK 传奇组', '2026 LCK Bảng Huyền Thoại') },
]
export const HIGHLIGHTS = {
  t1: T1_HL, gen: GEN_HL, dk: DK_HL,
  none: [DK_HL[0], T1_HL[0], GEN_HL[1], T1_HL[1], GEN_HL[2], T1_HL[2], DK_HL[3]],
}

const T1_CT = [
  { id: 'ct1', yt: 'z3AqUxGwmBE', len: 85, img: 'watch/t1/ct1.webp', big: 'watch/t1/ct1-big.webp', date: '2026-12-27',
    title: L4('2027년도 셔터 올립니다.', 'Opening the shutters for 2027', '2027 年度，开张啦', 'Mở cửa năm 2027'),
    meta: L4('T1 · 2027 멤버십', 'T1 · 2027 Membership', 'T1 · 2027 会员', 'T1 · Membership 2027') },
  { id: 'ct2', yt: 'swcaCabrgQ8', len: 666, img: 'watch/t1/ct2.webp', date: '2026-10-19',
    title: L4('잘 다녀오겠습니다!', 'We will be back!', '我们出发啦！', 'Chúng tôi lên đường đây!'),
    meta: L4('T1 · 월즈 출정식', 'T1 · Worlds Send-off', 'T1 · 全球总决赛出征仪式', 'T1 · Lễ xuất quân CKTG') },
  { id: 'ct3', yt: 'J3DWSjTdoLI', len: 463, img: 'watch/t1/ct3.webp', date: '2026-08-20',
    title: L4('빛나는 우리에게, 앞으로 더 눈부시게 달려갈 너에게', 'To our shining past, and the bright journey ahead', '致闪耀的我们，致更加耀眼前行的你', 'Gửi chúng ta rực rỡ và hành trình phía trước'),
    meta: L4('T1 · 홈그라운드', 'T1 · Home Ground', 'T1 · 主场赛', 'T1 · Home Ground') },
  { id: 'ct4', yt: 'eH-uzxExvYA', len: 269, img: 'watch/t1/ct4.webp', date: '2026-05-07',
    title: L4('끝나지 않은 노래, 끝나지 않은 이야기', 'A song and a story that never end', '未完的歌，未完的故事', 'Bài ca chưa dứt, câu chuyện chưa kết'),
    meta: L4('T1 · 홈그라운드', 'T1 · Home Ground', 'T1 · 主场赛', 'T1 · Home Ground') },
  { id: 'ct5', yt: 'h5lb_v34CwI', len: 4884, img: 'watch/t1/ct5.webp', date: '2026-05-03',
    title: L4('Cry, Monster. Smile, Genius.', 'Cry, Monster. Smile, Genius.', 'Cry, Monster. Smile, Genius.', 'Cry, Monster. Smile, Genius.'),
    meta: L4('T1 · CARVED', 'T1 · CARVED', 'T1 · CARVED', 'T1 · CARVED') },
]
const GEN_CT = [
  { id: 'gen-ct1', yt: 'l_hD_CAG9oY', len: 669, img: 'watch/gen/ct1.webp', date: '2026-12-29',
    title: L4('우리의 2026년, 찬란하게 빛났던 밤', 'Our 2026, a night that shone', '我们的2026 璀璨之夜', '2026 của chúng ta, một đêm rực rỡ'),
    meta: L4('Gen.G · 2026 LCK AWARDS 비하인드', 'Gen.G · 2026 LCK Awards Behind', 'Gen.G · 2026 LCK 颁奖典礼幕后', 'Gen.G · Hậu trường LCK Awards 2026') },
  { id: 'gen-ct2', yt: '9Ppow9TIbrw', len: 731, img: 'watch/gen/ct2.webp', date: '2026-12-24',
    title: L4('난 여기서 반죽을 안 섞는 선택을 해버려', 'I choose not to mix the batter', '我选择不搅拌面糊', 'Tôi chọn không trộn bột'),
    meta: L4('Gen.G · 예능', 'Gen.G · Variety', 'Gen.G · 综艺', 'Gen.G · Giải trí') },
  { id: 'gen-ct3', yt: '6LFBpAXyego', len: 1009, img: 'watch/gen/ct3.webp', date: '2026-11-17',
    title: L4('서로의 빛이 되어 함께 달려온 우리', 'We ran together as each other\'s light', '互为光芒 一路同行', 'Cùng chạy, là ánh sáng của nhau'),
    meta: L4('Gen.G · 월즈 결승전 비하인드', 'Gen.G · Worlds Final Behind', 'Gen.G · 全球总决赛决赛幕后', 'Gen.G · Hậu trường chung kết CKTG') },
  { id: 'gen-ct4', yt: 'nLl_4bnJ9yA', len: 1244, img: 'watch/gen/ct4.webp', date: '2026-11-11',
    title: L4('마침내 꿈꾸던 무대를 향해', 'Toward the stage we dreamed of', '终于迈向梦想的舞台', 'Hướng tới sân khấu mơ ước'),
    meta: L4('Gen.G · 월즈 4강 비하인드', 'Gen.G · Worlds Semis Behind', 'Gen.G · 全球总决赛四强幕后', 'Gen.G · Hậu trường bán kết CKTG') },
  { id: 'gen-ct5', yt: '69rts7gcty4', len: 677, img: 'watch/gen/ct5.webp', date: '2026-11-03',
    title: L4('미국 코스트코 파밍', 'Farming at a US Costco', '美国 Costco 大扫荡', 'Càn quét Costco ở Mỹ'),
    meta: L4('Gen.G · 예능', 'Gen.G · Variety', 'Gen.G · 综艺', 'Gen.G · Giải trí') },
]
const DK_CT = [
  { id: 'dk-ct1', yt: 'sWtO3OSF1k4', len: 215, img: 'watch/dk/ct1.webp', date: '2026-11-16',
    title: L4('Worlds 2026 RECAP', 'Worlds 2026 RECAP', 'Worlds 2026 RECAP', 'Worlds 2026 RECAP'),
    meta: L4('Dplus Kia · 비하인드', 'Dplus Kia · Behind', 'Dplus Kia · 幕后', 'Dplus Kia · Hậu trường') },
  { id: 'dk-ct2', yt: 'HO5CPhBrYlM', len: 229, img: 'watch/dk/ct2.webp', date: '2026-10-30',
    title: L4('텍사스는 바베큐다 (feat. 신금재의 먹방)', 'Texas means BBQ (feat. Smash)', '德州就是烧烤 (feat. Smash)', 'Texas là BBQ (feat. Smash)'),
    meta: L4('Dplus Kia · 예능', 'Dplus Kia · Variety', 'Dplus Kia · 综艺', 'Dplus Kia · Giải trí') },
  { id: 'dk-ct3', yt: 'VVifvKabX2o', len: 814, img: 'watch/dk/ct3.webp', date: '2026-10-21',
    title: L4('우리가 담고 싶은 한 장의 사진', 'The one photo we want to take', '我们想留下的一张照片', 'Tấm ảnh chúng tôi muốn lưu giữ'),
    meta: L4('Dplus Kia · Worlds 2026', 'Dplus Kia · Worlds 2026', 'Dplus Kia · Worlds 2026', 'Dplus Kia · Worlds 2026') },
  { id: 'dk-ct4', yt: 'EOLA8JI92rg', len: 574, img: 'watch/dk/ct4.webp', date: '2026-09-21',
    title: L4('/msg "오 너#111" ㄱㄱ', '/msg "오 너#111" ㄱㄱ', '/msg "오 너#111" ㄱㄱ', '/msg "오 너#111" ㄱㄱ'),
    meta: L4('Dplus Kia · 예능', 'Dplus Kia · Variety', 'Dplus Kia · 综艺', 'Dplus Kia · Giải trí') },
  { id: 'dk-ct5', yt: 't2ZdBboX7_g', len: 470, img: 'watch/dk/ct5.webp', date: '2026-09-08',
    title: L4('“우리 탑 우스 형이다”', '"Our top laner is Zeus"', '“我们的上单是 Zeus 哥”', '"Top của bọn em là anh Zeus"'),
    meta: L4('Dplus Kia · 예능', 'Dplus Kia · Variety', 'Dplus Kia · 综艺', 'Dplus Kia · Giải trí') },
]
export const ORIGINALS = {
  t1: T1_CT, gen: GEN_CT, dk: DK_CT,
  none: [GEN_CT[0], T1_CT[0], GEN_CT[1], DK_CT[0], T1_CT[1]],
}

// 실시간 응원에 계속 올라오는 채팅 (차례로 하나씩 올라와요)
export const CHAT_FEED = [
  { user: '정글유미', team: 'gen', text: '이기는 팀 우리팀' },
  { user: '쵸비짱', team: 'gen', text: '젠지 아직 안 끝났다' },
  { user: '미드차이', team: 't1', crown: true, text: '페이커 폼 미쳤다 진짜' },
  { user: '케리아최고', team: 't1', text: '케리아 이니시 보셨나요' },
  { bot: true, text: L4('T1이 두 번째 드래곤을 가져갔어요', 'T1 took the second dragon', 'T1 拿下了第二条小龙', 'T1 đã lấy con rồng thứ hai'), ask: L4('방금 T1이 두 번째 드래곤을 가져갔어요!', 'T1 just took the second dragon!', 'T1 刚刚拿下了第二条小龙！', 'T1 vừa lấy con rồng thứ hai!') },
  { user: '정글유미', team: 'gen', text: '오너 동선 완벽했다' },
  { user: '농장꿀대지', team: 't1', text: '바론 앞 시야 싸움 긴장된다' },
  { user: '와드지킴이', team: 't1', text: '와드 하나가 경기 바꿨네' },
  { user: '한타요정', team: 'gen', text: '다음 한타 이기면 끝이다' },
  { user: '젠지팬1호', team: 'gen', text: '룰러 한 방이면 뒤집는다' },
]
