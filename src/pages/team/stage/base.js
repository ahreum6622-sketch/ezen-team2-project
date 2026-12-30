// 이미지 주소(a/.. lg/.. 등)를 public/team/ 에서 찾게 함. 다른 것보다 먼저 불러와야 해요
const base = document.createElement('base');
base.href = new URL('team/', location.href).href;
document.head.prepend(base);
