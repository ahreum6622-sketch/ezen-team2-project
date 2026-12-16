// 공지사항·소식 (시안용 예시 데이터)
// type: transfer 이적시장 · fanmeet 팬미팅 · event 행사

export const NEWS = [
  {
    id: 'n1', team: 't1', type: 'transfer', date: '2026-12-14', main: true, teamMain: true, img: 'news/zeus.webp',
    title: { ko: '제우스, T1으로 돌아오다', en: 'Zeus returns to T1', zh: 'Zeus 回归 T1', vi: 'Zeus trở lại T1' },
    body: {
      ko: '탑 라이너 제우스가 2027 시즌 T1 로스터에 합류합니다. 자세한 일정은 T1 공식 채널 공지를 확인하세요.',
      en: 'Top laner Zeus joins the T1 roster for the 2027 season. Check T1’s official channels for details.',
      zh: '上单 Zeus 加入 T1 2027 赛季阵容。详情请查看 T1 官方公告。',
      vi: 'Đường trên Zeus gia nhập đội hình T1 mùa 2027. Xem chi tiết trên kênh chính thức của T1.',
    },
  },
  {
    id: 'n2', team: 'hle', type: 'fanmeet', date: '2026-12-13', main: true, img: 'news/hle.webp',
    title: { ko: '한화생명 팬미팅 개최', en: 'Hanwha Life fan meeting', zh: '韩华生命粉丝见面会', vi: 'Buổi gặp mặt fan Hanwha Life' },
    body: {
      ko: '한화생명e스포츠가 연말 팬미팅을 엽니다. 신청 방법은 구단 공식 공지를 확인하세요.',
      en: 'Hanwha Life Esports is holding a year-end fan meeting. See the team’s official notice to apply.',
      zh: '韩华生命电竞将举办年终粉丝见面会，报名方式请见俱乐部官方公告。',
      vi: 'Hanwha Life Esports tổ chức buổi gặp mặt fan cuối năm. Xem thông báo chính thức để đăng ký.',
    },
  },
  {
    id: 'n3', team: 'gen', type: 'transfer', date: '2026-12-12', thumb: 'news/nt-gen.webp',
    title: { ko: '젠지, 2027 시즌 로스터 공개', en: 'Gen.G reveals 2027 roster', zh: 'Gen.G 公布 2027 赛季阵容', vi: 'Gen.G công bố đội hình 2027' },
  },
  {
    id: 'n4', team: 'dk', type: 'fanmeet', date: '2026-12-11', thumb: 'news/nt-dk.webp',
    title: { ko: 'DK 연말 팬미팅 개최 안내', en: 'DK year-end fan meeting', zh: 'DK 年终粉丝见面会', vi: 'DK gặp mặt fan cuối năm' },
  },
  {
    id: 'n5', team: 't1', type: 'transfer', date: '2026-12-10', thumb: 'news/nt-t1roster.webp',
    title: { ko: 'T1, 2027 시즌 선수단 계약 완료', en: 'T1 completes 2027 roster contracts', zh: 'T1 完成 2027 赛季签约', vi: 'T1 hoàn tất hợp đồng mùa 2027' },
  },
  {
    id: 'n6', team: 'ns', type: 'fanmeet', date: '2026-12-09', thumb: 'news/nt-ns.webp',
    title: { ko: '농심 레드포스 웰컴 팬미팅', en: 'Nongshim RedForce welcome fan meeting', zh: '农心 RedForce 欢迎见面会', vi: 'Nongshim RedForce gặp mặt chào đón' },
  },
  {
    id: 'n7', team: 't1', type: 'fanmeet', date: '2026-12-08', teamMain: true, img: 'news/trophy.webp',
    title: { ko: '우승 트로피 투어 팬 사인회 안내', en: 'Trophy tour fan signing', zh: '冠军奖杯巡展签名会', vi: 'Ký tặng fan – tour cúp vô địch' },
    teamTitle: { ko: '트로피 투어 팬 사인회 안내', en: 'Trophy tour fan signing', zh: '奖杯巡展签名会', vi: 'Ký tặng fan – tour cúp' },
  },
  {
    id: 'n8', team: 't1', type: 'fanmeet', date: '2026-12-06', thumb: 'news/nt-winter.webp',
    title: { ko: 'T1 윈터 팬미팅 신청 안내', en: 'T1 winter fan meeting sign-up', zh: 'T1 冬季粉丝见面会报名', vi: 'Đăng ký gặp mặt fan mùa đông T1' },
  },
  {
    id: 'n9', team: 't1', type: 'fanmeet', date: '2026-12-03', thumb: 'news/nt-home.webp',
    title: { ko: 'T1 홈그라운드 팬 초청 행사 안내', en: 'T1 home ground fan event', zh: 'T1 主场粉丝邀请活动', vi: 'Sự kiện mời fan sân nhà T1' },
  },
  {
    id: 'n10', team: 't1', type: 'transfer', date: '2026-12-02', thumb: 'news/nt-letter.webp',
    title: { ko: '제우스, 복귀 소감 팬 레터 공개', en: 'Zeus shares a letter to fans on his return', zh: 'Zeus 公开回归感言信', vi: 'Zeus gửi thư cho fan khi trở lại' },
  },
]

// 홈 공지 카드 (행사 일정)
export const EVENTS = [
  { id: 'e6', team: 't1', teamOnly: true, date: '12.24', state: 'apply', d: 8, img: 'news/notice-win.webp', title: { ko: 'T1 우승 기념 팬미팅 개최', en: 'T1 championship fan meeting', zh: 'T1 夺冠纪念粉丝见面会', vi: 'Fan meeting mừng chức vô địch T1' } },
  { id: 'e1', team: 'hle', date: '12.20', state: 'apply', d: 4, title: { ko: '한화생명 슈퍼팀 출정 팬페스타', en: 'Hanwha Life fan festa', zh: '韩华生命出征粉丝节', vi: 'Hanwha Life fan festa' } },
  { id: 'e2', team: 't1', date: '12.12', state: 'news', ago: 2, img: 'news/notice-zeus-back.webp', title: { ko: '제우스, T1으로 돌아오다', en: 'Zeus returns to T1', zh: 'Zeus 回归 T1', vi: 'Zeus trở lại T1' }, news: 'n1' },
  { id: 'e3', team: 'ns', date: '01.10', state: 'soon', d: 25, title: { ko: '농심 데프트 웰컴백 토크쇼', en: 'Nongshim welcome-back talk show', zh: '农心欢迎回归脱口秀', vi: 'Talk show chào mừng trở lại' } },
  { id: 'e4', team: 't1', date: '12.27', state: 'apply', d: 11, img: 'news/notice-winter.webp', title: { ko: 'T1 윈터 팬미팅 신청 안내', en: 'T1 winter fan meeting', zh: 'T1 冬季粉丝见面会', vi: 'T1 gặp mặt fan mùa đông' } },
  { id: 'e5', team: 'gen', date: '12.22', state: 'apply', d: 6, title: { ko: '젠지 연말 팬 파티', en: 'Gen.G year-end fan party', zh: 'Gen.G 年终粉丝派对', vi: 'Tiệc fan cuối năm Gen.G' } },
]

// 이적 소식 (팀 로스터 탭)
export const TRANSFERS = [
  { id: 'tr1', date: '11.25', player: 'zeus', from: 'hle', to: 't1' },
  { id: 'tr2', date: '11.20', player: 'doran', from: 't1', to: 'dk' },
  { id: 'tr3', date: '11.21', player: 'kiin', from: 'gen', to: 'hle' },
  { id: 'tr4', date: '11.21', player: 'canyon', from: 'gen', to: 'hle' },
  { id: 'tr5', date: '11.20', player: 'kanavi', from: 'hle', to: 'dk' },
  { id: 'tr6', date: '11.19', player: 'raptor', from: 'bfx', to: 'kt' },
  { id: 'tr7', date: '11.19', player: 'taeyoon', from: 'bfx', to: 'kt' },
  { id: 'tr8', date: '11.19', player: 'kellin', from: 'bfx', to: 'kt' },
  { id: 'tr9', date: '12.04', player: 'lucid', from: 'dk', to: 'drx' },
  { id: 'tr10', date: '12.04', player: 'duro', from: 'gen', to: 'drx' },
]
