// 알림 센터 목록 (시안용 예시 데이터)
// type: match 경기 · ticket 예매 · goods 굿즈 · notice 공지
// to: 누르면 이동할 화면 주소
// when: today(오늘 받은 알림) · past(이전 알림) / ago: 오늘 알림은 몇 시간 전, date: 이전 알림 날짜
export const NOTIFICATIONS = [
  { id: 'nt1', type: 'match', team: 't1', when: 'today', ago: 2, to: '/watch',
    title: { ko: '곧 경기 시작! T1 vs GEN', en: 'Starting soon: T1 vs GEN', zh: '即将开赛：T1 vs GEN', vi: 'Sắp bắt đầu: T1 vs GEN' },
    body: { ko: '치지직 · SOOP에서 볼 수 있어요', en: 'Watch on CHZZK · SOOP', zh: '可在 CHZZK · SOOP 观看', vi: 'Xem trên CHZZK · SOOP' } },
  { id: 'nt3', type: 'goods', team: 't1', when: 'today', ago: 14, to: '/goods/t1-jersey-2027',
    title: { ko: 'T1 2027 유니폼 발매 D-4', en: 'T1 2027 jersey drops in 4 days', zh: 'T1 2027 队服 D-4 发售', vi: 'Áo đấu T1 2027 ra mắt sau 4 ngày' },
    body: { ko: '12.20 (일) 12:00 T1 공식 스토어에서 만나요', en: 'Sun 12.20 12:00 KST at the T1 Official Store', zh: '12.20（周日）12:00 T1 官方商店见', vi: 'CN 20.12 12:00 KST tại cửa hàng T1' } },
  { id: 'nt5', type: 'notice', team: 't1', when: 'past', date: '2026-12-14', to: '/home/notice',
    title: { ko: '제우스, T1으로 돌아오다', en: 'Zeus returns to T1', zh: 'Zeus 回归 T1', vi: 'Zeus trở lại T1' },
    body: { ko: '이적시장 소식', en: 'Transfer news', zh: '转会消息', vi: 'Tin chuyển nhượng' } },
  { id: 'nt7', type: 'match', team: 't1', when: 'past', date: '2026-12-13', to: '/match/m-t1-kt-1212',
    title: { ko: '경기 종료 · T1 2 : 1 KT', en: 'Final · T1 2 : 1 KT', zh: '比赛结束 · T1 2 : 1 KT', vi: 'Kết thúc · T1 2 : 1 KT' },
    body: { ko: '하이라이트 업로드 완료', en: 'Highlights are up', zh: '集锦已上传', vi: 'Đã đăng highlight' } },
  { id: 'nt6', type: 'goods', team: 't1', when: 'past', date: '2026-12-11', to: '/goods/t1-keyring',
    title: { ko: '재입고 알림 신청 완료', en: 'Restock alert set', zh: '已设置补货提醒', vi: 'Đã đăng ký báo hàng về' },
    body: { ko: 'T1 티버 열쇠고리', en: 'T1 Tibbers keyring', zh: 'T1 提伯斯钥匙扣', vi: 'Móc khóa Tibbers T1' } },
]

// 디플러스 기아 · 젠지 모드 알림 (T1 알림과 같은 구성)
const DK_NOTI = [
  { id: 'dk1', type: 'match', team: 'dk', when: 'today', ago: 2, to: '/match',
    title: { ko: '내일 경기 예정 · KT vs DK', en: 'Tomorrow: KT vs DK', zh: '明日比赛：KT vs DK', vi: 'Ngày mai: KT vs DK' },
    body: { ko: '12.17 (목) 19:30 · 치지직 · SOOP에서 볼 수 있어요', en: 'Thu 12.17 19:30 · Watch on CHZZK · SOOP', zh: '12.17（周四）19:30 · 可在 CHZZK · SOOP 观看', vi: 'T5 17.12 19:30 · Xem trên CHZZK · SOOP' } },
  { id: 'dk3', type: 'goods', team: 'dk', when: 'today', ago: 14, to: '/team',
    title: { ko: '디플러스 기아 2027 유니폼 발매 D-4', en: 'Dplus KIA 2027 jersey drops in 4 days', zh: 'Dplus KIA 2027 队服 D-4 发售', vi: 'Áo đấu Dplus KIA 2027 ra mắt sau 4 ngày' },
    body: { ko: '12.20 (일) 12:00 공식 스토어에서 만나요', en: 'Sun 12.20 12:00 KST at the official store', zh: '12.20（周日）12:00 官方商店见', vi: 'CN 20.12 12:00 KST tại cửa hàng chính thức' } },
  { id: 'dk5', type: 'notice', team: 'dk', when: 'past', date: '2026-12-14', to: '/home/notice',
    title: { ko: '디플러스 기아 2027 시즌 로스터 발표', en: 'Dplus KIA 2027 roster announced', zh: 'Dplus KIA 公布 2027 赛季阵容', vi: 'Dplus KIA công bố đội hình 2027' },
    body: { ko: '이적시장 소식', en: 'Transfer news', zh: '转会消息', vi: 'Tin chuyển nhượng' } },
  { id: 'dk7', type: 'match', team: 'dk', when: 'past', date: '2026-12-13', to: '/match',
    title: { ko: '경기 종료 · DK 2 : 0 BRO', en: 'Final · DK 2 : 0 BRO', zh: '比赛结束 · DK 2 : 0 BRO', vi: 'Kết thúc · DK 2 : 0 BRO' },
    body: { ko: '하이라이트 업로드 완료', en: 'Highlights are up', zh: '集锦已上传', vi: 'Đã đăng highlight' } },
  { id: 'dk6', type: 'goods', team: 'dk', when: 'past', date: '2026-12-11', to: '/team',
    title: { ko: '재입고 알림 신청 완료', en: 'Restock alert set', zh: '已设置补货提醒', vi: 'Đã đăng ký báo hàng về' },
    body: { ko: '디플러스 기아 공식 응원봉', en: 'Dplus KIA official light stick', zh: 'Dplus KIA 官方应援棒', vi: 'Gậy cổ vũ chính thức Dplus KIA' } },
]
const GEN_NOTI = [
  { id: 'gen1', type: 'match', team: 'gen', when: 'today', ago: 2, to: '/watch',
    title: { ko: '곧 경기 시작! GEN vs T1', en: 'Starting soon: GEN vs T1', zh: '即将开赛：GEN vs T1', vi: 'Sắp bắt đầu: GEN vs T1' },
    body: { ko: '치지직 · SOOP에서 볼 수 있어요', en: 'Watch on CHZZK · SOOP', zh: '可在 CHZZK · SOOP 观看', vi: 'Xem trên CHZZK · SOOP' } },
  { id: 'gen3', type: 'goods', team: 'gen', when: 'today', ago: 14, to: '/team',
    title: { ko: '젠지 2027 유니폼 발매 D-4', en: 'Gen.G 2027 jersey drops in 4 days', zh: 'Gen.G 2027 队服 D-4 发售', vi: 'Áo đấu Gen.G 2027 ra mắt sau 4 ngày' },
    body: { ko: '12.20 (일) 12:00 공식 스토어에서 만나요', en: 'Sun 12.20 12:00 KST at the official store', zh: '12.20（周日）12:00 官方商店见', vi: 'CN 20.12 12:00 KST tại cửa hàng chính thức' } },
  { id: 'gen5', type: 'notice', team: 'gen', when: 'past', date: '2026-12-14', to: '/home/notice',
    title: { ko: '젠지 2027 시즌 로스터 발표', en: 'Gen.G 2027 roster announced', zh: 'Gen.G 公布 2027 赛季阵容', vi: 'Gen.G công bố đội hình 2027' },
    body: { ko: '이적시장 소식', en: 'Transfer news', zh: '转会消息', vi: 'Tin chuyển nhượng' } },
  { id: 'gen7', type: 'match', team: 'gen', when: 'past', date: '2026-12-13', to: '/match',
    title: { ko: '경기 종료 · GEN 3 : 2 HLE', en: 'Final · GEN 3 : 2 HLE', zh: '比赛结束 · GEN 3 : 2 HLE', vi: 'Kết thúc · GEN 3 : 2 HLE' },
    body: { ko: '하이라이트 업로드 완료', en: 'Highlights are up', zh: '集锦已上传', vi: 'Đã đăng highlight' } },
  { id: 'gen6', type: 'goods', team: 'gen', when: 'past', date: '2026-12-11', to: '/team',
    title: { ko: '재입고 알림 신청 완료', en: 'Restock alert set', zh: '已设置补货提醒', vi: 'Đã đăng ký báo hàng về' },
    body: { ko: '젠지 공식 응원봉', en: 'Gen.G official light stick', zh: 'Gen.G 官方应援棒', vi: 'Gậy cổ vũ chính thức Gen.G' } },
]
// 라이트팬(응원팀 없음): 응원팀 소식 없이 LCK 전체 알림만
const LIGHT_NOTI = [
  { id: 'lf1', type: 'match', team: null, when: 'today', ago: 2, to: '/watch',
    title: { ko: '곧 경기 시작! T1 vs GEN', en: 'Starting soon: T1 vs GEN', zh: '即将开赛：T1 vs GEN', vi: 'Sắp bắt đầu: T1 vs GEN' },
    body: { ko: '치지직 · SOOP에서 볼 수 있어요', en: 'Watch on CHZZK · SOOP', zh: '可在 CHZZK · SOOP 观看', vi: 'Xem trên CHZZK · SOOP' } },
  { id: 'lf5', type: 'notice', team: null, when: 'past', date: '2026-12-14', to: '/home/notice',
    title: { ko: 'LCK 2027 시즌 일정 공개', en: 'LCK 2027 season schedule is out', zh: 'LCK 2027 赛季赛程公布', vi: 'Lịch mùa giải LCK 2027 đã có' },
    body: { ko: 'LCK 공지', en: 'LCK notice', zh: 'LCK 公告', vi: 'Thông báo LCK' } },
  { id: 'lf7', type: 'match', team: null, when: 'past', date: '2026-12-13', to: '/match',
    title: { ko: '경기 종료 · GEN 3 : 2 HLE', en: 'Final · GEN 3 : 2 HLE', zh: '比赛结束 · GEN 3 : 2 HLE', vi: 'Kết thúc · GEN 3 : 2 HLE' },
    body: { ko: '하이라이트 업로드 완료', en: 'Highlights are up', zh: '集锦已上传', vi: 'Đã đăng highlight' } },
]
// 응원팀에 맞는 알림 목록 (T1 · 디플러스 기아 · 젠지, 그 밖은 라이트팬)
export const notisFor = (teamId) => ({ t1: NOTIFICATIONS, dk: DK_NOTI, gen: GEN_NOTI })[teamId] || LIGHT_NOTI
