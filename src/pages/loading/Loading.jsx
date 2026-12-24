// 로딩 화면: 앱을 열면 잠깐 보여주고 항상 온보딩으로 이동 (전에 끝낸 사람도 처음부터 · 팀장 결정)
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import './loading.css'

export default function Loading() {
  const { t } = useApp()
  const nav = useNavigate()
  useEffect(() => {
    const id = setTimeout(() => nav('/onboarding', { replace: true }), 1900)
    return () => clearTimeout(id)
  }, [])
  return (
    <main className="load" aria-busy="true">
      <div className="load-glow" />
      <div className="load-center">
        <p className="load-mark" aria-label="PENTA">
          {'PENTA'.split('').map((c, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>{c}</span>
          ))}
        </p>
        <p className="load-slogan">{t('load.slogan')}</p>
      </div>
      <div className="load-bottom">
        <div className="load-bar"><span /></div>
        <p className="load-sub">LCK FAN APP</p>
      </div>
    </main>
  )
}
