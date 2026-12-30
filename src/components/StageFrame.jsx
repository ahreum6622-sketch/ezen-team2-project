// 팀·경기 화면의 틀 · 팀장만 수정
// 안쪽 내용은 따로 떨어진 칸(iframe)으로 불러와요. 그래서 스타일이 온보딩·홈·워치에 섞이지 않아요.
// 상단바·하단바는 앱 공통 부품을 얹어요. 쓰는 곳: pages/team/TeamStage.jsx, pages/match/MatchStage.jsx
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { activeTeam } from '../theme.js'
import { TopBar, TopIcons } from './Layout.jsx'
import Icon from './Icon.jsx'
import './stage-frame.css'

// page: 불러올 안쪽 페이지 · title: 화면 이름 · target(loc): 주소 → 안쪽에 넘길 값 (바로 여는 상세면 deep: true)
export default function StageFrame({ page, title, target }) {
  const { state, set, t } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const navType = useNavigationType()
  const fav = activeTeam(state)?.id || 'none'
  const { deep, ...params } = target(loc)
  const inside = new URLSearchParams(loc.search).has('in') // 안쪽 상세를 보는 중이라는 표시 (휴대폰 뒤로가기용)
  const frameRef = useRef(null)
  const [src] = useState(() => {
    const q = new URLSearchParams({ ...params, fav })
    if (navType === 'POP' && !deep) q.set('restore', inside ? 'detail' : 'root') // 뒤로 온 것이면 보던 자리에서
    return `${import.meta.env.BASE_URL}${page}?${q}`
  })
  const [ready, setReady] = useState(false)
  const [view, setView] = useState({ root: !deep })
  const send = (msg) => frameRef.current?.contentWindow?.postMessage({ type: 'penta-app', ...msg }, window.location.origin)

  // 안쪽에서 오는 신호
  const onSignal = useRef(null)
  onSignal.current = (d) => {
    if (d.view) setView(d.view)
    if (d.ready) setReady(true)
    if (d.fav) set({ teamId: d.fav, teamTheme: true })
    if (d.to) nav(d.to)
    if (d.exit) window.history.length > 1 ? nav(-1) : nav('/home')
  }
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === frameRef.current?.contentWindow && e.data?.type === 'penta-stage') onSignal.current(e.data)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // 응원팀이 바뀌면 안쪽에도 알려주기
  useEffect(() => { if (ready) send({ cmd: 'fav', fav }) }, [fav, ready])

  // 하단바를 다시 누르거나 휴대폰 뒤로가기를 했을 때
  const before = useRef(loc.key)
  useEffect(() => {
    if (!ready || before.current === loc.key) return
    before.current = loc.key
    if (loc.state?.stage && navType !== 'POP') return // 아래에서 붙인 표시
    if (navType === 'POP') {
      if (!inside && !view.root) send({ cmd: 'back' })
    } else if (params.tab) send({ cmd: 'tab', tab: params.tab })
    else send({ cmd: 'top' })
  }, [loc.key, ready])

  // 상세로 들어가면 주소에 표시를 하나 붙여서, 휴대폰 뒤로가기가 앱을 나가지 않고 이전 화면으로 가게 해요
  useEffect(() => {
    if (!ready || deep) return
    if (!view.root && !inside) nav(loc.pathname + '?in=1', { state: { stage: true } })
    else if (view.root && inside) {
      if (loc.state?.stage && navType === 'PUSH') nav(-1)
      else nav(loc.pathname, { replace: true, state: { stage: true } })
    }
  }, [view.root, loc.key, ready])

  return (
    <main className="stage">
      <iframe ref={frameRef} className="stage-frame" src={src} title={title} />
      {view.root ? (
        <div className="stage-bar">
          <TopBar />
        </div>
      ) : (
        <div className={'stage-bar stage-sub' + (view.dark ? ' dark' : '')}>
          <button className="stage-back" onClick={() => send({ cmd: 'back' })} aria-label={t('common.back')}>
            <Icon name="back" size={24} />
          </button>
          <TopIcons />
        </div>
      )}
    </main>
  )
}
