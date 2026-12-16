// 알림 센터 목록 (시안용 예시 데이터)
// type: match 경기 · ticket 예매 · goods 굿즈 · notice 공지
// to: 누르면 이동할 화면 주소
export const NOTIFICATIONS = [
  { id: 'nt1', type: 'match', team: 't1', when: 'today', time: '16:50', to: '/watch',
    title: { ko: '곧 경기 시작! T1 vs GEN', en: 'Starting soon: T1 vs GEN', zh: '即将开赛：T1 vs GEN', vi: 'Sắp bắt đầu: T1 vs GEN' },
    body: { ko: '17:00 · 치지직 · SOOP에서 볼 수 있어요', en: '17:00 KST · Watch on CHZZK · SOOP', zh: '17:00 · 可在 CHZZK · SOOP 观看', vi: '17:00 KST · Xem trên CHZZK · SOOP' } },
  { id: 'nt2', type: 'ticket', team: 't1', when: 'today', time: '10:00', to: '/match?seg=ticket',
    title: { ko: 'T1 vs DK 예매 오픈 D-2', en: 'T1 vs DK tickets open in 2 days', zh: 'T1 vs DK 售票 D-2', vi: 'Vé T1 vs DK mở bán sau 2 ngày' },
    body: { ko: '12.18 (금) 14:00 KST · NOL 티켓', en: 'Fri 12.18 14:00 KST · NOL Ticket', zh: '12.18 (周五) 14:00 KST · NOL 票务', vi: 'T6 18.12 14:00 KST · NOL Ticket' } },
  { id: 'nt3', type: 'goods', team: 't1', when: 'today', time: '09:00', to: '/goods/t1-jersey-2027',
    title: { ko: 'T1 2027 유니폼 발매 D-4', en: 'T1 2027 jersey drops in 4 days', zh: 'T1 2027 队服 D-4 发售', vi: 'Áo đấu T1 2027 ra mắt sau 4 ngày' },
    body: { ko: '12.20 (일) 12:00 KST · T1 공식 스토어', en: 'Sun 12.20 12:00 KST · T1 Official Store', zh: '12.20 (周日) 12:00 KST · T1 官方商店', vi: 'CN 20.12 12:00 KST · Cửa hàng T1' } },
  { id: 'nt4', type: 'match', team: 'gen', when: 'week', time: '12.13', to: '/match/m-gen-hle-1213',
    title: { ko: '경기 종료 · GEN 3 : 2 HLE', en: 'Final · GEN 3 : 2 HLE', zh: '比赛结束 · GEN 3 : 2 HLE', vi: 'Kết thúc · GEN 3 : 2 HLE' },
    body: { ko: '5세트 명승부 하이라이트를 확인하세요', en: 'Watch the Game 5 highlights', zh: '观看第五局精彩集锦', vi: 'Xem highlight ván 5' } },
  { id: 'nt5', type: 'notice', team: 't1', when: 'week', time: '12.14', to: '/home/notice',
    title: { ko: '제우스, T1으로 돌아오다', en: 'Zeus returns to T1', zh: 'Zeus 回归 T1', vi: 'Zeus trở lại T1' },
    body: { ko: '이적시장 소식', en: 'Transfer news', zh: '转会消息', vi: 'Tin chuyển nhượng' } },
  { id: 'nt6', type: 'goods', team: 't1', when: 'week', time: '12.11', to: '/goods/t1-keyring',
    title: { ko: '재입고 알림 신청 완료', en: 'Restock alert set', zh: '已设置补货提醒', vi: 'Đã đăng ký báo hàng về' },
    body: { ko: '2025 월드 챔피언 T1 티버 열쇠고리', en: '2025 World Champion T1 Keyring', zh: '2025 世界冠军 T1 钥匙扣', vi: 'Móc khóa T1 vô địch thế giới 2025' } },
]
