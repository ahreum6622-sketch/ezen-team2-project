/* =========================================================
   공통 헤더 · 메뉴 · 푸터 — 팀장만 수정
   모든 페이지에 똑같은 헤더와 메뉴를 자동으로 넣어준다.
   각 페이지에는 아래 두 줄만 있으면 된다.
     <div id="common-header"></div>
     <div id="common-footer"></div>
   그리고 <body> 에 data-root(루트까지 경로), data-page(내 페이지 id)를 적는다.
     예) <body data-root="../../" data-page="main">
   ========================================================= */

// 메뉴 목록: 페이지가 늘거나 이름이 바뀌면 여기만 고친다
const MENU = [
  { id: 'main', label: '메인', href: 'pages/main/index.html' },
  { id: 'sub1', label: 'sub1', href: 'pages/sub1/index.html' },
  { id: 'sub2', label: 'sub2', href: 'pages/sub2/index.html' },
  { id: 'sub3', label: 'sub3', href: 'pages/sub3/index.html' },
];

const SITE_NAME = '이젠 2조'; // 로고 자리 (로고 이미지가 정해지면 아래 headerHTML 에서 교체)

(function () {
  const root = document.body.dataset.root || '';
  const current = document.body.dataset.page || '';

  const menuItems = MENU.map(function (item) {
    const active = item.id === current ? ' is-active' : '';
    return '<li><a class="gnb-link' + active + '" href="' + root + item.href + '">' + item.label + '</a></li>';
  }).join('');

  const headerHTML =
    '<header class="gnb">' +
      '<a class="gnb-logo" href="' + root + 'index.html">' + SITE_NAME + '</a>' +
      '<button class="gnb-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false">' +
        '<span></span><span></span><span></span>' +
      '</button>' +
    '</header>' +
    '<nav class="gnb-menu" aria-label="주 메뉴"><ul>' + menuItems + '</ul></nav>' +
    '<div class="gnb-dim"></div>';

  const footerHTML =
    '<footer class="site-footer">' +
      '<p>© 2026 ' + SITE_NAME + '. 포트폴리오용 리뉴얼 프로젝트입니다.</p>' +
    '</footer>';

  const headerSlot = document.getElementById('common-header');
  const footerSlot = document.getElementById('common-footer');
  if (headerSlot) headerSlot.outerHTML = headerHTML;
  if (footerSlot) footerSlot.outerHTML = footerHTML;

  // 햄버거 메뉴 열고 닫기
  const toggle = document.querySelector('.gnb-toggle');
  const dim = document.querySelector('.gnb-dim');
  function setOpen(open) {
    document.body.classList.toggle('is-menu-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
  }
  if (toggle) toggle.addEventListener('click', function () {
    setOpen(!document.body.classList.contains('is-menu-open'));
  });
  if (dim) dim.addEventListener('click', function () { setOpen(false); });
})();
