// 공통 틀: 하단 메뉴바, 상단바, 뒤로가기 머리, 세그먼트 탭, 토스트
import { NavLink, useNavigate, Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import Icon from './Icon.jsx'
import { NOTIFICATIONS } from '../data/notifications.js'
import './layout.css'

const TABS = [
  { to: '/home', icon: 'home', key: 'tab.home' },
  { to: '/team', icon: 'team', key: 'tab.team' },
  { to: '/watch', icon: 'watch', key: 'tab.watch' },
  { to: '/match', icon: 'match', key: 'tab.match' },
]

export function TabBar() {
  const { t } = useApp()
  return (
    <nav className="tabbar" aria-label={t('a11y.mainMenu')}>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => 'tabbar-item' + (isActive ? ' on' : '')}>
          <span className="tabbar-ind" />
          <Icon name={tab.icon} size={24} />
          <span className="tabbar-label">{t(tab.key)}</span>
        </NavLink>
      ))}
    </nav>
  )
}

// 알림·마이 아이콘 (모든 탭 화면 오른쪽 위)
export function TopIcons() {
  const { t, state } = useApp()
  const unread = NOTIFICATIONS.some((n) => !state.readNoti[n.id])
  return (
    <div className="top-icons">
      <Link to="/notifications" className="top-icon" aria-label={t('noti.title')}>
        <Icon name="bell" />
        {unread && <span className="top-icon-dot" />}
      </Link>
      <Link to="/my" className="top-icon" aria-label={t('my.title')}>
        <Icon name="user" />
      </Link>
    </div>
  )
}

// 탭 화면 상단: 제목(또는 날짜) + 알림·마이
export function TopBar({ title, small }) {
  return (
    <header className="topbar">
      {small ? <p className="topbar-small">{small}</p> : <h1 className="topbar-title">{title}</h1>}
      <TopIcons />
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
