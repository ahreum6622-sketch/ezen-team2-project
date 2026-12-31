// 굿즈 목록. 1·3번이 왼쪽 줄, 2·4번이 오른쪽 줄에 놓입니다.
// image: 상품만 있는 사진 · wear: 카드를 누르면 나오는 착용(사용) 사진 · tag: 왼쪽 위 작은 표시 (없으면 빈칸)
const ITEMS = [
  { id: 'jersey', name: 'Jersey' },
  { id: 'light-stick', name: 'Light Stick' },
  { id: 'scarf', name: 'Scarf', tag: 'Sold Out' },
  { id: 'black-jersey', name: 'Black Jersey' },
  { id: 'white-jacket', name: 'White Jacket' },
  { id: 'plush', name: 'Plush Doll', photoLabel: '인형 사진 보기' },
  { id: 'jacket', name: 'Jacket', tag: 'Coming Soon' },
];

// 상품과 착용 사진을 모두 제공받은 팀별 상품만 표시한다.
function photos(team, prices) {
  return ITEMS.filter((item) => Object.hasOwn(prices, item.id)).map((item) => {
    const path = 'images/goods/' + team + '-' + item.id;
    // 인물 위주 사진은 상단을 기준으로 잘라 얼굴을 살린다. 단체 사진은 중앙 기준.
    const portrait = item.id === 'white-jacket' ||
      (team !== 'dk' && (item.id === 'jersey' || item.id === 'jacket'));
    const doll = item.id === 'jacket' && (team === 't1' || team === 'dk');
    return {
      ...item,
      team,
      key: team + '-' + item.id,
      name: doll ? 'Plush Doll' : item.name,
      tag: doll ? undefined : item.tag,
      photoLabel: doll ? '인형 사진 보기' : item.photoLabel,
      groupPhoto: doll && team === 't1',
      hideTagOnOpen: doll,
      price: prices[item.id].toLocaleString('ko-KR') + '원',
      portrait,
      image: path + '.webp',
      wear: path + '-wear.webp',
    };
  });
}

// 새 목록을 열 때 한 번만 섞어, 상품 상세를 보고 돌아와도 순서가 유지된다.
export function shuffled(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function featuredGoods(fav, keys) {
  if (GOODS[fav]) return GOODS[fav].items;
  if (keys?.length === 4) {
    const saved = keys.map((key) => HOME_ITEMS.find((item) => item.key === key));
    if (saved.every(Boolean)) return saved;
  }
  const groups = Object.values(GOODS).map(({ items }) => shuffled(items));
  const picks = groups.map((items) => items.pop());
  return shuffled([...picks, shuffled(groups.flat())[0]]);
}

const t1 = { shop: 'T1', items: photos('t1', { jersey: 129000, 'light-stick': 75000, scarf: 36000, jacket: 199000 }) };
export const GOODS = {

  t1,
  gen: { shop: 'GEN', items: photos('gen', { jersey: 99000, 'light-stick': 55000, plush: 34000, jacket: 189000 }) },
  dk: { shop: 'DK', items: photos('dk', { jersey: 129000, 'black-jersey': 129000, 'white-jacket': 179000, jacket: 179000 }) },
};
export const HOME_ITEMS = Object.values(GOODS).flatMap((group) => group.items);
