// 굿즈 목록. 1·3번이 왼쪽 줄, 2·4번이 오른쪽 줄에 놓입니다.
// image: 상품만 있는 사진 · wear: 카드를 누르면 나오는 착용(사용) 사진 · tag: 왼쪽 위 작은 표시 (없으면 빈칸)
const ITEMS = [
  { id: 'jersey', name: 'Jersey', price: '129,000원' },
  { id: 'light-stick', name: 'Light Stick', price: '75,000원' },
  { id: 'scarf', name: 'Scarf', price: '36,000원', tag: 'Sold Out' },
  { id: 'black-jersey', name: 'Black Jersey' },
  { id: 'white-jacket', name: 'White Jacket' },
  { id: 'headband', name: 'Headband' },
  { id: 'jacket', name: 'Jacket', price: '49,000원', tag: 'Coming Soon' },
];

// 상품과 착용 사진을 모두 제공받은 팀별 상품만 표시한다.
function photos(team, ids) {
  return ITEMS.filter((item) => ids.includes(item.id)).map((item) => {
    const path = 'images/goods/' + team + '-' + item.id;
    // 인물 위주 사진은 상단을 기준으로 잘라 얼굴을 살린다. 단체 사진은 중앙 기준.
    const portrait = item.id === 'white-jacket' || item.id === 'headband' ||
      (team !== 'dk' && (item.id === 'jersey' || item.id === 'jacket'));
    return { ...item, portrait, image: path + '.webp', wear: path + '-wear.webp' };
  });
}

const t1 = { shop: 'T1', items: photos('t1', ['jersey', 'light-stick', 'scarf', 'jacket']) };
export const GOODS = {
  none: t1,
  t1,
  gen: { shop: 'GEN', items: photos('gen', ['jersey', 'light-stick', 'headband', 'jacket']) },
  dk: { shop: 'DK', items: photos('dk', ['jersey', 'black-jersey', 'white-jacket', 'jacket']) },
};
