// 홈: 3D 트로피 → 하이라이트 → LCK 순위 → POG → 공지사항 → 굿즈 → 직관 가이드
// 안쪽 내용은 stage 폴더에 있고(home-stage.html), 여기서는 따로 떨어진 칸(iframe)으로 불러와요.
// 3D 움직임과 스타일이 다른 화면에 섞이지 않고, 홈을 나가면 3D도 같이 꺼져요.
// 상단바·하단바는 앱 공통 부품(TopBar, TabBar)을 그 위에 얹어요.
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../store.jsx'
import { activeTeam } from '../../theme.js'
import { TopBar } from '../../components/Layout.jsx'
import './home.css'

export default function Home() {
  const { state, t } = useApp()
  const team = activeTeam(state)?.id || 'none'
  const frameRef = useRef(null)
  const [src] = useState(() => `${import.meta.env.BASE_URL}home-stage.html?team=${team}`) // 처음 한 번만 (바뀌면 3D가 다시 시작돼요)
  const [view, setView] = useState({ header: false, overlay: false })

  // 안쪽에서 오는 신호. header: 순위부터 아래를 보는 중 · overlay: 공지사항·직관 가이드가 전체 화면으로 열림
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source !== frameRef.current?.contentWindow || e.data?.type !== 'penta-home') return
      setView({ header: !!e.data.header, overlay: !!e.data.overlay })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // 응원팀이 바뀌면 안쪽에도 알려주기
  useEffect(() => {
    frameRef.current?.contentWindow?.postMessage({ type: 'penta-team', team }, window.location.origin)
  }, [team])

  return (
    <main className="home">
      <iframe ref={frameRef} className={'home-frame' + (view.overlay ? ' full' : '')} src={src} title={t('tab.home')} />
      <div className={'home-bar' + (view.header ? ' solid' : '')}>
        <TopBar overlay={!view.header} />
      </div>
    </main>
  )
}
