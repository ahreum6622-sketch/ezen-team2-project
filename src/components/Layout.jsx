// 공통 틀: 하단 메뉴바, 상단바, 뒤로가기 머리, 세그먼트 탭, 토스트
import { NavLink, useNavigate, Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import Icon from './Icon.jsx'
import FigIcon from './FigIcon.jsx'
import { notisFor } from '../data/notifications.js'
import { MATCHES } from '../data/matches.js'
import { teamById } from '../data/teams.js'
import { img } from './Visuals.jsx'
import PoroChat from './PoroChat.jsx'
import { useState } from 'react'
import './layout.css'

const TABS = [
  { to: '/home', icon: 'home', key: 'tab.home' },
  { to: '/team', icon: 'team', key: 'tab.team' },
  { to: '/watch', icon: 'watch', key: 'tab.watch' },
  { to: '/match', icon: 'match', key: 'tab.match' },
]

// 지금 진행 중인 경기 (없으면 null)
export const liveMatch = () => MATCHES.find((m) => m.status === 'live') || null

// 하단 메뉴바 (피그마 '하단바 섹션'): 홈 · 팀 · [포로 챗 P 버튼] · 워치 · 경기
// 고른 탭은 아이콘 속까지 채워지고, 색은 응원팀에 따라 바뀌어요 (팀이 없으면 보라색. 그림: public/images/tabbar/)
export function TabBar() {
  const { t } = useApp()
  const [chat, setChat] = useState(false)
  const live = liveMatch()
  const item = (tab) => (
    <NavLink key={tab.to} to={tab.to} className={({ isActive }) => 'tabbar-item' + (isActive ? ' on' : '')}>
      <span className="tabbar-icon">
        <img src={img(`tabbar/${tab.icon}.svg`)} width="24" height="24" alt="" />
        <i style={{ '--ic': `url("${new URL(img(`tabbar/${tab.icon}-on.svg`), document.baseURI).href}")` }} />
      </span>
      <span className="tabbar-label">{t(tab.key)}</span>
    </NavLink>
  )
  return (
    <>
      <nav className="tabbar" aria-label={t('a11y.mainMenu')}>
        {item(TABS[0])}
        {item(TABS[1])}
        <div className="tabbar-center">
          <button className="tabbar-poro" onClick={() => setChat(true)} aria-label={t('poro.open')} aria-haspopup="dialog">
            <img src={img('chat/p-mark.svg')} alt="" />
          </button>
        </div>
        {item(TABS[2])}
        {item(TABS[3])}
      </nav>
      <PoroChat open={chat} onClose={() => setChat(false)} />
    </>
  )
}

// 경기 중이면 상단바 아래에 붙는 실시간 점수 띠
function LiveStrip() {
  const { t } = useApp()
  const m = liveMatch()
  if (!m) return null
  return (
    <Link to="/watch" className="live-strip">
      <span className="live-strip-tag">LIVE</span>
      <b className="live-strip-score">{teamById(m.a).abbr}  {m.score[0]} : {m.score[1]}  {teamById(m.b).abbr}</b>
      <span className="live-strip-set">{t('live.set', { n: m.set })}</span>
      <span className="live-strip-go">{t('live.go')} ›</span>
    </Link>
  )
}

// 알림 안 읽음 점 색: 팀 모드마다 달라요 (T1은 피그마 확정칸 노랑, 나머지는 임시로 정한 색)
const BELL_DOT = { t1: '#ffd54f', gen: '#d4b780', dk: '#0ec7b5' }

// 알림·마이 아이콘 (모든 탭 화면 오른쪽 위)
export function TopIcons() {
  const { t, state } = useApp()
  const unread = notisFor(state.teamId).some((n) => n.when === 'today' && !state.readNoti[n.id])
  const themed = state.teamId && state.teamTheme
  const dotColor = themed ? (BELL_DOT[state.teamId] || 'var(--point)') : '#ae90ff' // 라이트팬 모드는 연보라
  return (
    <div className="top-icons">
      <Link to="/notifications" className="top-icon" aria-label={t('noti.title')}>
        <Icon name="bell" />
        {unread && <span className="top-icon-dot" style={{ background: dotColor }} />}
      </Link>
      <Link to="/my" className="top-icon" aria-label={t('my.title')}>
        <Icon name="user" />
      </Link>
    </div>
  )
}

// 탭 화면 상단 (피그마 'LIVE 띠 상단바'): PENTA 로고 + 알림·마이, 경기 중이면 아래에 LIVE 점수 띠
// (title·small 은 예전 화면들이 넘기던 값이라 받아만 두고 쓰지 않아요)
// eslint-disable-next-line no-unused-vars
// overlay: 워치처럼 영상 위에 얹을 때 (LIVE 띠 없이, 위에서 아래로 옅어지는 바탕)
export function TopBar({ title, small, solid, overlay }) {
  return (
    <header className={'topbar-wrap' + (solid ? ' solid' : '') + (overlay ? ' overlay' : '')}>
      <div className="topbar">
        <img className="topbar-logo" src={img('penta-logo.svg')} alt="PENTA" />
        <TopIcons />
      </div>
      {!overlay && <LiveStrip />}
    </header>
  )
}

// 상세 화면 상단: 뒤로가기 + 제목 + (공유)
export function PageHeader({ title, share, right, round = true }) {
  const nav = useNavigate()
  const { t, showToast } = useApp()
  const onShare = async () => {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href })
      else {
        await navigator.clipboard.writeText(location.href)
        showToast(t('common.linkCopied'))
      }
    } catch {
      /* 공유 취소 */
    }
  }
  return (
    <header className="pagehead">
      <button className={'pagehead-btn' + (round ? ' round' : '')} onClick={() => (history.length > 1 ? nav(-1) : nav('/home'))} aria-label={t('common.back')}>
        <Icon name="back" size={22} />
      </button>
      <h1 className="pagehead-title">{title}</h1>
      {share ? (
        <button className={'pagehead-btn' + (round ? ' round' : '')} onClick={onShare} aria-label={t('common.share')}>
          <Icon name="share" size={20} />
        </button>
      ) : (
        right || <span className="pagehead-btn" aria-hidden="true" />
      )}
    </header>
  )
}

// 세그먼트 탭 (순위 · 일정 · 예매 같은 것)
export function Segment({ items, value, onChange, small }) {
  return (
    <div className={'segment' + (small ? ' small' : '')} role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={value === it.id}
          className={'segment-item' + (value === it.id ? ' on' : '')}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function Toast() {
  const { toast } = useApp()
  if (!toast) return null
  return (
    <div className="toast" role="status" key={toast.key}>
      <span className="toast-check"><Icon name="check" size={14} stroke={2.6} /></span>
      <div>
        <b>{toast.title}</b>
        {toast.sub && <span>{toast.sub}</span>}
      </div>
    </div>
  )
}

export function SectionHead({ title, more, to, note }) {
  return (
    <div className="sec-head">
      <h2 className="h-section">{title}</h2>
      {to ? <Link className="more" to={to}>{more} ›</Link> : note ? <span className="note">{note}</span> : null}
    </div>
  )
}

// 알림·마이 화면 머리 (피그마 '수정 프레임': 왼쪽 뒤로가기 · 가운데 제목, 구분선 없음)
export function SubHeader({ title, right }) {
  const nav = useNavigate()
  const { t } = useApp()
  return (
    <header className="subhead">
      <button className="subhead-back" onClick={() => (history.length > 1 ? nav(-1) : nav('/home'))} aria-label={t('common.back')}>
        <FigIcon name="back" />
      </button>
      <h1>{title}</h1>
      {right || <span className="subhead-back" aria-hidden="true" />}
    </header>
  )
}

// 켜기/끄기 스위치 (켜지면 팀 색)
export function Switch({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={'switch' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}
