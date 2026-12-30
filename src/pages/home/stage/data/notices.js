// 홈에 보이는 공지 5개. 12.22 디플러스 기아 입장문은 무거운 소식이라 '더보기'에만 둠
export const HOME_NOTICES = [
  {
    date: '12.18',
    title: 'LCK 규정집 업데이트 안내',
    body: '2027 시즌을 앞두고 LCK 규정 일부가 바뀌었어요.',
    url: 'https://lolesports.com/ko-KR/news/2027-lck-rulebook-update-announcement',
    points: [
      '로스터: 최소 인원 승인 규정 변경',
      '트레이드: 금지 기간의 시작 시점을 명확하게',
      '코치 보이스: 2027 시즌에는 진행하지 않을 예정',
    ],
  },
  {
    date: '12.16',
    title: '2026 LCK 어워드 올해의 선수 발표',
    body: '올해의 선수는 젠지 ‘쵸비’ 정지훈이에요.',
    url: 'https://lolesports.com/ko-KR/news/2026-lck-awards-player-of-the-year',
    points: ['올해의 선수: 쵸비 정지훈 (GEN)', '투표 점수: 116점', '함께 발표: 포지션별 올해의 선수 5명'],
  },
  {
    date: '11.24',
    title: '리그 오브 레전드 e스포츠 데이터를 활용하세요',
    body: '공식 경기 데이터를 누구나 신청해서 쓸 수 있게 됐어요.',
    url: 'https://lolesports.com/ko-KR/news/build-with-official-league-of-legends-esports-data',
    points: ['대상: 학생, 연구자, 취미 개발자', '첫 데이터: 2026 월드 챔피언십', '실시간 경기: 5분 늦게 제공'],
  },
  {
    date: '11.13',
    title: '2027년 이후의 LoL e스포츠',
    body: '2027년 국제 대회가 열리는 곳이 정해졌어요.',
    url: 'https://lolesports.com/ko-KR/news/lol-esports-2027-and-beyond',
    points: ['퍼스트 스탠드: 중국', 'MSI: 스페인 발렌시아', '월즈 결승: 서울아레나'],
  },
  {
    date: '11.11',
    title: '2026 월드 챔피언십 아티스트 전시회',
    body: '월즈 팬 페스티벌에서 팬 아트 작가 20명을 만나는 전시예요.',
    url: 'https://lolesports.com/ko-KR/news/worlds-2026-artist-alley-from-fan-art-to-fan-fest',
    points: ['기간: 11월 12일부터 14일까지', '장소: 뉴욕 피어 36', '볼거리: 아트 프린트, 코바늘 인형, 수제 키캡'],
  },
];

// '더보기'를 누르면 나오는 전체 공지
export const ALL_NOTICES = [
  {
    date: '12.22',
    category: '입장',
    title: '디플러스 기아 관련 LCK 공식 입장',
    body: 'LCK가 디플러스 기아의 리그 참가권 매각을 직접 이끄는 방안을 추진해요.',
    points: [
      '이유: 운영사가 선수와 코치에게 줄 돈을 지급하지 못함',
      '매각 대금: 밀린 돈을 갚는 데 먼저 사용',
      '선수단: 기존 선수와 코치 승계를 가장 먼저 고려',
    ],
    url: 'https://lolesports.com/ko-KR/lolesports/news/lck-statement-on-dplus-kia',
    team: 'dk',
  },
  {
    date: '12.18',
    category: '규정',
    title: 'LCK 규정집 업데이트 안내',
    body: '2027 시즌을 앞두고 LCK 규정 일부가 바뀌었어요.',
    points: [
      '로스터: 최소 인원 승인 규정 변경',
      '트레이드: 금지 기간의 시작 시점을 명확하게',
      '코치 보이스: 2027 시즌에는 진행하지 않을 예정',
    ],
    url: 'https://lolesports.com/ko-KR/news/2027-lck-rulebook-update-announcement',
  },
  {
    date: '12.16',
    category: '수상',
    title: '2026 LCK 어워드 올해의 선수 발표',
    body: '올해의 선수는 젠지 ‘쵸비’ 정지훈이에요.',
    points: ['올해의 선수: 쵸비 정지훈 (GEN)', '투표 점수: 116점', '함께 발표: 포지션별 올해의 선수 5명'],
    url: 'https://lolesports.com/ko-KR/news/2026-lck-awards-player-of-the-year',
    team: 'gen',
  },
  {
    date: '11.24',
    category: '안내',
    title: '리그 오브 레전드 e스포츠 데이터를 활용하세요',
    body: '공식 경기 데이터를 누구나 신청해서 쓸 수 있게 됐어요.',
    points: ['대상: 학생, 연구자, 취미 개발자', '첫 데이터: 2026 월드 챔피언십', '실시간 경기: 5분 늦게 제공'],
    url: 'https://lolesports.com/ko-KR/news/build-with-official-league-of-legends-esports-data',
  },
  {
    date: '11.13',
    category: '대회',
    title: '2027년 이후의 LoL e스포츠',
    body: '2027년 국제 대회가 열리는 곳이 정해졌어요.',
    points: ['퍼스트 스탠드: 중국', 'MSI: 스페인 발렌시아', '월즈 결승: 서울아레나'],
    url: 'https://lolesports.com/ko-KR/news/lol-esports-2027-and-beyond',
  },
  {
    date: '11.11',
    category: '행사',
    title: '2026 월드 챔피언십 아티스트 전시회',
    body: '월즈 팬 페스티벌에서 팬 아트 작가 20명을 만나는 전시예요.',
    points: ['기간: 11월 12일부터 14일까지', '장소: 뉴욕 피어 36', '볼거리: 아트 프린트, 코바늘 인형, 수제 키캡'],
    url: 'https://lolesports.com/ko-KR/news/worlds-2026-artist-alley-from-fan-art-to-fan-fest',
  },
  {
    date: '11.10',
    category: '행사',
    title: '2026 월드 챔피언십 개막식',
    body: '결승전 무대를 여는 개막 공연 소식이에요.',
    points: ['시청: 11월 15일 오전 4시', '장소: 뉴욕 브루클린 바클레이즈 센터', '출연: K/DA, True Damage'],
    url: 'https://lolesports.com/ko-KR/news/worlds-2026-opening-ceremony-presented-by-mastercard',
  },
];
