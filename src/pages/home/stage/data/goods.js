// 굿즈 4개. 1·3번이 왼쪽 줄, 2·4번이 오른쪽 줄에 놓입니다.
// image: 상품만 있는 사진 · wear: 카드를 누르면 나오는 착용(사용) 사진 · tag: 왼쪽 위 작은 표시 (없으면 빈칸)
const ITEMS = [
  { id: 'jersey', name: 'Jersey', price: '129,000원' },
  { id: 'light-stick', name: 'Light Stick', price: '75,000원' },
  { id: 'scarf', name: 'Scarf', price: '36,000원', tag: 'Sold Out' },
  { id: 'jacket', name: 'Jacket', price: '49,000원', tag: 'Coming Soon' },
];

// ZIP에 없는 상품은 기존 임시 이미지를 그대로 사용한다.
function photos(team, ids) {
  return ITEMS.map((item) => {
    const match = ids.includes(item.id);
    const path = 'images/goods/' + (match ? team + '-' : '') + item.id;
    return { ...item, image: path + '.webp', wear: path + (match ? '-wear.webp' : '-wear.jpg'), gray: !match };
  });
}

const t1 = { shop: 'T1', items: photos('t1', ['jersey', 'light-stick', 'scarf', 'jacket']) };
export const GOODS = {
  none: t1,
  t1,
  gen: { shop: 'GEN', items: photos('gen', ['jersey', 'light-stick', 'jacket']) },
  dk: { shop: 'DK', items: photos('dk', ['jersey', 'jacket']) },
};
