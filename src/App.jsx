// 화면 주소(라우트) 목록 · 팀장만 수정
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppProvider, useApp } from './store.jsx'
import { themeVars, activeTeam } from './theme.js'
import { TabBar, Toast } from './components/Layout.jsx'

import Loading from './pages/loading/Loading.jsx'
import Onboarding from './pages/onboarding/Onboarding.jsx'
import Home from './pages/home/Home.jsx'
import Notice from './pages/home/Notice.jsx'
import Guide from './pages/home/Guide.jsx'
import TeamMain from './pages/team/TeamMain.jsx'
import TeamDetail from './pages/team/TeamDetail.jsx'
import PlayerDetail from './pages/team/PlayerDetail.jsx'
import GoodsDetail from './pages/team/GoodsDetail.jsx'
import Watch from './pages/watch/Watch.jsx'
import MatchMain from './pages/match/MatchMain.jsx'
import MatchDetail from './pages/match/MatchDetail.jsx'
import Notifications from './pages/notifications/Notifications.jsx'
import My from './pages/my/My.jsx'
import Quiz from './pages/my/Quiz.jsx'
import Settings from './pages/my/Settings.jsx'
import Terms from './pages/my/Terms.jsx'
import Support from './pages/my/Support.jsx'
import NotificationSettings from './pages/notifications/NotificationSettings.jsx'

// 하단 메뉴바가 보이는 화면 (피그마 기준: 탭 메인 4개 + 팀 상세)
const showTabOn = (path) => ['/home', '/team', '/watch', '/match'].includes(path) || /^\/team\/[^/]+$/.test(path)

function Shell() {
  const { state } = useApp()
  const loc = useLocation()
  // 로딩·온보딩에서는 전에 고른 팀이 저장돼 있어도 항상 기본 보라색 (팀 색은 팀을 고르고 시작한 뒤부터)
  const inOnboarding = loc.pathname === '/' || loc.pathname.startsWith('/onboarding')
  const vars = themeVars(inOnboarding ? null : activeTeam(state))
  const showTab = showTabOn(loc.pathname)

  // 화면이 바뀌면 맨 위로
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  // 바깥 배경색도 팀 색에 맞추기
  useEffect(() => {
    document.body.style.background = vars['--bg']
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', vars['--bg'])
  }, [vars['--bg']])

  const needOnboarding = !state.onboarded && loc.pathname !== '/' && !loc.pathname.startsWith('/onboarding')

  return (
    <div className={'app' + (showTab ? ' has-tab' : '')} style={vars}>
      {needOnboarding ? (
        <Navigate to="/onboarding" replace />
      ) : (
        <Routes>
          <Route path="/" element={<Loading />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/home" element={<Home />} />
          <Route path="/home/notice" element={<Notice />} />
          <Route path="/home/guide" element={<Guide />} />
          <Route path="/team" element={<TeamMain />} />
          <Route path="/team/:teamId" element={<TeamDetail />} />
          <Route path="/team/:teamId/player/:playerId" element={<PlayerDetail />} />
          <Route path="/goods/:goodsId" element={<GoodsDetail />} />
          <Route path="/watch" element={<Watch />} />
          <Route path="/match" element={<MatchMain />} />
          <Route path="/match/:matchId" element={<MatchDetail />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/notifications/settings" element={<NotificationSettings />} />
          <Route path="/my" element={<My />} />
          <Route path="/my/quiz" element={<Quiz />} />
          <Route path="/my/settings" element={<Settings />} />
          <Route path="/my/terms" element={<Terms />} />
          <Route path="/my/support" element={<Support />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      )}
      {showTab && <TabBar />}
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      {/* HashRouter: 주소에 #이 붙어서 어디에 올려도 새로고침해도 화면이 안 깨져요 */}
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  )
}
