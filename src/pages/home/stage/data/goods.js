// 굿즈 4개. 1·3번이 왼쪽 줄, 2·4번이 오른쪽 줄에 놓입니다.
// image: 상품만 있는 사진 · wear: 카드를 누르면 나오는 착용(사용) 사진 · tag: 왼쪽 위 작은 표시 (없으면 빈칸)
const ITEMS = [
  { id: 'jersey', name: 'Jersey', price: '129,000원', image: 'images/goods/jersey.webp', wear: 'images/goods/jersey-wear.jpg' },
  { id: 'light-stick', name: 'Light Stick', price: '75,000원', image: 'images/goods/light-stick.webp', wear: 'images/goods/light-stick-wear.jpg' },
  { id: 'scarf', name: 'Scarf', price: '36,000원', tag: 'Sold Out', image: 'images/goods/scarf.webp', wear: 'images/goods/scarf-wear.jpg' },
  { id: 'jacket', name: 'Jacket', price: '49,000원', tag: 'Coming Soon', image: 'images/goods/jacket.webp', wear: 'images/goods/jacket-wear.jpg' },
];

// 젠지(gen)와 담원(dk)은 T1 제품을 흑백으로 바꾼 임시 사진입니다. 실제 사진이 생기면 items를 따로 만들고 gray를 지우세요.
// 팀을 고르지 않았을 때(none)는 T1 굿즈를 보여 줍니다.
export const GOODS = {
  none: { shop: 'T1', items: ITEMS },
  t1: { shop: 'T1', items: ITEMS },
  gen: { shop: 'GEN', items: ITEMS, gray: true },
  dk: { shop: 'DK', items: ITEMS, gray: true },
};
