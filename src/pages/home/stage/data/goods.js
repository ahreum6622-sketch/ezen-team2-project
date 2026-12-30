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

const t1 = { shop: 'T1', items: photos('t1', { jersey: 129000, 'light-stick': 75000, scarf: 36000, jacket: 199000 }) };
export const GOODS = {
  none: t1,
  t1,
  gen: { shop: 'GEN', items: photos('gen', { jersey: 99000, 'light-stick': 55000, plush: 34000, jacket: 189000 }) },
  dk: { shop: 'DK', items: photos('dk', { jersey: 129000, 'black-jersey': 129000, 'white-jacket': 179000, jacket: 179000 }) },
};
