// 화면 주소(라우트) 목록 · 팀장만 수정
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AppProvider, useApp } from './store.jsx'
import { themeVars, activeTeam } from './theme.js'
import { StatusBar, TabBar, Toast, TopBar, TopBarContext } from './components/Layout.jsx'

import Onboarding from './pages/onboarding/Onboarding.jsx'
import Home from './pages/home/Home.jsx'
import Notice from './pages/home/Notice.jsx'
import Guide from './pages/home/Guide.jsx'
import TeamStage from './pages/team/TeamStage.jsx'
import MatchStage from './pages/match/MatchStage.jsx'
import Watch from './pages/watch/Watch.jsx'
import Notifications from './pages/notifications/Notifications.jsx'
import My from './pages/my/My.jsx'
import Quiz from './pages/my/Quiz.jsx'
import Settings from './pages/my/Settings.jsx'
import Terms from './pages/my/Terms.jsx'
import Support from './pages/my/Support.jsx'
import NotificationSettings from './pages/notifications/NotificationSettings.jsx'

// 하단 메뉴바가 보이는 화면 (홈·워치 + 팀·경기는 상세까지)
const showTabOn = (path) => ['/home', '/watch'].includes(path) || /^\/(team|goods|match)(\/|$)/.test(path)

function Shell() {
  const { state } = useApp()
  const loc = useLocation()
  // 온보딩에서는 전에 고른 팀이 저장돼 있어도 항상 기본 보라색 (팀 색은 팀을 고르고 시작한 뒤부터)
  const inOnboarding = loc.pathname === '/' || loc.pathname.startsWith('/onboarding')
  const vars = themeVars(inOnboarding ? null : activeTeam(state))
  const showTab = showTabOn(loc.pathname)
  const [bar, setBar] = useState({}) // 상단바 모양 (각 화면이 useTopBar 로 정해요)
  // 홈·팀·경기는 안쪽 화면이 맨 위까지 꽉 차고, 나머지는 상태 줄 아래에서 시작해요
  const padTop = !inOnboarding && (!showTab || loc.pathname === '/watch')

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
    <TopBarContext.Provider value={setBar}>
    <div className={'app' + (showTab ? ' has-tab' : '') + (padTop ? ' pad-top' : '')} style={vars}>
      {!inOnboarding && !needOnboarding && <StatusBar />}
      {showTab && !needOnboarding && <TopBar bar={bar} />}
      {needOnboarding ? (
        <Navigate to="/onboarding" replace />
      ) : (
        <Routes>
          {/* 앱을 열면 로딩 화면 없이 바로 온보딩부터 (팀장 결정) */}
          <Route path="/" element={<Navigate to="/onboarding" replace />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/home" element={<Home />} />
          <Route path="/home/notice" element={<Notice />} />
          <Route path="/home/guide" element={<Guide />} />
          <Route element={<TeamStage />}>
            <Route path="/team/*" element={null} />
            <Route path="/goods/:goodsId" element={null} />
          </Route>
          <Route path="/match/*" element={<MatchStage />} />
          <Route path="/watch" element={<Watch />} />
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
    </TopBarContext.Provider>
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
