// 포로 챗 (챗봇) 정해둔 질문·답변 — 진짜 AI 가 아니라 시안용으로 미리 써둔 답이에요
// keys: 입력한 글에 이 단어가 들어 있으면 이 답을 보여줘요 (한국어·영어·중국어·베트남어)
// text 안의 [[단어|질문id]] 는 밑줄 링크가 되고, 누르면 그 질문을 이어서 물어봐요
// actions: 답 아래 바로가기 버튼 (to: 이동할 화면)

export const CHIPS = ['where', 'superweek', 'playoff', 'next', 'pick']

export const QA = {
  where: {
    q: { ko: '오늘 T1 경기 어디서 봐?', en: 'Where can I watch T1 today?', zh: '今天 T1 的比赛在哪看？', vi: 'Xem trận T1 hôm nay ở đâu?' },
    keys: ['어디서', '어디', 'where', 'watch', '在哪', '哪里看', 'ở đâu', 'xem'],
    a: { ko: '오늘 T1 vs 젠지 경기는 17:00에 치지직·SOOP에서 생중계해! 지금 2세트 진행 중이야.', en: 'T1 vs Gen.G is live at 17:00 KST on CHZZK and SOOP. Game 2 is on right now!', zh: '今天 T1 对 Gen.G 的比赛 17:00 在 CHZZK·SOOP 直播！现在正在进行第2局。', vi: 'T1 vs Gen.G phát trực tiếp lúc 17:00 KST trên CHZZK và SOOP. Ván 2 đang diễn ra!' },
    actions: [{ label: 'poro.goWatch', to: '/watch', play: true }],
  },
  superweek: {
    q: { ko: '슈퍼 위크가 뭐야?', en: 'What is Super Week?', zh: '什么是超级周？', vi: 'Super Week là gì?' },
    keys: ['슈퍼', 'super', '超级', 'siêu'],
    a: { ko: '슈퍼 위크는 [[정규 시즌|season]] 중 라이벌 매치가 한 주에 몰려 있는 특별 주간이야. 이 주 결과로 [[순위|rank]]가 크게 바뀌기도 해서 꼭 챙겨 보는 게 좋아!', en: 'Super Week is a special week during the [[regular season|season]] packed with rivalry matches. It can shake up the [[standings|rank]], so don\'t miss it!', zh: '超级周是[[常规赛|season]]中宿敌对决集中的特别一周，这周的结果常常让[[排名|rank]]大洗牌，一定要看！', vi: 'Super Week là tuần đặc biệt trong [[mùa giải chính|season]], dồn các trận đại chiến. Kết quả tuần này có thể làm [[bảng xếp hạng|rank]] thay đổi lớn!' },
    actions: [{ label: 'poro.superSchedule', to: '/match?seg=schedule' }, { label: 'poro.goWatch', to: '/watch', play: true }],
  },
  playoff: {
    q: { ko: '플레이오프 진출 조건은?', en: 'How do teams make playoffs?', zh: '季后赛晋级条件是什么？', vi: 'Điều kiện vào playoff là gì?' },
    keys: ['플레이오프', 'playoff', '季后赛', 'playoff'],
    a: { ko: '정규 시즌이 끝나면 순위로 레전드·라이즈 그룹을 나눠. 레전드 그룹 상위 팀과 라이즈 그룹을 뚫고 올라온 팀이 플레이오프에 진출해!', en: 'After the regular season, teams split into Legend and Rise groups by rank. Top Legend teams plus the teams that fight through Rise go to playoffs!', zh: '常规赛结束后按排名分为传奇组和崛起组，传奇组前列队伍和从崛起组杀出的队伍晋级季后赛！', vi: 'Hết mùa giải chính, các đội chia thành nhóm Legend và Rise theo thứ hạng. Đội đầu nhóm Legend và đội vượt qua nhóm Rise sẽ vào playoff!' },
    actions: [{ label: 'poro.seeRank', to: '/match?seg=rank' }],
  },
  next: {
    q: { ko: 'T1 다음 경기 언제야?', en: 'When is T1\'s next match?', zh: 'T1 下一场比赛是什么时候？', vi: 'Trận tiếp theo của T1 khi nào?' },
    keys: ['다음', '언제', 'next', 'when', '下一场', '什么时候', 'tiếp theo', 'khi nào'],
    a: { ko: 'T1 다음 경기는 12.17 (목) 17:00, 한화생명e스포츠와 붙어! 알림 켜두면 시작 10분 전에 알려줄게.', en: 'T1 plays Hanwha Life Esports next, Thu 12.17 at 17:00 KST. Turn on alerts and I\'ll ping you 10 minutes before!', zh: 'T1 下一场是 12.17（周四）17:00 对阵韩华生命！打开提醒，开赛前10分钟通知你。', vi: 'Trận tiếp theo của T1 gặp Hanwha Life lúc 17:00 KST thứ Năm 17.12. Bật thông báo để được nhắc trước 10 phút nhé!' },
    actions: [{ label: 'poro.seeSchedule', to: '/match?seg=schedule' }],
  },
  pick: {
    q: { ko: '어느 팀 응원할까?', en: 'Which team should I cheer for?', zh: '我该支持哪支战队？', vi: 'Nên cổ vũ đội nào?' },
    keys: ['응원', '어느 팀', 'cheer', 'which team', '支持', '哪支', 'cổ vũ', 'đội nào'],
    a: { ko: '고민되면 입덕테스트를 해봐! 몇 가지 질문에 답하면 나랑 잘 맞는 팀을 골라줄게.', en: 'Can\'t decide? Try the fan quiz! Answer a few questions and I\'ll match you with a team.', zh: '拿不定主意？来做入坑测试吧！回答几个问题，我帮你找到合拍的战队。', vi: 'Còn phân vân? Thử bài trắc nghiệm nhé! Trả lời vài câu, mình sẽ tìm đội hợp với bạn.' },
    actions: [{ label: 'poro.quiz', to: '/my/quiz' }],
  },
  format: {
    q: { ko: '올해 대회 방식 알려줘', en: 'How does this season work?', zh: '今年的赛制是怎样的？', vi: 'Thể thức giải năm nay thế nào?' },
    keys: ['대회', '방식', '시즌 흐름', 'format', 'season work', '赛制', 'thể thức'],
    a: { ko: '올해 LCK는 이렇게 흘러가! 단계를 누르면 자세히 알려 줄게.', en: 'Here\'s how LCK flows this year! Tap a stage to learn more.', zh: '今年 LCK 是这样进行的！点击阶段了解详情。', vi: 'LCK năm nay diễn ra thế này! Chạm vào từng giai đoạn để xem chi tiết.' },
    timeline: true,
    actions: [{ label: 'poro.seeRank', to: '/match?seg=rank' }],
  },
  season: {
    q: { ko: '정규 시즌이 뭐야?', en: 'What is the regular season?', zh: '什么是常规赛？', vi: 'Mùa giải chính là gì?' },
    keys: ['정규', 'regular', '常规赛', 'mùa giải chính'],
    a: { ko: '정규 시즌은 10개 팀이 서로 맞붙으며 순위를 다투는 기간이야. 여기서 쌓은 순위로 다음 단계 그룹이 정해져!', en: 'In the regular season, all 10 teams face each other and fight for ranking. That ranking decides their next-stage group!', zh: '常规赛期间10支队伍互相对战争夺排名，这里的排名决定下一阶段的分组！', vi: 'Ở mùa giải chính, 10 đội đối đầu nhau để giành thứ hạng. Thứ hạng này quyết định nhóm ở giai đoạn sau!' },
    actions: [{ label: 'poro.seeRank', to: '/match?seg=rank' }],
  },
  rank: {
    q: { ko: '순위는 어떻게 정해져?', en: 'How are standings decided?', zh: '排名怎么决定？', vi: 'Bảng xếp hạng tính thế nào?' },
    keys: ['순위', 'standing', 'rank', '排名', 'xếp hạng'],
    a: { ko: '순위는 이긴 경기 수로 먼저 정하고, 같으면 세트 득실로 가려. 경기 탭에서 지금 순위를 볼 수 있어!', en: 'Standings go by match wins first, then set difference as a tiebreaker. Check the Match tab for the live table!', zh: '排名先看胜场数，相同则看小局净胜。在比赛页可以看到当前排名！', vi: 'Xếp hạng tính theo số trận thắng trước, bằng nhau thì xét hiệu số ván. Xem bảng ở tab Trận đấu nhé!' },
    actions: [{ label: 'poro.seeRank', to: '/match?seg=rank' }],
  },
  cup: {
    q: { ko: 'LCK 컵이 뭐야?', en: 'What is the LCK Cup?', zh: '什么是 LCK 杯？', vi: 'LCK Cup là gì?' },
    keys: ['컵', 'cup', '杯'],
    a: { ko: 'LCK 컵은 시즌을 여는 첫 대회야. 새 로스터들이 처음 맞붙어서 올해 판도를 미리 볼 수 있어!', en: 'The LCK Cup opens the season. New rosters clash for the first time, giving a preview of the year!', zh: 'LCK 杯是开启赛季的第一项赛事，新阵容首次交手，可以提前看今年的格局！', vi: 'LCK Cup là giải mở màn mùa giải. Đội hình mới lần đầu đối đầu, cho thấy trước cục diện năm nay!' },
    actions: [{ label: 'poro.seeSchedule', to: '/match?seg=schedule' }],
  },
  groups: {
    q: { ko: '레전드·라이즈 그룹이 뭐야?', en: 'What are Legend and Rise groups?', zh: '传奇组和崛起组是什么？', vi: 'Nhóm Legend và Rise là gì?' },
    keys: ['레전드', '라이즈', 'legend', 'rise', '传奇', '崛起'],
    a: { ko: '정규 시즌 순위로 위쪽 팀은 레전드 그룹, 아래쪽 팀은 라이즈 그룹으로 나뉘어. 라이즈 그룹도 이기면 플레이오프에 갈 수 있어!', en: 'Top teams from the regular season go to the Legend group, the rest to Rise. Rise teams can still win their way into playoffs!', zh: '常规赛排名靠前的进入传奇组，其余进入崛起组。崛起组赢下来也能进季后赛！', vi: 'Đội xếp trên vào nhóm Legend, còn lại vào nhóm Rise. Đội nhóm Rise thắng vẫn có thể vào playoff!' },
    actions: [{ label: 'poro.seeRank', to: '/match?seg=rank' }],
  },
}

// '올해 대회 방식' 답변 카드의 단계 (cur: 지금 단계)
export const TIMELINE = [
  { id: 'cup', name: { ko: 'LCK 컵', en: 'LCK Cup', zh: 'LCK 杯', vi: 'LCK Cup' }, sub: { ko: '시즌 첫 대회', en: 'Season opener', zh: '赛季首个赛事', vi: 'Giải mở màn' }, done: true },
  { id: 'season', name: { ko: '정규 시즌', en: 'Regular season', zh: '常规赛', vi: 'Mùa giải chính' }, sub: { ko: '10개 팀 순위 경쟁', en: '10 teams race for rank', zh: '10支队伍争排名', vi: '10 đội đua thứ hạng' }, cur: true },
  { id: 'superweek', name: { ko: '슈퍼 위크', en: 'Super Week', zh: '超级周', vi: 'Super Week' }, sub: { ko: '라이벌 매치 주간', en: 'Rivalry week', zh: '宿敌对决周', vi: 'Tuần đại chiến' } },
  { id: 'groups', name: { ko: '레전드 · 라이즈 그룹', en: 'Legend · Rise groups', zh: '传奇 · 崛起组', vi: 'Nhóm Legend · Rise' }, sub: { ko: '순위로 그룹 나눔', en: 'Split by rank', zh: '按排名分组', vi: 'Chia nhóm theo hạng' } },
  { id: 'playoff', name: { ko: '플레이오프 · 결승', en: 'Playoffs · Finals', zh: '季后赛 · 决赛', vi: 'Playoff · Chung kết' }, sub: { ko: '우승 팀 결정', en: 'Crown the champion', zh: '决出冠军', vi: 'Tìm nhà vô địch' } },
]

// 입력한 글에 맞는 답 찾기 (없으면 null)
export function findAnswer(text) {
  const s = text.toLowerCase()
  const order = ['format', 'superweek', 'playoff', 'groups', 'cup', 'season', 'rank', 'next', 'where', 'pick']
  return order.find((id) => QA[id].keys.some((k) => s.includes(k.toLowerCase()))) || null
}
