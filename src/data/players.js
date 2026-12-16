// 선수 정보
// 사진은 피그마에 있는 선수만 public/images/players/ 에 있어요. 없는 선수는 팀 색 실루엣으로 보여줘요.
export const POS = ['TOP', 'JGL', 'MID', 'BOT', 'SPT']

// 2027 시즌 로스터 (2026년 12월 기준 보도 정리 · BFX 서포터는 아직 미정)
// isNew: 이번 시즌 새로 합류한 선수
export const PLAYERS = [
  { id: 'zeus', team: 't1', pos: 'TOP', nick: 'Zeus', ko: '제우스', isNew: true },
  { id: 'oner', team: 't1', pos: 'JGL', nick: 'Oner', ko: '오너' },
  { id: 'faker', team: 't1', pos: 'MID', nick: 'Faker', ko: '페이커' },
  { id: 'peyz', team: 't1', pos: 'BOT', nick: 'Peyz', ko: '페이즈' },
  { id: 'keria', team: 't1', pos: 'SPT', nick: 'Keria', ko: '케리아' },

  { id: 'siwoo', team: 'gen', pos: 'TOP', nick: 'Siwoo', ko: '시우', isNew: true },
  { id: 'sharvel', team: 'gen', pos: 'JGL', nick: 'Sharvel', ko: '샤벨', isNew: true },
  { id: 'chovy', team: 'gen', pos: 'MID', nick: 'Chovy', ko: '쵸비' },
  { id: 'ruler', team: 'gen', pos: 'BOT', nick: 'Ruler', ko: '룰러' },
  { id: 'cloud', team: 'gen', pos: 'SPT', nick: 'Cloud', ko: '클라우드', isNew: true },

  { id: 'kiin', team: 'hle', pos: 'TOP', nick: 'Kiin', ko: '기인', isNew: true },
  { id: 'canyon', team: 'hle', pos: 'JGL', nick: 'Canyon', ko: '캐니언', isNew: true },
  { id: 'zeka', team: 'hle', pos: 'MID', nick: 'Zeka', ko: '제카' },
  { id: 'gumayusi', team: 'hle', pos: 'BOT', nick: 'Gumayusi', ko: '구마유시' },
  { id: 'career', team: 'hle', pos: 'SPT', nick: 'Career', ko: '커리어', isNew: true },

  { id: 'doran', team: 'dk', pos: 'TOP', nick: 'Doran', ko: '도란', isNew: true },
  { id: 'kanavi', team: 'dk', pos: 'JGL', nick: 'Kanavi', ko: '카나비', isNew: true },
  { id: 'showmaker', team: 'dk', pos: 'MID', nick: 'ShowMaker', ko: '쇼메이커' },
  { id: 'smash', team: 'dk', pos: 'BOT', nick: 'Smash', ko: '스매시' },
  { id: 'delight', team: 'dk', pos: 'SPT', nick: 'Delight', ko: '딜라이트', isNew: true },

  { id: 'perfect', team: 'kt', pos: 'TOP', nick: 'PerfecT', ko: '퍼펙트' },
  { id: 'raptor', team: 'kt', pos: 'JGL', nick: 'Raptor', ko: '랩터', isNew: true },
  { id: 'bdd', team: 'kt', pos: 'MID', nick: 'Bdd', ko: '비디디' },
  { id: 'taeyoon', team: 'kt', pos: 'BOT', nick: 'Taeyoon', ko: '태윤', isNew: true },
  { id: 'kellin', team: 'kt', pos: 'SPT', nick: 'Kellin', ko: '켈린', isNew: true },

  { id: 'kingen', team: 'ns', pos: 'TOP', nick: 'Kingen', ko: '킹겐' },
  { id: 'pyosik', team: 'ns', pos: 'JGL', nick: 'Pyosik', ko: '표식', isNew: true },
  { id: 'calix', team: 'ns', pos: 'MID', nick: 'Calix', ko: '칼릭스', isNew: true },
  { id: 'deft', team: 'ns', pos: 'BOT', nick: 'Deft', ko: '데프트', isNew: true },
  { id: 'andil', team: 'ns', pos: 'SPT', nick: 'Andil', ko: '안딜', isNew: true },

  { id: 'thanatos', team: 'bfx', pos: 'TOP', nick: 'Thanatos', ko: '타나토스', isNew: true },
  { id: 'vincenzo', team: 'bfx', pos: 'JGL', nick: 'Vincenzo', ko: '빈센조', isNew: true },
  { id: 'vicla', team: 'bfx', pos: 'MID', nick: 'VicLa', ko: '빅라' },
  { id: 'noah', team: 'bfx', pos: 'BOT', nick: 'Noah', ko: '노아', isNew: true },

  { id: 'casting', team: 'bro', pos: 'TOP', nick: 'Casting', ko: '캐스팅' },
  { id: 'gideon', team: 'bro', pos: 'JGL', nick: 'GIDEON', ko: '기드온' },
  { id: 'roamer', team: 'bro', pos: 'MID', nick: 'Roamer', ko: '로머' },
  { id: 'teddy', team: 'bro', pos: 'BOT', nick: 'Teddy', ko: '테디' },
  { id: 'namgung', team: 'bro', pos: 'SPT', nick: 'Namgung', ko: '남궁' },

  { id: 'haetae', team: 'drx', pos: 'TOP', nick: 'Haetae', ko: '해태', isNew: true },
  { id: 'lucid', team: 'drx', pos: 'JGL', nick: 'Lucid', ko: '루시드', isNew: true },
  { id: 'scout', team: 'drx', pos: 'MID', nick: 'Scout', ko: '스카웃', isNew: true },
  { id: 'viper', team: 'drx', pos: 'BOT', nick: 'Viper', ko: '바이퍼', isNew: true },
  { id: 'duro', team: 'drx', pos: 'SPT', nick: 'Duro', ko: '듀로', isNew: true },

  { id: 'dudu', team: 'dns', pos: 'TOP', nick: 'DuDu', ko: '두두' },
  { id: 'cuzz', team: 'dns', pos: 'JGL', nick: 'Cuzz', ko: '커즈' },
  { id: 'ucal', team: 'dns', pos: 'MID', nick: 'Ucal', ko: '유칼' },
  { id: 'deokdam', team: 'dns', pos: 'BOT', nick: 'deokdam', ko: '덕담', isNew: true },
  { id: 'bluffing', team: 'dns', pos: 'SPT', nick: 'Bluffing', ko: '블러핑' },

]

export const playerById = (id) => PLAYERS.find((p) => p.id === id)
export const playersOf = (teamId) =>
  PLAYERS.filter((p) => p.team === teamId).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos))

// 이번 주 POG (홈)
export const POG = ['faker', 'chovy', 'showmaker', 'kiin', 'viper']

// 선수 순위 (포인트)
// 선수 포인트 순위 (예시) · 순위는 포인트가 같으면 같은 순위
export const PLAYER_RANK = [
  { id: 'chovy', points: 900, kda: 6.19 },
  { id: 'zeka', points: 700, kda: 6.18 },
  { id: 'taeyoon', points: 500, kda: 3.21 },
  { id: 'keria', points: 400, kda: 4.95 },
  { id: 'oner', points: 400, kda: 4.47 },
  { id: 'ruler', points: 380, kda: 5.4 },
  { id: 'canyon', points: 360, kda: 4.3 },
  { id: 'bdd', points: 350, kda: 4.6 },
  { id: 'kiin', points: 340, kda: 3.96 },
  { id: 'gumayusi', points: 320, kda: 4.8 },
  { id: 'faker', points: 300, kda: 4.81 },
  { id: 'showmaker', points: 300, kda: 4.12 },
  { id: 'viper', points: 290, kda: 5.1 },
  { id: 'kanavi', points: 280, kda: 3.9 },
  { id: 'deft', points: 260, kda: 4.4 },
  { id: 'peyz', points: 200, kda: 4.2 },
  { id: 'siwoo', points: 180, kda: 3.4 },
  { id: 'doran', points: 170, kda: 3.1 },
  { id: 'perfect', points: 160, kda: 3.3 },
  { id: 'kingen', points: 150, kda: 3.0 },
  { id: 'raptor', points: 140, kda: 3.6 },
  { id: 'zeus', points: 100, kda: 3.2 },
  { id: 'sharvel', points: 90, kda: 2.2 },
  { id: 'cloud', points: 87, kda: 3.9 },
  { id: 'career', points: 84, kda: 3.6 },
  { id: 'smash', points: 81, kda: 3.3 },
  { id: 'delight', points: 78, kda: 3.0 },
  { id: 'kellin', points: 75, kda: 2.7 },
  { id: 'pyosik', points: 72, kda: 2.4 },
  { id: 'calix', points: 69, kda: 4.1 },
  { id: 'andil', points: 66, kda: 3.8 },
  { id: 'thanatos', points: 63, kda: 3.5 },
  { id: 'vincenzo', points: 60, kda: 3.2 },
  { id: 'vicla', points: 57, kda: 2.9 },
  { id: 'noah', points: 54, kda: 2.6 },
  { id: 'casting', points: 51, kda: 2.3 },
  { id: 'gideon', points: 48, kda: 4.0 },
  { id: 'roamer', points: 45, kda: 3.7 },
  { id: 'teddy', points: 42, kda: 3.4 },
  { id: 'namgung', points: 39, kda: 3.1 },
  { id: 'haetae', points: 36, kda: 2.8 },
  { id: 'lucid', points: 33, kda: 2.5 },
  { id: 'scout', points: 30, kda: 2.2 },
  { id: 'duro', points: 27, kda: 3.9 },
  { id: 'dudu', points: 24, kda: 3.6 },
  { id: 'cuzz', points: 21, kda: 3.3 },
  { id: 'ucal', points: 18, kda: 3.0 },
  { id: 'deokdam', points: 15, kda: 2.7 },
  { id: 'bluffing', points: 12, kda: 2.4 },
]
// 같은 포인트면 같은 순위
export const pointRank = (id) => {
  const me = PLAYER_RANK.find((r) => r.id === id)
  return me ? PLAYER_RANK.filter((r) => r.points > me.points).length + 1 : null
}

// 선수 상세 기록 (페이커만 시안이 있어요. 다른 선수는 기본 정보만 보여줘요)
export const PLAYER_DETAIL = {
  faker: {
    birth: '1996.05.07',
    debut: { year: '2013', team: 'SK텔레콤 T1 K' },
    since: '2013',
    nation: { ko: '대한민국', en: 'South Korea', zh: '韩国', vi: 'Hàn Quốc' },
    stats: [
      { key: 'kda', value: '4.81', rank: { pos: 'MID', n: 2 } },
      { key: 'kp', value: '72%', rank: { pos: 'MID', n: 1 } },
      { key: 'cs', value: '9.1', rank: { pos: 'MID', n: 4 } },
      { key: 'pog', value: '6', unit: 'times', rank: { pos: 'LEAGUE', n: 3 } },
    ],
    champs: [
      { id: 'ahri', name: { ko: '아리', en: 'Ahri', zh: '阿狸', vi: 'Ahri' }, games: 8, kda: '5.2', win: '75%' },
      { id: 'orianna', name: { ko: '오리아나', en: 'Orianna', zh: '奥莉安娜', vi: 'Orianna' }, games: 6, kda: '4.4', win: '67%' },
      { id: 'azir', name: { ko: '아지르', en: 'Azir', zh: '阿兹尔', vi: 'Azir' }, games: 5, kda: '3.9', win: '60%' },
      { id: 'aurora', name: { ko: '오로라', en: 'Aurora', zh: '奥罗拉', vi: 'Aurora' }, games: 4, kda: '4.1', win: '50%' },
      { id: 'taliyah', name: { ko: '탈리야', en: 'Taliyah', zh: '塔莉垭', vi: 'Taliyah' }, games: 3, kda: '3.2', win: '33%' },
    ],
    recent: [
      { vs: 'hle', date: '2026-12-10T17:00', win: true, score: '2 : 1', kda: '7/1/9', match: 'm-t1-hle-1210' },
      { vs: 'dk', date: '2026-12-05T17:00', win: true, score: '2 : 0', kda: '5/0/6' },
      { vs: 'gen', date: '2026-11-30T19:30', win: false, score: '1 : 2', kda: '3/4/5' },
    ],
    titles: { worlds: 6, msi: 2, lck: 10 },
    career: [
      { year: '2025', items: [{ type: 'win', text: { ko: '월드 챔피언십 우승 · 통산 6회', en: 'World Championship · 6th title', zh: '全球总决赛冠军 · 第6冠', vi: 'Vô địch CKTG · lần thứ 6' } }] },
      {
        year: '2024',
        items: [
          { type: 'win', text: { ko: '월드 챔피언십 우승', en: 'World Championship winner', zh: '全球总决赛冠军', vi: 'Vô địch CKTG' } },
          { type: 'award', text: { ko: '월드 챔피언십 결승 MVP', en: 'Worlds Finals MVP', zh: '全球总决赛决赛 MVP', vi: 'MVP chung kết CKTG' } },
          { type: 'award', text: { ko: 'LoL e스포츠 명예의 전당 헌액', en: 'LoL Esports Hall of Legends', zh: '入选英雄联盟电竞名人堂', vi: 'Đại sảnh Huyền thoại LMHT' } },
        ],
      },
      {
        year: '2023',
        items: [
          { type: 'win', text: { ko: '월드 챔피언십 우승', en: 'World Championship winner', zh: '全球总决赛冠军', vi: 'Vô địch CKTG' } },
          { type: 'win', text: { ko: '항저우 아시안게임 금메달', en: 'Hangzhou Asian Games gold', zh: '杭州亚运会金牌', vi: 'HCV ASIAD Hàng Châu' } },
        ],
      },
      { year: '2022', items: [{ type: 'win', text: { ko: 'LCK 스프링 우승', en: 'LCK Spring champion', zh: 'LCK 春季赛冠军', vi: 'Vô địch LCK Mùa Xuân' } }] },
    ],
  },
}
