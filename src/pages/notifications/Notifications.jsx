// 알림 센터: 받은 알림 모음 (누르면 해당 화면으로 이동, 읽음 처리)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store.jsx'
import { NOTIFICATIONS } from '../../data/notifications.js'
import { PageHeader } from '../../components/Layout.jsx'
import { TeamLogo } from '../../components/Visuals.jsx'
import Icon from '../../components/Icon.jsx'
import './notifications.css'

const ICON = { match: 'match', ticket: 'ticket', goods: 'bag', notice: 'megaphone' }
const FILTERS = ['all', 'match', 'ticket', 'goods', 'notice']

export default function Notifications() {
  const { state, set, t, L } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState('all')
  const list = NOTIFICATIONS.filter((n) => f === 'all' || n.type === f)
  const open = (n) => {
    set((s) => ({ readNoti: { ...s.readNoti, [n.id]: true } }))
    nav(n.to)
  }
  const readAll = () => set({ readNoti: Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, true])) })
  const groups = [['today', t('noti.today')], ['week', t('noti.week')]]
  return (
    <main className="nt page-enter top-grad">
      <PageHeader title={t('noti.title')} round={false} right={<button className="nt-readall" onClick={readAll}>{t('noti.readAll')}</button>} />
      <div className="nt-filter h-scroll">
        {FILTERS.map((k) => (
          <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)} aria-pressed={f === k}>{t(`noti.f.${k}`)}</button>
        ))}
      </div>
      <div className="nt-body">
        {groups.map(([g, label]) => {
          const items = list.filter((n) => n.when === g)
          if (!items.length) return null
          return (
            <section key={g}>
              <h2 className="nt-group">{label}</h2>
              <ul>
                {items.map((n) => {
                  const unread = !state.readNoti[n.id]
                  return (
                    <li key={n.id}>
                      <button className={'nt-item' + (unread ? ' unread' : '')} onClick={() => open(n)}>
                        <span className="nt-icon"><Icon name={ICON[n.type]} size={20} /><span className="nt-team"><TeamLogo id={n.team} size={16} /></span></span>
                        <span className="nt-text">
                          <small>{t(`noti.f.${n.type}`)} · {n.time}</small>
                          <b>{L(n.title)}</b>
                          <span>{L(n.body)}</span>
                        </span>
                        {unread && <span className="nt-dot" aria-label={t('noti.unread')} />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
        {!list.length && <p className="nt-empty">{t('noti.empty')}</p>}
        <button className="nt-setting" onClick={() => nav('/my')}>
          <Icon name="bell" size={16} /> {t('noti.settings')} ›
        </button>
      </div>
    </main>
  )
}
