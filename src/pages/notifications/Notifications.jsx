// 알림 (피그마 '알림 · 목록 (누르면 해당 화면)')
// 알림 받기 스위치 · 최근 알림 · 이전 알림(전체·경기·굿즈·공지) · 오른쪽 위 톱니 → 알림 설정
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { notisFor } from '../../data/notifications.js'
import { SubHeader, Switch } from '../../components/Layout.jsx'
import { TeamLogo, img } from '../../components/Visuals.jsx'
import FigIcon from '../../components/FigIcon.jsx'
import Icon from '../../components/Icon.jsx'
import { teamById } from '../../data/teams.js'
import { activeTeam, themeVars } from '../../theme.js'
import './notifications.css'

const FILTERS = ['all', 'match', 'goods', 'notice']

export default function Notifications() {
  const { state, set, t, L } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState('all')
  const open = (n) => {
    set((s) => ({ readNoti: { ...s.readNoti, [n.id]: true } }))
    nav(n.to)
  }
  const md = (d) => new Intl.DateTimeFormat({ ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', vi: 'vi-VN' }[state.lang], { month: 'long', day: 'numeric' }).format(new Date(d + 'T12:00'))
  const list = notisFor(state.teamId)
  const today = list.filter((n) => n.when === 'today')
  const past = list.filter((n) => n.when === 'past' && (f === 'all' || n.type === f))

  const Item = ({ n }) => {
    // 오늘 알림도 한 번 누르면(확인) 빨간 점이 사라지고 카드 배경색만 빠져요 (로고·글자 색은 그대로)
    const unread = n.when === 'today' && !state.readNoti[n.id]
    const tm = n.team ? teamById(n.team) : null
    const dark = n.when === 'today' && themeVars(tm || activeTeam(state))['--on-point'] !== '#fff' // 밝은 팀 색(젠지·DK) 원 위에서는 블랙 로고
    return (
      <li>
        <button className={'nt-item' + (n.when === 'past' ? ' past' : unread ? ' today' : '')} onClick={() => open(n)}>
          <span className={'nt-logo' + (dark ? ' dark' : '')} style={n.when === 'today' ? { background: tm ? tm.color : 'var(--point)' } : undefined}>{!tm ? <img className="nt-p" src={img('chat/p-mark.svg')} alt="PENTA" /> : n.team === 't1' ? <img src={img('logos/t1-white.png')} alt={tm.abbr} /> : <TeamLogo id={n.team} size={22} />}</span>
          <span className="nt-text"><b>{L(n.title)}</b><small>{L(n.body)}</small></span>
          <span className="nt-when">
            {n.when === 'today' ? t('noti.hoursAgo', { n: n.ago }) : md(n.date)}
            {unread && <i className="nt-dot" aria-label={t('noti.unread')} />}
          </span>
        </button>
      </li>
    )
  }

  return (
    <main className="nt page-enter">
      <SubHeader title={t('noti.title')} right={<Link to="/notifications/settings" className="subhead-back" aria-label={t('noti.settings')}><FigIcon name="gear" /></Link>} />
      <div className="set-body nt-body">
        <div className="set-card nt-receive">
          <div className="set-row">
            <Icon name="bell" size={20} stroke={1.6} />
            <span className="set-row-txt"><b className="nt-on">{t('noti.receive')}</b></span>
            <Switch on={state.notifyOn} onChange={(v) => set({ notifyOn: v })} label={t('noti.receive')} />
          </div>
        </div>

        <section className="nt-sec">
          <h2>{t('noti.todayTitle')}</h2>
          <ul>{today.map((n) => <Item key={n.id} n={n} />)}</ul>
        </section>

        <section className="nt-sec">
          <h2>{t('noti.pastTitle')}</h2>
          <div className="set-chips" role="tablist">
            {FILTERS.map((k) => (
              <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t(`noti.f.${k}`)}</button>
            ))}
          </div>
          <ul>{past.map((n) => <Item key={n.id} n={n} />)}</ul>
          {!past.length && <p className="nt-empty">{t('noti.empty')}</p>}
        </section>
      </div>
    </main>
  )
}
