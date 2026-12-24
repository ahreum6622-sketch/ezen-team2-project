// 팀 · 경기 화면
// 안쪽 내용은 public/team/ 에 있고(stage.html), 여기서는 따로 떨어진 칸(iframe)으로 불러와요.
// 그래서 스타일이 온보딩·홈·워치에 섞이지 않아요. 상단바·하단바는 앱 공통 부품을 얹어요.
// 팀 → 선수 → 경기처럼 두 화면이 서로 이어져서 한 칸을 같이 써요. (App.jsx 에서 /team, /match 둘 다 연결)
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { activeTeam } from '../../theme.js'
import { TopBar, TopIcons } from '../../components/Layout.jsx'
import Icon from '../../components/Icon.jsx'
import './stage.css'

// 알림 등에서 바로 여는 상세 화면 → 안쪽 화면 이름
const DEEP = {
  '/goods/t1-jersey-2027': { tab: 'team', key: 'gdu' },
  '/goods/t1-keyring': { tab: 'team', key: 'gds' },
  '/match/m-t1-kt-1212': { tab: 'match', h: 'match-s0113a' },
}
const SEGS = ['rank', 'schedule', 'ticket']

function targetOf(loc) {
  const deep = DEEP[loc.pathname]
  if (deep) return { ...deep, exit: 1 }
  const seg = new URLSearchParams(loc.search).get('seg')
  return loc.pathname.startsWith('/match') ? { tab: 'match', h: SEGS.includes(seg) ? seg : 'schedule' } : { tab: 'team' }
}

export default function TeamStage() {
  const { state, set, t } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const navType = useNavigationType()
  const fav = activeTeam(state)?.id || 'none'
  const frameRef = useRef(null)
  const [src] = useState(() => {
    const q = new URLSearchParams({ ...targetOf(loc), fav })
    return `${import.meta.env.BASE_URL}team/stage.html?${q}`
  })
  const [ready, setReady] = useState(false)
  const [view, setView] = useState(() => ({ page: targetOf(loc).tab, root: true, bar: true }))
  const deep = !!DEEP[loc.pathname]
  const inside = new URLSearchParams(loc.search).has('in') // 안쪽 상세를 보는 중이라는 표시 (휴대폰 뒤로가기용)
  const send = (msg) => frameRef.current?.contentWindow?.postMessage({ type: 'penta-team-app', ...msg }, window.location.origin)
  const leave = () => (window.history.length > 1 ? nav(-1) : nav('/home'))

  // 안쪽에서 오는 신호
  const onSignal = useRef(null)
  onSignal.current = (d) => {
    if (d.ready) setReady(true)
    if (d.view) setView(d.view)
    if (d.to) nav(d.to)
    if (d.fav) set({ teamId: d.fav, teamTheme: true })
    if (d.exit) leave()
  }
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === frameRef.current?.contentWindow && e.data?.type === 'penta-team-stage') onSignal.current(e.data)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // 응원팀이 바뀌면 안쪽에도 알려주기
  useEffect(() => { if (ready) send({ cmd: 'fav', fav }) }, [fav, ready])

  // 하단바를 누르거나 휴대폰 뒤로가기를 했을 때
  const before = useRef({ key: loc.key, path: loc.pathname })
  useEffect(() => {
    if (!ready || before.current.key === loc.key) return
    const samePath = before.current.path === loc.pathname
    before.current = { key: loc.key, path: loc.pathname }
    if (loc.state?.stage && samePath && navType !== 'POP') return // 아래에서 붙인 표시
    if (samePath && navType !== 'PUSH') {
      if (!inside && !view.root) send({ cmd: 'back' })
    } else send({ cmd: 'tab', ...targetOf(loc) })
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

  const main = view.page === 'match' ? view.bar : view.root
  return (
    <main className="stage">
      <iframe ref={frameRef} className="stage-frame" src={src} title={t(view.page === 'match' ? 'tab.match' : 'tab.team')} />
      {main && (
        <div className={'stage-bar' + (view.scrolled ? ' solid' : '')}>
          <TopBar />
        </div>
      )}
      {!main && view.page === 'team' && (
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
