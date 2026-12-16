// 팀 굿즈 (시안용 예시 데이터 · 실제 가격·옵션은 공식 스토어 기준)
// state: onsale 판매 중 · soldout 품절 · upcoming 발매 예정
// kind: jersey 유니폼 · stick 응원봉 · muffler 머플러 · keyring 키링 · tee 티셔츠
import { teamById } from './teams.js'

const T1_GOODS = [
  {
    id: 't1-jersey-2026', team: 't1', kind: 'jersey', state: 'onsale', featured: true, price: 129000,
    name: { ko: 'T1 2026 LCK 유니폼 저지 · 화이트', en: 'T1 2026 LCK Jersey · White', zh: 'T1 2026 LCK 队服 · 白色', vi: 'Áo đấu T1 LCK 2026 · Trắng' },
    sizes: { S: 1, M: 1, L: 1, XL: 1, '2XL': 0 },
  },
  {
    id: 't1-jersey-2027', team: 't1', kind: 'jersey', state: 'upcoming', featured: true, price: 129000,
    release: '2026-12-20T12:00',
    name: { ko: 'T1 2027 LCK 유니폼 저지 · 화이트', en: 'T1 2027 LCK Jersey · White', zh: 'T1 2027 LCK 队服 · 白色', vi: 'Áo đấu T1 LCK 2027 · Trắng' },
  },
  {
    id: 't1-jersey-sold', team: 't1', kind: 'jersey', state: 'soldout', price: 129000,
    name: { ko: 'T1 2026 LCK 유니폼 저지 · 블랙', en: 'T1 2026 LCK Jersey · Black', zh: 'T1 2026 LCK 队服 · 黑色', vi: 'Áo đấu T1 LCK 2026 · Đen' },
    sizes: { S: 0, M: 0, L: 0, XL: 0, '2XL': 0 },
  },
  { id: 't1-stick', team: 't1', kind: 'stick', state: 'onsale', name: { ko: 'T1 공식 응원봉', en: 'T1 Official Light Stick', zh: 'T1 官方应援棒', vi: 'Gậy cổ vũ chính thức T1' } },
  { id: 't1-muffler', team: 't1', kind: 'muffler', state: 'onsale', name: { ko: 'T1 응원 머플러', en: 'T1 Cheering Muffler', zh: 'T1 应援围巾', vi: 'Khăn cổ vũ T1' } },
  { id: 't1-keyring', team: 't1', kind: 'keyring', state: 'soldout', price: 23900, name: { ko: '2025 월드 챔피언 T1 티버 열쇠고리', en: '2025 World Champion T1 Keyring', zh: '2025 世界冠军 T1 钥匙扣', vi: 'Móc khóa T1 vô địch thế giới 2025' } },
  { id: 't1-tee', team: 't1', kind: 'tee', state: 'onsale', price: 49000, member: true, name: { ko: 'T1 Counting Stars 티셔츠', en: 'T1 Counting Stars T-Shirt', zh: 'T1 Counting Stars T恤', vi: 'Áo thun T1 Counting Stars' } },
  { id: 't1-pouch', team: 't1', kind: 'pouch', state: 'onsale', price: 21000, member: true, name: { ko: 'T1 Counting Stars 스트링 파우치', en: 'T1 Counting Stars String Pouch', zh: 'T1 Counting Stars 束口袋', vi: 'Túi rút T1 Counting Stars' } },
]

// T1 말고 다른 팀은 같은 구성으로 자동으로 만들어요
function genericGoods(team) {
  const n = team.name
  const nm = (ko, en, zh, vi) => ({ ko: `${n.ko} ${ko}`, en: `${n.en} ${en}`, zh: `${n.zh} ${zh}`, vi: `${vi} ${n.vi}` })
  return [
    { id: `${team.id}-jersey`, team: team.id, kind: 'jersey', state: 'onsale', featured: true, price: 119000, name: nm('2026 유니폼 저지', '2026 Jersey', '2026 队服', 'Áo đấu 2026'), sizes: { S: 1, M: 1, L: 1, XL: 0, '2XL': 1 } },
    { id: `${team.id}-stick`, team: team.id, kind: 'stick', state: 'onsale', name: nm('공식 응원봉', 'Official Light Stick', '官方应援棒', 'Gậy cổ vũ') },
    { id: `${team.id}-muffler`, team: team.id, kind: 'muffler', state: 'upcoming', release: '2026-12-22T12:00', name: nm('응원 머플러', 'Cheering Muffler', '应援围巾', 'Khăn cổ vũ') },
    { id: `${team.id}-keyring`, team: team.id, kind: 'keyring', state: 'soldout', price: 19000, name: nm('로고 열쇠고리', 'Logo Keyring', '队标钥匙扣', 'Móc khóa logo') },
  ]
}

export const GOODS = [
  ...T1_GOODS,
  ...['gen', 'hle', 'dk', 'kt', 'ns', 'bfx', 'bro', 'drx', 'dns'].flatMap((id) => genericGoods(teamById(id))),
]

export const goodsById = (id) => GOODS.find((g) => g.id === id)
export const goodsOf = (teamId) => GOODS.filter((g) => g.team === teamId)
