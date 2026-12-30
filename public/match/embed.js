// 앱(src/components/StageFrame.jsx)과 경기 화면(app.js)을 이어 주는 부분
//   보내기: ready 준비됨 · view 지금 어떤 화면인지 · to 앱의 다른 화면으로 · exit 들어온 곳으로 나가기
//   받기: back 뒤로 · top 하단바의 경기를 다시 누름 · tab 순위·일정·예매 열기 · open 경기 상세 열기
(() => {
  const TABS = ['rank', 'schedule', 'ticket']
  const FAVS = ['t1', 'gen', 'dk']
  const SPOT = 'penta-match-spot'
  const q = new URLSearchParams(location.search)
  const tell = (m) => parent !== window && parent.postMessage({ type: 'penta-stage', ...m }, location.origin)
  const fav = FAVS.includes(q.get('fav')) ? q.get('fav') : 'none'
  let tab = TABS.includes(q.get('tab')) ? q.get('tab') : 'schedule'
  let open = q.get('open')
  let exit = !!open // 알림·팀 화면에서 바로 연 상세는 뒤로 가면 거기로 돌아가요
  // 다른 화면에 갔다가 뒤로 오면 보던 자리에서 이어지게
  if (!open && q.get('restore')) {
    try {
      const spot = JSON.parse(sessionStorage.getItem(SPOT))
      if (spot && !spot.open === (q.get('restore') === 'root')) { tab = spot.tab; open = spot.open }
    } catch (e) {}
  }
  const fit = () => document.documentElement.style.setProperty('--z', document.documentElement.clientWidth / 430)
  document.documentElement.dataset.fav = q.get('theme') === 'none' ? 'none' : fav
  fit()
  addEventListener('resize', fit)

  let ready = false
  const P = (window.PENTA = {
    fav, tab, open,
    to: (path) => tell({ to: path }),
    // 화면이 바뀔 때마다 app.js 가 불러요
    view(nowTab, detail) {
      P.now = { tab: nowTab, open: detail || null }
      if (!exit) sessionStorage.setItem(SPOT, JSON.stringify(P.now))
      if (exit && !detail) { exit = false; if (ready) return tell({ exit: 1 }) }
      tell({ view: { root: !detail } })
      if (!ready) { ready = true; tell({ ready: 1 }) }
    },
  })
  // 종료 경기의 하이라이트 버튼은 시안 안내 대신 워치 탭을 열어요.
  document.addEventListener('click', (event) => {
    if (parent === window || !event.target.closest('.detail.result .winhero button.mbtn')) return
    event.stopPropagation()
    P.to('/watch?tab=highlight')
  }, true)

  // 경기 결과 막대: 마지막 줄까지 화면에 보이면 차오르기 시작해요 (모양은 embed.css 의 gauge)
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    e.target.closest('.gauge').classList.add('go')
    seen.unobserve(e.target)
  }), { threshold: 1, rootMargin: '0px 0px -84px 0px' })
  new MutationObserver(() => document.querySelectorAll('.statcard:not(.gauge)').forEach((el) => {
    el.classList.add('gauge')
    seen.observe(el.querySelector('.stat:last-child') || el)
  })).observe(document.documentElement, { childList: true, subtree: true })
  addEventListener('message', (e) => {
    const d = e.data || {}
    if (e.source !== parent || parent === window || d.type !== 'penta-app' || !P.app) return
    if (d.cmd === 'back' && P.now.open) { if (exit) tell({ exit: 1 }); else P.app.back() }
    if (d.cmd === 'top') { exit = false; if (P.now.open) P.app.back(); else P.app.top() }
    if (d.cmd === 'tab' && TABS.includes(d.tab)) { exit = false; P.app.select(d.tab) }
  })
})()
